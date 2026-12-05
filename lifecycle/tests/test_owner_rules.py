"""The owner never asks twice: repeated asks are a register held by tests (governance/owner_rules.json)."""
import json
import pathlib

from lifecycle import fitness
from lifecycle import navigator_hook as hook

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_the_register_is_held_today():
    r = fitness.check_owner_rules()
    assert r["ok"], r["note"]


def test_problems_are_named():
    doc = {"queued_baseline": 1, "rules": [
        {"id": "a", "state": "held", "check": "missing.js"},
        {"id": "b", "state": "queued", "queue": "nope"},
        {"id": "c", "state": "queued", "queue": "q1", "due": "2026-12-31"},
        {"id": "d", "state": "judgment"}]}
    out = fitness.owner_rules_problems(doc, lambda p: False, {"q1"})
    joined = " ".join(out)
    assert "a: held" in joined and "b: queued" in joined and "d: judgment" in joined and "2 queued" in joined


def test_the_hook_names_the_rule_when_the_owner_asks_again(tmp_path):
    f = tmp_path / "rules.json"
    f.write_text(json.dumps({"rules": [{"id": "no-bare-percent", "state": "held", "check": "t.js", "match": ["bare %"]}]}))
    assert "no-bare-percent (t.js)" in hook.owner_rule_hint("Again a bare % on the money tab", f)
    assert hook.owner_rule_hint("hello", f) == ""
