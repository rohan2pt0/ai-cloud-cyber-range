"""UI AUDIT — use the SecuRAX app as a person would, in a real browser, with realistic data, and measure what they would hit.

Quick setup, 30 days of check-ins, the quarterly check-in (wheel taps, goals, progress taps), the calendar file, adding a child,
integrations, an old Undo, pausing; then EVERY tab in dark and light mode: page errors, and WCAG AA contrast of every visible text.
Exit 0 only when every check passes, there is no page error and no text is below its contrast minimum.

    python3 guiding-map/tests/ui_audit.py [OUT_DIR]       (needs playwright + chromium; the sandbox journey runs it)
"""
import collections
import json
import pathlib
import random
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import pw_wait  # noqa: E402

pw_wait.use()   # waits without eval: the page keeps its strict script policy

_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
exe = str(_pre[0]) if _pre else None          # CI: playwright's own chromium
GM = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path("/tmp/gm-ui-audit")
CONTRAST_JS = r"""() => {
  /* measure the page at rest: finish every entrance animation (.reveal fades cards in over .5s) so a card caught
     half-way is not counted as faded text (2026-12-08); endless ones (a breathing glow) are left running */
  document.getAnimations().forEach(a => { try { if (isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch (e) {} });
  function rgba(s){ const m=s.match(/rgba?\(([^)]+)\)/); if(!m) return null; const p=m[1].split(',').map(x=>parseFloat(x)); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  function lum(c){ const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); }
  function blend(top,bot){ const a=top.a; return {r:top.r*a+bot.r*(1-a),g:top.g*a+bot.g*(1-a),b:top.b*a+bot.b*(1-a),a:1}; }
  function bgOf(el){ const stack=[]; let e=el; while(e && e.nodeType===1){ const cs=getComputedStyle(e); const c=rgba(cs.backgroundColor); if(cs.backgroundImage && cs.backgroundImage!=='none' && cs.backgroundImage.includes('gradient')){ const m=cs.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{6}/i); if(m){ let g=m[0]; if(g[0]==='#'){g='rgb('+parseInt(g.slice(1,3),16)+','+parseInt(g.slice(3,5),16)+','+parseInt(g.slice(5,7),16)+')';} const gc=rgba(g); stack.push(gc); if(gc.a>=0.99) break; /* a see-through first stop (a glow) sits over this element's own colour: layer it, do not stop at it */ if(c && c.a>0){ stack.push(c); if(c.a>=0.99) break; } e=e.parentElement; continue; } } if(c && c.a>0){ stack.push(c); if(c.a>=0.99) break; } e=e.parentElement; }
    let base={r:255,g:255,b:255,a:1}; const bodyBg=rgba(getComputedStyle(document.body).backgroundColor); if(bodyBg&&bodyBg.a>0) base=bodyBg;
    for(let i=stack.length-1;i>=0;i--) base=blend(stack[i],base); return base; }
  const out=[]; const seen=new Set();
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let n; while((n=walker.nextNode())){ const t=n.textContent.trim(); if(t.length<2) continue; const el=n.parentElement; if(!el||!el.offsetParent) continue;
    const r=el.getBoundingClientRect(); if(r.width<2||r.height<2) continue; if(seen.has(el)) continue; seen.add(el);
    const cs=getComputedStyle(el); if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.2) continue;
    let fg=rgba(cs.color); if(!fg) continue; let op=1; for(let e=el;e&&e.nodeType===1;e=e.parentElement){ op*=parseFloat(getComputedStyle(e).opacity)||0; } if(op<0.2) continue; /* hidden or mid fade-in */ const bg=bgOf(el); const solid=blend(fg,bg); fg.a*=op; /* faded text (opacity on it or a parent) is as faint as it looks (2026-12-08): counted apart, as a ratchet */ fg=blend(fg,bg);
    const L1=lum(fg),L2=lum(bg); const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); const S1=lum(solid); const solidRatio=(Math.max(S1,L2)+0.05)/(Math.min(S1,L2)+0.05);
    const size=parseFloat(cs.fontSize), bold=parseInt(cs.fontWeight)>=700; const need=(size>=24||(size>=18.66&&bold))?3:4.5;
    if(ratio<need) out.push({faded:solidRatio>=need,t:t.slice(0,60),ratio:Math.round(ratio*100)/100,need,fg:cs.color,bg:'rgb('+Math.round(bg.r)+','+Math.round(bg.g)+','+Math.round(bg.b)+')',cls:el.className&&String(el.className).slice(0,40),style:(el.getAttribute('style')||'').slice(0,80)});
  }
  return out; }"""
