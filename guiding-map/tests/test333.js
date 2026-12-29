// test333: the calm Ops tab (owner 2026-12-14: "I must see a visible difference when I use this app"; queue calm-ops: 14 buttons
// on the first screen). Now: a status line, ONE "Do this next" card chosen by risk (gmOpsNext: pure code), and four closed groups
// named by how often they are used, each with one status line. At most 4 buttons in view. Nothing is lost: every action the tab
// had on main before the change is still in the page. "Show everything" (gm_calm false) brings the old layout back. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("ops");   // the limits live in governance/visual_budget.json and only go down
const prof = () => ({ name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 }], ret: 60, example: false });
// Every action the Ops tab offered on origin/main before the change (collected with this same fake profile).
const BEFORE = ["gmAarSave", "gmAnchorSet", "gmBkShow", "gmCalendar", "gmCommitSet", "gmCsfSet", "gmDoneTg", "gmEmergencyExport", "gmEraseAsk", "gmExportCsv",
  "gmExportNow", "gmExportPlain", "gmFineShow", "gmFrTg", "gmGuardLift", "gmHelp", "gmImportNow", "gmInstall", "gmKitTg", "gmLockScene", "gmMoveIn", "gmMoveOut",
  "gmMsConnect", "gmPushOn", "gmQuarter", "gmRapidSet", "gmRecoveryAsk", "gmSatWords", "gmSetLang", "gmSetMat", "gmToggleHaptics", "gmTplCommit", "gmTplWoop",
  "gmWoopSet", "stopPropagation"];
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
  w.goTab("ops");
  let s = sec();
  ok("Ops opens calm", !!s && s.classList.contains("gm-calm-tab") && s.getAttribute("data-calm") === "ops", s && s.className);
  ok("one status line under the title", s.querySelectorAll(":scope > .gm-ops-status").length === 1);
  // 1. one card, one primary
  const card = s.querySelector(".gm-calm-next");
  const f = w.gmOpsFacts(); f.healthLow = s.querySelectorAll('.gm-ops-health [data-state="low"]').length; f.unsaved = w.gmUnsavedDays(); f.quarterDue = !!w.gmQuarterDue();
  const ranked = w.gmOpsNext(f);
  ok("one Do this next card", s.querySelectorAll(".gm-calm-next").length === 1 && /Do this next/.test(card.textContent));
  ok("the card is the highest-risk candidate", card.getAttribute("data-next") === ranked[0].id, card.getAttribute("data-next") + " vs " + ranked[0].id);
  const prim = [...s.querySelectorAll(".btn-p, .btn.primary, .btn-sm[style*='background:var(--gold)']")].filter(b => shown(b, s));
  ok("exactly one primary action in view", prim.length === 1 && card.contains(prim[0]), prim.map(b => b.textContent).join("|"));
  // 2. four closed groups, by how often they are used, each with one status line
  const groups = [...s.querySelectorAll("details.gm-calm-grp")];
  ok("four groups", groups.length === 4, groups.length);
  ok("every group is closed", groups.every(g => !g.open));
  const sums = groups.map(g => g.querySelector("summary").textContent);
  ok("named by how often: rhythm, then lock and look, then trouble, then rare", /^Your rhythm/.test(sums[0]) && /^Lock, language and look/.test(sums[1])
    && /^If something goes wrong/.test(sums[2]) && /^Rarely needed/.test(sums[3]), sums.join(" | "));
  ok("each group carries one status line", groups.every(g => !!g.querySelector("summary .gm-calm-sum") && g.querySelector("summary .gm-calm-sum").textContent.length > 3));
  ok("the rhythm group says what is due", /due/.test(sums[0]), sums[0]);
  ok("the lock group says lock on or off and the language", /lock (on|off)/.test(sums[1]) && /English/.test(sums[1]), sums[1]);
  const inG = (i, sel) => !!groups[i].querySelector(sel);
  ok("the rhythm group: check-in, calendar, rituals, a bad week", inG(0, '[data-gm="gmQuarter"]') && inG(0, '[data-gm="gmCalendar"]') && inG(0, ".gm-ops-rhythm") && inG(0, ".gm-ops-recover"));
  ok("the lock group: language, tap feel, this device, appearance", inG(1, ".gm-lang") && inG(1, '[data-gm="gmToggleHaptics"]') && inG(1, ".gm-ops-device") && inG(1, ".gm-ops-look"));
  ok("the trouble group: health, connections, who touched my data", inG(2, ".gm-ops-health") && inG(2, ".gm-ops-conn") && inG(2, ".gm-ops-touch"));
  ok("the rare group: advanced tools, glossary, the danger zone", inG(3, ".gm-ops-adv") && inG(3, ".gm-ops-gloss") && inG(3, ".gm-danger"));
  // 3. what is in view
  const btn = [...s.querySelectorAll("button")].filter(el => shown(el, s));
  ok("at most " + BUD.buttons_first_screen + " buttons in view (budget)", btn.length <= BUD.buttons_first_screen, btn.length + ": " + btn.map(c => c.textContent.trim().slice(0, 20)).join("|"));
  const ctl = [...s.querySelectorAll("button, a[href], input, select, textarea, summary")].filter(el => shown(el, s));
  ok("at most " + BUD.controls + " controls in view (budget)", ctl.length <= BUD.controls, ctl.length);
  ok("at most " + BUD.words + " words on the default view (budget)", wordsShown(s, shown) <= BUD.words, wordsShown(s, shown));
  const leaf = [...s.querySelectorAll("*")].filter(el => !el.children.length && shown(el, s)).map(el => el.textContent).join(" ");
  ok("no percent on the default view", !/\d\s*%/.test(leaf));
  // 4. nothing lost
  const now_ = names(s), missing = BEFORE.filter(n => !now_.has(n));
  ok("every action from before is still reachable (" + BEFORE.length + ")", missing.length === 0, missing.join(" "));
  // 5. a group stays open while the person works in it; a new visit opens calm again
  w.gmCalmGo(".gm-lang"); w.renderAll(); s = sec();
  ok("an opened group stays open across a re-render", s.querySelectorAll("details.gm-calm-grp")[1].open);
  w.goTab("today"); w.goTab("ops"); s = sec();
  ok("a new visit opens every group closed", [...s.querySelectorAll("details.gm-calm-grp")].every(g => !g.open));
  // 6. the ranking (pure)
  const top = (x) => w.gmOpsNext(x)[0].id;
  ok("a part of the app that stopped working comes first", top({ healthLow: 1, due: 1, quarterDue: true, unsaved: 20 }) === "health");
  ok("recovery mode outranks a due ritual", top({ recovery: true, due: 1 }) === "recovery");
  ok("a due ritual outranks the check-in", top({ due: 1, quarterDue: true }) === "due");
  ok("unsaved days ask for a copy", top({ unsaved: 30 }) === "backup" && w.gmOpsNext({ unsaved: 30 })[0].act.gm === "gmExportNow");
  ok("nothing due: one calm card that puts the rhythm in the calendar", top({}) === "fine" && w.gmOpsNext({})[0].act.gm === "gmCalendar");
  // 7. the way back
  if (d.activeElement && d.activeElement.blur) d.activeElement.blur();
  w.localStorage.setItem("gm_calm", "false"); w.goTab("ops"); s = sec();
  ok("Show everything brings the old layout back", s && !s.classList.contains("gm-calm-tab") && !s.querySelector(".gm-calm-grp") && s.querySelectorAll(".gm-ops-pills button").length === 3);
  w.localStorage.removeItem("gm_calm");
  console.log("test333 calm Ops: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2000);
