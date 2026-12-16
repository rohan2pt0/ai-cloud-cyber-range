// test342: one money model on the Money tab (audit docs/specs/lifeos-formula-audit.md, slice 1: F2, F3, F4, F23, F25).
// With the audit's fake couple (take-home ₹2,70,000, spending ₹1,10,000, home-loan EMI ₹43,391, savings ₹6,00,000):
// - F3: every card shows one fixed-cost figure, ₹1,53,391 (spending + EMI), 57% of ₹2,70,000;
// - F4: every card shows one emergency target, ₹9,20,346 (6 × ₹1,53,391), and one gap, ₹3,20,346; step 1 is one month of it;
// - F2: with no plan typed, the money nobody has named is "not known", never Healthy, step 5 is not ticked and guilt-free
//   asks for no "add ₹54,000";
// - the saving rate is one fact: Scorecard, its KPI text, the Today tile, the Playbook and the next step say what Money says;
// - F23: a floor reads "at least", a ceiling "up to"; F25: the list names the picture's base. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, ret: 60, tsav: 25, example: false, earners: 2, psal: 90000,
  partner: { gross: 120000, net: 90000 }, mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 },
  kids: [{ name: "FakeKid", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240, who: "me" }] };
const boot = (life) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(couple)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2");
    if (life) w.localStorage.setItem("gm_life", JSON.stringify(life));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const dNo = boot(null), dPlan = boot({ fEF: 20000, fSip: 30000 });
