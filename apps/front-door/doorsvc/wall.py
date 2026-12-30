"""The living globe on a big screen, turned by a phone (owner 2026-12-29; threat model `living-globe`).

A TV opens /tv, which needs no sign-in: it shows the public earth and a code to scan. The code holds a key the TV made, in the part of the link a browser
never sends. Nothing moves until a phone THIS DOOR ALREADY KNOWS uses that key once; from then on, anyone in the room who scans the code can turn the globe.

What travels is a short list of plain moves (turn, zoom, go to a place, show one of a few things, a push of someone who practises), checked here field by field. A screen can ask for nothing
and is told nothing about the estate, so the worst a stranger can do is turn a picture of the earth. All of it lives in memory, small and short.

A phone the door knows may keep a TV (owner 2026-12-30): the TV then holds a word of its own, of which the door remembers only a hash, and opens without a scan
to say good morning with the news. That word opens a screen and nothing else; it ends when it is not used, when its device is removed, and on sign out everywhere.
"""
from __future__ import annotations

import asyncio
import hashlib
import hmac
import json
import math
import re
import secrets
import time
from collections import OrderedDict, deque

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse, StreamingResponse

from .store import sha

MAX_ROOMS, WAIT_S, IDLE_S, LONGEST_S, QUEUE, PER_S = 24, 900, 7200, 43200, 48, 40
SPOKEN, SPOKEN_ALL, SPOKEN_S = 20, 60, 600                  # lines one screen, and all screens, may ask this machine's voice for in ten minutes
SHOWS = {"news", "news-hi", "news-mr", "morning", "morning-hi", "morning-mr", "morning-gu", "morning-bn", "morning-ta", "morning-te", "morning-kn", "morning-ml", "morning-pa", "hands", "wander", "station", "quake", "home", "sound"}
NEWS_KINDS = ("The world", "India", "Science and technology", "Money")
NEWS_IN = {"hi", "mr", "gu", "bn", "ta", "te", "kn", "ml", "pa"}
_KEY = re.compile(r"[A-Za-z0-9_-]{22,64}")
GYM, GYM_S = "sx_gym", 6 * 3600                              # the pass for the trainer's page alone, for an evening
GONE = "This code has ended. Look at the TV for a new one."


def _num(v, most: float) -> float:
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        raise HTTPException(400, "That is not a move.")
    return round(max(-most, min(most, float(v))), 4)


def move(m) -> dict:
    """One move, rebuilt from known fields only: whatever else was sent stays here."""
    t = m.get("t") if isinstance(m, dict) else None
    if t == "turn":
        return {"t": t, "x": _num(m.get("x"), 2), "y": _num(m.get("y"), 2)}
    if t == "zoom":
        return {"t": t, "k": max(0.2, _num(m.get("k"), 5))}
    if t == "push":                                            # someone practises on a cushion: a push, now, and how many a minute
        return {"t": t, "r": max(0, _num(m.get("r"), 250))}
    if t == "show" and m.get("v") in SHOWS:
        return {"t": t, "v": m["v"]}
    if t == "go":
        def words(k: str, most: int) -> str:
            v = m.get(k, "")
            return "".join(c for c in v if c.isprintable())[:most].strip() if isinstance(v, str) else ""
        return {"t": t, "lat": _num(m.get("lat"), 90), "lon": _num(m.get("lon"), 180), "n": words("n", 60), "in": words("in", 60), "tz": words("tz", 40)}
    raise HTTPException(400, "That is not a move.")


