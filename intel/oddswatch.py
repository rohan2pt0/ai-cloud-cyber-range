#!/usr/bin/env python3
"""The daily word from the official pages, for Beat the odds in the Life OS (admissions and public-service exams).

    python3 intel/oddswatch.py [--out website/app/odds.json]

Reads a few official notice pages (JoSAA, NTA, the medical and state admission cells, UPSC) and keeps only the titles and links of
their newest notices, at most KEEP a goal. The daily site build runs it, so a changed date or a new round reaches the app by itself.

Safe by design: a notice is shown as a link and never changes a plan or a number in the app; only links on a source's own hosts are
kept; text is stripped of markup and control characters and capped; nothing about a person is read or sent. A page that is down is
skipped, and the app works without this file. Exit codes: 0 written (even with a page down), 1 nothing could be read.
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "website" / "app" / "odds.json"
KEEP, MAX_BYTES = 4, 2_000_000
# goal, who, page, the hosts its links may point to, and (for a page that covers many exams) the words a title must have
SOURCES = [
    ("eng", "JoSAA", "https://josaa.nic.in", ("nic.in",)),
    ("eng", "NTA, JEE Main", "https://jeemain.nta.nic.in", ("nic.in",)),
    ("med", "NTA, NEET", "https://neet.nta.nic.in", ("nic.in",)),
    ("med", "Medical Counselling Committee", "https://mcc.nic.in", ("nic.in",)),
    ("med", "State CET Cell, Maharashtra", "https://medical2026.mahacet.org/NEET-UG-2026/login", ("mahacet.org", "amazonaws.com")),
    ("civ", "UPSC", "https://upsc.gov.in/whats-new", ("upsc.gov.in", "upsconline.nic.in"), re.compile(r"civil services", re.I)),
]
NOTICE = re.compile(r"\b(notice|notification|schedule|round|result|admit card|application|registration|corrigendum|examination,? 20\d\d|vacanc\w+|counselling|"
                    r"answer key|cut-?off|bulletin|time ?table|interview)\b", re.I)
SKIP = re.compile(r"\b(tender|recruitment of staff|sitemap|disclaimer|copyright|archive|screen reader|contact|ecounselling services|open_in_new)\b", re.I)


def _clean(text: str) -> str:
    text = html.unescape(re.sub(r"<[^>]*>", " ", text))
    text = "".join(ch if ch.isprintable() else " " for ch in text).replace("<", " ").replace(">", " ")
    return re.sub(r"\s+", " ", text).strip()[:140]


def notices(page: str, base: str, hosts: tuple[str, ...], must: re.Pattern | None = None) -> list[dict]:
    """The newest notices on a page, in the page's own order: a real title, on the source's own hosts, over https."""
    out, seen = [], set()
    for href, inner in re.findall(r"<a\b[^>]*?href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", page[:MAX_BYTES], re.S | re.I):
        title = _clean(inner)
        if not 20 <= len(title) <= 140 or not NOTICE.search(title) or SKIP.search(title) or title.lower() in seen or (must and not must.search(title)):
            continue
        link = urllib.parse.urljoin(base, html.unescape(href.strip()))
        u = urllib.parse.urlsplit(link)
        host = (u.hostname or "").lower()
        if u.scheme != "https" or u.username or not any(host == h or host.endswith("." + h) for h in hosts):
            continue
        seen.add(title.lower())
        out.append({"title": title, "link": link.replace(" ", "%20")})
        if len(out) >= KEEP:
            break
    return out


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (public notice reader)"})
    with urllib.request.urlopen(req, timeout=30) as r:  # noqa: S310 (fixed https addresses above)
        return r.read(MAX_BYTES).decode("utf-8", "replace")


def pack(getter=fetch, today: str | None = None) -> tuple[dict, list[str]]:
    by: dict[str, list[list[dict]]] = {}
    failed = []
    for goal, who, url, hosts, *must in SOURCES:
        try:
            by.setdefault(goal, []).append([dict(n, **{"from": who}) for n in notices(getter(url), url, hosts, must[0] if must else None)])
        except Exception as exc:  # one page down never stops the rest
            failed.append(f"{who}: {str(exc)[:100]}")
    goals = {}
    for goal, lists in by.items():   # one from each source in turn, so no single page fills the space
        mixed = [lst[i] for i in range(KEEP) for lst in lists if i < len(lst)]
        goals[goal] = mixed[:KEEP]
    return {"version": 1, "generated": today or dt.date.today().isoformat(), "goals": goals}, failed


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", default=str(OUT))
    a = ap.parse_args(argv)
    pk, failed = pack()
    for f in failed:
        print(f"  ! page skipped: {f}", file=sys.stderr)
    n = sum(len(v) for v in pk["goals"].values())
    if not n:
        return 1
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(pk, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{n} official notices for {len(pk['goals'])} goals")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
