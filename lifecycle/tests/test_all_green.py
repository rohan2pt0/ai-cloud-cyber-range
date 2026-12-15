"""all-green: the one required check is green only when every other check finished and none failed."""
import importlib.util
import pathlib

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("all_green", ROOT / "tools/all_green.py")
ag = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ag)


def run(name, status="completed", conclusion="success"):
    return {"name": name, "status": status, "conclusion": conclusion}


def test_waits_while_another_check_runs():
    state, why = ag.verdict([run("all-green", "in_progress", None), run("tests", "in_progress", None)], "all-green")
    assert state == "wait" and why == ["tests"]


def test_ignores_its_own_pending_run():
    assert ag.verdict([run("all-green", "in_progress", None), run("tests")], "all-green")[0] == "green"


def test_red_on_any_failure_cancel_or_timeout():
    for bad in ("failure", "cancelled", "timed_out", "action_required"):
        state, why = ag.verdict([run("tests"), run("sandbox", conclusion=bad)], "all-green")
        assert state == "red" and why == [f"sandbox: {bad}"]


def test_skipped_and_neutral_count_as_green():
    assert ag.verdict([run("a", conclusion="skipped"), run("b", conclusion="neutral"), run("c")], "all-green")[0] == "green"


def test_nothing_else_started_is_not_green():
    assert ag.verdict([run("all-green", "in_progress", None)], "all-green")[0] == "wait"


def test_missing_environment_is_not_green(monkeypatch):
    for k in ("GITHUB_REPOSITORY", "ALL_GREEN_SHA", "GITHUB_TOKEN"):
        monkeypatch.delenv(k, raising=False)
    assert ag.main([]) == 2


def test_workflow_runs_on_every_pr_with_read_only_checks():
    wf = yaml.safe_load((ROOT / ".github/workflows/all-green.yml").read_text())
    on = wf.get("on", wf.get(True))
    assert "pull_request" in on and not (on["pull_request"] or {}).get("paths")
    assert wf["permissions"] == {"checks": "read", "contents": "read"}
    job = wf["jobs"]["all-green"]
    assert any("tools/all_green.py --self all-green" in (s.get("run") or "") for s in job["steps"])
