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


def test_a_private_repository_still_publishes_the_live_app():
    """GitHub Pages is refused to a private repository on the free plan; that must never stop the Cloudflare deploy after it."""
    jobs = yaml.safe_load((WF / "docs.yml").read_text("utf-8"))["jobs"]
    steps = jobs["build"]["steps"]
    pages = [s for s in steps if "configure-pages" in s.get("uses", "") or "upload-pages-artifact" in s.get("uses", "") or "ghpages" in s.get("run", "")]
    assert len(pages) == 3 and all(s["if"] == "steps.pages.outputs.go == 'yes'" for s in pages)
    ask = next(s for s in steps if s.get("id") == "pages")
    assert ".private" in ask["run"] and '= false ]' in ask["run"], "only a clear 'not private' asks GitHub for pages"
    assert jobs["publish"]["if"] == "needs.build.outputs.pages == 'yes'"
    deploy = next(i for i, s in enumerate(steps) if "pages deploy website" in str(s.get("with", {})))
    assert "'yes'" in steps[deploy]["if"] and "steps.cf" in steps[deploy]["if"], "the live app does not depend on GitHub's hosting"
    check = steps[deploy + 1]
    assert check["name"] == "The live app is this build" and "exit 1" in check["run"]
    assert check["continue-on-error"] == "${{ steps.pages.outputs.go == 'yes' }}", "a failed publish shows when Cloudflare is the only host"


def test_scan_uploads_a_private_repository_is_refused_never_block_a_pull_request():
    """GitHub's Security tab takes scan results from a private repository only with a paid add-on (found 2026-12-26): the upload would
    have turned every pull request red. The scans still run, and their findings are kept with the run instead."""
    for path in WF.glob("*.yml"):
        for name, job in (yaml.safe_load(path.read_text("utf-8")).get("jobs") or {}).items():
            for i, s in enumerate(job.get("steps") or []):
                if "upload-sarif" not in s.get("uses", ""):
                    continue
                if path.name == "scorecard.yml":
                    assert s["if"] == "steps.open.outputs.go == 'yes'"
                    continue
                assert s["if"] == "always() && github.event.repository.private != true", (path.name, name)
                kept = job["steps"][i + 1]
                assert "upload-artifact" in kept["uses"] and kept["with"]["path"] == s["with"]["sarif_file"], (path.name, name)


def test_a_private_repository_never_ends_up_with_half_a_release():
    """Approving a release while private would have pushed the tag, then failed at the signature (found 2026-12-26)."""
    for name, job in (("release-tag.yml", "tag"), ("release.yml", "verify")):
        first = yaml.safe_load((WF / name).read_text("utf-8"))["jobs"][job]["steps"][0]
        assert ".private" in first["run"] and "exit 1" in first["run"], name
        assert "Nothing was tagged or published" in first["run"], "it says what happened"


def test_the_small_frequent_runs_rest_when_private_and_never_while_public():
    """A run every ten minutes and one every hour are each billed as whole minutes: alone they would spend twice the month's allowance."""
    for name, jobs, lean in (("merge-green.yml", ["merge"], "7 3,9,15 * * *"), ("dispatch.yml", ["health", "act", "rung0"], "47 4 * * *")):
        w, on = _load(name)
        assert lean in [c["cron"] for c in on["schedule"]] and len(on["schedule"]) == 2, name
        for j in jobs:
            cond = w["jobs"][j]["if"]
            assert "github.event.repository.private != true || " in cond and f"github.event.schedule == '{lean}'" in cond, (name, j)
            assert "github.event_name == 'workflow_dispatch'" in cond, "a build that just ended still starts the next one"
    ios = _load("store-apps.yml")
    assert "github.event.repository.private != true" in ios[0]["jobs"]["ios"]["if"] and ios[1]["schedule"], "the Mac build stays monthly"
