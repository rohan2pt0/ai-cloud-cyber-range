"""Paste the AI provider keys in the Command Center (queue keys-in-command-center; threat model `keys-door`).

A small write-only door on this machine only (127.0.0.1). The Command Center posts one key; it is sealed with the existing
store (governance/keystore.py) and the router is restarted with it (`./securax keys apply`). No answer and no log ever
carries a key: the page only learns the last 4 characters. `./securax up` starts it, `./securax down` stops it.
Every read and write needs this run's session token (an owner-only file), which `./securax open` hands to the page.

A server has no screen, so the owner's phone may use the same door over the private network: `tailscale serve` passes /keys on and adds
the signed-in person's name, which it strips from anything a caller sends. The first person to use it is remembered as the owner, and
nobody else is let in. The phone can add a secret, make and try the emergency codes and keep a locked copy; no answer ever carries a
saved secret (the new emergency codes are the one thing shown, once, when they are made). It also hands the owner's own device its sync
pairing (`pair`), so a new phone or tablet gets the person's data with nothing typed. That token opens the sync service only, never the vault.

    python3 governance/keys_door.py serve      what `./securax up` runs in the background
    python3 governance/keys_door.py url PAGE   PAGE with the running door's token after the #, for `./securax open`
"""
from __future__ import annotations

import argparse
import contextlib
import hmac
import io
import json
import pathlib
import re
import secrets
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))                         # so it also runs as a script

from governance import keystore, tls  # noqa: E402

PORT = 8137                                           # guiding-map/hub.html calls the same number
# provider (as governance/budget.json names it) -> the name the router reads
NAMES = {"gocode": "OPENCODE_GO_API_KEY", "openrouter": "OPENROUTER_API_KEY", "gemini": "GEMINI_API_KEY", "deepseek": "DEEPSEEK_API_KEY"}
_KEY = re.compile(r"[!-~]{8,512}")                    # printable, no spaces or new lines
_LOCAL = ("localhost", "127.0.0.1")
_WRITE = threading.Lock()
_TRIES: list[float] = []                              # wrong emergency codes lately: guessing is hopeless, and slowed anyway


def origin_ok(origin: str) -> bool:
    """Only this estate's own pages: this device, or the estate's one domain. Never another site, never "null"."""
    o = urlsplit(origin)
    host = (o.hostname or "").lower()
    dom = tls.domain()                                # the environment, then .env, as the rest of the estate reads it
    return o.scheme in ("http", "https") and (host in _LOCAL or host == dom or host.endswith("." + dom))


def private_name() -> str:
    """This machine's name on the private network, or "" when it has none."""
    from governance import nodes
    name = str((nodes.tailnet().get("Self") or {}).get("DNSName", "")).rstrip(".").lower()
    return name if name.endswith(".ts.net") else ""


def owner_ok(login: str, claim: bool = True) -> bool:
    """The first signed-in person to use the door is its owner, for good. A machine (no name) and anyone else is refused.
    claim=False: a page asking by itself, with no tap, never makes anyone the owner."""
    p = keystore.store_path().with_name("keys-door.owner")
    login = login.strip().lower()
    if not login or len(login) > 200 or login == "tagged-devices":
        return False
    with _WRITE:
        if not p.exists():
            if not claim:
                return False
            keystore._write_private(p, login + "\n")
        return hmac.compare_digest(p.read_text().strip().encode(), login.encode())


def token_path() -> pathlib.Path:
    """The session token sits beside the sealed store, readable by the owner only."""
    return keystore.store_path().with_name("keys-door.token")


def page_url(page: str) -> str:
    """The token rides after the #, which a browser never sends to any server."""
    try:
        return f"{page}#door={token_path().read_text().strip()}"
    except OSError:
        return page


def sync_token(env_file: pathlib.Path) -> str:
    """The first device token of this machine's sync service, or "" when sync is not set up."""
    from governance import synclink
    return next((t.strip() for t in synclink.read_env(env_file).get("SYNC_TOKENS", "").split(",") if t.strip()), "")


def hints() -> dict[str, str]:
    """provider -> the last 4 characters of its sealed key, or "" when there is none."""
    keys = keystore.unseal()
    return {p: keys.get(n, "")[-4:] for p, n in NAMES.items()}


