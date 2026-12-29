// test319: the calm Money tab (owner 2026-12-10: "fix the Goals and Money tabs the same way" as Today). One screen of
// essentials: the picture (the hero: months of spending set aside, of the goal, in rupees), ONE "Do this next" card chosen
// by risk (gmMoneyNext, pure code over the person's own numbers and the Money health scan), the month in four plain rows,
// then ONE closed "More (n)" fold that holds the rest of the tab exactly as it was. Nothing is lost: every action the tab
// had on main before the change is still in the page. "Show everything" (gm_calm false) brings the old layout back. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("money");   // the limits live in governance/visual_budget.json and only go down
const day = 864e5, now = Date.now();
const prof = () => ({ name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 },
    { type: "Car Loan", name: "Car Loan", emi: 12000, remaining: 300000, rate: 10.5, tenure: 30 }], ret: 60, example: false });
// Every action the Money tab offered on origin/main before the change (collected with this same fake profile).
const BEFORE = ["editProfile", "gmCalendar", "gmCardsAdd", "gmCheckinSaveForm", "gmFineShow", "gmFixedAdd", "gmFlowPick", "gmFlowSet", "gmGoldSet",
  "gmHelp", "gmLevFact", "gmLevState", "gmLevStep", "gmLevTaxDed", "gmLifeSet", "gmLlCopy", "gmMailTap", "gmMemberAddFromForm", "gmMemberRemove",
  "gmMhAdd", "gmMhAddFund", "gmMhAllocSet", "gmMhAsk", "gmMhBench", "gmMhMacroSet", "gmNeedsInfl", "gmNumSet", "gmOpenNums", "gmSpendIn",
  "gmSpendSample", "gmWaveDo", "gmWorkSet", "goTab", "togglePdMatch"];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof())); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline")); } });
