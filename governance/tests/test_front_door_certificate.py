"""The door's own certificate (doc 140): the script that switches it on changes only what it must, and refuses anything it is not sure of. The
whole of it, with a real authority and a real renewal, is sandbox/door_rehearsal.py."""
import pathlib
import re
import subprocess

import pytest

from governance import front_door as fd
from governance import mission

ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "local/compose/door-edge/40-own-certificate.sh"
CONF = (ROOT / "local/compose/front-door.conf.template").read_text("utf-8")


def run(d: pathlib.Path, name="door.example.test", conf=CONF, **more):
    (d / "door.conf").write_text(conf.replace("${DOOR_HOST}", name), "utf-8")
    (d / "nginx.conf").write_text("events {}\n", "utf-8")
    env = {"PATH": "/usr/bin:/bin", "DOOR_HOST": name, "DOOR_ACME": "on", "DOOR_CONF": str(d / "door.conf"), "DOOR_NGINX": str(d / "nginx.conf"), "DOOR_STATE": str(d / "state"), **more}
    r = subprocess.run(["sh", str(SCRIPT)], env=env, capture_output=True, text=True)
    return r.returncode, (d / "door.conf").read_text("utf-8"), (d / "nginx.conf").read_text("utf-8")


def test_off_changes_nothing(tmp_path):
    rc, conf, ngx = run(tmp_path, DOOR_ACME="off")
    assert rc == 0 and "acme" not in conf and ngx == "events {}\n"


def test_on_swaps_only_the_certificate(tmp_path):
    rc, conf, ngx = run(tmp_path)
    assert rc == 0 and "/etc/door/" not in conf and "challenge tls-alpn-01;" in conf and "https://acme-v02.api.letsencrypt.org/directory" in conf
    assert ngx.startswith("load_module") and (tmp_path / "state").stat().st_mode & 0o777 == 0o700
    was, now = CONF.replace("${DOOR_HOST}", "door.example.test").splitlines(), conf.splitlines()
    assert [x for x in was if x not in now] == [x for x in was if re.match(r"\s*ssl_certificate(_key)?\s", x)]
    subprocess.run(["sh", str(SCRIPT)], env={"PATH": "/usr/bin:/bin", "DOOR_HOST": "door.example.test", "DOOR_ACME": "on", "DOOR_CONF": str(tmp_path / "door.conf"),
                                             "DOOR_NGINX": str(tmp_path / "nginx.conf"), "DOOR_STATE": str(tmp_path / "state")}, check=True)
    assert (tmp_path / "door.conf").read_text("utf-8") == conf          # a restart of the container does not do it twice


@pytest.mark.parametrize("name", ["", "localhost", "door.invalid", "noname", "a.test; include /etc/passwd", "a.test\n}", "-a.test"])
def test_a_name_that_is_not_one_is_refused(tmp_path, name):
    rc, conf, _ = run(tmp_path, name)
    assert rc != 0 and "acme" not in conf


def test_a_changed_template_is_refused_rather_than_guessed(tmp_path):
    rc, conf, _ = run(tmp_path, conf=CONF.replace("ssl_certificate_key", "ssl_password_file"))
    assert rc != 0 and "acme" not in conf


def test_on_is_remembered_off_is_too_and_try_never_replaces_it(tmp_path, monkeypatch, capsys):
    calls = []
    monkeypatch.setattr(fd, "ENVF", tmp_path / ".env")
    monkeypatch.setattr(fd, "TLS", tmp_path / "tls")
    monkeypatch.setattr(fd, "make_cert", lambda *a: None)
    monkeypatch.setattr(fd, "compose", lambda *a, **k: calls.append((a, fd.own())) or 0)
    assert fd.main(["on", "not a name"]) == 2 and fd.own() == {} and not calls
    assert fd.main(["refresh"]) == 0 and not calls                       # nothing on: an update starts nothing
    assert fd.main(["on", "Door.Example.test"]) == 0
    assert fd.own()["DOOR_HOST"] == "door.example.test" and fd.own()["DOOR_ACME"] == "on" and all(e for _, e in calls)
    assert fd.main(["try"]) == 1 and "door off" in capsys.readouterr().out
    n = len(calls)
    assert fd.main(["refresh"]) == 0 and len(calls) > n
    assert fd.main(["off"]) == 0 and fd.own() == {} and calls[-1][0][0] == "stop"
    assert fd.main(["on"]) == 0 and fd.own()["DOOR_HOST"] == "door.example.test"


