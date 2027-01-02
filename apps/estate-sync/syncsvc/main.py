"""SecuRAX estate-sync — the sovereign replacement for the old cloud SaaS sync.

Your life-OS state (the SecuRAX app PWA's localStorage) lives on YOUR box, in a
SQLite file on a Docker volume, reached privately over Tailscale. No third-party
SaaS, no SDK, no CDN. The PWA talks to it with plain fetch (see guiding-map/ops.js):

    WS   /sync/ws                -> live "changed" pings (first message {"token","user"})
    HEAD /sync/            -> 200 (its Date header anchors the client clock)
    GET  /sync/state?user=<id>   -> { payload:{k:v}, meta:{k:ts}, updated_at }  (404 if none)
    PUT  /sync/state?user=<id>   body { payload, meta, updated_at, seen }       -> merged, or 409 when it changed since version `seen`
    GET  /sync/snapshots?user=<id>        -> [{day, keys, bytes, taken_at}]  (the last SYNC_SNAPSHOT_DAYS days, newest first)
    GET  /sync/snapshots/<YYYY-MM-DD>?user=<id>  -> { payload, meta, taken_at }  (to restore a day)

Auth: Authorization: Bearer <device token>. Tokens come from SYNC_TOKENS (comma-
separated) in the estate .env — NEVER committed. Fail-closed: if no tokens are
configured the service refuses every request, so an un-configured deploy can
never become an open, world-writable data store.
Or, online (doc 85): a request that came through your Cloudflare Access gate carries a
signed token, checked here (syncsvc/access.py); it may read and write only SYNC_ACCESS_USER.
    GET  /sync/whoami            -> {user, email} for such a request (the PWA pairs itself with it)
Many nodes (doc 86, syncsvc/peers.py): SYNC_PEERS lists the other nodes; every round this node pulls and merges what differs and
sends its own back, so the laptop, a VPS, a Mac mini or a cloud instance all hold the same data and any one can stop.
    GET  /sync/users             -> [user ids]          (device token only: what a peer asks first)
    GET  /sync/peers             -> the last round with each peer

Server-side per-key merge (defense-in-depth): even if two devices race or a stale
device pushes a whole blob, a field is only overwritten when the incoming copy is
NEWER by its own timestamp. Keys already stored are never silently dropped by a
device that hasn't seen them. This is strictly safer than a last-writer-wins blob
store and is fully compatible with the PWA's own client-side merge.
"""
import asyncio
import hashlib
import hmac
import json as _json
import logging
import math
import os
import re
import sqlite3
import time
from contextlib import asynccontextmanager, closing

from fastapi import FastAPI, Header, HTTPException, Query, Request, Response, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse

from . import access, guard, peers

DB_PATH = os.environ.get("SYNC_DB_PATH", "/data/estate-sync.db")
# Daily snapshots: the last merged state of each UTC day is kept for this many days, so "no backup taken" is never a thing a human has to fix.
SNAPSHOT_DAYS = int(os.environ.get("SYNC_SNAPSHOT_DAYS", "30"))
# Reject a single blob larger than this (bytes). A healthy life-OS state is a few
# hundred KB; anything in the tens of MB is a bug or an attempt to fill the disk.
MAX_BODY = int(os.environ.get("SYNC_MAX_BODY_BYTES", str(8 * 1024 * 1024)))
# Doc 87: each device token (each node) may make SYNC_RATE_LIMIT requests per SYNC_RATE_WINDOW_S seconds, then gets 429 + Retry-After;
# SYNC_REFUSED_ALERT_AT refused sign-ins from one address in SYNC_REFUSED_WINDOW_S seconds write one line to refused-signins.jsonl
# next to the data, and /healthz counts the addresses over it. Nobody is locked out (syncsvc/guard.py).
LIMITER = guard.RateLimiter(guard.env_int("SYNC_RATE_LIMIT", 600), guard.env_int("SYNC_RATE_WINDOW_S", 60))
REFUSED = guard.RefusedSignins(guard.env_int("SYNC_REFUSED_ALERT_AT", 10), guard.env_int("SYNC_REFUSED_WINDOW_S", 900),
                               os.path.join(os.path.dirname(DB_PATH) or ".", "refused-signins.jsonl"))
# Behind the bundled nginx every request comes from the proxy, which writes the client's address into X-Real-IP. That header counts
# only when the direct peer is in SYNC_TRUSTED_PROXIES (default: loopback and the private Docker range); anyone else's is ignored.
TRUSTED_PROXIES = guard.trusted_proxies()


def _tokens() -> set[str]:
    """Allowed device tokens, parsed fresh so a token rotation needs only a restart."""
    raw = os.environ.get("SYNC_TOKENS", "")
    return {t.strip() for t in raw.split(",") if t.strip()}


class _HideFeedToken(logging.Filter):
    """The private calendar link carries its token in the path (a calendar app can send nothing else): never write it to the log."""
    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.args, tuple):
            record.args = tuple(re.sub(r"(/sync/calendar/)[^?\s]+", r"\1[hidden]", a) if isinstance(a, str) else a for a in record.args)
        return True


log = logging.getLogger("estate-sync")
logging.getLogger("uvicorn.access").addFilter(_HideFeedToken())


def _db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.execute("PRAGMA journal_mode=WAL")       # concurrent reads during a write
    conn.execute("PRAGMA busy_timeout=10000")
    return conn


