// test273 (owner 2026-12-05, least friction; built 2027-01-01): the things a person does most, done by pressing the real buttons from Today, in no more taps than
// governance/friction_budget.json allows; everyday words give the right thing first; and in danger there is a number to call. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, ".."), html = fs.readFileSync(path.join(root, "index.html"), "utf8"), B = JSON.parse(fs.readFileSync(path.join(root, "..", "governance", "friction_budget.json"), "utf8"));
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const boot = async p => { const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://a.example/", virtualConsole: new VirtualConsole(), beforeParse(w) { const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("gm_lang", "en"); put("sovP", Object.assign({ name: "Fake", dob: "1985-01-01", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, kids: [], example: false }, p));
  w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {}; } }).window; await wait(900); return w; };
(async () => {
  let w = await boot({}), taps = 0; const $ = s => w.document.querySelector(s), all = s => [...w.document.querySelectorAll(s)], press = e => { if (!e) throw new Error("no such button"); taps++; e.click(); }, get = k => JSON.parse(w.localStorage.getItem(k) || "null");
  w.eval(fs.readFileSync(path.join(root, "vendor", "chrono-en.min.js"), "utf8"));   // the page fetches this small part by itself; here there is no network
  const home = async () => { w.gmClose(); w.goTab("today"); await wait(400); taps = 0; }, find = async (q, want) => { press(all("button").find(b => b.getAttribute("aria-label") === "Find anything")); const i = $("#gmFindIn"); i.value = q; i.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(250); const b = $("#gmFindOut button"); if (!b || !b.textContent.startsWith(want)) throw new Error("first answer to " + q + ": " + (b && b.textContent)); press(b); await wait(250); };
  const sheet = () => ($("#gmOverlay") || { textContent: "" }).textContent, DO = {
    "what-next": async () => !!all("#sections button").length && /Your numbers|next step|Show me how/i.test($("#sections").textContent),
    habit: async () => { const b = $('#sections [aria-pressed="false"][data-onclick*="tgHabit"], #sections [data-onclick*="tgHabit"], #sections [data-gm*="Habit"]'), was = JSON.stringify(get("sovS")); press(b); await wait(80); return JSON.stringify(get("sovS")) !== was; },
    money: async () => { press(all("#gmNav button").find(b => /Money/.test(b.textContent))); await wait(80); return w.eval("curTab") === "money"; },
    spend: async () => { await find("spent 450 on lunch", "Log "); const l = get("gm_spend"); return l && l[0].a === 450 && l[0].m === "lunch"; },
    remind: async () => { await find("call the bank tomorrow", "Remind me: call the bank"); return (get("gm_inbox") || []).some(x => x.t === "call the bank" && x.due); },
    pay: async () => { await find("change my pay", "Update my numbers"); return w.eval("curTab") === "money" && !!all("#sections input").length; },
    family: async () => { await find("add a child", "Add or change your family"); return all("input").length > 3 && /child|kid/i.test(w.document.body.textContent); },
    help: async () => { await find("call 1930", "Help now"); return !!$('#gmOverlay a[href="tel:112"]') && !!$('#gmOverlay a[href="tel:1930"]') || !!$('a[href="tel:112"]'); },
    backup: async () => { let asked = 0; w.gmExportNow = () => { asked++; }; await find("backup", "Save a copy"); return asked === 1; },
    papers: async () => { await find("passport", "Papers and renewals"); return w.eval("curTab") === "deadlines"; } };
  for (const j of B.journeys) { await home(); let did = false, why = ""; try { did = await DO[j.id](); } catch (e) { why = e.message; } ok(j.say + ": it happens", did, why); ok(j.say + ": at most " + j.taps + " taps", taps <= j.taps, taps); }
  ok("every journey has its walk, every walk its budget", Object.keys(DO).sort().join() === B.journeys.map(j => j.id).sort().join());
  const first = q => { const a = w.gmTypeDo(q).first[0], k = w.gmFind(q)[0]; return a ? a.t : k ? k.items[0].t : ""; };
  for (const [q, want] of Object.entries(B.first_answer)) ok('"' + q + '" gives ' + want + " first", first(q) === want, first(q));
  for (const [q, n, what] of [["paid rs 1,200 for petrol", 1200, "petrol"], ["bought milk 60", 60, "milk"], ["spent \u20b999.50", 99.5, ""]]) { const a = w.gmTypeDo(q).first[0]; a.run(); const s = get("gm_spend")[0]; ok('"' + q + '" is a spend', s.a === n && s.m === what, JSON.stringify(s)); }
  const many = get("gm_spend").length; w.gmUndo(); await wait(60); ok("and Undo takes the last one back", get("gm_spend").length === many - 1, get("gm_spend").length);
  ok("a sentence with no amount is never a spend", !/^Log /.test((w.gmTypeDo("spent the day well").first[0] || { t: "" }).t));
  w.gmHelpNow(); await wait(40); const tel = all('a[href^="tel:"]').map(a => a.getAttribute("href").slice(4)); ok("in danger in India: numbers to call, one tap each", ["112", "1930", "14416", "181", "1098", "14567"].every(n => tel.includes(n)), tel.join());
  w = await boot({ country: "United Kingdom", cur: "GBP" }); w.localStorage.setItem("gm_region", JSON.stringify("global")); w.gmHelpNow(); await wait(40); ok("elsewhere: no number that is not theirs", !w.document.querySelector('a[href^="tel:"]') && !!w.document.querySelector('a[href="https://findahelpline.com"]'));
  console.log("test273: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
