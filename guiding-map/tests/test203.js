// test203: one thought for the day (queue daily-thought). It is drawn from the person's lowest-scored wheel area, so it
// meets them where they are; the same date gives the same line on every device (indexed by the day of the year); and the
// Menu switch (gm_thought_off) can hide it. The career batch (career-4 upward) adds 44 more lines and the money batch
// (money-4 upward) adds 43 more, all from named public-domain passages. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.location.reload = () => {};
  } });
setTimeout(() => {
  const w = dom.window;
  // 1. the thoughts ship inlined: 3 seeds for each wheel area, plus 44 career lines (career-4 upward) and 43 money
  //    lines (money-4 upward)
  const all = (w.GM_THOUGHTS && Array.isArray(w.GM_THOUGHTS.thoughts)) ? w.GM_THOUGHTS.thoughts : [];
  ok("the thoughts are inlined", all.length === 111, String(all.length));
  const areas = {}; all.forEach(t => { areas[t.area] = (areas[t.area] || 0) + 1; });
  ok("every wheel area has three thoughts, career has 47 and money has 46",
    w.WHEEL_DIMS.every(d => areas[d[0]] === (d[0] === "career" ? 47 : (d[0] === "money" ? 46 : 3))), JSON.stringify(areas));
  const sources = all.every(t => t.id && t.who && t.src && t.text && t.text.length < 140);
  ok("every thought has an id, who, src and a short text", sources);
  // 1b. the 44 new career lines run career-4 to career-47, from named public-domain passages, with no repeated line
  const career = all.filter(t => t.area === "career");
  const ids = new Set(career.map(t => t.id));
  const idsOk = Array.from({ length: 47 }, (_, i) => "career-" + (i + 1)).every(id => ids.has(id));
  ok("career has ids career-1 up to career-47", idsOk && career.length === 47);
  const allowed = ["Bhagavad Gita ", "Katha Upanishad ", "Isha Upanishad ", "Taittiriya Upanishad ", "Tirukkural ",
    "Dhammapada ", "Meditations ", "Seneca, Letter ", "Enchiridion ", "Analects ", "Tao Te Ching ", "Mencius ",
    "Tagore, Gitanjali ", "Tagore, Stray Birds ", "Thoreau, Walden", "Emerson, "];
  const named = career.every(t => allowed.some(p => t.src.indexOf(p) === 0));
  ok("every career source is a named public-domain passage", named,
    career.filter(t => !allowed.some(p => t.src.indexOf(p) === 0)).map(t => t.src).join(", "));
  const srcText = {}; let dup = "";
  all.forEach(t => { const k = t.src + "||" + t.text; if (srcText[k]) dup = k; srcText[k] = 1; });
  ok("no source-and-text pair repeats", !dup, dup);
  const texts = {}; let tdup = "";
  career.forEach(t => { if (texts[t.text]) tdup = t.text; texts[t.text] = 1; });
  ok("no career line repeats", !tdup, tdup);
  // 1d. the 43 new money lines run money-4 to money-46, from named public-domain passages, with no repeated line
  const money = all.filter(t => t.area === "money");
  const mids = new Set(money.map(t => t.id));
  const midsOk = Array.from({ length: 46 }, (_, i) => "money-" + (i + 1)).every(id => mids.has(id));
  ok("money has ids money-1 up to money-46", midsOk && money.length === 46);
  const moneyAllowed = allowed.concat(["Discourses ", "Kabir, ", "Vivekananda, ", "Franklin, "]);
  const mNamed = money.every(t => moneyAllowed.some(p => t.src.indexOf(p) === 0));
  ok("every money source is a named public-domain passage", mNamed,
    money.filter(t => !moneyAllowed.some(p => t.src.indexOf(p) === 0)).map(t => t.src).join(", "));
  const mtexts = {}; let mtdup = "";
  money.forEach(t => { if (mtexts[t.text]) mtdup = t.text; mtexts[t.text] = 1; });
  ok("no money line repeats", !mtdup, mtdup);
  // 2. the same date gives the same thought; the next day gives another
  w.S = w.S || {}; w.S.wheel = {};
  const a = w.gmThought("2026-06-01"), b = w.gmThought("2026-06-01"), c = w.gmThought("2026-06-02");
  ok("the same date gives the same thought", a && b && a.id === b.id, a && a.id);
  ok("the next day gives another thought", c && a && c.id !== a.id, c && c.id);
  // 3. a low health score picks a health thought
  w.S.wheel = { career: 8, money: 8, health: 1, family: 8, love: 8, growth: 8, fun: 8, env: 8 };
  const h = w.gmThought("2026-06-01");
  ok("a low health score picks a health thought", h && h.area === "health", h && h.area);
  w.S.wheel = { career: 1, money: 8, health: 8, family: 8, love: 8, growth: 8, fun: 8, env: 8 };
  const h2 = w.gmThought("2026-06-01");
  ok("a low career score picks a career thought", h2 && h2.area === "career", h2 && h2.area);
  // 4. it shows on Today, and the Menu switch hides it
  w.localStorage.removeItem("gm_thought_off");
  w.goTab("today"); w.renderAll();
  const shown = w.document.querySelector(".gm-thought");
  ok("the daily thought shows on Today", !!shown && /\u00b7/.test(shown.textContent), shown && shown.textContent);
  w.localStorage.setItem("gm_thought_off", "true");
  w.renderAll();
  ok("the switch (gm_thought_off) hides it", !w.document.querySelector(".gm-thought"));
  console.log("test203 daily thought: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 4000);
