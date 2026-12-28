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


def test_the_first_sealed_copy_takes_everything_readable_with_it(svc):
    assert put(svc, **PLAIN).status_code == 200 and get(svc)["sealed"] is False
    assert svc.put("/sync/calendar?user=me", headers=H, json={"token": "f" * 43, "ics": "BEGIN:VCALENDAR\r\nX-FAKE:a word in plain sight\r\nEND:VCALENDAR\r\n"}).status_code in (200, 400)
    assert put(svc, **sealed()).status_code == 423, "never by accident: an app that syncs a part of the life cannot wipe the rest"
    assert put(svc, **sealed(first=True, seen="a version long gone")).status_code == 409 and "gm_fake" in get(svc)["payload"], "and never over work it has not read"
    assert put(svc, **sealed(first=True, seen=get(svc)["version"])).status_code == 200
    st = get(svc)
    assert st["sealed"] is True and set(st["payload"]) == {A, "gm_sms_inbox"}
    assert not any(b"plain sight" in f.read_bytes() for f in svc.dir.iterdir())
    days = svc.get("/sync/snapshots?user=me", headers=H).json()
    assert len(days) == 1 and "plain sight" not in svc.get(f"/sync/snapshots/{days[0]['day']}?user=me", headers=H).text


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


def test_a_sealed_copy_wins_on_every_node_and_a_readable_one_on_none(svc):
    from syncsvc import peers
    there = {"payload": {A: "sx1:one"}, "meta": {A: 9}, "sealed": True}
    here = {"payload": {"gm_fake": "x"}, "meta": {"gm_fake": 5}, "sealed": False}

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
            box[user] = {"payload": payload, "meta": meta, "sealed": bool(seal.get("sealed"))}
        assert peers.sync_peer(peers.Peer("http://x", "t"), ["me"], box.get, write, call)["ok"]
        return box["me"], sent
    mine, sent = run(here, there)
    assert mine["sealed"] and "gm_fake" not in mine["payload"] and not sent
    mine, sent = run(there, here)
    assert mine["sealed"] and sent[0]["sealed"] and sent[0]["first"] and "gm_fake" not in sent[0]["payload"]