const shown = (el, root) => { for (let c = el, p = el.parentElement; p && p !== root.parentElement; c = p, p = p.parentElement) { if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) return false; if (p.hidden || (p.style && p.style.display === "none")) return false; } return true; };
const names = (root) => { const s = new Set();
  root.querySelectorAll("[data-gm]").forEach(el => s.add(el.getAttribute("data-gm")));
  root.querySelectorAll("[data-onclick],[data-onchange],[data-oninput]").forEach(el => ["data-onclick", "data-onchange", "data-oninput"].forEach(a => { const v = el.getAttribute(a); if (v) (v.match(/[A-Za-z_$][\w$]*(?=\s*\()/g) || []).forEach(x => s.add(x)); }));
  return s; };
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.querySelector("#sections .section.active");
  w.goTab("money");
  let s = sec();
  ok("Money opens calm", !!s && s.classList.contains("gm-calm-tab"), s && s.className);
  // 1. the picture first: months set aside, of the goal, with the rupees
  const hero = s.firstElementChild;
  ok("the hero opens the tab", !!hero && hero.classList.contains("gm-hero") && s.querySelectorAll(".gm-hero").length === 1);
  ok("the hero says months set aside of the goal, and the rupees", /[\d.]+\s*of\s*\d+ months/.test(hero.textContent) && /₹[\d,]+/.test(hero.textContent), hero.textContent);
  ok("the hero never shows NaN or undefined", !/NaN|undefined|Infinity/.test(hero.textContent + (s.querySelector(".gm-calm-rows") || {}).textContent));
  // 2. one "Do this next" card, the highest-risk candidate, one primary
  const card = s.querySelector(".gm-calm-next"), ranked = w.gmMoneyNext(w.engine());
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  ok("the candidates are ranked by risk, highest first", ranked.every((c, i) => !i || ranked[i - 1].risk >= c.risk), ranked.map(c => c.id + ":" + c.risk).join(" "));
  ok("every candidate has a plain title, a reason and one action", ranked.every(c => c.title && c.why && c.act && c.act.label));
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary, .btn-sm[style*='background:var(--gold)']")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  ok("at most one quiet secondary on the card", card.querySelectorAll("button").length <= 2);
  // 3. the month, in plain rows: in, out, left over, the loans
  const rows = [...s.querySelectorAll(".gm-calm-rows .gm-calm-row")].map(r => r.textContent);
  ok("the month in plain rows: in, out, left over", /Comes in each month/.test(rows[0]) && /Goes out each month/.test(rows[1]) && /Left over each month|Short each month/.test(rows[2]), rows.join(" | "));
  ok("the loans in one row: owed and a month", rows.some(r => /2 loans.*₹[\d,]+ owed/.test(r) && /a month/.test(r)), rows.join(" | "));
  ok("updating the numbers is one quiet tap, with their age", /Update my numbers/.test((s.querySelector(".gm-calm-quiet") || {}).textContent || "") || /Update my numbers/.test(card.textContent));
  // 4. one closed fold holds the rest
  const folds = [...s.querySelectorAll(":scope > details.gm-calm-more")];
  ok("one fold, closed by default", folds.length === 1 && !folds[0].open);
  ok("the fold says how many parts it holds", /More \(\d+\)/.test(folds[0].querySelector("summary").textContent), folds[0].querySelector("summary").textContent);
  ok("the money plan, the health check and the budget sit inside the fold", !!folds[0].querySelector(".gm-pd-list") && !!folds[0].querySelector(".gm-mh") && !!folds[0].querySelector(".gm-csp"));
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view before the fold opens (budget)", ctl.length <= BUD.controls, ctl.length + ": " + ctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  ok("at most " + BUD.words + " words on the default view (budget)", wordsShown(s, shown) <= BUD.words, wordsShown(s, shown));
  // 5. plain words: no bare percent and no method names in view
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf), (leaf.match(/[^ ]*\d\s*%[^ ]*/g) || []).join(" "));
  ok("no method names on the default view", !/Prime Directive|Waterfall|Conscious Spending|Sethi/i.test(leaf));
  // 6. nothing lost: every action the tab had before is still in the page
  const now_ = names(s), missing = BEFORE.filter(n => !now_.has(n));
  ok("every action from before is still reachable (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 7. the way in: Show me how opens the fold at the place it names; Update my numbers opens the card inside the fold
  prim[0].click(); s = sec();
  ok("the primary opens the fold where the fix is", s.querySelector("details.gm-calm-more").open);
  w.goTab("today"); w.goTab("money"); s = sec();
  ok("a new visit opens calm again", !s.querySelector("details.gm-calm-more").open);
  w.gmOpenNums(); s = sec();
  ok("Update my numbers opens the numbers card through the fold", s.querySelector("details.gm-calm-more").open && s.querySelector("details.gm-nums").open);
  // 8. the ranking, scenario by scenario (pure: nothing written)
  const ids = () => w.gmMoneyNext(w.engine()).map(c => c.id), at = (l, a) => l.indexOf(l.find(x => x.startsWith(a)));
  w.P.sav = 20000; let l = ids();
  ok("under one month set aside outranks everything", l[0] === "buffer" && w.gmMoneyNext(w.engine())[0].risk >= 95, l.join(" "));
  w.P.sav = 300000; l = ids();
  ok("a life-cover gap outranks a thin cushion", at(l, "mh-life-cover-gap") > -1 && at(l, "mh-life-cover-gap") < at(l, "buffer"), l.join(" "));
  ok("the costliest loan is named", at(l, "mh-debt-costly") > -1, l.join(" "));
  w.P.exp = 380000; l = ids();
  ok("spending more than comes in is near the top", at(l, "overspend") > -1 && at(l, "overspend") <= 1, l.join(" "));
  w.P.exp = 120000; w.localStorage.setItem("gm_last_export", JSON.stringify(new Date(now - 40 * day).toISOString().slice(0, 10))); l = ids();
  ok("an unsaved copy of the money data is a candidate", at(l, "backup") > -1, l.join(" "));
  const bk = w.gmMoneyNext(w.engine()).find(c => c.id === "backup");
  ok("its one action saves a copy", !!bk && bk.act.gm === "gmExportNow");
  ok("no candidate text shows a bare percent", w.gmMoneyNext(w.engine()).every(c => !/\d\s*%/.test(c.title + " " + c.why) || /₹/.test(c.title + " " + c.why)));
  // 9. the way back: Show everything brings the old layout
  if (d.activeElement && d.activeElement.blur) d.activeElement.blur();   // a field in focus holds the screen still (renderAll waits)
  w.localStorage.setItem("gm_calm", "false"); w.goTab("money"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !!s.querySelector(".gm-pd-list") && !s.querySelector(".gm-calm-more"), s && (s.className + " " + !!s.querySelector(".gm-pd-list") + " " + !!s.querySelector(".gm-calm-more")));
  w.localStorage.removeItem("gm_calm");
  console.log("test319 calm Money: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
