// test_hub_from_a_phone (owner 2026-12-28): the machine's own page, opened from a phone or a tablet over the private network. The person has a finger and no
// terminal: every door opens, Theatre and the vault are among them for their owner, and no command is offered. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const DIR = path.join(__dirname, ".."), HOST = "https://server-1.tail0000.ts.net", sleep = ms => new Promise(r => setTimeout(r, ms));
const ms = (st, over) => [{ id: "backup", label: "Latest backup", status: "green", value: "0.2 days old", importance: 3 }, Object.assign({ id: "cov", label: "A coverage", status: st, value: "47%", action: "See the gaps", cmd: "./securax comply x", importance: 2 }, over)];
async function open(o = {}) {
  const asked = [], w = new JSDOM(fs.readFileSync(path.join(DIR, "hub.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: (o.at || HOST) + "/hub.html", virtualConsole: new VirtualConsole(), beforeParse(w) { w.eval(fs.readFileSync(path.join(DIR, "features.js"), "utf8"));
    w.fetch = (u, x = {}) => { u = String(u); asked.push([u, x]); const res = (s, b) => Promise.resolve({ ok: s < 300, status: s, json: () => Promise.resolve(b) });
      if (u === "/watch/" || u === "/keys/") return res(o.owner ? 200 : 403, {}); if (u.startsWith("/_up/") || u === "/_door.json") return res(200, {});
      if (u === "/portal/cockpit.json") return o.none ? res(404, null) : res(200, { ts: Date.now() / 1000 - (o.old ? 4e5 : 60), metrics: ms(o.st || "amber", o.over) }); if (u === "/portal/repairs.json") return res(200, { count: 3, act: 0, top: "A coverage: 47%" }); if (u === "/portal/setup.json") return res(200, { done: 2, total: 10, next: "x" }); return res(404, {}); }; } }).window;
  await sleep(700); const d = w.document, seen = () => { const c = d.body.cloneNode(true); c.querySelectorAll("script,style,#features .d,#features .o").forEach(n => n.remove()); return c.textContent; };
  return { w, d, asked, seen, doors: () => [...d.querySelectorAll("#apps a.card")].map(a => a.querySelector(".t").textContent.trim()), tile: n => { const t = [...d.querySelectorAll(".tile")].find(x => x.querySelector(".tt").textContent === n); return t && t.querySelector(".tv").textContent; }, say: id => d.getElementById(id).textContent };
}
(async () => {
  const [a, b, c, e, f, g] = await Promise.all([open({ owner: 1 }), open(), open({ owner: 1, st: "red", over: { urgent: true, action: "Free some disk", label: "Disk", value: "2%" } }), open({ owner: 1, none: 1 }), open({ owner: 1, old: 1 }), open({ at: "http://localhost:8088" })]);
  ok("the owner sees every door, Theatre and Vault too", a.doors().join() === "Life OS,Chat,Health at a glance,Theatre,Vault,Vantage,Your machines,Docs", a.doors());
  ok("anyone else is not shown a door that would refuse them", b.doors().join() === "Life OS,Chat,Health at a glance,Vantage,Your machines,Docs", b.doors());
  ok("asking by itself never makes anyone the owner", a.asked.filter(x => x[0] === "/keys/").every(x => x[1].headers["X-SecuRAX-Quiet"] === "1"));
  ok("every door stays in this window (an installed app has no tab to come back from)", [...a.d.querySelectorAll("#apps a.card")].every(x => !x.target && x.href.startsWith(HOST)));
  ok("what only watches is not 'needs you'", a.say("postureText") === "All clear" && /3 to watch, none urgent/.test(a.say("postureSub")) && !a.d.querySelector("#needs .need"), a.say("postureText") + a.say("postureSub"));
  for (const [n, x] of [["calm", a], ["red", c], ["no check", e], ["old check", f]]) ok("no terminal command is shown or offered: " + n, !/\.\/securax|terminal|Copy the command/i.test(x.seen()) && !x.d.querySelector("[data-cmd]"), (x.seen().match(/.{40}(\.\/securax|terminal|Copy the command).{20}/i) || [])[0]);
  ok("what is red still leads, with one way on", c.say("postureText") === "1 thing needs you" && c.d.querySelectorAll("#needs .need").length === 1 && /cockpit\.html#systems$/.test(c.d.querySelector("#needs a.primary").href), c.say("needs"));
  ok("the tiles tell the truth", a.tile("Apps") === "All running" && a.tile("Latest backup") === "5 h ago" && !a.tile("Setup"), [a.tile("Apps"), a.tile("Latest backup")]);
  ok("an old check is said", /out of date/.test(f.say("postureText"))); ok("More holds only what works here", /^More \(3\)$/.test(a.d.querySelector("#more > summary").textContent) && a.d.querySelectorAll("#more > details").length === 3);
  ok("at the machine itself nothing changed", g.d.querySelectorAll("[data-cmd]").length > 0 && /^More \(6\)$/.test(g.d.querySelector("#more > summary").textContent));
  console.log("test_hub_from_a_phone: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
