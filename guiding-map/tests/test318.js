// test318: the calm Goals tab (owner 2026-12-10: "fix the Goals and Money tabs the same way" as Today). One screen of
// essentials: the picture (the hero: results on track and days left), ONE "Do this next" card chosen by risk
// (gmGoalsNext, pure code), the goals themselves as compact rows, then ONE closed "More (n)" fold that holds the rest of
// the tab exactly as it was. Nothing is lost: every action the tab had on main before the change is still in the page.
// "Show everything" (gm_calm false) brings the old layout back. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("okr");   // the limits live in governance/visual_budget.json and only go down
const day = 864e5, now = Date.now();
const prof = { name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 }], ret: 60, example: false };
const goals = () => [
  { o: "Make my money steady", at: now - 3 * day, krs: [{ t: "emergency fund from 2 to 6 months by 31 Mar", b: 2, g: 6, c: 3, due: "31 Mar", dueMs: now + 40 * day, at: now - 3 * day },
    { t: "savings rate from 12 to 20 by 30 Jun", b: 12, g: 20, c: 13, due: "30 Jun", dueMs: now + 120 * day, at: now - 3 * day }] },
  { o: "Get fitter", at: now - 60 * day, krs: [{ t: "Walk 8000 steps", v: 0.3, at: now - 60 * day }] },
  { o: "Learn to cook", at: now - 5 * day, krs: [{ t: "Cook 10 new dishes", v: 0.8, at: now - 5 * day }] }];
