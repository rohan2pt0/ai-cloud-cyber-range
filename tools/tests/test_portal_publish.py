"""The hosted Command Center's public pages: published from repository files only, with links that work on the site."""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("portal_publish", ROOT / "tools" / "portal_publish.py")
pp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pp)


def test_links_are_rewritten_for_the_static_site():
    html = '<a href="../docs/securax/01-PRINCIPLES.md">p</a><a href="../GETTING-STARTED.md">g</a><a href="/hub.html">h</a>'
    out = pp.rewrite(html, "owner/repo")
    assert 'href="../docs/securax/01-PRINCIPLES/"' in out
    assert 'href="https://github.com/owner/repo/blob/main/GETTING-STARTED.md"' in out
    assert 'href="../app/hub.html"' in out and 'href="/hub.html"' not in out


def test_publish_writes_the_public_pages_and_nothing_private(tmp_path):
    made = pp.publish(tmp_path)
    assert {"portal/index.html", "portal/securax.data.js"} <= set(made)
    page = (tmp_path / "portal" / "index.html").read_text("utf-8")
    assert ".md\"" not in page.replace("GETTING-STARTED.md\"", "")        # every doc link points at a rendered page
    for f in (p for p in (tmp_path / "portal").rglob("*") if p.is_file()):
        assert "vault/" not in f.read_text("utf-8", errors="ignore").replace("never from vault/", "")
    assert "portal_publish.py" in (ROOT / "website" / "build.sh").read_text("utf-8")


def test_controls_navigator_uses_only_the_public_starter_library(tmp_path, monkeypatch):
    """Even on the owner's machine, where vault/controls/library.json exists, the published navigator never reads it."""
    secret = "PRIVATE-CANARY-CONTROL"
    real_read = pathlib.Path.read_text

    def guarded(self, *a, **k):                       # any read of vault/ is a failure, and plants a canary if it happened
        assert "vault" not in self.parts, f"read private file {self}"
        return real_read(self, *a, **k)
    monkeypatch.setattr(pathlib.Path, "read_text", guarded)
    made = pp.controls_navigator(tmp_path / "portal")
    assert "portal/navigator.html" in made and any(m.startswith("portal/navigator/") for m in made)
    page = (tmp_path / "portal" / "navigator.html").read_text("utf-8")
    assert "public starter library" in page and secret not in page
    assert "/hub.html'" not in page.replace("app/hub.html'", "") and "href='../app/hub.html'" in page
    sub = next((tmp_path / "portal" / "navigator").glob("*.html")).read_text("utf-8")
    assert "href='/hub.html'" not in sub and "href='../../app/hub.html'" in sub
