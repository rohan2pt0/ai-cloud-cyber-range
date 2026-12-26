// test_things: the shared device rail (shared/things.js, owner 2026-12-26). A device can pause, move on, go back and stop, never start; only the
// listed plain fields leave; and a home hub, a mirror and a camera each need only a thin adapter. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 300) : "")); } };
const GM = path.join(__dirname, ".."), src = fs.readFileSync(path.join(GM, "shared", "things.js"), "utf8");
const dom = new JSDOM(fs.readFileSync(path.join(GM, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.HTMLCanvasElement.prototype.getContext = () => null; w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(() => {
  const w = dom.window, d = w.document, T = w.SXThings, co = () => d.getElementById("gmCoach"), tap = s => co().querySelector(s).click();
  try {
    ok("only the listed fields may leave", JSON.stringify(T.clean({ running: true, words: "Push up", name: "Fake Person", weight: 70, avoid: ["x"], tip: { a: 1 }, progress: Infinity })) === '{"running":true,"words":"Push up"}');
    ok("long text is cut", T.clean({ words: "x".repeat(500) }).words.length === 120);
    const heard = [], off = T.listen(s => heard.push(s));
    ok("nothing to ask before a workout runs", T.ask("workout", "pause") === false);
    w.gmCoach(); ok("no device can start one: there is no such action, open or not", !T.ACTIONS.start && !T.ACTIONS.begin && T.ask("workout", "start") === false && !w.gmCoach.now.plan());
    tap('[data-co="start"]'); tap('[data-co="asked"]'); ["pause", "next", "back", "hurt", "stop"].forEach(a => T.ask("workout", a)); ok("nor tick a safety check for the person", !!co() && co().querySelector('[data-co="begin"]').disabled && !co().querySelector('[aria-checked="true"]'));
    ["well", "space", "mat", "band"].forEach(x => tap('[data-have="' + x + '"]')); tap('[data-co="begin"]'); const c = w.gmCoach.now;
    ok("a running workout says what is happening", heard.length > 0 && heard[heard.length - 1].running === true && heard[heard.length - 1].step === "warm" && /squats/.test(heard[heard.length - 1].words), heard);
    const n0 = heard.length; c.tick(0.01); ok("and speaks only when something changed", heard.length === n0);
    c.tick(45 + 15); const h = heard[heard.length - 1]; ok("words, count and progress for a mirror or a lamp", h.words === "Lower slowly" && h.count === "1" && h.progress > 0 && h.title === "Push-ups", h);
    ok("no health answer, name or history in anything said", heard.every(x => Object.keys(x).every(k => T.SAFE.includes(k))));
    const press = k => { const e = new w.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); co().dispatchEvent(e); };
    const t0 = c.time(); press("k"); c.tick(5); ok("a remote's key pauses", c.time() === t0 && heard[heard.length - 1].running === false); press("k"); press("PageDown"); ok("and the next key moves on", c.at().k === "rest"); press("PageUp"); ok("and back", c.at().k === "work");
    T.ask("workout", "hurt"); ok("something hurts, from any device, stops everything", /Stop and sit down/.test(co().textContent)); T.ask("workout", "pause"); T.ask("workout", "next"); c.tick(3); ok("and no device can carry on past that screen", !!co().querySelector(".co-hurt") && heard[heard.length - 1].running === false);
    T.ask("workout", "stop"); ok("a device can end it", !co()); ok("then the rail says it is off, and takes no more", heard[heard.length - 1].step === "off" && T.ask("workout", "pause") === false); off();
    const br = [], o2 = T.listen(s => br.push(s)); w.gmBreathe(); for (let i = 0; i < 4; i++) w.gmBreathe.step(); ok("box breathing speaks to the same rail, so a lamp can breathe along", br.some(x => x.thing === "breath" && x.running && /Breathe|Hold/i.test(x.words)) && T.ask("breath", "next") === false && T.ask("breath", "stop") === true && !d.getElementById("gmBreathe") && br[br.length - 1].step === "off", br); o2();
    ok("odd names do nothing", T.ask("__proto__", "pause") === false && T.ask("workout", "constructor") === false && T.ask("toString", "pause") === false);
    ok("a hand must be sure and held", T.gesture("Open_Palm", 0.9, 800) === "pause" && T.gesture("Open_Palm", 0.5, 800) === "" && T.gesture("Open_Palm", 0.9, 100) === "" && T.gesture("Closed_Fist", 1, 9999) === "");
    const td = T.describe("workout", "Workout"); ok("the W3C description: every field read-only, every action listed, a token asked for", td["@context"] === "https://www.w3.org/2022/wot/td/v1.1" && Object.values(td.properties).every(x => x.readOnly) && Object.keys(td.actions).join() === Object.keys(T.ACTIONS).join() && td.security === "token");
    const ha = T.homeAssistant("workout", "Workout", "home 1/#+"), cm = Object.entries(ha.payload.cmps); ok("Home Assistant: one device, with what it requires", ha.topic === "homeassistant/device/securax_home1_workout/config" && !!ha.payload.dev.ids && !!ha.payload.o.name && cm.every(([k, v]) => v.p && v.unique_id === k), ha);
    ok("its buttons are exactly the safe actions", cm.filter(([, v]) => v.p === "button").map(([, v]) => v.payload_press).join() === Object.keys(T.ACTIONS).join());
    const reg = JSON.parse(fs.readFileSync(path.join(GM, "..", "governance", "things.json"), "utf8")); ok("the app and the estate speak one contract", T.SAFE.join() === reg.fields.join() && JSON.stringify(T.ACTIONS) === JSON.stringify(reg.actions) && src.includes('"' + reg.contract + '"'));
    const offered = {}; for (const m of fs.readFileSync(path.join(GM, "ops.js"), "utf8").matchAll(/SXThings\.offer\("(\w+)", \{([^\n]*)/g)) offered[m[1]] = Object.keys(T.ACTIONS).filter(k => new RegExp("\\b" + k + ":").test(m[2])); ok("and every app thing is listed with exactly what it offers", reg.things.filter(t => t.side === "app").every(t => offered[t.id] && offered[t.id].join() === t.actions.join()) && Object.keys(offered).length === reg.things.filter(t => t.side === "app").length, offered);
    ok("the rail itself reaches no network and stores nothing", !/fetch\(|XMLHttp|WebSocket|EventSource|sendBeacon|localStorage/.test(src.replace(/\/\*[\s\S]*?\*\//, "")));
  } catch (err) { F++; console.log("FAIL threw " + err.stack.slice(0, 400)); }
  console.log("test_things: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
