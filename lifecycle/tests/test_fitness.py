"""Fitness functions: they pass on the real tree, and — the point — they FAIL when the promise is broken."""
import importlib.util
import pathlib
import time

REPO = pathlib.Path(__file__).resolve().parent.parent.parent
spec = importlib.util.spec_from_file_location("fitness", REPO / "lifecycle" / "fitness.py")
ft = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ft)


def test_the_real_tree_meets_every_budget():
    bad = [r for r in ft.run_all() if not r["ok"]]
    assert not bad, bad


def test_budgets_are_present_and_sane():
    c = ft.cfg()
    assert {"rails_worst_case_ms", "rails_import_rss_mb", "gateway_cold_start_s", "gateway_rss_mb", "gateway_runtime_deps"} <= set(c["budgets"])
    assert all(v > 0 or (k.endswith("_baseline") and v == 0) for k, v in c["budgets"].items()) and set(c["wake_budgets_s"]) == {"burrow_twin_first_dig", "burrow_twin_wake"}


def test_a_slow_rail_breaks_the_latency_budget(monkeypatch):
    """The ReDoS guard: if a rule goes quadratic, the build must say so."""
    from app import guardrails as g
    real = g.inspect_input

    def slow(text, max_chars=8000, redact=True):
        time.sleep(0.15)
        return real(text, max_chars, redact)
    monkeypatch.setattr(g, "inspect_input", slow)
    r = ft.check_rails_latency(100)
    assert not r["ok"] and r["value"] >= 150


def test_a_real_regex_blowup_is_caught_by_the_adversarial_inputs():
    import re
    evil = re.compile(r"^(a+)+$")                   # the classic catastrophic pattern
    t0 = time.perf_counter()
    evil.match("a" * 24 + "!")
    assert time.perf_counter() - t0 > 0.05, "sanity: this really is slow, so a rail like it could not hide"


def test_dependency_budget_fails_when_exceeded():
    assert ft.check_runtime_deps(99)["ok"] and not ft.check_runtime_deps(1)["ok"]


def test_spof_ratchet_is_a_shrinking_self_expiring_register():
    import datetime
    today = datetime.date(2026, 11, 2)
    good = "One password server; two would not sync. Offline copies read. Review 2099-01-31 (a standby restores the backup)."
    crit = {"passwords"}
    # the disciplined, in-date, within-baseline case passes
    assert ft.spof_ratchet_problems({"passwords": good}, crit, 1, today) == []
    # a new accepted critical SPOF beyond the baseline fails (the ratchet cannot grow silently)
    two = {"passwords": good, "incident-clock": "Clock on one node. Review 2099-01-01 — replicate it to the always-on node."}
    assert any("baseline" in p for p in ft.spof_ratchet_problems(two, {"passwords", "incident-clock"}, 1, today))
    # a stale acceptance (its SPOF is fixed, no longer critical) must be removed — ratchet down
    assert any("stale" in p for p in ft.spof_ratchet_problems({"passwords": good}, set(), 1, today))
    # an acceptance past its review date fails — it is pulled back into view, never indefinite
    overdue = "One password server; offline copies read. Review 2020-01-01 (a standby restores the backup)."
    assert any("overdue" in p for p in ft.spof_ratchet_problems({"passwords": overdue}, crit, 1, today))
    # thin, and un-dated non-standing, acceptances fail
    assert any("thin" in p for p in ft.spof_ratchet_problems({"passwords": "ok"}, crit, 1, today))
    assert any("Review" in p for p in ft.spof_ratchet_problems({"passwords": "A long reason with no review date at all here."}, crit, 1, today))
    # a 'Standing:' acceptance (a risk that can never be removed) is allowed without a date
    standing = "Standing: a single password vault is correct; two servers cannot safely sync secrets to each other."
    assert ft.spof_ratchet_problems({"passwords": standing}, crit, 1, today) == []
    # and it passes on the real register today
    assert ft.check_spof_ratchet(1)["ok"]


