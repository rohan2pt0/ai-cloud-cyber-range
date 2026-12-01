// test218: every pop-up can be closed the obvious ways (owner 2026-12-01): a visible Close button (44 px, labelled) in
// every dialog and sheet, the phone's Back button, and Escape; and All apps shows once (in the Menu, not the header).
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.localStorage.setItem("gm_mine_done", "true"); } });
const tick = () => new Promise(r => setTimeout(r, 30));
setTimeout(async () => {
  const w = dom.window, d = w.document;
  try {
    w.goTab("today"); await tick();
    const shown = [...d.querySelectorAll("header .hdr-btn")].filter(b => /All Apps/i.test(b.textContent) && !b.classList.contains("gm-hide-hdr"));
    ok("All apps is not in the header", shown.length === 0, shown.length);
    for (const [name, open] of [["Find", () => w.gmFindOpen()], ["the Menu", () => w.gmMenu()]]) {
      open(); await tick();
      const x = d.querySelector("#gmOverlay .gm-x");
      ok(name + " has a Close button labelled for a screen reader", !!x && x.getAttribute("aria-label") === "Close");
      x && x.click(); await tick();
      ok(name + " closes with it", !d.getElementById("gmOverlay"));
    }
    // The + opens a full-screen notes editor, not a sheet: its own Back button and the phone's Back both close it.
    w.gmNoteEditor(); await tick();
    const back = d.querySelector("#gmNoteEditor #gmNoteBack");
    ok("the + editor has a Back button labelled for a screen reader", !!back && back.getAttribute("aria-label") === "Back");
    back && back.click(); await tick();
    ok("the + editor closes with it", !d.getElementById("gmNoteEditor"));
    w.gmNoteEditor(); await tick();
    w.dispatchEvent(new w.PopStateEvent("popstate", { state: null })); await tick();
    ok("the phone's Back closes the + editor", !d.getElementById("gmNoteEditor"));
    w.gmFindOpen(); await tick();
    w.dispatchEvent(new w.PopStateEvent("popstate", { state: null })); await tick();
    ok("the Back button closes a pop-up", !d.getElementById("gmOverlay"));
    w.gmFindOpen(); await tick();
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await tick();
    ok("Escape closes a pop-up", !d.getElementById("gmOverlay"));
    w.gmDlg("<div>Fake dialog</div>"); await tick();
    ok("any dialog gets the Close button too", !!d.querySelector("#gmOverlay .gm-x"));
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test218 close any pop-up: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
