#!/usr/bin/env python3
"""Publish the Command Center's public pages to the static site, so they open from a phone with every machine off.

    python3 tools/portal_publish.py [OUTDIR]      default: website  ->  OUTDIR/portal/index.html (how SecuRAX fits together:
                                                  principles, the data-classification law, capabilities, standards coverage),
                                                  OUTDIR/portal/securax.data.js, OUTDIR/portal/estate-map.html and
                                                  OUTDIR/portal/navigator.html (+ navigator/), the controls from the starter library

Only pages built from files already public in the repository are published. Nothing here reads vault/: the controls
navigator is built with the private library and risk register switched off, so only the starter library and packs show.
Links are rewritten for the site: a doc's .md link becomes its rendered page under ../docs/, a root file becomes its
GitHub page, and the node-only /hub.html becomes the hosted Command Center (../app/hub.html). Standard library only.
"""
from __future__ import annotations

import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _config():
    import importlib.util
    spec = importlib.util.spec_from_file_location("securax_config_portal", ROOT / "governance" / "config.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _repo_slug() -> str:
    """The repository to link to, or "" while the code is private (brand.env CODE_PUBLIC=no)."""
    cfg = _config()
    if not cfg.code_public(cfg.values()):
        return ""
    for line in (ROOT / "brand.env").read_text("utf-8").splitlines():
        if line.startswith("REPO_SLUG="):
            return line.split("=", 1)[1].strip().strip('"')
    return ""


def rewrite(html: str, slug: str) -> str:
    """Make the portal's repository links work on the static site."""
    html = re.sub(r'href="\.\./docs/([^"#]+?)\.md(#[^"]*)?"', lambda m: f'href="../docs/{m.group(1)}/{m.group(2) or ""}"', html)
    if not slug:                                             # the code is private: the words stay, the link goes
        html = re.sub(r'<a\b[^>]*href="\.\./[A-Za-z0-9_.-]+\.md"[^>]*>(.*?)</a>', r"<span>\1</span>", html, flags=re.S)
    html = re.sub(r'href="\.\./([A-Za-z0-9_.-]+\.md)"', lambda m: f'href="https://github.com/{slug}/blob/main/{m.group(1)}"', html)
    return html.replace('href="/hub.html"', 'href="../app/hub.html"')


NOTE = ('<div style="margin:12px auto;max-width:960px;padding:10px 14px;border-radius:10px;background:#eef3ff;color:#1b2a4a;'
        'font:14px/1.4 system-ui,sans-serif">Built from the public starter library and the regulation packs. '
        'Your own gap-assessment library stays on your machine and is never published.</div>')


def controls_navigator(dst: pathlib.Path) -> list[str]:
    """The controls navigator (grid, radar, heat map) from the PUBLIC starter library and packs only. The private library
    (vault/controls/library.json) and the private risk register are switched off for this build, so nothing private can
    reach the public site even when this runs on the owner's machine."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("securax_controls_pub", ROOT / "governance" / "controls.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.LIB = ROOT / "nonexistent-private-library.json"     # never the vault library: load() falls back to the starter
    mod._risks = lambda: ([], None)                          # never the private risk register
    data = mod.load()
    if not data:
        print("controls navigator not built: the starter library did not load", file=sys.stderr)
        return []
    pages = mod.write_navigator(data, dst / "navigator.html")
    first = (dst / "navigator.html").read_bytes()             # the first page is also kept under its own name: a search engine is told which is the one
    for p in pages:
        t = p.read_text("utf-8")
        if p.name != "navigator.html" and p.read_bytes() == first:
            t = t.replace("</title>", "</title><link rel='canonical' href='../navigator.html'>", 1)
        up = "../" * (len(p.relative_to(dst).parts) - 1)          # navigator/x.html sits one folder deeper
        for q in "\"'":                                           # the node-only hub becomes the hosted one
            t = t.replace(f"href={q}/hub.html{q}", f"href={q}{up}../app/hub.html{q}")
        p.write_text(t.replace("<body>", "<body>" + NOTE, 1) if "<body>" in t else NOTE + t, "utf-8")
    return [str(p.relative_to(dst.parent)) for p in pages]


def publish(out: pathlib.Path) -> list[str]:
    dst = out / "portal"
    dst.mkdir(parents=True, exist_ok=True)
    (dst / "index.html").write_text(rewrite((ROOT / "portal" / "index.html").read_text("utf-8"), _repo_slug()), "utf-8")
    shutil.copy2(ROOT / "portal" / "securax.data.js", dst / "securax.data.js")
    made = ["portal/index.html", "portal/securax.data.js"]
    made += controls_navigator(dst)
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "estate_map.py"), str(dst / "estate-map.html")], capture_output=True, text=True)
    if r.returncode == 0:
        made.append("portal/estate-map.html")
    else:                                   # the other pages still publish; the missing map is said, never silent
        print("estate map not built: " + (r.stderr or r.stdout)[-300:], file=sys.stderr)
    return made


def main(argv: list[str]) -> int:
    out = pathlib.Path(argv[0]) if argv else ROOT / "website"
    made = publish(out)
    print("published " + ", ".join(made) + f" under {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
