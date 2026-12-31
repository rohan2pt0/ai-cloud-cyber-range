// The first days of a month (2026-12-31): the two-minute month-end check-in is due then, and it stood before a card debt at 45%. The biggest risk leads on every day of the month. The page's clock is set here,
// so this never waits for the 1st to fail. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, nw: 2500000, kids: [], loans: [{ type: "Credit Card", remaining: 90000, rate: 45, emi: 5000, tenure: 24 }], ret: 50, tsav: 20, example: false };
const on = (day, p) => new Promise(done => { const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  const Real = w.Date, off = new Real(day + "T10:00:00").getTime() - Real.now(); w.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
  const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); set("sovP", p); set("gm_mine_done", true); set("gm_quick_done", true); set("gm_life", { minc: 200000, fEF: 2000, fSip: 2000, fFixed: 40000, age: 36, inc: 24 }); set("gm_last_export", day);
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
  setTimeout(() => { const c = w.gmFocusCands().slice().sort((a, b) => b.score - a.score), one = w.document.querySelector("#sections .gm-one"), r = { lead: one ? one.textContent.replace(/\s+/g, " ") : "", ids: c.map(x => x.id + ":" + x.score), due: w.gmSpendDue() }; w.close(); done(r); }, 1500); });
(async () => {
  for (const day of ["2027-01-01", "2027-01-05", "2027-02-02", "2027-03-07"]) { const r = await on(day, prof), i = r.ids.findIndex(x => /^spend-checkin/.test(x));
    ok(day + ": the check-in is due", r.due === 90 && i >= 0, r.ids); ok(day + ": the card debt stands before it", /Clear the credit card first/.test(r.lead) && !/check-in/.test(r.lead), r.lead); ok(day + ": so does the groundwork of the Stack", r.ids.findIndex(x => /^stack/.test(x)) < i, r.ids); }
  console.log("test_month_start: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("  FAIL threw " + e.stack); process.exit(1); });
