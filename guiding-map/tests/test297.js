// Life OS body text is 16 px on a phone, not 15 px (owner 2026-12-09, principle glass-and-clarity, slice 1): on a 390 px
// phone the 15 px base body sat under the 16 px floor and reading was harder. A laptop stays at 15 px; one phone rule,
// right after the base, raises the base to 16 px, reusing the existing @media (max-width:700px) pattern. The Life OS then
// moves from measured_pages to audited_pages in governance/design.json rules.clarity, so the browser audit (clarity_audit.py)
// holds it hard rather than by a ratchet. jsdom does not evaluate @media, so the real stylesheet text holds the rule; the
// browser audits hold the paint.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const design = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "design.json"), "utf8"));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  if (typeof w.gmNavGo === "function") w.gmNavGo("today");
  const st = doc.getElementById("gmDesignCss");
  const css = st ? st.textContent : "";
  // 1. the laptop base body rule stays 15 px
  ok(/body\{font-family:var\(--font-ui\);font-size:15px/.test(css), "the laptop base body text stays 15 px");
  // 2. right after it, the phone rule raises the body to 16 px
  ok(/body\{font-family:var\(--font-ui\);font-size:15px[^}]*\}@media \(max-width:700px\)\{body\{font-size:16px\}\}/.test(css),
    "a phone rule right after the base raises body text to 16 px");
  // 3. the design standard now audits the Life OS, not merely measures it
  const cl = design.rules.clarity;
  ok(!("guiding-map/index.html" in cl.measured_pages), "the Life OS is no longer a measured page");
  ok(cl.audited_pages.includes("guiding-map/index.html"), "the Life OS is on the audited pages");
  console.log("test297 life os phone body text: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
