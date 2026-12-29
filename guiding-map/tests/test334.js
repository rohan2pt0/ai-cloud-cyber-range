// test334: the calm Career tab (owner 2026-12-14: "I must see a visible difference when I use this app"; 11 controls on the
// first screen). Now: the honest monthly package, ONE "Do this next" card chosen by risk (gmCareerNext: pure code over the
// person's own numbers), three plain rows, one quiet "Add an offer", and ONE closed "More (n)" fold holding the compass as it
// was. Nothing is lost: every action the tab had on main before the change is still in the page. "Show everything" (gm_calm
// false) brings the old layout back. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("career");   // the limits live in governance/visual_budget.json and only go down
// sav 2L (was 3L, test343 / audit F6): Career now counts the partner's take-home and the EMI, so 3L lasted exactly 6.0 months and
// the runway card no longer led; 2L keeps the fixture's point (savings under six months come first) on the true runway.
const prof = () => ({ name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 200000, earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 }], ret: 60, example: false });
// Every action the Career tab offered on origin/main before the change (collected with this same fake profile).
const BEFORE = ["editProfile", "gmCarAdd", "gmCarDone", "gmCarGap", "gmCarLoad", "gmCarSet", "gmHelp", "stopPropagation"];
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
  w.goTab("career");
  let s = sec();
  ok("Career opens calm", !!s && s.classList.contains("gm-calm-tab") && s.getAttribute("data-calm") === "career", s && s.className);
  ok("the honest monthly package leads", !!s.firstElementChild && s.firstElementChild.classList.contains("gm-hero") && /₹[\d,]+/.test(s.firstElementChild.textContent));
  // 1. one card, one primary
  const card = s.querySelector(".gm-calm-next"), ranked = w.gmCareerNext(w.gmCareerFacts());
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  ok("every candidate has a plain title, a reason and one action", ranked.every(c => c.title && c.why && c.act && c.act.label));
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary, .btn-sm[style*='background:var(--gold)']")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  // 2. the plain rows
  const rows = [...s.querySelectorAll(".gm-calm-rows .gm-calm-row")].map(r => r.textContent);
  ok("today's job and the floor, in rupees", /Today's job is worth/.test(rows[0]) && /₹[\d,]+/.test(rows[0]) && /Never take less than/.test(rows[1]), rows.join(" | "));
  ok("how long savings last if pay stops", rows.some(r => /If pay stops, savings last/.test(r) && /months|no gap/.test(r)), rows.join(" | "));
  ok("adding an offer is one quiet tap", /Add an offer/.test((s.querySelector(".gm-calm-quiet") || {}).textContent || "") || /Add an offer/.test(card.textContent));
  // 3. one closed fold holds the rest
  const folds = [...s.querySelectorAll(":scope > details.gm-calm-more")];
  ok("one fold, closed by default", folds.length === 1 && !folds[0].open);
  ok("the numbers, worst cases, today's job, the ladder and the plan sit inside the fold", [".gm-car-nums", ".gm-car-worst", ".gm-car-in", ".gm-car-ladder", ".gm-car-plan"].every(x => !!folds[0].querySelector(x)));
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view before the fold opens (budget)", ctl.length <= BUD.controls, ctl.length + ": " + ctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  ok("at most " + BUD.words + " words on the default view (budget)", wordsShown(s, shown) <= BUD.words, wordsShown(s, shown));
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf), (leaf.match(/[^ ]*\d\s*%[^ ]*/g) || []).join(" "));
  ok("no pay jargon on the default view", !/\bCTC\b|\bSIP\b|\bSWR\b|\bNPS\b/.test(leaf));
  // 4. nothing lost
  const now_ = names(s), missing = BEFORE.filter(n => !now_.has(n));
  ok("every action from before is still reachable (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 5. the way in
  prim[0].click(); s = sec();
  ok("the primary opens the fold where the fix is", s.querySelector("details.gm-calm-more").open);
  w.goTab("today"); w.goTab("career"); s = sec();
  ok("a new visit opens calm again", !s.querySelector("details.gm-calm-more").open);
  // 6. the ranking (pure)
  const top = (x) => w.gmCareerNext(x)[0].id;
  ok("no job numbers yet: fill in today's job first", top({}) === "job");
  ok("savings under three months outrank everything", top({ cw: 200000, exp: 100000, gap: 100000, runway: 2, ef: 200000, due: 1, dueId: "papers", dueT: "Collect papers" }) === "runway");
  const rw = w.gmCareerNext({ cw: 200000, exp: 100000, gap: 100000, runway: 2, ef: 200000 })[0];
  ok("its reason names the rupees that make it whole", /₹4,00,000/.test(rw.why), rw.why);
  ok("a step due this week is one tap: Done", w.gmCareerNext({ cw: 200000, exp: 100000, gap: 100000, runway: 12, due: 1, dueId: "papers", dueT: "Collect papers" })[0].act.gm === "gmCarDone");
  ok("no household costs: ask for them", top({ cw: 200000, exp: 0 }) === "costs");
  ok("all in order: one calm card that adds an offer", top({ cw: 200000, exp: 100000, gap: 100000, runway: 12 }) === "fine" && w.gmCareerNext({ cw: 1, exp: 1 })[0].act.gm === "gmCarAdd");
  // 7. the way back
  if (d.activeElement && d.activeElement.blur) d.activeElement.blur();
  w.localStorage.setItem("gm_calm", "false"); w.goTab("career"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !s.querySelector(".gm-calm-more") && !!s.querySelector(".gm-car-in"));
  w.localStorage.removeItem("gm_calm");
  console.log("test334 calm Career: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
