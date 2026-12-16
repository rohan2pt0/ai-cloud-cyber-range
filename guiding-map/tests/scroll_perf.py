"""SCROLL PERF: does the Life OS scroll smoothly on a phone, in a real browser? (owner 2026-12-10: "scrolling must never lag")

A Pixel 7 profile with the CPU slowed 4x (a mid-range Android), the built index.html served over http, a fake profile.
For each tab it scrolls the page down and back with one step per frame and records every frame's length, and it counts
the animations that run for ever (a twinkling star, a drifting glow) at rest and WHILE scrolling. It also counts what a
person meets: the buttons on the first screen and the bottom bar.

    python3 guiding-map/tests/scroll_perf.py [OUT_JSON]            (needs playwright + chromium)

Exit 0 only when, on every tab: no endless animation runs while scrolling, and the 95th-percentile frame is at most
P95_MS. It also counts each tab's length in screens (page height over the window's), and Money must stay within
MAX_SCREENS: closed, and with its "More" fold open (the whole money view; queue lifeos-money-short, 2026-12-15:
7.85 screens before, 1.83 after in the full view, 9.71 before and 2.37 after with More open). The measurement is noisy on a shared machine, so each tab takes the better of two runs.
"""
import functools
import http.server
import json
import pathlib
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
exe = str(_pre[0]) if _pre else None          # CI: playwright's own chromium
GM = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
TABS = ["today", "ask", "stack", "life", "career", "ops", "money"]
THROTTLE = 4
P95_MS = 20.0
# Screens on a Pixel 7 (page height / window height); only goes down. "money+more" is Money with its More fold open.
MAX_SCREENS = {"money": 1.2, "money+more": 2.4}
SCREENS_JS = "() => Math.round(document.documentElement.scrollHeight / innerHeight * 100) / 100"
PROFILE = {"name": "Fake", "dob": "1990-05-15", "gross": 300000, "net": 200000, "exp": 120000, "sav": 300000, "earners": 2,
           "partner": {"gross": 150000, "net": 110000}, "ret": 60, "example": False,
           "loans": [{"type": "Home Loan", "name": "Home Loan", "emi": 40000, "who": "partner", "remaining": 1000000, "rate": 8.5, "tenure": 120}]}

# Endless animations that are running now (paused ones do not cost a frame).
ENDLESS_JS = """() => document.getAnimations().filter(a => { try { return a.playState === 'running'
  && a.effect && a.effect.getComputedTiming().iterations === Infinity; } catch (e) { return false; } }).length"""
# Scroll down 2.5 screens and back, one step per frame, like a finger flick; return every frame's length in ms and the
# number of endless animations seen running mid-scroll (the worst frame sample).
SCROLL_JS = """async () => {
  const H = innerHeight, max = Math.max(0, Math.min(document.documentElement.scrollHeight - H, H * 2.5));
  const step = 24, frames = [], endless = [];
  const count = () => document.getAnimations().filter(a => { try { return a.playState === 'running'
    && a.effect && a.effect.getComputedTiming().iterations === Infinity; } catch (e) { return false; } }).length;
  let last = await new Promise(r => requestAnimationFrame(r));
  const go = async (to) => { let stuck = 0; while (Math.abs(scrollY - to) > 1 && stuck < 4 && frames.length < 600) {
      const y0 = scrollY; scrollBy(0, Math.sign(to - scrollY) * Math.min(step, Math.abs(to - scrollY)));
      const t = await new Promise(r => requestAnimationFrame(r)); frames.push(t - last); last = t; stuck = scrollY === y0 ? stuck + 1 : 0;
      if (frames.length % 8 === 4) endless.push(count()); } };
  if (max < 40) return { frames: [], endless: [0], max };   // shorter than the screen: it cannot scroll, so nothing runs while scrolling (the at-rest count is reported apart)
  for (let pass = 0; pass < 12 && frames.length < 60 && frames.length < 600; pass++) { await go(max); await go(0); }
  return { frames, endless, max };
}"""
FIRST_SCREEN_JS = """() => {
  const H = innerHeight, vis = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    return b.width > 0 && b.height > 0 && b.top < H && b.bottom > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const sec = document.querySelector('.section.active') || document.body;
  const ctl = [...sec.querySelectorAll('button, a[href], summary, input, select, [role=button], [onclick], [data-gm]')].filter(vis);
  const nav = document.getElementById('gmNav'), bar = nav && getComputedStyle(nav).display !== 'none'
    ? [...nav.querySelectorAll('button')].map(b => b.textContent.trim()) : [];
  const strip = [...document.querySelectorAll('#tabBar > *')].filter(vis).length;
  return { controls_first_screen: ctl.length, bottom_bar: bar, tab_strip_visible: strip,
           nodes: sec.querySelectorAll('*').length, words: (sec.innerText || '').split(/\\s+/).filter(Boolean).length };
}"""


