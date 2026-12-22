// test356: What to do first (the Eisenhower matrix) and Time and energy (owner 2026-12-21: "Build the Eisenhower matrix and
// Time & Energy next"). Code decides, no AI: gmEisenhower(tasks, today, state) sorts the open steps the app already holds by
// two written rules (urgent: a date within 7 days or late, or a hard deadline within 14; important: a goal, a life area, a
// risk or a star), a move the person makes is remembered, Done, Defer and Undo each change one thing and Undo puts it back.
// gmTimeEnergy(range, data) splits the recorded minutes of the last 7 days by area (finished focus blocks, reviews done, a
// block given to an area), never shows a percent, shows labelled example data to a new person, and the low-time issues
// carry their fixes from the one REMEDIES engine. Both cards sit folded in Today's "More for today": the phone budget is
// unchanged. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const { budget, wordsShown } = require("./visual_budget.js");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const iso = (days) => { const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = (seed) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true");
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
const inbox = [
  { id: "fakeLate", t: "Fake send the goal draft", kind: "action", due: iso(-2), area: "Career", created: 1 },
  { id: "fakeShelf", t: "Fake tidy the shelf", kind: "idea", due: "", area: "", created: 1 },
  { id: "fakeParcel", t: "Fake collect the parcel", kind: "action", due: iso(1), area: "", created: 1 },
  { id: "fakeNote", t: "Fake just a note", kind: "note", created: 1 }];
