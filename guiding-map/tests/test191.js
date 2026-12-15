// test191: Find anything from the header (queue find-anything, slice 2 of 3; owner 2026-11-30). The Life OS could
// already search (gmFindOpen) but nothing on screen opened it. A search button in the header sits before the menu,
// is 44px square, calls gmFindOpen and focuses the search box; "/" or Ctrl+K outside a text field opens it too, and
// typing in an input never does.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const iso = (days) => { const d = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: iso(-Math.round(38.5 * 365.25)), country: "India", cur: "INR", gross: 180000, net: 120000, exp: 50000, sav: 300000,
  ret: 60, tsav: 20, example: false, earners: 1, mine: {}, loans: [] };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.S = w.S || { okrs: [] }; w.S.okrs = [];
  w.goTab("today"); w.renderAll();
  const hdr = d.querySelector("#dash header");
  const find = hdr && hdr.querySelector('[aria-label="Find anything"]');
  const menu = hdr && hdr.querySelector(".gm-menu-btn");

  // 1. the header has the button, before the menu, and it is a full tap target
  ok("the header has a Find anything button", !!find);
  ok("it has the header button class", !!(find && /hdr-btn/.test(find.className)));
  ok("it is not hidden with the other header buttons", !!(find && !/gm-hide-hdr/.test(find.className)));
  const kids = hdr ? [...hdr.children] : [];
  ok("it is placed before the menu button", !!(find && menu && kids.indexOf(find) >= 0 && kids.indexOf(find) < kids.indexOf(menu)));
  ok("it is at least 44px tall and 44px wide", !!(find && parseFloat(find.style.minHeight) >= 44 && parseFloat(find.style.minWidth) >= 44), find && find.getAttribute("style"));
  ok("its magnifier is drawn in the current colour", !!(find && /currentColor/.test(find.innerHTML) && /<svg/i.test(find.innerHTML)));

  // 2. tapping it opens Find and puts the cursor in the search box
  const orig = w.gmFindOpen; let called = 0;
  w.gmFindOpen = function () { called++; return orig.apply(w, arguments); };
  if (find) find.click();
  ok("tapping it calls gmFindOpen", called === 1, called);
  ok("the search box gets focus", !!(d.activeElement && d.activeElement.id === "gmFindIn"), d.activeElement && d.activeElement.id);
  w.gmClose();

  // 3. "/" and Ctrl+K outside a text field open it too
  called = 0;
  d.body.dispatchEvent(new w.KeyboardEvent("keydown", { key: "/", bubbles: true }));
  ok('pressing "/" opens it', called === 1 && !!d.getElementById("gmFindIn"), called);
  w.gmClose();
  called = 0;
  d.body.dispatchEvent(new w.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  ok("pressing Ctrl+K opens it", called === 1 && !!d.getElementById("gmFindIn"), called);
  w.gmClose();

  // 4. typing in a field never opens it
  called = 0;
  const inp = d.createElement("input"); d.body.appendChild(inp); inp.focus();
  inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "/", bubbles: true }));
  inp.dispatchEvent(new w.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  ok("typing in a text field does not open it", called === 0 && !d.getElementById("gmFindIn"), called);

  console.log("test191 find anything: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 400);