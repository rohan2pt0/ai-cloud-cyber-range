"""Device audit (principle `every-device`, owner 2026-11-14): every SecuRAX app must look stunning on every device people
really hold (Android and iPhone, small and large; iPad upright and sideways; laptops) without breaking its form, and adapt
to each display rather than merely shrink.

Usage: python3 guiding-map/tests/device_audit.py OUTDIR    (exit 1 on any break; screenshots of every view in OUTDIR)
       AUDIT_ENGINE=webkit python3 guiding-map/tests/device_audit.py OUTDIR    (Safari's engine, Apple devices only:
       catches iPhone and iPad faults Chromium never shows, such as WebKit bug 23113; the webkit.yml job runs it)

For each device x view it checks what a person would notice in the first seconds:
- the page never scrolls sideways;
- no page error;
- no word is cut off inside a button or heading (an ellipsis by design is fine);
- every visible control is at least 44 x 44 px on a touch screen;
- body text is at least 14 px on a phone;
- on the lock screen, the way in (Unlock) is on screen without scrolling, and the seal is not cut off;
- nothing sits under the notch or the home bar (the page opts in to the safe areas and keeps its controls inside them).
"""
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import pw_wait  # noqa: E402

pw_wait.use()   # waits without eval: the page keeps its strict script policy

_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
exe = str(_pre[0]) if _pre else None          # CI: playwright's own chromium

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path("/tmp/gm-device-audit")
DEVICES = ["iPhone SE", "iPhone 15 Pro Max", "Pixel 7", "Galaxy S9+", "iPad Mini", "iPad Pro 11 landscape",
           "Pixel 7 landscape"]
DESKTOPS = {"Laptop 1366": (1366, 768), "Desktop 1920": (1920, 1080)}
ENGINE = os.environ.get("AUDIT_ENGINE", "chromium")
if ENGINE == "webkit":                         # Safari's engine: the Apple devices, both iPad orientations, no desktops
    DEVICES = ["iPhone SE", "iPhone 15 Pro Max", "iPad Mini", "iPad Pro 11 landscape"]
    DESKTOPS = {}
LOCK_LIFE = ("gm_lock", '{"id":"x","salt":"eA","hash":"y","idle":5}')
LOCK_KIT = ("osk:vantage:~lock", '{"mode":"gate","id":"x","idle":300}')
VIEWS = [
    ("life-today", "guiding-map/index.html", None, None),
    ("life-lock", "guiding-map/index.html", LOCK_LIFE, None),
    ("vantage-today-dark", "guiding-map/vantage/index.html", None, "dark"),
    ("vantage-today-light", "guiding-map/vantage/index.html", None, "light"),
    ("vantage-lock", "guiding-map/vantage/index.html", LOCK_KIT, None),
]

CHECK = """([lock, touch, phone]) => {
  const out = [], W = innerWidth, H = innerHeight, de = document.documentElement;
  if (de.scrollWidth > W + 1) out.push('scrolls sideways: ' + de.scrollWidth + ' > ' + W);
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < W && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < H && !e.closest('[hidden],#oskMore:not(.on),details:not([open]) > :not(summary)'); };
  const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + ' "' + (e.textContent || '').trim().slice(0, 24) + '"';
  document.querySelectorAll('button, h1, h2, h3, .sx-lock-title, summary').forEach(e => {
    if (!vis(e)) return; const s = getComputedStyle(e);
    if (s.textOverflow === 'ellipsis') return;
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== 'visible') out.push('cut off: ' + name(e));
  });
  // a door in a fixed bar (the bottom bar) must sit wholly on screen: one hanging off the edge is half a door (2026-12-10)
  document.querySelectorAll('nav button').forEach(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width > 0 && s.display !== 'none' && s.visibility !== 'hidden' && (r.right > W + 1 || r.left < -1)) out.push('off the edge: ' + name(e)); });
  // on a wide screen the + (new note) never covers a card's words (review of #736: it sat on the Life score's last row)
  const fab = document.getElementById('gmNoteFab');
  if (fab && document.body.classList.contains('gm-wide')) {
    const f = fab.getBoundingClientRect();
    if (f.width > 0) document.querySelectorAll('#sections *').forEach(e => {
      if (e.children.length || !(e.textContent || '').trim()) return;
      const r = e.getBoundingClientRect();
      if (r.width > 0 && r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top) out.push('covered by the + button: ' + name(e));
    });
  }
  // a picture inside a card must stay in its card: on iPad WebKit drew the flag outside it (bug 23113; 2026-12-15)
  document.querySelectorAll('svg, canvas, img').forEach(e => {
    if (!vis(e)) return; const card = e.closest('.card'); if (!card) return;
    const o = getComputedStyle(card).overflow; if (o === 'hidden' || o === 'clip') return;
    const r = e.getBoundingClientRect(), c = card.getBoundingClientRect();
    if (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1) out.push('outside its card: ' + name(e));
  });
  if (touch) document.querySelectorAll('button, [role=button], summary, a[href]').forEach(e => {
    if (!vis(e) || e.closest('.sx-keys,nav#oskNav')) return; const r = e.getBoundingClientRect();
    // What a finger hits counts, not the box: an invisible enlarged hit area (a ::after) passes if the points 22 px from
    // the centre still land on the control.
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
    const eff = (r.width >= 43.5 || (hit(cx - 21, cy) && hit(cx + 21, cy))) && (r.height >= 43.5 || (hit(cx, cy - 21) && hit(cx, cy + 21)));
    if (!eff) out.push('small target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + name(e));
  });
  if (phone) { const fz = [...document.querySelectorAll('p, li')].filter(e => vis(e) && (e.textContent || '').trim().length > 40).map(e => parseFloat(getComputedStyle(e).fontSize)).sort((a, b) => a - b); const med = fz.length ? fz[fz.length >> 1] : 16; if (med < 14) out.push('body text ' + med + 'px (median of paragraphs)'); }
  if (lock) {
    const go = document.querySelector('.gm-lock-go, body.osk-locked #oskMain button.primary');
    if (!go) out.push('lock: no Unlock button'); else { const r = go.getBoundingClientRect(); if (r.bottom > H || r.top < 0) out.push('lock: Unlock is off screen (bottom ' + Math.round(r.bottom) + ' of ' + H + ')'); }
    const se = document.querySelector('.sx-seal'); if (se) { const r = se.getBoundingClientRect(); if (r.top < 0 || r.left < 0 || r.right > W) out.push('lock: seal cut off'); }
  }
  const vp = (document.querySelector('meta[name=viewport]') || {}).content || '';
  if (!/viewport-fit=cover/.test(vp)) out.push('no viewport-fit=cover (notch and home bar not handled)');
  return out;
}"""


