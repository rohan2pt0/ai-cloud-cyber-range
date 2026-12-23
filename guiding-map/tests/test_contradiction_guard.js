// contradiction-guard: ticking "six months of spending funded" is refused when the entered savings and monthly spending
// cover fewer months; the person is told the two values in plain words. A consistent pair saves. Fake data only.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
function boot(sav) {
  const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000,
    exp: 90000, sav: sav, nw: 2500000, rent1: 0, rent2: 0, pname: "", pdob: "", psal: 0,
    parents: false, kids: [], loans: [], ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(prof));
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error("offline"));
    } });
  return new Promise((r) => setTimeout(() => r(dom.window), 1500));
}
// what is on screen: the page's own inline scripts are not
const screen = (w) => { const b = w.document.body.cloneNode(true); b.querySelectorAll("script,style").forEach((e) => e.remove()); return b.textContent; };
const claim = (w) => w.gmStackOpen({ all: true }).find((x) => /Six months of expenses fully funded/.test(x.text));
const stored = (w, x) => !!((JSON.parse(w.localStorage.getItem("gm_stack") || "{}")[x.layer] || {})[x.idx]);
(async () => {
  try {
    let w = await boot(180000);   // 180000 / 90000 = 2 months
    let x = claim(w);
    ok(x, "the six-month claim is open");
    w.gmStackTg(x.layer, x.idx);
    ok(!stored(w, x), "a tick that contradicts the numbers is not saved");
    const said = screen(w);
    ok(/Not saved/.test(said) && /1,80,000/.test(said) && /90,000/.test(said) && /2 months/.test(said), "it names both values and what they cover");
    ok(w.gmMx("done:st-" + x.layer + "-" + x.idx), "the Matrix knows the step");
    ok(!stored(w, x), "the Matrix cannot save it either");

    w = await boot(450000);       // 5 months: still short
    x = claim(w); w.gmStackTg(x.layer, x.idx);
    ok(!stored(w, x), "five months is refused too");

    w = await boot(900000);       // 10 months: the app ticks it from the runway, and a tick saves
    x = { layer: "L2", idx: x.idx };
    w.gmStackTg(x.layer, x.idx);
    ok(stored(w, x), "a consistent pair saves");
    ok(!/Not saved/.test(screen(w)), "and nothing is refused");
  } catch (e) { fail++; console.log("FAIL threw " + e.message); }
  console.log("test_contradiction_guard: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
