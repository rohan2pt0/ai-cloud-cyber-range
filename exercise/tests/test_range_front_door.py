"""The cyber range opens through the owner's front door (owner 2026-12-29: "I am not able to access cyber range"): no token, no port, no stranger."""
import http.client
import json
import pathlib
import shutil
import socket
import sys
import tempfile
import threading

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT), str(ROOT / "governance")]
import media  # noqa: E402

from exercise import __main__ as cli  # noqa: E402
from exercise import portal  # noqa: E402


@pytest.fixture()
def ask(monkeypatch):
    d = pathlib.Path(tempfile.mkdtemp(prefix="r", dir="/tmp"))
    monkeypatch.setattr(cli, "HOME", d / "ex")
    s = media.range_door(d / "range.sock")
    assert s

    class Conn(http.client.HTTPConnection):
        def connect(self):
            self.sock = socket.socket(socket.AF_UNIX)
            self.sock.connect(str(d / "range.sock"))

    def go(path, role=None, body=None, **head):
        c = Conn("door")
        h = {**({"X-Range-Role": role} if role else {}), **head}
        if body is not None:
            h["Content-Type"] = "application/json"
        c.request("POST" if body is not None else "GET", path, json.dumps(body) if body is not None else None, h)
        r = c.getresponse()
        return r.status, r.read()
    yield go
    s.shutdown()
    s.server_close()
    shutil.rmtree(d)


def test_the_first_visit_finds_an_exercise_ready_and_no_token(ask):
    assert ask("/")[0] == 200 and json.loads(ask("/api/door")[1]) == {"door": True, "phase": "Not started"}
    code, me = ask("/api/me", "blue")
    assert code == 200 and json.loads(me)["role"] == "blue"
    assert ask("/api/tasks", "blue")[0] == 200 and ask("/api/overview", "white")[0] == 200


def test_a_part_must_be_chosen_and_keeps_to_its_own_work(ask):
    assert ask("/api/me")[0] == 401 and ask("/api/me", "owner")[0] == 401
    assert ask("/api/start", "blue", {})[0] == 403                       # only the person running it starts it
    assert ask("/api/start", "white", {})[0] == 200


def test_when_it_is_over_a_new_one_starts_and_the_old_one_stays(ask):
    assert ask("/api/again", "blue", {})[0] in (403, 404)
    assert ask("/api/start", "white", {})[0] == 200 and ask("/api/again", "white", {})[0] == 200
    assert json.loads(ask("/api/door")[1])["phase"] == "Not started" and len(list(cli.HOME.glob("*/game.db"))) == 2


def test_at_the_machine_a_token_is_still_asked_for(tmp_path, monkeypatch):
    monkeypatch.setattr(cli, "HOME", tmp_path)
    srv = portal.serve(portal.door_game(), port=0)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        c = http.client.HTTPConnection("127.0.0.1", srv.server_port)
        c.request("GET", "/api/me", headers={"X-Range-Role": "white"})
        assert c.getresponse().status == 401                              # the header opens nothing on a port
    finally:
        srv.shutdown()
        srv.server_close()


def test_a_fault_in_the_range_never_stops_the_theatre(monkeypatch, tmp_path):
    monkeypatch.setattr(portal, "door_game", lambda: 1 / 0)
    assert media.range_door(tmp_path / "x.sock") is None


def test_the_door_leads_there_and_the_apps_name_it():
    conf = (ROOT / "local/compose/front-door.conf.template").read_text("utf-8")
    block = conf.split("location ^~ /range/ {")[1].split("}")[0]
    assert "auth_request /door/check;" in block and "range.sock" in block
    assert (ROOT / "guiding-map/hub.html").read_text("utf-8").count('url:"/range/"') == 1
    assert 'id="go-range"' in (ROOT / "guiding-map/command/index.html").read_text("utf-8")
