#!/usr/bin/env python3
"""Is every public page as good as the best? The owner's rule `ten-out-of-ten` (2026-12-27), checked on the built site, before it is published.

    python3 tools/web_quality.py [SITE]          every page: what a search engine, a screen reader and a slow phone need (no network, about 2 s)
    python3 tools/web_quality.py [SITE] --speed  the same, then Google Lighthouse (the engine of PageSpeed Insights) as a mid-range phone on
                                                 slow 4G, for the pages in governance/web_quality.json; needs node and Chrome

SITE is the folder website/build.sh made (default: website). A score may only go up: the floors live in governance/web_quality.json.
What the crawlers people pay for look at (missing or doubled titles and descriptions, a wrong canonical address, a picture with no words, several
main headings, a page nobody links in the site map) is looked at here, on our own machine. Broken links are tools/linkcheck.py's work.
"""
from __future__ import annotations

import argparse
import gzip
import http.server
import json
import pathlib
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
import threading
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
RULES = ROOT / "governance" / "web_quality.json"


class Page(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title, self.meta, self.canon, self.lang, self.h1, self.main = "", {}, "", "", 0, 0
        self.bare, self.blocking, self._in, self.head, self.svg = [], [], "", True, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "svg":
            self.svg += 1
        elif tag == "html":
            self.lang = a.get("lang") or ""
        elif tag == "body":
            self.head = False
        elif tag == "title" and not self.svg:
            self._in = "title"
        elif tag == "meta" and a.get("name"):
            self.meta[a["name"].lower()] = a.get("content") or ""
        elif tag == "link" and "canonical" in (a.get("rel") or ""):
            self.canon = a.get("href") or ""
        elif tag == "h1":
            self.h1 += 1
        elif tag == "main" or a.get("role") == "main":
            self.main += 1
        elif tag == "img" and "alt" not in a:
            self.bare.append(a.get("src") or "?")
        if tag == "script" and self.head and a.get("src") and not ({"defer", "async"} & a.keys()) and a.get("type") != "module":
            self.blocking.append(a["src"])

    def handle_endtag(self, tag):
        if tag == "svg":
            self.svg -= 1
        self._in = ""

    def handle_data(self, d):
        if self._in == "title":
            self.title += d


def pages(site: pathlib.Path) -> list[pathlib.Path]:
    return [p for p in sorted(site.rglob("*.html")) if p.name != "404.html" and "/ocr/" not in p.as_posix() and "tests" not in p.relative_to(site).parts]


def look(site: pathlib.Path, rules: dict) -> list[str]:
    """Every fault, in plain words, as "page: what is wrong"."""
    out, titles, canon = [], {}, {}
    heavy = rules["weight_kb"]
    for f in pages(site):
        rel, raw = f.relative_to(site).as_posix(), f.read_bytes()
        p = Page()
        p.feed(raw.decode("utf-8", "replace"))
        said = p.meta.get("description", "").strip()
        if "noindex" in p.meta.get("robots", ""):
            continue
        docs = rel.startswith("docs/")                     # written by the documentation theme, which has its own ways
        if not p.title.strip():
            out.append(f"{rel}: has no title")
        elif not docs and not (p.canon and not p.canon.startswith("http")):      # it says itself that another page is the one
            titles.setdefault(p.title.strip(), []).append(rel)
        if not p.lang:
            out.append(f"{rel}: does not say its language")
        if "viewport" not in p.meta:
            out.append(f"{rel}: is not made for a phone (no viewport)")
        elif re.search(r"user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b", p.meta["viewport"]):
            out.append(f"{rel}: stops a person from zooming in")
        if not said and not docs:
            out.append(f"{rel}: has no description (what a search result shows)")
        elif not docs and not 40 <= len(said) <= 200:
            out.append(f"{rel}: its description has {len(said)} letters; 40 to 200 read well in a search result")
        if p.canon:
            canon.setdefault(p.canon, []).append(rel)
        if p.bare:
            out.append(f"{rel}: a picture with no words for a screen reader ({p.bare[0]})")
        if not docs and not p.main and str(rel) not in rules.get("main_drawn_by_the_program", ()):   # Lighthouse and test x3_15 hold it on the drawn page
            out.append(f"{rel}: has no main part to jump to")
        for s in p.blocking:
            target = (site / s.lstrip("/")) if s.startswith("/") else (f.parent / s)
            if target.is_file() and len(gzip.compress(target.read_bytes(), 6)) > rules["blocking_kb"] * 1024:
                out.append(f"{rel}: {s} must arrive before anything is shown; load it later or make it smaller")
        kb, most = len(gzip.compress(raw, 6)) / 1024, heavy.get(rel, heavy["*"])
        if kb > most:
            out.append(f"{rel}: weighs {kb:.0f} KB on the way to the phone, at most {most}")
    out += [f"{', '.join(v)}: share the title “{t}”" for t, v in titles.items() if len(v) > 1]
    out += [f"{', '.join(v)}: all claim the address {c}" for c, v in canon.items() if len(v) > 1]
    for name, most in rules["files_kb"].items():           # the parts that grow without anybody noticing
        for f in sorted(site.glob(name)):
            kb = len(gzip.compress(f.read_bytes(), 6)) / 1024
            if kb > most:
                out.append(f"{f.relative_to(site)}: weighs {kb:.0f} KB, at most {most}")
    return out


class _Host(http.server.SimpleHTTPRequestHandler):
    """As the real host answers: clean addresses and compressed text."""
    protocol_version = "HTTP/1.1"
    kept: dict = {}

    def log_message(self, *a):
        pass

    def do_GET(self):
        p = pathlib.Path(self.translate_path(self.path))
        if p.is_dir():
            p = p / "index.html"
        if not p.is_file() and p.with_suffix(".html").is_file():
            p = p.with_suffix(".html")
        found = p.is_file()
        kind = self.guess_type(str(p)) if found else "text/plain"
        body = p.read_bytes() if found else b"not here"
        packed = bool(re.search(r"text|javascript|json|xml|svg", kind))
        if packed:
            body = self.kept.setdefault(str(p) + str(found), None) or gzip.compress(body, 6)
            self.kept[str(p) + str(found)] = body
        self.send_response(200 if found else 404)
        self.send_header("Content-Type", kind + ("; charset=utf-8" if packed else ""))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
        if packed:
            self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        self.wfile.write(body)


def speed(site: pathlib.Path, rules: dict, runs: int) -> list[str]:
    own = ROOT / "tools" / "lighthouse" / "node_modules" / ".bin" / "lighthouse"
    tool = str(own) if own.is_file() else shutil.which("lighthouse")
    if not tool:
        return ["Lighthouse did not run: npm ci --ignore-scripts in tools/lighthouse first"]
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), lambda *a: _Host(*a, directory=str(site)))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out: list[str] = []
    with tempfile.TemporaryDirectory() as tmp:
        for path, floor in rules["lighthouse"].items():
            seen: list[dict] = []
            for i in range(runs):
                if seen and all(seen[0].get(k, 0) >= least for k, least in floor.items()):
                    break                                  # good the first time: a second look is only for a page that fell short
                res = pathlib.Path(tmp) / f"{i}.json"
                res.unlink(missing_ok=True)
                subprocess.run([tool, f"http://127.0.0.1:{srv.server_port}{path}", "--quiet", "--output=json",
                                f"--output-path={res}", "--only-categories=performance,accessibility,best-practices,seo",
                                "--chrome-flags=--headless=new --no-sandbox"], capture_output=True, timeout=180, check=False)
                try:
                    seen.append({k: round((v["score"] or 0) * 100) for k, v in json.loads(res.read_text("utf-8"))["categories"].items()})
                except (OSError, ValueError, KeyError):
                    continue
            if not seen:
                out.append(f"{path}: Lighthouse gave no answer")
                continue
            got = {k: round(statistics.median(s[k] for s in seen)) for k in seen[0]}
            print(f"  {path:<28}" + "  ".join(f"{k} {v}" for k, v in got.items()))
            out += [f"{path}: {k} is {got[k]}, it was at least {least}" for k, least in floor.items() if got.get(k, 0) < least]
    srv.shutdown()
    return out


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0], formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("site", nargs="?", default=str(ROOT / "website"))
    ap.add_argument("--speed", action="store_true")
    ap.add_argument("--runs", type=int, default=3)
    a = ap.parse_args(argv)
    site, rules = pathlib.Path(a.site), json.loads(RULES.read_text("utf-8"))
    found = look(site, rules)
    if a.speed:
        found += speed(site, rules, a.runs)
    for x in found:
        print("✗ " + x)
    print(f"{len(pages(site))} pages looked at: " + ("every one is as it should be" if not found else f"{len(found)} thing(s) to put right"))
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
