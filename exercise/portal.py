"""The exercise portal: the scoring and situational-awareness screens a live-fire exercise gives its teams, in one small web app.

Who sees what:
    blue   its own team only: overview, the rules, the team plan, scoring log, timeline, target checks, team awareness, news,
           the mission board, incident and situation reports, documented password changes, and "we restored a host from backup"
    white  exercise control and judges: every team, the judging queues, special adjustments, the red team's reports, the clock
    red    the target list and its own attack reports; never the blue team's reports

Each person signs in with the token for their role (`./securax exercise new` prints them once). Requests carry it as a
Bearer header, so there are no cookies to steal and no cross-site form posts. Standard library only; it listens on
127.0.0.1 unless you choose otherwise.
"""
from __future__ import annotations

import json
import os
import pathlib
import re
import secrets
import shutil
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from . import engine, frameworks, investigation, progress, stories

WEB = pathlib.Path(__file__).resolve().parent / "web"
STATIC = {"/": ("app.html", "text/html; charset=utf-8"), "/app.js": ("app.js", "text/javascript; charset=utf-8"),
          "/app.css": ("app.css", "text/css; charset=utf-8")}
HEADERS = {"Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'",
           "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY", "Cache-Control": "no-store"}
MAX_BODY = 256 * 1024
FAIL_LIMIT = 20                       # wrong tokens per address per minute before that address is refused for a minute


class Forbidden(Exception):
    pass


ROLES = {"white", "red", "blue"}


