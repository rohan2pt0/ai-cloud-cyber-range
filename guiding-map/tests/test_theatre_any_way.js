// test_theatre_any_way (owner 2026-12-29: "Without external tailscale app, theatre module was not working, fix it once for all"): the app, the
// Theatre's own icon and the list of apps, saved from the private network's address, open the Theatre by the front door when that network is off.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const DIR = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(DIR, f), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const DOOR = "https://home.example.org", OLD = "https://app.example.net", NET = "https://box-1.tail0000.ts.net";
function small(at, o = {}) {
  const left = [], asked = [], w = new JSDOM("<body></body>", { url: at + "/", runScripts: "outside-only" }).window;
  if (o.front) w.localStorage.setItem("gm_front_door", JSON.stringify(o.front));
  w.fetch = u => { u = String(u); asked.push(u); if (/_frontdoor\.json/.test(u) && o.up) return Promise.resolve({ ok: true, json: () => Promise.resolve({ url: o.tells || "" }) });
    return (u.startsWith(DOOR) ? !o.shut : o.up) ? Promise.resolve({ ok: true, json: () => Promise.resolve({}) }) : Promise.reject(new Error("no")); };
  w.eval(read("shared/way.js"));
  return { w, asked, left, go: u => w.SXWay.go(u, x => left.push(x)), box: () => w.document.querySelector("dialog.sx-way"), press: t => [...w.document.querySelectorAll("dialog button")].find(b => b.textContent === t).click(),
    kept: () => JSON.parse(w.localStorage.getItem("gm_front_door")) };
}
// The page the offline part shows for the Theatre's own icon, run as a browser would.
function icon(o) {
  const src = read("sw.js"), i = src.indexOf("const doorPage"), j = src.indexOf("const awayPage");
  let html = ""; new Function("Response", src.slice(i, j) + "; doorPage();")(function (b) { html = b; });
  html = html.replace(/location\.replace\(/g, "window.__left(");
  const left = [], w = new JSDOM(html, { url: NET + "/watch/", runScripts: "dangerously", virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.__left = x => left.push(x); if (o.front) w.localStorage.setItem("gm_front_door", JSON.stringify(o.front));
    w.fetch = () => o.shut ? Promise.reject(new Error("no")) : Promise.resolve({}); } }).window;
  return { w, left, words: () => w.document.body.textContent, form: () => !w.document.getElementById("f").hidden,
    type: s => { w.document.getElementById("a").value = s; w.document.getElementById("f").dispatchEvent(new w.Event("submit", { cancelable: true })); } };
}
(async () => {
  let a = small(NET, { front: DOOR }); await a.go("/watch/"); ok("the app saved from the private network, that network off: the Theatre opens by the front door", a.left.join() === DOOR + "/theatre/" && !a.box(), a.left);
  a = small(NET, { front: DOOR }); await a.go(NET + "/range/"); ok("and the cyber range", a.left.join() === DOOR + "/range/", a.left);
  a = small(NET, { front: DOOR, up: 1 }); await a.go("/watch/"); ok("the network on: the Theatre opens where the person is, no second sign-in", a.left.join() === "/watch/", a.left);
  a = small(NET, { up: 1, tells: DOOR }); a.w.SXWay.learnHere(); await sleep(10); ok("while it is on, the machine tells this device its front door", a.kept() === DOOR);
  for (const bad of ["http://home.example.org", NET, "javascript:alert(1)", DOOR + "/x", ""]) { a = small(NET, { up: 1, tells: bad }); a.w.SXWay.learnHere(); await sleep(5); ok("only a real address is kept: " + bad, a.kept() === null, a.kept()); }
  a = small(OLD, { up: 1, tells: DOOR }); await a.go(NET + "/watch/"); await sleep(10); ok("an app from another address learns it on the first visit too", a.kept() === DOOR);
  for (const at of [NET, OLD]) {
    a = small(at); await a.go(NET + "/watch/"); const said = a.box().textContent;
    ok("no way known: it asks for the address once, and sends nobody to install anything", !a.left.length && /your own address/i.test(said) && !/Tailscale/.test(said), said);
    a.w.document.getElementById("sxWayA").value = "not an address"; a.press("Open it there"); ok("a slip is said, and it stays", /does not look like/.test(a.box().textContent) && !a.left.length);
    a.w.document.getElementById("sxWayA").value = " Home.Example.org/index.html "; a.press("Open it there"); await sleep(20);
    ok("typed once it opens, and is remembered", a.left.join() === DOOR + "/theatre/" && a.kept() === DOOR, a.left);
  }
  a = small(NET, { front: DOOR }); await a.go(NET + "/keysafe/"); ok("the vault never leaves for the front door", a.left.join() === NET + "/keysafe/");
  let t = icon({ front: DOOR }); await sleep(20); ok("the Theatre's own icon: straight on to the front door", t.left.join() === DOOR + "/theatre/", t.left);
  t = icon({ front: DOOR, shut: 1 }); await sleep(20); ok("both silent: said plainly, with Try again", !t.left.length && /not answering/.test(t.words()) && !t.w.document.getElementById("r").hidden);
  t = icon({}); ok("not known yet: asked for once", t.form() && !/Open Tailscale/.test(t.words()));
  ok("typed without https:// the browser lets it through", t.w.document.getElementById("a").type === "text" && /i\.type = "text"/.test(read("shared/way.js")));
  t.type("nonsense"); ok("a slip is said", t.form() && /does not look like/.test(t.words())); t.type("https://home.example.org/"); await sleep(20);
  ok("then it opens, and is remembered", t.left.join() === DOOR + "/theatre/" && JSON.parse(t.w.localStorage.getItem("gm_front_door")) === DOOR, t.left);
  // The list of apps on that same saved copy: the Theatre is there, and leads through the front door.
  const h = new JSDOM(read("hub.html"), { runScripts: "dangerously", pretendToBeVisual: true, url: NET + "/hub.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.localStorage.setItem("gm_front_door", JSON.stringify(DOOR)); w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("off")); } }).window;
  await sleep(1500); const row = [...h.document.querySelectorAll("#apps a")].find(x => /Theatre/.test(x.textContent));
  ok("All apps shows the Theatre with the network off, by the front door", !!row && row.href === DOOR + "/theatre/", row && row.href);
  ok("and not the vault, which stays on the private network", ![...h.document.querySelectorAll("#apps a")].some(x => /Vault/.test(x.textContent) && x.href.startsWith(DOOR))); h.close();
  ok("the app and the list of apps both ask the machine for it", ["ops.js", "hub.html"].every(f => /SXWay\.learnHere/.test(read(f))));
  ok("the app's own menu asks before it leaves", /SXWay\.away\(url\)\) SXWay\.go\(url, _leave\)/.test(read("ops.js")));
  console.log("test_theatre_any_way: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
