// All apps on your own machine stays light (owner 2026-12-28: "Aw, Snap!" on the phone). The page asked its server for the whole Life OS every
// five seconds to learn one bit, and the worker kept a copy each time: 236 MB became 349 MB in forty seconds. And a machine you added is never
// shown as gone because the browser would not let a public page check it. Made-up machines only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const read = f => fs.readFileSync(path.join(D, f), "utf8"), wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const asked = []; let clock = 0, tick = null;
  const w = new JSDOM(read("hub.html"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://server-1.tail0000.ts.net/hub.html", beforeParse(w) {
    w.eval(read("features.js")); w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
    const now = w.Date.now(); w.Date.now = () => now + clock; w.setInterval = (f, ms) => { if (ms === 5000) tick = f; return 0; };
    w.fetch = u => { asked.push(new w.URL(String(u), "https://server-1.tail0000.ts.net/hub.html").pathname); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}), text: () => Promise.resolve("") }); }; } }).window;
  await wait(200); ok("the page has its five-second look", typeof tick === "function");
  const n = asked.length; for (let i = 0; i < 12; i++) { clock += 5000; tick(); await wait(5); }
  ok("it never asks for the Life OS or the cockpit page to learn that they are up", !asked.some(p => p === "/" || /cockpit\.html$|index\.html$/.test(p)), [...new Set(asked)].join(" "));
  ok("once everything is up it looks twice a minute, not twelve times", asked.filter((p, i) => i >= n && p === "/_door.json").length <= 3, asked.length - n);
  const before = asked.length; Object.defineProperty(w.document, "hidden", { value: true, configurable: true }); clock += 60000; tick(); ok("and never while nobody is looking", asked.length === before);
  const sw = read("sw.js"); ok("the worker keeps no copy of a live check", /cacheable\(res\) && req\.cache !== "no-store"/.test(sw));
  ok("a failed check is never answered with the app", /req\.mode === "navigate" \? caches\.match\("\.\/"\) : Response\.error\(\)/.test(sw));

  // the machines page, in a browser that blocks every check
  const page = read("command/index.html").replace(/<script[^>]*src[^>]*><\/script>/g, ""), KEY = ["securax", "door", "v1"].join("-");
  const open = (url, state) => { const j = new JSDOM(page, { runScripts: "outside-only", url, pretendToBeVisual: true }).window; j.setInterval = () => 0;
    j.fetch = () => Promise.reject(new TypeError("blocked")); Object.defineProperty(j.navigator, "permissions", { value: { query: () => Promise.resolve({ state }) } });
    ["door-logic.js", "door.js"].forEach(f => j.eval(read("command/" + f))); return j; };
  const L = require("../command/door-logic.js"), one = [{ name: "server-1", url: "https://server-1.tail0000.ts.net/" }], B = "https://site.example/command/";
  const a = open(B + "#" + L.encodeSetup(one), "denied"); await wait(80); a.document.getElementById("import-yes").click(); await wait(80);
  const href = i => a.document.getElementById(i).getAttribute("href"), say = x => x.document.getElementById("status").textContent;
  ok("a machine the browser may not check still opens: chat, health, vault, theatre", ["go-chat", "go-health", "go-vault", "go-theatre"].every(i => /server-1\.tail0000/.test(href(i) || "")), href("go-chat"));
  ok("and it is called saved, not dead", /server-1 is saved here/.test(say(a)) && !/not answer/.test(say(a)), say(a).slice(0, 90));
  const kept = a.location.href, note = a.document.cookie; ok("the page's own address carries the list", kept.includes("#n="), kept);
  ok("the note says how many and when, never which", /^sx_had=1\.\d+$/.test(note), note);
  const b = open(B, "granted"); b.document.cookie = note + ";path=/command/"; await wait(80); b.dispatchEvent(new b.Event("online")); await wait(80);
  ok("an emptied browser says that it was emptied", /cleared your machines/.test(say(b)) && !b.localStorage.getItem(KEY), say(b).slice(0, 80));
  const c = open(kept, "granted"); await wait(60); ok("the address from history brings the list back with one tap", !c.document.getElementById("import").hidden);
  c.document.getElementById("import-yes").click(); await wait(60); ok("and it is saved again", JSON.parse(c.localStorage.getItem(KEY))[0].name === "server-1");
  console.log("test_all_apps_light: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
