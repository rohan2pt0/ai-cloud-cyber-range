"""The door's web server (local/compose/front-door.conf.template), run for real: every path asks the door first, some never open, and nothing a
caller writes about themselves gets through. Skipped only where nginx is not installed; the sandbox journey `front_door` runs it in Docker."""
import http.client
import json
import os
import pathlib
import re
import shutil
import socket
import ssl
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[3]
CONF = (ROOT / "local" / "compose" / "front-door.conf.template").read_text("utf-8")
NGINX = shutil.which("nginx") or shutil.which("nginx", path="/usr/sbin")


def free() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class Home(BaseHTTPRequestHandler):
    """The estate behind the door: says what reached it."""
    def _go(self):
        n = int(self.headers.get("Content-Length") or 0)
        self.rfile.read(n)
        b = json.dumps({"path": self.path, "head": {k.lower(): v for k, v in self.headers.items()}}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)
    do_GET = do_POST = do_PUT = do_HEAD = _go

    def log_message(self, *a):
        pass


@pytest.fixture(scope="module")
def site(tmp_path_factory):
    if not NGINX:
        pytest.skip("nginx is not installed here")
    d = tmp_path_factory.mktemp("door")
    port, app, home = free(), free(), ThreadingHTTPServer(("127.0.0.1", 0), Home)
    threading.Thread(target=home.serve_forever, daemon=True).start()
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-addext",
                    "subjectAltName=DNS:localhost", "-keyout", str(d / "door.key"), "-out", str(d / "door.crt")], check=True, capture_output=True)
    conf = (CONF.replace("${DOOR_HOST}", "localhost").replace("/etc/door/", f"{d}/").replace("listen 9445", f"listen 127.0.0.1:{port}").replace("/dev/stdout door", f"{d}/access.log door")
            .replace("http://front-door:8090", f"http://127.0.0.1:{app}").replace("http://guiding-map:80", f"http://127.0.0.1:{home.server_port}"))
    conf = re.sub(r"^ssl_ecdh_curve.*$|^\s*http2 on;$|^\s*resolver .*$", "", conf, flags=re.M)      # the packaged nginx may be older than the image; Docker's own resolver is not here
    (d / "n.conf").write_text(f"pid {d}/n.pid; error_log {d}/e.log; events {{}} http {{ client_body_temp_path {d}/b; proxy_temp_path {d}/p; fastcgi_temp_path {d}/f; "
                              f"uwsgi_temp_path {d}/u; scgi_temp_path {d}/s;\n{conf}\n}}")
    env = {**os.environ, "DOOR_HOST": "localhost", "DOOR_TEST_PORT": str(port), "DOOR_DB_PATH": str(d / "door.db"), "DOOR_SYNC_KEY": "fake", "PYTHONPATH": str(ROOT / "apps/front-door")}
    ps = [subprocess.Popen([sys.executable, "-m", "uvicorn", "doorsvc.main:app", "--port", str(app), "--log-level", "warning"], env=env),
          subprocess.Popen([NGINX, "-c", str(d / "n.conf"), "-g", "daemon off;"], stderr=subprocess.PIPE)]
    for p in (app, port):
        for _ in range(150):
            try:
                socket.create_connection(("127.0.0.1", p), 1).close()
                break
            except OSError:
                time.sleep(.1)
    sys.path.insert(0, str(ROOT / "apps/front-door"))
    from doorsvc.store import Store
    s = Store(str(d / "door.db"))
    cookie = "__Host-door=" + s.sign_in(s.add_device(b"fake", b"fake", 0, "Fake"))

    def ask(path="/", method="GET", name="localhost", signed=False, body=None, **head):
        ctx = ssl.create_default_context(cafile=str(d / "door.crt"))
        ctx.check_hostname = False
        c = http.client.HTTPSConnection("127.0.0.1", port, context=ctx, timeout=10)
        raw = socket.create_connection(("127.0.0.1", port), 10)
        c.sock = ctx.wrap_socket(raw, server_hostname=name)
        h = {"Host": f"localhost:{port}", **({"Cookie": cookie} if signed else {}), **{k.replace("_", "-"): v for k, v in head.items()}}
        c.request(method, path, body, h)
        r = c.getresponse()
        return r.status, dict(r.getheaders()), r.read()
    ask.origin, ask.log = f"https://localhost:{port}", d / "access.log"
    yield ask
    for p in reversed(ps):
        p.terminate()
        p.wait(10)
    home.shutdown()


