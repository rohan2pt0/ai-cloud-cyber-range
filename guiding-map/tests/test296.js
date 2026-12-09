// Lens glass on the Life OS sticky header (owner 2026-12-09, principle glass-and-clarity, slice 5): the header every screen
// carries wears the ONE shared material's blur and rim of light (guiding-map/shared/lux.css) while keeping its night-sky
// tint, never a private copy. Where the browser cannot blur, or the person asks for less transparency, it stays as it is
// (that IS the fallback). jsdom does not evaluate @supports or @media, so the glass rules are held by their stylesheet text
// and the header by the rendered node; the real-browser audits (ui_audit, clarity_audit) hold the paint and the contrast.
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
  // 1. the sticky header exists and carries the sky (it gets .sx-live in a real browser)
  const hdr = doc.querySelector("body > header") || doc.querySelector("#dash > header");
  ok(!!hdr && hdr.hasAttribute("data-sx-sky"), "the sticky header exists with data-sx-sky (was " + (hdr && hdr.getAttribute("data-sx-sky")) + ")");
  // 2. the adapter sits between lens-header markers in lux.css
  const at = lux.indexOf("lens-header:start"), end = lux.indexOf("lens-header:end");
  ok(at > 0 && end > at, "the header adapter sits between lens-header markers in lux.css");
  const block = lux.slice(at, end);
  // 3. the glass applies only where blur is supported, to the live header
  ok(/@supports \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)\{[^]*html:root body > header\.sx-live\{/.test(block), "the glass header applies only where blur is supported");
  // 4. the rim of light is the shared token
  ok(/html:root body > header\.sx-live\{[^}]*box-shadow:[^}]*var\(--sx-lens-rim\)/.test(block), "the header's rim of light is the shared token");
  // 5. the blur is the shared strength
  ok(/html:root body > header\.sx-live\{[^}]*backdrop-filter:blur\(22px\) saturate\(180%\)/.test(block), "the header blurs at the shared strength");
  // 6. the night-sky tint is kept: the rule sets no background
  const rule = (block.match(/html:root body > header\.sx-live\{[^}]*\}/) || [""])[0];
  ok(rule && !/background/.test(rule), "the header keeps its night-sky tint (no background set)");
  // 7. no hard-coded colour in the adapter: tokens only
  ok(!/#[0-9a-f]{3,6}\b/i.test(block.replace(/\/\*[^]*?\*\//g, "")), "no hard-coded colour in the adapter: tokens only");
  // 8. the way back: less transparency makes the header solid
  ok(/prefers-reduced-transparency:\s*reduce\)\{[^]*html:root body > header\.sx-live\{[^}]*backdrop-filter:none/.test(block), "under reduced transparency the header is solid");
  // 9. the built app carries the same block (node build.js ran)
  ok(html.includes("lens-header:start"), "index.html is rebuilt with the adapter");
  console.log("test296 lens glass sticky header: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
