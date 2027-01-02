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


def test_every_practice_is_weighed_the_same_way_and_the_top_ones_have_a_step():
    q = json.loads((ROOT / "governance/queue.json").read_text("utf-8"))
    ids = {i["id"] for i in (q["items"] if isinstance(q, dict) else q)}
    s = G["scored"]
    scores = [r["score"] for r in s["practices"]]
    assert scores == sorted(scores, reverse=True)
    for r in s["practices"]:
        assert r["score"] == round(r["impact"] * r["evidence"] * r["gap"] / r["effort"], 1), r["id"]
        assert 1 <= r["impact"] <= 5 and 1 <= r["evidence"] <= 3 and 0 <= r["gap"] <= 3 and 1 <= r["effort"] <= 5, r["id"]
        assert r["source"].startswith("https://") and r["number"] and r["here"], r["id"]
        assert r.get("step") is None or r["step"] in ids, r["id"]
        assert r["score"] < s["cut"] or r.get("step"), f"{r['id']}: worth doing now, and no step is queued"
    assert sum(x >= s["cut"] for x in scores) <= len(scores) * 0.3, "the vital few only"


def test_all_one_hundred_are_there_and_nothing_unread_is_counted():
    d = json.loads((ROOT / "governance/giants-100.json").read_text("utf-8"))
    c = d["companies"]
    assert [r["rank"] for r in c] == list(range(1, 101)) and len({r["name"] for r in c}) == 100
    for r in c:
        for part in (r["do"], r["avoid"]):
            assert part["say"] and part["source"].startswith("https://") and isinstance(part["confirmed"], bool), r["name"]
        assert r["avoid"]["kind"] in d["kinds"] and not (r["avoid"]["kind"] == "none" and r["avoid"]["confirmed"]), r["name"]
    counted = [r["avoid"]["kind"] for r in c if r["avoid"]["confirmed"]]
    rule = next(p["text"] for p in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"] if p["id"] == "learn-from-the-giants")
    assert f"{counted.count('truth')} of {len(counted)} failures hid the truth" in rule and f"only {counted.count('door')} were break-ins" in rule
