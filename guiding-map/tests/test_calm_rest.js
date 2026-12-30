// The tabs the visual budget did not reach yet (owner 2026-12-30: frictions "to the minimal everywhere within the life OS"): Risk, Systems, Plan
// and Score open with no box to fill and within governance/visual_budget.json. The real browser holds the same numbers (clutter_audit.py). Fake data.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const { budget, wordsShown } = require("./visual_budget");
const BUD = { risk: budget("risk"), systems: budget("systems"), plan: budget("plan"), score: budget("score") };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 }, loans: [], ret: 60, example: false };
const d0 = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); } });
const shown = (n) => { for (let e = n; e; e = e.parentElement) { if (/display:\s*none/.test(e.getAttribute("style") || "") || e.hidden) return false; const x = e.parentElement && e.parentElement.closest("details:not([open])"); if (x && !(e.closest("summary") && e.closest("summary").parentElement === x)) return false; } return true; };
setTimeout(() => {
  const w = d0.window, d = w.document, sec = d.getElementById("sections");
  Object.keys(BUD).forEach((t) => {
    w.goTab(t); w.renderAll();
    const boxes = [...sec.querySelectorAll("input:not([type=checkbox]):not([type=radio]), select, textarea")].filter(shown).length, words = wordsShown(sec, (e) => shown(e) && !/^(STYLE|SCRIPT)$/.test(e.tagName));
    ok(t + ": no box to fill in sight", boxes <= BUD[t].boxes, boxes); ok(t + ": within its words", words > 5 && words <= BUD[t].words, words + " of " + BUD[t].words);
  });
  w.goTab("risk"); w.renderAll();
  const add = d.querySelector(".gm-renew-add"), top = d.querySelector(".gm-th-top"), pf = d.querySelector(".gm-pf");
  ok("Risk: the renewal form waits for a tap", !!add && !add.open && add.querySelectorAll("input, select").length === 3);
  ok("Risk: one threat, and one thing to practise in view", [...top.querySelectorAll(".gm-th-drill")].filter(shown).length === 1 && /2 more to practise/.test(top.textContent));
  const first = top.querySelector(".gm-th-drill input"); w.gmThreatTick(first.getAttribute("data-th"), +first.getAttribute("data-i"), true);
  const now = d.querySelector(".gm-th-top .gm-th-drill input"); ok("Risk: once practised, the next one comes into view", now.getAttribute("data-i") !== first.getAttribute("data-i") && !now.checked, now.getAttribute("data-i"));
  ok("Risk: the checklists wait under one line, and open with the one chosen", !pf.open && (w.gmPfOpen("hospital"), d.querySelector(".gm-pf").open));
  console.log("test_calm_rest: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 500);