def _init_db() -> None:
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    with closing(_db()) as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS state ("
            " user_id TEXT PRIMARY KEY,"
            " payload TEXT NOT NULL,"
            " meta TEXT NOT NULL,"
            " updated_at TEXT)"
        )
        conn.execute(
            "CREATE TABLE IF NOT EXISTS snapshots ("
            " user_id TEXT NOT NULL, day TEXT NOT NULL, payload TEXT NOT NULL, meta TEXT NOT NULL, taken_at TEXT,"
            " PRIMARY KEY (user_id, day))"
        )
        if "sealed" not in {r[1] for r in conn.execute("PRAGMA table_info(state)")}:      # a store from before 2026-12-28
            conn.execute("ALTER TABLE state ADD COLUMN sealed INTEGER NOT NULL DEFAULT 0")
        # Sealed sync can be undone (threat model `sealed-sync`): what stood there before each change of kind, the proven ways back in, and the
        # half of the code that is worth nothing without the piece a trusted person holds.
        conn.execute("CREATE TABLE IF NOT EXISTS seal_before (user_id TEXT NOT NULL, turn INTEGER NOT NULL, payload TEXT NOT NULL, meta TEXT NOT NULL,"
                     " at REAL NOT NULL, PRIMARY KEY (user_id, turn))")
        conn.execute("CREATE TABLE IF NOT EXISTS seal_ways (user_id TEXT NOT NULL, way TEXT NOT NULL, note TEXT NOT NULL, at REAL NOT NULL, PRIMARY KEY (user_id, way))")
        conn.execute(                      # the private calendar feeds: only the SHA-256 of each link's token is kept
            "CREATE TABLE IF NOT EXISTS calendar_feed (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, ics TEXT NOT NULL, updated REAL NOT NULL)"
        )
        conn.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    _init_db()
    task = asyncio.create_task(_peer_loop()) if PEERS else None
    yield
    if task:
        task.cancel()


PEERS = peers.parse()


def _read(user: str) -> dict | None:
    with closing(_db()) as conn:
        row = conn.execute("SELECT payload, meta, sealed FROM state WHERE user_id=?", (user,)).fetchone()
    return {"payload": _json.loads(row[0]), "meta": _json.loads(row[1]), "sealed": bool(row[2] % 2), "turn": row[2], **_seal_extra(user)} if row else None


def _seal_extra(user: str) -> dict:
    """What a second machine must also know: the machine's half for a trusted person, and that the old readable copy was erased."""
    with closing(_db()) as conn:
        w = dict(conn.execute("SELECT way, note FROM seal_ways WHERE user_id=? AND way IN ('half','erased')", (user,)).fetchall())
    return {"half": w.get("half", ""), "erased": "erased" in w}


def _users() -> list[str]:
    with closing(_db()) as conn:
        return [r[0] for r in conn.execute("SELECT user_id FROM state").fetchall()]


async def _peer_loop() -> None:
    """Rounds with the other nodes, for ever. A failing node is logged in /sync/peers and retried next round; it never stops the others."""
    while True:
        changed: set[str] = set()

        def write(user, payload, meta, **seal):
            merge_write(user, payload, meta, None, **seal)
            changed.add(user)

        def keep(user, theirs, mine):
            if _HALF.fullmatch(str(theirs.get("half") or "")) and not mine.get("half"):
                seal_keep(user, "half", theirs["half"])
            if theirs.get("erased") is True and not mine.get("erased"):
                erase_before(user)
        try:
            await asyncio.to_thread(peers.round_once, PEERS, _users, _read, write, keep=keep)
        except Exception as exc:                  # noqa: BLE001 - a bug in one round must not end replication
            for p in PEERS:
                p.last = {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "ok": False, "error": repr(exc)[:200]}
        for user in changed:                      # this node's own devices hear about what came from another node
            await _notify(user, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "node")
        await asyncio.sleep(peers.interval())


app = FastAPI(title="SecuRAX estate-sync", docs_url=None, redoc_url=None,
              openapi_url=None, lifespan=lifespan)

# The store apps (doc 98): an app packaged for Android or iOS runs from its own origin (capacitor://localhost on iOS,
# https://localhost on Android), not from the estate's address, so the browser asks before it lets the app read a reply.
# Only those origins are allowed, only for the state, snapshot and alert (push) calls, and never with cookies: a native app always
# sends its own device token, so allowing the origin grants nothing a token does not already grant.
APP_ORIGINS = [o.strip() for o in os.environ.get("SYNC_APP_ORIGINS", "capacitor://localhost,https://localhost,http://localhost").split(",") if o.strip()]


@app.middleware("http")
async def app_origins(request: Request, call_next):
    origin = request.headers.get("origin", "")
    allowed = origin in APP_ORIGINS and request.url.path.startswith(("/sync/state", "/sync/seal", "/sync/snapshots", "/sync/push/"))
    if request.method == "OPTIONS" and allowed:
        resp = Response(status_code=204)
    else:
        resp = await call_next(request)
    if allowed:
        resp.headers["Access-Control-Allow-Origin"] = origin
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS" if request.url.path.startswith("/sync/push/") else "GET, PUT, OPTIONS"
        resp.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
        resp.headers["Access-Control-Max-Age"] = "600"
        resp.headers["Vary"] = "Origin"
    return resp


def _limit(key: str) -> None:
    """429 with Retry-After when this token (or signed-in account) has used up its window. Keys are hashes, never the token."""
    wait = LIMITER.hit(key)
    if wait:
        raise HTTPException(429, "too many requests from this device; try again shortly",
                            headers={"Retry-After": str(max(1, math.ceil(wait)))})


def _auth(authorization: str | None, cf_jwt: str | None = None, user: str | None = None) -> None:
    """Fail-closed Bearer check with constant-time compare (no token leak via timing). A verified Access sign-in is the other way in,
    and only to its own user's data."""
    if cf_jwt and access.configured():
        try:
            email = access.verify(cf_jwt)
        except access.Denied as exc:
            raise HTTPException(401, f"sign-in not accepted: {exc}")
        if user is not None and user != access.user():
            raise HTTPException(403, "a signed-in device may sync only its own data")
        _limit("a:" + guard.token_key(email))
        return
    allowed = _tokens()
    if not allowed and access.configured():
        raise HTTPException(401, "sign in through your SecuRAX address, or use a device token")
    if not allowed:
        # Unconfigured estate: refuse everything rather than serve an open store.
        raise HTTPException(503, "sync is not configured (set SYNC_TOKENS in the estate .env)")
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token or not any(hmac.compare_digest(token, a) for a in allowed):
        raise HTTPException(401, "invalid or missing device token")
    _limit(guard.token_key(token))


