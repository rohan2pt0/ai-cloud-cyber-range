// test200: the plain backup export is retired. gmExportBackup is gone (nothing called it once the monthly reminder became
// encrypted-only in test199); gmImportBackup stays, so an old plain backup file still restores. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.location.reload = () => {};
  } });
setTimeout(() => {
  const w = dom.window;
  // 1. the unused plain exporter is gone
  ok("gmExportBackup is not defined", typeof w.gmExportBackup === "undefined", typeof w.gmExportBackup);
  // 2. the importer stays, so an old plain backup file still restores
  ok("gmImportBackup is still defined", typeof w.gmImportBackup === "function", typeof w.gmImportBackup);
  const backup = JSON.stringify({ gm_fake_one: "FAKE-VALUE-HERON", gm_fake_two: "42" });
  const file = new w.File([backup], "guiding-map-backup-2020-01-01.json", { type: "application/json" });
  w.gmImportBackup({ target: { files: [file] } });
  setTimeout(() => {
    ok("an old plain backup restores its first key", w.localStorage.getItem("gm_fake_one") === "FAKE-VALUE-HERON", w.localStorage.getItem("gm_fake_one"));
    ok("an old plain backup restores its second key", w.localStorage.getItem("gm_fake_two") === "42", w.localStorage.getItem("gm_fake_two"));
    console.log("test200 plain backup retired: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x)); process.exit(F ? 1 : 0);
  }, 300);
}, 4000);
