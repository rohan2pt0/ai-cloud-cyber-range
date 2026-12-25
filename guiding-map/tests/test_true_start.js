// A true start (owner 2026-12-26: "assume that a person wish to start using the app for the first time"). Every figure a newcomer sees is
// theirs or "not known yet": the example household leaves when a real one arrives, a blank stays blank, and an entry that cannot be right is
// asked about, never changed. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const boot = (seed) => new Promise((r) => {
  const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
    w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true");
    Object.entries(seed || {}).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v)));
  } });
  setTimeout(() => r(d.window), 3000);
});
const get = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null");
const fill = (w, v) => { w.editProfile(); [...w.document.querySelectorAll("#wiz input")].forEach((e) => { if (e.type !== "hidden") e.value = ""; }); Object.entries(v).forEach(([k, x]) => { w.document.getElementById(k).value = x; }); w.buildDash(); };
const real = { name: "Fake", dob: "1986-05-10", country: "India", city: "", cur: "INR", gross: 200000, net: 150000, exp: 70000, sav: 600000, nw: 4100000, rent1: 0, rent2: 0, pname: "", pdob: "", psal: 0, earners: 1, mine: {}, partner: {}, kids: [], loans: [], ret: 58, tsav: 30, dream: "", goal: "", parents: false, example: false };
const exFlat = { n: "Example \u2014 rename me", use: "letout", val: "75", rent: "18000", loan: "32", rate: "7.25", emi: "26000", out: "48000", vac: "1", owner: "joint", share: "50", borrower: "joint" };
(async () => {
  let w = await boot();
  ok("the first visit still shows a worked example to explore", (get(w, "gm_props") || []).length === 2 && w.P.example);
  fill(w, { w_name: "Fake", w_dob: "1986-05-10", w_gross: "200000", w_net: "150000", w_exp: "70000", w_sav: "600000", w_nw: "4100000", w_ret: "58" });
  ok("a real profile: the example flats are gone", (get(w, "gm_props") || []).length === 0);
  ok("net worth is exactly what was typed", w.gmMoney().netWorth === 4700000, w.gmMoney().netWorth);
  ok("no rent nobody pays", w.gmMoney().income === 150000, w.gmMoney().income);
  ok("no example budget is left behind", Object.keys(get(w, "gm_example_fields") || {}).length === 0 && !(get(w, "gm_life") || {}).fFixed, JSON.stringify(get(w, "gm_life")));
  ok("right entries are not questioned", !w.document.querySelector(".gm-slip"));

  w = await boot(); fill(w, { w_name: "Fake" });
  const b = w.P;
  ok("a blank stays blank, never an invented figure", !b.gross && !b.net && !b.exp && !b.sav && !b.nw && !b.ret && !b.tsav && !b.dream && !b.goal, JSON.stringify([b.gross, b.net, b.exp, b.sav, b.nw, b.ret, b.tsav, b.dream, b.goal]));
  ok("nothing known: income and net worth are nothing", w.gmMoney().income === 0 && w.gmMoney().netWorth === 0, w.gmMoney().income + "/" + w.gmMoney().netWorth);
  ["today", "life", "money", "growth", "risk", "plan", "score", "career", "prop"].forEach((t) => { w.goTab(t); const s = w.document.querySelector("#sections .section.active"); ok("no broken number on " + t, s && !/NaN|Infinity|undefined|\bnull\b/.test(s.textContent), s && (s.textContent.match(/.{30}(NaN|Infinity|undefined|\bnull\b).{20}/) || [])[0]); });
  w.editProfile(); ok("the form shows a blank as blank, not 0", ["w_net", "w_exp", "w_sav", "w_ret"].every((k) => w.document.getElementById(k).value === ""));

  w = await boot(); w.gmQuickSetup();
  for (const v of ["40", "150000", "70000", "0", "4100000"]) { w.document.getElementById("gmQin").value = v; w.document.getElementById("gmQok").click(); }
  ok("the quick questions clear the example flats too", (get(w, "gm_props") || []).length === 0 && w.gmMoney().netWorth === 4100000, w.gmMoney().netWorth);

  // a profile made before this change heals by itself; a flat the person edited is theirs and stays
  w = await boot({ sovP: real, gm_props: [exFlat, Object.assign({}, exFlat, { n: "Example \u2014 my flat", val: "90" }), { n: "Home", use: "self", val: "120" }] });
  ok("an older profile loses the untouched example and keeps the person's own", (get(w, "gm_props") || []).map((p) => p.n).join() === "Example \u2014 my flat,Home", JSON.stringify(get(w, "gm_props")));

  const ask = async (name, over, re) => { const x = await boot({ sovP: Object.assign({}, real, over) }); const t = x.gmDataChecks().map((c) => c.t).join(" "); ok(name, re ? re.test(t) : t === "", t.slice(0, 160)); return x; };
  await Promise.all([
    ask("a right profile raises nothing", {}, null),
    ask("a child of the right age", { kids: [{ name: "K", dob: "2018-01-01" }] }, null),
    ask("pay typed in lakh", { net: 1.5, gross: 2 }, /1\.5 lakh/), ask("savings typed in lakh", { sav: 6 }, /6 lakh/), ask("a year's spending", { exp: 840000 }, /year.s figure/),
    ask("an EMI below the interest", { loans: [{ type: "Personal Loan", remaining: 5000000, rate: 14, emi: 5000, tenure: 240 }] }, /never end/)]);
  w = await boot(); fill(w, { w_name: "Fake", w_dob: "1986-05-10", w_net: "150000", w_gross: "100000", w_exp: "70000", w_ret: "30" });
  const said = (w.document.querySelector(".gm-slip") || {}).textContent || "";
  ok("what the guard changed is said in a question, not a toast gone in seconds", /Take-home was more than gross/.test(said) && /Retire by age 30/.test(said), said);
  w = await boot(); fill(w, { w_name: "Fake", w_dob: "1986-05-10", w_net: "1.5", w_gross: "2", w_exp: "70000", w_cur: "INR" });
  const sl = (w.document.querySelector(".gm-slip") || {}).textContent || ""; ok("pay typed in lakh is asked about the moment it is saved", /1\.5 lakh/.test(sl), sl);
  ok("and not changed for the person", w.P.net === 1.5);
  w.gmSlipOk();
  ok("\"It is right\" is believed, once and for good", !w.document.querySelector(".gm-slip") && !/lakh/.test(w.gmDataChecks().map((c) => c.t).join()), JSON.stringify(w.gmDataChecks()));
  console.log("test_true_start: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
