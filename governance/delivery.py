#!/usr/bin/env python3
"""How often do we ship, how long a change takes and how fast a break is mended? The delivery keys, from git and the pulls.

    python3 governance/delivery.py                 ships a week and change-fail rate, over the last 4 weeks
    python3 governance/delivery.py --pulls P.json   the same, plus lead time and time to restore from the pull requests

Reads `git log --first-parent main --format=%H%x09%ct%x09%s`, falling back to HEAD when there is no main branch. A merge
is a commit whose subject ends with "(#<number>)". Ships a week = merges / 4. The change-fail rate is the share of those
merges whose subject starts with "Fix"/"Revert" (any case) or contains "hotfix". Lead time (the median open-to-merge of
the pulls) and time to restore (a Fix/Revert pull's own open-to-merge) come from a JSON file of pull requests, each with
created_at, merged_at and title: never from git's own dates, because GitHub makes the author and commit dates equal on a
squash merge, so they always give 0. With no such file, both read "not enough history yet".
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import statistics
import subprocess
import sys
import time

MERGE_RE = re.compile(r"\(#\d+\)\s*$")
FIX_RE = re.compile(r"^(fix|revert)\b", re.IGNORECASE)
DAYS = 28
WEEKS = 4
DAY = 86400
NOT_ENOUGH = "not enough history yet"


def _log(cwd: pathlib.Path) -> list[tuple[str, int, str]] | None:
    """The first-parent log as (hash, time, subject) rows, or None when git is missing or cannot read the history."""
    for ref in ("main", "HEAD"):
        try:
            run = subprocess.run(["git", "-C", str(cwd), "log", "--first-parent", ref, "--format=%H%x09%ct%x09%s"],
                                 capture_output=True, text=True, timeout=20)
        except (OSError, subprocess.TimeoutExpired):
            return None
        if run.returncode == 0:
            break
    else:
        return None
    rows = []
    for line in run.stdout.splitlines():
        parts = line.split("\t", 2)
        if len(parts) != 3:
            continue
        try:
            rows.append((parts[0], int(parts[1]), parts[2]))
        except ValueError:
            continue
    return rows


def _when(value) -> dt.datetime | None:
    """An ISO time as an aware UTC datetime, or None when it is missing or bad. GitHub writes "...Z"; a bare time with no
    zone is read as UTC, so two times always subtract safely and the window is the same on any machine."""
    try:
        when = dt.datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return None
    return when if when.tzinfo else when.replace(tzinfo=dt.timezone.utc)


def _open_hours(pull: dict) -> float | None:
    """A pull's own open-to-merge time in hours, from its created_at and merged_at. None when either is missing or bad."""
    created, merged = _when(pull.get("created_at")), _when(pull.get("merged_at"))
    if created is None or merged is None:
        return None
    return (merged - created).total_seconds() / 3600


def _pull_fields(lead: float | None, restore: float | None) -> dict:
    """The two pull-key readings, each a plain hours figure or "not enough history yet", never a false 0."""
    return {"lead_time_hours": lead, "restore_hours": restore,
            "lead_time": f"{lead:g} hours" if lead is not None else NOT_ENOUGH,
            "restore": f"{restore:g} hours" if restore is not None else NOT_ENOUGH}


def _pull_metrics(pulls: list[dict] | None, now: float) -> dict:
    """Lead time (median open-to-merge of the pulls merged in the last 4 weeks) and time to restore (a Fix/Revert pull's
    own open-to-merge). Both read "not enough history yet" when there are no such pulls, never a false 0."""
    cut = now - DAYS * DAY
    in_window = [p for p in (pulls or []) if isinstance(p, dict)
                 and (m := _when(p.get("merged_at"))) and m.timestamp() >= cut]
    leads = [h for h in (_open_hours(p) for p in in_window) if h is not None]
    fixes = [h for h in (_open_hours(p) for p in in_window if FIX_RE.match(str(p.get("title", "")))) if h is not None]
    return _pull_fields(statistics.median(leads) if leads else None, statistics.median(fixes) if fixes else None)


