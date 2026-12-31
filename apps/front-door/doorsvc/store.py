"""What the front door remembers, in one small SQLite file: the owner's passkeys (public halves only), who is signed in (a hash of each
cookie, never the cookie), one-time codes for a new device (hashes too) and the last few things that happened. Every table is bounded."""
from __future__ import annotations

import hashlib
import json
import os
import secrets
import sqlite3
import time
from contextlib import closing

IDLE_S = 12 * 3600            # a device not used for half a day signs in again: one touch
LONGEST_S = 7 * 86400         # and at least once a week whatever happens
CODE_S = 600                  # a code for a new device lives ten minutes and works once
FRESH_S = 600                 # adding or removing a device needs a sign-in this recent
MAX_DEVICES, MAX_SESSIONS, MAX_EVENTS = 20, 50, 200
TV_IDLE_S, TV_LONGEST_S, MAX_TVS = 45 * 86400, 180 * 86400, 4     # a TV somebody kept: it only opens a screen

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS devices(id TEXT PRIMARY KEY, cred BLOB NOT NULL, count INTEGER NOT NULL, name TEXT NOT NULL, added REAL NOT NULL, used REAL NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(h TEXT PRIMARY KEY, device TEXT NOT NULL, made REAL NOT NULL, seen REAL NOT NULL);
CREATE TABLE IF NOT EXISTS tvs(h TEXT PRIMARY KEY, device TEXT NOT NULL, made REAL NOT NULL, seen REAL NOT NULL);
CREATE TABLE IF NOT EXISTS codes(h TEXT PRIMARY KEY, until REAL NOT NULL);
CREATE TABLE IF NOT EXISTS spent(h TEXT PRIMARY KEY, until REAL NOT NULL);
CREATE TABLE IF NOT EXISTS events(at REAL NOT NULL, what TEXT NOT NULL);
"""


def sha(x: str | bytes) -> str:
    return hashlib.sha256(x.encode() if isinstance(x, str) else x).hexdigest()


class Store:
    def __init__(self, path: str, clock=time.time):
        self.path, self.clock = path, clock
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        with closing(self._db()) as c:
            c.executescript("PRAGMA journal_mode=WAL;" + SCHEMA)
        os.chmod(path, 0o600)

    def _db(self) -> sqlite3.Connection:
        return sqlite3.connect(self.path, timeout=5, isolation_level=None)

    def _one(self, sql: str, *a):
        with closing(self._db()) as c:
            return c.execute(sql, a).fetchone()

    def _all(self, sql: str, *a) -> list:
        with closing(self._db()) as c:
            return c.execute(sql, a).fetchall()

    def _do(self, sql: str, *a) -> int:
        with closing(self._db()) as c:
            return c.execute(sql, a).rowcount

    def fixed(self, name: str) -> bytes:
        """32 random bytes made once and kept: the signing secret, and the id the passkeys carry."""
        self._do("INSERT OR IGNORE INTO meta VALUES(?,?)", name, secrets.token_bytes(32))
        return self._one("SELECT v FROM meta WHERE k=?", name)[0]

    def note(self, what: str) -> None:
        self._do("INSERT INTO events VALUES(?,?)", self.clock(), what[:160])
        self._do("DELETE FROM events WHERE rowid <= (SELECT MAX(rowid) FROM events) - ?", MAX_EVENTS)

    # The languages the news was asked for: a code and a day, never which screen. The machine then translates only those (intel/newswatch.py)
    def news_in(self, code: str) -> None:
        self._do("INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", "news-in:" + code, str(int(self.clock())).encode())

    def news_tongues(self, days: int = 30) -> list[str]:
        """Those asked for lately, the last one first."""
        rows = [(int(bytes(v)), k[8:]) for k, v in self._all("SELECT k, v FROM meta WHERE k LIKE 'news-in:%'")]
        return [c for at, c in sorted(rows, reverse=True) if self.clock() - at < days * 86400]

    # What the owner likes to hear: a kind of news and less, as it is or more. No story, no day, no person
    def taste(self, kind: str = "", much: int = 0) -> dict[str, int]:
        if kind:
            self._do("INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", "news-taste:" + kind, str(much).encode())
        return {k[11:]: int(bytes(v)) for k, v in self._all("SELECT k, v FROM meta WHERE k LIKE 'news-taste:%'")}

    # "Something looks wrong here", from a signed-in phone: a day, a tab, a screen size and names of parts of the page. The last 50, each once
    def looks(self, row: str = "") -> list[str]:
        have = json.loads(bytes(self._one("SELECT v FROM meta WHERE k=?", "looks-wrong")[0])) if self._one("SELECT v FROM meta WHERE k=?", "looks-wrong") else []
        if row and row not in have:
            have = [row, *have][:50]
            self._do("INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", "looks-wrong", json.dumps(have).encode())
        return have

    def events(self, n: int = 10) -> list[dict]:
        return [{"at": int(a), "what": w} for a, w in self._all("SELECT at, what FROM events ORDER BY rowid DESC LIMIT ?", n)]

    # ── codes for a new device
    def new_code(self) -> str:
        code = secrets.token_urlsafe(32)
        self._do("DELETE FROM codes")                     # one at a time: a new one ends the last
        self._do("INSERT INTO codes VALUES(?,?)", sha(code), self.clock() + CODE_S)
        return code

    def code_ok(self, code: str) -> bool:
        return bool(self._one("SELECT 1 FROM codes WHERE h=? AND until>?", sha(code), self.clock()))

    def use_code(self, h: str) -> bool:
        """True for exactly one caller."""
        return self._do("DELETE FROM codes WHERE h=? AND until>?", h, self.clock()) == 1

    def spend(self, challenge: bytes, until: float) -> bool:
        """An answer to a challenge counts once: a copy of it sent again is refused."""
        self._do("DELETE FROM spent WHERE until<?", self.clock())
        return self._do("INSERT OR IGNORE INTO spent VALUES(?,?)", sha(challenge), until) == 1

    # ── devices (passkeys)
    def devices(self) -> list[dict]:
        return [{"id": i, "cred": c, "count": n, "name": m, "added": int(a), "used": int(u)}
                for i, c, n, m, a, u in self._all("SELECT id, cred, count, name, added, used FROM devices ORDER BY added")]

    def add_device(self, cred_id: bytes, cred: bytes, count: int, name: str) -> str:
        i, now = sha(cred_id)[:16], self.clock()
        self._do("INSERT INTO devices VALUES(?,?,?,?,?,?)", i, cred, count, name, now, now)
        return i

    def used_device(self, i: str, count: int) -> bool:
        """False when the passkey's own counter did not move on: somebody has a copy of it. Passkeys that never count send 0."""
        return self._do("UPDATE devices SET count=?, used=? WHERE id=? AND (count<? OR (count=0 AND ?=0))", count, self.clock(), i, count, count) == 1

    def remove_device(self, i: str) -> bool:
        self._do("DELETE FROM tvs WHERE device=?", i)
        self._do("DELETE FROM sessions WHERE device=?", i)  # signed out at once, everywhere that passkey was used
        return self._do("DELETE FROM devices WHERE id=?", i) == 1

    # ── who is signed in
    def sign_in(self, device: str) -> str:
        token, now = secrets.token_urlsafe(32), self.clock()
        self._do("DELETE FROM sessions WHERE seen<? OR made<?", now - IDLE_S, now - LONGEST_S)
        self._do("DELETE FROM sessions WHERE h IN (SELECT h FROM sessions ORDER BY seen DESC LIMIT -1 OFFSET ?)", MAX_SESSIONS - 1)
        self._do("INSERT INTO sessions VALUES(?,?,?,?)", sha(token), device, now, now)
        return token

    def session(self, token: str) -> dict | None:
        if not token or len(token) > 200:
            return None
        now, h = self.clock(), sha(token)
        row = self._one("SELECT s.device, s.made, s.seen, d.name FROM sessions s JOIN devices d ON d.id=s.device WHERE s.h=? AND s.seen>=? AND s.made>=?",
                        h, now - IDLE_S, now - LONGEST_S)
        if not row:
            return None
        if now - row[2] > 60:                              # once a minute is enough, not a write for every picture on a page
            self._do("UPDATE sessions SET seen=? WHERE h=?", now, h)
        return {"device": row[0], "name": row[3], "fresh": now - row[1] < FRESH_S}

    def sign_out(self, token: str) -> None:
        self._do("DELETE FROM sessions WHERE h=?", sha(token))

    # ── TVs that need no code
    def keep_tv(self, device: str) -> str:
        token, now = secrets.token_urlsafe(32), self.clock()
        self._do("DELETE FROM tvs WHERE h IN (SELECT h FROM tvs ORDER BY seen DESC LIMIT -1 OFFSET ?)", MAX_TVS - 1)
        self._do("INSERT INTO tvs VALUES(?,?,?,?)", sha(token), device, now, now)
        return token

    def tv_ok(self, token: str) -> bool:
        now = self.clock()
        self._do("DELETE FROM tvs WHERE seen<? OR made<?", now - TV_IDLE_S, now - TV_LONGEST_S)
        return bool(token) and len(token) <= 200 and self._do("UPDATE tvs SET seen=? WHERE h=?", now, sha(token)) == 1

    def sign_out_all(self) -> int:
        self._do("DELETE FROM tvs")
        return self._do("DELETE FROM sessions")
