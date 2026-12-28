"""Through the real web server: the Theatre opens for a device the door let in, for nobody else, and says so kindly while it starts."""
import importlib.util
import json
import pathlib
import shutil
import socketserver
import tempfile
import threading

import pytest

_s = importlib.util.spec_from_file_location("door_web_server_for_theatre", pathlib.Path(__file__).with_name("test_door_web_server.py"))
web = importlib.util.module_from_spec(_s)
_s.loader.exec_module(web)
site = web.site


class Theatre(socketserver.ThreadingMixIn, socketserver.UnixStreamServer):
    daemon_threads = True

    def get_request(self):
        c, _ = super().get_request()
        return c, ("x", 0)


@pytest.fixture(scope="module", autouse=True)
def run():
    d = pathlib.Path(tempfile.mkdtemp(prefix="t", dir="/tmp"))
    d.chmod(0o711)
    was, web.CONF = web.CONF, web.CONF.replace("/run/theatre/", f"{d}/")
    yield d / "door.sock"
    web.CONF = was
    shutil.rmtree(d)


def test_it_opens_for_a_device_let_in_and_nobody_else(run, site):
    code, _, body = site("/theatre/", signed=True)
    assert code == 503 and b"Try again in a minute" in body                    # not started yet: plain words, and a way back
    s = Theatre(str(run), web.Home)
    run.chmod(0o666)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        got = json.loads(site("/theatre/api/library?x=1", signed=True, Tailscale_User_Login="someone@example.test")[2])
        assert got["path"] == "/watch/api/library?x=1" and "tailscale-user-login" not in got["head"] and "__Host-door" not in json.dumps(got)
        for path in ("/theatre/", "/theatre/api/library", "/theatre/media/x/original.mp4", "/theatre/../theatre/"):
            code, _, body = site(path)
            assert code == 401 and b'"path"' not in body, path
        assert site("/theatre/", Sec_Fetch_Mode="navigate")[1]["Location"].endswith("/door/")
        part = b"x" * (16 << 20)
        assert site("/theatre/api/part?at=0", "PUT", signed=True, body=part, Origin=site.origin)[0] == 200
        assert site("/theatre/api/remove", "POST", signed=True, body=b"{}", Origin="https://evil.example")[0] == 403
        for path in ("/theatre/../watch/", "/theatre/%2e%2e/keys", "/watch/"):
            assert site(path, signed=True)[0] == 404, path                     # and it leads to the Theatre only
    finally:
        s.shutdown()
        s.server_close()
