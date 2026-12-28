#!/usr/bin/env python3
"""Does every commit of a change carry its author's sign-off (the Developer Certificate of Origin)? Reads GitHub's list of commits from standard
input, prints what is missing and how to add it. Used by .github/workflows/sign-off.yml; standard library only."""
from __future__ import annotations

import json
import re
import sys

LINE = re.compile(r"^Signed-off-by: .+ <([^<>\s]+@[^<>\s]+)>\s*$", re.M | re.I)


def missing(commits: list[dict]) -> list[str]:
    """The commits without a sign-off by their own author. A merge commit adds nothing of its own."""
    out = []
    for c in commits:
        if len(c.get("parents", [])) > 1:
            continue
        doc = c.get("commit", {})
        mail = str((doc.get("author") or {}).get("email", "")).lower()
        if not mail or mail not in {m.lower() for m in LINE.findall(str(doc.get("message", "")))}:
            out.append(str(c.get("sha", ""))[:8] + " " + str(doc.get("message", "")).split("\n")[0][:70])
    return out


def main() -> int:
    pages = json.load(sys.stdin)
    commits = [c for p in pages for c in (p if isinstance(p, list) else [p])]
    bad = missing(commits)
    if not commits or bad:
        print("These commits do not say that they are yours to give:" if commits else "No commit to read.")
        print("\n".join("  " + b for b in bad))
        print("Add the line to each with:  git rebase --signoff origin/main  then push again. What it means: CONTRIBUTING.md")
        return 1
    print(f"Every one of the {len(commits)} commits is signed off by its author.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
