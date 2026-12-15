// test194: Money tab calm at a glance (money-calm, slice 1 of 1; owner 2026-11-30). On a phone the Money tab ran about
// 5,000px and three blocks alone were 3,400px, so the eye could not find the next step. Now each of the three long
// blocks ("Where your money went", "What you really spend", "Two of you") keeps one plain line with its key rupee
// figure and folds everything else under a shut 44px "Open"; nothing inside is lost. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const iso = (days) => { const d = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: iso(-Math.round(38 * 365.25)), pname: "Fake Partner", pdob: iso(-Math.round(37 * 365.25)), country: "India", cur: "INR",
  gross: 300000, net: 200000, exp: 90000, sav: 400000, nw: 2500000, kids: [], loans: [], ret: 60, tsav: 20, example: false,
  earners: 2, psal: 100000, mine: { mf: 500000, fd: 100000, term: 30000000, health: 1000000, epf: 1000000 },
  partner: { net: 100000, gross: 150000, mf: 200000, fd: 50000, term: 4000000, health: 500000 }, rent1: 0, rent2: 0 };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.S = w.S || { okrs: [] }; w.S.okrs = [];
  // three spends read from messages, so "Where your money went" has last month's figure without typing
  w.gmSpendRead("Rs 1,000 spent on HDFC Bank Credit Card XX0202 at AMAZON\n\nRs 2,000 spent on HDFC Bank Credit Card XX0202 at AMAZON\n\nRs 3,000 spent on HDFC Bank Credit Card XX0202 at AMAZON");
  w.goTab("money"); w.renderAll();
  const one = (sel) => d.querySelector(sel);

  // 1. Where your money went: one plain line with the month's rupees, everything else folded shut
  const wsum = one(".gm-spend-sum"), wfold = one("details.gm-spend-fold");
  ok("Where your money went starts with one plain summary line holding the key rupee figure",
    !!wsum && /₹6,000/.test(wsum.textContent) && /spends/.test(wsum.textContent), wsum && wsum.textContent);
  ok("Where your money went is one shut fold", !!wfold && wfold.tagName === "DETAILS" && !wfold.open);
  { const s = wfold && wfold.querySelector("summary");
    ok("its fold summary is a 44px Open", !!s && /^Open/.test(s.textContent.trim()) && parseFloat(s.style.minHeight) >= 44, s && (s.textContent + " / " + s.style.minHeight)); }
  ok("nothing is lost: the add-more box stays inside the fold", !!wfold && !!wfold.querySelector("#gmSpendIn") && /Read them/.test(wfold.textContent));

  // 2. What you really spend: the real monthly spend stays out, the rest folds
  const rsum = one(".gm-rs-h"), rfold = one("details.gm-real-fold");
  ok("What you really spend starts with one plain line holding the real monthly spend",
    !!rsum && /Your real monthly spend: ₹/.test(rsum.textContent), rsum && rsum.textContent);
  ok("What you really spend is one shut fold", !!rfold && rfold.tagName === "DETAILS" && !rfold.open);
  { const s = rfold && rfold.querySelector("summary");
    ok("its fold summary is a 44px Open", !!s && /^Open/.test(s.textContent.trim()) && parseFloat(s.style.minHeight) >= 44, s && (s.textContent + " / " + s.style.minHeight)); }
  ok("nothing is lost: the fixed/variable bar, the fixed bills and the calendar stay inside",
    !!rfold && !!rfold.querySelector(".gm-rs-bar") && /Fixed bills ·/.test(rfold.textContent) && /Add to calendar/.test(rfold.textContent));

  // 3. Two of you: the household net per month stays out, the table folds
  const tsum = one(".gm-two-sum"), tfold = one("details.gm-two-fold");
  ok("Two of you starts with one plain line holding the household net per month",
    !!tsum && /Household net per month/.test(tsum.textContent) && /₹3\.0L/.test(tsum.textContent), tsum && tsum.textContent);
  ok("Two of you is one shut fold", !!tfold && tfold.tagName === "DETAILS" && !tfold.open);
  { const s = tfold && tfold.querySelector("summary");
    ok("its fold summary is a 44px Open", !!s && /^Open/.test(s.textContent.trim()) && parseFloat(s.style.minHeight) >= 44, s && (s.textContent + " / " + s.style.minHeight)); }
  ok("nothing is lost: the household table and its rows stay inside",
    !!tfold && !!tfold.querySelector(".gm-two table") && tfold.querySelectorAll(".gm-two tbody tr").length >= 9, tfold && tfold.querySelectorAll(".gm-two tbody tr").length);

  // 4. the step card and Money health are untouched
  ok("the Prime Directive step card stays", !!one(".pd-step") && /Prime Directive Waterfall/.test(d.body.textContent));
  ok("Money health stays", !!one(".gm-mh") && !!one(".gm-mh-t"));

  // 5. the open savings lever keeps its title and Done in view; its steps are one tap away (open once a step is ticked)
  { const lev = one(".gm-lever-open"), how = lev && lev.querySelector("details.gm-lev-how");
    if (lev) {
      ok("the open lever's steps sit in a shut 'How (n steps)' fold", !!how && !how.open && /How \(\d+ steps\)/.test(how.querySelector("summary").textContent));
      ok("its Done button stays in view", !!lev.querySelector("[data-lev-done]") && !(how && how.contains(lev.querySelector("[data-lev-done]"))));
    } }

  console.log("test194 money calm: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 500);
