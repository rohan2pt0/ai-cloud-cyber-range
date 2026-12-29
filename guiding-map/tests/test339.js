// test339: each fact asked once (queue lifeos-ask-once-numbers, owner 2026-12-15; friction kz1-life-two-number-forms).
// On the Life map, "My numbers" and "Your numbers" both held income, net worth and the emergency fund. Now the profile is the
// one source and My numbers its one form: Your numbers shows those three with how fresh they are and one tap to change (or
// add), never a second input. A value typed into the Life map before the profile held it moves into the empty profile field
// once. A change in either place shows the same value in both at once. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const DAY = 864e5, at3 = new Date(Date.now() - 3 * DAY).toISOString().slice(0, 10);
const full = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 60, tsav: 20, example: false, numsAt: at3 };
const empty = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 0, net: 0, exp: 50000, sav: 0, nw: 0,
  kids: [], loans: [], ret: 60, tsav: 20, example: false, earners: 1 };
const boot = (prof, life, exF) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    if (life) w.localStorage.setItem("gm_life", JSON.stringify(life));
    if (exF) w.localStorage.setItem("gm_example_fields", JSON.stringify(exF));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.HTMLElement.prototype.scrollIntoView = function () {};
  } });
const dFull = boot(full), dMove = boot(empty, { ef: "3", nw: "12", inc: "18", age: "36" }), dEmpty = boot(empty), dEx = boot(empty, { ef: "4" }, { ef: 1 });
const G = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null");
const asks = (sec, k) => [...sec.querySelectorAll("input")].filter((i) => (i.getAttribute("data-onchange") || "").includes("gmLifeSet('" + k + "'"));
const numIn = (sec, k) => [...sec.querySelectorAll("details.gm-nums input")].find((i) => (i.getAttribute("data-onchange") || "").includes("gmNumSet('" + k + "'"));
const lineOf = (sec, re) => [...sec.querySelectorAll(".gm-life-in .gm-fromp")].find((x) => re.test(x.textContent));
setTimeout(() => {
  try {
    // 1. one editable form for the three facts, not two
    let w = dFull.window, d = w.document; w.goTab("life");
    let sec = d.getElementById("sections");
    ok("the Life map has My numbers and Your numbers", !!sec.querySelector("details.gm-nums") && !!sec.querySelector("details.gm-life-in"));
    ["inc", "nw", "ef"].forEach((k) => ok("Your numbers asks no input for " + k, asks(sec, k).length === 0, asks(sec, k).length));
    ok("My numbers is the one form: net worth and the emergency fund each asked once", sec.querySelectorAll("details.gm-nums input[data-onchange*=\"gmNumSet('nw'\"]").length === 1
      && sec.querySelectorAll("details.gm-nums input[data-onchange*=\"gmNumSet('sav'\"]").length === 1);
    ok("…and take-home, the base of income, once", sec.querySelectorAll("input[data-onchange*=\"gmNumSet('net'\"]").length === 1);
    // 2. the other place shows the profile's values with how fresh they are and one change action
    const days = Math.floor((Date.now() - +new Date(at3)) / DAY), when = days < 1 ? "updated today" : "updated " + days + (days === 1 ? " day" : " days") + " ago";
    const nwL = lineOf(sec, /Net worth/), efL = lineOf(sec, /Emergency fund/), incL = lineOf(sec, /Household annual income/);
    ok("net worth is shown in rupees from the profile", !!nwL && /₹25,00,000/.test(nwL.textContent), nwL && nwL.textContent);
    ok("the emergency fund is shown in rupees from the profile", !!efL && /₹4,00,000/.test(efL.textContent), efL && efL.textContent);
    ok("income is shown from the profile's pay", !!incL && /₹36,00,000 a year/.test(incL.textContent), incL && incL.textContent);
    [["net worth", nwL], ["emergency fund", efL], ["income", incL]].forEach(([n, l]) => {
      ok(n + " says how fresh it is", !!l && l.textContent.indexOf(when) > -1, l && l.textContent);
      ok(n + " has one change action", !!l && l.querySelectorAll("a, button").length === 1 && /change/.test(l.querySelector("a, button").textContent));
    });
    ok("the change actions use data-gm, no inline onclick", !!nwL && nwL.querySelector("[data-gm=gmOpenNums]") && !nwL.querySelector("[data-onclick]")
      && !!efL && efL.querySelector("[data-gm=gmOpenNums]"));
    // one tap opens the one form, wherever it is folded
    sec.querySelectorAll("details").forEach((x) => { x.open = false; });
    efL.querySelector("[data-gm=gmOpenNums]").dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
    const nums = sec.querySelector("details.gm-nums");
    let shut = false; for (let p = nums; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) shut = true;
    ok("one tap on change opens My numbers and every fold around it", !!nums && !shut);
    // 4. a change in either place shows the same value in both at once
    if (d.activeElement && d.activeElement.blur) d.activeElement.blur();   // the app holds a re-render while a field has focus (protect typing)
    w.gmNumSet("sav", "500000"); sec = d.getElementById("sections");
    ok("changed in My numbers: Your numbers shows it at once", /₹5,00,000/.test((lineOf(sec, /Emergency fund/) || {}).textContent || ""), (lineOf(sec, /Emergency fund/) || {}).textContent);
    ok("…and the profile holds it", G(w, "sovP").sav === 500000 && numIn(sec, "sav").value === "500000");
    w.gmLifeSet("ef", "6"); sec = d.getElementById("sections");
    ok("changed through the Life map: My numbers shows it at once", numIn(sec, "sav").value === "600000", numIn(sec, "sav").value);
    ok("…and Your numbers shows the same", /₹6,00,000/.test((lineOf(sec, /Emergency fund/) || {}).textContent || ""));
    ok("…and it is saved today", /updated today/.test(lineOf(sec, /Emergency fund/).textContent));

    // 3. an old value saved under the Life map's own key moves into an empty profile field, once
    w = dMove.window; d = w.document; w.goTab("life"); sec = d.getElementById("sections");
    let sp = G(w, "sovP"), gl = G(w, "gm_life") || {};
    ok("the old emergency fund moved into the empty profile field", sp.sav === 300000, sp.sav);
    ok("the old net worth moved into the empty profile field", sp.nw === 1200000, sp.nw);
    ok("the old household income moved into the empty profile pay (a month, before tax)", sp.gross === 150000, sp.gross);
    ok("the old copies are gone, so nothing competes", gl.ef === undefined && gl.nw === undefined && gl.inc === undefined, JSON.stringify(gl));
    ok("other Life map facts are kept", gl.age === "36", JSON.stringify(gl));
    ok("My numbers shows the moved values", numIn(sec, "sav").value === "300000" && numIn(sec, "nw").value === "1200000");
    ["inc", "nw", "ef"].forEach((k) => ok("after the move, Your numbers still asks no input for " + k, asks(sec, k).length === 0));
    // once: a stray old copy never overwrites what the profile now holds
    w.localStorage.setItem("gm_life", JSON.stringify({ ef: "9", age: "36" })); w.goTab("life");
    ok("the move happens once: a later stray copy does not overwrite the profile", G(w, "sovP").sav === 300000 && w.eval("P").sav === 300000, G(w, "sovP").sav);

    // a worked example's figure is never someone's own: it does not move into the profile
    w = dEx.window; w.goTab("life");
    ok("a worked example's emergency fund is not moved into the profile", !G(w, "sovP").sav, G(w, "sovP").sav);

    // 5. nothing in the profile yet: one tap to add in the one form, never an input here
    w = dEmpty.window; d = w.document; w.goTab("life"); sec = d.getElementById("sections");
    ["inc", "nw", "ef"].forEach((k) => ok("empty profile: Your numbers asks no input for " + k, asks(sec, k).length === 0));
    const ny = [...sec.querySelectorAll(".gm-life-in .gm-notyet")];
    ok("empty profile: the three say not in My numbers yet, each with one add", ny.length === 3 && ny.every((x) => /not in My numbers yet/.test(x.textContent) && x.querySelectorAll("[data-gm=gmOpenNums]").length === 1),
      ny.map((x) => x.textContent).join(" | "));
  } catch (err) { ok("no exception", false, err.stack); }
  console.log("test339 each fact asked once: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
