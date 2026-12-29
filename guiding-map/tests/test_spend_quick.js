// test_spend_quick (owner, 2026-12-29: "i also don't like to use the spend button"): a spend is its own small sheet, never a blank note; an amount and one tap;
// a usual spend is one tap with its usual amount; nothing is logged without an amount; and every one can be undone. Invented spends only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {};
} }).window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), all = () => JSON.parse(w.localStorage.getItem("gm_spend") || "[]"), $ = i => d.getElementById(i), chip = t => [...d.querySelectorAll("#gmOverlay .gm-sp-cat")].find(b => b.textContent.indexOf(t) === 0), key = (e, k) => e.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
(async () => {
  await wait(1500); const notes = w.localStorage.getItem("gm_inbox");
  w.gmSpendQuick(); ok("it opens on the amount, with no note behind it", $("gmSpAmt") && d.activeElement === $("gmSpAmt") && !$("gmNoteBody")); ok("every control is named", [...d.querySelectorAll("#gmOverlay input")].every(i => i.getAttribute("aria-label")));
  chip("Groceries").click(); ok("no amount, nothing logged, and it says what is missing", !all().length && /How much/.test($("gmSpSay").textContent));
  $("gmSpAmt").value = "250"; key($("gmSpAmt"), "Enter"); ok("Enter leads to the one tap that is left", !all().length && /what it was for/.test($("gmSpSay").textContent));
  chip("Groceries").click(); const a = all(); ok("an amount and one tap", a.length === 1 && a[0].a === 250 && a[0].cat === "Groceries" && !$("gmOverlay"), JSON.stringify(a)); ok("no note was made of it", w.localStorage.getItem("gm_inbox") === notes);
  w.gmUndo(); ok("undo takes it back", !all().length, JSON.stringify(all()));
  const t = n => ({ d: "2026-12-0" + n, a: 100 + n, cat: "Other", m: "Tea" }); w.localStorage.setItem("gm_spend", JSON.stringify([t(3), t(2), { d: "2026-12-01", a: 900, cat: "Other", m: "Once only" }]));
  w.gmSpendQuick(); ok("what is bought again is offered with its latest amount; what was bought once is not", chip("Tea") && /103/.test(chip("Tea").textContent) && !chip("Once")); chip("Tea").click(); ok("one tap logs it", all().length === 4 && all()[0].a === 103 && all()[0].m === "Tea", JSON.stringify(all()[0]));
  w.gmSpendQuick(); $("gmSpAmt").value = "1,250.50"; $("gmSpWhat").value = "<b>Zomato</b> dinner"; key($("gmSpWhat"), "Enter"); ok("words and Enter: sorted by the words, kept as text", all()[0].a === 1250.5 && all()[0].cat === "Food delivery" && all()[0].m === "<b>Zomato</b> dinner", JSON.stringify(all()[0]));
  w.gmSpendQuick(); key(d, "Escape"); await wait(50); if ($("gmOverlay")) $("gmOverlay").click(); ok("Escape or a tap outside closes it, nothing logged", !$("gmOverlay") && all().length === 5);
  console.log("test_spend_quick: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
