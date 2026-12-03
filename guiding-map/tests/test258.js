// test258: each loan says who pays it (You, Partner, Shared), so a wife-paid home loan is not charged to the
// husband. gmFlowModel takes a view (me | partner | household): the view decides whose pay funds the picture, and
// a loan tagged "partner" only appears in the partner's view. Living costs split by take-home share. When the
// household view has no partner pay but a partner loan, the partner's own money is drawn as an inflow node
// ("Partner (pay not added)") and nothing reads Short because of it. Every node still balances. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" },
          { type: "Car Loan", name: "Car Loan", remaining: 300000, rate: 9, emi: 15000, tenure: 48, who: "me" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, life = {};
  const balanced = (m) => m.nodes.every(n => Math.abs(n.in - n.out) < 1);
  const labels = (m) => m.nodes.map(n => n.label);
  const outflow = (m, re) => (m.outflows || []).find(o => re.test(o.label)) || {};
  // 1. the view decides whose pay, and whose loans, the picture shows
  const me = w.gmFlowModel(prof, life, "me");
  const ml = labels(me);
  ok("view me shows the Car Loan EMI", ml.some(l => /Car Loan/.test(l)), ml.join(", "));
  ok("view me does not show the partner's Home Loan", !ml.some(l => /Home Loan/.test(l)), ml.join(", "));
  ok("view me balances", balanced(me), JSON.stringify(me.nodes.map(n => [n.label, n.in, n.out])));
  const partner = w.gmFlowModel(prof, life, "partner");
  const pl = labels(partner);
  ok("view partner shows the Home Loan EMI", pl.some(l => /Home Loan/.test(l)), pl.join(", "));
  ok("view partner does not show the Car Loan", !pl.some(l => /Car Loan/.test(l)), pl.join(", "));
  ok("view partner balances", balanced(partner), JSON.stringify(partner.nodes.map(n => [n.label, n.in, n.out])));
  // 2. household is both pays and both loans
  const hh = w.gmFlowModel(prof, life, "household");
  const hl = labels(hh);
  ok("household take-home is both pays (310000)", hh.net === 310000, hh.net);
  ok("household shows both loans", hl.some(l => /Home Loan/.test(l)) && hl.some(l => /Car Loan/.test(l)), hl.join(", "));
  ok("household balances", balanced(hh), JSON.stringify(hh.nodes.map(n => [n.label, n.in, n.out])));
  ok("the default view is household for two earners", w.gmFlowModel(prof, life).net === 310000, w.gmFlowModel(prof, life).net);
  // 3. living costs split by take-home share
  const meLiving = outflow(me, /Living costs/).amt, ptLiving = outflow(partner, /Living costs/).amt;
  ok("view me splits living costs by take-home share (200/310 of 90000)", Math.abs(meLiving - 90000 * 200 / 310) < 1, meLiving);
  ok("view partner splits living costs by take-home share (110/310 of 90000)", Math.abs(ptLiving - 90000 * 110 / 310) < 1, ptLiving);
  ok("household carries the full living costs (90000)", Math.abs(outflow(hh, /Living costs/).amt - 90000) < 1, outflow(hh, /Living costs/).amt);
  // 4. no partner pay: a partner loan is not charged to the household's take-home
  const nopay = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000,
    kids: [], earners: 2, partner: { gross: 0, net: 0 },
    loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" },
            { type: "Car Loan", name: "Car Loan", remaining: 300000, rate: 9, emi: 15000, tenure: 48, who: "me" }],
    ret: 60, example: false };
  const np = w.gmFlowModel(nopay, life, "household");
  const inflow = np.nodes.find(n => /Partner \(pay not added\)/.test(n.label));
  ok("a partner loan becomes an inflow node when partner pay is not added (40000)", !!inflow && Math.abs(inflow.value - 40000) < 1, JSON.stringify(np.nodes.map(n => [n.label, n.value])));
  ok("nothing reads Short because of it", !np.nodes.some(n => /Short/.test(n.label)), labels(np).join(", "));
  ok("the no-pay household balances", balanced(np), JSON.stringify(np.nodes.map(n => [n.label, n.in, n.out])));
  // review fix: a shared split is drawn in whole rupees, never paise
  const odd = w.gmFlowModel({ gross: 300000, net: 200000, exp: 90001, earners: 2, partner: { gross: 150000, net: 110000 }, loans: [{ name: "Home Loan", emi: 40001, who: "joint" }] }, {}, "me");
  ok("split amounts are whole rupees", odd.outflows.every(o => Number.isInteger(o.amt)), JSON.stringify(odd.outflows));
  console.log("test258 money flow by who pays: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
