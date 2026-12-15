// test195: simple mode inside each goal on the Goals tab (owner, 2026-11-30; queue simple-only-red-amber, slice 4 of 4).
// A key result that is done or on track (0.6 or more) folds under one "N things are fine (show)" line per goal, so only
// the key results behind, not started or overdue stay in view. A goal that is all fine keeps its title, its grade and the
// one fine line. With everything shown, nothing folds.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const mixed = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
function p2(x) { return x < 10 ? "0" + x : "" + x; }
function iso(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const now = Date.now();
// Three goals with mixed key results: (A) one on track + one behind, (B) all fine, (C) not started + overdue.
const state = { okrs: [
  { o: "Grow my safety net", at: now, krs: [
    { t: "Emergency fund from 2 to 4 months by 31 Mar", b: 2, g: 4, c: 3.6, due: "31 Mar", dueMs: now + 30 * 86400000, v: 0.8, at: now },
    { t: "Automate the monthly saving", v: 0.3, at: now } ] },
  { o: "Get fit", at: now, krs: [
    { t: "Move every day", v: 0.8, at: now },
    { t: "Sleep by 10 pm", v: 1.0, at: now } ] },
  { o: "Learn something deep", at: now, krs: [
    { t: "Read twelve books", v: 0, at: now },
    { t: "Course from 0 to 5 by 1 Jan 2020", b: 0, g: 5, c: 1, due: "1 Jan 2020", dueMs: Date.parse("2020-01-01T00:00:00"), v: 0.2, at: now } ] }
] };
const extra = { gm_sync_cfg: { url: "https://hub.securax.localhost/sync", key: "access", user: "fake" },
  gm_sync_last: iso(new Date()), gm_sync_fails: 0, gm_last_export: daysAgo(60) };
function boot(pr, more) {
  return new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(pr));
      if (more) Object.keys(more).forEach((k) => w.localStorage.setItem(k, JSON.stringify(more[k])));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
}
function goals(sec) { return [].slice.call(sec.querySelectorAll(".okr-card")).filter((c) => c.querySelector(".kr")); }
const doms = [boot(mixed, Object.assign({ sovS: state }, extra)), boot(mixed, Object.assign({ gm_simple: false, sovS: state }, extra))];
setTimeout(() => {
  const s = doms[0].window, a = doms[1].window;

  // ── simple mode: a goal with a mixed set of key results
  s.goTab("okr");
  const ss = s.document.querySelector("#sections .section.active"), [gA, gB, gC] = goals(ss);
  const aGood = gA.querySelector('.kr[data-state="good"]'), aWatch = gA.querySelector('.kr[data-state="watch"]');
  ok("simple: an on-track key result is hidden", !!aGood && aGood.classList.contains("gm-fine-hidden"), aGood ? aGood.getAttribute("data-state") : "no on-track key result");
  ok("simple: a key result behind stays in view", !!aWatch && !aWatch.classList.contains("gm-fine-hidden"), aWatch ? aWatch.getAttribute("data-state") : "no key result behind");
  const aLine = gA.querySelectorAll(".gm-fine-line");
  ok("simple: the goal folds under one fine line", aLine.length === 1 && /fine/i.test(aLine[0].textContent), aLine.length + " lines");
  const aBtn = aLine[0] && aLine[0].querySelector("button");
  ok("simple: the goal's fine button is finger-sized", !!aBtn && aBtn.style.minHeight === "44px", aBtn ? aBtn.style.minHeight : "no button");
  if (aBtn) aBtn.click();
  ok("simple: one tap brings the on-track key result back", !!aGood && !aGood.classList.contains("gm-fine-hidden") && !gA.querySelector(".gm-fine-line"), aGood && aGood.classList.contains("gm-fine-hidden") ? "still hidden" : "shown");

  // ── simple mode: a goal whose key results are all fine
  const bGood = gB.querySelectorAll('.kr[data-state="good"]');
  ok("simple: every on-track key result in an all-fine goal is hidden", bGood.length === 2 && [].every.call(bGood, (el) => el.classList.contains("gm-fine-hidden")), bGood.length + " on-track key results");
  ok("simple: an all-fine goal keeps its title", !!gB.querySelector(".okr-o"), "no title");
  ok("simple: an all-fine goal keeps its grade", !!gB.querySelector(".okr-grade"), "no grade");
  const bLine = gB.querySelectorAll(".gm-fine-line");
  ok("simple: an all-fine goal folds under one fine line", bLine.length === 1 && /fine/i.test(bLine[0].textContent), bLine.length + " lines");

  // ── simple mode: a goal with nothing on track folds nothing
  const cKR = gC.querySelectorAll(".kr"), cLow = gC.querySelector('.kr[data-state="low"]');
  ok("simple: a not-started key result stays in view", !!gC.querySelector('.kr[data-state="watch"]') && !gC.querySelector('.kr[data-state="watch"]').classList.contains("gm-fine-hidden"), "no not-started key result");
  ok("simple: an overdue key result is marked low and stays in view", !!cLow && !cLow.classList.contains("gm-fine-hidden"), cLow ? cLow.getAttribute("data-state") : "no overdue key result");
  ok("simple: a goal with nothing on track folds nothing", gC.querySelectorAll(".gm-fine-hidden, .gm-fine-line").length === 0, gC.querySelectorAll(".gm-fine-line").length + " lines");

  // ── show everything: nothing folds
  a.goTab("okr");
  const as = a.document.querySelector("#sections .section.active");
  ok("show all: no goal folds anything", as.querySelectorAll(".gm-fine-hidden, .gm-fine-line").length === 0, as.querySelectorAll(".gm-fine-hidden").length + " folded");
  ok("show all: every key result is in view", as.querySelectorAll(".kr").length === 6, as.querySelectorAll(".kr").length + " key results");

  // ── a key result that is done is fine, even past its date (it is never at risk)
  const late = a.S.okrs.map((o) => o.krs).flat().find((k) => /^Course/.test(k.t));
  if (late) { late.c = late.g; late.v = 1; }
  a.goTab("okr");
  const lateEl = [...a.document.querySelectorAll("#sections .section.active .kr")].find((el) => /Course/.test(el.textContent));
  ok("a done key result past its date reads good, not low", !!late && !!lateEl && lateEl.getAttribute("data-state") === "good", lateEl ? lateEl.getAttribute("data-state") : "not found");

  console.log("test195 simple goals: only the key results that need attention: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
