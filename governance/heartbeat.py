#!/usr/bin/env python3
"""The heartbeat: every minute, is each part of the estate still connected to the next, and if not, put it right (doc 142).

    ./securax heartbeat              every connection, its state, what a person loses when it is cut, and what was repaired
    ./securax heartbeat beat         one beat: check, repair, record (the routine that runs every minute)
    ./securax heartbeat --json       the last beat, for other programs
    ./securax heartbeat off | on     only watch, or watch and repair (it repairs unless you say off)

A running container is not a working connection: on 2026-12-27 every container was up while two doors stayed shut after a restart and one
job had asked a wrong address for hours. So each check here asks the way a person's device asks, from the front door inwards.

What it may do is a short fixed list: restart one of our own containers that is running but not answering, end one of our own door programs
that hangs (the next minute starts it again), and put back our own private-network addresses for the doors. It never touches data, never starts
what a person stopped, never opens anything to the internet, and asks no AI. It acts only after two missed beats in a row, on the cause and not on
what merely waits for it, at most three times in six hours per connection with a longer pause each time, and never while an update, a backup or a
restore is running. When that does not help it says so once, with the likely reason in plain words. Standard library and the docker CLI only.
Exit codes: 0 all connected, 1 something is cut, 2 bad usage.
"""
from __future__ import annotations

import concurrent.futures
import json
import os
import pathlib
import re
import shutil
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "governance"))
import addr  # noqa: E402

MISSES, TRIES, WINDOW_S, PAUSE_S = 2, 3, 6 * 3600, (0, 600, 1800)      # act after 2 misses; 3 tries in 6 h, 0, 10 and 30 minutes apart
KEEP = 300                                                               # repairs remembered (bounded, doc 80)
STALE_S = 300                                                            # a beat older than this means the heart itself stopped
# id, words, the container that answers (None: a program of ours), what must work first, what a person loses, the repair
LINKS = [
    {"id": "door", "label": "Front door", "service": "guiding-map", "needs": [], "loses": "the Command Center and the Life OS on this machine", "heal": "restart"},
    {"id": "names", "label": "Private names and encryption", "service": "tls-edge", "needs": [], "loses": "every page your phone opens from this machine", "heal": "restart"},
    {"id": "sync", "label": "Sync between your devices", "service": "estate-sync", "needs": ["door", "names"], "loses": "your devices staying in step", "heal": "restart"},
    {"id": "gateway", "label": "AI safety gateway", "service": "gateway", "needs": [], "loses": "every AI answer", "heal": "restart"},
    {"id": "router", "label": "AI model router", "service": "litellm", "needs": [], "loses": "the choice of AI models", "heal": "restart"},
    {"id": "models", "label": "Models on this machine", "service": "ollama", "needs": [], "loses": "AI that works with no internet", "heal": "restart"},
    {"id": "chat", "label": "Chat", "service": "open-webui", "needs": [], "loses": "Chat", "heal": "restart"},
    {"id": "keys", "label": "Vault door", "service": None, "needs": [], "loses": "your vault on your other devices", "heal": "door"},
    {"id": "theatre", "label": "Theatre", "service": None, "needs": [], "loses": "your films and music", "heal": "door"},
    {"id": "network", "label": "Private network", "service": None, "needs": [], "loses": "this machine on your phone when you are out", "heal": None},
    {"id": "addresses", "label": "Private addresses of the doors", "service": None, "needs": ["network"], "loses": "the Theatre or the vault on your phone", "heal": "addresses"},
    {"id": "nodes", "label": "Your other machines", "service": None, "needs": ["network", "sync"], "loses": "a second copy of your data in step", "heal": None},
    {"id": "watchman", "label": "Watchman outside", "service": None, "needs": ["network"], "loses": "the message that tells you this machine stopped", "heal": None},
]
BY = {x["id"]: x for x in LINKS}
DOORS = {"keys": ("keys-door.pid", "keys_door.py serve", "http://127.0.0.1:8137/keys/"), "theatre": ("media.pid", "media.py serve", "http://127.0.0.1:8138/watch/")}
BUSY = re.compile(r"securax (update|up|down|restore|backup|rollback|start|stop|tls)\b")


