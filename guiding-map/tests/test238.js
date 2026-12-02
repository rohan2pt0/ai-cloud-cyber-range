// test238: the Ask tab reads as one quiet question, not a wall of advisor chips (owner 2026-12-02). The advisor is picked
// from the question's own words and shown on one line; when the laptop is off, the box goes, the on-device tools lead, and
// the set-up is one quiet line (owner 2026-12-02; queue ask-phone-only).
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const tick = () => new Promise((r) => setTimeout(r, 60));
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(async () => {
  const w = d.window, doc = w.document;
  try {
    const ids = w.TABS.map((t) => t[0]);
    w.swT(ids.indexOf("ask"));
    const sec = doc.getElementById("sections");
    const ah = sec.innerHTML;
    ok(doc.querySelectorAll("#sections .chip").length === 0, "the Ask tab shows no advisor chips");
    ok(/Answering as/.test(ah) && /change/.test(ah), "one quiet advisor line with change is there");

    // The advisor follows the question's own words.
    const k = w.gmAskPick("How do I invest my money and grow my savings this year?");
    ok(k === "finance" || k === "cfo", "a money question picks Finance or CFO, got " + k);
    const who = doc.getElementById("askWho");
    ok(who && /Finance|CFO/.test(who.textContent), "the line names the chosen advisor, got " + (who && who.textContent));
    ok(w.gmAskPick("Is this contract notice legally binding?") === "legal", "a contract/law question picks Legal");

    // Unreachable: the box goes, the on-device tools open, and the set-up is one quiet line.
    w.fetch = () => Promise.reject(new Error("offline"));
    w.gmAskPing(); await tick();
    const off = doc.getElementById("askOff");
    ok(off && off.style.display !== "none" && /Have a SecuRAX laptop\?/.test(off.textContent), "an unreachable AI shows the quiet set-up line");
    ok(/Set up once/.test(off.textContent) && !!off.querySelector(".gm-quiet, .gm-link"), "the line says the one step in the shared quiet style");
    ok(doc.getElementById("askQ").style.display === "none", "the textarea is hidden when Ask cannot answer");
    ok(doc.getElementById("askWhoLine").style.display === "none", "the advisor line is hidden too");
    ok(doc.getElementById("askBtn").style.display === "none", "the Ask button is hidden too");
  } catch (e) {
    fail++; console.log("FAIL threw", e && e.message);
  }
  console.log("test238 ask tab calms down: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 900);
