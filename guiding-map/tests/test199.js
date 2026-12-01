// test199: the monthly backup prompt keeps its promise. It says "save an encrypted backup", so it must make the encrypted
// backup (gmExportNow), never the plain copy of every key (gmExportBackup). Until 2026-12-01 a yes wrote an unencrypted
// file, found when the prompt fired on the 1st and test44 saw an extra download. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const ops = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// 1. the source: the prompt's yes calls the encrypted export only
const i = ops.indexOf('Monthly ritual: save an encrypted backup now?');
const block = i > 0 ? ops.slice(i, i + 400) : "";
ok("the monthly prompt exists", i > 0);
ok("its yes makes the encrypted backup (gmExportNow)", /gmExportNow\(\)/.test(block), block.slice(0, 160));
ok("its yes never writes the plain copy (gmExportBackup)", !/gmExportBackup\(\)/.test(block), block.slice(0, 160));
// 2. the behaviour, whatever today's date: pretend it is the 2nd of a month nobody has seen yet
const files = [];
const RealDate = Date;
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    Object.defineProperty(w, "crypto", { value: webcrypto });
    const fixed = new RealDate(2031, 4, 2, 10, 0, 0).getTime();
    class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [fixed])); } static now() { return fixed; } }
    w.Date = FakeDate;
    w.localStorage.setItem("gm_goals", JSON.stringify([{ t: "FAKE-GOAL-HERON" }]));
    w.confirm = () => true; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.URL.createObjectURL = (b) => { files.push(b); return "blob:x"; }; w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { files.names = (files.names || []).concat(this.download); };
    w.location.reload = () => {};
  } });
setTimeout(() => {
  const names = files.names || [];
  ok("on day 2 of an unseen month the prompt runs once", names.length >= 1, JSON.stringify(names));
  ok("no plain guiding-map-backup file is written", !names.some((n) => /^guiding-map-backup-/.test(n)), JSON.stringify(names));
  ok("the file it writes is the encrypted backup", names.some((n) => /-encrypted\.json$/.test(n)), JSON.stringify(names));
  console.log("test199 monthly backup is encrypted: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 5000);
