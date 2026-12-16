"""npm test in guiding-map must go red when any Life OS test fails (queue npm-test-silent-fails, 2026-12-16).

The suite runs through guiding-map/tests/run.js. These tests drive that same runner on throwaway fake tests in a
temporary folder (no network, no browser, nothing left behind) and check that package.json sends every test through it.
"""
import json
import pathlib
import re
import shutil
import subprocess

import pytest

REPO = pathlib.Path(__file__).resolve().parent.parent.parent
GM = REPO / "guiding-map"
RUNNER = GM / "tests" / "run.js"

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node is needed to run the Life OS runner")


def run(tmp_path, tests: dict[str, str], names: list[str]) -> subprocess.CompletedProcess:
    d = tmp_path / "tests"
    d.mkdir()
    shutil.copy(RUNNER, d / "run.js")
    for name, body in tests.items():
        (d / f"{name}.js").write_text(body, "utf-8")
    return subprocess.run(["node", str(d / "run.js"), *names], cwd=tmp_path, capture_output=True, text=True, timeout=60)


PASS = 'console.log("fake pass: 3 passed, 0 failed"); process.exit(0);\n'


def test_a_passing_fake_test_exits_zero(tmp_path):
    r = run(tmp_path, {"test9001": PASS}, ["test9001"])
    assert r.returncode == 0, r.stdout + r.stderr
    assert "all 1 test files passed" in r.stdout


def test_a_failing_fake_test_exits_non_zero(tmp_path):
    r = run(tmp_path, {"test9001": 'console.log("fake fail: 2 passed, 1 failed"); process.exit(1);\n'}, ["test9001"])
    assert r.returncode != 0
    assert "test9001: exit code 1" in r.stderr


def test_a_printed_failure_with_exit_zero_is_still_red(tmp_path):
    r = run(tmp_path, {"test9001": 'console.log("fake: 4 passed, 2 failed"); process.exit(0);\n'}, ["test9001"])
    assert r.returncode != 0
    assert "2 failed" in r.stderr


def test_a_missing_test_file_is_red(tmp_path):
    r = run(tmp_path, {"test9001": PASS}, ["test9001", "test9002"])
    assert r.returncode != 0
    assert "no such test file: tests/test9002.js" in r.stderr


def test_one_failure_does_not_hide_a_later_one(tmp_path):
    bad = 'process.exit(3);\n'
    r = run(tmp_path, {"test9001": bad, "test9002": PASS, "test9003": 'throw new Error("boom");\n'}, ["test9001", "test9002", "test9003"])
    assert r.returncode != 0
    assert "2 of 3 test files FAILED" in r.stderr and "test9001" in r.stderr and "test9003" in r.stderr


def test_npm_test_sends_every_life_os_test_through_the_runner():
    script = json.loads((GM / "package.json").read_text("utf-8"))["scripts"]["test"]
    steps = [s.strip() for s in script.split("&&")]
    listed: list[str] = []
    for s in steps:
        m = re.fullmatch(r"(?:TZ=[\w/]+ )?node tests/run\.js((?: [\w-]+)+)", s)
        assert m, f"every npm test step goes through tests/run.js, so a failure cannot be lost: {s[:120]!r}"
        listed += m.group(1).split()
    files = sorted(p.stem for p in (GM / "tests").glob("*.js") if re.fullmatch(r"test\w*|kit\d+|[a-z]+\d*_\d+", p.stem))
    assert sorted(set(listed)) == sorted(listed), "a test is listed twice"
    assert not sorted(set(files) - set(listed)), f"Life OS tests npm never runs: {sorted(set(files) - set(listed))}"
    assert not sorted(set(listed) - set(files)), f"listed but no such file: {sorted(set(listed) - set(files))}"
