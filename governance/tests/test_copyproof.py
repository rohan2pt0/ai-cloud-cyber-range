"""Fingerprints of our own code (owner 2026-12-25): a copy is recognised even when renamed or minified, separate work never is,
and a seal shows any change, including one made to the seal itself."""
import json
import pathlib
import re
import sysconfig
import urllib.error

import pytest

from governance import copyproof as cp

ROOT = pathlib.Path(__file__).resolve().parents[2]
OURS = ROOT / "guiding-map" / "shared" / "water.js"


@pytest.fixture()
def small(monkeypatch):
    """Our index cut to a few real files, so the tests are quick; the comparison itself is the real one."""
    keep = ["guiding-map/shared/water.js", "guiding-map/shared/sky.js", "governance/copyproof.py", "governance/private_names.py"]
    monkeypatch.setattr(cp, "our_files", lambda root=ROOT: keep)


def test_a_plain_copy_with_other_spacing_and_no_comments_is_recognised(small, tmp_path):
    text = re.sub(r"(?m)^\s*//.*$", "", OURS.read_text("utf-8")).replace("  ", "\t")
    (tmp_path / "mine.js").write_text(text, "utf-8")
    r = cp.compare(tmp_path)
    assert r["notable"] and r["same_words_pct"] > 60 and r["where"][0]["ours"] == "guiding-map/shared/water.js"


def test_a_copy_with_every_name_changed_is_still_recognised(small, tmp_path):
    names = {}
    code = cp.TOKEN.sub(lambda m: m.group(0) if not re.match(r"[A-Za-z_$]", m.group(0)) or m.group(0) in cp.KEEP
                        else names.setdefault(m.group(0), f"zz{len(names)}"), OURS.read_text("utf-8"))
    (tmp_path / "renamed.js").write_text(code, "utf-8")
    r = cp.compare(tmp_path)
    assert r["same_words_pct"] < 20 < 60 < r["same_shape_pct"] and r["notable"], r


def test_separate_work_is_never_accused(small, tmp_path):
    std = pathlib.Path(sysconfig.get_paths()["stdlib"])
    for f in ("argparse.py", "zipfile/__init__.py", "json/decoder.py", "http/client.py"):
        if (std / f).is_file():
            r = cp.compare(std / f)
            assert not r["notable"] and r["same_words_pct"] < 1 and r["same_shape_pct"] < 2, (f, r)


def test_a_seal_shows_every_change_and_an_edited_seal_is_refused(tmp_path):
    s = cp.seal()
    assert s["count"] > 500 and re.fullmatch(r"[0-9a-f]{64}", s["root"])
    assert not any(re.search(r"node_modules|vantage/|(^|/)vault/", f) for f in s["files"])
    assert cp.verify(s) == {"changed": [], "missing": [], "added": []}
    f = next(iter(s["files"]))
    other = json.loads(json.dumps(s))
    other["files"][f] = "0" * 64
    with pytest.raises(ValueError, match="edited"):
        cp.verify(other)
    with pytest.raises(ValueError, match="not a code seal"):
        cp.verify({"kind": "x"})


KEY, OTHER = bytes(range(32)), bytes(range(1, 33))
PAGE = "".join(f"a{i}{{color:rgba({i},{i * 3 % 256}, 9,.{i % 80 + 10})}}\n" for i in range(120)) + 'b{color:rgba(5,15,9,.15)}'


def test_marks_are_read_by_their_owner_only_and_name_the_version(tmp_path):
    text, n = cp.mark(PAGE, KEY, "a" * 40)
    assert n == cp.MARKS
    f = tmp_path / "copy.html"
    f.write_text(re.sub(r"rgba\((\d+),(\d+),(\d+),\.", r"rgba(\1, \2, \3, 0.", text), "utf-8")      # reformatted
    r = cp.check(f, KEY, ["b" * 40, "a" * 40])
    assert r["ours"] and r["owner_marks"] == 32 and r["version"] == "a" * 12
    assert not cp.check(f, OTHER, ["a" * 40])["ours"], "another key proves nothing"
    f.write_text(PAGE, "utf-8")
    assert not cp.check(f, KEY, ["a" * 40])["ours"], "an unmarked page is not claimed"
    half = "\n".join(text.splitlines()[::3])
    f.write_text(half, "utf-8")
    assert cp.check(f, KEY, [])["ours"], "a third of the page is enough"


