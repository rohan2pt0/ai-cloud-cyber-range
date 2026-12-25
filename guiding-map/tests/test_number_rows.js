// Your numbers are rows, never squeezed boxes, and the Listen button is a line icon clear of the moon (owner 2026-12-26: "It doesn't look
// good"; five boxes side by side ran off a phone's right edge). Real-browser proof: tests/device_audit.py. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  w.scrollTo = () => {}; w.innerWidth = 360;
  w.SpeechSynthesisUtterance = function () {};
  w.speechSynthesis = { getVoices: () => [{ lang: "en-IN", name: "x", default: true }], addEventListener() {}, speak() {}, cancel() {} };
  w.localStorage.setItem("sovP", JSON.stringify({ name: "Fake", dob: "1988-07-20", country: "India", cur: "INR", example: false }));
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_simple", "false");
} });
setTimeout(() => {
  const D = d.window.document, nums = D.querySelector("details.gm-numbers"), t = nums && nums.querySelector("#gmVitals > div");
  ok("the numbers wait under their one line", !!t && !nums.open);
  if (t) {
    nums.open = true;
    ok("each number is a row, not a box in a line of boxes", d.window.getComputedStyle(t).display === "grid" && d.window.getComputedStyle(t.parentNode).display === "block",
      d.window.getComputedStyle(t).display + " in " + d.window.getComputedStyle(t.parentNode).display);
    ok("words wrap instead of pushing the page sideways", d.window.getComputedStyle(t.querySelector(".gm-vl")).whiteSpace === "normal");
  }
  ok("a number at risk keeps the page's own ink (white on white in the simple view, seen before release)",
    /\.gm-vv\{grid-area:1\/2;color:var\(--text\)!important/.test(html) && /\.gm-vl\{grid-area:2\/1;color:var\(--muted\)!important/.test(html));
  const b = D.querySelector(".gm-greet > .gm-say, .gm-hero > .gm-say");
  ok("Listen is a line icon, not an emoji", !!b && !!b.querySelector("svg") && !b.textContent.trim(), b ? b.textContent : "no button");
  ok("Listen still says what it does", !!b && !!b.getAttribute("aria-label"));
  if (b) { const s = d.window.getComputedStyle(b); ok("Listen sits at the foot of the card, clear of the moon", s.bottom === "8px" && !s.top.includes("10"), s.top + "/" + s.bottom); }
  console.log("test_number_rows: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 3500);