class Rooms:
    def __init__(self, clock):
        self.clock, self.rooms, self.spoken = clock, OrderedDict(), deque(maxlen=SPOKEN_ALL)

    def tidy(self) -> None:
        now = self.clock()
        for i, r in list(self.rooms.items()):
            if now - r["made"] > LONGEST_S or now - r["last"] > (IDLE_S if r["open"] else WAIT_S):
                self.end(i)

    def end(self, i: str) -> None:
        r = self.rooms.pop(i, None)
        if r:
            r["over"] = True
            r["bell"].set()

    def new(self, key: str) -> dict:
        self.tidy()
        if len(self.rooms) >= MAX_ROOMS:                       # one nobody opened goes first; a globe in use is never pushed out by a stranger
            idle = next((i for i, r in self.rooms.items() if not r["open"]), None)
            if idle is None:
                raise HTTPException(503, "Too many screens are open. Try again later.")
            self.end(idle)
        i, screen, now = secrets.token_urlsafe(12), secrets.token_urlsafe(24), self.clock()
        self.rooms[i] = {"key": sha(key), "screen": sha(screen), "made": now, "last": now, "open": False, "over": False, "q": deque(maxlen=QUEUE), "bell": asyncio.Event(), "hear": 0, "said": deque(maxlen=PER_S), "spoken": deque(maxlen=SPOKEN)}
        return {"id": i, "screen": screen}

    def get(self, i: str, name: str, proof) -> dict:
        self.tidy()
        r = self.rooms.get(i)
        if not r or not isinstance(proof, str) or not hmac.compare_digest(r[name], sha(proof)):
            raise HTTPException(404, GONE)
        return r

    def say(self, r: dict, m: dict) -> None:
        now = self.clock()
        if len(r["said"]) == PER_S and now - r["said"][0] < 1:
            raise HTTPException(429, "Slower, please.")
        r["said"].append(now)
        r["last"] = now
        q = r["q"]
        if m["t"] == "turn" and q and q[-1]["t"] == "turn":    # a slow screen gets the sum of the turns, never a queue of old ones
            q[-1] = {"t": "turn", "x": q[-1]["x"] + m["x"], "y": q[-1]["y"] + m["y"]}
        else:
            q.append(m)
        r["bell"].set()

    def speak(self, r: dict) -> bool:
        """May this screen have one more line said? Only once a phone the door knows opened it, and never without an end."""
        now = self.clock()
        if not r["open"] or any(len(q) == q.maxlen and now - q[0] < SPOKEN_S for q in (r["spoken"], self.spoken)):
            return False
        r["spoken"].append(now)
        self.spoken.append(now)
        return True

    async def hear(self, r: dict, request: Request, beat: float = 15):
        r["hear"] += 1                                         # the newest listener wins: a TV that lost its line comes back at once
        mine = r["hear"]
        yield json.dumps({"t": "ready", "open": r["open"]}) + "\n"
        while not r["over"] and r["hear"] == mine:
            r["bell"].clear()
            while r["q"]:
                yield json.dumps(r["q"].popleft()) + "\n"
            try:
                await asyncio.wait_for(r["bell"].wait(), beat)
            except asyncio.TimeoutError:
                if await request.is_disconnected():
                    return
                if not r["open"] and self.clock() - r["made"] > WAIT_S:
                    return
                yield "\n"
        yield json.dumps({"t": "over"}) + "\n"


def gym_pass(store, until: int) -> str:
    """A pass this door signed: when it ends, and nothing about whose it is. The word before the number keeps it apart from anything else the secret signs."""
    return f"{until}." + hmac.new(store.fixed("secret"), f"gym|{until}".encode(), hashlib.sha256).hexdigest()


def gym_ok(store, given: str) -> bool:
    until = given.partition(".")[0]
    return bool(store and re.fullmatch(r"[0-9]{1,12}", until) and int(until) > time.time() and hmac.compare_digest(given.encode(), gym_pass(store, int(until)).encode()))


