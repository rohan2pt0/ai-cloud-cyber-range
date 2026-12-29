// test_new_device_joins: a phone holds a person's whole life; a tablet joins the same machine (owner 2026-12-28). Whichever joins first, the phone's
// data must win, the tablet's worked example must never be sent, and nothing real on either side may be lost. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const HOST = "https://server-1.tail0000.ts.net", b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const machine = () => ({ payload: {}, meta: {}, puts: [], n: 0 });
async function device(srv, o = {}) {
  const seen = { asked: [], reloads: 0, confirms: [] };
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: (o.at || "https://site.example.test/app/") + (o.hash || ""), virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = t => { seen.confirms.push(t); return o.no ? false : true; }; w.WebSocket = function () { throw new Error("none"); }; w.HTMLCanvasElement.prototype.getContext = () => null;
    if (o.denied) Object.defineProperty(w.navigator, "permissions", { value: { query: () => Promise.resolve({ state: "denied" }) } });
    w.fetch = (u, x = {}) => { u = String(u); const res = (s, b) => Promise.resolve({ ok: s < 300, status: s, headers: { get: () => null }, json: () => Promise.resolve(JSON.parse(JSON.stringify(b))) });
      if (u === "/keys") { seen.asked.push(x); return o.owner ? res(200, { key: "fake", user: "me" }) : res(403, {}); }
      if (o.denied || !u.startsWith(HOST + "/sync")) return Promise.reject(new Error("offline")); if (x.method === "HEAD") return res(200, {});
      if (x.method !== "PUT") return Object.keys(srv.payload).length ? res(200, { payload: srv.payload, meta: srv.meta, version: "v" + srv.n }) : res(404, {});
      const b = JSON.parse(x.body); srv.puts.push(b.payload); srv.n++; for (const k of Object.keys(b.payload)) if (!(k in srv.meta) || (b.meta[k] || 0) > srv.meta[k]) { srv.payload[k] = b.payload[k]; srv.meta[k] = b.meta[k] || 0; } return res(200, { version: "v" + srv.n }); };
    const L = w.localStorage; for (const k of Object.keys(o.store || {})) L.setItem(k, typeof o.store[k] === "string" ? o.store[k] : JSON.stringify(o.store[k])); } });
  const w = dom.window; w.gmFreshPage = () => { seen.reloads++; }; await sleep(1300);
  return { w, seen, get: k => { try { return JSON.parse(w.localStorage.getItem(k)); } catch (e) { return w.localStorage.getItem(k); } }, sync: async () => { w.gmSyncInit(true); await sleep(80); } };
}
const DOORS = [{ name: "server-1", url: HOST + "/", role: "primary" }], LINK = "#sync=" + b64({ url: HOST + "/sync", key: "fake", user: "me", doors: DOORS }), LINK2 = "#sync=" + b64({ url: HOST + "/sync", key: "fake", user: "me" });
// a real profile: the app's own, filled in, with things only this person would have
const real = async (d, name, n) => { const w = d.w; w.P.example = false; w.P.name = name; w.store("sovP", w.P); w.S.okrs = Array.from({ length: n }, (_, i) => ({ id: name + i, o: "Fake goal " + name + i, krs: [] })); w.store("sovS", w.S); w.localStorage.setItem("gm_fake_" + name, JSON.stringify(Array.from({ length: n * 5 }, (_, i) => ({ id: i, t: name + " entry " + i })))); await sleep(20); };
const store = d => { const o = {}; for (let i = 0; i < d.w.localStorage.length; i++) { const k = d.w.localStorage.key(i); o[k] = d.w.localStorage.getItem(k); } return o; };
(async () => {
  const seed = await device(machine()); await real(seed, "phone", 12); const PHONE = store(seed);
  await Promise.all([(async () => {
  // ── the phone joins first, then an untouched tablet
  const srv = machine(); let ph = await device(srv, { store: PHONE, hash: LINK }); await ph.sync();
  ok("the phone's life reaches the machine", srv.payload.sovP && JSON.parse(srv.payload.sovP).name === "phone", Object.keys(srv.payload).length);
  ok("the link asks once before it keeps anything, and leaves the address bar", ph.seen.confirms.length === 1 && !ph.w.location.hash); ok("the machines come with the link", (ph.get("securax-door-v1") || []).some(x => x.url === HOST + "/"));
  await sleep(30); const before = srv.payload.sovS; let tb = await device(srv, { hash: LINK2 }); await tb.sync(); await sleep(1700);
  ok("the tablet has the phone's name", tb.get("sovP").name === "phone" && !tb.get("sovP").example, tb.get("sovP").name); ok("and its goals", tb.get("sovS").okrs.length === 12, tb.get("sovS").okrs.length); ok("and its records", (tb.get("gm_fake_phone") || []).length === 60);
  ok("the machines travel with sync, with no link of their own", (tb.get("securax-door-v1") || []).some(x => x.url === HOST + "/"), tb.get("securax-door-v1"));
  ok("the tablet draws itself again with them", tb.seen.reloads === 1); ok("and the machine's copy is untouched", srv.payload.sovS === before && JSON.parse(srv.payload.sovP).name === "phone");
  ok("nothing of the worked example was sent", srv.puts.every(p => !(p.sovP && JSON.parse(p.sovP).example) && !/Example \u2014 /.test(p.gm_props || ""))); ok("the join happens once", tb.get("gm_sync_joining") === null);
  // ── afterwards both are equal: an edit on the tablet reaches the phone
  const t2 = await device(srv, { store: store(tb) }); t2.w.S.okrs.push({ id: "tablet-goal", o: "Fake", krs: [] }); t2.w.store("sovS", t2.w.S); await sleep(20); await t2.sync(); await ph.sync(); ok("later edits travel both ways", ph.w.S.okrs.some(x => x.id === "tablet-goal") && ph.w.S.okrs.length === 13, ph.w.S.okrs.length);
  })(), (async () => {
  // ── the tablet joins first, while the machine is empty
  const srv = machine(); let ph, tb; tb = await device(srv, { hash: LINK }); await tb.sync(); ok("an untouched tablet sends no example to an empty machine", srv.puts.length > 0 && srv.puts.every(p => !p.sovP && !p.gm_life && !p.gm_example_fields && !p.gm_props), srv.puts.map(p => Object.keys(p))); ok("and keeps waiting", tb.get("gm_sync_joining") === 1);
  tb.w.localStorage.setItem("gm_fake_note", "made on the tablet"); await tb.sync(); ok("what a person makes there is sent at once, profile or not", srv.payload.gm_fake_note === "made on the tablet");
  await sleep(20); ph = await device(srv, { store: PHONE, hash: LINK }); await ph.sync(); await tb.sync(); await sleep(500); ok("then takes the phone's life when it comes", tb.get("sovP").name === "phone" && tb.get("sovS").okrs.length >= 12); ok("and what was made on the tablet is on both", ph.get("gm_fake_note") === "made on the tablet" && tb.get("gm_fake_note") === "made on the tablet"); ok("with no example left anywhere", !/Example \u2014 /.test((srv.payload.gm_props || "") + (tb.w.localStorage.getItem("gm_props") || "")), tb.get("gm_props")); await sleep(1100);
  })(), (async () => {
  // ── a tablet somebody typed a little into, newer than the phone, joins first: nothing real is lost, and the phone settles a disagreement
  const srv = machine(); let ph, tb; const s2 = await device(srv); await real(s2, "tablet", 1); tb = await device(srv, { store: store(s2), hash: LINK }); await tb.sync(); ok("a filled-in tablet does send", srv.puts.length > 0);
  ph = await device(srv, { store: PHONE, hash: LINK }); await ph.sync(); await tb.sync(); await ph.sync(); for (const [n, d] of [["phone", ph], ["tablet", tb]]) { ok("on the " + n + ": the phone's name stays", d.get("sovP").name === "phone", d.get("sovP").name); const ids = d.get("sovS").okrs.map(x => x.id); ok("on the " + n + ": every goal of both", ids.length === 13 && ids.includes("tablet0"), ids); ok("on the " + n + ": records of both", !!d.get("gm_fake_phone") && !!d.get("gm_fake_tablet")); }
  ok("the join can be undone", !!ph.get("gm_undo"));
  })(), (async () => {
  // ── on the machine's own address it needs no link and no question
  const srv = machine(); let ph, tb; ph = await device(srv, { store: PHONE, hash: LINK }); await ph.sync(); tb = await device(srv, { at: HOST + "/", owner: true }); await sleep(600); ok("the owner's tablet pairs by itself on the machine's own page", tb.get("sovP").name === "phone" && tb.seen.confirms.length === 0, tb.get("sovP") && tb.get("sovP").name);
  ok("and says it asked by itself, so it can never make anyone the owner", tb.seen.asked.length === 1 && tb.seen.asked[0].headers["X-SecuRAX-Quiet"] === "1"); let g = await device(srv, { at: HOST + "/" }); ok("anyone else gets nothing", g.get("gm_sync_cfg") === null && g.get("sovP") === null || !(g.get("sovP") || {}).name || g.get("sovP").name !== "phone"); g = await device(srv, { owner: true }); ok("the public page never asks its own host for a key", g.seen.asked.length === 0);
  // ── a "no" keeps everything as it was
  g = await device(srv, { hash: LINK, no: true }); ok("a no turns nothing on", g.get("gm_sync_cfg") === null && !g.get("gm_sync_joining"));
  })()]);
  console.log("test_new_device_joins: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
