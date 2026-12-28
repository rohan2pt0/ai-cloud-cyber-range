// test_move_only_from_the_machine (owner 2026-12-29): a phone at the front door was told "SecuRAX now lives at https://hub.securax.localhost", an address that
// exists only on the machine itself. The offer belongs to the old address on that machine, and nowhere else. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(url) {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url, virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.fetch = u => /estate-home\.json/.test(String(u)) ? Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ home: "https://hub.securax.localhost/" }) }) : Promise.reject(new Error("offline")); } }).window;
  for (let i = 0; i < 80 && !w.gmMoveInit; i++) await sleep(100);
  await sleep(4000); return !!w.document.getElementById("gmMoveBtn");
}
(async () => {
  const seen = [];
  for (const u of ["http://localhost:8088/", "https://door.example.test/", "https://server-1.tail0000.ts.net/", "http://192.0.2.5:8088/"]) seen.push(await open(u));
  const [old, door, tail, lan] = seen;
  ok("the old address on the machine still offers it", old);
  ok("the front door never does", !door); ok("nor the private network", !tail); ok("nor another device on the same Wi-Fi", !lan);
  console.log("test_move_only_from_the_machine: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
