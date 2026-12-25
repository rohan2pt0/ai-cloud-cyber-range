// test_open_from_device (owner 2026-12-25: the icon screen stayed for one to two seconds): opening the app never waits long for the network.
// The network has a quarter of a second, then the copy on the device opens; the late answer is kept for the next open. A run-out sign-in is
// answered by the network only. An update never reloads the app while the person is looking at it.
const fs = require("fs"), path = require("path"), vm = require("vm");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const page = (t, o) => { const r = new Response(t, { status: 200 }); Object.defineProperty(r, "type", { value: "basic" }); if (o) { Object.defineProperty(r, "redirected", { value: true }); Object.defineProperty(r, "url", { value: o }); } return r; };
function worker(net, kept) {
  const on = {}, put = [], cache = { put: (k, v) => { put.push(v); return Promise.resolve(); }, match: () => Promise.resolve(kept ? page(kept) : undefined) };
  const self = { location: new URL("https://h.example/app/sw.js?b=t"), addEventListener: (n, f) => { on[n] = f; }, clients: { matchAll: () => Promise.resolve([]), claim: () => Promise.resolve() }, skipWaiting: () => Promise.resolve() };
  class Q extends Request { constructor(u, o) { super(typeof u === "string" ? new URL(u, self.location).href : u.url, o); } }
  vm.runInNewContext(src, { self, location: self.location, URL, Request: Q, Response, Headers, Promise, console, setTimeout, fetch: net,
    caches: { open: () => Promise.resolve(cache), keys: () => Promise.resolve([]), match: () => cache.match(), delete: () => Promise.resolve(true) } });
  return { put, go: async () => { let a; const t = Date.now(); on.fetch({ request: { url: "https://h.example/app/", method: "GET", mode: "navigate", headers: new Headers() }, respondWith: (p) => { a = p; }, waitUntil: () => {} }); const r = await a; return { r, text: await r.clone().text(), ms: Date.now() - t }; } };
}
(async () => {
  let w = worker(() => wait(1200).then(() => page("NEW")), "KEPT"), a = await w.go();
  ok("a slow network does not hold the app back", a.text === "KEPT" && a.ms < 600, a.text + " " + a.ms);
  await wait(1200); ok("its answer is kept for the next open", w.put.length === 1);
  a = await worker(() => Promise.resolve(page("NEW")), "KEPT").go(); ok("a quick network still gives the newest page", a.text === "NEW", a.text);
  a = await worker(() => Promise.reject(new Error("offline")), "KEPT").go(); ok("offline opens at once", a.text === "KEPT" && a.ms < 200, a.ms);
  a = await worker(() => wait(400).then(() => page("FIRST")), null).go(); ok("the first ever visit waits for the page", a.text === "FIRST");
  const out = worker(() => Promise.resolve(page("", "https://t.cloudflareaccess.com/login")), "KEPT"); a = await out.go(); ok("a run-out sign-in is never hidden by the kept copy", a.r.status === 401, a.r.status);
  a = await out.go(); ok("and stays with the network until it is renewed", a.r.status === 401, a.r.status);
  const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), i = ops.indexOf('addEventListener("controllerchange"'), up = ops.slice(i, i + 900);
  ok("an update waits until the person looks away and nothing is half typed", /document\.hidden && !busy\(\)\) window\.location\.reload\(\)/.test(up) && /visibilitychange/.test(up) && (up.match(/reload\(\)/g) || []).length === 1);
  // a network that changes while the app first opens must not leave it without its offline part (found 2026-12-25)
  { const k = ops.indexOf("var _swAsk = function"), code = ops.slice(k, ops.indexOf("_swAsk(0);", k) + 10);
    const run = async (fails) => { let asked = 0; const waits = []; vm.runInNewContext(code, { gmBuild: Promise.resolve({ commit: "t" }), encodeURIComponent, Math, setTimeout: (f, ms) => { waits.push(ms); setTimeout(f, 0); },
      navigator: { serviceWorker: { register: () => { asked++; return asked <= fails ? Promise.reject(new Error("network changed")) : Promise.resolve({ update() {} }); } } } }); await wait(60); return { asked, waits }; };
    const twice = await run(2), never = await run(99), once = await run(0);
    ok("the offline part is asked for again when the network fails", twice.asked === 3 && twice.waits.join() === "2000,4000", JSON.stringify(twice));
    ok("a few times, each later than the last, never for ever", never.asked === 5 && never.waits.join() === "2000,4000,8000,16000", JSON.stringify(never));
    ok("and once is enough when it works", once.asked === 1 && !once.waits.length); }
  console.log("test_open_from_device: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch((x) => { console.log("crashed: " + (x && x.stack || x)); process.exit(1); });
