"""The world matrix (governance/world-matrix.json; owner 2027-01-02: "keep comparing our life OS with this matrix"): gaps only close, each open one has a next step,
what is left out says why, and the comparison itself does not go stale."""
import datetime as dt
import json
import pathlib

M = json.loads((pathlib.Path(__file__).resolve().parents[1] / "world-matrix.json").read_text(encoding="utf-8"))
STATES = {"ahead", "level", "partly", "missing", "left-out"}


def test_every_part_is_whole():
    ids = [p["id"] for p in M["parts"]]
    assert len(ids) == len(set(ids)) >= 69, "a part is never dropped: a gap is closed, or left out with a reason"
    for p in M["parts"]:
        assert p["state"] in STATES and p["area"] and p["what"] and p["best"] and p["ours"], p["id"]
        assert p["state"] not in ("missing", "left-out") or p["next"], f"{p['id']}: a next step, or the reason it is left out"


def test_what_is_missing_only_goes_down():
    n = sum(p["state"] == "missing" for p in M["parts"])
    assert n == M["missing_most"], f"{n} missing, {M['missing_most']} written: lower missing_most when a gap closes, never raise it"
    assert M["missing_most"] <= 11


def test_the_comparison_is_looked_at_again():
    first, again = (dt.date.fromisoformat(M[k]) for k in ("compared", "compare_again"))
    assert 0 < (again - first).days <= 100, "every quarter"
