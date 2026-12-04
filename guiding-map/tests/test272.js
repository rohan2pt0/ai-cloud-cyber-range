// test272: the Wheel tab opens on "Life vitals", seven bars, weakest first for the vital few of a good life; the weakest
// bar names one system to fix it. Owner 2026-12-04 (queue picture-vitals). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 1, ret: 60, example: false };
// No exercise this week, a full 56 h of sleep, and a check-up this year. Fake values only.
const week = { sleep: 56, work: 45, commute: 7, family: 10, partner: 4, health: 0, growth: 2, fun: 8, home: 7 };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_week", JSON.stringify(week));
    w.localStorage.setItem("gm_checkup_at", new Date().toISOString());
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  ok("gmLifeVitals is exposed", typeof w.gmLifeVitals === "function");
  ok("gmLifeVitalsHTML is exposed", typeof w.gmLifeVitalsHTML === "function");
  const money = [{ key: "emergency months", label: "Emergency fund", value: 12, base: 2 }];
  const rows = w.gmLifeVitals ? w.gmLifeVitals(week, money) : [];
  ok("there are seven vitals", rows.length === 7, rows.length);
  const keys = rows.map(r => r.key);
  ["sleep", "movement", "people", "money", "growth", "rest", "checkup"].forEach(k => ok("has the " + k + " row", keys.indexOf(k) >= 0));
  ok("every score is between 0 and 1", rows.every(r => r.score >= 0 && r.score <= 1), rows.map(r => r.key + ":" + r.score).join(","));
  const mv = rows.filter(r => r.key === "movement")[0];
  ok("zero movement scores zero", !!mv && mv.score === 0, mv && mv.score);
  ok("zero movement is the shortest petal", rows.length === 7 && Math.min.apply(null, rows.map(r => r.score)) === 0);
  ok("movement names the one system to fix", !!mv && /walk/i.test(mv.system), mv && mv.system);
  const none = w.gmLifeVitals ? w.gmLifeVitals(week, []) : null;
  const money0 = none && none.filter(r => r.key === "money")[0];
  ok("money reads zero with no money rows", !!money0 && money0.score === 0, money0 && money0.score);

  const flower = w.gmLifeVitalsHTML ? w.gmLifeVitalsHTML() : "";
  const tmp = d.createElement("div"); tmp.innerHTML = flower;
  ok("the card is a road-col named Life vitals", /Life vitals/.test(tmp.textContent));
  const bars = tmp.querySelectorAll(".gm-vital-bar");
  ok("seven bars, one per vital", bars.length === 7, bars.length);
  ok("each bar says its label and have of healthy", bars.length === 7 && Array.prototype.every.call(bars, b =>
    /(Sleep|Movement|People|Money|Growth|Rest|Check-up)/.test(b.getAttribute("title") || "") && / of /.test(b.getAttribute("title") || "")));
  ok("weakest first: the first bar is the shortest", bars.length && bars[0].getAttribute("data-key") === "movement", bars.length && bars[0].getAttribute("data-key"));
  ok("no decorative flower is left", !tmp.querySelector(".gm-petal, .gm-petal-ghost"));
  ok("the shortest petal names its system", /Movement/.test(tmp.textContent) && /walk/i.test(tmp.textContent));
  ok("the numbers are one tap away", /How we worked this out/.test(tmp.textContent));
  ok("a row reads as have of floor", /Sleep 56 h of 49 h a week/.test(tmp.textContent), (tmp.textContent.match(/Sleep[^A-Z]*/) || [""])[0]);

  try { w.goTab("wheel"); } catch (x) { ok("goTab wheel runs", false, x.message); }
  setTimeout(() => {
    const card = d.getElementById("gmVitalsFlower");
    ok("the Wheel tab opens on Life vitals", !!card && /Life vitals/.test(card.textContent));
    ok("the vitals are drawn as bars against a healthy mark", !!(card && card.querySelectorAll(".gm-vital-bar").length === 7));
    const wk = d.getElementById("gmWeekCard") || d.querySelector(".ws-lead");
    ok("it sits above the week card", !!(card && wk && (card.compareDocumentPosition(wk) & 4)));
    // review fix: the check-up petal can be filled with one tap, and the flower follows the week's hours
    w.localStorage.removeItem("gm_checkup_at"); w.goTab("wheel");
    const btn = Array.from(d.querySelectorAll("#gmVitalsFlower button")).find(b => /check-up this year/.test(b.textContent));
    ok("an empty check-up petal offers one tap to fill it", !!btn);
    if (btn) btn.click();
    ok("the tap records today's check-up", /^\d{4}-\d{2}-\d{2}$/.test(JSON.parse(w.localStorage.getItem("gm_checkup_at") || '""') || w.localStorage.getItem("gm_checkup_at") || ""), w.localStorage.getItem("gm_checkup_at"));
    ok("after the tap the button is gone", !Array.from(d.querySelectorAll("#gmVitalsFlower button")).some(b => /check-up this year/.test(b.textContent)));
    w.gmWeekSet("health", 0);
    ok("changing the week's hours redraws the flower", /Movement: /.test((d.querySelector("#gmVitalsFlower .gm-vitals-line") || {}).textContent || ""));
    console.log("test272 Life vitals: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(F ? 1 : 0);
  }, 300);
}, 1500);
