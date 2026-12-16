// test267: the money picture names untracked money. Take-home minus every tracked outflow is labelled
// "Not tracked" (with its rupees a month and one fix) when no saving plan — a SIP or an emergency fund —
// is typed, and "Left over" once one is; nothing leaks when the plan already leaves nothing over.
// Setup like test264: net 200000, spending 90000, one loan EMI 20000. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 200000, exp: 90000, sav: 400000,
  kids: [], earners: 1, loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 20000, tenure: 120, who: "me" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const leftover = (m) => (m.nodes || []).filter(n => n.col === 2 && /^(Not tracked|Left over)$/.test(n.label))[0] || {};
  // 1. the pure model: no saving plan typed means the leftover is not tracked
  const noPlan = w.gmFlowModel(w.P, {}, "household");
  ok("no saving plan: leftover is Not tracked", leftover(noPlan).label === "Not tracked", JSON.stringify(noPlan.nodes.map(n => n.label)));
  ok("the untracked rupees are take-home minus every tracked outflow (90000)", leftover(noPlan).value === 90000, leftover(noPlan).value);
  const withSip = w.gmFlowModel(w.P, { fSip: 10000 }, "household");
  ok("a SIP typed: leftover becomes Left over", leftover(withSip).label === "Left over", JSON.stringify(withSip.nodes.map(n => n.label)));
  const withEF = w.gmFlowModel(w.P, { fEF: 10000 }, "household");
  ok("an emergency fund typed: leftover becomes Left over", leftover(withEF).label === "Left over", JSON.stringify(withEF.nodes.map(n => n.label)));
  // 2. the card names the untracked money and one plain fix
  w.goTab("life");
  const text = () => d.getElementById("sections").textContent;
  ok("the money card says the rupees a month are not tracked", text().indexOf("\u20b990,000 a month not tracked") >= 0, text().slice(0, 400));
  const fix = d.querySelectorAll(".flowleak .flowfix");
  // savings 4,00,000 < 6 months of spending with the EMI (6 x 1,10,000 = 6,60,000; audit F4, test342): the money is not
  // known yet, never counted as saved (F2); if it is free, the emergency fund comes first, then a SIP
  ok("one fix line puts the untracked rupees into the emergency fund first, then a SIP",
    fix.length === 1 && /Not known yet/.test(fix[0].textContent) && /into the emergency fund/.test(fix[0].textContent) && /\u20b96,60,000, \u20b92,60,000 to go/.test(fix[0].textContent) && /then into a SIP/.test(fix[0].textContent),
    fix.length + " :: " + (fix[0] ? fix[0].textContent : ""));
  // 3. when the plan leaves nothing over, there is no leakage line
  w.localStorage.setItem("gm_life", JSON.stringify({ fSip: 90000 }));
  w.goTab("life");
  ok("nothing left over: no leakage line", text().indexOf("not tracked") < 0, text().slice(0, 400));
  console.log("test267 untracked money: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
