// test323: the header and its Menu, calm (owner 2026-12-10: "do the header and menu the same way"). The header carries the
// monogram and the title on the left and at most two round actions on the right (Find, Menu). The Menu is a calm grouped
// list like the best phone settings: the vital few first, then short headings, each row one line icon and a plain title,
// no explanations; the irreversible (erase) comes last, away from the safe rows, as a door to the Danger zone where the
// typed word is still asked (test46). Every action the Menu had on origin/main is still there.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget } = require("./visual_budget"), BUD = budget("menu");   // the limits live in governance/visual_budget.json and only go down
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
// Every action the Menu offered on origin/main (collected from the rendered sheet: a backup never saved, and one saved
// three days ago, which swaps the Back up tile for Find and adds the Save a copy row).
const BEFORE = ["editProfile", "gmMineSheet", "gmExportNow", "gmFindOpen", "toggleTheme", "gmGo", "gmToggleStill", "gmToggleSmart",
  "gmToggleFocusShow", "gmToggleAmbient", "gmToggleThought", "gmInstall", "map.html", "gmReport"];
const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
function boot(saved) {
  return new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.localStorage.setItem("gm_mine_done", "true");
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test Person", dob: "1990-01-01", country: "IN" }));
      if (saved) w.localStorage.setItem("gm_last_export", JSON.stringify(day(3))); } });
}
const acts = (root) => [...root.querySelectorAll("[onclick],[data-gm]")].map((e) => ({ e, a: (e.getAttribute("onclick") || "") + " " + (e.getAttribute("data-gm") || "") + " " + (e.getAttribute("data-arg") || "") }));
const closed = (el, root) => { let n = 0; for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) n++; return n; };
const never = boot(false), recent = boot(true);
setTimeout(() => {
  try {
    const w = never.window, doc = w.document;
    w.goTab("today");
    // 1. the header: the monogram and title, and at most two round actions
    const hdr = doc.querySelector("#dash > header");
    ok(hdr && hdr.querySelector(".logo-ring") && hdr.querySelector(".lt1"), "the header keeps the monogram and the title");
    const shown = [...hdr.querySelectorAll("button, a")].filter((b) => w.getComputedStyle(b).display !== "none" && !b.closest(".logo"));
    ok(shown.length <= BUD.header_actions, "at most " + BUD.header_actions + " actions in the header, budget (got " + shown.map((b) => b.getAttribute("aria-label") || b.textContent.trim()).join(" | ") + ")");
    ok(shown.some((b) => b.classList.contains("gm-find-btn")) && shown.some((b) => b.classList.contains("gm-menu-btn")), "the two are Find and the Menu");
    ok(shown.every((b) => !/Notes|Goals|Ask|Today/.test(b.textContent)), "nothing in the header repeats the bottom bar");
    const css = [...doc.querySelectorAll("style")].map((x) => x.textContent).join("\n");
    ok(/header \.gm-find-btn\{margin-inline-start:auto/.test(css), "the two actions sit together on the right");
    // 2. the Menu: grouped, plain titles, every earlier action present
    const reach = {};
    for (const [label, win] of [["never saved", never.window], ["saved 3 days ago", recent.window]]) {
      win.goTab("today"); win.gmMenu();
      const ov = win.document.getElementById("gmOverlay");
      ok(!!ov && /Menu/.test(ov.textContent), label + ": the Menu opens");
      acts(ov).forEach(({ e, a }) => BEFORE.forEach((fn) => { if (a.indexOf(fn) >= 0 && closed(e, ov) <= 1) reach[fn] = 1; }));
      const rows = [...ov.querySelectorAll(".sx-row")];
      const wordy = rows.filter((r) => { const b = r.querySelector("b"); return !b || b.textContent.trim().split(/\s+/).length > BUD.label_words || [...r.querySelectorAll("span:not(.sx-val)")].length; });
      ok(wordy.length === 0, label + ": every row is a plain title, no explanation (" + wordy.map((r) => r.textContent.trim().slice(0, 30)).join(" / ") + ")");
      ok(rows.filter((r) => !r.matches("[role=switch]")).every((r) => r.querySelector("svg")), label + ": every row has a line icon");
      const heads = [...ov.querySelectorAll(".sx-head")].map((h) => h.textContent.trim());
      ok(heads.length >= 3 && heads.every((h) => h.split(/\s+/).length <= BUD.heading_words), label + ": short group headings (" + heads.join(" | ") + ")");
      // irreversible last, after every safe row
      const all = [...ov.querySelectorAll("button")];
      const danger = all.filter((b) => /Erase|Reset|Overwrite/i.test(b.textContent));
      const rowBtns = [...ov.querySelectorAll(".sx-rows button, .sx-tiles button")];
      ok(danger.length === 1 && rowBtns[rowBtns.length - 1] === danger[0], label + ": the erase door comes after every safe row");
      ok(!danger[0].classList.contains("sx-b-fill") && !danger[0].classList.contains("btn-p"), label + ": the erase door is never a primary");
      win.gmClose();
    }
    const missing = BEFORE.filter((fn) => !reach[fn]);
    ok(missing.length === 0, "every earlier Menu action is still there (missing: " + missing.join(", ") + ")");
    // 3. the erase door opens the Danger zone, where the typed word is still asked
    w.gmMenu();
    const door = [...doc.querySelectorAll("#gmOverlay button")].find((b) => /Erase this device/.test(b.textContent));
    door.click();
    const dz = doc.querySelector("#sections details.gm-danger");
    ok(w.curTab === "ops" && !doc.getElementById("gmOverlay") && dz && dz.open, "the erase door opens the Danger zone on the Ops screen");
    ok(!!dz && [...dz.querySelectorAll("button")].some((b) => /Erase/.test(b.textContent)) && Object.keys(w.localStorage).some((k) => /^(gm_|sov)/.test(k)), "nothing is erased by the door itself");
  } catch (e) { fail++; console.log("FAIL threw", e && e.stack); }
  console.log("test323 header and menu calm: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
