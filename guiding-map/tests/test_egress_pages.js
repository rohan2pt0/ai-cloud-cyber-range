// test_egress_pages (queue egress-every-page): All apps and Govern read the same storage as the app, so the same rule says where they may send anything: this
// machine, the person's own machines, and nothing else. The public page's own tag must stay the only sign of a public page. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 400) : "")); } };
const DIR = path.join(__dirname, ".."), sleep = ms => new Promise(r => setTimeout(r, ms)), RULE = fs.readFileSync(path.join(DIR, "shared/egress.js"), "utf8");
async function open(page, url, kept) {
  const asked = [], w = new JSDOM(fs.readFileSync(path.join(DIR, page), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url, virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.fetch = u => { asked.push(String(u)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) }); };
    Object.entries(kept || {}).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v))); } }).window;
  await sleep(700); const m = w.document.getElementById("sxEgress"); return { w, asked, list: m ? m.content : "", shell: w.document.body.textContent };
}
const PAIR = { sovP: { name: "Fake" }, gm_sync_cfg: { url: "https://home.example.test/sync", key: "fake", user: "me" } };
(async () => {
  for (const page of ["hub.html", "govern.html"]) {
    const html = fs.readFileSync(path.join(DIR, page), "utf8"), a = await open(page, "https://server-1.tail0000.ts.net/" + page, PAIR), b = await open(page, "https://server-1.tail0000.ts.net/" + page, {});
    ok(page + ": carries the app's own rule, word for word", html.split("/* gm:egress */").length === 2 && html.includes(RULE.trim().slice(-300)));
    ok(page + ": it stands before anything else runs", html.indexOf("/* gm:egress */") < html.indexOf("sx-lux:start"));
    ok(page + ": this machine and the person's own may be asked", /'self'/.test(a.list) && a.list.includes("https://home.example.test"), a.list);
    ok(page + ": an unknown address may not", a.list.split(" ").slice(2).every(x => /localhost|127\.0\.0\.1|home\.example\.test/.test(x)), a.list);
    ok(page + ": a new device with nothing on it is not held back", b.list === "", b.list);
  }
  // the same pages name every script they carry by its fingerprint, so code put into the page later does not run (31 Dec 2026)
  const crypto = require("crypto"), blocks = h => [...h.matchAll(/<!--[\s\S]*?-->|<script>([\s\S]*?)<\/script>/g)].filter(m => m[1] !== undefined).map(m => "'sha256-" + crypto.createHash("sha256").update(m[1]).digest("base64") + "'");
  for (const page of ["hub.html", "govern.html", "story.html", "vantage/index.html"]) {
    const html = fs.readFileSync(path.join(DIR, page), "utf8"), tag = (html.match(page === "hub.html" ? /m\.id = "sxCode"; m\.httpEquiv = "Content-Security-Policy"; m\.content = "([^"]*)"; document\.head\.appendChild\(m\)/g : /<meta id="sxCode" http-equiv="Content-Security-Policy" content="([^"]*)">/g) || []), code = ((tag[0] || "").match(/script-src [^;]*/) || [""])[0], b = blocks(page === "hub.html" ? html.replace(/<!-- sx-egress:start -->[\s\S]*?<!-- sx-egress:end -->/, "") : html);   // All apps lays the rule down from that block, already running
    ok(page + ": one rule about code, before the first script", tag.length === 1 && (page === "hub.html" ? html.indexOf(tag[0]) < html.indexOf("sx-egress:end") && html.indexOf(tag[0]) < html.indexOf("<body") && (html.slice(0, html.indexOf(tag[0])).match(/<script/g) || []).length === 2 : html.indexOf(tag[0]) < html.indexOf("<script")), tag.length);
    ok(page + ": it names every script it carries, and nothing it does not", b.length > 0 && b.every(x => code.includes(x)) && (code.match(/sha256-/g) || []).length === new Set(b).size, b.length + " " + code);
    ok(page + ": never all inline code, never text run as code", !/unsafe/.test(code), code); ok(page + ": and has no handler written in its tags", !/<[a-z][^>]*\son[a-z]+=/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "")));
  }
  const lan = await open("hub.html", "http://192.0.2.5:8088/hub.html", PAIR);
  ok("on a plain home address the machine's other doors still answer", lan.list.includes("http://192.0.2.5:*"), lan.list);
  const own = await open("hub.html", "https://hub.securax.localhost/hub.html", PAIR);
  ok("the rule never makes the machine's own page look like the public one", own.asked.includes("/_up/chat") && own.asked.includes("/portal/cockpit.json"), own.asked.join(" "));
  console.log("test_egress_pages: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
