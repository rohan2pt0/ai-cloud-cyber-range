// A tablet held sideways (owner 2027-01-02: "On iPad landscape mode many things are not working"). Turning it keeps the screen
// the person is on; a keyboard opening never redraws the overview; the open "All screens" list stays open through a redraw;
// the sky is woken when it comes back (Safari leaves a re-inserted canvas blank); the example bar stands clear of the side menu.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = []; const ok = (c, n, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const read = (...f) => fs.readFileSync(path.join(__dirname, "..", ...f), "utf8");
const prof = { name: "Fake Person", dob: "1988-07-20", country: "India", cur: "INR", gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, kids: [], ret: 60, example: false, earners: 1 };
let wide = false; const turns = [];
const w = new JSDOM(read("index.html"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm_v", "2");
    w.matchMedia = (q) => { const mine = /^\(min-width:\s*1024px\)$/.test(String(q)); return { get matches() { return mine && wide; }, media: String(q), addListener() {}, removeListener() {}, addEventListener(k, f) { if (mine) turns.push(f); }, removeEventListener() {} }; };
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } }).window;
const tab = () => w.eval("curTab"), turn = (on) => { wide = on; turns.forEach((f) => f({ matches: on })); }, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const more = () => w.document.querySelector("#gmSide details");
setTimeout(async () => {
  try {
    w.eval("goTab('money')"); turn(true);
    ok(w.document.getElementById("gmSide") && tab() === "money", "turned sideways on Money: still Money, with the side menu", tab());
    turn(false); w.eval("goTab('today')"); turn(true);
    ok(tab() === "today", "turned sideways on Today: still Today", tab());
    w.gmSideGo("home"); turn(false);
    ok(tab() === "today" && !w.document.getElementById("gmSide"), "upright has no overview: Today", tab());
    turn(true); ok(tab() === "home", "and back sideways: the overview they came from", tab());

    more().open = true; w.renderAll(); ok(more().open, "a redraw leaves All screens open");
    w.gmSideGo("money"); ok(!more().open, "choosing a main screen folds it again");

    w.gmSideGo("home"); let waked = 0, drawn = 0;
    w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => k === "fillRect" ? () => { waked++; } : () => ({ data: new Uint8ClampedArray(4), addColorStop() {}, width: 1 }), set: () => true }); };
    const S = w.SXSky; if (S) { S.vista = () => w.document.createElement("canvas"); S.sample = () => []; S.glassAlpha = () => .5; }
    w.renderAll(); ok(w.document.body.classList.contains("gm-glass"), "the overview is glass");
    ok(waked > 0, "the sky is woken when it goes in"); w.gmSideGo("money"); waked = 0; w.gmSideGo("home"); ok(waked > 0, "and again when the person comes back to it");
    const was = w.renderAll; w.renderAll = function () { drawn++; return was.apply(this, arguments); };
    const H = w.innerHeight; w.innerHeight = H - 300; w.dispatchEvent(new w.Event("resize")); await sleep(350);
    ok(drawn === 0, "a keyboard opening does not redraw the page", drawn);
    w.innerHeight = H; w.innerWidth += 200; w.dispatchEvent(new w.Event("resize")); await sleep(350);
    ok(drawn === 1, "a wider window does, once", drawn);
  } catch (e) { ok(false, "ran", e.stack); }
  ok(/body\.gm-wide #sxDemo\{inset-inline-start:calc\(var\(--sx-side-w\)/.test(read("shared", "lux.css")), "the example bar starts after the side menu");
  ok(JSON.parse(read("manifest.json")).orientation === "any", "the installed app may be held either way");
  console.log(`test_tablet_turned: ${P} passed, ${F} failed`); bad.forEach((b) => console.log("  ✗", b)); process.exit(F ? 1 : 0);
}, 1200);
