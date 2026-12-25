// A tap while the app is still loading is kept (2026-12-25): opening Notes early on a slow phone jumped back to Today, because
// the end of loading set the screen by itself. With no tap, the app still opens on Today.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = [];
const ok = (n, c, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const HTML = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(tap) {
  const w = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
    w.alert = () => {}; w.confirm = () => false; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
  let before = "";                                       // the page is parsed, its load event has not come yet
  if (tap) { before = w.document.readyState; w.goTab(tap); }
  if (w.document.readyState !== "complete") await new Promise((r) => w.addEventListener("load", r));
  await sleep(600); return { w, before };
}
(async () => {
  const a = await open("inbox");
  ok("the tap came before loading ended", a.before !== "complete", a.before);
  ok("Notes stays open when loading ends", a.w.eval("curTab") === "inbox", a.w.eval("curTab"));
  const b = await open("");
  ok("with no tap the app opens on Today", b.w.eval("curTab") === "today", b.w.eval("curTab"));
  bad.forEach((x) => console.log("  ✗ " + x)); console.log("test_early_tap: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
