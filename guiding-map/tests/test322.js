// test322: the More sheet, calm (owner 2026-12-10: "do the More sheet the same way"). Like Spotlight and the best phone
// settings: a search box first (any screen or action by name, from the one Find engine), then the vital few doors (the
// FIRST, UNLOCK and wake-by-need logic, unchanged), then every other screen grouped by life area under short plain
// headings, one tap each. No explanations in the sheet. Every screen the sheet reached on origin/main is still reachable.
// Money left More for the bottom bar on 2026-12-25 (owner: usable every day), and Life Map took its door here.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget } = require("./visual_budget"), BUD = budget("more");   // the limits live in governance/visual_budget.json and only go down
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
// The screens the More sheet reached on origin/main (everything shown), collected from the rendered sheet.
const REACH = ["risk", "deadlines", "systems", "life", "breaks", "wheel", "guide", "stack", "ask", "career", "prop", "ops", "map",
  "book", "all", "score", "plan", "growth", "commit", "cal", "kids", "arch"];
const HEADS = ["Money", "Protection", "Goals & growth", "Family", "Home", "Settings & data"];
function boot(simple) {
  return new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.localStorage.setItem("gm_mine_done", "true");
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test Person", dob: "1990-01-01", country: "IN" }));
      if (!simple) w.localStorage.setItem("gm_simple", "false"); } });
}
const idOf = (b) => ((b.getAttribute("data-onclick") || "").match(/gmNavGo\('([a-z]+)'\)/) || [])[1];
const closedFolds = (el, root) => { let n = 0; for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) n++; return n; };
const full = boot(false), simple = boot(true);
setTimeout(() => {
  try {
    const w = full.window, doc = w.document;
    w.gmNavGo("today"); w.gmNavMore(true);
    const sheet = doc.getElementById("gmMoreSheet"), sh = sheet.querySelector(".sh");
    const ctrls = [...sh.querySelectorAll("button,input,select,textarea,summary,a[href]")];
    ok(ctrls[0] && ctrls[0].id === "gmMoreFind" && ctrls[0].type === "search", "the search box is the first control (got " + (ctrls[0] && (ctrls[0].id || ctrls[0].tagName)) + ")");
    // every screen reached before, one tap each (no closed fold in the way)
    const btns = [...sh.querySelectorAll("button")];
    const missing = REACH.filter((id) => w.TABS.some((t) => t[0] === id) && !btns.some((b) => idOf(b) === id && closedFolds(b, sh) === 0 && !b.closest("[data-rest]")));
    const resting = [...sh.querySelectorAll("details.gm-more-rest button")].map(idOf);
    ok(missing.filter((id) => resting.indexOf(id) < 0).length === 0, "every screen from before is one tap away (missing: " + missing.join(", ") + ")");
    // the vital few first, in their order (FIRST, unchanged)
    const first = [...sh.querySelectorAll(":scope > button")].map(idOf);
    ok(first.join() === "risk,deadlines,systems,life,breaks,wheel", "the vital few come first, unchanged: " + first.join());
    // grouped by life area under short plain headings
    const heads = [...sh.querySelectorAll(".gm-more-all > .gm-more-h")].map((h) => h.textContent.trim());
    ok(HEADS.every((h) => heads.indexOf(h) >= 0), "every life-area heading is there (got " + heads.join(" | ") + ")");
    ok(heads.every((h) => h.split(/\s+/).length <= BUD.heading_words), "the headings are short: at most " + BUD.heading_words + " words, budget");
    // no explanations: every piece of text in the sheet is a few words
    const long = [...sh.querySelectorAll("button,summary,.gm-more-h")].map((e) => e.textContent.trim()).filter((t) => t.split(/\s+/).length > BUD.label_words);
    ok(long.length === 0, "no long text in the sheet: " + long.join(" / "));
    // each screen appears exactly once
    const all = btns.map(idOf).filter(Boolean);
    ok(REACH.every((id) => !w.TABS.some((t) => t[0] === id) || all.filter((x) => x === id).length === 1), "each screen appears exactly once");
    // search: any screen or action by name, from the one Find engine
    const n = w.gmMoreFind("rent");
    const hits = [...doc.querySelectorAll("#gmMoreHits button")];
    ok(n >= 1 && hits.some((b) => /Property/.test(b.textContent)), "searching 'rent' finds Property (got " + hits.map((b) => b.textContent).join("|") + ")");
    ok(sh.classList.contains("gm-more-q") && !doc.getElementById("gmMoreHits").hidden, "while searching, the answers take the sheet");
    const prop = hits.find((b) => /Property/.test(b.textContent));
    prop.click();
    ok(w.curTab === "prop" && !doc.getElementById("gmMoreSheet").classList.contains("on"), "one tap on an answer opens it and closes the sheet");
    w.gmNavMore(true);
    ok(w.gmMoreFind("backup") >= 1 && /Save a copy/.test(doc.getElementById("gmMoreHits").textContent), "actions are found too (backup: Save a copy)");
    w.gmMoreFind("");
    ok(!doc.querySelector("#gmMoreSheet .sh").classList.contains("gm-more-q") && doc.getElementById("gmMoreHits").hidden, "an empty search brings the doors back");
    // phone-friendly, tokens only
    const css = doc.getElementById("gmNavCss").textContent;
    ok(/#gmMoreSheet \.gm-more-search input\{[^}]*min-height:44px[^}]*font-size:16px/.test(css), "the search box is 44 px tall with 16 px text");
    const mine = (css.match(/#gmMoreSheet \.gm-more-all>\.gm-more-h[^"]*?#gmMoreSheet \.gm-more-none\{[^}]*\}/) || [""])[0];
    ok(mine && !/#[0-9a-f]{3,6}\b/i.test(mine), "the new sheet styles use tokens only");
    // it still closes by a tap outside and by Escape
    w.gmNavMore(true);
    doc.getElementById("gmMoreSheet").click();
    ok(!doc.getElementById("gmMoreSheet").classList.contains("on"), "a tap outside closes the sheet");
    w.gmNavMore(true);
    doc.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    ok(!doc.getElementById("gmMoreSheet").classList.contains("on"), "Escape closes the sheet");
    // start simple keeps its three doors, and the search still reaches every screen
    const sw = simple.window, sd = sw.document;
    sw.gmNavGo("today"); sw.gmNavMore(true);
    const ssh = sd.querySelector("#gmMoreSheet .sh");
    ok(ssh.querySelector("button,input").id === "gmMoreFind", "start simple: search first too");
    ok([...ssh.querySelectorAll(":scope > button[role=menuitem]")].map(idOf).filter(Boolean).join() === "life,breaks,wheel" && /Show everything/.test(ssh.textContent), "start simple: the three doors and Show everything stay");
    ok(sw.gmMoreFind("children") >= 1 && /Kids/.test(sd.getElementById("gmMoreHits").textContent), "start simple: search reaches a screen not shown as a door");
  } catch (e) { fail++; console.log("FAIL threw", e && e.stack); }
  console.log("test322 more sheet calm: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
