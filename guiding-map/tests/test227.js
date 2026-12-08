// Material 3 bottom bar (owner 2026-12-02): the bar every screen carries is flat, not a navy tray with a heavy arc.
// Dark #1e1f22, light #f0f4f9, one hairline top edge, no shadow, no arc, no gradient; the chosen tab is a 64x32 pill
// (radius 16) behind its icon only, icon and label in --text, label 12px/600; other tabs muted/500; every tab 48px tall;
// the bar keeps env(safe-area-inset-bottom). The bar's own rules live in a phone media query, and jsdom does not evaluate
// media queries in getComputedStyle, so the phone rules are held by their stylesheet text (as test110/test63 do); the
// base colours are held computed. The real-browser audits hold the paint.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.gmNavGo("today");
  const nav = doc.getElementById("gmNav");
  const navCss = (doc.getElementById("gmNavCss") || {}).textContent || "";
  const designCss = (doc.getElementById("gmDesignCss") || {}).textContent || "";
  const css = navCss + designCss;
  // 1. the source names the Material 3 colours and keeps the safe-area inset
  ok(/#f0f4f9/.test(css), "the light bar names #f0f4f9");
  ok(/#1e1f22/.test(css), "the dark bar names #1e1f22");
  ok(/env\(safe-area-inset-bottom\)/.test(css), "the bar keeps the safe-area inset");
  ok(/border-top:1px solid rgba\(128,128,128,\.18\)/.test(css), "the bar has one hairline top edge");
  ok(/#gmNav\{[^}]*box-shadow:none/.test(css), "the bar declares no box-shadow");
  // 2. the solid bar is flat in both themes (base rules jsdom can compute). Since 2026-12-08 the bar wears lens glass where the
  //    browser can blur (test293); this flat Material bar is its fallback (no blur, less transparency), so hold it with the
  //    glass class taken off.
  nav.classList.remove("sx-lens");
  const light = w.getComputedStyle(nav);
  ok((light.boxShadow || "none") === "none", "the bar has no box-shadow in light (was " + light.boxShadow + ")");
  ok(light.backgroundColor === "rgb(240, 244, 249)", "the light bar is #f0f4f9 (was " + light.backgroundColor + ")");
  doc.documentElement.setAttribute("data-theme", "dark");
  const dark = w.getComputedStyle(nav);
  ok((dark.boxShadow || "none") === "none", "the bar has no box-shadow in dark (was " + dark.boxShadow + ")");
  ok(dark.backgroundColor === "rgb(30, 31, 34)", "the dark bar is #1e1f22 (was " + dark.backgroundColor + ")");
  doc.documentElement.setAttribute("data-theme", "light");
  // 3. the chosen tab is a 64x32 pill behind its icon only; others are muted/500 (phone rules: hold the text)
  const chosen = nav.querySelector("button.on");
  const other = [...nav.querySelectorAll("button")].find((b) => !b.classList.contains("on"));
  ok(!!chosen && !!other, "the bar has a chosen tab and another tab");
  ok(/#gmNav button b\{[^}]*width:64px;height:32px[^}]*border-radius:16px/.test(css), "the icon pill is 64x32 with a 16px radius");
  ok(/#gmNav button\.on b\{background:#d3e3fd\}/.test(css), "the light pill is #d3e3fd");
  ok(/html\[data-theme=dark\] #gmNav button\.on b\{background:rgba\(168,199,250,\.22\)\}/.test(css), "the dark pill is rgba(168,199,250,.22)");
  ok(/#gmNav button\.on\{[^}]*color:var\(--text\)[^}]*font-weight:600/.test(css), "the chosen label is --text and weight 600");
  ok(/#gmNav button\{[^}]*font-size:12px[^}]*font-weight:500/.test(css), "the plain tab label is 12px/500");
  ok(w.getComputedStyle(chosen).backgroundImage === "none" && w.getComputedStyle(chosen).boxShadow === "none",
    "the chosen tab has no gradient and no arc");
  ok(w.getComputedStyle(chosen).color === w.getComputedStyle(chosen.querySelector("svg")).color,
    "the chosen icon is its label's colour (--text)");
  ok(w.getComputedStyle(chosen).fontWeight === "600" && w.getComputedStyle(other).fontWeight === "500"
    && w.getComputedStyle(other).color !== w.getComputedStyle(chosen).color,
    "the chosen label is 600 and the others muted 500 (was " + w.getComputedStyle(chosen).fontWeight + "/" + w.getComputedStyle(other).fontWeight + ")");
  // 4. every tab is at least 48px tall
  ok(/#gmNav button\{[^}]*min-height:48px/.test(css), "every tab is at least 48px tall");
  console.log("test227 material 3 bottom bar: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
