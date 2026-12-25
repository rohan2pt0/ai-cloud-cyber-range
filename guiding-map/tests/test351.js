// test351: one money model, three loose ends (queue lifeos-formula-fixes, 2026-12-17). Fake data only.
// 1. The emergency cushion: every screen that says how many months the savings last reads one function (gmCushion on
//    gmMoneyView): one numerator (savings and FDs) and one base (a month of spending with lasting EMIs, less pay that keeps
//    coming). For the audit couple that is ₹6,00,000 ÷ ₹1,53,391 = 3.9 months on Money, the Wheel, Pillars, the Map's
//    resilience, Today, Ops and the Life tab, and the Money hero says its base in its How fold. The hero's count-up always
//    lands on the true figure, even when frames stall.
// 2. Resilience: a saving rate that is not known yet is left out of Recovery and the rest re-weighted, never read as 0, and
//    the working says "saving not known yet".
// 3. A loan's own end: a loan ending next month is paid but not a lasting bill in both spend figures (gmMoney and the flow
//    model behind gmMoneyView), and the list says "ends in 1 month".
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, ret: 60, tsav: 25, example: false, earners: 2, psal: 90000,
  partner: { gross: 120000, net: 90000 }, mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 },
  kids: [{ name: "FakeKid", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240, who: "me" }] };
const ending = Object.assign({}, couple, { loans: couple.loans.concat([{ type: "Personal Loan", name: "Personal Loan", emi: 20000, remaining: 19800, rate: 12, tenure: 1, who: "me" }]) });
const boot = (prof, calm) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", calm ? "true" : "false"); w.localStorage.setItem("gm_calm_v", "2");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const dFull = boot(couple, false), dCalm = boot(couple, true), dEnd = boot(ending, false);
const tabText = (w, t) => { if (w.document.activeElement && w.document.activeElement.blur) w.document.activeElement.blur(); w.goTab(t);
  w.document.querySelectorAll("#sections details").forEach((x) => { x.open = true; }); return txt(w.document.getElementById("sections")); };
