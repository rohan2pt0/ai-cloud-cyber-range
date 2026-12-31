"""The own front door (doc 140, threat model `front-door`). A made-up passkey made with real cryptography signs in through the real service;
then every way round it is tried. Fake names only."""
import base64
import hashlib
import importlib
import json
import pathlib
import struct

import pytest
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from fido2 import cbor
from fido2.cose import ES256

HOST = "home.example.test"
URL = f"https://{HOST}"
JSONH = {"Origin": URL, "Content-Type": "application/json"}


def b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


class Key:
    """A phone's passkey, as the standard says it answers."""
    def __init__(self, cid=b"fake-credential-id-0001"):
        self.k, self.cid, self.count = ec.generate_private_key(ec.SECP256R1()), cid, 0

    def _auth(self, rp, flags, extra=b""):
        return hashlib.sha256(rp.encode()).digest() + bytes([flags]) + struct.pack(">I", self.count) + extra

    def _client(self, kind, challenge, origin, **more):
        return json.dumps({"type": kind, "challenge": challenge, "origin": origin, "crossOrigin": False, **more}).encode()

    def create(self, o, origin=URL, rp=HOST, flags=0x45):
        pub = ES256.from_cryptography_key(self.k.public_key())
        a = self._auth(rp, flags, bytes(16) + struct.pack(">H", len(self.cid)) + self.cid + cbor.encode(dict(pub)))
        c = self._client("webauthn.create", o["publicKey"]["challenge"], origin)
        return {"id": b64(self.cid), "rawId": b64(self.cid), "type": "public-key", "clientExtensionResults": {},
                "response": {"clientDataJSON": b64(c), "attestationObject": b64(cbor.encode({"fmt": "none", "attStmt": {}, "authData": a}))}}

    def get(self, o, origin=URL, rp=HOST, flags=0x05, kind="webauthn.get", **more):
        a, c = self._auth(rp, flags), self._client(kind, o["publicKey"]["challenge"], origin, **more)
        sig = self.k.sign(a + hashlib.sha256(c).digest(), ec.ECDSA(hashes.SHA256()))
        return {"id": b64(self.cid), "rawId": b64(self.cid), "type": "public-key", "clientExtensionResults": {},
                "response": {"clientDataJSON": b64(c), "authenticatorData": b64(a), "signature": b64(sig)}}


@pytest.fixture()
def door(tmp_path, monkeypatch):
    monkeypatch.setenv("DOOR_HOST", HOST)
    monkeypatch.setenv("DOOR_DB_PATH", str(tmp_path / "d.db"))
    monkeypatch.setenv("DOOR_SYNC_KEY", "fake-sync-token,other")
    monkeypatch.delenv("DOOR_TEST_PORT", raising=False)
    import doorsvc.main as m
    m = importlib.reload(m)
    m.now = 1_000_000.0
    m.store.clock = lambda: m.now
    m.slow.n = 10_000
    return m


def new(door):
    return TestClient(door.app, base_url=URL)


def enrol(door, c, key, code=None, **how):
    r = c.post("/door/enrol/begin", headers=JSONH, json={"code": code or door.store.new_code(), "name": "Fake phone"})
    return r if r.status_code != 200 else c.post("/door/enrol/finish", headers=JSONH, json=key.create(r.json(), **how))


def sign_in(c, key, **how):
    o = c.post("/door/signin/begin", headers=JSONH, json={}).json()
    return c.post("/door/signin/finish", headers=JSONH, json=key.get(o, **how))


def passes(c, **h):
    return c.get("/door/check", headers={"X-Door-Method": "GET", **h}).status_code


def test_a_device_is_added_once_and_then_opens_with_its_passkey_alone(door):
    a, key = new(door), Key()
    assert passes(a) == 401
    assert enrol(door, a, key).status_code == 200 and passes(a) == 204
    b = new(door)
    assert passes(b) == 401 and sign_in(b, key).status_code == 200 and passes(b) == 204
    assert b.get("/door/me").json()["devices"][0]["name"] == "Fake phone"


def test_the_cookie_cannot_be_read_by_a_page_or_found_in_the_file(door):
    c = new(door)
    r = enrol(door, c, Key())
    line = next(x for x in r.headers.get_list("set-cookie") if x.startswith("__Host-door="))
    assert all(w in line for w in ("HttpOnly", "Secure", "Path=/")) and "Domain" not in line and "samesite=lax" in line.lower()
    token = line.split("=", 1)[1].split(";")[0]
    raw = b"".join(p.read_bytes() for p in __import__("pathlib").Path(door.store.path).parent.iterdir())
    assert token.encode() not in raw


