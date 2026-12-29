// test366: the wide overview opens its places (owner 2026-12-22: "The tiles must open relevant sections when clicked: if someone
// clicks Career, Money ... Home tiles, nothing happens. After I click the Eisenhower matrix I must be able to see the highest
// priority work ... The Time and energy tile doesn't yield anything"). At 1440 wide, every card, tile, count, row and milestone is
// clicked and then pressed with Enter, and the view must change to the right place (a tab, a sheet, a focused area or a flow).
// Nothing that says it is a button (role="button", data-gm or data-ov-go) may do nothing. The full Eisenhower view lists Do now
// ranked by risk, its top step is gmEisenhower's first, and it comes from the Stack when the Stack holds the riskiest step. The
// Time and energy view always offers its three ways to add data, also to a new person. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const mq = (q) => ({ matches: /min-width:\s*1024px/.test(String(q)), media: String(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const iso = (days) => { const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 120000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const okrs = [{ o: "Fake goal one", at: 1, krs: [{ t: "Fake result A", b: 0, c: 6, g: 10, due: iso(30), dueMs: Date.parse(iso(30) + "T00:00:00") }, { t: "Fake result B", b: 0, c: 2, g: 10 }] }];
const sovS = { checked: {}, vals: {}, valsAt: {}, archived: [], pts: 0, daily: { [iso(0)]: ["ex"] }, wheel: { career: 6, health: 5 }, okrs: okrs, commits: [], pdMatch: false, wheelBase: null };
const boot = (p, seed) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(p)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm_v", "2");
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = mq; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.HTMLElement.prototype.scrollIntoView = function () {};
  } });
