// Code files open behind the real server settings (owner 2027-01-01: "He could not wake up on this device"). A browser refuses a module sent as an unknown file, so every .mjs the app loads must be called
// JavaScript by the web server (local/compose/guiding-map.conf) and, for a copy a device kept from before, by the service worker.
const fs = require("fs"), path = require("path"), vm = require("vm"), rd = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"); let pass = 0, fail = 0; const ok = (t, c, x) => { c ? pass++ : (fail++, console.log("  ✗ " + t, x === undefined ? "" : x)); };
(async () => {
  const conf = rd("../local/compose/guiding-map.conf"), server = conf.slice(conf.indexOf("\nserver {"), conf.indexOf("location / {"));
  ok("the server knows every other kind first", /include \/etc\/nginx\/mime\.types;\s+types \{ text\/javascript mjs; \}/.test(server));
  ok("no later place forgets it", (conf.match(/^\s*types \{/gm) || []).length === 1);
  const sw = rd("sw.js"), on = {}, held = new Map(); let sent = "application/octet-stream", status = 200;
  const cache = { match: async h => held.get(h) && held.get(h).clone(), put: async (h, r) => { held.set(h, r); }, addAll: async () => {}, keys: async () => [], delete: async () => true };
  const self = { addEventListener: (k, f) => { (on[k] = on[k] || []).push(f); }, location: new URL("https://app.test/sw.js"), registration: { scope: "https://app.test/" }, clients: { claim() {}, matchAll: async () => [] }, skipWaiting() {} };
  const box = vm.createContext({ self, location: self.location, clients: self.clients, registration: self.registration, caches: { open: async () => cache, keys: async () => [], match: async () => undefined, delete: async () => true }, URL, Response, Request: function (u) { this.url = u; }, Headers, fetch: async () => new Response("export const a = 1", { status, headers: sent ? { "Content-Type": sent } : {} }), setTimeout, clearTimeout, console, AbortController, crypto, TextEncoder, TextDecoder, indexedDB: undefined });
  vm.runInContext(sw, box);
  const ask = async p => { let got = null; const e = { request: { url: "https://app.test" + p, method: "GET", mode: "cors", headers: new Headers(), destination: "script" }, respondWith: r => { got = r; }, waitUntil() {} }; for (const f of on.fetch) { f(e); if (got) break; } return got && await got; };
  for (const p of ["/see/packs/vision_bundle.mjs", "/pdf/pdf.min.mjs", "/pdf/pdf.worker.min.mjs"]) { let r = await ask(p); ok(p + " is put right", r && /javascript/.test(r.headers.get("Content-Type")) && await r.text() === "export const a = 1", r && r.headers.get("Content-Type")); r = await ask(p); ok(p + " from the kept copy too", r && /javascript/.test(r.headers.get("Content-Type"))); }
  held.clear(); status = 404; const r = await ask("/see/packs/vision_bundle.mjs"); ok("a missing file stays missing", r && !r.ok);
  const used = [rd("see/see.js"), rd("presence/mirror.js"), rd("ops.js")].join("\n").match(/[\w./-]+\.mjs/g).map(f => f.split("/").pop()), known = ["vision_bundle.mjs", "pdf.min.mjs", "pdf.worker.min.mjs"];
  ok("every module the app loads is covered here", used.every(f => known.includes(f)), used.filter(f => !known.includes(f)));
  console.log("test_modules_open: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
