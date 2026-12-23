// test_life_balance_value: the Life balance tab shows one useful view first (queue life-balance-value, owner 2026-12-02):
// the three lowest areas, one small step each, and everything else (the 80 taps, the pictures) under "Show all areas".
// Fake data only.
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
  // in view: not inside a closed fold
  const shown = (el) => { for (let x = el.parentElement; x; x = x.parentElement) if (x.tagName === "DETAILS" && !x.open && !(el.closest("summary") && el.closest("summary").parentElement === x)) return false; return true; };
  const inView = (sel) => [...sec().querySelectorAll(sel)].filter(shown);
  w.S.wheel = { career: 8, money: 4, health: 2, family: 3, love: 6, growth: 7, fun: 7, env: 8 };
  w.goTab("wheel");
  const cards = inView(".ws-lead");
  ok("the default view shows at most three area cards, and the three lowest", cards.length === 3, "cards " + cards.length);
  const names = cards.map((c) => c.textContent);
  ok("weakest first: Health, Family, Finances", /Health/.test(names[0] || "") && /Family/.test(names[1] || "") && /Finances/.test(names[2] || ""), names.join(" | "));
  ok("each card has one next step and one button", cards.length === 3 && cards.every((c) => c.querySelectorAll(".ws-lead-b").length === 1 && c.querySelectorAll("button").length === 1));
  ok("only the first card's button is the primary one", inView(".ws-lead button.btn-p").length === 1, "primary " + inView(".ws-lead button.btn-p").length);
  ok("no score taps in view", inView(".ws-tap").length === 0, "taps " + inView(".ws-tap").length);
  ok("no picture in view", inView("#wheelSvg, #gmVitalsFlower, #gmWeekCard").length === 0);
  const all = [...sec().querySelectorAll("details > summary")].filter((s) => /Show all areas/.test(s.textContent));
  ok("there is one Show all areas control", all.length === 1, "controls " + all.length);
  if (all.length === 1) {
    all[0].parentElement.open = true;
    ok("opening it shows all eight areas, their 80 taps and the pictures", all[0].parentElement.querySelectorAll(".ws-tap").length === 80 && inView(".wheel-sliders .ws-row.ws-done").length === 8 && inView("#wheelSvg").length === 1, "areas " + inView(".wheel-sliders .ws-row.ws-done").length);
  }
  // Nothing scored: one plain first step in view, not a blank tab.
  w.S.wheel = {}; w.S.wheelAt = null; w.wheelMeasured = () => null;
  w.goTab("wheel");
  ok("with nothing scored, Score in 30 seconds is in view", inView("button.ws-quick").length === 1 && inView(".ws-lead").length === 0);
  console.log("test_life_balance_value: " + P + " passed, " + F + " failed");
  if (F) e.forEach((x) => console.log("FAIL", x));
  process.exit(F ? 1 : 0);
}, 800);
