// test246: the Today "Start here" card stops repeating the three small things listed right below it; it names only the two
// one-time steps (share bank messages once, open Goals on Sunday) (queue today-start-here-twice).
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const prof = { name: "Fake Person", dob: "1985-04-10", country: "India", cur: "INR",
  gross: 200000, net: 150000, exp: 80000, sav: 500000, nw: 3000000, loans: [], ret: 55, tsav: 20, example: false };
const run = (facts) => new Promise((res) => {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
      w.localStorage.setItem("gm_facts", JSON.stringify(facts || {}));
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.URL.createObjectURL = () => "blob:x"; } });
  setTimeout(() => { const w = dom.window; w.renderAll(); res({ w }); }, 700);
});
(async () => {
  const { w } = await run({});
  const card = w.document.querySelector("#sections .gm-start");
  ok(!!card, "the Start here card shows on Today");
  if (card) {
    ok(/Start here: two things, once/.test(card.textContent), "the title names two things, once");
    ok(card.querySelectorAll("li").length === 2, "exactly two list items");
    ok(!/tick your three/i.test(card.textContent), "it does not repeat the three small things");
    ok(/share your bank messages/i.test(card.textContent), "it keeps the share-bank-messages step");
    ok(/open Goals/i.test(card.textContent), "it keeps the open-Goals-on-Sunday step");
    const btn = card.querySelector("button");
    ok(!!btn && /hide this/i.test(btn.textContent), "the hide button is there");
    w.gmStartDone();
    ok(w.localStorage.getItem("gm_start_done") === "true", "hiding sets gm_start_done");
    ok(!w.document.querySelector("#sections .gm-start"), "the card is gone after hiding");
  }
  console.log("test246 Start here card names two one-time steps: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
