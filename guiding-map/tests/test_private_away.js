// A page of the private network, opened while that network is off, says so: never an old copy of the app in its place (owner 2026-12-29).
const fs = require("fs"), path = require("path"), vm = require("vm");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d ? " :: " + d : ""))); };
const on = {}, app = new Response("<h1>the app, an old copy</h1>");
const store = { match: async r => String(r && r.url || r).endsWith("./") ? app.clone() : undefined, put: async () => {}, keys: async () => [], addAll: async () => {}, delete: async () => true };
const self = { addEventListener: (n, f) => { on[n] = on[n] || f; }, location: new URL("https://home.example/sw.js?b=x"), registration: { scope: "https://home.example/" }, clients: { matchAll: async () => [], claim() {} }, skipWaiting() {} };
const ctx = { self, location: self.location, registration: self.registration, clients: self.clients, caches: { open: async () => store, match: store.match, keys: async () => [], delete: async () => true, has: async () => false }, fetch: async () => { throw new TypeError("Failed to fetch"); },
  Response, Headers, URL, Request: class { constructor(r) { Object.assign(this, { url: r.url || r, mode: r.mode, headers: new Headers() }); } }, setTimeout, clearTimeout, console, Promise, indexedDB: undefined, importScripts() {}, crypto, TextEncoder };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), ctx);
const go = async p => { let r; const w = []; on.fetch({ request: { url: "https://home.example" + p, method: "GET", mode: "navigate", headers: new Headers(), destination: "document" }, respondWith: x => { r = x; }, waitUntil: x => w.push(x) }); r = await r; return r ? { s: r.status, t: await r.text() } : null; };
(async () => {
  for (const p of ["/keysafe/", "/keys", "/watch/"]) { const r = await go(p); ok(p + " says the network is off", r && r.s === 503 && /private network is off/.test(r.t) && /Tailscale/.test(r.t) && /Nothing of yours is lost/.test(r.t), JSON.stringify(r).slice(0, 120)); }
  const r = await go("/"); ok("the app itself still opens with no network", r && /the app/.test(r.t), JSON.stringify(r).slice(0, 120));
  console.log("test_private_away: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
