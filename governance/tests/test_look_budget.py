"""The look of the screens opened most (owner 2026-12-31): the English left on the Hindi screens only goes down, and the check that photographs them runs."""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
FILE = "governance/look_budget.json"


def worse(old, new):
    """A screen may lose English, never gain it; one not named has none."""
    return {k: (old.get(k, 0), n) for k, n in new.items() if n > old.get(k, 0)}


def test_no_screen_gains_english():
    new = json.loads((ROOT / FILE).read_text("utf-8"))["english_left"]
    was = subprocess.run(["git", "show", f"origin/main:{FILE}"], cwd=ROOT, capture_output=True, text=True)
    assert not worse(json.loads(was.stdout)["english_left"] if was.returncode == 0 else {}, new)


def test_the_rule_itself_catches_a_raise():
    assert worse({"today": 1}, {"today": 2}) and worse({}, {"menu": 1}) and not worse({"today": 1}, {"today": 0})


def test_the_photographs_are_taken_on_every_change():
    assert "guiding-map/tests/look_audit.py" in (ROOT / ".github/workflows/webkit.yml").read_text("utf-8")
