"""Learn from the giants (governance/giants.json): every lesson has a first-hand source and a place that holds it, or a dated step."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
G = json.loads((ROOT / "governance/giants.json").read_text("utf-8"))
ROWS = G["adopt"] + G["avoid"]
NEWS = ("bbc.", "cnn.", "reuters.", "wikipedia.", "medium.com", "forbes.", "x.com", "twitter.")


def test_each_lesson_has_a_first_hand_source_and_a_place_that_holds_it():
    q = json.loads((ROOT / "governance/queue.json").read_text("utf-8"))
    ids = {i["id"] for i in (q["items"] if isinstance(q, dict) else q)}
    assert len({r["id"] for r in ROWS}) == len(ROWS)
    for r in ROWS:
        assert r["source"].startswith("https://") and not any(n in r["source"] for n in NEWS), r["id"]
        assert r["who"] and r["do"] and r["fact"] and r["here"], r["id"]
        assert all((ROOT / h).exists() for h in r["here"]), r["id"]
        assert r.get("step") is None or r["step"] in ids, r["id"]


def test_the_list_stays_the_vital_few():
    assert 5 <= len(G["adopt"]) <= 8 and 5 <= len(G["avoid"]) <= 8


def test_every_builder_reads_it_and_the_doc_shows_it():
    text = next(p["text"] for p in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"] if p["id"] == "learn-from-the-giants")
    assert "everyone at once" in text and "Size is not proof" in text
    assert "`learn-from-the-giants`" in (ROOT / "AGENTS.md").read_text("utf-8")
    doc = (ROOT / "docs/securax/108-HOW-GIANTS-ROSE-AND-FELL.md").read_text("utf-8")
    assert all(r["source"] in doc for r in ROWS)
