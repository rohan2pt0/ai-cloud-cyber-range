// The filmed trainer on the cards and in the person's own room, the drawn one always behind (owner 2027-01-01); and the top bar that a touch on the sky broke.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8"), has = f => fs.existsSync(path.join(D, f));
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d ? " " + d : "")); } };
const w = {}; new Function("window", rd("moves/film.js"))(w); const X = w.SXFilm, ops = rd("ops.js"), view = rd("moves/3d/view.js"), film = rd("moves/film.js");
for (const who of ["he", "she"]) { const p = who === "she" ? "she-" : "";
  ok(who + ": every move has a cut-out of its stated size", Object.keys(X.CLIPS).every(n => X.CUT[who][n] && X.CUT[who][n].length === 3 && has("moves/cast/cut/" + p + n + ".mp4")));
  ok(who + ": stands life size", [1.6, 1.85].every((v, i) => { const h = X.CUT[who].idle[1] / (who === "she" ? 412 : 400); return i ? h < v : h > v; }));
  ok(who + ": every card has its film and its picture, small enough for a phone", ["squat", "press", "pushup", "row", "plank"].every(m => ["mp4", "webp"].every(e => has("moves/cast/card/" + p + m + "." + e) && fs.statSync(path.join(D, "moves/cast/card", p + m + "." + e)).size < (e === "mp4" ? 160e3 : 16e3)))); }
ok("no film on a card: the drawn figure comes back", /im\.onerror = drawn/.test(ops) && /v\.onerror = back/.test(ops) && ["squat", "press", "pushup", "row", "plank"].every(m => has("moves/" + m + ".webp")));
ok("no film in the room: the drawn trainer stands there", /bad\[n\]\) return null/.test(film) && /root\.visible=!0/.test(view.replace(/\s/g, "")) && /real && cut && !turned \? cut\.draw/.test(ops));
ok("a drag turns him: the drawn one steps in, and Move brings the film back", /if \(inRoom && drag\.moved\) turned = true/.test(ops) && /view3\.again\(\); turned = putDown = false/.test(ops));
ok("a film given up for the room is not a failure of the room", /if \(mine === asks && \(getting === id \|\| !live\)\) plain\(\)/.test(ops));
ok("the cards say Made with AI", /gm-mv-made/.test(ops) && /made\.textContent = "Made with AI"/.test(ops));
const dom = new JSDOM('<header></header><div id="s" data-sx-sky="sun"></div>', { runScripts: "outside-only", url: "https://own.example/" }); let said = ""; dom.window.gmToast = t => { said = t; }; dom.window.HTMLCanvasElement.prototype.getContext = () => null;
try { dom.window.eval(rd("shared/sky.js")); } catch (e) { ok("the sky loads", false, String(e).slice(0, 120)); }
const h = dom.window.document.querySelector("header"); h.__sxLive = { real: false }; const line = dom.window.SXSky.tell(h);
ok("a touch on the top bar says the sky in a message, and puts nothing in the bar", line && said === line && h.children.length === 0, said);
ok("elsewhere the line floats over the sky", /\.sx-sky-line\{position:absolute!important/.test(rd("shared/lux.css")));
console.log("test_trainer_real_room: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
