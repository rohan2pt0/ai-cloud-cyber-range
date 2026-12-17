// The visual budget, read by every per-tab calm test (queue calm-budget-test, owner 2026-12-14). The numbers live in ONE file,
// governance/visual_budget.json, never as literals in a test, and they only go down (governance/tests/test_visual_budget.py
// compares the file with origin/main's copy, and fails a tab that no test reads through budget("tab")).
//   budget("stack") -> the shared ceilings (controls_first_screen, paragraph_words, label_words, heading_words), with the tab's
//   own numbers over them: controls (in view before any fold), words, screens, numbers, buttons.
//   wordsShown(root, shown) -> the words a person sees before opening anything (jsdom has no layout, so this counts the text
//   of every shown leaf; the real-browser count is guiding-map/tests/clutter_audit.py, against the same file; CI runs it in webkit.yml).
const fs = require("fs"), path = require("path");
const B = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "visual_budget.json"), "utf8"));
function budget(tab) {
  const own = (B.now || {})[tab] || (B.surfaces || {})[tab];
  if (!own) throw new Error("governance/visual_budget.json has no entry for " + tab);
  const out = {};
  Object.keys(B.ceilings || {}).forEach((k) => { if (typeof B.ceilings[k] === "number") out[k] = B.ceilings[k]; });
  out.controls = out.controls_first_screen;
  Object.keys(own).forEach((k) => { if (typeof own[k] === "number") out[k] = own[k]; });
  return out;
}
function wordsShown(root, shown) {
  return [...root.querySelectorAll("*")].filter((el) => !el.children.length && shown(el, root))
    .map((el) => el.textContent).join(" ").split(/\s+/).filter(Boolean).length;
}
module.exports = { budget, wordsShown, file: B };
