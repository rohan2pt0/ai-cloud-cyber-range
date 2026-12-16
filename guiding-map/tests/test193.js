// v193: simple mode on the money ladder and the spending plan (owner, 2026-11-30; queue simple-only-red-amber, slice 3).
// The finished steps of the money ladder and the spending-plan bands that are in range fold under one
// "N things are fine (show)" line per group; the step you are on and the bands out of range stay in view.
// With everything shown, nothing folds.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
// exp is high enough that fixed bills sit over their band (out of range) while investments stay inside it.
const mixed = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 150000, sav: 100000,
  nw: 1000000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
function p2(x) { return x < 10 ? "0" + x : "" + x; }
function iso(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const extra = { gm_sync_cfg: { url: "https://hub.securax.localhost/sync", key: "access", user: "fake" },
  gm_sync_last: iso(new Date()), gm_sync_fails: 0, gm_last_export: daysAgo(60),
  // a typed SIP: only saving the person has named counts (audit F2, test342), so investments sit in their band (20%)
  gm_life: { fSip: 40000 } };
function boot(pr, more) {
  return new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(pr));
      if (more) Object.keys(more).forEach((k) => w.localStorage.setItem(k, JSON.stringify(more[k])));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
}
const doms = [boot(mixed, extra), boot(mixed, Object.assign({ gm_simple: false }, extra))];
setTimeout(() => {
  const s = doms[0].window, a = doms[1].window;

  // ── simple mode: the money ladder
  s.goTab("money");
  const ms = s.document.querySelector("#sections .section.active");
  const ladder = ms.querySelector(".gm-pd-list");
  const done = ladder ? [].slice.call(ladder.querySelectorAll(".pd-step.done")) : [];
  const cur = ladder ? ladder.querySelector(".pd-step.current") : null;
  ok("simple: a finished ladder step is hidden", done.length > 0 && done.every((el) => el.classList.contains("gm-fine-hidden")), done.length + " done, hidden flags " + done.map((x) => x.classList.contains("gm-fine-hidden")).join(","));
  ok("simple: the step you are on stays in view", !!cur && !cur.classList.contains("gm-fine-hidden"), cur ? "hidden" : "no current step");
  const lline = ladder ? ladder.querySelectorAll(".gm-fine-line") : [];
  ok("simple: the ladder folds under one line", lline.length === 1 && /fine/i.test(lline[0].textContent), lline.length + " lines");
  const lbtn = lline[0] && lline[0].querySelector("button");
  ok("simple: the ladder line's button is finger-sized", !!lbtn && lbtn.style.minHeight === "44px", lbtn ? lbtn.style.minHeight : "no button");
  if (lbtn) lbtn.click();
  ok("simple: one tap brings the finished steps back", done.length > 0 && done.every((el) => !el.classList.contains("gm-fine-hidden")) && !ladder.querySelector(".gm-fine-line"), done.map((x) => x.classList.contains("gm-fine-hidden")).join(","));

  // ── simple mode: the conscious spending plan
  const csp = ms.querySelector(".gm-csp");
  const rows = csp ? [].slice.call(csp.querySelectorAll(".csp-row")) : [];
  const inBand = rows.filter((r) => r.getAttribute("data-state") === "good");
  const outBand = rows.filter((r) => r.getAttribute("data-state") === "watch");
  ok("simple: an in-range spending band is hidden", inBand.length > 0 && inBand.every((r) => r.classList.contains("gm-fine-hidden")), inBand.length + " in range");
  ok("simple: an out-of-range band stays in view", outBand.length > 0 && outBand.every((r) => !r.classList.contains("gm-fine-hidden")), outBand.length + " out of range");
  const cline = csp ? csp.querySelectorAll(".gm-fine-line") : [];
  ok("simple: the spending plan folds under one line", cline.length === 1 && /fine/i.test(cline[0].textContent), cline.length + " lines");
  const cbtn = cline[0] && cline[0].querySelector("button");
  ok("simple: the plan line's button is finger-sized", !!cbtn && cbtn.style.minHeight === "44px", cbtn ? cbtn.style.minHeight : "no button");
  if (cbtn) cbtn.click();
  ok("simple: one tap brings the in-range bands back", inBand.length > 0 && inBand.every((r) => !r.classList.contains("gm-fine-hidden")) && !csp.querySelector(".gm-fine-line"), inBand.length + " in range");

  // ── show everything: nothing folds
  a.goTab("money");
  const as = a.document.querySelector("#sections .section.active");
  ok("show all: nothing on the money tab is folded", as.querySelectorAll(".gm-fine-hidden, .gm-fine-line").length === 0, as.querySelectorAll(".gm-fine-hidden").length + " folded");

  console.log("test193 simple: the money ladder and the spending plan: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
