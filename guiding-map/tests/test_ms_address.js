// The calendar kept asking for a sign-in that could never work: Microsoft did not know the address (owner 2026-12-29; queue calendar-sign-in-nag).
// The app asks only where this device was signed in, notices a trip that never came back, and then stops asking and says what to do. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + d))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const boot = (pre, url) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: url || "https://own.example/", beforeParse(w) {
  const s = Object.assign({ gm_mine_done: true, gm_ms_cfg: { id: "fake-app-id-one" } }, pre); Object.keys(s).forEach(k => s[k] === null || w.localStorage.setItem(k, JSON.stringify(s[k])));
  w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; } });
const today = d => { d.window.goTab("today"); d.window.renderAll(); return [...d.window.document.querySelectorAll("button,.gm-ms-again,.gm-t2-cal,.info")].map(x => x.textContent).join(" | "); };
const old = { at: Date.now() - 3 * 864e5, events: [{ s: "Fake dentist", t: "all day", allDay: 1 }], tasks: [] }, stale = { access_token: "a", refresh_token: "r", expires_at: 1, stale: 1 };
const other = boot({ gm_ms_cfg: null, gm_ms_cache: old, gm_ms_needs_signin: true }), was = boot({ gm_ms_tok: stale, gm_ms_needs_signin: true }), lost = boot({ gm_ms_tok: stale, gm_ms_needs_signin: true, gm_ms_cache: old, "sx-ms-went": Date.now() }),
  back = boot({ gm_ms_tok: stale, "sx-ms-went": Date.now() }, "https://own.example/?error=login_required");
setTimeout(() => {
  ok("a sign-in that ended on another device is no reason to ask here", !/sign in once more/.test(today(other)));
  ok("where this device was signed in, it still asks", /Sign in again/.test(today(was)));
  ok("…and says how to be asked less often", /asks you to sign in once more\. Choose Yes when it offers to keep you signed in/.test(html));
  const t = today(lost), w = lost.window;
  ok("a trip that never came back is noticed", JSON.parse(w.localStorage.getItem("sx-ms-lost")) === 1 && !w.localStorage.getItem("sx-ms-went"));
  ok("…and Today stops asking", !/Sign in again|sign in once more/.test(t));
  ok("…and no quiet trip is started", w.gmMsSilent(true) === false);
  w.gmMsConnect(); const d = (w.document.getElementById("gmOverlay") || w.document.body).textContent;
  ok("…and a tap says what happened, what is safe and what to do", /did not send you back/.test(d) && /Nothing here is lost/.test(d) && d.includes("https://own.example/"), d.slice(0, 200));
  ok("…and may be tried again", !!w.document.querySelector('[data-gm="gmMsAnyway"]') && typeof w.gmMsAnyway === "function");
  ok("an answer from Microsoft, even a no, means it knows the address", back.window.localStorage.getItem("sx-ms-ok") === "true" && !back.window.localStorage.getItem("sx-ms-lost"));
  ok("what this device noticed stays on it", w.gmStaysHere("sx-ms-lost") && w.gmStaysHere("sx-ms-ok"));
  console.log("test_ms_address: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 2500);
