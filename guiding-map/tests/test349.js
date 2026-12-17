// test349: financial independence and the on-track path from the one retirement engine (audit F19 and F37, queue
// lifeos-formula-fixes). The Scorecard and Pillars once measured independence as 25 times a year's spending (a US 4% rule) and
// the Life map and Two of you held savings against an age-by-pay ladder they called net worth. Now every one reads gmRetirePlan:
//   1. Scorecard, Pillars, the vital few and Career show the same target at retirement and the same monthly SIP;
//   2. the progress share is what you hold, grown to retirement, over that target;
//   3. the on-track cells (Two of you, the Life map, Today) show the savings that reach the target with no more saving;
//   4. every number equals this test's own recomputation from the published assumptions (never the app's function);
//   5. with no birth date, every one of these screens says what is missing instead of a number;
//   6. in Global mode with US dollars none of them shows a rupee sign (the shared formatter, #718).
// The audit's fake couple; fake data only. Ages come from the same clock and zone as the app.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake One", pname: "Fake Two", dob: "1988-07-20", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, psal: 90000, partner: { gross: 120000, net: 90000 }, earners: 2, exp: 110000, sav: 600000, nw: 4500000,
  mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 }, ret: 60, tsav: 25, example: false,
  kids: [{ name: "Fake Kid", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, who: "me", remaining: 5000000, rate: 8.5, tenure: 240 }] };
const boot = (prof, region) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2"); w.localStorage.setItem("gm_flowview", "household");
    w.localStorage.setItem("gm_life", JSON.stringify({ age: "38", inc: "40" }));
    if (region) w.localStorage.setItem("gm_region", JSON.stringify(region));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
// The published assumptions (RBI band top for prices; the rest stated assumptions), recomputed here with plain loops.
const INFL = 0.06, PRE = 0.10, POST = 0.07, LIFE = 85;
const ageOn = (dob) => { const n = new Date(), [y, m, d] = dob.split("-").map(Number); let a = n.getFullYear() - y;
  if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) a--; return a; };
