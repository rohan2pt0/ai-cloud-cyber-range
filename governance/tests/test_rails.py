"""Own the rails (owner, 2026-12-27): every engine of ours is listed once, is really used, and no outside part can stop it."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAILS = json.loads((ROOT / "governance/rails.json").read_text("utf-8"))["rails"]


def test_every_engine_exists_is_used_and_names_its_next_step():
    assert len({r["id"] for r in RAILS}) == len(RAILS)
    for r in RAILS:
        assert r["state"] in ("used", "rail") and r["makes"] and r["next"], r["id"]
        assert all((ROOT / f).is_file() for f in r["files"] + r["used_by"]), r["id"]
        assert r["state"] == "rail" or (r["files"] and r["used_by"]), f"{r['id']}: an engine nobody uses is not an engine"


def test_the_products_named_really_use_the_studio():
    page = (ROOT / "guiding-map/story.html").read_text("utf-8")
    assert "studio/film.js" in page and "story/score.mp3" in page and "SXStory" in page
    assert "window.SXFilm = SXFilm" in (ROOT / "guiding-map/studio/film.js").read_text("utf-8")


def test_no_outside_part_can_stop_us():
    for r in RAILS:
        for part in r["leans_on"]:
            assert part["part"] and len(part["if_gone"].split()) > 4, f"{r['id']}: say what we do when {part['part']} is gone"


def test_the_principle_is_one_every_session_reads():
    ids = [p["id"] for p in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"]]
    assert "own-the-rails" in ids and "`own-the-rails`" in (ROOT / "AGENTS.md").read_text("utf-8")
