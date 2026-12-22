// test282: Ask's advisors are calm: the Ask tab shows no strip of chips, and the "change" sheet leads with the four
// most used advisors, the other 22 folded under one "More (22)". Choosing one still works. Owner 2026-12-07
// (friction kz1-ask-advisor-chips; queue visual-feel-sweep, slice 2). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 1, ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try { w.goTab("ask"); } catch (x) { ok("goTab ask runs", false, x.message); }
  setTimeout(() => {
    ok("the Ask tab has its question box", !!d.getElementById("askQ"));
    ok("the Ask tab shows no strip of advisor chips", d.querySelectorAll(".chips .chip[data-k]").length === 0);
    ok("one quiet line names who answers", /Answering as\s*General/.test((d.getElementById("askWhoLine") || {}).textContent || ""));
    ok("gmAskChange is exposed", typeof w.gmAskChange === "function");
    if (w.gmAskChange) w.gmAskChange();
    const ov = d.getElementById("gmOverlay");
    ok("change opens the sheet", !!ov);
    const all = ov ? Array.from(ov.querySelectorAll(".gm-ask-pick[data-k]")) : [];
    const N = 1 + w.GM_ADVISORS.advisors.length;   // General + the one registry (agents/advisors.json; AI Council 2026-12-21)
    ok("every advisor in the registry is offered, with General", all.length === N && N >= 26, all.length);
    const fold = ov && ov.querySelector("details");
    const shown = all.filter(b => !fold || !fold.contains(b));
    ok("exactly four advisors are in view before any tap", shown.length === 4, shown.length);
    ok("General leads", shown.length && shown[0].getAttribute("data-k") === "general", shown.length && shown[0].getAttribute("data-k"));
    const hidden = fold ? fold.querySelectorAll(".gm-ask-pick[data-k]").length : 0;
    const sum = fold && fold.querySelector("summary");
    ok("the rest fold under More (n)", !!sum && /^More \(\d+\)$/.test(sum.textContent.trim()), sum && sum.textContent);
    ok("More's count matches the hidden number", !!sum && sum.textContent.trim() === "More (" + hidden + ")" && hidden === N - 4, sum && sum.textContent + " / " + hidden);
    ok("the fold starts closed", !!fold && !fold.open);
    // choosing a folded advisor works as before
    if (sum) sum.click();
    ok("More opens the rest", !!fold && fold.open);
    const tax = fold && fold.querySelector('.gm-ask-pick[data-k="tax"]');
    ok("Tax sits in the fold", !!tax);
    if (tax) tax.click();
    ok("the tap sets the advisor", /Tax/.test((d.getElementById("askWho") || {}).textContent || ""), (d.getElementById("askWho") || {}).textContent);
    ok("the sheet closes after the choice", !d.getElementById("gmOverlay"));
    // a folded choice opens the fold next time, so the chosen one is in sight
    w.gmAskChange();
    const fold2 = d.querySelector("#gmOverlay details");
    ok("a folded choice reopens with the fold open", !!fold2 && fold2.open);
    const on = d.querySelector('#gmOverlay .gm-ask-pick[data-k="tax"]');
    ok("the chosen advisor is marked", !!on && on.getAttribute("aria-pressed") === "true");
    // choosing a lead advisor works too
    const fin = d.querySelector('#gmOverlay .gm-ask-pick[data-k="finance"]');
    if (fin) fin.click();
    ok("a lead advisor can be chosen", /Finance/.test((d.getElementById("askWho") || {}).textContent || ""));
    console.log("test282 Ask advisors fold: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(F ? 1 : 0);
  }, 300);
}, 1500);
