// test316: Today, calm and risk-first (owner 2026-12-10: "lot of clutter, no risk prioritisation, I don't have much time";
// queue calm-budget-test). The default Today is one screen of essentials: the greeting with the rings, ONE next step chosen by
// risk (the rest under Later), ONE habit list, Next up, the thought, and everything else under ONE closed "More for today".
// Held here, on a phone, with five habits slipping, a money drift, a costly loan, calendar events and the Stack untouched:
//  - exactly one primary action in view, and a small budget of controls before the folds;
//  - the habits appear in one list only (no recovery card, no second set of habit cards, no slipping pill);
//  - the next step is the highest risk (the Stack's identity step beats "invest a little every month");
//  - no bare percent and no method jargon on the default view;
//  - every action Today offered before this change is still on the page (inside a fold is fine): at most two taps.
// Fake data only. jsdom sees order, text and attributes; the real-browser audits hold the look.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const INDEX = process.env.INDEX || path.join(__dirname, '..', 'index.html');
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("today");   // the limits live in governance/visual_budget.json and only go down
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const ymd = (d) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [{ type: "Credit Card", remaining: 90000, rate: 45, emi: 5000, tenure: 24 }], ret: 50, tsav: 20, example: false };
const now = new Date(), lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const ym = (d) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
const t0 = new Date(); t0.setMinutes(0, 0, 0);
const events = [1, 2, 3, 5].map((h, i) => { const ms = t0.getTime() + h * 3600e3; const d = new Date(ms);
  return { s: "Fake event " + (i + 1), t: ("0" + d.getHours()).slice(-2) + ":00", ms: ms, end: ms + 1800e3 }; });
const dom = new JSDOM(fs.readFileSync(INDEX, 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
    set("sovP", prof); set("gm_mine_done", true); set("gm_quick_done", true);
    set("gm_last_export", ymd(ago(2)));
    set("gm_trail", { [ym(lastMonth)]: { sav: 18, fixed: 40000 } });
    set("gm_life", { minc: 200000, fEF: 2000, fSip: 2000, fFixed: 40000, age: 36, inc: 24 });
    set("gm_ms_cache", { at: Date.now(), events: events, tasks: [] });
    if (process.env.FULL) set("gm_calm", false);   // the baseline helper: the full view
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });

// visible by default: not hidden, not inside a closed <details> (its own summary stays visible)
function shown(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    if (n.hidden || /display\s*:\s*none/.test(n.getAttribute("style") || "") || n.classList.contains("gm-hide")) return false;
    if (n.tagName === "DETAILS" && !n.open) { const s = n.querySelector(":scope > summary"); if (!(s && s.contains(el))) return false; }
    if (n.id === "sections") break;
  }
  return true;
}
const CTRL = "button, a[href], summary, [role=button], input, select, textarea";
// the actions Today offered before this change (origin/main, this same fake state, both the calm and the full view):
// a data-gm handler or the function an onclick calls (collected with INDEX=<old index.html> [FULL=1] node tests/test316.js).
// "window.scrollTo" (the old "Go to check-in" for a slipping habit) is not listed: the habit card itself is that place now.
const BEFORE = ["data-gm:gmAskLater", "data-gm:gmCalmInsights", "data-gm:gmFactLater", "data-gm:gmFactSave", "data-gm:gmFactWalk",
  "data-gm:gmNote", "data-gm:gmPeopleSave", "data-gm:gmQuarter", "data-gm:gmRingsInfo", "data-gm:gmStartDone", "data-gm:gmUndo",
  "data-gm:gmUndoDismiss", "data-gm:gmWeekReview", "fn:gmAskAnswer", "fn:gmCalm", "fn:gmEnergy", "fn:gmFocusStart", "fn:gmQuarter",
  "fn:gmSignSeen", "fn:gmStackTg", "fn:gmWhatIfShow", "fn:goTab", "fn:tgHabit", "fn:wheelPulse"];
