// test_look_of_things (owner 2026-12-31: "take the screenshots of entire life OS ... and fix them"; "start with this, this is where user first experiences the life OS").
// What the photographs showed, held in the source; look_audit.py measures the same faults in a real browser. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(M, "index.html"), "utf8"), lux = fs.readFileSync(path.join(M, "shared", "lux.css"), "utf8"), from = html.indexOf("<style>#gmOpen"), scene = html.slice(from, html.indexOf("</script>", from));
// the opening
ok("the picture melts into the phone's own bars, above and below", /#gmOpen::after\{[^}]*linear-gradient\(#05070e,[^}]*#05070e 99%\)/.test(scene));
ok("the thought stands on the dark earth, clear of the sun", /#gmOpen \.say\{position:absolute;[^}]*bottom:max\(7%/.test(scene));
ok("the three points shimmer while the app gets ready: one wave of light, a fine glint at its crest, and nothing flies or turns (owner: \"like the loading, with glitter\", \"professional\")", /\.lamp\{[^}]*width:6px/.test(scene) && /\.lamp::before\{[^}]*animation-name:gmoGlint/.test(scene) && /\.lamp::after\{[^}]*animation-name:gmoDust/.test(scene) && !/@keyframes gmo(Glint|Dust)[^@]*(rotate|translate)/.test(scene));
ok("its letters are the app's own, inside the page", /new FontFace\("SXO"/.test(scene) && /SXO,system-ui/.test(scene) && scene.length < 61000, scene.length);
const open = set => { const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) { w.__gmShowOpen = 1; w.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_thoughts", JSON.stringify({ next: { text: "Fake thought", who: "Nobody" } })); if (set) w.localStorage.setItem("sovS", "{}"); } }).window; return w; };
const known = open(true); ok("someone who has begun sees their thought", /Fake thought/.test(known.document.querySelector("#gmOpen .say").textContent)); ok("never the welcome and the thought in one place", /if\(first\)say=""/.test(scene));
// the screens
setTimeout(() => {
  try {
    const w = known, d = w.document;
    w.goTab("no-such-screen"); ok("a door to a screen that is gone opens Today, never an empty page", d.getElementById("sections").children.length > 0);
    ok("the + stands in the bar, never over words", /body:not\(\.gm-wide\) #gmNoteFab\.sx-lens\{[^}]*bottom:auto!important;inset-inline-end:118px/.test(lux));
    w.goTab("money"); const sums = [...d.querySelectorAll(".gm-calm-sum")]; ok("no fold's line begins with a stray dot", sums.length > 0 && sums.every(s => !/^\s*[·|]/.test(s.textContent)), sums.map(s => s.textContent).join("|"));
    w.P.kids = [{ name: "Fake", dob: "2018-03-10" }]; w.P.example = false; w.goTab("deadlines"); const due = d.getElementById("sections").textContent; ok("a date far off is said in months or years, as people say it", /in \d+ (years|months)/.test(due) && !/in \d{3,} days/.test(due) && !/\d{4}-\d\d-\d\d/.test(due), due.slice(0, 200));
    w.goTab("score"); ok("no whole paragraph in a colour", /\.kc \.sys-prog\{[^}]*color:var\(--text\)/.test(lux)); ok("a screen's title has one size", /#sections \.sec-t\{font-size:22px/.test(lux));
    w.gmMenu(); d.querySelectorAll(".sx-group").forEach(g => { const p = [...g.children].filter(r => r.matches(".sx-row") && r.querySelector("svg")).map(r => r.querySelector("svg").innerHTML); ok("each row of the menu has its own picture", new Set(p).size === p.length, g.textContent.slice(0, 80)); });
    ok("the menu's handle lies along its edge, so no empty band opens above it", /\.sx-sheet>\.sx-handle\{position:absolute/.test(lux));
    for (const l of ["hi", "mr", "gu"]) { const j = JSON.parse(fs.readFileSync(path.join(M, "i18n", "lifeos." + l + ".json"), "utf8")), s = j.strings || j; ok(l + ": the menu is in the person's language", ["Edit profile", "Your life", "Text size", "Settings ({n})", "All notes", "To do", "I need help now"].every(k => s[k])); }
  } catch (e) { ok("the walk ends", false, e.stack); }
  console.log("test_look_of_things: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 900);
