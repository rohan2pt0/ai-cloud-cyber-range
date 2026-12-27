// More languages (owner, 2026-12-27: "add more major languages to the app"): one file each, fetched only by the person who chooses
// one. English until the file is here; a plain message when it cannot come; the four built-in languages are untouched.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const GM = path.join(__dirname, ".."), DIR = path.join(GM, "i18n", "more"), html = fs.readFileSync(path.join(GM, "index.html"), "utf8");
const src = new Set(JSON.parse(fs.readFileSync(path.join(GM, "i18n", "lifeos.source.json"), "utf8")).strings);
const files = fs.readdirSync(DIR).filter(f => /^[a-z]{2}\.json$/.test(f)).sort();
const nums = (s) => (s.match(/\{n\}|\{name\}|\{\d\}|[0-9]/g) || []).sort().join("");
ok(files.length >= 14, "at least fourteen more languages: " + files.length);
ok(html.includes("window.GM_I18N_MORE = " + JSON.stringify(files.map(f => f.slice(0, 2)))), "the app lists exactly the files that exist");
files.forEach(f => {
  const c = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")), K = Object.keys(c.strings);
  ok(c._meta && c._meta.locale && c._meta.status === "beta" && /native/.test(c._meta.note), f + " names its locale, beta status and the native review still to come");
  ok(K.length >= 1700, f + " covers most of the app: " + K.length);
  ok(K.every(k => src.has(k)), f + " has only real English strings of the app");
  ok(K.every(k => String(c.strings[k]).trim() && !/[<>]/.test(c.strings[k].replace(/[<>]/g, m => k.includes(m) ? "" : m))), f + " has no empty value and no markup");
  ok(K.every(k => nums(k) === nums(c.strings[k])), f + " keeps every number and placeholder: " + K.filter(k => nums(k) !== nums(c.strings[k])).slice(0, 3).join(" | "));
});
const es = JSON.parse(fs.readFileSync(path.join(DIR, "es.json"), "utf8"));
const boot = (lang, online, saved) => { const asked = []; const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "http://localhost/",
  beforeParse(w) { Object.defineProperty(w.navigator, "languages", { get: () => [lang] }); Object.defineProperty(w.navigator, "language", { get: () => lang });
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.localStorage.setItem("gm_intro_seen", "true"); if (saved) w.localStorage.setItem("gm_lang", JSON.stringify(saved));
    w.fetch = (u) => { u = String(u); if (!/i18n\/more\//.test(u)) return Promise.reject(new Error("offline")); asked.push(u); const f = path.join(GM, u);
      return online ? Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(fs.readFileSync(f, "utf8"))) }) : Promise.reject(new Error("offline")); }; } }).window; return { w, asked }; };
const E = boot("en-GB", true), S = boot("es-MX", true), N = boot("en-GB", false), T = boot("zh-TW", true), H = boot("hi-IN", true), G = boot("en-GB", false, "ta");
setTimeout(() => {
  const nav = (x) => x.w.document.getElementById("gmNav").textContent, sw = (x) => x.w.document.querySelector(".gm-lang");
  ok(E.asked.length === 0 && H.asked.length === 0, "nothing is fetched for an English or a Hindi phone");
  ok(S.w.gmLang() === "es" && S.w.document.documentElement.lang === "es" && nav(S).includes(es.strings.Today), "a Spanish phone opens in Spanish by itself");
  ok(T.w.gmLang() === "en", "a phone in traditional characters is not given simplified ones");
  ok(G.w.gmLang() === "en" && JSON.parse(G.w.localStorage.getItem("gm_lang")) === "ta" && nav(G).includes("Today"), "a chosen language that cannot come leaves readable English and the choice is kept");
  E.w.goTab("ops"); N.w.goTab("ops");
  ok(/More languages/.test(sw(E).textContent) && !sw(E).querySelector("details").open && sw(E).querySelector("details").querySelectorAll("button").length === files.length, "the others wait folded under More languages");
  sw(E).querySelector('button[lang="fr"]').click(); sw(N).querySelector('button[lang="fr"]').click();
  setTimeout(() => {
    ok(E.w.gmLang() === "fr" && E.asked.length === 1 && JSON.parse(E.w.localStorage.getItem("gm_lang")) === "fr", "one tap fetches French once, switches and remembers");
    ok(N.w.gmLang() === "en" && /Français needs the internet once/.test(sw(N).textContent), "with no signal it says so and stays in English");
    E.w.gmSetLang("mr"); ok(E.w.gmLang() === "mr", "a built-in language still switches at once");
    E.w.gmSetLang("en"); ok(nav(E).includes("Today"), "and English comes back");
    console.log("test_more_languages: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
  }, 500);
}, 2200);
