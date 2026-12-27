"""The owner's phone reaches the vault through the private network (threat model `keys-door`). Held here: only the first signed-in person,
only this server's own page, no saved secret in any answer, codes shown once, guessing slowed. A real server on a free port."""
import http.client
import json
import pathlib
import subprocess
import sys
import threading

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from governance import keys_door, keystore  # noqa: E402

ME, HOST = "owner@example.test", "server-1.tail0000.ts.net"
SECRET = "not-a-real-secret-only-for-tests"


@pytest.fixture
def ask(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_KEYSTORE", str(tmp_path / "s" / "v.sealed"))
    monkeypatch.setenv("SECURAX_KEYSTORE_KEYFILE", str(tmp_path / "k" / "v.key"))
    monkeypatch.setenv("SECURAX_BACKUP_DIR", str(tmp_path / "none"))
    keys_door._TRIES.clear()
    applied = []
    srv = keys_door.make_server(0, tmp_path / ".env", lambda: applied.append(1), lambda: HOST)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    def go(body=None, **head):
        h = {"Host": HOST, "Origin": f"https://{HOST}", "Tailscale-User-Login": ME, "Content-Type": "application/json"}
        h.update({k.replace("_", "-"): v for k, v in head.items()})
        c = http.client.HTTPConnection("127.0.0.1", srv.server_port, timeout=10)
        c.request("POST" if body else "GET", "/keys", json.dumps(body) if body else None, {k: v for k, v in h.items() if v})
        r = c.getresponse()
        return r.status, json.loads(r.read() or b"{}")
    go.applied = applied
    yield go
    srv.shutdown()
    srv.server_close()


def test_the_owner_saves_a_secret_and_no_answer_ever_carries_it(ask):
    seen = [ask({"do": "add", "name": "GEMINI_API_KEY", "value": SECRET}), ask({"do": "add", "name": "github token", "value": SECRET + "x"}), ask(),
            ask({"do": "copy"})]
    assert [s for s, _ in seen] == [200] * 4 and SECRET not in json.dumps(seen)
    assert [x["name"] for x in seen[2][1]["secrets"]] == ["GEMINI_API_KEY", "GITHUB_TOKEN"]
    assert keystore.contents()["k"]["GITHUB_TOKEN"] == SECRET + "x" and len(ask.applied) == 1     # only a provider key restarts the router


def test_nobody_else_gets_in(ask):
    assert ask()[0] == 200                                                                      # the first person is the owner
    refused = [ask(Tailscale_User_Login="someone@example.test"), ask(Tailscale_User_Login="tagged-devices"), ask(Tailscale_User_Login=None),
               ask({"do": "codes"}, Origin="https://evil.example"), ask({"do": "codes"}, Origin=None), ask({"do": "codes"}, Origin="https://securax.pages.dev"),
               ask(Host="server-2.tail0000.ts.net"), ask(Host="evil.example"), ask(Origin=None), ask(Origin=None, Sec_Fetch_Site="cross-site")]
    assert {s for s, _ in refused} == {403}
    assert ask(Origin=None, Sec_Fetch_Site="same-origin")[0] == 200
    assert ask({"do": "copy"}, Content_Type="text/plain")[0] == 415


def test_the_owners_new_device_gets_the_sync_pairing_and_nobody_else_does(ask, tmp_path):
    assert ask({"do": "pair"})[0] == 404                                                        # sync is not set up; and this tap made ME the owner
    (tmp_path / ".env").write_text("SYNC_TOKENS=fake-device-token,second\n")
    assert ask({"do": "pair"}) == (200, {"key": "fake-device-token", "user": "me"})
    assert ask({"do": "pair"}, X_SecuRAX_Quiet="1")[0] == 200
    for bad in ({"Tailscale_User_Login": "someone@example.test"}, {"Tailscale_User_Login": "tagged-devices"}, {"Tailscale_User_Login": None},
                {"Origin": "https://securax.pages.dev"}, {"Origin": None}, {"Host": "evil.example"}):
        code, body = ask({"do": "pair"}, **bad)
        assert code == 403 and "fake-device-token" not in json.dumps(body)
    assert "fake-device-token" not in json.dumps(ask()[1])                                       # the overview never lists it


def test_a_page_that_asks_by_itself_never_makes_an_owner(ask, tmp_path):
    (tmp_path / ".env").write_text("SYNC_TOKENS=fake-device-token\n")
    assert ask({"do": "pair"}, X_SecuRAX_Quiet="1", Tailscale_User_Login="visitor@example.test")[0] == 403
    assert ask({"do": "pair"})[0] == 200                                                        # the real owner can still be first
    assert ask({"do": "pair"}, X_SecuRAX_Quiet="1", Tailscale_User_Login="visitor@example.test")[0] == 403


def test_codes_are_made_once_proved_and_never_replaced_by_accident(ask):
    ask({"do": "add", "name": "GEMINI_API_KEY", "value": SECRET})
    assert ask()[1]["breakglass"]["state"] == "none"
    codes = ask({"do": "codes"})[1]["codes"]
    assert len(codes) == 3 and not any(c in json.dumps(ask()[1]) for c in codes)
    assert ask({"do": "codes"})[0] == 409
    assert ask({"do": "try", "codes": [codes[0], codes[2]]}) == (200, {"opens": 1})
    assert ask()[1]["breakglass"]["state"] == "ok"


def test_guessing_is_slowed_and_a_wrong_code_is_never_repeated_back(ask):
    ask({"do": "add", "name": "GEMINI_API_KEY", "value": SECRET})
    ask({"do": "codes"})
    out = [ask({"do": "try", "codes": ["SX1-1-WRONG", "x"]}) for _ in range(12)]
    assert [s for s, _ in out] == [400] * 10 + [429] * 2 and "WRONG" not in json.dumps(out)


def test_the_backup_key_is_neither_listed_nor_changed_from_the_page(ask):
    keystore.put(keystore.BACKUP_KEY, SECRET)
    j = ask()[1]
    assert j["backupKey"] is True and j["secrets"] == []
    assert ask({"do": "add", "name": keystore.BACKUP_KEY, "value": SECRET})[0] == 400
    assert ask({"do": "remove", "name": keystore.BACKUP_KEY})[1] == {"removed": ""} and keystore.contents()["k"]


def test_the_page_keeps_nothing_and_talks_only_to_its_own_server():
    v = ROOT / "guiding-map" / "keysafe"
    js, html = (v / "keysafe.js").read_text("utf-8"), (v / "index.html").read_text("utf-8")
    for bad in ("localStorage", "sessionStorage", "innerHTML", "console.", "indexedDB"):
        assert bad not in js
    assert "connect-src 'self';" in html and "default-src 'none'" in html
    assert "keysafe" not in (ROOT / "tools" / "pwa_publish.py").read_text("utf-8").split("COMMAND_FILES")[1].split("\n")[0]


def test_the_page_is_really_in_the_repository():
    """It once was not: git ignores every folder called vault/, so the page existed on one disk only and every local test passed."""
    files = [str(p.relative_to(ROOT)) for d in ("keysafe", "command") for p in (ROOT / "guiding-map" / d).iterdir()]
    out = subprocess.run(["git", "check-ignore", "--no-index", *files], cwd=ROOT, capture_output=True, text=True)
    assert len(files) > 8 and out.stdout == "", f"git ignores: {out.stdout}"