def pct(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(p / 100 * (len(xs) - 1))))] if xs else 0.0


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(GM))
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def measure_tab(pg, cdp, tab):
    pg.evaluate("t => { try { if (typeof gmNavGo === 'function') gmNavGo(t); else goTab(t); } catch (e) {} scrollTo(0, 0); }", tab)
    pg.wait_for_timeout(700)
    first = pg.evaluate(FIRST_SCREEN_JS)
    first["screens"] = pg.evaluate(SCREENS_JS)
    if tab == "money":   # the whole money view, as a person sees it after one tap on More
        pg.evaluate("() => { const d = document.querySelector('#sections details.gm-calm-more'); if (d) d.open = true; }")
        pg.wait_for_timeout(300)
        first["screens_more_open"] = pg.evaluate(SCREENS_JS)
        pg.evaluate("() => { const d = document.querySelector('#sections details.gm-calm-more'); if (d) d.open = false; scrollTo(0, 0); }")
        pg.wait_for_timeout(200)
    rest = pg.evaluate(ENDLESS_JS)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": THROTTLE})
    best = None
    for _ in range(2):
        r = pg.evaluate(SCROLL_JS)
        f = r["frames"][2:] or [0.0]           # the first frames include the wake-up from idle
        run = {"avg_ms": round(sum(f) / len(f), 1), "p95_ms": round(pct(f, 95), 1), "worst_ms": round(max(f), 1),
               "endless_while_scrolling": max(r["endless"] or [0]), "frames": len(f)}
        if best is None or run["p95_ms"] < best["p95_ms"]:
            best = run
        pg.wait_for_timeout(300)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
    return dict(tab=tab, endless_at_rest=rest, **best, **first)


def main():
    srv = serve()
    url = "http://127.0.0.1:%d/index.html" % srv.server_address[1]
    rows = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        ctx = b.new_context(**p.devices["Pixel 7"])
        ctx.add_init_script("try { if (!localStorage.getItem('sovP')) localStorage.setItem('sovP', %s); localStorage.setItem('gm_simple', 'false'); localStorage.setItem('gm_mine_done', 'true'); } catch (e) {}"
                        % json.dumps(json.dumps(PROFILE)))
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)[:160]))
        pg.goto(url, wait_until="load")
        pg.wait_for_timeout(2500)
        cdp = ctx.new_cdp_session(pg)
        for t in TABS:
            rows.append(measure_tab(pg, cdp, t))
        b.close()
    srv.shutdown()
    bad = []
    print("%-7s %6s %6s %6s %8s %8s %6s %6s %6s" % ("tab", "avg", "p95", "worst", "endless", "scrollE", "ctl1", "nodes", "frames"))
    for r in rows:
        print("%-7s %6.1f %6.1f %6.1f %8d %8d %6d %6d %6d" % (r["tab"], r["avg_ms"], r["p95_ms"], r["worst_ms"], r["endless_at_rest"],
                                                           r["endless_while_scrolling"], r["controls_first_screen"], r["nodes"], r["frames"]))
        if r["endless_while_scrolling"]:
            bad.append("%s: %d endless animations run while scrolling" % (r["tab"], r["endless_while_scrolling"]))
        for key, val in ((r["tab"], r.get("screens")), (r["tab"] + "+more", r.get("screens_more_open"))):
            if key in MAX_SCREENS and val is not None and val > MAX_SCREENS[key]:
                bad.append("%s: %.2f screens > %.2f" % (key, val, MAX_SCREENS[key]))
        if r["p95_ms"] > P95_MS:
            bad.append("%s: p95 frame %.1f ms > %.0f ms" % (r["tab"], r["p95_ms"], P95_MS))
    print("screens:", ", ".join("%s %.2f" % (r["tab"], r["screens"]) for r in rows),
          "| money with More open %.2f" % next((r.get("screens_more_open") or 0) for r in rows if r["tab"] == "money"))
    print("bottom bar:", rows[0]["bottom_bar"], "| tab strip visible:", rows[0]["tab_strip_visible"])
    if errors:
        bad += ["page error: " + e for e in errors[:3]]
    if OUT:
        OUT.write_text(json.dumps({"rows": rows, "errors": errors}, indent=1))
    print("\n".join(bad) if bad else "OK: smooth on every tab")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
