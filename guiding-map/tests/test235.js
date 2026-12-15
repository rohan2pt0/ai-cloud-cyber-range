// test235: the Life balance tab leads with value, not 80 tap buttons (owner 2026-12-02). The lowest-scored area is named
// with its score and one small step, one tap adds that step to Today's habits, a measured-from-your-numbers score fills in
// for an unscored area, and the 1-10 rows fold under "Rescore an area". Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2");
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections");
  // Scored: Health is clearly the weakest.
  w.S.wheel = { career: 8, money: 7, health: 2, family: 6, love: 6, growth: 7, fun: 7, env: 8 };
  w.goTab("wheel");
  const lead = sec().querySelector(".ws-lead");
  ok("the tab leads with a card, not only the picture", !!lead, lead ? "card" : "none");
  ok("it names the lowest-scored area and its score", lead && /Health/.test(lead.textContent) && /2\/10/.test(lead.textContent), lead && lead.textContent);
  ok("it shows the one small step for that area", lead && /check-up/.test(lead.textContent), lead && lead.textContent);
  const add = lead && [...lead.querySelectorAll("button")].find(b => /Add to my three/.test(b.textContent));
  ok("it offers one button: Add to my three", !!add, add ? add.textContent : "none");
  // The 1-10 rows are folded, not 80 buttons up front.
  ok("the 1-10 rows fold under Rescore an area", !!sec().querySelector("details.ws-fold") && /Rescore an area/.test(sec().querySelector("details.ws-fold").textContent), "folded");
  add && add.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  ok("tapping it adds the step as a habit", w.S.myThree && w.S.myThree.length === 1 && w.S.myThree[0].id === "mt_health", JSON.stringify(w.S.myThree));
  ok("and ticks it on Today", w.todayChecks().indexOf("mt_health") >= 0, JSON.stringify(w.todayChecks()));
  w.goTab("today");
  const mine = sec().querySelector(".hab-mine");
  ok("the added habit shows on Today, ticked", mine && /check-up/.test(mine.textContent) && mine.querySelector(".hab-chk") && mine.querySelector(".hab-chk").getAttribute("aria-pressed") === "true", mine ? mine.textContent : "none");
  // Measured: no tap, but the numbers fill the area in.
  w.S.wheel = {}; w.S.wheelAt = null;
  w.wheelMeasured = (k) => (k === "health" ? 3 : null);
  w.goTab("wheel");
  const lead2 = sec().querySelector(".ws-lead");
  ok("with no taps, a measured area still leads", lead2 && /Health/.test(lead2.textContent) && /3\/10/.test(lead2.textContent), lead2 && lead2.textContent);
  ok("and it says the score came from your numbers", lead2 && /from your numbers/.test(lead2.textContent), lead2 && lead2.textContent);
  console.log("test235 life balance leads with value: " + P + " passed, " + F + " failed");
  if (F) e.forEach(x => console.log("FAIL", x));
  process.exit(F ? 1 : 0);
}, 800);
