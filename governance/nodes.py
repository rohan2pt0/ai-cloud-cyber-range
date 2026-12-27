#!/usr/bin/env python3
"""Run SecuRAX on several machines at once, all with the same Life OS data, so no single machine is needed (doc 86).

    ./securax nodes                     this node, the nodes it syncs with, and how the last round with each went
    ./securax nodes invite              the one line to run on ANOTHER machine so it joins this one
    ./securax nodes add URL TOKEN [--pull-only]
                                        sync with another node (its /sync address and one of its tokens; --pull-only for a beta node:
                                        it takes from that node and never sends back)
    ./securax nodes remove URL          stop syncing with it (both keep their data)
    ./securax nodes list-machines       write the list of your servers that this machine can see (portal/machines.json), so your
                                        devices find a new server by themselves (doc 131); it runs every 10 minutes on its own

A node is any machine running the estate: this laptop, a VPS, a Mac mini, a cloud or private-cloud instance. Nodes reach each other
privately over Tailscale (doc 58), through the same address the phones use, so nothing new is opened to the internet. Every node
holds every person's data; the merge gives the same result in any order, so there is no primary to lose. Settings go to
local/compose/.env (mode 600). Standard library only. Exit codes: 0 done, 1 the other node did not answer, 2 bad usage.
"""
from __future__ import annotations

import datetime
import json
import os
import pathlib
import shutil
import subprocess
import sys
import urllib.error
import urllib.request

import addr
import config
import online
import synclink

HUB = addr.own_url("/sync")           # this node's own sync service, through the Life OS front door


def peers() -> list[list[str]]:
    return [x.split("|") for x in online.env_get("SYNC_PEERS").split(",") if x.strip()]


def save(items: list[list[str]]) -> None:
    online.env_set({"SYNC_PEERS": ",".join("|".join(i) for i in items)})


def token() -> str:
    return next((t.strip() for t in online.env_get("SYNC_TOKENS").split(",") if t.strip()), "")


def get(url: str, tok: str, timeout: float = 10):
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {tok}"})
    try:
        with addr.own_open(req, timeout=timeout) as r:
            return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as exc:
        return exc.code, None
    except (OSError, ValueError):
        return 0, None


MACHINES = pathlib.Path(__file__).resolve().parents[1] / "portal" / "machines.json"
SERVER_TAG = "tag:server"                    # a machine an administrator tagged as a server is always announced; see machines() for a laptop of your own


def tailnet() -> dict:
    """What this machine sees on its private network; {} when it is not on one."""
    for exe in ("tailscale.exe", "/mnt/c/Program Files/Tailscale/tailscale.exe", "tailscale"):
        if shutil.which(exe) or pathlib.Path(exe).is_file():
            try:
                return json.loads(subprocess.run([exe, "status", "--json"], capture_output=True, text=True, timeout=10).stdout)
            except (OSError, ValueError, subprocess.SubprocessError):
                return {}
    return {}


def finish_doors(run=subprocess.run) -> bool:
    """A machine that already shows the app to your devices also shows the vault door. An update that brings a new door publishes it by
    itself (found 2026-12-27: the vault page was there and its door was not). Never opens anything on a machine that shows nothing."""
    exe = shutil.which("tailscale")
    if not exe:
        return False
    try:
        now = run([exe, "serve", "status"], capture_output=True, text=True, timeout=10).stdout
        if not any(x in now for x in ("127.0.0.1:9443", "127.0.0.1:8088")) or "/keys " in now or "unnel on" in now:
            return False
        return run([exe, "serve", "--bg", "--set-path", "/keys", "http://127.0.0.1:8137/keys"], capture_output=True, text=True, timeout=20).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def finish_theatre(run=subprocess.run) -> bool:
    """The same for the Theatre (governance/media.py), so an update that brings it shows it to your devices by itself."""
    exe = shutil.which("tailscale")
    if not exe:
        return False
    try:
        now = run([exe, "serve", "status"], capture_output=True, text=True, timeout=10).stdout
        if not any(x in now for x in ("127.0.0.1:9443", "127.0.0.1:8088")) or "/watch " in now or "unnel on" in now:
            return False
        return run([exe, "serve", "--bg", "--set-path", "/watch", "http://127.0.0.1:8138/watch"], capture_output=True, text=True, timeout=20).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def speaks(name: str) -> bool:
    """Does the machine at this private name answer as a running SecuRAX estate? Its certificate is checked, so no other machine can pass for it."""
    try:
        with urllib.request.urlopen(f"https://{name}/_door.json", timeout=4) as r:            # noqa: S310 (a name from our own private network)
            j = json.loads(r.read(400))
        return j.get("ok") is True and j.get("service") == "securax-command-center"
    except (OSError, ValueError, AttributeError):
        return False


PHONES = ("android", "ios", "tvos")


