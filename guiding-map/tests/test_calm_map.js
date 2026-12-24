// test_calm_map: the Map leads with the one next action; the instrument panel folds under
// "How the numbers come about" (queue calm-map, owner 2026-12-01). Fake data only.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000,
  exp: 90000, sav: 400000, nw: 2500000, rent1: 0, rent2: 0, pname: "FakePartner", pdob: "1992-01-10", psal: 50000,
  parents: false, kids: [], loans: [], ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  try {
    const w = dom.window, d = w.document;
    w.goTab("map");
    const root = d.getElementById("sections");
    const folded = (el) => !!el.closest("details:not([open])");
    const before = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & w.Node.DOCUMENT_POSITION_FOLLOWING));

    const cards = [...root.querySelectorAll(".kc")].filter((c) => !folded(c));
    ok(cards.length === 1, "the first view shows one action card, got " + cards.length);
    ok(before(cards[0], root.querySelector(".ns-card")), "the action card comes before the North Star");

    const stack = root.querySelector(".stack");
    const fold = stack && stack.closest("details");
    ok(fold && !fold.open, "the instrument panel is inside a closed fold");
    ok(fold && /How the numbers come about/.test(fold.querySelector("summary").textContent), "the fold is named How the numbers come about");
  } catch (e) { fail++; console.log("FAIL threw " + e.stack); }
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 300);