NOTCH = """() => { const h = [...document.querySelectorAll('#dash > header, body > header')].find(e => e.offsetHeight); if (!h || h.getBoundingClientRect().top > 0) return [];
  return [...h.querySelectorAll('*')].filter(e => e.offsetHeight && (e.innerText || '').trim() && e.getBoundingClientRect().top < 59).slice(0, 3).map(e => 'notch: the clock covers "' + e.innerText.trim().slice(0, 30) + '"'); }"""


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    fails = 0
    with sync_playwright() as p:
        if ENGINE == "webkit":
            b = p.webkit.launch()
        else:
            b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        targets = [(d, dict(p.devices[d])) for d in DEVICES]
        targets += [(n, {"viewport": {"width": w, "height": h}, "device_scale_factor": 1, "is_mobile": False, "has_touch": False})
                    for n, (w, h) in DESKTOPS.items()]
        for dname, desc in targets:
            desc.pop("default_browser_type", None)
            for vname, rel, lock, theme in VIEWS:
                ctx = b.new_context(**desc)
                ctx.add_init_script('localStorage.setItem("gm_mine_done", "true")')   # first-run sheet: persona_audit covers it
                pg = ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
                if lock:
                    pg.add_init_script(f"localStorage.setItem({lock[0]!r}, {lock[1]!r})")
                pg.goto((ROOT / rel).as_uri())
                pg.wait_for_timeout(900)
                if theme:
                    pg.evaluate(f"document.documentElement.setAttribute('data-theme','{theme}')")
                    pg.wait_for_timeout(200)
                phone = bool(desc.get("is_mobile")) and desc["viewport"]["width"] < 600
                if ENGINE == "chromium" and phone and not lock:   # as an installed iPhone app: the clock and the notch take the top 59 pixels
                    ctx.new_cdp_session(pg).send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": 59, "bottom": 34}})
                    try:   # the page has the insets when its own style says so, however busy the machine is
                        pg.wait_for_function("() => { const e = document.createElement('i'); e.style.cssText = 'position:fixed;padding-top:env(safe-area-inset-top)'; document.body.append(e); const v = parseFloat(getComputedStyle(e).paddingTop); e.remove(); return v === 59; }", timeout=5000)
                    except Exception:
                        errs.append("the safe area was never applied, so the notch was not checked")
                    under = pg.evaluate(NOTCH)
                    ctx.new_cdp_session(pg).send("Emulation.setSafeAreaInsetsOverride", {"insets": {}})
                    pg.wait_for_timeout(80)
                    errs += under
                issues = pg.evaluate(CHECK, [bool(lock), bool(desc.get("has_touch")), phone]) + [e if e.startswith("notch:") else "page error: " + e for e in errs]
                slug = dname.replace(" ", "-").lower() + "--" + vname
                pg.screenshot(path=str(OUT / f"{slug}.png"))
                ctx.close()
                if issues:
                    fails += len(issues)
                    print(f"✘ {dname} / {vname}")
                    for i in sorted(set(issues))[:12]:
                        print("    " + i)
        b.close()
    print(f"DEVICE AUDIT{'' if ENGINE == 'chromium' else ' (' + ENGINE + ')'}: {'PASS' if not fails else 'FAIL'} ({len(targets)} devices x {len(VIEWS)} views, {fails} issues)")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
