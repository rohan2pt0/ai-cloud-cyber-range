"""The first two delivery keys are read from git alone: how often we ship and how often a change needed a fix. No CI history."""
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


def _ago(now):
    def iso(hours_ago):
        return (dt.datetime.fromtimestamp(now - hours_ago * 3600, dt.timezone.utc)
                .isoformat().replace("+00:00", "Z"))
    return iso


def test_lead_time_and_restore_come_from_the_pulls_own_times(tmp_path):
    now = 1_000_000_000.0
    iso = _ago(now)
    pulls = [
        {"created_at": iso(10), "merged_at": iso(4), "title": "Add a thing"},     # 6 hours open
        {"created_at": iso(20), "merged_at": iso(8), "title": "Improve docs"},    # 12 hours open
        {"created_at": iso(30), "merged_at": iso(2), "title": "Fix a thing"},     # 28 hours open, a mend
    ]
    d = dlv.compute(cwd=tmp_path, now=now, pulls=pulls)
    assert d["lead_time_hours"] == 12.0                 # median of 6, 12, 28
    assert d["restore_hours"] == 28.0                   # the Fix pull's own open-to-merge
    e = dlv.compute(cwd=tmp_path, now=now, pulls=None)
    assert e["lead_time"] == "not enough history yet"
    assert e["restore"] == "not enough history yet"
    assert e["lead_time_hours"] is None and e["restore_hours"] is None


def test_the_window_is_the_last_28_days_counted_by_merge_time(tmp_path):
    now = 1_000_000_000.0
    iso = _ago(now)
    pulls = [
        {"created_at": iso(20), "merged_at": iso(8), "title": "Improve docs"},      # in window, 12 hours
        {"created_at": iso(30), "merged_at": iso(2), "title": "Fix a thing"},       # in window, 28 hours
        {"created_at": iso(960), "merged_at": iso(240), "title": "Long open"},      # opened 40 days ago, merged 10 days ago: in by merge
        {"created_at": iso(1060), "merged_at": iso(720), "title": "Old thing"},     # merged 30 days ago: out of the window
        {"created_at": None, "merged_at": iso(3), "title": "No open time"},         # missing created_at: left out, never crash
        "not a pull row",                                                          # wrong shape: skipped, never crash
    ]
    d = dlv.compute(cwd=tmp_path, now=now, pulls=pulls)
    assert d["lead_time_hours"] == 28.0                 # 12, 28, 720 in window -> median 28; the 30-day-old pull is out
    assert d["restore_hours"] == 28.0                   # only the Fix pull, its own open-to-merge


def test_a_bare_time_is_read_as_utc(tmp_path):
    now = 1_000_000_000.0                               # 2001-09-09T01:46:40Z
    d = dlv.compute(cwd=tmp_path, now=now, pulls=[
        {"created_at": "2001-09-09T01:46:40", "merged_at": "2001-09-09T03:46:40Z", "title": "Add a thing"},
    ])
    assert d["lead_time_hours"] == 2.0                  # a zone-less time never crashes the subtraction


def test_main_reads_a_pulls_file(tmp_path, capsys):
    now = dt.datetime.now(dt.timezone.utc)

    def iso(hours_ago):
        return (now - dt.timedelta(hours=hours_ago)).isoformat().replace("+00:00", "Z")
    import json
    path = tmp_path / "pulls.json"
    path.write_text(json.dumps([
        {"created_at": iso(10), "merged_at": iso(4), "title": "Add a thing"},
        {"created_at": iso(20), "merged_at": iso(8), "title": "Improve docs"},
        {"created_at": iso(30), "merged_at": iso(2), "title": "Fix a thing"},
    ]), "utf-8")
    assert dlv.main(["--pulls", str(path)]) == 0
    out = capsys.readouterr().out
    assert "Lead time: 12 hours" in out and "Time to restore: 28 hours" in out
    assert dlv.main(["--pulls", str(tmp_path / "missing.json")]) == 0
    assert "Lead time: not enough history yet" in capsys.readouterr().out


def test_compute_without_git_reports_zero_ships_and_the_pull_keys(tmp_path):
    d = dlv.compute(cwd=tmp_path)
    assert d["git_ok"] is False
    assert d["merges"] == 0 and d["fixed"] == 0
    assert d["lead_time"] == "not enough history yet" and d["restore"] == "not enough history yet"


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


def test_red_merges_and_mending_come_from_the_checks_on_main(tmp_path, capsys):
    """2026-12-29: 327 merged pulls, not one titled "Fix", read as 0% needed a fix while one check in six was red on main."""
    now = dt.datetime.now(dt.timezone.utc)

    def run(name, end, hours_ago, sha):
        return {"name": name, "conclusion": end, "created_at": (now - dt.timedelta(hours=hours_ago)).isoformat(), "head_sha": sha}
    runs = [run("devsecops", "success", 50, "a"), run("e2e-sandbox", "failure", 40, "b"), run("devsecops", "success", 40, "b"),
            run("e2e-sandbox", "failure", 38, "c"), run("e2e-sandbox", "success", 36, "d"), run("webkit", "failure", 5, "e"),
            run("mirror", "failure", 30, "f"), run("devsecops", "cancelled", 20, "g"), run("devsecops", "failure", 24 * 40, "old"), "not a run"]
    m = dlv.run_metrics(runs, now.timestamp())
    assert m["checked"] == 5 and m["red_rate"] == 3 / 5            # b, c and e; a copy job, a cancelled run and last month do not count
    assert round(m["mend_hours"], 3) == 4.0                        # from the first red to the next green, not from the last red
    assert m["still_red"] == ["webkit"]
    assert dlv.run_metrics(None, now.timestamp())["red_rate"] is None
    import json
    (tmp_path / "r.json").write_text(json.dumps(runs), "utf-8")
    assert dlv.main(["--runs", str(tmp_path / "r.json")]) == 0
    out = capsys.readouterr().out
    assert "60% of 5 merges turned a check red" in out and "Back to green in: 4.0 hours" in out and "Still red now: webkit" in out
    assert dlv.main(["--runs", str(tmp_path / "none.json")]) == 0
    assert "Red merges: not enough history yet" in capsys.readouterr().out and " 0% of" not in out


def test_the_report_never_says_nothing_broke_because_no_title_said_fix(tmp_path):
    g = _git(tmp_path)
    g("init", "-q"), g("branch", "-M", "main")
    _commit(g, "The door opens again (#1)", 1)
    line = _progress().delivery_line(cwd=tmp_path)
    assert "0%" not in line and "from the checks" in line
