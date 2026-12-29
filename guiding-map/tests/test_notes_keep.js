// test_notes_keep (owner, 2026-12-29: "once I open the notes it also opens the keyboard and spends and pin option covers ... look at my favourite Google Keep"):
// the buttons stay above the keyboard, a note is kept as it is typed and never cut, an old note opens to be read, and nothing is lost by a slip. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const on = {}, vv = { height: 800, offsetTop: 0, addEventListener: (k, f) => { (on[k] = on[k] || new Set()).add(f); }, removeEventListener: (k, f) => { on[k] && on[k].delete(f); } };
const w = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("sovP", { name: "Fake", dob: "1985-01-01", country: "India", gross: 1, net: 1, exp: 1, kids: [], loans: [], parents: [] });
  w.visualViewport = vv; w.innerHeight = 800; w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {};
} }).window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), box = () => JSON.parse(w.localStorage.getItem("gm_inbox") || "[]"), $ = s => d.querySelector(s);
const write = (t, at) => { const b = $("#gmNoteBody"); b.value = t; b.selectionStart = b.selectionEnd = at === undefined ? t.length : at; b.dispatchEvent(new w.Event("input", { bubbles: true })); };
(async () => {
  await wait(1800); w.eval(fs.readFileSync(path.join(__dirname, "..", "find.js"), "utf8")); w.gmNavGo("today"); $("#gmNoteFab").click(); const ed = $("#gmNoteEditor");
  ok("a new note opens ready to write", d.activeElement === $("#gmNoteBody"));
  vv.height = 440; on.resize.forEach(f => f()); ok("when the keyboard opens the page shrinks to what is seen, so its buttons sit above it", ed.style.height === "440px" && ed.classList.contains("gm-ne-kb"), ed.style.height);
  ok("only the words scroll; the buttons never do", $(".gm-ne-page #gmNoteBody") && !$(".gm-ne-page .gm-ne-tools") && /\.gm-ne-page\{[^}]*overflow-y:auto/.test(d.documentElement.innerHTML));
  ok("Pin is at the top, writing tools below, each named", $(".gm-ne-bar #gmNotePin") && d.getElementById("gmNoteMic").hidden && [...d.querySelectorAll(".gm-ne-tools button:not([hidden])")].map(b => b.getAttribute("aria-label")).join() === "Checklist,Words from a picture or PDF,Colour,More");
  write("half a thought"); ok("not yet kept", box().length === 0); await wait(900); ok("kept while typing, without Back", box().length === 1 && box()[0].t === "half a thought", JSON.stringify(box()));
  write("half a thought, more"); Object.defineProperty(d, "hidden", { value: true, configurable: true }); d.dispatchEvent(new w.Event("visibilitychange")); Object.defineProperty(d, "hidden", { value: false, configurable: true });
  ok("leaving the app keeps it at once, in the same note", box().length === 1 && box()[0].t === "half a thought, more", JSON.stringify(box()));
  const long = "word ".repeat(1500).trim(); write(long); $("#gmNoteBack").click(); ok("a long note is kept whole (it was cut at 1,000 letters)", box()[0].t.length === long.length, box()[0].t.length);
  ok("the keyboard watch ends with the page", !on.resize.size, on.resize.size); await wait(120); d.activeElement.blur && d.activeElement.blur();
  w.gmNoteEditor(box()[0].id); ok("an old note opens to be read, no keyboard", d.activeElement !== $("#gmNoteBody"));
  const up = box()[0].updated; $("#gmNoteBack").click(); ok("reading changes nothing", box()[0].updated === up); await wait(120);
  w.gmNoteEditor(box()[0].id); $('[data-gm="gmNoteColour"]').click(); ok("six calm choices", d.querySelectorAll("#gmNotePop .gm-ne-dot").length === 6); d.querySelectorAll("#gmNotePop .gm-ne-dot")[3].click(); ok("the colour is kept and shown", box()[0].col === 3 && $("#gmNoteEditor").classList.contains("gm-nc3"));
  ok("choosing closes the panel", !$("#gmNotePop")); $('[data-gm="gmNoteColour"]').click(); $('[data-gm="gmNoteColour"]').click(); ok("and so does the same tap", !$("#gmNotePop")); $('[data-gm="gmNoteMore"]').click(); $('[data-gm="gmNoteDelete"]').click(); ok("Delete takes one tap", box().length === 0 && !$("#gmNoteEditor")); w.gmUndo(); await wait(60); ok("and can be taken back, whole", box().length === 1 && box()[0].t.length === long.length && box()[0].col === 3); await wait(120);
  w.gmNoteEditor(); const b = $("#gmNoteBody"), enter = () => b.dispatchEvent(new w.InputEvent("beforeinput", { inputType: "insertLineBreak", bubbles: true, cancelable: true }));
  write("- milk"); enter(); ok("Enter goes on with the list", b.value === "- milk\n- ", JSON.stringify(b.value)); enter(); ok("Enter on an empty point ends it", b.value === "- milk\n", JSON.stringify(b.value)); write("1. first"); enter(); ok("numbers count on", b.value === "1. first\n2. ", JSON.stringify(b.value));
  write("rent and light 18,000 + 2,350 ="); await wait(500); ok("a sum ending in = offers its answer", $("#gmNoteWhen") && /20,350/.test($("#gmNoteWhen").textContent), $("#gmNoteWhen") && $("#gmNoteWhen").textContent); $("#gmNoteWhen").click(); ok("a tap puts it in", /= 20,350$/.test(b.value), b.value);
  $("#gmNoteTitle").value = ""; write(""); $("#gmNoteBack").click(); ok("a note emptied on purpose goes", box().length === 1, box().length); await wait(120);
  w.gmInboxAdd("- [ ] eggs\n- [x] bread", "note"); w.goTab("inbox"); const g = $("#ibAllNotes"); ok("every note is a card, ticks shown as ticks", g.querySelectorAll(".gm-nb-grid .gm-nb-card").length === 2 && /\u2610 eggs/.test(g.textContent) && /\u2611 bread/.test(g.textContent), g.textContent);
  g.open = true; w.gmNotesOpen(true); w.renderAll(); ok("the fold stays as it was left", $("#ibAllNotes").open); w.gmNoteEditor(box()[1].id); $('[data-gm="gmNoteMore"]').click(); ok("Make it an action is in the note", /Make it an action/.test($("#gmNotePop").textContent));
  console.log("test_notes_keep: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
