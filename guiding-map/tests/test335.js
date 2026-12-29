// test335: the calm Stack (queue calm-budget-test, owner 2026-12-14: the same shape as the Life map, Ops and Career). The five
// layers lead as one picture with one plain line, then ONE "Do this next" card chosen by risk (gmStackNext: pure code over the
// person's own ticks, the lowest unfinished step first), and ONE closed "More (n)" fold holding the layers, the vital-few switch
// and how it works, exactly as they were. Nothing is lost: every action the tab had on main is still in the page, one fold deep.
// "Show everything" (gm_calm false) brings the old layout back. The limits come from governance/visual_budget.json. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const { budget, wordsShown } = require("./visual_budget");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const BUD = budget("stack");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = () => ({ name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, ret: 60, example: false });
// Every action the Stack offered on origin/main before the change (collected with this same fake profile).
const BEFORE = ["gmFocusStart", "gmHelp", "gmStackTg", "gmVitalOnly", "stopPropagation"];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof())); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline")); } });
const shown = (el, root) => { for (let c = el, p = el.parentElement; p && p !== root.parentElement; c = p, p = p.parentElement) { if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) return false; if (p.hidden || (p.style && p.style.display === "none")) return false; } return true; };
const closedAround = (el, root) => { let n = 0; for (let c = el, p = el.parentElement; p && p !== root; c = p, p = p.parentElement) if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) n++; return n; };
const norm = (t) => String(t).replace(/[^A-Za-z0-9 ]/g, "").replace(/\s+/g, " ");   // the glossary marks a term with a "?"
const acts = (el) => { const s = []; if (el.getAttribute("data-gm")) s.push(el.getAttribute("data-gm"));
  ["data-onclick", "data-onchange", "data-oninput"].forEach(a => { const v = el.getAttribute(a); if (v) (v.match(/[A-Za-z_$][\w$]*(?=\s*\()/g) || []).forEach(x => s.push(x)); }); return s; };
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.querySelector("#sections .section.active");
  w.goTab("stack");
  let s = sec();
  ok("the Stack opens calm", !!s && s.classList.contains("gm-calm-tab") && s.getAttribute("data-calm") === "stack", s && s.className);
  // 1. the picture first: five bars and one plain line, no bare percent hero, no second next-step card
  const pic = s.firstElementChild;
  ok("the picture of the five layers leads the tab", !!pic && pic.classList.contains("gm-stack-pic") && pic.querySelectorAll(".gm-stack-b").length === 5, pic && pic.className);
  ok("the picture says it in words for a screen reader", pic.getAttribute("role") === "img" && /0 of 5 layers built/.test(pic.getAttribute("aria-label")), pic.getAttribute("aria-label"));
  ok("the line names the layer being built and its steps", /Now building layer 1, Identity: 0 of \d+ steps/.test(pic.textContent), pic.textContent);
  ok("the old percent hero and the old next-step card are gone from the calm view", !s.querySelector(".gm-hero") && !s.querySelector(".gm-stack-one"));
  ok("Do this next comes straight after the picture", !!pic.nextElementSibling && pic.nextElementSibling.classList.contains("gm-calm-next"));
  // 2. one card, the highest-risk candidate, one primary
  const card = s.querySelector(".gm-calm-next"), f = w.gmStackFacts(), ranked = w.gmStackNext(f);
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  ok("the card is the lowest unfinished step, the same one Today ranks", ranked[0].id === "step" && norm(card.textContent).indexOf(norm(f.next.text)) > -1 && f.next.layer === "L0", f.next && f.next.text);
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  ok("the focus block is one quiet secondary on the card", card.querySelectorAll("button").length === 2 && card.querySelector('.gm-quiet[data-gm="gmFocusStart"]'));
  // 3. one closed fold holds the rest, and keeps the Stack's own rule: only the lowest unfinished layer is open
  const folds = [...s.querySelectorAll(":scope > details.gm-calm-more")];
  ok("one fold, closed by default", folds.length === 1 && !folds[0].open);
  const sum = folds[0].querySelector("summary").textContent, n = +(sum.match(/More \((\d+)\)/) || [])[1];
  ok("the fold says how many parts it holds, and names them", n === 3 && /the five layers/.test(sum) && /vital few/.test(sum), sum);
  const layers = [...folds[0].querySelectorAll("details.road-col")];
  ok("the five layers sit inside the fold", layers.length === 5, layers.length);
  ok("inside, only the lowest unfinished layer is open (one open action)", layers.filter(x => x.open).length === 1 && layers[0].open);
  ok("the vital-few switch and how it works sit inside the fold", !!folds[0].querySelector('[data-gm="gmVitalOnly"]') && !!folds[0].querySelector("details.gm-how"));
  // 4. the budget, from governance/visual_budget.json
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view before the fold opens (budget)", ctl.length <= BUD.controls && BUD.controls <= BUD.controls_first_screen, ctl.length + ": " + ctl.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  const words = wordsShown(s, shown);
  ok("at most " + BUD.words + " words on the default view (budget)", words <= BUD.words, words);
  ok("the budget's screens are within one phone screen for the Stack", BUD.screens <= 1, BUD.screens);
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf), (leaf.match(/[^ ]*\d\s*%[^ ]*/g) || []).join(" "));
  ok("no layer codes on the default view", !/\bL[0-4]\b/.test(leaf), leaf.slice(0, 200));
  // 5. nothing lost: every action from before is in the page, at most one closed fold deep (two taps)
  const reach = {};
  [...s.querySelectorAll("[data-gm],[data-onclick],[data-onchange],[data-oninput]")].forEach(el => { if (closedAround(el, s) <= 1) acts(el).forEach(a => { reach[a] = 1; }); });
  const missing = BEFORE.filter(x => !reach[x]);
  ok("every action from before is still reachable within two taps (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 6. the primary ticks the step, and the next step takes the card
  const first = f.next;
  prim[0].click(); s = sec();
  const st = JSON.parse(w.localStorage.getItem("gm_stack") || "{}");
  ok("Mark this done ticks the same step the layer list holds", !!(st[first.layer] && st[first.layer][first.idx]), JSON.stringify(st));
  const f2 = w.gmStackFacts();
  ok("the next step takes the card", s.classList.contains("gm-calm-tab") && f2.next && !(f2.next.layer === first.layer && f2.next.idx === first.idx)
    && norm(s.querySelector(".gm-calm-next").textContent).indexOf(norm(f2.next.text)) > -1);
  ok("the picture counts the tick", /1 of \d+ steps/.test(s.querySelector(".gm-stack-pic").textContent), s.querySelector(".gm-stack-pic").textContent);
  // the focus block, from its quiet button
  s.querySelector('.gm-calm-next [data-gm="gmFocusStart"]').click();
  const fo = JSON.parse(w.localStorage.getItem("gm_focus") || "null");
  ok("Focus 25 min starts a block on that step", !!fo && fo.task === f2.next.text, fo && fo.task);
  w.gmFocusStop(); s = sec();
  // 7. the ranking, scenario by scenario (pure: nothing written)
  const snap = JSON.stringify(Object.assign({}, w.localStorage));
  const L = (done) => ["Identity", "Trust", "Flow", "Compounding", "Optionality"].map((nm, i) => ({ id: "L" + i, name: nm, done: done[i], total: 6 }));
  const a = w.gmStackNext({ layers: L([2, 0, 0, 0, 0]), next: { layer: "L0", name: "Identity", idx: 2, text: "Fake step", vital: true, base: 82 }, focus: true })[0];
  ok("a vital step on the lowest layer ranks highest", a.id === "step" && a.risk === 86 && a.act.gm === "gmStackDone" && a.act.arg === "L0:2", JSON.stringify(a));
  ok("its reason says the layer in plain words, never a code or a percent", /^Layer 1 of 5, Identity/.test(a.why) && !/\bL\d\b|%/.test(a.why), a.why);
  const b = w.gmStackNext({ layers: L([6, 6, 6, 1, 0]), next: { layer: "L3", name: "Compounding", idx: 1, text: "Fake later step", base: 45 }, focus: false })[0];
  ok("a higher layer ranks lower", b.risk === 45 && b.risk < a.risk);
  ok("no focus block left today: no second button", !b.alt);
  const c = w.gmStackNext({ layers: L([6, 6, 6, 6, 6]), next: null, focus: true })[0];
  ok("all built: a calm card that opens the stack", c.id === "fine" && c.risk === 0 && c.act.gm === "gmCalmGo");
  ok("the ranker writes nothing", JSON.stringify(Object.assign({}, w.localStorage)) === snap);
  // 8. all built, in the page: the card's one action opens the fold
  const all = {}; w.gmStackFacts().layers.forEach(x => { all[x.id] = {}; for (let i = 0; i < x.total; i++) all[x.id][i] = true; });
  w.localStorage.setItem("gm_stack", JSON.stringify(all)); w.goTab("today"); w.goTab("stack"); s = sec();
  ok("all built: the card says so", s.querySelector(".gm-calm-next").getAttribute("data-next") === "fine" && /5 of 5 layers built/.test(s.querySelector(".gm-stack-pic").textContent));
  s.querySelector(".gm-calm-next .btn-p").click();
  ok("…and its action opens the fold", s.querySelector("details.gm-calm-more").open);
  w.goTab("today"); w.goTab("stack"); s = sec();
  ok("a new visit opens calm again", !s.querySelector("details.gm-calm-more").open);
  // 9. the way back: Show everything brings the old layout
  w.localStorage.setItem("gm_stack", "{}");
  w.localStorage.setItem("gm_calm", "false"); w.goTab("stack"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !!s.querySelector(":scope > .gm-hero") && !!s.querySelector(".gm-stack-one") && !s.querySelector(".gm-calm-more"));
  w.localStorage.removeItem("gm_calm");
  console.log("test335 calm Stack: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
