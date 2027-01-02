"""AI Guardrail Gateway - an OpenAI-compatible policy enforcement point (PEP).

client -> [gateway: input rails -> detectors] -> LiteLLM (multi-cloud router with
fallbacks: Ollama -> Gemini -> Bedrock -> Azure OpenAI) -> [gateway: output rails]

Every decision is written as one JSON audit line on stdout (shipped by Promtail /
Fluent Bit to Loki/Wazuh/Sentinel), retained >=180 days per CERT-In Directions 2022.
"""
from __future__ import annotations

import asyncio
import gzip
import hashlib
import json
import logging
import logging.handlers
import os
import pathlib
import re
import secrets
import shutil
import sys
import threading
import time
import uuid
from collections import OrderedDict, defaultdict, deque
from contextvars import ContextVar

import httpx
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse, PlainTextResponse, StreamingResponse

from . import (
    actions,
    answering,
    approvals,
    baseline,
    budget,
    careful,
    guardrails,
    identity,
    killswitch,
    provider_keys,
    reserved,
    residency,
    spend,
)
from .providers import active_detectors, run_detectors

MODE = os.getenv("GUARDRAIL_MODE", "enforce")  # enforce | monitor
UPSTREAM = os.getenv("UPSTREAM_URL", "mock")  # e.g. http://litellm:4000/v1
# Must outlast the router's worst case (3 cloud rungs x 40s, then a 300s CPU-bound local model); a shorter
# gateway timeout turned a slow-but-working laptop answer into a 502.
BEST_WAIT_S = float(os.environ.get("CHAT_BEST_WAIT_S", "60"))      # how long the better chat model may take before the usual one answers instead
UPSTREAM_TIMEOUT = float(os.environ.get("UPSTREAM_TIMEOUT", "480"))
UPSTREAM_KEY = os.getenv("UPSTREAM_API_KEY", "")
MAX_CHARS = int(os.getenv("MAX_PROMPT_CHARS", "8000"))
RATE_PER_MIN = int(os.getenv("RATE_LIMIT_PER_MIN", "30"))
# Backpressure: at most MAX_INFLIGHT model calls at once (a CPU-bound local model answers one or two at a time); a request
# waits up to QUEUE_WAIT_S for a slot, then gets a fast 503 + Retry-After instead of piling up until everything times out.
MAX_INFLIGHT = int(os.getenv("MAX_INFLIGHT", "8"))
QUEUE_WAIT_S = float(os.getenv("QUEUE_WAIT_S", "20"))
# Latency histogram buckets (ms). Averages hide the slow tail; Prometheus computes p95/p99 from these
# (histogram_quantile), and /v1/latency reports them directly.
# SLOs (Google SRE): a target and the error budget it leaves. Availability counts only failures that are OURS (the model path
# failed, or the request was shed); a policy block is the gateway working correctly. Latency counts model calls under the bar.
SLO_AVAILABILITY = float(os.getenv("SLO_AVAILABILITY", "0.99"))
SLO_LATENCY_MS = float(os.getenv("SLO_LATENCY_MS", "30000"))       # CPU laptops answer locally in tens of seconds
SLO_LATENCY_TARGET = float(os.getenv("SLO_LATENCY_TARGET", "0.95"))
LAT_BUCKETS_MS = (50, 100, 250, 500, 1000, 2500, 5000, 10000, 30000, 60000, 120000, 300000)
ALLOWED_DOMAINS = {d.strip() for d in os.getenv("ALLOWED_LINK_DOMAINS", "rbi.org.in,sebi.gov.in,cert-in.org.in").split(",") if d.strip()}
CANARIES = {c for c in os.getenv("SYSTEM_PROMPT_CANARIES", "").split(",") if c}
# Agent tool calls: the policy (allow / deny / require_approval, glob patterns) from a JSON file, else the built-in default.
def _tool_policy() -> dict:
    path = os.getenv("TOOL_POLICY_FILE", "")
    try:
        return json.loads(open(path, encoding="utf-8").read()) if path else {}
    except (OSError, ValueError):
        return {"allow": ["__invalid_policy_blocks_every_tool__"]}       # a broken policy fails closed
TOOL_POLICY = _tool_policy()
# Stop-after-3: consecutive BLOCKED tool calls per conversation (an agent flailing at a wall needs a human, not more tries).
TOOL_FAIL_STOP = int(os.getenv("TOOL_FAIL_STOP", "3"))
_tool_fail_streak: dict[str, int] = {}

# Identity (see identity.py). A misconfigured AUTH_* setting stops the gateway at start-up rather than silently running open.
AUTH = identity.Authenticator(identity.Config.from_env())
RES = residency.Policy.from_env()          # data residency (see residency.py); off unless RESIDENCY_MODE is set

logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(message)s")
audit = logging.getLogger("audit")


def _product_version() -> str:
    """The SecuRAX product version: the SECURAX_VERSION env (set at build/deploy), else the
    VERSION file baked into the image, else a dev sentinel. Single source of truth = /VERSION."""
    v = os.getenv("SECURAX_VERSION")
    if v:
        return v.strip()
    for p in ("/app/VERSION", os.path.join(os.path.dirname(__file__), "..", "..", "..", "VERSION")):
        try:
            with open(p, encoding="utf-8") as f:
                return f.read().strip()
        except OSError:
            continue
    return "0.0.0-dev"


SECURAX_VERSION = _product_version()
app = FastAPI(title="AI Guardrail Gateway", version="1.0.0")

# Allow the local SecuRAX app PWA (and other localhost pages) to call the gateway from the
# browser. Scoped to localhost/127.0.0.1 on any port only — never a public origin.
if os.getenv("ALLOW_LOCAL_CORS", "1") == "1":
    import re as _re

    from fastapi.middleware.cors import CORSMiddleware
    # ...plus the estate's own HTTPS names (hub.<domain>, chat.<domain>...) when the TLS edge is on: ONE configured domain, nothing wider.
    _dom = os.getenv("SECURAX_DOMAIN", "securax.localhost").strip().lower()
    _own = rf"|https://([a-z0-9-]+\.)?{_re.escape(_dom)}" if _re.fullmatch(r"[a-z0-9.-]{4,200}", _dom) else ""
    app.add_middleware(
        CORSMiddleware,
        allow_origin_regex=rf"^(https?://(localhost|127\.0\.0\.1)(:\d+)?{_own})$",
        allow_methods=["*"], allow_headers=["*"],
    )

