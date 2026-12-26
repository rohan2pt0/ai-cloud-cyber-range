"""all-green: one check that is green only when every other check on the commit is green.

GitHub can require named checks, but SecuRAX has many workflows with path filters, so most of them do not
run on a given PR and cannot be required by name. This script is the one check the ruleset requires
(queue dispatch-required-check, merge-without-claude): it waits until every other check run on the
commit has finished, then passes only if none failed. With it required, GitHub's own auto-merge can
merge a green PR without a Claude round, and a red one cannot reach main.

  python3 tools/all_green.py            # in Actions: GITHUB_REPOSITORY, GITHUB_TOKEN, ALL_GREEN_SHA
  python3 tools/all_green.py --self all-green --settle 180 --timeout 5400

  python3 tools/all_green.py --wait-only --timeout 780   # a waiter: it judges nothing, and says whether the others have finished

Waiting is billed on a private repository, so the waiting is done first by short jobs on GitHub's smallest runner (a third of the
price, 15 minutes at most each); the gate itself then looks for itself, from the start, and trusts nothing a waiter said.

Standard library only. Exit 0 green, 1 red, 2 timed out or could not read the checks. A waiter always exits 0.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.request

OK = {"success", "skipped", "neutral"}
WAITER = "wait "      # the waiters' own names start with this: the gate never waits for them, or counts them


def verdict(runs: list[dict], self_name: str) -> tuple[str, list[str]]:
    """Return ('wait' | 'green' | 'red', reasons) for the check runs of one commit, ignoring our own."""
    others = [r for r in runs if r.get("name") != self_name and not str(r.get("name")).startswith(WAITER)]
    pending = [r["name"] for r in others if r.get("status") != "completed"]
    if pending:
        return "wait", sorted(pending)
    bad = [f"{r['name']}: {r.get('conclusion')}" for r in others if r.get("conclusion") not in OK]
    if bad:
        return "red", sorted(bad)
    if not others:
        return "wait", ["no other check has started yet"]
    return "green", []


def fetch(repo: str, sha: str, token: str) -> list[dict]:
    runs, page = [], 1
    while True:
        req = urllib.request.Request(
            f"https://api.github.com/repos/{repo}/commits/{sha}/check-runs?per_page=100&page={page}",
            headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=30) as r:
            got = json.load(r).get("check_runs", [])
        runs += got
        if len(got) < 100:
            return runs
        page += 1


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    if "--wait-only" not in argv:
        return gate(argv)
    code = gate([x for x in argv if x != "--wait-only"])
    done = "no" if code == 2 else "yes"      # finished, green or red: the gate decides which
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
            f.write(f"done={done}\n")
    return 0


def gate(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--self", dest="self_name", default="all-green", help="this check's own name, ignored")
    ap.add_argument("--settle", type=int, default=180, help="seconds to wait before trusting the set of checks")
    ap.add_argument("--timeout", type=int, default=5400)
    ap.add_argument("--every", type=int, default=30)
    a = ap.parse_args(argv)
    repo, sha, token = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("ALL_GREEN_SHA"), os.environ.get("GITHUB_TOKEN")
    if not (repo and sha and token):
        print("all-green: needs GITHUB_REPOSITORY, ALL_GREEN_SHA and GITHUB_TOKEN (run it in Actions)")
        return 2
    start, last, errors = time.monotonic(), None, 0
    while time.monotonic() - start < a.timeout:
        try:
            runs = fetch(repo, sha, token)
            errors = 0
        except OSError as e:  # a blip on the API: retry, but not forever
            errors += 1
            print(f"all-green: could not read the checks ({e}); try {errors} of 5")
            if errors >= 5:
                return 2
            time.sleep(a.every)
            continue
        state, why = verdict(runs, a.self_name)
        seen = len(runs)
        if state == "red":
            print("all-green: RED, fix these first:\n  " + "\n  ".join(why))
            return 1
        # green counts only after the settle time and when no new check appeared since the last look
        if state == "green" and time.monotonic() - start >= a.settle and seen == last:
            print(f"all-green: GREEN ({len([r for r in runs if verdict([r], a.self_name)[0] == 'green'])} other checks finished, none failed)")
            return 0
        print(f"all-green: waiting ({', '.join(why[:6]) or 'settling'})")
        last = seen
        time.sleep(a.every)
    print("all-green: timed out waiting for the other checks")
    return 2


if __name__ == "__main__":
    sys.exit(main())