function actions(d) {
  const acts = new Set();
  d.querySelectorAll("#sections [data-onclick], #sections [data-gm], #insights [data-onclick], #insights [data-gm]").forEach((c) => {
    const g = c.getAttribute("data-gm"), oc = c.getAttribute("data-onclick");
    // a button moved from an inline handler to the shared listener still reaches the same function (the inline-handler
    // ratchet, 2026-12-10): data-gm="gmSignSeen" is fn:gmSignSeen, and the two string-safe wrappers name what they call
    const VIA = { gmCalmOff: "gmCalm", gmEnergyTap: "gmEnergy" };
    if (g) { acts.add("data-gm:" + g); acts.add("fn:" + (VIA[g] || g)); }
    if (oc) { const m = oc.match(/([A-Za-z_$][\w$.]*)\(/); if (m) acts.add("fn:" + m[1]); }
  });
  return acts;
}
setTimeout(() => {
  const w = dom.window, d = w.document;
  // five habits kept from two to six days ago, missed yesterday and today (every one "missed twice"); a fresh undo; the
  // weekly question due
  w.eval("(function(){ for (var i = 2; i <= 6; i++) { var x = new Date(); x.setDate(x.getDate() - i); S.daily[dKey(x)] = HABITS.map(function (h) { return h.id; }); }"
    + " S.wheel = {}; WHEEL_DIMS.forEach(function (w) { S.wheel[w[0]] = 5; }); S.wheelPulseWeek = ''; store('sovS', S); })()");
  w.gmSnap("ticked a habit");
  w.goTab("today"); w.renderAll();
  if (process.env.INDEX) { console.log(JSON.stringify([...actions(d)].sort())); process.exit(0); }   // the baseline helper
  const box = d.getElementById("sections"), sec = box.querySelector(".section.active");

  // 1. the new Today is the default
  ok("calm is the default and draws the new Today", d.body.classList.contains("gm-calm") && !!sec && sec.classList.contains("gm-t2"), sec && sec.className);
  // 2. one primary action in view
  const prim = [...box.querySelectorAll(".btn-p, .btn.primary")].filter(shown);
  ok("exactly one primary action in view", prim.length === 1, prim.map((b) => b.textContent).join(" | "));
  // 3. the order: greeting, the thought (owner 2026-12-26: inspiration first, whenever the app opens), numbers line, next step, habits, next up, More
  const order = [".gm-greet", ".gm-thought", "details.gm-numbers", ".gm-one", ".gm-t2-habits", ".gm-t2-cal", "details.gm-t2-more"].map((s) => sec.querySelector(s));
  ok("each part is there", order.every(Boolean), order.map((x, i) => i + ":" + !!x).join(" "));
  ok("…in that order", order.every((x, i) => i === 0 || (x && order[i - 1] && (order[i - 1].compareDocumentPosition(x) & 4))));
  const more = sec.querySelector("details.gm-t2-more"), later = sec.querySelector("details.gm-later"), nums = sec.querySelector("details.gm-numbers");
  ok("More for today, Later and Your numbers start closed", more && !more.open && later && !later.open && nums && !nums.open);
  ok("More for today counts what it holds", more && +((more.querySelector("summary").textContent.match(/\((\d+)\)/) || [])[1]) === [...more.children].filter((x) => x.tagName !== "SUMMARY").length);
  ok("Later counts what it holds", later && +((later.querySelector("summary").textContent.match(/\((\d+)\)/) || [])[1]) === later.querySelectorAll(".gm-t2-row").length);
  // 4. a budget of controls: at most 8 in view before the daily three (Later sits below them since 2026-12-25, so the step
  //    and the three fit one phone screen; clutter_audit.py holds the real first screen), at most 20 on the whole default view on this busy day
  //    (the full view had 26 and no fold; the calm view before had 15 but no next step in view)
  const vis = [...box.querySelectorAll(CTRL)].filter(shown);
  const three = sec.querySelector(".gm-t2-habits");
  const before = vis.filter((c) => three && (c.compareDocumentPosition(three) & 4) && !three.contains(c));
  ok("the step and the three come before Later", !!three && !!(three.compareDocumentPosition(later) & 4));
  ok("at most " + BUD.controls + " controls in view before the daily three (budget)", before.length <= BUD.controls, before.length + ": " + before.map((c) => (c.textContent || c.getAttribute("aria-label") || "").trim().slice(0, 24)).join(" | "));
  ok("at most " + BUD.controls_all + " controls on the whole default view, on a busy day (an undo, the weekly question, five habits) (budget)", vis.length <= BUD.controls_all, vis.length + ": " + vis.map((c) => (c.textContent || c.getAttribute("aria-label") || c.tagName).trim().slice(0, 24)).join(" | "));
  // 5. the 5 vital tiles are not on the default view; they wait under Your numbers
  const tiles = [...d.querySelectorAll("#gmVitals > div, .gm-vitals-attn > div")];
  ok("the number tiles wait under Your numbers, closed", tiles.length >= 3 && tiles.every((t) => nums.contains(t) && !shown(t)), tiles.length);
  ok("…and the line says how many need a look", /Your numbers/.test(nums.querySelector("summary").textContent) && /need|fine/.test(nums.querySelector("summary").textContent));
  // 6. one habit list
  const habits = sec.querySelector(".gm-t2-habits"), names = ["Move", "Sleep wind-down", "Mind", "Read", "Family"];
  const checks = [...habits.querySelectorAll(".gm-d3 .tile, .gm-t2-chk")];
  ok("all five habits are one list in one card, one check each", checks.length === 5, checks.length);
  const visText = (root) => { let s = ""; const tw = d.createTreeWalker(root, 4); let n; while ((n = tw.nextNode())) { if (shown(n.parentElement)) s += " " + n.nodeValue; } return s.replace(/\s+/g, " "); };
  const outside = visText(sec).replace(visText(habits), "");
  ok("no habit is named outside the habit card on the default view", names.every((nm) => outside.indexOf(nm) < 0), names.filter((nm) => outside.indexOf(nm) >= 0).join(","));
  ok("no recovery card, no slipping pill, no second set of habit cards", !box.querySelector(".gm-alert") && ![...box.querySelectorAll(".gm-sign-today")].some((x) => /Habits slipping/.test(x.textContent))
    && [...box.querySelectorAll(".hab")].every((x) => !shown(x)) && !/Recovery day for/.test(visText(sec)));
  const rec = habits.querySelector(".gm-t2-rec");
  ok("the slip is one gentle line inside the habit card", !!rec && /smallest version/i.test(rec.textContent) && !/missed|fail/i.test(rec.textContent), rec && rec.textContent);
  ok("each habit's detail waits under How", !!habits.querySelector("details.gm-hab-how") && !habits.querySelector("details.gm-hab-how").open && habits.querySelectorAll("details.gm-hab-how .hab-anchor").length === 5);
  // 7. the next step is the highest risk
  const one = sec.querySelector(".gm-one");
  // Since 2026-12-26 the biggest risk in the person's own numbers leads (test_biggest_risk): this home pays 45% on a card, so that comes
  // before the groundwork everyone shares, which waits right under it.
  ok("the next step is the person's own biggest risk, in rupees", one && /Clear the credit card first: about ₹[\d,]+ a month goes in interest/.test(one.textContent), one && one.textContent.slice(0, 120));
  const c = w.gmTodayCands(), ix = (id) => c.findIndex((x) => x.id === id);
  ok("candidates are sorted by risk", c.every((x, i) => i === 0 || c[i - 1].score >= x.score), c.map((x) => x.id + ":" + x.score).join(" "));
  ok("the Stack step beats 'invest a little every month'", ix("stack") >= 0 && ix("measure") > ix("stack"), c.map((x) => x.id).join(" "));
  ok("the drift and the groundwork wait under Later, plainly", later && /saving less/i.test(later.textContent) && /Password manager/.test(later.textContent) && !/Avalanche|MECE/i.test(later.textContent));
  ok("the drift's diagnosis waits under How we worked this out", later && [...later.querySelectorAll("details.gm-t2-how > summary")].some((s) => /How we worked this out/.test(s.textContent)));
  ok("one sentence of why, no stack code", one && !!one.querySelector(".gm-t2-why") && !/\bL[0-4]\b/.test(one.textContent));
  // 8. plain words on the default view
  const vt = visText(sec);
  ok("at most " + BUD.words_busy_day + " words on the default view, on a busy day (budget)", wordsShown(sec, shown) <= BUD.words_busy_day, wordsShown(sec, shown));
  ok("no bare percent on the default view", !/\d[\d,.]*\s*%/.test(vt), (vt.match(/.{0,30}\d[\d,.]*\s*%.{0,20}/) || [""])[0]);
  ok("no method jargon on the default view", !/\bKRs?\b|Avalanche|MECE|80\/20|\bL[0-4]\b/.test(vt), (vt.match(/\bKRs?\b|Avalanche|MECE|80\/20|\bL[0-4]\b/) || [""])[0]);
  // 9. Next up: the next events from now, then See all
  const cal = sec.querySelector(".gm-t2-cal"), evs = cal ? [...cal.querySelectorAll(".gm-t2-ev")] : [];
  ok("Next up shows the next three events, in time order", evs.length === 3 && /Fake event 1/.test(evs[0].textContent) && /Fake event 3/.test(evs[2].textContent), evs.map((x) => x.textContent).join(" | "));
  ok("…and the whole day under See all", cal && /See all \(4\)/.test(cal.querySelector("details summary").textContent) && /Fake event 4/.test(cal.querySelector("details").textContent));
  // 10. the undo stays in view while it is fresh (safe, frequent: one tap); the full view stays one tap away
  ok("a fresh undo is in view", [...box.querySelectorAll('[data-gm="gmUndo"]')].some(shown));
  ok("Show everything is under More for today", more && !!more.querySelector('[data-gm="gmCalmOff"]'));
  // 11. two-tap reach: every action Today had before is still on the page
  const now2 = actions(d), lost = BEFORE.filter((a) => !now2.has(a));
  ok("every action Today offered before is still reachable (" + BEFORE.length + ")", lost.length === 0, lost.join(" "));
  // 12. the full view is one tap away and still the full view
  w.gmCalm(false);
  ok("Show everything still draws the full Today", !box.querySelector(".gm-t2") && /daily check-in/.test(box.textContent));
  w.gmCalm(true);
  ok("…and back", !!box.querySelector(".gm-t2"));
  console.log("test316 Today calm and risk-first: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
