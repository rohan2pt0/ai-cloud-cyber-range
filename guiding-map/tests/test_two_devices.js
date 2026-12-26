// test_two_devices: two real copies of the app and a server that keeps the newest value of each key (as apps/estate-sync does). The owner uses a phone,
// an iPad and a laptop: an edit made on one must never erase an edit made on another (2026-12-26). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 260) : "")); } };
const html = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = { payload: {}, meta: {}, puts: 0, late: 0, old: false, n: 0, refused: 0 }, ver = () => Object.keys(srv.payload).length ? "v" + srv.n : "";   // old: an estate not updated yet, which names no version and says "saved" to every save
function device(name) {
  const net = { on: true, edits: 0 }, dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => true; w.WebSocket = function () { throw new Error("none"); }; w.HTMLCanvasElement.prototype.getContext = () => null; Object.defineProperty(w.navigator, "onLine", { get: () => net.on });
    w.fetch = (u, o = {}) => { if (!net.on || !/fake-sync/.test(u)) return Promise.reject(new Error("offline")); if (net.drop && Math.random() < net.drop) return Promise.reject(new Error("dropped")); const res = (s, b0) => { const b = JSON.parse(JSON.stringify(b0)); return sleep(srv.late ? Math.random() * srv.late : 0).then(() => { if (net.drop && Math.random() < net.drop) throw new Error("answer lost"); }).then(() => ({ ok: s < 300, status: s, headers: { get: () => null }, json: () => Promise.resolve(b) })); }; if (o.method === "HEAD") return res(200, {}); if (o.method !== "PUT") return Object.keys(srv.payload).length ? res(200, { payload: srv.payload, meta: srv.meta, version: srv.old ? undefined : ver() }) : res(404, {}); const b = JSON.parse(o.body); if (!srv.old && typeof b.seen === "string" && b.seen !== ver()) { srv.refused++; return res(409, {}); } srv.puts++; srv.n++; for (const k of Object.keys(b.payload)) if (!(k in srv.meta) || (b.meta[k] || 0) > srv.meta[k]) { srv.payload[k] = b.payload[k]; srv.meta[k] = b.meta[k] || 0; } return res(200, srv.old ? {} : { version: ver() }); };
    const L = w.localStorage; L.setItem("gm_mine_done", "true"); L.setItem("gm_sync_cfg", JSON.stringify({ url: "https://fake-sync.test/sync", key: "fake", user: "fake" })); } });
  const w = dom.window; return { w, net, sync: async () => { w.gmSyncInit(true); await sleep(60); }, habits: () => w.todayChecks().slice().sort().join(), dom };
}
(async () => {
  const A = device("phone"), B = device("tablet"); await sleep(1500); A.w.tgHabit(3); await sleep(5); await A.sync(); await B.sync(); await A.sync();
  ok("they start the same", A.habits() === B.habits() && A.habits() === "rd", [A.habits(), B.habits()]);
  // ── both offline, both used, then both back
  A.net.on = B.net.on = false; A.w.tgHabit(0); await sleep(5); B.w.tgHabit(1); B.w.S.okrs.push({ id: "fake-goal", o: "Fake goal", krs: [] }); B.w.store("sovS", B.w.S); await sleep(5);
  A.net.on = B.net.on = true; await A.sync(); await B.sync(); await A.sync(); await B.sync();
  ok("a tick on the phone and a tick on the tablet both live", A.habits() === "ex,rd,sl", A.habits()); ok("on both devices", B.habits() === "ex,rd,sl", B.habits()); ok("and the goal made on the tablet too", A.w.S.okrs.some(o => o.id === "fake-goal") && B.w.S.okrs.some(o => o.id === "fake-goal"));
  // ── an un-tick stays un-ticked: a merge must not bring back what a person took away
  A.net.on = B.net.on = false; A.w.tgHabit(3); await sleep(5); B.w.tgHabit(2); await sleep(5); A.net.on = B.net.on = true; await B.sync(); await A.sync(); await B.sync();
  ok("what one device removed stays removed", A.habits() === "ex,mf,sl" && B.habits() === "ex,mf,sl", [A.habits(), B.habits()]);
  // ── an idle device never wins by being redrawn
  A.w.tgHabit(4); await sleep(5); await A.sync(); await sleep(10); B.w.renderAll(); B.w.goTab("money"); B.w.goTab("today"); B.w.store("sovS", B.w.S); await B.sync(); await A.sync();
  ok("a device that only looked does not undo the other's edit", A.habits() === "ex,fm,mf,sl" && B.habits() === "ex,fm,mf,sl", [A.habits(), B.habits()]);
  // ── a save goes up without wiping what arrived meanwhile
  B.w.tgHabit(3); await sleep(5); await B.sync(); const n0 = srv.puts; A.w.tgHabit(0); for (let i = 0; i < 100 && srv.puts === n0; i++) await sleep(50); await sleep(30); await B.sync(); await A.sync(); await B.sync(); ok("a save by itself keeps the other device's newer edit", A.habits() === "fm,mf,rd,sl" && B.habits() === "fm,mf,rd,sl", [A.habits(), B.habits()]);
  // ── the last agreed copy holds no secret, and leaves the device in no way: not in a file, not in a sync, not in an undo
  A.net.on = false; A.w.localStorage.setItem("gm_bk_escrow", "FAKE-PHRASE"); A.w.localStorage.setItem("gm_bk_escrow", "FAKE-PHRASE-2"); A.w.localStorage.setItem("gm_fake_note", "one"); A.w.localStorage.setItem("gm_fake_note", "two"); const base = JSON.parse(A.w.localStorage.getItem("gm_sync_base")); ok("a phrase is never copied aside", "gm_fake_note" in base && !Object.keys(base).some(k => /^gm_(bk_|lock|ms_|sync|private_)/.test(k)), Object.keys(base));
  A.w.gmSnap("fake"); ok("nor is it in the undo", !("gm_sync_base" in JSON.parse(A.w.localStorage.getItem("gm_undo")).data)); A.w.localStorage.removeItem("gm_bk_escrow"); A.net.on = true; await A.sync(); await B.sync(); ok("nor is it sent", !("gm_sync_base" in srv.payload) && B.w.localStorage.getItem("gm_fake_note") === "two");
  // ── an undo after a sync is a new edit, not something the server takes back
  A.w.gmSnap("before a tick"); A.w.tgHabit(1); await sleep(5); await A.sync(); const h1 = A.habits(); A.w.gmUndo(); await sleep(30); await A.sync(); await B.sync(); await A.sync(); ok("an undo stays undone on both", A.habits() !== h1 && A.habits() === B.habits(), [h1, A.habits(), B.habits()]);
  // ── they settle: with nothing new to say, nothing changes and nothing is sent round for ever
  const s0 = JSON.stringify(srv.payload.sovS); for (let i = 0; i < 4; i++) { await A.sync(); await B.sync(); } ok("they agree and stay agreed", JSON.stringify(srv.payload.sovS) === s0 && A.w.localStorage.getItem("sovS") === B.w.localStorage.getItem("sovS"));
  // ── both read, then both save: the second to save must not write over the first, nor be told "saved" and then forget its own work
  const goal = (d, id) => { d.w.S.okrs.push({ id, o: "Fake " + id, krs: [] }); d.w.store("sovS", d.w.S); }, has = (d, id) => d.w.S.okrs.some(o => o.id === id);
  for (const old of [false, true]) { srv.old = old; const n = srv.refused, x = old ? "old" : "new"; goal(A, "a-" + x); await sleep(5); goal(B, "b-" + x); await sleep(5);
    if (old) { await B.sync(); const g = A.w.fetch; A.w.fetch = (u, o = {}) => o.method === "PUT" ? Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, json: () => Promise.resolve({}) }) : g(u, o); await A.sync(); A.w.fetch = g; } else { let read = 0, both; const gate = new Promise(r => { both = r; }), g = [A, B].map(d => d.w.fetch); [A, B].forEach((d, i) => { let mine = false; d.w.fetch = (u, o = {}) => o.method || mine ? g[i](u, o) : (mine = true, g[i](u, o).then(async r => { if (++read === 2) both(); await gate; return r; })); }); A.w.gmSyncInit(true); B.w.gmSyncInit(true); await sleep(150); [A, B].forEach((d, i) => { d.w.fetch = g[i]; }); }
    for (let i = 0; i < 2; i++) { await A.sync(); await B.sync(); }
    ok("saved in the same moment, both goals live (" + x + " estate)", [A, B].every(d => has(d, "a-" + x) && has(d, "b-" + x)), [A, B].map(d => d.w.S.okrs.map(o => o.id))); if (!old) ok("because the late save was refused and tried again", srv.refused > n); }
  srv.old = false;
  // ── a copy that cannot be read is never written over
  { const g = A.w.fetch, p0 = srv.puts; A.w.fetch = (u, o = {}) => !o.method ? Promise.resolve({ ok: false, status: 500, headers: { get: () => null }, json: () => Promise.resolve({}) }) : g(u, o); await A.sync(); ok("the estate cannot be read: nothing is saved over it", srv.puts === p0); A.w.fetch = g; await A.sync(); }
  // ── a soak: three devices, random edits, slow answers, requests and answers lost on the way (also after the server had already saved)
  const D = [A, B, device("laptop")]; await sleep(1500); await D[2].sync(); srv.late = 25; D.forEach(d => { d.net.drop = 0.25; }); const made = [];
  for (let i = 0; i < 90; i++) { const d = D[Math.floor(Math.random() * 3)], x = Math.random(); if (x < 0.5) { const id = "g" + i; made.push(id); d.w.S.okrs.push({ id, o: "Fake " + id, krs: [] }); d.w.store("sovS", d.w.S); } else if (x < 0.8) d.w.gmSyncInit(true); else d.net.on = !d.net.on; await sleep(Math.random() * 12); }
  D.forEach(d => { d.net.on = true; d.net.drop = 0; }); srv.late = 0; await sleep(80); for (let i = 0; i < 4; i++) for (const d of D) await d.sync();
  const ids = d => (d.w.S.okrs || []).map(o => o.id), lost = D.map(d => made.filter(m => !ids(d).includes(m))); ok("soak: every goal made anywhere is on every device (" + made.length + ")", lost.every(l => !l.length), lost); ok("soak: none is there twice", D.every(d => new Set(ids(d)).size === ids(d).length)); ok("soak: the three agree", new Set(D.map(d => d.w.localStorage.getItem("sovS"))).size === 1);
  console.log("test_two_devices: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
