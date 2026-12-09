"""The apps that hold a person's private data live only on their own origin (queue own-origin-hosting, slice 2): the GitHub
Pages copy of /app/, /vantage/ and /command/ becomes one page that sends the person to the same app on SECOND_HOST_URL,
keeping the #part. The site and docs stay on both hosts."""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("pwa_publish", ROOT / "tools" / "pwa_publish.py")
pp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pp)


def _site(tmp: pathlib.Path) -> pathlib.Path:
    src = tmp / "website"
    for sub in ("app", "vantage", "command"):
        (src / sub).mkdir(parents=True)
        (src / sub / "index.html").write_text("<h1>the app</h1>")
        (src / sub / "sw.js").write_text("// worker")
    (src / "index.html").write_text("<h1>site</h1>")
    (src / "docs").mkdir()
    (src / "docs" / "index.html").write_text("<h1>docs</h1>")
    return src


def test_apps_become_a_moved_page_and_the_site_is_kept(tmp_path, monkeypatch):
    monkeypatch.setattr(pp, "_second_host", lambda: "https://example.pages.dev/")
    src, dst = _site(tmp_path), tmp_path / "out"
    pp.ghpages_copy(src, dst)
    for sub in ("app", "vantage", "command"):
        assert sorted(p.name for p in (dst / sub).iterdir()) == ["index.html"]
        page = (dst / sub / "index.html").read_text()
        target = f"https://example.pages.dev/{sub}/"
        assert f'http-equiv="refresh" content="0; url={target}"' in page and f'href="{target}"' in page
        assert "location.replace" in page and "location.hash" in page and page.count("<script") == 1
    assert (dst / "index.html").read_text() == "<h1>site</h1>" and (dst / "docs" / "index.html").exists()
    assert (src / "app" / "sw.js").exists() and (src / "app" / "index.html").read_text() == "<h1>the app</h1>"


def test_without_a_second_host_everything_is_copied_unchanged(tmp_path, monkeypatch):
    monkeypatch.setattr(pp, "_second_host", lambda: "")
    src, dst = _site(tmp_path), tmp_path / "out"
    pp.ghpages_copy(src, dst)
    assert (dst / "app" / "index.html").read_text() == "<h1>the app</h1>" and (dst / "app" / "sw.js").exists()
