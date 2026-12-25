// Every save passes the app's one hook (it stamps the change for sync, and warns when the device is out of storage), in every
// browser. Assigning localStorage.setItem only stores a key named "setItem" in some of them, so sync stopped without a word
// there, and Chrome kept a stray entry (2026-12-24). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = [];
const ok = (n, c, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const HTML = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let full = false; const alerts = [];
  const dom = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const P0 = w.Storage.prototype.setItem;
      w.Storage.prototype.setItem = function (k, v) { if (full && k === "zz_big") throw new Error("QuotaExceededError"); return P0.call(this, k, v); };
      w.localStorage.setItem("setItem", "function (k, v) {}");           // what the old way left on some devices
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
      w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
      w.alert = (m) => alerts.push(String(m)); w.confirm = () => false; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
  const w = dom.window, ls = w.localStorage;
  for (let i = 0; i < 200 && typeof w.goTab !== "function"; i++) await sleep(30);
  await sleep(300);
  const meta = () => JSON.parse(ls.getItem("gm_meta") || "{}");
  ls.setItem("zz_probe", "1");
  ok("a save is kept", ls.getItem("zz_probe") === "1");
  ok("a save is stamped for sync", meta().zz_probe > 0, JSON.stringify(meta()).slice(0, 120));
  ok("no stray setItem entry, and an old one is cleared", !Object.keys(ls).includes("setItem") && ls.getItem("setItem") === null);
  w.sessionStorage.setItem("zz_session", "1");
  ok("the tab's own session store is left alone", w.sessionStorage.getItem("zz_session") === "1" && !("zz_session" in meta()) && ls.getItem("zz_session") === null);
  full = true; let threw = false; try { ls.setItem("zz_big", "x"); } catch (e) { threw = true; }
  ok("out of storage: the person is told the change was not saved", threw && alerts.some((a) => /NOT saved/.test(a)), alerts.join("|"));
  ok("a failed save is not stamped", !("zz_big" in meta()));
  bad.forEach((b) => console.log("  ✗ " + b));
  console.log("test_save_hook: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
