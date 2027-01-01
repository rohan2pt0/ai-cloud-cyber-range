// test_swap_trainer: during a workout one tap changes the trainer between the man and the woman, and the count goes on from the same second
// (owner 2027-01-01; queue id people-of-light, slice 1 of 2). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.HTMLCanvasElement.prototype.getContext = () => null; w.localStorage.setItem("gm_mine_done", "true"); Object.defineProperty(w.navigator, "userAgent", { value: "Mozilla/5.0 (Linux; Android 14)" }); Object.defineProperty(w.navigator, "webdriver", { value: false }); } });
setTimeout(async () => {
  const w = dom.window, d = w.document, co = () => d.getElementById("gmCoach"), c = () => w.gmCoach.now, q = s => co().querySelector(s), tap = s => q(s).click();
  try {
    // The coach's voice follows the chosen trainer. Record each change the same way the first page's choice makes it.
    const voice = [], realSound = w.SXImmersive.sound;
    w.SXImmersive.sound = function (mode, quiet) { const s = realSound(mode, quiet), by = s.by; s.by = function (who) { voice.push(who); by(who); }; return s; };
    w.SXImmersive.can3D = () => true; w.SXImmersive.film = () => new Promise(() => {}); w.SXImmersive.stage = () => new Promise(() => {});
    const saved = () => JSON.parse(w.localStorage.getItem("gm_workout") || "{}");
    const tickAll = () => { ["well", "space", "mat", "band"].forEach(x => tap('[data-have="' + x + '"]')); tap('[data-co="begin"]'); };
    const begin = () => { tap('[data-co="start"]'); if (q("[data-ask]")) tap('[data-co="asked"]'); if (q("[data-have]")) tickAll(); };
    w.localStorage.setItem("gm_private_body", JSON.stringify({ at: Date.now(), gentle: false, avoid: [] }));
    w.localStorage.removeItem("gm_workout");
    // ── the workout page
    w.gmCoach(); begin();
    ok("the workout page has a swap button", !!q(".co-swap"));
    const sw = () => q(".co-swap"), name = () => sw().textContent.trim();
    ok("with the man it is named Woman", !!sw() && name() === "Woman" && sw().getAttribute("aria-label") === "Woman: change the trainer", sw() && [name(), sw().getAttribute("aria-label")]);
    c().tick(50);
    const beforeT = c().time(), beforeId = c().at().id, beforeBig = c().at().big;
    const running = () => q('[data-co="pause"]').getAttribute("aria-label") === "Pause";
    ok("the workout is running, with a count and a move", running() && beforeT > 40 && !!beforeId && !!beforeBig, [beforeT, beforeId, beforeBig]);
    tap(".co-swap");
    ok("a tap saves the woman, and her voice, as the first page does", saved().she === 1 && voice[voice.length - 1] === "she", JSON.stringify([saved().she, voice]));
    ok("the button then names the man", name() === "Man" && sw().getAttribute("aria-label") === "Man: change the trainer", [name(), sw().getAttribute("aria-label")]);
    ok("the count and the move stay the same", c().time() === beforeT && c().at().id === beforeId && c().at().big === beforeBig, [beforeT, c().time(), beforeId, c().at().id]);
    ok("and it is still running", running());
    c().tick(1);
    ok("the count goes on from the same second", Math.abs(c().time() - beforeT - 1) < 1e-6 && c().at().id === beforeId, [beforeT, c().time()]);
    // ── paused: swapping changes the trainer only
    tap('[data-co="pause"]');
    const pT = c().time(); ok("paused", !running() && q(".co-cue").textContent === "Paused");
    tap(".co-swap");
    ok("while paused it saves the man and his voice", saved().she === 0 && voice[voice.length - 1] === "", JSON.stringify([saved().she, voice]));
    ok("the button names Woman again", name() === "Woman");
    c().tick(2);
    ok("and the count, the move and the pause stay the same", c().time() === pT && c().at().id === beforeId && q(".co-cue").textContent === "Paused", [pT, c().time(), c().at().id]);
    c().close();
    // ── hidden for the anatomy view
    w.localStorage.setItem("gm_private_body", JSON.stringify({ at: Date.now(), gentle: false, avoid: [] }));
    const an = saved(); an.pro = 1; w.localStorage.setItem("gm_workout", JSON.stringify(an));
    w.gmCoach(); begin();
    ok("the anatomy view keeps the swap button hidden", !!q(".co-swap") && q(".co-swap").hidden === true);
    c().close();
    // ── hidden in the person's own room
    const st = saved(); st.pro = 0; w.localStorage.setItem("gm_workout", JSON.stringify(st));
    w.SXImmersive.canPlace = () => true; w.SXImmersive.ar = () => "webxr";
    w.SXImmersive.openRoom = () => Promise.resolve({ end: () => Promise.resolve() });
    w.gmCoach(); begin();
    const place = q('[data-co="place"]');
    ok("the room button is offered", !!place && !place.hidden);
    tap('[data-co="place"]');
    await new Promise(r => setTimeout(r, 0));
    ok("in the person's own room the swap button is hidden", !!q(".co-swap") && q(".co-swap").hidden === true && co().classList.contains("co-room"), q(".co-swap") && q(".co-swap").hidden);
    ok("and the count is still on screen", !!q(".co-big"));
    c().close();
  } catch (err) { F++; e.push("threw " + err.stack.slice(0, 400)); }
  console.log("test_swap_trainer: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
