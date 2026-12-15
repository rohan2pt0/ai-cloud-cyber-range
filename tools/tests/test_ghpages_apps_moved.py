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


def test_public_pages_stay_on_both_hosts_and_the_moved_page_has_a_way_out(tmp_path, monkeypatch):
    """No single point of failure: the data-free doors (architecture map, launcher) are served by the GitHub Pages copy too,
    the worker never is, and when the main address does not answer the moved page shows working links instead of an error."""
    monkeypatch.setattr(pp, "_second_host", lambda: "https://example.pages.dev/")
    src, dst = _site(tmp_path), tmp_path / "out"
    for n in pp.PUBLIC_KEEP["app"]:
        (src / "app" / n).write_text(f"<!-- {n} -->")
    (src / "portal").mkdir()
    (src / "portal" / "estate-map.html").write_text("<h1>map</h1>")
    pp.ghpages_copy(src, dst)
    names = sorted(p.name for p in (dst / "app").iterdir())
    assert names == sorted(set(pp.PUBLIC_KEEP["app"]) | {"index.html"}) and "sw.js" not in names
    assert "map.html" in pp.PUBLIC_KEEP["app"] and "hub.html" in pp.PUBLIC_KEEP["app"]
    page = (dst / "app" / "index.html").read_text()
    assert "not answering" in page and "mode:\"no-cors\"" in page
    for href in ("../app/map.html", "../portal/estate-map.html", "../docs/"):
        assert f'href="{href}"' in page
        assert (dst / "app" / href).resolve().exists(), href
    assert sorted(p.name for p in (dst / "vantage").iterdir()) == ["index.html"]
