// test_restore_drill: the monthly restore test (queue backup-restore-drill, slice 3). Once a month the newest OneDrive copy is
// fetched back and really opened with this device's phrase, in memory only. It changes nothing on the device and asks nothing.
// No network is not a failure. A copy that will not open is told plainly, once, with the one tap that fixes it. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const PH = "WXYZ-2345-6789-ABCD-EFGH", DAY = 864e5, tok = { access_token: "fake", refresh_token: "fake", expires_at: 4102444800000 };
let calls = [], files = {}, down = false;
const json = (o) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(o), text: () => Promise.resolve(JSON.stringify(o)) });
function app(bk, more) {
  calls = [];
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) {
      const seed = Object.assign({ sovP: { name: "Test" }, gm_simple: false, gm_mine_done: true, gm_note_a: "my note", gm_ms_cfg: { id: "fake-client" }, gm_ms_tok: tok,
        gm_sync_od_bkphrase: PH, gm_bk_confirmed: "2026-12-01", gm_ms_bk: bk }, more || {});
      Object.keys(seed).forEach(k => seed[k] !== null && w.localStorage.setItem(k, JSON.stringify(seed[k])));
      Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true });
      w.matchMedia = mm; w.confirm = () => { throw new Error("no native confirm"); }; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = (u, o) => {
        o = o || {}; const m = (o.method || "GET").toUpperCase(); u = String(u);
        if (!/graph\.microsoft/.test(u)) return Promise.reject(new Error("offline"));
        calls.push(m + " " + u);
        if (down) return Promise.reject(new Error("offline"));
        if (/approot\/children/.test(u)) return json({ value: Object.keys(files).map(n => ({ name: n, id: "id-" + n, size: 4096 })) });
        const g = /\/me\/drive\/items\/id-([^/]+)\/content$/.exec(u), put = /approot:\/([^:]+):\/content$/.exec(u);
        if (g && m === "GET") { const x = files[decodeURIComponent(g[1])]; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve().then(() => JSON.parse(x)), text: () => Promise.resolve(x) }); }
        if (put && m === "PUT") { files[put[1]] = o.body; return json({}); }
        return json({});
      };
    } });
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const st = (w) => JSON.parse(w.localStorage.getItem("gm_ms_bk"));
const mine = (w) => Object.keys(w.localStorage).filter(k => !/^gm_(ms_bk|meta$|access_|friction|last_)/.test(k)).sort().map(k => k + "=" + w.localStorage.getItem(k)).join("\n");
(async () => {
  const H = Date.now() - 2 * 3600000, good = { at: H, kept: 2, phrase: "ok" };
  // 1. a good copy: opened, dated, nothing on the device changes, nobody is asked
  let d = app(good), w = d.window; await wait(250);
  const seal = (o, p) => w.gmBackupSeal(o, p || PH);
  const fine = await seal({ sovP: JSON.stringify({ name: "Older" }), gm_note_a: JSON.stringify("older note") });
  const other = await seal({ sovP: "{}", gm_note_a: "1" }, "AAAA-BBBB-CCCC-DDDD-EEEE"), hollow = await seal({ gm_note_a: "1" });
  files = { "guiding-map-2026-12-01.enc.json": "broken old copy", "guiding-map-2026-12-20.enc.json": fine };
  const before = mine(w); calls = [];
  ok("a good copy passes", (await w.gmBkProve()) === true);
  ok("the newest copy is the one tested", calls.some(c => /2026-12-20/.test(c)) && !calls.some(c => /2026-12-01/.test(c)), calls.join());
  ok("it only reads", calls.every(c => /^GET /.test(c)), calls.join());
  ok("nothing on the device is replaced", mine(w) === before);
  ok("nobody is asked anything", !w.document.getElementById("gmPin") && !w.document.getElementById("gmTypeIn"));
  ok("the date it passed is kept", Date.now() - st(w).provenAt < 60000);
  ok("the card says it in plain words", /^Tested on .+: it opens\.$/.test(w.gmBkView().proven) && w.gmBkView().word === "Healthy", w.gmBkView().proven);
  ok("it is in the who-touched-my-data log", Object.keys(w.localStorage).some(k => /^gm_access_/.test(k) && /Tested that the backup/.test(w.localStorage.getItem(k))));
  ok("calm Today stays quiet when all is well", w.gmBkCand() === null);
  calls = []; ok("not again the same month", (await w.gmBkProve()) === null && !calls.length);
  d.window.close();
  // 2. after a month it runs again; with no network it says nothing and keeps the old date
  const was = Date.now() - 31 * DAY;
  d = app(Object.assign({}, good, { provenAt: was })); w = d.window; await wait(250);
  down = true; ok("no network proves nothing", (await w.gmBkProve()) === null && st(w).provenAt === was && !st(w).proofErr && w.gmBkView().s === "ok"); down = false;
  ok("it runs again after a month", (await w.gmBkProve()) === true && st(w).provenAt > was);
  d.window.close();
  // 3. copies that would fail a new phone
  for (const [n, body, why] of [["another phrase", other, /does not open with the backup phrase/], ["a damaged file", "{not json", /damaged/], ["a copy with no profile", hollow, /missing/], ["no copy at all", null, /no backup in your OneDrive/]]) {
    files = body === null ? {} : { "guiding-map-2026-12-20.enc.json": body };
    d = app(good); w = d.window; await wait(250);
    const b4 = mine(w), r = await w.gmBkProve(), v = w.gmBkView();
    ok(n + ": fails, and says why", r === false && v.s === "proof" && why.test(v.line), JSON.stringify(v));
    ok(n + ": one action fixes it, and the data here is said to be safe", v.btn === "Back up now" && /on this device is safe/.test(v.line));
    ok(n + ": the device is untouched and nobody is asked", mine(w) === b4 && !w.document.getElementById("gmPin"));
    w.goTab("today"); await wait(80);
    ok(n + ": Today says it once", w.document.querySelectorAll(".gm-bk-today").length === 1);
    const c = w.gmBkCand();
    ok(n + ": it can be calm Today's one next step", !!c && c.id === "backup" && c.btn === "Back up now" && c.score === 87, JSON.stringify(c));
    if (n === "another phrase") {      // the one tap: a fresh copy, tested at once, and the warning goes
      ok("the fix makes a fresh copy", (await w.gmBkAuto("now")) === true);
      for (let i = 0; i < 40 && !st(w).provenAt; i++) await wait(50);
      ok("the fresh copy is tested at once and passes", !!st(w).provenAt && !st(w).proofErr && !st(w).proofDue && w.gmBkView().s === "ok", JSON.stringify(st(w)));
      ok("Today is quiet again", !w.document.querySelector(".gm-bk-today"));
    }
    d.window.close();
  }
  // 4. never where it cannot be fair: signed out, no backup yet, no phrase here
  files = { "guiding-map-2026-12-20.enc.json": fine };
  for (const [n, bk, more] of [["signed out", good, { gm_ms_tok: null }], ["no backup yet", {}, {}], ["no phrase on this device", good, { gm_sync_od_bkphrase: null }]]) {
    d = app(bk, more); w = d.window; await wait(250); calls = [];
    ok(n + ": does not run", (await w.gmBkProve()) === null && !calls.length, calls.join()); d.window.close();
  }
  console.log(`test_restore_drill: ${P} passed, ${F} failed`); if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
  process.exit(0);
})().catch(x => { console.log("test_restore_drill crashed: " + (x && x.stack || x)); process.exit(1); });