def seed(pg):
    random.seed(7)
    pg.evaluate("""() => { const S=window.S; const habits=HABITS.map(h=>h.id); const p={ex:.75,mf:.55,fm:.8,sl:.5,rd:.45};
      for(let i=1;i<=30;i++){ const d=new Date(); d.setDate(d.getDate()-i); const k=dKey(d); S.daily[k]=habits.filter(h=>Math.random()<(p[h]||.5)); }
      store('sovS',S);
      const e={},n={}; for(let i=0;i<14;i++){ const d=new Date(); d.setDate(d.getDate()-i); e[dKey(d)]=1+Math.floor(Math.random()*5); }
      n[dKey(new Date(Date.now()-86400000))]='slept late, skipped reading; good walk with family';
      localStorage.setItem('gm_energy',JSON.stringify(e)); localStorage.setItem('gm_notes',JSON.stringify(n)); }""")
def reload_keeping_storage(pg, tries=4):
    """Reload the page and keep what it stored. Chromium on a file:// page sometimes (about 1 reload in 8) hands the reloaded
    page an EMPTY localStorage, even on a blank page with no app code in it; the app then seeds its example profile, and the
    check that follows reads the example's tiles (2026-11-23). It is the engine's race, not the app's (60 reloads of a two-line
    page lose ~5; over http none), so the test puts its own storage back and reloads once more, and says so if it never holds."""
    snap = pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))")
    for _ in range(tries):
        pg.reload()
        # a lost store is not "no sovP": the reloaded page seeds its own example one, so look for every key we had
        if pg.evaluate("(snap) => Object.keys(JSON.parse(snap)).every(k => localStorage.getItem(k) !== null)", snap):
            return True
        pg.evaluate("(snap) => { const o = JSON.parse(snap); localStorage.clear(); Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); }", snap)
    return False
def _ui_rules_js() -> str:
    """The owner's UI rules, measured in a real browser (ui-rules-lint): the one copy lives in website/tests/ui_audit.py,
    loaded by path (that file imports nothing from here)."""
    import importlib.util as _u
    _p = pathlib.Path(__file__).resolve().parents[2] / "website" / "tests" / "ui_audit.py"
    _s = _u.spec_from_file_location("securax_site_ui_audit_rules", _p)
    _m = _u.module_from_spec(_s)
    _s.loader.exec_module(_m)
    return _m.UI_RULES_JS


