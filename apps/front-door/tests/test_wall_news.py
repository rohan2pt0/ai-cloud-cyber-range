"""The morning news on a kept TV (wall.py, store.py; threat model `living-globe`): a known phone keeps the TV, the TV opens without a code, and it ends when it should."""
import json

from doorsvc.store import MAX_TVS, TV_IDLE_S, TV_LONGEST_S, Store

from .test_door_web_server import site  # noqa: F401  (a fixture)
from .test_front_door import JSONH, Key, door, enrol, new  # noqa: F401  (`door` is a fixture)
from .test_wall import KEY, say, tv


def keep(c, i, key=KEY):
    return c.post(f"/wall/link/{i}/keep", headers=JSONH, json={"key": key})


def test_only_a_known_phone_keeps_a_tv_and_then_it_needs_no_code(door):  # noqa: F811
    screen, stranger, owner = new(door), new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    room = tv(screen)
    assert keep(owner, room["id"]).status_code == 403, "a TV nobody opened is not kept"
    assert say(owner, room["id"]).status_code == 200
    assert keep(stranger, room["id"]).status_code == 401 and keep(owner, room["id"], "x" * 24).status_code == 404
    r = keep(owner, room["id"])
    assert r.status_code == 200 and r.json() == {"ok": True}, "the phone is not told the TV's word"
    word = door.rooms.rooms[room["id"]]["q"][-1]
    assert word["t"] == "keep" and len(word["v"]) >= 40
    back = screen.post("/wall/link/new", headers=JSONH, json={"key": KEY, "tv": word["v"]}).json()
    assert back["open"] is True and say(stranger, back["id"], {"t": "show", "v": "news"}).status_code == 200
    for lie in ("", "x" * 43, "y" * 199, 5, None):
        assert "open" not in screen.post("/wall/link/new", headers=JSONH, json={"key": KEY, "tv": lie}).json()
    assert screen.get("/door/me").status_code == 401, "a kept TV is not signed in"


def test_the_news_is_for_a_screen_that_was_let_in_or_a_signed_in_device(door):  # noqa: F811
    screen, owner = new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    room = tv(screen)
    who = {"X-Room": room["id"], "X-Screen": room["screen"]}
    assert screen.get("/wall/may-read").status_code == 401 and screen.get("/wall/may-read", headers=who).status_code == 401
    assert say(owner, room["id"]).status_code == 200
    assert screen.get("/wall/may-read", headers=who).status_code == 200 and owner.get("/wall/may-read").status_code == 200


def test_the_door_remembers_which_language_the_news_was_asked_in_and_nothing_else(door, tmp_path):  # noqa: F811
    owner, stranger = new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    assert stranger.get("/wall/may-read", headers={"X-News-In": "ta"}).status_code == 401 and door.store.news_tongues() == []
    for code in ("ta", "kn", "xx", "ta'; DROP TABLE meta", ""):
        assert owner.get("/wall/may-read", headers={"X-News-In": code}).status_code == 200
    assert sorted(door.store.news_tongues()) == ["kn", "ta"]
    now = [1e9]
    s = Store(str(tmp_path / "t.db"), lambda: now[0])
    s.news_in("ta")
    now[0] += 5
    s.news_in("gu")
    assert s.news_tongues() == ["gu", "ta"]
    now[0] += 31 * 86400
    assert s.news_tongues() == []


def test_a_kept_tv_ends(tmp_path):
    now = [1e9]
    s = Store(str(tmp_path / "d.db"), lambda: now[0])
    a = s.keep_tv("one")
    assert s.tv_ok(a) and a not in (tmp_path / "d.db").read_bytes().decode("latin1")
    for _ in range(int(TV_LONGEST_S // (TV_IDLE_S * 0.9))):
        now[0] += TV_IDLE_S * 0.9
        assert s.tv_ok(a)
    now[0] += TV_IDLE_S * 0.9
    assert not s.tv_ok(a), "used or not, it is asked again after half a year"
    b = s.keep_tv("one")
    now[0] += TV_IDLE_S + 1
    assert not s.tv_ok(b)
    i = s.add_device(b"x", b"x", 0, "Phone")
    c, d = s.keep_tv(i), s.keep_tv("two")
    s.remove_device(i)
    assert not s.tv_ok(c) and s.tv_ok(d)
    s.sign_out_all()
    assert not s.tv_ok(d)
    many = []
    for _ in range(MAX_TVS + 3):
        now[0] += 1
        many.append(s.keep_tv("two"))
    assert sum(s.tv_ok(t) for t in many) == MAX_TVS and s.tv_ok(many[-1])


def test_the_web_server_shows_the_news_to_nobody_else(site):  # noqa: F811
    h = {"Content_Type": "application/json", "Origin": site.origin}
    assert site("/wall/news")[0] in (401, 403) and site("/wall/may-read", signed=True)[0] == 404 and site("/wall/may-news", signed=True)[0] == 404
    key = "n" * 24
    room = json.loads(site("/wall/link/new", "POST", body=json.dumps({"key": key}).encode(), **h)[2])
    who = {"X_Room": room["id"], "X_Screen": room["screen"]}
    assert site("/wall/news", **who)[0] in (401, 403)
    assert site(f"/wall/link/{room['id']}/say", "POST", body=json.dumps({"key": key}).encode(), signed=True, **h)[0] == 200
    for how in (dict(who), {"signed": True}):
        code, _, body = site("/wall/news", **how)
        got = json.loads(body)
        assert code == 200 and got["path"] == "/wall/news" and not {"cookie", "x-screen", "x-room"} & set(got["head"])
    assert site("/wall/news", "POST", body=b"{}", signed=True)[0] == 403


def test_a_screen_its_owner_signed_in_on_needs_no_phone(door):  # noqa: F811
    owner, stranger = new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    assert owner.post("/wall/link/new", headers=JSONH, json={"key": KEY}).json()["open"] is True
    assert "open" not in stranger.post("/wall/link/new", headers=JSONH, json={"key": KEY}).json()
    assert owner.post("/wall/link/new", headers={**JSONH, "Origin": "https://evil.example"}, json={"key": KEY}).status_code == 403


def test_what_this_home_hears_more_of_is_set_by_a_signed_in_device_only(door):  # noqa: F811
    owner, stranger = new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    room = tv(stranger)
    who = {"X-Room": room["id"], "X-Screen": room["screen"]}
    for h in ({}, who):
        assert stranger.get("/wall/taste", headers=h).status_code == 401
        assert stranger.post("/wall/taste", headers={**JSONH, **h}, json={"kind": "Money", "much": 1}).status_code == 401
    assert [k["much"] for k in owner.get("/wall/taste").json()["kinds"]] == [0, 0, 0, 0]
    for bad in ({"kind": "Money", "much": 2}, {"kind": "Money", "much": True}, {"kind": "Money", "much": "1"}, {"kind": "Cricket", "much": 1}, {}):
        assert owner.post("/wall/taste", headers=JSONH, json=bad).status_code == 400
    assert owner.post("/wall/taste", headers=JSONH, json={"kind": "Money", "much": 1}).status_code == 200
    assert owner.post("/wall/taste", headers=JSONH, json={"kind": "India", "much": -1}).status_code == 200
    assert {k["kind"]: k["much"] for k in owner.get("/wall/taste").json()["kinds"]} == {"The world": 0, "India": -1, "Science and technology": 0, "Money": 1}
    assert door.store.taste() == {"Money": 1, "India": -1}
