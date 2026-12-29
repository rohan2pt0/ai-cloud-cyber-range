"""Share safely (send.py, threat model `share-safely`): a locked paper goes to one person and ends. Fake papers only."""
import pathlib

from .test_front_door import JSONH, URL, Key, door, enrol, new  # noqa: F401  (`door` is a fixture)

PROOF, LOCKED = "ab" * 32, b"SXS1" + bytes(range(200))


def put(c, data=LOCKED, days="7", opens="5", proof=PROOF, **more):
    return c.post("/send/new", content=data, headers={"Origin": URL, "Content-Type": "application/octet-stream", "X-Send-Days": days, "X-Send-Opens": opens, "X-Send-Proof": proof, **more})


def ask(c, sid, proof=PROOF):
    return c.post(f"/send/{sid}/open", headers=JSONH, json={"proof": proof})


def owner(door):  # noqa: F811
    c = new(door)
    assert enrol(door, c, Key()).status_code == 200
    return c


def files(door):  # noqa: F811
    return [p.name for p in pathlib.Path(door.sends.dir).glob("*") if p.suffix in (".bin", ".part", ".out")]


def test_only_a_signed_in_device_can_share_see_or_take_back(door):  # noqa: F811
    c = new(door)
    assert put(c).status_code == 401 and c.get("/send/mine").status_code == 401
    assert c.post("/send/remove", headers=JSONH, json={"id": "x" * 22}).status_code == 401
    assert c.get("/send/", follow_redirects=False).headers["location"] == "/door/"


def test_a_stranger_with_the_whole_link_gets_the_locked_file_and_nothing_else(door):  # noqa: F811
    sid, c = put(owner(door)).json()["id"], new(door)
    page, wrong = c.get(f"/send/{sid}"), c.get("/send/" + "z" * 22)
    assert page.status_code == wrong.status_code == 200 and page.content == wrong.content         # asking teaches nothing
    r = ask(c, sid)
    assert r.content == LOCKED and r.headers["cache-control"] == "no-store" and "default-src 'none'" in r.headers["content-security-policy"]
    assert ask(c, "z" * 22).status_code == 404 and files(door) == [f"{sid}.bin"]                   # the second name is gone once it is read


def test_ten_wrong_proofs_end_it(door):  # noqa: F811
    sid, c = put(owner(door)).json()["id"], new(door)
    assert [ask(c, sid, "cd" * 32).status_code for _ in range(10)] == [403] * 9 + [404]
    assert ask(c, sid).status_code == 404 and files(door) == []


def test_it_ends_by_openings_by_date_and_by_being_taken_back(door):  # noqa: F811
    o, c = owner(door), new(door)
    once, day, back = (put(o, opens="1").json()["id"], put(o, days="1").json()["id"], put(o).json()["id"])
    assert ask(c, once).status_code == 200 and ask(c, once).status_code == 404
    assert o.post("/send/remove", headers=JSONH, json={"id": back}).status_code == 200 and ask(c, back).status_code == 404
    door.now += 86401
    assert ask(c, day).status_code == 404 and files(door) == []


def test_the_owner_sees_how_often_it_was_opened_and_never_a_name(door):  # noqa: F811
    o = owner(door)
    sid = put(o).json()["id"]
    ask(new(door), sid)
    row = o.get("/send/mine").json()["sends"][0]
    assert row["opened"] == 1 and set(row) == {"id", "made", "until", "opens", "opened", "last", "size"}


def test_what_is_not_a_locked_paper_is_refused_and_leaves_nothing(door):  # noqa: F811
    o = owner(door)
    assert [put(o, days="365").status_code, put(o, opens="3").status_code, put(o, proof="short").status_code, put(o, data=b"x").status_code] == [400] * 4
    assert put(o, **{"Origin": "https://elsewhere.example"}).status_code == 403
    assert o.post("/send/new", headers={**JSONH, "Content-Length": str(26 * 1024 * 1024)}, content=b"{}").status_code in (413, 415)
    assert not pathlib.Path(door.sends.dir).exists() or files(door) == []


def test_there_is_a_limit_to_how_much_is_out(door, monkeypatch):  # noqa: F811
    import doorsvc.send as s
    monkeypatch.setattr(s, "MAX_SENDS", 2)
    o = owner(door)
    assert [put(o).status_code for _ in range(3)] == [200, 200, 507]


def test_no_other_file_and_no_way_out_of_the_folder(door):  # noqa: F811
    c = new(door)
    assert [c.get(f"/send/{n}").status_code for n in ("sends.db", "door.db", "send.py", "..%2fdoor.db")] == [404] * 4