def home() -> pathlib.Path:
    return pathlib.Path(os.environ.get("SECURAX_HOME_DIR") or pathlib.Path.home() / ".securax")


def sh(argv: list[str], timeout: float = 10) -> tuple[int, str]:
    try:
        r = subprocess.run(argv, capture_output=True, text=True, timeout=timeout)
        return r.returncode, r.stdout
    except (OSError, subprocess.SubprocessError):
        return 127, ""


def containers() -> dict[str, dict]:
    """Our own containers only (this folder's compose project), by service name."""
    rc, out = sh(["docker", "ps", "-a", "--format",
                  '{{.Names}}\t{{.Label "com.docker.compose.service"}}\t{{.State}}\t{{.Status}}\t{{.Label "com.docker.compose.project.working_dir"}}'])
    got = {}
    for ln in out.splitlines() if rc == 0 else []:
        name, svc, state, status, folder = (ln.split("\t") + [""] * 5)[:5]
        if svc and pathlib.Path(folder or "/").is_relative_to(ROOT):
            got[svc] = {"name": name, "state": state, "status": status}
    return got


def answers(url: str, want: str = "", timeout: float = 5) -> bool:
    """Any answer below 500 is a working connection (a sign-in page counts); with `want`, only that text does."""
    try:
        with addr.own_open(urllib.request.Request(url, headers={"User-Agent": "securax-heartbeat"}), timeout=timeout) as r:
            return want in r.read(4000).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return not want and e.code < 500
    except (OSError, ValueError):
        return False


def owned_pid(link: str) -> int:
    """The process id of our own door program, or 0. A recycled number that now belongs to another program is never ours."""
    pidf, args, _ = DOORS[link]
    try:
        pid = int((home() / pidf).read_text().strip())
    except (OSError, ValueError):
        return 0
    return pid if args in sh(["ps", "-p", str(pid), "-o", "args="])[1] else 0


def tailscale(*a: str) -> str:
    exe = shutil.which("tailscale")
    return sh([exe, *a])[1] if exe else ""


def look(cs: dict) -> dict[str, tuple[str, str]]:
    """Each connection that is set up on this machine -> (ok | cut | off, a few words). One that was never set up is not listed."""
    env = addr._env()
    names = addr.names_on(env)

    def one(link: dict):
        i, svc = link["id"], link["service"]
        c = cs.get(svc) if svc else None
        if svc:
            if not c:
                return None
            if c["state"] in ("exited", "created", "paused"):
                return "off", "stopped by you"             # docker starts a crashed one again by itself; one that stays stopped was told to
            if c["state"] != "running":
                return "cut", c["state"]
            if "unhealthy" in c["status"]:
                return "cut", "running, but not healthy"
            if "health: starting" in c["status"]:
                return "ok", "starting"
            url, want = {"door": (addr.own_url("/_door.json", env), "securax-command-center"), "sync": (addr.own_url("/sync/healthz", env), '"ok":true'),
                         "names": (addr.own_url("/", env), ""), "gateway": ("http://127.0.0.1:8080/healthz", ""),
                         "chat": ("" if names else "http://127.0.0.1:3000/", "")}.get(i, ("", ""))
            return ("ok", "answers") if not url or answers(url, want) else ("cut", "running, but not answering")
        if i in DOORS:
            if not (home() / DOORS[i][0]).is_file():
                return None                                    # never set up, or stopped on purpose
            return ("ok", "answers") if answers(DOORS[i][2]) else ("cut", "not answering")
        if i == "network":
            try:
                s = json.loads(tailscale("status", "--json") or "{}")
            except ValueError:
                s = {}
            if not s:
                return None
            return ("ok", "connected") if s.get("BackendState") == "Running" else ("cut", str(s.get("BackendState") or "off"))
        if i == "addresses":
            now = tailscale("serve", "status")
            if not re.search(r"127\.0\.0\.1:(9443|8088)", now):
                return None                                    # this machine was never given an address on the private network
            need = [p for p, d in (("/keys ", "keys"), ("/watch ", "theatre")) if (home() / DOORS[d][0]).is_file()]
            gone = [p.strip() for p in need if p not in now]
            return ("cut", "missing: " + ", ".join(gone)) if gone else ("ok", "in place")
        if i == "watchman":
            import watchman
            st, line = watchman.state()
            return None if st == "off" else ("cut" if st == "cut" else "ok", line)
        if i == "nodes":
            import nodes
            if not nodes.peers():
                return None
            st, me = nodes.get(f"{nodes.HUB}/peers", nodes.token(), timeout=5)
            bad = [p for p in (me or {}).get("peers", []) if not p.get("ok")]
            return ("cut", f"{len(bad)} not answering") if st != 200 or bad else ("ok", "in step")
        return None

    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        found = list(ex.map(one, LINKS))
    return {x["id"]: r for x, r in zip(LINKS, found) if r}


