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
  if (o.may) Object.defineProperty(w.navigator, "permissions", { value: { query: () => Promise.resolve({ state: o.may }) } });
  w.fetch = u => { asked.push(u); return (String(u).startsWith(DOOR) ? !o.shut : o.up) ? Promise.resolve({}) : Promise.reject(new Error("no")); };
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
  // with a front door nothing is asked and nothing mentions Tailscale (owner 2026-12-29: "I don't want any such embarrassing moments")
  for (const [u, to] of [["/watch/", "/theatre/"], ["/hub.html", "/hub.html"], ["/portal/cockpit.html", "/portal/cockpit.html"], ["/", "/"], [":10000/?q=hello", "/index.html#ask"]]) {
    a = small(OLD, { front: DOOR }); await a.go(NET + u); ok("the private network is off: " + u + " opens through the front door, nothing asked", a.left.join() === DOOR + to && !a.box(), a.left); }
  a = small(OLD, { front: DOOR, up: 1 }); await a.go(NET + "/hub.html"); await a.go(NET + "/watch/"); ok("the network is on: the front door all the same, asked once", a.left.join() === DOOR + "/hub.html," + DOOR + "/theatre/" && a.asked.length === 1, a.asked);
  a = small(OLD, { front: DOOR, up: 1 }); await a.go(NET + ":10000/"); ok("the full Chat opens where it lives, when that answers", a.left.join() === NET + ":10000/");
  a = small(OLD, { front: DOOR, shut: 1, up: 1 }); await a.go(NET + "/hub.html"); ok("the front door is silent: the private network takes over", a.left.join() === NET + "/hub.html", a.left);
  a = small(OLD, { front: DOOR, shut: 1 }); await a.go(NET + "/hub.html"); ok("both silent: it stays, says so plainly, and blames no Tailscale", !a.left.length && /not answering/.test(a.box().textContent) && !/Tailscale/.test(a.box().textContent), a.box() && a.box().textContent);
  a = small(OLD, { front: DOOR }); await a.go(NET + "/keysafe/"); ok("the vault never goes through the door, and says why", !a.left.length && /kept off the internet on purpose/.test(a.box().textContent));
  a = small(OLD); await a.go(NET + "/keysafe/"); ok("no other way: it stays, and says what to do", !a.left.length && /Tailscale/.test(a.box().textContent) && !/front door/.test(a.box().textContent), a.box() && a.box().textContent);
  ok("no button leads to a dead page", [...a.w.document.querySelectorAll("dialog button")].map(b => b.textContent).join("|") === "Try again|Close");
  a.press("Close"); ok("Close closes it", !a.box()); await a.go(NET + "/keysafe/"); a.box().dispatchEvent(new a.w.Event("cancel", { cancelable: true })); ok("Escape and Back close it", !a.box());
  await a.go(NET + "/keysafe/"); a.box().dispatchEvent(new a.w.MouseEvent("click")); ok("a tap outside closes it", !a.box());
  a = small(OLD, { may: "denied" }); await a.go(NET + "/keysafe/"); a.press("Tailscale is on: open it"); ok("a browser told never to look cannot know: only then may the person say so", a.left.join() === NET + "/keysafe/" && !a.asked.length);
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
  // The machines page and the hub on the old address and at the door, private network off: up, through the front door, and every row but the vault leads there.
  async function machines(at, o = {}) {
    const w = new JSDOM(read("command/index.html").replace(/<script src="([^"]+)"><\/script>/g, (m, f) => "<script>" + read("command/" + f) + "</script>"), { runScripts: "dangerously", pretendToBeVisual: true, url: at + "/command/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
      if (at === DOOR) w.document.cookie = "sx_door=1; secure"; w.localStorage.setItem("securax-door-v1", LIST); if (o.front) w.localStorage.setItem("gm_front_door", JSON.stringify(DOOR));
      w.fetch = u => new URL(String(u), at).origin === DOOR && !o.shut ? Promise.resolve({ ok: false, status: 0, json: () => Promise.resolve(null) }) : Promise.reject(new Error("off")); } }).window;
    await sleep(2200); return w;
  }
  for (const [name, at, o] of [["an app installed earlier", OLD, { front: 1 }], ["the front door", DOOR, {}]]) {
    const w = await machines(at, o), say = w.document.getElementById("status").textContent, bad = links(w).filter(h => /\.ts\.net/.test(h) && !/keysafe/.test(h));
    ok("the machines page from " + name + ": it is up, and no Tailscale is asked for", /box-1 is up/.test(say) && !/did not answer|turn Tailscale|anyway/i.test(say), say); ok("and nothing but the vault leads to the private network", !bad.length, bad);
    ok("the vault says so before the tap", /Private network/.test(w.document.getElementById("go-vault").textContent)); w.close(); }
  const nd = await machines(OLD), sd = nd.document.getElementById("status").textContent; ok("with no front door it says what to do, and never open it anyway", /switch on Tailscale/.test(sd) && !/anyway/i.test(sd), sd); nd.close();
  ok("no page offers to open a dead address anyway", ["shared/way.js", "command/door.js", "command/health.js", "hub.html", "ops.js"].every(f => !/open it anyway/i.test(read(f))));
  ok("a page may ask the front door whether it is up", /get\("gm_front_door"\)/.test(read("shared/egress.js")));
  // an address saved on the laptop, that came along to a phone
  const body = read("ops.js"), fn = body.slice(body.indexOf("  function atHomeOnly(u) {"), body.indexOf("  window.gmAtHomeOnly"));
  const only = at => new JSDOM("", { url: at, runScripts: "outside-only" }).window.eval("(function(){" + fn + "return atHomeOnly})()");
  ok("a laptop's own address is not used anywhere else", only(OLD)("https://api.securax.localhost") && only(OLD)("http://localhost:8080") && !only(OLD)(NET) && !only("https://hub.securax.localhost/")("https://api.securax.localhost") && !only("http://localhost:8088/")("http://localhost:8080"));
  // and it stays so: every page that can name a machine carries the rule
  const has = ["index.html", "hub.html", "govern.html"].every(f => read(f).includes("window.SXWay = {")) && /src="way\.js"/.test(read("command/index.html")) && read("command/way.js") === read("shared/way.js");
  ok("every page that can name a machine carries it", has);
  const L = require(path.join(DIR, "command/door-logic.js")), n = { name: "box-1", url: NET + "/" };
  ok("the machines page: the Theatre through the door", L.parts(n, DOOR, false).theatre === DOOR + "/theatre/" && L.parts(n, DOOR, false).center === DOOR + "/hub.html" && L.parts(n, DOOR, false).health === DOOR + "/portal/cockpit.html" && L.parts(n, DOOR, false).chat === DOOR + "/index.html#ask" && L.parts(n, DOOR, true).chat === NET + ":10000/" && L.parts(n).theatre === NET + "/watch/");
  console.log("test_way: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
