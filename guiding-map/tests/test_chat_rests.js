// test_chat_rests (queue sovereign-fewer-parts): the separate Chat app may rest. Then no page shows a dead or red Chat: its tile is Ask, which lives in the
// app, on the machine's own page, on a phone's page and by the address alone. While Chat runs nothing changes. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const DIR = path.join(__dirname, ".."), sleep = ms => new Promise(r => setTimeout(r, ms)), read = f => fs.readFileSync(path.join(DIR, f), "utf8");
async function hub(url, chat) {
  const w = new JSDOM(read("hub.html"), { runScripts: "dangerously", pretendToBeVisual: true, url, virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.fetch = u => { const s = String(u) === "/_up/chat" ? chat : 200; return Promise.resolve({ ok: s < 300, status: s, json: () => Promise.resolve({}) }); }; } }).window;
  await sleep(600); const d = w.document, a = [...d.querySelectorAll("#apps a.card")];
  return { w, d, names: a.map(x => x.querySelector(".t").textContent.trim()), of: n => a.find(x => x.querySelector(".t").textContent.trim() === n), needs: d.getElementById("needs").textContent };
}
(async () => {
  const [ts, https, plain, on] = await Promise.all([hub("https://server-1.tail0000.ts.net/hub.html", 410), hub("https://hub.securax.localhost/hub.html", 410), hub("http://localhost:8088/hub.html", 410), hub("https://hub.securax.localhost/hub.html", 200)]);
  for (const [n, h, home] of [["a phone", ts, "https://server-1.tail0000.ts.net/"], ["a named address", https, "https://hub.securax.localhost/"], ["the machine itself", plain, "http://localhost:8088/"]]) {
    ok(n + ": Chat is replaced by Ask, in its place", h.names[1] === "Ask" && !h.names.includes("Chat"), h.names);
    ok(n + ": it opens Ask in the app and shows as running", h.of("Ask").href === home + "#ask" && /\bup\b/.test(h.of("Ask").querySelector(".dot").className), h.of("Ask") && h.of("Ask").outerHTML);
    ok(n + ": nobody is told to start Chat", !/Chat/.test(h.needs), h.needs);
  }
  ok("while Chat runs, it is Chat", on.names[1] === "Chat" && on.of("Chat").href === "https://chat.securax.localhost/", on.names);
  // the hosted page, on a phone: the machine that answers says what rests
  const host = async rests => {
    const w = new JSDOM(read("hub.html"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/hub.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
      w.fetch = u => { u = String(u); const m = "https://server-1.tail0000.ts.net/"; const j = u.startsWith(m + "_door.json") ? { ok: true, service: "securax-command-center" } : u === m + "_health.json" ? { v: 1, at: Date.now() / 1000, overall: "green", say: "All clear", rows: [], rests } : null;
        return Promise.resolve({ ok: !!j, status: j ? 200 : 404, json: () => Promise.resolve(j) }); }; w.localStorage.setItem("securax-door-v1", JSON.stringify([{ name: "server-1", url: "https://server-1.tail0000.ts.net/" }])); } }).window;
    await sleep(500); w.eval(read("command/door-logic.js")); w.eval(read("command/door.js")); const r = await w.SXMachines.find(); return r; };
  const r = await host(["chat"]), r0 = await host(undefined);
  ok("the finder passes on what rests, and nothing when nothing does", r.rests && r.rests[0] === "chat" && r0.rests && !r0.rests.length, JSON.stringify([r.rests, r0.rests, r.nodes]));
  ok("the phone's page turns that into Ask inside this app", /r\.rests\.indexOf\("chat"\)[^\n]*u = "index\.html#ask"/.test(read("hub.html")));
  ok("the app opens Ask at that address", /\^#ask\$\/\.test\(location\.hash\)[^\n]*goTab\("ask"\)/.test(read("ops.js")));
  console.log("test_chat_rests: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
