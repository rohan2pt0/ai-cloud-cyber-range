// test_find_jobs: a person finds the job they came for in their own words, and the weekly review works on the phone alone
// (walked 2026-12-25 for "usable before 30 Dec": "new phone" found nothing, and the review needed a laptop). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true, beforeParse(w) {
  w.localStorage.setItem("sovP", JSON.stringify({ name: "Test", cur: "INR", country: "India" })); w.localStorage.setItem("gm_mine_done", "true");
  w.localStorage.setItem("gm_ask_gw", JSON.stringify(""));
  w.matchMedia = (q) => ({ matches: /max-width/.test(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
} });
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(700); const w = dom.window, d = w.document;
  const top = (q) => ((w.gmFind(q)[0] || { items: [] }).items || []).slice(0, 3).map(x => x.t);
  for (const [q, want] of [["new phone", "Move to another phone"], ["change my phone", "Move to another phone"], ["transfer data", "Move to another phone"], ["old phone", "Bring my life here"],
    ["lost my phone", "Restore from a backup"], ["restore", "Restore from a backup"], ["get my data back", "Restore from a backup"], ["backup", "Save a copy (backup)"], ["my backup", "Save a copy (backup)"],
    ["expense", "Log a spend"], ["add expense", "Log a spend"], ["note", "Notes"], ["write a note", "Write a note"], ["weekly review", "Review my week"], ["review", "Review my week"],
    ["budget", "Money"], ["rent", "Property"], ["insurance", "Money"], ["loan emi", "Money"], ["lock", "Lock the app"], ["dark", "Theme dark or light"], ["settings", "Settings (Ops)"], ["inbox", "Notes"], ["okr", "Goals"], ["goals", "Goals"],
    ["sync", "Sync and your devices"], ["seal my sync", "Sync and your devices"], ["connect ipad", "Sync and your devices"]])
    ok(`"${q}" finds ${want}`, top(q).some(t => t.indexOf(want) >= 0), top(q).join(" | "));
  ok("nonsense still finds nothing", !w.gmFind("zzqx vvbn").length && !w.gmFind("my the").length);
  // each job really starts
  w.gmSyncOpen(); ok("Sync opens, and says to connect first where it is off", /not in step/.test(d.getElementById("gmSyncDlg").textContent)); w.gmClose();
  w.localStorage.setItem("gm_sync_cfg", JSON.stringify({ url: "https://example.test/sync", key: "k", user: "me" })); w.gmMenu(); ok("a device that syncs has Sync in its menu", [...d.querySelectorAll(".sx-row")].some(x => /^Sync/.test(x.textContent.trim()))); w.gmClose(); w.localStorage.removeItem("gm_sync_cfg");
  w.gmSpendQuick(); ok("Log a spend opens on the amount", !!d.getElementById("gmSpAmt")); w.gmNoteEditSave();
  // the review, with no laptop
  const H = w.eval("HABITS");
  ok("no ticks yet: a kind start, not an error", /Nothing to review yet/.test(w.gmWeekPlain({ a: { days: 0, per: {} } })));
  const per = {}; H.forEach((h, i) => { per[h.id] = i === 0 ? 6 : i === H.length - 1 ? 1 : 4; });
  const t = w.gmWeekPlain({ a: { days: 7, per } });
  ok("what worked, what slipped, ONE small change", t.split("\n").length === 3 && t.includes(`What worked: ${H[0].name} (6 of 7 days)`) && t.includes(`What slipped: ${H[H.length - 1].name} (1 of 7 days)`) && /One small change next week: /.test(t), t);
  ok("no blame, no jargon", !/fail|missed|%|floor|streak/i.test(t), t);
  H.forEach(h => { per[h.id] = 7; });
  ok("a full week is told as one", /Nothing slipped/.test(w.gmWeekPlain({ a: { days: 7, per } })));
  w.eval("(function(){ for (var i = 0; i < 7; i++) { var x = new Date(); x.setDate(x.getDate() - i); S.daily[dKey(x)] = i < 5 ? [HABITS[0].id] : []; } store('sovS', S); })()");
  w.gmWeekOpen(); await wait(80);
  const s = d.getElementById("sections").textContent;
  ok("Review my week shows the review at once, on this phone", /What worked: /.test(s) && /One small change next week/.test(s) && /Worked out on this device/.test(s) && !/not reachable|Asking your/.test(s), s.slice(-300));
  ok("one habit is named as slipping, once", !/Slipping: /.test(s) && (s.match(/What slipped: /g) || []).length === 1);
  console.log(`test_find_jobs: ${P} passed, ${F} failed`); if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); } process.exit(0);
})().catch(x => { console.log("test_find_jobs crashed: " + (x && x.stack || x)); process.exit(1); });
