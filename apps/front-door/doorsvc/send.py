"""Share safely (owner 2026-12-29; threat model `share-safely`): one paper to one person, by a link that ends.

The page locks the paper BEFORE it leaves the device. The key is in the part of the link after `#`, which a browser never sends, so this machine
keeps only a locked file it cannot open. To be given even that, the reader's page must show a proof made from the key (and the code, when there is
one), so a guessed address gets nothing. A link ends by itself: by date, by the number of openings, by ten wrong proofs, or when it is taken back;
the file is then deleted. Every part of the estate that shares a paper uses this one: the scanner, the PDF tools, the kits.
"""
from __future__ import annotations

import hmac
import os
import pathlib
import re
import secrets
import sqlite3
import tempfile
import threading
from contextlib import closing

from fastapi import HTTPException, Request
from fastapi.responses import FileResponse, RedirectResponse, Response
from starlette.background import BackgroundTask

from .store import sha

MAX_FILE, MAX_ALL, MAX_SENDS, MAX_WRONG = 25 * 1024 * 1024, 600 * 1024 * 1024, 100, 10
DAYS, OPENS = {1, 7, 30}, {1, 5, 0}          # 0: as often as they like until the date
_ID, _PROOF = re.compile(r"[A-Za-z0-9_-]{22}"), re.compile(r"[0-9a-f]{64}")
GONE = "This link has ended, or it was never right. Ask for a new one."
SCHEMA = """CREATE TABLE IF NOT EXISTS sends(id TEXT PRIMARY KEY, proof TEXT NOT NULL, made REAL NOT NULL, until REAL NOT NULL, opens INTEGER NOT NULL,
 opened INTEGER NOT NULL DEFAULT 0, wrong INTEGER NOT NULL DEFAULT 0, last REAL, size INTEGER NOT NULL)"""


class Sends:
    def __init__(self, folder: str, clock):
        self.dir, self.clock, self.lock = pathlib.Path(folder), clock, threading.Lock()

    def _db(self) -> sqlite3.Connection:
        self.dir.mkdir(parents=True, exist_ok=True, mode=0o700)         # made with the first paper, never before
        db = sqlite3.connect(self.dir / "sends.db", timeout=5, isolation_level=None)
        db.row_factory = sqlite3.Row
        db.execute(SCHEMA)
        return db

    def _drop(self, c, sid: str) -> None:
        (self.dir / f"{sid}.bin").unlink(missing_ok=True)
        c.execute("DELETE FROM sends WHERE id=?", (sid,))

    def tidy(self) -> None:
        """What has ended is deleted, and so is a file nobody knows (a machine that stopped half way)."""
        with self.lock, closing(self._db()) as c:
            for r in c.execute("SELECT id FROM sends WHERE until<=? OR (opens>0 AND opened>=opens) OR wrong>=?", (self.clock(), MAX_WRONG)).fetchall():
                self._drop(c, r["id"])
            known = {r["id"] for r in c.execute("SELECT id FROM sends")}
            for f in self.dir.glob("*.bin"):
                if f.stem not in known:
                    f.unlink(missing_ok=True)
            for f in [*self.dir.glob("*.part"), *self.dir.glob("*.out")]:
                if self.clock() - f.stat().st_mtime > 3600:
                    f.unlink(missing_ok=True)

    def room(self, size: int) -> None:
        with closing(self._db()) as c:
            n, used = c.execute("SELECT count(*), coalesce(sum(size),0) FROM sends").fetchone()
        if n >= MAX_SENDS or used + size > MAX_ALL:
            raise HTTPException(507, "Too many papers are out. Take one back first.")

    def add(self, tmp: str, size: int, proof: str, days: int, opens: int) -> dict:
        sid, now = secrets.token_urlsafe(16), self.clock()
        with self.lock, closing(self._db()) as c:
            os.replace(tmp, self.dir / f"{sid}.bin")
            c.execute("INSERT INTO sends(id,proof,made,until,opens,size) VALUES(?,?,?,?,?,?)", (sid, sha(proof), now, now + days * 86400, opens, size))
        return {"id": sid, "until": now + days * 86400}

    def mine(self) -> list[dict]:
        self.tidy()
        with closing(self._db()) as c:
            return [dict(r) for r in c.execute("SELECT id, made, until, opens, opened, last, size FROM sends ORDER BY made DESC")]

    def remove(self, sid: str) -> None:
        with self.lock, closing(self._db()) as c:
            self._drop(c, sid)

    def take(self, sid: str, proof: str) -> str:
        """The locked file, once more, for whoever shows the proof. The last opening deletes it here.
        A second name for the same file is handed back, so a big paper is never held in memory and an ending link still arrives whole."""
        self.tidy()
        with self.lock, closing(self._db()) as c:
            r = c.execute("SELECT proof, opens, opened, wrong FROM sends WHERE id=?", (sid,)).fetchone()
            if not r:
                raise HTTPException(404, GONE)
            if not hmac.compare_digest(r["proof"], sha(proof)):
                if r["wrong"] + 1 >= MAX_WRONG:
                    self._drop(c, sid)
                    raise HTTPException(404, GONE)
                c.execute("UPDATE sends SET wrong=wrong+1 WHERE id=?", (sid,))
                raise HTTPException(403, "The code is not right.")
            out = str(self.dir / f"{secrets.token_hex(8)}.out")
            os.link(self.dir / f"{sid}.bin", out)
            c.execute("UPDATE sends SET opened=opened+1, last=? WHERE id=?", (self.clock(), sid))
            if r["opens"] and r["opened"] + 1 >= r["opens"]:
                self._drop(c, sid)
        return out


