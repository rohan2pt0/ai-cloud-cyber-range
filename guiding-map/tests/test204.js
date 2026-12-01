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
  doc.getElementById("gmNoteSave").click();
  const saved = inbox();
  ok(saved.length === 1 && saved[0].t === "Ring the plumber about the kitchen tap" && saved[0].kind === "note", "Save keeps the line in gm_inbox as a note");
  // 4. an empty line adds nothing
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteText").value = "   ";
  doc.getElementById("gmNoteSave").click();
  ok(inbox().length === 1, "an empty line adds nothing");
  console.log("test204 notes in one tap: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
