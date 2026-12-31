#!/usr/bin/env python3
"""The open-model agent for .github/workflows/autobuild.yml: build SecuRAX from a phone, without Claude (doc 83, section 7).

    python3 lifecycle/autobuild_ci.py config         the OpenCode config for the runner (OpenCode Go only, one key, no web fetch)
    python3 lifecycle/autobuild_ci.py agent          one attempt: the model the route calls for, the brief, the last failure;
                                                     the next model in the chain if one is out of allowance
    python3 lifecycle/autobuild_ci.py allowance      who can pay for a build; when none on the ladder can, ONE line says why each is out (exit 3)
    python3 lifecycle/autobuild_ci.py probe          does any model on the ladder answer? when none does, ONE line says why (exit 4)
    python3 lifecycle/autobuild_ci.py slug           a branch-safe name for $TASK
    python3 lifecycle/autobuild_ci.py check          is $TASK a brief one model can finish alone? (small, test-first, no slow audit)
    python3 lifecycle/autobuild_ci.py summary RC     the run's summary for the GitHub page

The models come from plugins/catalog.json (the same chains the estate uses), limited to OpenCode Go, so one repository secret
(OPENCODE_GO_API_KEY) serves both. `./securax autobuild` calls `agent` once per attempt and applies the gates itself: this
file only writes code, it never decides that code is good. Standard library only.
"""
from __future__ import annotations

import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATALOG = ROOT / "plugins" / "catalog.json"
GO_BASE = "https://opencode.ai/inference/go/v1"
PROVIDER = "gocode"
# A second provider (owner 2026-11-20: "I already shared the OpenRouter key, why don't you use it"): AUTOBUILD_PROVIDER=openrouter
# sends the builds to OpenRouter, so one plan's cap never stops all building. The key is OPENROUTER_API_KEY, or in a cloud
# session the network secret the proxy adds. Cheapest capable coder first, a free model as the fall-back.
OR_BASE = "https://openrouter.ai/api/v1"
OR_PROVIDER = "openrouter"
OR_MODELS = ["deepseek/deepseek-v4.1-flash", "google/gemma-4-31b-it:free"]
# A third provider on its own account and budget (owner 2026-11-23, queue builder-no-money-spof): Google AI Studio (Gemini),
# through its OpenAI-compatible endpoint. The key is GEMINI_API_KEY; GEMINI_MODELS (comma list) overrides the models.
GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai"
GEMINI_PROVIDER = "gemini"
GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"]
# Strong-tier builds try Gemini 4 Neon first (owner 2026-12-22, ticket-builders slice 2): billing is on with a 20 USD monthly
# cap and it runs on opencode's native google provider, whose tool calls carry the thought signature. GEMINI_STRONG_MODELS (comma
# list) overrides it; an empty value turns it off so the strong ladder is the old one.
GEMINI_STRONG_MODELS = ["gemini-4-neon"]
# A fourth provider on its own account and budget (owner 2026-12-03: "I have DeepSeek api key now"): DeepSeek's own API,
# OpenAI-compatible, pay as you go and among the cheapest. The key is DEEPSEEK_API_KEY, or in a cloud session the network
# secret the proxy adds. Flash builds; Pro is the stronger fall-back. DEEPSEEK_MODELS (comma list) overrides.
DS_BASE = "https://api.deepseek.com"
DS_PROVIDER = "deepseek"
DS_MODELS = ["deepseek-flash", "deepseek-v4-pro"]


def on_openrouter(env: dict | None = None) -> bool:
    return (os.environ if env is None else env).get("AUTOBUILD_PROVIDER", "").lower() == "openrouter"


def on_deepseek(env: dict | None = None) -> bool:
    return (os.environ if env is None else env).get("AUTOBUILD_PROVIDER", "").lower() == DS_PROVIDER


def provider_id(env: dict | None = None) -> str:
    return OR_PROVIDER if on_openrouter(env) else DS_PROVIDER if on_deepseek(env) else PROVIDER
INSTRUCTIONS = ["AGENTS.md", "BUILD-CONTRACT.md", "LESSONS.md"]
RUNG_FILE = ".autobuild-rung"    # the model that finished, for the hand-off to name in the commit's Built-by trailer; gitignored


def chain(name: str, catalog: pathlib.Path = CATALOG) -> list[str]:
    """The model names of one coding chain ('builder' or 'strong'), in order, OpenCode Go only (or OpenRouter's, when chosen)."""
    d = json.loads(catalog.read_text("utf-8"))
    by = {p["id"]: p for p in d["providers"]}
    out = []
    for pid in d["chains"][name]:
        p = by.get(pid, {})
        if p.get("api_base") == GO_BASE and p.get("model"):
            m = p["model"].split("/", 1)[1] if p["model"].startswith("openai/") else p["model"]
            out.append(m) if m not in out else None
    return out


