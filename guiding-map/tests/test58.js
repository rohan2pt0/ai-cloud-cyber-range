// v58: Life OS visual standard, slice 2. Life Map, Money and Career open with one calm hero tile,
// the explanation is folded under "How this works", and no status is shouted in capitals.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, rent1: 0, rent2: 0, pname: "FakePartner", pdob: "1992-01-10", psal: 50000, parents: false,
  kids: [{ name: "FakeKid", dob: "2022-03-01" }], loans: [{ type: "Home Loan", remaining: 1000000, rate: 8.5, emi: 20000, tenure: 120 }],
  ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections");
  const checkTab = (id, label) => {
    w.goTab(id);
    const s = sec().querySelector(".section.active");
    const hero = s.querySelector(".gm-hero");
    ok(label + ": exactly one hero tile", s.querySelectorAll(".gm-hero").length === 1);
    ok(label + ": the hero opens the tab, before its first card", !!hero && s.firstElementChild === hero, s.firstElementChild && s.firstElementChild.className);
    const how = s.querySelector("details.gm-how");
    ok(label + ": the explanation is folded, closed, under How this works", !!how && !how.open && /How this works/.test(how.querySelector("summary").textContent));
    ok(label + ": no 'most-validated' credential pill", !/most-validated/i.test(s.textContent));
    ok(label + ": no status is shouted in capitals", !/\b(CATCHING UP|AHEAD)\b/.test(s.textContent), s.textContent.slice(0, 200));
  };
  // calm Life map (owner 2026-12-14, test332): the picture of where the money sits leads and the percent hero is gone; the
  // hero tile, its benchmark meaning and How this works still hold on the full layout ("Show everything", gm_calm false)
  w.localStorage.setItem("gm_calm", "false");
  checkTab("life", "Life Map");
  w.goTab("life");
  const life = sec().querySelector(".section.active");
  // the hero is retirement savings against the on-track path for this age, from the one retirement engine (audit F37, test349)
  ok("Life Map: the hero means retirement savings on track for your age", /Retirement savings on track for your age/.test(life.textContent));
  ok("Life Map: the hero shows rupees held of rupees on track", /^of ₹[\d,]+$/.test(((life.querySelector(".gm-hero-u") || {}).textContent || "").trim()), (life.querySelector(".gm-hero-u") || {}).textContent);
  w.localStorage.removeItem("gm_calm");
  w.goTab("life");
  const calmLife = sec().querySelector(".section.active");
  ok("Life Map, calm: the picture leads", !!calmLife.firstElementChild && calmLife.firstElementChild.classList.contains("gm-mix"), calmLife.firstElementChild && calmLife.firstElementChild.className);
  ok("Life Map, calm: How this works is still one fold away", !!calmLife.querySelector("details.gm-calm-more details.gm-how"));
  checkTab("money", "Money");
  checkTab("career", "Career");

  w.goTab("money");
  const money = sec().querySelector(".section.active");
  // calm Money (owner 2026-12-10, test319): the hero is the months of spending set aside; the step in the money sequence
  // stays one tap away, marked "You are here" inside the More fold, and the one action sits on the Do this next card
  ok("Money: the hero means the months set aside", /Of spending set aside/.test((money.querySelector(".gm-hero") || {}).textContent || ""));
  ok("Money: the hero counts the months of the goal", /of \d+ months/.test((money.querySelector(".gm-hero-u") || {}).textContent || ""), (money.querySelector(".gm-hero-u") || {}).textContent);
  ok("Money: the current step is still marked in the money sequence", !!money.querySelector(".gm-pd-list .pd-step.current") && /You are here/.test(money.textContent));

  w.goTab("career");
  const career = sec().querySelector(".section.active");
  ok("Career: the hero means the honest monthly package", /Your honest monthly package/.test(career.textContent));

  console.log("test58 calm life map, money and career: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
