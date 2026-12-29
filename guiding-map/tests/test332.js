// test332: the calm Life map (owner 2026-12-14: "I must see a visible difference when I use this app"). The picture of where the
// money sits leads, then ONE "Do this next" card chosen by risk (gmLifeNext: pure code over the person's own numbers), one quiet
// "Update my numbers", and ONE closed "More (n)" fold that holds the rest of the map exactly as it was. Nothing is lost: every
// action the tab had on main before the change is still in the page. "Show everything" (gm_calm false) brings the old layout back.
// Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("life");   // the limits live in governance/visual_budget.json and only go down
const prof = () => ({ name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 }], ret: 60, example: false });
// Every action the Life map offered on origin/main before the change (collected with this same fake profile).
const BEFORE = ["editProfile", "gmFineShow", "gmFlowPick", "gmFlowSet", "gmGoldSet", "gmHelp", "gmLifeEventShow", "gmLifeSet", "gmNumSet", "gmOpenNums",
  "gmUsOn", "gmUsSet", "goTab", "stopPropagation"];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof())); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_life", JSON.stringify({ page: "68" }));   // a typed parent's age: an empty one now stays empty (audit F9, test347) w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline")); } });
const shown = (el, root) => { for (let c = el, p = el.parentElement; p && p !== root.parentElement; c = p, p = p.parentElement) { if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) return false; if (p.hidden || (p.style && p.style.display === "none")) return false; } return true; };
const names = (root) => { const s = new Set();
  root.querySelectorAll("[data-gm]").forEach(el => s.add(el.getAttribute("data-gm")));
  root.querySelectorAll("[data-onclick],[data-onchange],[data-oninput]").forEach(el => ["data-onclick", "data-onchange", "data-oninput"].forEach(a => { const v = el.getAttribute(a); if (v) (v.match(/[A-Za-z_$][\w$]*(?=\s*\()/g) || []).forEach(x => s.add(x)); }));
  return s; };
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.querySelector("#sections .section.active");
  w.goTab("life");
  let s = sec();
  ok("the Life map opens calm", !!s && s.classList.contains("gm-calm-tab") && s.getAttribute("data-calm") === "life", s && s.className);
  // 1. the picture first, and no bare percent hero
  ok("the picture of where the money sits leads the tab", !!s.firstElementChild && s.firstElementChild.classList.contains("gm-mix"), s.firstElementChild && s.firstElementChild.className);
  ok("the old percent hero is gone from the calm view", !s.querySelector(":scope > .gm-hero"));
  // the picture stays short so Do this next is in view on a phone (review 2026-12-14: its button sat under the bottom bar)
  const mixFold = s.querySelector(".gm-mix details.gm-mix-more");
  ok("each kind against its band is folded under one closed line", !!mixFold && !mixFold.open && mixFold.querySelectorAll(".gm-mix-row").length > 0 && !s.querySelector(".gm-mix > .gm-mix-row"), mixFold && mixFold.outerHTML.slice(0, 120));
  ok("Do this next comes straight after the picture", !!s.firstElementChild.nextElementSibling && s.firstElementChild.nextElementSibling.classList.contains("gm-calm-next"));
  // 2. one "Do this next" card, the highest-risk candidate, one primary
  const card = s.querySelector(".gm-calm-next"), f = w.gmLifeFacts();
  const ck = d.querySelector("#sections .gm-checks"); f.check = ck && ck.children[1] ? ck.children[1].textContent : "";
  const ag = w.gmNumsAge(); f.numsDays = ag ? ag.days : null;
  const ranked = w.gmLifeNext(f);
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  ok("every candidate has a plain title, a reason and one action", ranked.every(c => c.title && c.why && c.act && c.act.label));
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary, .btn-sm[style*='background:var(--gold)']")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  ok("updating the numbers is one quiet tap", /Update my numbers/.test((s.querySelector(".gm-calm-quiet") || {}).textContent || "") || /Update my numbers/.test(card.textContent));
  // 3. one closed fold holds the rest
  const folds = [...s.querySelectorAll(":scope > details.gm-calm-more")];
  ok("one fold, closed by default", folds.length === 1 && !folds[0].open);
  ok("the fold says how many parts it holds", /More \(\d+\)/.test(folds[0].querySelector("summary").textContent), folds[0].querySelector("summary").textContent);
  ok("the map's numbers, you, the two of you and the parents sit inside the fold", !!folds[0].querySelector(".gm-life-in") && !!folds[0].querySelector(".gm-life-you")
    && !!folds[0].querySelector(".gm-nums") && !!folds[0].querySelector(".gm-life-parents"));
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view before the fold opens (budget)", ctl.length <= BUD.controls, ctl.length + ": " + ctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  // 4. plain words: no bare percent in view
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf), (leaf.match(/[^ ]*\d\s*%[^ ]*/g) || []).join(" "));
  ok("at most " + BUD.words + " words on the default view (budget)", wordsShown(s, shown) <= BUD.words, wordsShown(s, shown));
  // 5. nothing lost
  const now_ = names(s), missing = BEFORE.filter(n => !now_.has(n));
  ok("every action from before is still reachable (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 6. the way in, and a new visit opens calm again
  prim[0].click(); s = sec();
  ok("the primary opens the fold where the fix is", s.querySelector("details.gm-calm-more").open);
  w.goTab("today"); w.goTab("life"); s = sec();
  ok("a new visit opens calm again", !s.querySelector("details.gm-calm-more").open);
  w.gmOpenNums(); s = sec();
  ok("Update my numbers opens the numbers card through the fold", s.querySelector("details.gm-calm-more").open && s.querySelector("details.gm-nums").open);
  // 7. the ranking, scenario by scenario (pure: nothing written)
  const top = (x) => w.gmLifeNext(x)[0].id;
  ok("no age or income: asking for them comes first", top({ age: 0, inc: 0 }) === "inputs");
  ok("a wrong-looking entry outranks being behind", top({ age: 36, inc: 50, nw: 3, target: 110, check: "You have a home loan, but no flat." }) === "check");
  ok("parents past 70 outrank being behind", top({ age: 36, inc: 50, nw: 3, target: 110, page: 74 }) === "parents");
  ok("far behind the usual mark: save a little more", top({ age: 36, inc: 50, nw: 3, target: 110 }) === "behind");
  const bh = w.gmLifeNext({ age: 36, inc: 50, nw: 3, target: 110 })[0];
  ok("its reason is in rupees, never a percent", /₹/.test(bh.why) && !/\d\s*%/.test(bh.title + bh.why), bh.why);
  ok("old numbers ask for an update", top({ age: 36, inc: 50, nw: 100, target: 110, numsDays: 45 }) === "nums");
  ok("on track: a calm card with one quiet action", top({ age: 36, inc: 50, nw: 100, target: 110, numsDays: 3 }) === "fine");
  // 8. the way back: Show everything brings the old layout
  if (d.activeElement && d.activeElement.blur) d.activeElement.blur();
  w.localStorage.setItem("gm_calm", "false"); w.goTab("life"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !!s.querySelector(":scope > .gm-hero") && !s.querySelector(".gm-calm-more"));
  w.localStorage.removeItem("gm_calm");
  console.log("test332 calm Life map: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
