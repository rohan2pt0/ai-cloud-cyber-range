// test226: in the note editor, Checklist and Spend open real tools, like Keep (owner 2026-12-02: they "don't open
// anything yet"). Checklist on an empty note gives one row, focused; Enter adds the next; Backspace on an empty row
// removes it; a tick sinks the row; toggling back gives plain lines; a saved checklist reopens as one. Spend on an
// empty note opens the form with Log disabled; an amount and a category log one entry to gm_spend. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(() => {
  const w = dom.window, d = w.document, tool = n => d.querySelector('#gmNoteEditor [aria-label="' + n + '"]');
  const key = (el, k) => el.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  try {
    w.gmNoteEditor(); tool("Checklist").click();
    let rows = d.querySelectorAll("#gmNoteCl .gm-cl-row");
    ok("an empty note's checklist starts with one row", rows.length === 1, rows.length);
    ok("that row has the cursor", d.activeElement && d.activeElement.classList.contains("gm-cl-t"));
    ok("Checklist shows it is on", tool("Checklist").getAttribute("aria-pressed") === "true");
    let t = d.activeElement; t.value = "Fake milk"; t.dispatchEvent(new w.Event("input", { bubbles: true })); key(t, "Enter");
    ok("Enter adds the next row", d.querySelectorAll("#gmNoteCl .gm-cl-row").length === 2);
    t = d.activeElement; key(t, "Backspace");
    ok("Backspace on an empty row removes it", d.querySelectorAll("#gmNoteCl .gm-cl-row").length === 1);
    w.gmClAdd(); t = d.activeElement; t.value = "Fake eggs"; t.dispatchEvent(new w.Event("input", { bubbles: true }));
    d.querySelector("#gmNoteCl .gm-cl-box").click();
    ok("a tick sinks the row under Ticked", d.querySelector("#gmNoteCl .gm-cl-h") && d.querySelectorAll("#gmNoteCl .gm-cl-done").length === 1);
    ok("the note keeps plain tick lines", d.getElementById("gmNoteBody").value === "- [x] Fake milk\n- [ ] Fake eggs", d.getElementById("gmNoteBody").value);
    d.getElementById("gmNoteTitle").value = "Fake list"; d.getElementById("gmNoteBack").click();
    const saved = JSON.parse(w.localStorage.getItem("gm_inbox") || "[]")[0];
    w.gmNoteEditor(saved.id);
    ok("a saved checklist reopens as one", d.getElementById("gmNoteEditor").classList.contains("gm-ne-cl") && d.querySelectorAll("#gmNoteCl .gm-cl-row").length === 2);
    tool("Checklist").click();
    ok("toggling back gives plain lines", !d.getElementById("gmNoteCl") && d.getElementById("gmNoteBody").value === "Fake milk\nFake eggs", d.getElementById("gmNoteBody").value);
    d.getElementById("gmNoteBack").click();
    w.gmNoteEditor();
    ok("a new note starts plain", !d.getElementById("gmNoteEditor").classList.contains("gm-ne-cl"));
    tool("Spend").click();
    ok("Spend on an empty note opens the form", !!d.getElementById("gmNoteSpendP"));
    ok("with no amount, Log waits", d.getElementById("gmSpGo").disabled === true);
    const amt = d.getElementById("gmSpAmt"); amt.value = "640"; amt.dispatchEvent(new w.Event("input", { bubbles: true }));
    ok("an amount names the button", /640/.test(d.getElementById("gmSpGo").textContent) && !d.getElementById("gmSpGo").disabled);
    const cat = d.querySelector('.gm-sp-cat[data-c="Groceries"]'); cat.click();
    ok("a category is chosen in one tap, names kept whole", cat.getAttribute("aria-checked") === "true" && !!d.querySelector('.gm-sp-cat[data-c="Food delivery"]'));
    d.getElementById("gmSpGo").click();
    const sp = JSON.parse(w.localStorage.getItem("gm_spend") || "[]");
    ok("Log adds one entry to Money", sp.length === 1 && sp[0].a === 640 && sp[0].cat === "Groceries", JSON.stringify(sp));
    ok("the form closes after logging", !d.getElementById("gmNoteSpendP"));
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test226 note tools: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
