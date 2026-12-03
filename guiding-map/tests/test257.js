// test257: the Govern page on a static host (owner 2026-12-03). A new self-contained page, govern.html, shows the
// organisation's security maturity from the catalogue governance/govern.json: one wide overall tile with the next step,
// one tile per area (wide when the area has five or more capabilities, square otherwise), and a sheet per area listing
// every capability with done / partial / none marks. Marks are kept on the device in localStorage under
// "securax-govern-v1", and every tile updates at once. Real page, fake host (someone.github.io), fake data: no network.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const CAT = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "govern.json"), "utf8"));
const areas = [...new Set(CAT.capabilities.map(c => c.area))];
const capCount = a => CAT.capabilities.filter(c => c.area === a).length;
const basicCount = a => CAT.capabilities.filter(c => c.area === a && c.tier === "basic").length;
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "govern.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://someone.github.io/repo/app/govern.html",
  beforeParse(w) { w.scrollTo = () => {}; } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    // 1. The overall tile: wide, a maturity 1-5, and the one next step named.
    const overall = d.getElementById("overall");
    ok("the overall tile is a wide tile", !!overall && overall.classList.contains("wide"));
    const om = overall && overall.querySelector(".maturity");
    ok("the overall maturity is a single digit 1-5", !!om && /^[1-5]$/.test(om.textContent.trim()), om && om.textContent.trim());
    const next = overall && overall.querySelector(".next");
    ok("the overall tile names the one next step", !!next && CAT.capabilities.some(c => next.textContent.includes(c.name)), next && next.textContent.trim());
    // 2. One tile per distinct area, each naming its area.
    const tiles = [...d.querySelectorAll("#areas .tile")];
    ok("one area tile per distinct area", tiles.length === areas.length, tiles.length + " vs " + areas.length);
    ok("every area tile names its area", tiles.every(t => t.hasAttribute("data-area")), tiles.map(t => t.getAttribute("data-area")).join(","));
    // 3. Every area maturity is a digit 0-5.
    ok("every area maturity is a digit 0-5", tiles.every(t => { const m = t.querySelector(".maturity"); return m && /^[0-5]$/.test(m.textContent.trim()); }),
      tiles.map(t => { const m = t.querySelector(".maturity"); return m && m.textContent.trim(); }).join(","));
    // 4. Basic steps in place, or plainly none where the area has no basic-tier capability.
    ok("each area shows its basic steps in place, or says there are none",
      tiles.every(t => { const a = t.getAttribute("data-area"), b = t.querySelector(".basics"); if (!b) return false;
        return basicCount(a) === 0 ? /no basic steps/i.test(b.textContent) : /basics in place 0 of \d+/.test(b.textContent); }),
      tiles.map(t => t.getAttribute("data-area") + "=" + (t.querySelector(".basics") || {}).textContent).join(" | "));
    // 5. Wide when the area has five or more capabilities, square otherwise.
    ok("an area with five or more capabilities is wide, else square",
      tiles.every(t => { const a = t.getAttribute("data-area"); return t.classList.contains(capCount(a) >= 5 ? "wide" : "square"); }),
      tiles.map(t => t.getAttribute("data-area") + ":" + capCount(t.getAttribute("data-area")) + ":" + t.className).join(" | "));
    // 6. The overall tile is wide too.
    ok("the overall tile is wide too", !!overall && overall.classList.contains("wide"));
    // 7. Opening the first area tile opens the sheet.
    const firstArea = tiles[0] && tiles[0].getAttribute("data-area");
    if (tiles[0]) tiles[0].click();
    ok("opening an area tile opens the sheet", !!d.getElementById("sheet") && d.getElementById("sheet").hidden === false);
    // 8. The sheet title names that area.
    const sheetTitle = d.getElementById("sheetTitle");
    const capName = firstArea ? firstArea.charAt(0).toUpperCase() + firstArea.slice(1) : "";
    ok("the sheet title names the area", !!sheetTitle && sheetTitle.textContent.includes(capName), sheetTitle && sheetTitle.textContent.trim());
    // 9. One capability row per capability in that area.
    const caps = [...d.querySelectorAll("#caps .cap")];
    ok("the sheet lists every capability in the area", caps.length === capCount(firstArea), caps.length + " vs " + capCount(firstArea));
    // 10. Every capability offers done, partial and none.
    ok("every capability offers done, partial and none",
      caps.length > 0 && caps.every(c => { const s = [...c.querySelectorAll(".mark")].map(m => m.getAttribute("data-state")).sort(); return s.length === 3 && s.join(",") === "done,none,partial"; }),
      caps.map(c => [...c.querySelectorAll(".mark")].map(m => m.getAttribute("data-state")).join("/")).join(" | "));
    // 11. Marking the policy done is kept on the device.
    const policyCap = caps.find(c => /Information security policy/.test(c.textContent));
    const doneMark = policyCap && policyCap.querySelector('.mark[data-state="done"]');
    if (doneMark) doneMark.click();
    let stored = {};
    try { stored = JSON.parse(w.localStorage.getItem("securax-govern-v1") || "{}") || {}; } catch (x) { stored = {}; }
    ok("marking the policy done is kept in localStorage", stored["gov-policy"] === "done", JSON.stringify(stored));
    // 12. Every tile updates at once: governance now reads 1 of 6.
    const govTile = [...d.querySelectorAll("#areas .tile")].find(t => t.getAttribute("data-area") === "governance");
    const govBasics = govTile && govTile.querySelector(".basics");
    ok("the governance tile updates at once to 1 of 6", !!govBasics && /basics in place 1 of 6/.test(govBasics.textContent), govBasics && govBasics.textContent.trim());
    // 13. Close closes the sheet.
    const close = d.getElementById("sheetClose");
    if (close) close.click();
    ok("the close button closes the sheet", !!d.getElementById("sheet") && d.getElementById("sheet").hidden === true);
    // 14. Escape closes the sheet.
    const reopen = () => { const t = d.querySelector("#areas .tile"); if (t) t.click(); };
    reopen();
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    ok("Escape closes the sheet", !!d.getElementById("sheet") && d.getElementById("sheet").hidden === true);
    // 15. A tap on the backdrop closes it; a tap inside the sheet does not.
    reopen();
    const sheet = d.getElementById("sheet");
    if (sheet) sheet.click();
    ok("a tap on the backdrop closes the sheet", !!d.getElementById("sheet") && d.getElementById("sheet").hidden === true);
    reopen();
    const gsheet = d.querySelector("#sheet .gsheet");
    if (gsheet) gsheet.click();
    ok("a tap inside the sheet does not close it", !!d.getElementById("sheet") && d.getElementById("sheet").hidden === false);
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test257 govern maturity: " + P + " passed, " + F + " failed");
  e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 400);
