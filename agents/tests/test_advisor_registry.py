"""The one advisor registry (AI Council, 2026-12-21): agents/advisors.json is read by agents/personas.py and inlined into the
Life OS; neither keeps a list of its own. Each advisor declares the partitions it may read, and one that reads a sensitive
partition is local-only."""
import importlib.util
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("pers_reg", ROOT / "agents" / "personas.py")
P = importlib.util.module_from_spec(spec); sys.modules["pers_reg"] = P; spec.loader.exec_module(P)
REG = json.loads((ROOT / "agents" / "advisors.json").read_text("utf-8"))


def test_personas_come_from_the_registry():
    assert [a["id"] for a in REG["advisors"]] == list(P.PERSONAS)
    for a in REG["advisors"]:
        assert P.PERSONAS[a["id"]] == (a["name"], a["role"], a["consult"], a["expertise"])


def test_no_second_roster_in_the_life_os_source():
    ops = (ROOT / "guiding-map" / "ops.js").read_text("utf-8")
    # the old hand-kept list carried role strings such as "chief technology officer"; the app now reads GM_ADVISORS
    assert "chief technology officer" not in ops
    assert "GM_ADVISORS" in ops
    assert "advisors.json" in (ROOT / "guiding-map" / "build.js").read_text("utf-8")


def test_every_advisor_declares_remit_icon_and_partitions():
    parts = REG["partitions"]
    seen = set()
    for a in REG["advisors"]:
        assert re.fullmatch(r"[a-z]+", a["id"]) and a["id"] not in seen
        seen.add(a["id"])
        assert 10 <= len(a["remit"]) <= 120, a["id"]
        assert a["icon"] and a["short"]
        assert all(p in parts for p in a["reads"]), a["id"]


def test_sensitive_partition_means_local_only():
    sens = {k for k, v in REG["partitions"].items() if v["sensitive"]}
    assert {"money", "health", "family"} <= sens
    for a in REG["advisors"]:
        assert a["local_only"] == any(p in sens for p in a["reads"]), a["id"]


def test_wealth_reads_money_and_goals_only():
    fin = next(a for a in REG["advisors"] if a["id"] == "finance")
    assert fin["reads"] == ["money", "goals"] and fin["local_only"] is True


def test_scoped_context_keeps_only_declared_partitions():
    parts = {k: [f"fake {k} line"] for k in REG["partitions"]}
    for a in REG["advisors"]:
        ctx = P.scoped_context(a["id"], parts)
        named = set(re.findall(r"^\[([a-z]+)\]$", ctx, re.M))
        assert named == set(a["reads"]), a["id"]


def test_routines_name_known_advisors_and_kinds():
    ids = {a["id"] for a in REG["advisors"]}
    assert {r["id"] for r in REG["routines"]} == {"week-plan", "fire-review", "week-summary"}
    for r in REG["routines"]:
        assert r["advisor"] in ids and r["kind"] in {"tasks", "note"} and r["code"]


def test_council_order_is_a_short_unique_list():
    order = sorted(a["council"] for a in REG["advisors"] if "council" in a)
    assert order == list(range(1, len(order) + 1)) and 3 <= len(order) <= 8
