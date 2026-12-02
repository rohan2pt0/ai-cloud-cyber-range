// The Ops page's leftovers from the Google-style pass (owner 2026-12-01): the "Nothing due today" status card
// must be a plain card (1px all round, no heavy left bar), and the language chips must have a thin 1px edge.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; } });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.goTab("ops"); w.renderAll();
  const status = [...doc.querySelectorAll("#sections .info")].find((e) => /Nothing due today|ritual\(s\) due now/.test(e.textContent));
  ok(!!status, "the Ops status card is on the page");
  if (status) {
    const cs = w.getComputedStyle(status);
    ok(parseFloat(cs.borderLeftWidth) <= 1, "the status card's left border is at most 1px (was " + cs.borderLeftWidth + ")");
    ok(parseFloat(cs.borderRightWidth) <= 1 && parseFloat(cs.borderTopWidth) <= 1 && parseFloat(cs.borderBottomWidth) <= 1,
      "the status card has no heavy side bar");
  }
  const chips = [...doc.querySelectorAll("#sections .gm-lang [lang]")];
  ok(chips.length > 0, "the language chips are on the page");
  chips.forEach((c) => {
    const cs = w.getComputedStyle(c);
    ok(parseFloat(cs.borderLeftWidth) <= 1 && parseFloat(cs.borderRightWidth) <= 1
      && parseFloat(cs.borderTopWidth) <= 1 && parseFloat(cs.borderBottomWidth) <= 1,
      "language chip " + c.getAttribute("lang") + " has a border no wider than 1px");
  });
  console.log("test223 ops leftovers: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1000);
