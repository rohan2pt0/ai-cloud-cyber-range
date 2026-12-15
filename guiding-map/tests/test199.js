// test199: the monthly backup reminder is a quiet line, never a pop-up, never a file without a tap, never a plain copy.
// Until 2026-12-01 it was a blocking confirm() whose yes wrote an unencrypted copy of every key (gmExportBackup); found
// when it fired on the 1st and test44 saw an extra download. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const ops = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// 1. the source: the prompt's yes calls the encrypted export only
const i = ops.indexOf('// Monthly backup nudge');
const block = i > 0 ? ops.slice(i, ops.indexOf('});', i + 200) + 3) : "";
ok("the monthly reminder exists", i > 0 && /Monthly ritual: save an encrypted backup/.test(block));
ok("it asks nothing (no confirm pop-up)", !/confirm\(/.test(block), block.slice(0, 200));
ok("it starts no export by itself, encrypted or plain", !/gmExport\w*\(/.test(block), block.slice(0, 200));
// 2. the behaviour, whatever today's date: pretend it is the 2nd of a month nobody has seen yet
const files = [];
const RealDate = Date;
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    Object.defineProperty(w, "crypto", { value: webcrypto });
    const fixed = new RealDate(2031, 4, 2, 10, 0, 0).getTime();
    class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [fixed])); } static now() { return fixed; } }
    w.Date = FakeDate;
    w.localStorage.setItem("gm_mine_done", "true");   // a person who finished the five-tap set-up: the backup nudge waits for it (test242)
    w.localStorage.setItem("gm_goals", JSON.stringify([{ t: "FAKE-GOAL-HERON" }]));
    w.confirm = () => true; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.URL.createObjectURL = (b) => { files.push(b); return "blob:x"; }; w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { files.names = (files.names || []).concat(this.download); };
    w.location.reload = () => {};
  } });
setTimeout(() => {
  const names = files.names || [];
  const w = dom.window;
  ok("on day 2 of an unseen month it marks the month seen", JSON.parse(w.localStorage.getItem("gm_backup_seen") || '""') === "2031-5", w.localStorage.getItem("gm_backup_seen"));
  ok("no file is written without a tap", names.length === 0, JSON.stringify(names));
  ok("no plain guiding-map-backup file is ever written", !names.some((n) => /^guiding-map-backup-/.test(n)), JSON.stringify(names));
  console.log("test199 monthly backup reminder: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 5000);
