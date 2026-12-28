// test_quiet_screen (owner 2026-12-29: "Both the screens are blinking automatically"): a phone left alone neither saves nor draws itself again. The page's
// own heartbeat went up as if it were the person's data, and each round's notes began the next one: a save and a redraw every two seconds. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = { payload: {}, meta: {}, n: 0, puts: 0, gets: 0 };
function open(at, seed) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: at, virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.WebSocket = function () { throw new Error("none"); }; w.HTMLCanvasElement.prototype.getContext = () => null;
    if (/home\.example/.test(at)) w.document.cookie = "sx_door=1; secure";
    w.fetch = (u, o = {}) => { if (!/\/sync\/state/.test(u)) return Promise.reject(new Error("offline"));
      const res = (s, b) => { const t = JSON.stringify(b); return Promise.resolve({ ok: s < 400, status: s, headers: { get: () => null }, json: () => Promise.resolve(JSON.parse(t)) }); };
      if (o.method !== "PUT") { srv.gets++; return srv.n ? res(200, { payload: srv.payload, meta: srv.meta, version: "v" + srv.n }) : res(404, {}); }
      srv.puts++; const b = JSON.parse(o.body); Object.keys(b.payload).forEach(k => { if (!(srv.meta[k] >= (b.meta[k] || 0)) || !(k in srv.payload)) { if (srv.payload[k] !== b.payload[k]) srv.n++; srv.payload[k] = b.payload[k]; srv.meta[k] = b.meta[k] || 1; } }); srv.n = srv.n || 1; return res(200, { version: "v" + srv.n }); };
    const L = w.localStorage; L.setItem("gm_mine_done", "true"); L.setItem("gm_quick_done", "true"); L.setItem("gm_sync_cfg", JSON.stringify({ url: at.replace(/\/$/, "") + "/sync", key: "fake", user: "fake" })); Object.keys(seed || {}).forEach(k => L.setItem(k, seed[k])); } }).window;
}
(async () => {
  // as the phone was: the machine already holds an older heartbeat, sent up by the app of yesterday
  srv.payload = { "sx-open-v1": '{"old":{"beat":1}}', sovS: "{}" }; srv.meta = { "sx-open-v1": 5, sovS: 1 }; srv.n = 1;
  const w = open("https://home.example.org/"); await sleep(6000);
  let drawn = 0; const real = w.renderAll; w.renderAll = function () { drawn++; return real.apply(this, arguments); };
  const p0 = srv.puts, g0 = srv.gets, beat = setInterval(() => w.localStorage.setItem("sx-open-v1", JSON.stringify({ a: { beat: Date.now() } })), 700);
  await sleep(14000); clearInterval(beat);
  ok("left alone for 14 seconds it saves nothing", srv.puts - p0 <= 1 && srv.gets - g0 <= 1, [srv.puts - p0, srv.gets - g0]); ok("and draws itself not once again", drawn === 0, drawn);
  ok("what a page notes about this device never leaves it", !/beat":\d{6}/.test(srv.payload["sx-open-v1"]) && ["sx-open-v1", "sx-stopped-v1", "sx_water_2d", "gm_lock"].every(k => w.gmStaysHere(k)) && !w.gmStaysHere("sovS"));
  const p1 = srv.puts; w.localStorage.setItem("gm_fake_note", "\"mine\""); await sleep(2500); ok("a real edit still goes up by itself", srv.puts > p1 && srv.payload.gm_fake_note === "\"mine\"", srv.puts - p1);
  // whatever loops one day, it is never a storm
  const g1 = srv.gets; for (let i = 0; i < 14; i++) { w.localStorage.setItem("gm_fake_loop", String(i)); await sleep(1300); } ok("something that will not settle is slowed to once a minute", srv.gets - g1 <= 9, srv.gets - g1);
  // More, open and scrolled: whatever is drawn again, it stays where the finger is (owner 2026-12-29: "it automatically went upward")
  w.gmNavMore(true); const sheet = () => w.document.querySelector("#gmMoreSheet .sh"), one = sheet(); one.scrollTop = 420; w.renderAll(); w.renderAll();
  ok("More is not touched by a redraw that changes nothing on it", sheet() === one && one.scrollTop === 420 && w.document.querySelectorAll("#gmMoreSheet").length === 1 && w.document.querySelectorAll("#gmNav").length === 1);
  const f = w.document.getElementById("gmMoreFind"); f.value = "guide"; w.localStorage.setItem("gm_simple", w.localStorage.getItem("gm_simple") === "false" ? "true" : "false"); w.renderAll();
  ok("when it did change, it keeps its place and the typed words", sheet() !== one && sheet().scrollTop === 420 && w.document.getElementById("gmMoreFind").value === "guide" && w.document.querySelectorAll("#gmMoreSheet").length === 1);
  w.gmNavMore(false); w.gmNavMore(true); ok("opened anew, it starts at the top", sheet().scrollTop === 0); w.gmNavMore(false);
  // at the front door there is nothing to connect
  w.goTab("ask"); const s = w.document.getElementById("sections"); ok("Ask at the front door asks for no address and no key", !!w.document.getElementById("askQ") && !w.document.getElementById("askKeyIn") && !w.document.getElementById("askGwIn") && !/Gateway|Set up once/.test(s.textContent));
  w.localStorage.setItem("gm_ask_gw", "\"https://old.example.net\""); ok("an address saved elsewhere changes nothing here", !/old\.example/.test(s.innerHTML));
  console.log("test_quiet_screen: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
