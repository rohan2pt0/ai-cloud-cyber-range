// test189: the ability to say no to goals (queue goal-wip-limit; owner 2026-11-30; docs/specs/life-os-360-adoption.md).
// With more than three active goals, Goals says so plainly, names the two furthest from done (lowest okrGrade) and offers
// one tap to park them (44 px). Parking hides the line, folds a "Parked (2)" list with a "Bring back" each, and the usual
// undo restores everything; with three or fewer active goals no line shows.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", country: "India", cur: "INR", gross: 180000, net: 120000, exp: 50000, sav: 300000, ret: 60, tsav: 20, example: false, kids: [], loans: [] };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const names = ["Run a half marathon", "Learn Spanish", "Read 24 books", "Save six months", "Ship the side project"];
  const setGoals = (vals) => {
    w.S = w.S || { okrs: [] };
    w.S.okrs = names.slice(0, vals.length).map((o, i) => ({ o: o, at: Date.now(), krs: [{ t: "from 0 to 1 by 31 Mar", v: vals[i], at: Date.now() }] }));
    w.goTab("okr");
  };
  const wip = () => d.querySelector(".gm-goal-wip");

  // 1. Five active goals: one line naming the two furthest from done, and one tap to park them.
  setGoals([0.9, 0.8, 0.7, 0.2, 0.1]);
  const line = wip();
  ok("with five goals the line shows", !!line, d.body.textContent.slice(0, 120));
  const lt = line ? line.textContent : "";
  ok("the line names the two furthest from done", lt.indexOf("Save six months") >= 0 && lt.indexOf("Ship the side project") >= 0, lt);
  ok("the line does not name a goal that is on track", lt.indexOf("Run a half marathon") < 0, lt);
  const parkBtn = line && line.querySelector(".gm-goal-park");
  ok("a Park these two button is there", !!parkBtn && /park these two/i.test(parkBtn.textContent), parkBtn ? parkBtn.textContent : "none");
  ok("the Park button is finger-sized (min-height 44px)", !!parkBtn && parkBtn.style.minHeight === "44px", parkBtn ? parkBtn.style.cssText : "none");

  // 2. One tap parks them: the line goes, a folded Parked (2) list offers Bring back for each.
  if (parkBtn) parkBtn.click();
  ok("the two furthest from done are parked", !!w.S.okrs[3].parked && !!w.S.okrs[4].parked && !w.S.okrs[0].parked);
  ok("the line goes once two are parked", !wip());
  const fold = d.querySelector(".gm-goal-parked");
  ok("a folded Parked (2) list is there", !!fold && fold.tagName.toLowerCase() === "details" && fold.open === false && /Parked \(2\)/.test(fold.textContent), fold ? fold.textContent : "none");
  const backs = fold ? [...fold.querySelectorAll(".gm-goal-back")] : [];
  ok("Bring back is offered for each parked goal", backs.length === 2 && backs.every((b) => /bring back/i.test(b.textContent)));

  // 3. The usual undo restores everything.
  w.gmUndo();
  ok("undo unparks them", !w.S.okrs[3].parked && !w.S.okrs[4].parked);
  ok("the line is back after the undo", !!wip());

  // 4. Three or fewer active goals: no line at all.
  setGoals([0.9, 0.8, 0.7]);
  ok("three active goals: no line", !wip());
  setGoals([0.9]);
  ok("one active goal: no line", !wip());

  console.log("test189 goal WIP limit: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 500);
