// v187: simple mode on the money-related verdicts (owner, 2026-11-26; queue simple-only-red-amber, slice 2).
// The band meters and the system-health rows show only what needs attention: the healthy ones fold under one
// "N things are fine (show)" line per card, and one tap brings them back. With everything shown, nothing folds.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const mixed = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
function p2(x) { return x < 10 ? "0" + x : "" + x; }
function iso(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const extra = { gm_sync_cfg: { url: "https://hub.securax.localhost/sync", key: "access", user: "fake" },
  gm_sync_last: iso(new Date()), gm_sync_fails: 0, gm_last_export: daysAgo(60),
  // a typed SIP: only named saving gets a verdict (audit F2, test342), so guilt-free (₹10,000, 5%) is the meter at risk
  gm_life: { fSip: 100000 } };
function boot(pr, more) {
  return new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(pr));
      if (more) Object.keys(more).forEach((k) => w.localStorage.setItem(k, JSON.stringify(more[k])));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
}
function card(sec, sel) { return [].slice.call(sec.querySelectorAll(".road-col")).filter((c) => c.querySelector(sel))[0]; }
const doms = [boot(mixed, extra), boot(mixed, Object.assign({ gm_simple: false }, extra))];
setTimeout(() => {
  const s = doms[0].window, a = doms[1].window;

  // ── simple mode: the Life Map band meters
  s.goTab("life");
  const ms = s.document.querySelector("#sections .section.active"), mcard = card(ms, ".meter");
  const mGood = mcard.querySelector('.meter[data-state="good"]'), mRisk = mcard.querySelector('.meter[data-state="low"], .meter[data-state="watch"]');
  ok("simple: a healthy band meter is hidden", !!mGood && mGood.classList.contains("gm-fine-hidden"), mGood ? mGood.getAttribute("data-state") : "no healthy meter");
  ok("simple: a low or high meter stays in view", !!mRisk && !mRisk.classList.contains("gm-fine-hidden"), mRisk ? mRisk.getAttribute("data-state") : "no meter at risk");
  const mline = mcard.querySelectorAll(".gm-fine-line");
  ok("simple: the meters card folds under one line", mline.length === 1 && /fine/i.test(mline[0].textContent), mline.length + " lines");
  const mbtn = mline[0] && mline[0].querySelector("button");
  ok("simple: the line's button is finger-sized", !!mbtn && mbtn.style.minHeight === "44px", mbtn ? mbtn.style.minHeight : "no button");
  if (mbtn) mbtn.click();
  ok("simple: one tap brings the healthy meter back", !!mGood && !mGood.classList.contains("gm-fine-hidden") && !mcard.querySelector(".gm-fine-line"), mGood && mGood.classList.contains("gm-fine-hidden") ? "still hidden" : "shown");

  // ── simple mode: the Ops system-health rows
  s.goTab("ops");
  const os = s.document.querySelector("#sections .section.active"), hcard = card(os, "[data-state]");
  const hGood = hcard.querySelector('[data-state="good"]'), hRisk = hcard.querySelector('[data-state="low"], [data-state="watch"]');
  ok("simple: a healthy health row is hidden", !!hGood && hGood.classList.contains("gm-fine-hidden"), hGood ? hGood.getAttribute("data-state") : "no healthy row");
  ok("simple: an amber or red row stays in view", !!hRisk && !hRisk.classList.contains("gm-fine-hidden"), hRisk ? hRisk.getAttribute("data-state") : "no row at risk");
  const hline = hcard.querySelectorAll(".gm-fine-line");
  ok("simple: the health card folds under one line", hline.length === 1 && /fine/i.test(hline[0].textContent), hline.length + " lines");
  const hbtn = hline[0] && hline[0].querySelector("button");
  ok("simple: the health line's button is finger-sized", !!hbtn && hbtn.style.minHeight === "44px", hbtn ? hbtn.style.minHeight : "no button");
  if (hbtn) hbtn.click();
  ok("simple: one tap brings the healthy rows back", !!hGood && !hGood.classList.contains("gm-fine-hidden"), hGood && hGood.classList.contains("gm-fine-hidden") ? "still hidden" : "shown");

  // ── show everything: nothing folds
  a.goTab("life");
  const as = a.document.querySelector("#sections .section.active");
  ok("show all: no meter is folded", as.querySelectorAll(".gm-fine-hidden, .gm-fine-line").length === 0, as.querySelectorAll(".gm-fine-hidden").length + " folded");
  a.goTab("ops");
  const ao = a.document.querySelector("#sections .section.active");
  ok("show all: no health row is folded", ao.querySelectorAll(".gm-fine-hidden, .gm-fine-line").length === 0, ao.querySelectorAll(".gm-fine-hidden").length + " folded");

  console.log("test187 simple: only the verdicts that need attention: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
