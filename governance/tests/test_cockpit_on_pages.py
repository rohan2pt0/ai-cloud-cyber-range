"""The static host carries a daily cockpit snapshot built on GitHub's machines, so the Command Center's health tile and
"Health at a glance" work with every laptop off. Lines that need a running machine (services, disk, backups) read
"no data from a machine", never a stale green. Nothing from the private vault or an env file is read (phone-first, slice 2)."""
import json
import os
import pathlib
import re
import subprocess
import sys
import types

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import cockpit  # noqa: E402

# The contract, written out here: every reading that only a running estate can give. The static snapshot must carry each of
# these as unknown, so a hosted tile can never show a green it did not measure.
MACHINE_IDS = {
    "services", "gateway", "served", "anomalies", "auth", "residency", "keys", "tls", "backup_enc", "pq_kex",
    "backup", "disk", "forecast", "patch", "threatdata", "traffic", "authdenied", "honesty", "fitness", "coding",
}


def _static(tmp_path):
    """Run the exact step website/build.sh adds, on this checkout, into a throwaway folder."""
    out = tmp_path / "portal" / "cockpit.html"
    env = {**os.environ, "SECURAX_HOME_DIR": str(tmp_path / "home")}
    r = subprocess.run([sys.executable, str(ROOT / "governance" / "cockpit.py"), "--fast", "--static", "--quiet", "--out", str(out)],
                       capture_output=True, text=True, cwd=ROOT, env=env)
    assert r.returncode == 0, f"the static step failed: {r.stderr[-800:]}"
    assert out.is_file(), "the step writes the page"
    jf = out.with_suffix(".json")
    assert jf.is_file(), "the step writes the JSON snapshot"
    return json.loads(jf.read_text("utf-8")), out.read_text("utf-8")


def test_the_site_build_carries_the_cockpit_snapshot():
    build = (ROOT / "website" / "build.sh").read_text("utf-8")
    assert "governance/cockpit.py" in build and "--static" in build, "the build writes a static cockpit snapshot"
    assert "website/portal/cockpit.html" in build, "into the site's portal folder"
    assert build.index("cockpit.py") < build.index("linkcheck.py"), "written before the link check, so its links are checked too"
    ignore = (ROOT / ".gitignore").read_text("utf-8")
    assert "website/portal/" in ignore, "the generated snapshot stays out of git"


def test_the_build_step_writes_a_snapshot_that_is_never_green(tmp_path):
    data, page = _static(tmp_path)
    assert data["metrics"], "the snapshot carries the metric list"
    assert data["overall"] != "green", "with no machine seen, the headline must never claim all clear"
    assert "GitHub" in page and "machines" in page, "the page says where it was built"
    assert re.search(r"\d{2} \w{3} \d{4} \d{2}:\d{2}", page), "and stamps its time"


def test_every_machine_only_line_reads_no_data_from_a_machine(tmp_path):
    data, _ = _static(tmp_path)
    by = {m["id"]: m for m in data["metrics"]}
    for mid in sorted(MACHINE_IDS):
        assert mid in by, f"{mid} is a line a person expects to see"
        m = by[mid]
        assert m["status"] == "unknown", f"{mid} must be unknown off a machine, not {m['status']}"
        text = f"{m['value']} {m['why']}".lower()
        assert "no machine" in text or "no data from a machine" in text, f"{mid} does not say there is no machine: {text!r}"


def test_the_static_build_reads_no_env_file_and_no_vault(monkeypatch):
    """The hosted snapshot is built in the open: it never opens local/compose/.env or anything under vault/."""
    def boom(*a, **k):
        raise AssertionError("the static build read an env file")
    monkeypatch.setattr(cockpit, "read_env", boom)

    vault = (ROOT / "vault").resolve()
    reads: list[str] = []
    real = pathlib.Path.read_text

    def watch(self, *a, **k):
        p = self.resolve()
        if p == vault or vault in p.parents:
            reads.append(str(p))
        return real(self, *a, **k)
    monkeypatch.setattr(pathlib.Path, "read_text", watch)

    page, data, _c = cockpit.build(static=True, fast=True, now=1_800_000_000.0)
    assert not reads, f"the static build read the private vault: {reads[:3]}"
    assert page and data["metrics"] and data["overall"] != "green"
    assert {m["id"] for m in data["metrics"]} >= MACHINE_IDS


def test_a_collector_is_live_unless_told_to_be_static():
    assert cockpit.Collector({}, 0, "personal", {}).static is False, "the live cockpit is the default"
    assert cockpit.Collector({}, 0, "personal", {}, static=True).static is True


def test_the_static_build_turns_off_the_slow_check(tmp_path):
    _page, _data, c = cockpit.build(static=True, fast=False, now=1_800_000_000.0)
    assert c.static is True, "the hosted snapshot carries the static mark"
    assert c.fast is True, "and never runs the slow engineering check on a machine it does not have"


def _fake_load(name, rel):
    if name == "securax_share":
        return types.SimpleNamespace(commits=lambda since: [{"over_goal": True}], report=lambda rows: rows)
    if name == "securax_jewels":
        return types.SimpleNamespace(assess=lambda: [{"priority": "DO NOW"}, {"priority": "later"}])
    if name == "securax_continuity":
        return types.SimpleNamespace(status=lambda: [{"ok": False}, {"ok": False}, {"ok": True}])
    raise AssertionError(f"unexpected load {name}")


