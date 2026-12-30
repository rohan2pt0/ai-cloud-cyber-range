// test_note_usual (queue likely-next, owner 2026-12-01): an empty new note offers the titles this person starts again and again, three at most;
// one tap writes it, typing takes the row away, and with no history there is no empty row. Invented notes only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null;
} }).window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), $ = i => d.getElementById(i), chips = () => [...d.querySelectorAll("#gmNoteUsual button")].map(b => b.textContent);
const shut = () => { const e = $("gmNoteEditor"); if (e) e.remove(); }, type = (el, t) => { el.value = t; el.dispatchEvent(new w.Event("input", { bubbles: true })); };
(async () => {
  await wait(1500);
  w.localStorage.setItem("gm_inbox", "[]"); w.gmNoteEditor(); ok("no history, no empty row", $("gmNoteTitle") && !$("gmNoteUsual")); shut();
  let n = 0; const note = (t, times, more) => Array.from({ length: times }, () => ({ id: "n" + ++n, kind: "note", t: t + "\nwords", d: "2026-12-01", ...more }));
  w.localStorage.setItem("gm_inbox", JSON.stringify([...note("Shopping", 4), ...note("shopping", 1), ...note("Site visit", 3), ...note("<b>Ideas</b>", 2), ...note("Weekly plan", 2).slice(0, 2), ...note("Only once", 1), ...note("Flat 12", 3), ...note("x".repeat(41), 3), ...note("", 3), ...note("A task", 5, { kind: "task" })]));
  w.gmNoteEditor(); const c = chips(); ok("the most used first, three at most", c.length === 3 && c[0] === "Shopping" && c[1] === "Site visit", c);
  ok("a title used once, with a digit, too long, empty, or not a note is not offered", !c.some(t => /once|12|xxx|task/i.test(t) || !t), c);
  ok("a title is shown as text, never as markup", c[2] === "<b>Ideas</b>" && !d.querySelector("#gmNoteUsual b"), c);
  ok("the row is named, and each is a button", $("gmNoteUsual").getAttribute("aria-label") && [...d.querySelectorAll("#gmNoteUsual button")].every(b => b.type === "button"));
  d.querySelector("#gmNoteUsual button").click(); ok("one tap writes the title, takes the row away and leads to the words", $("gmNoteTitle").value === "Shopping" && !$("gmNoteUsual") && d.activeElement === $("gmNoteBody"), $("gmNoteTitle").value); shut();
  w.gmNoteEditor(); type($("gmNoteBody"), "a thought"); ok("typing takes the row away", !$("gmNoteUsual")); shut();
  w.gmNoteEditor("n1"); ok("an old note is opened to be read, with no such row", $("gmNoteTitle").value === "Shopping" && !$("gmNoteUsual")); shut();
  console.log("test_note_usual: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