def machines(status: dict, answers=None) -> list[dict]:
    """This machine and every other one of yours that runs SecuRAX on the same private network. Names and addresses only.
    A machine an administrator tagged as a server is always listed. With `answers`, so is a laptop that is on and answers as SecuRAX, with
    nothing to tag or approve; but only on a network with one person on it, so in a company no colleague's laptop is ever announced."""
    own = str((status.get("Self") or {}).get("DNSName", "")).rstrip(".").lower()
    net = own.partition(".")[2]
    if not net.endswith(".ts.net"):
        return []
    peers = [(str(p.get("DNSName", "")).rstrip(".").lower(), p) for p in (status.get("Peer") or {}).values()]
    found = {n for n, p in peers if SERVER_TAG in (p.get("Tags") or [])}
    people = {p.get("UserID") for _, p in peers if not p.get("Tags")}
    if not (status.get("Self") or {}).get("Tags"):
        people.add((status.get("Self") or {}).get("UserID"))
    if answers and len(people) == 1:
        found |= {n for n, p in peers if n.partition(".")[2] == net and not p.get("Tags") and p.get("Online") and not p.get("ShareeNode")
                  and str(p.get("OS", "")).lower() not in PHONES and answers(n)}
    out = [own] + sorted(found - {own, ""})
    return [{"name": n.partition(".")[0], "url": f"https://{n}/", "role": "primary"} for n in out if n.partition(".")[2] == net][:8]


def site() -> str:
    """The public copy's own address (brand.env), so a machine can hand its list to a phone or tablet in one tap; "" when there is none."""
    s = config.values().get("SECOND_HOST_URL", "").rstrip("/")
    return s + "/" if s.startswith("https://") else ""


def write_machines(status: dict | None = None, path: pathlib.Path = MACHINES) -> list[dict]:
    """Write the list whole or not at all. Off the private network the last good list stays: a blip must not make servers vanish."""
    found = machines(tailnet() if status is None else status, speaks if status is None else None)
    if found:
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps({"v": 1, "at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), "site": site(), "machines": found}), "utf-8")
        tmp.chmod(0o644)                     # the web server in its container reads it
        os.replace(tmp, path)
    return found


def main(argv: list[str] | None = None, say=print, fetch=get) -> int:
    argv = sys.argv[1:] if argv is None else argv
    cmd = argv[0] if argv else "status"
    if cmd == "status":
        st, me = fetch(f"{HUB}/peers", token())
        items = peers()
        say(f"This node: {(me or {}).get('node') or online.env_get('SYNC_NODE_NAME') or 'this machine'}"
            + ("" if st == 200 else "  (its sync service is not running: ./securax up)"))
        if not items:
            say("It syncs with no other node yet. To add one, run this on the OTHER machine's estate:  ./securax nodes invite")
            say("then paste the line it prints here.")
            return 0
        last = {p["url"]: p for p in (me or {}).get("peers", [])}
        for url, *rest in items:
            p, mode = last.get(url, {}), (" · pull only (beta)" if rest[1:2] == ["pull"] else "")
            state = ("✔ in step" if p.get("ok") else "✗ " + p.get("error", "")) if p else "· not tried yet"
            say(f"  {state:<40} {url}{mode}" + (f"   (last {p['at']}, pulled {p['pulled']}, sent {p['pushed']})" if p.get("ok") else ""))
        return 0 if all(last.get(u, {}).get("ok") for u, *_ in items) else 1
    if cmd == "list-machines":
        finish_doors()
        finish_theatre()
        found = write_machines()
        say(f"Your devices can now find: {', '.join(m['name'] for m in found)}" if found else "This machine is not on a private network yet, so there is nothing to announce.")
        return 0
    if cmd == "invite":
        name, tok = synclink.tailscale_name(), token()
        if not tok:
            say("This node has no sync token yet: run  ./securax up  once, then this again.")
            return 2
        if not name:
            say("This node has no private address yet, so other nodes cannot reach it. Install Tailscale here (doc 58: ./securax phones),")
            say("then run this again. Every node of yours joins the same Tailscale account.")
            return 2
        say("On the other machine's estate, run (it keeps the token private: it goes into that machine's .env only):\n")
        say(f"  ./securax nodes add https://{name}/sync {tok}\n")
        say("Then run the same invite THERE and add it HERE, so the two sync both ways.")
        return 0
    if cmd == "add" and len(argv) >= 3:
        url, tok, pull = argv[1].rstrip("/"), argv[2], "--pull-only" in argv[3:]
        if not url.startswith(("https://", "http://")) or not url.endswith("/sync"):
            say("The address is the other node's /sync address, e.g. https://vps.tail1234.ts.net/sync (its invite prints it).")
            return 2
        st, users = fetch(f"{url}/users", tok)
        if st != 200:
            say(f"✗ {url} did not accept that token (HTTP {st or 'no answer'}). Is the other estate up, and on Tailscale? "
                "Run its  ./securax nodes invite  again and paste that exact line.")
            return 1
        items = [i for i in peers() if i[0] != url] + [[url, tok] + (["pull"] if pull else [])]
        save(items)
        say(f"✔ syncing with {url}" + (" (pull only: this node takes from it and never sends)" if pull else "")
            + f"; it holds {len(users or [])} person(s)' data. Restarting the sync service…")
        return 0
    if cmd == "remove" and len(argv) == 2:
        url = argv[1].rstrip("/")
        left = [i for i in peers() if i[0] != url]
        if len(left) == len(peers()):
            say(f"{url} is not a node this one syncs with (./securax nodes).")
            return 2
        save(left)
        say(f"✔ stopped syncing with {url}; both keep the data they have. Restarting the sync service…")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
