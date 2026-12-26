// test_keep: the storage guard (shared/keep.js, owner 2026-12-26: "vital functionality must work despite the issues"). A browser that blocks storage
// still gets the app; a full phone gives up its own copies before a person's entry; the lock never loses one silently; and the size is foreseen.
const fs = require("fs"), path = require("path"), vm = require("vm"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 240) : "")); } };
const GM = path.join(__dirname, ".."), html = fs.readFileSync(path.join(GM, "index.html"), "utf8"), src = fs.readFileSync(path.join(GM, "shared", "keep.js"), "utf8");
const app = (before) => { const errs = [], alerts = [], { VirtualConsole } = require("jsdom"), vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); }); const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: vc, beforeParse(w) { w.scrollTo = () => {}; w.alert = m => alerts.push(m); w.fetch = () => Promise.reject(new Error("offline")); w.HTMLCanvasElement.prototype.getContext = () => null; before(w); } }); return { w: dom.window, errs, alerts }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  // ── 1. storage blocked
  const A = app(w => { for (const n of ["localStorage", "sessionStorage"]) Object.defineProperty(w, n, { configurable: true, get() { throw new w.DOMException("denied", "SecurityError"); } }); }); await sleep(1300);
  const d = A.w.document; ok("blocked: the app opens, it is not a blank page", d.getElementById("sections").textContent.length > 200, [d.getElementById("sections").textContent.length, A.errs.slice(0, 2)]);
  ok("blocked: it says so, once, and can be closed", /what you enter will be gone/.test((d.getElementById("sxKeepBar") || {}).textContent || "") && (d.querySelector("#sxKeepBar button").click(), !d.getElementById("sxKeepBar")));
  A.w.tgHabit(0); ok("blocked: it works for this visit", A.w.todayChecks().length === 1); A.w.localStorage.setItem("fake", 5); const L = A.w.localStorage;
  ok("blocked: the stand-in behaves like the real one", L.getItem("fake") === "5" && L.getItem("none") === null && L.length === Object.keys(L).length && Object.keys(L).includes("fake") && [...Array(L.length).keys()].some(i => L.key(i) === "fake") && L.key(999) === null && (L.removeItem("fake"), L.getItem("fake") === null) && L.getItem("constructor") === null);
  // ── 2. storage full
  let room = Infinity; const B = app(w => { w.localStorage.setItem("gm_mine_done", "true"); const r = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { let n = 0; for (let i = 0; i < this.length; i++) { const q = this.key(i); if (q !== k) n += (this.getItem(q) || "").length; } if (n + String(v).length > room) throw new w.DOMException("full", "QuotaExceededError"); return r.call(this, k, v); }; }); await sleep(1300);
  const ls = B.w.localStorage, size = () => { let n = 0; for (let i = 0; i < ls.length; i++) n += ls.getItem(ls.key(i)).length; return n; };
  ls.setItem("gm_undo", JSON.stringify("x".repeat(9000))); ls.setItem("gm_ms_cache", JSON.stringify("y".repeat(3000))); room = size() + 40; B.w.tgHabit(0);
  ok("full: a tick is saved, in the space of a copy the app can make again", JSON.parse(ls.getItem("sovS")).daily && B.w.todayChecks().length === 1 && /"ex"/.test(ls.getItem("sovS")) && ls.getItem("gm_undo") === null, B.alerts); ok("full: only as much as is needed goes", ls.getItem("gm_ms_cache") !== null); ok("full: and the person is not bothered", B.alerts.length === 0, B.alerts);
  ls.removeItem("gm_ms_cache"); room = size(); try { ls.setItem("gm_fake", "z".repeat(500)); } catch (e) {} try { ls.setItem("gm_fake2", "z".repeat(500)); } catch (e) {} ok("nothing spare left: it says not saved, once and not at every key", B.alerts.length === 1 && /NOT saved/.test(B.alerts[0]), B.alerts);
  // ── the guard alone
  const w = {}; vm.runInNewContext(src, { window: w, navigator: { userAgent: "" }, Proxy, Object, JSON, Math, Date }); const K = w.SXKeep, m = { gm_undo: "a", gm_ms_cache: "b", mine: "c" }, q = Object.assign(new Error("x"), { name: "QuotaExceededError" });
  let thrown = false; try { K.put(() => { throw q; }, k => { delete m[k]; }, k => k in m, "new", "v"); } catch (e) { thrown = e === q; } ok("a person's own entry is never given up for space", thrown && m.mine === "c" && !m.gm_undo && !m.gm_ms_cache);
  let other = false; const n = { gm_undo: "a" }; try { K.put(() => { throw new Error("other"); }, k => { delete n[k]; }, k => k in n, "x", "y"); } catch (e) { other = true; } ok("any other fault gives up nothing", other && n.gm_undo === "a");
  ok("the lock saves through the guard, and speaks when it cannot", /K\.put\(put, rrem/.test(fs.readFileSync(path.join(GM, "vault.js"), "utf8")) && /gmNoRoom\(\)/.test(fs.readFileSync(path.join(GM, "vault.js"), "utf8")));
  // ── 4. sizing
  const pts = r => [0, 7, 14, 21, 28].map((x, i) => ({ d: x, n: 1000000 + r * x + (i === 2 ? 900000 : 0) })), f = (r, u) => K.forecast(pts(r), u, 5200000);
  ok("foresees when it is full, and one odd week does not fool it", Math.abs(f(10000, 1280000).days - 392) < 3, f(10000, 1280000)); ok("fine, soon, act", f(1000, 1e6).level === "fine" && f(50000, 1e6).level === "soon" && f(500000, 1e6).level === "act" && f(0, 4.9e6).level === "act" && f(0, 3.8e6).level === "soon"); ok("says it is still learning with too little to go on", K.forecast([{ d: 1, n: 5 }], 5, 100).learning === true && K.forecast(pts(-500), 1e6, 5.2e6).days === null);
  ok("an iPhone holds about half", K.limit("Mozilla/5.0 (iPhone) Safari/604") === 2600000 && K.limit("Android Chrome/140 Safari/537") === 5200000);
  // ── 3. kept
  let asked = 0; const P1 = { window: { matchMedia: () => ({ matches: false }) }, navigator: { userAgent: "Chrome/140", storage: { persisted: async () => false, persist: async () => { asked++; return true; } } }, matchMedia: () => ({ matches: false }), Proxy, Object, JSON, Math, Date, Promise }; vm.runInNewContext(src, P1); P1.window.SXKeep.blocked = false; await P1.window.SXKeep.protect(); await P1.window.SXKeep.protect(); ok("the browser is asked to keep the data, once a visit", asked === 1, asked);
  P1.navigator.userAgent = "Firefox/140"; P1.window.SXKeep.asked = false; await P1.window.SXKeep.protect(); ok("no question box in a Firefox tab", asked === 1);
  console.log("test_keep: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
