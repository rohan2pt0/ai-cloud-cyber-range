// test257: the money card is a flow picture — gross pay to tax & take-home, take-home to every outflow — each
// band named with its rupee amount. gmFlowModel is pure and every node balances (its in equals its out); a
// "Short" node appears only when the outflows exceed the take-home; gmSankey draws it as one inline SVG
// (role=img, aria-label) naming every node, including the smallest. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120 }], ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const balanced = (mm) => mm.nodes.every(n => Math.abs(n.in - n.out) < 1);
  // 1. the pure model
  const m = w.gmFlowModel(w.P, w.gmG("gm_life", {}));
  ok("gmFlowModel returns nodes", !!m && Array.isArray(m.nodes) && m.nodes.length >= 4, m && JSON.stringify(m.nodes));
  ok("every node's in equals its out", !!m && balanced(m), m && JSON.stringify(m.nodes.map(n => [n.label, n.in, n.out])));
  const labels = m ? m.nodes.map(n => n.label) : [];
  ok("the picture names gross pay", labels.some(l => /Gross pay/.test(l)), labels.join(", "));
  ok("the picture names tax and deductions", labels.some(l => /Tax & deductions/.test(l)), labels.join(", "));
  ok("the picture names take-home", labels.some(l => /Take-home/.test(l)), labels.join(", "));
  ok("the loan EMI is named", labels.some(l => /Home Loan/.test(l)), labels.join(", "));
  ok("living costs are named", labels.some(l => /Living costs/.test(l)), labels.join(", "));
  ok("untracked money is named", labels.some(l => /Not tracked/.test(l)), labels.join(", "));
  ok("no Short node when the outflows fit the take-home", !labels.some(l => /Short/.test(l)), labels.join(", "));
  // 2. a shortfall is shown, and only then
  const tight = { gross: 300000, net: 200000, exp: 90000, loans: [{ name: "Home Loan", emi: 160000 }] };
  const ms = w.gmFlowModel(tight, {});
  ok("a Short node appears when outflows exceed the take-home", !!ms && ms.nodes.some(n => /Short/.test(n.label)), ms && JSON.stringify(ms.nodes.map(n => n.label)));
  ok("the short model still balances", !!ms && balanced(ms), ms && JSON.stringify(ms.nodes.map(n => [n.label, n.in, n.out])));
  // 3. the card draws it as one inline SVG a screen reader can read
  w.goTab("life");
  const svg = d.querySelector("#sections svg.gmsankey");
  ok("the money card draws an inline SVG with role=img", !!svg && svg.getAttribute("role") === "img", svg ? svg.outerHTML.slice(0, 90) : "none");
  const aria = svg ? svg.getAttribute("aria-label") || "" : "";
  ok("the SVG carries an aria-label", aria.length > 20, aria);
  const txt = svg ? svg.textContent : "";
  ["Gross pay", "Tax & deductions", "Take-home", "Living costs", "Home Loan", "Not tracked"].forEach(L =>
    ok("the SVG shows the label " + L, txt.indexOf(L) >= 0, txt.slice(0, 200)));
  ok("the SVG shows rupee amounts in en-IN format", /₹2,00,000|₹90,000/.test(txt), txt.slice(0, 300));
  ok("even the smallest amount is shown", /₹40,000/.test(txt), txt.slice(0, 300));
  ok("the SVG has a viewBox and fills its container", !!svg && !!svg.getAttribute("viewBox") && /100%/.test(svg.getAttribute("width") || ""), svg && (svg.getAttribute("viewBox") + " / " + svg.getAttribute("width")));
  // 4. a tiny item next to a big one still gets its own label row (review fix: the minimum was rupees, not pixels)
  const tiny = w.gmSankey(w.gmFlowModel({ gross: 300000, net: 200000, exp: 150000, loans: [{ name: "Gold loan", emi: 500 }] }, {}));
  const ys = [...tiny.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="11"/g)].filter(t => +t[1] > 200).map(t => +t[2]).sort((a, b) => a - b);
  ok("right-hand labels sit at least 28 units apart", ys.length >= 3 && ys.every((y, i) => !i || y - ys[i - 1] >= 28), JSON.stringify(ys));
  ok("the ₹500 EMI is labelled", /₹500/.test(tiny), tiny.slice(0, 120));
  ok("drawn phone-first, 360 units wide", /viewBox="0 0 360 /.test(tiny));
  // 5. a typed fixed-cost figure already holds the EMIs: the picture must not count them twice
  const typed = w.gmFlowModel({ gross: 300000, net: 200000, loans: [{ name: "Home Loan", emi: 40000 }] }, { fFixed: 100000 });
  const lv = typed.outflows.find(o => o.label === "Living costs");
  ok("typed fixed costs minus EMIs = living costs (60000)", !!lv && lv.amt === 60000, JSON.stringify(typed.outflows));
  console.log("test257 money flow picture: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
