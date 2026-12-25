// Phone navigation: four fixed bottom tabs (Today, Notes, Goals, Money; Money took the place of Ask on 2026-12-25, which answers only while a laptop is on) + More, which holds Ops and the rest (no tab hidden off-screen), Today shows the Daily Three and the one open
// action first with the rest folded, the vitals sit at the top of Today, and the header shrinks once you scroll.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const d = new JSDOM(html, {
  runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; },
});
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.goTab("today");
  const nav = doc.getElementById("gmNav");
  ok(nav && nav.querySelectorAll("button").length === 5, "five bottom buttons");
  ok(["Today", "Notes", "Goals", "Money", "More"].every((t) => nav.textContent.indexOf(t) >= 0), "Today, Notes, Goals, Money, More");
  ok(!/Ask/.test(nav.textContent), "no door on the bar that needs a laptop to be on");
  ok(/#tabBar\{display:none!important\}/.test(doc.getElementById("gmNavCss").textContent), "the sideways strip is hidden on a phone");
  const sheet = doc.getElementById("gmMoreSheet");
  const others = w.TABS.filter((t) => ["today", "inbox", "okr", "money"].indexOf(t[0]) < 0).length;
  // Start simple (owner, 2026-11-14): three doors and "Show everything" by default; everything, plus "Back to simple",
  // once the person asks for it. All apps lives once, in the Menu (owner 2026-12-01 and 2026-12-09), never here as well.
  ok(sheet.querySelectorAll("button").length === 4 && /Show everything/.test(sheet.textContent), "simple: More shows three doors and Show everything");
  w.gmSimple(false);
  const all = doc.getElementById("gmMoreSheet");
  ok(all.querySelectorAll("button").length === others + 1, "everything: More lists every other tab, plus Back to simple");
  ok(/Ask/.test(all.textContent), "Ask is still one tap away, under More");
  ok(!/All apps/.test(all.textContent), "everything: All apps is not repeated in More (it is in the Menu)");
  w.gmSimple(true);
  ok(doc.querySelector("#sections #gmVitals.gm-inline"), "vitals at the top of Today, not a second bottom bar");
  const sec = doc.getElementById("sections").innerHTML;
  const more = doc.querySelector(".gm-more-today");
  ok(more && !more.open, "the rest of Today is folded behind More today");
  ok(sec.indexOf("gm-more-today") > sec.indexOf("DAILY") || sec.toUpperCase().indexOf("DAILY THREE") < sec.indexOf("gm-more-today"), "the Daily Three comes before the fold");
  w.gmNavMore(true);
  ok(doc.getElementById("gmMoreSheet").classList.contains("on"), "More opens the sheet");
  w.gmNavGo("okr");
  ok(w.curTab === "okr" && !doc.getElementById("gmMoreSheet").classList.contains("on"), "choosing a tab closes the sheet");
  ok(doc.querySelector("#gmNav button.on").textContent.indexOf("Goals") >= 0, "the current tab is lit");
  w.gmNavGo("kids");
  ok(doc.querySelector("#gmNav button.on").textContent.indexOf("More") >= 0, "a tab inside More lights More");
  Object.defineProperty(w, "scrollY", { value: 200, configurable: true });
  w.dispatchEvent(new w.Event("scroll"));
  setTimeout(() => {
    // 2026-12-10 (smooth scroll): the header no longer shrinks on scroll; it saved 8 px and cost a relayout on every scroll
    ok(!doc.body.classList.contains("gm-compact"), "the header holds still while the page scrolls (no relayout mid-scroll)");
    console.log("test24 phone navigation: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  }, 100);
}, 800);
