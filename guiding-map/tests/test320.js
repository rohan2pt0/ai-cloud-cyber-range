// test320: Notes, calm (owner 2026-12-10: "do the Ask and Notes tabs the same way" as Today). Like the best-loved notes
// apps: a search box first, ONE New note action, the pinned and recent notes as calm cards, everything else folded to one
// line each. Nothing is lost: every action the tab had on origin/main is still in the DOM, at most two taps away (one fold,
// then the action). Plain words: no paragraph over 25 words before a fold. Fake data only.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("notes");   // the limits live in governance/visual_budget.json and only go down
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
// Every action the Notes tab offered on origin/main (collected with data in every state: to decide, vital, late, notes,
// a review open, an item let go). Each must still be reachable.
const BEFORE = ["gmCalendarDated", "gmInboxCapture", "gmReviewOpen", "gmScan", "gmHelp", "gmInboxDecide", "gmInboxDone",
  "gmInboxSnooze", "gmNoteEditor", "gmReviewFindings", "gmStillWorthRestore"];
const BEFORE_IDS = ["ibText", "ibKind", "ibScan", "ibRead"];
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
function seed(w, full) {
  const now = Date.now();
  w.localStorage.setItem("gm_mine_done", "true");
  w.localStorage.setItem("sovP", JSON.stringify({ name: "Test Person", dob: "1990-01-01", country: "IN" }));
  if (!full) return;
  w.localStorage.setItem("gm_inbox", JSON.stringify([
    { id: "n1", kind: "note", t: "Fake shopping list\nmilk, bread", created: now - 5e3, pin: true },
    { id: "n2", kind: "note", t: "Fake idea for the garden", created: now - 864e5 * 2 },
    { id: "n3", kind: "note", t: "Fake older note", created: now - 864e5 * 9 },
    { id: "a1", kind: "action", t: "Fake renew the car cover", due: day(-3), next: "Call the fake insurer", created: now, vital: true },
    { id: "a2", kind: "action", t: "Fake dentist visit", due: day(9), created: now },
    { id: "d1", kind: "idea", t: "Fake learn to sail", created: now },
    { id: "d2", kind: "action", t: "Fake check the will", created: now },
    { id: "x1", kind: "action", t: "Fake old thing", done: "dropped", dropped: day(0), created: now - 864e5 * 40 }]));
}
function make(full) {
  return new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      seed(w, full); } });
}
const CTRL = "button,input,select,textarea,a[href],summary,[data-gm],[data-onclick]";
function hidden(el, root) {
  for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
    if (p.hidden || (p.style && p.style.display === "none")) return true;
    if (p !== el && p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) return true;
    if (p.tagName === "DETAILS" && !p.open && el.tagName === "SUMMARY" && el.parentElement !== p && p !== el.parentElement) return true;
  }
  return false;
}
function folds(el, root) { let n = 0; for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) n++; return n; }
function visibleControls(root) {
  const seen = new Set();
  return [...root.querySelectorAll(CTRL)].filter((e) => { if (hidden(e, root)) return false; const k = e.closest("button,summary") || e; if (seen.has(k)) return false; seen.add(k); return true; });
}
function longParas(w, root) {
  const out = [];
  root.querySelectorAll("p,div,span,li,label,b,small,h2,h3,h4").forEach((el) => {
    if (hidden(el, root)) return;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim();
    if (own.split(/\s+/).filter(Boolean).length > BUD.paragraph_words) out.push(own.slice(0, 80));
  });
  return out;
}
const d1 = make(true);
setTimeout(() => {
  const w = d1.window, doc = w.document;
  try {
    w.gmNavGo("inbox");
    const sec = () => doc.querySelector("#sections .section.active");
    const s = sec();
    ok(s && /Notes/.test(s.querySelector("h2").textContent), "the Notes tab renders");
    const vis = visibleControls(s);
    ok(vis.length <= BUD.controls, "at most " + BUD.controls + " controls before any fold, budget (got " + vis.length + ": " + vis.map((e) => (e.textContent || e.placeholder || "").trim().slice(0, 18)).join(" | ") + ")");
    ok(vis[0] && vis[0].id === "ibFind" && vis[0].type === "search", "the search box is the first control (got " + (vis[0] && (vis[0].id || vis[0].tagName)) + ")");
    const prim = vis.filter((e) => e.matches(".sx-b-fill, .btn.primary, .btn-p"));
    ok(prim.length === 1 && /New note/.test(prim[0].textContent), "exactly one primary action, New note (got " + prim.map((e) => e.textContent).join("|") + ")");
    ok(prim[0] && prim[0].getAttribute("data-gm") === "gmNoteEditor", "New note opens the notes editor");
    const lp = longParas(w, s);
    ok(lp.length === 0, "no paragraph over " + BUD.paragraph_words + " words on the default view: " + lp.join(" / "));
    // pinned first, then the most recent, as calm cards
    const cards = [...s.querySelectorAll(".gm-nb-cards .gm-nb-card")];
    ok(cards.length === 2 && cards[0].getAttribute("data-note-id") === "n1" && cards[1].getAttribute("data-note-id") === "n2", "the pinned note leads, then the most recent (got " + cards.map((c) => c.getAttribute("data-note-id")).join(",") + ")");
    // the late action is not hidden: the To do line says so in words
    const todo = doc.getElementById("ibTodo");
    ok(todo && !todo.open && /1 late/.test(todo.querySelector("summary").textContent), "To do is folded, and its line says what is late");
    // reachability: every action from before is still here, behind at most one fold (two taps)
    const all = [...s.querySelectorAll("[data-gm],[data-onclick],[data-onkeydown]")];
    const missing = BEFORE.filter((fn) => !all.some((e) => {
      const a = (e.getAttribute("data-gm") || "") + " " + (e.getAttribute("data-onclick") || "") + " " + (e.getAttribute("data-onkeydown") || "");
      return a.indexOf(fn) >= 0 && folds(e, s) <= 1;
    }) && fn !== "gmReviewFindings");
    ok(missing.length === 0, "every earlier action is within two taps (missing: " + missing.join(", ") + ")");
    ok(BEFORE_IDS.every((id) => !!doc.getElementById(id) && folds(doc.getElementById(id), s) <= 1), "the quick add with a type, Scan and its reading are one fold away");
    // a review, once opened, offers its findings button in view
    w.gmReviewOpen("sunday");
    const rf = sec().querySelector('[data-onclick*="gmReviewFindings"]');
    ok(rf && !hidden(rf, sec()), "an open review shows Turn my findings into actions");
    ok(visibleControls(sec()).filter((e) => e.matches(".sx-b-fill, .btn.primary, .btn-p")).length >= 1, "an open review still has a primary");
    w.gmReviewOpen("");
    // search filters in place
    const n = w.gmNoteFind("garden");
    ok(n === 1 && doc.getElementById("ibMain").hidden && !doc.getElementById("ibFindOut").hidden, "search finds the one matching note and hides the rest");
    ok(w.gmNoteFind("zzzz-nothing") === 0 && /Nothing matches/.test(doc.getElementById("ibFindOut").textContent), "no match says so plainly");
    w.gmNoteFind("");
    ok(!doc.getElementById("ibMain").hidden && doc.getElementById("ibFindOut").hidden, "an empty search brings everything back");
    // phone-friendly: the search box is 16 px (no zoom on focus), the cards are tall enough to tap
    const css = [...doc.querySelectorAll("style")].map((x) => x.textContent).join("\n");
    ok(/\.gm-nb-top input\{[^}]*font-size:16px/.test(css) && /\.gm-nb-top input\{[^}]*min-height:44px/.test(css), "the search box is 16 px text and 44 px tall");
    ok(!/#[0-9a-f]{3,6}\b/i.test((css.match(/\.gm-notes \.ibsub[^"]*?\.gm-nb-none\{[^}]*\}/) || [""])[0]), "the new Notes styles use tokens only");
  } catch (e) { fail++; console.log("FAIL threw", e && e.stack); }
  // empty state: one first step the person can tap
  const d2 = make(false);
  setTimeout(() => {
    const w2 = d2.window, doc2 = w2.document;
    try {
      w2.gmNavGo("inbox");
      const s2 = doc2.querySelector("#sections .section.active");
      const ex = [...s2.querySelectorAll('.gm-nb-ex [data-gm="gmNoteStart"]')];
      ok(ex.length >= 2 && ex.length <= 3, "an empty Notes invites a first note with tappable examples (got " + ex.length + ")");
      const v2 = visibleControls(s2);
      ok(v2.length <= BUD.controls && v2[0].id === "ibFind", "the empty view keeps search first and at most " + BUD.controls + " controls, budget (got " + v2.length + ")");
      const w2n = wordsShown(s2, (el, r) => !hidden(el, r));
      ok(w2n <= BUD.words, "the empty view: at most " + BUD.words + " words, budget (got " + w2n + ")");
      ok(v2.filter((e) => e.matches(".sx-b-fill, .btn.primary, .btn-p")).length === 1, "the empty view has one primary");
      w2.gmNoteStart("Shopping list");
      ok(doc2.getElementById("gmNoteEditor") && doc2.getElementById("gmNoteTitle").value === "Shopping list", "tapping an example opens the editor with it as the title");
    } catch (e) { fail++; console.log("FAIL threw", e && e.stack); }
    console.log("test320 notes calm: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  }, 1500);
}, 1500);
