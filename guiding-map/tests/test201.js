// test201: Find anything also finds the app's own screens and actions, so a newcomer with no data still finds things
// (queue find-screens, slice 1). With empty storage, a plain word finds the right screen ("budget" finds Money), a
// typo finds an action ("bakup" finds "Save a copy (backup)"), and a hopeless query shows "Nothing matched. Try:"
// with four screens, never an empty box. Pure: no network, no storage write. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x";
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const flat = (r) => r.reduce((a, g) => a.concat((g.items || []).map(x => [g.kind, x.t, x.sub, x.go])), []);

  // 1. a screen is found by a plain word, in a Screens group that comes first
  const money = w.gmFind("budget");
  ok("the Screens group comes first", money.length > 0 && money[0].kind === "Screens", JSON.stringify(money.map(g => g.kind)));
  ok("a plain word finds the money screen", flat(money).some(x => x[0] === "Screens" && x[3] === "money"), JSON.stringify(flat(money)));
  ok("a plain word finds Property", flat(w.gmFind("rent")).some(x => x[0] === "Screens" && x[3] === "prop"), JSON.stringify(flat(w.gmFind("rent"))));
  ok("a plain word finds Goals (okr)", flat(w.gmFind("objectives")).some(x => x[0] === "Screens" && x[3] === "okr"), JSON.stringify(flat(w.gmFind("objectives"))));
  ok("a plain word finds the Shield (risk)", flat(w.gmFind("protect")).some(x => x[0] === "Screens" && x[3] === "risk"), JSON.stringify(flat(w.gmFind("protect"))));

  // 2. an action is found, even with a typo, and carries the function it runs
  const bak = w.gmFind("bakup");
  const bg = bak.find(g => g.kind === "Screens");
  ok("a typo finds the backup action", !!bg && bg.items.some(x => /backup/i.test(x.t)), JSON.stringify(flat(bak)));
  ok("the found action knows its function", !!bg && bg.items.some(x => typeof x.run === "function"), "no run");
  ok("Lock the app is found by 'lock'", flat(w.gmFind("lock")).some(x => x[0] === "Screens" && /Lock the app/i.test(x[1])), JSON.stringify(flat(w.gmFind("lock"))));
  ok("the theme action is found by 'theme'", flat(w.gmFind("theme")).some(x => x[0] === "Screens" && /Theme/i.test(x[1])), JSON.stringify(flat(w.gmFind("theme"))));

  // 3. a hopeless query shows "Nothing matched. Try:" with four screens, never an empty box
  ok("no match answers nothing from gmFind", w.gmFind("zzzz").length === 0, JSON.stringify(flat(w.gmFind("zzzz"))));
  const fb = w.gmFindFallback();
  ok("the fallback is a group named Nothing matched. Try:", !!fb && fb.kind === "Nothing matched. Try:", fb && fb.kind);
  ok("the fallback offers four screens", !!fb && Array.isArray(fb.items) && fb.items.length === 4, fb && fb.items && fb.items.length);
  ok("each suggested screen opens somewhere", !!fb && fb.items.every(x => x && typeof x.t === "string" && x.t && typeof x.go === "string" && x.go));

  // 4. the dialog shows the fallback, never an empty box
  w.gmFindOpen();
  const ov = d.getElementById("gmOverlay");
  ok("the Find dialog opens", !!ov);
  const inp = ov.querySelector("input");
  inp.value = "zzzz"; inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  ok("the dialog shows Nothing matched. Try:", /Nothing matched\. Try:/.test(ov.textContent), ov.textContent.slice(0, 140));
  ok("the dialog shows four suggested screens", ov.querySelectorAll("[data-g][data-i]").length === 4, ov.querySelectorAll("[data-g][data-i]").length);
  if (typeof w.gmClose === "function") w.gmClose();

  // 5. pure: no storage write while searching
  const snap = () => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return JSON.stringify(o); };
  const s0 = snap();
  w.gmFind("budget"); w.gmFind("bakup"); w.gmFind("zzzz"); w.gmFindFallback();
  ok("search writes no storage", snap() === s0);

  console.log("test201 find screens: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 400);
