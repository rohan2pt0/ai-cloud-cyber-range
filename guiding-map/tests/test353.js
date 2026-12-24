// test353: an age is a calendar age on every screen (queue age-everywhere, 2026-12-21). gmAgeOf, yrsSince and both ageNow
// worked an age out as milliseconds ÷ 365.25 days (or whole months ÷ 12) from UTC midnight, so on a birthday in India the age
// was a year short until 05:30, and Career's ladder aged a person on the 1st of the birth month. Every age and "years since"
// now reads gmYearsSince, built on gmAgeOn (#705). With TZ=Asia/Kolkata and a fixed clock it checks, at 00:30 and 23:30 on a
// birthday and on the day before: the Life map, the money-mix age (gmAgeOf), the kids' age(), the vital IDs members, Coming
// up ("turns N") and Career's ladder; then 29 February birthdays; and that yrsSince gives whole calendar years. Fake data only.
process.env.TZ = "Asia/Kolkata";
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
const prof = { name: "Fake Person", dob: "1987-03-15", pname: "Fake Partner", pdob: "1992-02-29", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, kids: [{ name: "Kid A", dob: "2019-03-16" }], ret: 60, tsav: 25,
  example: false, earners: 2, psal: 90000, partner: { gross: 120000, net: 90000 } };
// A fixed clock inside the page: new Date() and Date.now() read it; a Date made from a value is untouched.
const boot = (at) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    const R = w.Date, T = new R(at).getTime();
    class Fixed extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
    w.Date = Fixed;
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const text = (w) => { w.document.querySelectorAll("#sections details").forEach((x) => { x.open = true; }); return (w.document.getElementById("sections") || {}).textContent || ""; };
const num = (t, re) => { const m = re.exec(t); return m ? +m[1] : null; };
// [label, clock, my age, partner's age, kid's age]
const CASES = [
  ["birthday 00:30 IST", "2026-03-15T00:30:00+05:30", 39, 34, 6],
  ["birthday 23:30 IST", "2026-03-15T23:30:00+05:30", 39, 34, 6],
  ["day before 00:30 IST", "2026-03-14T00:30:00+05:30", 38, 34, 6],
  ["day before 23:30 IST", "2026-03-14T23:30:00+05:30", 38, 34, 6],
  ["kid's birthday 00:30 IST", "2026-03-16T00:30:00+05:30", 39, 34, 7],
  ["28 Feb in a common year (29 Feb birthday)", "2027-02-28T23:30:00+05:30", 39, 34, 7],
  ["1 Mar in a common year (29 Feb birthday)", "2027-03-01T00:30:00+05:30", 39, 35, 7],
  ["28 Feb in a leap year (29 Feb birthday)", "2028-02-28T23:30:00+05:30", 40, 35, 8],
  ["29 Feb in a leap year (29 Feb birthday)", "2028-02-29T00:30:00+05:30", 40, 36, 8],
];
const doms = CASES.map((c) => boot(c[1]));
setTimeout(() => {
  try {
    CASES.forEach(([label, , me, pa, kid], i) => {
      const w = doms[i].window;
      ok(label + ": the page clock is fixed", new w.Date().getTime() === new Date(CASES[i][1]).getTime());
      // the shared engine
      ok(label + ": gmYearsSince (you)", w.gmYearsSince(prof.dob) === me, w.gmYearsSince(prof.dob));
      ok(label + ": gmYearsSince (partner, 29 Feb)", w.gmYearsSince(prof.pdob) === pa, w.gmYearsSince(prof.pdob));
      // the money mix's age and the kids' cards
      ok(label + ": gmAgeOf", w.gmAgeOf(prof.dob) === me && w.gmAgeOf(prof.pdob) === pa, [w.gmAgeOf(prof.dob), w.gmAgeOf(prof.pdob)]);
      ok(label + ": a kid's age()", w.age(prof.kids[0].dob) === kid, w.age(prof.kids[0].dob));
      // the vital IDs card: each member's age
      const v = w.gmVitalIds(prof, new w.Date(), {}), by = {}; v.members.forEach((m) => { by[m.key] = m.age; });
      const kidM = v.members.find((m) => m.key !== "me" && m.age === kid && /kid/i.test(m.name || ""));
      ok(label + ": vital IDs ages", by.me === me && v.members.some((m) => m.age === pa) && !!kidM, JSON.stringify(v.members.map((m) => [m.key, m.age])));
      // the Life map: ages from the profile (yrsSince), whole years, never a fraction
      w.goTab("life"); const t = text(w);
      ok(label + ": Life map, your age", num(t, /Your age:\s*(\d+(?:\.\d+)?)/) === me, (t.match(/Your age:[^(]{0,12}/) || [""])[0]);
      ok(label + ": Life map, partner's age", num(t, /Partner\u2019s age:\s*(\d+(?:\.\d+)?)/) === pa, (t.match(/Partner\u2019s age:[^(]{0,12}/) || [""])[0]);
      // Coming up: the kid's next birthday and the age they turn
      const cu = (w.gmComingUp() || []).find((x) => x.kind === "birthday" && /Kid/.test(x.t));
      const turns = CASES[i][1].startsWith("2026-03-16") ? kid : kid + 1;   // on the birthday itself it is today
      ok(label + ": Coming up, the kid turns " + turns + " on 16 March", !!cu && cu.t.indexOf("turns " + turns) >= 0 && cu.d.getMonth() === 2 && cu.d.getDate() === 16,
        cu ? cu.t + " " + cu.d : "none");
    });
    // Career's ladder (a fake career file): step 1 is "by 38", so it is past only from the 39th birthday itself (the old month count aged you on 1 March).
    [0, 1, 2, 3].forEach((i) => {
      const w = doms[i].window; w.gmCarImport(JSON.stringify({ kind: "securax-career", v: 1, ladder: [{ role: "Head baker", by: 38 }] })); w.goTab("career"); const lad = w.document.querySelector(".gm-car-ladder");
      const past = lad ? (lad.textContent.match(/past this age/g) || []).length : -1;
      ok(CASES[i][0] + ": Career ladder ages you on the day", past === (CASES[i][2] > 38 ? 1 : 0), past);
    });
    // no age is worked out from milliseconds any more: the two that stay are fractional by design (policy years, a date sanity bound)
    const mark = html.indexOf("<!-- ops.js INLINED below by build.js"), app = html.slice(0, mark);
    ok("no ms ÷ 365.25 above the ops marker", !/31557600000|3\.15576e10/.test(app), (app.match(/.{60}31557600000.{20}/) || [""])[0]);
    ok("ops.js keeps only mhYears and the date bound", (ops.match(/31557600000/g) || []).length === 2 && /function mhYears/.test(ops));
    ok("yrsSince and ageNow read the calendar engine", /function yrsSince\(d\) \{ var a = gmYearsSince\(d\)/.test(ops) && /return full !== null \? full : gmYearsSince\(b\)/.test(ops));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test353 (age by the calendar on every screen): " + P + " passed, " + F + " failed");
  e.forEach((s) => console.log("  FAIL " + s));
  process.exit(F ? 1 : 0);
}, 2500);
