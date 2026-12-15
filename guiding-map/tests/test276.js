// test276: the money flow says the total that comes in (pay + rent) and every % is of that one total; property names read cleanly. Owner 2026-12-05. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window;
  w.localStorage.setItem("gm_props", JSON.stringify([{ n: "404_Fake_Towers_2_BHK_Sector", use: "letout", rent: 26000 }]));
  const m = w.gmFlowModel(w.P, JSON.parse(w.localStorage.getItem("gm_life") || "{}"), "household");
  ok("money in is pay before tax plus rent", m.moneyIn === m.gross + m.rent && m.rent === 26000, JSON.stringify([m.moneyIn, m.gross, m.rent]));
  const line = w.gmMoneyInLine(m);
  ok("the total is said above the picture", /comes in each month/.test(line) && /rent/.test(line) && /every % below is of this total/.test(line), line.slice(0, 200));
  const svg = w.gmSankey(m), tmp = w.document.createElement("div"); tmp.innerHTML = svg;
  const pcs = Array.from(tmp.querySelectorAll("tspan")).map(t => parseInt(t.textContent, 10)).filter(n => !isNaN(n));
  const src = m.nodes.filter(n => n.col === 0).reduce((a, n) => a + n.value, 0);
  ok("the money-in column adds up to the total", src === m.moneyIn, src + " vs " + m.moneyIn);
  ok("no percentage passes 100", pcs.every(p => p <= 100), pcs.join(","));
  ok("no underscore in a property label", !/_/.test(tmp.textContent));
  console.log("test276 money in, one base: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 1500);
