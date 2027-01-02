#!/usr/bin/env python3
"""The lessons of the 100 largest companies, in the order a life is built (protect, floor, steady, grow, reach, legacy, stronger),
for one person, a team or a group of companies; and a daily quiet watch of official feeds, so a new trend is not missed.

  giants                         the seven steps, for you and your family
  giants --level team|group      the same steps for a team, or for a group of companies
  giants for "TASK"              the one or two lessons that fit a piece of work (builders get this in their brief)
  giants watch [--send]          read the official feeds; --send: at most one message in seven days, and only when there is news
  giants trends [--days N]       what several sources are writing about now, and where the 100 companies went wrong lately

The watch keeps titles and links only, in the private vault, for 400 days. It reads nothing to an AI and changes nothing: a person decides."""
from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "governance"))
import regwatch  # noqa: E402

STACK = ROOT / "governance" / "giants-stack.json"
HUNDRED = ROOT / "governance" / "giants-100.json"
FEEDS = ROOT / "governance" / "giants-feeds.json"
STATE = ROOT / "vault" / "giants-watch.json"
KEEP_DAYS, QUIET_DAYS, MOST, SOURCES = 400, 7, 3, 3
# the words a piece of work uses, by the step they belong to
TOUCHES = {
    "protect": r"auth|login|sign.?in|secret|password|passkey|key|encrypt|privacy|permission|token|attack|leak|safety",
    "floor": r"backup|restore|spare|fallback|single point|supplier|depend|review|approv|outage|resilien|second",
    "steady": r"release|deploy|rollout|ship|update|report|status|progress|number|claim",
    "grow": r"price|pricing|billing|subscri|cancel|target|metric|growth|streak|notification",
    "reach": r"feedback|redesign|rename|remove|language|licen[cs]e|partner|new edition",
    "legacy": r"export|hand.?over|will\b|legacy|continu|shut.?down|offboard",
    "stronger": r"incident|postmortem|drill|lesson|failure|broke|retry",
}


def load(path: pathlib.Path) -> dict:
    return json.loads(path.read_text("utf-8"))


def story(name: str) -> dict:
    return next(c for c in load(HUNDRED)["companies"] if c["name"] == name)


def show(level: str = "person") -> str:
    d = load(STACK)
    out = [f"# What the 100 largest companies teach: {d['levels'][level].lower()}", "", "Start at the top. A step counts only on the ones above it.", ""]
    for n, s in enumerate(d["steps"], 1):
        out += [f"## {n}. {s['name']}", s["lesson"], f"- Ask: {s[level]['ask']}", f"- Do:  {s[level]['do']}", f"- From: {', '.join(s['stories'])}", ""]
    return "\n".join(out)


def for_task(task: str, top: int = 2) -> list[str]:
    """The lessons whose step the task touches. Lower steps first: protection is never outvoted by growth."""
    hit = [s for s in load(STACK)["steps"] if re.search(r"\b(?:" + TOUCHES[s["id"]] + ")", task, re.I)]
    return [f"{s['name']}: {s['lesson']} Held in {', '.join(s['held'])}" for s in hit[:top]]


def company(title: str, names: dict, hundred: list[str]) -> str:
    for n in hundred:
        if re.search(r"(?<![\w-])(?:" + (names.get(n) or re.escape(n)) + r")(?![\w-])", title):
            return n
    return ""


def first(title: str, table: dict, pick=lambda v: v) -> str:
    return next((k for k, v in table.items() if re.search(pick(v), title, re.I)), "")


def tag(item: dict, feed: dict, cfg: dict, hundred: list[str]) -> dict | None:
    """What the title is about, by fixed rules and never by an AI. None: not for us, and not kept."""
    if feed["role"] == "practice":
        t = first(item["title"], cfg["topics"], lambda v: v["match"])
        return {**item, "topic": t} if t else None
    who = company(item["title"], cfg["names"], hundred)
    return {**item, "company": who, "kind": first(item["title"], cfg["kinds"]) or "unsorted"} if who else None


