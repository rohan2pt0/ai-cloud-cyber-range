// Nobody types a gateway address (owner 2026-12-28: "have this added automatically, it can be a VPS node or a laptop or any other node"). On the
// public copy, a machine this device knows is used by Ask by itself; on the machine, one tap hands every machine it knows over. Made-up names only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const html = fs.readFileSync(path.join(D, "index.html"), "utf8"), KEY = ["securax", "door", "v1"].join("-"), wait = ms => new Promise(r => setTimeout(r, ms));
const LIST = JSON.stringify([{ name: "server-1", url: "https://server-1.tail0000.ts.net/", role: "primary" }, { name: "laptop", url: "https://laptop.tail0000.ts.net/", role: "primary" }]);
const boot = (list, name, fetchImpl) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://site.example/app/", beforeParse(w) {
  w.localStorage.setItem("sovP", JSON.stringify({ name: name || "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 1, net: 1, exp: 1, kids: [], loans: [], example: false }));
  w.localStorage.setItem("gm_mine_done", "true"); if (list) w.localStorage.setItem(KEY, list);
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.alert = () => {}; w.fetch = fetchImpl || (() => Promise.reject(new Error("offline"))); } }).window;
const seen = (w, id) => { const e = w.document.getElementById(id); return !!e && e.style.display !== "none"; };
(async () => {
  const w = boot(LIST), none = boot(null, "My"); await wait(1200); w.goTab("ask"); none.goTab("ask"); await wait(300);
  const mine = w.document.getElementById("askMine");
  ok("every machine this device knows is there by itself", /Connected by itself/.test(mine.textContent) && /server-1/.test(mine.textContent) && /laptop/.test(mine.textContent), mine.textContent);
  ok("the address box waits, folded, for the rare hand", !w.document.getElementById("askGwIn").closest("details:not(#askConn)").open);
  ok("the question box and Send are ready", seen(w, "askQ") && seen(w, "askBtn") && !seen(w, "askOff"));
  ok("the line says where the question goes", /your own AI on server-1/.test(w.document.getElementById("askStatus").textContent), w.document.getElementById("askStatus").textContent);
  let went = ""; w.gmLeave = u => { went = u; }; w.document.getElementById("askQ").value = "What is due & when?"; w.gmAsk();
  ok("Send opens your own AI with the question in it", went === "https://server-1.tail0000.ts.net:10000/?q=" + encodeURIComponent("What is due & when?"), went);
  ok("with no machine it says how one arrives, and asks for no address", /No machine on this device yet/.test(none.document.getElementById("askMine").textContent) && seen(none, "askOff"));
  none.document.getElementById("askQ").value = "half typed"; none.localStorage.setItem(KEY, LIST); none.dispatchEvent(new none.StorageEvent("storage", { key: KEY })); await wait(200);
  ok("one that arrives meanwhile shows at once, and the typed words stay", /server-1/.test(none.document.getElementById("askMine").textContent) && none.document.getElementById("askQ").value === "half typed" && seen(none, "askBtn"));
  ok("a name of 'My' never makes 'My's SecuRAX'", none.document.getElementById("d_name").textContent === "My SecuRAX", none.document.getElementById("d_name").textContent);

  // the first machine is down and the second answers: Ask uses the machine that is up
  const reply = (b) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(b) });
  const upFetch = (u) => {
    u = String(u);
    if (u.indexOf("https://laptop.tail0000.ts.net/_door.json?") === 0) return reply({ ok: true, service: "securax-command-center" });
    if (u.indexOf("https://laptop.tail0000.ts.net/_machines.json") === 0) return reply({ v: 1, machines: [] });
    if (u.indexOf("https://laptop.tail0000.ts.net/_health.json") === 0) return reply({ v: 1, overall: "green", at: Math.floor(Date.now() / 1000), say: "Fine", rows: [] });
    return Promise.reject(new Error("offline"));
  };
  const up = boot(LIST, "Up", upFetch); await wait(1200); up.goTab("ask"); await wait(500);
  ok("the finder ships with the Life OS", typeof up.SXMachines === "object" && typeof up.SXMachines.find === "function");
  ok("Ask chooses the machine that is up, not the first in the list", /your own AI on laptop/.test(up.document.getElementById("askStatus").textContent), up.document.getElementById("askStatus").textContent);
  let wentUp = ""; up.gmLeave = u => { wentUp = u; }; up.document.getElementById("askQ").value = "Which one?"; up.gmAsk();
  ok("Send opens that up machine", wentUp === "https://laptop.tail0000.ts.net:10000/?q=" + encodeURIComponent("Which one?"), wentUp);

  // the machine's own All apps page
  const L = require("../command/door-logic.js"), hub = (site, machines) => { const h = new JSDOM(fs.readFileSync(path.join(D, "hub.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://server-1.tail0000.ts.net/hub.html", beforeParse(x) {
    x.TextEncoder = TextEncoder; x.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} }); x.setInterval = () => 0;
    x.fetch = u => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(/_machines/.test(u) ? { v: 1, site, machines } : {}), text: () => Promise.resolve("") }); } }).window; return h; };
  const h = hub("https://site.example/", [{ name: "laptop", url: "https://laptop.tail0000.ts.net/", role: "primary" }]), bad = hub("javascript:alert(1)//", []); await wait(300);
  const go = h.document.getElementById("connectGo").href, list = L.parseSetup(new URL(go).hash);
  ok("one tap carries this machine and the others it knows", !h.document.getElementById("connect").hidden && go.startsWith("https://site.example/command/#n=") && list && list.map(x => x.name).join() === "server-1,laptop", go);
  ok("an address that is not a plain https site is never offered", bad.document.getElementById("connect").hidden);
  console.log("test_ask_finds_your_machine: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