def test_a_mark_changes_nothing_a_person_can_see():
    text, _ = cp.mark(PAGE, KEY, "a" * 40)
    old = [float("." + m[4]) for m in cp.COLOUR.finditer(PAGE)]
    new = [float("0." + x) for x in re.findall(r"rgba\([^)]*,\s*\.(\d+)\)", text)]
    assert len(old) == len(new) and max(abs(a - b) for a, b in zip(old, new)) < 0.01
    assert cp.mark(text, KEY, "a" * 40)[0].count("rgba") == PAGE.count("rgba")


def test_chance_is_never_called_a_mark(tmp_path):
    """Pages full of four-digit colours that nobody marked."""
    import random
    rnd = random.Random(7)
    f = tmp_path / "x.css"
    for _ in range(30):
        f.write_text("".join(f"rgba({rnd.randrange(256)},{rnd.randrange(256)},9,.{rnd.randrange(1000, 9999)})" for _ in range(300)), "utf-8")
        assert not cp.check(f, KEY, ["%040x" % i for i in range(200)])["ours"]


def test_without_a_key_the_page_is_published_unchanged(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_VAULT_DIR", str(tmp_path))
    monkeypatch.delenv("COPY_MARK_KEY", raising=False)
    f = tmp_path / "p.html"
    f.write_text(PAGE, "utf-8")
    assert cp.main(["mark", str(f)]) == 0 and f.read_text("utf-8") == PAGE
    assert cp.main(["newkey"]) == 0 and cp.key_file().stat().st_mode & 0o077 == 0
    assert cp.main(["newkey"]) == 1, "a key is never overwritten: its marks would be lost"


def test_the_weekly_search_never_calls_silence_an_all_clear():
    own = "me/mine"
    quiet = cp.watch(own, lambda s: [], n=3, seed="w", pause=0)
    assert quiet["control"] == 0 and not quiet["found"], "our own repository missing means the search did not look"
    hit = cp.watch(own, lambda s: [own, "you/copy"], n=3, seed="w", pause=0)
    assert hit["found"] == {"you/copy": 3} and hit["control"] == 3
    a, b = cp.canaries(8, "week 1", True), cp.canaries(8, "week 2", True)
    assert len(a) == 8 and set(a) != set(b) and all(s.count(" ") >= 7 for s in a)


def test_the_search_waits_when_asked_to_and_still_never_guesses():
    import email.message
    import urllib.error
    slept, left = [], [2]

    def busy(_):
        if left[0]:
            left[0] -= 1
            h = email.message.Message()
            if left[0]:
                h["Retry-After"] = "42"
            raise urllib.error.HTTPError("u", 429, "Too Many Requests", h, None)
        return ["me/mine"]
    assert cp.patient(busy, sleep=slept.append)("x") == ["me/mine"] and slept == [43, 60]
    left[0] = 99
    with pytest.raises(urllib.error.HTTPError):
        cp.patient(busy, tries=3, sleep=slept.append)("x")


class _Store:
    """A stand-in for the owner's Cloudflare project settings."""
    def __init__(self, have=None, keeps=True):
        self.vars, self.keeps, self.writes = dict(have or {}), keeps, 0

    def __call__(self, body=None):
        if body:
            self.writes += 1
            if self.keeps:
                self.vars.update(body["deployment_configs"]["production"]["env_vars"])
        return self.vars


def test_the_key_makes_itself_once_and_is_used_only_when_it_was_really_kept():
    s = _Store()
    assert cp.cloud_key(False, s) == "" and s.writes == 0, "looking never makes one"
    k = cp.cloud_key(True, s)
    assert re.fullmatch(r"[0-9a-f]{64}", k) and s.writes == 1
    assert cp.cloud_key(True, s) == k and s.writes == 1, "the same key for ever: a new one could not read the old marks"
    assert cp.cloud_key(True, _Store(keeps=False)) == "", "a key that was not kept is never used"


def test_a_key_store_that_does_not_answer_leaves_the_page_as_it_was(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("SECURAX_VAULT_DIR", str(tmp_path))
    monkeypatch.delenv("COPY_MARK_KEY", raising=False)
    monkeypatch.setenv("CF_TOKEN", "fake-token-value")
    monkeypatch.setenv("CF_ACCOUNT", "fake")
    monkeypatch.setattr(cp, "cloud_key", lambda create: (_ for _ in ()).throw(OSError("fake-token-value")))
    f = tmp_path / "p.html"
    f.write_text(PAGE, "utf-8")
    assert cp.main(["mark", str(f)]) == 1 and f.read_text("utf-8") == PAGE
    assert "fake-token-value" not in capsys.readouterr().out


def test_a_website_is_read_with_its_own_scripts_only(tmp_path):
    got = []

    def get(u):
        got.append(u)
        return u, '<script src="/a.js"></script><script src="https://cdn.example/x.js"></script><link href="s.css" rel=stylesheet>' if u.endswith("/") else "x"
    assert cp.fetch_site("https://site.example/", tmp_path, get) == 3
    assert got == ["https://site.example/", "https://site.example/a.js", "https://site.example/s.css"]


@pytest.mark.parametrize("bad", ["http://example.com/", "https://127.0.0.1/", "https://10.0.0.8/", "https://169.254.169.254/latest", "file:///etc/passwd", "https://u:p@example.com/", ""])
def test_only_public_https_addresses_are_read(bad):
    with pytest.raises((ValueError, OSError)):
        cp._public(bad)


def test_the_marks_stay_out_of_the_repository_and_nothing_calls_home():
    docs = (ROOT / ".github" / "workflows" / "docs.yml").read_text("utf-8")
    assert docs.index("copyproof.py mark") < docs.index("pages deploy website") and "secrets.COPY_MARK_KEY" in docs
    assert not cp.MARKED.search((ROOT / "guiding-map" / "ops.js").read_text("utf-8")), "a marked colour was committed"
    src = (ROOT / "governance" / "copyproof.py").read_text("utf-8")
    assert not re.search(r"\beval\(|\bexec\(", src), "suspect code never runs"
    assert set(re.findall(r"https://[a-z.]+", src)) - {"https://"} <= {"https://api.github.com", "https://api.cloudflare.com", "https://github.com",
                                                                       "https://www.google.com", "https://www.bing.com", "https://publicwww.com", "https://sourcegraph.com"}
    assert "It PROVES; it does not PREVENT" in cp.__doc__ and "never a verdict" in cp.__doc__


def test_every_release_carries_its_seal_and_signs_it():
    y = (ROOT / ".github" / "workflows" / "release.yml").read_text("utf-8")
    assert y.index("copyproof.py seal --out") < y.index("sha256sum -- *") < y.index("attest-build-provenance"), "sealed first, then signed"


def test_a_search_that_stops_answering_keeps_what_it_said():
    """2026-12-28: the weekly watch gave up after seven minutes and threw every answer away, so nobody had looked."""
    def refusing(after, said):
        asked = []

        def ask(s):
            asked.append(s)
            if len(asked) > after:
                raise urllib.error.HTTPError("https://api.github.com", 429, "Too Many Requests", {}, None)
            return said
        return ask
    r = cp.watch("me/mine", refusing(2, ["me/mine", "you/copy"]), n=5, seed="w", pause=0)
    assert r == {"looked": 2, "control": 2, "found": {"you/copy": 2}}
    with pytest.raises(urllib.error.HTTPError):
        cp.watch("me/mine", refusing(0, []), n=5, seed="w", pause=0)
    slept = []
    with pytest.raises(urllib.error.HTTPError):
        cp.patient(refusing(0, []), sleep=slept.append)("x")
    assert slept == [30, 60, 90, 300, 300, 300, 300]


def test_a_marked_page_may_still_run_its_own_program(tmp_path, monkeypatch, capsys):
    """29 December 2026 to 2 January 2027: the marks came after the safety policy, so every new visitor of the public copy met a dead form."""
    import importlib
    import sys
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
    csp = importlib.import_module("pages_csp")
    cols = "".join(f"rgba({i},{i * 2},{i * 3},.{10 + i})|" for i in range(1, 60))
    app = tmp_path / "app"
    app.mkdir()
    page = app / "index.html"
    page.write_text(csp.stamp(f'<html><head><meta charset="utf-8"></head><body><script>var c="{cols}";start()</script></body></html>', "app/index.html"), "utf-8")
    plain = page.read_text("utf-8")
    assert csp.refused(plain) == [] and len(csp.refused(cp.mark(plain, b"k" * 32, "c" * 12)[0])) == 1, "a mark alone breaks the page"
    monkeypatch.setattr(cp, "load_key", lambda create=False: b"k" * 32)
    assert cp.main(["mark", str(page)]) == 0
    now = page.read_text("utf-8")
    assert now != plain and csp.refused(now) == [] and csp.main(["check", str(tmp_path)]) == 0
    page.write_text(plain.replace("start()", "other()"), "utf-8")
    assert csp.main(["check", str(tmp_path)]) == 1 and "cannot start" in capsys.readouterr().out


def test_the_publish_step_looks_last_and_looks_again_at_the_live_page():
    y = (pathlib.Path(__file__).resolve().parents[2] / ".github/workflows/docs.yml").read_text("utf-8")
    assert y.index("copyproof.py mark") < y.index("pages_csp.py check website") < y.index("pages deploy website") < y.index("pages_csp.py check https://")