def put_on(app, rooms: Rooms, signed_in, body, tries, store=None) -> None:
    @app.post("/wall/link/new")
    async def new(request: Request):
        tries(request)
        doc = await body(request)
        key, kept = doc.get("key"), doc.get("tv")
        if not isinstance(key, str) or not _KEY.fullmatch(key):
            raise HTTPException(400, "The screen sent no key.")
        room = rooms.new(key)
        may = bool(store and isinstance(kept, str) and store.tv_ok(kept))
        if not may:
            try:
                signed_in(request)                                         # a screen its owner signed in on needs no phone to let it in
                may = True
            except HTTPException:
                pass
        if may:
            rooms.rooms[room["id"]]["open"] = room["open"] = True
        return room

    @app.post("/wall/link/{i}/keep")
    async def keep(i: str, request: Request):
        r = rooms.get(i, "key", (await body(request)).get("key"))
        s = signed_in(request)
        if not store or not r["open"]:
            raise HTTPException(403, "Turn the globe once first.")
        r["q"].append({"t": "keep", "v": store.keep_tv(s["device"])})       # told to the screen alone, over the line it already listens on
        r["bell"].set()
        store.note("A TV was kept: it greets you without a code")
        return {"ok": True}

    @app.post("/wall/link/{i}/hear")
    async def hear(i: str, request: Request):
        r = rooms.get(i, "screen", (await body(request)).get("screen"))
        return StreamingResponse(rooms.hear(r, request), media_type="application/x-ndjson")

    @app.post("/wall/link/{i}/gym")
    async def gym(i: str, request: Request):
        """The trainer, for a screen that was let in: a pass that opens his page and nothing else, sent only to that page."""
        r = rooms.get(i, "screen", (await body(request)).get("screen"))
        if not store or not r["open"]:
            raise HTTPException(403, "Scan the code with your phone first.")
        resp = JSONResponse({"ok": True})
        resp.set_cookie(GYM, gym_pass(store, int(time.time()) + GYM_S), max_age=GYM_S, secure=True, httponly=True, samesite="strict", path="/wall/gym/")
        return resp

    @app.get("/wall/may-train")                                # asked by the door's web server before each file of the trainer's page
    async def may_train(request: Request):
        if not gym_ok(store, request.cookies.get(GYM, "")):
            signed_in(request)
        return {"ok": True}

    @app.get("/wall/may-speak")                                # the door's web server asks this before it lets a screen reach the voice; nobody outside can
    async def may(request: Request):
        try:
            r = rooms.get(request.headers.get("x-room", ""), "screen", request.headers.get("x-screen", ""))
        except HTTPException:
            raise HTTPException(403, GONE) from None
        if not rooms.speak(r):
            raise HTTPException(403, "Not now.")
        return {"ok": True}

    @app.get("/wall/may-read")                                 # the same question for the news: a screen that was let in, or a device that is signed in
    async def may_read(request: Request):
        def yes():
            code = request.headers.get("x-news-in", "")
            if store and code in NEWS_IN:
                store.news_in(code)
            return {"ok": True}
        try:
            if rooms.get(request.headers.get("x-room", ""), "screen", request.headers.get("x-screen", ""))["open"]:
                return yes()
        except HTTPException:
            pass
        signed_in(request)
        return yes()

    @app.get("/wall/taste")                                    # what this home likes to hear: a signed-in device may read it and set it, a screen may not
    async def taste(request: Request):
        signed_in(request)
        now = store.taste() if store else {}
        return {"kinds": [{"kind": k, "much": now.get(k, 0)} for k in NEWS_KINDS]}

    @app.post("/wall/taste")
    async def set_taste(request: Request):
        signed_in(request)
        doc = await body(request)
        kind, much = doc.get("kind"), doc.get("much")
        if not store or kind not in NEWS_KINDS or type(much) is not int or much not in (-1, 0, 1):
            raise HTTPException(400, "Less, as it is, or more, of one of the four kinds.")
        store.taste(kind, much)
        return {"ok": True}

    @app.post("/wall/link/{i}/say")
    async def say(i: str, request: Request):
        doc = await body(request)
        r = rooms.get(i, "key", doc.get("key"))
        if not r["open"]:
            try:
                signed_in(request)
            except HTTPException:
                raise HTTPException(403, "The first phone must be one this door knows. Sign in here once, then scan the code again.") from None
            r["open"] = True
            r["q"].append({"t": "open"})
            r["bell"].set()
        if doc.get("m") is not None:
            rooms.say(r, move(doc["m"]))
        return {"ok": True}
