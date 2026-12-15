// Lens glass on the More sheet panel and the + note button (owner 2026-12-08, principle glass-and-clarity, slice 4): the
// sheet the More menu opens and the round + that floats on every tab wear the ONE shared material (.sx-lens,
// guiding-map/shared/lux.css), never a private copy, where the browser can blur. Where it cannot, or the person asks for
// less transparency, each stays solid (their own rules): that IS the fallback. jsdom does not evaluate @supports or @media,
// so the glass rules are held by their stylesheet text and the class by the rendered nodes; the real-browser audits
// (ui_audit, clarity_audit) hold the paint and the contrast.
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
  // 1. the More sheet panel and the + note button wear the shared material, by its one class
  const sh = doc.querySelector("#gmMoreSheet .sh");
  const fab = doc.getElementById("gmNoteFab");
  ok(!!sh && sh.classList.contains("sx-lens"), "the More sheet panel wears .sx-lens (was " + (sh && sh.className) + ")");
  ok(!!fab && fab.classList.contains("sx-lens"), "the + note button wears .sx-lens (was " + (fab && fab.className) + ")");
  // 2. the adapter: only where blur is drawn, the shared tint on both
  const at = lux.indexOf("lens-life-os-2:start"), end = lux.indexOf("lens-life-os-2:end");
  ok(at > 0 && end > at, "the Life OS adapter sits between lens-life-os-2 markers in lux.css");
  const block = lux.slice(at, end);
  ok(/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)\{[^]*html:root body #gmMoreSheet \.sh\.sx-lens\{/.test(block), "the glass panel applies only where blur is supported");
  ok(/html:root body #gmMoreSheet \.sh\.sx-lens\{[^}]*background-color:var\(--sx-lens-tint\)/.test(block), "the panel's tint is the shared token, not a private colour");
  ok(/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)\{[^]*html:root body #gmNoteFab\.sx-lens\{/.test(block), "the glass + applies only where blur is supported");
  ok(/html:root body #gmNoteFab\.sx-lens\{[^}]*background-color:var\(--sx-lens-tint\)/.test(block), "the + tint is the shared token, not a private colour");
  ok(!/#[0-9a-f]{3,6}\b/i.test(block.replace(/\/\*[^]*?\*\//g, "")), "no hard-coded colour in the adapter: tokens only");
  // 3. the way back: less transparency makes both solid
  ok(/prefers-reduced-transparency:\s*reduce\)\{[^]*html:root body #gmMoreSheet \.sh\.sx-lens\{[^}]*background-color:var\(--sx-lens-solid\)[^}]*backdrop-filter:none/.test(block), "under reduced transparency the panel is solid");
  ok(/prefers-reduced-transparency:\s*reduce\)\{[^]*html:root body #gmNoteFab\.sx-lens\{[^}]*background-color:var\(--sx-lens-solid\)[^}]*backdrop-filter:none/.test(block), "under reduced transparency the + is solid");
  // 4. the built app carries the same block (node build.js ran)
  ok(html.includes("lens-life-os-2:start"), "index.html is rebuilt with the adapter");
  console.log("test295 lens glass More sheet and + note: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
