// test205: Notes checklists and pin, like Google Keep (queue notes-keep, slice 2). In the Notes (inbox) list, a line
// that starts with "- " or "[ ]" is a tick box; ticking saves the line numbers on the item as "ticks" at once; a note
// whose whole checklist is ticked folds under "Done (n)"; every note has a Pin toggle (aria-label "Pin") and a pinned
// note is listed first. Fake data only.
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
  const one = (id) => inbox().filter((x) => x.id === id)[0];
  w.localStorage.setItem("gm_inbox", JSON.stringify([
    { id: "n1", t: "Shopping\n- milk\n- eggs", kind: "note", done: "", created: 3 },
    { id: "n2", t: "Call the bank", kind: "note", done: "", created: 2 },
    { id: "n3", t: "Read the policy", kind: "note", done: "", created: 1, pinned: true }
  ]));
  w.gmNavGo("inbox");
  const box = doc.getElementById("sections");
  const row = (id) => doc.getElementById("ibnote_" + id);
  const order = () => Array.from(box.querySelectorAll("[id^=ibnote_]")).map((e) => e.id);
  // 1. a pinned note is listed first
  ok(order()[0] === "ibnote_n3", "the pinned note is listed first");
  // 2. one tick box per "- " line
  ok(row("n1") && row("n1").querySelectorAll("input[type=checkbox]").length === 2, "the Shopping note shows two tick boxes");
  // 3. ticking saves the line numbers at once
  row("n1").querySelectorAll("input[type=checkbox]")[0].click();
  ok(JSON.stringify(one("n1").ticks) === "[1]", "ticking stores the line number on the item as ticks");
  // 4. a fully ticked checklist folds under Done (n)
  row("n1").querySelectorAll("input[type=checkbox]")[1].click();
  const done = Array.from(box.querySelectorAll("details summary")).filter((s) => /^Done \(\d+\)$/.test(s.textContent.trim()))[0];
  ok(!!done, "a fully ticked note folds under Done (n)");
  ok(done && !!done.parentNode.querySelector("#ibnote_n1"), "the Done section holds the ticked note");
  // 5. every note has a Pin toggle named Pin
  ok(row("n2") && row("n2").querySelector("button[aria-label=Pin]"), "each note has a Pin toggle");
  // 6. pinning a note brings it to the top
  row("n2").querySelector("button[aria-label=Pin]").click();
  ok(order()[0] === "ibnote_n2", "a newly pinned note comes first");
  console.log("test205 notes checklists and pin: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
