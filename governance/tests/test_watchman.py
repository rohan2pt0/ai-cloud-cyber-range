"""The watchman outside (doc 142, threat model `watchman`): it speaks when this machine cannot. It holds only messages sealed for each phone, hears a
beat about every two minutes, and counts a machine whose page or sync is down as silent. Fake data, no network."""
import importlib.util
import json
import pathlib
import shutil
import stat
import subprocess
import sys
import urllib.error

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import heartbeat as hb  # noqa: E402
import watchman as wm  # noqa: E402

KEY, SEALED = "k" * 40, [{"endpoint": "https://fcm.googleapis.com/x", "headers": {}, "body": "c2VhbGVk"}]


@pytest.fixture()
def outside(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    calls = []
    monkeypatch.setattr(wm, "sealed", lambda text, title: SEALED)
    monkeypatch.setattr(wm, "call", lambda c, body, timeout=15: calls.append(body) or {"ok": True, "devices": 1, "told": 1})
    wm._save("watchman.json", {"url": "https://watch.example.test", "key": KEY})
    return calls


@pytest.mark.skipif(not shutil.which("node"), reason="needs node")
def test_the_outside_program_itself():
    p = subprocess.run(["node", str(ROOT / "infra/watchman/worker.test.mjs")], capture_output=True, text=True, timeout=60)
    assert p.returncode == 0 and "all fine" in p.stdout, p.stderr[-800:]


def test_a_beat_every_two_minutes_and_what_the_health_page_says(outside):
    wm.beat(now=1000.0)
    wm.beat(now=1060.0)
    assert len(outside) == 1, "the heartbeat runs each minute; the outside hears every second one"
    wm.beat(now=1120.0)
    assert len(outside) == 2 and outside[0] == {"do": "beat", "ok": True, "down": SEALED}
    assert wm.state(now=1200.0)[0] == "ok" and wm.state(now=1120.0 + 901)[0] == "cut"


def test_a_message_that_could_not_be_sealed_never_erases_the_last_one(outside, monkeypatch):
    monkeypatch.setattr(wm, "sealed", lambda text, title: None)
    wm.beat(now=1000.0)
    assert "down" not in outside[0]
    monkeypatch.setattr(wm, "sealed", lambda text, title: [])
    wm.beat(now=2000.0)
    assert outside[1]["down"] == []


def test_an_outside_that_does_not_answer_is_said(outside, monkeypatch):
    wm.beat(now=1000.0)

    def gone(*a, **k):
        raise urllib.error.URLError("fake")
    monkeypatch.setattr(wm, "call", gone)
    for t in (1120.0, 1180.0):
        st = wm.beat(now=t)
    assert st["misses"] == 2 and st["heard"] == 1000.0 and wm.state(now=2000.0)[0] == "cut"


@pytest.mark.parametrize("seen, well", [({"door": ("ok", ""), "sync": ("ok", "")}, True), ({"door": ("off", ""), "sync": ("ok", "")}, True),
                                        ({"door": ("ok", ""), "sync": ("cut", "")}, False), ({}, False)])
def test_a_machine_that_runs_but_serves_nothing_is_silent_too(outside, seen, well):
    hb.outside(seen)
    assert outside[0]["ok"] is well


def test_the_key_is_private_and_nothing_happens_without_one(outside, tmp_path, monkeypatch, capsys):
    assert stat.S_IMODE((tmp_path / "watchman.json").stat().st_mode) == 0o600
    monkeypatch.setattr("sys.stdin", __import__("io").StringIO("http://plain.example\n" + KEY + "\n"))
    assert wm.main(["setup"]) == 2, "never over a plain connection"
    assert wm.main(["test"]) == 0 and "1 device" in capsys.readouterr().out
    assert wm.main(["off"]) == 0 and outside[-1] == {"do": "off"} and not (tmp_path / "watchman.json").exists()
    n = len(outside)
    assert wm.beat() == {} and wm.main(["beat"]) == 0 and len(outside) == n and wm.state()[0] == "off"


def test_sealing_sends_nothing_and_shows_nothing(tmp_path, monkeypatch):
    pytest.importorskip("cryptography")
    monkeypatch.setenv("SYNC_DB_PATH", str(tmp_path / "s.db"))
    spec = importlib.util.spec_from_file_location("push_under_test", ROOT / "apps/estate-sync/syncsvc/push.py")
    push = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(push)
    from cryptography.hazmat.primitives.asymmetric import ec
    pub = push._raw_pub(ec.generate_private_key(ec.SECP256R1()))
    push.subscribe("me", {"endpoint": "https://fcm.googleapis.com/x", "keys": {"p256dh": push.b64u(pub), "auth": push.b64u(b"a" * 16)}})
    monkeypatch.setattr(push, "_post", lambda *a, **k: pytest.fail("sealing must not send"))
    out = push.seal(wm.DOWN, wm.TITLE)
    assert len(out) == 1 and out[0]["headers"]["Authorization"].startswith("vapid t=") and "silent" not in json.dumps(out)
