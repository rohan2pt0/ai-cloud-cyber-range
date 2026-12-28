"""Sealed sync on the machine's side (threat model `sealed-sync`): it keeps what it cannot read, and never takes a readable copy again."""
import importlib

import pytest
from fastapi.testclient import TestClient

H = {"Authorization": "Bearer fake-token"}
A, B = "sx1." + "a" * 22, "sx1." + "b" * 22
PLAIN = {"payload": {"gm_fake": "a word in plain sight", "osk:x:y": "1", "gm_sms_inbox": "[]"}, "meta": {"gm_fake": 5, "osk:x:y": 5, "gm_sms_inbox": 5}}


@pytest.fixture()
def svc(tmp_path, monkeypatch):
    monkeypatch.setenv("SYNC_DB_PATH", str(tmp_path / "s.db"))
    monkeypatch.setenv("SYNC_TOKENS", "fake-token")
    import syncsvc.main as m
    importlib.reload(m)
    with TestClient(m.app) as c:
        c.m, c.dir = m, tmp_path
        yield c


def put(c, **body):
    return c.put("/sync/state?user=me", headers=H, json=body)


def get(c):
    return c.get("/sync/state?user=me", headers=H).json()


def sealed(k=A, v="sx1:one", t=9, **more):
    return {"payload": {k: v}, "meta": {k: t}, "sealed": True, **more}


def seal(c, **body):
    return c.post("/sync/seal?user=me", headers=H, json={"turn": c.get("/sync/seal?user=me", headers=H).json()["turn"], **body})


def info(c):
    return c.get("/sync/seal?user=me", headers=H).json()


def plain_on_disk(c):
    return any(b"plain sight" in f.read_bytes() for f in c.dir.iterdir())


def age(c, days):
    import sqlite3
    with sqlite3.connect(c.dir / "s.db") as db:
        db.execute("UPDATE seal_before SET at = at - ?", (days * 86400,))


ICS = {"token": "f" * 43, "ics": "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n"}


def test_the_first_sealed_copy_sets_the_readable_one_aside_and_destroys_nothing(svc):
    assert put(svc, **PLAIN).status_code == 200 and get(svc)["sealed"] is False
    link = svc.put("/sync/calendar?user=me", headers=H, json=ICS).status_code
    assert put(svc, **sealed()).status_code == 423, "never by accident: an app that syncs a part of the life cannot replace the rest"
    assert put(svc, **sealed(first=True, seen="a version long gone")).status_code == 409 and "gm_fake" in get(svc)["payload"], "and never over work it has not read"
    assert put(svc, **sealed(first=True, seen=get(svc)["version"])).status_code == 200
    st = get(svc)
    assert st["sealed"] is True and set(st["payload"]) == {A, "gm_sms_inbox"} and "plain sight" not in str(st)
    i = info(svc)
    assert i["before"]["items"] == 3 and i["before"]["days_left"] == 30 and not i["may_erase"] and i["ways"] == []
    assert link != 200 or svc.get(f"/sync/calendar/{ICS['token']}.ics").status_code == 200, "the calendar link goes on, as the person asked for it"


def test_with_every_device_and_the_code_gone_the_life_comes_back(svc):
    put(svc, **PLAIN)
    put(svc, **sealed(first=True))
    r = seal(svc, do="undo")                         # no code: only the person's own machine and its key
    assert r.status_code == 200 and r.json()["sealed"] is False
    st = get(svc)
    assert st["payload"]["gm_fake"] == "a word in plain sight" and st["turn"] == 2
    with svc.m._db() as db:                          # and what was sealed since is set aside too, for the day the code turns up
        assert "sx1:one" in db.execute("SELECT payload FROM seal_before WHERE turn=2").fetchone()[0]
    assert put(svc, **PLAIN).status_code == 200


def test_nothing_is_erased_before_two_kinds_of_way_back_were_shown_and_the_days_have_passed(svc):
    put(svc, **PLAIN)
    put(svc, **sealed(first=True))
    assert seal(svc, do="erase").status_code == 423
    seal(svc, do="way", way="device:aaa")
    seal(svc, do="way", way="device:bbb")
    age(svc, 40)
    assert seal(svc, do="erase").status_code == 423, "two devices are one kind of way: one fire takes both"
    seal(svc, do="way", way="code")
    age(svc, -20)
    assert seal(svc, do="erase").status_code == 423 and info(svc)["before"]["days_left"] == 10, "and never before the days have passed"
    age(svc, 10)
    assert info(svc)["may_erase"] and plain_on_disk(svc)
    assert seal(svc, do="erase").status_code == 200 and not plain_on_disk(svc)
    assert info(svc)["before"] is None and get(svc)["payload"][A] == "sx1:one"
    assert seal(svc, do="undo").status_code == 409


def test_the_machine_keeps_a_half_and_a_new_half_must_be_shown_to_work_again(svc):
    put(svc, **PLAIN)
    put(svc, **sealed(first=True))
    assert seal(svc, do="half", half="A" * 28).json()["half"] and seal(svc, do="way", way="person").json()["ways"]
    assert not seal(svc, do="half", half="B" * 28).json()["ways"]
    assert svc.get("/sync/seal?user=me&half=true", headers=H).json()["machine_half"] == "B" * 28
    assert "machine_half" not in info(svc)
    for bad in ({"do": "half", "half": "short"}, {"do": "way", "way": "a promise"}, {"do": "wipe"}):
        assert seal(svc, **bad).status_code == 400
    assert svc.post("/sync/seal?user=me", headers=H, json={"do": "undo", "turn": 7}).status_code == 409
    assert svc.post("/sync/seal?user=me", json={"do": "undo", "turn": 1}).status_code == 401


