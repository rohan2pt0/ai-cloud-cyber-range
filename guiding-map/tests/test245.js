// test245: on a phone with no SecuRAX laptop, the Ask tab leads with what works here — the on-device
// "Check before you share" scan and "Decide the community-proven way" — and the laptop set-up shrinks to one
// quiet line at the end (owner 2026-12-02; queue ask-phone-only). With a gateway the tab is as before.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const tick = () => new Promise((r) => setTimeout(r, 60));
const promiseCount = (s) => (String(s).match(/nothing leaves your machines/g) || []).length;
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
// A tool is reachable when no <details> above it is closed.
const inClosedFold = (el) => { for (let n = el; n; n = n.parentElement) { if (n.tagName === "DETAILS" && !n.open) return true; } return false; };
const before = (w, a, b) => !!(a && b && (a.compareDocumentPosition(b) & w.Node.DOCUMENT_POSITION_FOLLOWING));
setTimeout(async () => {
  const w = d.window, doc = w.document;
  try {
    w.swT(w.TABS.map((t) => t[0]).indexOf("ask"));
    const sec = doc.getElementById("sections");

    // No laptop connected: the on-device tools are open and lead; the laptop set-up is one quiet line.
    w.fetch = () => Promise.reject(new Error("offline"));
    w.gmAskPing(); await tick();
    const guard = doc.getElementById("guardQ"), intel = doc.getElementById("intelQuestion");
    ok(!!guard && !inClosedFold(guard), "the on-device scan is open with no laptop");
    ok(!!intel && !inClosedFold(intel), "the community-proven tool is open with no laptop");
    const off = doc.getElementById("askOff");
    ok(!!off && off.style.display !== "none", "the quiet set-up line is shown with no laptop");
    ok(!!off && /Have a SecuRAX laptop\?/.test(off.textContent) && /Set up once/.test(off.textContent), "one quiet line offers the laptop set-up");
    ok(!!off && !!off.querySelector(".gm-quiet, .gm-link"), "the quiet line reuses the shared quiet classes");
    ok(!!off && off.querySelectorAll(".sx-b-fill").length === 0, "no filled button on the quiet line");
    ok(before(w, guard, off) && before(w, intel, off), "the on-device tools sit above the quiet line");
    ok(doc.getElementById("askQ").style.display === "none", "the laptop question box is put away with no laptop");
    ok(promiseCount(sec.textContent) === 1, "the promise appears exactly once (got " + promiseCount(sec.textContent) + ")");

    // A gateway connected: the tab is unchanged — the question box first, the tools folded again.
    w.fetch = () => Promise.resolve({ ok: true });
    w.gmAskPing(); await tick();
    ok(doc.getElementById("askQ").style.display !== "none", "with a gateway the question box is back");
    ok(before(w, doc.getElementById("askQ"), doc.getElementById("askGuardCard")), "the question box comes before the on-device tools");
    ok(inClosedFold(guard), "with a gateway the on-device tools fold away");
    ok(off.style.display === "none", "the quiet set-up line folds away with a gateway");
    ok(promiseCount(sec.textContent) === 1, "with a gateway the promise still appears once (got " + promiseCount(sec.textContent) + ")");
  } catch (e) {
    fail++; console.log("FAIL threw", e && e.message);
  }
  console.log("test245 ask leads with on-device tools: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 900);
