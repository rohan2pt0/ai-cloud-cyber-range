// test340: a rule is a rule, not a task (queue step-doers, friction step-rule-as-task). On a system sheet a principle such as
// "Accept the asymmetry" used to carry a checkbox, so the sheet could never read complete. Now a rule shows as a calm line
// with no checkbox and is left out of done/total; a tick stored on it before is kept but not counted; an act stays a task.
// Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1985-04-10", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 80000,
  sav: 500000, nw: 3000000, kids: [], loans: [], ret: 55, tsav: 20, example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    // The classifier: rules open with a rule word; an act with an object stays a task.
    ok("'Accept the asymmetry' is a rule", w.stepIsRule("Accept the asymmetry: you initiate 80%."));
    ok("'NEVER MISS TWICE' is a rule", w.stepIsRule("NEVER MISS TWICE: one miss is an accident"));
    ok("'Sequencing rule: ...' is a rule", w.stepIsRule("Sequencing rule: ONE stream before the next"));
    ok("'Write the 5 names now' stays a task", !w.stepIsRule("Write the 5 names now (hospital-call people)"));
    ok("'Remember to call ...' stays a task", !w.stepIsRule("Remember to call a fake friend"));
    ok("a rule that also asks for an act stays a task", !w.stepIsRule("Never skip it — write it where you can see it"));
    ok("'Daily habit card ... never miss twice' stays a task", !w.stepIsRule("Daily habit card (Today tab): never miss twice"));

    // The real systems: a handful of rules, never most of the steps.
    let all = 0, rules = 0;
    w.KPIs.concat(w.RISKS).forEach((it) => (it.steps || []).forEach((s) => { all++; if (w.stepIsRule(s)) rules++; }));
    ok("the real systems hold some rules, and far fewer rules than tasks", rules >= 3 && rules * 10 < all, rules + " of " + all);
    const fr = w.KPIs.filter((k) => k.id === "friends")[0];
    ok("Deep Friendships' 'Accept the asymmetry' step is a rule", !!fr && fr.steps.some((s) => /Accept the asymmetry/.test(s) && w.stepIsRule(s)));

    // A fake sheet: one rule between two tasks. The app rebuilds its systems on every render, so the fake one is put back.
    const fake = ({ id: "fake_rules", cat: "soc", label: "Fake Rule Sheet", unit: "done", base: 0, goal: 9, val: 1, auto: true, pareto: false,
      sysT: "Fake system", sysD: "A fake system for the test.", tip: "Fake tip.",
      steps: ["Open a fake account today", "Accept the fake asymmetry: you start most of it", "Write the 2 fake names now"] });
    const open = () => { let i = w.KPIs.findIndex((k) => k.id === "fake_rules"); if (i < 0) { w.KPIs.push(fake); i = w.KPIs.length - 1; } w.openK(i); };
    const item = fake;
    open();
    const steps = () => Array.prototype.slice.call(d.querySelectorAll("#m_sys .step"));
    const rule = steps().filter((s) => /fake asymmetry/.test(s.textContent))[0];
    ok("the rule is on the sheet", !!rule);
    ok("the rule has no checkbox", !!rule && !rule.querySelector('input[type="checkbox"]'));
    ok("the rule is marked as a rule", !!rule && rule.classList.contains("step-rule"));
    ok("the rule gets no reminder or doer under it", !!rule && !(rule.nextElementSibling && /step-do/.test(rule.nextElementSibling.className)));
    ok("the two tasks keep their checkboxes", d.querySelectorAll('#m_sys .step input[type="checkbox"]').length === 2);
    ok("the sheet counts 2 tasks", w.taskSteps(item).length === 2, w.taskSteps(item).length);
    ok("nothing ticked reads 0%", w.sysPct(item, "k") === 0);

    // A tick stored on the rule (from before it was a rule) is kept, but changes nothing.
    w.S.checked["k:fake_rules"] = [1];
    ok("a stored tick on the rule does not count", w.tasksDone("k", item) === 0 && w.sysPct(item, "k") === 0, w.tasksDone("k", item));
    open();
    const cbs = () => Array.prototype.slice.call(d.querySelectorAll('#m_sys .step input[type="checkbox"]'));
    cbs()[0].click(); open();
    ok("one task ticked reads 50%", w.sysPct(item, "k") === 50, w.sysPct(item, "k"));
    cbs()[1].click(); open();
    ok("both tasks ticked read complete", w.sysPct(item, "k") === 100, w.sysPct(item, "k"));
    ok("the sheet says 100% complete", /100% complete/.test(d.getElementById("m_s").textContent), d.getElementById("m_s").textContent);
    ok("the stored tick on the rule is not deleted", (w.S.checked["k:fake_rules"] || []).indexOf(1) >= 0, JSON.stringify(w.S.checked["k:fake_rules"]));
    ok("tasks done counts the two tasks only", w.tasksDone("k", item) === 2, w.tasksDone("k", item));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test340 step rules: " + P + " passed, " + F + " failed"); if (F) { console.log("  " + e.join("\n  ")); process.exit(1); } process.exit(0);
}, 1500);
