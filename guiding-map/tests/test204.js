// test204: Notes in one tap from anywhere (queue notes-keep, slice 1). The bottom nav calls the tab Notes (its id stays
// "inbox", so nothing else breaks); a round + on every tab opens a one-box sheet whose Save keeps the line in gm_inbox as
// a note; an empty line saves nothing. Fake data only.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {} }); } });
setTimeout(() => {
  const w = d.window, doc = w.document;
  const inbox = () => JSON.parse(w.localStorage.getItem("gm_inbox") || "[]");
  // 1. the bottom nav says Notes, and the tab id is unchanged
  const nav = doc.getElementById("gmNav");
  ok(nav && /Notes/.test(nav.textContent) && !/Inbox/.test(nav.textContent), "the bottom nav calls the tab Notes");
  ok(!!nav.querySelector("button[onclick*=\"'inbox'\"]"), "the tab id stays inbox");
  // 2. the + is on every tab (Today and Money)
  w.gmNavGo("today");
  ok(!!doc.getElementById("gmNoteFab"), "the + is on Today");
  ok(doc.getElementById("gmNoteFab").getAttribute("aria-label") === "New note", "the + is named New note for a screen reader");
  w.gmNavGo("money");
  ok(!!doc.getElementById("gmNoteFab"), "the + is on Money");
  // 3. one tap opens a sheet with one box; Save keeps the line as a note
  w.gmNavGo("today");
  doc.getElementById("gmNoteFab").click();
  const box = doc.getElementById("gmNoteText");
  ok(!!box, "the + opens a one-box sheet");
  box.value = "Ring the plumber about the kitchen tap";
  ok(!!doc.querySelector("#gmOverlay .sx-sheet") && doc.querySelectorAll("#gmOverlay .sx-tiles .sx-tile").length === 3, "it is the shared bottom sheet with three tiles");
  ok(doc.activeElement === box, "the box has focus at once, so the keyboard is up");
  doc.getElementById("gmNoteAsNote").click();
  const saved = inbox();
  ok(saved.length === 1 && saved[0].t === "Ring the plumber about the kitchen tap" && saved[0].kind === "note", "Save keeps the line in gm_inbox as a note");
  // 4. an empty line adds nothing
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteText").value = "   ";
  doc.getElementById("gmNoteAsNote").click();
  ok(inbox().length === 1, "an empty line adds nothing");
  // 5. Enter saves a note
  const t5 = doc.getElementById("gmNoteText"); t5.value = "Fake note by Enter";
  t5.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  ok(inbox().length === 2 && inbox()[0].t === "Fake note by Enter", "Enter saves a note");
  // 6. an amount turns Spend into a one-tap log, kept in Money's own store
  doc.getElementById("gmNoteFab").click();
  const t6 = doc.getElementById("gmNoteText"); t6.value = "250 swiggy"; t6.dispatchEvent(new w.Event("input"));
  const sp = doc.getElementById("gmNoteAsSpend");
  ok(sp && /Log ₹250/.test(sp.textContent) && /Food delivery/.test(sp.textContent), "an amount shows Log ₹250 · Food delivery", sp && sp.textContent);
  sp.click();
  const spend = JSON.parse(w.localStorage.getItem("gm_spend") || "[]");
  ok(spend.length === 1 && spend[0].a === 250 && spend[0].cat === "Food delivery" && spend[0].from === "tap", "one tap logs it to gm_spend", JSON.stringify(spend));
  ok(inbox().length === 2, "a logged spend is not also a note");
  doc.getElementById("gmNoteFab").click();
  const t7 = doc.getElementById("gmNoteText"); t7.value = "call the bank"; t7.dispatchEvent(new w.Event("input"));
  doc.getElementById("gmNoteAsSpend").click();
  ok(JSON.parse(w.localStorage.getItem("gm_spend") || "[]").length === 1, "text with no amount logs no spend");
  // 7. Checklist splits by commas into tick lines, the words before a colon as its title
  doc.getElementById("gmNoteText").value = "Shopping: milk, eggs, bread";
  doc.getElementById("gmNoteAsList").click();
  ok(inbox()[0].t === "Shopping\n- milk\n- eggs\n- bread", "Checklist saves tick lines", inbox()[0].t);
  console.log("test204 notes in one tap: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