def make_handler(game: engine.Game, door: bool = False):
    """`door`: reached only through the owner's own front door, over a file (governance/media.py), so the person is known already and picks a part
    to play instead of pasting a token. The part travels in a header of our own, which no other site can send."""
    fails: dict[str, list[float]] = {}
    lock = threading.Lock()

    class H(BaseHTTPRequestHandler):
        server_version = "securax-exercise"
        sys_version = ""

        def log_message(self, *a):
            pass

        def _send(self, code: int, body: bytes, ctype: str = "application/json; charset=utf-8"):
            self.send_response(code)
            for k, v in {**HEADERS, "Content-Type": ctype, "Content-Length": str(len(body))}.items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def _json(self, code: int, obj):
            self._send(code, json.dumps(obj, default=str).encode())

        def _who(self) -> dict | None:
            if door:
                role = self.headers.get("X-Range-Role", "")
                return {"role": role, "team": game.teams[0] if role == "blue" else None} if role in ROLES else None
            ip = self.client_address[0]
            now = time.time()
            with lock:
                recent = [t for t in fails.get(ip, []) if now - t < 60]
                fails[ip] = recent
                if len(recent) >= FAIL_LIMIT:
                    raise Forbidden("too many wrong tokens from your address; wait a minute")
            tok = self.headers.get("Authorization", "").removeprefix("Bearer ").strip()
            who = game.auth(tok)
            if not who:
                with lock:
                    fails[ip].append(now)
            return who

        def _team(self, who: dict, q: dict) -> int:
            if who["role"] == "blue":
                return who["team"]
            t = q.get("team", [None])[0]
            return int(t) if t else game.teams[0]

        def _body(self) -> dict:
            n = int(self.headers.get("Content-Length") or 0)
            if n > MAX_BODY:
                raise ValueError("request too large")
            if self.headers.get("Content-Type", "").split(";")[0].strip() != "application/json":
                raise ValueError("send JSON")
            data = json.loads(self.rfile.read(n) or b"{}")
            if not isinstance(data, dict):
                raise ValueError("send a JSON object")
            return data

        def _need(self, who: dict, *roles: str):
            if who["role"] not in roles:
                raise Forbidden(f"your role ({who['role']}) cannot do that")

        def do_GET(self):
            u = urlparse(self.path)
            if u.path in STATIC:
                name, ctype = STATIC[u.path]
                return self._send(200, (WEB / name).read_bytes(), ctype)
            if not u.path.startswith("/api/"):
                return self._json(404, {"error": "not found"})
            if u.path == "/api/door":                       # how to sign in here; nothing about the exercise
                return self._json(200, {"door": door, **({"phase": game.phase()["name"]} if door else {})})
            if door and u.path == "/api/pace":              # one person at their own pace, or a team on a clock
                return self._json(200, {"solo": game.solo, "story": game.meta("story") or "network", "stories": played()})
            self._api("GET", u.path, parse_qs(u.query))

        def do_POST(self):
            nonlocal game
            u = urlparse(self.path)
            if door and u.path == "/api/again" and self.headers.get("X-Range-Role") == "white":
                try:                                           # the last one is over: a fresh practice exercise, and the old one stays on disk
                    b = self._body()
                    game = again(team=b.get("team") is True, story=str(b["story"]) if b.get("story") else None)
                    return self._json(200, {"ok": True})
                except (OSError, ValueError, KeyError) as e:
                    return self._json(400, {"error": str(e).strip("'\"")})
            self._api("POST", u.path, parse_qs(u.query))

        def _api(self, method: str, path: str, q: dict):
            try:
                who = self._who()
                if not who:
                    return self._json(401, {"error": "sign in with your exercise token"})
                self._json(200, self.route(method, path, q, who))
            except Forbidden as e:
                self._json(403, {"error": str(e)})
            except KeyError as e:
                self._json(404, {"error": str(e).strip("'\"")})
            except (ValueError, json.JSONDecodeError) as e:
                self._json(400, {"error": str(e)})

        def route(self, method: str, path: str, q: dict, who: dict):
            team = self._team(who, q)
            actor = who["role"] if who["role"] != "blue" else f"blue-{who['team']}" + (f":{who['player']}" if who.get("player") else "")
            if method == "GET":
                if path == "/api/me":
                    return {**who, "name": game.meta("name"), "teams": game.teams, "solo": game.solo, "live": game.live}
                if path == "/api/players":
                    self._need(who, "white")
                    return {"players": game.players(team)}
                if path == "/api/overview":
                    return {"name": game.meta("name"), "phase": game.phase(), "team": team, "teams": game.teams,
                            "totals": game.totals(team) if who["role"] != "red" else None}
                if path == "/api/targets":
                    t = game.targets(team)
                    return t if who["role"] != "red" else [{k: x[k] for k in ("host", "fqdn", "zone", "ip", "about")} for x in t]
                if path == "/api/news":
                    return game.news()
                if path == "/api/catalogue":
                    c = frameworks.load()
                    kinds = ("attack", "atlas") if who["role"] == "red" else frameworks.KINDS
                    return [frameworks.lookup(i, c) for k in kinds for i in sorted(c[k])]
                if path == "/api/rules":
                    r = game.rules(team)
                    return r if who["role"] != "red" else {"rules": r["rules"]}
                if who["role"] == "red":
                    if path == "/api/attacks":
                        return [a for a in game.attacks(team) if a["actor"] == "red" or a["source"] == "bot"]
                    raise Forbidden("the red team sees targets and its own reports only")
                if path == "/api/scorelog":
                    return game.scorelog(team)
                if path == "/api/timeline":
                    return game.timeline(team)
                if path == "/api/awareness":
                    return game.awareness(team)
                if path == "/api/step":
                    self._need(who, "blue")
                    return game.step(team)
                if path == "/api/tasks":
                    return game.tasks(team)
                if path == "/api/reports":
                    kind = q.get("kind", [None])[0]
                    pending = q.get("pending", ["0"])[0] == "1"
                    subs = game.submissions(None if who["role"] == "white" and q.get("all") else team, kind, pending)
                    if who["role"] == "blue":
                        for s in subs:
                            s.pop("red_reports", None)           # blue never sees the red team's claims
                    return subs
                if path == "/api/creds":
                    return game.creds(team)
                if path == "/api/plan":
                    return game.plan(team)
                if path == "/api/frameworks":
                    return frameworks.coverage(game, team)
                if path == "/api/progress":
                    return {"players": progress.players(game, team), "me": who.get("player")}
                if path == "/api/tracks":
                    return progress.tracks(game, team)
                if path == "/api/investigation":
                    self._need(who, "white")
                    return investigation.build(game, team)
                if path == "/api/attacks":
                    self._need(who, "white")
                    return game.attacks(team)
                if path == "/api/verify":
                    self._need(who, "white")
                    return {"problems": game.verify()}
                raise KeyError("no such page")
            b = self._body()
            m = re.fullmatch(r"/api/tasks/([\w.-]+)/(submit|hint|abandon|mark)", path)
            if m:
                self._need(who, "blue")
                tid, act = m.groups()
                if act == "submit":
                    return {"id": game.submit_task(team, actor, tid, str(b.get("answer", "")))}
                if act == "mark":
                    ticks = b.get("ticks") or []
                    if not isinstance(ticks, list) or not all(isinstance(i, int) for i in ticks):
                        raise ValueError("send the points you covered as numbers")
                    return game.self_mark(team, actor, tid, ticks)
                if act == "hint":
                    return {"hint": game.use_hint(team, actor, tid)}
                return {"points": game.abandon_task(team, actor, tid)}
            m = re.fullmatch(r"/api/plan/([\w.-]+)", path)
            if m:
                self._need(who, "blue")
                game.plan_mark(team, actor, m.group(1), str(b.get("status", "")), str(b.get("note", "")))
                return {"ok": True}
            if path == "/api/incident":
                self._need(who, "blue")
                return {"id": game.file_incident(team, actor, b)}
            if path == "/api/sitrep":
                self._need(who, "blue")
                return {"id": game.file_sitrep(team, actor, b)}
            if path == "/api/creds":
                self._need(who, "blue")
                return {"id": game.cred_change(team, actor, str(b.get("username", "")), str(b.get("system", "")), str(b.get("password", "")),
                                               str(b.get("reason", "")))}
            if path == "/api/restore":
                self._need(who, "blue")
                return {"points": game.restore(team, actor, str(b.get("host", "")), str(b.get("reason", "")))}
            if path == "/api/attack":
                self._need(who, "red", "white")
                return {"id": game.attack(team, actor, str(b.get("target", "")), str(b.get("objective", "")), str(b.get("evidence", "")),
                                          techniques=[str(x) for x in (b.get("techniques") or [])])}
            m = re.fullmatch(r"/api/judge/(\d+)", path)
            if m:
                self._need(who, "white")
                return {"points": game.judge(int(m.group(1)), actor, float(b.get("points", 0)), str(b.get("verdict", "")), str(b.get("feedback", "")))}
            if path == "/api/special":
                self._need(who, "white")
                game.special(team, actor, float(b.get("points", 0)), str(b.get("reason", "")))
                return {"ok": True}
            if path == "/api/start":
                self._need(who, "white")
                return {"started": game.start()}
            raise KeyError("no such action")

    return H


