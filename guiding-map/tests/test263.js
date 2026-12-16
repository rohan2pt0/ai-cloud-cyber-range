// test263: never a bare %. Each money meter says the amount in rupees, the % of a named base, the healthy band in
// rupees and %, and the gap in rupees to reach it. gmLens is pure: it turns one value into pct, amount, band, gap and
// a plain sentence. Fake data only: gross 300000, net 200000, spending 120000, one loan EMI 10000.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 120000,
  sav: 400000, kids: [], loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 10000, tenure: 120, who: "me" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections");
  // 1. the pure lens: rupees, named base, band, gap
  const L = w.gmLens({ value: 130000, base: 200000, baseName: "take-home", lo: 50, hi: 60, kind: "ceiling" });
  ok("a lens exists", !!L, typeof w.gmLens);
  ok("ceiling above band: pct 65", L && L.pct === 65, L && L.pct);
  ok("ceiling above band: amount in rupees", L && /₹1,30,000/.test(L.amt), L && L.amt);
  ok("ceiling above band: band in rupees", L && /₹1,00,000 to ₹1,20,000/.test(L.band), L && L.band);
  ok("ceiling above band: gap says bring down by ₹10,000", L && /bring down by ₹10,000/.test(L.gap), L && L.gap);
  ok("ceiling above band: sentence names amount, base and band", L && /₹1,30,000/.test(L.sentence) && /of your take-home/.test(L.sentence) && /₹1,00,000 to ₹1,20,000/.test(L.sentence), L && L.sentence);
  const fl = w.gmLens({ value: 10000, base: 200000, baseName: "take-home", lo: 15, hi: 20, kind: "floor" });
  ok("floor below band: gap says add ₹20,000 a month", fl && /add ₹20,000 a month/.test(fl.gap), fl && fl.gap);
  const inb = w.gmLens({ value: 110000, base: 200000, baseName: "take-home", lo: 50, hi: 60, kind: "ceiling" });
  ok("in band: healthy with no gap", inb && /healthy/i.test(inb.sentence) && !inb.gap, inb && (inb.sentence + " / gap=" + inb.gap));
  // 2. the money card's three meters each carry a rupee amount, a named base and a rupee band
  w.goTab("life");
  const meters = [...sec().querySelectorAll(".section.active .meter")];
  ok("the money card shows three meters", meters.length === 3, meters.length);
  meters.forEach((m, i) => {
    const t = m.textContent;
    ok("meter " + (i + 1) + " shows a rupee amount", /₹[\d,]/.test(t), t);
    ok("meter " + (i + 1) + " says whose base the % is of", /of your/.test(t), t);
    // audit F23: a floor reads "at least ₹", a ceiling "up to ₹", a range "₹ to ₹"
    ok("meter " + (i + 1) + " shows a rupee band", /₹[\d,]+\s*(to|–|-)\s*₹[\d,]+|at least ₹[\d,]+|up to ₹[\d,]+/.test(t), t);
  });
  console.log("test263 money lens: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 1500);
