// Boot guard (owner 2026-12-10): on a phone the old desktop layout showed because the app stopped part-way while starting,
// and nothing said so. The guard remembers the first start-up errors; the failsafe then shows a calm card with Reload and
// Copy details (the error, the build, the NAMES of stored keys, never their values) whenever the ops layer is missing or,
// on a phone, the bottom bar was never drawn. On a healthy start nothing shows.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
ok(/window\.gmBootErrors = \[\];\s*window\.addEventListener\("error"/.test(html), "the boot guard listens for start-up errors");
ok(html.indexOf("window.gmBootErrors = []") < html.indexOf("<!-- ops.js INLINED below") && html.indexOf("window.gmBootErrors = []") < html.indexOf("</head>"), "the guard runs in the head, before the ops layer");
function boot(width, breakNav) {
  let copied = null;
  const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
      Object.defineProperty(w, "innerWidth", { value: width, configurable: true });
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_fake_secret", "do-not-leak-1234");
      Object.defineProperty(w.navigator, "clipboard", { value: { writeText: (t) => { copied = t; return Promise.resolve(); } }, configurable: true });
      w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      if (breakNav) w.document.addEventListener("DOMContentLoaded", () => { w.gmBootErrors.push("TypeError: x is undefined @1:2"); w.setInterval(() => { const n = w.document.getElementById("gmNav"); if (n) n.remove(); }, 20); });
    } });
  return { d, copied: () => copied };
}
const healthy = boot(412, false);
const broken = boot(412, true);
setTimeout(() => {
  ok(!healthy.d.window.document.getElementById("gmBootFail"), "a healthy start on a phone shows no failure card");
  const doc = broken.d.window.document, card = doc.getElementById("gmBootFail");
  ok(!!card, "a phone start with no bottom bar shows the failure card");
  if (card) {
    ok(/did not finish starting/.test(card.textContent) && /Your data is safe/.test(card.textContent), "it says what happened, calmly");
    ok(!!doc.getElementById("gmBootReload") && !!doc.getElementById("gmBootCopy"), "it offers Reload and Copy details");
    doc.getElementById("gmBootCopy").click();
  }
  setTimeout(() => {
    const t = broken.copied() || "";
    ok(/TypeError: x is undefined/.test(t), "the copied details carry the start-up error");
    ok(/gm_fake_secret/.test(t) && !/do-not-leak-1234/.test(t), "the details name stored keys but never their values");
    console.log("test330 boot guard: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  }, 300);
}, 3500);
