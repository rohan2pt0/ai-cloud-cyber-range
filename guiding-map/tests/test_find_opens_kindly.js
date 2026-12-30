// test_find_opens_kindly (owner 2026-12-30: "I could not find any options to do so"): Find, before anything is typed, shows what was opened from it before and
// the page of things to walk into, and says what may be typed. Only titles are kept, on the device, six at most. Invented things only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {};
} }).window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), $ = i => d.getElementById(i), rows = () => [...d.querySelectorAll("#gmFindOut button")].map(b => b.firstElementChild.textContent), kept = () => JSON.parse(w.localStorage.getItem("gm_find_last") || "[]");
const type = t => { $("gmFindIn").value = t; $("gmFindIn").dispatchEvent(new w.Event("input", { bubbles: true })); }, tap = t => { const b = [...d.querySelectorAll("#gmFindOut button")].find(b => b.firstElementChild.textContent === t); if (b) b.click(); return !!b; };
(async () => {
  await wait(1500); w.gmFindOpen();
  ok("the first time: what may be typed, and one page worth a look", /18% of 5400/.test($("gmFindOut").textContent) && rows().join() === "Explore", rows());
  type("18% of 5400"); ok("the sum it names works", /972/.test($("gmFindOut").textContent), $("gmFindOut").textContent.slice(0, 200));
  type("call the bank tomorrow"); ok("the reminder it names is offered", /remind|to-do|tomorrow/i.test($("gmFindOut").textContent), $("gmFindOut").textContent.slice(0, 200));
  type("text size"); ok("an answer opens", tap("Text size")); ok("its title is kept, and nothing else", kept().join() === "Text size", JSON.stringify(kept())); w.gmClose();
  w.gmFindOpen(); ok("next time it is one tap", rows()[0] === "Text size" && rows().includes("Explore"), rows());
  type("te"); ok("typing shows answers in its place", !/Opened lately/.test($("gmFindOut").textContent)); type(""); ok("an emptied box shows it again", rows()[0] === "Text size"); w.gmClose();
  w.localStorage.setItem("gm_find_last", JSON.stringify(["A note that is gone", "Text size", "Text size", 5, null, "<img src=x>"])); w.gmFindOpen(); ok("what is gone, doubled or damaged is not shown", rows().join() === "Text size,Explore" && !d.querySelector("#gmFindOut img"), rows());
  w.localStorage.setItem("gm_find_last", "{}"); w.gmClose(); w.gmFindOpen(); ok("a damaged list does no harm", rows().join() === "Explore");
  w.localStorage.setItem("gm_find_last", JSON.stringify(["a", "b", "c", "d", "e", "f"])); type("language"); tap("Language"); ok("six at most", kept().length === 6 && kept()[0] === "Language", kept()); w.gmClose();
  w.gmFindOpen(); $("gmFindIn").dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); ok("Enter on an empty box only closes it", !$("gmFindIn"));
  console.log("test_find_opens_kindly: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
