// test192: Our promise to you (5), folded in the Life OS More menu. A person can open one fold and read the five
// promises the estate makes, each with a plain-words "how to check it" hint, and export everything in one tap from
// there. The fold is closed by default, holds exactly five .gm-promise lines, and its export button keeps the 44px
// tap floor.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, kids: [], loans: [], ret: 60, tsav: 20, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("today"); w.gmMenu();

  const overlay = d.querySelector("#gmOverlay");
  const folds = overlay ? [...overlay.querySelectorAll("details.gm-menu-more")] : [];
  const fold = folds.find(f => /Our promise to you \(5\)/.test(((f.querySelector("summary") || {}).textContent) || ""));

  // 1. the folded card is there, picked by its summary text
  ok("a folded Our promise to you (5) card is in the More menu", !!fold, folds.map(f => ((f.querySelector("summary") || {}).textContent) || "").join(" | "));

  // 2. it is closed by default
  ok("the promise fold is closed by default", !!fold && !fold.open);

  // 3. exactly five promise lines
  const promises = fold ? [...fold.querySelectorAll(".gm-promise")] : [];
  ok("the fold holds exactly five promise lines", promises.length === 5, "found " + promises.length);

  // 4. the five promises, in plain words
  const ftxt = fold ? fold.textContent : "";
  ok("promise 1: works with no internet", /no internet/i.test(ftxt));
  ok("promise 2: data stays on this device and names every way it can leave (save, sync, Ask, weather)", /stays on this device/i.test(ftxt) && /sync/i.test(ftxt) && /Ask/.test(ftxt) && /weather/i.test(ftxt));
  ok("promise 1 says it works offline once it has opened", /once it has opened/i.test(ftxt));
  ok("promise 3: export everything in one tap, readable without us", /export everything in one tap/i.test(ftxt) && /readable without us/i.test(ftxt));
  ok("promise 4: OneDrive copy protected by a passphrase", /OneDrive/i.test(ftxt) && /passphrase/i.test(ftxt));
  ok("promise 5: every part can be replaced (model, cloud, device)", /replaced/i.test(ftxt) && /model/i.test(ftxt) && /cloud/i.test(ftxt) && /device/i.test(ftxt));

  // 5. exactly one export button, wired to gmExportNow
  const btns = fold ? [...fold.querySelectorAll("button")].filter(b => ((b.getAttribute("onclick") || "").indexOf("gmExportNow") >= 0)) : [];
  ok("the fold has exactly one export button calling gmExportNow", btns.length === 1, "found " + btns.length);

  // 6. that button keeps the 44px tap floor
  ok("the export button keeps the 44px tap floor", !!btns[0] && btns[0].style.minHeight === "44px", btns[0] ? btns[0].style.minHeight : "no button");

  // 7. every promise line says how to check it
  const withCheck = promises.filter(p => ((p.textContent || "").indexOf("Check:") >= 0)).length;
  ok("every promise line says how to check it", withCheck === 5, withCheck + " of " + promises.length);

  console.log("test192 our promise to you: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 800);