def test_a_stranger_gets_the_door_and_nothing_else(site):
    for path in ("/", "/index.html", "/sync/state?user=me", "/v1/models", "/healthz", "/portal/cockpit.html", "/ops.js", "/anything", "/door/../index.html", "/%64oor/../"):
        code, _, body = site(path)
        assert code in (401, 400) and b'"path"' not in body, path
    code, head, _ = site("/", Sec_Fetch_Mode="navigate")
    assert code == 302 and head["Location"].endswith("/door/")
    assert site("/door/")[0] == 200 and site("/door/door.js")[0] == 200
    assert site("/door/check")[0] == 404                                # the question itself cannot be asked from outside
    assert site("/", Cookie="__Host-door=made-up")[0] == 401


def test_a_signed_in_device_gets_the_estate(site):
    code, head, body = site("/index.html?a=1", signed=True)
    got = json.loads(body)
    assert code == 200 and got["path"] == "/index.html?a=1" and "strict-transport-security" in {k.lower() for k in head}
    assert site("/sync/state?user=me", "PUT", signed=True, body=b"{}", Origin=site.origin)[0] == 200


def test_another_site_cannot_write_with_the_persons_cookie(site):
    assert site("/sync/state?user=me", "PUT", signed=True, body=b"{}", Origin="https://evil.example")[0] == 403
    assert site("/v1/chat/completions", "POST", signed=True, body=b"{}")[0] == 403
    assert site("/sync/ws", signed=True, Origin="https://evil.example", Upgrade="websocket", Connection="Upgrade")[0] == 403


def test_the_vault_the_keys_and_the_private_lists_never_open_here(site):
    for path in ("/keys", "/keysafe/", "/watch/", "/films/x", "/vault/", "/studio/", "/studio/x", "/_machines.json", "/_health.json", "/_up/chat", "/sync/inbox/sms",
                 "/sync/calendar/x.ics", "//studio/", "/x/../keys", "/%6beys", "/./_machines.json"):
        assert site(path, signed=True)[0] == 404, path
    assert site("/studio/film.js", signed=True)[0] == 200 and site("/studio/film.js")[0] == 401


def test_nothing_a_caller_says_about_themselves_gets_through(site):
    got = json.loads(site("/x", signed=True, Tailscale_User_Login="owner@example.test", Tailscale_User_Name="x", Cf_Access_Jwt_Assertion="x", X_Real_IP="192.0.2.9",
                          X_Forwarded_For="192.0.2.9")[2])["head"]
    assert not {"tailscale-user-login", "tailscale-user-name", "cf-access-jwt-assertion"} & set(got) and got["x-real-ip"] == got["x-forwarded-for"] == "127.0.0.1"
    assert "__Host-door" not in json.dumps(got)


def test_another_name_gets_no_certificate(site):
    with pytest.raises(ssl.SSLError):
        site("/", name="other.example.test")


def test_the_log_keeps_no_secret(site):
    site("/x?code=fake-secret-code", signed=True)
    time.sleep(.3)
    text = site.log.read_text()
    assert "/x" in text and "fake-secret-code" not in text and "__Host-door" not in text


def test_it_is_off_and_private_by_default():
    text = (ROOT / "local" / "compose" / "docker-compose.yml").read_text("utf-8")
    edge = text.split("  door-edge:\n")[1].split("\n\n")[0]
    svc = text.split("  front-door:\n")[1].split("  door-edge:\n")[0]
    assert 'profiles: ["door"]' in edge and 'profiles: ["door"]' in svc and "ports:" not in svc
    assert re.findall(r"ports:\n((?:\s+- .*\n)+)", edge) and [x.strip().split('"')[1] for x in edge.splitlines() if x.strip().startswith('- "')] == ["127.0.0.1:9445:9445"]
    assert "DOOR_HOST: ${DOOR_HOST:-}" in svc and "networks: [door]" in svc


def test_a_redirect_names_no_port(site):
    """Found on the opened door (2026-12-28): behind port 443 nginx named its own port, and the bare address led to a page nobody outside can reach."""
    # after the sign-in, back to what was asked for: two fixed words, and nothing a caller writes is among them (owner 2027-01-01)
    for path, word in (("/theatre/", "theatre"), ("/theatre/?x=https://evil.example", "theatre"), ("/range/", "range")):
        assert site(path, Sec_Fetch_Mode="navigate")[1]["Set-Cookie"] == f"sx_to={word}; Max-Age=180; Path=/door/; Secure; SameSite=Lax"
    assert "Set-Cookie" not in site("/x?/theatre/", Sec_Fetch_Mode="navigate")[1] and "Set-Cookie" not in site("/", Sec_Fetch_Mode="navigate")[1]
    assert site("/", Sec_Fetch_Mode="navigate")[1]["Location"] == "/door/" and site("/door")[1]["Location"] == "/door/"
