"""tools/hosted_links.py (queue hosted-link-watch): a door or guide link on the hosted site that leads nowhere is found
within a day. check(base, fetch) crawls the start pages, finds href links on the same site once each, skips an outside
link, a mailto and an anchor, reports a 404 and a 200 page that answers with the home page's title (a soft 404), and
main exits 1 when anything is reported and 0 when not. Standard library only.
"""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("securax_hosted_links_t", ROOT / "tools" / "hosted_links.py")
hl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hl)

BASE = "https://example.test/"


def fake_site(extra=None, home_links=""):
    pages = {
        BASE: (200, f"<html><head><title>Home</title></head><body>{home_links}</body></html>"),
        BASE + "app/hub.html": (
            200,
            '<title>Hub</title>'
            '<a href="/docs/">Docs</a>'
            '<a href="/docs/">Docs again</a>'
            '<a href="https://other.test/x">Outside</a>'
            '<a href="mailto:someone@example.test">Mail</a>'
            '<a href="#top">Top</a>'
            '<img src="/app/icon.png">',
        ),
        BASE + "docs/": (200, '<title>Docs</title><a href="guide/">Guide</a>'),
        BASE + "docs/guide/": (200, "<title>Guide</title>"),
    }
    if extra:
        pages.update(extra)
    calls = []

    def fetch(url):
        calls.append(url)
        return pages.get(url, (404, "<title>Not found</title>"))

    return fetch, calls


def test_the_title_is_only_the_title_text():
    assert hl.parse("<title>Docs</title><p>body text</p>").title == "Docs"


def test_links_are_found_href_only_same_site_and_once_each():
    fetch, calls = fake_site()
    problems = hl.check(BASE, fetch)
    assert problems == []
    assert calls.count(BASE + "docs/") == 1
    assert BASE + "docs/guide/" in calls
    for skipped in (BASE + "app/icon.png", "https://other.test/x", "mailto:someone@example.test"):
        assert skipped not in calls
    assert not any(u.endswith("#top") for u in calls)


def test_a_link_inside_a_program_is_not_a_door():
    page = hl.parse("<a href='real.html'>x</a><script>h = '<a href=\"' + u + '\">';</script><SCRIPT type=x>'<a href=/door/>'</SCRIPT><a href='two.html'>y</a>")
    assert page.hrefs == ["real.html", "two.html"]


def test_a_404_is_reported():
    fetch, calls = fake_site(
        extra={BASE + "missing": (404, "<title>Not found</title>")},
        home_links='<a href="/missing">Missing</a>',
    )
    problems = hl.check(BASE, fetch)
    assert any("missing" in p and "404" in p for p in problems)


def test_a_200_page_with_the_home_title_is_a_soft_404():
    fetch, calls = fake_site(
        extra={BASE + "old-door": (200, "<html><head><title>Home</title></head></html>")},
        home_links='<a href="/old-door">Old door</a>',
    )
    problems = hl.check(BASE, fetch)
    assert any("old-door" in p for p in problems)
    assert any("title" in p.lower() or "soft" in p.lower() for p in problems)


class FakeResponse:
    status = 200
    headers = {"Content-Type": "text/html; charset=utf-8"}

    def read(self):
        return b"<html><head><title>Home</title></head></html>"

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def test_http_fetch_returns_the_status_and_body(monkeypatch):
    monkeypatch.setattr(hl.urllib.request, "urlopen", lambda req, timeout: FakeResponse())
    status, body = hl.http_fetch("https://example.test/")
    assert status == 200 and body == "<html><head><title>Home</title></head></html>"


def test_a_program_named_by_a_page_is_there_but_not_read(monkeypatch):
    kind = type("Js", (FakeResponse,), {"headers": {"Content-Type": "text/javascript"}})
    monkeypatch.setattr(hl.urllib.request, "urlopen", lambda req, timeout: kind())
    assert hl.http_fetch("https://example.test/ops.js") == (200, "")


def test_http_fetch_returns_the_http_error_code(monkeypatch):
    def refuse(req, timeout):
        raise hl.urllib.error.HTTPError(req.full_url, 404, "Not Found", {}, None)

    monkeypatch.setattr(hl.urllib.request, "urlopen", refuse)
    status, body = hl.http_fetch("https://example.test/gone")
    assert status == 404 and body == ""


def test_http_fetch_returns_a_network_failure_by_its_name(monkeypatch):
    def refuse(req, timeout):
        raise hl.urllib.error.URLError("no route to host")

    monkeypatch.setattr(hl.urllib.request, "urlopen", refuse)
    status, body = hl.http_fetch("https://example.test/gone")
    assert status == "URLError" and body == ""


def test_default_base_is_the_site_address():
    assert hl.site_base().startswith("https://")


def test_main_without_a_base_prints_the_next_step_and_exits_1(monkeypatch):
    good, _ = fake_site()
    monkeypatch.setattr(hl, "site_base", lambda: "")
    assert hl.main([], fetch=good) == 1


def test_exit_code_is_1_when_anything_is_reported_and_0_when_not():
    good, _ = fake_site()
    assert hl.main([BASE], fetch=good) == 0
    bad, _ = fake_site(
        extra={BASE + "gone": (404, "")},
        home_links='<a href="/gone">Gone</a>',
    )
    assert hl.main([BASE], fetch=bad) == 1
