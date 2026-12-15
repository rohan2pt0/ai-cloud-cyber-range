// test302: OneDrive backups take themselves, always sealed, on a 7/4/12 ladder (owner 2026-12-09: "automated backups to
// OneDrive ... use the smartest ways, 80/20"). A backup runs when the app opens and when it is hidden, only when the data
// changed and six hours passed (or the day changed), one at a time, silent. Nothing readable is ever uploaded: with no key,
// the backup phrase is made the way the file backup makes it. Old plain copies go once a sealed one exists. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ops = fs.readFileSync(path.join(root, 'ops.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const SECRET = "FAKE-SECRET-VALUE-zz91";
let calls = [], listing = [];
function app(seed) {
  calls = [];
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_note_fake", JSON.stringify(SECRET));
      Object.keys(seed).forEach(k => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true });
      w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = (u, o) => {
        o = o || {}; const m = (o.method || "GET").toUpperCase();
        calls.push({ u: String(u), m, body: o.body });
        if (/approot\/children/.test(u)) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ value: listing.map((n, i) => ({ name: n, id: "id-" + n, size: 100 + i })) }) });
        if (m === "PUT" || m === "DELETE") return Promise.resolve({ ok: true, status: m === "PUT" ? 201 : 204, json: () => Promise.resolve({}) });
        return Promise.reject(new Error("offline"));
      };
    } });
}
const signedIn = { gm_ms_cfg: { id: "fake-client" }, gm_ms_tok: { access_token: "fake", refresh_token: "fake", expires_at: 4102444800000 } };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(10);
  // 1. the ladder: 7 daily, 4 weekly, 12 monthly; never the file just written; plain copies go
  let d = app({}), w = d.window; await wait(400);
  ok("gmBkLadder is exported", typeof w.gmBkLadder === "function");
  const names = [];
  for (let i = 0; i < 400; i++) { const t = new Date(Date.UTC(2026, 11, 9) - i * 864e5); names.push("guiding-map-" + t.toISOString().slice(0, 10) + ".enc.json"); }
  names.push("monthly-2026-11.json", "guiding-map-2026-01-02.json", "sync", "notes.txt");
  const L = w.gmBkLadder(names, "guiding-map-2026-12-09.enc.json");
  const keep = Array.from(L.keep), drop = Array.from(L.drop);
  ok("keeps the 7 newest days", ["09", "08", "07", "06", "05", "04", "03"].every(x => keep.includes("guiding-map-2026-12-" + x + ".enc.json")), keep.slice(0, 8).join());
  ok("keeps at most 7 + 4 + 12 files", keep.length <= 23 && keep.length >= 16, keep.length);
  ok("keeps one a month back a year", keep.some(n => /2026-01-\d\d\.enc/.test(n)) && !keep.some(n => /2025-1[01]-/.test(n)), keep.join());
  ok("drops the old plain copies", drop.includes("monthly-2026-11.json") && drop.includes("guiding-map-2026-01-02.json"));
  ok("never touches files that are not backups", !drop.includes("sync") && !drop.includes("notes.txt") && !keep.includes("sync"));
  ok("keep and drop cover every backup", keep.length + drop.length === 402, keep.length + drop.length);
  const L2 = w.gmBkLadder(["guiding-map-2020-01-01.enc.json"], "guiding-map-2020-01-01.enc.json");
  ok("the file just written is never dropped", Array.from(L2.drop).length === 0);
  d.window.close();

  // 2. a signed-in open backs up by itself, sealed, with a phrase made on the spot, and prunes by the ladder
  listing = names.slice();
  d = app(signedIn); w = d.window; await wait(300);
  ok("gmBkAuto is exported", typeof w.gmBkAuto === "function");
  const r1 = await w.gmBkAuto("test");
  const put = calls.filter(c => c.m === "PUT");
  ok("one upload", r1 === true && put.length === 1, JSON.stringify(calls.map(c => c.m + " " + c.u.slice(-60))));
  if (put[0]) {
    ok("named guiding-map-DATE.enc.json in the app folder", /approot:\/guiding-map-\d{4}-\d{2}-\d{2}\.enc\.json:\/content$/.test(put[0].u), put[0].u);
    const body = String(put[0].body);
    ok("the upload is sealed", /"kind":"securax-life-os-backup"/.test(body) && /"ct":/.test(body));
    ok("nothing readable is uploaded", !body.includes(SECRET) && !body.includes("Test"));
    const env = JSON.parse(body), ph = JSON.parse(w.localStorage.getItem("gm_sync_od_bkphrase"));
    const open = await w.gmBackupOpen(env, ph).catch(() => null);
    ok("the phrase opens it and it holds the data", open && open.gm_note_fake === JSON.stringify(SECRET));
    ok("it never carries the token, the keys or the phrase", open && !Object.keys(open).some(k => /^(gm_ms_tok|gm_sync_od|gm_bk_escrow|gm_undo)/.test(k)), open && Object.keys(open).join());
    const bad = Object.assign({}, env, { ct: (env.ct[0] === "A" ? "B" : "A") + env.ct.slice(1) });
    ok("a changed byte does not open", (await w.gmBackupOpen(bad, ph).then(() => "opened", () => "refused")) === "refused");
    ok("the backup is in the who-touched-my-data log", Object.keys(w.localStorage).some(k => /^gm_access_/.test(k) && /Backup saved, encrypted/.test(w.localStorage.getItem(k))));
  }
  ok("a backup phrase was made the way the file backup makes it", /^[A-Z0-9]{4}(-[A-Z0-9]{4}){4}$/.test(JSON.parse(w.localStorage.getItem("gm_sync_od_bkphrase") || '""')));
  ok("the person is invited to save the phrase", JSON.parse(w.localStorage.getItem("gm_ms_bk") || "{}").phrase === "new");
  const dels = calls.filter(c => c.m === "DELETE");
  ok("pruned by the ladder", dels.length >= 370 && dels.length <= 390, dels.length);
  ok("never deleted today's file", !dels.some(c => /guiding-map-2026-12-09/.test(c.u)));
  const st = JSON.parse(w.localStorage.getItem("gm_ms_bk") || "{}");
  ok("state says when, how many kept and the fingerprint", st.at > 0 && st.kept > 0 && typeof st.fp === "string" && !st.err, JSON.stringify(st));
  ok("the old one-line date stays for the panels that read it", /^\d{4}-\d{2}-\d{2}$/.test(JSON.parse(w.localStorage.getItem("gm_ms_backup") || '""')));

  // 3. not again when nothing changed; not again within 6 hours the same day; one in flight at a time
  calls = []; listing = [];
  ok("nothing changed: no upload", (await w.gmBkAuto("test")) === false && !calls.some(c => c.m === "PUT"));
  w.localStorage.setItem("gm_note_fake", JSON.stringify("changed"));
  const s2 = JSON.parse(w.localStorage.getItem("gm_ms_bk")); const sod = new Date(); sod.setHours(0, 0, 0, 1);   // an hour ago, but never before midnight: just after midnight a change rightly starts the new day's backup
  s2.at = Math.max(Date.now() - 3600e3, sod.getTime()); w.localStorage.setItem("gm_ms_bk", JSON.stringify(s2));
  ok("changed an hour after: waits", (await w.gmBkAuto("test")) === false && !calls.some(c => c.m === "PUT"));
  s2.at = Date.now() - 7 * 3600e3; w.localStorage.setItem("gm_ms_bk", JSON.stringify(s2));
  const a = w.gmBkAuto("test"), b = w.gmBkAuto("test");
  ok("changed seven hours after: backs up, once", (await a) === true && (await b) === false && calls.filter(c => c.m === "PUT").length === 1);
  // hidden: the same rule runs when the app is put away
  calls = []; w.localStorage.setItem("gm_note_fake", JSON.stringify("changed again"));
  const s3 = JSON.parse(w.localStorage.getItem("gm_ms_bk")); s3.at = Date.now() - 7 * 3600e3; w.localStorage.setItem("gm_ms_bk", JSON.stringify(s3));
  Object.defineProperty(w.document, "hidden", { configurable: true, get: () => true });
  w.document.dispatchEvent(new w.Event("visibilitychange")); await wait(1500);
  ok("hiding the app backs up when due", calls.some(c => c.m === "PUT"), calls.length);
  d.window.close();

  // 4. a lapsed sign-in never tries, and says nothing alarming; signed out does nothing
  d = app({ gm_ms_cfg: signedIn.gm_ms_cfg, gm_ms_tok: Object.assign({}, signedIn.gm_ms_tok, { stale: 1 }) }); w = d.window; await wait(300);
  calls = [];
  ok("a lapsed sign-in does not try", (await w.gmBkAuto("test")) === false && !calls.some(c => c.m === "PUT"));
  d.window.close();

  // 5. the source keeps the promises: periodic sync only where supported, the worker passes it on, no plain upload path
  ok("periodic sync is registered only where it exists", /periodicSync/.test(ops) && /"periodicSync" in/.test(ops) && /gm-backup/.test(ops));
  ok("the worker passes gm-backup to the open app", /periodicsync/.test(sw) && /gm-backup/.test(sw));
  ok("the old plain monthly upload is gone", !/monthly-" \+ ymd\(\)/.test(ops));
  console.log("test302 OneDrive backups take themselves, sealed: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
})();
