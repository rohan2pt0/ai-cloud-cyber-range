"""Every hosted page carries its own Content-Security-Policy (GitHub Pages sends no headers): tools/pages_csp.py.

The browser half of the proof (no violation, the Life OS boots, menu and backup work, an injected script is refused on a
strict page) is tools/pages_csp_browser.py; this file holds the policy itself, without a browser.
"""
import pathlib
import re
import sys

import pytest

TOOLS = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(TOOLS))
import pages_csp  # noqa: E402
import pwa_publish  # noqa: E402

CSP = re.compile(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', re.I)


def _directives(pol: str) -> dict[str, list[str]]:
    out = {}
    for part in pol.split(";"):
        bits = part.split()
        if bits:
            out[bits[0]] = bits[1:]
    return out


@pytest.fixture(scope="module")
def site(tmp_path_factory):
    out = tmp_path_factory.mktemp("site")
    res = pwa_publish.publish(out)
    assert not any(res[k] for k in ("app", "vantage", "command")), res
    return out


@pytest.fixture(scope="module")
def pages(site):
    found = {p.relative_to(site).as_posix(): p.read_text("utf-8") for app in pages_csp.APPS for p in (site / app).rglob("*.html")}
    assert {"app/index.html", "app/hub.html", "vantage/index.html", "command/index.html"} <= set(found)
    return found


def test_one_policy_at_the_top_of_head(pages):
    for rel, html in pages.items():
        assert len(CSP.findall(html)) == 1, rel
        head = re.search(r"<head(?:\s[^>]*)?>", html, re.I) or re.search(r"<html(?:\s[^>]*)?>", html, re.I)
        # only <meta charset> (which must stay in the first 1024 bytes) may come before the policy
        between = html[head.end():CSP.search(html).start()]
        assert re.fullmatch(r"\s*(<meta\s+charset=[\"']?[\w-]+[\"']?\s*/?>)?\s*", between, re.I), (rel, between[:120])
        assert '<meta name="referrer" content="strict-origin-when-cross-origin">' in html, rel


def test_every_page_closes_plugins_base_and_forms(pages):
    for rel, html in pages.items():
        d = _directives(CSP.search(html).group(1))
        # object-src 'none', or default-src 'none' with no object-src (the door's hand-written policy, held by test253)
        assert d.get("object-src", d.get("default-src")) == ["'none'"], rel
        assert d.get("base-uri") in (["'self'"], ["'none'"]), rel
        assert d.get("form-action") in (["'self'"], ["'none'"]), rel
        assert "frame-ancestors" not in d, rel   # ignored in a meta policy: claiming it would be false comfort
        assert not {"*", "http:"} & set(d.get("connect-src", [])), rel


def test_strict_pages_list_every_inline_script_and_nothing_unsafe(pages):
    strict = [r for r in pages if r not in pages_csp.INTERIM]
    assert len(strict) >= 3
    for rel in strict:
        html = pages[rel]
        script = _directives(CSP.search(html).group(1))["script-src"]
        assert "'unsafe-inline'" not in script and "'unsafe-eval'" not in script, rel
        for body in pages_csp.inline_scripts(html):
            assert pages_csp._sha(body) in script, (rel, body[:80])
        assert not pages_csp.HANDLER.search(html), f"{rel}: an inline handler would be blocked; use addEventListener"


def test_no_page_is_on_an_interim_policy(pages):
    """The Life OS was the last page with inline handlers (325 until 2026-12-29); none may come back."""
    assert pages_csp.INTERIM == {}
    assert not pages_csp.HANDLER.search(pages["app/index.html"])
    d = _directives(CSP.search(pages["app/index.html"]).group(1))
    assert "'unsafe-inline'" not in d["script-src"] and "'unsafe-eval'" not in d["script-src"] and "'wasm-unsafe-eval'" in d["script-src"]
    assert d["default-src"] == ["'self'"] and d["img-src"] == ["'self'", "data:", "blob:"]
    assert d["media-src"] == ["'self'", "blob:"]   # sound made on the device; never from another site


def test_the_page_itself_carries_the_rule_for_the_owners_server():
    """guiding-map/index.html is served as it is on the owner's own machine: its own tag must list exactly its own scripts."""
    html = (pathlib.Path(__file__).resolve().parents[2] / "guiding-map" / "index.html").read_text("utf-8")
    d = _directives(CSP.search(html).group(1))
    assert sorted(x for x in d["script-src"] if x.startswith("'sha256-")) == pages_csp.script_hashes(html)
    assert set(d["script-src"]) - set(pages_csp.script_hashes(html)) == {"'self'", "'wasm-unsafe-eval'"}
    assert html.count('http-equiv="Content-Security-Policy"') == 1 and html.index("Content-Security-Policy") < html.index("<script")


def test_stamping_twice_gives_one_policy():
    html = '<!doctype html><html><head><meta charset="utf-8"><title>t</title><script>var a=1</script></head><body></body></html>'
    once = pages_csp.stamp(html, "vantage/index.html")
    assert pages_csp.stamp(once, "vantage/index.html") == once
    assert pages_csp._sha("var a=1") in once


def test_script_text_inside_a_string_is_not_a_second_script():
    html = "<html><head><script>var w='<head><style>x{}</style>';</script></head></html>"
    assert pages_csp.inline_scripts(html) == ["var w='<head><style>x{}</style>';"]


def test_a_quoted_angle_bracket_and_data_blocks_are_handled():
    html = '<script data-x="a>b">var x=1</script><script type="application/json">{"a":1}</script>'
    assert pages_csp.inline_scripts(html) == ["var x=1"]


def test_a_head_inside_a_comment_is_refused_not_stamped_into_the_comment():
    with pytest.raises(ValueError):
        pages_csp.stamp("<!-- <head> --><html><head><title>t</title></head></html>", "vantage/x.html")


def test_an_unquoted_handler_is_counted():
    assert pages_csp.HANDLER.search("<img src=x onerror=alert(1)>")
    assert not pages_csp.HANDLER.search("var one = 1, online = true;")


def test_only_the_scanner_may_run_a_compiled_part_and_never_eval():
    assert "'wasm-unsafe-eval'" in pages_csp.policy("app/scan.html", "<html></html>")
    assert "'unsafe-eval'" not in pages_csp.policy("app/scan.html", "<html></html>").replace("'wasm-unsafe-eval'", "")
    assert "wasm" not in pages_csp.policy("app/story.html", "<html></html>")


def test_only_the_retry_of_a_missing_program_is_allowed_and_only_where_it_is():
    """The published Life OS is split in two files; its one handler fetches the program again (found by Lighthouse on 2026-12-29)."""
    page = '<html><head></head><script src="ops.0.js" onerror="gmOpsLost()"></script></html>'
    script = pages_csp.policy("app/index.html", page).split("script-src ")[1].split(";")[0]
    assert "'unsafe-hashes'" in script and pages_csp._sha("gmOpsLost()") in script and "'unsafe-inline'" not in script
    assert "'unsafe-hashes'" not in pages_csp.policy("app/index.html", page.replace("gmOpsLost()", "alert(1)"))
    assert "'unsafe-hashes'" not in pages_csp.policy("app/hub.html", page)
