// A host that serves clean addresses (Cloudflare Pages: /app/hub.html -> 308 -> /app/hub) must not break a page load (owner
// 2026-12-09: hub.html showed ERR_FAILED on the phone). A navigation must never be answered with a redirected response, so the
// worker hands the browser a real redirect to the final address; a same-origin clean copy may be cached; Access stays refused.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ok = (c, m) => { if (!c) { console.error("FAIL test300: " + m); process.exit(1); } };
const src = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
function load(net) {
  const on = {}, put = [];
  const cache = { put: (k, v) => { put.push(k); return Promise.resolve(); }, match: () => Promise.resolve(undefined) };
  const self = { location: new URL("https://h.example/app/sw.js?b=t"), addEventListener: (n, f) => { on[n] = f; },
    clients: { matchAll: () => Promise.resolve([]), claim: () => Promise.resolve() }, skipWaiting: () => Promise.resolve() };
  class SWRequest extends Request { constructor(u, o) { super(typeof u === "string" ? new URL(u, self.location).href : u, o); } }   // a worker resolves ./ against its own address
  const ctx = { self, location: self.location, URL, Request: SWRequest, Response, Headers, Promise, console,
    fetch: (r) => Promise.resolve(net(typeof r === "string" ? r : r.url)),
    caches: { open: () => Promise.resolve(cache), keys: () => Promise.resolve([]), match: () => Promise.resolve(undefined), delete: () => Promise.resolve(true) } };
  vm.runInNewContext(src, ctx);
  return { on, put };
}
function redirected(body, finalUrl) {
  const r = new Response(body, { status: 200, headers: { "content-type": "text/html" } });
  Object.defineProperty(r, "redirected", { value: true }); Object.defineProperty(r, "url", { value: finalUrl });
  Object.defineProperty(r, "type", { value: "basic" });
  return r;
}
(async () => {
  const w = load(() => redirected("<h1>hub</h1>", "https://h.example/app/hub"));
  let answer;
  w.on.fetch({ request: new Request("https://h.example/app/hub.html", { mode: "same-origin" }), respondWith: (p) => { answer = p; } });
  const res = await answer;
  ok(!res.redirected, "a page load is never answered with a redirected response (the browser shows ERR_FAILED)");
  ok(res.status >= 300 && res.status < 400 && res.headers.get("location") === "https://h.example/app/hub", "the browser gets a real redirect to /app/hub, got " + res.status);
  const a = load(() => redirected("login", "https://team.cloudflareaccess.com/cdn-cgi/access/login"));
  let ans2; a.on.fetch({ request: new Request("https://h.example/app/hub.html"), respondWith: (p) => { ans2 = p; } });
  ok((await ans2).status === 401, "a redirect to the Access login is still refused, never followed or cached");
  const i = load(() => redirected("<h1>hub</h1>", "https://h.example/app/hub"));
  let done; i.on.install({ waitUntil: (p) => { done = p; } }); await done;
  ok(i.put.includes("./hub.html"), "install keeps a same-origin clean copy of hub.html for offline use");
  console.log("ok test300: clean-address hosts work and Access stays refused");
})().catch((e) => { console.error("FAIL test300: " + e.message); process.exit(1); });
