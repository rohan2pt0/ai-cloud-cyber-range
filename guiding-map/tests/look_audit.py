"""Look audit (owner 2026-12-31: "take the screenshots of entire life OS ... and fix them"): photograph the screens a person opens most and
measure the faults the first set of photographs showed, so none comes back.

Usage: python3 guiding-map/tests/look_audit.py [OUTDIR]     (exit 1 on any fault; with OUTDIR it keeps the photographs and one sheet of them all)

The twelve screens opened most and then every other one, on a phone (393 x 852), once in English by day and once in Hindi by night, with one made-up family. For each:
  covers      something that floats lies on words or on a button
  empty       the screen came up with nothing in it
  stray dot   a line begins with a separator, because a joined line was broken there
  twins       two rows of one list carry the same picture
  wide        the page can be pushed sideways
and in Hindi the English words still on screen, which may only become fewer (governance/look_budget.json)."""
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
EXE = str(_pre[0]) if _pre else None
BUDGET = json.loads((ROOT / "governance/look_budget.json").read_text("utf-8"))["english_left"]
DATE = "2026-12-17T09:00:00+05:30"
SEEN = {"today": "goTab('today')", "today further down": "goTab('today');scrollTo(0,700)", "notes": "goTab('inbox')", "a note": "gmNoteEditor('a3')", "goals": "goTab('okr')", "money": "goTab('money')",
        "life": "goTab('life')", "menu": "gmMenu()", "more": "document.querySelector('#gmNav button:last-child').click()", "guides": "goTab('guide')", "ops": "goTab('ops')", "find": "gmFindOpen()"}  # fmt: skip
# every other screen, one after another without starting the app again
REST = ["wheel", "breaks", "deadlines", "ask", "stack", "systems", "career", "work", "odds", "prop", "map", "book", "all", "score", "plan", "growth", "risk", "commit", "cal", "kids", "arch"]
PROFILE = {"name": "Asha", "pname": "Ravi", "country": "India", "cur": "INR", "dob": "1986-05-15", "gross": 180000, "net": 140000, "exp": 85000, "sav": 300000, "nw": 2800000, "ret": 60, "example": False,
           "kids": [{"name": "Mira", "dob": "2018-03-10"}], "loans": [{"type": "Home loan", "remaining": 3200000, "rate": 8.6, "emi": 31000, "tenure": 180}]}  # fmt: skip
NOTES = [{"id": "a1", "t": "Call the plumber", "kind": "action", "at": 1}, {"id": "a3", "t": "Groceries\n- [ ] Milk\n- [x] Eggs", "kind": "note", "at": 2}]
OWN = "Asha|Ravi|Mira|Groceries|Milk|Eggs|Call the plumber|SecuRAX|PDF|CPR|MB|Home loan"
LOOK = r"""() => {
  const top = document.querySelector('#gmNoteEditor, #gmOverlay, #gmMoreSheet.on') || document.getElementById('sections'), H = innerHeight, out = {covers: [], dots: [], twins: [], words: []};
  const seen = e => { if (e.checkVisibility && !e.checkVisibility()) return false; const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .1 && b.width > 0 && b.height > 0; };
  const bar = document.getElementById('gmNav'), low = bar && seen(bar) ? bar.getBoundingClientRect().top : H, head = document.querySelector('#dash > header'), high = head ? head.getBoundingClientRect().bottom : 0;
  const floats = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && seen(e) && !e.closest('#gmNav,#gmOverlay,#gmMoreSheet,#gmNoteEditor') && e.offsetWidth < innerWidth * .6 && (e.textContent.trim() || e.querySelector('svg')))
    .map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.top < H && b.bottom > high + 4);
  const hit = (r, b) => r.width && r.right > b.left + 1 && r.left < b.right - 1 && r.bottom > b.top + 1 && r.top < b.bottom - 1, walk = document.createTreeWalker(top, 4), range = document.createRange(); let n;
  while ((n = walk.nextNode())) {
    const t = n.nodeValue.trim(), p = n.parentElement; if (!t || !p || /^(STYLE|SCRIPT|TEXTAREA)$/.test(p.tagName) || !seen(p)) continue;
    range.selectNodeContents(n); const rs = [...range.getClientRects()].filter(r => r.width && r.bottom > 0 && r.top < H); if (!rs.length) continue;
    floats.forEach(([e, b]) => { if (!e.contains(n) && rs.some(r => r.bottom > high && r.top < low && hit(r, b))) out.covers.push(t.slice(0, 40)); });
    if (/^[·|•]\s/.test(t)) { const q = p.closest('summary,p,li,td,div,button') || p, b = q.getBoundingClientRect(), s = getComputedStyle(q); if (rs[0].left < b.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth) + 3) out.dots.push(t.slice(0, 40)); }
    if (!p.closest('.gm-thought,#gmThought,[data-thought]')) out.words.push(t);
  }
  floats.forEach(([e, b]) => top.querySelectorAll('button,input,a[href]').forEach(x => { if (!e.contains(x) && seen(x)) { const r = x.getBoundingClientRect(); if (r.top < low && r.bottom > high && hit(r, b)) out.covers.push('button: ' + x.textContent.trim().slice(0, 30)); } }));
  top.querySelectorAll('.sx-group').forEach(g => { const by = {}; [...g.children].filter(r => r.matches('.sx-row')).forEach(r => { const s = r.querySelector(':scope > svg'); if (!s) return; const k = s.innerHTML; if (by[k]) out.twins.push(by[k] + ' = ' + r.textContent.trim()); by[k] = r.textContent.trim(); }); });
  top.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(e => { if (seen(e) && !e.value) out.words.push(e.placeholder); });
  out.empty = (top.innerText || '').trim().length < 20; out.wide = document.documentElement.scrollWidth > innerWidth + 1; return out; }"""


