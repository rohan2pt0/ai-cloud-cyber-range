#!/usr/bin/env python3
"""Photograph every page of the Command Center, on a phone and a wide screen, light and dark, and hold each to a calm budget.

    python3 tools/command_shots.py [OUTDIR]      default: a temporary folder. Exit 1 when a page is over its budget.

Owner, 2026-12-29: declutter the Command Center and everything under it, by 80/20. The rule: one line of truth, one next action, two after it,
the rest one tap away. The budget is what a person meets with every fold closed: how many phone screens long, how many words, whether any text is
smaller than 12 px, any control lower than 44 px, or the page moves sideways. Budgets only go down. Needs playwright and chromium.
"""
from __future__ import annotations

import functools
import http.server
import pathlib
import subprocess
import sys
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = {   # name: (address, most phone screens, most words)
    "home": ("app/hub.html", 1.7, 140), "machines": ("command/index.html", 2.0, 195), "cockpit": ("portal/cockpit.html", 1.4, 115),
    "rules": ("portal/index.html", 1.8, 155), "controls": ("portal/navigator.html", 1.7, 155), "controls-bank": ("portal/navigator/commercial-bank.html", 1.7, 155),
    "estate": ("portal/estate-map.html", 1.0, 40), "range": ("assurance/index.html", 1.3, 105), "govern": ("vantage/govern.html", 2.1, 170),
}
SIZES = {"phone": {"width": 390, "height": 844}, "wide": {"width": 1440, "height": 900}}
LOOK = """() => { const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({checkOpacity: true, checkVisibilityCSS: true}); };
  const words = e => [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 2);
  return { screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), words: document.body.innerText.trim().split(/\\s+/).length,
    tiny: [...document.querySelectorAll('body *')].filter(e => seen(e) && words(e) && !e.closest('svg,sup') && parseFloat(getComputedStyle(e).fontSize) < 12).length,
    low: [...document.querySelectorAll('button,summary,select')].filter(e => seen(e) && e.getBoundingClientRect().height < 44).length,
    sideways: document.documentElement.scrollWidth > innerWidth + 1 }; }"""


def build(out: pathlib.Path) -> None:
    """The pages as the site publishes them; nothing private is read."""
    jobs = [["tools/pwa_publish.py", str(out)], ["governance/cockpit.py", "--fast", "--static", "--quiet", "--out", str(out / "portal" / "cockpit.html")],
            ["tools/assurance_page.py", str(out / "assurance" / "index.html")]]
    (out / "portal").mkdir(parents=True, exist_ok=True)
    for p in [subprocess.Popen([sys.executable, *j], cwd=ROOT, stdout=subprocess.DEVNULL) for j in jobs]:
        p.wait()
    subprocess.run([sys.executable, "tools/portal_publish.py", str(out)], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)


def over(name: str, size: str, got: dict) -> list[str]:
    _, screens, words = PAGES[name]
    bad = [f"{got['tiny']} pieces of text smaller than 12 px"] if got["tiny"] else []
    bad += [f"{got['low']} controls lower than 44 px"] if got["low"] else []
    bad += ["it moves sideways"] if got["sideways"] else []
    if size == "phone":
        bad += [f"{got['screens']} screens long, at most {screens}"] if got["screens"] > screens else []
        bad += [f"{got['words']} words, at most {words}"] if got["words"] > words else []
    return [f"{name} ({size}): {b}" for b in bad]


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_a):
        pass


def shoot(site: pathlib.Path, out: pathlib.Path) -> list[str]:
    from playwright.sync_api import sync_playwright
    out.mkdir(parents=True, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Quiet, directory=str(site)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad, exe = [], pathlib.Path("/opt/pw-browsers/chromium")
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=str(exe)) if exe.exists() else p.chromium.launch()
            for size, view in SIZES.items():
                for theme in ("light", "dark"):
                    c = b.new_context(viewport=view, color_scheme=theme, reduced_motion="reduce", service_workers="block", has_touch=size == "phone")
                    for name, (where, _s, _w) in PAGES.items():
                        page = c.new_page()
                        page.on("pageerror", lambda e, name=name: bad.append(f"{name}: {str(e)[:120]}"))
                        page.goto(f"http://127.0.0.1:{srv.server_port}/{where}")
                        page.wait_for_timeout(900)
                        page.screenshot(path=str(out / f"{name}-{size}-{theme}.png"), full_page=True)
                        if theme == "light":
                            got = page.evaluate(LOOK)
                            print(f"  {name:<14}{size:<6} {got['screens']:>5} screens  {got['words']:>5} words")
                            bad += over(name, size, got)
                        page.close()
                    c.close()
            b.close()
    finally:
        srv.shutdown()
    return bad


def main(argv: list[str]) -> int:
    out = pathlib.Path(argv[0]) if argv else pathlib.Path(tempfile.mkdtemp(prefix="sx-command-"))
    with tempfile.TemporaryDirectory(prefix="sx-site-") as tmp:
        build(pathlib.Path(tmp))
        bad = shoot(pathlib.Path(tmp), out)
    print("\n".join("✘ " + b for b in bad) if bad else f"✔ {len(PAGES)} pages are calm; the pictures are in {out}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
