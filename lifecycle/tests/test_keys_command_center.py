"""Queue item keys-in-command-center: the free AI provider keys are pasted in the Command Center, not in a terminal or a file.
The page has one write-only field per provider in governance/budget.json, and a saved key is never printed in full."""
import io
import json
import pathlib
import re
import stat
import threading
import urllib.error
import urllib.request
from contextlib import redirect_stderr, redirect_stdout

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
PROVIDERS = sorted(json.loads((ROOT / "governance" / "budget.json").read_text())["provider_daily_runs"])
FAKE = "sbx-fake-key-not-real-wxyz"
ORIGIN = "http://localhost:8088"


def test_the_command_center_has_a_field_per_provider():
    page = (ROOT / "guiding-map" / "hub.html").read_text("utf-8")
    fields = re.findall(r'<input\b[^>]*data-provider="([a-z]+)"[^>]*>', page)
    assert sorted(fields) == PROVIDERS
    for tag in re.findall(r'<input\b[^>]*data-provider=[^>]*>', page):
        assert 'type="password"' in tag and 'autocomplete="off"' in tag
    for p in PROVIDERS:                                  # each says in plain words where to get its key
        assert re.search(rf'data-where="{p}"[^>]*>.*?href="https://', page, re.S)


@pytest.fixture
def door(tmp_path, monkeypatch):
    pytest.importorskip("cryptography")
    monkeypatch.setenv("SECURAX_KEYSTORE", str(tmp_path / "keys.sealed"))
    monkeypatch.setenv("SECURAX_KEYSTORE_KEYFILE", str(tmp_path / "keys.key"))
    from governance import keys_door
    env = tmp_path / ".env"
    env.write_text("GEMINI_API_KEY=sbx-old-plain-value\nOTHER=1\n")
    srv = keys_door.make_server(port=0, env_file=env, apply=None)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield srv, tmp_path, env
    srv.shutdown()
    srv.server_close()


def call(srv, body=None, **headers):
    h = {"Origin": ORIGIN, "Content-Type": "application/json", "X-SecuRAX-Door": srv.token, **headers}
    req = urllib.request.Request(f"http://127.0.0.1:{srv.server_port}/keys", headers={k: v for k, v in h.items() if v},
                                 data=None if body is None else json.dumps(body).encode())
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def test_a_saved_key_is_sealed_and_never_printed_in_full(door):
    srv, tmp, env = door
    out = io.StringIO()
    with redirect_stdout(out), redirect_stderr(out):
        code, saved = call(srv, {"provider": "gemini", "key": FAKE})
        _, listed = call(srv)
    assert code == 200
    assert json.loads(listed)["providers"]["gemini"] == "wxyz"
    assert FAKE not in saved + listed + out.getvalue()
    from governance import keystore
    assert keystore.unseal()["GEMINI_API_KEY"] == FAKE
    assert stat.S_IMODE((tmp / "keys.sealed").stat().st_mode) == 0o600
    assert FAKE not in (tmp / "keys.sealed").read_text() + env.read_text()
    assert "sbx-old-plain-value" not in env.read_text() and "OTHER=1" in env.read_text()


def test_another_site_cannot_read_or_write(door):
    srv = door[0]
    body = {"provider": "gemini", "key": FAKE}
    assert call(srv, body, Origin="https://evil.example")[0] == 403
    assert call(srv, body, Origin="")[0] == 403
    assert call(srv, body, Host="evil.example")[0] == 403              # DNS rebinding
    assert call(srv, body, **{"Content-Type": "text/plain"})[0] == 415  # a "simple" cross-site POST
    assert call(srv, Origin="https://evil.example")[0] == 403
    assert not (door[1] / "keys.sealed").exists()


def test_a_bad_value_or_provider_is_refused_without_echo(door):
    srv = door[0]
    for body in ({"provider": "nope", "key": FAKE}, {"provider": "gemini", "key": "has a space in it"},
                 {"provider": "gemini", "key": "x\nexport A=1"}, {"provider": "gemini", "key": ""}):
        code, text = call(srv, body)
        assert code == 400 and FAKE not in text and "export A" not in text


def test_reading_and_writing_need_this_runs_session_token(door):
    srv, tmp, _ = door
    body = {"provider": "gemini", "key": FAKE}
    for bad in ("", "0" * 64, "caf\u00e9"):
        assert call(srv, body, **{"X-SecuRAX-Door": bad})[0] == 403
        assert call(srv, **{"X-SecuRAX-Door": bad})[0] == 403
    assert not (tmp / "keys.sealed").exists()
    token = tmp / "keys-door.token"
    assert token.read_text().strip() == srv.token and len(srv.token) == 64
    assert stat.S_IMODE(token.stat().st_mode) == 0o600
    from governance import keys_door
    assert keys_door.page_url("http://x/hub.html") == f"http://x/hub.html#door={srv.token}"
    with pytest.raises(OSError):                        # a second start keeps the running door's token
        keys_door.make_server(port=srv.server_port, apply=None)
    assert token.read_text().strip() == srv.token


def test_the_door_listens_on_loopback_only(door):
    assert door[0].server_address[0] == "127.0.0.1"


def test_a_value_of_the_wrong_type_is_refused_in_words(door):
    srv = door[0]
    for body in ({"provider": ["gemini"], "key": FAKE}, {"provider": {}, "key": FAKE},
                 {"provider": "gemini", "key": 123456789012}, {"provider": "gemini", "key": [FAKE]}):
        code, text = call(srv, body)
        assert code == 400 and FAKE not in text
    assert not (door[1] / "keys.sealed").exists()


def test_the_page_sends_the_token_that_securax_open_hands_it():
    page = (ROOT / "guiding-map" / "hub.html").read_text("utf-8")
    assert "#door=" in page and "replaceState" in page and page.count("headers:auth(") == 2
    assert 'keys_door.py" url' in (ROOT / "securax").read_text("utf-8")
