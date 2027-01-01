// test_thought_in_my_language (31 Dec 2026): the first thing a person reads each day was in English in every language. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(M, "index.html"), "utf8"), all = JSON.parse(fs.readFileSync(path.join(M, "thoughts", "thoughts.json"), "utf8")).thoughts, one = all[3], dir = path.join(M, "i18n", "thoughts");
// the files
const need = new Set(all.flatMap(t => [t.text, t.who, t.src])), langs = fs.existsSync(dir) ? fs.readdirSync(dir).map(f => f.slice(0, 2)) : [], SCRIPT = { hi: /[\u0900-\u097f]/, mr: /[\u0900-\u097f]/, gu: /[\u0a80-\u0aff]/ };
ok("the three home languages have theirs", ["hi", "mr", "gu"].every(l => langs.includes(l)), langs);
for (const l of langs) { const s = JSON.parse(fs.readFileSync(path.join(dir, l + ".json"), "utf8")).strings, k = Object.keys(s);
  ok(l + ": nine lines in ten or more are there", all.filter(t => s[t.text]).length >= all.length * 0.9, all.filter(t => s[t.text]).length); ok(l + ": every key is a line of today's list", k.every(x => need.has(x)), k.filter(x => !need.has(x)).slice(0, 3));
  ok(l + ": words only, no markup or address", k.every(x => !/[<>`]|https?:|&\w+;/.test(s[x]))); if (SCRIPT[l]) ok(l + ": in its own script", k.every(x => x === "Life OS" || SCRIPT[l].test(s[x])), k.filter(x => !SCRIPT[l].test(s[x])).slice(0, 3)); }
for (const [l, w] of [["hi", "प्रेरणा: "], ["mr", "प्रेरणा: "], ["gu", "પ્રેરણા: "]]) { const s = JSON.parse(fs.readFileSync(path.join(dir, l + ".json"), "utf8")).strings; ok(l + ": \"After\" someone says who inspired it, never a time", Object.keys(s).filter(k => /^After /.test(k)).every(k => s[k].startsWith(w))); ok(l + ": our name stays as written", s["Life OS"] === "Life OS"); }
ok("published, and kept offline for the person who reads it", /"i18n\/thoughts"/.test(fs.readFileSync(path.join(M, "..", "tools", "pwa_publish.py"), "utf8")) && (fs.readFileSync(path.join(M, "sw.js"), "utf8").match(/i18n\\\/\(more\|thoughts\)/g) || []).length === 2);
// the app
const open = (lang, store, answer) => { const asked = []; const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {};
  w.fetch = u => { asked.push(String(u)); return /i18n\/thoughts\//.test(u) && answer ? Promise.resolve({ ok: true, json: () => Promise.resolve(answer) }) : Promise.reject(new Error("offline")); };
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_lang", JSON.stringify(lang)); w.localStorage.setItem("gm_thoughts", JSON.stringify({ seen: [], next: Object.assign({ id: one.id, text: one.text, who: one.who }, store) })); } }).window; w.asked = asked; return w; };
const fake = { strings: Object.fromEntries(all.map(t => [t.text, "नकली " + t.id])) }; fake.strings[one.who] = "नकली नाम"; fake.strings[all[0].text] = '<img src=x onerror="window.bad=1">';
const hi = open("hi", {}, fake), en = open("en", { say: "नकली पुराना", by: "कोई" }, fake), off = open("hi", {}, null);
setTimeout(() => {
  try {
    const q = w => (w.goTab("today"), w.document.querySelector(".gm-thought blockquote").textContent), th = w => w.asked.filter(u => /i18n\/thoughts/.test(u)), kept = w => JSON.parse(w.localStorage.getItem("gm_thoughts")).next;
    q(hi); setTimeout(() => { try {
      ok("Hindi reads its thought in Hindi", hi.document.querySelector(".gm-thought blockquote").textContent === "नकली " + one.id, hi.document.querySelector(".gm-thought").textContent);
      ok("and who said it", /नकली नाम/.test(hi.document.querySelector(".gm-thought figcaption").textContent)); ok("asked for once, by name", th(hi).length === 1 && th(hi)[0] === "i18n/thoughts/hi.json", th(hi));
      ok("the next one waits for the opening screen in Hindi, beside its English", kept(hi).say === fake.strings[kept(hi).text] && all.some(t => t.text === kept(hi).text), JSON.stringify(kept(hi))); ok("nothing in a file can run", !hi.bad && !hi.document.querySelector(".gm-thought img"));
      ok("English asks for nothing, and an old Hindi line does not stay behind", !th(en).length && !kept(en).say && q(en) === one.text); ok("with no signal, English stands", q(off) === one.text && !kept(off).say);
      hi.gmSetLang("en"); ok("back to English, at once and on the next opening", q(hi) === one.text && !kept(hi).say, q(hi));
    } catch (e) { ok("the walk ends", false, e.stack); }
      console.log("test_thought_in_my_language: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0); }, 250);
  } catch (e) { ok("the walk begins", false, e.stack); process.exit(1); }
}, 1300);
