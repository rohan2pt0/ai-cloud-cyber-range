// test196: a decision journal against outcome and hindsight bias (queue decision-journal; owner 2026-11-30).
// gmDecide keeps at most 200 dated decisions and reads a damaged store as empty; parking goals and marking a savings
// lever Done each ask once for one optional line of why (a Skip stays); 90 days on, Coming up asks "Did it work?"
// with Yes / Not really / Too early, and an answer removes the prompt.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1985-04-10", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 80000, sav: 500000, nw: 3000000, kids: [], loans: [], ret: 55, tsav: 20, example: false };
const facts = { stages: ["salaried"], home: true, state: "MH", women: true, electricity: 3000, apartment: false, hufFit: false, parents: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_facts", JSON.stringify(facts));
    w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const list = () => { try { return JSON.parse(w.localStorage.getItem("gm_decisions") || "[]") || []; } catch (x) { return []; } };

  // 1. gmDecide stores one dated entry.
  ok("gmDecide exists", typeof w.gmDecide === "function");
  w.localStorage.removeItem("gm_decisions");
  w.gmDecide("Buy the flat", "money");
  const one = list();
  ok("one decision is stored, with what and source", one.length === 1 && one[0].what === "Buy the flat" && one[0].source === "money", JSON.stringify(one));
  ok("the decision is dated", one.length === 1 && typeof one[0].at === "number" && Math.abs(Date.now() - one[0].at) < 60000, one.length ? String(one[0].at) : "none");

  // 2. At most 200, oldest dropped.
  w.localStorage.removeItem("gm_decisions");
  for (let i = 0; i < 205; i++) w.gmDecide("D" + i, "t");
  const cap = list();
  ok("at most 200 decisions are kept", cap.length === 200, String(cap.length));
  ok("the oldest are dropped first", cap.length === 200 && cap[0].what === "D5" && cap[199].what === "D204", cap.length ? cap[0].what + " .. " + cap[199].what : "none");

  // 3. A damaged store reads as empty (robustness audit, 2026-11-14).
  w.localStorage.setItem("gm_decisions", "not json at all");
  w.gmDecide("After damage", "t");
  const healed = list();
  ok("a damaged gm_decisions reads as empty", healed.length === 1 && healed[0].what === "After damage", JSON.stringify(healed));

  // 4. Parking goals asks once for one optional line of why, and Skip is finger-sized.
  w.localStorage.removeItem("gm_decisions");
  const names = ["Run a half marathon", "Learn Spanish", "Read 24 books", "Save six months", "Ship the side project"];
  const vals = [0.9, 0.8, 0.7, 0.2, 0.1];
  w.S = w.S || { okrs: [] };
  w.S.okrs = names.map((o, i) => ({ o: o, at: Date.now(), krs: [{ t: "from 0 to 1 by 31 Mar", v: vals[i], at: Date.now() }] }));
  w.goTab("okr");
  const parkBtn = d.querySelector(".gm-goal-park");
  if (parkBtn) parkBtn.click();
  const why = d.getElementById("gmWhy");
  ok("parking a goal asks Why? (one line)", !!why && /Why\? \(one line\)/.test(why.textContent), why ? why.textContent.slice(0, 90) : "none");
  const whyIn = why ? why.querySelector("input") : null;
  const whySkip = why ? why.querySelector(".gm-why-skip") : null;
  ok("the box offers a Skip", !!whySkip && /skip/i.test(whySkip.textContent), whySkip ? whySkip.textContent : "none");
  ok("the box and Skip are finger-sized (min-height 44px)", !!whyIn && whyIn.style.minHeight === "44px" && !!whySkip && whySkip.style.minHeight === "44px", (whyIn ? whyIn.style.cssText : "none") + " | " + (whySkip ? whySkip.style.cssText : "none"));
  if (whySkip) whySkip.click();
  ok("Skip closes the box", !d.getElementById("gmWhy"));
  const afterPark = list();
  ok("the parked decision is still journaled on Skip", afterPark.length === 1 && /parked/i.test(afterPark[0].what) && afterPark[0].source === "goals", JSON.stringify(afterPark));

  // 5. Marking a savings lever Done asks the same, and Save keeps the line.
  w.localStorage.removeItem("gm_decisions");
  w.localStorage.setItem("gm_levers", "{}");
  w.goTab("money");
  const openLev = d.querySelector(".gm-lever-open");
  const doneBtn = openLev ? openLev.querySelector("[data-lev-done]") : null;
  if (doneBtn) doneBtn.click();
  const why2 = d.getElementById("gmWhy");
  ok("finishing a lever asks Why? (one line)", !!why2 && /Why\? \(one line\)/.test(why2.textContent), why2 ? why2.textContent.slice(0, 90) : "none");
  const save2 = why2 ? why2.querySelector(".gm-why-save") : null;
  const inp2 = why2 ? why2.querySelector("input") : null;
  if (inp2) inp2.value = "Because the tax saving was worth it";
  if (save2) save2.click();
  const afterLev = list();
  ok("Save keeps the one line of why", afterLev.length === 1 && afterLev[0].why === "Because the tax saving was worth it" && afterLev[0].source === "levers", JSON.stringify(afterLev));

  // 6. 90 days on, Coming up asks "Did it work?"; before 90 days it does not.
  w.localStorage.removeItem("gm_decisions");
  w.gmDecide("Take the job", "work");
  let dec = list()[0];
  const put = (at) => { const l = list(); l[0].at = at; w.localStorage.setItem("gm_decisions", JSON.stringify(l)); };
  put(Date.now() - 89 * 864e5);
  ok("before 90 days it is not listed", !w.gmComingUp().some(x => /Did it work\? Take the job/.test(x.t)), "listed early");
  put(Date.now() - 91 * 864e5);
  const item = w.gmComingUp().find(x => /Did it work\? Take the job/.test(x.t));
  ok("90 days on it is listed", !!item, "not listed");
  const box = d.createElement("div"); if (item) box.innerHTML = item.s; d.body.appendChild(box);
  ok("the item offers Yes, Not really and Too early", !!box.querySelector(".gm-decide-yes") && !!box.querySelector(".gm-decide-no") && !!box.querySelector(".gm-decide-early") && /Yes/.test(box.textContent) && /Not really/.test(box.textContent) && /Too early/.test(box.textContent), box.textContent);

  // 7. An answer is stored and the prompt leaves.
  const yes = box.querySelector(".gm-decide-yes");
  if (yes) yes.click();
  ok("the answer is stored", (list()[0] || {}).answer === "yes", JSON.stringify(list()[0]));
  ok("the prompt leaves once answered", !w.gmComingUp().some(x => /Did it work\? Take the job/.test(x.t)), "still listed");

  console.log("test196 decision journal: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