def save(provider: str, key: str, env_file: pathlib.Path) -> None:
    name = NAMES[provider]
    with _WRITE:
        # keys still in .env move first: otherwise the next start would put the old .env value back over the new one
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            if keystore.migrate(env_file) != 0:
                raise keystore.Locked("the sealed keys do not open")
        keystore.seal({**keystore.unseal(), name: key})


def overview() -> dict:
    c = keystore.contents()
    return {"secrets": [{"name": n, "last4": str(v)[-4:] if len(str(v)) >= 16 else "", "day": c["at"].get(n, "")}
                        for n, v in sorted(c["k"].items()) if n != keystore.BACKUP_KEY],
            "backupKey": keystore.BACKUP_KEY in c["k"], "breakglass": keystore.breakglass_state()}


def _apply() -> None:
    subprocess.Popen([str(ROOT / "securax"), "keys", "apply"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                     stderr=subprocess.DEVNULL, start_new_session=True)


def make_server(port: int = PORT, env_file: pathlib.Path = keystore.DEFAULT_ENV, apply=_apply, name=private_name) -> ThreadingHTTPServer:
    class Door(BaseHTTPRequestHandler):
        timeout = 10

        def log_message(self, *a):                    # nothing is logged: a request can only ever carry a secret
            pass

        def _send(self, code: int, doc: dict | None = None, origin: str = "") -> None:
            body = json.dumps(doc).encode() if doc is not None else b""
            self.send_response(code)
            if origin:
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Access-Control-Allow-Methods", "GET, POST")
                self.send_header("Access-Control-Allow-Headers", "Content-Type, X-SecuRAX-Door")
                self.send_header("Access-Control-Allow-Private-Network", "true")
                self.send_header("Vary", "Origin")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _caller(self) -> str:
            """The page's origin when this request may be answered, else "" (and 403 is already sent)."""
            mine = {f"{h}:{self.server.server_port}" for h in _LOCAL}   # another Host name is DNS rebinding
            origin, host = self.headers.get("Origin", ""), self.headers.get("Host", "").lower()
            self.phone = False
            if self.headers.get("Tailscale-User-Login") and host.endswith(".ts.net"):
                # From the owner's own device. A read from this same page carries no Origin; a write always does. The person's name
                # comes from Tailscale; this door listens on this machine only, so nobody can reach it except through Tailscale.
                own = name()
                same = origin == f"https://{own}" or (not origin and self.command == "GET" and self.headers.get("Sec-Fetch-Site") == "same-origin")
                if own and host == own and same and self.path == "/keys" \
                        and owner_ok(self.headers["Tailscale-User-Login"], claim=not self.headers.get("X-SecuRAX-Quiet")):
                    self.phone = True
                    return f"https://{own}"
                self._send(403, {"error": "Open this page on your own server, signed in to your private network."})
                return ""
            if self.path != "/keys" or self.headers.get("Host", "").lower() not in mine or not origin_ok(origin):
                self._send(403, {"error": "Open the Command Center on the machine that runs SecuRAX."})
                return ""
            return origin

        def _owner(self, origin: str) -> bool:
            """True when the request carries this run's session token (else 403 is already sent)."""
            if self.phone:
                return True
            sent = self.headers.get("X-SecuRAX-Door", "").encode("latin-1", "replace")
            if hmac.compare_digest(sent, self.server.token.encode()):
                return True
            self._send(403, {"error": "To paste a key, open this page with ./securax open on the machine that runs SecuRAX."}, origin)
            return False

        def do_OPTIONS(self):
            if origin := self._caller():
                self._send(204, None, origin)

        def do_GET(self):
            if (origin := self._caller()) and self._owner(origin):
                try:
                    self._send(200, {"providers": hints(), **(overview() if self.phone else {})}, origin)
                except keystore.Locked:
                    self._send(503, {"error": "The saved keys are locked. Plug in the stick that holds the key file."}, origin)

        def do_POST(self):
            if not (origin := self._caller()) or not self._owner(origin):
                return
            if self.headers.get("Content-Type", "").split(";")[0].strip() != "application/json":
                return self._send(415, {"error": "Send JSON."}, origin)
            try:
                length = int(self.headers.get("Content-Length", "0"))
                doc = json.loads(self.rfile.read(length)) if 0 < length <= 2048 else {}
                if self.phone and doc.get("do"):
                    return self._vault(doc, origin)
                provider, key = doc.get("provider"), doc.get("key")
                provider = provider if isinstance(provider, str) else None
                key = key.strip() if isinstance(key, str) else ""
            except (ValueError, AttributeError):
                provider, key = None, ""
            if provider not in NAMES or not _KEY.fullmatch(key):
                return self._send(400, {"error": "That does not look like a key. Copy it again and paste it whole."}, origin)
            try:
                save(provider, key, env_file)
            except (keystore.Locked, OSError):
                return self._send(503, {"error": "The key was not saved: the key store would not open."}, origin)
            if apply:
                apply()
            self._send(200, {"saved": provider, "last4": key[-4:]}, origin)

        def _vault(self, doc: dict, origin: str) -> None:
            """What only the owner's own signed-in phone may do. Every refusal is plain words and never repeats what was sent."""
            what = doc["do"]
            try:
                if what == "pair":
                    key = sync_token(env_file)
                    if not key:
                        return self._send(404, {"error": "Sync is not set up on this machine yet."}, origin)
                    return self._send(200, {"key": key, "user": "me"}, origin)
                if what == "add":
                    n, v = str(doc.get("name", "")).strip().upper().replace(" ", "_").replace("-", "_"), str(doc.get("value", "")).strip()
                    if n == keystore.BACKUP_KEY or not _KEY.fullmatch(v):
                        return self._send(400, {"error": "That does not look like a secret. Copy it again and paste it whole."}, origin)
                    if keystore.is_provider_key(n):
                        with _WRITE, contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                            keystore.migrate(env_file)
                    keystore.put(n, v)
                    if apply and keystore.is_provider_key(n):
                        apply()
                    return self._send(200, {"saved": n}, origin)
                if what == "remove":
                    n = str(doc.get("name", ""))
                    return self._send(200, {"removed": n if n != keystore.BACKUP_KEY and keystore.drop(n) else ""}, origin)
                if what == "codes":
                    if keystore.breakglass_state()["state"] != "none" and doc.get("sure") != "NEW":
                        return self._send(409, {"error": "You already have codes. New ones make them stop working: type NEW to go on."}, origin)
                    return self._send(200, {"codes": keystore.breakglass_make()}, origin)
                if what == "try":
                    now = time.monotonic()
                    _TRIES[:] = [t for t in _TRIES if now - t < 600]
                    if len(_TRIES) >= 10:
                        return self._send(429, {"error": "Too many tries. Wait ten minutes."}, origin)
                    _TRIES.append(now)
                    n = keystore.breakglass_test([str(c) for c in (doc.get("codes") or [])][:2])
                    _TRIES.clear()
                    return self._send(200, {"opens": n}, origin)
                if what == "copy":                    # locked: useless without two codes
                    return self._send(200, {"file": keystore.store_path().read_text()}, origin)
            except (keystore.Locked, ValueError) as e:
                return self._send(400, {"error": str(e)[:1].upper() + str(e)[1:] + "."}, origin)
            except OSError:
                return self._send(503, {"error": "There is no vault here yet: add your first secret."}, origin)
            self._send(400, {"error": "Unknown request."}, origin)

        do_PUT = do_DELETE = do_PATCH = lambda self: self._send(405, {"error": "Not allowed."})

    class Server(ThreadingHTTPServer):
        daemon_threads = True

        def service_actions(self):                    # a removed or moved install takes its door with it
            if not (ROOT / "securax").exists():
                raise SystemExit(0)

    srv = Server(("127.0.0.1", port), Door)        # bind first: a second start must not replace the running door's token
    srv.token = secrets.token_hex(32)
    try:
        keystore._write_private(token_path(), srv.token + "\n")
    except OSError:
        srv.server_close()
        raise
    return srv


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["serve", "url"])
    ap.add_argument("page", nargs="?", default="")
    args = ap.parse_args(argv)
    if args.cmd == "url":
        print(page_url(args.page))
        return 0
    try:
        srv = make_server()
    except OSError:
        return 0                                      # already open
    with srv:
        srv.serve_forever()
    return 0


if __name__ == "__main__":
    sys.exit(main())
