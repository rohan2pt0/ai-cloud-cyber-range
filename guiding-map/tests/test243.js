// test243: the Ask tab says its promise once, not twice (owner 2026-12-02). The always-on info line carries
// "nothing leaves your machines"; the calm card under it explains the one step without repeating the promise.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const tick = () => new Promise((r) => setTimeout(r, 60));
const promiseCount = (s) => (String(s).match(/nothing leaves your machines/g) || []).length;
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(async () => {
  const w = d.window, doc = w.document;
  try {
    w.swT(w.TABS.map((t) => t[0]).indexOf("ask"));
    const sec = doc.getElementById("sections");

    // No laptop connected: the tab's promise is said once, and the calm card offers exactly one Set up once button.
    w.fetch = () => Promise.reject(new Error("offline"));
    w.gmAskPing(); await tick();
    const off = doc.getElementById("askOff");
    ok(off && off.style.display !== "none", "the unreachable AI shows the calm card");
    ok(promiseCount(sec.textContent) === 1, "with no gateway the promise appears exactly once (got " + promiseCount(sec.textContent) + ")");
    ok((off.textContent.match(/Set up once/g) || []).length === 1, "the card has one Set up once button");
    ok(off.querySelectorAll("button").length === 1, "the card offers one button");

    // A gateway connected: the info line keeps the one promise, the card folds away.
    w.fetch = () => Promise.resolve({ ok: true });
    w.gmAskPing(); await tick();
    ok(promiseCount(sec.textContent) === 1, "with a gateway the promise still appears once (got " + promiseCount(sec.textContent) + ")");
    ok(/nothing leaves your machines/.test(sec.textContent), "the info line still shows the promise");
    ok(off.style.display === "none", "the card folds away when the AI answers");
  } catch (e) {
    fail++; console.log("FAIL threw", e && e.message);
  }
  console.log("test243 ask promise once: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 900);
