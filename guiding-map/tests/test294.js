// Laptop tabs are readable (owner 2026-12-08: "On laptop many things are not visible"). On a laptop the tab strip is the
// main way around, and every tab but the chosen one was faded to 42% (38% dark): about 2:1 contrast, under the 4.5:1 floor
// (principle glass-and-clarity). The chosen tab stands out by colour, weight and the gold line, never by fading the rest.
// The real-browser contrast audit missed it because it read the colour and ignored opacity; its measure now multiplies the
// opacity of the text and every parent into the text colour, so a faded label fails there too (held below by its text).
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const audit = fs.readFileSync(path.join(__dirname, "ui_audit.py"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  const tabs = [...doc.querySelectorAll("#tabBar .tab")];
  const other = tabs.find((t) => !t.classList.contains("active")), chosen = tabs.find((t) => t.classList.contains("active"));
  ok(!!other && !!chosen, "the laptop tab strip has a chosen tab and others (" + tabs.length + " tabs)");
  for (const theme of ["light", "dark"]) {
    doc.documentElement.setAttribute("data-theme", theme);
    const op = parseFloat(w.getComputedStyle(other).opacity || "1");
    ok(op >= 0.95, theme + ": a tab you are not on is not faded (opacity " + op + ", was .42/.38)");
    ok(parseFloat(w.getComputedStyle(chosen).opacity || "1") === 1, theme + ": the chosen tab is full strength");
  }
  ok(/\.tab\.active::after\{[^}]*background:var\(--gold\)/.test(html.replace(/\s+/g, "")), "the chosen tab keeps its gold line");
  ok(/fg\.a\s*\*=\s*op/.test(audit) && /faded <= faded_max/.test(audit) && /if\(op<0\.2\) continue/.test(audit),
    "the contrast audit counts opacity, so a faded label fails in a real browser");
  ok(/getAnimations\(\)[^]*?a\.finish\(\)/.test(audit.slice(audit.indexOf("CONTRAST_JS"))), "the audit measures at rest: entrance animations finish first, so a card fading in is not counted as faded text");
  console.log("test294 laptop tabs readable: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
