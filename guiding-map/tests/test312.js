// Smooth scroll (owner 2026-12-10: "scrolling feels slow on the phone and must never lag"). The rules that give the frame
// budget to the finger, held here so they cannot drift back: every animation holds still while the page scrolls; an
// unseen glow layer holds still; the phone header has no backdrop blur and a solid surface; long pages skip far cards;
// the star field is still by default and at most three stars twinkle, only on Today. jsdom does not run CSS animations,
// so the stylesheet text and the rendered stars are checked here; guiding-map/tests/scroll_perf.py measures the frames
// in a real browser at 4x slower CPU.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const lux = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const at = lux.indexOf("smooth-scroll:start"), end = lux.indexOf("smooth-scroll:end");
ok(at > 0 && end > at, "the rules sit between smooth-scroll markers in lux.css");
const block = lux.slice(at, end).replace(/\/\*[^]*?\*\//g, "");
// 1. while scrolling, EVERY animation holds still (not a chosen few)
ok(/html\.gm-scrolling \*,html\.gm-scrolling \*::before,html\.gm-scrolling \*::after\{animation-play-state:paused!important\}/.test(block),
  "every animation and pseudo-element animation pauses while the page scrolls");
// 2. each aura state that is not the current one holds still
["calm", "attention", "working", "listen", "answered"].forEach(s =>
  ok(new RegExp('html:not\\(\\[data-aura="' + s + '"\\]\\) :is\\(\\.sx-aura,\\.sx-aura-h\\) \\.a-' + s).test(block), "the unseen " + s + " glow holds still"));
// 3. on a phone the header is solid, with no backdrop blur
const phone = (block.match(/@media \(max-width:700px\),\(pointer:coarse\)\{([^]*?)\n\}/) || ["", ""])[1];
ok(/#dash > header\.sx-live[^{]*\{-webkit-backdrop-filter:none!important;backdrop-filter:none!important\}/.test(phone), "the phone header has no backdrop blur");
ok(/background-color:rgb\(13,22,40\)!important/.test(phone), "the phone header is one solid night-sky surface");
// 4. far cards skip layout and paint, and keep their last size
ok(/\.section\.active > \.road-col[^{]*\{content-visibility:auto;contain-intrinsic-size:auto \d+px\}/.test(block), "far cards skip layout until near (content-visibility)");
// 5. the scroll marker is set by a passive listener and cleared shortly after the last scroll
ok(/addEventListener\("scroll", function \(\) \{\s*if \(!root\.classList\.contains\("gm-scrolling"\)\)[^]*?\}, \{ passive: true \}\)/.test(ops), "a passive scroll listener marks the page");
// 6. the star field is still by default; only marked stars twinkle, only on Today
ok(/"\.gm-star\{background:#fff;border-radius:50%;animation:none\}"/.test(ops), "stars are still by default");
ok(/#gmSky\.gm-tw-on \.gm-star\.gm-tw\{animation:gmtw/.test(ops), "only marked stars twinkle, only when the sky is on");
ok(/prefers-reduced-motion: reduce\)\{#gmSky\.gm-tw-on \.gm-star\.gm-tw\{animation:none\}/.test(ops), "reduced motion stills the twinkle");
// 7. the sticky header never changes size while scrolling (it saved 8 px and cost a relayout and a canvas redraw
// on the first frames of every scroll)
ok(!/header\{transition:padding/.test(ops), "the sticky header never animates its padding");
ok(!/classList\.toggle\("gm-compact"/.test(ops), "the sticky header never changes size while the page scrolls");
ok(html.includes("smooth-scroll:start"), "index.html is rebuilt with the rules (node build.js ran)");

const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.gmNavGo("today");
  const sky = doc.getElementById("gmSky");
  ok(!!sky, "the header sky exists");
  if (sky) {
    ok(sky.classList.contains("gm-tw-on"), "the sky twinkles on Today");
    ok(sky.querySelectorAll(".gm-tw").length <= 3, "at most three stars twinkle (was " + sky.querySelectorAll(".gm-tw").length + ")");
    ok(sky.querySelectorAll(".gm-st-field.gm-tw").length === 0, "no fixed field star twinkles");
    w.gmNavGo("ops");
    ok(!sky.classList.contains("gm-tw-on"), "the sky is still on every other tab");
    w.gmNavGo("today");
    ok(sky.classList.contains("gm-tw-on"), "and wakes again on Today");
  }
  // 8. scrolling marks the page, and the mark clears after the scroll stops
  w.dispatchEvent(new w.Event("scroll"));
  ok(doc.documentElement.classList.contains("gm-scrolling"), "a scroll marks the page");
  setTimeout(() => {
    ok(!doc.documentElement.classList.contains("gm-scrolling"), "the mark clears once the scroll stops");
    console.log("test312 smooth scroll: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  }, 400);
}, 1500);
