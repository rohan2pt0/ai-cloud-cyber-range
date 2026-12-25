"""The daily check for known holes finds what is pinned, names each hole once, and never reads silence as safe."""
import json

from tools import vuln_check as V

FILES = {
    "a/requirements.txt": "fake-py==1.2.3  # why\nranged>=2\nextra[x]==4.5\n",
    "b/package-lock.json": json.dumps({"packages": {"": {"version": "9"}, "node_modules/fake-js": {"version": "7.0.6"}, "node_modules/x/node_modules/@s/deep": {"version": "1.0.0"}}}),
    ".github/workflows/w.yml": "- uses: own/act/sub@" + "a" * 40 + "  # v3.1.0\n- uses: ./local\n",
}


def test_every_kind_of_pin_is_read():
    assert set(V.pins(FILES)) == {("PyPI", "fake-py", "1.2.3"), ("PyPI", "extra", "4.5"), ("npm", "fake-js", "7.0.6"),
                                  ("npm", "@s/deep", "1.0.0"), ("GitHub Actions", "own/act", "3.1.0")}


def fake(path, data=None):
    if path == "querybatch":
        return {"results": [{"vulns": [{"id": "GHSA-1"}, {"id": "PYSEC-1"}, {"id": "GHSA-old"}]} if q["package"]["name"] == "fake-js" else {} for q in data["queries"]]}
    return {"vulns/GHSA-1": {"summary": "bad", "database_specific": {"severity": "CRITICAL"},
                             "affected": [{"package": {"name": "fake-js"}, "ranges": [{"events": [{"introduced": "0"}, {"fixed": "7.1.0"}]}]}]},
            "vulns/PYSEC-1": {"aliases": ["GHSA-1"]}, "vulns/GHSA-old": {"withdrawn": "2026-01-01"}}[path]


def test_a_hole_is_named_once_with_its_fix_and_where():
    got = V.holes(V.pins(FILES), fake)
    assert [(h["severity"], h["name"], h["fixed"], h["files"]) for h in got] == [("CRITICAL", "fake-js", ["7.1.0"], ["b/package-lock.json"])]


def test_a_high_hole_or_no_answer_is_red(monkeypatch, capsys):
    monkeypatch.setattr(V, "holes", lambda found: [{"severity": "HIGH", "name": "x", "version": "1", "id": "G", "what": "", "fixed": [], "files": ["f"]}])
    assert V.main() == 1
    monkeypatch.setattr(V, "holes", lambda found: [])
    assert V.main() == 0

    def dead(found):
        raise OSError
    monkeypatch.setattr(V, "holes", dead)
    assert V.main() == 1 and "nothing was checked" in capsys.readouterr().out
