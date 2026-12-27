"""One place that says where a person opens each part of the estate (doc 99): https://NAME.<domain> with names on, the plain
http://localhost:PORT only while they are off. The shell's web_url() does the same. Never print a raw localhost:PORT
for a person to open: call web_url() instead (fitness `no-raw-addresses` fails a new one)."""
from __future__ import annotations

import http.client
import os
import pathlib
import socket
import ssl
import urllib.parse
import urllib.request

ENVF = pathlib.Path(__file__).resolve().parent.parent / "local" / "compose" / ".env"


def _env() -> dict[str, str]:
    out: dict[str, str] = {}
    try:
        for ln in ENVF.read_text("utf-8").splitlines():
            if "=" in ln and not ln.lstrip().startswith("#"):
                k, v = ln.split("=", 1)
                out[k.strip()] = v.strip().strip('"').strip("'")
    except OSError:
        pass
    return out


def names_on(env: dict[str, str] | None = None) -> bool:
    return "tls.yml" in (env if env is not None else _env()).get("COMPOSE_FILE", "")


def web_url(name: str, port: int, path: str = "/", env: dict[str, str] | None = None) -> str:
    env = env if env is not None else _env()
    if names_on(env):
        dom = os.environ.get("SECURAX_DOMAIN") or env.get("SECURAX_DOMAIN") or "securax.localhost"
        return f"https://{name}.{dom}{path}"
    return f"http://localhost:{port}{path}"


# How the estate's own programs reach the estate on this machine. The plain port exists only while names are off, so a program that wrote it
# down (six of them had, 2026-12-27) saw a healthy server as dead. Ask here, never write the port down again.
def own_url(path: str = "", env: dict[str, str] | None = None) -> str:
    """The front door as this machine's own programs call it: own_url("/sync") -> the sync service behind it."""
    env = env if env is not None else _env()
    if names_on(env):
        return f"https://hub.{os.environ.get('SECURAX_DOMAIN') or env.get('SECURAX_DOMAIN') or 'securax.localhost'}{path}"
    return f"http://127.0.0.1:8088{path}"


class _Loopback(http.client.HTTPSConnection):
    """https to a name of ours, always on this machine: the name is checked against the estate's own certificate, DNS is never asked."""
    def connect(self) -> None:
        raw = socket.create_connection(("127.0.0.1", self.port), self.timeout)
        self.sock = self._context.wrap_socket(raw, server_hostname=self.host)


class _Handler(urllib.request.HTTPSHandler):
    def https_open(self, req):
        ca = pathlib.Path(os.environ.get("SECURAX_TLS_DIR") or pathlib.Path.home() / ".securax" / "tls") / "ca.crt"
        return self.do_open(_Loopback, req, context=ssl.create_default_context(cafile=str(ca) if ca.is_file() else None))


def own_open(req, timeout: float = 5):
    """urlopen for own_url() addresses. Any other address goes out the ordinary way."""
    host = urllib.parse.urlsplit(req if isinstance(req, str) else req.full_url).hostname or ""
    if host in ("127.0.0.1", "localhost") or host == urllib.parse.urlsplit(own_url()).hostname:
        return urllib.request.build_opener(urllib.request.ProxyHandler({}), _Handler()).open(req, timeout=timeout)
    return urllib.request.urlopen(req, timeout=timeout)                       # noqa: S310 (an address the person gave)
