// test197: each decision's 90-day "did it work?" goes into the calendar file, and decisions made from Something changed and
// from Money health get the same one-line why (queue decision-journal, slice 2 of 2; owner 2026-11-30). datedItems("decisions")
// lists one item per unanswered decision with uid "dec-" + its permanent id and the date 90 days on; an answered decision comes
// out done (so gmCalendarDated sends it once as CANCELLED, per test40). Picking a life event and acting on a Money health fix
// each journal one decision, through the same why box as slice 1.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ymd = (d) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const prof = { name: "Fake Person", dob: "1985-04-10", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 80000, sav: 500000, nw: 3000000, kids: [], loans: [], ret: 55, tsav: 20, example: false };
const facts = { stages: ["salaried"], home: true, state: "MH", women: true, electricity: 3000, apartment: false, hufFit: false, parents: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_facts", JSON.stringify(facts));
    w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.URL.createObjectURL = () => "blob:x"; } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const list = () => { try { return JSON.parse(w.localStorage.getItem("gm_decisions") || "[]") || []; } catch (x) { return []; } };

  // 1. datedItems("decisions"): one item per unanswered decision, uid "dec-" + its id, date 90 days on.
  w.localStorage.removeItem("gm_decisions");
  const id = w.gmDecide("Buy the flat", "money");
  const at = list()[0].at;
  const items = w.datedItems("decisions");
  ok("an unanswered decision is a dated item", items.length === 1 && items[0].uid === "dec-" + id && items[0].group === "decisions", JSON.stringify(items));
  ok("its date is 90 days after the decision", items.length === 1 && items[0].date === ymd(new Date(at + 90 * 864e5)), items.length ? items[0].date + " vs " + ymd(new Date(at + 90 * 864e5)) : "none");
  const ics = w.gmCalendarDatedICS("decisions");
  ok("the calendar file carries the decision's permanent UID", /UID:securax-gm-dec-/.test(ics), ics.slice(0, 160));

  // 2. An answered decision comes out done, and is sent once as CANCELLED (test40 contract).
  w.gmDecideAnswer(id, "yes");
  const done = w.datedItems("decisions")[0];
  ok("an answered decision comes out done", !!done && done.done === true, JSON.stringify(done));
  ok("…and the calendar file sends it as CANCELLED", /STATUS:CANCELLED/.test(w.gmCalendarDatedICS("decisions")), "not cancelled");

  // 3. Picking a life event in Something changed journals one decision, with its source.
  w.localStorage.removeItem("gm_decisions");
  w.goTab("life"); w.renderAll();
  ok("the Something changed box is on the Life map", !!d.getElementById("gmLifeEvOut"));
  w.gmLifeEventPick("baby");
  const why = d.getElementById("gmWhy");
  ok("picking a life event asks Why? (one line)", !!why && /Why\? \(one line\)/.test(why.textContent), why ? why.textContent.slice(0, 90) : "none");
  const whyIn = why ? why.querySelector("input") : null;
  ok("the why box's line is finger-sized (min-height 44px)", !!whyIn && whyIn.style.minHeight === "44px", whyIn ? whyIn.style.cssText : "none");
  const skip = why ? why.querySelector(".gm-why-skip") : null;
  if (skip) skip.click();
  const l3 = list();
  ok("a life event is journaled once, with its source", l3.length === 1 && l3[0].source === "life" && /baby/i.test(l3[0].what), JSON.stringify(l3));

  // 4. The box does not open for "Something else changed" (no event picked).
  w.gmLifeEventPick("");
  ok("no journal entry for 'Something else changed'", !d.getElementById("gmWhy") && list().length === 1);

  // 5. Acting on a Money health fix journals one decision, with its source.
  w.localStorage.removeItem("gm_decisions");
  w.gmMhReview(1);
  const why2 = d.getElementById("gmWhy");
  ok("acting on a Money health fix asks Why? (one line)", !!why2 && /Why\? \(one line\)/.test(why2.textContent), why2 ? why2.textContent.slice(0, 90) : "none");
  const skip2 = why2 ? why2.querySelector(".gm-why-skip") : null;
  if (skip2) skip2.click();
  const l5 = list();
  ok("the Money health decision is journaled once, with its source", l5.length === 1 && l5[0].source === "mhealth", JSON.stringify(l5));

  console.log("test197 decision journal calendar: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
