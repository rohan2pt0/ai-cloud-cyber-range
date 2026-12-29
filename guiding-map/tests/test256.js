// test256: the Life OS Menu opens the architecture map (owner 2026-12-03: "easily accessible even through the PWA, anytime").
// In the "Get support" group, "How SecuRAX is built" sits above "Report a problem" and opens map.html, the page
// tools/architecture_map.py rebuilds from the repository on every build (published next to the app, kept offline).
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, kids: [], loans: [], ret: 60 };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("today"); w.gmMenu();
  const overlay = d.querySelector("#gmOverlay"), txt = overlay ? overlay.textContent : "";
  ok("the Menu opens", !!overlay && /Menu/.test(txt));
  const rows = overlay ? [...overlay.querySelectorAll("[data-onclick]")] : [];
  const map = rows.find(r => /How SecuRAX is built/.test(r.textContent));
  const report = rows.find(r => /Report a problem/.test(r.textContent));
  ok("the map row is in the Menu", !!map);
  ok("it opens map.html", !!map && /map\.html/.test(map.getAttribute("data-onclick")), map && map.getAttribute("data-onclick"));
  ok("it sits above Report a problem", !!map && !!report && (map.compareDocumentPosition(report) & 4) !== 0);
  console.log("test256 architecture map link: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 400);
