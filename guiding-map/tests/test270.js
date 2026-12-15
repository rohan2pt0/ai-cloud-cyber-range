// test270: the Money tab opens on the vital few card and the money flow, as the household-lens spec says. Owner 2026-12-04:
// "I can't see the household vitals card": it was only on the Life tab. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try { w.goTab("money"); } catch (x) { ok("goTab money runs", false, x.message); }
  setTimeout(() => {
    const card = d.getElementById("gmVitCard");
    ok("the Money tab shows the vital few card", !!card);
    ok("the card leads with one action", !!(card && card.querySelector(".gm-vitals-primary")));
    ok("the Money tab shows where the money goes", /Where the money goes/.test(d.body.textContent));
    ok("the swipe for each earner is there", !!d.getElementById("gmFlowTrack"));
    const top = d.querySelector(".gm-money-top"), wf = Array.from(d.querySelectorAll(".cat-t")).find(x => /Prime Directive/.test(x.textContent));
    // lifeos-money-short (owner 2026-12-15): the step the hero points to comes first; the vitals card follows it, in view
    const cur = d.querySelector(".gm-pd-list .pd-step.current"), shut = (el) => { for (let p = el && el.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open && p.classList.contains("gm-mfold")) return true; return false; };
    ok("it comes right after the step the hero points to, never in a Money fold", !!(top && cur && card && (cur.compareDocumentPosition(top) & 4) && !shut(card)));
    console.log("test270 vital few on the Money tab: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(F ? 1 : 0);
  }, 300);
}, 1500);