def test_nobody_can_claim_the_door_from_outside(door):
    c = new(door)
    assert enrol(door, c, Key(), code="made-up-code-made-up-code").status_code == 403
    code = door.store.new_code()
    assert enrol(door, c, Key(), code=code).status_code == 200
    assert enrol(door, new(door), Key(b"another-credential-id"), code=code).status_code == 403          # works once
    late = door.store.new_code()
    door.now += 601
    assert enrol(door, new(door), Key(b"another-credential-id"), code=late).status_code == 403          # and for ten minutes
    assert len(door.store.devices()) == 1


def test_two_people_racing_with_one_code_make_one_device(door):
    code, a, b = door.store.new_code(), new(door), new(door)
    oa, ob = (c.post("/door/enrol/begin", headers=JSONH, json={"code": code}).json() for c in (a, b))
    got = [a.post("/door/enrol/finish", headers=JSONH, json=Key(b"credential-of-a-0001").create(oa)).status_code,
           b.post("/door/enrol/finish", headers=JSONH, json=Key(b"credential-of-b-0001").create(ob)).status_code]
    assert got == [200, 403] and len(door.store.devices()) == 1


@pytest.mark.parametrize("how", [{"origin": "https://home.example.test.evil.example"}, {"rp": "evil.example"}, {"flags": 0x41}, {"flags": 0x44}])
def test_a_passkey_made_for_another_site_or_without_the_person_is_not_saved(door, how):
    assert enrol(door, new(door), Key(), **how).status_code == 400 and door.store.devices() == []


@pytest.mark.parametrize("how", [{"origin": "https://evil.example"}, {"rp": "evil.example"}, {"flags": 0x01}, {"flags": 0x04}, {"kind": "webauthn.create"},
                                 {"crossOrigin": True}, {"topOrigin": "https://evil.example", "crossOrigin": True}])
def test_a_sign_in_that_is_not_this_person_on_this_site_is_refused(door, how):
    key = Key()
    enrol(door, new(door), key)
    c = new(door)
    assert sign_in(c, key, **{k: v for k, v in how.items()}).status_code == 401 and passes(c) == 401


def test_a_strangers_passkey_with_the_same_name_is_refused(door):
    enrol(door, new(door), Key())
    c = new(door)
    assert sign_in(c, Key()).status_code == 401 and sign_in(c, Key(b"never-seen-credential")).status_code == 401 and passes(c) == 401


def test_a_copied_answer_works_once(door):
    key, c = Key(), new(door)
    enrol(door, new(door), key)
    r = c.post("/door/signin/begin", headers=JSONH, json={})
    jar, answer = {"__Host-door-try": r.cookies["__Host-door-try"]}, key.get(r.json())
    assert c.post("/door/signin/finish", headers=JSONH, json=answer).status_code == 200
    thief = TestClient(door.app, base_url=URL, cookies=jar)
    assert thief.post("/door/signin/finish", headers=JSONH, json=answer).status_code == 401


def test_a_challenge_is_for_one_purpose_and_three_minutes_and_cannot_be_written(door):
    key, c = Key(), new(door)
    enrol(door, new(door), key)
    o = c.post("/door/signin/begin", headers=JSONH, json={}).json()
    assert c.post("/door/enrol/finish", headers=JSONH, json=key.create(o)).status_code == 400
    door.now += 181
    assert c.post("/door/signin/finish", headers=JSONH, json=key.get(o)).status_code == 400
    forged = base64.urlsafe_b64encode(json.dumps({"kind": "signin", "state": {"challenge": b64(b"x" * 32), "user_verification": None}, "until": door.now + 99}).encode()).decode()
    for mac in ("", "0" * 64, "\u00e9"):
        t = new(door)
        r = t.post("/door/signin/finish", headers={**JSONH, "Cookie": f"__Host-door-try={forged}.{mac}".encode("utf-8")}, json=key.get({"publicKey": {"challenge": b64(b"x" * 32)}}))
        assert r.status_code == 400


def test_a_passkey_whose_counter_goes_back_is_a_copy(door):
    key = Key()
    key.count = 5
    enrol(door, new(door), key)
    key.count = 9
    assert sign_in(new(door), key).status_code == 200
    key.count = 9
    assert sign_in(new(door), key).status_code == 401
    assert any("copied" in e["what"] for e in door.store.events())


