// More contrast on request (owner 2026-12-09, principle glass-and-clarity, slice 6): when a person asks their phone or
// laptop for more contrast, the secondary text (--muted) and the lines (--border) get stronger. It is worked from the
// Life OS tokens (--text, --bg) in guiding-map/shared/lux.css, so both themes follow the person's own colours and no hex
// is baked in. Same media-query form as the lens-glass fallback. jsdom does not evaluate @media, so the tokens are held by
// their stylesheet text and the built page; the real-browser audits hold the paint and the contrast.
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
  const at = lux.indexOf("contrast-more:start"), end = lux.indexOf("contrast-more:end");
  ok(at > 0 && end > at, "the more-contrast token block sits between contrast-more markers in lux.css");
  const block = lux.slice(at, end), flat = block.replace(/\s+/g, "");
  ok(/@media\(prefers-contrast:more\)\{/.test(flat), "it is a prefers-contrast: more media block");
  const root = (flat.match(/:root\{[^}]*\}/) || [""])[0];
  ok(/--muted:color-mix\(insrgb,var\(--text\)88%,var\(--bg\)\)/.test(root), ":root --muted is worked from --text and --bg");
  ok(/--border:color-mix\(insrgb,var\(--text\)55%,transparent\)/.test(root), ":root --border is worked from --text");
  const dark = (flat.match(/html\[data-theme="dark"\]\{[^}]*\}/) || [""])[0];
  ok(/--muted:color-mix\(insrgb,var\(--text\)88%,var\(--bg\)\)/.test(dark), "dark --muted is worked from --text and --bg");
  ok(/--border:color-mix\(insrgb,var\(--text\)55%,transparent\)/.test(dark), "dark --border is worked from --text");
  ok(!/#[0-9a-fA-F]{3,8}\b/.test(block.replace(/\/\*[^]*?\*\//g, "")), "the block has no hex colour: tokens only");
  ok(html.includes("contrast-more:start"), "the built page carries the block");
  console.log("test298 more-contrast tokens: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