def decide(seen: dict, state: dict, now: float, busy: bool = False, healing: bool = True) -> tuple[dict, list[str], list[str]]:
    """The whole judgement, with no side effect: (new state, repairs to do, connections to tell the person about)."""
    new, act, tell = {}, [], []
    for i, (st, words) in seen.items():
        old = state.get(i, {})
        r = {"state": st, "words": words, "misses": 0, "since": old.get("since", now), "tries": [t for t in old.get("tries", []) if now - t < WINDOW_S], "told": False}
        if st != old.get("state"):
            r["since"] = now
        if st == "cut":
            r["misses"], r["told"] = old.get("misses", 0) + 1, old.get("told", False)
            cause = [n for n in BY[i]["needs"] if seen.get(n, ("ok",))[0] == "cut"]
            if cause:
                r["words"] = "waits for: " + BY[cause[0]]["label"].lower()
            elif r["misses"] >= MISSES and not busy:
                n = len(r["tries"])
                if healing and BY[i]["heal"] and n < TRIES:
                    if not n or now - r["tries"][-1] >= PAUSE_S[n]:
                        act.append(i)
                        r["tries"] = r["tries"] + [now]
                elif not r["told"]:
                    tell.append(i)
                    r["told"] = True
        elif st == "ok" and old.get("state") == "cut" and old.get("tries"):
            r["words"] = words + " (repaired)"
        new[i] = r
    return new, act, tell


def heal(i: str, cs: dict) -> bool:
    kind = BY[i]["heal"]
    if kind == "restart":
        c = cs.get(BY[i]["service"])
        return bool(c) and c["state"] == "running" and sh(["docker", "restart", "-t", "20", c["name"]], 60)[0] == 0
    if kind == "door":                                          # doors_keep, one minute later, starts it again
        pid = owned_pid(i)
        if pid:
            try:
                os.kill(pid, signal.SIGTERM)
            except OSError:
                return False
        return True
    if kind == "addresses":
        import nodes
        a, b = nodes.finish_doors(), nodes.finish_theatre()
        return a or b
    return False


def reason(i: str, cs: dict) -> str:
    """The likely reason in plain words, from the last lines the part wrote (governance/why.py). No AI, and the lines themselves are never kept."""
    c = cs.get(BY[i]["service"] or "")
    if not c:
        return {"network": "Tailscale is signed out or off on this machine. Sign in again: sudo tailscale up"}.get(i, "")
    try:
        r = subprocess.run(["docker", "logs", "--tail", "60", c["name"]], capture_output=True, text=True, timeout=15)
    except (OSError, subprocess.SubprocessError):
        return ""
    import why
    return why.hint(r.stdout + r.stderr)


