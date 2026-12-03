#!/usr/bin/env python3
"""Prove the published pages' content policy in a real browser (the browser half of tools/tests/test_pages_csp.py).

  python3 tools/pages_csp_browser.py [SITE_DIR]     default: publishes to a temporary folder first

Serves the published folder over http, opens the Life OS, the Command Center, Vantage and the door at 390x844 in the
light and the dark theme, and checks: no Content Security Policy violation and no page error; the Life OS shows its
Today screen, its menu opens by a real tap, and a tap on Back up starts the encrypted backup; and on every strict page an
injected inline handler and an injected script are refused. Needs playwright and chromium (preinstalled in the cloud
container; set PW_CHROMIUM to a binary path if it is not on Playwright's own path). Exit 0 when every check holds.
"""
from __future__ import annotations

import functools
import http.server
import json
import os
import pathlib
import sys
import tempfile
import threading

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pages_csp  # noqa: E402
import pwa_publish  # noqa: E402

PAGES = ("app/index.html", "app/hub.html", "app/map.html", "vantage/index.html", "command/index.html")
NOISE = ("404", "ERR_CONNECTION_REFUSED")   # a static server has no estate behind it; those calls failing is expected


def _serve(root: str) -> tuple[http.server.ThreadingHTTPServer, str]:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
    handler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_port}/"


def _lifeos(pg, scheme: str) -> dict:
    if scheme == "dark":
        pg.evaluate("S.theme='dark'; store('sovS',S); applyTheme(); renderAll()")
        pg.wait_for_timeout(300)
    r = {"theme": pg.evaluate("document.documentElement.getAttribute('data-theme')") == scheme,
         "today": pg.evaluate("(document.querySelector('#sections')||{innerText:''}).innerText.length > 50")}
    pg.locator("[onclick=\"gmNavMore()\"]").first.click()   # a real tap on an inline handler: the path a policy would break
    pg.wait_for_timeout(500)
    r["menu"] = pg.evaluate("(()=>{const s=document.getElementById('gmMoreSheet');return !!s&&s.getBoundingClientRect().height>0})()")
    pg.keyboard.press("Escape")
    pg.evaluate("gmMenu()")
    pg.wait_for_timeout(500)
    try:
        with pg.expect_download(timeout=5000) as d:
            pg.locator("button[onclick*='gmExportNow']:visible").first.click(timeout=5000)
        r["backup"] = d.value.suggested_filename.endswith(".json")
    except Exception:   # noqa: BLE001  (a missing button or no download is the failure being reported)
        r["backup"] = False
    return r


def run(root: pathlib.Path) -> dict:
    from playwright.sync_api import sync_playwright
    srv, base = _serve(str(root))
    out = {}
    try:
        with sync_playwright() as p:
            exe = os.environ.get("PW_CHROMIUM") or ("/opt/pw-browsers/chromium" if os.path.exists("/opt/pw-browsers/chromium") else None)
            b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
            for scheme in ("light", "dark"):
                ctx = b.new_context(viewport={"width": 390, "height": 844}, color_scheme=scheme, accept_downloads=True)
                ctx.add_init_script('localStorage.setItem("gm_mine_done","true")')
                for page in PAGES:
                    pg = ctx.new_page()
                    errs, csp = [], []
                    pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)[:200]))
                    pg.on("console", lambda m, errs=errs, csp=csp: csp.append(m.text[:200]) if "Content Security Policy" in m.text
                          else (errs.append(m.text[:200]) if m.type == "error" and not any(n in m.text for n in NOISE) else None))
                    pg.goto(base + page)
                    pg.wait_for_timeout(2500)
                    r = {"meta": pg.evaluate("document.querySelectorAll('meta[http-equiv=\"Content-Security-Policy\"]').length") == 1}
                    if page == "app/index.html":
                        r.update(_lifeos(pg, scheme))
                    r["violations"], r["errors"] = list(csp), list(errs)
                    if page not in pages_csp.INTERIM:   # the control: injected code must be refused on a strict page
                        pg.evaluate("document.body.insertAdjacentHTML('beforeend','<img src=x onerror=\"window.__pwn=1\">');"
                                    "var s=document.createElement('script');s.textContent='window.__pwn2=1';document.body.appendChild(s)")
                        pg.wait_for_timeout(400)
                        r["injection_refused"] = not pg.evaluate("!!(window.__pwn||window.__pwn2)")
                    out[f"{scheme}:{page}"] = r
                    pg.close()
                ctx.close()
            b.close()
    finally:
        srv.shutdown()
    return out


def failures(res: dict) -> list[str]:
    bad = []
    for k, r in res.items():
        bad += [f"{k}: {name}" for name, v in r.items() if v is False]
        bad += [f"{k}: violation {v}" for v in r["violations"]] + [f"{k}: error {e}" for e in r["errors"]]
    return bad


def main(argv: list[str]) -> int:
    if argv:
        root = pathlib.Path(argv[0])
    else:
        root = pathlib.Path(tempfile.mkdtemp(prefix="sx-csp-"))
        pwa_publish.publish(root)
    res = run(root)
    print(json.dumps(res, indent=1))
    bad = failures(res)
    print("\n".join(["✘ " + b for b in bad]) if bad else f"✔ {len(res)} page views: no violation, no error, the Life OS works, injection refused")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
