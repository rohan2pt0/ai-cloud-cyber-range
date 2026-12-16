// test344: life cover per person and health cover in the right order (lifeos-formula-audit F1, F14; queue lifeos-formula-fixes,
// slice 2). F1: Money's hero said ₹4.94 crore of life cover, both earners' needs added and shown as one policy; the Life map and
// the Map said ₹3.50 crore for you. Now ONE function, gmLifeNeeds, gives each person's need (the same multiple, the same
// inputs) and every screen reads it: the hero shows one line per person, never the sum. The Ops note names the multiple the
// formula uses (10×, not 11×). F14: with no health cover the app advised a super top-up, which pays only above a base; now it
// advises a base family floater first, and a super top-up only above a base policy. No premium figure is shown: insurance
// prices were not researched. Fake data only (the audit's fake India couple).
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, kids: [{ name: "Kid A", dob: "2019-09-01" }], ret: 60, tsav: 25, example: false,
  earners: 2, psal: 90000, partner: { gross: 120000, net: 90000 }, mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240 }] };
const boot = (prof, calm, mh) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm", calm ? "true" : "false"); w.localStorage.setItem("gm_calm_v", "2");
    if (mh) w.localStorage.setItem("gm_mhealth", JSON.stringify(mh));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const rupees = (t) => { const m = String(t || "").match(/₹\s?([\d,]+(?:\.\d+)?)\s*(crore|Cr|lakh|L)?/); if (!m) return null;
  const v = parseFloat(m[1].replace(/,/g, "")); return m[2] === "crore" || m[2] === "Cr" ? v * 1e7 : m[2] === "lakh" || m[2] === "L" ? v * 1e5 : v; };