def or_chain(env: dict | None = None) -> list[str]:
    """OpenRouter's coding models, cheapest capable first, then a free one (OPENROUTER_MODELS overrides)."""
    extra = [m.strip() for m in (os.environ if env is None else env).get("OPENROUTER_MODELS", "").split(",") if m.strip()]
    return extra or list(OR_MODELS)


def gemini_chain(env: dict | None = None) -> list[str]:
    """Gemini's coding models, newest first (GEMINI_MODELS overrides)."""
    extra = [m.strip() for m in (os.environ if env is None else env).get("GEMINI_MODELS", "").split(",") if m.strip()]
    return extra or list(GEMINI_MODELS)


def gemini_strong_chain(env: dict | None = None) -> list[str]:
    """Gemini's strong-tier models, newest first (GEMINI_STRONG_MODELS overrides; empty turns it off)."""
    raw = (os.environ if env is None else env).get("GEMINI_STRONG_MODELS")
    if raw is None:
        return list(GEMINI_STRONG_MODELS)
    return [m.strip() for m in raw.split(",") if m.strip()]


def strong_gemini(name: str, env: dict | None = None) -> list[str]:
    if name != "strong":
        return []
    return [f"{GEMINI_PROVIDER}/{m}" for m in gemini_strong_chain(env)]


# Gemini stays OFF the build ladder (queue builder-gemini-signature, 2026-12-15): through the OpenAI-compatible endpoint every
# tool call came back HTTP 400 "Function call is missing a thought signature", so a build that fell to Gemini made no change and
# burned all its attempts. AUTOBUILD_ALLOW_GEMINI=1 brings it back once its tool calls carry the signature. Gemini elsewhere in the
# estate (the gateway, the allowance report) is untouched: this only decides who may run tools as a builder.
ALLOW_GEMINI = "AUTOBUILD_ALLOW_GEMINI"


def gemini_builds(env: dict | None = None) -> bool:
    return (os.environ if env is None else env).get(ALLOW_GEMINI, "") == "1"


def ds_chain(env: dict | None = None) -> list[str]:
    """DeepSeek's coding models, cheapest capable first (DEEPSEEK_MODELS overrides)."""
    extra = [m.strip() for m in (os.environ if env is None else env).get("DEEPSEEK_MODELS", "").split(",") if m.strip()]
    return extra or list(DS_MODELS)


def ladder(name: str, env: dict | None = None, catalog: pathlib.Path = CATALOG) -> list[str]:
    """Every model the builder may use, as provider/model, in order. No single point of failure (owner 2026-11-20): OpenCode Go
    first, then OpenRouter (paid), then Gemini, then OpenRouter's free model, automatically, when Go fails, hangs or is out of allowance; AUTOBUILD_PROVIDER=openrouter puts
    OpenRouter first. Each model is probed before the real work, so a dead provider costs a minute, not an attempt."""
    go = [f"{PROVIDER}/{m}" for m in chain(name, catalog)]
    orr = [f"{OR_PROVIDER}/{m}" for m in or_chain(env)]
    gem = [f"{GEMINI_PROVIDER}/{m}" for m in gemini_chain(env)] if gemini_builds(env) else []
    ds = [f"{DS_PROVIDER}/{m}" for m in ds_chain(env)]
    strong_gem = strong_gemini(name, env)
    if on_openrouter(env):
        return strong_gem + orr + ds + gem + go
    if on_deepseek(env):
        return strong_gem + ds + orr + gem + go           # the dispatcher chose DeepSeek: its own account, its own budget
    if (os.environ if env is None else env).get("AUTOBUILD_PROVIDER", "").lower() == GEMINI_PROVIDER:
        return strong_gem + gem + go + orr + ds           # the dispatcher chose Gemini: the others are out of allowance or at their cap
    paid = [m for m in orr if not m.endswith(":free")]
    free = [m for m in orr if m.endswith(":free")]
    return strong_gem + go + paid + ds + gem + free    # a free model last: it is the slowest to answer and the first to be rate limited


