// test152: one money model (owner 2026-11-20: "the numbers don't tally"). Income, spend, saving rate, buffer, net worth and
// term cover are worked out once (gmMoney) and every screen shows the same figures. Fake round numbers only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake", dob: "1989-05-15", pname: "Sam", pdob: "1994-02-01", country: "India", cur: "INR", gross: 180000, net: 120000, exp: 80000, sav: 500000,
  nw: 0, kids: [], ret: 60, tsav: 20, example: false, earners: 2, rent1: 30000, rent2: 0,
  loans: [{ type: "Home Loan", remaining: 5000000, rate: 7.5, emi: 40000, tenure: 300 }, { type: "Personal Loan", remaining: 80000, rate: 10, emi: 80000, tenure: 1 }],
  mine: { epf: 200000, nps: 1000000, term: 15000000 }, partner: { net: 50000, epf: 500000, term: 10000000 },
  work: { kind: "contract", from: "2027-01-01" }, pwork: { kind: "permanent", from: "2027-01-01" } };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, ls = w.localStorage;
  w.gmFixedAdd(0); const rb = JSON.parse(ls.getItem("gm_fixed"))[0]; w.gmFixedSet(rb.id, "amt", "30000");   // a "Rent" bill
  const r = w.gmRealSpend();
  ok("a loan with 1 month left is not a lasting bill", r.ending === 80000 && r.fixed === 70000, JSON.stringify(r));
  ok("spend = fixed 70,000 + variable 50,000 (spending 80,000 + lasting EMI 40,000 less the bills)", r.total === 120000 && r.variable === 50000, JSON.stringify(r));
  const M = w.gmMoney();
  ok("income = both pays + rent less one empty month a year", M.salary === 170000 && M.rentPlan === 27500 && M.income === 197500, JSON.stringify(M));
  // audit F2 (test342): what is left after spending is not the saving rate; only saving the person has named counts. Here the
  // plan leaves nothing unaccounted and names no saving, so the saving rate is 0, while the leftover stays 39%.
  ok("left after spending = (income - spend) / income", M.surplusPct === 39, M.surplusPct);
  ok("saving rate = only the saving named (none here)", M.save === 0 && M.saveKnown === true, M.save);
  ok("buffer: savings over spend less the pay that stays and the rent", Math.abs(M.buffer.months - 500000 / 42500) < 1e-9 && M.buffer.target === 12 && M.buffer.state === "watch", M.buffer.months);
  ok("net worth = investments + savings - loans other than the home loan", M.invest === 1700000 && M.netWorth === 2120000, M.netWorth);
  ok("term need = 10 years of pay before tax + loans for the first earner", w.gmTermNeed(180000, true) === 21600000 + 5080000 && w.gmTermNeed(50000, false) === 6000000);
  // the age-by-pay ladder is gone (audit F37, test349): no screen measures savings or net worth against a multiple of pay
  ok("no age-by-pay ladder is left in the app", typeof w.gmRetMult === "undefined" && typeof w.GM_LADDER === "undefined");
  ok("a home loan with no flat value is left out with the flat, and asked for", M.loans.needVal === true && M.loans.homeCounted === 0);
  w.renderAll();
  const tiles = d.getElementById("gmVitals") ? d.getElementById("gmVitals").textContent : w.gmVitalsHTML();
  ok("the Saving tile never claims the 39% left over as saved", !/39%\s*Saving/.test(tiles.replace(/<[^>]+>/g, " ")), tiles.slice(0, 200));
  ok("the buffer tile shows the same 11.8 months", /11\.8.*months/.test(tiles), tiles.slice(0, 200));
  const n = w.gmNeedsCalc();
  ok("What we must earn uses the same spend and income", n.now === 150000 && n.cur === 197500, JSON.stringify(n));
  w.goTab("money"); w.renderAll();
  const card = w.gmSpendCard();
  ok("the ending loan is said plainly", /loan ending within 3 months \(₹80,000 a month\)/i.test(card));
  ok("a Rent bill beside rent coming in asks once", /class="gm-rentq"/.test(card));
  w.gmRentQ("in", rb.id);
  ok("rent that comes in is not also a bill", w.gmRealSpend().fixed === 40000 && !/gm-rentq/.test(w.gmSpendCard()) && ls.getItem("gm_rent_q") === '"in"', w.gmRealSpend().fixed);
  w.goTab("life"); w.renderAll();
  const life = (d.querySelector("#sections") || d.body).textContent;
  ok("the Life map shows income with rent and the same net worth", /₹27,60,000 a year, both pays before tax/.test(life) && /₹21,20,000 \(investments/.test(life), life.slice(life.indexOf("Household annual"), life.indexOf("Household annual") + 160));
  ok("the Life map term line uses the same rule", /term cover\??\s*should be ₹2,66,80,000/.test(life), life.slice(life.indexOf("term cover"), life.indexOf("term cover") + 200));
  // the family lives on rent and the home loan bought the let-out flat: its value counts, and so does its loan
  ls.setItem("gm_props", JSON.stringify([{ n: "Fake flat", use: "letout", val: "80", rent: "30000", loan: "", vac: "1" }]));
  const M2 = w.gmMoney();
  ok("a let-out flat's value counts and its home loan is subtracted", M2.loans.letVal === 8000000 && M2.loans.homeCounted === 5000000 && M2.netWorth === 1700000 + 500000 + 3000000 - 80000, M2.netWorth);
  // a home the family rents is not theirs (owner 2026-11-20): marked so, it leaves every figure
  ls.setItem("gm_props", JSON.stringify([{ n: "Fake flat", use: "letout", val: "80", rent: "30000", vac: "1" }, { n: "Fake rented home", use: "letout", val: "", rent: "", emi: "30000", owner: "me" }]));
  const c1 = w.gmDataChecks();
  ok("a property with no value is asked about first: is it yours?", /Is <b>Fake rented home<\/b> yours/.test(c1[0].t) && /'use','rented'/.test(c1[0].b[0][1]), c1[0] && c1[0].t);
  w.gmPropSet(1, "use", "rented");
  const M3 = w.gmMoney();
  ok("marked rented, it leaves net worth and rent", M3.loans.letVal === 8000000 && M3.rent === 30000 && !w.gmDataChecks().some(x => /Fake rented/.test(x.t)));
  w.goTab("prop"); w.renderAll();
  const pt = (d.querySelector("#sections") || d.body).textContent;
  ok("the rented home says so instead of a cash flow", /we rent it/.test(pt) && /Not yours, so it is left out/.test(pt));
  ok("placeholders never look like a filled value", /placeholder="e\.g\. 75"/.test((d.querySelector("#sections") || d.body).innerHTML));
  prof.loans[0].tenure = 0; ls.setItem("sovP", JSON.stringify(prof)); w.P = JSON.parse(ls.getItem("sovP"));
  ok("a loan with no months left is asked about", w.gmDataChecks().some(x => /months are left on <b>Home Loan/.test(x.t)));
  // gold counts in net worth at 22K melt value less 10%; the mix shows each kind's share (owner 2026-11-20)
  w.gmGoldSet("grams", "100"); w.gmGoldSet("rate", "10000");
  const M4 = w.gmMoney();
  ok("gold counts at grams x rate less 10%", M4.gold === 900000 && M4.netWorth === M3.netWorth + 900000, M4.netWorth - M3.netWorth);
  const mix = w.gmMixHTML();
  ok("the mix shows each kind with its share", /What you own, by kind/.test(mix) && /Gold<\/span><span><b>\d+%<\/b>/.test(mix) && /Homes you own/.test(mix), mix.slice(0, 300));
  ok("saving the profile form keeps gold and work kinds", (() => { w.editProfile(); w.buildDash(); const q = JSON.parse(ls.getItem("sovP")); return q.gold && q.gold.grams === 100 && q.work && q.work.kind === "contract"; })());
  // a typed 0 shows as 0, never the "e.g." hint again (owner 2026-11-20)
  w.gmPropSet(0, "loan", "0"); w.gmGoldSet("grams", "0"); w.goTab("prop"); w.renderAll();
  const loanIn = [...d.querySelectorAll("input")].find(x => /gmPropSet\(0,'loan'/.test(x.getAttribute("data-onchange") || ""));
  ok("a 0 typed in a property field stays visible as 0", !!loanIn && loanIn.value === "0", loanIn && loanIn.value);
  ok("a 0 typed for gold stays visible as 0", /value="0" placeholder="e\.g\. 50"/.test(w.gmNumbersCard()));
  // consequences you can see (immersive-real): a money change says what moved
  { let said = ""; const keep = w.gmToast; w.gmToast = (t) => { said = t; };
    w.gmGoldSet("rate", "12000"); w.gmGoldSet("grams", "50");
    ok("a money change tells the person what moved", /^Saved\. .*Net worth \+₹5,40,000/.test(said), said);
    said = ""; w.gmGoldSet("grams", "50");
    ok("nothing moved, nothing said", said === "", said); w.gmToast = keep; }
  ok("the sky follows the time of day", /^(dawn|day|dusk|night)$/.test(d.documentElement.getAttribute("data-daypart") || ""), d.documentElement.getAttribute("data-daypart"));
  console.log("PASS " + P + " FAIL " + F); e.forEach(x => console.log("  FAIL: " + x)); process.exit(F ? 1 : 0);
}, 400);
