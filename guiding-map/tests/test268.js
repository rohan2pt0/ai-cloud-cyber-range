// test268: the money picture must be factually right (owner 2026-12-03, queue money-truth). The home loan follows the
// property's own "Who pays the home loan?" answer, not the loan's stray who; rent from a let-out flat is income to the
// owner's view (and once to the household), never to the other earner; and the three meters follow the Household / You /
// Partner switch, naming whose take-home the % is of. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", pname: "Fakepartner", dob: "1990-05-15", country: "India", cur: "INR",
  gross: 180000, net: 120000, exp: 0, sav: 0, kids: [], earners: 2,
  partner: { gross: 78000, net: 52000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 5000000, rate: 8.5, emi: 43000, tenure: 120, who: "me" }],
  ret: 60, example: false };
const props = [{ n: "Flat A", use: "letout", rent: 25000, loan: 50, owner: "partner", borrower: "partner", vac: "1" }];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_props", JSON.stringify(props));
    w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window;
  const labels = (m) => m.nodes.map(n => n.label);
  const hasLoan = (m) => m.outflows.some(o => /Home Loan/.test(o.label));
  // 1. the home loan follows the flat's borrower, never the loan's own who
  const me = w.gmFlowModel(prof, {}, "me");
  const partner = w.gmFlowModel(prof, {}, "partner");
  const hh = w.gmFlowModel(prof, {}, "household");
  ok("the You view does not carry the home loan the partner pays", !hasLoan(me), labels(me).join(", "));
  ok("the Partner view carries the home loan (the flat's borrower)", hasLoan(partner), labels(partner).join(", "));
  ok("the household carries the home loan", hasLoan(hh), labels(hh).join(", "));
  // 2. setting the borrower writes it into the matching home loan in the profile
  w.gmPropSet(0, "borrower", "me");
  ok("choosing the borrower writes it into the home loan", w.P.loans[0].who === "me", w.P.loans[0].who);
  w.gmPropSet(0, "borrower", "partner");
  ok("...and back again", w.P.loans[0].who === "partner", w.P.loans[0].who);
  // 3. rent from the let-out flat is the owner's income, and the household's, never the other earner's
  ok("the Partner view adds the flat's rent to take-home (52000 + 25000)",
    partner.net === 52000 + 25000 && partner.nodes.some(n => /^Rent \u00b7 Flat A/.test(n.label) && n.value === 25000),
    JSON.stringify({ net: partner.net, labels: labels(partner) }));
  ok("the household adds the rent once (120000 + 52000 + 25000)",
    hh.net === 120000 + 52000 + 25000 && hh.nodes.some(n => /^Rent \u00b7 Flat A/.test(n.label)),
    JSON.stringify({ net: hh.net, labels: labels(hh) }));
  ok("the You view never adds the partner's rent", me.net === 120000 && !me.nodes.some(n => /Rent:/.test(n.label)),
    JSON.stringify({ net: me.net, labels: labels(me) }));
  // 4. the meters follow the chosen view, naming whose take-home the % is of, on her own numbers
  w.goTab("life");
  w.gmFlowSet("partner");
  const active = w.document.querySelector(".section.active") || w.document.getElementById("sections");
  const meters = [...active.querySelectorAll(".meter")];
  const meterText = meters.map(m => m.textContent).join(" | ");
  ok("the meters name the chosen earner's take-home", meters.some(m => /of Fakepartner's take-home/.test(m.textContent)), meterText);
  ok("her numbers drive the meters: fixed ceiling is 60% of 77000", /up to ₹46,200 \(60%\)/.test(meterText), meterText);
  ok("her numbers drive the meters: saving floor is 15% of 77000", /at least ₹11,550 \(15%\)/.test(meterText), meterText);
  // 5. a smaller screen reader view is kept in step with a view switch
  w.gmFlowSet && w.gmFlowSet("me");
  const meMeters = [...(w.document.querySelector(".section.active") || w.document.getElementById("sections")).querySelectorAll(".meter")];
  ok("switching to You returns the meters to your take-home", meMeters.some(m => /of your take-home/.test(m.textContent)),
    meMeters.map(m => m.textContent).join(" | "));
  console.log("test268 money truth by earner: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 1200);
