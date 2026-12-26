// test_grouped_rows: opened folds are calm, one-level and readable (owner 2026-12-26). The look is measured in a real browser by
// tests/rows_audit.py; this holds the parts a page test can: the shared rules exist once, dates and plurals read like words.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(m, c, x) { if (c) pass++; else { fail++; console.log("FAIL " + m + (x ? " :: " + String(x).slice(0, 260) : "")); } }
const lux = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8"), block = lux.slice(lux.indexOf("Grouped rows (owner 2026-12-26"));
ok("one shared block styles every fold", block.length > 1000 && /details\.road-col,details\.gm-calm-grp,details\.okr-card/.test(block));
ok("the arrow is on the far side in either reading direction", /summary::after\{position:absolute;inset-inline-end/.test(block) && !/(^|[;{])(left|right):/.test(block));
ok("a row is finger-tall", /min-height:56px/.test(block));
(async () => {
  const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html",
    beforeParse(w) { w.localStorage.setItem("gm_region", '"local"'); w.scrollTo = () => {}; w.fetch = async () => { throw new Error("offline"); }; } });
  await new Promise((r) => setTimeout(r, 900));
  const w = dom.window, d = w.document; w.buildDash(); w.gmCalmOff();
  ok("one ritual, two rituals, two entries, two searches", w.gmN(1, "ritual") === "1 ritual" && w.gmN(2, "ritual") === "2 rituals" && w.gmN(0, "entry") === "0 entries" && w.gmN(2, "search") === "2 searches");
  ok("a date reads like a date, and anything else is left alone", w.gmDayWords("2026-11-15") === "15 Nov 2026" && w.gmDayWords("soon") === "soon" && w.gmDayWords(null) === "");
  const odd = [], iso = [], holes = [];
  for (const t of w.eval("TABS").map((x) => x[0])) {
    w.goTab(t); d.querySelectorAll("#sections details").forEach((x) => { x.open = true; }); await new Promise((r) => setTimeout(r, 15));
    const tw = d.createTreeWalker(d.getElementById("sections"), 4); let n;
    while ((n = tw.nextNode())) { const s = n.data; if (/[a-z]\(s\)/.test(s)) odd.push(t + ": " + s.trim().slice(0, 60)); if (/(verified|checked|Source|Updated)[^.]*\b20\d\d-\d\d-\d\d\b/i.test(s)) iso.push(t + ": " + s.trim().slice(0, 60)); if (/\u2014\s?[\u2013\u2014]\s?\u2014/.test(s)) holes.push(t + ": " + s.trim().slice(0, 60)); }
  }
  ok("no screen says \u201citem(s)\u201d", !odd.length, odd.join(" | ")); ok("no screen shows a computer date as a source", !iso.length, iso.join(" | ")); ok("a missing number never prints as a row of dashes", !holes.length, holes.join(" | "));
  console.log("test_grouped_rows: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