const YOU = 250000 * 120 + 5000000, PARTNER = 120000 * 120;   // ₹3,50,00,000 and ₹1,44,00,000
const COMBINED = /4\.94 crore|4,94,00,000|₹494L|5\.09 crore/;
const PRICE = /₹[\d,.]+\s*(?:crore|lakh|Cr|L)?\s*(?:a|per|each) (?:year|month)|premium of ₹|2,250/;
const dCalm = boot(couple, true), dFull = boot(couple, false);
const based = Object.assign({}, couple, { mine: Object.assign({}, couple.mine, { health: 500000 }) });
const dBase = boot(based, false);
setTimeout(() => {
  try {
    // 0. the one source
    const w = dFull.window, L = w.gmLifeNeeds(w.P);
    ok("one source: two people, each with their own need", L.length === 2 && L[0].need === YOU && L[1].need === PARTNER, JSON.stringify(L));
    ok("the multiple is 10 years of pay before tax", w.GM_TERM_YEARS === 10 && w.gmTermNeed(100000, false) === 100000 * 12 * 10);

    // 1. the calm Money hero: one line per person, never the sum
    const wc = dCalm.window; wc.goTab("money");
    const hero = wc.document.querySelector("#sections .gm-calm-next");
    const ht = hero ? hero.textContent : "";
    ok("the hero leads with life cover", !!hero && /life cover/i.test(ht), ht.slice(0, 160));
    const who = hero ? [...hero.querySelectorAll(".gm-t2-who")].map((x) => x.textContent) : [];
    ok("the hero shows two lines, one per person", who.length === 2, who.join(" | "));
    ok("your line: ₹3.50 crore", who[0] && /^You need/.test(who[0]) && rupees(who[0]) === YOU, who[0]);
    ok("the partner's line: ₹1.44 crore", who[1] && /Fake Partner needs/.test(who[1]) && rupees(who[1]) === PARTNER, who[1]);
    ok("the hero never shows the two needs added as one", !COMBINED.test(ht), ht);
    ok("the hero shows no premium figure", !PRICE.test(ht), ht);

    // 2. the same figures on the Life map and the Map ("Two of you")
    w.goTab("life");
    const lm = [...w.document.querySelectorAll("#sections .gm-life-cover")];
    const lmYou = lm.find((x) => x.getAttribute("data-who") === "me"), lmPt = lm.find((x) => x.getAttribute("data-who") === "partner");
    ok("Life map: your need equals the hero's", !!lmYou && rupees(lmYou.querySelector("b").textContent) === YOU, lmYou && lmYou.textContent);
    ok("Life map: the partner's need equals the hero's", !!lmPt && rupees(lmPt.querySelector("b").textContent) === PARTNER, lmPt && lmPt.textContent);
    const box = w.document.createElement("div"); box.innerHTML = w.gmTwoOfYouHTML();
    const termRow = [...box.querySelectorAll("tr")].find((r) => /Term cover/i.test(r.cells[0] && r.cells[0].textContent) && r.querySelector(".gm-tgt"));
    const needs = termRow ? [...termRow.querySelectorAll(".gm-tgt")].map((t) => rupees((t.innerHTML.split("<br>")[1] || "").replace(/need\s*/, ""))) : [];
    ok("Map: each person's need equals the hero's", needs[0] === YOU && needs[1] === PARTNER, JSON.stringify(needs));

    // 3. Ops "Derived": one row per person, the note names the 10× the formula uses
    w.goTab("ops");
    const ops = w.document.querySelector("#sections").textContent;
    ok("Ops: your need ₹350L", /Your term cover\??\s*need\s*₹350L/.test(ops), (ops.match(/term cover need[^₹]*₹\d+L/gi) || []).join("|"));
    ok("Ops: the partner's need ₹144L", /Fake Partner’s term cover\??\s*need\s*₹144L/.test(ops));
    ok("Ops: no combined ₹494L", !/₹494L/.test(ops));
    ok("Ops: the note says 10×, never 11×", /10×\s*term-cover rule/.test(ops) && !/11×/.test(ops));

    // 4. Money health (full view): life lines per person, no combined figure, no price; no health cover → a base floater
    w.goTab("money");
    const mh = w.document.querySelector("#sections .gm-mh"), mt = mh ? mh.textContent : "";
    ok("Money health: never the two needs added as one", !!mh && !COMBINED.test(mt), mt.slice(0, 300));
    const lifeItem = mh && mh.querySelector('[data-issue="life-cover-gap"]');
    ok("Money health: one line per person", !!lifeItem && lifeItem.querySelectorAll(".gm-mh-who").length === 2);
    const hItem = mh && mh.querySelector('[data-issue="health-below-floor"]'), ht0 = hItem ? hItem.textContent : "";
    ok("no health cover: the advice is a base family floater", /base family floater/i.test(ht0), ht0.slice(0, 300));
    ok("no health cover: no super top-up is offered as the fix", !/Add a super top-up/i.test(ht0), ht0.slice(0, 300));
    ok("no health cover: no premium figure", !PRICE.test(ht0), ht0);
    ok("the cover fixes show no premium figure", lifeItem && !PRICE.test(lifeItem.textContent), lifeItem && lifeItem.textContent);
    const c0 = w.gmMhCtx(), R0 = w.gmRemedies("health-below-floor", Object.assign({}, c0, { key: "t" }));
    ok("no health cover: the fix engine leads with the base floater", R0.fixes[0] && R0.fixes[0].id === "health-base" && !R0.fixes.some((x) => x.id === "health-stu"), R0.fixes.map((x) => x.id).join());
    const flow = mh && mh.querySelector(".gm-mh-flow");
    ok("where freed money goes: no premium amount for cover", !flow || !/premium/.test(flow.textContent), flow && flow.textContent);

    // 5. with a base policy: a super top-up, its deductible matched to the base
    const wb = dBase.window; wb.goTab("money");
    const cb = wb.gmMhCtx(), Rb = wb.gmRemedies("health-below-floor", Object.assign({}, cb, { key: "t" }));
    ok("with a ₹5 lakh base: a super top-up of ₹10 lakh", Rb.fixes[0] && Rb.fixes[0].id === "health-stu" && cb.stuAmt === 1000000 && !Rb.fixes.some((x) => x.id === "health-base"), Rb.fixes.map((x) => x.id).join());
    ok("the top-up's deductible matches the base", Rb.fixes[0] && /deductible at your base cover \(₹5\.0 lakh\)/.test(Rb.fixes[0].impact.note), Rb.fixes[0] && Rb.fixes[0].impact.note);
    const hb = wb.document.querySelector('#sections .gm-mh [data-issue="health-below-floor"]');
    ok("with a base: no premium figure", !!hb && !PRICE.test(hb.textContent), hb && hb.textContent);
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test344: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  [dCalm, dFull, dBase].forEach((d) => d.window.close());
}, 1500);