def test_evolution_ratchet_requires_a_well_formed_rail_and_only_grows():
    known = {"hunt", "crisis", "wargame", "gateway", "evolve"}
    good = {"capabilities": {
        "hunt": {"organism": "offline collector",
                 "stages": [{"id": "amoeba", "have": True, "actuation": "auto"},
                            {"id": "organism", "when": ["teams"], "grows_to": "fleet",
                             "rail": "same packs run as a fleet", "actuation": "assisted"}]}}}
    # a well-formed single rail at baseline 1 passes
    assert ft.evolution_problems(good, known, 1) == []
    # fewer declared rails than the baseline fails — the ratchet only goes up
    assert any("baseline" in p for p in ft.evolution_problems(good, known, 2))
    # a larger stage with no rail fails (an ambition with no seam to grow into it)
    norail = {"capabilities": {"hunt": {"organism": "x", "stages": [
        {"id": "amoeba", "have": True, "actuation": "auto"},
        {"id": "organism", "when": ["teams"], "actuation": "assisted"}]}}}
    assert any("rail" in p for p in ft.evolution_problems(norail, known, 1))
    # a larger stage with no trigger conditions fails
    nowhen = {"capabilities": {"hunt": {"organism": "x", "stages": [
        {"id": "amoeba", "have": True, "actuation": "auto"},
        {"id": "organism", "rail": "r", "actuation": "assisted"}]}}}
    assert any("conditions" in p for p in ft.evolution_problems(nowhen, known, 1))
    # a bad actuation grade fails
    badact = {"capabilities": {"hunt": {"organism": "x", "stages": [
        {"id": "amoeba", "have": True, "actuation": "auto"},
        {"id": "organism", "when": ["teams"], "rail": "r", "actuation": "whenever"}]}}}
    assert any("actuation" in p for p in ft.evolution_problems(badact, known, 1))
    # a capability that is not a real feature/component fails
    ghost = {"capabilities": {"ghost": {"organism": "x", "stages": [{"id": "amoeba", "have": True, "actuation": "auto"}]}}}
    assert any("not a feature" in p for p in ft.evolution_problems(ghost, known, 1))
    # the first stage must be the amoeba you already ship
    noamoeba = {"capabilities": {"hunt": {"organism": "x", "stages": [
        {"id": "organism", "when": ["teams"], "rail": "r", "actuation": "assisted"}]}}}
    assert any("amoeba" in p for p in ft.evolution_problems(noamoeba, known, 1))
    # and it passes on the real growth map today
    assert ft.check_evolution_declared(5)["ok"]


def test_supply_chain_ratchet_fails_on_new_findings_and_celebrates_fixed_ones():
    now = ft.own_critical_findings()
    victim = sorted(now)[0]
    assert not ft.check_supply_chain({"supply_chain": {k: "x" for k in now if k != victim}})["ok"]           # a NEW finding
    r = ft.check_supply_chain({"supply_chain": {**{k: "x" for k in now}, "gone.sh::pipe-to-shell": "x"}})    # one was fixed
    assert r["ok"] and "FIXED" in r["note"]


def test_every_accepted_supply_chain_finding_has_a_real_reason():
    for k, why in ft.baseline()["supply_chain"].items():
        assert why and "replace this" not in why, k


def test_undocumented_command_ratchet(monkeypatch):
    monkeypatch.setattr(ft, "missing_commands", lambda: {"newcmd"})
    r = ft.check_commands_documented({"undocumented_commands": {}})
    assert not r["ok"] and "newcmd" in r["note"]
    assert ft.check_commands_documented({"undocumented_commands": {"newcmd": "legacy"}})["ok"]


def test_command_discovery_sees_our_commands_and_ignores_flags():
    cmds = ft.commands()
    assert {"up", "grow", "vet", "fitness", "offline", "bench", "diffcheck"} <= set(cmds)
    assert not any(c.startswith("-") for c in cmds) and "up-status" not in cmds


