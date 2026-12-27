// test_guard (owner 2026-12-27, "Aw, Snap!"): a page the browser killed is noticed, the next one opens gentler, and an ordinary goodbye never counts.
// The offline helpers never keep a second copy in memory and never delete another app's pages.
const fs = require("fs"), path = require("path"), vm = require("vm"), D = path.join(__dirname, ".."), SRC = fs.readFileSync(path.join(D, "shared/guard.js"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const store = () => { const m = {}; return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
let now = 1.8e12; const L = store();
function page(tab, url) { const h = {}, cls = new Set(), on = (n, f) => { (h[n] = h[n] || []).push(f); }; let beat = null; const d = { visibilityState: "visible", documentElement: { classList: { add: (c) => cls.add(c) } }, addEventListener: on };
  const w = { document: d, localStorage: L, sessionStorage: tab, location: { pathname: url }, addEventListener: on, setInterval: (f) => { beat = f; return 1; }, clearInterval: () => { beat = null; }, Date: { now: () => now }, Math, JSON, Object, String, Array }; w.window = w; vm.runInNewContext(SRC, w);
  return { gentle: cls.has("sx-gentle"), G: w.SXGuard, fire: (n) => (h[n] || []).forEach((f) => f()), hide: () => { d.visibilityState = "hidden"; (h.visibilitychange || []).forEach((f) => f()); }, live: (s) => { for (let i = 0; i < s; i += 10) { now += 1e4; if (beat) beat(); } } }; }
const A = store(), B = store();
let p = page(A, "/app/"); p.live(30); p.fire("pagehide"); p = page(A, "/app/hub"); ok("a page that said goodbye was not killed", !p.gentle && !p.G.stopped().length);
p.live(20); p.hide(); now += 9e6; p = page(A, "/app/"); ok("put away and closed by the phone is no crash", !p.gentle);
p.live(20); let q = page(B, "/app/"); ok("another tab, alive, is left alone", !q.gentle && !q.G.stopped().length); q.fire("pagehide");
now += 3000; p = page(A, "/app/hub"); ok("the same tab with no goodbye was killed: noted, and gentler at once", p.gentle && p.G.stopped().length === 1 && p.G.stopped()[0].page === "/app/" && p.G.stopped()[0].after === 20, p.G.stopped());
p.fire("pagehide"); now += 15 * 864e5; p = page(A, "/app/"); ok("after two quiet weeks the full look comes back", !p.gentle);
p.live(10); now += 1e8; q = page(B, "/app/"); ok("one old sign alone changes nothing: a battery can run out", !q.gentle && q.G.stopped().length === 2, q.G.stopped()); q.live(10); now += 1e8; q = page(store(), "/app/"); ok("twice does", q.gentle);
L.m["sx-open-v1"] = "[[["; L.m["sx-stopped-v1"] = "{}"; let threw = false; try { page(A, "/app/").fire("pagehide"); } catch (e) { threw = String(e); } ok("spoiled notes never stop a page", !threw, threw);
const R = (f) => fs.readFileSync(path.join(D, f), "utf8"); ok("the guard is on every page", ["index.html", "hub.html", "govern.html", "command/guard.js"].every((f) => R(f).includes("window.SXGuard = {")) && /src="guard\.js"/.test(R("command/index.html")) && /guard\.js/.test(R("command/sw.js")));
ok("gentle is in the shared look", /\.sx-gentle \*/.test(R("shared/lux.css")));
(async () => { for (const [f, own, other] of [["sw.js", "guiding-map-", "securax-door-x"], ["command/sw.js", "securax-door-", "guiding-map-securax-x"]]) {
  const h = {}, gone = []; let open = 0, most = 0; const res = (u) => ({ ok: true, type: "basic", url: "https://a.example/" + u, body: "b", clone() { throw Error("a second copy"); } });
  const put = async () => { await 0; open--; }; const ctx = { URL, Promise, setTimeout, Response: class {}, Request: class { constructor(u) { this.url = u; } }, fetch: async (u) => { open++; most = Math.max(most, open); await 0; return res(u.url || u); }, location: { href: "https://a.example/sw.js?b=new", origin: "https://a.example" }, addEventListener: (n, fn) => { h[n] = fn; }, skipWaiting: () => 1, clients: { claim: () => 1 }, caches: { open: async () => ({ put }), keys: async () => [own + "old", other, "gm-share"], delete: async (k) => gone.push(k) } }; ctx.self = ctx;
  vm.runInNewContext(R(f), ctx); let w; h.install({ waitUntil: (x) => { w = x; } }); await w; if (f === "sw.js") ok("one file at a time, no second copy", most === 1, most); h.activate({ waitUntil: (x) => { w = x; } }); await w; ok(f + " deletes only its own old copies", gone.join() === own + "old", gone); }
  console.log("test_guard: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0); })();
