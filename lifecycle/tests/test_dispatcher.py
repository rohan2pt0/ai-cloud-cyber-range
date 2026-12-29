"""The dispatcher (tools/dispatcher.py, doc 140): order, the cheapest rung, escalation, budgets, one build in flight, and merging."""
import datetime as dt
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("dispatcher", ROOT / "tools" / "dispatcher.py")
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

TODAY = dt.date(2026, 12, 3)
BUDGET = json.loads((ROOT / "governance" / "budget.json").read_text())
GOOD_BRIEF = "Make the backlog calmer. Test: governance/tests/test_backlog.py must fail first and pass after. Change governance/backlog.py."


def cheap(task):
    return {"tier": "strong" if "crypto" in task else "local"}


def ok_brief(task):
    return [] if "Test:" in task else ["it names no test file"]


def item(iid, rre=(2, 2, 2), due="2027-01-30", **kw):
    return {"id": iid, "ask": iid, "next": "", "due": due, "state": "open", "rre": list(rre), "brief": GOOD_BRIEF, **kw}


def plan(items, **state):
    return d.plan({"items": items}, BUDGET, {"runs": [], "prs": [], "health": None, **state}, TODAY, decide=cheap,
                  brief_problems=ok_brief)


def run(iid, rung, conclusion="failure", status="completed", provider="gocode", day="2026-12-03"):
    return {"id": hash((iid, rung, conclusion, status, day)) & 0xFFFF, "display_title": d.run_name(iid, rung, provider),
            "status": status, "conclusion": conclusion if status == "completed" else None, "created_at": day + "T01:00:00Z"}


def test_score_and_order_hard_gates_first_then_score_then_due():
    assert d.score(item("a", (4, 4, 2)), TODAY) == 8.0
    assert d.score(item("late", (2, 2, 2), due="2026-11-01"), TODAY) == 4.0          # overdue doubles
    assert d.score(item("soon", (2, 2, 2), due="2026-12-06"), TODAY) == 3.0          # due within a week: x1.5
    items = [item("big", (5, 5, 1)), item("gated", (1, 1, 5), gate="security"), item("mid", (3, 3, 1)),
             item("owner", (5, 5, 1), needs="owner"), item("shut", (5, 5, 1), state="done")]
    assert [i["id"] for i in d.rank(items, TODAY, BUDGET)] == ["gated", "big", "mid"]


def test_cheapest_capable_rung():
    assert d.base_rung({"id": "x", "run": "features-sync"}, cheap) == 0
    assert d.base_rung(item("x"), cheap) == 1
    p = plan([item("x")])
    assert p["builds"][0]["rung"] == 1 and p["builds"][0]["provider"] == "gocode"


def test_strong_tier_is_never_sent_to_rung_1():
    for it in (item("s", tier="strong"), item("g", gate="security"), item("c", ask="rotate the crypto keys")):
        assert d.base_rung(it, cheap) == 2
    p = plan([item("c", ask="rotate the crypto keys")])
    assert p["builds"][0]["rung"] == 2


def test_escalation_only_after_two_red_tries():
    assert d.climb(1, {1: 1}) == (1, "starts at rung 1")
    assert d.climb(1, {1: 2})[0] == 2
    assert d.climb(1, {1: 2, 2: 2})[0] == 3
    p = plan([item("x")], runs=[run("x", 1)])
    assert p["builds"][0]["rung"] == 1                       # one red try: same rung again
    p = plan([item("x")], runs=[run("x", 1), run("x", 1, day="2026-12-02")])
    assert p["builds"][0]["rung"] == 2
    p = plan([item("x")], runs=[run("x", 1), run("x", 1, day="2026-12-02"), run("x", 2), run("x", 2, day="2026-12-01")])
    assert not p["builds"] and p["claude"][0]["item"] == "x" and p["claude"][0]["rung"] == 3


def test_cancelled_runs_are_not_red_tries():
    p = plan([item("x")], runs=[run("x", 1, "cancelled"), run("x", 1, "cancelled", day="2026-12-02")])
    assert p["builds"][0]["rung"] == 1


