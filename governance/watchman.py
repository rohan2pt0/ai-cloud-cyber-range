#!/usr/bin/env python3
"""The outside watchman: something away from this machine that notices when it goes silent, and tells your phone (doc 142).

    ./securax watchman               is it watching, when did it last hear from here, and how many phones it can tell
    ./securax watchman beat          one beat (the heartbeat sends one every two minutes)
    ./securax watchman test          a real message, sent from the outside, to every phone that allowed alerts
    ./securax watchman setup         reads two lines, its address and its key (never typed on the command line)
    ./securax watchman off           stop: the outside forgets this machine

Each beat carries the message "your server went silent", already sealed for each of your phones and signed for some hours by this machine. The
watchman (infra/watchman/worker.js) can only post it: it cannot read it, change it, reach this machine or learn who you are. When no beat comes
for ten minutes it posts it. Standard library only. Exit codes: 0 fine, 1 not watching or not heard, 2 bad usage.
"""
from __future__ import annotations

import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
TITLE, DOWN = "Your server went silent", "It has not answered for ten minutes. Your data is safe on your devices and in the locked copies. Look at it in your provider's app; a restart there is the first thing to try."
TEST = "This came from outside your server, the way it would if the server went silent. Nothing is wrong."


def home() -> pathlib.Path:
    return pathlib.Path(os.environ.get("SECURAX_HOME_DIR") or pathlib.Path.home() / ".securax")


def _load(name: str) -> dict:
    try:
        d = json.loads((home() / name).read_text("utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _save(name: str, d: dict) -> None:
    home().mkdir(mode=0o700, parents=True, exist_ok=True)
    tmp = home() / (name + ".tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(d, f)
    os.replace(tmp, home() / name)


def config() -> dict:
    c = _load("watchman.json")
    return c if re.fullmatch(r"https://[a-z0-9.-]+", str(c.get("url", ""))) and len(str(c.get("key", ""))) >= 32 else {}


def sealed(text: str, title: str) -> list[dict] | None:
    """The message, sealed for each phone by the sync service; nothing is sent from here. Empty: no phone allowed alerts. None: could not ask."""
    try:
        p = subprocess.run(["docker", "compose", "exec", "-T", "estate-sync", "python", "-m", "syncsvc.push", "seal", "--title", title],
                           cwd=ROOT / "local" / "compose", input=text, text=True, capture_output=True, timeout=30)
        out = json.loads(p.stdout) if p.returncode == 0 else None
        return out if isinstance(out, list) else None
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):          # the key goes to the watchman and nowhere else
        return None


def call(c: dict, body: dict, timeout: int = 15) -> dict:
    req = urllib.request.Request(c["url"] + "/beat", data=json.dumps(body).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + c["key"], "Content-Type": "application/json", "User-Agent": "securax"})
    with urllib.request.build_opener(_NoRedirect).open(req, timeout=timeout) as r:
        return json.loads(r.read(10000))


def beat(now: float | None = None, well: bool = True) -> dict:
    """One beat, at most every 100 seconds. "well" is false when the machine runs but what a person opens on it does not answer: the outside then
    counts that as silence, because the alert this machine would send goes through the same part that is down. The answer is remembered, so the health page can say when the outside last heard from here."""
    c, st, now = config(), _load("watchman-state.json"), now or time.time()
    if not c or 0 <= now - st.get("heard", 0) < 100:
        return st if c else {}
    down = sealed(DOWN, TITLE)
    try:
        j = call(c, {"do": "beat", "ok": bool(well), **({} if down is None else {"down": down})})
        st = {"heard": now, "phones": int(j.get("devices", 0)), "misses": 0}
    except (OSError, ValueError, urllib.error.URLError) as e:
        st = {**st, "misses": int(st.get("misses", 0)) + 1, "why": type(e).__name__}
    _save("watchman-state.json", st)
    return st


def state(now: float | None = None) -> tuple[str, str]:
    """("off" | "ok" | "blind" | "cut", one plain line)."""
    if not config():
        return "off", "No watchman yet: if this machine stops, nothing tells you."
    st, now = _load("watchman-state.json"), now or time.time()
    if now - st.get("heard", 0) > 900:
        return "cut", "The outside watchman has not heard from here for over 15 minutes."
    if not st.get("phones"):
        return "blind", "It is watching, but no phone allowed alerts yet: open the Life OS, then Menu, and allow alerts."
    return "ok", f"Watched from outside. It can tell {st['phones']} device{'' if st['phones'] == 1 else 's'}."


def main(argv: list[str] | None = None) -> int:
    a = (sys.argv[1:] if argv is None else argv) or ["status"]
    if len(a) != 1 or a[0] not in ("status", "beat", "test", "setup", "off"):
        print(__doc__.split("\n\n")[1])
        return 2
    if a[0] == "setup":
        url, key = sys.stdin.readline().strip().rstrip("/"), sys.stdin.readline().strip()
        if not re.fullmatch(r"https://[a-z0-9.-]+", url) or not re.fullmatch(r"[A-Za-z0-9_-]{32,200}", key):
            print("Two lines are needed: the watchman's address (https://...) and its key.")
            return 2
        _save("watchman.json", {"url": url, "key": key})
        beat()
    elif a[0] == "beat":
        if not config():
            return 0
        beat()
        return 0 if state()[0] in ("ok", "blind") else 1
    elif a[0] in ("test", "off") and not config():
        print(state()[1])
        return 1
    elif a[0] == "test":
        try:
            n = int(call(config(), {"do": "test", "down": sealed(TEST, "A test from the watchman") or []}).get("told", 0))
        except (OSError, ValueError):
            print("The watchman did not answer. Try again in a minute.")
            return 1
        print(f"Sent from outside to {n} device{'' if n == 1 else 's'}." if n else "No phone took it: open the Life OS on your phone, then Menu, and allow alerts.")
        return 0 if n else 1
    elif a[0] == "off":
        try:
            call(config(), {"do": "off"})
        except (OSError, ValueError):
            print("The watchman did not answer, so it still watches. Try again in a minute.")
            return 1
        for f in ("watchman.json", "watchman-state.json"):
            (home() / f).unlink(missing_ok=True)
    s, line = state()
    print(line)
    return 0 if s in ("ok", "blind") or a[0] == "off" else 1


if __name__ == "__main__":
    sys.exit(main())
