#!/usr/bin/env python3
"""Run failed jobs once more when an outage, not the code, stopped them (.github/workflows/retry-outage.yml, doc 131).

Every failed job's log must read as "infra" to lifecycle/forge.py: an outage in it and nothing that points at the code. One job in doubt
and nothing is retried. The all-green gate that went red with it is asked again too, so a green pull request merges without anyone.
"""
from __future__ import annotations

import os
import pathlib
import re
import subprocess
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from lifecycle import forge  # noqa: E402


def gh(*a: str) -> str:
    r = subprocess.run(["gh", "api", *a], capture_output=True, text=True, check=False)
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return r.stdout


def log(ask, path: str) -> str:
    """A job's log. Newer gh refuses text with colour codes unless told (it stopped this job on 2026-12-25); older gh lacks the flag."""
    try:
        return ask(path, "--allow-escape-sequences")
    except RuntimeError as e:
        if "unknown flag" not in str(e):
            raise
        return ask(path)


def outage(logs: dict[str, str]) -> bool:
    return bool(logs) and all(forge.classify(t)["verdict"] == "infra" for t in logs.values())


def main(ask=gh, sleep=time.sleep) -> int:
    repo, run, sha = os.environ["GITHUB_REPOSITORY"], os.environ["RUN_ID"], os.environ["HEAD_SHA"]
    if not (run.isdigit() and re.fullmatch(r"[0-9a-f]{40}", sha)):
        print("Not a run this can read.")
        return 1
    base = f"repos/{repo}/actions"
    jobs = [x.split("\t") for x in ask(f"{base}/runs/{run}/jobs?per_page=100", "-q", '.jobs[]|select(.conclusion=="failure")|[.id,.name]|@tsv').splitlines()]
    logs = {name: log(ask, f"{base}/jobs/{i}/logs") for i, name in jobs}
    if not outage(logs):
        print("Not an outage (or not only one): " + (", ".join(logs) or "no failed job") + ". It stays red for a person.")
        return 0
    ask("-X", "POST", f"{base}/runs/{run}/rerun-failed-jobs")
    print("An outage stopped " + ", ".join(logs) + ": asked once more.")
    sleep(20)
    for g in ask(f"{base}/workflows/all-green.yml/runs?head_sha={sha}&per_page=5", "-q", '.workflow_runs[]|select(.conclusion=="failure" and .run_attempt==1)|.id').split():
        ask("-X", "POST", f"{base}/runs/{g}/rerun-failed-jobs")
        print("The merge gate looks again too.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
