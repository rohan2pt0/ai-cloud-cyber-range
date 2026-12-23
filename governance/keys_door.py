"""Paste the AI provider keys in the Command Center (queue keys-in-command-center; threat model `keys-door`).

A small write-only door on this machine only (127.0.0.1). The Command Center posts one key; it is sealed with the existing
store (governance/keystore.py) and the router is restarted with it (`./securax keys apply`). No answer and no log ever
carries a key: the page only learns the last 4 characters. `./securax up` starts it, `./securax down` stops it.

    python3 governance/keys_door.py serve      what `./securax up` runs in the background
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))                         # so it also runs as a script

from governance import keystore  # noqa: E402

PORT = 8137                                           # guiding-map/hub.html calls the same number
# provider (as governance/budget.json names it) -> the name the router reads
NAMES = {"gocode": "OPENCODE_GO_API_KEY", "openrouter": "OPENROUTER_API_KEY", "gemini": "GEMINI_API_KEY", "deepseek": "DEEPSEEK_API_KEY"}
_KEY = re.compile(r"[!-~]{8,512}")                    # printable, no spaces or new lines
_LOCAL = ("localhost", "127.0.0.1")
_WRITE = threading.Lock()


def origin_ok(origin: str) -> bool:
    """Only this estate's own pages: this device, or the estate's one domain. Never another site, never "null"."""
    o = urlsplit(origin)
    host = (o.hostname or "").lower()
    dom = (os.environ.get("SECURAX_DOMAIN") or "securax.localhost").strip().lower()
    return o.scheme in ("http", "https") and (host in _LOCAL or host == dom or host.endswith("." + dom))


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


def _apply() -> None:
    subprocess.Popen([str(ROOT / "securax"), "keys", "apply"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                     stderr=subprocess.DEVNULL, start_new_session=True)


def make_server(port: int = PORT, env_file: pathlib.Path = keystore.DEFAULT_ENV, apply=_apply) -> ThreadingHTTPServer:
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
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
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
            origin = self.headers.get("Origin", "")
            if self.path != "/keys" or self.headers.get("Host", "").lower() not in mine or not origin_ok(origin):
                self._send(403, {"error": "Open the Command Center on the machine that runs SecuRAX."})
                return ""
            return origin

        def do_OPTIONS(self):
            if origin := self._caller():
                self._send(204, None, origin)

        def do_GET(self):
            if origin := self._caller():
                try:
                    self._send(200, {"providers": hints()}, origin)
                except keystore.Locked:
                    self._send(503, {"error": "The saved keys are locked. Plug in the stick that holds the key file."}, origin)

        def do_POST(self):
            if not (origin := self._caller()):
                return
            if self.headers.get("Content-Type", "").split(";")[0].strip() != "application/json":
                return self._send(415, {"error": "Send JSON."}, origin)
            try:
                length = int(self.headers.get("Content-Length", "0"))
                doc = json.loads(self.rfile.read(length)) if 0 < length <= 2048 else {}
                provider, key = doc.get("provider"), str(doc.get("key", "")).strip()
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

        do_PUT = do_DELETE = do_PATCH = lambda self: self._send(405, {"error": "Not allowed."})

    class Server(ThreadingHTTPServer):
        daemon_threads = True

        def service_actions(self):                    # a removed or moved install takes its door with it
            if not (ROOT / "securax").exists():
                raise SystemExit(0)

    return Server(("127.0.0.1", port), Door)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["serve"])
    ap.parse_args(argv)
    try:
        srv = make_server()
    except OSError:
        return 0                                      # already open
    with srv:
        srv.serve_forever()
    return 0


if __name__ == "__main__":
    sys.exit(main())
