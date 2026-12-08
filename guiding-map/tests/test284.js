// test284: the Pillars page shows only the measures you started. Every untouched measure folds into ONE closed
// "Not started yet (n)" at the page end, under one calm invite to the first untouched vital-few measure. Owner
// 2026-12-08 (queue visual-feel-sweep, round 2 slice 1 of 3). Fake data only.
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
  const cardFor = i => Array.from(d.querySelectorAll(".kc")).filter(c => c.getAttribute("onclick") === "openK(" + i + ")")[0];
  const inClosedFold = c => { const det = c && c.closest("details"); return !!det && !det.open; };
  const visibleText = () => { const c = d.body.cloneNode(true); c.querySelectorAll("script,style").forEach(x => x.remove()); return c.textContent; };
  const inviteLines = () => (visibleText().match(/Start with one:/g) || []).length;
  const foldCount = () => { const m = visibleText().match(/Not started yet \((\d+)\)/); return m ? +m[1] : -1; };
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
    const both = Array.from(d.querySelectorAll(".kc")).filter(c => /Start with one step/.test(c.textContent) && /Not started/.test(c.textContent));
    ok("no card says both Start with one step and Not started", both.length === 0, both.length);
    const n0 = foldCount();
    ok("the fold counts every untouched measure", n0 === ut.length, n0 + " vs " + ut.length);

    const [k, ki] = ut[0];
    S.vals[k.id] = 1;
    w.goTab("all");
    setTimeout(() => {
      const c = cardFor(ki);
      ok("the started measure shows open, not in the fold", !!c && !c.closest("details"), k.label);
      ok("the fold count drops by one", foldCount() === n0 - 1, foldCount());
      console.log("test284: " + P + " passed, " + F + " failed" + (F ? "\n  " + e.join("\n  ") : ""));
      process.exit(F ? 1 : 0);
    }, 50);
  }, 50);
}, 300);
