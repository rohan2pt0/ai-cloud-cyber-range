// test_way (owner 2026-12-29: "Theatre doesn't work without tailscale ... ensure that I don't face this issue again"): no button of any page leads to a
// browser's "This site can't be reached". Every page is opened as each kind of device sees it, and every address on it is checked. Fake names only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 400) : "")); } };
const DIR = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(DIR, f), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const DOOR = "https://home.example.org", OLD = "https://app.example.net", NET = "https://box-1.tail0000.ts.net", LIST = JSON.stringify([{ name: "box-1", url: NET + "/", role: "primary" }]);
const conf = fs.readFileSync(path.join(DIR, "../local/compose/front-door.conf.template"), "utf8");
const never = [...conf.matchAll(/location \^~ (\/\S+)\s+\{ return 404; \}/g)].map(m => m[1]);

// The rule on its own, in a small page.
function small(at, o = {}) {
  const left = [], asked = [], w = new JSDOM("<body></body>", { url: at, runScripts: "outside-only" }).window;
  if (o.cookie) w.document.cookie = "sx_door=1; secure"; if (o.front) w.localStorage.setItem("gm_front_door", JSON.stringify(o.front));
  w.fetch = u => { asked.push(u); return o.up ? Promise.resolve({}) : Promise.reject(new Error("no")); };
  w.eval(read("shared/way.js")); return { w, W: w.SXWay, left, asked, go: u => w.SXWay.go(u, x => left.push(x)), box: () => w.document.querySelector("dialog.sx-way"), press: t => [...w.document.querySelectorAll("dialog button")].find(b => b.textContent === t).click() };
}
// A whole page. The network is off, or on, as the test says; the door answers for itself.
async function page(file, at, o = {}) {
  const w = new JSDOM(read(file), { runScripts: "dangerously", pretendToBeVisual: true, url: at + "/" + file, virtualConsole: new VirtualConsole(), beforeParse(w) {
    if (at === DOOR) w.document.cookie = "sx_door=1; secure"; w.localStorage.setItem("securax-door-v1", LIST); if (o.front) w.localStorage.setItem("gm_front_door", JSON.stringify(DOOR));
    w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {};
    w.fetch = u => { const p = new URL(String(u), at); if (NET === p.origin) return Promise.reject(new Error("off")); const bad = at === DOOR && never.some(n => p.pathname.startsWith(n));
      return Promise.resolve({ ok: !bad, status: bad ? 404 : 200, headers: { get: () => null }, json: () => Promise.resolve({}), text: () => Promise.resolve("") }); };
  } }).window;
  await sleep(1500); return w;
}
const links = w => [...w.document.querySelectorAll("a[href]")].map(a => a.href).filter(h => /^https?:/.test(h));
(async () => {
  let a = small(DOOR + "/", { cookie: 1 });
  ok("at the door, it knows its own address", a.W.atDoor() && a.W.front() === DOOR);
  a = small(DOOR + "/", { front: DOOR }); ok("and still after the sign-in ran out", a.W.atDoor());
  ok("a wrong address is never taken", ["http://home.example.org", "https://home.example.org:8443", "https://home.example.org/x", "javascript:alert(1)", NET, 7].every(f => small(OLD, { front: f }).W.front() === ""));
  a = small(OLD, { front: DOOR }); await a.go(NET + "/watch/"); ok("the private network is off: the Theatre opens through the front door, nothing asked", a.left.join() === DOOR + "/theatre/" && !a.box(), a.left);
  a = small(OLD, { front: DOOR }); await a.go(NET + ":10000/?q=hello"); ok("and a question goes to Ask there", a.left.join() === DOOR + "/index.html#ask", a.left);
  a = small(OLD, { front: DOOR, up: 1 }); await a.go(NET + "/watch/"); ok("the network is on: straight there", a.left.join() === NET + "/watch/"); await a.go(NET + "/hub.html"); ok("asked once, not at every tap", a.asked.length === 1);
  a = small(OLD); await a.go(NET + "/keysafe/"); ok("no other way: it stays, and says what to do", !a.left.length && /Tailscale/.test(a.box().textContent) && !/front door/.test(a.box().textContent), a.box() && a.box().textContent);
  a.press("Close"); ok("Close closes it", !a.box()); await a.go(NET + "/keysafe/"); a.box().dispatchEvent(new a.w.Event("cancel", { cancelable: true })); ok("Escape and Back close it", !a.box());
  await a.go(NET + "/keysafe/"); a.box().dispatchEvent(new a.w.MouseEvent("click")); ok("a tap outside closes it", !a.box());
  await a.go(NET + "/keysafe/"); a.press("Open it anyway"); ok("a browser that blocks the question never blocks the visit", a.left.join() === NET + "/keysafe/");
  a = small(OLD, { front: DOOR }); await a.go(NET + "/portal/cockpit.html"); a.press("Open through your front door"); ok("a machine's own page: the front door is offered, not assumed", a.left.join() === DOOR + "/portal/cockpit.html", a.left);
  a = small(OLD, { front: DOOR }); await a.go("https://example.com/"); await a.go("hub.html"); ok("every other link is left alone", a.left.length === 2 && !a.asked.length);
  a = small(NET + "/hub.html"); await a.go(NET + ":10000/"); ok("on the private network itself nothing is asked", a.left.length === 1 && !a.asked.length);
  a = small(OLD); a.w.document.body.innerHTML = "<a href='" + NET + "/watch/'><b>x</b></a>"; const e = new a.w.MouseEvent("click", { bubbles: true, cancelable: true }); a.w.document.querySelector("b").dispatchEvent(e); await sleep(20);
  ok("a link nobody wired up is caught too", e.defaultPrevented && !!a.box());

  // Every page, as it is through the front door: nothing on it leads to the private network, the machine's own names, or a path the door refuses.
  for (const f of ["hub.html", "govern.html", "index.html"]) {
    const w = await page(f, DOOR); if (f === "index.html") { w.gmMenu(); }
    const l = links(w), dead = l.filter(h => /\.ts\.net|localhost|127\.0\.0\.1/.test(h) || (h.startsWith(DOOR) && never.some(n => new URL(h).pathname.startsWith(n))));
    ok(f + " through the front door: no button leads nowhere", !dead.length, dead);
    if (f === "hub.html") { const t = [...w.document.querySelectorAll("#apps a.card")].map(x => x.querySelector(".t").textContent.trim()); ok("Theatre, health and Ask are there", ["Life OS", "Ask", "Health at a glance", "Theatre"].every(n => t.includes(n)) && !t.includes("Vault") && !t.includes("Chat"), t); }
    if (f === "index.html") { ok("the menu's Theatre opens here", w.gmTheatre() === "/theatre/"); ok("the address is kept for the person's other devices", JSON.parse(w.localStorage.getItem("gm_front_door")) === DOOR); }
    w.close();
  }
  const old = await page("index.html", OLD, { front: 1 }); ok("an app installed earlier opens it through the door", old.gmTheatre() === DOOR + "/theatre/", old.gmTheatre()); old.close();
  // an address saved on the laptop, that came along to a phone
  const body = read("ops.js"), fn = body.slice(body.indexOf("  function atHomeOnly(u) {"), body.indexOf("  window.gmAtHomeOnly"));
  const only = at => new JSDOM("", { url: at, runScripts: "outside-only" }).window.eval("(function(){" + fn + "return atHomeOnly})()");
  ok("a laptop's own address is not used anywhere else", only(OLD)("https://api.securax.localhost") && only(OLD)("http://localhost:8080") && !only(OLD)(NET) && !only("https://hub.securax.localhost/")("https://api.securax.localhost") && !only("http://localhost:8088/")("http://localhost:8080"));
  // and it stays so: every page that can name a machine carries the rule
  const has = ["index.html", "hub.html", "govern.html"].every(f => read(f).includes("window.SXWay = {")) && /src="way\.js"/.test(read("command/index.html")) && read("command/way.js") === read("shared/way.js");
  ok("every page that can name a machine carries it", has);
  const L = require(path.join(DIR, "command/door-logic.js")), n = { name: "box-1", url: NET + "/" };
  ok("the machines page: the Theatre through the door", L.parts(n, DOOR, false).theatre === DOOR + "/theatre/" && L.parts(n, DOOR, true).health === DOOR + "/portal/cockpit.html" && L.parts(n).theatre === NET + "/watch/");
  console.log("test_way: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
