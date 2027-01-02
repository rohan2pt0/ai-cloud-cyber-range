#!/usr/bin/env python3
"""The shelf of your papers: every draft as a Word file, one tap away on your own SecuRAX, behind your sign-in.

    ./securax shelf                          what is on it, and where to open it
    ./securax shelf add FILE --title "..."   put a Word or PDF file on it; the version before is kept

The files live in vault/papers (private, in the backups, never in the repository). A copy for reading goes to portal/papers, which the
web server shows only to a signed-in device (the front door asks for the sign-in on every address it does not know). Nothing is sent anywhere.
"""
from __future__ import annotations

import argparse
import datetime
import html
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
KINDS = {".docx": "Word", ".pdf": "PDF"}
KEEP = 5                       # earlier versions of one file
MOST = 20_000_000
MEASURED = re.compile(r"\b(measured|benchmark|trial|compared|drill)", re.I)


def _home(root: pathlib.Path) -> tuple[pathlib.Path, pathlib.Path]:
    return root / "vault" / "papers", root / "portal" / "papers"


def load(root: pathlib.Path = ROOT) -> dict:
    try:
        return json.loads((_home(root)[0] / "shelf.json").read_text("utf-8"))
    except (OSError, ValueError):
        return {}


def add(path: str, title: str = "", root: pathlib.Path = ROOT, today: str = "") -> str:
    src = pathlib.Path(path)
    if src.suffix.lower() not in KINDS or not src.is_file() or src.is_symlink():
        raise ValueError("only a Word (.docx) or PDF file can go on the shelf")
    if src.stat().st_size > MOST:
        raise ValueError("the file is over 20 MB")
    name = re.sub(r"[^a-z0-9.-]+", "-", src.name.lower()).strip("-.")
    vault, _ = _home(root)
    (vault / "before").mkdir(parents=True, exist_ok=True)
    now = vault / name
    if now.exists() and now.read_bytes() != src.read_bytes():
        shutil.move(now, vault / "before" / f"{datetime.datetime.now():%Y%m%d-%H%M%S-%f}-{name}")
        for old in sorted((vault / "before").glob("*-" + name))[:-KEEP]:
            old.unlink()
    shutil.copyfile(src, now)
    now.chmod(0o600)
    shelf = load(root)
    shelf[name] = {"title": title or shelf.get(name, {}).get("title") or src.stem, "on": today or f"{datetime.date.today()}"}
    (vault / "shelf.json").write_text(json.dumps(shelf, indent=1, ensure_ascii=False), "utf-8")
    show(root)
    return name


def growing(root: pathlib.Path = ROOT) -> tuple[list[dict], list[str]]:
    """The papers still growing, soonest first, and finished work that measured something and that no paper uses yet (three at most)."""
    try:
        reg = json.loads((root / "governance/papers.json").read_text("utf-8"))
        q = json.loads((root / "governance/queue.json").read_text("utf-8"))
    except (OSError, ValueError):
        return [], []
    papers = [p for p in reg["papers"] if p["state"] not in ("sent", "published", "dropped")]
    used = {i for p in reg["papers"] for i in p["grows_from"]} | set(reg.get("not_a_paper", []))
    new = [i for i in (q["items"] if isinstance(q, dict) else q)
           if i.get("state") == "done" and i["id"] not in used and MEASURED.search(i.get("next", ""))]
    return sorted(papers, key=lambda p: p["draft_by"]), [i["id"] for i in sorted(new, key=lambda i: i.get("added", ""), reverse=True)[:3]]


def public() -> str:
    """What the public site shows at the same address: that the drafts are private, and where they are. It never names a file."""
    return page({}, {}).replace("Only a signed-in device can open this page. Tap to save a copy and edit it in Word.",
                                "Drafts are private, so they are not on this public site. Open the Command Center at your own address and sign in to see them."
                                ).replace("<p>Nothing here yet.</p>", "").replace('href="/hub.html"', 'href="../../app/hub.html"')


def _day(iso: str) -> str:
    d = datetime.date.fromisoformat(iso)
    return f"{d.day} {d:%B %Y}"


