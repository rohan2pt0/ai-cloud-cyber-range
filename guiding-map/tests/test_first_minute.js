// test_first_minute (owner 2026-12-29, after a friend found it useful but not easy): the first screen asks what is on the person's mind and answers in two
// taps, and the example life shows everything without touching, saving or sending anything. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(at, o = {}) {
  const sent = [], real = {}, w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: at, virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.HTMLCanvasElement.prototype.getContext = () => null; w.WebSocket = function (u) { sent.push("ws " + u); };
    w.fetch = u => { sent.push(String(u)); return Promise.reject(new Error("offline")); }; const X = w.XMLHttpRequest; w.XMLHttpRequest = function () { sent.push("xhr"); return new X(); };
    Object.keys(o.store || {}).forEach(k => w.localStorage.setItem(k, o.store[k])); real.store = w.localStorage; } }).window;
  await sleep(1800); const d = w.document, sheet = () => d.getElementById("gmMineSheet"), say = () => (sheet() || {}).textContent || "";
  return { w, d, sent, real: real.store, sheet, say, tap: t => { const b = [...sheet().querySelectorAll("button")].find(x => x.textContent.trim() === t); if (!b) return ok("the button " + t, false, say()); b.click(); } };
}
(async () => {
  const at = "https://hub.securax.localhost/", a = await open(at);
  ok("it asks what is on their mind, and nothing about who they are", /What\u2019s on your mind today/.test(a.say()) && !/partner|children|Retired|of 5/.test(a.say()), a.say());
  ok("four choices, and a way past", ["Money worries", "Papers and dates I might miss", "My family\u2019s safety", "Just show me around", "Skip, open the app"].every(t => [...a.sheet().querySelectorAll("button")].some(b => b.textContent === t)) && a.sheet().querySelectorAll("button").length === 5);
  a.tap("Money worries"); a.w.gmMindGot("exp:80000"); ok("spending, then savings", /use tomorrow/.test(a.say())); a.w.gmMindGot("sav:350000");
  ok("two taps, one answer in plain words", /your money would last about 4 months/.test(a.say()) && /Six months is a good aim/.test(a.say()), a.say());
  ok("it is really theirs now, with nothing invented left", a.w.P.example === false && a.w.P.exp === 80000 && a.w.P.sav === 350000 && !(a.w.P.loans || []).length);
  a.tap("Open my day"); ok("then the app, and no form", !a.sheet() && !a.d.querySelector("#wiz .f-label:not(.gm-off)") || !a.sheet() && a.w.curTab === "today", a.say()); a.w.renderAll(); ok("and it does not ask again", !a.sheet());
  for (const bad of ["exp:0", "exp:-5", "sav:x", "net:5", ""]) { const b0 = a.w.P.exp; a.w.gmMindGot(bad); ok("not an amount: " + bad, a.w.P.exp === b0); }
  const b = await open(at); b.tap("Papers and dates I might miss"); b.tap("Passport"); b.tap("Remember this for me"); ok("no date: it says so and stays", /Pick the date/.test(b.say()));
  const day = new Date(Date.now() + 30 * 864e5), iso = day.getFullYear() + "-" + String(day.getMonth() + 1).padStart(2, "0") + "-" + String(day.getDate()).padStart(2, "0"); b.d.getElementById("gmMindDate").value = iso; b.tap("Remember this for me");
  ok("a date: the days left, and it is kept", /30 days left/.test(b.say()) && JSON.parse(b.w.localStorage.getItem("gm_inbox"))[0].due === iso, b.say()); ok("and it reaches the dates", b.w.gmDatedItems().some(x => x.date === iso && /Passport/.test(x.name)));
  const c = await open(at); c.tap("My family\u2019s safety"); c.tap("Not really"); ok("one page, five lines, never a password", c.sheet().querySelectorAll("li").length === 5 && /never a password/.test(c.say())); c.tap("Put it on my list"); ok("on the list, and the app opens", !c.sheet() && /One page for my family/.test(c.w.localStorage.getItem("gm_inbox")));

  // what they said was on their mind is what Today opens with (owner 2026-12-31: "this is where user first experiences the life OS")
  const next = q => (q.d.querySelector("#sections .gm-t2-next") || {}).textContent || "";
  ok("their family's safety is the next step, not a password manager", /what was on your mind/.test(next(c)) && /One page for my family/.test(next(c)) && /Doctor, medicines and blood group/.test(next(c)), next(c));
  c.d.querySelector("#sections .gm-t2-next .btn-p").click(); ok("done: it goes, and the groundwork comes in everyday words", !/One page for my family/.test(next(c)) && /Let one app remember your passwords/.test(next(c)) && !/lowest unfinished|16\+/.test(next(c)), next(c));
  ok("nothing is called fine before anything is known", /Your numbers · add yours when you like/.test(c.d.getElementById("sections").textContent) && !/all fine/.test(c.d.getElementById("sections").textContent));
  const g = await open(at); g.tap("Money worries"); g.w.gmMindGot("exp:45000"); g.w.gmMindGot("sav:120000"); g.tap("Put it on my list"); ok("a money worry keeps the step it was given", !g.sheet() && /Move a small fixed amount to savings/.test(next(g)), next(g));
  const h = await open(at); h.tap("Papers and dates I might miss"); h.tap("Something else"); ok("something else is asked what it is, first", /What should I remember/.test(h.say())); h.tap("Next"); ok("nothing typed: it waits", /What should I remember/.test(h.say()));
  h.d.getElementById("gmMindName").value = "Fake <b>lease</b>"; h.tap("Next"); ok("then when, by its own name, as plain words", /Fake <b>lease<\/b>: when is it due/.test(h.say()) && !h.sheet().querySelector(".gm-mine-h b"), h.say());
  h.tap("I don\u2019t know the date"); h.tap("Open my day"); ok("and it is kept by that name", JSON.parse(h.w.localStorage.getItem("gm_inbox"))[0].t === "Fake <b>lease</b>" && /Fake <b>lease<\/b>/.test(next(h)), next(h));

  // behind every door, before anything is known: no invented figure passes for the person's own (2026-12-31)
  const e0 = await open(at); e0.tap("Skip, open the app"); const at1 = x => { e0.w.goTab(x); return e0.d.getElementById("sections").textContent; };
  const m0 = at1("money"); ok("Money says it is an example, and the one step is to put in yours", /An example family/.test(m0) && /Start here/.test(m0) && /Put in your own numbers/.test(m0) && !/biggest risk first/.test(m0), m0.slice(0, 300));
  ok("Score says so too", /An example until your own numbers are in/.test(at1("score"))); ok("and the Wheel", !/from your numbers/.test(at1("wheel"))); ok("and the warning signs", /none seen yet/.test(at1("risk")));
  ok("with their own numbers in, it is theirs", (g.w.goTab("money"), !/An example family/.test(g.d.getElementById("sections").textContent)));
  for (const l of ["hi", "mr", "gu"]) { const c0 = a.w.GM_I18N[l].strings, miss = ["What\u2019s on your mind today?", "Money worries", "My family\u2019s safety", "Put it on my list", "One page fixes most of it.", "Put in your own numbers"].filter(x => !c0[x]); ok(l + ": the first minute is in the person's language", !miss.length, miss); }

  // the example life, on a machine where a real life is kept and which pairs new pages by itself
  const mine = { sovP: JSON.stringify({ name: "Zorblax", example: false }), gm_inbox: '[{"id":"r","t":"Zorblax thing"}]', gm_mine_done: "true", gm_lock: '{"on":1}', gm_sync_cfg: JSON.stringify({ url: "https://sync.securax.localhost/sync", key: "fake", user: "me" }) };
  for (const where of ["https://box-1.tail0000.ts.net/?demo", "https://site.example.test/app/?demo"]) {
    const e = await open(where, { store: mine }), before = JSON.stringify(mine), after = JSON.stringify(Object.fromEntries(Object.keys(mine).map(k => [k, e.real.getItem(k)])));
    ok("a made-up family fills it, with no question first", !e.sheet() && e.w.P.name === "Maya" && e.w.P.kids.length === 1 && e.w.S.okrs.length === 2 && e.w.gmDatedItems().length >= 3, e.w.P.name);
    ok("the real life is not read", !/Zorblax/.test(e.d.body.textContent) && !e.w.localStorage.getItem("gm_sync_cfg") && !e.w.localStorage.getItem("gm_lock"));
    e.w.localStorage.setItem("gm_note_x", "1"); e.w.P.sav = 5; e.w.store("sovP", e.w.P); if (e.w.gmHomePair) await e.w.gmHomePair(); e.w.gmSyncInit(true); ["money", "goals", "deadlines", "ops", "today"].forEach(t => e.w.goTab(t)); await sleep(1600);
    ok("nor changed, whatever is done here", after === before && JSON.stringify(Object.fromEntries(Object.keys(mine).map(k => [k, e.real.getItem(k)]))) === before && e.real.getItem("gm_note_x") === null && Object.keys(e.real).length === Object.keys(mine).length, Object.keys(e.real));
    ok("nothing is sent", !e.sent.length, e.sent); const bar = e.d.getElementById("sxDemo"); ok("it says it is an example, on every screen, with the way out", !!bar && /Example/.test(bar.textContent) && /Start mine/.test(bar.textContent)); e.w.close();
  }
  const n = await open("https://site.example.test/app/?demographics=1"); ok("only the word itself opens it", !n.d.getElementById("sxDemo") && !n.w.SXKeep.demo);
  console.log("test_first_minute: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
