"""The Life OS suite runs in parts side by side (2026-12-29: one line of 437 files took 80 minutes on a slow machine and three tests ran out of time).
Splitting must never lose a test: every name is in exactly one part, CI runs every part, and a wrong part is an error, not a green."""
import json
import os
import pathlib
import subprocess

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "guiding-map" / "tests" / "run.js"


def _job():
    return yaml.safe_load((ROOT / ".github" / "workflows" / "devsecops.yml").read_text("utf-8"))["jobs"]["guiding-map"]


def _parts(names, n):
    js = f"const r=require({json.dumps(str(RUN))});const a={json.dumps(names)};console.log(JSON.stringify([...Array({n}).keys()].map(i=>r.part(a,(i+1)+'/{n}'))))"
    return json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)


def test_every_test_is_in_exactly_one_part():
    names = json.loads((ROOT / "guiding-map" / "package.json").read_text("utf-8"))["scripts"]["test"].split("tests/run.js", 1)[1].split()
    assert len(names) > 400
    n = len(_job()["strategy"]["matrix"]["part"])
    got = _parts(names, n)
    assert sorted(x for p in got for x in p) == sorted(names)
    assert max(map(len, got)) - min(map(len, got)) <= 1


def test_ci_runs_every_part_and_one_red_part_does_not_stop_the_others():
    job = _job()
    part = job["strategy"]["matrix"]["part"]
    assert part == list(range(1, len(part) + 1)) and job["strategy"]["fail-fast"] is False
    step = [s for s in job["steps"] if s.get("run") == "npm test"]
    assert len(step) == 1 and step[0]["env"]["SX_PART"] == "${{ matrix.part }}/%d" % len(part)
    assert job["name"].endswith("/%d)" % len(part)) and "continue-on-error" not in str(job)


def test_a_wrong_or_empty_part_is_red():
    for bad in ("5/4", "0/4", "two", "4", "9/9"):
        r = subprocess.run(["node", str(RUN), "test"], capture_output=True, text=True, env={**os.environ, "SX_PART": bad}, timeout=30)
        assert r.returncode == 2 and "run.js:" in r.stderr, bad
