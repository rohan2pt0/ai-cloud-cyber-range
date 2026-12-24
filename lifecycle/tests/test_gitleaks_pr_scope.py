"""On a branch (a pull request, or the run autobuild and the dispatcher start by hand on their branch) the secret scan reads
only the commits that branch adds to its base, never the whole history of every branch: old fake keys in test files made
every bot PR red. On main the scan is the gitleaks action, unbounded, as before."""
import pathlib

import yaml

WORKFLOW = pathlib.Path(__file__).resolve().parents[2] / ".github" / "workflows" / "devsecops.yml"
STEPS = yaml.safe_load(WORKFLOW.read_text("utf-8"))["jobs"]["sast-and-secrets"]["steps"]


def test_branch_scan_is_limited_to_the_branch_own_commits():
    [step] = [s for s in STEPS if 'gitleaks" git ' in s.get("run", "")]
    assert step["if"] == "github.ref != 'refs/heads/main'"
    assert step["env"]["BASE_REF"] == "${{ github.base_ref || 'main' }}"
    assert '--log-opts="--no-merges origin/${BASE_REF}..HEAD"' in step["run"]
    assert "--exit-code=2" in step["run"] and "continue-on-error" not in step


def test_main_keeps_the_full_scan():
    [step] = [s for s in STEPS if s.get("uses", "").startswith("gitleaks/gitleaks-action@")]
    assert step["if"] == "github.ref == 'refs/heads/main'"
    assert set(step["env"]) == {"GITHUB_TOKEN"} and "with" not in step and "continue-on-error" not in step
    assert STEPS[0]["with"]["fetch-depth"] == 0
