// test219: The + opens a real notes editor, full screen, like Google Keep (queue notes-keep, slice 2). A top bar with a
// back arrow (aria-label "Back"), a large Title, a Note body that grows, and a bottom toolbar of three 44 px buttons:
// Checklist, Spend and Pin. It opens with the cursor in the body. Saving keeps the note in gm_inbox (the title as the
// first line of t, kind note); tapping a note in the Notes tab reopens it to edit; Escape saves and closes; an empty
// title and body save nothing. Fake data only.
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
  // 1. the + opens the full-screen editor, with the cursor in the body
  w.gmNavGo("today");
  doc.getElementById("gmNoteFab").click();
  const ed = doc.getElementById("gmNoteEditor");
  ok(!!ed, "the + opens the editor");
  ok(!!doc.getElementById("gmNoteTitle") && !!doc.getElementById("gmNoteBody"), "it has a Title and a Note body");
  const back = doc.getElementById("gmNoteBack");
  ok(!!back && back.getAttribute("aria-label") === "Back", "a top bar has a Back arrow, named Back");
  ok(doc.querySelectorAll("#gmNoteEditor .gm-ne-tool").length === 2, "Pin and Checklist, and no Spend button (owner, 2026-12-29)");
  ok(doc.activeElement === doc.getElementById("gmNoteBody"), "the editor opens with the cursor in the body");
  // 2. an empty title and body save nothing
  back.click();
  ok(inbox().length === 0, "an empty title and body save nothing");
  ok(!doc.getElementById("gmNoteEditor"), "Back closes the editor");
  // 3. typing a title and body, then Back, saves one note
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteTitle").value = "Trip to Goa";
  doc.getElementById("gmNoteBody").value = "Book the train\nPack the charger";
  doc.getElementById("gmNoteBack").click();
  const saved = inbox();
  ok(saved.length === 1 && saved[0].kind === "note"
    && saved[0].t === "Trip to Goa\nBook the train\nPack the charger", "Back saves one note with the title as its first line", JSON.stringify(saved));
  ok(!doc.getElementById("gmNoteEditor"), "the editor closes after saving");
  // 4. reopening from the Notes tab shows the text again
  w.gmNavGo("inbox");
  const row = doc.querySelector('[data-note-id="' + saved[0].id + '"]');
  ok(!!row, "the note shows in the Notes tab");
  row.click();
  ok(!!doc.getElementById("gmNoteEditor"), "tapping the note reopens the editor");
  ok(doc.getElementById("gmNoteTitle").value === "Trip to Goa"
    && doc.getElementById("gmNoteBody").value === "Book the train\nPack the charger", "the editor shows the saved text");
  // 5. Escape saves and closes
  doc.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  ok(!doc.getElementById("gmNoteEditor"), "Escape closes the editor");
  console.log("test219 notes editor: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
