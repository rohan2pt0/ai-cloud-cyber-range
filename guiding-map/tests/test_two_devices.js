// test_two_devices: two real copies of the app and a server that keeps the newest value of each key (as apps/estate-sync does). The owner uses a phone,
// an iPad and a laptop: an edit made on one must never erase an edit made on another (2026-12-26). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 260) : "")); } };
const html = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = { payload: {}, meta: {}, puts: 0 };
function device(name) {
  const net = { on: true, edits: 0 }, dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => true; w.WebSocket = function () { throw new Error("none"); }; w.HTMLCanvasElement.prototype.getContext = () => null; Object.defineProperty(w.navigator, "onLine", { get: () => net.on });
    w.fetch = (u, o = {}) => { if (!net.on || !/fake-sync/.test(u)) return Promise.reject(new Error("offline")); const res = (s, b) => Promise.resolve({ ok: s < 300, status: s, headers: { get: () => null }, json: () => Promise.resolve(JSON.parse(JSON.stringify(b))) }); if (o.method === "HEAD") return res(200, {}); if (o.method !== "PUT") return Object.keys(srv.payload).length ? res(200, srv) : res(404, {}); srv.puts++; const b = JSON.parse(o.body); for (const k of Object.keys(b.payload)) if (!(k in srv.meta) || (b.meta[k] || 0) > srv.meta[k]) { srv.payload[k] = b.payload[k]; srv.meta[k] = b.meta[k] || 0; } return res(200, {}); };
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
  B.w.tgHabit(3); await sleep(5); await B.sync(); A.w.tgHabit(0); await sleep(1400); await B.sync(); await A.sync(); ok("a save by itself keeps the other device's newer edit", A.habits() === "fm,mf,rd,sl" && B.habits() === "fm,mf,rd,sl", [A.habits(), B.habits()]);
  // ── they settle: with nothing new to say, nothing changes and nothing is sent round for ever
  const s0 = JSON.stringify(srv.payload.sovS); for (let i = 0; i < 4; i++) { await A.sync(); await B.sync(); } ok("they agree and stay agreed", JSON.stringify(srv.payload.sovS) === s0 && A.w.localStorage.getItem("sovS") === B.w.localStorage.getItem("sovS"));
  console.log("test_two_devices: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
