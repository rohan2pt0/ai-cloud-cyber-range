// test_alerts_in_reach (owner 2026-12-28): a server that is in trouble can only tell a phone that allowed it. The offer stands in the Menu of a paired device,
// one tap, and is gone once it is on. Until then it sat three folds deep and no phone had ever allowed it. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(o) {
  const calls = [], sub = { endpoint: "https://fcm.googleapis.com/fake", toJSON() { return { endpoint: this.endpoint, keys: {} }; } };
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://site.example.test/app/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    for (const [k, v] of Object.entries({ gm_mine_done: true, gm_intro_seen: true, ...o.store })) w.localStorage.setItem(k, JSON.stringify(v));
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.WebSocket = function () { throw new Error("none"); };
    if (o.push) { w.PushManager = function () {}; w.Notification = { requestPermission: () => Promise.resolve("granted") }; w.navigator.serviceWorker = { ready: Promise.resolve({ pushManager: { subscribe: () => Promise.resolve(sub) } }), addEventListener() {}, register: () => Promise.resolve({ update() {} }) }; }
    w.fetch = (u, x) => { calls.push([String(u), x || {}]); return /push/.test(u) ? Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ key: "BA" }) }) : Promise.reject(new Error("offline")); }; } }).window;
  await sleep(1500); w.gmMenu(); await sleep(100); const row = () => [...w.document.querySelectorAll(".sx-row")].find(r => /Allow alerts on this device/.test(r.textContent)); return { w, calls, row };
}
(async () => {
  const PAIR = { gm_sync_cfg: { url: "https://server-1.tail0000.ts.net/sync", key: "fake", user: "me" } };
  const [a, b, c, d] = await Promise.all([open({ push: 1, store: PAIR }), open({ push: 1, store: {} }), open({ store: PAIR }), open({ push: 1, store: { ...PAIR, gm_push_on: true } })]);
  ok("a paired device is offered it in the Menu", !!a.row()); ok("not one with no machine to hear from", !b.row()); ok("nor one that cannot", !c.row()); ok("nor one that has it", !d.row());
  a.row().click(); await sleep(150); const s = a.calls.filter(x => /\/push\/subscribe/.test(x[0]));
  ok("one tap turns it on, with the device's own key", s.length === 1 && s[0][1].method === "POST" && /fake/.test(JSON.stringify(s[0][1].headers)) && a.w.localStorage.getItem("gm_push_on") === "true", JSON.stringify(s));
  a.w.gmMenu(); await sleep(100); ok("and the offer is gone", !a.row());
  console.log("test_alerts_in_reach: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
