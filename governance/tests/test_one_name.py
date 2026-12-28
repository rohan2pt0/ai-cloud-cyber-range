"""One name (owner 2026-12-28): a first-time tester could not tell SecuRAX from Guiding Map. What a person reads says SecuRAX, in every language. The folder,
the container and the calendar ids keep the old name: they are addresses, and changing them would break what already points there."""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
HISTORY = ("CHANGELOG.md", "governance/queue.json", "governance/frictions.json", "docs/specs/", "changes/", "/tests/", "governance/tests/")


def test_the_old_name_is_nowhere_a_person_reads():
    out = subprocess.run(["git", "grep", "-lI", "Guiding Map"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    assert [p for p in out if not any(h in p for h in HISTORY)] == []


def test_the_name_is_the_same_in_every_language():
    for p in (ROOT / "guiding-map/i18n").rglob("*.json"):
        for k, v in re.findall(r'^\s*"((?:My |Set up your )SecuRAX[^"]*)": "([^"]*)"', p.read_text("utf-8"), re.M):
            assert "SecuRAX" in v, (p.name, k, v)
