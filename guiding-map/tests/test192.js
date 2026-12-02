// test192: the Life OS More menu stays action-first. The "Our promise to you (5)" reading fold is gone, so the Menu
// opens with no .gm-promise lines and no "Our promise" text, and the actions a person needs — Save a copy, Settings
// and Report a problem — are still one tap away, with the footer reminder that data stays on the device.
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
  const txt = overlay ? overlay.textContent : "";

  // 1. the Menu opens
  ok("the Menu opens", !!overlay && /Menu/.test(txt));

  // 2. the reading fold is gone: no .gm-promise lines
  const promises = overlay ? [...overlay.querySelectorAll(".gm-promise")] : [];
  ok("the Menu has no .gm-promise reading lines", promises.length === 0, "found " + promises.length);

  // 3. no "Our promise" text anywhere in the Menu
  ok("the Menu has no 'Our promise' text", !/Our promise/i.test(txt));

  // 4. the actions a person needs are still one tap away
  ok("a backup is still one tap away in the Menu (a tile when due, else a row)", /Back up|Save a copy/.test(txt));
  ok("Settings is still in the Menu", /Settings/.test(txt));
  ok("Report a problem is still in the Menu", /Report a problem/.test(txt));

  // 5. the footer reminder stays
  ok("the footer still says your data stays on your devices", /your data stays on your devices/i.test(txt));

  console.log("test192 calm menu: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 800);