def load() -> dict:
    try:
        d = json.loads((home() / "heartbeat.json").read_text("utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def save(path: pathlib.Path, data: dict, mode: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False), "utf-8")
    tmp.chmod(mode)
    os.replace(tmp, path)


def words(links: dict) -> str:
    cut = [BY[i]["label"] for i, r in links.items() if r["state"] == "cut" and i in BY]
    n = sum(r["state"] != "off" for r in links.values())
    return f"all {n} connected" if not cut else f"{len(cut)} of {n} cut: {', '.join(cut[:3])}"


def busy_now() -> bool:
    return bool(BUSY.search(sh(["ps", "-eo", "args="])[1]))


def notify(msg: str) -> None:
    sh([sys.executable, str(ROOT / "governance" / "notify.py"), "send", msg, "--title", "SecuRAX heartbeat"], 60)


def outside(seen: dict) -> None:
    """Tell the watchman outside that this machine lives (governance/watchman.py). When the page or the sync that a person opens is not there, the
    machine's own alert could not leave either: the watchman then hears "not well" and speaks for it."""
    import watchman
    watchman.beat(well=all(seen.get(i, ("cut",))[0] != "cut" for i in ("door", "sync")))


def beat(now: float | None = None) -> dict:
    now = time.time() if now is None else now
    old, cs = load(), containers()
    seen = look(cs)
    outside(seen)
    links, act, tell = decide(seen, old.get("links", {}), now, busy_now(), not (home() / "heartbeat.off").exists())
    log = old.get("log", [])
    for i in act:
        log.append({"at": int(now), "id": i, "did": BY[i]["heal"], "ok": heal(i, cs)})
    for i in tell:
        why_ = links[i]["why"] = reason(i, cs)
        log.append({"at": int(now), "id": i, "did": "told you", "ok": True})
        notify(f"{BY[i]['label']} is cut, and a repair did not help. You lose: {BY[i]['loses']}. " + (why_ or "Next step: ./securax why"))
    for i, r in links.items():                                  # the reason stays until the connection is back
        if r["state"] == "cut" and not r.get("why") and old.get("links", {}).get(i, {}).get("why"):
            r["why"] = old["links"][i]["why"]
    data = {"v": 1, "at": int(now), "say": words(links), "links": links, "log": log[-KEEP:]}
    save(home() / "heartbeat.json", data, 0o600)
    return data


def show(d: dict, say=print) -> int:
    if not d:
        say("The heart has not beaten yet. It starts with the routines:  ./securax routines install")
        return 1
    age = int(time.time() - d["at"])
    say(f"HEARTBEAT · {d['say']} · {age} s ago" + ("   ✗ it has stopped: ./securax routines install" if age > STALE_S else ""))
    for i, r in d["links"].items():
        x = BY.get(i)
        if not x:
            continue
        say(f"  {({'ok': '✔', 'cut': '✗'}).get(r['state'], '·')} {x['label']:<32} {r['words']}" + (f"   you lose: {x['loses']}" if r["state"] == "cut" else ""))
        if r.get("why"):
            say(f"      likely reason: {r['why']}")
    done = [e for e in d.get("log", []) if time.time() - e["at"] < 7 * 86400 and e["did"] != "told you"]
    say(f"  Repairs in the last 7 days: {len(done)}" + "".join(f"\n    {time.strftime('%d %b %H:%M', time.localtime(e['at']))}  {BY[e['id']]['label']}" for e in done[-5:] if e["id"] in BY))
    if (home() / "heartbeat.off").exists():
        say("  Repairing is off: it only watches. Turn it on:  ./securax heartbeat on")
    return 1 if age > STALE_S or any(r["state"] == "cut" for r in d["links"].values()) else 0


def main(argv: list[str] | None = None) -> int:
    a = sys.argv[1:] if argv is None else argv
    cmd = a[0] if a else "status"
    if cmd == "beat":
        beat()
        return 0
    if cmd == "--json":
        print(json.dumps(load(), ensure_ascii=False))
        return 0
    if cmd in ("on", "off"):
        f = home() / "heartbeat.off"
        home().mkdir(parents=True, exist_ok=True)
        f.touch() if cmd == "off" else f.unlink(missing_ok=True)
        print("It watches and repairs." if cmd == "on" else "It only watches now, and tells you. Turn repairing back on:  ./securax heartbeat on")
        return 0
    if cmd == "status":
        return show(load())
    print(__doc__.split("\n\n")[1])
    return 2


if __name__ == "__main__":
    sys.exit(main())
