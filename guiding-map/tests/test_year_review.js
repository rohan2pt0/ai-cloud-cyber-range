// test_year_review: your year, in review (owner 2026-12-26). One calm card on Today in the last days of December and the
// first days of January, told from what is already on this device (the daily three and their longest run, goals that moved,
// threats rehearsed, the share of income kept). No data, no line and no card; outside the window nothing at all; the words
// handed to Share carry no money sign, no percentage and no health word; "Got it" folds it for the year. Fake data only, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake", dob: "1989-05-15", country: "India", cur: "INR", gross: 180000, net: 120000, exp: 80000, sav: 500000, kids: [], ret: 60, tsav: 20, example: false, mine: { epf: 500000 } };
let nowMs = new Date(2026, 0, 4, 10, 0, 0).getTime();   // 4 Jan 2026: the year in review is 2025
const spend = { "2025-01": { me: 100000 }, "2025-02": { me: 110000, vs: 40000 } };
const drills = { "fake-a:0": "2025-03-10", "fake-a:1": "2025-03-12", "fake-b:0": "2025-04-01", "old-c:0": "2024-05-01" };
const daily = {}; for (let d = 1; d <= 12; d++) daily["2025-01-" + (d < 10 ? "0" : "") + d] = ["ex"];
const okrs = [{ o: "Fake goal", at: new Date(2025, 0, 1).getTime(), krs: [{ t: "Step", v: 0.5, at: new Date(2025, 5, 12).getTime() }] }];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    const RD = w.Date; function FD(...a) { return a.length ? new RD(...a) : new RD(nowMs); }
    FD.prototype = RD.prototype; FD.now = () => nowMs; FD.parse = RD.parse; FD.UTC = RD.UTC; w.Date = FD;
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true");
    w.localStorage.setItem("gm_spendcheck", JSON.stringify(spend));
    w.localStorage.setItem("gm_threat_drills", JSON.stringify(drills));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, ls = w.localStorage;
  ok("gmYearReview exists", typeof w.gmYearReview === "function");
  w.eval("S.daily=" + JSON.stringify(daily) + ";S.okrs=" + JSON.stringify(okrs) + ";");
  const lines = w.gmYearReview();
  ok("four true lines from this device", Array.isArray(lines) && lines.length === 4, JSON.stringify(lines));
  ok("the daily three, with the longest run", lines.some(x => /kept on 12 days, longest run 12 days/.test(x)), JSON.stringify(lines));
  ok("a goal that moved is named", lines.some(x => /^1 of 1 goal moved$/.test(x)), JSON.stringify(lines));
  ok("threats rehearsed (distinct, this year only)", lines.some(x => /^2 threats rehearsed$/.test(x)), JSON.stringify(lines));
  ok("the share of income kept", lines.some(x => /kept about \d+% of your income/.test(x)), JSON.stringify(lines));
  w.goTab("today"); w.renderAll();
  const card = d.querySelector(".gm-year");
  ok("Today shows the card in early January", !!card && /Your year, in review/.test(card.textContent));
  const share = w.gmYearReviewShareText();
  ok("Share text holds only plain, non-money lines", !!share && !/\u20B9|%|\b(sav(e|ed|ing)|health|medical)\b/i.test(share), share);
  ok("Share text names the year and the kept days", /2025/.test(share) && /kept on 12 days/.test(share), share);
  d.querySelector(".gm-year-ok").click();
  ok("Got it hides the card and remembers the year", !d.querySelector(".gm-year") && JSON.parse(ls.getItem("gm_year_seen"))["2025"] === "seen");
  ls.removeItem("gm_year_seen"); w.eval('S.daily={"2025-03-01":["ex"]};S.okrs=[]'); ls.removeItem("gm_threat_drills"); ls.setItem("gm_spendcheck", JSON.stringify({ "2025-01": { me: 190000 } }));
  ok("one day is one day, and a hard year is not read back as a score", w.gmYearReview().join("|") === "The daily three were kept on 1 day", JSON.stringify(w.gmYearReview()));
  w.eval("S.daily={}"); ls.setItem("gm_spendcheck", JSON.stringify(spend)); w.renderAll();
  ok("only money to tell: the card shows it, and offers nothing to share", !!d.querySelector(".gm-year") && !d.querySelector(".gm-year-share") && w.gmYearReviewShareText() === "");
  w.eval("S.daily=" + JSON.stringify(daily) + ";S.okrs=" + JSON.stringify(okrs) + ";"); ls.setItem("gm_threat_drills", JSON.stringify(drills));
  ok("the shared words are sentences", w.gmYearReviewShareText() === "My year, 2025. The daily three were kept on 12 days, longest run 12 days. 1 of 1 goal moved. 2 threats rehearsed.", w.gmYearReviewShareText());
  w.renderAll();
  ok("the card is back before it is seen", !!d.querySelector(".gm-year"));
  w.eval("S.daily={};S.okrs=[];"); ls.setItem("gm_spendcheck", "{}"); ls.removeItem("gm_threat_drills"); ls.removeItem("gm_year_seen"); w.renderAll();
  ok("no year data: no line", w.gmYearReview().length === 0, JSON.stringify(w.gmYearReview()));
  ok("no year data: no card", !d.querySelector(".gm-year"));
  w.eval("S.daily=" + JSON.stringify(daily) + ";S.okrs=" + JSON.stringify(okrs) + ";"); ls.setItem("gm_spendcheck", JSON.stringify(spend)); ls.setItem("gm_threat_drills", JSON.stringify(drills));
  nowMs = new Date(2026, 10, 4, 10, 0, 0).getTime();   // 4 Nov 2026
  w.renderAll();
  ok("no card outside the window", !d.querySelector(".gm-year") && w.gmYearReview().length === 0);
  console.log("test_year_review your year in review: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); } process.exit(0);
}, 400);