def test_the_live_estate_lamps_read_each_machine_source(monkeypatch, tmp_path):
    monkeypatch.setattr(cockpit, "ROOT", tmp_path)
    ctl = tmp_path / "local" / "compose" / "controls"
    ctl.mkdir(parents=True)
    (ctl / "ai-control.json").write_text(json.dumps({"all": False, "models": {"qwen": 1}}), "utf-8")

    class _Spec:
        loader = None

        def exec_module(self, mod):
            mod.load = lambda: {"r": 1}
            mod.overdue = lambda reg: [{"id": "r1"}, {"id": "r2"}]
    _Spec.loader = _Spec()
    monkeypatch.setattr(cockpit.importlib.util, "spec_from_file_location", lambda name, path: _Spec())
    monkeypatch.setattr(cockpit.importlib.util, "module_from_spec", lambda spec: types.ModuleType("risks"))

    seen = {}

    class _Resp:
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def read(self):
            return json.dumps({"warn_at": 0.8, "callers": [
                {"day_used": 0, "day_limit": 0, "month_used": 9, "month_limit": 10},
                {"day_used": 9, "day_limit": 10, "month_used": 0, "month_limit": 0}]}).encode()

    def fake_urlopen(url, timeout=None):
        seen["url"], seen["timeout"] = url, timeout
        return _Resp()
    monkeypatch.setattr(cockpit.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(cockpit, "_load", _fake_load)

    routines = types.ModuleType("routines")
    prune = types.ModuleType("routines.prune")
    prune.report = lambda: (["p1"], None)
    routines.prune = prune
    monkeypatch.setitem(sys.modules, "routines", routines)
    monkeypatch.setitem(sys.modules, "routines.prune", prune)

    late, stopped_ai, near, share, prune_items = cockpit._estate_lamps(None, 1_800_000_000.0, False)
    assert late == 2, "overdue risk treatments light the lamp"
    assert stopped_ai == ["qwen"], "a stopped model is always lit"
    assert near == [pytest.approx(0.9), pytest.approx(0.9)], "a caller at the 80% line is near its cap"
    assert seen["timeout"] == 3 and "8080" in seen["url"], "the allowance is read from the local gateway"
    assert share == {"over_goal": True}, "Claude's share lights only above the goal"
    assert prune_items == ["p1"], "routines that do not earn their place"
    assert cockpit._estate_lamps(None, 1_800_000_000.0, True) == (0, [], [], None, []), "the static snapshot lights no machine lamp"


def test_the_live_crown_state_reports_only_what_is_wrong(monkeypatch):
    monkeypatch.setattr(cockpit, "_load", _fake_load)
    assert cockpit._crown_state(False) == ([{"priority": "DO NOW"}], [{"ok": False}, {"ok": False}]), "only jewels to act on now, and only crises over target"
    assert cockpit._crown_state(True) == ([], []), "the static snapshot carries no crown state"


def test_the_report_prints_the_snapshot_and_its_web_address(monkeypatch, capsys, tmp_path):
    seen = {}

    def web_url(app, port, path):
        seen["port"] = port
        return "http://example/portal/cockpit.html"
    monkeypatch.setattr(cockpit, "_addr", lambda: types.SimpleNamespace(web_url=web_url))
    out = tmp_path / "cockpit.html"
    data = {"overall": "unknown", "metrics": [{"status": "red"}, {"status": "amber"}, {"status": "green"}]}
    cockpit._report(out, data, quiet=False, as_json=False, do_open=False)
    printed = capsys.readouterr().out
    assert "1 to act on" in printed and "1 to watch" in printed, "the counts come from the snapshot"
    assert seen["port"] == 8088, "the same Command Center web address"
    cockpit._report(out, data, quiet=True, as_json=False, do_open=False)
    assert capsys.readouterr().out == "", "quiet prints nothing"


def test_the_static_command_succeeds_and_writes_the_snapshot(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path / "home"))
    out = tmp_path / "portal" / "cockpit.html"
    rc = cockpit.main(["--fast", "--static", "--quiet", "--out", str(out)])
    assert rc == 0, "the static command reports success"
    assert out.is_file() and out.with_suffix(".json").is_file(), "and writes both the page and its JSON"


def test_the_static_snapshot_never_runs_the_ai_brief(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path / "home"))
    out = tmp_path / "portal" / "cockpit.html"

    def boom(data, env):
        raise AssertionError("the AI brief must not run on the hosted snapshot")
    monkeypatch.setattr(cockpit, "ai_brief", boom)
    rc = cockpit.main(["--fast", "--static", "--ai", "--quiet", "--out", str(out)])
    assert rc == 0, "asking for the brief as a guest still produces the static snapshot"


def test_the_hosted_snapshot_shows_one_calm_line_not_a_row_of_empty_cards(tmp_path):
    """plain-first, one-open-action (owner 2026-12-09): the hosted copy read as broken with six grey 'no data' cards."""
    _, page = _static(tmp_path)
    inst = page.split("<div class='inst'>", 1)[1].split("</div>", 1)[0]
    assert "No data" not in inst and "no data from a machine" not in inst, "no empty instrument cards on the hosted copy"
    assert page.count("id='no-machine'") == 1 and "href='../command/'" in page, "one calm line with one action"
