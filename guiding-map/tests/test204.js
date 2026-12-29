// test204: Notes in one tap from anywhere (queue notes-keep, slice 1). The bottom nav calls the tab Notes (its id stays
// "inbox", so nothing else breaks); a round + on every tab opens the full-screen notes editor (slice 2), whose Back saves
// the note in gm_inbox; an empty note saves nothing; the toolbar's Spend and Checklist do their one job. Fake data only.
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
  const tool = (name) => doc.querySelector('#gmNoteEditor .gm-ne-tool[aria-label="' + name + '"]');
  // 1. the bottom nav says Notes, and the tab id is unchanged
  const nav = doc.getElementById("gmNav");
  ok(nav && /Notes/.test(nav.textContent) && !/Inbox/.test(nav.textContent), "the bottom nav calls the tab Notes");
  ok(!!nav.querySelector("button[data-onclick*=\"'inbox'\"]"), "the tab id stays inbox");
  // 2. the + is on every tab (Today and Money)
  w.gmNavGo("today");
  ok(!!doc.getElementById("gmNoteFab"), "the + is on Today");
  ok(doc.getElementById("gmNoteFab").getAttribute("aria-label") === "New note", "the + is named New note for a screen reader");
  w.gmNavGo("money");
  ok(!!doc.getElementById("gmNoteFab"), "the + is on Money");
  // 3. one tap opens the editor; Back keeps the note as a line
  w.gmNavGo("today");
  doc.getElementById("gmNoteFab").click();
  ok(!!doc.getElementById("gmNoteTitle") && !!doc.getElementById("gmNoteBody"), "the + opens the notes editor");
  doc.getElementById("gmNoteBody").value = "Ring the plumber about the kitchen tap";
  doc.getElementById("gmNoteBack").click();
  const saved = inbox();
  ok(saved.length === 1 && saved[0].t === "Ring the plumber about the kitchen tap" && saved[0].kind === "note", "Back keeps the line in gm_inbox as a note");
  // 4. an empty note adds nothing
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteBody").value = "   ";
  doc.getElementById("gmNoteBack").click();
  ok(inbox().length === 1, "an empty note adds nothing");
  // 5. Spend opens a small form prefilled from the note; one tap logs it, kept in Money's own store
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteBody").value = "250 swiggy";
  ok(!tool("Spend"), "no Spend button in a note (owner, 2026-12-29)"); w.gmNoteSpend();
  ok(doc.getElementById("gmSpAmt") && doc.getElementById("gmSpAmt").value === "250", "Spend opens a form, prefilled from the note");
  doc.getElementById("gmSpGo").click();
  const spend = JSON.parse(w.localStorage.getItem("gm_spend") || "[]");
  ok(spend.length === 1 && spend[0].a === 250 && spend[0].cat === "Food delivery" && spend[0].from === "editor", "Spend logs it to gm_spend", JSON.stringify(spend));
  doc.getElementById("gmNoteBody").value = "";
  doc.getElementById("gmNoteBack").click();
  ok(inbox().length === 1, "logging a spend leaves the notes untouched");
  // 6. Checklist turns the body's lines into tick lines
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteBody").value = "milk\neggs\nbread";
  tool("Checklist").click();
  ok(doc.querySelectorAll("#gmNoteCl .gm-cl-row").length === 3, "Checklist turns the lines into tick rows", doc.querySelectorAll("#gmNoteCl .gm-cl-row").length);
  doc.querySelector("#gmNoteCl .gm-cl-box").click();
  ok(doc.querySelectorAll("#gmNoteCl .gm-cl-done").length === 1, "a tick moves the row down, struck through");
  doc.getElementById("gmNoteBack").click();
  ok(inbox()[0].t === "- [x] milk\n- [ ] eggs\n- [ ] bread", "the tick list is saved as plain tick lines", inbox()[0].t);
  // 7. Pin marks the note so it stays at the top of the Notes tab
  doc.getElementById("gmNoteFab").click();
  doc.getElementById("gmNoteBody").value = "Renew the passport";
  tool("Pin").click();
  ok(doc.getElementById("gmNotePin").getAttribute("aria-pressed") === "true" && doc.getElementById("gmNoteEditor").classList.contains("gm-ne-pinned"), "Pin shows the note is pinned");
  doc.getElementById("gmNoteBack").click();
  ok(inbox().filter((x) => x.t === "Renew the passport" && x.pin === true).length === 1, "the pinned note is kept as pinned");
  console.log("test204 notes in one tap: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
