"""The shelf of papers (governance/paper_shelf.py): private files, one page behind the sign-in, and no way for a name or a title to do harm."""
import pathlib
import subprocess

import pytest

from governance import paper_shelf as P

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_a_word_file_is_one_tap_away_and_the_version_before_is_kept(tmp_path):
    f = tmp_path / "My Paper (1).docx"
    for n in range(8):
        f.write_bytes(b"version %d" % n)
        name = P.add(str(f), "Notes & <numbers>", tmp_path, "2027-01-02")
    assert name == "my-paper-1-.docx" and (tmp_path / "portal/papers" / name).read_bytes() == b"version 7"
    page = (tmp_path / "portal/papers/index.html").read_text("utf-8")
    assert f'download href="{name}"' in page and "Notes &amp; &lt;numbers&gt;" in page and "<numbers>" not in page
    assert len(list((tmp_path / "vault/papers/before").iterdir())) == P.KEEP
    assert (tmp_path / "vault/papers" / name).stat().st_mode & 0o077 == 0


def test_only_documents_go_on_it(tmp_path):
    bad = tmp_path / "x.html"
    bad.write_text("<script>")
    (tmp_path / "y.docx").symlink_to("/etc/hostname")
    for f in (bad, tmp_path / "none.docx", tmp_path / "y.docx"):
        with pytest.raises(ValueError):
            P.add(str(f), root=tmp_path)


def test_a_file_taken_off_leaves_the_page(tmp_path):
    f = tmp_path / "a.pdf"
    f.write_bytes(b"x")
    P.add(str(f), root=tmp_path)
    (tmp_path / "vault/papers/a.pdf").unlink()
    P.show(tmp_path)
    assert not (tmp_path / "portal/papers/a.pdf").exists() and "Nothing here yet" in (tmp_path / "portal/papers/index.html").read_text("utf-8")


def test_neither_copy_can_enter_the_repository_and_the_public_site_has_no_door_to_it():
    for p in ("portal/papers/a.docx", "portal/papers/index.html", "vault/papers/a.docx"):
        assert subprocess.run(["git", "check-ignore", "-q", p], cwd=ROOT).returncode == 0, p
    hub = (ROOT / "guiding-map/hub.html").read_text("utf-8")
    line = next(x for x in hub.split("\n") if "Your papers" in x)
    assert "portal/papers/" in line and "home:1" in line and "!a.home || DOOR" in hub


def test_the_page_shows_what_is_growing_and_what_new_work_could_become_a_paper(tmp_path):
    import json
    (tmp_path / "governance").mkdir()
    paper = {"title": "A <b>", "state": "growing", "grows_from": ["used"], "draft_by": "2027-04-05", "claims": [
        {"claim": "later", "state": "to measure", "by": "2027-03-20"}, {"claim": "sooner", "state": "to measure", "by": "2027-03-01"},
        {"claim": "done", "state": "measured", "by": "2027-02-01"}]}
    (tmp_path / "governance/papers.json").write_text(json.dumps({"papers": [paper, {**paper, "title": "Gone", "state": "dropped"}], "not_a_paper": ["dull"]}))
    done = [{"id": i, "state": "done", "next": n, "added": "2027-01-01"} for i, n in
            (("used", "measured"), ("dull", "measured"), ("new-thing", "Measured twice"), ("plain", "built"))]
    (tmp_path / "governance/queue.json").write_text(json.dumps(done))
    page = P.show(tmp_path).read_text("utf-8")
    assert "Growing now (1)" in page and "1 of 3 facts measured" in page and "1 March 2027: sooner" in page and "A &lt;b&gt;" in page
    assert "could become a paper: new thing." in page and "Gone" not in page


def test_the_public_site_says_where_the_drafts_are_and_names_none(tmp_path):
    out = tmp_path / "portal/papers/index.html"
    assert P.main(["--public", str(out)]) == 0
    page = out.read_text("utf-8")
    assert "private" in page and "your own address" in page and ".docx" not in page and "Growing now" not in page
    assert "governance/paper_shelf.py --public website/portal/papers/index.html" in (ROOT / "website/build.sh").read_text("utf-8")