const daily = {}; daily[iso(0)] = ["ex", "rd"]; daily[iso(-1)] = ["ex"];
const sovS = { checked: {}, vals: {}, valsAt: {}, archived: [], pts: 0, daily: daily, wheel: null, okrs: [], commits: [], pdMatch: false, wheelBase: null };
const focus = {}; focus[iso(0)] = 3; focus[iso(-1)] = 2; focus[iso(-10)] = 4;   // the block 10 days ago is outside the 7 days
const tlog = [{ d: iso(0), m: 20, a: "plan", w: "rit-sunday" }, { d: iso(-1), m: 25, a: "health", w: "focus" }, { d: iso(-20), m: 60, a: "plan", w: "rit-money" }];
const dA = boot({ gm_inbox: inbox, sovS: sovS, gm_focus_log: focus, gm_time_log: tlog });
const dN = boot({});
setTimeout(() => {
  try {
    const w = dA.window, d = w.document;
    // 1. the quadrant rules, on fixed fixtures (pure)
    const T0 = "2026-12-21", fx = [
      { id: "a", t: "Fake overdue goal step", due: "2026-12-19", goal: true },
      { id: "b", t: "Fake renew the car insurance", due: "2027-01-25", risk: true, hard: true },
      { id: "c", t: "Fake undated chore", due: "" },
      { id: "s", t: "Fake starred thing", due: "", star: true },
      { id: "u", t: "Fake pick up the parcel", due: "2026-12-22" },
      { id: "h", t: "Fake renew the passport", due: "2027-01-02", risk: true, hard: true },
      { id: "x", t: "Fake done thing", due: "2026-12-21", goal: true, done: true }];
    const M = w.gmEisenhower(fx, T0, {}), where = {};
    M.quads.forEach((q) => q.items.forEach((x) => { where[x.id] = q.key; }));
    ok("an overdue goal step is Do now", where.a === "do", where.a);
    ok("a dated renewal next month is Schedule", where.b === "plan", where.b);
    ok("an undated non-goal chore is Drop or defer", where.c === "drop", where.c);
    ok("a starred item is important (Schedule when undated)", where.s === "plan", where.s);
    ok("urgent but not important is Delegate", where.u === "ask", where.u);
    ok("a hard deadline within 14 days is Do now", where.h === "do", where.h);
    ok("a done step is not sorted", !where.x && M.total === 6, M.total);
    ok("the four boxes, in order, with their counts", M.quads.map((q) => q.key + q.count).join() === "do2,plan2,ask1,drop1", M.quads.map((q) => q.key + q.count).join());
    ok("Do now's top step is the late one", M.top && M.top.id === "a", M.top && M.top.id);
    ok("pure: the same input gives the same answer", JSON.stringify(w.gmEisenhower(fx, T0, {})) === JSON.stringify(M));
    ok("the rules are written for the person", M.rules.length >= 3 && /within 7 days/.test(M.rules[0]) && /goal/.test(M.rules[1]));
    const Mm = w.gmEisenhower(fx, T0, { move: { c: "plan" }, defer: { u: "2026-12-28" } });
    ok("a move in the state wins", Mm.quads[1].items.some((x) => x.id === "c" && x.moved), JSON.stringify(Mm.quads[1].items.map((x) => x.id)));
    ok("a deferred step rests until its date", Mm.resting === 1 && !Mm.quads[2].items.length);

    // 2. the app's own steps, sorted (Inbox; notes are not steps)
    const N0 = w.gmMatrixNow(), at = (M2, id) => { let q = null; M2.quads.forEach((z) => z.items.forEach((x) => { if (x.id === id) q = z.key; })); return q; };
    ok("the late Inbox step with an area is Do now", at(N0, "ib-fakeLate") === "do", at(N0, "ib-fakeLate"));
    ok("the undated chore is Drop or defer", at(N0, "ib-fakeShelf") === "drop", at(N0, "ib-fakeShelf"));
    ok("the parcel due tomorrow is Delegate", at(N0, "ib-fakeParcel") === "ask", at(N0, "ib-fakeParcel"));
    ok("a note is not a step", at(N0, "ib-fakeNote") === null);
    ok("the Stack's open foundations are Schedule", N0.quads[1].items.some((x) => x.src === "stack"));

    // 3. a move is remembered
    ok("one tap moves the chore to Schedule", w.gmMxMove("ib-fakeShelf", "plan") === true);
    const mx = JSON.parse(w.localStorage.getItem("gm_matrix"));
    ok("the move is stored per step", mx.move["ib-fakeShelf"] === "plan", JSON.stringify(mx.move));
    ok("and it stays there on the next look", at(w.gmMatrixNow(), "ib-fakeShelf") === "plan");
    w.gmMx("undo");
    ok("Undo puts it back", at(w.gmMatrixNow(), "ib-fakeShelf") === "drop");

    // 4. Done, Defer and Undo
    w.gmMx("done:ib-fakeLate");
    const ib1 = JSON.parse(w.localStorage.getItem("gm_inbox")).find((x) => x.id === "fakeLate");
    ok("Done marks the Inbox step done", ib1.done === iso(0), ib1.done);
    ok("and it leaves the matrix", at(w.gmMatrixNow(), "ib-fakeLate") === null);
    w.goTab("today"); w.renderAll();
    const und = d.querySelector(".gm-mx-undo");
    ok("an Undo shows after the tap, never a question", !!und && /Undo/.test(und.textContent), und && und.textContent);
    und.querySelector("button").click();
    const ib2 = JSON.parse(w.localStorage.getItem("gm_inbox")).find((x) => x.id === "fakeLate");
    ok("Undo brings the step back", !ib2.done && at(w.gmMatrixNow(), "ib-fakeLate") === "do", ib2.done);
    w.gmMx("defer:ib-fakeShelf");
    const Md = w.gmMatrixNow();
    ok("Defer rests the step for a week", at(Md, "ib-fakeShelf") === null && Md.resting === 1 && JSON.parse(w.localStorage.getItem("gm_matrix")).defer["ib-fakeShelf"] === iso(7));
    w.gmMx("undo");
    ok("Undo after Defer brings it back", at(w.gmMatrixNow(), "ib-fakeShelf") === "drop");
    const st0 = w.localStorage.getItem("gm_stack"), sx = w.gmMatrixNow().quads[1].items.find((x) => x.src === "stack");
    w.gmMx("done:" + sx.id);
    ok("Done on a Stack step ticks the Stack", JSON.parse(w.localStorage.getItem("gm_stack"))[sx.layer][sx.idx] === true);
    w.gmMx("undo");
    ok("Undo unticks it", w.localStorage.getItem("gm_stack") === st0);
    let shared = null; w.navigator.share = (o) => { shared = o; return Promise.resolve(); };
    w.gmMx("ask:ib-fakeParcel");
    ok("Ask someone makes a share-sheet message, no sign-in", shared && /Fake collect the parcel/.test(shared.text), shared && shared.text);
    ok("an asked step comes back in 3 days", JSON.parse(w.localStorage.getItem("gm_matrix")).defer["ib-fakeParcel"] === iso(3));
    w.gmMx("undo");
    w.gmMx("cal:" + sx.id);
    const sched = JSON.parse(w.localStorage.getItem("gm_matrix")).sched[sx.id];
    ok("Add to calendar gives a foundation step its own date", sched && sched.d === iso(14), JSON.stringify(sched));
    const ev = w.gmDatedItems("matrix").find((x) => x.uid === "mx-" + sx.id);
    ok("and it joins the dated calendar under a permanent uid", ev && ev.date === iso(14) && ev.group === "matrix", JSON.stringify(ev));
    ok("the calendar file names it", /UID:securax-gm-mx-/.test(w.gmCalendarDatedICS("matrix")));
    w.gmMx("undo");

    // 5. the card: one primary, plain words, no inline onclick, How we worked this out
    w.gmMx("pick:do");
    const card = d.querySelector("#sections .gm-mx");
    ok("the matrix card is on Today", !!card);
    ok("it sits folded in More for today (the phone sees nothing new)", !!card.closest("details.gm-t2-more"));
    const prim = [...card.querySelectorAll(".btn-p")];
    ok("exactly one primary: Do now's top step", prim.length === 1 && prim[0].closest(".gm-mx-i").getAttribute("data-mx") === "ib-fakeLate", prim.map((b) => b.textContent).join("|"));
    ok("four boxes with counts", card.querySelectorAll(".gm-mx-q").length === 4 && /\d+ step/.test(card.querySelector(".gm-mx-q").textContent));
    ok("the rules are one tap away", /within 7 days/.test((card.querySelector("details.gm-mx-how") || {}).textContent || ""));
    ok("no inline onclick in the two cards' own markup (data-gm only)", !/onclick=/.test(w.gmMatrixHTML() + w.gmTimeEnergyHTML({ wide: true }).replace(/<div class="gm-fix"[\s\S]*$/, "")));
    card.querySelector('.gm-mx-q[data-q="drop"]').click();
    const card2 = d.querySelector("#sections .gm-mx");
    ok("one tap on a box shows its steps", card2.querySelector('.gm-mx-q[data-q="drop"]').getAttribute("aria-pressed") === "true" && card2.querySelector('.gm-mx-i[data-q="drop"]'));
    const sel = card2.querySelector('select[data-mx-move="ib-fakeShelf"]');
    sel.value = "do"; sel.dispatchEvent(new w.Event("change", { bubbles: true }));
    ok("the Move control moves and remembers", JSON.parse(w.localStorage.getItem("gm_matrix")).move["ib-fakeShelf"] === "do");
    w.gmMx("undo");

    // 6. Time and energy: the split equals the recorded minutes per area
    const T = w.gmTimeEnergy(7), row = (k) => T.rows.find((r) => r.key === k);
    ok("not the example: the person has records", T.example === false);
    ok("deep work = 5 blocks in the 7 days x 25 min, less the one given to Health", row("deep").mins === 100 && T.blocks === 5, row("deep").mins + " " + T.blocks);
    ok("Health = the 25-minute block given to it", row("health").mins === 25, row("health").mins);
    ok("Planning = the review done this week (not the one 20 days ago)", row("plan").mins === 20, row("plan").mins);
    ok("the total is the sum of the rows", T.total === 145 && T.rows.reduce((s, r) => s + r.mins, 0) === T.total, T.total);
    ok("habits are counted as ticks per area, not minutes", row("health").ticks === 2 && row("learn").ticks === 1 && row("learn").mins === 0);
    const data = { today: "2026-12-21", focus: { "2026-12-20": 1 }, log: [], habits: { "2026-12-21": ["ex"] },
      energy: { "2026-12-01": 5, "2026-12-02": 4, "2026-12-03": 2 }, energyAt: { "2026-12-01": 9, "2026-12-02": 10, "2026-12-03": 15 }, focusOn: true };
    const T2 = w.gmTimeEnergy(7, data);
    ok("pure: the same data gives the same split", JSON.stringify(w.gmTimeEnergy(7, data)) === JSON.stringify(T2));
    ok("best hours come from the energy check-ins with their hour", T2.best && T2.best.part === "morning" && T2.checks === 3, JSON.stringify(T2.best));
    ok("low deep work is an issue", T2.issues.some((i) => i.issue === "time-deep-low"));
    const fam = T2.issues.find((i) => i.issue === "time-area-none");
    ok("an area with no time at all is an issue (Family here)", fam && fam.ctx.area === "family", fam && fam.ctx.area);
    const R1 = w.gmRemedies("time-deep-low", T2.issues.find((i) => i.issue === "time-deep-low").ctx), R2 = w.gmRemedies("time-area-none", fam.ctx);
    ok("deep work low: 2 or 3 fixes from the one engine", R1.fixes.length >= 2 && R1.fixes.length <= 3, R1.fixes.map((f) => f.id).join());
    ok("an area with no time: 2 or 3 fixes, each with a source", R2.fixes.length >= 2 && R2.fixes.length <= 3 && R2.fixes.every((f) => f.source), R2.fixes.map((f) => f.id).join());
    ok("no energy yet: no best hours, an invitation instead", w.gmTimeEnergy(7, Object.assign({}, data, { energy: {} })).best === null);
    const te = d.querySelector("#sections .gm-te");
    ok("the Time and energy card is on Today, folded", !!te && !!te.closest("details.gm-t2-more"));
    ok("no percent anywhere on the two cards", !/%/.test(te.textContent + card2.textContent), (te.textContent.match(/.{20}%/) || [""])[0]);
    ok("the figure says its base", /Deep work\W{0,3} 1 h 40 m \(5 focus blocks\) of 2 h 25 m recorded/.test(te.textContent), te.querySelector(".gm-te-head").textContent);
    ok("the donut is an accessible picture with a text table", !!te.querySelector('svg[role="img"][aria-label]') && te.querySelectorAll(".gm-te-tab tbody tr").length === 6);
    ok("the energy invitation is one optional line", /after three energy check-ins/.test(te.textContent) && /optional/.test(te.textContent));
    ok("Family got no time: its fixes show on the card", !!te.querySelector('.gm-fix[data-issue="time-area-none"]'));

    // 7. a new person: labelled example data and one action
    const wn = dN.window; wn.goTab("today"); wn.renderAll();
    const ten = wn.document.querySelector("#sections .gm-te"), Tn = wn.gmTimeEnergy(7);
    ok("a new person sees example data", Tn.example === true && Tn.total > 0);
    ok("labelled as an example", /Example/.test(ten.textContent) && /example/.test(ten.querySelector("svg").getAttribute("aria-label").toLowerCase()));
    const fb = ten.querySelector('[data-gm="gmFocusStart"]');
    ok("one action: Start a 25-minute focus", fb && /Start a 25-minute focus/.test(fb.textContent));
    ok("no fixes are shown on example data", !ten.querySelector(".gm-fix"));
    const mn = wn.document.querySelector("#sections .gm-mx");
    ok("the matrix card works for a new person too", !!mn);

    // 7b. the wide variants are ready for the overview grid: bare, and no filled button (the overview's next step is its one)
    const wm = w.gmMatrixHTML({ wide: true }), wt = w.gmTimeEnergyHTML({ wide: true });
    ok("the wide matrix has no filled button and no title of its own", !/btn-p/.test(wm) && /gm-mx-wide/.test(wm) && !/What to do first/.test(wm));
    ok("the wide Time and energy invites the energy check-in in place", /gm-te-wide/.test(wt) && (wt.match(/data-gm="gmEnergyTap"/g) || []).length === 5);

    // 8. the phone budget is unchanged: the words and controls shown by default are the same with and without the two cards
    const shown = (el, root) => {   // hidden inside any closed <details>, except in that fold's own summary line
      for (let p = el.parentElement; p && p !== root; p = p.parentElement) {
        if (p.tagName !== "DETAILS" || p.open) continue;
        const sum = [...p.children].find((c) => c.tagName === "SUMMARY");
        if (!(sum && (sum === el || sum.contains(el)))) return false;
      }
      return true;
    };
    const ctrls = (root) => [...root.querySelectorAll("button, select, input, a")].filter((el) => shown(el, root)).length;
    const measure = () => { w.localStorage.setItem("gm_more_today", "false"); w.goTab("today"); w.renderAll(); const s = d.querySelector(".section.active"); return [wordsShown(s, shown), ctrls(s)]; };
    const withCards = measure(), mHTML = w.gmMatrixHTML, tHTML = w.gmTimeEnergyHTML;
    w.gmMatrixHTML = () => ""; w.gmTimeEnergyHTML = () => "";
    const without = measure(); w.gmMatrixHTML = mHTML; w.gmTimeEnergyHTML = tHTML;
    ok("Today's words shown by default are unchanged", withCards[0] === without[0], withCards[0] + " vs " + without[0]);
    ok("Today's controls shown by default are unchanged", withCards[1] === without[1], withCards[1] + " vs " + without[1]);
    ok("Today stays within its word budget", withCards[0] <= budget("today").words_busy_day, withCards[0]);
    ok("at most 9 closing script tags in the page", (html.match(/<\/script>/g) || []).length <= 9, (html.match(/<\/script>/g) || []).length);
    // 7c. the compact pair in the wide overview grid (owner 2026-12-22): the four counts and the donut, no filled button
    const ovd = new w.DOMParser().parseFromString(w.gmOverviewHTML(), "text/html");
    const omx = ovd.querySelector(".sx-ov-mx"), ote = ovd.querySelector(".sx-ov-te");
    ok("the overview carries What to do first with the four counts", !!omx && omx.querySelectorAll(".gm-mx-q").length === 4 && /\d+ steps?/.test(omx.textContent));
    ok("and Time and energy with the donut", !!ote && !!ote.querySelector('svg[role="img"]') && !/%/.test(ote.textContent));
    ok("no new filled button on the overview", !omx.querySelector(".btn-p") && !ote.querySelector(".btn-p") && !ote.querySelector("button"));
    w.gmMxOpen();
    ok("See the steps opens Today with the full card unfolded", w.curTab === "today" && w.localStorage.getItem("gm_more_today") === "true");

  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test356 Eisenhower and Time and energy: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
}, 1500);