def _grow(papers: list[dict], new: list[str]) -> str:
    esc = html.escape
    rows = ""
    for p in papers:
        left = sorted((c for c in p["claims"] if c["state"] != "measured"), key=lambda c: c["by"])
        nxt = f"Next, by {_day(left[0]['by'])}: {esc(left[0]['claim'])}." if left else "Everything is measured."
        rows += (f"<li><b>{esc(p['title'])}</b><br>{len(p['claims']) - len(left)} of {len(p['claims'])} facts measured. {nxt} "
                 f"Draft by {_day(p['draft_by'])}.</li>")
    more = f"<p>New work that could become a paper: {esc(', '.join(n.replace('-', ' ') for n in new))}.</p>" if new else ""
    return f"<details><summary>Growing now ({len(papers)})</summary><ul>{rows}</ul>{more}</details>" if papers else ""


def page(shelf: dict, sizes: dict[str, int], grow: str = "") -> str:
    groups: dict[str, list[str]] = {}
    for n in sorted(shelf):
        if n in sizes:
            groups.setdefault(shelf[n]["title"], []).append(n)
    esc = html.escape
    rows = "".join(
        f"<section><h2>{esc(t)}</h2><p>Draft of {_day(max(shelf[n]['on'] for n in ns))}. Not published.</p><p>" + " ".join(
            f'<a download href="{esc(n)}">{KINDS[pathlib.Path(n).suffix]} file<small>{max(1, sizes[n] // 1000)} KB</small></a>' for n in ns) + "</p></section>"
        for t, ns in groups.items()) or "<p>Nothing here yet.</p>"
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Your papers</title><style>
:root{{color-scheme:light dark;--bg:light-dark(#f7f8fb,#10131a);--card:light-dark(#fff,#1a1f2a);--ink:light-dark(#161a22,#eef1f7);--dim:light-dark(#555c6b,#aab2c2);--go:light-dark(#1d4ed8,#9dbcff)}}
*{{box-sizing:border-box}}body{{margin:0;padding:24px max(16px,5vw) 48px;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}}main{{max-width:720px;margin:auto}}h1{{font-size:30px;margin:8px 0 4px}}h2{{font-size:19px;line-height:1.3;margin:0 0 4px}}
p{{margin:0 0 12px;color:var(--dim)}}section{{background:var(--card);border-radius:18px;padding:18px;margin:14px 0}}section p:last-child{{display:flex;flex-wrap:wrap;gap:10px;margin:0}}
a{{color:var(--go)}}section a{{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border:1.5px solid var(--go);border-radius:24px;font-weight:600;text-decoration:none}}small{{color:var(--dim);font-weight:400}}summary{{min-height:48px;line-height:48px;font-weight:600;cursor:pointer}}ul{{padding-left:20px}}li{{margin:0 0 14px}}</style></head>
<body><main><a href="/hub.html">Back to the Command Center</a><h1>Your papers</h1><p>Only a signed-in device can open this page. Tap to save a copy and edit it in Word.</p>{rows}{grow}</main></body></html>"""


def show(root: pathlib.Path = ROOT) -> pathlib.Path:
    vault, out = _home(root)
    shelf = load(root)
    out.mkdir(parents=True, exist_ok=True)
    keep = {n for n in shelf if (vault / n).is_file() and n == pathlib.Path(n).name and pathlib.Path(n).suffix in KINDS}
    for f in out.iterdir():
        if f.is_file() and f.name not in keep:
            f.unlink()
    for n in keep:
        shutil.copyfile(vault / n, out / n)
        (out / n).chmod(0o644)                     # the web server reads it as another user
    (out / "index.html").write_text(page(shelf, {n: (vault / n).stat().st_size for n in keep}, _grow(*growing(root))), "utf-8")
    return out / "index.html"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="shelf", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", nargs="?", choices=["list", "add"], default="list")
    ap.add_argument("file", nargs="?", default="")
    ap.add_argument("--title", default="")
    ap.add_argument("--public", metavar="PAGE", default="", help="write the public site's page, which names no file")
    a = ap.parse_args(argv)
    if a.public:
        out = pathlib.Path(a.public)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(public(), "utf-8")
        return 0
    if a.what == "add":
        try:
            print(f"On the shelf: {add(a.file, a.title)}")
        except ValueError as e:
            print(f"Nothing was added: {e}.")
            return 1
    else:
        show()
    for n, x in sorted(load().items()):
        print(f"  {x['on']}  {x['title']}  ({n})")
    papers, new = growing()
    print(f"{len(papers)} papers are growing." + (f" New work that could become one: {', '.join(new)}." if new else ""))
    print("Open it from the Command Center: Your papers.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
