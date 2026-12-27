// test_new_day (flight test, 2026-12-27): the app left open past midnight must show the new day, at once or on the return, and never
// redraw under a person who is typing.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), a = src.indexOf("    function dayNow()"), part = src.slice(a, src.indexOf("  })();", a));
const w = new JSDOM('<body><input id="i"></body>', { runScripts: "outside-only", pretendToBeVisual: true }).window, D = w.document; let hidden = false; Object.defineProperty(D, "hidden", { get: () => hidden });
w.eval("var T = new Date(2026, 11, 31, 23, 59, 30).getTime(), R = Date, draws = 0, tick; Date = function () { return new R(T); }; function gmDaypart() {} function renderAll() { draws++; } var runs = false; setInterval = function (f) { tick = f; runs = true; return 1; }; clearInterval = function () { runs = false; };\n" + part);
const back = () => D.dispatchEvent(new w.Event("visibilitychange")), go = (m) => w.eval("T += " + m + " * 60000");
back(); w.eval("tick()"); ok("the same day draws nothing", w.eval("draws") === 0);
go(1); w.eval("tick()"); ok("midnight turns the page by itself", w.eval("draws") === 1, w.eval("draws"));
w.eval("tick()"); ok("once a day, not every time", w.eval("draws") === 1);
hidden = true; back(); ok("the clock rests while no one is looking", w.eval("runs") === false); go(1440); w.eval("tick()"); ok("nothing is drawn while no one is looking", w.eval("draws") === 1);
hidden = false; back(); ok("coming back the next morning shows the new day", w.eval("draws") === 2);
go(1440); const i = D.getElementById("i"); i.value = "half a sentence"; i.focus(); w.eval("tick()"); ok("it waits while something is half typed", w.eval("draws") === 2);
i.value = ""; w.eval("tick()"); ok("and turns when that is done", w.eval("draws") === 3);
go(8 * 60); w.eval("tick()"); ok("the greeting turns with the hour too", w.eval("draws") === 4, w.eval("draws"));
console.log("test_new_day: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
