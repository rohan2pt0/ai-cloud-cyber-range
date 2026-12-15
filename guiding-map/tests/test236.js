// test236: Life balance slice 2 (owner 2026-12-02). A whole rescore is three taps per area, one area a screen
// (Low/OK/Good store 3/6/8, a fine-tune 1-10 folds away); every rescore keeps a short history so each area shows
// its recent trend; and once a week Today asks one soft question about the weakest area, one tap and it is gone.
// Fake data only; S.wheel starts empty.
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
const click = (w, el) => el && el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections");
  // 1. Score in 30 seconds: one area a screen, three quick taps.
  w.goTab("wheel");
  w.gmWheelRescore(0);
  const ov = () => d.getElementById("gmOverlay");
  const tap = (label) => [...ov().querySelectorAll(".wr-tap")].find(b => b.textContent.trim().toLowerCase().indexOf(label) === 0);
  ok("the rescore opens one area a screen, with three quick taps", !!ov() && ov().querySelectorAll(".wr-tap").length === 3, ov() && ov().textContent.slice(0, 40));
  click(w, tap("low"));
  ok("a Low tap stores 3", w.S.wheel && w.S.wheel.career === 3, JSON.stringify(w.S.wheel));
  const head = ov() && ov().querySelector(".wr-head");
  ok("and moves straight to the next area", !!head && /Finances/.test(head.textContent), head && head.textContent);
  click(w, tap("ok"));
  ok("an OK tap stores 6", w.S.wheel && w.S.wheel.money === 6, JSON.stringify(w.S.wheel));
  click(w, tap("good"));
  ok("a Good tap stores 8", w.S.wheel && w.S.wheel.health === 8, JSON.stringify(w.S.wheel));
  const fine = ov() && ov().querySelector("details.wr-fine");
  ok("the fine-tune 1-10 folds away", !!fine && fine.open === false && ov().querySelectorAll("details.wr-fine .ws-tap").length === 10, fine && "open=" + fine.open);
  w.gmClose();

  // 2. History: each rescore is kept, capped at 12, and an area shows its recent trend.
  for (let i = 0; i < 20; i++) w.whl(i % 8, (i % 10) + 1);
  ok("a rescore is added to the history", Array.isArray(w.S.wheelHist) && w.S.wheelHist.length > 0, JSON.stringify((w.S.wheelHist || []).length));
  ok("the history is capped at 12", w.S.wheelHist.length === 12, String(w.S.wheelHist.length));
  w.whl(0, 5); w.whl(0, 8);
  w.goTab("wheel");
  ok("an area shows a sparkline of its recent scores", !!sec().querySelector(".ws-spark"), "spark");
  const delta = sec().querySelector(".ws-delta");
  ok("and the change since last time", !!delta && /\+3/.test(delta.textContent), delta && delta.textContent);

  // 3. The weekly pulse on Today: one soft line, one tap, then gone for the week.
  w.S.wheelPulseWeek = undefined;
  w.goTab("today");
  const line = sec().querySelector(".wp-line");
  ok("Today asks one soft question about an area", !!line && /feel this week\?/.test(line.textContent), line && line.textContent);
  ok("with three quiet taps", !!line && line.querySelectorAll(".wp-tap").length === 3, line && String(line.querySelectorAll(".wp-tap").length));
  click(w, line && [...line.querySelectorAll(".wp-tap")].find(b => /low/i.test(b.textContent)));
  w.goTab("today");
  ok("one tap stores it and the line is gone for the week", !sec().querySelector(".wp-line"), "gone");

  console.log("test236 life balance scores in 30 seconds and remembers: " + P + " passed, " + F + " failed");
  if (F) e.forEach(x => console.log("FAIL", x));
  process.exit(F ? 1 : 0);
}, 800);
