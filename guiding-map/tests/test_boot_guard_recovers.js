// The boot guard is quick and fair (2026-12-25): with a start-up error already caught it speaks after half a second, not a
// second and a half; and when a slow phone draws the bottom bar late, the "did not finish starting" card goes away by itself.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = [];
const ok = (n, c, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const HTML = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let hold = true;
  const w = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
    Object.defineProperty(w, "innerWidth", { value: 412, configurable: true }); w.localStorage.setItem("gm_mine_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.document.addEventListener("DOMContentLoaded", () => { w.gmBootErrors.push("TypeError: fake");
      w.setInterval(() => { const n = w.document.getElementById("gmNav"); if (hold && n) n.remove(); }, 20); }); } }).window;
  const card = () => w.document.getElementById("gmBootFail");
  if (w.document.readyState !== "complete") await new Promise((r) => w.addEventListener("load", r));
  const t0 = w.performance.now(); while (!card() && w.performance.now() - t0 < 5000) await sleep(20);
  const took = Math.round(w.performance.now() - t0);
  ok("a known error is said soon after loading", !!card() && took < 1400, took + " ms");
  hold = false; w.renderAll(); await sleep(50);
  if (!w.document.getElementById("gmNav")) { const n = w.document.createElement("nav"); n.id = "gmNav"; w.document.body.appendChild(n); }
  for (let i = 0; i < 150 && card(); i++) await sleep(20);
  ok("the card goes away when the bottom bar arrives late", !card());
  bad.forEach((x) => console.log("  ✗ " + x)); console.log("test_boot_guard_recovers: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
