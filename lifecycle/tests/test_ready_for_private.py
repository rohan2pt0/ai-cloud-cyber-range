"""Lean builds on a private repository, where minutes are paid for (owner 2026-12-25), without a gate going missing: every check still
runs on every pull request, main keeps a weekly full run, and nothing at all changes while the repository is public."""
import pathlib
import re
import subprocess

import yaml

WF = pathlib.Path(__file__).resolve().parents[2] / ".github" / "workflows"
LEAN = "github.event_name != 'push' || github.event.repository.private != true"


def _load(name):
    w = yaml.safe_load((WF / name).read_text("utf-8"))
    return w, w.get("on", w.get(True))


def test_only_the_second_test_of_the_same_code_is_saved():
    for name in ("e2e.yml", "devsecops.yml"):
        w, on = _load(name)
        assert "pull_request" in on, "every pull request is still checked"
        for job, d in w["jobs"].items():
            if job in ("lint", "app-tests", "guiding-map", "sast-and-secrets", "iac-scan", "container-scan", "shard"):
                assert d["if"] == LEAN, (name, job)


def test_main_keeps_a_full_run_every_week():
    assert _load("devsecops.yml")[1]["schedule"], "all the checks, weekly"
    e2e = (WF / "e2e.yml").read_text("utf-8")
    assert '!= 7 ]' in e2e and ".private)\" = true" in e2e, "the whole sandbox, Sundays, only thinned out when private"


def test_the_apps_tests_are_skipped_only_when_no_file_they_read_changed():
    text = (WF / "devsecops.yml").read_text("utf-8")
    pat = re.search(r"grep -qvE '([^']+)'", text)[1]
    steps = _load("devsecops.yml")[0]["jobs"]["guiding-map"]["steps"]
    need = next(s for s in steps if s.get("id") == "need")
    assert need["if"] == "github.event_name == 'pull_request' && github.event.repository.private == true"
    assert all(s.get("if") == "steps.need.outputs.app != 'no'" for s in steps[steps.index(need) + 1:])

    def outside(files):      # what the step asks: is there a file that is NOT on the harmless list?
        return subprocess.run(["grep", "-qvE", pat], input="\n".join(files), text=True, check=False).returncode == 0
    assert not outside(["infra/a.tf", "README.md", "changes/x.md", ".github/workflows/e2e.yml"])
    for f in ("guiding-map/ops.js", "docs/a.md", "website/404.html",   # test306 reads these two
               "governance/visual_budget.json", "apps/estate-sync/main.py", "features.json", "lifecycle/x.py", "tools/a.py", "brand.env"):
        assert outside(["infra/a.tf", f]), f
