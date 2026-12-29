"""Inner layers audit (owner 2026-12-27: "you didn't take the screenshots of the inner layers of each tab"). A screen can look
finished while what it folds away is not. This opens every fold on every Life OS tab, then every kind of button that raises a
pop-up, on a phone, and fails on what a person would notice: words under 12 px, a browser-blue link, a hint cut short,
"undefined" on the page, words off the edge, words under a pop-up's close button, or a page error.

Usage: python3 guiding-map/tests/inner_audit.py [OUTDIR]    (exit 1 on any fault; pictures of every tab, opened, in OUTDIR)
"""
import json
import pathlib
import sys

from playwright.sync_api import Error, sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import pw_wait  # noqa: E402

pw_wait.use()   # waits without eval: the page keeps its strict script policy

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
TABS = ("today inbox deadlines ask guide stack systems life breaks career work odds prop ops map book all score plan growth money "
        "risk okr wheel commit cal kids arch").split()
PERSON = {"name": "Asha", "dob": "1988-05-15", "country": "India", "cur": "INR", "gross": 250000, "net": 180000, "exp": 95000,
          "sav": 600000, "nw": 3500000, "kids": [{"name": "Kid", "dob": "2019-03-01"}], "ret": 58, "example": False}
SKIP = "erase|delete|reset|lock|sign in|sign out|reload|print|download|export|turn on"   # leaves the page, or asks for a real account
CHECK = r"""() => {
  const o = [], pop = document.querySelector('#gmOverlay'), R = pop && pop.offsetHeight ? pop : document.querySelector('#sections'); if (!R) return o;
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .05; };
  const say = e => (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50), pen = document.createElement('canvas').getContext('2d');
  R.querySelectorAll('*').forEach(e => {
    if (e.closest('svg,sup') || !vis(e)) return; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' ').trim();
    if (own.length > 1 && /[\p{L}\p{N}]/u.test(own)) {
      if (parseFloat(s.fontSize) < 12) o.push('small words (' + s.fontSize + '): ' + say(e));
      if ((r.right > innerWidth + 1 || r.left < -1) && !e.closest('.gm-swipe,[class*=atelier],[class*=skin]') && !scrolls(e)) o.push('off the edge: ' + say(e));
      if (/\bundefined\b|\bNaN\b|\[object/.test(own)) o.push('a broken word: ' + say(e));
    }
    if (e.tagName === 'A' && s.color === 'rgb(0, 0, 238)') o.push('browser-blue link: ' + say(e));
    if (e.tagName === 'INPUT' && e.placeholder && !e.value) { pen.font = s.font; if (pen.measureText(e.placeholder).width > e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 2) o.push('hint cut short: ' + e.placeholder.slice(0, 50)); }
  });
  function scrolls(e) { for (let p = e.parentElement; p && p !== R; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth) return true; return false; }
  const x = pop && pop.offsetHeight && pop.querySelector('.gm-x');
  if (x) { const a = x.getBoundingClientRect(), w = document.createTreeWalker(pop, 4); let n;
    while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const g = document.createRange(); g.selectNodeContents(n);
      for (const c of g.getClientRects()) if (c.width && c.right > a.left + 4 && c.left < a.right && c.bottom > a.top + 6 && c.top < a.bottom - 6) { o.push('under the close button: ' + n.nodeValue.trim().slice(0, 40)); break; } } }
  return [...new Set(o)];
}"""
OPEN = """k => { const o = document.querySelector('#gmOverlay'); if (o) o.remove(); document.body.style.overflow = ''; goTab(k);
  for (let d = 0; d < 4; d++) document.querySelectorAll('#sections details:not([open])').forEach(x => x.open = true); scrollTo(0, 0); }"""
BUTTONS = """skip => [...document.querySelectorAll('#sections button')].map(e => [(e.innerText || e.getAttribute('aria-label') || '').trim(),
  (e.getAttribute('data-gm') || '') + '|' + (e.getAttribute('data-onclick') || '').replace(/[\\d'"].*/, '')]).filter(b => b[0] && b[1] !== '|' && !new RegExp(skip, 'i').test(b[0]))"""
PRESS = """([t, sig]) => { const e = [...document.querySelectorAll('#sections button')].find(e => (e.innerText || e.getAttribute('aria-label') || '').trim() === t); if (e) e.click(); return !!e; }"""


def main() -> int:
    bad, seen, folds, pops = [], set(), 0, 0
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(**({"executable_path": str(_pre[0])} if _pre else {}))

        def page():
            c = b.new_context(viewport={"width": 393, "height": 851}, is_mobile=True, has_touch=True, reduced_motion="reduce", service_workers="block")
            c.add_init_script(f"localStorage.setItem('sovP', {json.dumps(json.dumps(PERSON))}); localStorage.setItem('gm_mine_done', 'true'); window.open = () => null; window.print = () => {{}};")
            p = c.new_page()
            p.on("pageerror", lambda e: bad.append(f"page error: {e.message[:120]}"))
            p.on("dialog", lambda d: d.dismiss())
            p.goto((ROOT / "guiding-map" / "index.html").as_uri())
            p.wait_for_function("typeof goTab === 'function' && document.querySelector('#sections *')")
            p.wait_for_timeout(1500)
            return p

        p = page()
        for k in TABS:
            p.evaluate(OPEN, k)
            p.wait_for_timeout(150)
            folds += p.evaluate("document.querySelectorAll('#sections details').length")
            bad += [f"{k}: {x}" for x in p.evaluate(CHECK)]
            if OUT:
                p.screenshot(path=str(OUT / f"{k}.png"), full_page=True)
            for label, sig in p.evaluate(BUTTONS, SKIP):
                if sig in seen:
                    continue
                seen.add(sig)
                try:
                    p.evaluate(OPEN, k)
                    if not p.evaluate(PRESS, [label, sig]):
                        continue
                    p.wait_for_timeout(120)
                    if p.evaluate("!!(document.querySelector('#gmOverlay') || {}).offsetHeight"):
                        pops += 1
                        bad += [f"{k} > {label[:30]}: {x}" for x in p.evaluate(CHECK)]
                except Error as e:                 # the button went to another page: start again from a fresh one
                    if "context was destroyed" not in str(e) and "closed" not in str(e):
                        raise
                    p.context.close()
                    p = page()
        b.close()
    for x in dict.fromkeys(bad):
        print("  ✘", x)
    print(f"{len(TABS)} tabs, {folds} folds opened, {pops} pop-ups raised by {len(seen)} kinds of button: {len(set(bad))} faults")
    return 1 if bad or not pops else 0


if __name__ == "__main__":
    sys.exit(main())