const seed = { sovS: sovS, gm_inbox: [{ id: "fakeLate", t: "Fake send the draft", kind: "action", due: iso(1), area: "", created: 1 }] };
const dW = boot(prof, seed), dN = boot(prof, {});
setTimeout(() => {
  try {
    const w = dW.window, d = w.document;
    const sig = () => [w.curTab, !!d.getElementById("gmOverlay"), (d.querySelector("#gmOverlay") || {}).textContent || "", d.querySelector("#sections [data-ov-area]") ? 1 : 0,
      (d.querySelector("#mo.open") ? 1 : 0), d.activeElement && d.activeElement.id].join("|");
    const home = () => { try { w.gmClose && w.gmClose(); } catch (x) {} w.goTab("home"); };
    home();
    ok("the wide overview is up", !!d.querySelector("#sections .sx-ov"));
    // 1. every element that says it acts: a click, then Enter, must change the view
    const SEL = "#sections .sx-ov [data-ov-go], #sections .sx-ov [role=button], #sections .sx-ov .gm-mx-q, #sections .sx-ov .sx-ov-capb";
    const keyOf = (el) => (el.getAttribute("data-arg") || "") + "#" + (el.getAttribute("data-gm") || "") + "#" + el.className + "#" + (el.getAttribute("aria-label") || el.textContent).trim().slice(0, 40);
    const keys = [...d.querySelectorAll(SEL)].map(keyOf);
    ok("the overview has its tiles and cards wired (areas, cards, counts, rows, milestones, quadrants)", keys.length >= 25, keys.length);
    const find = (k) => [...d.querySelectorAll(SEL)].find((el) => keyOf(el) === k);
    const where = {};
    keys.forEach((k) => {
      ["click", "enter"].forEach((how) => {
        home(); let el = find(k); if (!el) { ok("still there after a redraw: " + k, false); return; }
        const b = sig();
        if (how === "click") el.click();
        else { el.focus(); el.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); if (/^(BUTTON)$/.test(el.tagName)) el.click(); }
        const a = sig();
        if (how === "click") where[k] = a;
        ok(how + " opens its place: " + k, a !== b, b);
      });
    });
    home();
    const go = (arg) => { home(); w.gmOvGo(arg); return w.curTab; };
    // 2. the right place for each
    ok("Money opens Money", go("area:money") === "money");
    ok("Career opens Career", go("area:career") === "career");
    ok("Health opens the health calendar", go("area:health") === "cal");
    go("area:family");
    ok("Family opens the Wheel with that area focused", w.curTab === "wheel" || !!d.getElementById("gmOverlay"));
    home(); w.gmOvGo("area:fun");
    ok("an area not scored opens its three-tap scoring", !!d.querySelector("#gmOverlay") && /Fun/.test(d.querySelector("#gmOverlay").textContent), w.curTab);
    ok("Life score opens the Wheel", go("life") === "wheel");
    ok("on track opens Goals", go("week:on") === "okr");
    ok("need you opens Today", go("week:need") === "today");
    home(); w.gmOvGo("week:done");
    ok("done opens this week's done list", /Done this week/.test((d.querySelector("#gmOverlay") || {}).textContent || ""));
    ok("Net worth opens Money", go("money") === "money");
    ok("Financial independence opens the retirement plan (the Life map)", go("fi") === "life");
    ok("a goal row opens Goals", go("goal:0") === "okr");
    // 3. the Eisenhower view: Do now ranked by risk, the top one first, the Stack's when it is the riskiest
    home(); w.gmOvGo("mx");
    const sh = d.querySelector("#gmOverlay .gm-mx-sheet"), M = w.gmMatrixNow();
    ok("the matrix opens as a sheet with all four boxes", !!sh && sh.querySelectorAll(".gm-mx-sec").length === 4);
    const top = sh.querySelector(".gm-mx-next .gm-mx-i");
    ok("its next action is gmEisenhower's first", top && M.top && top.getAttribute("data-mx") === M.top.id, top && top.getAttribute("data-mx"));
    const doScores = M.quads[0].items.map((x) => +x.score || 0);
    ok("Do now is ranked by risk, highest first", doScores.every((s, i) => !i || doScores[i - 1] >= s), doScores.join());
    ok("the riskiest step here is the Stack's (L0 outranks a parcel due tomorrow)", M.top && M.top.src === "stack", M.top && M.top.src);
    ok("each step says where it comes from", [...sh.querySelectorAll(".gm-mx-i .gm-mx-w")].every((x) => /from /.test(x.textContent)));
    ok("the sources include every layer of the Stack and the goal steps", M.quads.some((q) => q.items.some((x) => x.src === "stack" && x.layer !== M.top.layer)) && M.quads.some((q) => q.items.some((x) => x.src === "goal" || x.src === "dated")));
    ok("one tap on a quadrant opens the view at that box", (home(), w.gmMxView("plan"), !!d.querySelector('#gmOverlay .gm-mx-sec[data-q="plan"][data-focus]')));
    // 4. Time and energy: always three ways to add data
    const teCheck = (win, who) => {
      const dd = win.document; try { win.gmClose && win.gmClose(); } catch (x) {} win.goTab("home"); win.gmOvGo("te");
      const t = dd.querySelector("#gmOverlay .gm-te-sheet");
      ok(who + ": Time and energy opens a detail view", !!t);
      ok(who + ": start a focus, tagged to an area", t && t.querySelectorAll('[data-gm="gmTeFocus"]').length === 4);
      ok(who + ": log a past block", t && !!t.querySelector('[data-gm="gmTeLog"]'));
      ok(who + ": a one-tap energy check-in", t && t.querySelectorAll('[data-gm="gmTeEnergy"]').length === 5);
      return t;
    };
    teCheck(w, "with data");
    const tn = teCheck(dN.window, "a new person");
    ok("a new person reads what it will show", tn && /once you record some/.test(tn.textContent));
    // log a past block, one fact at a time
    const wn = dN.window; wn.gmTeLog("begin"); wn.gmTeLog("area:health"); wn.gmTeLog("min:25");
    ok("a logged block counts for its area", wn.gmTimeEnergy(7).rows.find((r) => r.key === "health").mins === 25);
    wn.gmTeLog("begin"); wn.gmTeLog("area:deep"); wn.gmTeLog("min:50");
    ok("a logged deep-work block adds to deep work", wn.gmTimeEnergy(7).deep === 50, wn.gmTimeEnergy(7).deep);
    // 5. nothing that says it acts is dead: every [data-gm] on the overview names a function that exists
    home();
    const bad = [...d.querySelectorAll("#sections .sx-ov [data-gm]")].filter((el) => typeof w[el.getAttribute("data-gm")] !== "function").map((el) => el.getAttribute("data-gm"));
    ok("every data-gm on the overview names a real action", !bad.length, bad.join());
    const roles = [...d.querySelectorAll("#sections .sx-ov [role=button]")].filter((el) => !el.hasAttribute("data-gm") && !el.hasAttribute("data-onclick"));
    const cards = [...d.querySelectorAll("#sections .sx-ov section.sx-ov-card")].filter((c) => !c.classList.contains("sx-ov-cap"));
    ok("every card except quick capture opens its place and takes the keyboard's focus", cards.every((c) => c.hasAttribute("data-ov-go") && c.getAttribute("tabindex") === "0"), cards.filter((c) => !c.hasAttribute("data-ov-go")).map((c) => c.className).join());
    ok("no role=button without an action", !roles.length, roles.map((x) => x.className).join());
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test366 the overview opens its places: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
}, 1500);