def config(catalog: pathlib.Path = CATALOG) -> dict:
    models = {m: {"name": m, "limit": {"context": 128000, "output": 16384}} for m in chain("strong", catalog) + chain("builder", catalog)}
    pid = provider_id()
    or_models = {m: {"name": m, "limit": {"context": 128000, "output": 16384}} for m in or_chain()}
    gem_models = {m: {"name": m, "limit": {"context": 128000, "output": 16384}} for m in gemini_chain() + gemini_strong_chain()}
    ds_models = {m: {"name": m, "limit": {"context": 128000, "output": 16384}} for m in ds_chain()}
    first = (or_chain() if pid == OR_PROVIDER else ds_chain() if pid == DS_PROVIDER else chain("builder", catalog))[0]
    return {
        "$schema": "https://opencode.ai/config.json",
        "autoupdate": False,
        "share": "disabled",
        "enabled_providers": [PROVIDER, OR_PROVIDER, GEMINI_PROVIDER, DS_PROVIDER],   # all, always: the next takes over when one fails
        "model": f"{pid}/{first}",
        "small_model": f"{pid}/{first}",
        # the runner is thrown away after the job and holds no write token, so the agent may edit and run commands without asking;
        # it may not fetch web pages, so nothing it reads from the internet can steer it
        "permission": {"edit": "allow", "bash": "allow", "webfetch": "deny"},
        "instructions": [str(ROOT / n) for n in INSTRUCTIONS],
        "provider": {
            PROVIDER: {"npm": "@ai-sdk/openai-compatible", "name": "OpenCode Go",
                       "options": {"baseURL": GO_BASE, "apiKey": "{env:OPENCODE_GO_API_KEY}"}, "models": models},
            OR_PROVIDER: {"npm": "@ai-sdk/openai-compatible", "name": "OpenRouter",
                          "options": {"baseURL": OR_BASE, "apiKey": "{env:OPENROUTER_API_KEY}"}, "models": or_models},
            GEMINI_PROVIDER: {"npm": "@ai-sdk/google", "name": "Google AI Studio (Gemini)",
                              "options": {"apiKey": "{env:GEMINI_API_KEY}"}, "models": gem_models},
            DS_PROVIDER: {"npm": "@ai-sdk/openai-compatible", "name": "DeepSeek",
                          "options": {"baseURL": DS_BASE, "apiKey": "{env:DEEPSEEK_API_KEY}"}, "models": ds_models}},
    }


def tier(task: str) -> str:
    r = subprocess.run([sys.executable, str(ROOT / "lifecycle" / "route.py"), task, "--json"], capture_output=True, text=True)
    try:
        return json.loads(r.stdout).get("tier", "local")
    except (json.JSONDecodeError, AttributeError):
        return "strong"                      # unsure: the stronger models, never the weaker


def prompt(env: dict, strong: bool = True) -> str:
    brief = pathlib.Path(env.get("AUTOBUILD_BRIEF", ""))
    text = brief.read_text("utf-8") if brief.is_file() else env.get("AUTOBUILD_TASK", "")
    fb = pathlib.Path(env.get("AUTOBUILD_FEEDBACK", ""))
    if fb.is_file() and fb.stat().st_size:
        why = subprocess.run([sys.executable, str(ROOT / "lifecycle" / "forge.py"), "brief", str(fb)], capture_output=True, text=True).stdout
        text += "\n\nThe previous attempt FAILED the gates. Fix exactly this, and change nothing else:\n" + (why or fb.read_text("utf-8")[-4000:])
    how = ("Use the @planner subagent first, the @test-writer for the failing test, then @code-reviewer (and @security-reviewer for "
           "sensitive code) before you stop, and @docs-keeper for the paperwork." if strong else
           "Work directly: no subagents (each one is a whole extra model session, and this task is small). Read only what you need.")
    # The gates that decide, named, so the model runs them itself before it stops. Not naming diffcheck cost a whole failed
    # attempt per task (2026-11-10: the model reported "all green" from pytest and fitness, then diffcheck blocked it).
    # The order matters as much as the names. `./securax verify` is the slow one (the full pytest and the whole Life OS suite,
    # about 10 minutes, silent), so the model is told to run it ONCE, last, into a file: run early or twice it used up the
    # model's time, and on 2026-11-15 its silence was read as a hung model (see `watched`). Each command is on its own line,
    # with no sentence full stop after it: the model once ran the full stop as an argument.
    gates = ("\n\nTest first, then the gates, in this order:\n"
             "1. Write the one test the brief names and see it fail. Change the code until that ONE test passes. While you work, "
             "run only that test (seconds), never a whole suite.\n"
             "2. Then the fast gates, and fix what they report:\n"
             "   ruff check .\n"
             "   git add -A\n"
             "   python3 lifecycle/diffcheck.py\n"
             "   python3 lifecycle/forge.py gate --base HEAD\n"
             "3. Last, ONCE, the slow gate. It is silent for about 10 minutes and already holds the full pytest and the full Life OS "
             "npm test, so do not run those separately:\n"
             "   mkdir -p .claude/scratch\n"
             "   ./securax verify > .claude/scratch/verify.log 2>&1; echo rc=$?; tail -n 40 .claude/scratch/verify.log\n"
             "Do not run a browser audit (ui_audit, device_audit, kit_audit, persona_audit, robustness_audit) or the sandbox, and "
             "do not install anything: the reviewer runs those after you.")
    return text + ("\n\nWork in this checkout. Follow AGENTS.md and BUILD-CONTRACT.md. " + how + gates +
                   "\nDo not commit, push, skip a test or weaken a rail: the gates run after you."
                   "\nNever write outside this checkout (it is refused and you stall): temp files, logs and screenshots go in "
                   ".claude/scratch/, which git ignores."
                   "\nSpend tokens like money (the plan has a monthly cap; one day of whole-file reads once used it all): never open "
                   "guiding-map/index.html (it is generated by node build.js); read guiding-map/ops.js and any file over 800 lines "
                   "only with grep -n and then sed -n on the lines you need; never read a whole large file twice.")


