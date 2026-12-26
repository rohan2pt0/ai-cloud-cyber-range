"""Opens every fold on every Life OS screen in a real phone-sized browser and measures what a person then sees (owner 2026-12-26:
"I can see many flaws when I open the folded ones").

    python3 guiding-map/tests/rows_audit.py [light|dark]

Fails on: words under 13px (drawings, badges and the tab bar apart), words past the screen's edge, a fold's arrow that is not at the
far side, a fold row under 44px, or a card with a shadow inside an opened fold."""
import http.server
import pathlib
import sys
import threading
from functools import partial

ROOT = pathlib.Path(__file__).resolve().parents[1]
JS = r"""() => { const out = [], root = document.querySelector('#sections'), W = document.documentElement.clientWidth;
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const s = n.data.trim(), e = n.parentElement; if (s.length < 3 || e.closest('svg,.badges,[aria-hidden=true]') || !seen(e)) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 13) out.push('small ' + getComputedStyle(e).fontSize + ' .' + String(e.className).slice(0, 24) + ': ' + s.slice(0, 40));
    const g = document.createRange(); g.selectNodeContents(n); if (g.getBoundingClientRect().right > W + 1) { let q = e, sc = false; while (q && q !== root) { if (/auto|scroll|hidden/.test(getComputedStyle(q).overflowX)) { sc = true; break; } q = q.parentElement; } if (!sc) out.push('past the edge: ' + s.slice(0, 40)); } }
  root.querySelectorAll('details:not(.sx-fold):not(.gm-nums)>summary').forEach((s) => { if (!seen(s)) return; const r = s.getBoundingClientRect(), a = getComputedStyle(s, '::after');
    if (r.height < 43.5) out.push('low row ' + Math.round(r.height) + ': ' + s.textContent.slice(0, 40)); if (a.content !== 'none' && a.position !== 'absolute') out.push('arrow beside the words: ' + s.textContent.slice(0, 40)); });
  root.querySelectorAll(':is(details.road-col,details.gm-calm-grp)[open] details.road-col').forEach((d) => { if (seen(d) && getComputedStyle(d).boxShadow !== 'none') out.push('a card in a card: ' + d.textContent.slice(0, 40)); });
  return [...new Set(out)]; }"""


def main() -> int:
    from playwright.sync_api import sync_playwright
    quiet = type("Q", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = 0
    with sync_playwright() as p:
        exe = "/opt/pw-browsers/chromium"
        b = p.chromium.launch(**({"executable_path": exe} if pathlib.Path(exe).exists() else {}))
        cx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce", service_workers="block",
                           color_scheme="dark" if "dark" in sys.argv[1:] else "light")
        pg = cx.new_page()
        pg.on("pageerror", lambda e: print("page error:", e))
        pg.add_init_script("localStorage.setItem('gm_region','\"local\"')")
        pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html")
        pg.wait_for_timeout(900)
        pg.evaluate("() => { buildDash(); try { gmMineSkip(); } catch (e) {} gmCalmOff(); }")
        tabs = pg.evaluate("() => TABS.map((t) => t[0])")
        for t in tabs:
            pg.evaluate("(t) => goTab(t)", t)
            for _ in range(3):
                pg.wait_for_timeout(60)
                pg.evaluate("() => document.querySelectorAll('#sections details:not([open])').forEach((d) => { d.open = true; })")
            found = pg.evaluate(JS)
            bad += len(found)
            for f in found[:12]:
                print(f"{t}: {f}")
        b.close()
    print(f"ROWS AUDIT: {'PASS' if not bad else 'FAIL'} ({len(tabs)} screens, {bad} faults)")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
