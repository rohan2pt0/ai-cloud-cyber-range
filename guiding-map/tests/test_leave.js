// Leaving for another page from an open sheet (owner 2026-12-30, on the TV: the globe would not open). Closing Find also steps Back, and that step cancelled the trip.
const fs = require("fs"), path = require("path"), ops = fs.readFileSync(path.join(__dirname, "../ops.js"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
const at = ops.indexOf("window.gmToPage = function (u) {"), src = ops.slice(at, ops.indexOf("\n  };\n", at) + 5);
function world({ sheet, closing }) {
  const log = [], late = [], ears = []; const w = { addEventListener: (k, f) => ears.push(f) }, location = { replace: u => log.push("replace " + u), set href(u) { log.push("open " + u); } }, history = { state: sheet || closing ? { gmOv: 1 } : null };
  const leave = new Function("window", "location", "history", "setTimeout", "var _ovLeave = false, _ovSelf = " + !!closing + ";" + src + "return function (u) { window.gmToPage(u); return _ovLeave; };")(w, location, history, (f, ms) => late.push([ms, f])); return { leave, log, run: ms => late.splice(0).filter(l => l[0] <= ms || (late.push(l), false)).forEach(l => l[1]()), pop: () => { history.state = null; ears.splice(0).forEach(f => f()); } };
}
let w = world({ sheet: true }); ok("no step Back is taken any more", w.leave("wall/index.html") === true); w.run(0); ok("the page takes the sheet's own place", w.log.join() === "replace wall/index.html", w.log);
w = world({}); w.leave("clock.html"); w.run(0); ok("with no sheet, Back leads to the app", w.log.join() === "open clock.html", w.log);
w = world({ closing: true }); w.leave("presence.html#council"); w.run(0); ok("a step Back already on its way is waited for", w.log.length === 0, w.log); w.pop(); w.run(0); w.run(999); ok("and then it opens, once", w.log.join() === "open presence.html#council", w.log);
w = world({ closing: true }); w.leave("scan.html"); w.run(999); ok("it opens even when that step never lands", w.log.length === 1, w.log);
w = world({}); for (const u of ["https://evil.example/x.html", "//evil.example/x.html", "javascript:alert(1)", "../x.html"]) w.leave(u); w.run(999); ok("only the app's own pages", w.log.length === 0, w.log);
const bad = ops.split("\n").filter(l => /window\.gm\w+ = function[^\n]*location\.href = "[a-z./]+\.html/.test(l)); ok("no shortcut opens a page in the old way", bad.length === 0, bad);
ok("the TV's address is never answered with the app", /url\.pathname === "\/tv"\) return;/.test(fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8")));
console.log("test_leave: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
