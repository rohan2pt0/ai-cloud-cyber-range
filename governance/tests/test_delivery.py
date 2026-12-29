"""The delivery keys are read from git alone: ships a week, change-fail rate, lead time and time to restore. No CI history."""
import datetime as dt
import importlib.util
import os
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("delivery", ROOT / "governance" / "delivery.py")
dlv = importlib.util.module_from_spec(_s)
_s.loader.exec_module(dlv)


def _progress():
    spec = importlib.util.spec_from_file_location("progress", ROOT / "governance" / "progress.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _git(tmp_path):
    def g(*a, env=None):
        return subprocess.run(["git", "-C", str(tmp_path), "-c", "user.name=t", "-c", "user.email=t@t", *a],
                              check=True, capture_output=True, env=env)
    return g


def _commit(g, subject, days_ago):
    when = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days_ago)).strftime("%Y-%m-%dT%H:%M:%S")
    g("commit", "--allow-empty", "-qm", subject, env={**os.environ, "GIT_COMMITTER_DATE": when, "GIT_AUTHOR_DATE": when})


def _commit_lag(g, subject, hours_ago, author_lag_hours=0):
    commit = dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=hours_ago)
    author = commit - dt.timedelta(hours=author_lag_hours)
    g("commit", "--allow-empty", "-qm", subject, env={
        **os.environ,
        "GIT_COMMITTER_DATE": commit.strftime("%Y-%m-%dT%H:%M:%S"),
        "GIT_AUTHOR_DATE": author.strftime("%Y-%m-%dT%H:%M:%S"),
    })


def test_ships_and_change_fail_rate_are_counted_from_merges(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit(g, "Add a thing (#1)", 2)
    _commit(g, "Fix the thing (#2)", 4)
    _commit(g, "Revert the thing (#3)", 6)
    _commit(g, "Ship the hotfix (#4)", 8)
    _commit(g, "Improve docs (#5)", 10)
    _commit(g, "Fixture cleanup (#7)", 3)            # "fix" as a mere prefix: not a fix
    _commit(g, "plain commit", 12)                  # no PR marker: not a merge
    _commit(g, "Add an old thing (#6)", 40)         # older than 28 days: not counted
    d = dlv.compute(cwd=tmp_path)
    assert d["merges"] == 6 and d["fixed"] == 3
    assert d["ships_per_week"] == 1.5
    assert d["change_fail_rate"] == 0.5
    assert d["git_ok"] is True


def test_a_repo_with_no_merges_gives_zero_ships_and_no_crash(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit(g, "plain commit", 1)
    d = dlv.compute(cwd=tmp_path)
    assert d["merges"] == 0 and d["ships_per_week"] == 0 and d["change_fail_rate"] == 0


def test_it_falls_back_to_head_when_there_is_no_main(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "trunk")
    _commit(g, "Add a thing (#1)", 1)
    assert dlv.compute(cwd=tmp_path)["merges"] == 1


def test_the_report_line_names_the_two_keys(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit(g, "Add a thing (#1)", 1)
    _commit(g, "Fix the thing (#2)", 2)
    _commit(g, "Improve docs (#3)", 3)
    _commit(g, "Ship the thing (#4)", 4)
    assert _progress().delivery_line(cwd=tmp_path) == "Delivery: 1 ship a week, 25% needed a fix (last 4 weeks)"


def test_the_report_line_skips_silently_without_git(tmp_path):
    assert _progress().delivery_line(cwd=tmp_path) is None


def test_the_report_line_shows_zero_ships_when_git_is_present_but_nothing_merged(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit(g, "plain commit", 1)
    assert _progress().delivery_line(cwd=tmp_path) == "Delivery: 0 ships a week, 0% needed a fix (last 4 weeks)"


def test_lead_time_and_restore_are_median_hours(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Add payment: gateway (#1)", 240, author_lag_hours=12)
    _commit_lag(g, "Add shipping: labels (#2)", 216, author_lag_hours=12)
    _commit_lag(g, "Fix payment: retry (#3)", 96, author_lag_hours=0)
    _commit_lag(g, "Add cart: items (#4)", 72, author_lag_hours=12)
    _commit_lag(g, "Fix cart: totals (#5)", 24, author_lag_hours=0)
    d = dlv.compute(cwd=tmp_path)
    assert d["lead_time_hours"] == 12
    assert d["restore_hours"] == 96


def test_no_merges_gives_no_lead_time_and_no_restore(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "plain commit", 1)
    d = dlv.compute(cwd=tmp_path)
    assert d["lead_time_hours"] is None
    assert d["restore_hours"] is None


def test_a_merge_with_no_matching_fix_gives_no_restore(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Add payment: gateway (#1)", 10, author_lag_hours=5)
    d = dlv.compute(cwd=tmp_path)
    assert d["lead_time_hours"] == 5
    assert d["restore_hours"] is None


def test_main_prints_lead_time_and_restore_in_plain_words(tmp_path, capsys, monkeypatch):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Add payment: gateway (#1)", 10, author_lag_hours=5)
    monkeypatch.chdir(tmp_path)
    assert dlv.main([]) == 0
    out = capsys.readouterr().out
    assert "Lead time: 5 hours (median, last 4 weeks)" in out
    assert "Time to restore: not enough history yet" in out


def test_main_says_not_enough_history_when_there_are_no_merges(tmp_path, capsys, monkeypatch):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "plain commit", 1)
    monkeypatch.chdir(tmp_path)
    assert dlv.main([]) == 0
    out = capsys.readouterr().out
    assert "Lead time: not enough history yet" in out
    assert "Time to restore: not enough history yet" in out


def test_restore_pairs_a_revert_with_the_same_scope(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Add payment: gateway (#1)", 120, author_lag_hours=3)
    _commit_lag(g, "Fix cart: totals (#2)", 100, author_lag_hours=5)
    _commit_lag(g, "Revert payment: rollback (#3)", 24, author_lag_hours=7)
    assert dlv.compute(cwd=tmp_path)["restore_hours"] == 96


def test_restore_can_start_from_a_fix_merge(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Fix payment: retry (#1)", 48)
    _commit_lag(g, "Revert payment: rollback (#2)", 12)
    assert dlv.compute(cwd=tmp_path)["restore_hours"] == 36


def test_metrics_use_the_existing_28_day_window(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit_lag(g, "Add payment: old (#1)", 40 * 24, author_lag_hours=100)
    _commit_lag(g, "Revert payment: old (#2)", 39 * 24, author_lag_hours=100)
    _commit_lag(g, "Add cart: items (#3)", 72, author_lag_hours=4)
    _commit_lag(g, "Add shipping: labels (#4)", 48, author_lag_hours=8)
    _commit_lag(g, "Fix cart: totals (#5)", 24, author_lag_hours=12)
    d = dlv.compute(cwd=tmp_path)
    assert d["lead_time_hours"] == 8
    assert d["restore_hours"] == 48


def test_non_repository_has_no_metrics_and_a_plain_cli_fallback(tmp_path, capsys, monkeypatch):
    d = dlv.compute(cwd=tmp_path)
    assert d["git_ok"] is False
    assert d["lead_time_hours"] is None
    assert d["restore_hours"] is None
    monkeypatch.chdir(tmp_path)
    assert dlv.main([]) == 0
    assert capsys.readouterr().out == (
        "0 ships a week (last 4 weeks)\n"
        "0% of merges needed a fix\n"
        "Lead time: not enough history yet.\n"
        "Time to restore: not enough history yet.\n"
    )