def put_on(app, sends: Sends, static: pathlib.Path, signed_in, tries, read) -> None:
    """The door's own app gets these ways; `signed_in`, `tries` and `read` are the door's own checks, used as they are."""

    @app.get("/send/")
    def page(request: Request) -> Response:
        try:
            signed_in(request)
        except HTTPException:
            return RedirectResponse("/door/", 302)
        return FileResponse(static / "send.html")

    @app.get("/send/mine")
    def mine(request: Request) -> dict:
        signed_in(request)
        return {"sends": sends.mine()}

    @app.post("/send/new")
    async def new(request: Request) -> dict:
        signed_in(request)
        h, size = request.headers, int(request.headers["content-length"])          # the guard has checked that it is a number, and its limit
        try:
            days, opens = int(h.get("x-send-days", "")), int(h.get("x-send-opens", ""))
        except ValueError:
            days, opens = -1, -1
        proof = h.get("x-send-proof", "")
        if days not in DAYS or opens not in OPENS or not _PROOF.fullmatch(proof) or size < 40:
            raise HTTPException(400, "That could not be shared. Try again.")
        sends.tidy()
        sends.room(size)
        got, fd, tmp = 0, *tempfile.mkstemp(dir=sends.dir, suffix=".part")
        try:
            with os.fdopen(fd, "wb") as f:                                         # straight to the disk: this process has little memory
                async for part in request.stream():
                    got += len(part)
                    if got > size:
                        break
                    f.write(part)
            if got != size:
                raise HTTPException(400, "It did not arrive whole. Try again.")
            return sends.add(tmp, size, proof, days, opens)
        finally:
            pathlib.Path(tmp).unlink(missing_ok=True)

    @app.post("/send/remove")
    async def remove(request: Request) -> dict:
        signed_in(request)
        sid = str((await read(request)).get("id", ""))
        if not _ID.fullmatch(sid):
            raise HTTPException(400, "Nothing here.")
        sends.remove(sid)
        return {"ok": True}

    @app.get("/send/{name}")
    def anyone(name: str) -> FileResponse:
        """What a reader needs, and nothing about the paper: the same page answers for a right and a wrong address, so asking teaches nothing."""
        kinds = {"send.js": "text/javascript", "open.js": "text/javascript", "seal.js": "text/javascript", "send.css": "text/css"}
        if name in kinds:
            return FileResponse(static / name, media_type=kinds[name])
        if not _ID.fullmatch(name):
            raise HTTPException(404, "Nothing here.")
        return FileResponse(static / "open.html")

    @app.post("/send/{sid}/open")
    async def give(sid: str, request: Request) -> Response:
        tries(request)
        proof = str((await read(request)).get("proof", ""))
        if not _ID.fullmatch(sid) or not _PROOF.fullmatch(proof):
            raise HTTPException(404, GONE)
        out = sends.take(sid, proof)
        return FileResponse(out, media_type="application/octet-stream", background=BackgroundTask(os.unlink, out))

