"""Fingerprints of our own code (owner 2026-12-25): a copy is recognised even when renamed or minified, separate work never is,
and a seal shows any change, including one made to the seal itself."""
import json
import pathlib
import re
import sysconfig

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


def test_it_only_reads_and_never_overclaims():
    src = (ROOT / "governance" / "copyproof.py").read_text("utf-8")
    assert not re.search(r"^\s*(import|from) (urllib|socket|requests|http)\b|\beval\(|\bexec\(", src, re.M), "offline, and suspect code never runs"
    assert "It PROVES; it does not PREVENT" in cp.__doc__ and "never a verdict" in cp.__doc__


def test_every_release_carries_its_seal_and_signs_it():
    y = (ROOT / ".github" / "workflows" / "release.yml").read_text("utf-8")
    assert y.index("copyproof.py seal --out") < y.index("sha256sum -- *") < y.index("attest-build-provenance"), "sealed first, then signed"
