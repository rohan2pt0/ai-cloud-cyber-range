// test_daily_use: the app is usable every day (owner 2026-12-25: "usable before 30.12.26, 80/20"). The bottom bar has no door that
// needs a laptop; Today is the step, then the three, then everything else; a spend is logged and the person is back where they
// were; a note half-written is never thrown away by logging a spend. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true, beforeParse(w) {
  w.localStorage.setItem("sovP", JSON.stringify({ name: "Test", cur: "INR", country: "India" })); w.localStorage.setItem("gm_mine_done", "true");
  w.matchMedia = (q) => ({ matches: /max-width/.test(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
} });
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(700); const w = dom.window, d = w.document, spends = () => JSON.parse(w.localStorage.getItem("gm_spend") || "[]");
  w.goTab("today"); await wait(50);
  const bar = [...d.querySelectorAll("#gmNav button")].map(b => b.textContent.trim());
  ok("the bar: Today, Notes, Goals, Money, More", bar.join() === "Today,Notes,Goals,Money,More", bar.join());
  const seq = [".gm-greet", ".gm-t2-next", ".gm-d3", ".gm-t2-later"].map(s => d.querySelector("#sections " + s));
  ok("Today: greeting, the step, the three, then Later", seq.every(Boolean) && seq.every((x, i) => !i || (seq[i - 1].compareDocumentPosition(x) & 4)));
  ok("Hard to start? shares the button's row", !!d.querySelector("#sections .gm-t2-acts > details.gm-t2-focus"));
  // a spend alone: logged once, back on Today, no empty note kept
  const notes = () => (w.localStorage.getItem("gm_inbox") || "[]"), before = notes();
  d.getElementById("gmNoteFab").click(); await wait(60);
  ok("the + opens the page to write on", !!d.getElementById("gmNoteEditor"));
  d.querySelector('#gmNoteEditor [aria-label="Spend"]').click(); await wait(30);
  d.getElementById("gmSpAmt").value = "250"; ok("a spend is logged", w.gmNoteSpendLog() === true); await wait(60);
  ok("once, with its amount", spends().length === 1 && spends()[0].a === 250, JSON.stringify(spends()));
  ok("and the person is back where they were", !d.getElementById("gmNoteEditor") && w.curTab === "today");
  ok("the words say it was logged", /250 logged to Money/.test((d.getElementById("gmToast") || {}).textContent || ""), (d.getElementById("gmToast") || {}).textContent);
  ok("no empty note is kept", notes() === before);
  // words already typed: the page stays, nothing is lost
  d.getElementById("gmNoteFab").click(); await wait(60);
  const body = d.querySelector("#gmNoteEditor .gm-ne-body"); body.value = "half a thought";
  d.querySelector('#gmNoteEditor [aria-label="Spend"]').click(); await wait(30);
  d.getElementById("gmSpAmt").value = "90"; w.gmNoteSpendLog(); await wait(60);
  ok("a half-written note stays open after a spend", !!d.getElementById("gmNoteEditor") && spends().length === 2 && /half a thought/.test(d.getElementById("gmNoteEditor").querySelector(".gm-ne-body").value + notes()));
  console.log(`test_daily_use: ${P} passed, ${F} failed`); if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); } process.exit(0);
})().catch(x => { console.log("test_daily_use crashed: " + (x && x.stack || x)); process.exit(1); });