def _client(conn) -> str:
    """The client address of an HTTP request or a WebSocket: X-Real-IP only from a trusted proxy (guard.client_addr)."""
    return guard.client_addr(conn.client.host if conn.client else "", conn.headers.getlist("x-real-ip"), TRUSTED_PROXIES)


@app.middleware("http")
async def count_refused(request: Request, call_next):
    """Every refused sign-in (401) counts against the client's address; the count only ever alerts, it never blocks."""
    resp = await call_next(request)
    if resp.status_code == 401:
        REFUSED.refused(_client(request))
    return resp


# ── Live change notifications (WebSocket) ─────────────────────────────────────
# Push, not poll: a device that wrote a change wakes the user's OTHER devices, which
# then pull through the normal per-key merge. The socket carries NO data, only
# {"type":"changed","updated_at":...}; correctness stays with the HTTP merge, so a
# dropped socket costs latency, never data. Auth is the first message (browsers
# cannot set headers on a WebSocket, and a token in the URL would land in logs).
# One process holds the registry (SQLite + a single worker is this service's design);
# a scaled-out deployment needs a shared bus (see docs/securax/39).
_SUBS: dict[str, set[WebSocket]] = {}
MAX_SOCKETS = int(os.environ.get("SYNC_MAX_SOCKETS", "100"))
WS_IDLE_S = float(os.environ.get("SYNC_WS_IDLE_SECONDS", "90"))


def _sockets() -> int:
    return sum(len(v) for v in _SUBS.values())


async def _notify(user: str, updated_at: str, origin: str | None) -> None:
    msg = _json.dumps({"type": "changed", "updated_at": updated_at, "origin": origin})
    for ws in list(_SUBS.get(user, ())):
        try:
            await ws.send_text(msg)
        except Exception:                      # dead peer: drop it, never fail the PUT
            _SUBS.get(user, set()).discard(ws)


@app.websocket("/sync/ws")
async def ws_endpoint(ws: WebSocket) -> None:
    await ws.accept()
    user = None
    try:
        hello = _json.loads(await asyncio.wait_for(ws.receive_text(), timeout=10))
        tok = str(hello.get("token", "")) if isinstance(hello, dict) else ""
        user = str(hello.get("user", "")) if isinstance(hello, dict) else ""
        allowed = _tokens()
        cf = ws.headers.get("cf-access-jwt-assertion")
        key = guard.token_key(tok)
        if cf and access.configured():                 # came through your Access gate: its signed token decides, for its own user only
            try:
                key = "a:" + guard.token_key(await asyncio.to_thread(access.verify, cf))
                ok = user == access.user()
            except access.Denied:
                ok = False
        else:
            ok = bool(allowed) and bool(user) and len(user) <= 256 and any(hmac.compare_digest(tok, a) for a in allowed)
        if not ok:
            user = None
            REFUSED.refused(_client(ws))
            await ws.close(code=4401)
            return
        if LIMITER.hit(key):
            user = None
            await ws.close(code=4429)
            return
        if _sockets() >= MAX_SOCKETS:
            await ws.close(code=4429)
            return
        _SUBS.setdefault(user, set()).add(ws)
        await ws.send_text(_json.dumps({"type": "ready"}))
        while True:                            # client pings keep it alive; idle ones are dropped
            await asyncio.wait_for(ws.receive_text(), timeout=WS_IDLE_S)
    except (WebSocketDisconnect, asyncio.TimeoutError, ValueError, RuntimeError):
        pass
    finally:
        if user:
            _SUBS.get(user, set()).discard(ws)
            if not _SUBS.get(user):
                _SUBS.pop(user, None)
        try:
            await ws.close()
        except Exception:
            pass


@app.get("/healthz")
@app.get("/sync/healthz")          # the same, through the Command Center's /sync route (the watchdog and chaos checks use it)
def healthz() -> dict:
    return {"ok": True, "configured": bool(_tokens()) or access.configured(), "sockets": _sockets(),
            "refused_signin_alerts": REFUSED.over()}


@app.get("/sync/users")
def list_users(authorization: str | None = Header(default=None)) -> list[str]:
    _auth(authorization)                          # a device token only: a signed-in browser has no business listing everyone
    return _users()


@app.get("/sync/peers")
def peer_status(authorization: str | None = Header(default=None)) -> dict:
    _auth(authorization)
    return {"node": peers.node_name(), "interval_s": peers.interval(),
            "peers": [{"url": p.url, "pull_only": p.pull_only, **p.last} for p in PEERS]}


