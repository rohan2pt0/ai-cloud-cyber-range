#!/usr/bin/env python3
"""Every link on the hosted site works, checked daily (queue hosted-link-watch).

    python3 tools/hosted_links.py [BASE]     start at /app/hub.html, /docs/ and /, follow same-site href links,
                                             and report a link that answers 404 or a 200 page that shows the
                                             home page's title for another address (a soft 404).
                                             BASE defaults to SITE_URL from brand.env.

An outside link, a mailto and an anchor are skipped. Each address is checked once. Exit 1 when anything is
reported, 0 when not. Standard library only.
"""
from __future__ import annotations

import argparse
import html.parser
import importlib.util
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
STARTS = ("/app/hub.html", "/docs/", "/")
SCRIPT = re.compile(r"<(script|template)\b.*?</\1\s*>", re.S | re.I)
SKIP = ("mailto:", "tel:", "javascript:", "data:", "blob:")


class Page(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs: list[str] = []
        self.title = ""
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self._in_title = True
        href = (a.get("href") or "").strip()
        if href:
            self.hrefs.append(href)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def parse(body: str) -> Page:
    """What a person can tap: a link written inside a program is a piece of text, not a door (19 false alarms on the first real run)."""
    p = Page()
    p.feed(SCRIPT.sub("", body))
    return p


def from_base(base: str, path: str) -> str:
    return base if path == "/" else urllib.parse.urljoin(base, path.lstrip("/"))


def same_site_url(page_url: str, href: str, base: str) -> str | None:
    href = href.strip()
    if not href or href.startswith("#") or href.lower().startswith(SKIP):
        return None
    parts = urllib.parse.urlsplit(urllib.parse.urljoin(page_url, href))
    if parts.scheme not in ("http", "https"):
        return None
    if (parts.netloc or "").lower() != (urllib.parse.urlsplit(base).netloc or "").lower():
        return None
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path or "/", parts.query, ""))


def links_to(page: Page, page_url: str, base: str) -> list[str]:
    out = []
    for href in page.hrefs:
        nxt = same_site_url(page_url, href, base)
        if nxt:
            out.append(nxt)
    return out


def check(base: str, fetch) -> list[str]:
    base = base if base.endswith("/") else base + "/"
    problems: list[str] = []
    status, body = fetch(base)
    home = parse(body) if status == 200 else Page()
    home_title = " ".join(home.title.split())
    if status != 200:
        problems.append(f"{base} answered {status}")
    visited = {base}
    queue = [from_base(base, p) for p in STARTS] + links_to(home, base, base)
    while queue:
        url = queue.pop(0)
        if url in visited:
            continue
        visited.add(url)
        status, body = fetch(url)
        if status != 200:
            problems.append(f"{url} answered {status}")
            continue
        page = parse(body)
        title = " ".join(page.title.split())
        if home_title and title == home_title:
            problems.append(f"{url} answered 200 with the home page's title (a soft 404)")
        queue.extend(u for u in links_to(page, url, base) if u not in visited)
    return problems


def http_fetch(url: str) -> tuple[int | str, str]:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (hosted_links; SecuRAX)"})
        with urllib.request.urlopen(req, timeout=20) as r:
            # only a page has doors: a program or a picture that a page names is there or not, and is not read for links
            return r.status, r.read().decode("utf-8", "ignore") if "html" in (r.headers.get("Content-Type") or "") else ""
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # noqa: BLE001 - any network failure is a result to report
        return type(e).__name__, ""


def site_base() -> str:
    path = ROOT / "governance" / "config.py"
    spec = importlib.util.spec_from_file_location("securax_config_hosted_links", path)
    if not spec or not spec.loader:
        return ""
    config = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(config)
    return config.values().get("SITE_URL", "")


def main(argv: list[str] | None = None, fetch=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("base", nargs="?", default="", help="the site's address (default: SITE_URL from brand.env)")
    a = ap.parse_args(argv)
    base = a.base or site_base()
    if not base:
        print("✗ no site address: pass one, e.g. python3 tools/hosted_links.py https://example.org/")
        return 1
    problems = check(base, fetch or http_fetch)
    for p in problems:
        print(f"✗ {p}")
    print("✔ every hosted link works" if not problems else f"{len(problems)} hosted link problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