PROBE_CACHE = pathlib.Path.home() / ".cache" / "securax" / "go-models.json"
PROBE_TTL_S = 6 * 3600
HUNG_TTL_S = 30 * 60     # a model marked hung on a real task is looked at again after this (an outage clears, a bad model stays out)


def usable(models: list[str], run=subprocess.run, cache: pathlib.Path = PROBE_CACHE, now: float | None = None,
           strict: bool = False) -> list[str]:
    """The models that answer a one-line prompt within a minute, remembered for six hours. A model the account cannot use
    (a region or plan limit) or one that hangs is dropped before the real work, instead of costing an attempt. Never empty:
    if none answers, the whole chain is tried as before. strict=True returns the empty list instead (the `probe` command).
    Each failed probe keeps a short reason ("said"), for the one line that names why every model is out."""
    now = time.time() if now is None else now
    try:
        seen = json.loads(cache.read_text("utf-8"))
    except (OSError, ValueError):
        seen = {}
    keep = []
    for m in models:
        hit = seen.get(m)
        ttl = HUNG_TTL_S if hit and hit.get("why") else PROBE_TTL_S      # a hang may have been the provider: look again soon
        if not hit or now - hit.get("at", 0) > ttl:
            try:
                r = run(["opencode", "run", "--model", m if "/" in m and m.split("/", 1)[0] in (PROVIDER, OR_PROVIDER, GEMINI_PROVIDER, DS_PROVIDER) else f"{PROVIDER}/{m}", "Reply with the single word OK."], cwd=str(ROOT),
                        timeout=60, capture_output=True, text=True, stdin=subprocess.DEVNULL)
                said = (getattr(r, "stdout", "") or "") + (getattr(r, "stderr", "") or "")
                # opencode exits 0 even on a provider error ("Error: UnknownError ... Unexpected server error", 2026-11-10),
                # so a model is usable only if it really answered OK and printed no error
                ok = r.returncode == 0 and bool(re.search(r"\bOK\b", said)) and not re.search(r"\bError\b|UnknownError", said)
            except subprocess.TimeoutExpired:
                ok, said = False, ""
            hit = seen[m] = {"ok": ok, "at": now}
            if not ok:
                hit["said"] = reason(said)
        if hit["ok"]:
            keep.append(m)
    try:
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_text(json.dumps(seen), "utf-8")
    except OSError:
        pass
    if not keep and strict:
        return []
    if not keep:
        print("autobuild_ci: no model on either provider answers right now (the provider is failing or out of allowance); "
              "trying the chain anyway, and the watchdog will stop a silent one", file=sys.stderr)
    return keep or models


STALL_S = 6 * 60      # no output for this long = the model hangs (it printed nothing in 25 min twice on 2026-11-10)
TOOL_S = 20 * 60      # one command of the model's own may stay silent this long (the Life OS suite alone takes 7 minutes, verify 10)
OUT_OF_TIME = 123     # the model was working but used its time; 124 means it hung (silent, and running nothing)
REFUSED = 125         # the provider refuses the model's tool calls: stop it at once, it cannot do the work (no change, every attempt)
NO_MODEL = 4          # every model on the ladder failed its probe: run no attempt, say why in one line
# The pattern is written so this file's own text never matches it (a model that reads this file must not stop itself).
_SIGNATURE = re.compile(r"missing an? thought[_]signature|thought[_]signature\W[^\n]{0,120}\b400\b|\b400\b[^\n]{0,200}thought[_]signature", re.I)
_ERR_LINE = re.compile(r"APICallError|\bError:|\"error\"", re.I)
_HTTP_400 = re.compile(r"\b400\b|Bad Request", re.I)


def must_stop(log: str) -> bool:
    """A model's output that means the provider refuses its work: a tool call refused for a missing thought signature
    (Gemini, 2026-12-15), or the same HTTP 400 error twice in a row. Retrying such a model only burns the attempt."""
    if _SIGNATURE.search(log or ""):
        return True
    errs = [ln.strip() for ln in (log or "").splitlines() if _HTTP_400.search(ln) and _ERR_LINE.search(ln)]
    return any(a == b for a, b in zip(errs, errs[1:]))


def reason(said: str) -> str:
    """Why one provider or model cannot build, in two or three plain words."""
    if out_of_allowance(said):
        return "limit reached"
    if must_stop(said) or _HTTP_400.search(said or "") or re.search(r"\b40[13]\b|refus|denied|forbidden", said or "", re.I):
        return "refused"
    return "no answer"


def _busy(pid: int, run=subprocess.run) -> bool:
    """Is the model running a command of its own right now? OpenCode prints a command only when it ENDS, so a model
    waiting for `npm test` or `./securax verify` is silent for minutes while it works. Its commands are child processes
    of the agent; a model waiting for the provider has none. Unsure (no `ps`) means no: the old, stricter rule."""
    try:
        out = run(["ps", "-eo", "pid=,ppid="], capture_output=True, text=True, timeout=10).stdout
    except (OSError, subprocess.SubprocessError):
        return False
    return any(line.split()[1:2] == [str(pid)] for line in out.splitlines())


