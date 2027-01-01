// The interview on film (owner 2027-01-01): two people across the table, seven questions, their own voices, and one thing to change. Every line is filmed or covered by the other's face, and the screen says it is made with AI.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8"), size = f => { try { return fs.statSync(path.join(D, f)).size; } catch (e) { return 0; } };
const url = s => "data:text/javascript;base64," + Buffer.from(s).toString("base64"), wait = ms => new Promise(r => setTimeout(r, ms));
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 260)))); };
(async () => {
  const src = rd("presence/panel.js"), M = await import(url(src)), R = M.PANEL.interview, room = rd("presence/room.js"), core = url(rd("presence/room-core.js"));
  ok("seven questions, each with three things to hold and one good way", R.asks.length === 7 && R.asks.every(q => q.hold.length === 3 && q.model.length > 80 && R.people[q.who]));
  const lines = R.asks.flatMap((q, k) => [[k, false, q.who], ...(q.cut ? [[k, true, q.who]] : [])]);
  ok("every line has a voice and a picture", lines.every(([k, c, w]) => size(`moves/panel/${k}${c ? "c" : ""}.mp3`) > 9000 && size(`moves/panel/${M.shot(k, c, w)}.mp4`) > 50000), lines.filter(([k, c, w]) => !size(`moves/panel/${M.shot(k, c, w)}.mp4`)));
  ok("a question nobody was filmed asking shows the other one, who is listening", M.shot(5, false, 1) === "hear-0" && M.shot(4, false, 0) === "hear-1" && M.shot(4, true, 0) === "4c");
  const all = fs.readdirSync(path.join(D, "moves/panel")).reduce((s, f) => s + size("moves/panel/" + f), 0); ok("the whole interview stays light to fetch", all < 6e6, all);
  ok("nothing is heard, kept or sent here", !/MediaRecorder|getUserMedia|localStorage|sendBeacon|https?:/.test(src)); ok("the screen says it is made with AI", /Made with AI/.test(src));
  ok("it is found in Presence and works with no signal", /PANEL\.interview\.name/.test(rd("presence/presence.js")) && /presence\/panel\.js/.test(rd("sw.js")));
  // the whole interview where no film can play: the same questions, in words
  const w = new JSDOM('<!doctype html><html><head></head><body><div id="p"></div></body></html>', { pretendToBeVisual: true, url: "https://own.example/presence.html" }).window, d = w.document;
  for (const k of ["document", "window", "location"]) Object.defineProperty(global, k, { configurable: true, writable: true, value: k === "window" ? w : w[k] }); Object.defineProperty(global, "navigator", { configurable: true, value: {} });
  global.matchMedia = () => ({ matches: false }); global.cancelAnimationFrame = () => {}; global.requestAnimationFrame = () => 0; global.fetch = () => Promise.reject(new Error("no signal"));
  const box = d.getElementById("p"), b = t => [...d.querySelectorAll("button")].find(x => x.textContent === t && !x.hidden); let done = 0, out = null; const host = { page: (...k) => box.replaceChildren(...k.flat().filter(Boolean)), end() { out(); }, done: (...k) => { done++; box.replaceChildren(...k.flat().filter(Boolean)); }, again() {} };
  out = (await import(url(room.replace("./room-core.js", core).replace('import("./panel.js")', 'import("' + url(src) + '")')))).open(host, R, "interview");
  ok("it says how many people and questions", /Two people, seven questions/.test(box.textContent)); b("Walk in without the microphone").click(); await wait(120); ok("without the film it goes on in words", d.querySelector(".room.plain") && /who are you/.test(d.querySelector(".room-ask").textContent));
  for (let k = 0; k < 7; k++) { b("Answer now").click(); await wait(760); b("That is my answer").click(); await wait(20); b(k === 6 ? "Finish" : "Next question").click(); await wait(20); }
  ok("the end names every answer and leaves no room behind", done === 1 && !d.querySelector(".room") && box.querySelectorAll("details p").length === 14, box.textContent);
  console.log("test_interview: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