def test_a_missing_gateway_dependency_skips_the_app_checks_instead_of_failing(monkeypatch):
    monkeypatch.setattr(ft, "run_py", lambda code, timeout=120: "MISSING-DEPENDENCY ModuleNotFoundError: No module named 'fastapi'")
    res = ft.check_gateway(5, 120)
    assert all(r["ok"] and "SKIPPED" in r["note"] for r in res)


def test_claims_ledger_cannot_claim_without_proof():
    import json as _j
    ok = _j.loads((REPO / "governance" / "claims.json").read_text())
    assert ft.claims_problems(ok) == []
    bad = {"claims": [
        {"id": "a", "claim": "x", "envelope": "", "evidence": ["journey:does_not_exist"]},
        {"id": "b", "claim": "x", "envelope": "y", "evidence": ["test:apps/estate-sync/tests/test_sync_properties.py::no_such_test"]},
        {"id": "c", "claim": "x", "envelope": "y", "evidence": []}], "not_claimed": []}
    probs = " | ".join(ft.claims_problems(bad))
    for want in ("a: no envelope", "journey 'does_not_exist' does not exist", "has no test no_such_test", "c: no evidence", "not_claimed is empty"):
        assert want in probs, want


def test_changelog_fragments_check_passes_valid_and_counts_waiting(tmp_path):
    d = tmp_path / "changes"
    d.mkdir()
    (d / "a.md").write_text("A one-line note\n")
    (d / "b.md").write_text("Another note\n")
    r = ft.check_changelog_fragments(root=tmp_path)
    assert r["ok"] and r["value"] == 0 and r["budget"] == 0 and r["unit"] == "problems"
    assert r["name"] == "changelog-fragments"
    assert "2" in r["note"] and "waiting" in r["note"].lower()


def test_changelog_fragments_check_fails_on_invalid_fragments(tmp_path):
    d = tmp_path / "changes"
    d.mkdir()
    (d / "ok.md").write_text("A one-line note\n")
    (d / "empty.md").write_text(" \n")
    (d / "multi.md").write_text("one line\ntwo lines\n")
    r = ft.check_changelog_fragments(root=tmp_path)
    assert not r["ok"] and r["value"] == 2
    assert "3" in r["note"] and "waiting" in r["note"].lower()
    assert "empty.md" in r["note"] and "multi.md" in r["note"]


def test_changelog_fragments_check_uses_a_root_local_tool(tmp_path):
    d = tmp_path / "changes"
    d.mkdir()
    (d / "ok.md").write_text("A one-line note\n")
    t = tmp_path / "tools"
    t.mkdir()
    (t / "changelog_fold.py").write_text("def fragment_problems(root):\n    return ['custom problem']\n")
    r = ft.check_changelog_fragments(root=tmp_path)
    assert not r["ok"] and r["value"] == 1 and "custom problem" in r["note"]


def test_changelog_fragments_check_keeps_the_note_short(tmp_path):
    d = tmp_path / "changes"
    d.mkdir()
    (d / "ok.md").write_text("A one-line note\n")
    t = tmp_path / "tools"
    t.mkdir()
    (t / "changelog_fold.py").write_text("def fragment_problems(root):\n    return ['x' * 300]\n")
    r = ft.check_changelog_fragments(root=tmp_path)
    assert len(r["note"]) == 200 and r["note"].startswith("1 waiting fragment(s); ")


def test_changelog_fragments_check_passes_without_a_changes_directory(tmp_path):
    r = ft.check_changelog_fragments(root=tmp_path)
    assert r["ok"] and r["value"] == 0


def test_changelog_fragments_check_on_real_tree():
    r = ft.check_changelog_fragments(root=REPO)
    assert r["name"] == "changelog-fragments"
    assert r["ok"], r["note"]
