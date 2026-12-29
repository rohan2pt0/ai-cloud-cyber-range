#!/usr/bin/env python3
"""Four delivery keys from git alone: how often we ship, how often a change needs a fix, how long a change takes and how fast a break is mended.

    python3 governance/delivery.py    ships a week, change-fail rate, lead time and time to restore, over the last 4 weeks

Reads `git log --first-parent main --format=%H%x09%at%x09%ct%x09%s`, falling back to HEAD when there is no main branch. A
merge is a commit whose subject ends with "(#<number>)". Ships a week = merges / 4. The change-fail rate is the share of
those merges whose subject starts with "Fix"/"Revert" (any case) or contains "hotfix". Lead time is the median hours from
a merge's author date to its commit date; time to restore is the median hours from a merge to the next fix of the same
scope word (the word before the colon).
"""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys
import time

MERGE_RE = re.compile(r"\(#\d+\)\s*$")
FIX_RE = re.compile(r"^(fix|revert)\b", re.IGNORECASE)
DAYS = 28
WEEKS = 4
DAY = 86400


def _log(cwd: pathlib.Path) -> list[tuple[str, int, int, str]] | None:
    """The first-parent log as (hash, author time, commit time, subject) rows, or None when git is missing or cannot
    read the history."""
    for ref in ("main", "HEAD"):
        try:
            run = subprocess.run(["git", "-C", str(cwd), "log", "--first-parent", ref,
                                  "--format=%H%x09%at%x09%ct%x09%s"],
                                 capture_output=True, text=True, timeout=20)
        except (OSError, subprocess.TimeoutExpired):
            return None
        if run.returncode == 0:
            break
    else:
        return None
    rows = []
    for line in run.stdout.splitlines():
        parts = line.split("\t", 3)
        if len(parts) != 4:
            continue
        try:
            rows.append((parts[0], int(parts[1]), int(parts[2]), parts[3]))
        except ValueError:
            continue
    return rows


def _median(values: list[float]) -> float | None:
    """The middle value, or None when there is nothing to take a middle of."""
    if not values:
        return None
    s = sorted(values)
    mid = len(s) // 2
    return s[mid] if len(s) % 2 else (s[mid - 1] + s[mid]) / 2


def _scope(subject: str) -> str | None:
    """The word before the colon in a subject (the part a fix names), or None when there is no colon."""
    if ":" not in subject:
        return None
    head = subject.split(":", 1)[0].strip()
    return head.split()[-1].lower() if head else None


def _lead_hours(merges: list[tuple[str, int, int, str]]) -> float | None:
    """The median hours from each merge's author date to its commit date."""
    return _median([(commit - author) / 3600 for _, author, commit, _ in merges])


def _restore_hours(merges: list[tuple[str, int, int, str]]) -> float | None:
    """The median hours from a merge to the next fix of the same scope word (the word before the colon)."""
    restores: list[float] = []
    ordered = sorted(merges, key=lambda r: r[2])
    for i, r in enumerate(ordered):
        scope = _scope(r[3])
        if scope is None:
            continue
        for later in ordered[i + 1:]:
            if FIX_RE.match(later[3]) and _scope(later[3]) == scope:
                restores.append((later[2] - r[2]) / 3600)
                break
    return _median(restores)


def compute(cwd: pathlib.Path | None = None, now: float | None = None) -> dict:
    now = now if now is not None else time.time()
    rows = _log(cwd or pathlib.Path.cwd())
    if rows is None:
        return {"merges": 0, "fixed": 0, "ships_per_week": 0.0, "change_fail_rate": 0.0, "git_ok": False,
                "lead_time_hours": None, "restore_hours": None}
    cut = now - DAYS * DAY
    merges = [r for r in rows if MERGE_RE.search(r[3]) and r[2] >= cut]
    ships = len(merges)
    fixed = sum(1 for r in merges if FIX_RE.match(r[3]) or "hotfix" in r[3].lower())
    return {"merges": ships, "fixed": fixed, "ships_per_week": ships / WEEKS,
            "change_fail_rate": fixed / ships if ships else 0.0, "git_ok": True,
            "lead_time_hours": _lead_hours(merges), "restore_hours": _restore_hours(merges)}


def main(argv: list[str] | None = None) -> int:
    d = compute()
    print(f"{d['ships_per_week']:g} ships a week (last 4 weeks)")
    print(f"{round(d['change_fail_rate'] * 100)}% of merges needed a fix")
    print(f"Lead time: {d['lead_time_hours']:g} hours (median, last 4 weeks)" if d["lead_time_hours"] is not None
          else "Lead time: not enough history yet.")
    print(f"Time to restore: {d['restore_hours']:g} hours (median, last 4 weeks)" if d["restore_hours"] is not None
          else "Time to restore: not enough history yet.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