def test_a_device_may_turn_it_off_and_on_again_and_each_change_can_be_undone(svc):
    put(svc, **PLAIN)
    put(svc, **sealed(first=True))
    seen = get(svc)["version"]
    assert put(svc, **PLAIN, first=True, turn=1, seen=seen).status_code == 400
    assert put(svc, **PLAIN, first=True, turn=2, seen=seen).status_code == 200 and get(svc)["sealed"] is False
    assert put(svc, **sealed(first=True, seen=get(svc)["version"])).status_code == 200 and get(svc)["turn"] == 3
    assert info(svc)["before"]["items"] == 3


def test_a_device_that_missed_it_cannot_put_the_life_back_in_plain_sight(svc):
    put(svc, **sealed(first=True))
    r = put(svc, **PLAIN)
    assert r.status_code == 423 and "family code" in r.text and "gm_fake" not in get(svc)["payload"]
    assert put(svc, **sealed(B, "sx1:two")).status_code == 200 and {A, B} <= set(get(svc)["payload"])
    assert put(svc, **sealed(A, "sx1:older", 3)).status_code == 200 and get(svc)["payload"][A] == "sx1:one", "the newer still wins"


def test_a_sealed_copy_holds_sealed_entries_only(svc):
    for k, v in (("gm_fake", "sx1:x"), (A, "in plain sight"), ("sx1.short", "sx1:x")):
        assert put(svc, payload={k: v}, meta={k: 1}, sealed=True, first=True).status_code == 400


def test_the_banks_messages_still_arrive(svc):
    put(svc, **sealed(first=True))
    svc.m.inbox_append("me", {"at": 9e12, "from": "VM-FAKEBK", "text": "fake"})
    assert get(svc)["sealed"] is True and "gm_sms_inbox" in get(svc)["payload"]


def test_a_store_from_before_opens_and_the_same_thing_twice_is_no_news(svc, monkeypatch):
    import sqlite3
    with sqlite3.connect(svc.dir / "old.db") as db:
        db.execute("CREATE TABLE state (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, meta TEXT NOT NULL, updated_at TEXT)")
        db.execute("INSERT INTO state VALUES ('me', '{\"a\": \"1\"}', '{\"a\": 1}', '')")
    monkeypatch.setattr(svc.m, "DB_PATH", str(svc.dir / "old.db"))
    svc.m._init_db()
    assert get(svc)["payload"] == {"a": "1"} and get(svc)["sealed"] is False
    told = []

    async def heard(user, *_a):
        told.append(user)
    monkeypatch.setattr(svc.m, "_notify", heard)
    put(svc, payload={"a": "2"}, meta={"a": 2})
    put(svc, payload={"a": "2"}, meta={"a": 2})
    assert told == ["me"]


def test_among_machines_the_later_change_of_kind_wins(svc):
    from syncsvc import peers
    there = {"payload": {A: "sx1:one"}, "meta": {A: 9}, "sealed": True, "turn": 1}
    here = {"payload": {"gm_fake": "x"}, "meta": {"gm_fake": 5}, "sealed": False, "turn": 0}

    def run(mine, theirs):
        sent, box = [], {"me": dict(mine)}

        def call(method, url, _tok, body=None):
            if url.endswith("/users"):
                return 200, ["me"]
            if method == "PUT":
                sent.append(body)
                return 200, {}
            return 200, theirs

        def write(user, payload, meta, **seal):
            box[user] = {"payload": payload, "meta": meta, "sealed": bool(seal.get("sealed")), "turn": seal.get("turn", 0)}
        assert peers.sync_peer(peers.Peer("http://x", "t"), ["me"], box.get, write, call)["ok"]
        return box["me"], sent
    mine, sent = run(here, there)
    assert mine["sealed"] and "gm_fake" not in mine["payload"] and not sent
    mine, sent = run(there, here)
    assert mine["sealed"] and sent[0]["sealed"] and sent[0]["turn"] == 1 and "gm_fake" not in sent[0]["payload"]
    opened = {"payload": {"gm_fake": "x"}, "meta": {"gm_fake": 5}, "sealed": False, "turn": 2}          # turned off on another machine since
    mine, sent = run(there, opened)
    assert not mine["sealed"] and mine["payload"] == {"gm_fake": "x"} and not sent


def test_a_second_machine_learns_the_half_and_the_erasure(svc):
    from syncsvc import peers
    st, kept = {"payload": {A: "sx1:one"}, "meta": {A: 9}, "sealed": True, "turn": 1}, []

    def call(_m, url, _t, body=None):
        return 200, ["me"] if url.endswith("/users") else {**st, "half": "A" * 28, "erased": True}
    peers.sync_peer(peers.Peer("http://x", "t"), ["me"], lambda _u: st, None, call, keep=lambda *a: kept.append(a))
    assert kept[0][0] == "me" and kept[0][1]["half"] == "A" * 28 and kept[0][1]["erased"] is True
