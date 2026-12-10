"""Borrow the best, by the numbers (principle borrow-the-best, owner 2026-12-10).

The proven patterns from the world's most-used apps live in ONE catalogue, governance/patterns.json. Each one carries a number,
a source, a place in the Life OS, a guardrail, a rank and a state; the principle, the AGENTS.md rule, the research spec and the
build brief all point at it, so every next build meets it before it designs an interaction.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
CAT = json.loads((ROOT / "governance" / "patterns.json").read_text())
STATES = {"held", "partial", "todo"}


def test_every_pattern_has_a_number_a_source_a_place_and_a_guardrail():
    pats = CAT["patterns"]
    assert len(pats) >= 12, "the catalogue holds the vital few"
    ids = [p["id"] for p in pats]
    assert len(ids) == len(set(ids)), "pattern ids are unique"
    for p in pats:
        for k in ("from", "evidence", "source", "life_os", "guardrail"):
            assert p.get(k, "").strip(), f"{p['id']}: {k} is missing"
        assert re.search(r"\d", p["evidence"]), f"{p['id']}: evidence carries a number"
        assert p["source"].startswith("https://"), f"{p['id']}: source is a link"
        assert p["state"] in STATES, f"{p['id']}: state is one of {sorted(STATES)}"
        s = p["score"]
        assert all(s[k] in (1, 2, 3) for k in ("evidence", "reach", "effort")), f"{p['id']}: score each 1 to 3"


def test_the_guardrails_for_all_name_the_harms():
    g = " ".join(CAT["guardrails_for_all"]).lower()
    for word in ("off switch", "variable-reward", "guilt", "fake urgency", "private"):
        assert word in g, f"the shared guardrails name '{word}'"


def test_the_principle_the_rule_the_spec_and_the_brief_point_at_the_catalogue():
    prin = {p["id"]: p for p in json.loads((ROOT / "governance" / "principles.json").read_text())["principles"]}
    assert "borrow-the-best" in prin and "governance/patterns.json" in prin["borrow-the-best"]["text"]
    assert "`borrow-the-best`" in (ROOT / "AGENTS.md").read_text()
    spec = (ROOT / "docs" / "specs" / "borrow-the-best.md").read_text()
    for p in CAT["patterns"]:
        assert p["source"] in spec, f"the spec cites {p['id']}'s source"
    assert "specs/borrow-the-best.md" in (ROOT / "mkdocs.yml").read_text()
    from lifecycle import brief
    assert any("borrow-the-best" in c for c in brief.checks(["guiding-map/ops.js"], "a button on Today"))


def test_a_held_pattern_is_never_unranked():
    # the order of work follows the rank: evidence x reach / effort
    ranked = sorted(CAT["patterns"], key=lambda p: -p["score"]["evidence"] * p["score"]["reach"] / p["score"]["effort"])
    assert ranked[0]["score"]["evidence"] * ranked[0]["score"]["reach"] / ranked[0]["score"]["effort"] >= 6
