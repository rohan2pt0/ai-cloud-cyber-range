// Did it help? (owner 2026-12-26: "make it happen, rather than just ticking the checkboxes"). Acting on the biggest risk keeps the figure it is
// about; a month later, or once the risk is gone, Today says what really moved. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const card = (left) => [{ type: "Credit Card", remaining: left, rate: 42, emi: 15000, tenure: 36 }];
const base = { name: "Fake", dob: "1988-05-10", country: "India", city: "Pune", cur: "INR", gross: 120000, net: 100000, exp: 60000, sav: 10000, nw: 100000, earners: 1, mine: { term: 15000000, health: 1000000 }, partner: {}, kids: [], loans: card(300000), ret: 60, tsav: 20, example: false };
const boot = (seed) => new Promise((r) => { const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.innerWidth = 390;
  Object.entries(Object.assign({ sovP: base, gm_facts: { stages: ["salaried"] }, gm_mine_done: true, gm_quick_done: true, gm_life: {}, gm_props: [] }, seed || {})).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v))); } });
  const t0 = Date.now(), see = () => d.window.document.querySelector(".gm-one") || Date.now() - t0 > 15000 ? setTimeout(() => r(d.window), 500) : setTimeout(see, 200); setTimeout(see, 2500); });
const get = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null"), bar = (w) => (w.document.querySelector(".gm-helped") || {}).textContent || "";
(async () => {
  let w = await boot();
  ok("nothing is said before anything was done", !bar(w));
  w.document.querySelector('.gm-one [data-gm="gmLifeGo"]').click();
  ok("acting on the step keeps its figure and date", (get(w, "gm_life_acts") || {})["debt-high"] && get(w, "gm_life_acts")["debt-high"].v === 300000 && get(w, "gm_life_acts")["debt-high"].at === day(0), w.localStorage.getItem("gm_life_acts"));
  w.goTab("today"); ok("and it is not asked about the same day", !bar(w), bar(w));
  const acts = (n, v) => ({ gm_life_acts: { "debt-high": { at: day(n), v } } });
  const [better, same, gone, early, worse] = await Promise.all([boot(Object.assign(acts(35, 300000), { sovP: Object.assign({}, base, { loans: card(220000) }) })), boot(acts(35, 300000)),
    boot(Object.assign(acts(9, 300000), { sovP: Object.assign({}, base, { loans: [], sav: 400000 }) })), boot(Object.assign(acts(9, 300000), { sovP: Object.assign({}, base, { loans: card(290000) }) })),
    boot(Object.assign(acts(35, 300000), { sovP: Object.assign({}, base, { loans: card(330000) }) }))]);
  ok("a month later it says what moved, in rupees", /It helped\. Costly debt: ₹3,00,000 5 weeks ago, ₹2,20,000 now/.test(bar(better)), bar(better));
  ok("no change is asked about, never scolded", /still reads ₹3,00,000\. Has it changed\?/.test(bar(same)) && !/fail|miss|late/i.test(bar(same)), bar(same));
  ok("a figure that got worse is never called help", !/It helped|still/.test(bar(worse)) && /it was ₹3,00,000 and reads ₹3,30,000 now/.test(bar(worse)), bar(worse));
  ok("a risk that is gone is told at once", /It helped\. Costly debt: ₹3,00,000 9 days ago, ₹0 now/.test(bar(gone)), bar(gone));
  ok("a small move in the first weeks waits for the month", !bar(early), bar(early));
  better.document.querySelector('.gm-helped [data-gm="gmHelpSeen"]').click();
  ok("a win is kept, and said once", !bar(better) && (get(better, "gm_life_wins") || [])[0].from === 300000 && get(better, "gm_life_wins")[0].to === 220000);
  same.document.querySelector('.gm-helped [data-gm="gmHelpSeen"]').click();
  ok("\"Not yet\" gives another month from the same start, and no win is made up", !bar(same) && get(same, "gm_life_acts")["debt-high"].v === 300000 && get(same, "gm_life_acts")["debt-high"].at === day(0) && !get(same, "gm_life_wins"));
  console.log("test_did_it_help: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