def test_budget_exhausted_falls_to_next_provider_then_rung_0():
    caps = BUDGET["provider_daily_runs"]
    used = [run(f"o{i}", 1, "success", provider="gocode") for i in range(caps["gocode"])]
    p = plan([item("x")], runs=used)
    assert p["builds"][0]["provider"] == "openrouter"
    p = plan([item("x")], health={"gocode": True, "openrouter": False, "gemini": True}, runs=used)
    assert p["builds"][0]["provider"] == "gemini"
    p = plan([item("x")], health={"gocode": False, "openrouter": False, "gemini": False})
    assert not p["builds"] and p["held"] and p["rung0"]       # every provider out: hold the build, rung 0 still runs


def test_deepseek_is_a_last_paid_fallback_with_its_own_cap():
    out = {"gocode": False, "openrouter": False, "gemini": False, "deepseek": True}
    assert d.pick_provider(1, BUDGET, out, {})[0] == "deepseek"
    assert d.pick_provider(1, BUDGET, out, {"deepseek": BUDGET["provider_daily_runs"]["deepseek"]})[0] is None
    for rung in BUDGET["rung_providers"].values():
        for provider in rung:
            assert provider in BUDGET["provider_daily_runs"]


def test_monthly_dollar_cap_stops_a_paid_provider():
    assert BUDGET["provider_monthly_usd"] == {"gemini": 20, "deepseek": 5, "openrouter": 10}
    assert BUDGET["cost_per_run_usd"] == {"gemini": 1.0, "deepseek": 0.1, "openrouter": 0.5}
    runs = ([run(f"p{i}", 1, "success", provider="gemini", day="2026-11-30") for i in range(5)]
            + [run(f"m{i}", 1, "success", provider="gemini", day="2026-12-01") for i in range(10)]
            + [run(f"n{i}", 1, "success", provider="gemini", day="2026-12-02") for i in range(10)])
    assert d.provider_month_use(runs, TODAY) == {"gemini": 20}
    out = {"gocode": False, "openrouter": False, "gemini": True, "deepseek": False}
    prov, why = d.pick_provider(1, BUDGET, out, {}, month_used={"gemini": 20})
    assert prov is None and "gemini at its monthly cap (20 USD)" in why
    # the plan passes this month's use: 20 gemini builds earlier this month, none today
    p = plan([item("x")], runs=runs, health=out)
    assert not p["builds"] and "monthly cap" in p["held"][0]["why"]
    # a provider with no monthly cap is unchanged (gocode is a flat plan)
    assert "gocode" not in BUDGET["provider_monthly_usd"]
    assert d.pick_provider(1, BUDGET, {"gocode": True}, {}, month_used={"gocode": 1000})[0] == "gocode"
    # the daily cap still applies first
    out2 = {"gocode": False, "openrouter": False, "gemini": True, "deepseek": False}
    _, why2 = d.pick_provider(1, BUDGET, out2, {"gemini": BUDGET["provider_daily_runs"]["gemini"]},
                              month_used={"gemini": 20})
    assert "daily cap" in why2 and "monthly cap" not in why2


def test_more_builds_than_the_cap_never_run_at_once(monkeypatch):
    monkeypatch.setitem(BUDGET, "in_flight_builds", 3)                   # full mode (owner 2026-12-04): three at once
    p = plan([item("a"), item("b"), item("c"), item("d")])
    assert len(p["builds"]) == 3
    p = plan([item("a"), item("b"), item("c")], runs=[run("other", 1, status="in_progress")])
    assert len(p["builds"]) == 2


def test_never_two_builds_in_flight(monkeypatch):
    monkeypatch.setitem(BUDGET, "in_flight_builds", 1)                   # the cap of one, as the logic is written for any cap
    p = plan([item("a"), item("b")])
    assert len(p["builds"]) == 1
    p = plan([item("a"), item("b")], runs=[run("other", 1, status="in_progress")])
    assert p["builds"] == []
    p = plan([item("a")], runs=[run("manual", 1, status="queued")])       # a run started by hand counts too
    assert p["builds"] == []
    busy = run("a", 1, status="in_progress")
    p = plan([item("a")], runs=[busy], freed=busy["id"])                  # the run that called us is ending: its slot is free
    assert p["builds"] == []                                              # ...but the same item is not built twice


