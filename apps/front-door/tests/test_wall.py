"""The living globe's link (wall.py, threat model `living-globe`): nothing moves before a phone the door knows; only plain moves pass; small and short."""
import json

import pytest
from doorsvc.wall import MAX_ROOMS, PER_S, QUEUE, SPOKEN, SPOKEN_ALL, SPOKEN_S, Rooms, move
from fastapi import HTTPException

from .test_front_door import JSONH, Key, door, enrol, new  # noqa: F401  (`door` is a fixture)

KEY = "k" * 24


def tv(c, key=KEY):
    r = c.post("/wall/link/new", headers=JSONH, json={"key": key})
    assert r.status_code == 200, r.text
    return r.json()


def say(c, i, m=None, key=KEY):
    return c.post(f"/wall/link/{i}/say", headers=JSONH, json={"key": key, **({"m": m} if m else {})})


def test_the_first_phone_must_be_one_the_door_knows_then_anyone_in_the_room(door):  # noqa: F811
    screen, stranger, owner = new(door), new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    room = tv(screen)
    turn = {"t": "turn", "x": 0.1, "y": 0}
    assert say(stranger, room["id"], turn).status_code == 403 and not door.rooms.rooms[room["id"]]["q"]
    assert say(owner, room["id"], key="x" * 24).status_code == 404            # even the owner needs the code on the screen
    assert say(owner, room["id"]).status_code == 200
    assert say(stranger, room["id"], turn).status_code == 200
    assert [m["t"] for m in door.rooms.rooms[room["id"]]["q"]] == ["open", "turn"]
    assert screen.post(f"/wall/link/{room['id']}/hear", headers=JSONH, json={"screen": KEY}).status_code == 404     # the code does not let a phone listen


def test_another_site_cannot_use_the_link(door):  # noqa: F811
    c = new(door)
    assert c.post("/wall/link/new", headers={**JSONH, "Origin": "https://evil.example"}, json={"key": KEY}).status_code == 403
    assert c.post("/wall/link/new", headers=JSONH, json={"key": "short"}).status_code == 400


def test_a_move_is_rebuilt_from_known_fields():
    assert move({"t": "turn", "x": 99, "y": -99, "run": "x"}) == {"t": "turn", "x": 2, "y": -2}
    g = move({"t": "go", "lat": 19.93, "lon": 73.53, "n": "Trim\u202ebak\n" + "a" * 200, "in": 5, "tz": "Asia/Kolkata", "url": "https://evil.example"})
    assert set(g) == {"t", "lat", "lon", "n", "in", "tz"} and "\n" not in g["n"] and "\u202e" not in g["n"] and len(g["n"]) <= 60 and g["in"] == ""
    for bad in (None, [], {"t": "run"}, {"t": "turn", "x": "1", "y": 0}, {"t": "turn", "x": float("nan"), "y": 0}, {"t": "show", "v": "keys"}, {"t": "zoom", "k": True}):
        with pytest.raises(HTTPException):
            move(bad)
    assert move({"t": "zoom", "k": -3})["k"] == 0.2
    assert move({"t": "push", "r": 1e9, "who": "x"}) == {"t": "push", "r": 250} and move({"t": "push", "r": -4})["r"] == 0


def test_it_stays_small_and_ends():
    now = [0.0]
    r = Rooms(lambda: now[0])
    live = r.new(KEY)["id"]
    r.rooms[live]["open"] = True
    for _ in range(MAX_ROOMS * 3):
        r.new(KEY)
    assert len(r.rooms) <= MAX_ROOMS and live in r.rooms                       # a stranger's screens never push out a globe in use
    for n in range(QUEUE * 3):
        now[0] += 1
        r.say(r.rooms[live], {"t": "zoom", "k": 1.0})
    assert len(r.rooms[live]["q"]) == QUEUE
    r.rooms[live]["q"].clear()
    now[0] += 2
    for n in range(PER_S):
        r.say(r.rooms[live], {"t": "turn", "x": 0.5, "y": 0})
    assert list(r.rooms[live]["q"]) == [{"t": "turn", "x": 0.5 * PER_S, "y": 0}]   # a slow screen gets the sum, not a queue
    with pytest.raises(HTTPException) as e:
        r.say(r.rooms[live], {"t": "turn", "x": 0.5, "y": 0})
    assert e.value.status_code == 429
    now[0] += 901
    r.tidy()
    assert list(r.rooms) == [live]
    now[0] += 7200
    r.tidy()
    assert not r.rooms


def test_the_screen_hears_each_move_once(door):  # noqa: F811
    import asyncio

    class Here:
        async def is_disconnected(self):
            return False

    async def go():
        rooms = Rooms(lambda: 0.0)
        i = rooms.new(KEY)["id"]
        r = rooms.rooms[i]
        h = rooms.hear(r, Here())
        got = [json.loads(await anext(h))]
        r["open"] = True
        rooms.say(r, {"t": "zoom", "k": 0.5})
        got.append(json.loads(await anext(h)))
        rooms.end(i)
        got.append(json.loads(await anext(h)))
        return got
    assert asyncio.run(go()) == [{"t": "ready", "open": False}, {"t": "zoom", "k": 0.5}, {"t": "over"}]


def test_a_screen_may_speak_only_after_a_known_phone_and_never_without_end(door):  # noqa: F811
    screen, owner = new(door), new(door)
    assert enrol(door, owner, Key()).status_code == 200
    room = tv(screen)

    def may(i=room["id"], s=room["screen"]):
        return screen.get("/wall/may-speak", headers={"X-Room": i, "X-Screen": s}).status_code
    assert may() == 403                                                       # a code nobody opened
    assert say(owner, room["id"], {"t": "show", "v": "morning"}).status_code == 200
    assert may() == 200 and may(s=KEY) == 403 and may(i="x" * 16) == 403       # the code on the screen is not enough: only the screen itself
    assert screen.get("/wall/may-speak").status_code == 403


def test_the_voice_is_shared_in_small_portions():
    now = [0.0]
    r = Rooms(lambda: now[0])
    all_ = [r.get(d["id"], "screen", d["screen"]) for d in (r.new(KEY) for _ in range(SPOKEN_ALL // SPOKEN + 1))]
    for x in all_:
        x["open"] = True
    assert [sum(r.speak(x) for _ in range(SPOKEN + 5)) for x in all_] == [SPOKEN] * (SPOKEN_ALL // SPOKEN) + [0]
    now[0] += SPOKEN_S + 1
    assert r.speak(all_[-1]) and r.speak(all_[0])
