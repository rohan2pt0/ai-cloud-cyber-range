// Your machines are never forgotten (owner 2026-12-27: "even after adding the VPS it keeps on removing automatically"). A window that was open
// before sees what another one added, never writes its old list over it, and a full store makes room. Only Remove takes a machine away.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, "../command");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const page = fs.readFileSync(path.join(D, "index.html"), "utf8").replace(/<script[^>]*src[^>]*><\/script>/g, ""), code = ["door-logic.js", "door.js"].map(f => fs.readFileSync(path.join(D, f), "utf8"));
const shared = {}, STORE = ["securax", "door", "v1"].join("-"); let room = Infinity;
const store = { getItem: k => (k in shared ? shared[k] : null), removeItem: k => { delete shared[k]; },
  setItem: (k, v) => { const n = Object.entries(shared).reduce((s, [a, b]) => s + (a === k ? 0 : b.length), 0) + String(v).length; if (n > room) { const e = Error("full"); e.name = "QuotaExceededError"; throw e; } shared[k] = String(v); } };
function open() {
  const w = new JSDOM(page, { runScripts: "outside-only", url: "https://site.example/command/", pretendToBeVisual: true }).window;
  Object.defineProperty(w, "localStorage", { value: store }); w.setInterval = () => 0;
  w.fetch = u => Promise.resolve({ ok: true, json: () => Promise.resolve(/_door/.test(u) ? { ok: true, service: "securax-command-center" } : /_machines/.test(u) ? { v: 1, machines: [] } : {}) });
  code.forEach(c => w.eval(c)); return w;
}
const wait = ms => new Promise(r => setTimeout(r, ms)), saved = () => (JSON.parse(shared[STORE] || "[]")).map(x => x.name).join();
const add = (w, n) => { w.document.getElementById("f-name").value = n; w.document.getElementById("f-url").value = `https://${n}.tail0000.ts.net/`; w.document.getElementById("add").dispatchEvent(new w.Event("submit", { cancelable: true })); };
const top = w => w.document.getElementById("status").textContent;
(async () => {
  const a = open(), b = open(); await wait(60); add(b, "server-1"); await wait(60);
  ok("the server is saved", saved() === "server-1", saved());
  a.dispatchEvent(new a.StorageEvent("storage", { key: STORE })); await wait(60);
  ok("a window that was open before sees it at once", /server-1 is up/.test(top(a)), top(a).slice(0, 60));
  const c = open(); await wait(60); add(b, "server-2"); await wait(40); add(c, "laptop"); await wait(60);
  ok("adding in one window never erases what another added", ["server-1", "server-2", "laptop"].every(n => saved().split(",").includes(n)), saved());
  const rm = [...a.document.querySelectorAll("#list button, #nodes button, button")].find(x => /remove/i.test(x.textContent + (x.getAttribute("aria-label") || "")));
  a.dispatchEvent(new a.StorageEvent("storage", { key: STORE })); await wait(60);
  const r2 = [...a.document.querySelectorAll("button")].find(x => /remove/i.test(x.textContent + (x.getAttribute("aria-label") || "")));
  ok("there is a Remove", !!(rm || r2)); (r2 || rm).click(); await wait(60); const left = saved();
  await a.SXMachines.find(); await b.SXMachines.find(); ok("Remove still removes, for every window", left.split(",").length === 2 && saved() === left, left + " / " + saved());
  shared.gm_undo = "x".repeat(5000); shared.sovS = "y".repeat(4000); room = Object.values(shared).reduce((s, v) => s + v.length, 0) + 20; const d = open(); await wait(60); add(d, "server-3"); await wait(60);
  ok("a full store makes room by dropping what can be made again", saved().includes("server-3") && !shared.gm_undo && shared.sovS.length === 4000, saved());
  const src = code[1]; ok("a second copy is kept and the browser is asked not to clear it", /indexedDB\.open\("sx-door"/.test(src) && /storage\.persist\(\)/.test(src));
  console.log("test_door_keeps: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
