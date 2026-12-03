// test262: "What you own, by kind" shows each kind's share AND its healthy band in percent and rupees, the rupee gap, and
// a donut of the whole, so a person sees at once what is off and by how much. gmMixBands is pure: homes over 60% says how
// much new money into funds brings it back (never by selling a home); gold 8% is healthy; cash under 6 months of spending
// says the rupee shortfall; the funds band is (100 - age)% clamped 30..70% of everything except homes; retirement has no
// band. The card draws an SVG donut (role img) and every row shows a rupee band. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mix = [["Homes you own", 13500000], ["Retirement (EPF, NPS, PPF)", 2000000], ["Funds and stocks", 100000],
  ["Cash and FDs", 500000], ["Gold", 1400000]];
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000,
  sav: 500000, mine: { epf: 2000000, mf: 100000, fd: 0 }, gold: { grams: 155.5556, rate: 10000 },
  kids: [], earners: 1, ret: 60, example: false };
const props = [{ n: "Home", use: "letout", val: 135 }];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_props", JSON.stringify(props));
    w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window;
  const age = Math.floor((Date.now() - new Date("1990-05-15")) / 31557600000);
  ok("gmMixBands exists", typeof w.gmMixBands === "function");
  const B = w.gmMixBands(mix, { age: age, monthlyExp: 90000 });
  const get = (k) => B[k] || (B.find && B.find(x => x.kind === k));
  const home = get("Homes you own"), gold = get("Gold"), cash = get("Cash and FDs"),
    funds = get("Funds and stocks"), ret = get("Retirement (EPF, NPS, PPF)");
  ok("every kind returns {pct, lo, hi, gapRupees, say}",
    [home, gold, cash, funds, ret].every(b => b && 'pct' in b && 'lo' in b && 'hi' in b && 'gapRupees' in b && 'say' in b),
    JSON.stringify(B));
  ok("homes share is 77% of what you own", home && home.pct === 77, home && home.pct);
  // 13.5M / 0.60 - 17.5M = 5M of new money into funds
  ok("homes over 60% gives the new money into funds (₹50,00,000)", home && Math.abs(home.gapRupees - 5000000) < 1, home && home.gapRupees);
  ok("homes line says the ₹50,00,000 figure", home && /50,00,000/.test(home.say), home && home.say);
  ok("homes line never suggests selling a home", home && !/sell/i.test(home.say), home && home.say);
  ok("gold is 8%", gold && gold.pct === 8, gold && gold.pct);
  ok("gold 8% is healthy (5 to 10)", gold && gold.lo <= 8 && gold.hi >= 8, gold && [gold.lo, gold.hi]);
  ok("gold line says healthy", gold && /healthy/i.test(gold.say), gold && gold.say);
  // cash 500000 vs 6 months of 90000 = 540000: short by 40000
  ok("cash under 6 months gives the rupee shortfall (₹40,000)", cash && Math.abs(cash.gapRupees - 40000) < 1, cash && cash.gapRupees);
  ok("cash line says the 6-month shortfall", cash && /40,000/.test(cash.say) && /6 month/i.test(cash.say), cash && cash.say);
  const want = Math.max(30, Math.min(70, 100 - age));
  ok("funds band is (100 - age) clamped 30..70", funds && funds.lo === want && funds.hi === want, funds && [funds.lo, funds.hi, want]);
  // 64% of the 4M held outside homes = 2.56M; 100k is held, so 2.46M short
  ok("funds band is on everything except homes (₹24,60,000 gap)", funds && Math.abs(funds.gapRupees - 2460000) < 1, funds && funds.gapRupees);
  ok("retirement has no band", ret && ret.lo === null && ret.hi === null, ret && [ret.lo, ret.hi]);
  // the card itself: an SVG donut and a rupee band on every row
  const h = w.gmMixHTML();
  ok("the card draws an SVG donut with role img", /<svg[^>]*role="img"/.test(h), h.slice(0, 160));
  ok("the card keeps the net worth line and the gold bars", /Net worth ·/.test(h) && /gm-bars/.test(h), h.slice(0, 120));
  ok("the card shows a rupee band for every kind", (h.match(/Healthy/g) || []).length >= 4 && /₹/.test(h), h);
  ok("the card shows the homes gap and cash shortfall", /50,00,000/.test(h) && /40,000/.test(h), h);
  console.log("test262 mix bands and donut: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
