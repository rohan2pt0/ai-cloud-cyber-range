"""Clutter audit (queue visual-calm): the screens, words, numbers and buttons each Life OS tab shows by default on a phone.

Usage: python3 guiding-map/tests/clutter_audit.py [tab,tab]    (exit 1 when any tab is over its budget)

A real Chromium at 390 x 844 opens the built Life OS with one fake profile and measures every tab before the person opens
anything. Each tab is checked against its numbers in governance/visual_budget.json ("now": screens, words, numbers, buttons,
buttons on the first screen); one over budget prints "OVER" and the run exits 1. The jsdom calm tests read the same file
(guiding-map/tests/visual_budget.js). The clock is fixed (CLUTTER_DATE, default below) and the time zone is India, so the
day's thought and the date line are the same on every run: a budget must not pass on a Monday and fail on a Thursday.
Because the thought changes with the day, Today is also measured with EVERY thought in thoughts.json dealt into its card
(owner 2026-12-22, #722: 168 words on 2026-12-15, unseen at the fixed date), and the card's own cap (today.thought_words) must
still fit Today's words budget with the card left out; guiding-map/tests/test365.js holds each thought to that cap in jsdom.
The webkit.yml CI job runs it on every Life OS change, so a screen cannot creep over its budget unseen (2026-12-17).
The wide overview (owner 2026-12-21, queue lifeos-wide-overview) has its own entry, "overview_wide": the same measures at
1440 x 900, where a laptop opens on it; the phone tabs keep theirs. `clutter_audit.py overview_wide` runs only that one.
"""
import json
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
exe = str(_pre[0]) if _pre else None          # CI: playwright's own chromium

ROOT = pathlib.Path(__file__).resolve().parents[2]
BUDGET = json.loads((ROOT / "governance" / "visual_budget.json").read_text()).get("now", {})
TABS = ["today", "money", "okr", "wheel", "life", "prop", "ops", "career", "stack", "risk", "ask", "systems", "plan", "score"]
WIDE = {"overview_wide": ("home", 1440, 900)}   # budget key: (the screen, width, height)
DATE = os.environ.get("CLUTTER_DATE", "2026-12-17T09:00:00+05:30")
PROFILE = {"name": "Fake", "dob": "1990-05-15", "gross": 300000, "net": 200000, "exp": 120000, "sav": 300000, "earners": 2,
           "partner": {"gross": 150000, "net": 110000},
           "loans": [{"type": "Home Loan", "name": "Home Loan", "emi": 40000, "who": "partner", "remaining": 1000000, "rate": 8.5, "tenure": 120}],
           "ret": 60, "example": False}

GO = """t => { try { goTab(t); } catch (e) {}
  for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' && !/nav|tab/i.test(e.className)) e.style.display = 'none'; }
  scrollTo(0, 0); }"""
MEASURE = """() => {
  const vis = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('details:not([open]) > :not(summary)'); };
  const sec = document.querySelector('.section.active') || document.body, H = innerHeight;
  const all = [...sec.querySelectorAll('*')].filter(vis);
  const above = all.filter(e => e.getBoundingClientRect().top < H);
  const txt = sec.innerText || '';
  const nums = (txt.match(/₹?\\d[\\d,.]*\\s?(%|h|months?|L|Cr)?/g) || []).length;
  const btns = all.filter(e => e.matches('button, a.btn, .btn, .btn-sm, a.primary')).length;
  const cards = all.filter(e => e.matches('.road-col, .card, .ws-lead, .cat-t')).length;
  const words = txt.split(/\\s+/).filter(Boolean).length;
  const boxes = all.filter(e => e.matches('input:not([type=checkbox]):not([type=radio]), select, textarea')).length;
  return { boxes, screens: +(sec.scrollHeight / H).toFixed(1), words, nums, btns, cards, aboveBtns: above.filter(e => e.matches('button, .btn, .btn-sm')).length };
}"""