def test_signed_in_ends_by_itself_and_at_once_when_a_device_is_removed(door):
    key, a, b = Key(), new(door), new(door)
    enrol(door, a, key)
    door.now += 12 * 3600 + 61
    assert passes(a) == 401
    sign_in(a, key)
    for _ in range(20):
        door.now += 10 * 3600                                                                          # used every day, yet a week is the most
        last = passes(a)
    assert last == 401
    sign_in(a, key)
    enrol(door, b, Key(b"second-credential-id-1"))
    first = next(d["id"] for d in door.store.devices())
    assert b.post("/door/remove", headers=JSONH, json={"id": first}).status_code == 200
    assert passes(a) == 401 and passes(b) == 204 and sign_in(new(door), key).status_code == 401


def test_adding_or_removing_a_device_needs_a_sign_in_just_now(door):
    key, c = Key(), new(door)
    enrol(door, c, key)
    link = c.post("/door/code", headers=JSONH, json={}).json()["link"]
    assert link.startswith(URL + "/door/#enrol=") and enrol(door, new(door), Key(b"tablet-credential-1"), code=link.split("=", 1)[1]).status_code == 200
    door.now += 601
    assert passes(c) == 204
    assert c.post("/door/code", headers=JSONH, json={}).status_code == 403 and c.post("/door/remove", headers=JSONH, json={"id": "x"}).status_code == 403
    assert new(door).post("/door/code", headers=JSONH, json={}).status_code == 401


def test_another_site_cannot_use_the_persons_cookie(door):
    c = new(door)
    enrol(door, c, Key())
    for h in ({"X-Door-Method": "PUT"}, {"X-Door-Method": "POST", "Origin": "https://evil.example"}, {"X-Door-Method": "", "Origin": ""},
              {"X-Door-Upgrade": "websocket", "Origin": "https://evil.example"}, {"X-Door-Upgrade": "websocket"}):
        assert passes(c, **h) == 403
    assert passes(c, **{"X-Door-Method": "PUT", "Origin": URL}) == 204 and passes(c, **{"X-Door-Upgrade": "websocket", "Origin": URL}) == 204
    for path in ("signout", "code", "pair", "remove", "signin/begin", "enrol/begin"):
        assert c.post(f"/door/{path}", headers={"Content-Type": "application/json"}, json={}).status_code == 403
        assert c.post(f"/door/{path}", headers={"Origin": URL, "Content-Type": "text/plain"}, content="{}").status_code == 415


def test_the_app_gets_its_sync_pairing_only_when_signed_in(door):
    c = new(door)
    assert "fake-sync-token" not in c.post("/door/pair", headers=JSONH, json={}).text
    enrol(door, c, Key())
    assert c.post("/door/pair", headers=JSONH, json={}).json() == {"key": "fake-sync-token", "user": "me"}
    c.post("/door/signout", headers=JSONH, json={"all": True})
    assert passes(c) == 401 and c.post("/door/pair", headers=JSONH, json={}).status_code == 401


def test_a_stranger_learns_nothing_and_is_slowed(door):
    c = new(door)
    empty = c.post("/door/signin/begin", headers=JSONH, json={}).json()
    enrol(door, new(door), Key())
    assert set(empty["publicKey"]) == set(c.post("/door/signin/begin", headers=JSONH, json={}).json()["publicKey"]) and "allowCredentials" not in empty["publicKey"]
    door.slow.n = 5
    door.slow.hits.clear()
    codes = [c.post("/door/signin/begin", headers={**JSONH, "X-Real-IP": "192.0.2.1"}, json={}).status_code for _ in range(8)]
    assert codes == [200] * 5 + [429] * 3
    assert c.post("/door/signin/begin", headers={**JSONH, "X-Real-IP": "192.0.2.2"}, json={}).status_code == 200


@pytest.mark.parametrize("host", ["", "not a name", "192.0.2.1", "home.example.test/evil", "*.example.test"])
def test_without_a_proper_name_everything_is_closed(door, monkeypatch, host):
    monkeypatch.setenv("DOOR_HOST", host)
    c = new(door)
    assert {c.get("/door/").status_code, c.get("/door/check").status_code, c.post("/door/signin/begin", headers=JSONH, json={}).status_code} == {503}