# Cross-site requests from a browser (OWASP CSRF; doc 87). CORS stops a foreign page READING an answer, not SENDING a request: a
# "simple" POST (text/plain, no preflight) from any website open on this laptop reached /v1/chat/completions, and with
# AUTH_MODE=off (the laptop default) it spent your AI keys and allowance. A browser always names the page's origin on a cross-site
# POST; command-line and server clients send none. So a write is refused when it names an origin that is neither this estate's own
# (localhost, the estate's domain) nor the address the request itself came in on (X-Forwarded-Host from the estate's nginx).
_OWN_ORIGIN = __import__("re").compile(r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$")
def _origin_ok(origin: str, host: str) -> bool:
    from urllib.parse import urlsplit
    est = os.getenv("SECURAX_DOMAIN", "securax.localhost").strip().lower()
    if _OWN_ORIGIN.match(origin):
        return True
    o = urlsplit(origin)
    oh = (o.hostname or "").lower()
    if not oh or o.scheme not in ("http", "https"):
        return False                                     # "null" (sandboxed frames, file pages) and anything odd
    if oh == est or oh.endswith("." + est):
        return True
    return bool(host) and o.netloc.lower() == host.lower()   # same origin through the estate's front door


def _refused_fp(request: Request) -> dict:
    """The credential's fingerprint for a refusal's audit line (threat model refusal-alerts): the first 12 hex characters of
    SHA-256 over the Authorization header, the same principal an anonymous caller is logged and metered under, so the SOC can
    tie a forged key, a privilege escalation or a cross-site write to one credential. Never the key; none without a credential."""
    auth = request.headers.get("authorization") or ""
    if not auth and request.headers.get("x-api-key"):
        auth = "Bearer " + request.headers["x-api-key"].strip()      # the same key fingerprints the same in either header
    return {"principal": hashlib.sha256(auth.encode()).hexdigest()[:12]} if auth else {}


@app.middleware("http")
async def _warn_plain_provider_keys(request: Request, call_next):
    """While provider keys are still in plain text in .env (doc 105 G9), every answer says so, so the move is not forgotten."""
    resp = await call_next(request)
    if provider_keys.state() == "plain":
        resp.headers["X-Provider-Keys-Warning"] = provider_keys.PLAIN_WARNING
    return resp


@app.middleware("http")
async def _refuse_cross_site_writes(request: Request, call_next):
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        origin = request.headers.get("origin")
        host = request.headers.get("x-forwarded-host") or request.headers.get("host", "")
        if origin is not None and not _origin_ok(origin, host):
            _metrics["cross_site_refused"] += 1
            _emit({"decision": "cross_site_refused", "path": request.url.path, "origin": origin[:120],     # audited, so it can be investigated
                   "client_ip": request.client.host if request.client else "unknown", "category": "ASI07", **_refused_fp(request)})
            return JSONResponse(status_code=403, content={"error": {"type": "cross_site_refused",
                                "message": "A web page from another site may not use this AI gateway."}})
    return await call_next(request)


_metrics: dict[str, int] = defaultdict(int)
_buckets: dict[str, deque[float]] = defaultdict(deque)


def _rate_limited(principal: str) -> bool:
    now, q = time.time(), _buckets[principal]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= RATE_PER_MIN:
        return True
    q.append(now)
    return False


# Tamper-evident audit (UK CAF C1.b "securing logs"; Estonia's signed, logged exchange): every event carries the hash of
# the one before it, so deleting, reordering or editing a line breaks the chain. `./securax audit verify` checks it.
_CHAIN = {"boot": secrets.token_hex(4), "seq": 0, "prev": "0" * 64}
_ZERO = "0" * 64
# The chain head survives a restart (doc 105 gap G14). The head {boot, seq, prev, ts} is kept in a small file on the state
# volume and rewritten atomically after every event, so the first event of the next run links to the last hash of this one:
# a tail deleted before a restart then shows as a break the verifier names. AUDIT_LOG_FILE (optional) names a file the audit
# lines are also appended to; with it the gateway can compare the head with the log's real last line at boot.
AUDIT_HEAD = pathlib.Path(os.getenv("AUDIT_HEAD_FILE", "/var/lib/securax/audit-head.json"))
AUDIT_LOG_FILE = os.getenv("AUDIT_LOG_FILE", "")


class _KeptAudit(logging.handlers.RotatingFileHandler):
    """Rotation that forgets nothing too early (CERT-In Directions of April 2022: logs kept 180 days, in India). Before the oldest file would be
    dropped it is packed away as audit-<last write>.log.gz beside the log; a pack goes only when it is older than `keep_days`. The room is
    bounded too: past `ceiling` bytes the oldest pack goes early, and an audit line says so, never silently."""
    keep_days, ceiling = 0, 1 << 30

    def doRollover(self) -> None:
        old = pathlib.Path(f"{self.baseFilename}.{self.backupCount}")
        if self.keep_days > 0 and self.backupCount > 0 and old.is_file():
            try:
                self._pack(old)
            except OSError:
                pass                                  # a full disk must not stop the gateway: the stdout log still carries every event
        super().doRollover()

    def _pack(self, old: pathlib.Path) -> None:
        last = old.stat().st_mtime
        name = time.strftime("audit-%Y%m%dT%H%M%S", time.gmtime(last))
        out, n = old.with_name(name + ".log.gz"), 1
        while out.exists():
            out, n = old.with_name(f"{name}-{n}.log.gz"), n + 1
        part = out.with_suffix(".part")
        with old.open("rb") as r, gzip.open(part, "wb") as w:
            shutil.copyfileobj(r, w)
        os.utime(part, (last, last))
        part.replace(out)
        packs = sorted(old.parent.glob("audit-*.log.gz"), key=lambda p: p.stat().st_mtime)
        size, early = sum(p.stat().st_size for p in packs), 0
        for p in packs[:-1]:
            aged = time.time() - p.stat().st_mtime > self.keep_days * 86400
            if not aged and size <= self.ceiling:
                break
            size -= p.stat().st_size
            early += not aged
            p.unlink()
        if early:
            logging.getLogger("gateway").warning("audit log: %d pack(s) younger than %d days were dropped, the room for them is full (AUDIT_CEILING_BYTES)", early, self.keep_days)


def _audit_file_handler(path: str) -> logging.Handler:
    """The on-volume audit file is bounded so it cannot grow without limit: it rotates at AUDIT_LOG_MAX_BYTES (default
    20 MB) and keeps AUDIT_LOG_BACKUPS (default 3) old files. AUDIT_KEEP_DAYS (the estate sets 180) packs older ones away until they
    are that old. A rotated file begins mid-chain, so verify one with `python3 governance/auditchain.py --rotated`."""
    try:
        max_bytes = int(os.getenv("AUDIT_LOG_MAX_BYTES", "20000000"))
        backups = int(os.getenv("AUDIT_LOG_BACKUPS", "3"))
    except ValueError:                                # a mistyped cap must not stop the gateway or lose the log
        max_bytes, backups = 20_000_000, 3
    h = _KeptAudit(path, maxBytes=max_bytes, backupCount=backups, encoding="utf-8")
    try:
        h.keep_days, h.ceiling = int(os.getenv("AUDIT_KEEP_DAYS", "0")), int(os.getenv("AUDIT_CEILING_BYTES", str(1 << 30)))
    except ValueError:                                # a mistyped number never means "forget sooner"
        h.keep_days, h.ceiling = 180, 1 << 30
    h.setFormatter(logging.Formatter("%(message)s"))
    return h


if AUDIT_LOG_FILE:
    try:
        audit.addHandler(_audit_file_handler(AUDIT_LOG_FILE))
    except OSError:
        pass                                          # the stdout log still carries every event


def chain_hash(event: dict) -> str:
    return hashlib.sha256(json.dumps(event, sort_keys=True, default=str, separators=(",", ":")).encode()).hexdigest()


# One writer at a time (load test 2026-11-14): synchronous endpoints run in a thread pool, and two threads reading the same
# "prev" forked the chain, so an honest log failed verification. The lock covers the link, the hash and the write, so lines
# also reach the log in sequence order.
_CHAIN_LOCK = threading.Lock()


# Measured cost of one atomic head write: 0.35-0.6 ms per event (open, write, close, rename), over the 0.2 ms budget, so the head
# is written when HEAD_EVERY events have gone by or HEAD_MAX_AGE_S has passed since the last write, whichever comes first, and
# always at boot and at a clean shutdown. A quiet gateway (one person) therefore writes on every event; only a burst batches. A
# crash can leave the head up to HEAD_EVERY-1 events behind: the next run then reads as a deleted tail (a loud, safe failure).
HEAD_EVERY = int(os.getenv("AUDIT_HEAD_EVERY", "16"))
HEAD_MAX_AGE_S = float(os.getenv("AUDIT_HEAD_MAX_AGE_S", "1.0"))
_HEAD = {"pending": 0, "at": 0.0}


def _save_head(sync: bool = False) -> bool:
    """Write the chain head atomically (temp file, then os.replace). Caller holds _CHAIN_LOCK. Never raises: a read-only
    volume must not stop the gateway answering, but it is counted and shows in /metrics as audit_head_write_error."""
    try:
        tmp = str(AUDIT_HEAD) + ".tmp"
        # built by hand (boot, seq and prev are hex and digits only): json.dumps and strftime were half the per-event cost
        data = ('{"boot":"%s","seq":%d,"prev":"%s","ts":"%s"}' % (_CHAIN["boot"], _CHAIN["seq"], _CHAIN["prev"],
                                                               time.strftime("%Y-%m-%dT%H:%M:%S%z"))).encode()
        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        try:
            os.write(fd, data)
            if sync:                                  # fsync only at boot and shutdown: per event it costs milliseconds
                os.fsync(fd)
        finally:
            os.close(fd)
        os.replace(tmp, AUDIT_HEAD)
        return True
    except OSError:
        _metrics["audit_head_write_error"] += 1
        return False


def _emit(event: dict) -> None:
    event.setdefault("ts", time.strftime("%Y-%m-%dT%H:%M:%S%z"))
    with _CHAIN_LOCK:
        _CHAIN["seq"] += 1
        event["chain"] = {"boot": _CHAIN["boot"], "seq": _CHAIN["seq"], "prev": _CHAIN["prev"]}
        _CHAIN["prev"] = h = chain_hash(event)
        audit.info(json.dumps({**event, "h": h}, default=str))
        _HEAD["pending"] += 1
        now = time.monotonic()
        if _HEAD["pending"] >= HEAD_EVERY or now - _HEAD["at"] >= HEAD_MAX_AGE_S:
            _HEAD.update(pending=0, at=now)
            _save_head()


def _read_head(path) -> tuple[dict | None, str]:
    """(head, state): state is 'ok', 'missing' or 'unreadable'."""
    try:
        raw = pathlib.Path(path).read_text("utf-8")
    except FileNotFoundError:
        return None, "missing"
    except OSError:
        return None, "unreadable"
    try:
        d = json.loads(raw)
        if (isinstance(d, dict) and isinstance(d.get("boot"), str) and isinstance(d.get("seq"), int) and d["seq"] >= 0
                and isinstance(d.get("prev"), str) and re.fullmatch(r"[0-9a-f]{64}", d["prev"])):
            return d, "ok"
    except ValueError:
        pass
    return None, "unreadable"


def _log_last(path) -> dict | None:
    """The last chained event in the audit log file, as {boot, seq, h, prev}; None when there is no file or no chained line."""
    try:
        with open(path, "rb") as f:
            f.seek(0, os.SEEK_END)
            f.seek(max(0, f.tell() - 262144))
            tail = f.read().decode("utf-8", "replace").splitlines()
    except OSError:
        return None
    for raw in reversed(tail):
        i = raw.find("{")
        try:
            ev = json.loads(raw[i:]) if i >= 0 else None
        except ValueError:
            continue
        if isinstance(ev, dict) and isinstance(ev.get("chain"), dict) and isinstance(ev.get("h"), str):
            c = ev["chain"]
            return {"boot": c.get("boot"), "seq": c.get("seq"), "h": ev["h"], "prev": c.get("prev")}
    return None


def chain_boot(head_path=None, log_path=None) -> dict:
    """Continue the chain across a restart. Reads the stored head, links the new run to the last hash of the old one, then
    writes a `boot` event (naming the previous run) and, if the head and the log disagree, an `audit_gap` event. A gap is
    NEVER repaired silently: it is recorded with both values and the chain continues from the log's real last line."""
    global AUDIT_HEAD
    if head_path:
        AUDIT_HEAD = pathlib.Path(head_path)
    log_path = log_path if log_path is not None else AUDIT_LOG_FILE
    head, hstate = _read_head(AUDIT_HEAD)
    last = _log_last(log_path) if log_path else None
    gap = None
    if head is None and last is None:
        base = {"boot": None, "seq": 0, "prev": _ZERO}
        status = "first_boot" if hstate == "missing" else "head_unreadable"
        if hstate == "unreadable":
            gap = {"reason": "the head file exists but cannot be read or is damaged", "head": None, "log_last": None}
    elif head is None:
        base = {"boot": last["boot"], "seq": last["seq"], "prev": last["h"]}
        status = "head_" + hstate
        gap = {"reason": f"the head file is {hstate} but the log has events", "head": None, "log_last": last}
    elif last is None or (last["boot"], last["seq"], last["h"]) == (head["boot"], head["seq"], head["prev"]):
        base, status = head, "continued"
    elif last["seq"] == head["seq"] + 1 and last.get("prev") == head["prev"]:
        # a crash between writing the log line and the head: the log is exactly one event ahead and linked to the head
        base, status = {"boot": last["boot"], "seq": last["seq"], "prev": last["h"]}, "continued_after_crash"
    else:
        base = {"boot": last["boot"], "seq": last["seq"], "prev": last["h"]}
        status = "gap"
        gap = {"reason": "the head file does not match the last line of the log (a tail was deleted, or a line edited)",
               "head": {k: head[k] for k in ("boot", "seq", "prev")}, "log_last": last}
    with _CHAIN_LOCK:
        _CHAIN.update(boot=secrets.token_hex(4), seq=int(base["seq"] or 0), prev=base["prev"])
    if gap:
        _emit({"decision": "audit_gap", "category": "audit", **gap})
    _emit({"decision": "boot", "category": "audit", "head_status": status, "first_boot": status == "first_boot",
           "previous_boot": base["boot"], "previous_seq": base["seq"]})
    with _CHAIN_LOCK:
        _save_head(sync=True)
    return {"status": status, "gap": bool(gap)}


@app.on_event("startup")
async def _chain_start() -> None:
    chain_boot()


_HTTP: httpx.AsyncClient | None = None


def _http() -> httpx.AsyncClient:
    """ONE pooled HTTP client for every outbound call: keep-alive connections are reused instead of a new TCP (and TLS)
    handshake per request. Each call still passes its own timeout."""
    global _HTTP
    if _HTTP is None or _HTTP.is_closed:
        _HTTP = httpx.AsyncClient(limits=httpx.Limits(max_connections=64, max_keepalive_connections=16, keepalive_expiry=30))
    return _HTTP


@app.on_event("shutdown")
async def _close_http() -> None:
    if _HTTP is not None:
        await _HTTP.aclose()
    baseline.save()                                  # keep what normal looks like across a restart
    with _CHAIN_LOCK:
        _save_head(sync=True)                        # the audit chain head reaches disk before we stop


_SLOTS: asyncio.Semaphore | None = None
_SLOTS_LOOP = None
_INFLIGHT = 0


def _slots() -> asyncio.Semaphore:
    """The in-flight limit for the running event loop (a semaphore belongs to one loop; test clients start their own)."""
    global _SLOTS, _SLOTS_LOOP
    loop = asyncio.get_running_loop()
    if _SLOTS is None or _SLOTS_LOOP is not loop:
        _SLOTS, _SLOTS_LOOP = asyncio.Semaphore(max(1, MAX_INFLIGHT)), loop
    return _SLOTS


_LAT_HIST = [0] * (len(LAT_BUCKETS_MS) + 1)        # cumulative-at-render histogram counts; the last cell is +Inf
_LAT_RECENT: deque = deque(maxlen=1000)             # the last 1000 latencies, for exact p50/p95/p99 on /v1/latency
# Which model really answered (doc 83): a quiet fall from the strong model to a small local rung must be visible. Only model
# names and times are kept (never prompt or answer text), in memory, the last SERVED_WINDOW_S, at most SERVED_CAP calls.
SERVED_WINDOW_S = 24 * 3600
SERVED_CAP = 2000
_SERVED: deque = deque(maxlen=SERVED_CAP)           # (ts, requested alias, served model, weak)


def _note_served(requested: str, served: str, now: float | None = None) -> None:
    _SERVED.append((time.time() if now is None else now, requested, served, answering.weak(served)))


def _served_report(requested: str = "", now: float | None = None) -> dict:
    cut = (time.time() if now is None else now) - SERVED_WINDOW_S
    while _SERVED and _SERVED[0][0] < cut:            # oldest first: drop what fell out of the window
        _SERVED.popleft()
    rows = [e for e in _SERVED if e[0] >= cut and (not requested or e[1] == requested)]
    tally: dict[str, list] = {}
    for _ts, _asked, served, weak in rows:
        t = tally.setdefault(served, [0, weak])
        t[0] += 1
    by = sorted(({"served": k, "calls": v[0], "weak": v[1]} for k, v in tally.items()), key=lambda r: (-r["calls"], r["served"]))
    weak_n = sum(1 for e in rows if e[3])
    return {"window_h": SERVED_WINDOW_S // 3600, "calls": len(rows), "by_served": by,
            "weak_share": round(weak_n / len(rows), 3) if rows else 0.0}


def _observe_latency(ms: float) -> None:
    for i, b in enumerate(LAT_BUCKETS_MS):
        if ms <= b:
            _LAT_HIST[i] += 1
            break
    else:
        _LAT_HIST[-1] += 1
    _LAT_RECENT.append(ms)


def _percentile(values: list[float], q: float) -> float:
    if not values:
        return 0.0
    s = sorted(values)
    return s[min(len(s) - 1, max(0, int(round(q * (len(s) - 1)))))]


async def _fetch_json(url: str) -> dict:
    r = await _http().get(url, timeout=5)
    r.raise_for_status()
    return r.json()


async def _authn(request: Request, endpoint: str, verify: bool = False) -> identity.Identity:
    """Authenticate + authorise the caller for `endpoint`; a refusal is audited (who, from where, why) and returned as 401/403/429."""
    ip = request.client.host if request.client else "unknown"
    try:
        ident = await AUTH.authenticate(request.headers, ip, _fetch_json, verify=verify)
        AUTH.authorize(ident, endpoint, verify=verify)
        return ident
    except identity.AuthError as e:
        _metrics["auth_denied"] += 1
        _emit({"decision": "auth_denied", "endpoint": endpoint, "reason": e.code, "client_ip": ip, "category": "LLM06", **_refused_fp(request)})
        raise HTTPException(e.status, detail={"error": {"type": "authentication_error" if e.status == 401 else "authorization_error",
                                                        "code": e.code, "message": e.message}}) from e


_TP: ContextVar[str] = ContextVar("traceparent", default="")      # the current request's trace context, read where the upstream call is made
_TRACEPARENT = re.compile(r"^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$")


def _trace(request: Request) -> tuple[str, str]:
    """W3C Trace Context: keep the caller's trace id when it sent a valid `traceparent`, else start a trace; always a fresh span for this hop.
    Lets one request be followed from the browser through the gateway to the router in any OpenTelemetry-compatible tool, with no dependency."""
    m = _TRACEPARENT.match(request.headers.get("traceparent", "").strip().lower())
    trace_id = m.group(1) if m and m.group(1) != "0" * 32 else secrets.token_hex(16)
    return trace_id, secrets.token_hex(8)


def _texts(messages: list) -> list[tuple[dict, str, str]]:
    """Every text the model will read, as (holder, key, role): a plain string, and each text part of a multi-part message
    (OpenAI's [{"type": "text", "text": ...}]), so a prompt sent as parts cannot step around the rails. The user's and tools'
    words, and the system message too: chat apps put retrieved documents there, the usual road for indirect injection.
    Prior `assistant` turns are inspected as well: the conversation history (and any chat memory replayed into it) is
    attacker-influenced on a shared or long-lived thread, so an override planted in an earlier turn is caught like any
    other untrusted input instead of trusted for wearing the model's role (ASI06 memory and context poisoning, G10)."""
    out = []
    for m in messages:
        if not isinstance(m, dict) or m.get("role") not in ("user", "tool", "system", "assistant"):
            continue
        c = m.get("content")
        if isinstance(c, str):
            out.append((m, "content", m["role"]))
        elif isinstance(c, list):
            out += [(part, "text", m["role"]) for part in c
                    if isinstance(part, dict) and part.get("type") in ("text", "input_text") and isinstance(part.get("text"), str)]
    return out


def _findings(fs: list[guardrails.Finding]) -> list[dict]:
    return [f.__dict__ for f in fs]


@app.get("/healthz")
async def healthz() -> dict:
    out = {"status": "ok", "mode": MODE, "auth": AUTH.cfg.mode, "upstream": "mock" if UPSTREAM == "mock" else "configured",
           "detectors": active_detectors(), "provider_keys": provider_keys.state()}
    if out["provider_keys"] == "plain":
        out["provider_keys_warning"] = provider_keys.PLAIN_WARNING
    return out


@app.get("/version")
async def version() -> dict:
    """Runtime version surface (SemVer). `commit` is populated when built in CI (GIT_COMMIT)."""
    return {"product": "SecuRAX", "component": "llm-gateway",
            "version": SECURAX_VERSION, "api_version": app.version,
            "commit": os.getenv("GIT_COMMIT", "unknown"),
            "build": os.getenv("SECURAX_BUILD", "")}     # e.g. "v0.1.0+74 · 21006c7": changes with every commit


_usage: dict[str, float] = defaultdict(float)     # metering for usage reports / SLA dashboards / billing


@app.get("/metrics", response_class=PlainTextResponse)
async def metrics(request: Request) -> str:
    await _authn(request, "metrics")
    lines = ["# TYPE guardrail_events_total counter"]
    lines += [f'guardrail_events_total{{event="{k}"}} {v}' for k, v in sorted(_metrics.items())]
    lines += ["# TYPE guardrail_tokens_total counter"]
    lines += [f'guardrail_tokens_total{{kind="{k}"}} {int(_usage[f"tokens_{k}"])}' for k in ("prompt", "completion", "reasoning")]
    lines += ["# TYPE guardrail_request_latency_ms histogram"]
    cum = 0
    for b, n in zip(LAT_BUCKETS_MS, _LAT_HIST):
        cum += n
        lines.append(f'guardrail_request_latency_ms_bucket{{le="{b}"}} {cum}')
    lines += [f'guardrail_request_latency_ms_bucket{{le="+Inf"}} {cum + _LAT_HIST[-1]}',
              f"guardrail_request_latency_ms_sum {_usage['latency_ms_sum']:.0f}", f"guardrail_request_latency_ms_count {cum + _LAT_HIST[-1]}",
              "# TYPE guardrail_inflight gauge", f"guardrail_inflight {_INFLIGHT}"]
    st = actions.stats()            # the rejection pipeline (app/actions.py): proposals, outcomes, rejections by stage
    lines += ["# TYPE guardrail_actions_total counter"]
    lines += [f'guardrail_actions_total{{outcome="{k}"}} {st[k]}'
              for k in ("proposals", "rejected", "asked", "executed", "replayed", "undone", "failed")]
    lines += [f'guardrail_action_rejections_total{{stage="{s}"}} {n}' for s, n in st["rejected_by_stage"].items()]
    return "\n".join(lines) + "\n"


@app.get("/v1/slo")
async def slo(request: Request) -> dict:
    """Service-level objectives since start: are we inside target, and how much error budget is left (1.0 = untouched,
    0 = spent, negative = overspent). Spend it on change; when it runs out, fix reliability before shipping features."""
    await _authn(request, "metrics")
    total, bad = int(_metrics["sli_total"]), int(_metrics["sli_bad"])
    avail = 1.0 if total == 0 else (total - bad) / total
    allowed = (1 - SLO_AVAILABILITY) * total
    v = list(_LAT_RECENT)
    fast = 1.0 if not v else sum(1 for x in v if x <= SLO_LATENCY_MS) / len(v)
    allowed_slow = (1 - SLO_LATENCY_TARGET) * len(v)
    return {
        "availability": {"target": SLO_AVAILABILITY, "actual": round(avail, 5), "requests": total, "failed": bad,
                         "budget_remaining": 1.0 if allowed == 0 else round(1 - bad / allowed, 3), "met": avail >= SLO_AVAILABILITY},
        "latency": {"target": SLO_LATENCY_TARGET, "threshold_ms": SLO_LATENCY_MS, "actual": round(fast, 5), "samples": len(v),
                    "budget_remaining": 1.0 if allowed_slow == 0 else round(1 - sum(1 for x in v if x > SLO_LATENCY_MS) / allowed_slow, 3),
                    "met": fast >= SLO_LATENCY_TARGET},
    }


@app.get("/v1/latency")
async def latency(request: Request) -> dict:
    """p50 / p95 / p99 of the last 1000 model calls, in ms. The average is shown only next to them, never alone."""
    await _authn(request, "metrics")
    v = list(_LAT_RECENT)
    return {"samples": len(v), "p50_ms": _percentile(v, 0.50), "p95_ms": _percentile(v, 0.95), "p99_ms": _percentile(v, 0.99),
            "avg_ms": round(sum(v) / len(v), 1) if v else 0.0, "inflight": _INFLIGHT, "max_inflight": MAX_INFLIGHT}


@app.post("/v1/guardrails/inspect")
async def inspect(body: dict, request: Request) -> dict:
    """Stand-alone scan endpoint used by the agent for RAG chunks and by CI tests."""
    await _authn(request, "inspect")
    text, direction = body.get("text", ""), body.get("direction", "input")
    if direction == "input":
        v = guardrails.inspect_input(text, MAX_CHARS)
    else:
        v = guardrails.inspect_output(text, ALLOWED_DOMAINS, CANARIES)
    res = RES.decide("", v.findings, "", request.headers.get("x-data-class", ""), request.headers.get("x-ticket-where"))
    if res.action == "blocked" and res.where != "any":   # a scan reaches no model, so only an asked-for place refuses it; a class just withholds detectors
        raise HTTPException(403, "Request refused: this data may not be processed where a detector runs. " + res.reason)
    v.findings += await run_detectors(text, direction, allow=lambda n: RES.detector_allowed(res.cls, n, res.where))
    allowed = v.allowed and not any(f.severity in guardrails.BLOCKING and not f.rule.startswith("PII-")
                                    for f in v.findings)
    return {"allowed": allowed, "risk": v.risk, "text": v.text, "findings": _findings(v.findings)}


async def _call_upstream(payload: dict) -> dict:
    if UPSTREAM == "mock":
        msgs = payload.get("messages") or []
        last = (msgs[-1].get("content") if msgs and isinstance(msgs[-1], dict) else "") or ""
        return {"id": "mock", "object": "chat.completion", "model": payload.get("model", "mock"),
                "choices": [{"index": 0, "finish_reason": "stop",
                             "message": {"role": "assistant", "content": f"[mock-llm] You said: {last}"}}]}
    headers = {"Authorization": f"Bearer {UPSTREAM_KEY}"} if UPSTREAM_KEY else {}
    if _TP.get():
        headers["traceparent"] = _TP.get()
    r = await _http().post(f"{UPSTREAM.rstrip('/')}/chat/completions", json=payload, headers=headers, timeout=UPSTREAM_TIMEOUT)
    r.raise_for_status()
    data = r.json()
    # LiteLLM prices each call from its own price list (US dollars); kept under a private key the gateway strips before it
    # answers (app/spend.py). The gateway always asks for the whole reply, so the header is always there when LiteLLM knows.
    cost = r.headers.get("x-litellm-response-cost")
    if isinstance(data, dict) and cost:
        try:
            data["_cost_usd"] = float(cost)
        except ValueError:
            pass
    return data


def _better_chat(payload: dict, there, principal: str) -> tuple[dict | None, str]:
    """The same question, addressed to the better paid model, or (None, why not). Its share of the day is set aside here. Every "no" has the
    usual model answer: what may not leave, a person's stop, a spent limit or a long question never ends in a refusal."""
    if not careful.eligible(payload):
        return None, "the question uses tools"
    if there.action != "allow":
        return None, "this may not leave the usual place"
    if killswitch.stopped(spend.BEST):
        return None, "a person switched the better model off"
    if len(json.dumps(payload.get("messages"), ensure_ascii=False, default=str)) > 24_000:
        return None, "the question is long"
    if spend.over(spend.provider_of(spend.BEST)) or (spend.limit() and spend.total_spent() + spend.MOST > spend.limit()) or budget.refusal(principal):
        return None, "this month's limit is reached"
    try:
        room = int(payload.get("max_completion_tokens") or payload.get("max_tokens") or 2000)
    except (TypeError, ValueError):
        room = 2000
    if not spend.reserve(spend.BEST):
        return None, "today's limit is reached"
    body = {k: v for k, v in payload.items() if k != "max_completion_tokens"}
    return {**body, "model": spend.BEST, "n": 1, "max_tokens": max(1, min(2000, room)) + 2000}, ""      # 2,000 more to think with


async def _spend_providers() -> None:
    """Learn which provider each model belongs to from LiteLLM's /model/info, at most every 10 minutes. A failure keeps the
    last map (or none: then a cloud model counts as 'cloud' and still meets a cap)."""
    if not spend.stale() or UPSTREAM == "mock":
        return
    headers = {"Authorization": f"Bearer {UPSTREAM_KEY}"} if UPSTREAM_KEY else {}
    try:
        r = await _http().get(f"{UPSTREAM.rstrip('/')}/model/info", headers=headers, timeout=3)
        r.raise_for_status()
        spend.learn(r.json())
    except (httpx.HTTPError, ValueError):
        spend._providers["at"] = time.time()


@app.get("/readyz")
async def readyz() -> JSONResponse:
    """READINESS (vs /healthz = liveness): can this gateway actually serve a chat right now? True only when
    the model router behind it is up. Compose gates dependants on this, so nothing starts against a router
    that is still booting — the "reports healthy but every request fails / lists half the models" window
    that a fresh `./securax up` used to have (found by the sandbox, not by a unit test)."""
    if UPSTREAM == "mock":
        return JSONResponse({"ready": True, "upstream": "mock"})
    base = UPSTREAM.rstrip("/")
    base = base[:-3] if base.endswith("/v1") else base
    try:
        r = await _http().get(f"{base}/health/readiness", timeout=3)
        if r.status_code == 200:
            return JSONResponse({"ready": True})
        return JSONResponse({"ready": False, "reason": f"router returned {r.status_code}"}, status_code=503)
    except Exception as exc:  # noqa: BLE001
        return JSONResponse({"ready": False, "reason": f"router unreachable: {type(exc).__name__}"}, status_code=503)


async def _upstream_model_ids() -> list[str]:
    """Ask the LiteLLM router which models are actually live, so enabling a provider plugin makes
    it appear in Chat with no gateway change. Returns [] if the upstream can't be reached."""
    if UPSTREAM == "mock":
        return []
    headers = {"Authorization": f"Bearer {UPSTREAM_KEY}"} if UPSTREAM_KEY else {}
    try:
        r = await _http().get(f"{UPSTREAM.rstrip('/')}/models", headers=headers, timeout=5)
        r.raise_for_status()
        data = r.json().get("data", [])
        return [m["id"] for m in data if isinstance(m, dict) and m.get("id")]
    except Exception:
        return []


@app.get("/v1/models")
async def models(request: Request) -> dict:
    """OpenAI-compatible model list so chat UIs (Open WebUI, AnythingLLM) can discover and select a
    model through the gateway. It mirrors the LiteLLM router's LIVE models (so a newly enabled
    provider plugin shows up automatically), and falls back to SERVED_MODELS when the router can't
    be reached. `bank-assistant` = fast default (cloud Gemini, local fallback); `-local` = sovereign."""
    ident = await _authn(request, "models")
    ids = await _upstream_model_ids()
    if not ids:
        ids = [m.strip() for m in os.getenv("SERVED_MODELS", "bank-assistant,bank-assistant-local,builder").split(",") if m.strip()]
    # stable de-dup preserving order
    seen: set[str] = set()
    ids = [i for i in ids if not (i in seen or seen.add(i))]
    ids = [i for i in ids if not reserved.is_reserved(i) or reserved.allowed(ident)]
    ids += careful.aliases(ids)              # `<chat model>-careful`: draft, check each claim, rewrite (app/careful.py)
    return {"object": "list",
            "data": [{"id": i, "object": "model", "created": 0, "owned_by": "securax"} for i in ids]}


def _sse_from_completion(resp: dict, chunk_chars: int = 60):
    """Re-emit a FINISHED, already-inspected completion as an OpenAI-style server-sent-event stream.

    Why not pass tokens straight through? The output rails (canary leak, secret/exfil patterns, withhold-on-
    block, detector verdicts) need the COMPLETE reply, and this gateway is fail-closed — it must never relay
    text it has not inspected. So the gateway always takes the upstream reply whole, inspects it, and only
    then streams it to the client. Chat UIs (Open WebUI streams by default) get a valid stream; the security
    guarantee is unchanged. Cost: the reply appears when complete rather than token-by-token."""
    choice = (resp.get("choices") or [{}])[0]
    msg = choice.get("message") or {}
    base = {"id": resp.get("id") or "chatcmpl-" + uuid.uuid4().hex[:12], "object": "chat.completion.chunk",
            "created": resp.get("created") or int(time.time()), "model": resp.get("model") or ""}

    def frame(delta: dict, finish: str | None = None, extra: dict | None = None) -> str:
        body = {**base, "choices": [{"index": 0, "delta": delta, "finish_reason": finish}]}
        if extra:
            body.update(extra)
        return "data: " + json.dumps(body) + "\n\n"

    yield frame({"role": "assistant", "content": ""})
    content = msg.get("content") or ""
    for i in range(0, len(content), chunk_chars):
        yield frame({"content": content[i:i + chunk_chars]})
    if msg.get("tool_calls"):
        yield frame({"tool_calls": [{**tc, "index": i} for i, tc in enumerate(msg["tool_calls"])]})
    yield frame({}, choice.get("finish_reason") or "stop", {"usage": resp["usage"]} if resp.get("usage") else None)
    yield "data: [DONE]\n\n"


# Idempotency keys (the Stripe pattern): a client that retries after a timeout or a 503 sends the SAME `Idempotency-Key`,
# and gets the first answer back instead of a second model call: no double cost, and an agent never runs a tool call twice.
# Same key + different body = 422 (a bug in the client); same key while the first call still runs = 409. Kept 24 h, newest 1,000.
IDEM_TTL_S = float(os.getenv("IDEMPOTENCY_TTL_S", str(24 * 3600)))
_IDEM: "OrderedDict[str, dict]" = OrderedDict()
_IDEM_CTX: ContextVar[str] = ContextVar("idem", default="")


def _idem_purge(now: float) -> None:
    while _IDEM and (len(_IDEM) > 1000 or now - next(iter(_IDEM.values()))["t"] > IDEM_TTL_S):
        _IDEM.popitem(last=False)


@app.get("/v1/spend")
async def spend_report(request: Request) -> dict:
    """This month's spend per AI provider in rupees, against each provider's cap (app/spend.py)."""
    await _authn(request, "metrics")
    return spend.report()


@app.get("/v1/budget")
async def budget_report(request: Request) -> dict:
    """Every caller's AI allowance and spend today and this month (callers are hashed ids, never keys)."""
    await _authn(request, "metrics")
    return budget.report()


@app.get("/v1/served")
async def served_report(request: Request, model: str = "") -> dict:
    """Which model answered over the last 24 h (optionally for one requested alias), and the share a weak fallback served."""
    await _authn(request, "metrics")
    return _served_report(model)


@app.get("/v1/anomalies")
async def anomalies_report(request: Request) -> dict:
    """The last 50 unusual uses of a caller's key (doc 92): a burst, a model it never asked for, or an hour it is never active in."""
    await _authn(request, "metrics")
    return baseline.report()


def _operator(ident: identity.Identity, request: Request) -> None:
    """Approvals are an operator action: allowed to an authenticated caller (when auth is on) or on loopback (the person on
    the box, the laptop default). Never to an anonymous caller from off-box."""
    ip = request.client.host if request.client else ""
    if ident.method == "none" and ip not in ("127.0.0.1", "::1"):
        raise HTTPException(403, detail={"error": {"type": "authorization_error", "code": "operator_only",
                                                   "message": "approvals are operator-only (authenticated, or on loopback)"}})


def _audit_approval_timeouts() -> None:
    for ev in approvals.sweep():
        _emit({"decision": "tool_approval_expired", "kind": ev["kind"], "approval_id": ev["approval_id"],
               "tool": ev["tool"], "args_hash": ev["args_hash"][:16], "category": "LLM06"})


async def _requester(ident: identity.Identity, request: Request) -> str:
    """Who asked for a call that may need approval, identified even with AUTH_MODE=off."""
    if ident.method == "none":
        ident = await AUTH.identify(request.headers, _fetch_json)
    return ident.subject if ident.method != "none" else approvals.UNIDENTIFIED


@app.get("/v1/approvals")
async def approvals_list(request: Request) -> dict:
    """Tool calls waiting for a human to approve or refuse (doc 124). `./securax approvals` and the Command Center read this."""
    ident = await _authn(request, "approvals")
    _operator(ident, request)
    _audit_approval_timeouts()
    return {"pending": approvals.pending()}


@app.post("/v1/approvals/{pid}/approve")
async def approvals_grant(pid: str, request: Request) -> dict:
    """A human grants ONE pending tool call (doc 124): a single-use, TTL-bound approval scoped to its exact (tool, args).
    `./securax approve <id>` or the Command Center calls this. Audited. Operator-only, and the approval queue refuses a service key or the requester."""
    local = request.client is not None and request.client.host in ("127.0.0.1", "::1")
    _audit_approval_timeouts()                                        # before pending(), which drops expired ones unaudited
    if local and all(p["id"] != pid for p in approvals.pending()):   # refused, used or never asked for: nothing to approve
        raise HTTPException(404, detail={"error": {"type": "not_found", "code": "no_such_approval",
                                                   "message": f"no pending approval '{pid}'"}})
    if not (AUTH.cfg.jwks or AUTH.cfg.jwks_url or AUTH.cfg.hs256_secret):
        _emit({"decision": "tool_approval_refused", "approval_id": pid, "reason": "no_sign_in_set_up", "category": "LLM06"})
        raise HTTPException(403, detail={"error": {"type": "authorization_error", "code": "no_sign_in", "message":
                            "Nobody can approve yet: no sign-in is set up. Next: add your sign-in provider's OIDC_ISSUER, "
                            "OIDC_AUDIENCE and OIDC_JWKS_URL to local/compose/.env, then restart."}})
    ident = await _authn(request, "metrics", verify=True)
    _operator(ident, request)
    by = ident.subject if ident.method != "none" else "loopback-operator"
    try:
        granted = approvals.grant(pid, by=by, approver=ident)
    except PermissionError as e:
        _emit({"decision": "tool_approval_refused", "approval_id": pid, "by": by, "reason": str(e), "category": "LLM06"})
        raise HTTPException(403, detail={"error": {"type": "authorization_error", "code": "not_an_approver",
                                                   "message": str(e)}}) from None
    except KeyError:
        raise HTTPException(404, detail={"error": {"type": "not_found", "code": "no_such_approval",
                                                   "message": f"no pending approval '{pid}'"}}) from None
    _emit({"decision": "tool_approval_granted", "approval_id": pid, "tool": granted["tool"],
           "args_hash": granted["args_hash"][:16], "by": by, "category": "LLM06",
           "client_ip": request.client.host if request.client else "unknown"})
    return {"approved": granted}


@app.post("/v1/approvals/{pid}/refuse")
async def approvals_refuse(pid: str, request: Request) -> dict:
    """A human refuses ONE pending tool call (doc 124): it is removed and can never be granted. `./securax refuse <id>`
    or the Command Center calls this. Audited. Operator-only."""
    ident = await _authn(request, "approvals")
    _operator(ident, request)
    _audit_approval_timeouts()
    by = ident.subject if ident.method != "none" else "loopback-operator"
    try:
        refused = approvals.refuse(pid, by=by)
    except KeyError:
        raise HTTPException(404, detail={"error": {"type": "not_found", "code": "no_such_approval",
                                                   "message": f"no pending approval '{pid}'"}}) from None
    _emit({"decision": "tool_approval_refused", "approval_id": pid, "tool": refused["tool"],
           "args_hash": refused["args_hash"][:16], "by": by, "category": "LLM06",
           "client_ip": request.client.host if request.client else "unknown"})
    return {"refused": refused}


# The deterministic backbone (app/gate.py, app/actions.py): every write an AI proposes passes ONE pipeline (schema, types, the
# decision gate and policy, an idempotency key, the audit chain) before it touches stored state. The AI proposes, code decides.
@app.post("/v1/actions/propose")
async def actions_propose(request: Request) -> JSONResponse:
    """Propose one action. 200 executed (with its undo window), 202 waiting for a person (an approval with the gate's reasons),
    422 rejected (stage, code, field: regenerate or escalate; nothing was written), 409 the write itself failed."""
    ident = await _authn(request, "chat")
    _audit_approval_timeouts()
    ip = request.client.host if request.client else "unknown"
    principal = hashlib.sha256(f"{ident.subject or ip}".encode()).hexdigest()[:12]
    if _rate_limited(principal):
        _metrics["rate_limited"] += 1
        _emit({"decision": "rate_limited", "endpoint": "actions", "principal": principal, "category": "LLM10"})
        raise HTTPException(429, "rate limit exceeded", headers={"Retry-After": "60"})
    try:
        proposal = await request.json()
    except ValueError:
        proposal = None
    out = actions.submit(proposal, emit=_emit, principal=principal,
                         requester=await _requester(ident, request))
    _metrics[f"action_{out['status']}"] += 1
    code = {"executed": 200, "ask": 202, "rejected": 422, "failed": 409}[out["status"]]
    return JSONResponse(status_code=code, content=out)


@app.get("/v1/actions")
async def actions_list(request: Request) -> dict:
    """The action ledger, newest first: what ran, why, and until when it can be undone (no payload values, a redacted preview)."""
    ident = await _authn(request, "metrics")
    _operator(ident, request)
    return {"actions": actions.ledger()}


@app.post("/v1/actions/{aid}/undo")
async def actions_undo(aid: str, request: Request) -> dict:
    """A person takes back an action inside its undo window. Operator-only; audited."""
    ident = await _authn(request, "metrics")
    _operator(ident, request)
    by = ident.subject if ident.method != "none" else "loopback-operator"
    try:
        return actions.undo(aid, emit=_emit, by=by)
    except KeyError:
        raise HTTPException(404, detail={"error": {"type": "not_found", "code": "no_such_action",
                                                   "message": f"no action '{aid}'"}}) from None
    except ValueError as e:
        raise HTTPException(409, detail={"error": {"type": "conflict", "code": "cannot_undo", "message": str(e)}}) from None


@app.get("/v1/actions/stats")
async def actions_stats(request: Request) -> dict:
    """Counts since start: proposals, rejections by stage, asks, executions, undos; the rejection rate and the model share."""
    await _authn(request, "metrics")
    return actions.stats()


def _note_behaviour(principal: str, model: str, ident: identity.Identity, req_id: str, who: dict) -> None:
    """Per-caller baseline (app/baseline.py): detection only, never blocks, never sees prompt or answer text."""
    try:
        name = ident.subject if ident.method == "api_key" else principal      # a key's name helps a person revoke it; never a JWT subject
        found = baseline.observe(principal, model, name=name)
    except Exception:  # noqa: BLE001 - a detector fault must never fail the call it watches
        _metrics["baseline_error"] += 1
        return
    for a in found:
        _metrics[f"anomaly_{a['kind']}"] += 1
        _emit({"req_id": req_id, **who, "decision": "anomaly", "kind": a["kind"], "detail": a["detail"],
               "category": "LLM10/anomalous-use"})


@app.post("/v1/chat/completions")
async def chat(request: Request, authorization: str | None = Header(default=None)):
    key = (request.headers.get("idempotency-key") or "").strip()
    if not key:
        return await _chat(request, authorization)
    if len(key) > 128:
        raise HTTPException(400, "Idempotency-Key must be at most 128 characters")
    body = hashlib.sha256(await request.body()).hexdigest()
    scope = authorization or (request.client.host if request.client else "anon")       # one caller's key never matches another's
    ck = hashlib.sha256(f"{scope}\n{key}".encode()).hexdigest()
    now = time.time()
    _idem_purge(now)
    e = _IDEM.get(ck)
    if e:
        if e["body"] != body:
            raise HTTPException(422, "this Idempotency-Key was already used with a different request body")
        if e["state"] == "pending":
            raise HTTPException(409, "a request with this Idempotency-Key is still running", headers={"Retry-After": "5"})
        await _authn(request, "chat")                       # a replay is still an authenticated, authorised call
        _metrics["idempotent_replay"] += 1
        hdr = {**e["echo"], "Idempotent-Replayed": "true"}
        if e["stream"]:
            return StreamingResponse(_sse_from_completion(e["resp"]), media_type="text/event-stream",
                                     headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no", **hdr})
        return JSONResponse(e["resp"], headers=hdr)
    _IDEM[ck] = {"state": "pending", "body": body, "t": now}
    tok = _IDEM_CTX.set(ck)
    try:
        return await _chat(request, authorization)
    finally:
        _IDEM_CTX.reset(tok)
        if _IDEM.get(ck, {}).get("state") == "pending":     # failed or refused: the key is free again for a real retry
            _IDEM.pop(ck, None)


async def _chat(request: Request, authorization: str | None) -> JSONResponse:
    ident = await _authn(request, "chat")
    _metrics["sli_total"] += 1
    payload = await request.json()
    # Careful mode (app/careful.py, doc 89): the alias `<name>-careful` runs on `<name>` and asks for the check, as does the header.
    base, by_alias = careful.split_alias(str(payload.get("model") or "")) if isinstance(payload, dict) else ("", False)
    if by_alias:
        payload["model"] = base
    want_careful = careful.wanted(by_alias, request.headers)
    asked = str(payload.get("model") or "") if isinstance(payload, dict) else ""    # the alias asked for, before any reroute
    req_id = str(uuid.uuid4())
    # Authenticated callers are rate-limited and audited by their verified subject; anonymous ones (AUTH_MODE off/optional) as before.
    caller = ident.subject if ident.method != "none" else (authorization or (request.client.host if request.client else "anon"))
    principal = hashlib.sha256(caller.encode()).hexdigest()[:12]
    trace_id, span_id = _trace(request)
    who = {"principal": principal, "trace_id": trace_id, **(ident.audit() if ident.method != "none" else {}),
           "client_ip": request.client.host if request.client else "unknown"}

    _note_behaviour(principal, asked, ident, req_id, who)       # counted before any refusal, so a refused flood still shows

    if _rate_limited(principal):
        _metrics["rate_limited"] += 1
        _emit({"req_id": req_id, **who, "decision": "rate_limited", "category": "LLM10"})
        raise HTTPException(429, "rate limit exceeded", headers={"Retry-After": "60"})

    # A model kept for named people (app/reserved.py): anyone else is told no, and nobody can make it act.
    if reserved.is_reserved(asked):
        if not reserved.allowed(ident):
            _emit({"req_id": req_id, **who, "decision": "reserved", "model": asked, "category": "LLM06"})
            raise HTTPException(403, "this model is kept for the person who asked for it; every other model still answers")
        reserved.talk_only(payload)

    # Human-in-command: a person stopped this model (or all AI) with `./securax ai stop`. Nothing is sent anywhere.
    stop = killswitch.stopped(payload.get("model") or "")
    if stop:
        _metrics["ai_suspended"] += 1
        _emit({"req_id": req_id, **who, "decision": "suspended", "model": payload.get("model"), "stopped": stop,
               "category": "RBI-MRM/human-in-command"})
        what = "All AI is" if stop["scope"] == "all" else f"The model '{stop['scope']}' is"
        return JSONResponse(status_code=503, headers={"Retry-After": "300"}, content={"error": {
            "type": "ai_suspended", "req_id": req_id, "stopped_by": stop.get("by"), "since": stop.get("at"),
            "message": f"{what} switched off by a person ({stop.get('reason') or 'no reason given'}). "
                       "A human handles this instead; ask the person who runs this service."}})
    # Provider keys sealed at rest (doc 105 G9): a locked store fails closed, in plain words, before anything goes upstream.
    if provider_keys.state() == "locked":
        _metrics["provider_keys_locked"] += 1
        _emit({"req_id": req_id, **who, "decision": "provider_keys_locked", "model": payload.get("model"), "category": "LLM10"})
        return JSONResponse(status_code=503, headers={"Retry-After": "300"}, content={"error": {
            "type": "provider_keys_locked", "req_id": req_id, "message": provider_keys.LOCKED_MESSAGE}})
    # Rupee cap per provider (app/spend.py; owner: Rs 1,000 a month each). At the cap, the local model answers instead, said
    # plainly in a header and the audit log: never a silent failure, never a bill past the line.
    await _spend_providers()
    spend_fallback: dict | None = None
    head = spend.provider_of(str(payload.get("model") or ""), RES.model_zone(str(payload.get("model") or "")) == "local")
    if spend.over(head):
        spend_fallback = {"provider": head, "asked": payload.get("model"), "answered_by": spend.fallback_model()}
        payload["model"] = spend.fallback_model()
        _metrics["spend_cap_fallback"] += 1
        _emit({"req_id": req_id, **who, "decision": "spend_cap_fallback", **spend_fallback,
               "spent_inr": round(spend.spent(head), 2), "cap_inr": spend.cap(head), "category": "LLM10/cost"})
    cost_inr = [0.0]
    # AI allowance (app/budget.py): daily and monthly tokens per caller, cloud models only by default. Agents use far more
    # tokens than chat, so a runaway loop meets a ceiling a person chose, not the provider's bill.
    over = budget.refusal(principal) if budget.counts(RES.model_zone(payload.get("model") or "")) else None
    if over:
        _metrics["budget_exhausted"] += 1
        _emit({"req_id": req_id, **who, "decision": "budget_exhausted", **over, "category": "LLM10/cost"})
        word = "today's" if over["period"] == "day" else "this month's"
        raise HTTPException(429, f"{word} AI allowance for this caller ({over['limit']:,} tokens) is used up; it resets {over['resets']}. "
                                 f"The private local model still answers, or a person can extend it: "
                                 f"./securax ai budget extend --{over['period']} --tokens N --reason \"...\"",
                            headers={"Retry-After": "3600"})

    messages = payload.get("messages", [])
    if not isinstance(messages, list) or not messages:
        raise HTTPException(400, "`messages` must be a non-empty list")
    in_findings: list[guardrails.Finding] = []
    inspected: list[tuple[dict, guardrails.Verdict]] = []
    for holder, key, role in _texts(messages):           # 1) deterministic rails first: local, no text leaves the gateway
        v = (guardrails.inspect_context(holder[key]) if role == "system" else guardrails.inspect_input(holder[key], MAX_CHARS))
        in_findings += v.findings
        inspected.append((holder, key, v))
    # 2) data residency: classify by what was found + who is asking, and decide where this may be processed BEFORE anything is sent on
    res = RES.decide(payload.get("model") or "", in_findings, ident.data_class, request.headers.get("x-data-class", ""),
                     request.headers.get("x-ticket-where"))
    if RES.mode != "off" or res.where != "any":
        who["residency"] = res.audit()
    if res.action == "blocked":
        _metrics["residency_blocked"] += 1
        _emit({"req_id": req_id, **who, "decision": "residency_blocked", "category": "DPDP/data-localisation"})
        return JSONResponse(status_code=403, content={"error": {"type": "data_residency", "req_id": req_id,
                            "message": "Request refused: this data may not be processed where the requested model runs. " + res.reason}})
    if res.action == "rerouted":
        _metrics["residency_rerouted"] += 1
        payload["model"] = res.model
    # 3) model-based detectors, on the REDACTED text, and never a cloud detector for a class that may not leave
    for holder, key, v in inspected:
        det = await run_detectors(v.text, "input", allow=lambda n: RES.detector_allowed(res.cls, n, res.where))
        v.findings += det
        in_findings += det
        holder[key] = v.text  # redacted / normalised text goes upstream

    blocking = [f for f in in_findings if f.severity in guardrails.BLOCKING and not f.rule.startswith("PII-")]
    if blocking and MODE == "enforce":
        _metrics["blocked_input"] += 1
        _emit({"req_id": req_id, **who, "decision": "block", "stage": "input",
               "findings": _findings(in_findings)})
        # Distinguish "your prompt matched a rule" from "a model detector is OFFLINE and we are
        # fail-closed". The second is an availability problem, not a verdict on the user's text, and
        # chat UIs that only show `message` must not make it look like the prompt was malicious.
        offline = all(f.rule.startswith("DET-unavailable-") for f in blocking)
        message = ("Request blocked: a security detector is offline and the gateway is fail-closed. "
                   "Run ./securax doctor, or ./securax guard off to rely on the built-in rails only."
                   if offline else "Request blocked by AI security policy.")
        return JSONResponse(status_code=400, content={
            "error": {"type": "guardrail_violation", "req_id": req_id,
                      "reason": "detector_unavailable" if offline else "policy",
                      "message": message,
                      "rules": sorted({f.rule for f in blocking})}})

    # 4) accuracy without prompt engineering (app/answering.py, doc 89): today's date and the answer rules a careful expert
    #    would write go first in a person's conversation. Exact-format callers and chat apps' housekeeping are left alone.
    do_careful = want_careful and careful.eligible(payload, request.headers)     # decided before the rules are added
    ruled = answering.apply(payload, request.headers)
    if ruled:
        _metrics["answer_rules"] += 1

    # The better model first, for a person's conversation (owner 2027-01-02: Rs 5 a day, hosts that keep nothing, the usual model behind it).
    better, passed_over = None, ""
    if ruled and asked == payload.get("model") == "bank-assistant" and spend.day_cap(spend.BEST) > 0:
        there = RES.decide(spend.BEST, in_findings, ident.data_class, request.headers.get("x-data-class", ""), request.headers.get("x-ticket-where"))
        better, passed_over = _better_chat(payload, there, principal)
        if better:
            do_careful = False                           # it thinks before it answers; one question is paid for once

    model = str(payload.get("model") or "")
    # A model with a daily purse of its own (app/spend.py DAILY; owner 2026-12-30: the council, Rs 5 a day). Kept here, not in the page: the
    # most a call can cost is set aside before it is sent, its size is held to that, and nothing is asked twice in careful mode.
    if model in spend.DAILY:
        do_careful = False
        try:
            payload["max_tokens"] = max(1, min(2000, int(payload.pop("max_completion_tokens", None) or payload.get("max_tokens") or 1024)))
        except (TypeError, ValueError):
            payload["max_tokens"] = 1024
        payload["n"] = 1
    # The person's monthly rupee limit (app/spend.py): a paid request whose estimated cost would pass it is not sent.
    if spend.limit() and spend.provider_of(model, RES.model_zone(model) == "local") not in spend.FREE:
        estimate = spend.estimate(model, payload) * (3 if do_careful else 1)     # careful mode makes up to three calls
        spent = spend.total_spent()
        if spent + estimate > spend.limit():
            _metrics["spend_limit_refused"] += 1
            _emit({"req_id": req_id, **who, "decision": "spend_limit_refused", "estimate_inr": round(estimate, 2),
                   "spent_inr": round(spent, 2), "limit_inr": spend.limit(), "category": "LLM10/cost"})
            return JSONResponse(status_code=402, content={"error": {"type": "spend_limit", "req_id": req_id, "message": (
                f"Not sent: this could cost about Rs {estimate:,.0f}, and Rs {spent:,.0f} is already spent of your monthly "
                f"limit of Rs {spend.limit():,.0f}. Next: ask the free private model, {spend.fallback_model()}.")}})

    if model in spend.DAILY:
        big = len(json.dumps([payload.get("messages"), payload.get("tools")], ensure_ascii=False, default=str)) > 24_000
        if big or not spend.reserve(model):
            _metrics["spend_limit_refused"] += 1
            _emit({"req_id": req_id, **who, "decision": "day_limit_refused", "model": model, "spent_inr": round(spend.day_spent(model), 2),
                   "limit_inr": spend.day_cap(model), "category": "LLM10/cost"})
            return JSONResponse(status_code=402, content={"error": {"type": "day_limit", "req_id": req_id, "message": (
                "Not sent: this is longer than one question may be." if big else
                f"Not sent: today's Rs {spend.day_cap(model):,.0f} for this model is used up. It starts again at midnight.")}})

    want_stream = bool(payload.get("stream"))
    payload["stream"] = False            # always take the reply WHOLE so the output rails can inspect it
    payload.pop("stream_options", None)  # only valid on streaming calls; upstreams reject it otherwise

    out_findings: list[guardrails.Finding] = []
    calls: list[dict] = []               # one row per model call (careful mode makes up to three), for the audit line

    async def ask(body: dict, step: str) -> dict:
        """ONE model call under the same controls as any other: a slot, the upstream, the output rails, the tool policy and the
        allowance meter. The first call's failures are the request's (502/503, as before); a careful step's raise _StepFailed."""
        global _INFLIGHT
        start = time.perf_counter()
        try:
            await asyncio.wait_for(_slots().acquire(), timeout=QUEUE_WAIT_S)
        except asyncio.TimeoutError:
            _metrics["shed_overload"] += 1
            if step != "draft":
                raise _StepFailed("busy") from None
            _metrics["sli_bad"] += 1
            _emit({"req_id": req_id, **who, "decision": "shed_overload", "inflight": _INFLIGHT})
            raise HTTPException(503, "the AI models are busy; try again shortly", headers={"Retry-After": "10"}) from None
        _INFLIGHT += 1
        try:
            _TP.set(f"00-{trace_id}-{span_id}-01")
            resp = await (asyncio.wait_for(_call_upstream(body), BEST_WAIT_S) if step == "better" else _call_upstream(body))
        except (httpx.HTTPError, ValueError, asyncio.TimeoutError) as exc:    # ValueError: upstream sent something that is not JSON
            _metrics["upstream_error"] += 1
            _emit({"req_id": req_id, **who, "decision": "upstream_error", "step": step, "error": str(exc)[:200]})
            if step != "draft":
                raise _StepFailed("upstream") from exc
            _metrics["sli_bad"] += 1
            raise HTTPException(502, "upstream model unavailable") from exc
        finally:
            _INFLIGHT -= 1
            _slots().release()
        latency_ms = round((time.perf_counter() - start) * 1000)
        _observe_latency(latency_ms)
        if step in ("draft", "better"):
            _note_served(asked, str(resp.get("model") or body.get("model") or ""))

        withheld = False
        for choice in resp.get("choices", []):
            content = choice.get("message", {}).get("content") or ""
            v = guardrails.inspect_output(content, ALLOWED_DOMAINS, CANARIES)
            v.findings += await run_detectors(content, "output", allow=lambda n: RES.detector_allowed(res.cls, n, res.where))
            out_findings.extend(v.findings)
            # Fail-closed: withhold if the deterministic output rails flagged it OR a model detector
            # (Llama Guard / Model Armor / Bedrock) or a detector-outage raised a BLOCKING finding.
            # (inspect_output set v.allowed before the detector verdicts were appended — recompute.)
            withhold = (not v.allowed) or any(
                f.severity in guardrails.BLOCKING and not f.rule.startswith("PII-") for f in v.findings)
            if withhold and MODE == "enforce":
                withheld = True
                choice["message"]["content"] = "Response withheld by AI security policy."
                choice["finish_reason"] = "content_filter"
            elif MODE == "enforce":
                choice["message"]["content"] = v.text
            tcs = choice.get("message", {}).get("tool_calls")
            if tcs:                                              # the model wants to ACT: check the tool and its arguments
                _audit_approval_timeouts()
                tcs, tf = guardrails.inspect_tool_calls(tcs, TOOL_POLICY, CANARIES, approver=approvals,
                                                          requester=await _requester(ident, request))
                out_findings.extend(tf)
                if any(f.rule == "TOOL-004-approved" for f in tf):
                    _emit({"req_id": req_id, **who, "decision": "tool_approved", "category": "LLM06",
                           "rules": [f.rule for f in tf]})
                stop = sorted({f.rule for f in tf if f.severity in guardrails.BLOCKING and not f.rule.startswith("PII-")})
                conv = request.headers.get("x-securax-conversation", "") or caller
                if stop and MODE == "enforce":
                    _metrics["blocked_tool_call"] += 1
                    _tool_fail_streak[conv] = _tool_fail_streak.get(conv, 0) + 1
                    withheld = True
                    choice["message"].pop("tool_calls", None)
                    if _tool_fail_streak[conv] >= TOOL_FAIL_STOP:        # flailing: stop and hand it to a person
                        _emit({"req_id": req_id, **who, "decision": "tool_calls_stopped",
                               "streak": _tool_fail_streak[conv], "category": "LLM06"})
                        choice["message"]["content"] = (f"Stopped: {_tool_fail_streak[conv]} tool calls in a row were blocked "
                                                        "by AI security policy — a human should step in (./securax approvals).")
                    else:
                        choice["message"]["content"] = "Tool call withheld by AI security policy (" + ", ".join(stop) + ")."
                    choice["finish_reason"] = "content_filter"
                elif MODE == "enforce":
                    _tool_fail_streak.pop(conv, None)                     # a clean (or approved) tool call resets the streak
        withheld_by[id(resp)] = withheld

        # The allowance counts EVERY call, careful steps included.
        u = resp.get("usage") if isinstance(resp.get("usage"), dict) else {}
        # ...and so does the rupee ledger, charged to the provider that really answered (a ladder may have fallen back).
        served = str(resp.get("model") or body.get("model") or "")
        prov = spend.provider_of(served, RES.model_zone(str(body.get("model") or "")) == "local")
        inr, how = spend.price(served, u, resp.pop("_cost_usd", None))
        if prov in spend.FREE:
            inr = 0.0
        cost_inr[0] += inr
        if body.get("model") in spend.DAILY:
            spend.settle(str(body.get("model")), inr)
        for tag in spend.charge(prov, inr):            # 80%: warn once a month; 100%: the next calls go to the local model
            _metrics["spend_" + tag] += 1
            _emit({"req_id": req_id, **who, "decision": "spend_warning" if tag == "warn" else "spend_cap_reached", "provider": prov,
                   "spent_inr": round(spend.spent(prov), 2), "cap_inr": spend.cap(prov), "priced_by": how, "category": "LLM10/cost"})
        _usage["tokens_prompt"] += int(u.get("prompt_tokens") or 0)
        _usage["tokens_completion"] += int(u.get("completion_tokens") or 0)
        _usage["tokens_reasoning"] += int((u.get("completion_tokens_details") or {}).get("reasoning_tokens") or 0)   # thinking the model did, inside completion
        _usage["latency_ms_sum"] += latency_ms
        _usage["latency_ms_count"] += 1
        used = int(u.get("total_tokens") or (int(u.get("prompt_tokens") or 0) + int(u.get("completion_tokens") or 0)))
        if (budget.DAY or budget.MONTH) and budget.counts(RES.model_zone(body.get("model") or "")):
            if not used:                                 # some local models report no usage: estimate (about 4 characters a token)
                text = json.dumps(body.get("messages")) + json.dumps([c.get("message", {}).get("content") for c in resp.get("choices", [])])
                used = max(1, len(text) // 4)
            for period in budget.spend(principal, used):     # soft line (80%): warn once, never block
                _metrics["budget_warning"] += 1
                _emit({"req_id": req_id, **who, "decision": "budget_warning", "period": period, "category": "LLM10/cost"})
        calls.append({"step": step, "latency_ms": latency_ms, "usage": resp.get("usage")})
        return resp

    async def careful_step(step: str, msgs: list[dict]) -> dict:
        """A careful-mode call: its new text passes the input rails, the allowance is checked again, and its answer passes the
        output rails. Any refusal is a failed step (the person then gets the draft), never a bypass."""
        prompt = msgs[-1]
        v = guardrails.inspect_input(prompt["content"], MAX_CHARS)        # the same cap: a very long draft gets draft-only
        v.findings += await run_detectors(v.text, "input", allow=lambda n: RES.detector_allowed(res.cls, n, res.where))
        in_findings.extend(v.findings)
        if MODE == "enforce" and any(f.severity in guardrails.BLOCKING and not f.rule.startswith("PII-") for f in v.findings):
            raise _StepFailed("input rails")
        prompt["content"] = v.text
        if budget.counts(RES.model_zone(payload.get("model") or "")) and budget.refusal(principal):
            raise _StepFailed("allowance")
        r = await ask({**payload, "messages": msgs}, step)
        if withheld_by.get(id(r)) and step == "check":
            raise _StepFailed("output rails")
        return r

    def said(r: dict) -> str:
        return (((r.get("choices") or [{}])[0].get("message") or {}).get("content") or "") if isinstance(r, dict) else ""

    withheld_by: dict[int, bool] = {}
    resp = None
    if better:
        better["stream"] = False
        better.pop("stream_options", None)
        try:
            resp = await ask(better, "better")
            for c in resp.get("choices", []):                # its thinking is not an answer, and no output rail has read it
                for k in ("reasoning", "reasoning_details", "reasoning_content", "thinking_blocks", "provider_specific_fields"):
                    (c.get("message") or {}).pop(k, None)
            if not said(resp).strip():                       # it used all its words thinking: the usual model answers
                raise _StepFailed("empty")
            _metrics["chat_better"] += 1
        except _StepFailed as why:
            resp, better, passed_over = None, None, f"the better model did not answer ({why})"
    if passed_over:
        _metrics["chat_better_passed_over"] += 1
        _emit({"req_id": req_id, **who, "decision": "chat_better_passed_over", "reason": passed_over, "category": "LLM10/cost"})
    if resp is None:
        resp = await ask(payload, "draft")
    state, flagged = "", 0
    if want_careful and not do_careful:
        state = "skipped"                                    # an exact-format or tool-calling caller: left alone
    elif do_careful:
        _metrics["careful_requested"] += 1
        draft = said(resp)
        state = "draft-only"
        try:
            if not draft.strip() or withheld_by.get(id(resp)):
                raise _StepFailed("no draft to check")
            check = said(await careful_step("check", careful.check_messages(payload["messages"], draft)))
            if not careful.judged(check):
                raise _StepFailed("no verdicts")
            flagged = careful.flagged(check)
            if flagged:                                      # nothing to fix: the draft is the answer, no third call
                fin = await careful_step("rewrite", careful.rewrite_messages(payload["messages"], draft, check))
                if not said(fin).strip():
                    raise _StepFailed("empty rewrite")
                resp = fin                                   # a withheld rewrite stays withheld: the rails decide, not the draft
            state = "done"
            _metrics["careful_done"] += 1
        except _StepFailed as why:
            flagged = 0
            _metrics["careful_draft_only"] += 1
            _emit({"req_id": req_id, **who, "decision": "careful_draft_only", "reason": str(why)})
        tot = {k: sum(int((c.get("usage") or {}).get(k) or 0) for c in calls)
               for k in ("prompt_tokens", "completion_tokens", "total_tokens")}
        if len(calls) > 1 and any(tot.values()):
            resp["usage"] = tot                              # the reply reports what the whole careful pass cost
    latency_ms = sum(c["latency_ms"] for c in calls)

    for choice in resp.get("choices", []):
        if choice.get("finish_reason") == "content_filter":
            continue
        text = choice.get("message", {}).get("content") or ""
        if state == "done" and flagged:                  # the check removed or flagged claims: say so (never on JSON)
            choice["message"]["content"] = text = careful.footnote(text, flagged)
        if ruled:                                        # an answer from a small offline model says so (never on JSON)
            marked = answering.footnote(text, str(resp.get("model") or ""), payload, request.headers)
            if marked != text:
                _metrics["answer_small_model"] += 1
                choice["message"]["content"] = marked
            noted = answering.stale_note(choice["message"].get("content") or "", payload, request.headers)
            if noted != (choice["message"].get("content") or ""):
                _metrics["answer_may_be_stale"] += 1
                choice["message"]["content"] = noted

    # A request whose PII was redacted before it reached the model is NOT a plain "allow": the audit trail (and the SOC
    # reading it) must be able to tell that data was removed. (Found by the purple-team loop.)
    redacted = any(f.rule.startswith("PII-") for f in in_findings)
    decision = "allow" if not (blocking or out_findings or redacted) else ("flag" if MODE == "monitor" else "sanitise")
    _metrics[f"decision_{decision}"] += 1
    _emit({"req_id": req_id, **who, "decision": decision, "model": better["model"] if better else payload.get("model"),
           "latency_ms": latency_ms, "usage": resp.get("usage"),
           **({"careful": {"state": state, "flagged": flagged, "calls": calls}} if state else {}),
           "findings": _findings(in_findings + out_findings)})
    resp["guardrails"] = {"req_id": req_id, "decision": decision,
                          "rules": sorted({f.rule for f in in_findings + out_findings})}
    # Customer-facing AI must say it is AI (RBI MRM draft): every answer carries the disclosure, for any client to show.
    echo = {"traceparent": f"00-{trace_id}-{span_id}-01", "X-Request-ID": req_id, "X-AI-Generated": "true", **budget.headers(principal),
            "X-AI-Cost-INR": f"{cost_inr[0]:.4f}"}
    if spend_fallback:
        echo["X-AI-Spend"] = f"{spend_fallback['provider']}: this month's cap is reached; the local model answered"
    if better or passed_over:
        echo["X-AI-Chat"] = "better" if better else "usual; " + passed_over
    if state:
        echo["X-SecuRAX-Careful"] = state
    if _IDEM_CTX.get():
        _IDEM[_IDEM_CTX.get()] = {"state": "done", "body": _IDEM[_IDEM_CTX.get()]["body"], "t": time.time(),
                                  "resp": resp, "stream": want_stream, "echo": echo}
    if want_stream:                                      # careful or not, the finished, inspected answer is streamed
        return StreamingResponse(_sse_from_completion(resp), media_type="text/event-stream",
                                 headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no", **echo})
    return JSONResponse(resp, headers=echo)


class _StepFailed(Exception):
    """A careful-mode step could not run or was refused; the person gets the draft (X-SecuRAX-Careful: draft-only)."""
