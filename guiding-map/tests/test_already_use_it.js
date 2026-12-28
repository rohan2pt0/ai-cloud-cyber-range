// test_already_use_it (owner 2026-12-28): a second device first asks "Do you already use SecuRAX on another device?" and takes the data in with
// one paste. The set-up questions come only after a no. A page on the person's own machine never asks what that machine can answer. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 300) : "")); } };
const DIR = path.join(__dirname, ".."), html = fs.readFileSync(process.env.INDEX || path.join(DIR, "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const STATIC = html.replace(/<meta charset="[^"]+"\s*\/?>/, m => m + '<meta name="securax-host" content="static">');
const HOST = "https://server-1.tail0000.ts.net", b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const LINK = "https://site.example.test/app/#sync=" + b64({ url: HOST + "/sync", key: "fake", user: "me" });
const NOW = Date.now();
const LIFE = { payload: { sovP: JSON.stringify({ name: "Fake", example: false, dob: "1990-05-15", country: "India", cur: "INR" }), gm_facts: '{"stage":"salaried"}', gm_mine_done: "true" }, meta: { sovP: NOW, gm_facts: NOW, gm_mine_done: NOW }, version: "v1" };
async function open(o = {}) {
  const seen = { confirms: [], reloads: 0, puts: [] };
  const w = new JSDOM(o.own ? html : STATIC, { runScripts: "dangerously", pretendToBeVisual: true, url: (o.at || "https://site.example.test/app/") + (o.hash || ""), virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.alert = () => {}; w.confirm = t => { seen.confirms.push(t); return !o.no; }; w.HTMLCanvasElement.prototype.getContext = () => null; w.WebSocket = function () { throw new Error("none"); };
    if ("clip" in o) Object.defineProperty(w.navigator, "clipboard", { value: { readText: () => o.clip === null ? Promise.reject(new Error("denied")) : Promise.resolve(o.clip) } });
    w.fetch = (u, x = {}) => { u = String(u); const res = (s, b) => Promise.resolve({ ok: s < 300, status: s, headers: { get: () => null }, json: () => Promise.resolve(JSON.parse(JSON.stringify(b))) });
      if (u === "/keys") return o.keys ? o.keys(res) : res(403, {});
      if (o.off || !u.startsWith(HOST + "/sync")) return Promise.reject(new Error("offline")); if (x.method === "HEAD") return res(200, {});
      if (x.method === "PUT") { seen.puts.push(JSON.parse(x.body).payload); return res(200, { version: "v2" }); }
      return o.empty ? res(404, {}) : res(200, LIFE); };
    for (const k of Object.keys(o.store || {})) w.localStorage.setItem(k, JSON.stringify(o.store[k])); } }).window;
  w.gmFreshPage = () => { seen.reloads++; }; for (let i = 0; i < 60 && !(o.quiet ? i > 25 : w.document.getElementById("gmMineSheet")); i++) await sleep(100);
  const sheet = () => w.document.getElementById("gmMineSheet"), say = () => (sheet() || {}).textContent || "";
  return { w, seen, sheet, say, tap: async t => { const b = [...sheet().querySelectorAll("button")].find(x => x.textContent.trim() === t); if (!b) { ok("the button " + t + " is there", false, say()); return; } b.click(); await sleep(60); }, get: k => JSON.parse(w.localStorage.getItem(k)) };
}
(async () => {
  await Promise.all([(async () => {
    const d = await open({ clip: "Here you are " + LINK });
    ok("the first question is about another device", /Do you already use SecuRAX on another device\?/.test(d.say()) && !/What describes you/.test(d.say()), d.say());
    ok("with two answers and nothing else", d.sheet().querySelectorAll("button:not([aria-label])").length === 2, d.say());
    ok("a newcomer reads what it is, who it is for and where the data stays", /your family\u2019s goals, money, health and safety/.test(d.say()) && /stays on this device until you choose/.test(d.say()), d.say());
    await d.tap("Yes, bring it here"); ok("a yes says where the link comes from", /Copy for an installed app/.test(d.say()) && /Add another device/.test(d.say())); ok("no box until it is needed", !d.w.document.getElementById("gmFromLink"));
    await d.tap("Paste"); ok("one paste, one question that names the machine", d.seen.confirms.length === 1 && /server-1\.tail0000/.test(d.seen.confirms[0]), d.seen.confirms);
    ok("it says what is happening", /Bringing your data here/.test(d.say()), d.say()); await sleep(5200);
    ok("the person's life is here", d.get("sovP").name === "Fake" && d.seen.reloads === 1, d.get("sovP").name); ok("no set-up question follows", !d.sheet(), d.say());
    ok("nothing of the example was sent", d.seen.puts.every(p => !p.sovP || !JSON.parse(p.sovP).example));
  })(), (async () => {
    const d = await open(); await d.tap("No, I\u2019m new"); ok("a no goes to the questions", /What describes you/.test(d.say())); d.w.gmMineChoose("stage", "student"); await d.tap("Next"); ok("and they go on as before", /Do you have a partner/.test(d.say()));
    ["partner", "kids", "home", "parents"].forEach(k => d.w.gmMineChoose(k, k === "kids" ? "yes" : "no")); await sleep(60); ok("a family that is not in the profile yet is the one next step", /Add your family/.test(d.say()) && d.get("gm_mine_done") === true, d.say());
    ok("no message covers it", !d.w.document.getElementById("gmToast")); await d.tap("Later"); ok("and it can wait", !d.sheet());
    d.w.gmFromFamily(); await sleep(60); const seen = [...d.w.document.querySelectorAll("#wiz .f-label")].filter(l => !l.closest(".gm-off")).map(l => l.textContent); ok("it opens at the child, not at the first question of the form", seen.length === 1 && /name/i.test(seen[0]) && !!d.w.document.querySelector(".kid-row:not(.gm-off)"), seen);
  })(), (async () => {
    const d = await open({ clip: null }); await d.tap("Yes, bring it here"); await d.tap("Paste"); const box = () => d.w.document.getElementById("gmFromLink");
    ok("a browser that refuses the paste gets a box", !!box() && box().type === "password" && /Your link/.test(box().closest("label").textContent)); ok("the box is not remembered", box().autocomplete === "off");
    for (const bad of ["hello", "#sync=", "#sync=!!", "https://evil.example.test/?sync=abc"]) { box().value = bad; await d.tap("Bring my data here"); ok("not a link: " + bad, !d.get("gm_sync_cfg") && /not a SecuRAX device link/.test(d.say()) && d.seen.confirms.length === 0, d.say()); }
    box().value = LINK; await d.tap("Bring my data here"); ok("the box works", d.get("gm_sync_cfg").url === HOST + "/sync");
  })(), (async () => {
    const d = await open({ clip: LINK, no: true }); await d.tap("Yes, bring it here"); await d.tap("Paste"); ok("a no to the machine keeps nothing", !d.get("gm_sync_cfg") && !d.get("gm_sync_joining") && !!d.sheet());
    await d.tap("Back"); ok("Back returns to the question", /Do you already use/.test(d.say()));
  })(), (async () => {
    const d = await open({ clip: LINK, empty: true }); await d.tap("Yes, bring it here"); await d.tap("Paste"); await sleep(1600); ok("a machine that holds nothing yet: the questions come", /What describes you/.test(d.say()), d.say());
  })(), (async () => {
    const d = await open({ clip: LINK, off: true }); await d.tap("Yes, bring it here"); await d.tap("Paste"); await sleep(12600); ok("a machine that does not answer is said, with what to do", /did not answer/.test(d.say()) && /turn Tailscale on/.test(d.say()), d.say());
    await d.tap("Look around first"); ok("and the person can go on", !d.sheet() && !d.get("gm_mine_done"));
  })(), (async () => {
    let go; const d = await open({ quiet: 1, own: true, at: HOST + "/", keys: res => new Promise(r => { go = () => r(res(200, { key: "fake", user: "me" })); }) });
    ok("on the person's own machine nothing is asked while it answers", !d.sheet(), d.say()); go(); await sleep(400); ok("then the data comes by itself", !/What describes you|Do you already/.test(d.say()) && d.get("gm_sync_cfg").key === "fake", d.say()); await sleep(4500); ok("and no question comes after it", d.get("sovP").name === "Fake" && !d.sheet(), d.say());
    const s = await open({ own: true, at: HOST + "/" }); ok("a stranger there gets the ordinary questions", /What describes you/.test(s.say()), s.say());
  })(), (async () => {
    const d = await open({ hash: "#join", store: { gm_mine_done: true, gm_facts: { stage: "student" } } }); ok("the machines page leads straight to the paste, set up or not", /Bring your data here/.test(d.say()) && !d.w.location.hash, d.say());
    await d.tap("Back"); ok("and Back leaves the app as it was", !d.sheet()); d.w.gmMineSheet(); ok("Your life still opens all five", d.sheet().querySelectorAll("[data-mine]").length === 5);
    const p = await open({ store: { gm_sync_cfg: { url: HOST + "/sync", key: "fake", user: "me" } }, empty: true }); ok("a paired device is never asked", !/Do you already use/.test(p.say()), p.say());
  })(), (async () => {
    const page = async (store, answers, at) => { const w = new JSDOM(fs.readFileSync(path.join(DIR, "hub.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: at || "https://someone.github.io/repo/app/hub.html", virtualConsole: new VirtualConsole(), beforeParse(w) { w.eval(fs.readFileSync(path.join(DIR, "features.js"), "utf8")); if (store) w.localStorage.setItem("gm_sync_cfg", "{}"); if (at) Object.defineProperty(w.navigator, "clipboard", { value: { writeText: t => { w.copied = t; return Promise.resolve(); } } });
      w.fetch = answers || (() => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) })); } }).window; await sleep(900); return w; };
    const look = async w => { w.SXMachines = { find: () => Promise.resolve({ nodes: [], best: null }) }; w.dispatchEvent(new w.Event("online")); await sleep(60); }; const a = await page(); await look(a); const line = w => w.document.getElementById("connect");
    ok("an unconnected device is told so, with one way in", !line(a).hidden && /isn\u2019t connected yet/.test(line(a).textContent) && /index\.html#join$/.test(a.document.getElementById("connectGo").href), line(a).textContent);
    const b = await page(true); await look(b); ok("a paired one is not", line(b).hidden);
    const res = (s, j) => Promise.resolve({ ok: s < 300, status: s, json: () => Promise.resolve(j) }), mine = key => (u) => String(u) === "/_machines.json" ? res(200, { v: 1, machines: [], site: "https://site.example.test/" }) : String(u) === "/keys" ? (key ? res(200, { key: "fake", user: "me" }) : res(403, {})) : res(404, {});
    const c = await page(false, mine(true), HOST + "/hub.html"), cp = c.document.getElementById("connectCopy"); cp.click(); await sleep(80);
    ok("the owner's machine copies a link the app can read", !cp.hidden && /#sync=[A-Za-z0-9_-]+$/.test(c.copied || ""), c.copied); const back = JSON.parse(Buffer.from((c.copied || "#sync=e30").split("#sync=")[1], "base64url")); ok("and it holds the machine's own address", back.url === HOST + "/sync" && back.key === "fake", back);
    const e = await page(false, mine(false), HOST + "/hub.html"); e.document.getElementById("connectCopy").click(); await sleep(80); ok("anyone else gets no link and a reason", !e.copied && /owner only/.test(line(e).textContent), line(e).textContent);
  })()]);
  console.log("test_already_use_it: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