def main():
    report = {"errors": [], "contrast": collections.defaultdict(list), "checks": [], "rules": []}
    RULES = _ui_rules_js()
    def chk(name, cond, detail=""): report["checks"].append((name, bool(cond), str(detail)[:200]))
    with sync_playwright() as p:
        OUT.mkdir(parents=True, exist_ok=True)
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        ctx = b.new_context(viewport={"width": 412, "height": 900}, accept_downloads=True)
        ctx.add_init_script('localStorage.setItem("gm_mine_done", "true")')   # "Make it yours" has its own test (persona_audit)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: report["errors"].append(str(e)))
        pg.on("console", lambda m: m.type == "error" and report["errors"].append("console: " + m.text))
        pg.goto((GM / "index.html").as_uri()); pg.wait_for_timeout(1200)
        # 1. quick setup with realistic numbers
        pg.evaluate("gmQuickSetup()")
        for v in ["37", "220000", "120000", "300000", "4500000"]:   # five questions since 2026-12-26: cash at hand is the fourth
            pg.fill("#gmQin", v); pg.click("#gmQok"); pg.wait_for_timeout(120)
        seed(pg); chk("the reloaded page keeps what the person stored", reload_keeping_storage(pg)); pg.wait_for_timeout(1000)
        # life map fields a user would type, one in rupees by mistake (the runway bug)
        # spending is asked once, in My numbers (2026-11-19); the plan's own fields stay where they are
        pg.evaluate("gmNumSet('exp','80000'); gmLifeSet('ef','400000'); gmLifeSet('fSip','30000'); gmLifeSet('fEF','10000')")
        # the number bar is the "Show everything" layout (start simple folds it away; test98)
        # wait for the tile itself, not a fixed pause: a slow CI runner once read it before the re-render (2026-11-19)
        pg.evaluate("gmSimple(false)")
        # wait for the tile to show THIS buffer, not just any number: the example's figure once satisfied "any" (2026-11-23)
        # Today, calm and risk-first (2026-12-10): on a phone the tiles wait in the closed "Your numbers" fold, so read their text
        try: pg.wait_for_function("(function(r){var w=r&&r.gapM>0?r.months.toFixed(1)+'m':'';return !!w&&[...document.querySelectorAll('#gmVitals > div')].some(function(d){return d.textContent.indexOf(w.slice(0,-1))>=0;});})(window.gmRunway&&gmRunway())", timeout=8000)
        except Exception: pass
        v = pg.evaluate("[...document.querySelectorAll('#gmVitals > div')].map(d=>d.textContent.replace(/\\n/g,' '))")
        pg.evaluate("gmSimple(true)")
        # the tile shows the one buffer every screen shows (gmRunway, owner 2026-11-20), and a rupee slip never reads as years
        rw = pg.evaluate("(function(r){return r&&r.gapM>0?r.months.toFixed(1)+'m':''})(window.gmRunway&&gmRunway())")
        chk("runway is sane when the emergency fund is typed in rupees", bool(rw) and 0 < float(rw[:-1]) < 120 and any(rw in x or (x.startswith(rw[:-1]) and "month" in x) for x in v), [rw, v])   # the tile may say "7.6 months" (today-design-fixes)
        # 2. quarterly check-in: wheel 8 taps -> pick 2 goals
        pg.evaluate("gmQuarter()"); pg.wait_for_timeout(150)
        for score in [6, 4, 5, 7, 6, 5, 3, 6]:
            pg.click(f"#gmOverlay [data-v='{score}']"); pg.wait_for_timeout(80)
        sug = pg.evaluate("[...document.querySelectorAll('#gmOverlay [data-i]')].map(e=>e.innerText)")
        chk("goal suggestions come from the lowest wheel scores", sug and "joy" in sug[0].lower(), sug[:2])
        pg.click("#gmOverlay [data-i='0']"); pg.click("#gmOverlay [data-i='1']"); pg.click("#gmQfin"); pg.wait_for_timeout(200)
        okrs = pg.evaluate("S.okrs.map(o=>o.o+' ('+o.krs.length+')')")
        chk("two goals with two results each are saved", len(okrs) == 2 and all("(2)" in o for o in okrs), okrs)
        pg.evaluate("gmClose()")
        # grade later with taps
        pg.evaluate("gmQuarter({gradeOnly:true})"); pg.wait_for_timeout(100)
        for g in ["0.5", "0.25", "0.75", "1"]:
            pg.click(f"#gmOverlay [data-v='{g}']"); pg.wait_for_timeout(80)
        chk("progress is updated with one tap per result", pg.evaluate("S.okrs[0].krs[0].v===0.5 && S.okrs[1].krs[1].v===1"), pg.evaluate("JSON.stringify(S.okrs)"))
        # 3. calendar file
        with pg.expect_download() as d:
            pg.evaluate("gmCalendar('rhythm')")
        ics = pathlib.Path(d.value.path()).read_bytes().decode()
        chk("calendar file has 6 repeating events with reminders", ics.count("BEGIN:VEVENT") == 6 and ics.count("RRULE:") == 6 and ics.count("TRIGGER:-PT30M") == 6, ics[:120])
        chk("calendar file lines are folded to 75 octets and CRLF", all(len(x.encode()) <= 75 for x in ics.split("\r\n")) and "\r\n" in ics)
        (OUT / "life-os-rhythm.ics").write_text(ics)
        # 4. kids quick add
        pg.evaluate("goTab('kids')"); pg.wait_for_timeout(200)
        pg.click("details.gm-kid-add > summary"); pg.fill("#gmKidN", "Aarav"); pg.fill("#gmKidD", "2021-06-14"); pg.click("button[data-gm=\"gmKidAdd\"]"); pg.wait_for_timeout(300); print("kids", pg.evaluate("JSON.stringify(P.kids)"))
        chk("a child is added from the Kids tab and the plan appears", "Aarav" in pg.inner_text("#sections"), pg.inner_text("#sections")[:150])
        # 5. integrations: honest labels, numbers pasted
        pg.evaluate("goTab('growth')"); pg.wait_for_timeout(200)
        g = pg.inner_text("#sections")
        chk("integrations say they are copy-in boxes, not live connections", "not live connections" in g and "Auto-fills" not in g)
        # 6. undo safety
        pg.evaluate("localStorage.setItem('gm_undo', JSON.stringify({at: Date.now()-10*86400000, label:'old change', data:{}}))")
        pg.evaluate("goTab('ops')"); pg.wait_for_timeout(200)
        chk("a 10-day-old undo is never offered", "old change" not in pg.inner_text("#sections"))
        before = pg.evaluate("Object.keys(S.daily).length")
        pg.evaluate("gmUndo()"); pg.wait_for_timeout(200)
        chk("…and calling it does not wipe data", pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('sovS')).daily).length") == before)
        # 7. recovery asks first
        pg.evaluate("gmRecoveryAsk(7)"); pg.wait_for_timeout(100)
        chk("pausing rituals asks before it acts", pg.locator("#gmOverlay").count() == 1 and not pg.evaluate("!!localStorage.getItem('gm_recovery')"))
        pg.evaluate("gmClose()")
        # 8. due now shows AAR at month end (simulate date via ritual window directly)
        chk("the After-Action Review is a monthly ritual", "Monthly After-Action Review" in pg.inner_text("#sections") or "Monthly After-Action Review" in pg.evaluate("document.getElementById('sections').textContent"))
        # 9. career compass: an invented person with a contract offer and a permanent offer
        pg.evaluate("""() => { const d=new Date(); d.setDate(d.getDate()-14);
          localStorage.setItem('gm_career', JSON.stringify({cur:{gross:160000,inhand:120000,rent:20000,perks:6000,empRet:15000,empDed:11000,otherYr:170000},
            house:{exp:95000,emi:15000,wife:50000,ef:900000,nw:4000000}, cfg:{noticeStart:d.toISOString().slice(0,10),noticeMonths:3,birth:'1989-08',fiAge:50,stepPct:30},
            offers:[{name:'Offer A - contract',ctc:3600000,mode:'salary',contract:true,nextPct:25,gates:{rung:'?',field:'y',commute:'y',paper:'?'},scores:{next:2,stable:2}},
                    {name:'Offer B - permanent',ctc:4200000,varPct:15,basicPct:40,pf:true,grat:true,health:true,mode:'salary',nextPct:40,gates:{rung:'y',field:'y',commute:'y',paper:'y'},scores:{next:4,stable:4,team:3,ai:4}}]})); }""")
        pg.evaluate("gmClose(); document.activeElement && document.activeElement.blur(); goTab('career')"); pg.wait_for_timeout(250)
        pg.evaluate("document.querySelectorAll('#sections details').forEach(d=>d.open=true)")   # the calm tab folds the compass under More: open it, as a person would
        cs = pg.inner_text("#sections")   # visible text only: a hidden section must fail here
        chk("career: floor, target, FI and both offers render", all(x in cs for x in ["Floor", "arget", "Next step"]) and pg.evaluate("[...document.querySelectorAll('#sections input')].filter(i=>i.offsetParent).map(i=>i.value).filter(v=>/Offer A - contract|Offer B - permanent/.test(v)).length") == 2, cs[:200])
        chk("career: the permanent offer passes and is named in the call", "passes every must-have" in cs and "Offer B - permanent" in cs)
        _due = pg.evaluate("(goTab('today'), document.getElementById('sections').textContent)")
        chk("career: plan item surfaces in Due now", "Get the offer in writing" in _due)
        # 10. every tab in dark and light: errors + contrast
        tabs = pg.evaluate("TABS.map(t=>t[0])")
        pg.evaluate("gmCalmMore()")
        for theme in ["dark", "light"]:
            pg.evaluate(f"S.theme='{theme}'; store('sovS',S); applyTheme(); renderAll()")
            for t in tabs:
                pg.evaluate(f"goTab('{t}')"); pg.wait_for_timeout(150)
                if t in ("ops", "career", "life"):   # calm tabs fold their detail: audit what a person sees once it is open too
                    pg.evaluate("document.querySelectorAll('#sections details').forEach(d=>d.open=true)")
                for item in pg.evaluate(CONTRAST_JS):
                    report["contrast"][f"{theme}:{t}"].append(item)
                for r in pg.evaluate(RULES):
                    report["rules"].append(f"{theme}:{t}: " + " ".join(map(str, r)))
                if t in ("today", "okr", "wheel", "ops", "kids", "growth", "career"):
                    pg.screenshot(path=str(OUT / f"{theme}-{t}.png"), full_page=True)
        # 11. the FULL Today view (calm mode off) on a day after two misses: the recovery card, the habit list and the stats
        #     band must read in both themes, and a slipped habit is said once (one card), never once per habit.
        pg.evaluate("""() => { localStorage.setItem('gm_calm','false'); const H=HABITS.map(h=>h.id);
          for(let i=0;i<=2;i++){const d=new Date();d.setDate(d.getDate()-i);S.daily[dKey(d)]=[];} const d3=new Date();d3.setDate(d3.getDate()-3);S.daily[dKey(d3)]=H.slice(); store('sovS',S); }""")
        for theme in ["dark", "light"]:
            pg.evaluate(f"S.theme='{theme}'; store('sovS',S); applyTheme(); goTab('today')"); pg.wait_for_timeout(200)
            for item in pg.evaluate(CONTRAST_JS):
                report["contrast"][f"{theme}:today-full"].append(item)
            chk(f"{theme}: a slipped habit is said once (one recovery card, no per-habit alarm)",
                pg.evaluate("[...document.querySelectorAll('.gm-alert.attention')].filter(e => /Recovery day/.test(e.textContent)).length === 1 && !document.querySelector('#sections .warn')"),
                pg.evaluate("[[...document.querySelectorAll('.gm-alert.attention')].filter(e => /Recovery day/.test(e.textContent)).length, document.querySelectorAll('#sections .warn').length]"))
        # (only the recovery card counts: on a Sunday the weekly review is due as its own card, which is not a habit alarm)
            pg.screenshot(path=str(OUT / f"{theme}-today-full.png"), full_page=True)
        # 11b. the wide overview (owner 2026-12-21, test354): a laptop opens on it, so its every card must read in both themes too
        pg.set_viewport_size({"width": 1440, "height": 900}); pg.wait_for_timeout(300)
        for theme in ["dark", "light"]:
            pg.evaluate(f"S.theme='{theme}'; store('sovS',S); applyTheme(); goTab('home')"); pg.wait_for_timeout(300)
            chk(f"{theme}: a wide screen shows the sidebar and the overview", pg.evaluate("!!document.getElementById('gmSide') && !!document.querySelector('#sections .sx-ov')"))
            for item in pg.evaluate(CONTRAST_JS):
                report["contrast"][f"{theme}:overview-wide"].append(item)
            for r in pg.evaluate(RULES):
                report["rules"].append(f"{theme}:overview-wide: " + " ".join(map(str, r)))
            pg.screenshot(path=str(OUT / f"{theme}-overview-wide.png"), full_page=True)
        pg.set_viewport_size({"width": 412, "height": 900}); pg.wait_for_timeout(300)
        pg.evaluate("localStorage.setItem('gm_calm','true')")
        # 12. the Command Center (hub.html) against the same UI rules, every fold open, both themes
        for theme in ["dark", "light"]:
            hub = b.new_context(viewport={"width": 412, "height": 900}, color_scheme=theme).new_page()
            hub.goto((GM / "hub.html").as_uri()); hub.wait_for_timeout(500)
            hub.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            for r in hub.evaluate(RULES):
                report["rules"].append(f"{theme}:hub: " + " ".join(map(str, r)))
        # 13. laptop width (ui-rules-lint slice 3): line length and hover-only controls show only on a wide screen
        for theme in ["dark", "light"]:
            for page in ("hub.html", "index.html"):
                wd = b.new_context(viewport={"width": 1280, "height": 900}, color_scheme=theme).new_page()
                wd.goto((GM / page).as_uri()); wd.wait_for_timeout(700)
                tabs = wd.evaluate("typeof TABS === 'undefined' ? [''] : TABS.map(t => t[0])") if page == "index.html" else [""]
                for t in tabs:
                    if t:
                        wd.evaluate(f"goTab({json.dumps(t)})"); wd.wait_for_timeout(40)
                    wd.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
                    for r in wd.evaluate(RULES):
                        if r[0] in ("line-length", "hover-only"):
                            report["rules"].append(f"{theme}:{page}{'#' + t if t else ''}@1280: " + " ".join(map(str, r)))
        b.close()
    # Probes to the estate (health, feed) are expected to fail from a file:// page: refused when nothing listens, CORS-blocked
    # when the estate IS running (the sandbox runner). Those are the environment, not the app; uncaught exceptions stay fatal.
    noise = ("ERR_CONNECTION_REFUSED", "ERR_NAME_NOT_RESOLVED", "Failed to load resource: net::ERR_FAILED")
    errs = [x for x in report["errors"] if not any(n in x for n in noise)
            and not (x.startswith("console: Access to fetch at 'http://localhost") and "blocked by CORS policy" in x)]
    print(json.dumps({"errors": errs[:20], "checks": report["checks"]}, indent=1))
    tot = sum(1 for v in report["contrast"].values() for i in v if not i.get("faded"))
    faded = sum(1 for v in report["contrast"].values() for i in v if i.get("faded"))
    faded_max = json.loads((GM.parent / "governance" / "design.json").read_text("utf-8"))["rules"]["clarity"]["faded_text_max"]
    print(f"faded text below contrast: {faded} (only goes down; at most {faded_max})")
    print("contrast failures:", tot)
    agg = collections.Counter()
    for k, v in report["contrast"].items():
        for i in v: agg[(k.split(":")[0], i["fg"], i["bg"], i["style"][:50] or i["cls"])] += 1
    for (th, fg, bg, st), c in agg.most_common(40): print(c, th, fg, "on", bg, "|", st)
    json.dump({k: v for k, v in report["contrast"].items()}, open(OUT / "contrast.json", "w"), indent=1)
    failed = [c for c in report["checks"] if not c[1]]
    summary = {"checks": len(report["checks"]), "failed": [c[0] for c in failed], "page_errors": errs, "contrast_failures": tot, "faded_text": faded, "faded_text_max": faded_max}
    (OUT / "summary.json").write_text(json.dumps(summary, indent=1))
    print("ui-rule breaks:", len(report["rules"]))
    for r in report["rules"][:40]:
        print("ui rule:", r)
    return 0 if not failed and not errs and not tot and faded <= faded_max and not report["rules"] else 1
if __name__ == "__main__":
    sys.exit(main())
