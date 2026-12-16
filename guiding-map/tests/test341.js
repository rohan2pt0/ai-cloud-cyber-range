// test341: a lighter Goals card (queue owner-frictions-goals-ask, slice 2; frictions okr-builds-on, okr-premortem-wall).
// 1. A goal with no link to a strength shows no "Builds on" control: one quiet optional line opens the choice in one tap.
// 2. A goal with a saved link shows it as a small label, and the saved link still works (choose, change, keep).
// 3. The pre-mortem is one plain line with one quiet action; the method text is folded under How this works.
// 4. A risk the person adds is kept with the goal, and still there after a reload. One primary action per goal card.
// 5. A new goal starts with no link and shows the optional line; saved links stay as they were.
// Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const now = Date.now();
const prof = { name: "Fake", dob: "1988-03-12", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 80000,
  sav: 500000, nw: 3000000, kids: [], loans: [], ret: 58, tsav: 20, example: false };
const state = { strengths: ["steady saver", "calm"], okrs: [
  { o: "Fake goal without a link", krs: [{ t: "Walk 8000 steps", v: 0.3, at: now }], at: now },
  { o: "Fake goal with a link", s: "calm", krs: [], at: now, risks: ["Fake risk kept from before"] }] };
const boot = (st) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("sovS", JSON.stringify(st));
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline")); } });
// in view: not inside a closed <details> (its summary stays in view), not hidden
const shown = (el, root) => { for (let c = el, p = el.parentElement; p && p !== root.parentElement; c = p, p = p.parentElement) { if (p.tagName === "DETAILS" && !p.open && !(c.tagName === "SUMMARY" && c.parentElement === p)) return false; if (p.hidden || (p.style && p.style.display === "none")) return false; } return true; };
const vis = (root) => [...root.querySelectorAll("*")].filter(el => !el.children.length && shown(el, root)).map(el => el.textContent).join(" ");
let dom = boot(state);
setTimeout(() => {
  let w = dom.window, d = w.document;
  w.goTab("okr");
  const cards = () => [...d.querySelectorAll("#sections .okr-card")].filter(c => c.querySelector(".okr-o"));
  let [c0, c1] = cards();
  ok("two goal cards render", !!c0 && !!c1, cards().length);

  // 1. no link: no visible Builds on control
  const sel0 = c0.querySelector("select[aria-label^='Strength']"), fold0 = c0.querySelector("details.gm-okr-link");
  ok("no visible Builds on text on a goal without a link", !/Builds on/.test(vis(c0)), vis(c0).slice(0, 200));
  ok("no visible dropdown on a goal without a link", !!sel0 && !shown(sel0, c0));
  ok("one quiet optional line in its place", !!fold0 && !fold0.open && /\(optional\)/.test(fold0.querySelector("summary").textContent), fold0 && fold0.outerHTML.slice(0, 160));
  ok("the dropdown never pre-picks a strength the person did not choose", !!sel0 && sel0.value === "", sel0 && sel0.value);
  fold0.querySelector("summary").click();
  ok("one tap opens the choice", fold0.open && shown(sel0, c0));
  sel0.value = "steady saver"; sel0.dispatchEvent(new w.Event("change", { bubbles: true }));
  ok("choosing a strength saves the link", w.S.okrs[0].s === "steady saver", w.S.okrs[0].s);
  [c0, c1] = cards();
  ok("the chosen link then shows as a small label", /Builds on: steady saver/.test(vis(c0)), vis(c0).slice(0, 200));

  // 2. a saved link: label visible, control folded, value kept
  const fold1 = c1.querySelector("details.gm-okr-link"), sel1 = c1.querySelector("select[aria-label^='Strength']");
  ok("a saved link shows its label", !!fold1 && /Builds on: calm/.test(fold1.querySelector("summary").textContent) && shown(fold1.querySelector("summary"), c1));
  ok("its dropdown is folded until tapped", !!sel1 && !shown(sel1, c1));
  ok("the dropdown keeps the saved choice", !!sel1 && sel1.value === "calm", sel1 && sel1.value);
  ok("the label never looks like a form field", !fold1.querySelector("summary select, summary input"));

  // 3. the pre-mortem: one line, one action, method folded
  const r0 = c0.querySelector(".gm-okr-risk");
  ok("a goal shows one plain risk line", !!r0 && /What could stop this\?/.test(r0.textContent), r0 && r0.textContent);
  const acts = r0 ? [...r0.querySelectorAll("button")] : [];
  ok("with one quiet action", acts.length === 1 && /Add one risk/.test(acts[0].textContent) && acts[0].classList.contains("gm-quiet") && acts[0].getAttribute("data-gm") === "gmOkrRisk");
  // the goals in full sit in the calm tab's More fold (test318); open it the way a person does, by tapping in
  const sec = d.querySelector("#sections .section.active"), more = sec.querySelector("details.gm-calm-more");
  if (more) more.open = true;
  ok("no method paragraph in view", !/imagine it has already failed|Prospective hindsight|a third more/i.test([...sec.querySelectorAll("*")].filter(el => shown(el, sec)).map(el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("")).join(" ")));
  const how = sec.querySelector("details.gm-how");
  ok("the method sits under How this works", !!how && /How this works/.test(how.querySelector("summary").textContent) && /imagine it has already failed/i.test(how.textContent));
  ok("the method uses plain words: no bare percent", !!how && !/\d\s*%/.test(how.textContent.split("What could stop this?")[1] || ""));
  how.querySelector("summary").click();
  ok("one tap opens the method", how.open && shown(how.querySelector("summary + div"), sec) && /imagine it has already failed/i.test(how.querySelector("summary + div").textContent));

  // 4. a risk is kept
  ok("a risk saved before is shown with its goal", /Could stop this: Fake risk kept from before/.test(c1.querySelector(".gm-okr-risk").textContent));
  acts[0].click();
  const inp = d.getElementById("gmPin");
  ok("Add one risk opens one question", !!inp && /What could stop this goal\?/.test(d.getElementById("gmOverlay").textContent));
  if (inp) { inp.value = "Fake big bill in March"; d.getElementById("gmOk").click(); }
  ok("the risk is saved with the goal", JSON.stringify(w.S.okrs[0].risks) === JSON.stringify(["Fake big bill in March"]), JSON.stringify(w.S.okrs[0].risks));
  ok("the earlier risk on the other goal is untouched", JSON.stringify(w.S.okrs[1].risks) === JSON.stringify(["Fake risk kept from before"]));
  [c0, c1] = cards();
  ok("the saved risk shows on the card", /Could stop this: Fake big bill in March/.test(c0.querySelector(".gm-okr-risk").textContent));
  ok("the action now offers another", /Add another/.test(c0.querySelector(".gm-okr-risk button").textContent));
  w.gmOkrRisk("0"); d.getElementById("gmPin").value = "Fake two"; d.getElementById("gmOk").click();
  w.gmOkrRisk("0"); d.getElementById("gmPin").value = "Fake three"; d.getElementById("gmOk").click();
  w.gmOkrRisk("0");
  ok("three risks at most, then the action goes", w.S.okrs[0].risks.length === 3 && !d.getElementById("gmPin") && !cards()[0].querySelector(".gm-okr-risk button"));
  ok("an empty answer saves nothing", (() => { const n = w.S.okrs[1].risks.length; w.gmOkrRisk("1"); d.getElementById("gmPin").value = " "; d.getElementById("gmOk").click(); return w.S.okrs[1].risks.length === n; })());

  // one primary action per goal card
  cards().forEach((c, i) => {
    const prim = [...c.querySelectorAll(".btn-p, .btn.primary, button[style*='background:var(--gold)']")].filter(b => shown(b, c));
    ok("goal " + (i + 1) + " has at most one primary action in view", prim.length <= 1, prim.map(b => b.textContent).join("|"));
  });

  // a new goal starts with no link: the app never makes up a "Builds on" the person did not choose
  w.addOKR(); const gp = d.getElementById("gmPin");
  ok("+ Add Objective asks for the goal", !!gp);
  if (gp) { gp.value = "Fake new goal"; d.getElementById("gmOk").click(); }
  const ng = w.S.okrs[2];
  ok("the new goal is saved", !!ng && ng.o === "Fake new goal", JSON.stringify(ng));
  ok("the new goal has no link", !!ng && !ng.s, ng && JSON.stringify(ng.s));
  const nc = cards()[2], nf = nc && nc.querySelector("details.gm-okr-link");
  ok("the new goal shows the optional line, not a Builds on label", !!nf && /Link to a strength \(optional\)/.test(nf.querySelector("summary").textContent) && !/Builds on/.test(vis(nc)), nc && vis(nc).slice(0, 200));
  ok("existing saved links are unchanged", w.S.okrs[0].s === "steady saver" && w.S.okrs[1].s === "calm");
  w.S.okrs.pop(); w.store("sovS", w.S); w.renderAll();
  // a reload keeps the links and the risks
  const saved = JSON.parse(JSON.stringify(w.S));
  dom = boot(saved);
  setTimeout(() => {
    w = dom.window; d = w.document; w.goTab("okr");
    const cs = cards();
    ok("after a reload the link label is still there", /Builds on: steady saver/.test(vis(cs[0])) && /Builds on: calm/.test(vis(cs[1])));
    ok("after a reload the risks are still there", w.S.okrs[0].risks.length === 3 && /Fake three/.test(cs[0].textContent) && /Fake risk kept from before/.test(cs[1].textContent));
    console.log("test341 goals card light: " + P + " passed, " + F + " failed");
    if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); }
    process.exit(0);
  }, 1500);
}, 1500);