class SameHost(urllib.request.HTTPRedirectHandler):
    """A feed may move within its own site over https, and nowhere else."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        to, was = urllib.parse.urlparse(newurl), urllib.parse.urlparse(req.full_url)
        if to.scheme != "https" or to.hostname != was.hostname:
            raise ValueError("the feed sent us to another site: refused")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def read(url: str) -> bytes:
    """One feed, under a generic name: unlike the regulator watch, it never says whose site is asking."""
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (SecuRAX feed reader)"})
    with urllib.request.build_opener(SameHost).open(req, timeout=30) as r:
        return r.read(regwatch.MAX_BYTES + 1)


def fetch(cfg: dict, state: dict, getter=read, today: str | None = None) -> tuple[list[dict], list[str]]:
    today = today or dt.date.today().isoformat()
    hundred, new, errors = [c["name"] for c in load(HUNDRED)["companies"]], [], []
    for feed in cfg["feeds"]:
        try:
            kept = [t for t in (tag(i, feed, cfg, hundred) for i in regwatch.parse_feed(getter(feed["url"]), feed)) if t and t["link"]]
            new += regwatch.merge(state, feed, kept, today)
            state.setdefault("last_ok", {})[feed["id"]] = today
        except Exception as e:                                          # one broken feed must not hide the others
            errors.append(f"{feed['id']}: {type(e).__name__}: {regwatch.clean(str(e), 120)}")
    old = (dt.date.fromisoformat(today) - dt.timedelta(days=KEEP_DAYS)).isoformat()
    state["items"] = {k: v for k, v in state.get("items", {}).items() if v["first_seen"] >= old}
    state["last_fetch"] = today
    return new, errors


def trends(state: dict, cfg: dict, days: int = 30, today: str | None = None) -> dict:
    """A topic is a trend when at least three different sources wrote about it in the window: one loud company is not a trend."""
    now = dt.date.fromisoformat(today) if today else dt.date.today()
    since = (now - dt.timedelta(days=days)).isoformat()
    items = [i for i in state.get("items", {}).values() if (i.get("published") or i["first_seen"]) >= since]
    topics = []
    for t, v in cfg["topics"].items():
        its = sorted((i for i in items if i.get("topic") == t), key=lambda i: i.get("published") or i["first_seen"], reverse=True)
        who = sorted({i["regulator"] for i in its})
        if len(who) >= SOURCES:
            topics.append({"id": t, "say": v["say"], "sources": who, "count": len(its), "link": its[0]["link"], "held": v["held"]})
    return {"topics": sorted(topics, key=lambda x: (-len(x["sources"]), -x["count"], x["id"])),
            "failures": sorted((i for i in items if i.get("company")), key=lambda i: i.get("published") or i["first_seen"], reverse=True)}


def step_of(kind: str) -> str:
    return next((s["name"] for s in load(STACK)["steps"] if kind in s["kinds"]), "Not sorted yet: read it")


def message(state: dict, cfg: dict, today: str) -> tuple[str, list[str]]:
    """At most three lines, and only what was not told before. A failure first: it costs more to miss."""
    told, t, lines, ids = set(state.get("told", {})), trends(state, cfg, today=today), [], []
    for i in t["failures"]:
        k = regwatch.key(i["feed"], i)
        if k not in told and not i.get("baseline"):
            lines.append(f"{i['company']}: {i['title']} ({step_of(i['kind'])})\n{i['link']}")
            ids.append(k)
    for x in t["topics"]:
        k = f"topic:{x['id']}"
        if k not in told:
            lines.append(f"Trend: {x['say']}. {len(x['sources'])} sources this month. Ours to check: {x['held'][0]}\n{x['link']}")
            ids.append(k)
    return "\n\n".join(lines[:MOST]), ids[:MOST]


def weekly(state: dict, cfg: dict, deliver, today: str | None = None) -> str:
    """One message in seven days at most. A topic may be told again after 90 days; a failure is told once."""
    today = today or dt.date.today().isoformat()
    now = dt.date.fromisoformat(today)
    state["told"] = {k: d for k, d in state.get("told", {}).items() if (now - dt.date.fromisoformat(d)).days < (90 if k.startswith("topic:") else KEEP_DAYS)}
    if state.get("sent") and (now - dt.date.fromisoformat(state["sent"])).days < QUIET_DAYS:
        return "quiet: already told this week"
    text, ids = message(state, cfg, today)
    if not text:
        return "nothing new worth a message"
    if deliver(text, "What the largest companies teach this week") == 2:   # 1 means kept by notify and sent later: telling it again would repeat it
        return "not delivered: will try again tomorrow"
    state["sent"] = today
    state["told"].update(dict.fromkeys(ids, today))
    return f"told {len(ids)}"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="securax giants", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--level", choices=("person", "team", "group"), default="person")
    sub = ap.add_subparsers(dest="cmd")
    sub.add_parser("for").add_argument("task", nargs="+")
    sub.add_parser("watch").add_argument("--send", action="store_true")
    sub.add_parser("trends").add_argument("--days", type=int, default=30)
    a = ap.parse_args(argv)
    if a.cmd == "for":
        print("\n".join(f"- {x}" for x in for_task(" ".join(a.task))) or "No lesson of theirs fits this work closely.")
        return 0
    if not a.cmd:
        print(show(a.level))
        return 0
    cfg, state = load(FEEDS), regwatch.load_state(STATE)
    if a.cmd == "trends":
        t = trends(state, cfg, a.days)
        if not state.get("last_fetch"):
            print("Nothing read yet. Run: ./securax giants watch")
            return 0
        print(f"# Last {a.days} days, read up to {state['last_fetch']}\n\n## Several sources are writing about")
        print("\n".join(f"- {x['say']} ({', '.join(x['sources'])}). Ours to check: {', '.join(x['held'])}\n  {x['link']}" for x in t["topics"]) or "- nothing that three sources share")
        print("\n## Where the 100 went wrong")
        print("\n".join(f"- {i.get('published') or i['first_seen']} {i['company']}: {i['title']} ({step_of(i['kind'])})\n  {i['link']}" for i in t["failures"]) or "- nothing seen")
        return 0
    new, errors = fetch(cfg, state)
    said = weekly(state, cfg, regwatch._deliver) if a.send else ""
    regwatch.save_state(state, STATE)
    print(f"Read {len(cfg['feeds']) - len(errors)} of {len(cfg['feeds'])} feeds, {len(new)} new." + (f" {said}" if said else ""))
    for e in errors:
        print(f"  could not read {e}", file=sys.stderr)
    silent = regwatch.gone_quiet(cfg, state)
    regwatch.save_state(state, STATE)
    if silent:                                                            # one bad morning is weather; three days is a source we no longer hear
        print(f"no answer for three days or more from: {', '.join(silent)}. Find another official address in governance/giants-feeds.json")
    return 1 if silent or len(errors) * 2 > len(cfg["feeds"]) else 0


if __name__ == "__main__":
    sys.exit(main())