setTimeout(() => {
  try {
    // 1. one cushion
    const w = dFull.window, cu = w.gmCushion();
    ok("gmCushion: ₹6,00,000 ÷ ₹1,53,391 = 3.9 months, aim 6", !!cu && cu.liquid === 600000 && cu.monthly === 153391 && cu.months === 3.9 && cu.target === 6, cu && JSON.stringify(cu));
    ok("its base is said in plain words", !!cu && /₹6,00,000 in savings and FDs ÷ ₹1,53,391 a month: spending with lasting EMIs/.test(cu.how), cu && cu.how);
    const E = w.engine();
    ok("the engine (Money steps, Pillars, the Map) reads 3.9", E.emMonths === 3.9 && E.emGoal === 6, [E.emMonths, E.emGoal]);
    const em = w.gmVitals(w.P, JSON.parse(w.localStorage.getItem("gm_life") || "{}"), "household").find((r) => r.key === "emergency months");
    ok("the vital few emergency row reads 3.9", !!em && Math.round(em.value / em.base * 10) / 10 === 3.9, em && [em.value, em.base]);
    const lv = w.gmLifeVitals({}, w.gmVitals(w.P, {}, "household")).find((x) => x.key === "money");
    ok("the Wheel's life vitals read 3.9 of 6", !!lv && lv.have === 3.9 && lv.floor === 6, lv && lv.detail);
    const sg = (w.gmSigns() || []).find((x) => x.id === "runway");
    ok("the Risk tab's buffer sign reads 3.9", !!sg && sg.v === "3.9 months", sg && sg.v);
    ok("the Wheel shows 3.9 of 6 months", /Money ?3\.9 of 6 months/.test(tabText(w, "wheel")));
    const pill = [...(w.goTab("all"), w.document.querySelectorAll("#sections .kc"))].find((c) => /Emergency Fund/.test(c.textContent));
    ok("Pillars' Emergency Fund card shows 3.9 months", !!pill && /3\.9\s*months/.test(txt(pill)), txt(pill));
    ok("Ops shows the same runway, with its base", /Emergency runway ?3\.9 months/.test(tabText(w, "ops")) && /in savings and FDs/.test(tabText(w, "ops")));
    ok("the Life tab says about 3.9 months", /about 3\.9 months/.test(tabText(w, "life")));
    w.goTab("today"); w.renderAll();
    const tile = [...w.document.querySelectorAll("#gmVitals > div")].find((t) => /Runway|Buffer/.test(t.textContent));
    ok("the Today runway tile shows 3.9", !tile || /3\.9/.test(txt(tile)), txt(tile));
    // the calm Money hero, after the count-up has had its time
    const wc = dCalm.window; wc.goTab("money");
    // wait until the number has stopped moving (it was read mid-count on a busy machine: 0.3 and 3.4 on the way to 3.9), 10 s at most;
    // a number that settles on the wrong value still fails
    const read = () => txt(wc.document.querySelector("#sections .gm-hero"));
    const settled = (last, same, left, go) => setTimeout(() => { const v = read(), n = v && v === last ? same + 1 : 0; n >= 3 || left <= 0 ? go() : settled(v, n, left - 1, go); }, 200);
    settled("", 0, 50, () => {
      try {
        const hero = wc.document.querySelector("#sections .gm-hero");
        ok("the Money hero says 3.9 of 6 months", /3\.9 of 6 months/.test(txt(hero)), txt(hero));
        const how = hero && hero.querySelector("details.gm-hero-how");
        ok("the Money hero's How fold says its base", !!how && !how.open && /₹1,53,391 a month: spending with lasting EMIs/.test(txt(how)), txt(how));
        // 2. resilience leaves an unknown saving rate out
        const Ec = wc.engine(), A0 = wc.antifragility(Ec);
        ok("the saving rate is not known for the couple", Ec.savRate === null, Ec.savRate);
        const Ez = Object.assign({}, Ec, { savRate: 0 }), Az = wc.antifragility(Ez);
        ok("an unknown saving rate does not lower resilience (it is not read as 0)", A0.score >= Az.score && A0.recovery >= Az.recovery && A0.savUnknown === true, [A0.score, Az.score, A0.recovery, Az.recovery]);
        const Eg = Object.assign({}, Ec, { savRate: 30 }), Ag = wc.antifragility(Eg);
        ok("a known saving rate still counts", Ag.savUnknown === false && Ag.recovery >= Az.recovery, [Ag.recovery, Az.recovery]);
        const mapT = tabText(dFull.window, "map");
        ok("the resilience working says saving not known yet", /saving not known yet/i.test(mapT), mapT.slice(0, 200));
        // 3. a loan ending next month
        const we = dEnd.window, Me = we.gmMoney(), Ve = we.gmMoneyView("household");
        ok("both spend figures agree with a loan ending next month (₹1,53,391)", Me.spend === 153391 && Ve.spend === 153391 && Me.spend === Ve.spend, [Me.spend, Ve.spend]);
        ok("the ending loan is paid, held apart (₹20,000)", Ve.ending === 20000 && we.gmLoanMonthsLeft(ending.loans[1]) === 1 && we.gmLoanEnding(ending.loans[1]) === true, [Ve.ending]);
        ok("its EMI is not counted as untracked money", Ve.unknown === 270000 - 153391 - 20000, Ve.unknown);
        ok("the cushion is the same with or without the ending loan", we.gmCushion().months === 3.9, we.gmCushion().months);
        const listT = tabText(we, "money");
        ok("the list says the loan ends in 1 month", /Personal Loan EMI[^₹]*ends in 1 month/.test(listT), listT.slice(listT.indexOf("Personal Loan"), listT.indexOf("Personal Loan") + 80));
      } catch (err) { ok("no exception", false, err && err.stack); }
      console.log("test351 one cushion, resilience and loan end: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
      [dFull, dCalm, dEnd].forEach((d) => d.window.close()); process.exit(F ? 1 : 0);
    });
  } catch (err) {
    ok("no exception", false, err && err.stack);
    console.log("test351 one cushion, resilience and loan end: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
    process.exit(1);
  }
}, 400);
