// test211: a two-minute weekly review, every Sunday (queue week-review).
// Fake data only. A Sunday is faked with a FakeDate so the test is not date-sensitive.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const e = [];
const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const RealDate = Date;
const FIXED = new RealDate(2031, 4, 4, 12, 0, 0);            // Sunday 4 May 2031 (2031-W18)
const dom = new JSDOM(html, {
  runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    class FakeDate extends RealDate {
      constructor(...a) { super(...(a.length ? a : [FIXED.getTime()])); }
      static now() { return FIXED.getTime(); }
    }
    w.Date = FakeDate;
    w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
    w.location.reload = () => {};
    w.localStorage.setItem("gm_inbox", JSON.stringify([
      { id: "ibdone1", t: "Call the plumber", kind: "action", done: "2031-04-29" },   // done this week
      { id: "ibopen1", t: "A hobby I never start", kind: "action", done: "", due: "2031-05-20" }
    ]));
  }
});
setTimeout(() => {
  try {
    const w = dom.window, doc = w.document;
    const lineTxt = () => (doc.getElementById("sections") || {}).textContent || "";
    ok("on Sunday Today offers the weekly review", /Weekly review \u00b7 2 minutes/.test(lineTxt()), lineTxt().slice(0, 300));
    ok("the review opens from a tap", typeof w.gmWeekReview === "function");
    w.gmWeekReview();
    ok("the review opens as a sheet", !!doc.getElementById("gmWeekReviewSheet"));
    w.gmWeekReviewToggle("ib:ibdone1");
    const d = doc.getElementById("wkDrained"); if (d) d.value = "Too many small interruptions";
    w.gmWeekReviewDrop("ibopen1");
    w.gmWeekReviewSave();
    const saved = JSON.parse(w.localStorage.getItem("gm_reviews") || "null");
    ok("one review is stored", Array.isArray(saved) && saved.length === 1, JSON.stringify(saved));
    ok("it carries the week, what mattered, what drained and what was dropped",
      !!saved && !!saved[0] && /^2031-W\d\d$/.test(saved[0].week) && Array.isArray(saved[0].mattered)
      && saved[0].mattered.length === 1 && saved[0].mattered[0] === "Call the plumber"
      && saved[0].drained === "Too many small interruptions" && saved[0].dropped === "A hobby I never start",
      JSON.stringify(saved));
    ok("the sheet closes", !doc.getElementById("gmWeekReviewSheet"));
    ok("the line is hidden once saved", !/Weekly review \u00b7 2 minutes/.test(lineTxt()));
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test211 weekly review: " + P + " passed, " + F + " failed");
  e.forEach(x => console.log("  FAIL " + x));
  process.exit(F ? 1 : 0);
}, 4000);