def test_open_pr_cap_and_items_in_review_are_skipped():
    prs = [{"head": {"ref": f"autobuild/r1-p{i}-{i}"}} for i in range(BUDGET["open_pr_cap"])]
    assert plan([item("x")], prs=prs)["builds"] == []
    p = plan([item("x"), item("y", (1, 1, 5))], prs=[{"head": {"ref": "autobuild/r1-x-99"}}])
    assert p["builds"][0]["item"] == "y"
    assert plan([item("x")], merged={"x": 1})["builds"] == []


def test_item_without_a_brief_waits_for_one_and_claude_list_shrinks_when_over_share():
    items = [dict(item(f"n{i}"), brief="") for i in range(8)]
    p = plan(items, claude_share=0.7)
    assert not p["builds"] and len(p["needs_brief"]) == 8 and len(p["claude_list"]) == BUDGET["claude_items_when_over"]
    assert len(plan(items, claude_share=0.1)["claude_list"]) == BUDGET["claude_items"]


def test_history_and_branch_names_round_trip():
    assert d.branch_item("autobuild/r2-gitlab-token-renewal-1234") == ("gitlab-token-renewal", 2)
    assert d.branch_item("dispatch/r0-sync-77") == ("sync", 0)
    assert d.branch_item("autobuild/some-old-slug") is None
    log = "Merge pull request #9 from o/autobuild/r1-a-1\nMerge pull request #8 from o/dispatch/r0-sync-2\nMerge pull request #7 from o/phone\n"
    assert d.merged_items(log) == {"a": 1, "sync": 0}
    assert d.week_by_rung(log)["rung 3 or owner"] == 1 and d.week_by_rung(log)["rung 1"] == 1


def _pr(ref="autobuild/r1-a-1", login="github-actions[bot]", repo="o/r"):
    return {"number": 5, "head": {"ref": ref, "sha": "abc", "repo": {"full_name": repo}}, "user": {"login": login}, "labels": []}


def _checks(*conclusions):
    return [{"id": i, "name": f"c{i}", "status": "completed", "conclusion": c} for i, c in enumerate(conclusions)]


def test_merge_only_when_every_rule_holds():
    q = {"items": [{"id": "a"}, {"id": "sec", "gate": "security"}]}
    green = _checks("success", "success", "skipped", "neutral") + [{"id": 9, "name": "Trivy", "status": "queued"}]
    ok = d.merge_decision(_pr(), green, [], ["governance/backlog.py"], q, BUDGET, "o/r", [])
    assert ok[0], ok
    assert not d.merge_decision(_pr(), _checks("success", "failure", "success", "success"), [], ["x.py"], q, BUDGET, "o/r", [])[0]
    assert not d.merge_decision(_pr(), _checks("success"), [], ["x.py"], q, BUDGET, "o/r", [])[0]            # CI not started
    assert not d.merge_decision(_pr(login="someone"), green, [], ["x.py"], q, BUDGET, "o/r", [])[0]
    assert not d.merge_decision(_pr(repo="fork/r"), green, [], ["x.py"], q, BUDGET, "o/r", [])[0]
    assert not d.merge_decision(_pr("feature/x"), green, [], ["x.py"], q, BUDGET, "o/r", [])[0]
    assert not d.merge_decision(_pr("autobuild/r2-sec-3"), green, [], ["x.py"], q, BUDGET, "o/r", [])[0]       # security-gated
    for f in (".github/workflows/dispatch.yml", "tools/dispatcher.py", "governance/queue.json"):
        assert "Claude reviews" in d.merge_decision(_pr(), green, [], [f], q, BUDGET, "o/r", [])[1]
    assert not d.merge_decision(_pr(), green, [], ["governance/crypto.py"], q, BUDGET, "o/r", ["governance/crypto.py"])[0]
    rerun = _checks("failure", "success", "success", "success") + [{"id": 20, "name": "c0", "status": "completed",
                                                                   "conclusion": "success", "started_at": "z"}]
    assert d.merge_decision(_pr(), rerun, [], ["x.py"], q, BUDGET, "o/r", [])[0]                              # a green re-run wins


