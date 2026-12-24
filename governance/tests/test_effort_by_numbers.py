"""Effort by the numbers (principle effort-by-numbers, owner 2026-12-24): every build starts from who it serves and how many they are."""
import datetime
import json
import pathlib
import re

from lifecycle import brief

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = json.loads((ROOT / "governance" / "effort.json").read_text())


def test_the_split_adds_up_and_every_group_has_a_number_a_trend_a_source_and_a_trigger():
    groups = DATA["groups"]
    assert sum(g["effort"] for g in groups) == 100
    assert [g["effort"] for g in groups] == sorted((g["effort"] for g in groups), reverse=True)
    for g in groups:
        assert re.search(r"\d", g["number"]), f"{g['id']}: a number"
        assert g["source"].startswith("https://"), f"{g['id']}: a source"
        assert g["who"] and g["trend"] and g["more_when"], f"{g['id']}: who, trend and when it earns more"


def test_the_figures_carry_a_review_date_within_a_year():
    updated, review = (datetime.date.fromisoformat(DATA[k]) for k in ("updated", "review_by"))
    assert datetime.timedelta(0) < review - updated <= datetime.timedelta(days=366)


def test_the_rules_and_every_brief_start_from_it():
    ids = [p["id"] for p in json.loads((ROOT / "governance" / "principles.json").read_text())["principles"]]
    assert "effort-by-numbers" in ids
    assert "`effort-by-numbers`" in (ROOT / "AGENTS.md").read_text()
    for files, task in ((["guiding-map/ops.js"], "a button on Today"), (["governance/oskit.py"], "a new report")):
        first = brief.checks(files, task)[0]
        assert "effort-by-numbers" in first
        for g in DATA["groups"]:
            assert f"{g['effort']}%" in first
