// Lens glass on the Life OS bottom bar (owner 2026-12-08, principle glass-and-clarity, slice 3): the bar every screen carries
// wears the ONE shared material (.sx-lens, guiding-map/shared/lux.css), never a private copy, as a floating pill above the
// content where the browser can blur. Where it cannot, or the person asks for less transparency, it stays the solid
// Material bar test227 holds (that is the fallback). jsdom does not evaluate @supports or @media, so the glass rules are
// held by their stylesheet text and the class by the rendered bar; the real-browser audits (ui_audit, clarity_audit) hold
// the paint and the contrast.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const lux = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.gmNavGo("today");
  const nav = doc.getElementById("gmNav");
  // 1. the bar wears the shared material, by its one class
  ok(!!nav && nav.classList.contains("sx-lens"), "the bottom bar wears .sx-lens (was " + (nav && nav.className) + ")");
  ok(/\.sx-lens\{[^}]*backdrop-filter:blur/.test(lux), "the material itself lives in shared/lux.css");
  // 2. the adapter: only where blur is drawn, a floating pill on the shared tokens
  const at = lux.indexOf("lens-life-os:start"), end = lux.indexOf("lens-life-os:end");
  ok(at > 0 && end > at, "the Life OS adapter sits between lens-life-os markers in lux.css");
  const block = lux.slice(at, end);
  ok(/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)\{[^]*#gmNav\.sx-lens\{/.test(block), "the glass bar applies only where blur is supported");
  ok(/:root body #gmNav\.sx-lens\{[^}]*border-radius:2[0-9]px/.test(block), "the bar is a floating pill");
  ok(/#gmNav\.sx-lens\{[^}]*background-color:var\(--sx-lens-tint\)/.test(block), "its tint is the shared token, not a private colour");
  ok(/#gmNav\.sx-lens\{[^}]*bottom:calc\([^)]*env\(safe-area-inset-bottom\)/.test(block), "it floats above the home bar (safe area)");
  ok(!/#[0-9a-f]{3,6}\b/i.test(block.replace(/\/\*[^]*?\*\//g, "")), "no hard-coded colour in the adapter: tokens only");
  // 3. the way back: less transparency, more contrast and reduced motion all handled for this bar
  ok(/prefers-reduced-transparency:\s*reduce\)\{[^]*#gmNav\.sx-lens\{[^}]*backdrop-filter:none/.test(block), "under reduced transparency the bar is solid");
  ok(/prefers-contrast:\s*more\)\{[^]*#gmNav\.sx-lens\{/.test(block), "under more contrast the bar is solid with a clear edge");
  // 4. the built app carries the same block (node build.js ran)
  ok(html.includes("lens-life-os:start"), "index.html is rebuilt with the adapter");
  console.log("test293 lens glass bottom bar: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
