"""Merge-when-green (tools/dispatcher.py green_merge_decision, flake_rerun_runs): a PR merges by itself only when every
gate holds, and a flake is re-run once. These are the rules the merge-green workflow trusts, so each one is pinned here."""
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("dispatcher", ROOT / "tools" / "dispatcher.py")
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

REPO = "rohan2pt0/ai-cloud-cyber-range"
BUDGET = json.loads((ROOT / "governance" / "budget.json").read_text())
QUEUE = {"items": []}


def pr(ref="claude/some-feature", fork=False, draft=False, labels=(), login="rohan2pt0"):
    return {"head": {"ref": ref, "sha": "abc123", "repo": {"full_name": "someone/fork" if fork else REPO}},
            "user": {"login": login}, "draft": draft, "labels": [{"name": n} for n in labels]}


def green_checks(names=("lint", "app-tests", "sandbox", "webkit")):
    return [{"id": i + 1, "name": n, "status": "completed", "conclusion": "success",
             "started_at": "2026-12-22T10:00:00Z"} for i, n in enumerate(names)]


def decide(p=None, checks=None, files=("guiding-map/ops.js",), strong=None):
    return d.green_merge_decision(p or pr(), checks if checks is not None else green_checks(), [], list(files), QUEUE,
                                  BUDGET, REPO, strong if strong is not None else [])


def test_a_human_pr_with_every_check_green_merges_itself():
    ok, why = decide()
    assert ok, why


def test_a_pr_touching_a_review_path_waits_for_claude():
    ok, why = decide(files=("governance/threat-models.json",))
    assert not ok and "Claude reviews" in why


def test_a_strong_path_from_the_router_also_waits_for_claude():
    ok, why = decide(files=("lifecycle/route.json",), strong=["lifecycle/route.json"])
    assert not ok and "Claude reviews" in why


def test_one_red_check_blocks_the_merge_and_says_which():
    checks = green_checks()
    checks[2]["conclusion"] = "failure"
    ok, why = decide(checks=checks)
    assert not ok and why == "red: sandbox"


def test_a_check_still_running_blocks_the_merge():
    checks = green_checks()
    checks[0]["status"] = "in_progress"
    checks[0]["conclusion"] = None
    ok, why = decide(checks=checks)
    assert not ok and "still running" in why


def test_too_few_checks_means_ci_has_not_started_and_blocks():
    ok, why = decide(checks=green_checks(("lint", "app-tests")))
    assert not ok and "CI has not started" in why


def test_a_draft_or_a_held_pr_never_merges():
    assert decide(p=pr(draft=True)) == (False, "draft")
    ok, why = decide(p=pr(labels=["hold"]))
    assert not ok and "held" in why


def test_a_fork_pr_never_merges_by_itself():
    ok, why = decide(p=pr(fork=True))
    assert not ok and why == "from a fork"


def test_a_sandbox_flake_points_at_its_run_for_one_re_run():
    checks = green_checks()
    checks[2].update(conclusion="failure",
                     details_url="https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/runs/51122172912/job/1")
    assert d.flake_rerun_runs(checks, BUDGET) == [51122172912]


def test_a_real_failure_that_is_not_a_flake_is_never_re_run():
    checks = green_checks()
    checks[1].update(conclusion="failure",
                     details_url="https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/runs/777/job/1")
    assert d.flake_rerun_runs(checks, BUDGET) == []


def test_the_dispatcher_bot_rules_still_apply_to_bot_branches():
    bot = pr(ref="autobuild/r1-x-1", login="github-actions[bot]")
    ok, why = d.merge_decision(bot, green_checks(), [], ["guiding-map/ops.js"], QUEUE, BUDGET, REPO, [])
    assert ok, why
    human = pr(ref="claude/x", login="rohan2pt0")
    ok, why = d.merge_decision(human, green_checks(), [], ["guiding-map/ops.js"], QUEUE, BUDGET, REPO, [])
    assert not ok and why == "not a dispatcher branch"


def test_the_green_policy_is_read_from_the_automerge_block_and_the_flake_list_is_present():
    assert "governance/threat-models.json" in BUDGET["automerge"]["review_paths"]
    assert BUDGET["green_merge"]["flake_checks"] == ["sandbox"]
