"""The breach runbook (doc 139) and the playbooks print commands a person runs in the worst hour: each must exist.

Also holds that the runbook names every clock in the DPDP and CERT-In rule files, and that the lost-device playbook ships.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = ROOT / "docs" / "securax" / "139-BREACH-RUNBOOK.md"
PLAYBOOKS = json.loads((ROOT / "governance" / "playbooks.json").read_text("utf-8"))["playbooks"]
CLI = (ROOT / "securax").read_text("utf-8")


def _subcommands(module: str) -> set[str]:
    src = (ROOT / "governance" / f"{module}.py").read_text("utf-8")
    names = set(re.findall(r'add_parser\("([a-z-]+)"', src))
    for group in re.findall(r"for \w+ in \(([^)]*)\):\s*\n\s*sub\.add_parser\(\w+\)", src):   # registered in a loop
        names |= set(re.findall(r'"([a-z-]+)"', group))
    return names


SUBS = {"incident": _subcommands("incident"), "respond": _subcommands("respond"), "playbook": _subcommands("playbook")}


def _commands(text: str) -> list[tuple[str, str]]:
    """Every `./securax CMD [SUB]` in the text."""
    return re.findall(r"\./securax ([a-z-]+)(?: ([a-z-]+))?", text)


def _check(text: str, where: str) -> list[str]:
    bad = []
    for cmd, sub in _commands(text):
        if not re.search(rf"^\s+(?:[a-z|-]+\|)?{re.escape(cmd)}(?:\|[a-z|-]+)?\)", CLI, re.M):
            bad.append(f"{where}: ./securax {cmd} is not a command")
        elif cmd in SUBS and sub and sub not in SUBS[cmd]:
            bad.append(f"{where}: ./securax {cmd} {sub} is not a subcommand")
    return bad


def test_every_command_the_runbook_prints_exists():
    assert _check(DOC.read_text("utf-8"), "doc 139") == []


def test_every_command_a_playbook_prints_exists():
    bad = []
    for pid, pb in PLAYBOOKS.items():
        for step in pb["steps"]:
            bad += _check(step["how"], f"{pid}/{step['id']}")
    assert bad == []


def test_the_runbook_names_every_dpdp_and_cert_in_clock():
    doc = DOC.read_text("utf-8")
    for reg in ("dpdp", "cert-in"):
        rule = json.loads((ROOT / "governance" / "regulators" / f"{reg}.json").read_text("utf-8"))
        assert f"{reg}.json" in doc, reg
        for o in rule["obligations"]:
            h = o["within_hours"]
            assert (f"{h} hours" in doc) or (h == 0 and "without delay" in doc), f"{reg}/{o['id']} ({h} h) missing"
    assert "unverified" in doc                         # the DPDP rows are never presented as checked until they are


def test_the_lost_device_playbook_ships_with_its_critical_steps():
    steps = {s["id"]: s for s in PLAYBOOKS["lost-device"]["steps"]}
    for sid in ("triage-what", "contain-wipe", "contain-sessions", "contain-estate", "report-assess", "learn-retro"):
        assert steps[sid]["critical"] is True, sid


def test_a_notice_without_an_hour_says_now_and_never_overdue(tmp_path, monkeypatch, capsys):
    """Found in the drill of 1 January 2027: "without delay" was shown as OVERDUE in the minute the case opened, before anyone could have been late."""
    from governance import incident
    monkeypatch.setenv("SECURAX_INCIDENT_DIR", str(tmp_path))
    monkeypatch.setattr(incident, "_mirror_push", lambda *a, **k: None)
    assert incident.main(["open", "Drill", "--regulators", "dpdp,cert-in"]) == 0
    out = capsys.readouterr().out
    assert "OVERDUE" not in out and out.count("🔴 NOW") == 2 and "the rule gives no hour" in out
    assert incident.main(["due"]) == 2, "it still alerts"
    out = capsys.readouterr().out
    assert out.count("DO NOW") == 2 and "OVERDUE" not in out