def english(words):
    """How many of a screen's lines a Hindi reader would still meet in English."""
    left = [re.sub(OWN, "", w) for w in words]
    return sorted({w.strip() for w in left if len(re.findall(r"[A-Za-z]{3,}", w)) and not re.search(r"[\u0900-\u097f]", w)})


def main(out):
    bad, now, shots = [], {}, []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=EXE)
        for lang, theme in (("en", "light"), ("hi", "dark")):
            c = b.new_context(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True, color_scheme=theme, locale=lang + "-IN", timezone_id="Asia/Kolkata", reduced_motion="reduce")
            keep = {"sovP": PROFILE, "gm_quick_done": True, "gm_mine_done": True, "gm_inbox": NOTES, "gm_lang": lang}
            c.add_init_script("if(!localStorage.getItem('sovP'))for(const [k,v] of Object.entries(%s))localStorage.setItem(k,JSON.stringify(v));" % json.dumps(keep))
            p = c.new_page()
            p.on("pageerror", lambda e, w=lang: bad.append(f"{w}: error {e}"))
            for n, (name, go) in enumerate([*SEEN.items(), *((t, f"goTab('{t}')") for t in REST)]):
                if n <= len(SEEN):
                    p.clock.set_fixed_time(DATE)
                    p.goto((ROOT / "guiding-map/index.html").as_uri())
                    p.wait_for_function("window.gmMenu && document.querySelector('#gmNav button')")
                    p.wait_for_timeout(500)
                p.evaluate(f"(() => {{ {go} }})()")
                p.wait_for_timeout(700 if n < len(SEEN) else 350)
                r = p.evaluate(LOOK)
                bad += [f"{lang} {name}: {what}: {v}" for what, k in (("covers", "covers"), ("stray dot", "dots"), ("twins", "twins")) for v in sorted(set(r[k]))]
                bad += [f"{lang} {name}: {k}" for k in ("empty", "wide") if r[k]]
                if lang == "hi":
                    left = english(r["words"])
                    now[name] = len(left)
                    if len(left) > BUDGET.get(name, 0):
                        bad.append(f"hi {name}: {len(left)} lines in English, {BUDGET.get(name, 0)} allowed: {' | '.join(left)[:400]}")
                if out:
                    f = out / f"{lang}-{name.replace(' ', '-')}.png"
                    p.screenshot(path=str(f))
                    shots.append(f)
            c.close()
        if out:
            p = b.new_page(viewport={"width": 1660, "height": 1000})
            (out / "sheet.html").write_text("<body style='margin:8px;background:#889;display:grid;grid-template-columns:repeat(6,1fr);gap:8px'>" + "".join(f"<figure style='margin:0'><img src='{f.name}' style='width:100%'><figcaption>{f.stem}</figcaption></figure>" for f in shots), "utf-8")
            p.goto((out / "sheet.html").as_uri())
            p.screenshot(path=str(out / "sheet.png"), full_page=True)
        b.close()
    print("English left on the Hindi screens:", json.dumps(now))
    print(*(["FAIL " + x for x in bad] or [f"look audit: {(len(SEEN) + len(REST)) * 2} photographs, no fault"]), sep="\n")
    return 1 if bad else 0


if __name__ == "__main__":
    d = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
    if d:
        d.mkdir(parents=True, exist_ok=True)
    sys.exit(main(d))
