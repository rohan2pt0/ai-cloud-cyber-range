// test_restore_new_phone (lost-phone drill 2026-12-25): a backup restored on a new phone opens there. The app lock belongs to one
// device's fingerprint chip, so it is in no backup and no sync, and one that arrives in an old copy never locks (or unlocks) this
// device. A file that is not a backup changes nothing, and a restore that runs out of room puts everything back.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), nodeCrypto = require("crypto");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const HTML = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LOCK = JSON.stringify({ id: "OLD-PHONE-KEY", salt: "c2FsdA", hash: "aGFzaA" }), GOALS = JSON.stringify([{ t: "FAKE-GOAL" }]);
function boot(seed, files, sent) {
  return new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      Object.defineProperty(w, "crypto", { value: nodeCrypto.webcrypto, configurable: true }); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
      Object.keys(seed).forEach((k) => w.localStorage.setItem(k, seed[k]));
      w.confirm = () => { w.__asked = (w.__asked || 0) + 1; return true; }; w.alert = (m) => { w.__alert = m; }; w.scrollTo = () => {};
      w.fetch = (u, o) => { if (sent && o && o.body) sent.push(String(o.body)); return Promise.reject(new Error("offline")); };
      w.URL.createObjectURL = (b) => { files.push(b); return "blob:x"; }; w.HTMLAnchorElement.prototype.click = function () {};
    } }).window;
}
const read = (w, b) => new Promise((r) => { const f = new w.FileReader(); f.onload = () => r(f.result); f.readAsText(b); });
async function restore(w, text) {
  const make = w.document.createElement.bind(w.document);
  w.document.createElement = (t) => { const el = make(t); if (t === "input") el.click = () => { Object.defineProperty(el, "files", { value: [new w.Blob([text])] }); el.onchange(); }; return el; };
  w.gmImportNow(); w.document.createElement = make; await wait(1500);
}
(async () => {
  const fa = [], sent = [], A = boot({ gm_goals: GOALS, gm_lock: LOCK, gm_sync_cfg: JSON.stringify({ url: "https://hub.securax.localhost/sync", key: "k", user: "me" }) }, fa, sent); await wait(1000);
  A.gmExportNow(); await wait(1200);
  const phrase = JSON.parse(A.localStorage.getItem("gm_sync_od_bkphrase")), text = await read(A, fa[0]), blob = await A.gmBackupOpen(JSON.parse(text), phrase);
  ok("a backup carries the person's data but not the lock", blob.gm_goals === GOALS && !("gm_lock" in blob) && !/"gm_lock"/.test(blob.gm_meta || ""));
  sent.length = 0; A.gmPush(); await wait(100);
  ok("sync sends the data but not the lock", sent.length === 1 && "gm_goals" in JSON.parse(sent[0]).payload && !("gm_lock" in JSON.parse(sent[0]).payload), sent.length);

  const B = boot({}, []); await wait(1000);
  const old = await B.gmBackupSeal(Object.assign({ gm_lock: LOCK }, blob), phrase);   // a file saved before this fix
  B.gmPrompt = (t, ph, cb) => cb(phrase); await restore(B, old);
  ok("an old backup that still holds a lock restores the data and leaves the new phone open", B.localStorage.getItem("gm_goals") === GOALS && !B.localStorage.getItem("gm_lock"), B.__alert);
  ok("and says to turn the lock on again", /turn the lock on again/.test(B.__alert || ""), B.__alert);

  const mine = JSON.stringify({ id: "MY-KEY", salt: "c2FsdA", hash: "aGFzaA" }), C = boot({ gm_lock: mine }, []); await wait(1000);
  await restore(C, JSON.stringify({ gm_goals: GOALS, gm_lock: JSON.stringify({ off: true }) }));
  ok("a file cannot take this device's lock off", C.localStorage.getItem("gm_lock") === mine && C.localStorage.getItem("gm_goals") === GOALS);
  ok("the OneDrive restore follows the same rule", C.gmBkRestorePlan({ gm_goals: GOALS, gm_lock: LOCK }).keys.join() === "gm_goals");

  const E = boot({ gm_sync_cfg: JSON.stringify({ url: "https://hub.securax.localhost/sync", key: "k", user: "me" }) }, []); await wait(1000);
  // the rest of this device's own items too: a much smaller copy is refused as damaged
  const body = { payload: Object.assign({}, E.localStorage, { gm_goals: GOALS, gm_lock: LOCK }), meta: { gm_goals: 9e12, gm_lock: 9e12 } };
  E.fetch = () => Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, json: () => Promise.resolve(body) });
  E.gmSyncInit(true); await wait(300);
  ok("a lock that arrives by sync is ignored, the data is taken", E.localStorage.getItem("gm_goals") === GOALS && !E.localStorage.getItem("gm_lock"));

  const D = boot({ gm_goals: GOALS }, []); await wait(1000);
  await restore(D, JSON.stringify({ name: "another app", items: [1, 2], nested: { a: 1 }, "bad key!": "x" }).replace('"another app"', "5"));
  ok("a file that is not a backup changes nothing and says so", /not a Life OS backup/.test(D.__alert || "") && D.localStorage.getItem("gm_goals") === GOALS && !D.__asked, D.__alert);
  let msg = ""; try { D.gmBkApply({ gm_goals: "NEW", gm_new: "x", gm_big: "y".repeat(6e6) }, ["gm_goals", "gm_new", "gm_big"]); } catch (e) { msg = e.message; }
  ok("a restore that runs out of room puts everything back", /no room/.test(msg) && D.localStorage.getItem("gm_goals") === GOALS && D.localStorage.getItem("gm_new") === null, msg);
  console.log("test_restore_new_phone: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch((x) => { console.log("crashed: " + (x && x.stack || x)); process.exit(1); });
