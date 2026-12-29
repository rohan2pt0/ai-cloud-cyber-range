// A copy anyone can read says so, and shows in Who touched my data (friction other-readable-exports); an empty box says what belongs in it. Invented data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.URL.revokeObjectURL = () => {}; w.HTMLAnchorElement.prototype.click = function () { w.saved = (w.saved || []).concat(this.download); };
} }).window;
setTimeout(() => {
  const log = () => Object.keys(w.localStorage).filter(k => /^gm_access_/.test(k)).map(k => w.localStorage.getItem(k)).join("");
  w.gmExportCsv(); ok("the Excel file is saved and written down", /\.csv$/.test(w.saved[0]) && /Readable copy saved \(Excel\)/.test(log()), log()); ok("and it says who can read it", /Anyone who gets the file can read it/.test(w.document.body.textContent));
  w.gmEmergencyExport(); ok("the emergency page is saved and written down", /^EMERGENCY/.test(w.saved[1]) && /Readable copy saved \(emergency page\)/.test(log()));
  const q = w.gmMatrixNow().quads; ok("each box has its own words for when it is empty", q.length === 4 && new Set(q.map(x => x.none)).size === 4 && q.every(x => x.none.length > 15 && !/Nothing here/.test(x.none)));
  console.log("test_readable_copies: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
