"""The front door's address reaches the person's own devices, and nobody else (owner 2026-12-29: the Theatre without Tailscale, once for all)."""
import json
import pathlib
import re

from governance import front_door

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_it_is_written_only_while_the_door_is_open(tmp_path, monkeypatch):
    f = tmp_path / "portal" / "front-door.json"
    monkeypatch.setattr(front_door, "ADDRESS", f)
    monkeypatch.setattr(front_door, "own", lambda: {"DOOR_HOST": "home.example.org"})
    front_door.tell_devices()
    assert not f.exists(), "a door only this machine can reach helps no phone"
    monkeypatch.setattr(front_door, "own", lambda: {"DOOR_HOST": "home.example.org", "DOOR_PUBLIC_IP": "192.0.2.7"})
    front_door.tell_devices()
    assert json.loads(f.read_text()) == {"url": "https://home.example.org"}
    monkeypatch.setattr(front_door, "own", dict)
    front_door.tell_devices()
    assert json.loads(f.read_text()) == {}, "shut again: no address"


def test_only_a_named_person_on_the_private_network_is_told():
    conf = (ROOT / "local/compose/guiding-map.conf").read_text("utf-8")
    block = re.search(r"location = /_frontdoor\.json \{(.*?)\n    \}", conf, re.S)[1]
    assert 'if ($http_tailscale_user_login = "") { return 404; }' in block and "$gm_site" in block and '"*"' not in block
    door = (ROOT / "local/compose/front-door.conf.template").read_text("utf-8")
    assert "location ^~ /_             { return 404; }" in door, "through the public door it does not exist"
    assert "portal/front-door.json" in (ROOT / ".gitignore").read_text("utf-8"), "never in the public repository"


def test_every_start_and_update_tells_them():
    cli = (ROOT / "securax").read_text("utf-8")
    assert '/governance/front_door.py" tell' in cli, "an update alone must be enough"
