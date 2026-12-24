"""The PUBLISHED apps are minified and carry a licence notice (tools/pwa_protect.py). Copying a web app cannot be prevented;
this holds that a published copy is harder to read, says whose it is, still works, and that the sources are never touched.
The real-browser proof (same text, no page error, no policy violation) is in the pull request."""
import importlib.util
import os
import pathlib
import shutil
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import pwa_protect  # noqa: E402

spec = importlib.util.spec_from_file_location("pwa_publish_protect_t", ROOT / "tools" / "pwa_publish.py")
pp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pp)

HAVE = bool(shutil.which("node")) and (pwa_protect.MINIFY_DIR / "node_modules" / "esbuild").is_dir()
# where SECURAX_REQUIRE_MINIFY=1 is set (CI) a missing minifier fails these tests instead of skipping them
needs_tool = pytest.mark.skipif(not HAVE and os.environ.get("SECURAX_REQUIRE_MINIFY") != "1", reason="run npm ci in tools/minify")
SOURCES = ["index.html", "hub.html", "govern.html", "sw.js", "features.js", "vantage/index.html", "vantage/sw.js",
           "command/index.html", "command/door.js", "command/door-logic.js", "command/sw.js", "command/door.css", "command/lux.css"]


def _ours(out):
    return pwa_protect._files(out)


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    before = {f: (ROOT / "guiding-map" / f).read_bytes() for f in SOURCES}
    plain, mini = tmp_path_factory.mktemp("plain"), tmp_path_factory.mktemp("mini")
    pp.publish(plain)
    res = pp.publish(mini, protect=True, strict=True)
    assert {f: (ROOT / "guiding-map" / f).read_bytes() for f in SOURCES} == before, "publishing changed a source file"
    return plain, mini, res


@needs_tool
def test_comments_go_and_the_files_shrink(built):
    plain, mini, res = built
    assert res["protect"]["minified"] and res["protect"]["after"] < res["protect"]["before"] * 0.85
    html = (mini / "app" / "index.html").read_text("utf-8")
    assert "ops.js INLINED below by build.js" not in html and "Boot veil (owner" not in html
    assert "/* Failsafe" not in html
    assert "const SHELL=[" in (mini / "app" / "sw.js").read_text("utf-8")
    for rel in ("app/sw.js", "command/door.js"):
        assert (mini / rel).stat().st_size < (plain / rel).stat().st_size, rel


@needs_tool
def test_top_level_names_and_properties_are_kept_and_locals_shortened():
    src = ("function goTab(id){ var aVeryLongLocalName = id; window.gmThing = { longProperty: aVeryLongLocalName }; }\n"
           "var TABS = [];\n(function(){ window.gmCalm = function(){ return '</' + 'script>'; }; })();\n")
    out = pwa_protect.minify([{"name": "t", "kind": "js", "module": False, "code": src}])[0]
    for name in ("function goTab(", "gmThing", "longProperty", "TABS", "gmCalm"):
        assert name in out, name
    assert "aVeryLongLocalName" not in out and "</script" not in out


@needs_tool
def test_every_published_script_parses(built, tmp_path):
    _, mini, _ = built
    n = 0
    for p in _ours(mini):
        if p.suffix == ".js":
            bodies = [p.read_text("utf-8")]
        elif p.suffix == ".html":
            bodies = [m.group(3) for m, kind in pwa_protect._blocks(p.read_text("utf-8")) if kind == "js"]
        else:
            continue
        for body in bodies:
            f = tmp_path / f"s{n}.js"
            f.write_text(body, "utf-8")
            n += 1
            run = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
            assert run.returncode == 0, (p, run.stderr[:300])
    assert n > 10


@needs_tool
def test_each_published_page_and_script_starts_with_the_licence_notice(built):
    _, mini, res = built
    holder = next(ln for ln in (ROOT / "LICENSE").read_text("utf-8").splitlines() if ln.startswith("Copyright "))
    for p in _ours(mini):
        if p.suffix == ".css":
            continue
        head = p.read_text("utf-8")[:600]
        assert holder in head and "FSL-1.1-MIT" in head and "competing product is not allowed" in head, p
        assert f"build {res['build']['label']}" in head, p


@needs_tool
def test_font_licences_stay_and_third_party_files_are_untouched(built):
    _, mini, _ = built
    assert "Open Font License" in (mini / "command" / "lux.css").read_text("utf-8")
    assert "Open Font License" in (mini / "app" / "index.html").read_text("utf-8")
    for p in (ROOT / "guiding-map" / "ocr").iterdir():
        assert (mini / "app" / "ocr" / p.name).read_bytes() == p.read_bytes(), p.name


def test_without_the_tool_a_laptop_still_publishes_and_says_so(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(pp.pwa_protect, "MINIFY_DIR", tmp_path / "no-tool")
    monkeypatch.delenv("SECURAX_REQUIRE_MINIFY", raising=False)
    assert pp.main([str(tmp_path / "site")]) == 0
    assert "READABLE (not minified)" in capsys.readouterr().out
    html = (tmp_path / "site" / "app" / "index.html").read_text("utf-8")
    assert "ops.js INLINED below by build.js" in html and "competing product" in html[:600]


def test_the_deploy_fails_when_minify_fails(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(pp.pwa_protect, "MINIFY_DIR", tmp_path / "no-tool")
    monkeypatch.setenv("SECURAX_REQUIRE_MINIFY", "1")
    assert pp.main([str(tmp_path / "site")]) == 1
    assert "nothing is published readable" in capsys.readouterr().out


def test_the_deploy_workflows_install_the_pinned_minifier_and_require_it():
    lock = (ROOT / "tools" / "minify" / "package-lock.json").read_text("utf-8")
    assert '"esbuild": "0.28.2"' in (ROOT / "tools" / "minify" / "package.json").read_text("utf-8") and '"integrity"' in lock
    for f in (".github/workflows/docs.yml", ".github/workflows/devsecops.yml", ".gitlab-ci.yml"):
        text = (ROOT / f).read_text("utf-8")
        assert "tools/minify" in text and "npm ci --ignore-scripts" in text and "SECURAX_REQUIRE_MINIFY" in text, f