# Today with each thought in its card: the line and the source are swapped in place (as the shuffle does), measured, restored.
SWEEP = """() => {
  const card = document.querySelector('.section.active .gm-thought'), all = (window.GM_THOUGHTS || {}).thoughts || [];
  if (!card) return null;
  const q = card.querySelector('blockquote'), c = card.querySelector('figcaption'), keep = [q.textContent, c.textContent];
  const count = s => (s || '').split(/\\s+/).filter(Boolean).length;
  const words = () => count((document.querySelector('.section.active') || document.body).innerText);
  const base = words() - count(card.innerText);
  const rows = all.map(t => { q.textContent = t.text; c.textContent = t.who + ' \\u00b7 ' + t.src; return [t.id, words()]; });
  q.textContent = keep[0]; c.textContent = keep[1];
  return { base, rows };
}"""


def sweep_thoughts(pg, lim):
    """Today's words with every thought dealt in; the problems found (none when every day fits)."""
    r = pg.evaluate(SWEEP)
    if not r or not r["rows"]:
        return []
    cap, words = lim.get("thought_words"), lim.get("words")
    worst = max(r["rows"], key=lambda x: x[1])
    print(f"today  every thought ({len(r['rows'])}): {r['base']} words without the card, the longest day {worst[1]} ({worst[0]})")
    out = [f"words {n} > {words} with thought {i}" for i, n in r["rows"] if isinstance(words, int) and n > words]
    if isinstance(cap, int) and isinstance(words, int) and r["base"] + cap > words:
        out.append(f"thought_words {cap} no longer fits: {r['base']} words without the card + {cap} > {words}")
    return out


def check(pg, t, key, errors):
    """Open one screen, measure it and compare it with its budget; True when it is over."""
    pg.evaluate(GO, t)
    pg.wait_for_timeout(500)
    r = pg.evaluate(MEASURE)
    lim = BUDGET.get(key)
    over = []
    if lim:
        for k, v in (("screens", r["screens"]), ("words", r["words"]), ("numbers", r["nums"]), ("buttons", r["btns"]),
                     ("buttons_first_screen", r["aboveBtns"]), ("boxes", r["boxes"])):
            if isinstance(lim.get(k), (int, float)) and v > lim[k]:
                over.append(f"{k} {v} > {lim[k]}")
        if key == "today":
            over += sweep_thoughts(pg, lim)
    verdict = ("OVER: " + ", ".join(over)) if over else ("within budget" if lim else "(no budget)")
    print(key.ljust(6), json.dumps(r), verdict)
    return bool(over)


def page(p, b, width, height, errors):
    ctx = b.new_context(viewport={"width": width, "height": height}, timezone_id="Asia/Kolkata", locale="en-IN")
    pg = ctx.new_page()
    pg.clock.set_fixed_time(DATE)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.add_init_script("localStorage.setItem('sovP', " + json.dumps(json.dumps(PROFILE)) + "); localStorage.setItem('gm_simple', 'false');")
    pg.goto((ROOT / "guiding-map" / "index.html").as_uri(), wait_until="networkidle")
    pg.wait_for_timeout(1500)
    return pg


def main():
    asked = sys.argv[1].split(",") if len(sys.argv) > 1 else TABS + list(WIDE)
    tabs, wide = [t for t in asked if t not in WIDE], [t for t in asked if t in WIDE]
    over_any = False
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        if tabs:
            pg = page(p, b, 390, 844, errors)
            for t in tabs:
                over_any = check(pg, t, t, errors) or over_any
        for key in wide:
            screen, w, h = WIDE[key]
            pg = page(p, b, w, h, errors)
            over_any = check(pg, screen, key, errors) or over_any
        b.close()
    if errors:
        print("page errors:", errors[:3])
    print("CLUTTER AUDIT: " + ("FAIL (a tab is over its budget in governance/visual_budget.json; fold the least-used part one tap away, never raise the budget)" if over_any or errors else "PASS"))
    return 1 if over_any or errors else 0


if __name__ == "__main__":
    sys.exit(main())
