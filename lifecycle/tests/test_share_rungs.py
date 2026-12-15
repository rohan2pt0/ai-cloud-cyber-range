"""Which builder rung wrote each change: OpenCode Go, OpenRouter, Gemini, a Claude subagent, the laptop.

`./securax ai share` counts commits by rung so the owner changes the right subscription, not by feel. Fake commit messages only:
no git, no network.
"""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _mod(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "lifecycle" / f"{name}.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


share = _mod("share")


def test_a_built_by_gemini_trailer_is_an_open_model_with_rung_gemini():
    msg = "fix the hub\n\nBuilt-by: gemini/gemini-3.8-flash"
    assert share.kind(msg) == "cheap"
    assert share.rung(msg) == "gemini"


def test_a_claude_subagent_counts_as_claude_with_rung_path_c():
    msg = "fix the hub\n\nAssisted-by: Claude Sonnet subagent (path C)"
    assert share.kind(msg) == "claude"
    assert share.rung(msg) == "path-c"


def test_a_co_authored_claude_commit_stays_claude():
    msg = "feature\n\nCo-Authored-By: Claude Opus <noreply@anthropic.com>"
    assert share.kind(msg) == "claude"
    assert share.rung(msg) == "claude"


def test_an_autobuild_subject_with_no_trailer_reads_rung_unknown():
    msg = "autobuild: add a test"
    assert share.kind(msg) == "cheap"
    assert share.rung(msg) == "unknown"


def test_the_report_lists_the_rungs_for_each_month():
    rows = [("2026-11", "a\n\nBuilt-by: gemini/gemini-3.8-flash"),
            ("2026-11", "b\n\nBuilt-by: openrouter/deepseek/deepseek-v4.1-flash"),
            ("2026-11", "c\n\nAssisted-by: Claude Sonnet subagent (path C)"),
            ("2026-11", "autobuild: d"),
            ("2026-12", "e\n\nBuilt-by: gocode/glm-4.6")]
    by = {r["month"]: r for r in share.report(rows)}
    assert by["2026-11"]["rungs"] == {"gemini": 1, "openrouter": 1, "path-c": 1, "unknown": 1}
    assert by["2026-12"]["rungs"] == {"opencode-go": 1}


def test_the_claude_share_is_unchanged_for_old_commits():
    rows = [("2026-10", "by hand"), ("2026-10", "autobuild: x"),
            ("2026-10", "y\n\nCo-Authored-By: Claude Opus <noreply@anthropic.com>")]
    r = share.report(rows)[0]
    assert (r["claude"], r["cheap"], r["you"], r["claude_share"]) == (1, 1, 1, 0.333)


def test_the_hand_off_writes_the_rung_the_agent_left():
    sh = (ROOT / "lifecycle" / "delegate_here.sh").read_text("utf-8")
    ci = (ROOT / "lifecycle" / "autobuild_ci.py").read_text("utf-8")
    assert ".autobuild-rung" in sh and "Built-by" in sh
    assert ".autobuild-rung" in ci