# What a merge can break. The rest (a copy, a note, a translation) failing says nothing about the change.
CHECKS = {"devsecops", "e2e-sandbox", "webkit", "lifecycle-genome", "docs"}


def run_metrics(runs: list[dict] | None, now: float) -> dict:
    """From the checks that ran on main after each merge: the share of merges after which one was red, and the median time from
    the first red to the next green of that same check. A title rarely says "Fix", so counting titles read 0% for ever."""
    cut, shas, red, mended = now - DAYS * DAY, set(), set(), []
    rows = [(w, r) for r in runs or [] if isinstance(r, dict) and r.get("name") in CHECKS
            and r.get("conclusion") in ("success", "failure") and (w := _when(r.get("created_at"))) and w.timestamp() >= cut]
    broke: dict[str, dt.datetime] = {}
    for when, r in sorted(rows, key=lambda x: x[0]):
        shas.add(r.get("head_sha"))
        if r["conclusion"] == "failure":
            red.add(r.get("head_sha"))
            broke.setdefault(r["name"], when)
        elif r["name"] in broke:
            mended.append((when - broke.pop(r["name"])).total_seconds() / 3600)
    return {"checked": len(shas), "red_rate": len(red) / len(shas) if shas else None,
            "mend_hours": statistics.median(mended) if mended else None, "still_red": sorted(broke)}


def _hours(h: float) -> str:
    return f"{round(h * 60)} minutes" if h < 2 else f"{h:.1f} hours"


def compute(cwd: pathlib.Path | None = None, now: float | None = None, pulls: list[dict] | None = None) -> dict:
    now = now if now is not None else time.time()
    keys = _pull_metrics(pulls, now)
    rows = _log(cwd or pathlib.Path.cwd())
    if rows is None:
        return {"merges": 0, "fixed": 0, "ships_per_week": 0.0, "change_fail_rate": 0.0, "git_ok": False, **keys}
    cut = now - DAYS * DAY
    merges = [r for r in rows if MERGE_RE.search(r[2]) and r[1] >= cut]
    ships = len(merges)
    fixed = sum(1 for r in merges if FIX_RE.match(r[2]) or "hotfix" in r[2].lower())
    return {"merges": ships, "fixed": fixed, "ships_per_week": ships / WEEKS,
            "change_fail_rate": fixed / ships if ships else 0.0, "git_ok": True, **keys}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="delivery", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pulls", help="a JSON file of pull requests (created_at, merged_at, title) for lead time and restore")
    ap.add_argument("--runs", help="a JSON file of the checks on main (name, conclusion, created_at, head_sha) for red merges and mending")
    a = ap.parse_args(argv)
    pulls = None
    if a.pulls:
        try:
            pulls = json.loads(pathlib.Path(a.pulls).read_text("utf-8"))
        except (OSError, ValueError):
            pulls = None
    d = compute(pulls=pulls)
    print(f"{d['ships_per_week']:g} ships a week (last 4 weeks)")
    if a.runs:
        try:
            m = run_metrics(json.loads(pathlib.Path(a.runs).read_text("utf-8")), time.time())
        except (OSError, ValueError):
            m = run_metrics(None, time.time())
        print(f"{round(m['red_rate'] * 100)}% of {m['checked']} merges turned a check red" if m["checked"] else f"Red merges: {NOT_ENOUGH}")
        print(f"Lead time: {_hours(d['lead_time_hours']) if d['lead_time_hours'] is not None else NOT_ENOUGH}")
        print(f"Back to green in: {_hours(m['mend_hours']) if m['mend_hours'] is not None else NOT_ENOUGH}")
        if m["still_red"]:
            print("Still red now: " + ", ".join(m["still_red"]))
        return 0
    print(f"{round(d['change_fail_rate'] * 100)}% of merges needed a fix")
    print(f"Lead time: {d['lead_time']}")
    print(f"Time to restore: {d['restore']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