class FakeGH:
    def __init__(self, runs):
        self.repo, self.calls, self._runs = "o/r", [], runs

    def prs(self):
        return []

    def runs(self):
        return self._runs

    def call(self, method, path, body=None):
        self.calls.append((method, path, body))
        self._runs = self._runs + [run(body["inputs"]["item"], 1, status="queued")]
        return {}


def test_act_dispatches_once_and_waits_until_the_run_is_listed(monkeypatch):
    monkeypatch.setitem(BUDGET, "in_flight_builds", 1)
    gh = FakeGH([])
    p = plan([item("a"), item("b")])
    done = d.act(gh, p, {"items": []}, BUDGET, say=lambda *_: None, wait=lambda *_: None)
    assert done["dispatched"] == ["a"] and len(gh.calls) == 1
    assert gh.calls[0][2]["inputs"] == {"task": GOOD_BRIEF, "item": "a", "rung": "1", "provider": "gocode"}


def test_workflows_are_wired():
    dw = (ROOT / ".github" / "workflows" / "dispatch.yml").read_text()
    assert "cancel-in-progress: false" in dw and "workflow_run" in dw and "cron:" in dw
    ab = (ROOT / ".github" / "workflows" / "autobuild.yml").read_text()
    assert "run-name: \"autobuild · ${{ inputs.item || 'manual' }}" in ab and "dispatch.yml" in ab
    assert d.RUN_NAME.match(d.run_name("a-b.c", 2, "gemini")).groupdict() == {"item": "a-b.c", "rung": "2", "provider": "gemini"}


def test_workflow_contexts_are_allowed_where_used():
    """GitHub refuses a workflow that reads the runner context in a job-level env (it parsed fine as YAML; 2026-12-03)."""
    import re
    for wf in ("dispatch.yml", "autobuild.yml"):
        lines = (ROOT / ".github" / "workflows" / wf).read_text().splitlines()
        for i, line in enumerate(lines):
            if re.match(r"^    env:\s*$", line):                      # a job-level env block
                for body in lines[i + 1:]:
                    if not body.startswith("      "):
                        break
                    assert "runner." not in body, f"{wf}: {body.strip()}"



def test_items_wait_until_what_they_build_on_is_on_main(tmp_path):
    from tools import dispatcher as d
    (tmp_path / "a.js").write_text("window.gmTicket = {}", encoding="utf-8")
    assert d.deps_met({"after_main": [["a.js", "WINDOW.GMTICKET ="]]}, tmp_path)
    assert not d.deps_met({"after_main": [["a.js", "gmTicketKey"]]}, tmp_path)
    assert not d.deps_met({"after_main": [["missing.js", "x"]]}, tmp_path)
    assert not d.deps_met({"after_main": [["a.js"]]}, tmp_path)          # malformed: waits
    assert d.deps_met({}, tmp_path)


def test_the_monthly_cap_counts_every_run_of_the_month(monkeypatch):
    """2026-12-29: 111 builds in a month, but only the last 100 were read, so the money cap counted too few."""
    now = dt.datetime.now(dt.timezone.utc)
    this, old = f"{now:%Y-%m-01}T00:00:00Z", "2020-01-31T00:00:00Z"
    pages = {1: [{"created_at": this}] * 100, 2: [{"created_at": this}] * 11 + [{"created_at": old}] * 89, 3: [{"created_at": old}] * 100}
    asked = []
    gh = d.GitHub("fake/repo", "fake")
    monkeypatch.setattr(gh, "get", lambda path: asked.append(path) or {"workflow_runs": pages[int(path.rsplit("page=", 1)[1])]})
    assert sum(r["created_at"] == this for r in gh.runs()) == 111 and len(asked) == 2      # and it stops at last month