def serve(game: engine.Game, host: str = "127.0.0.1", port: int = 8097) -> ThreadingHTTPServer:
    srv = ThreadingHTTPServer((host, port), make_handler(game))
    srv.daemon_threads = True
    return srv


KEEP = 30                             # practice exercises kept on this machine


def _alone(g: engine.Game) -> engine.Game:
    """Through the owner's front door one person is every part: the exercise moves at their pace. One with a live practice network keeps its clock."""
    if not g.live and g.meta("solo") is None:
        g.set_meta("solo", "1")
    return g


def _games() -> list[engine.Game]:
    """The exercises on this machine, oldest first."""
    from . import __main__ as cli
    return [engine.Game(p.parent) for p in sorted(cli.HOME.glob("*/game.db"), key=lambda p: p.stat().st_mtime)] if cli.HOME.exists() else []


def played() -> list[dict]:
    """The attacks to choose from, each with how its last finished run went, and the one to try next: never played first, else the weakest."""
    last = {}
    for g in _games():
        if g.solo and g.phase()["name"] == "Finished":
            past = g.step(g.teams[0])["past"]
            last[g.meta("story") or "network"] = {"covered": sum(p["covered"] for p in past), "of": sum(p["of"] for p in past)}
        g.db.close()
    rows = [{**s, "last": last.get(s["id"])} for s in stories.STORIES]
    first = min(rows, key=lambda r: r["last"]["covered"] / (r["last"]["of"] or 1) if r["last"] else -1)
    return [{**r, "next": r is first} for r in rows]


def _room() -> None:
    """Practice runs are small but not free: past KEEP, the oldest one-person run is put away (moved, never erased). A team's exercise stays where it is."""
    games = _games()
    old = next((g for g in games if g.solo and not g.live), None) if len(games) >= KEEP else None
    for g in games:
        g.db.close()
    if len(games) < KEEP:
        return
    if not old:
        raise ValueError(f"This machine holds {KEEP} team exercises already. Remove an old one first.")
    away = old.dir.parent / "put-away"                               # its way back: move the folder up again
    away.mkdir(mode=0o700, exist_ok=True)
    for p in (old.dir, old.dir.parent / f"{old.dir.name}.tokens.txt"):
        if p.exists():
            shutil.move(str(p), str(away / p.name))


def again(team: bool = False, story: str | None = None) -> engine.Game:
    """A fresh exercise, the old one kept on disk. `team`: with a clock and a judge, for people playing together."""
    from . import __main__ as cli
    path = stories.path("network" if team or not story else story, cli.HOME)      # an unknown story is refused before anything is removed
    if story and not team:                                           # a story left halfway is carried on, never lost
        half = next((g for g in reversed(_games()) if g.solo and (g.meta("story") or "network") == story and g.meta("started") and g.phase()["name"] != "Finished"), None)
        if half:
            os.utime(half.dir / "game.db")
            return half
    _room()
    g = engine.Game(cli.create(str(path) if path else None, name=f"practice-{time.strftime('%H%M%S')}-{secrets.token_hex(4)}")[0])
    if team:
        g.set_meta("solo", "0")
    else:
        g.set_meta("story", story or "network")
    return _alone(g)


def door_game() -> engine.Game:
    """The exercise the front door shows: the newest on this machine, else the built-in practice one, made on first use."""
    from . import __main__ as cli
    games = sorted((p.parent for p in cli.HOME.glob("*/game.db")), key=lambda d: (d / "game.db").stat().st_mtime) if cli.HOME.exists() else []
    return _alone(engine.Game(games[-1] if games else cli.create(name="practice")[0]))