def watched(cmd: list[str], budget: int, stall: int = STALL_S, cwd: str = str(ROOT), tool: int = TOOL_S) -> int:
    """Run a model, passing its output through, and stop it early when it goes SILENT: a working model prints its
    reads, edits and commands as it goes; one that prints nothing for `stall` seconds is hung, and waiting the whole
    budget for it cost 25 minutes per task. Silence while the model runs a command of its own is work, not a hang
    (on 2026-11-15 the Life OS suite passed 6 minutes and every delegated task was stopped mid-test): that is allowed
    `tool` seconds. Returns the exit code, 124 when it hung, 123 (OUT_OF_TIME) when it was working but used its time,
    125 (REFUSED) at once when the provider refuses its tool calls (must_stop)."""
    import selectors
    import signal
    # its own process group, so that stopping the model also stops the command it started (an orphaned test run would
    # keep writing into the checkout while the next model works in it)
    # stdin closed: `opencode run` waits for an open stdin to end before it starts, so from a background job (an open pipe)
    # every model sat silent from the first second and the watchdog blamed the model (2026-12-01, every rung "hung")
    p = subprocess.Popen(cmd, cwd=cwd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                         start_new_session=True)
    sel = selectors.DefaultSelector()
    sel.register(p.stdout, selectors.EVENT_READ)
    start = last = time.time()
    tail = ""
    try:
        while True:
            if sel.select(timeout=5):
                chunk = os.read(p.stdout.fileno(), 65536)
                if not chunk:
                    break
                sys.stdout.buffer.write(chunk)
                sys.stdout.flush()
                last = time.time()
                tail = (tail + chunk.decode("utf-8", "replace"))[-16384:]
                if must_stop(tail):
                    print("autobuild_ci: stopping the model: the provider refuses its tool calls", file=sys.stderr)
                    try:
                        os.killpg(p.pid, signal.SIGKILL)
                    except OSError:
                        p.kill()
                    p.wait(timeout=30)
                    return REFUSED
            now = time.time()
            quiet = now - last
            working = quiet > stall and _busy(p.pid)          # asked only once the quiet limit has passed
            if now - start > budget:
                why, rc = "used its %d min" % (budget // 60), OUT_OF_TIME
            elif working and quiet > tool:
                why, rc = "ran one command for %d min with no output" % (tool // 60), OUT_OF_TIME
            elif quiet > stall and not working:
                why, rc = "went silent for %d min and was running no command" % (stall // 60), 124
            else:
                continue
            print(f"autobuild_ci: stopping the model: it {why}", file=sys.stderr)
            try:
                os.killpg(p.pid, signal.SIGKILL)
            except OSError:
                p.kill()
            p.wait(timeout=30)
            return rc
        return p.wait(timeout=60)
    finally:
        sel.close()


def _mark_hung(model: str, cache: pathlib.Path = PROBE_CACHE, why: str = "hung on a real task") -> None:
    """A model that hung on real work is skipped for the probe's six hours, even though it answers a one-line prompt."""
    try:
        seen = json.loads(cache.read_text("utf-8"))
    except (OSError, ValueError):
        seen = {}
    seen[model] = {"ok": False, "at": time.time(), "why": why}
    try:
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_text(json.dumps(seen), "utf-8")
    except OSError:
        pass


# No single point of failure, for money too (owner 2026-11-23): on one day OpenCode Go reached its monthly cap and the OpenRouter
# account held no credit (only a key cap), so every rung was out and four builds died after 20 minutes of retries. Ask each
# provider once, before any work, whether it can pay for a real answer; a provider that cannot is skipped in seconds, and when
# none can, the caller hands the brief to the next path (a cheaper Claude model, path C) instead of retrying.
OUT_OF_ALLOWANCE = re.compile(r"GoUsageLimitError|usage limit reached|requires more credits|can only afford|insufficient (credit|balance|quota)|\b402\b|quota exceeded|exceeded your current quota|RESOURCE_EXHAUSTED", re.I)
ALL_OUT = 3


def out_of_allowance(text: str) -> bool:
    """A provider's answer that means it cannot pay for the work (a cap, no credit), not that the model is bad."""
    return bool(OUT_OF_ALLOWANCE.search(text or ""))


def _http(url: str, env: dict, body: dict | None = None, headers: dict | None = None) -> str:
    import ssl
    import urllib.request
    ca = env.get("SSL_CERT_FILE") or env.get("REQUESTS_CA_BUNDLE")
    ctx = ssl.create_default_context(cafile=ca) if ca and os.path.exists(ca) else ssl.create_default_context()
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers={"Content-Type": "application/json", "User-Agent": "securax-autobuild/1", **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
            return r.read().decode("utf-8", "replace")
    except Exception as e:                                    # an HTTP error still carries the provider's reason in its body
        try:
            return e.read().decode("utf-8", "replace")      # type: ignore[attr-defined]
        except Exception:
            return f"unreachable: {e}"


def allowance(env: dict | None = None, http=_http) -> dict:
    """Whether each open-model provider can pay for a real build right now: {provider: {"ok": bool, "why": str}}."""
    env = dict(os.environ if env is None else env)
    out = {}
    go = http(GO_BASE + "/chat/completions", env, {"model": chain("builder")[0] if chain("builder") else "deepseek-v4.1-flash", "max_tokens": 8,
              "messages": [{"role": "user", "content": "Reply OK"}]},
              {"Authorization": "Bearer " + env.get("OPENCODE_GO_API_KEY", "placeholder"), "x-opencode-session": "allowance-check"})
    out[PROVIDER] = {"ok": '"choices"' in go and not out_of_allowance(go), "why": (re.search(r'"message":"([^"]{0,160})', go) or [None, go[:160]])[1]}
    cr = http(OR_BASE + "/credits", env, None, {"Authorization": "Bearer " + env.get("OPENROUTER_API_KEY", "placeholder")})
    try:
        d = json.loads(cr)["data"]
        left = float(d.get("total_credits") or 0) - float(d.get("total_usage") or 0)
        out[OR_PROVIDER] = {"ok": left >= 0.5, "why": f"credit left: ${left:.2f}" + ("" if left >= 0.5 else " (buy credit, or only free models answer)")}
        # credit on the account is not enough: the key has its own monthly cap (2026-12-25: $7 of credit, $0 left on the key)
        k = {} if left < 0.5 else json.loads(http(OR_BASE + "/key", env, None, {"Authorization": "Bearer " + env.get("OPENROUTER_API_KEY", "placeholder")}))["data"]
        if k.get("limit_remaining") is not None and float(k["limit_remaining"]) < 0.5:
            out[OR_PROVIDER] = {"ok": False, "why": f"the key's own cap is used up: ${float(k['limit_remaining']):.2f} of ${float(k.get('limit') or 0):.2f} left ({k.get('limit_reset') or 'no'} reset)"}
    except (ValueError, KeyError, TypeError):
        if OR_PROVIDER not in out:
            out[OR_PROVIDER] = {"ok": False, "why": "no answer about credit: " + cr[:120]}
    out[GEMINI_PROVIDER] = _gemini_allowance(env, http)
    out[DS_PROVIDER] = _deepseek_allowance(env, http)
    return out


def _deepseek_allowance(env: dict, http) -> dict:
    """DeepSeek says its balance directly; a build needs a little credit, so under $0.20 counts as out."""
    ans = http(DS_BASE + "/user/balance", env, None, {"Authorization": "Bearer " + env.get("DEEPSEEK_API_KEY", "placeholder")})
    try:
        d = json.loads(ans)
        left = sum(float(b.get("total_balance") or 0) for b in d.get("balance_infos") or [])
        ok = bool(d.get("is_available")) and left >= 0.2
        return {"ok": ok, "why": f"balance: ${left:.2f}" + ("" if ok else " (top up at platform.deepseek.com)")}
    except (ValueError, TypeError, AttributeError):
        return {"ok": False, "why": "no answer about balance: " + ans[:120]}


def _gemini_allowance(env: dict, http) -> dict:
    """Ask Gemini with a REAL-sized request (synthetic filler, never repository content): a free-tier quota is per request size.
    Each model is tried in turn; a 503 'high demand' moves to the next model and is not out of allowance."""
    filler = "Synthetic filler for a size check, not real content. " * 80
    last, quota = "no answer", False
    for m in gemini_chain(env):
        ans = http(GEMINI_BASE + "/chat/completions", env,
                   {"model": m, "max_tokens": 8, "messages": [{"role": "user", "content": filler + "\nReply OK"}]},
                   {"Authorization": "Bearer " + env.get("GEMINI_API_KEY", "placeholder")})
        if '"choices"' in ans:
            return {"ok": True, "why": f"{m} answers"}
        last = (re.search(r'"message":\s*"([^"]{0,160})', ans) or [None, ans[:160]])[1]
        quota = quota or out_of_allowance(ans)     # the free quota is per model: one model's 429 is not the provider's
    return {"ok": False, "why": ("every Gemini model is over its free quota: " if quota else "no Gemini model answered: ") + last}


def agent(env: dict | None = None, run=subprocess.run) -> int:
    env = dict(os.environ if env is None else env)
    # the dispatcher (tools/dispatcher.py) sends rung 2 after two red tries at rung 1: the strong chain, whatever the words say
    strong = env.get("AUTOBUILD_RUNG") == "2" or tier(env.get("AUTOBUILD_TASK", "")) == "strong"
    models = ladder("strong" if strong else "builder", env)
    if env.get("AUTOBUILD_PROBE", "1") != "0":
        if run is subprocess.run:                               # skip a provider that cannot pay, in seconds, not attempts
            paid = allowance(env)
            models = [m for m in models if paid.get(m.split("/", 1)[0], {"ok": True})["ok"]] or models
        models = usable(models, run, strict=True)
        if not models:                                          # nothing can answer: say so once, run nothing
            print("autobuild_ci: " + out_line({}, ladder("strong" if strong else "builder", env), probed=_probed()), file=sys.stderr)
            return NO_MODEL
    text = prompt(env, strong)
    # a model call must not hold the whole run; 40 min leaves room for the one slow gate (about 10) after the work itself
    budget = int(env.get("AUTOBUILD_MODEL_MINUTES", "40")) * 60
    rc = 1
    for m in models:
        cmd = ["opencode", "run", "--model", m, text]
        if run is subprocess.run:                              # the real thing: watch for a silent (hung) model
            rc = watched(cmd, budget, int(env.get("AUTOBUILD_STALL_MINUTES", "6")) * 60,
                         tool=int(env.get("AUTOBUILD_TOOL_MINUTES", "20")) * 60)
            if rc == 124:                                      # only a real hang: a model that used its time is not a bad model
                _mark_hung(m)
            elif rc == REFUSED:                                # its tool calls are refused: it cannot build, skip it for a while
                _mark_hung(m, why="the provider refuses its tool calls")
        else:                                                  # tests inject their own runner
            try:
                rc = run(cmd, cwd=str(ROOT), timeout=budget).returncode
            except subprocess.TimeoutExpired:
                rc = 124
        if rc == 0:
            rung = pathlib.Path(env.get("AUTOBUILD_RUNG_PATH") or os.environ.get("AUTOBUILD_RUNG_PATH") or ROOT / RUNG_FILE)
            rung.write_text(f"{m}\n{env.get('AUTOBUILD_ATTEMPT', '1')}\n", encoding="utf-8")   # which rung built it, and at which attempt, for the commit trailer
            break
        print(f"autobuild_ci: {m} " + ("was refused by its provider" if rc == REFUSED else f"did not finish (exit {rc})")
              + "; trying the next model in the chain", file=sys.stderr)
        if rc in (124, OUT_OF_TIME) and "ran out of time" not in text:
            # Hand over, do not restart: the timed-out model's edits are still in this checkout. Without this note the next
            # model began blind, judged the task done and stopped, and the run went "green" with no change (2026-11-10).
            text += ("\n\nA previous model ran out of time on this task. Its unfinished changes are in this checkout: run "
                     "git status and git diff FIRST, keep what is right, and finish the task from there. Do not start over.")
    run(["git", "add", "-A"], cwd=str(ROOT))      # new files must be staged, or the impact-map check cannot see them
    return 0                                     # the gates decide, not the agent's exit code


def manifest_lines(model: str, brief: str, attempt: str = "1", opencode_version: str = "") -> list[str]:
    """Who built it, as commit trailers: the model, the brief's fingerprint (never its words), the tool and the attempt. Only plain
    names go in: anything else is left out, so nothing from the environment or a model's own output can reach a public commit."""
    if not re.fullmatch(r"[A-Za-z0-9._-]+(/[A-Za-z0-9._:-]+)+", model or ""):
        return []
    tool = opencode_version if re.fullmatch(r"\d+(\.\d+){1,3}", opencode_version or "") else "unknown"
    n = attempt if re.fullmatch(r"\d{1,2}", str(attempt)) else "1"
    return [f"Built-by: {model}", f"Brief-SHA256: {hashlib.sha256(brief.encode()).hexdigest()}", f"Built-with: opencode {tool}, attempt {n}"]


def _probed(cache: pathlib.Path = PROBE_CACHE) -> dict:
    try:
        return json.loads(cache.read_text("utf-8"))
    except (OSError, ValueError):
        return {}


def _short(why: str) -> str:
    """A provider's allowance answer as two or three words; a balance or credit figure is kept (it is not a secret)."""
    money = re.search(r"\$-?\d+\.\d\d", why or "")
    if money and re.search(r"balance|credit", why, re.I):
        return f"low balance ({money.group(0)})"
    return reason(why)


def out_line(allow: dict, models: list[str], probed: dict | None = None, env: dict | None = None) -> str:
    """ONE plain line naming each builder provider and why it cannot build: limit reached, low balance, refused, no answer.
    `allow` is allowance(); `probed` the probe cache (model -> {"ok", "said"}). Never a key: only reasons and balances."""
    parts = []
    for prov in dict.fromkeys(m.split("/", 1)[0] for m in models):
        a = allow.get(prov)
        if a and not a.get("ok"):
            parts.append(f"{prov}: {_short(a.get('why', ''))}")
            continue
        said = [(probed or {}).get(m, {}) for m in models if m.split("/", 1)[0] == prov]
        bad = [s.get("said") or ("refused" if "refuses" in (s.get("why") or "") else "no answer") for s in said if s and not s.get("ok")]
        parts.append(f"{prov}: {bad[0] if bad else 'no answer'}")
    if not gemini_builds(env):
        parts.append(f"{GEMINI_PROVIDER}: off the build ladder (its tool calls are refused; {ALLOW_GEMINI}=1 brings it back)")
    return "no open-model builder can work right now: " + "; ".join(parts) + "."


BRIEF_MAX = 1500      # characters: "3 to 8 lines". Longer briefs kept the model reading and planning past its time
BRIEF_FILES = 4       # more files than this is more than one step: send it as slices
SLOW = ("ui_audit", "device_audit", "kit_audit", "persona_audit", "robustness_audit", "sandbox/run.py", "verify --full")
_PATH = re.compile(r"(?<![\w./-])(?:[\w.-]+/)+[\w.-]+\.[a-z]{1,5}\b|(?<![\w./-])(?:securax|[\w-]+\.(?:py|js|json|sh|css|html|md|yml))\b")
PAPERWORK = ("CHANGELOG.md", "README.md", "LESSONS.md", "tools/readme_sync.py", "tools/features_sync.py", "docs/sync_status.py",
             "governance/queue.json", "guiding-map/build.js", "build.js", "guiding-map/package.json", "package.json")


def brief_problems(task: str) -> list[str]:
    """Why one model could not finish this brief alone, in plain words; empty when it can. A brief is one step: short,
    with the ONE test that proves it named first, at most four files, and no check that takes minutes in a browser.
    The template is .claude/skills/delegate/GOLDEN-BRIEF.md."""
    out = []
    if len(task) > BRIEF_MAX:
        out.append(f"it is {len(task)} characters (the limit is {BRIEF_MAX}): cut it into slices of one step each")
    if not re.search(r"\btest\w*\.(?:py|js)\b", task):
        out.append("it names no test file: say which new or existing test must fail before and pass after (Test: path/test_x.py)")
    slow = [w for w in SLOW if w in task]
    if slow:
        out.append("it asks for a slow check (" + ", ".join(slow) + "): the reviewer runs those; put their findings in the brief instead")
    files = {m.group(0) for m in _PATH.finditer(task)}
    files = {f for f in files if f not in PAPERWORK and not re.search(r"(^|/)test\w*\.(?:py|js)$", f)}
    if len(files) > BRIEF_FILES:
        out.append(f"it names {len(files)} files to change (the limit is {BRIEF_FILES}): one slice per step, in order")
    return out


def slug(task: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", task.lower()).strip("-")[:40].strip("-")
    return s or "task"


def summary(rc: int) -> str:
    if rc == 0:
        return "### autobuild: green\nThe open models built it and every gate passed. The next job opens the PR."
    return ("### autobuild: not green\nThe gates did not pass, so nothing was kept. The brief for a stronger model is in the "
            "run's artifacts (escalation-brief). Try a smaller task, or run it on the strong chain from a laptop: "
            "`./securax opencode --strong`.")


def main(argv: list[str]) -> int:
    cmd = argv[0] if argv else ""
    if cmd == "config":
        print(json.dumps(config(), indent=1))
        return 0
    if cmd == "agent":
        return agent()
    if cmd == "allowance":
        a = allowance()
        for k, v in a.items():
            print(f"{k}: {'OK' if v['ok'] else 'OUT'}  {v['why']}")
        lad = ladder("builder")
        builders = {m.split("/", 1)[0] for m in lad}            # a provider off the ladder (Gemini) cannot keep the run going
        if any(v["ok"] for k, v in a.items() if k in builders):
            return 0
        print(out_line(a, lad))
        return ALL_OUT
    if cmd == "probe":
        lad = ladder("builder")
        a = allowance()
        lad_paid = [m for m in lad if a.get(m.split("/", 1)[0], {"ok": True})["ok"]] or lad
        if usable(lad_paid, strict=True):
            return 0
        print(out_line(a, lad, probed=_probed()))
        return NO_MODEL
    if cmd == "slug":
        print(slug(os.environ.get("TASK", "")))
        return 0
    if cmd == "check":
        bad = brief_problems(os.environ.get("TASK", ""))
        for b in bad:
            print("- " + b)
        return 1 if bad else 0
    if cmd == "manifest":                                       # delegate_here.sh: RUNG-FILE VERSION, the brief in TASK
        try:
            left = pathlib.Path(argv[1]).read_text("utf-8").splitlines() if len(argv) > 1 else []
        except OSError:
            left = []
        print("\n".join(manifest_lines(left[0] if left else "", os.environ.get("TASK", ""), left[1] if len(left) > 1 else "1", argv[2] if len(argv) > 2 else "")))
        return 0
    if cmd == "summary":
        print(summary(int(argv[1]) if len(argv) > 1 else 1))
        return 0
    print(__doc__)
    return 0 if cmd in ("-h", "--help") else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
