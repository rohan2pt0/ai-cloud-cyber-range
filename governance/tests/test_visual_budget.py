"""governance/visual_budget.json (queue calm-budget-test, owner 2026-12-14): one shared budget for what each Life OS tab shows
on a phone before the person opens anything. Its numbers only go down: none may be higher than origin/main's copy, no tab or
number may quietly leave the file, and every tab and surface in it is read by a Life OS test (budget("tab") in
guiding-map/tests/visual_budget.js), so a number that is not held by a test cannot sit there looking like a promise."""
import json
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
FILE = ROOT / "governance" / "visual_budget.json"
TESTS = ROOT / "guiding-map" / "tests"


def load() -> dict:
    return json.loads(FILE.read_text("utf-8"))


def numbers(node, path=()):
    """Every number in the file, by its path (e.g. ('now', 'stack', 'words'))."""
    if isinstance(node, bool):
        return {}
    if isinstance(node, (int, float)):
        return {path: node}
    out = {}
    if isinstance(node, dict):
        for k, v in node.items():
            out.update(numbers(v, path + (k,)))
    return out


def tabs(b: dict) -> list[str]:
    return sorted(set((b.get("now") or {})) | {k for k, v in (b.get("surfaces") or {}).items() if isinstance(v, dict)})


def main_copy():
    """origin/main's copy of the file, or None when git or the branch is not there (a plain download, a shallow CI checkout)."""
    try:
        r = subprocess.run(["git", "show", "origin/main:governance/visual_budget.json"], cwd=ROOT, capture_output=True, text=True, timeout=20)
    except (OSError, subprocess.SubprocessError):
        return None
    if r.returncode != 0 or not r.stdout.strip():
        return None
    try:
        return json.loads(r.stdout)
    except ValueError:
        return None


def owner_raises(now: dict) -> dict:
    """The raises the owner asked for, recorded in the file itself (its "raises" list): each names the number, the exact old and
    new values and a reason that starts with "owner YYYY-MM-DD". Only that exact step is allowed, never more."""
    out = {}
    for r in now.get("raises") or []:
        if isinstance(r, dict) and re.match(r"^owner \d{4}-\d{2}-\d{2}: \S", str(r.get("reason", ""))) and isinstance(r.get("at"), str):
            out[tuple(r["at"].split("."))] = (r.get("from"), r.get("to"))
    return out


def raised(before: dict, now: dict) -> list[str]:
    """What got worse: a number higher than before (unless the owner's recorded raise names that exact step), or a number that left the file."""
    old, new, ok = numbers(before), numbers(now), owner_raises(now)
    out = []
    for path, v in sorted(old.items()):
        name = ".".join(path)
        if path not in new:
            out.append(f"{name} left the file (was {v})")
        elif new[path] > v and ok.get(path) != (v, new[path]):
            out.append(f"{name} rose from {v} to {new[path]}")
    return out


def test_the_file_reads_and_every_tab_has_its_numbers():
    b = load()
    assert isinstance(b.get("ceilings", {}).get("controls_first_screen"), int)
    for tab, e in b["now"].items():
        assert all(isinstance(e.get(k), (int, float)) for k in ("screens", "words", "numbers", "buttons", "buttons_first_screen", "controls")), tab
        assert e["controls"] <= b["ceilings"]["controls_first_screen"], f"{tab}: its own limit is above the shared ceiling"


def test_no_number_is_raised_against_origin_main():
    # Without git or origin/main (a plain download, a shallow checkout) there is nothing to compare with: the comparison is
    # left out, and the self-test below still proves the ratchet works.
    before = main_copy()
    if before is None:
        print("visual budget: origin/main's copy cannot be read here; the comparison with main is left out")
        return
    bad = raised(before, load())
    assert not bad, "the visual budget only goes down: " + "; ".join(bad)


def test_the_ratchet_itself_catches_a_raise_and_a_removal():
    before = {"now": {"fake": {"words": 100, "screens": 1.5}}, "ceilings": {"controls_first_screen": 8}}
    assert raised(before, before) == []
    assert raised(before, {"now": {"fake": {"words": 90, "screens": 1.0}}, "ceilings": {"controls_first_screen": 6}, "new": 3}) == []
    assert raised(before, {"now": {"fake": {"words": 101, "screens": 1.5}}, "ceilings": {"controls_first_screen": 8}}) == ["now.fake.words rose from 100 to 101"]
    assert raised(before, {"now": {}, "ceilings": {"controls_first_screen": 8}}) == ["now.fake.screens left the file (was 1.5)", "now.fake.words left the file (was 100)"]
    why = "owner 2026-12-16: a reason"
    up = {"now": {"fake": {"words": 101, "screens": 1.5}}, "ceilings": {"controls_first_screen": 8}}
    assert raised(before, dict(up, raises=[{"at": "now.fake.words", "from": 100, "to": 101, "reason": why}])) == []
    assert raised(before, dict(up, raises=[{"at": "now.fake.words", "from": 100, "to": 102, "reason": why}])) == ["now.fake.words rose from 100 to 101"]
    assert raised(before, dict(up, raises=[{"at": "now.fake.words", "from": 100, "to": 101, "reason": "because"}])) == ["now.fake.words rose from 100 to 101"]


def test_every_tab_in_the_file_is_read_by_a_life_os_test():
    src = "\n".join(p.read_text("utf-8") for p in sorted(TESTS.glob("*.js")))
    suite = json.loads((ROOT / "guiding-map" / "package.json").read_text("utf-8"))["scripts"]["test"]
    missing = []
    for tab in tabs(load()):
        readers = [p.stem for p in TESTS.glob("*.js") if re.search(r"budget\(\s*[\"']" + re.escape(tab) + r"[\"']\s*\)", p.read_text("utf-8"))]
        if not readers or not any(re.search(r"(?<![\w-])" + re.escape(r) + r"(?![\w-])", suite) for r in readers):
            missing.append(tab)
    assert re.search(r"require\(\s*[\"']\./visual_budget[\"']\s*\)", src)
    assert not missing, "no Life OS test in the npm suite reads the budget of: " + ", ".join(missing)


def test_no_calm_test_keeps_its_own_control_limit():
    # the limits come from the file: a literal "at most 8 controls" in a calm test is a second, drifting copy
    for p in sorted(TESTS.glob("test3[1-3][0-9].js")):
        s = p.read_text("utf-8")
        if "budget(" not in s:
            continue
        assert not re.search(r"(ctl|vis|before|v2)\.length\s*<=\s*\d", s), f"{p.name} keeps a literal control limit"
