"""The papers register (governance/papers.json, docs/specs/ip-and-papers.md): nothing is claimed that was not measured, and nothing leaves with a gate shut."""
import datetime
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
R = json.loads((ROOT / "governance/papers.json").read_text("utf-8"))
LEFT = {"sent", "published"}


def test_every_claim_is_measured_with_proof_or_has_a_day():
    for p in R["papers"]:
        assert p["state"] in R["states"] and p["claims"] and datetime.date.fromisoformat(p["draft_by"])
        for c in p["claims"]:
            if c["state"] == "measured":
                assert (ROOT / c["evidence"]).exists(), (p["id"], c["claim"])
            else:
                assert c["state"] == "to measure" and c["by"] <= p["draft_by"], (p["id"], c["claim"])


def test_nothing_is_drafted_or_sent_too_early():
    for p in R["papers"]:
        measured = all(c["state"] == "measured" for c in p["claims"])
        assert set(p["gates_open"]) <= set(R["gates"])
        if p["state"] in LEFT | {"with the owner"}:
            assert measured, p["id"]
        if p["state"] in LEFT:
            assert set(p["gates_open"]) == set(R["gates"]), f"{p['id']}: a gate is still shut"


def test_each_paper_grows_from_work_we_do_anyway_and_has_somewhere_to_go():
    q = json.loads((ROOT / "governance/queue.json").read_text("utf-8"))
    ids = {i["id"] for i in (q["items"] if isinstance(q, dict) else q)}
    for p in R["papers"]:
        assert p["grows_from"] and set(p["grows_from"]) <= ids, p["id"]
        assert any(p["id"] in v["fits"] for v in R["venues"]), p["id"]
    for v in R["venues"]:
        assert v["source"].startswith("https://") and v["checked"] and v["reach"] in ("national", "international")


def test_papers_grow_together_but_reach_the_reader_one_at_a_time():
    days = sorted(datetime.date.fromisoformat(p["draft_by"]) for p in R["papers"])
    assert all((b - a).days >= 21 for a, b in zip(days, days[1:])), days


def test_a_paper_about_people_says_who_took_part_and_who_agreed():
    for p in R["papers"]:
        if {"trainer-that-sees", "face-the-room-next"} & set(p["grows_from"]):
            assert "consent" in p["people"] and "ethics" in p["people"], p["id"]


def test_a_venue_that_forbids_ai_help_is_offered_to_none_of_our_drafts():
    isaca = next(v for v in R["venues"] if v["name"].startswith("ISACA"))
    assert isaca["fits"] == [] and "no AI help" in isaca["note"]
