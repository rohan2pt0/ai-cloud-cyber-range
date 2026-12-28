"""A change from outside says it is theirs to give (gate contributions-signed-off). Fake names only."""
import importlib.util
import io
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("sign_off", ROOT / "tools" / "sign_off.py")
so = importlib.util.module_from_spec(_s)
_s.loader.exec_module(so)


def commit(msg, mail="ann@example.test", parents=1):
    return {"sha": "abcdef0123", "parents": [{}] * parents, "commit": {"message": msg, "author": {"email": mail}}}


def test_only_the_authors_own_line_counts():
    good = commit("Fix a word\n\nSigned-off-by: Ann Example <Ann@example.test>")
    assert so.missing([good, commit("Merge", parents=2)]) == []
    for bad in ("Fix", "Fix\n\nSigned-off-by: Bob <bob@example.test>", "Signed-off-by: ann", "x Signed-off-by: Ann <ann@example.test>"):
        assert len(so.missing([good, commit(bad)])) == 1, bad


def test_it_fails_closed_and_says_how(monkeypatch, capsys):
    for doc, code in (([[]], 1), ([[commit("Fix")]], 1), ([[commit("Fix\n\nSigned-off-by: Ann <ann@example.test>")]], 0)):
        monkeypatch.setattr("sys.stdin", io.StringIO(json.dumps(doc)))
        assert so.main() == code
    assert "git rebase --signoff" in capsys.readouterr().out


def test_the_check_runs_nothing_of_the_change_and_is_explained():
    y = (ROOT / ".github/workflows/sign-off.yml").read_text("utf-8")
    assert "pull_request_target" not in y and "base.sha" in y and "write" not in re.sub(r"#.*", "", y) and "secrets." not in y
    assert "Signed-off-by" in (ROOT / "CONTRIBUTING.md").read_text("utf-8")