@app.get("/sync/whoami")
def whoami(cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    """For a device that came through your Access gate: whose data it syncs. The PWA calls this once and pairs itself."""
    if not (cf_access_jwt_assertion and access.configured()):
        raise HTTPException(404, "not signed in through Cloudflare Access")
    try:
        email = access.verify(cf_access_jwt_assertion)
    except access.Denied as exc:
        raise HTTPException(401, f"sign-in not accepted: {exc}")
    return {"user": access.user(), "email": email}


# The PWA's clock anchor: a HEAD to the sync base. Its Date response header (added
# by the ASGI server) is what the client uses to correct cross-device clock skew.
@app.api_route("/sync", methods=["GET", "HEAD"])
@app.api_route("/sync/", methods=["GET", "HEAD"])
def sync_root() -> Response:
    return Response(status_code=200)


def _canon(v) -> str:
    """Tie-break key. The PWA stores strings and compares them by Unicode code point (guiding-map/ops.js cpAfter), which is exactly
    Python's str order, so phone, laptop and server pick the same winner. Non-strings (other clients) compare by canonical JSON."""
    return v if isinstance(v, str) else _json.dumps(v, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def _merge(stored: dict, s_meta: dict, inc: dict, i_meta: dict) -> tuple[dict, dict]:
    """Per-key last-writer-wins merge (an LWW register per key). A field changes only when the incoming copy is NEWER; on an exact
    timestamp tie (two devices in the same millisecond) the larger canonical value wins on every server, so the merge is commutative,
    associative and idempotent: any arrival order of the same edits converges to the same state (tests/test_sync_properties.py)."""
    out, out_meta = dict(stored), dict(s_meta)
    for k, v in inc.items():
        ts = i_meta.get(k, 0) or 0
        if k not in out:
            out[k], out_meta[k] = v, ts or int(time.time() * 1000)
            continue
        prev = out_meta.get(k, 0) or 0
        if ts > prev or (ts == prev and _canon(v) > _canon(out[k])):
            out[k], out_meta[k] = v, ts
    return out, out_meta


class Moved(Exception):
    """Another device saved after this one read."""


def _version(payload: str | None, meta: str | None) -> str:
    """The name of exactly this stored copy ("" when there is none yet). A device sends back the one it read (`seen`)."""
    return hashlib.sha256(f"{payload}\n{meta}".encode()).hexdigest()[:32] if payload is not None else ""


def _bad_meta(i_meta: dict) -> str | None:
    """Timestamps are milliseconds since 1970: finite, non-negative numbers. Anything else is refused before it can break a comparison."""
    for k, ts in i_meta.items():
        if isinstance(ts, bool) or not isinstance(ts, (int, float)) or ts != ts or ts in (float("inf"), float("-inf")) or ts < 0:
            return f"meta[{str(k)[:40]!r}] must be a timestamp in milliseconds (a non-negative number)"
    return None


@app.get("/sync/state")
def get_state(user: str = Query(..., min_length=1, max_length=256),
              authorization: str | None = Header(default=None),
              cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    _auth(authorization, cf_access_jwt_assertion, user)
    import json
    with closing(_db()) as conn:
        row = conn.execute(
            "SELECT payload, meta, updated_at, sealed FROM state WHERE user_id=?", (user,)
        ).fetchone()
    if not row:
        raise HTTPException(404, "no state for this user yet")
    return JSONResponse({"payload": json.loads(row[0]), "meta": json.loads(row[1]), "updated_at": row[2],
                         "version": _version(row[0], row[1]), "sealed": bool(row[3] % 2), "turn": row[3], **_seal_extra(user)})


@app.put("/sync/state")
async def put_state(request: Request,
                    user: str = Query(..., min_length=1, max_length=256),
                    authorization: str | None = Header(default=None),
                    cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    await asyncio.to_thread(_auth, authorization, cf_access_jwt_assertion, user)   # the first sign-in fetches Cloudflare's keys
    import json
    raw = await request.body()
    if len(raw) > MAX_BODY:
        raise HTTPException(413, f"state too large (> {MAX_BODY} bytes)")
    try:
        body = json.loads(raw or b"{}")
    except ValueError:
        raise HTTPException(400, "body must be JSON")
    if not isinstance(body, dict):
        raise HTTPException(400, "body must be a JSON object")
    inc = body.get("payload") or {}
    i_meta = body.get("meta") or {}
    if not isinstance(inc, dict) or not isinstance(i_meta, dict):
        raise HTTPException(400, "payload and meta must be objects")
    bad = _bad_meta(i_meta)
    if bad:
        raise HTTPException(400, bad)

    seen = body.get("seen")
    if seen is not None and not isinstance(seen, str):
        raise HTTPException(400, "seen must be the version you read")
    sealed, before = body.get("sealed") is True, _read(user)
    if sealed and not all(_SEALED_KEY.fullmatch(k) and isinstance(v, str) and v.startswith("sx1:") for k, v in inc.items()):
        raise HTTPException(400, "a sealed copy holds sealed entries only")
    turn = body.get("turn")
    if turn is not None and (type(turn) is not int or not 0 <= turn < 10**6 or turn % 2 != int(sealed)):
        raise HTTPException(400, "turn does not fit this copy")
    try:
        merged, updated_at, snaps, version = await asyncio.to_thread(merge_write, user, inc, i_meta, body.get("updated_at"), seen, sealed, body.get("first") is True, turn)
    except Moved:
        raise HTTPException(409, "another device saved since you read: read again, merge, then save")
    except Sealed as exc:
        raise HTTPException(423, str(exc))
    if not before or before["payload"] != merged:                     # saving the same thing again is no news: two open devices would answer each other for ever
        await _notify(user, updated_at, str(body.get("device") or "")[:64] or None)
    return JSONResponse({"ok": True, "keys": len(merged), "updated_at": updated_at, "snapshots": snaps[0], "latest_snapshot": snaps[1],
                         "version": version})


class Sealed(Exception):
    """The stored copy and the one that arrived are not of the same kind: one is sealed on the devices, the other is not."""


_SEALED_KEY = re.compile(r"sx1\.[A-Za-z0-9_-]{22}")


def merge_write(user: str, inc: dict, i_meta: dict, updated_at: str | None, seen: str | None = None,
                sealed: bool = False, first: bool = False, turn: int | None = None) -> tuple[dict, str, tuple, str]:
    """Read, merge and write one user's state (and today's snapshot) atomically: safe with any number of workers or processes.
    With `seen` (the version the device read), a copy that moved on meanwhile raises Moved and nothing is written: "the newest wins" would
    drop one device's work without a word. Without it (an older app, a peer), the per-key merge applies as before.

    Sealed sync (threat model `sealed-sync`): the devices seal every value and every name with a key this machine never sees. The first sealed
    copy (`first`) takes the place of the readable one; from then on a readable copy is refused, so a device that missed the change cannot put
    the person's life back in plain sight. NOTHING is destroyed here: what stood there is set aside, so the person can go back even with every
    device and the code gone. Only erase_before() destroys it, and only once two ways back in are proven and the days have passed.
    `sealed` in the table counts the changes of kind (0 readable, 1 sealed, 2 readable again ...): among machines the higher count wins."""
    import json
    with closing(_db()) as conn:
        # One write lock around read -> merge -> write. Without it, two workers (or containers) that read the same row each wrote back
        # their own merge and the later one erased the earlier one's keys (a lost update: 175 of 200 keys in the concurrency test).
        conn.isolation_level = None
        conn.execute("PRAGMA secure_delete=ON")        # what is deleted is written over, not only forgotten
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT payload, meta, sealed FROM state WHERE user_id=?", (user,)).fetchone()
        if seen is not None and seen != (_version(row[0], row[1]) if row else ""):
            conn.execute("ROLLBACK")
            raise Moved
        was_turn = row[2] if row else 0
        was, later = bool(was_turn % 2), turn is not None and turn > was_turn
        if was != sealed and not (first or later or not row):
            conn.execute("ROLLBACK")
            raise Sealed("this copy is sealed: give this device the family code" if was else "this copy is not sealed yet")
        stored = json.loads(row[0]) if row else {}
        s_meta = json.loads(row[1]) if row else {}
        now_turn = turn if later else was_turn + 1 if was != sealed else was_turn
        if now_turn != was_turn:                       # another kind of copy: the old one is set aside whole; only the bank messages go along
            _set_aside(conn, user, now_turn, row)
            stored = {k: v for k, v in stored.items() if k == INBOX_KEY}
            s_meta = {k: v for k, v in s_meta.items() if k == INBOX_KEY}
        merged, merged_meta = _merge(stored, s_meta, inc, i_meta)
        new = (json.dumps(merged), json.dumps(merged_meta))
        updated_at = updated_at or time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        conn.execute(
            "INSERT INTO state(user_id, payload, meta, updated_at, sealed) VALUES(?,?,?,?,?) "
            "ON CONFLICT(user_id) DO UPDATE SET payload=excluded.payload, meta=excluded.meta, updated_at=excluded.updated_at, sealed=excluded.sealed",
            (user, *new, updated_at, now_turn),
        )
        day = time.strftime("%Y-%m-%d", time.gmtime())
        conn.execute(
            "INSERT INTO snapshots(user_id, day, payload, meta, taken_at) VALUES(?,?,?,?,?) "
            "ON CONFLICT(user_id, day) DO UPDATE SET payload=excluded.payload, meta=excluded.meta, taken_at=excluded.taken_at",
            (user, day, *new, updated_at),
        )
        cutoff = time.strftime("%Y-%m-%d", time.gmtime(time.time() - SNAPSHOT_DAYS * 86400))
        conn.execute("DELETE FROM snapshots WHERE user_id=? AND day < ?", (user, cutoff))
        snaps = conn.execute("SELECT COUNT(*), MAX(day) FROM snapshots WHERE user_id=?", (user,)).fetchone()
        conn.execute("COMMIT")
    return merged, updated_at, snaps, _version(*new)


# ── Sealed sync, and the way back (threat model `sealed-sync`) ───────────────────────────────────────────────────────
# Losing a code must not lose a life. So: a copy is set aside before every change of kind; it can be brought back by the person's own machine
# with no code at all; and it is destroyed only on request, after SEAL_KEEP_DAYS, once SEAL_WAYS different ways back in were shown to work.
SEAL_KEEP_DAYS, SEAL_WAYS, SEAL_ASIDE_MAX = 30, 2, 4
_WAY = re.compile(r"code|person|device:[a-z0-9]{1,16}")
_HALF = re.compile(r"[A-HJ-NP-Z2-9]{28}")


def _set_aside(conn, user: str, turn: int, row) -> None:
    if row and row[0] not in ("", "{}"):
        conn.execute("INSERT OR REPLACE INTO seal_before VALUES (?,?,?,?,?)", (user, turn, row[0], row[1], time.time()))
    conn.execute("DELETE FROM seal_ways WHERE user_id=?", (user,))          # a new kind of copy: every way in must be shown to work again
    conn.execute("DELETE FROM seal_before WHERE user_id=? AND turn NOT IN (SELECT turn FROM seal_before WHERE user_id=? ORDER BY turn DESC LIMIT ?)",
                 (user, user, SEAL_ASIDE_MAX))


def seal_info(user: str) -> dict:
    with closing(_db()) as conn:
        row = conn.execute("SELECT sealed FROM state WHERE user_id=?", (user,)).fetchone()
        ways = conn.execute("SELECT way, at FROM seal_ways WHERE user_id=? ORDER BY at", (user,)).fetchall()
        old = conn.execute("SELECT at, payload FROM seal_before WHERE user_id=? AND turn%2=1 ORDER BY turn DESC LIMIT 1", (user,)).fetchone()
    turn, names = (row[0] if row else 0), [w for w, _ in ways]
    shown = [w for w in names if _WAY.fullmatch(w)]
    kinds = {w.split(":")[0] for w in shown}
    left = max(0, -int((time.time() - old[0]) // 86400 - SEAL_KEEP_DAYS)) if old else 0
    return {"sealed": bool(turn % 2), "turn": turn, "ways": [{"way": w, "at": a} for w, a in ways if w in shown], "half": "half" in names,
            "before": {"at": old[0], "items": len(_json.loads(old[1])), "days_left": left} if old else None,
            "need": SEAL_WAYS, "may_erase": bool(turn % 2 and old and not left and len(kinds) >= SEAL_WAYS)}


def erase_before(user: str) -> None:
    """The one step that cannot be undone: the readable copy from before sealing and the readable older days are written over."""
    with closing(_db()) as conn:
        conn.isolation_level = None
        conn.execute("PRAGMA secure_delete=ON")
        conn.execute("BEGIN IMMEDIATE")
        conn.execute("DELETE FROM seal_before WHERE user_id=? AND turn%2=1", (user,))
        for day, payload in conn.execute("SELECT day, payload FROM snapshots WHERE user_id=?", (user,)).fetchall():
            if any(k != INBOX_KEY and not _SEALED_KEY.fullmatch(k) for k in _json.loads(payload)):
                conn.execute("DELETE FROM snapshots WHERE user_id=? AND day=?", (user, day))
        conn.execute("INSERT OR REPLACE INTO seal_ways VALUES (?,'erased','1',?)", (user, time.time()))
        conn.execute("COMMIT")
        try:                                           # and no readable page is left in the file or its log
            conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
            conn.execute("VACUUM")
            conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        except sqlite3.OperationalError as exc:        # another reader is busy: the rows are written over all the same
            log.warning("sealed sync: the file was not compacted yet: %s", exc)


def seal_keep(user: str, way: str, note: str = "1") -> None:
    with closing(_db()) as conn:
        conn.execute("INSERT OR REPLACE INTO seal_ways VALUES (?,?,?,?)", (user, way, note, time.time()))
        conn.commit()


def seal_undo(user: str, turn: int) -> None:
    """Back to the readable copy from before sealing, with no code. The sealed copy is set aside in its turn: nothing is lost by trying."""
    with closing(_db()) as conn:
        conn.isolation_level = None
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT payload, meta, sealed FROM state WHERE user_id=?", (user,)).fetchone()
        old = conn.execute("SELECT payload, meta FROM seal_before WHERE user_id=? AND turn=?", (user, turn)).fetchone()
        if not row or row[2] != turn or not turn % 2 or not old:
            conn.execute("ROLLBACK")
            raise Sealed("there is no readable copy from before sealing to go back to")
        _set_aside(conn, user, turn + 1, row)
        conn.execute("UPDATE state SET payload=?, meta=?, updated_at=?, sealed=? WHERE user_id=?",
                     (*old, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), turn + 1, user))
        conn.execute("COMMIT")


@app.get("/sync/seal")
def get_seal(user: str = Query(..., min_length=1, max_length=256), half: bool = False, authorization: str | None = Header(default=None),
             cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    _auth(authorization, cf_access_jwt_assertion, user)
    return JSONResponse({**seal_info(user), **({"machine_half": _seal_extra(user)["half"]} if half else {})})


@app.post("/sync/seal")
async def post_seal(request: Request, user: str = Query(..., min_length=1, max_length=256), authorization: str | None = Header(default=None),
                    cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    await asyncio.to_thread(_auth, authorization, cf_access_jwt_assertion, user)
    raw = await request.body()
    try:
        body = _json.loads(raw) if len(raw) <= 4096 else None
    except ValueError:
        body = None
    if not isinstance(body, dict):
        raise HTTPException(400, "body must be a small JSON object")
    do, info = body.get("do"), await asyncio.to_thread(seal_info, user)
    if body.get("turn") != info["turn"] or not info["sealed"]:
        raise HTTPException(409, "the copy has changed since: read again")
    if do == "way" and _WAY.fullmatch(str(body.get("way"))):
        if len(info["ways"]) < 20 or body["way"] in [w["way"] for w in info["ways"]]:
            await asyncio.to_thread(seal_keep, user, body["way"])
    elif do == "half" and _HALF.fullmatch(str(body.get("half"))):
        with closing(_db()) as conn:                   # a new piece takes the place of the old one, which must be shown to work again
            conn.execute("DELETE FROM seal_ways WHERE user_id=? AND way='person'", (user,))
            conn.commit()
        await asyncio.to_thread(seal_keep, user, "half", body["half"])
    elif do == "undo":
        try:
            await asyncio.to_thread(seal_undo, user, info["turn"])
        except Sealed as exc:
            raise HTTPException(409, str(exc))
        await _notify(user, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), None)
    elif do == "erase":
        if not info["may_erase"]:
            raise HTTPException(423, f"kept for your safety: it takes {SEAL_WAYS} proven ways back in, and {SEAL_KEEP_DAYS} days")
        await asyncio.to_thread(erase_before, user)
    else:
        raise HTTPException(400, "do is way, half, undo or erase")
    return JSONResponse(await asyncio.to_thread(seal_info, user))



# ── The SMS inbox (doc 137; threat model estate-sms-inbox) ───────────────────────────────────────────────────────────
# The phone's SMS forwarder posts each message from the person's bank senders here, over Tailscale. The door is
# write-only (its own tokens, SYNC_INBOX_TOKENS, which can never read state), pinned to one user (SYNC_INBOX_USER), and
# keeps the least: only senders shaped like Indian bank sender IDs (VM-HDFCBK), never a one-time code, long digit runs
# masked, at most SYNC_INBOX_MAX messages for SYNC_INBOX_DAYS days. The Life OS reads them on its next sync and clears them.
INBOX_KEY = "gm_sms_inbox"
INBOX_MAX = int(os.environ.get("SYNC_INBOX_MAX", "300"))
INBOX_DAYS = int(os.environ.get("SYNC_INBOX_DAYS", "14"))
INBOX_RATE = int(os.environ.get("SYNC_INBOX_PER_MINUTE", "60"))
_OTP = re.compile(r"\b(otp|one[- ]time (password|pin|code)|verification code|passcode|security code)\b", re.I)
_LONG_DIGITS = re.compile(r"\d(?:[ -]?\d){11,}")
_inbox_hits: dict[str, list[float]] = {}


def _inbox_tokens() -> set[str]:
    return {t.strip() for t in os.environ.get("SYNC_INBOX_TOKENS", "").split(",") if t.strip()}


def _inbox_senders() -> "re.Pattern[str]":
    return re.compile(os.environ.get("SYNC_INBOX_SENDERS", r"^[A-Z]{2}-[A-Z0-9]{3,9}(-[A-Z])?$"), re.I)


def inbox_append(user: str, item: dict) -> int:
    """Append one message to the user's inbox key under the same write lock as every state write (no lost appends)."""
    import json
    with closing(_db()) as conn:
        conn.isolation_level = None
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT payload, meta FROM state WHERE user_id=?", (user,)).fetchone()
        stored = json.loads(row[0]) if row else {}
        s_meta = json.loads(row[1]) if row else {}
        try:
            box = json.loads(stored.get(INBOX_KEY) or "[]")
        except (TypeError, ValueError):
            box = []
        if not isinstance(box, list):
            box = []
        cutoff = item["at"] - INBOX_DAYS * 86400000
        box = [x for x in box if isinstance(x, dict) and isinstance(x.get("at"), (int, float)) and x["at"] >= cutoff] + [item]
        box = box[-INBOX_MAX:]
        stored[INBOX_KEY] = json.dumps(box)
        s_meta[INBOX_KEY] = max(item["at"], (s_meta.get(INBOX_KEY) or 0) + 1)
        updated_at = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        conn.execute(
            "INSERT INTO state(user_id, payload, meta, updated_at) VALUES(?,?,?,?) "
            "ON CONFLICT(user_id) DO UPDATE SET payload=excluded.payload, meta=excluded.meta, updated_at=excluded.updated_at",
            (user, json.dumps(stored), json.dumps(s_meta), updated_at),
        )
        conn.execute("COMMIT")
    return len(box)


@app.post("/sync/inbox/sms")
async def inbox_sms(request: Request,
                    user: str = Query(..., min_length=1, max_length=256),
                    authorization: str | None = Header(default=None)) -> JSONResponse:
    import json
    toks = _inbox_tokens()
    if not toks:
        raise HTTPException(503, "the SMS inbox is off: set SYNC_INBOX_TOKENS (and SYNC_INBOX_USER) in the estate .env")
    tok = (authorization or "")[7:].strip() if (authorization or "").lower().startswith("bearer ") else ""
    if not tok or not any(hmac.compare_digest(tok, t) for t in toks):
        raise HTTPException(401, "a valid inbox token is required")
    pinned = os.environ.get("SYNC_INBOX_USER", "").strip()
    if not pinned or user != pinned:
        raise HTTPException(403, "this inbox writes only to the user set in SYNC_INBOX_USER")
    now = time.time()
    hits = [t for t in _inbox_hits.get(tok, []) if now - t < 60]
    if len(hits) >= INBOX_RATE:
        raise HTTPException(429, "too many messages in a minute")
    _inbox_hits[tok] = hits + [now]
    raw = await request.body()
    if len(raw) > 8192:
        raise HTTPException(413, "a message is at most 8 KB")
    try:
        body = json.loads(raw)
    except ValueError:
        body = {"text": raw.decode("utf-8", "replace")}
    if not isinstance(body, dict):
        raise HTTPException(400, "send JSON {from, text}")
    sender = str(body.get("from") or body.get("sender") or "").strip()
    text = str(body.get("text") or body.get("message") or body.get("body") or "").strip()
    # Accepted but not kept (202): the forwarder must not retry a message we chose to drop.
    if not text:
        return JSONResponse({"ok": True, "kept": False, "why": "empty"}, status_code=202)
    if not sender or not _inbox_senders().match(sender):
        return JSONResponse({"ok": True, "kept": False, "why": "not a bank sender"}, status_code=202)
    if _OTP.search(text):
        return JSONResponse({"ok": True, "kept": False, "why": "one-time codes are never kept"}, status_code=202)
    item = {"from": sender[:24], "t": _LONG_DIGITS.sub("[number removed]", text)[:1000], "at": int(now * 1000)}
    n = await asyncio.to_thread(inbox_append, user, item)
    await _notify(user, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "sms-inbox")
    return JSONResponse({"ok": True, "kept": True, "waiting": n})

# ── Web push (zero-setup, slice 1b): the Life OS's own alerts, one Allow tap, no second app (syncsvc/push.py) ──────────
@app.get("/sync/push/key")
def push_key(user: str = Query(..., min_length=1, max_length=256),
             authorization: str | None = Header(default=None),
             cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    _auth(authorization, cf_access_jwt_assertion, user)
    from . import push
    return {"key": push.public_key()}


@app.post("/sync/push/subscribe")
async def push_subscribe(request: Request,
                         user: str = Query(..., min_length=1, max_length=256),
                         authorization: str | None = Header(default=None),
                         cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    import json
    _auth(authorization, cf_access_jwt_assertion, user)
    from . import push
    raw = await request.body()
    if len(raw) > 4096:
        raise HTTPException(413, "a subscription is at most 4 KB")
    try:
        body = json.loads(raw)
        n = await asyncio.to_thread(push.subscribe, user, body.get("subscription", body), str(body.get("label", "")))
    except (ValueError, AttributeError) as exc:
        raise HTTPException(400, f"subscription not accepted: {exc}")
    return {"ok": True, "devices": n}


_TESTED: dict[str, float] = {}


@app.post("/sync/push/test")
async def push_test(user: str = Query(..., min_length=1, max_length=256),
                    authorization: str | None = Header(default=None),
                    cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    """One fixed line to the person's own devices, so "are my alerts on?" has an answer that rings. The words are ours, never the caller's, and one in
    twenty seconds at most: this can neither speak for the estate nor be used to wear a person down."""
    _auth(authorization, cf_access_jwt_assertion, user)
    now = time.time()
    if now - _TESTED.get(user, 0) < 20:
        raise HTTPException(429, "one was just sent")
    if len(_TESTED) > 1000:
        _TESTED.clear()
    _TESTED[user] = now
    from . import push
    if not await asyncio.to_thread(push.subscriptions, user):
        raise HTTPException(404, "no device of yours has alerts on")
    r = await asyncio.to_thread(push.send, "Alerts work. This is a test you asked for. Nothing needs doing.", "SecuRAX", user)
    if not r["sent"] and r["gone"]:
        raise HTTPException(404, "this phone no longer takes alerts: allow them again")
    if not r["sent"]:
        raise HTTPException(502, "the phone's own message service did not take it")
    return {"ok": True, "sent": r["sent"]}


@app.delete("/sync/push/subscribe")
def push_unsubscribe(user: str = Query(..., min_length=1, max_length=256),
                     endpoint: str = Query(..., min_length=1, max_length=1024),
                     authorization: str | None = Header(default=None),
                     cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    _auth(authorization, cf_access_jwt_assertion, user)
    from . import push
    return {"ok": True, "removed": push.unsubscribe(user, endpoint)}


# ── The private calendar feed (personal dates) ────────────────────────────────
# The device makes a random token, sends its own dates here (signed in as for any sync), and the person copies one link into
# their calendar app. A calendar app cannot sign in, so the token IS the key: unknown or missing means 404.
FEED_TOKEN = re.compile(r"[A-Za-z0-9_-]{43,128}")
FEED_MAX = 512 * 1024
FEEDS_PER_USER = 5


def _feed_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


@app.put("/sync/calendar")
async def put_calendar(request: Request,
                       user: str = Query(..., min_length=1, max_length=256),
                       authorization: str | None = Header(default=None),
                       cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    await asyncio.to_thread(_auth, authorization, cf_access_jwt_assertion, user)
    raw = await request.body()
    if len(raw) > FEED_MAX:
        raise HTTPException(413, "a calendar feed is at most 512 KB")
    try:
        body = _json.loads(raw)
        token, ics = str(body["token"]), str(body["ics"])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(400, "body must be JSON with token and ics")
    if not FEED_TOKEN.fullmatch(token) or not ics.startswith("BEGIN:VCALENDAR"):
        raise HTTPException(400, "token or calendar not accepted")
    with closing(_db()) as conn, conn:
        conn.execute("INSERT INTO calendar_feed VALUES (?,?,?,?) ON CONFLICT(token_hash) DO UPDATE SET ics=excluded.ics, updated=excluded.updated"
                     " WHERE calendar_feed.user_id=excluded.user_id", (_feed_hash(token), user, ics, time.time()))
        conn.execute("DELETE FROM calendar_feed WHERE user_id=? AND token_hash NOT IN"
                     " (SELECT token_hash FROM calendar_feed WHERE user_id=? ORDER BY updated DESC LIMIT ?)", (user, user, FEEDS_PER_USER))
    return {"ok": True}


@app.delete("/sync/calendar")
def delete_calendar(user: str = Query(..., min_length=1, max_length=256),
                    authorization: str | None = Header(default=None),
                    cf_access_jwt_assertion: str | None = Header(default=None)) -> dict:
    """Turn every private link of this person off."""
    _auth(authorization, cf_access_jwt_assertion, user)
    with closing(_db()) as conn, conn:
        n = conn.execute("DELETE FROM calendar_feed WHERE user_id=?", (user,)).rowcount
    return {"ok": True, "removed": n}


@app.api_route("/sync/calendar/{token}.ics", methods=["GET", "HEAD"])
def read_calendar(token: str, request: Request) -> Response:
    _limit("c:" + _client(request))
    row = None
    if FEED_TOKEN.fullmatch(token):
        with closing(_db()) as conn:
            row = conn.execute("SELECT ics FROM calendar_feed WHERE token_hash=?", (_feed_hash(token),)).fetchone()
    if not row:
        raise HTTPException(404, "not found")
    return Response(row[0], media_type="text/calendar; charset=utf-8", headers={"Cache-Control": "private, no-store"})


@app.get("/sync/snapshots")
def list_snapshots(user: str = Query(..., min_length=1, max_length=256),
                   authorization: str | None = Header(default=None),
                   cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    _auth(authorization, cf_access_jwt_assertion, user)
    with closing(_db()) as conn:
        rows = conn.execute("SELECT day, payload, taken_at FROM snapshots WHERE user_id=? ORDER BY day DESC", (user,)).fetchall()
    return JSONResponse([{"day": d, "keys": len(_json.loads(p)), "bytes": len(p), "taken_at": t} for d, p, t in rows])


@app.get("/sync/snapshots/{day}")
def get_snapshot(day: str, user: str = Query(..., min_length=1, max_length=256),
                 authorization: str | None = Header(default=None),
                 cf_access_jwt_assertion: str | None = Header(default=None)) -> JSONResponse:
    _auth(authorization, cf_access_jwt_assertion, user)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", day):
        raise HTTPException(400, "day must be YYYY-MM-DD")
    with closing(_db()) as conn:
        row = conn.execute("SELECT payload, meta, taken_at FROM snapshots WHERE user_id=? AND day=?", (user, day)).fetchone()
    if not row:
        raise HTTPException(404, "no snapshot for that day")
    return JSONResponse({"payload": _json.loads(row[0]), "meta": _json.loads(row[1]), "taken_at": row[2]})