function expected(p) {
  const age = ageOn(p.dob), years = p.ret - age, span = LIFE - p.ret + Math.max(0, age - ageOn(p.pdob));
  let first = p.exp * 12; for (let k = 0; k < years; k++) first *= 1 + INFL;
  let target = 0, pay = first, disc = 1; for (let k = 0; k < span; k++) { target += pay / disc; pay *= 1 + INFL; disc *= 1 + POST; }
  let grow = 1; for (let k = 0; k < years; k++) grow *= 1 + PRE;
  const mr = Math.pow(1 + PRE, 1 / 12) - 1; let fv1 = 0; for (let k = 0; k < years * 12; k++) fv1 = fv1 * (1 + mr) + 1;
  return { target: Math.round(target), monthly: Math.round(Math.max(0, target - p.nw * grow) / fv1),
    progress: Math.min(100, Math.round(p.nw * grow / target * 100)), onTrack: Math.round(target / grow) };
}
const rs = (t) => (String(t).match(/₹[\d,]+/g) || []).map((x) => Number(x.replace(/[₹,]/g, "")));
const near = (a, b) => typeof a === "number" && Math.abs(a - b) <= 2;
const rl = (n) => { const x = n / 1e5; return "₹" + (x >= 100 ? (x / 100).toFixed(2) + " Cr" : x.toFixed(1) + "L"); };
function read(w) {
  const d = w.document, q = (s) => d.querySelector("#sections " + s), out = {};
  w.goTab("score"); out.score = (q(".gm-fi-score") || {}).textContent || "(none)";
  w.goTab("all"); out.pillars = (q(".gm-fi-sub") || {}).textContent || "(none)";
  w.goTab("money");
  const vr = q('#gmVitCard .gm-vital-row[data-key="retire"]'); out.vital = vr ? vr.children[1].textContent : "(none)";
  const tr = q(".gm-ret-ontrack"); out.two = tr ? tr.cells[3].textContent : "(none)";
  w.goTab("career"); out.career = (q(".gm-car-nums") || {}).textContent || "(none)";
  w.goTab("life"); out.life = (q(".gm-life-ontrack") || {}).textContent || "(none)";
  const box = d.createElement("div"); box.innerHTML = w.gmVitalsHTML();
  const tile = [...box.querySelectorAll("#gmVitals > div")].find((x) => /^Retirement savings:/.test(x.getAttribute("aria-label") || ""));
  out.today = tile ? tile.textContent : "(none)";
  return out;
}
const A = boot(couple), B = boot(Object.assign({}, couple, { dob: "" }));
const U = boot(Object.assign({}, couple, { country: "United States", cur: "USD" }), "global");   // Global mode, US dollars (#718)
setTimeout(() => {
  try {
    const x = expected(couple), r = read(A.window);
    ok("the recomputed target is real", x.target > 1e7 && x.monthly > 10000, JSON.stringify(x));
    // 1-2. the same target and monthly figure on four screens, and the same progress share
    const hasT = (t) => rs(t).some((v) => near(v, x.target)), hasM = (t) => /a month until 60/.test(t) && rs(t.split("a month until")[0]).some((v) => near(v, x.monthly));
    ok("Scorecard shows the target", hasT(r.score), r.score.slice(0, 200));
    ok("Scorecard shows the monthly SIP", hasM(r.score), r.score.slice(0, 200));
    ok("Scorecard shows the progress share", new RegExp("\\b" + x.progress + "% of the target").test(r.score), x.progress + " :: " + r.score.slice(0, 200));
    ok("Pillars shows the target", hasT(r.pillars), r.pillars);
    ok("Pillars shows the monthly SIP", hasM(r.pillars), r.pillars);
    ok("the vital few show the target", hasT(r.vital), r.vital);
    ok("the vital few show the monthly SIP", hasM(r.vital), r.vital);
    const car = r.career.replace(/\?/g, "");
    ok("Career shows the target", /the pot needed, at the prices then/.test(car) && hasT(car.split("SIP needed")[0]), car.slice(0, 300));
    ok("Career shows the monthly SIP", rs((/needed every month[^₹]*(₹[\d,]+)/.exec(car) || [])[1]).some((v) => near(v, x.monthly)), car.slice(0, 300));
    [["Scorecard", r.score], ["Pillars", r.pillars], ["the vital few", r.vital]].forEach(([n, t]) =>
      ok(n + " says whose figure and in which rupees", /for the household/.test(t) && /at the prices then/.test(t), t.slice(0, 200)));
    ok("no screen keeps the 25 times rule", !/25x|25×|4% rule/.test(r.score + r.pillars + r.vital));
    // 3. the on-track path for this age
    ok("Two of you: the on-track cell shows the pot held and the on-track path", rs(r.two).includes(4500000) && /on track/.test(r.two) && rs(r.two).some((v) => near(v, x.onTrack)), r.two);
    ok("the Life map: on track for your age from the same engine", rs(r.life).some((v) => near(v, x.onTrack)) && rs(r.life).some((v) => near(v, x.target)), r.life);
    ok("Today: the retirement savings tile uses the same on-track path", r.today.indexOf(rl(x.onTrack)) > -1 || r.today.indexOf(rl(x.onTrack - 4500000)) > -1, r.today);
    A.window.goTab("life"); const lifeTxt = A.window.document.querySelector("#sections").textContent;
    A.window.goTab("money"); const moneyTxt = A.window.document.querySelector("#sections").textContent;
    ok("no screen calls the age mark net worth", !/net-worth benchmark|benchmark for your age|usual mark/.test(lifeTxt + moneyTxt + r.today));
    // 5. no birth date: say what is missing
    const m = read(B.window);
    [["Scorecard", m.score], ["Pillars", m.pillars], ["the vital few", m.vital], ["Career", m.career], ["Two of you", m.two], ["the Life map", m.life]].forEach(([n, t]) => {
      ok(n + ": with no birth date it says what is missing", /date of birth/.test(t), t.slice(0, 200));
      ok(n + ": with no birth date it shows no retirement figure", !/a month until|on track ₹|at the prices then ·/.test(t), t.slice(0, 200));
    });
    // 6. Global, US dollars: every one of these figures goes through the shared money formatter, so no rupee sign
    const u = read(U.window);
    [["Scorecard", u.score], ["Pillars", u.pillars], ["Two of you", u.two], ["the Life map", u.life], ["the Today tile", u.today]].forEach(([n, t]) =>
      ok("USD Global: " + n + " shows dollars, never ₹", !/₹/.test(t) && /\$/.test(t), t.slice(0, 200)));
  } catch (z) { F++; e.push("threw: " + (z && z.stack || z)); }
  console.log("test349 independence and on-track from one engine: " + P + " passed, " + F + " failed"); if (F) { console.log("  " + e.join("\n  ")); process.exit(1); } process.exit(0);
}, 1500);
