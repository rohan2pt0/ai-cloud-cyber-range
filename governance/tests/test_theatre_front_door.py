"""The Theatre behind the front door (owner 2026-12-29: "Theatre doesn't work without tailscale"): the passkey says who is asking, a file on the
machine carries it, and the owner's list is the same either way in. Fake names and data only."""
import http.client
import json
import os
import pathlib
import re
import shutil
import socket
import sys
import tempfile
import threading

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import media  # noqa: E402

HOST = "home.example.test"
pytestmark = pytest.mark.skipif(not hasattr(socket, "AF_UNIX"), reason="no such files on this system")


@pytest.fixture
def way(monkeypatch, tmp_path):
    monkeypatch.setattr(media.shutil, "disk_usage", lambda p: type("D", (), {"free": 1 << 40})())
    lib, short = media.Library(tmp_path / "m"), pathlib.Path(tempfile.mkdtemp(prefix="t", dir="/tmp"))      # such a path may be 107 letters at most
    net = media.make_server(lib, 0, name=lambda: "server-1.tail0000.ts.net")
    s = media.door_server(net.handler, short / "d" / "door.sock")
    for x in (net, s):
        threading.Thread(target=x.serve_forever, daemon=True).start()

    def ask(method, path, body=None, **head):
        c = http.client.HTTPConnection("x", timeout=5)
        c.sock = socket.socket(socket.AF_UNIX)
        c.sock.connect(str(short / "d" / "door.sock"))
        c.request(method, path, body=json.dumps(body) if body is not None else None, headers={"Host": HOST, "Content-Type": "application/json", **head})
        r = c.getresponse()
        return r.status, r.read()
    ask.port, ask.sock = net.server_port, short / "d" / "door.sock"
    yield lib, ask
    for x in (net, s):
        x.shutdown()
        x.server_close()
    shutil.rmtree(short)


def test_the_owner_has_the_same_theatre_by_either_way(way, tmp_path):
    lib, ask = way
    assert lib.owner("me@example.com")                                       # first came over the private network
    f = tmp_path / "Film.mp4"
    f.write_bytes(bytes(range(256)) * 40)
    i = lib.take(f, "Film.mp4", {})
    assert ask("POST", "/watch/api/mine", {"do": "at", "id": i, "t": 90, "d": 1000}, Origin=f"https://{HOST}")[0] == 200
    got = json.loads(ask("GET", "/watch/api/library")[1])
    assert got["owner"] is True and got["me"]["at"][i]["t"] == 90 == lib.me("me@example.com")["at"][i]["t"]
    assert ask("GET", f"/watch/media/{i}/original.mp4", Range="bytes=10-19") == (206, bytes(range(10, 20)))


def test_another_site_cannot_act_and_a_written_name_means_nothing(way):
    lib, ask = way
    lib.owner("me@example.com")
    for head in ({}, {"Origin": "https://evil.example"}, {"Origin": "null"}):
        assert ask("POST", "/watch/api/remove", {"id": "x"}, **head)[0] == 403
    assert json.loads(ask("GET", "/watch/api/library", **{"Tailscale-User-Login": "guest@example.com"})[1])["owner"] is True
    c = http.client.HTTPConnection("127.0.0.1", ask.port, timeout=5)          # and the port on the machine still wants the private network's own word
    c.request("GET", "/watch/api/library", headers={"Host": HOST})
    assert c.getresponse().status == 403


def test_on_a_home_screen_it_opens_where_it_came_from(way):
    m = json.loads(way[1]("GET", "/watch/theatre.webmanifest")[1])
    assert m["start_url"] == m["scope"] == m["id"] == "/theatre/"


def test_the_way_in_is_a_file_nobody_else_can_walk_to(way, monkeypatch):
    assert os.stat(way[1].sock.parent).st_mode & 0o777 == 0o711                # opened by name only, and it lives in the owner's own folder
    import front_door
    assert media.SOCK.parent == front_door.THEATRE and pathlib.Path.home() in media.SOCK.parents
    assert ROOT / "vault" not in media.SOCK.parents                            # a backup copies the vault whole, and cannot copy such a file
    compose = (ROOT / "local/compose/docker-compose.yml").read_text("utf-8")
    users = [x for x in re.findall(r"^\s+- (.*door-theatre.*)$", compose, re.M)]
    assert len(users) == 1 and "/run/theatre:ro" in users[0]                   # one container has it: the front door's web server
    assert media.door_server(object, pathlib.Path("/tmp") / ("x" * 200) / "s") is None      # where it cannot be made, the Theatre still runs
