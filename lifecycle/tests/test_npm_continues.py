"""npm test must run every listed Life OS test, even after one fails (queue npm-test-continues).

The real package.json script runs here on a throwaway copy of the runner with fake test files: the first two listed
fail, and every later one, the India-clock group at the end included, must still run.
"""
import json
import pathlib
import re
import shutil
import subprocess

import pytest

GM = pathlib.Path(__file__).resolve().parent.parent.parent / "guiding-map"

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node is needed to run the Life OS runner")


def test_every_listed_file_still_runs_after_two_failures(tmp_path):
    script = json.loads((GM / "package.json").read_text("utf-8"))["scripts"]["test"]
    names = [n for n in re.findall(r"[\w-]+", script) if (GM / "tests" / f"{n}.js").is_file() and n != "run"]
    tests = tmp_path / "tests"
    tests.mkdir()
    shutil.copy(GM / "tests" / "run.js", tests / "run.js")
    for n in names:
        (tests / f"{n}.js").write_text(
            'require("fs").appendFileSync(__dirname + "/ran.txt", '
            f'"{n} " + (process.env.TZ || "-") + "\\n");\n', "utf-8")
    for n in names[:2]:
        (tests / f"{n}.js").write_text("process.exit(1);\n", "utf-8")

    r = subprocess.run(script, shell=True, cwd=tmp_path, capture_output=True, text=True, timeout=300,
                       env={**__import__("os").environ, "TZ": "UTC"})

    ran = dict(line.split() for line in (tests / "ran.txt").read_text("utf-8").splitlines())
    assert sorted(ran) == sorted(names[2:]), f"never ran: {sorted(set(names[2:]) - set(ran))}"
    assert r.returncode != 0
    assert f"{names[0]}: exit code 1" in r.stderr and f"{names[1]}: exit code 1" in r.stderr
    assert ran["test317"] == "Asia/Kolkata" and ran[names[2]] == "UTC"
