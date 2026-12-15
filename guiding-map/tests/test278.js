// test278: when no owned home is lived in, the Property tab says which one to keep, sell or rent out, and what the sale
// money should do first, worked out by code from the person's own numbers (owner 2026-12-05, queue property-decision).
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], loans: [], ret: 60, example: false, earners: 1 };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true");
    w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  // Two let-out homes, no home lived in. B earns the least a year, below the 5% a safe deposit pays after tax.
  const A = { n: "Flat A", use: "letout", val: "100", rent: "25000", trend: "4" };   // rent yield 3.0 + trend 4 - 0.5 = 6.5
  const B = { n: "Flat B", use: "letout", val: "80", rent: "16000", trend: "2" };     // rent yield 2.4 + trend 2 - 0.5 = 3.9
  const vitals = [
    { key: "emergency months", value: 100000, base: 50000 },   // 2 months of spending
    { key: "emi load", value: 90000, base: 200000 },           // 45% of take-home
    { key: "saving rate", value: 20000, base: 200000 }
  ];
  ok("gmPropAdvice exists", typeof w.gmPropAdvice === "function");
  const adv = w.gmPropAdvice([A, B], w.P, vitals);
  ok("the lowest return below the safe 5% is named sell", adv.best && adv.best.kind === "sell" && /Flat B/.test(adv.best.text) && !/Flat A/.test(adv.best.text), JSON.stringify(adv.best));
  ok("the kept home's bar sits above the safe line", adv.bars.find(b => b.name === "Flat A").total > adv.safe, JSON.stringify(adv.bars));
  ok("the sold home's bar sits below the safe line", adv.bars.find(b => b.name === "Flat B").total < adv.safe);
  const ask = w.gmPropAdvice([{ n: "Flat C", use: "letout", val: "90", rent: "20000" }], w.P, vitals);
  ok("a missing price trend is asked for, not guessed", ask.best && ask.best.kind === "ask" && /rises? each year|price trend/i.test(ask.best.text), JSON.stringify(ask.best));
  ok("the emergency fund shortfall comes first", adv.order[0] && adv.order[0].key === "emergency" && /emergency/i.test(adv.order[0].line));
  ok("the EMI over 40% of take-home comes second", adv.order[1] && adv.order[1].key === "emi" && /40/.test(adv.order[1].line));
  ok("with no home lived in, a home near work is next", adv.order[2] && adv.order[2].key === "home");
  const card = w.gmPropAdviceHTML([A, B], w.P, vitals);
  ok("the card carries the id gmPropAdvice", /id="gmPropAdvice"/.test(card), card.slice(0, 120));
  ok("the card names the best action in one sentence", /Sell Flat B/.test(card));
  ok("the card draws one bar per home, against a line at 5%", (card.match(/gm-pa-bar\b/g) || []).length === 2 && /gm-pa-safe/.test(card) && /5%/.test(card));
  ok("the card lists the money-first order", (card.match(/gm-pa-step\b/g) || []).length === 3);
  ok("the working shows each number and the tax note", /How we worked this out/.test(card) && /Tax \(India\): about 12\.5% of the long-term gain.*check with a CA/i.test(card));
  ok("no NaN, Infinity or undefined in the card", !/NaN|Infinity|undefined/.test(card));
  const selfOnly = w.gmPropAdviceHTML([{ n: "Our home", use: "self", val: "120" }], w.P, vitals);
  ok("no card when a property is self-used", selfOnly === "", selfOnly.slice(0, 80));
  w.localStorage.setItem("gm_props", JSON.stringify([A, B]));
  w.goTab("prop"); w.renderAll();
  ok("the Property tab renders the card", !!d.getElementById("gmPropAdvice"));
  w.localStorage.setItem("gm_props", JSON.stringify([{ n: "Our home", use: "self", val: "120" }]));
  w.goTab("prop"); w.renderAll();
  ok("the Property tab shows no card when a home is lived in", !d.getElementById("gmPropAdvice"));
  // review fix: a falling market is a negative trend and must lead to "sell"
  const fall = w.gmPropAdvice([{ n: "Down", use: "letout", val: "50", rent: "10000", trend: "-2" }, { n: "Up", use: "letout", val: "80", rent: "20000", trend: "7" }], w.P, []);
  ok("a falling price trend leads to sell", fall.best.kind === "sell" && fall.best.name === "Down", JSON.stringify(fall.best));
  console.log("test278 property keep/sell advice: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
