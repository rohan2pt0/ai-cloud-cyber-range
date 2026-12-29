// Smart folds (owner 2026-12-24: "after I tap three tabs it must fold by itself; do the logical movements app wide").
// Held here, with fake data, on Today, Plan (calls), Kids, Stack, Commit (a contract):
//  1. finished just now: open for about a second, then one line; a tap inside stops it; un-doing opens it; again folds.
//  2. opened by hand: stays through redraws; folded again after leaving the tab, leaving the app, or a new day.
//  3. a saved form folds to one line naming what was saved; a failed save stays open; typed words survive a redraw.
//  4. reduced motion folds with no animation; focus goes to the summary when the focused thing disappears.
//  5. an answered one-tap question is one line with a way to change it.
// jsdom sees state and words; tests/folds_audit.py holds the real taps and that the page does not jump.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = [];
const ok = (n, c, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const INDEX = process.env.INDEX || path.join(__dirname, "..", "index.html");
const HTML = fs.readFileSync(INDEX, "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(f, ms) { const end = Date.now() + (ms || 8000); while (Date.now() < end) { if (f()) return true; await sleep(30); } return !!f(); }

async function app(extra) {
  const box = { reduce: false, animated: 0 };
  const dom = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
      set("sovP", { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 90000, net: 90000, exp: 50000, sav: 120000, nw: 0, kids: [], loans: [], example: false });
      set("gm_mine_done", true); set("gm_quick_done", true); set("gm_lm", { asked: "2026-01-01", goals: ["safety"] });
      for (const k in extra || {}) set(k, extra[k]);
      w.matchMedia = (q) => ({ matches: /max-width/.test(q) || (/reduced-motion/.test(q) && box.reduce), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.Element.prototype.animate = function () { box.animated++; const a = { cancel() {} }; setTimeout(() => a.onfinish && a.onfinish(), 20); return a; };
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.scrollBy = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
  const w = dom.window, d = w.document;
  await until(() => typeof w.goTab === "function" && typeof w.gmKidAdd === "function");
  await sleep(300);
  const hidden = { v: false };
  Object.defineProperty(d, "hidden", { configurable: true, get: () => hidden.v });
  const q = (s) => d.querySelector("#sections " + s);
  const go = (t) => w.goTab(t);
  const leaveApp = () => { hidden.v = true; d.dispatchEvent(new w.Event("visibilitychange")); hidden.v = false; d.dispatchEvent(new w.Event("visibilitychange")); };
  const click = (el) => el.click();
  const type = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); };
  return { w, d, q, go, leaveApp, click, type, box };
}
const three = (A) => A.q('details[data-sec="three"]');
const tile = (A, i) => A.d.querySelectorAll("#sections .gm-d3 .tile")[i];
const folded = (A) => !!three(A) && !three(A).open;
const openByHand = async (A, el) => { A.click(el.querySelector(":scope > summary")); await sleep(30); };
const finish = (A) => { for (let i = 0; i < 3; i++) if (tile(A, i).getAttribute("aria-pressed") !== "true") A.click(tile(A, i)); };

(async () => {
  try {
    // ── Today: finished just now ──
    let A = await app(); A.go("today");
    ok("unfinished: the three are not inside a fold", !three(A) && !!tile(A, 0));
    finish(A);
    ok("just finished: still open, so the win is seen", !!three(A) && three(A).open && three(A).hasAttribute("data-win"));
    A.w.renderAll();
    ok("…also through a redraw during the pause", three(A).open);
    ok("then it folds to one line by itself", await until(() => folded(A)));
    ok("…and says what is done", /Three small things: done/.test(three(A).querySelector("summary").textContent));
    ok("…with a soft movement", A.box.animated > 0, A.box.animated);
    // ── opened by hand: a look is a look ──
    await openByHand(A, three(A));
    A.w.renderAll();
    ok("opened by hand: stays open through a redraw", three(A).open);
    A.go("inbox"); A.go("today");
    ok("left the tab and came back: folded", folded(A));
    await openByHand(A, three(A));
    A.leaveApp();
    ok("left the app: folded", folded(A));
    A.w.renderAll();
    ok("…and stays folded on the next redraw", folded(A));
    // ── untick opens it, ticking again folds it ──
    await openByHand(A, three(A));
    A.click(tile(A, 1));
    ok("un-done: the block is open as usual", !three(A) && tile(A, 1).getAttribute("aria-pressed") === "false");
    A.click(tile(A, 1));
    ok("done again: seen again", !!three(A) && three(A).open);
    ok("…and folds again", await until(() => folded(A)));
    // ── a tap during the pause ──
    A = await app(); A.go("today"); finish(A);
    A.click(three(A).querySelector(".gm-d3 .t"));
    await sleep(1800);
    ok("a tap inside during the pause: it does not fold", three(A).open);
    A.go("inbox"); A.go("today");
    ok("…until the person leaves", folded(A));
    // ── reduced motion, and focus ──
    A = await app(); A.box.reduce = true; A.go("today"); finish(A);
    tile(A, 2).focus();
    ok("reduced motion: it still folds", await until(() => folded(A)));
    ok("…with no animation", A.box.animated === 0, A.box.animated);
    ok("the focused tile is gone, so focus is on the block's line", A.d.activeElement === three(A).querySelector("summary"), A.d.activeElement && A.d.activeElement.tagName);
    // ── never under a finger ──
    A = await app(); A.go("today"); finish(A);
    A.d.body.dispatchEvent(new A.w.MouseEvent("mousedown", { bubbles: true }));
    await sleep(1800);
    ok("a finger is down: nothing moves", three(A).open);
    A.d.body.dispatchEvent(new A.w.MouseEvent("mouseup", { bubbles: true }));
    ok("…and it folds once the finger lifts", await until(() => folded(A)));
    // ── the mood question ──
    A = await app(); A.go("today");
    A.click(A.q('[data-gm="gmMood"][data-arg="good"]'));
    let said = A.q(".gm-said");
    ok("answered: one line with the answer", !!said && /good/i.test(said.textContent) && !A.q(".gm-mood"), said && said.textContent);
    A.click(said.querySelector('[data-gm="gmMoodAgain"]'));
    ok("…and a way to change it", !!A.q('[data-gm="gmMood"][data-arg="okay"]'));

    // ── Plan: a call ──
    A = await app(); A.go("plan"); A.w._gmJudge = true; A.w.renderAll();
    const judge = () => { const j = A.q("details.gm-judge"); if (j) j.open = true; };
    judge();
    A.click(A.q('[data-gm="gmCallAdd"]'));
    ok("an empty call: nothing folds", !A.q("details.gm-call-new[data-saved]") && !!A.d.getElementById("gmCallText"));
    A.type("gmCallText", "a fake pay rise");
    A.w.renderAll(); judge();
    ok("typed words survive a redraw", A.d.getElementById("gmCallText").value === "a fake pay rise");
    A.d.getElementById("gmCallDate").value = "";
    A.click(A.q('[data-gm="gmCallAdd"]'));
    ok("a save that fails keeps everything typed", A.d.getElementById("gmCallText").value === "a fake pay rise");
    A.d.getElementById("gmCallDate").value = "2030-03-31";
    A.click(A.q('[data-gm="gmCallAdd"]'));
    let f = A.q("details.gm-call-new[data-saved]");
    ok("saved: the form folds and says what was saved", !!f && !f.open && /Added: a fake pay rise/.test(f.querySelector("summary").textContent));
    ok("…the new call is in view and the box is empty", /a fake pay rise/.test(A.q(".gm-call").textContent) && A.d.getElementById("gmCallText").value === "");
    await openByHand(A, f); A.w.renderAll();
    ok("opened again by hand: stays", A.q("details.gm-call-new[data-saved]").open);
    A.go("today"); A.go("plan");
    ok("after leaving: the usual empty form", !A.q("details.gm-call-new[data-saved]") && A.d.getElementById("gmCallText").value === "");

    // ── Kids: add a child, then the quarter's three ──
    A = await app(); A.go("kids");
    let add = A.q("details.gm-kid-add"); add.open = true;
    A.type("gmKidN", "Fakekid");
    A.click(A.q('[data-gm="gmKidAdd"]'));
    ok("a missing birth date: stays open, name kept", A.q("details.gm-kid-add").open && A.d.getElementById("gmKidN").value === "Fakekid");
    A.d.getElementById("gmKidD").value = "2019-03-03";
    A.click(A.q('[data-gm="gmKidAdd"]'));
    add = A.q("details.gm-kid-add");
    ok("saved: folded, saying who", !add.open && /Added: Fakekid/.test(add.querySelector("summary").textContent), add.querySelector("summary").textContent);
    ok("…and the child's plan is there", /Fakekid/.test(A.q(".kid-stage").textContent));
    const ticks = () => A.d.querySelectorAll('#sections .kid-stage [data-onclick^="gmKidTick"]');
    for (let i = 0; i < 3; i++) A.click(ticks()[i]);
    const kf = () => A.q('.kid-stage details[data-fold^="kid:"]');
    ok("all three ticked: seen", !!kf() && kf().open);
    ok("…then one line", await until(() => kf() && !kf().open) && /all done/i.test(kf().querySelector("summary").textContent));
    await openByHand(A, kf()); A.click(ticks()[0]);
    ok("un-ticked: open as usual", !kf() && ticks().length === 3);

    // ── a finished layer on the Stack, and a new day ──
    A = await app(); A.go("stack");
    const L0 = () => [...A.d.querySelectorAll("#sections details.road-col")].find((x) => /L0 ·/.test(x.querySelector("summary").textContent));
    const open0 = () => [...L0().querySelectorAll('[data-onclick^="gmStackTg"]')];
    for (let i = 0; i < 40; i++) { const el = open0().find((x) => /\u2610/.test(x.textContent)); if (!el) break; A.click(el); }
    ok("the last tick of a layer: the layer stays to be seen", L0().open && /Done/.test(L0().querySelector("summary").textContent));
    ok("…then folds", await until(() => !L0().open));
    await openByHand(A, L0()); A.w.renderAll();
    ok("opened by hand: stays", L0().open);
    const RealDate = A.w.Date;
    A.w.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + 864e5); } static now() { return RealDate.now() + 864e5; } };
    A.w.renderAll();
    ok("a new day: folded", !L0().open);
    A.w.Date = RealDate;

    // ── Commit: a contract signed ──
    A = await app(); A.go("commit");
    A.click(A.q('[data-onclick="addCommit()"]'));
    ok("an empty contract: the form stays", !!A.q("#c_goal") && !A.q("details.gm-fold-form"));
    A.type("c_goal", "Fake goal by March"); A.type("c_stake", "100");
    A.w.renderAll();
    ok("typed words survive a redraw on another screen too", A.d.getElementById("c_goal").value === "Fake goal by March" && A.d.getElementById("c_stake").value === "100");
    A.click(A.q('[data-onclick="addCommit()"]'));
    f = A.q("details.gm-fold-form");
    ok("signed: one line saying what", !!f && !f.open && /Signed: Fake goal by March/.test(f.querySelector("summary").textContent));
    ok("…the contract is listed and the fields are empty", /Fake goal by March/.test(A.q(".cmt-card").textContent) && A.d.getElementById("c_goal").value === "");
    // ── the other saved forms ──
    A = await app(); A.go("risk");
    A.d.getElementById("gmRenewPick").selectedIndex = 1; A.type("gmRenewDate", "2030-01-15");
    A.click(A.q('[data-gm="gmRenewAdd"]'));
    f = A.q("details.gm-renew-add");
    ok("a renewal added: one line saying what", !!f && !f.open && /^Added: /.test(f.querySelector("summary").textContent), f && f.querySelector("summary").textContent);
    A = await app(); A.go("today");
    A.type("gmPplN", "Fake Friend"); A.click(A.q('[data-gm="gmPeopleSave"]'));
    f = A.q("details.gm-ppl");
    ok("a person added: one line saying who", !!f && !f.open && /Added: Fake Friend/.test(f.querySelector("summary").textContent), f && f.querySelector("summary").textContent);
    A = await app(); A.go("ops");
    A.type("aar4", "one fake change"); A.click(A.q('[data-gm="gmAarSave"]'));
    f = A.q('details[data-fold="aar"]');
    ok("the monthly review saved: one line", !!f && !f.open && /Saved: this month/.test(f.querySelector("summary").textContent));
    A = await app(); A.go("career");
    const plan = () => A.q(".gm-car-plan");
    const todo = () => [...plan().querySelectorAll('[data-onclick^="gmCarDone"][aria-pressed="false"]')];
    for (let i = 0; i < 40 && todo().length; i++) A.click(todo()[0]);
    f = A.q('details[data-fold="car-plan"]');
    ok("the career plan all ticked: seen, then one line", !!f && f.open && await until(() => !A.q('details[data-fold="car-plan"]').open));
  } catch (x) { ok("the test ran", false, x && x.stack); }
  console.log("test_smart_folds: " + P + " passed, " + F + " failed");
  if (F) { bad.forEach((x) => console.log("  " + x)); process.exit(1); }
  process.exit(0);
})();
