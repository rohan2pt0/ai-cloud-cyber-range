#!/usr/bin/env python3
"""Every ask of a session, in order, so none is lost when a new one arrives (owner 2026-12-29: "whatever asks im sending are getting cut").

    python3 tools/asks_check.py [--since 2026-12-29T01:00] [--file SESSION.jsonl] [--long]

It reads this machine's own record of the session, prints each different thing the person wrote, and leaves out what the machine wrote. Run it before a
session ends or is handed over: each line must be done, or stand in governance/queue.json. Nothing is written and nothing is sent; what a person wrote is
private, so the list is never committed.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

NOT_THEIRS = re.compile(r"^(<task-notification|\[SYSTEM|This session is being continued|<command|\[Request interrupted|Tool loaded|<local-command|\[Image|<wake|<agent-|Caveat)")


def _texts(d: dict) -> list[str]:
    if d.get("type") == "user" and not d.get("isMeta") and not d.get("isCompactSummary"):
        c = (d.get("message") or {}).get("content")
        return [c] if isinstance(c, str) else [x.get("text", "") for x in c or [] if isinstance(x, dict) and x.get("type") == "text"]
    a = d.get("attachment") or d
    if a.get("type") in ("queued_command", "queue-operation"):          # typed while the machine was working: the kind most easily missed
        z = a.get("prompt") or a.get("content") or ""
        return [z if isinstance(z, str) else " ".join(q.get("text", "") for q in z if isinstance(q, dict))]
    return []


def asks(lines, since: str = "") -> list[tuple[str, str]]:
    out, seen = [], set()
    for line in lines:
        try:
            d = json.loads(line)
        except ValueError:
            continue
        for t in _texts(d) if isinstance(d, dict) else []:
            t = re.sub(r"<system-reminder>.*?</system-reminder>", "", t, flags=re.S).strip()
            key = re.sub(r"\W+", "", t.lower())[:160]
            if not key or key in seen or NOT_THEIRS.match(t) or "<task-notification>" in t:
                continue
            seen.add(key)
            if d.get("timestamp", "") >= since:
                out.append((d.get("timestamp", "")[:16], t))
    return out


def newest() -> pathlib.Path | None:
    found = sorted((pathlib.Path.home() / ".claude" / "projects").glob("*/*.jsonl"), key=lambda p: p.stat().st_mtime)
    return found[-1] if found else None


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--since", default="")
    p.add_argument("--file")
    p.add_argument("--long", action="store_true")
    a = p.parse_args(argv)
    f = pathlib.Path(a.file) if a.file else newest()
    if not f or not f.is_file():
        print("No session record on this machine.")
        return 1
    with f.open(encoding="utf-8", errors="replace") as fh:
        rows = asks(fh, a.since)
    for i, (at, t) in enumerate(rows, 1):
        print(f"{i}. {at}  {re.sub(chr(10) + '+', ' / ', t)[:None if a.long else 200]}")
    print(f"\n{len(rows)} asks. Each one is done, or it stands in governance/queue.json with a date.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
