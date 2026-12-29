// v98: calm and real, slice 2b (owner, 2026-11-14: "too heavy"; queue calm-and-real part 3). The Menu keeps five items
// in view (All apps, Edit profile, the theme, Install, Report) and folds the three switches under Settings (3); in start
// simple, Today shows one card and the check-in: only the red and amber numbers stay in view after the check-in, and the
// numbers that are fine wait inside "More for today", on a phone and on a wider screen (no bar along the bottom). Show
// everything brings both back as they were.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
function boot(phone, simple) {
  return new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(prof));
      if (simple === false) w.localStorage.setItem("gm_simple", "false");
      w.matchMedia = (q) => ({ matches: phone && /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
}
const doms = [boot(true, true), boot(false, true), boot(true, false), boot(false, false)];
setTimeout(() => {
  const [ps, ws, pf, wf] = doms.map(x => { x.window.goTab("today"); return x.window; });
  // The Menu (owner 2026-12-01, the shared bottom sheet): three big tiles (Save a copy, the theme, All apps), then rows that
  // each say what they do (Edit profile, Install, Settings, Report), the switches folded under a closed Settings (5).
  ps.gmMenu();
  const sheet = ps.document.querySelector("#gmOverlay .sx-sheet");
  const tiles = sheet ? [...sheet.querySelectorAll(".sx-tiles .sx-tile")].map(b => b.textContent) : [];
  ok("the Menu is the bottom sheet with three tiles first", tiles.length === 3 && /Back up|Find/.test(tiles[0]) && /All apps/.test(tiles[2]), tiles.join(" | "));
  const rows = sheet ? [...sheet.querySelectorAll(".sx-rows > .sx-row")] : [];
  // Menu, calm (2026-12-10): each row is a line icon and a plain title, no explanation; and nothing there erases (owner 2026-12-29).
  ok("each row in view is a line icon and a plain title", rows.length >= 3 && rows.every(r => r.querySelector("svg") && r.querySelector("b")) && /Edit profile/.test(rows[0].textContent) && /Report/.test(rows[rows.length - 1].textContent) && !rows.some(r => /Erase/.test(r.textContent)), rows.map(r => r.textContent).join(" | "));
  const more = sheet && sheet.querySelector("details.gm-menu-more");
  ok("the five switches and Your life are folded under a closed Settings (6)", more && !more.open && /Settings \(6\)/.test(more.querySelector("summary").textContent) && /Your life/.test(more.textContent)
    && more.querySelectorAll("button[role=switch]").length === 5 && /gmToggleThought/.test(more.innerHTML));
  ok("…with their own handlers", more && /gmToggleStill/.test(more.innerHTML) && /gmToggleSmart/.test(more.innerHTML) && /gmToggleFocusShow/.test(more.innerHTML) && /gmToggleAmbient/.test(more.innerHTML));
  // Simple Today on a phone: only the red and amber numbers in view after the check-in; green ones inside More for today.
  function check(w, label) {
    const d = w.document, sec = d.querySelector("#sections .section.active"), v = d.getElementById("gmVitals");
    const d3 = sec && sec.querySelector(".gm-d3"), fold = sec && sec.querySelector("details.gm-simple-more"), att = sec && sec.querySelector(".gm-vitals-attn");
    // Today, calm and risk-first (owner 2026-12-10): the numbers wait under ONE quiet "Your numbers" line under the greeting,
    // red and amber first (with a count in its summary), the fine ones after them; nothing numeric is in view until it opens.
    const nums = sec && sec.querySelector("details.gm-numbers");
    ok(label + ": red and amber numbers lead the Your numbers fold; green ones wait after them",
      att && nums && nums.contains(att) && v && nums.contains(v) && (att.compareDocumentPosition(v) & 4)
        && !v.querySelector("[data-state=low],[data-state=watch]") && !att.querySelector("[data-state=good]") && /need/.test(nums.querySelector("summary").textContent),
      att ? (v && nums ? "good not after the risks" : "no vitals") : "no red or amber shown");
    ok(label + ": nothing numeric is in view before the check-in", d3 && nums && !nums.open && (nums.compareDocumentPosition(d3) & 4) && !(v && (v.compareDocumentPosition(d3) & 4) && !nums.contains(v)));
    ok(label + ": no bar along the bottom", !d.querySelector("body > #gmVitals"));
    const n = fold ? +((fold.querySelector("summary").textContent.match(/\((\d+)\)/) || [])[1] || 0) : -1;
    ok(label + ": More for today counts what it holds", fold && n === [...fold.children].filter(x => x.tagName !== "SUMMARY").length, String(n));
  }
  check(ps, "phone");
  check(ws, "wide screen");
  // Show everything: as before.
  const vp = pf.document.getElementById("gmVitals"), d3p = pf.document.querySelector("#sections .gm-d3");
  ok("everything, phone: the numbers are back at the top of Today", vp && !vp.closest(".gm-simple-more") && d3p && (vp.compareDocumentPosition(d3p) & 4));
  ok("everything, wide screen: the bar is back along the bottom", !!wf.document.querySelector("body > #gmVitals"));
  console.log("test98 calm and real slice 2b: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