setTimeout(() => {
  try {
    const w = dNo.window, d = w.document; w.goTab("money");
    const sec = d.querySelector("#sections .section.active");
    const V = typeof w.gmMoneyView === "function" ? w.gmMoneyView("household") : null;
    ok("one money view exists", !!V);
    // F3: one fixed-cost figure everywhere
    ok("the money view: fixed costs ₹1,53,391, 57% of ₹2,70,000", !!V && V.fixed === 153391 && V.base === 270000 && V.fixedPct === 57, V && [V.fixed, V.base, V.fixedPct]);
    const vit = d.getElementById("gmVitCard");
    const fixRow = vit && [...vit.querySelectorAll(".gm-vital-row")].find((r) => /Fixed costs/.test(r.textContent));
    ok("the vital few: fixed costs ₹1,53,391", !!fixRow && /₹1,53,391/.test(txt(fixRow)), txt(fixRow));
    ok("the vital few: a ceiling reads 'up to'", !!fixRow && /up to ₹1,62,000/.test(txt(fixRow)) && !/₹1,35,000 to/.test(txt(fixRow)), txt(fixRow));
    const meters = [...sec.querySelectorAll("#gmFlowMeters .meter")];
    const mFix = meters.find((m) => /Fixed costs/.test(m.textContent));
    ok("the meter: fixed costs ₹1,53,391, 57% of ₹2,70,000", !!mFix && /₹1,53,391/.test(txt(mFix)) && /57% of your take-home \(₹2,70,000\)/.test(txt(mFix)), txt(mFix));
    const csp = sec.querySelector(".gm-csp"), cspFix = csp && csp.querySelector(".csp-row");
    const m = (v) => w.money(v);   // the steps and the budget speak in the app's own money format (region-aware): the same value
    ok("the four-number budget: fixed " + m(153391) + ", 57% of " + m(270000), !!cspFix && txt(cspFix).indexOf(m(153391) + ", 57% of " + m(270000)) > -1, txt(cspFix));
    ok("the four-number budget no longer reads 16% fixed", !!csp && !/\b16%/.test(txt(csp)), txt(csp));
    ok("the four-number budget is not called healthy while saving is unknown", !!csp && !/inside the healthy bands/.test(txt(csp)), txt(csp));
    // F4: one emergency target and one gap
    ok("the money view: target ₹9,20,346, gap ₹3,20,346", !!V && V.bufTarget === 920346 && V.bufGap === 320346, V && [V.bufTarget, V.bufGap]);
    const emRow = vit && [...vit.querySelectorAll(".gm-vital-row")].find((r) => /Emergency fund/.test(r.textContent));
    ok("the vital few: ₹9,20,346 and ₹3,20,346 short", !!emRow && /₹9,20,346/.test(txt(emRow)) && /₹3,20,346 short/.test(txt(emRow)), txt(emRow));
    const leak = sec.querySelector(".flowleak");
    ok("the not-tracked line names ₹9,20,346 and ₹3,20,346 to go", !!leak && /₹9,20,346/.test(txt(leak)) && /₹3,20,346 to go/.test(txt(leak)), txt(leak));
    ok("the not-tracked line never says ₹6,60,000 or ₹60,000 to go", !!leak && !/₹6,60,000|₹60,000 to go/.test(txt(leak)), txt(leak));
    const steps = [...sec.querySelectorAll(".pd-step")].map(txt);
    const s1 = steps.find((t) => /Step 1/.test(t)), s4 = steps.find((t) => /Step 4/.test(t)), s5 = steps.find((t) => /Step 5/.test(t));
    ok("step 1 is one month of the buffer, EMI included (₹1,53,391)", !!s1 && s1.indexOf("Target " + m(153391)) > -1 && /EMIs/.test(s1), s1);
    ok("step 4 names the same ₹9,20,346", !!s4 && s4.indexOf("Target " + m(920346)) > -1, s4);
    // F2: unaccounted money is not saving
    ok("the money view: saving not known, ₹1,16,609 unaccounted", !!V && V.known === false && V.save === null && V.unknown === 116609, V && [V.known, V.save, V.unknown]);
    const mSav = meters.find((m) => /Saving & investing/.test(m.textContent)), mFree = meters.find((m) => /Guilt-free/.test(m.textContent));
    ok("the saving meter does not say Healthy", !!mSav && !/Healthy\b(?!:)/.test(txt(mSav).replace(/Healthy:/g, "")), txt(mSav));
    ok("the saving meter labels the money as not known", !!mSav && /Not known/.test(txt(mSav)) && /₹1,16,609/.test(txt(mSav)), txt(mSav));
    ok("the saving meter's floor reads 'at least'", !!mSav && /at least ₹40,500/.test(txt(mSav)), txt(mSav));
    ok("guilt-free asks for no 'add ₹54,000' and gives no Low", !!mFree && !/add ₹54,000/.test(txt(mFree)) && !/\bLow\b/.test(txt(mFree)), txt(mFree));
    const savRow = vit && [...vit.querySelectorAll(".gm-vital-row")].find((r) => /Saving rate/.test(r.textContent));
    ok("the vital few: saving rate not known, no Healthy", !!savRow && /not known/.test(txt(savRow)) && !/Healthy|healthy/.test(txt(savRow)), txt(savRow));
    const s5row = [...sec.querySelectorAll(".pd-step")].find((r) => /Step 5/.test(r.textContent));
    ok("step 5 is not ticked", !!s5row && s5row.querySelector(".pd-ico").textContent.trim() !== "✓", s5);
    ok("step 5 says the saving rate is not known", !!s5 && /not known/.test(s5) && !/43%/.test(s5), s5);
    const say = leak && leak.querySelector("button[data-gm=gmMoneySayWhere]");
    ok("one action to say where it goes (a data-gm button, no onclick)", !!say && !say.hasAttribute("onclick") && typeof w.gmMoneySayWhere === "function");
    if (say) { say.click(); const inp = d.querySelector('input[aria-label="To emergency fund (₹)"]');
      ok("the action opens the emergency-fund field", !!inp && d.activeElement === inp); }
    // F25: the list names the picture's base
    const listRows = [...sec.querySelectorAll(".flowrow .flowpc")].map(txt);
    ok("each % in the list names the ₹3,70,000 coming in", listRows.length > 0 && listRows.every((t) => /% of ₹3,70,000$/.test(t)), listRows.join(" | "));
    // A typed plan: the saving rate is the person's own number
    const w2 = dPlan.window, d2 = w2.document; w2.goTab("money");
    const V2 = w2.gmMoneyView("household");
    ok("a typed plan: saving ₹50,000, 19% of ₹2,70,000", V2.known && V2.save === 50000 && V2.savePct === 19, [V2.known, V2.save, V2.savePct]);
    const s5b = [...d2.querySelectorAll("#sections .section.active .pd-step")].find((r) => /Step 5/.test(r.textContent));
    ok("a typed plan: step 5 reads the person's 19% and is ticked", !!s5b && txt(s5b).indexOf(w2.money(50000) + " a month, 19% of " + w2.money(270000)) > -1 && s5b.querySelector(".pd-ico").textContent.trim() === "✓", txt(s5b));
    ok("a typed plan: fixed costs still ₹1,53,391", V2.fixed === 153391 && V2.bufTarget === 920346, [V2.fixed, V2.bufTarget]);
    // Every other screen that names the saving rate says the same as Money (facts-true): Scorecard's Savings KPI, its system
    // text, the Today tile, the Playbook and the Money next step. No plan: words, never a number. A plan: the same 19%.
    const others = (W, D) => {
      if (D.activeElement && D.activeElement.blur) D.activeElement.blur();   // a focused field holds the screen; leave it first
      const E = W.engine(), K = W.KPIs.find((k) => k.id === "savings");
      W.goTab("all"); const card = [...D.querySelectorAll("#sections .kc")].find((c) => /Savings Rate/.test(c.textContent));
      W.goTab("today"); W.renderAll(); const tile = [...D.querySelectorAll("#gmVitals > div")].find((t) => /Saving/.test(t.textContent));
      W.goTab("book"); const book = [...D.querySelectorAll("#sections .road-col")].find((r) => /Savings rate/.test(r.textContent));
      const next = (W.gmMoneyNext(E) || []).find((x) => x.id === "save");
      return { E, K, card: txt(card), tile: txt(tile), book: txt(book), next };
    };
    const o1 = others(w, d);
    ok("no plan: the engine's saving rate is not known (null), not 43%", o1.E.savRate === null, o1.E.savRate);
    ok("no plan: the Savings KPI card says not known yet, no number", /not known yet/.test(o1.card) && !/\d+\s*%/.test(o1.card.replace(/Savings Rate/, "")), o1.card);
    ok("no plan: the Savings KPI system text says not known, never 'You save 43%'", !!o1.K && /not known yet/.test(o1.K.sysD) && !/You save/.test(o1.K.sysD), o1.K && o1.K.sysD.slice(0, 160));
    ok("no plan: the Today saving tile says not known yet", /not known yet/.test(o1.tile) && !/43/.test(o1.tile), o1.tile);
    ok("no plan: the Playbook says not known yet", /not known yet/.test(o1.book) && !/43%/.test(o1.book), o1.book.slice(0, 200));
    ok("no plan: the Money next step is the same one action", !!o1.next && /₹1,16,609/.test(o1.next.title) && o1.next.act.gm === "gmMoneySayWhere", o1.next && JSON.stringify(o1.next));
    const o2 = others(w2, d2);
    ok("a plan: the engine's saving rate is Money's 19%", o2.E.savRate === 19 && o2.E.savRate === V2.savePct, o2.E.savRate);
    ok("a plan: the Savings KPI card shows 19%", /19\s*%/.test(o2.card), o2.card);
    ok("a plan: the Savings KPI system text names the same 19%", /19% of/.test(o2.K.sysD), o2.K.sysD.slice(0, 160));
    ok("a plan: the Today saving tile shows 19%", /19%/.test(o2.tile), o2.tile);
    ok("a plan: the Playbook shows 19%", /19%/.test(o2.book), o2.book.slice(0, 200));
  } catch (err) { ok("no exception", false, err && err.stack); }
  console.log("test342 one money model: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  dNo.window.close(); dPlan.window.close(); process.exit(F ? 1 : 0);
}, 400);
