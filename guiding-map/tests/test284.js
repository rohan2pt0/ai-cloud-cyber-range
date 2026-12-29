// test284: the Pillars page shows the measures you started. Each area folds its untouched ones into ONE closed
// "N more to start"; one calm invite to the first untouched vital-few measure sits near the top. Untouched cards
// carry no progress bar. Owner 2026-12-08 (visual-feel-sweep, round 2 slice 4). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 1, ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const S = w.eval("S"), KPIs = w.eval("KPIs"), isArchived = w.eval("isArchived"), checkedArr = w.eval("checkedArr");
  const started = k => !!(k.auto || S.vals[k.id] !== undefined || checkedArr("k", k.id).length);
  const untouched = () => KPIs.map((k, i) => [k, i]).filter(([k]) => !isArchived("k", k.id) && !started(k));
  const cardFor = i => Array.from(d.querySelectorAll(".kc")).filter(c => c.getAttribute("data-onclick") === "openK(" + i + ")")[0];
  const inClosedFold = c => { const det = c && c.closest("details"); return !!det && !det.open; };
  const visibleText = () => { const c = d.body.cloneNode(true); c.querySelectorAll("script,style").forEach(x => x.remove()); return c.textContent; };
  const inviteLines = () => (visibleText().match(/Start with one:/g) || []).length;
  const folds = () => Array.from(d.querySelectorAll("details.gm-later")).map(x => {
    const m = (x.querySelector("summary") || {}).textContent.match(/(\d+) more to start/);
    return { el: x, n: m ? +m[1] : -1 };
  });
  const areaOf = det => { let n = det.previousElementSibling; while (n && !n.classList.contains("cat-t")) n = n.previousElementSibling; return n; };
  S.checked = {};
  try { w.goTab("all"); } catch (x) { ok("goTab all runs", false, x.message); }
  setTimeout(() => {
    const ut = untouched();
    ok("there are untouched measures to fold", ut.length > 0, ut.length);
    ok("every untouched measure sits in a closed fold", ut.every(([, i]) => inClosedFold(cardFor(i))),
      ut.filter(([, i]) => !inClosedFold(cardFor(i))).map(([k]) => k.label).join(", "));
    ok("a started measure stays open in its pillar grid",
      KPIs.every((k, i) => isArchived("k", k.id) || !started(k) || (cardFor(i) && !cardFor(i).closest("details"))));
    ok("exactly one invite line", inviteLines() === 1, inviteLines());
    const inv = Array.from(d.querySelectorAll(".info")).filter(x => /Start with one:/.test(x.textContent))[0], h1 = d.querySelector(".cat-t");
    ok("the invite comes before the first area heading", !!inv && !!h1 && !!(inv.compareDocumentPosition(h1) & 4));
    const both = Array.from(d.querySelectorAll(".kc")).filter(c => /Start with one step/.test(c.textContent) && /Not started/.test(c.textContent));
    ok("no card says both Start with one step and Not started", both.length === 0, both.length);
    ok("no untouched card has a progress bar", ut.every(([, i]) => { const c = cardFor(i); return c && !c.querySelector(".ptrack"); }));
    ok("no Not started yet page-end fold", !/Not started yet/.test(visibleText()));
    const cats = {}; ut.forEach(([k]) => { cats[k.cat] = (cats[k.cat] || 0) + 1; });
    const fs0 = folds(), perArea = {};
    fs0.forEach(f => { const h = areaOf(f.el); perArea[h ? h.textContent : "?"] = f.n; });
    ok("one fold per area with untouched measures", fs0.length === Object.keys(cats).length, fs0.length + " vs " + Object.keys(cats).length);
    ok("each fold's N equals its area's untouched count", fs0.every(f => f.el.querySelectorAll(".kc").length === f.n && !f.el.open && f.el.querySelector(".grid")));
    ok("the folds' N sum to all untouched", fs0.reduce((a, f) => a + f.n, 0) === ut.length);
    const n0 = fs0.reduce((a, f) => a + f.n, 0);
    const [k, ki] = ut[0];
    S.vals[k.id] = 1;
    w.goTab("all");
    setTimeout(() => {
      const c = cardFor(ki);
      ok("the started measure shows open, not in the fold", !!c && !c.closest("details"), k.label);
      const f1 = folds(), det = c && c.closest(".grid") && c.closest(".grid").nextElementSibling;
      ok("that area's N drops by one", f1.reduce((a, f) => a + f.n, 0) === n0 - 1, f1.reduce((a, f) => a + f.n, 0));
      ok("the started card sits in its area grid", !!c && !!c.closest(".grid") && !c.closest("details"));
      console.log("test284: " + P + " passed, " + F + " failed" + (F ? "\n  " + e.join("\n  ") : ""));
      process.exit(F ? 1 : 0);
    }, 50);
  }, 50);
}, 300);