const state = { okrs: goals(), strengths: ["steady saver", "calm"], okrDropped: [{ o: "Old goal", at: now - 90 * day, lesson: "too big" }] };
// Every action the Goals tab offered on origin/main before the change (collected with this same fake state).
const BEFORE = ["addKR", "addOKR", "delOKR", "gmCalendar", "gmFineShow", "gmHelp", "gmMissionEdit", "gmQuarter", "gmWindOn",
  "okrDrop", "okrRecommit", "okrRescope", "setKR", "setKRNow", "setOKRStrength", "setStrengths"];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("sovS", JSON.stringify(state));
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline")); } });
// in view: not inside a closed <details> (its summary stays in view), not hidden
const shown = (el, root) => { for (let c = el, p = el.parentElement; p && p !== root.parentElement; c = p, p = p.parentElement) { if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) return false; if (p.hidden || (p.style && p.style.display === "none")) return false; } return true; };
const names = (root) => { const s = new Set();
  root.querySelectorAll("[data-gm]").forEach(el => s.add(el.getAttribute("data-gm")));
  root.querySelectorAll("[data-onclick],[data-onchange],[data-oninput]").forEach(el => ["data-onclick", "data-onchange", "data-oninput"].forEach(a => { const v = el.getAttribute(a); if (v) (v.match(/[A-Za-z_$][\w$]*(?=\s*\()/g) || []).forEach(x => s.add(x)); }));
  return s; };
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.querySelector("#sections .section.active");
  w.goTab("okr");
  let s = sec();
  ok("Goals opens calm", !!s && s.classList.contains("gm-calm-tab"), s && s.className);
  // 1. the picture first: one hero, a count with its total and the time left, never a bare percent
  const hero = s.firstElementChild;
  ok("the hero opens the tab", !!hero && hero.classList.contains("gm-hero") && s.querySelectorAll(".gm-hero").length === 1);
  ok("the hero says a count with its total and the days left", /\d+\s*of\s*\d+/.test(hero.textContent) && /\d+ days left/.test(hero.textContent), hero.textContent);
  ok("the hero never shows NaN or undefined", !/NaN|undefined/.test(s.textContent.slice(0, 2000)));
  // 2. one "Do this next" card, the highest-risk candidate, one primary
  const card = s.querySelector(".gm-calm-next"), ranked = w.gmGoalsNext();
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  ok("the candidates are ranked by risk, highest first", ranked.every((c, i) => !i || ranked[i - 1].risk >= c.risk), ranked.map(c => c.id + ":" + c.risk).join(" "));
  ok("every candidate has a plain title and one action", ranked.every(c => c.title && c.act && c.act.label));
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary, .btn-sm[style*='background:var(--gold)']")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  ok("at most one quiet secondary on the card", card.querySelectorAll("button").length <= 2);
  // 3. the goals themselves, compact, one tap to each in full
  const rows = s.querySelectorAll(".gm-calm-rows .gm-calm-goal");
  ok("the goals show as compact rows (at most three)", rows.length === 3, rows.length);
  ok("each row says results on track as a count", [...rows].every(r => /\d+ of \d+ results? on track/.test(r.textContent)));
  // 4. one closed fold holds the rest
  const folds = [...s.querySelectorAll(":scope > details.gm-calm-more")];
  ok("one fold, closed by default", folds.length === 1 && !folds[0].open);
  ok("the fold says how many parts it holds", /More \(\d+\)/.test(folds[0].querySelector("summary").textContent), folds[0].querySelector("summary").textContent);
  ok("the goals in full, the check-in and the method sit inside the fold", !!folds[0].querySelector(".okr-card") && !!folds[0].querySelector(".gm-qcard") && !!folds[0].querySelector("details.gm-how"));
  ok("the check-in card is not repeated outside the fold", d.querySelectorAll("#sections .gm-qcard").length === 1);
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view before the fold opens (budget)", ctl.length <= BUD.controls, ctl.length + ": " + ctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  ok("at most " + BUD.words + " words on the default view (budget)", wordsShown(s, shown) <= BUD.words, wordsShown(s, shown));
  // 5. plain words: no bare percent and no method jargon in view
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf), (leaf.match(/[^ ]*\d\s*%[^ ]*/g) || []).join(" "));
  ok("no OKR or pre-mortem jargon on the default view", !/\bOKRs?\b|pre-mortem|Objective\b/i.test(leaf), leaf.slice(0, 300));
  // 6. nothing lost: every action the tab had before is still in the page
  const now_ = names(s), missing = BEFORE.filter(n => !now_.has(n));
  ok("every action from before is still reachable (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 7. the way in: a row opens the fold at that goal, and the fold stays open while the person works in it
  rows[1].click();
  s = sec(); let fold = s.querySelector("details.gm-calm-more");
  ok("a goal row opens the fold", fold.open);
  w.renderAll(); s = sec(); fold = s.querySelector("details.gm-calm-more");
  ok("the fold stays open across a re-render", fold && fold.open);
  w.goTab("today"); w.goTab("okr"); s = sec();
  ok("a new visit opens calm again", !s.querySelector("details.gm-calm-more").open);
  // 8. the ranking, scenario by scenario (pure: nothing written)
  const at = (ids, a) => ids.indexOf(ids.find(x => x.startsWith(a)));
  w.S.okrs = goals(); w.S.okrs[0].krs[0].dueMs = now - 10 * day; w.S.okrs[0].krs[0].due = "1 Dec";
  let ids = w.gmGoalsNext().map(c => c.id);
  ok("a result past its date outranks one behind pace", at(ids, "over-0-0") > -1 && at(ids, "over-0-0") < at(ids, "behind-"), ids.join(" "));
  ok("a result past its date outranks a goal that has gone quiet", at(ids, "over-0-0") < at(ids, "idle-1"), ids.join(" "));
  w.S.okrs = goals().concat([{ o: "Fake four", at: now, krs: [] }, { o: "Fake five", at: now, krs: [] }]);
  ids = w.gmGoalsNext().map(c => c.id);
  ok("more than three goals at once is named, with one tap to park two", ids.indexOf("wip") > -1 && w.gmGoalsNext().find(c => c.id === "wip").act.gm === "gmGoalPark");
  w.S.okrs = [];
  ok("no goals: the card invites the first one", w.gmGoalsNext()[0].id === "first");
  w.S.okrs = [{ o: "Fake on pace", at: now, krs: [{ t: "Fake done", v: 1, at: now }] }];
  const pace = w.gmGoalsNext();
  ok("all on pace: a calm card, no alarm", pace[pace.length - 1].id === "pace" || pace[0].id === "checkin", pace.map(c => c.id).join(" "));
  // 9. one result updated in one step
  w.S.okrs = goals(); w.renderAll();
  w.gmGoalNow("0:0"); const pin = d.getElementById("gmPin");
  ok("updating a number asks for the number alone", !!pin);
  if (pin) { pin.value = "4"; d.getElementById("gmOk").click(); }
  ok("the new number is saved", w.S.okrs[0].krs[0].c === 4, w.S.okrs[0].krs[0].c);
  // 9b. the life wheel, the other Goals view, holds its own budget (governance/visual_budget.json, "wheel")
  const WB = budget("wheel");
  w.goTab("wheel"); const wh = sec();
  const wctl = [...wh.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, wh));
  ok("the wheel: at most " + WB.controls + " controls in view before a fold (budget)", wctl.length <= WB.controls, wctl.length + ": " + wctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  ok("the wheel: at most " + WB.words + " words on the default view (budget)", wordsShown(wh, shown) <= WB.words, wordsShown(wh, shown));
  // 10. the way back: Show everything brings the old layout
  w.localStorage.setItem("gm_calm", "false"); w.goTab("okr"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !!s.querySelector(".okr-card") && !s.querySelector(".gm-calm-more"));
  w.localStorage.removeItem("gm_calm");
  console.log("test318 calm Goals: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
