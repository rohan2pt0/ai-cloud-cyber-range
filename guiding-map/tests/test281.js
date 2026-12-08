// test281: the Pillars page stops repeating "Plan steps: 0 of N ticked" on every box. An untouched pillar card shows one
// calm invite ("Start with one step"); a started one shows its progress. Owner 2026-12-07 (friction kz1-pillars-badges;
// queue visual-feel-sweep, slice 1 of 3). Fake data only.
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
const progressLines = d => Array.from(d.querySelectorAll(".kc .sys-prog")).filter(x => /\d+ of \d+/.test(x.textContent));
setTimeout(() => {
  const w = dom.window, d = w.document;
  const S = w.eval("S"), KPIs = w.eval("KPIs");
  S.checked = {};
  try { w.goTab("all"); } catch (x) { ok("goTab all runs", false, x.message); }
  setTimeout(() => {
    const cards = Array.from(d.querySelectorAll(".kc"));
    ok("the Pillars page shows its boxes", cards.length >= 10, cards.length);
    ok("no box says Plan steps when nothing is ticked", !/Plan steps/.test(cards.map(c => c.textContent).join(" ")));
    ok("an untouched box shows one short invite", cards.length && cards.every(c => (c.textContent.match(/Start with one step/g) || []).length === 1),
      cards.filter(c => !/Start with one step/.test(c.textContent)).length);
    ok("no more than 3 progress lines when nothing is started", progressLines(d).length <= 3, progressLines(d).length);

    const k = KPIs.filter(k => k.steps && k.steps.length > 1)[0];
    ok("a pillar measure with plan steps exists", !!k);
    if (k) {
      S.checked["k:" + k.id] = [0];
      w.goTab("all");
      setTimeout(() => {
        const started = Array.from(d.querySelectorAll(".kc")).filter(c => /Plan steps:/.test(c.textContent));
        ok("only the started box shows its progress", started.length === 1, started.length);
        ok("it reads k of n ticked", started.length === 1 && new RegExp("Plan steps: 1 of " + k.steps.length + " ticked").test(started[0].textContent),
          started[0] && started[0].textContent);
        ok("the started box no longer invites", started.length === 1 && !/Start with one step/.test(started[0].textContent));
        console.log("test281: " + P + " passed, " + F + " failed" + (F ? "\n  " + e.join("\n  ") : ""));
        process.exit(F ? 1 : 0);
      }, 50);
    } else { console.log("test281: " + P + " passed, " + F + " failed\n  " + e.join("\n  ")); process.exit(1); }
  }, 50);
}, 300);
