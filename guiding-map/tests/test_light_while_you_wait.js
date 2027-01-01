// test_light_while_you_wait (owner 2026-12-31: "Add such features wherever appropriate across lifeOS").
// Three points of light mean "working on it"; one fine glint means "done". Nothing else may use them. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const read = (...p) => fs.readFileSync(path.join(M, ...p), "utf8"), html = read("index.html"), lux = read("shared", "lux.css"), ops = read("ops.js");
// the look
const block = lux.slice(lux.indexOf(":root{--sx-spark:")), frames = [...block.matchAll(/@keyframes (sxWait|sxGlint)\{((?:[^{}]*\{[^}]*\})+)\}/g)];
ok("two movements, and only opacity and transform move", frames.length === 2 && frames.every(f => f[2].replace(/[\d%,.]+\{|\}/g, "").split(";").every(d => /^(opacity|transform):/.test(d))), frames.map(f => f[2]).join());
ok("less motion keeps them still, by the phone's setting and by ours", /prefers-reduced-motion:reduce\)\{\.sx-wait>i\{animation:none/.test(block) && /html\.gm-still \.sx-wait>i\{animation:none/.test(block));
ok("a glint plays once and ends", /\.sx-glint::before\{[^}]*sxGlint 1\.1s ease-out 1 both/.test(block));
ok("both themes have their own light", /^:root\{--sx-spark:/.test(block) && /html\[data-theme="dark"\]\{--sx-spark:/.test(block));
ok("a busy button shows the points in its own ink, never a spinning ring", /-webkit-text-fill-color:transparent/.test(ops) && /radial-gradient\(circle 2\.5px,currentColor/.test(ops) && !/gmspin \.7s linear/.test(ops));
// where a person waits
const w1 = /<span class="sx-wait sx-own" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/span>/;
for (const [f, at] of [["ops.js", "Reading it</div>"], ["ops.js", "Reading your screenshot</div>"], ["speak.js", "Writing it down</p>"], ["speak.js", 'id="sxSpP">Opening it</p>'], [path.join("translate", "view.js"), "Getting ready</p>"]]) {
  const s = read(f), i = s.indexOf(at); ok(f + ": the points stand after \"" + at.replace(/<.*/, "") + "\", hidden from a screen reader", i > 0 && w1.test(s.slice(i + at.length, i + at.length + 100)) && s.slice(i + at.length).search(w1) === 0); }
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); } });
setTimeout(() => {
  try {
    const w = dom.window, d = w.document, toast = () => d.getElementById("gmToast");
    w.gmToast("Sealing a fake thing\u2026"); ok("a message about work going on carries the points in place of its dots", toast().querySelectorAll(".sx-wait>i").length === 3 && toast().textContent === "Sealing a fake thing", toast().outerHTML);
    w.gmToast("Saved."); ok("a message about something finished does not", !toast().querySelector(".sx-wait"));
    w.gmToast("<b>x</b>\u2026"); ok("a message is still only words", !toast().querySelector("b"));
    w.goTab("home"); ok("nothing glints or waits by itself", !d.querySelector("#sections .sx-glint, #sections .sx-wait"));
    const all = () => [...d.querySelectorAll('#sections .tile[data-onclick^="tgHabit("], #sections .gm-t2-chk[data-onclick^="tgHabit("]')], first = all()[0];
    ok("there is something to tick", !!first); const i = +first.getAttribute("data-onclick").match(/\d+/)[0], n = () => d.querySelectorAll(".sx-glint").length;
    w.tgHabit(i); ok("a tick gives one glint", n() === 1, n());
    w.renderAll(); ok("drawing the screen again gives none", n() === 0, n());
    w.tgHabit(i); ok("taking a tick back gives none", n() === 0, n());
  } catch (e) { ok("the walk ends", false, e.stack); }
  console.log("test_light_while_you_wait: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 900);
