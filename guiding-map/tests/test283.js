// test283: Ops opens with the lock and the rituals first; the Atelier (a rare choice) moves to the bottom and folds
// under one line. Owner 2026-12-07 (friction kz1-ops-atelier-first; queue visual-feel-sweep, slice 3). Fake data only.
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
  try { w.goTab("ops"); } catch (x) { ok("goTab ops runs", false, x.message); }
  setTimeout(() => {
    const lock = d.querySelector(".gm-lock-set"), at = d.querySelector(".gm-atelier");
    ok("the Ops tab shows the lock", !!lock);
    ok("the Ops tab shows the Atelier", !!at);
    ok("the lock comes before the Atelier", !!(lock && at && (lock.compareDocumentPosition(at) & 4)));
    const rhythm = Array.from(d.querySelectorAll("details > summary")).find(s => /The rhythm/.test(s.textContent));
    ok("the rituals come before the Atelier", !!(rhythm && at && (rhythm.compareDocumentPosition(at) & 4)));
    const fold = at && at.closest("details");
    ok("the Atelier sits inside a details fold", !!fold);
    ok("the fold is closed by default", !!fold && !fold.open);
    const sum = fold && fold.querySelector(":scope > summary");
    ok("the fold has a one-line summary", !!sum && sum.textContent.trim().length > 0 && !/\n/.test(sum.textContent.trim()), sum && sum.textContent);
    ok("the summary names the look", !!sum && /Appearance|Atelier/i.test(sum.textContent), sum && sum.textContent);
    const danger = d.querySelector("details.gm-danger");
    ok("the danger zone stays last, after the Atelier", !danger || !!(at && (at.compareDocumentPosition(danger) & 4)));
    const btn = Array.from(d.querySelectorAll(".gm-atelier .gm-at")).find(b => /Cognac/.test(b.textContent));
    ok("a material can still be chosen", !!btn);
    if (btn) btn.click();
    ok("choosing a material applies it", d.documentElement.getAttribute("data-mat") === "cognac", d.documentElement.getAttribute("data-mat"));
    const on = d.querySelector(".gm-atelier .gm-at.on");
    ok("the chosen material is marked", !!on && /Cognac/.test(on.textContent));
    console.log("test283 Ops order: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(F ? 1 : 0);
  }, 300);
}, 1500);