def test_a_renewal_that_stops_is_noticed(tmp_path, monkeypatch):
    monkeypatch.setattr(fd, "ENVF", tmp_path / ".env")
    assert fd.certificate_check() == ""                                  # no door of its own: nothing to watch
    (tmp_path / ".env").write_text("DOOR_HOST=door.example.test\nDOOR_ON=1\n", "utf-8")
    for left, say in ((40, "ok"), (fd.SOON, "ok"), (fd.SOON - 1, "fail"), (None, "fail")):
        monkeypatch.setattr(fd, "days_left", lambda *a, _l=left: _l)
        assert fd.certificate_check() == say
    assert "certificate" in mission.WORDS["door"][0] and "front_door.py\" check" in (ROOT / "securax").read_text("utf-8")


def test_the_port_opens_only_on_purpose_and_closes_again(tmp_path, monkeypatch, capsys):
    ran, ip = [], ".".join(["203", "0", "113", "7"])
    monkeypatch.setattr(fd, "ENVF", tmp_path / ".env")
    monkeypatch.setattr(fd, "start", lambda: ran.append(fd.own().get("DOOR_PUBLIC_IP", "")) or 0)
    monkeypatch.setattr(fd, "public_ip", lambda: ip)
    monkeypatch.setattr(fd, "days_left", lambda *a: 89)
    assert fd.open_port(lambda q: "OPEN") == 1 and not ran                                   # the door is not on
    (tmp_path / ".env").write_text("COMPOSE_FILE=docker-compose.yml:tls.yml\nDOOR_HOST=door.example.test\nDOOR_ON=1\n", "utf-8")
    monkeypatch.setattr(fd, "points_to", lambda n: {ip, "203.0.113.8"})
    assert fd.open_port(lambda q: "OPEN") == 1 and not ran                                   # the name leads elsewhere too
    monkeypatch.setattr(fd, "points_to", lambda n: {ip})
    assert fd.open_port(lambda q: "yes") == 0 and not ran and "DOOR_PUBLIC_IP" not in fd.own()
    assert fd.open_port(lambda q: "OPEN") == 0 and ran == [ip]
    assert fd.own()["COMPOSE_FILE"] == "docker-compose.yml:tls.yml:door-open.yml"            # and only now is that file read
    assert fd.main(["close"]) == 0 and ran == [ip, ""] and "COMPOSE_FILE" not in fd.own()
    monkeypatch.setattr(fd, "start", lambda: 1 if fd.own().get("DOOR_PUBLIC_IP") else 0)
    assert fd.open_port(lambda q: "OPEN") == 1 and not fd.own().get("DOOR_PUBLIC_IP")        # a failed start leaves it closed
    monkeypatch.setattr(fd, "public_ip", lambda: "")
    assert fd.open_port(lambda q: "OPEN") == 1 and "no address" in capsys.readouterr().out


def test_one_port_of_one_container_and_nothing_reads_it_by_itself():
    text = (ROOT / "local/compose/door-open.yml").read_text("utf-8")
    assert re.findall(r'^      - "(.*)"$', text, re.M) == ["${DOOR_PUBLIC_IP:?run ./securax door open}:443:9445"] and text.count("ports:") == 1
    assert "door-open.yml" not in (ROOT / "securax").read_text("utf-8")