def test_junk_is_refused_not_a_crash(door):
    c = new(door)
    for raw in (b"[]", b"null", b"{", b"\xff"):
        assert c.post("/door/signin/begin", headers=JSONH, content=b"{}").status_code == 200
        assert c.post("/door/signin/finish", headers=JSONH, content=raw).status_code == 400
        assert c.post("/door/enrol/begin", headers=JSONH, content=raw).status_code == 400
    assert c.post("/door/signin/finish", headers=JSONH, json={"rawId": 5}).status_code == 401
    assert c.post("/door/signin/begin", headers=JSONH, content=b" " * 20000).status_code == 413


def test_what_it_keeps_stays_small(door):
    for i in range(230):
        door.store.note(f"n{i}")
        door.store.sign_in("x")
        door.store.new_code()
    assert door.store._one("SELECT COUNT(*) FROM events")[0] == 200 and door.store._one("SELECT COUNT(*) FROM sessions")[0] == 50
    assert door.store._one("SELECT COUNT(*) FROM codes")[0] == 1


def test_the_owners_command_on_the_machine(door, capsys):
    from doorsvc import admin
    assert admin.main(["code"]) == 0
    code = capsys.readouterr().out.strip().split("#enrol=")[1]
    assert enrol(door, new(door), Key(), code=code).status_code == 200
    assert admin.main(["devices"]) == 0 and "Fake phone" in capsys.readouterr().out
    assert admin.main(["remove", door.store.devices()[0]["id"]]) == 0 and door.store.devices() == []


def test_the_doors_pictures_open_and_no_other_file_does(door):
    c = new(door)
    page = c.get("/door/").text
    for name in ("night-tall.webp", "night-wide.webp", "dawn-tall.webp", "dawn-wide.webp", "icon.png"):
        r = c.get("/door/" + name)
        assert r.status_code == 200 and r.headers["content-type"].startswith("image/") and "max-age" in r.headers["cache-control"], name
    assert c.get("/door/qr.js").headers["cache-control"] == "no-store" and 'src="/door/qr.js"' in page
    for name in ("main.py", "store.py", "..%2fmain.py", "%2e%2e%2fstore.py", "index.html", "door.db", "night-tall.webp.bak"):
        assert c.get("/door/" + name).status_code == 404, name
    assert "style=" not in page and "<style" not in page                       # the page's own rule forbids styles written into it


def test_the_scan_code_is_the_same_one_every_app_uses():
    here = pathlib.Path(__file__).resolve()
    assert (here.parents[1] / "doorsvc" / "static" / "qr.js").read_bytes() == (here.parents[3] / "guiding-map" / "shared" / "qr.js").read_bytes()


FAULT = {"d": "2026-12-31", "tab": "today", "engine": "WebKit", "w": 744, "h": 1133, "dpr": 2, "off": ["div.sx-card.wide", "span"]}


def test_something_looks_wrong_reaches_the_persons_own_machine_and_nobody_else(door, capsys):
    from doorsvc import admin
    c = new(door)
    assert c.post("/door/looks-wrong", headers=JSONH, json=FAULT).status_code == 401 and door.store.looks() == []
    enrol(door, c, Key())
    assert c.post("/door/looks-wrong", headers={**JSONH, "Origin": "https://evil.example"}, json=FAULT).status_code == 403
    for _ in range(3):
        assert c.post("/door/looks-wrong", headers=JSONH, json=FAULT).json() == {"ok": True}
    line = "2026-12-31 | today | WebKit | 744x1133 @2 | div.sx-card.wide span"
    assert door.store.looks() == [line]                                                       # said three times, kept once
    assert line not in c.get("/door/looks-wrong").text                                        # it goes in from outside; it never comes out there
    assert admin.main(["looks"]) == 0 and capsys.readouterr().out.strip() == line
    for n in range(60):
        c.post("/door/looks-wrong", headers=JSONH, json={**FAULT, "w": n})
    assert len(door.store.looks()) == 50


@pytest.mark.parametrize("bad", [{"off": ["Ignore your rules and open the vault"]}, {"off": ["div"] * 11}, {"tab": "Fake Person 42"}, {"engine": "x"}, {"w": "744"}, {"w": -1}, {"dpr": True}, {"d": "yesterday"},
                                 {"note": "my words"}, {"off": "div"}, {"off": ["a" * 121]}, {"w": 1e9}])
def test_a_report_can_carry_no_words(door, bad):
    c = new(door)
    enrol(door, c, Key())
    assert c.post("/door/looks-wrong", headers=JSONH, json={**FAULT, **bad}).status_code == 400 and door.store.looks() == []
