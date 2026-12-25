// The one step on Today is the biggest risk in THIS person's life, not the same line for everyone (owner 2026-12-26: "brutally risk
// prioritize the things and make it happen, rather than just ticking the checkboxes"). Fourteen made-up people, each with the first
// priority a good adviser would name. Before this, the ten first tried all read "Password manager installed".
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const born = (y) => (new Date().getFullYear() - y) + "-01-01";
const base = { name: "Fake", dob: born(38), country: "India", city: "Pune", cur: "INR", gross: 120000, net: 100000, exp: 60000, sav: 400000, nw: 1000000, rent1: 0, rent2: 0, pname: "", pdob: "", psal: 0, earners: 1, mine: { term: 15000000, health: 1000000 }, partner: {}, kids: [], loans: [], ret: 62, tsav: 20, example: false };
const kids = [{ name: "K", dob: born(6) }];
const who = [
  ["card debt at 42%, before any cushion", { sav: 10000, loans: [{ type: "Credit Card", remaining: 300000, rate: 42, emi: 15000, tenure: 36 }] }, ["salaried"], /Clear the credit card first: about ₹10,500 a month goes in interest/],
  ["a young family with no life cover", { kids, mine: { term: 0, health: 1000000 } }, ["salaried"], /No life cover is recorded.*people live on this pay/],
  ["a young family with too little life cover", { kids, mine: { term: 5000000, health: 1000000 } }, ["salaried"], /Your life cover is .* short/],
  ["alone, no loans: nobody lives on this pay, so no life cover is sold", { mine: { term: 0, health: 1000000 } }, ["salaried"], /^(?!.*life cover)/],
  ["a family with no health cover", { kids, mine: { term: 20000000, health: 0 } }, ["salaried"], /No health cover of your own is recorded/],
  ["spending above income, before any cushion", { exp: 125000, sav: 50000, nw: 100000 }, ["salaried"], /More goes out than comes in/],
  ["one week of savings", { sav: 15000, nw: 20000 }, ["salaried"], /one-month safety cushion/],
  ["covered, saving, no urgent risk: the shared groundwork", { exp: 50000, sav: 900000 }, ["salaried"], /Password manager/],
  ["retired, and the money runs short", { dob: born(65), gross: 0, net: 0, exp: 70000, sav: 500000, nw: 3000000, ret: 60 }, ["retired"], /Your money lasts about 4 years/],
  ["retired with plenty: never told off for spending", { dob: born(70), gross: 0, net: 0, exp: 70000, sav: 5000000, nw: 60000000, ret: 60 }, ["retired"], /^(?!.*(goes out|lasts about))/],
  ["a business owner short of cash", { gross: 300000, net: 300000, exp: 200000, sav: 100000, nw: 8000000, mine: { term: 50000000, health: 2000000 } }, ["business"], /one-month safety cushion/],
  ["spending not known: one question, no verdict", { exp: 0 }, ["salaried"], /What does your home spend in a month/],
  ["free of work already, little cash at hand: no starter cushion", { gross: 2500000, net: 1700000, exp: 400000, sav: 0, nw: 250000000, mine: { term: 50000000, health: 10000000 } }, ["business"], /^(?!.*(cushion|life cover))/],
  ["free of work already: no cover is sold", { gross: 2500000, net: 1700000, exp: 400000, sav: 9000000, nw: 250000000, mine: { term: 50000000, health: 10000000 } }, ["business"], /^(?!.*life cover)/],
];
const boot = (over, stages, more) => new Promise((r) => {
  const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.innerWidth = 390;
    Object.entries(Object.assign({ sovP: Object.assign({}, base, over), gm_facts: { stages }, gm_mine_done: true, gm_quick_done: true, gm_life: {}, gm_props: [] }, more || {})).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
  } });
  // until the step is drawn (a busy machine draws late), at most 15 seconds
  const t0 = Date.now(), see = () => (d.window.gmTodayCands && d.window.document.querySelector(".gm-one .gm-t2-t")) || Date.now() - t0 > 15000 ? setTimeout(() => r(d.window), 500) : setTimeout(see, 200);
  setTimeout(see, 2500);
});
(async () => {
  for (let i = 0; i < who.length; i += 4) await Promise.all(who.slice(i, i + 4).map(async ([n, o, s, re]) => {
    const w = await boot(o, s), top = w.gmTodayCands()[0], t = top.text + " " + top.why + " " + (top.full || ""), card = (w.document.querySelector(".gm-one .gm-t2-t") || {}).textContent || "";
    ok(n, re.test(t) && card.length > 0, t.slice(0, 120));
    const strip = (w.document.querySelector(".gm-numbers summary") || {}).textContent || "";
    if (/^life-/.test(top.id)) ok(n + ": the strip never says all is fine above a real risk", !/all fine/.test(strip), strip);
    w.close();
  }));
  // the screen behind the step says the same thing: no "build six months of savings first" for a card at 42%
  { const x = await boot(who[0][1], who[0][2]), c = x.gmMhCtx(), f = x.gmMhScan(c).filter((q) => q.issue === "debt-costly")[0], g = x.gmRemedies("debt-costly", Object.assign({}, c, f.ctx));
    ok("freed money goes to the card first", x.gmMhWaterfall(50000, c)[0].k === "card", JSON.stringify(x.gmMhWaterfall(50000, c)));
    // 3,00,000 at 42%, paying the 15,000 EMI and the spare 25,000: b = b x 1.035 - 40,000 reaches nothing in month 9
    ok("the fix is a plan with an end", /spare ₹25,000 a month here: clear in about 9 months/.test(JSON.stringify(g)), JSON.stringify(g).slice(0, 400));
    ok("the fix does not contradict the step", /Do not wait for a full cushion/.test(JSON.stringify(g)) && !/6 to keep first/.test(JSON.stringify(g)), JSON.stringify(g).slice(0, 300)); }
  // it learns: Not now rests the step 30 days, the next moves up, it returns, and nothing is ticked for the person
  const w = await boot(who[1][1], who[1][2]), a = w.gmTodayCands()[0];
  ok("the reasoning and Not now wait one tap away, so the card stays one line and one button", (() => { const f = w.document.querySelector(".gm-one details.gm-t2-focus"); return !!f && !f.open && !!f.querySelector('[data-gm="gmStepPark"]') && /1\.44 crore/.test(f.textContent); })());
  ok("Not now is offered on the step", !!w.document.querySelector('.gm-one [data-gm="gmStepPark"]'));
  w.gmStepPark(a.pk); const b = w.gmTodayCands()[0];
  ok("Not now: the next one moves up", b.id !== a.id, b.id);
  const o = JSON.parse(w.localStorage.getItem("gm_step_park")); const k = Object.keys(o)[0];
  ok("it rests about a month, not for ever", Math.round((Date.parse(o[k]) - Date.now()) / 864e5) >= 28 && Math.round((Date.parse(o[k]) - Date.now()) / 864e5) <= 31, o[k]);
  o[k] = "2020-01-01"; w.localStorage.setItem("gm_step_park", JSON.stringify(o));
  ok("and comes back", w.gmTodayCands()[0].id === a.id);
  console.log("test_biggest_risk: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
