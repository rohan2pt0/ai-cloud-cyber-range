// test350: Pillars' "Close your biggest gap" card, life cover per person (owner 2026-12-16, a follow-up to #712). The card compared
// the household's cover held with one person's need. Now it reads gmLifeCover (gmLifeNeeds per earner, cover matched per person:
// a who:"partner" policy counts for the partner, anything else for you), shows each person's gap as the Money hero does, leads with
// the larger personal gap and has one action. A loan the partner pays sits on the partner's need, shown in the How fold. Other
// screens that used a private multiple (the Shield's life checklist, the lever's "15×", the Two of you line) read the same source.
// Fake data only (the audit's fake India couple).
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
const YOU = 250000 * 120 + 5000000, PARTNER = 120000 * 120;
const mapCard = (w) => { w.goTab("map"); return w.document.querySelector("#sections .gm-pl-life"); };
const heroLines = (w) => { w.localStorage.setItem("gm_calm", "true"); w.goTab("money"); const h = w.document.querySelector("#sections .gm-calm-next");
  const r = h ? [...h.querySelectorAll(".gm-t2-who")].map((x) => rupees(x.textContent)) : []; w.localStorage.setItem("gm_calm", "false"); return r; };
const dA = boot(couple, false);
const dB = boot(couple, false, { policies: [{ type: "term", who: "partner", sa: 10000000, prem: 0 }], funds: [], alloc: {}, bench: {} });
const pLoan = Object.assign({}, couple, { loans: [{ type: "Personal Loan", name: "Car", emi: 10000, remaining: 500000, rate: 9, tenure: 60, who: "partner" },
  { type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240, who: "me" }] });
const dC = boot(pLoan, false);
setTimeout(() => {
  try {
    // 1. no cover: two personal gaps that equal the Money hero, the larger first, one action
    const wa = dA.window, card = mapCard(wa);
    ok("Pillars shows the life cover card", !!card, wa.document.querySelector("#sections") && wa.document.querySelector("#sections").textContent.slice(0, 80));
    const who = card ? [...card.querySelectorAll(".gm-pl-who")] : [];
    ok("one line per person", who.length === 2 && who[0].getAttribute("data-who") === "me" && who[1].getAttribute("data-who") === "partner", who.map((x) => x.textContent).join(" | "));
    const hero = heroLines(wa);
    ok("your need on Pillars equals the Money hero's", who[0] && rupees(who[0].textContent) === YOU && hero[0] === YOU, who[0] && who[0].textContent + " / " + hero);
    ok("the partner's need on Pillars equals the Money hero's", who[1] && rupees(who[1].textContent) === PARTNER && hero[1] === PARTNER, who[1] && who[1].textContent + " / " + hero);
    const head = card && card.querySelector(".sys-prog b"), ct = card ? card.textContent : "";
    ok("the biggest gap is the larger personal gap (yours)", !!head && /^Your life cover is/.test(head.textContent) && rupees(head.textContent) === YOU, head && head.textContent);
    ok("never the household's cover against one person's need", !/covered of/.test(ct) && !/4\.94|4,94,00,000/.test(ct), ct.slice(0, 200));
    ok("one action, a data-gm button", card && card.querySelectorAll("button").length === 1 && card.querySelector("button").getAttribute("data-gm") === "gmNavGo" && !card.querySelector("[data-onclick]"));
    // 2. a partner's policy counts for the partner
    const wb = dB.window, cb = mapCard(wb), wb2 = cb ? [...cb.querySelectorAll(".gm-pl-who")] : [];
    const L = wb.gmLifeCover(wb.P), me = L.find((x) => x.key === "me"), pt = L.find((x) => x.key === "partner");
    ok("a who:partner policy counts for the partner only", pt && pt.have === 10000000 && pt.gap === PARTNER - 10000000 && me && me.have === 0 && me.gap === YOU, JSON.stringify(L));
    ok("Pillars shows it on the partner's line", wb2[1] && /has ₹1(\.00?)? ?Cr/.test(wb2[1].textContent) && /short/.test(wb2[1].textContent), wb2[1] && wb2[1].textContent);
    ok("Pillars: your line still shows your full gap", wb2[0] && /have ₹0/.test(wb2[0].textContent), wb2[0] && wb2[0].textContent);
    // 3. a loan the partner pays raises the partner's need; the rest stays on the first earner
    const wc = dC.window, N = wc.gmLifeNeeds(wc.P), cm = N.find((x) => x.key === "me"), cp = N.find((x) => x.key === "partner");
    ok("the partner's loan sits on the partner's need", cp && cp.loans === 500000 && cp.need === PARTNER + 500000, JSON.stringify(N));
    ok("the other loan stays on the first earner", cm && cm.loans === 5000000 && cm.need === YOU, JSON.stringify(N));
    const cc = mapCard(wc), how = cc && cc.querySelector("details.gm-pl-how");
    ok("the How fold shows the partner's loan on the partner's line", !!how && /loans ₹5(\.0)? ?L/.test((how.querySelector('[data-who="partner"]') || {}).textContent || ""), how && how.textContent);
    ok("the How fold names the rule", !!how && /A loan the partner pays sits on the partner’s need/.test(how.textContent));
    const hc = heroLines(wc);
    ok("the Money hero shows the same raised need", hc[1] === PARTNER + 500000 && hc[0] === YOU, JSON.stringify(hc));
    // 4. no private multiple left on the life cover screens
    const rl = (wa.RISKS || []).find((r) => r.id === "r_life"), rtxt = rl ? rl.sysD + " " + rl.steps.join(" ") + " " + rl.tip : "";
    ok("the Shield's life checklist reads each earner's need", !!rl && !/10-12x/.test(rtxt) && /Need, for each earner/.test(rtxt) && rupees(rtxt.split("you ")[1]) === YOU, rtxt.slice(0, 200));
    ok("no lever says Term ≥ 15× income", !/Term \u2265 15|Term ≥ 15/.test(wa.document.documentElement.innerHTML));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test350: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  [dA, dB, dC].forEach((d) => d.window.close());
}, 1500);
