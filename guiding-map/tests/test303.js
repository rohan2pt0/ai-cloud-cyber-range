// test303: OneDrive backups are visible and restorable (owner 2026-12-09: "it must be visible in the PWA app as well").
// One state drives the Backups card (Ops, Microsoft 365), the System health row and a Today line that shows only when the
// person is needed. Each state has ONE action. Restore lists the sealed copies newest first, previews what a copy replaces
// and what would be lost, asks for the typed word RESTORE, keeps a 30-minute undo, and never writes device-only keys.
// Fake data and a fake OneDrive only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
let calls = [], files = {};
function app(seed) {
  calls = [];
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true");
      Object.keys(seed).forEach(k => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true });
      w.matchMedia = mm; w.confirm = () => { throw new Error("no native confirm"); }; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = (u, o) => {
        o = o || {}; const m = (o.method || "GET").toUpperCase(); u = String(u);
        calls.push({ u, m });
        if (/approot\/children/.test(u)) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ value: Object.keys(files).map(n => ({ name: n, id: "id-" + n, size: 4096 })) }) });
        const g = /\/me\/drive\/items\/id-([^/]+)\/content$/.exec(u);
        if (g && m === "GET") { const n = decodeURIComponent(g[1]); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(files[n])) }); }
        if (m === "PUT" || m === "DELETE") return Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({}) });
        return Promise.reject(new Error("offline"));
      };
    } });
}
const tok = { access_token: "fake", refresh_token: "fake", expires_at: 4102444800000 };
const signedIn = { gm_ms_cfg: { id: "fake-client" }, gm_ms_tok: tok };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const text = (d) => d.window.document.body.textContent.replace(/\s+/g, " ");
(async () => {
  await wait(10);
  const H = Date.now() - 2 * 3600000;
  // 1. one state, one action, in words and colour
  const cases = [
    ["off", {}, "Turn on", "Off"],
    ["off", { gm_ms_cfg: { id: "fake-client" } }, "Turn on", "Off"],
    ["signin", Object.assign({}, signedIn, { gm_ms_needs_signin: true, gm_ms_bk: { at: H, kept: 3, phrase: "ok" } }), "Sign in again to keep backups running", "Paused"],
    ["phrase", Object.assign({}, signedIn, { gm_ms_bk: { at: H, kept: 1, phrase: "new" } }), "Save your backup phrase", "One step left"],
    ["err", Object.assign({}, signedIn, { gm_ms_bk: { at: H, kept: 2, phrase: "ok", err: "OneDrive answered 503", errAt: H + 60000 } }), "Back up now", "Needs a look"],
    ["none", Object.assign({}, signedIn, { gm_bk_confirmed: "2026-12-01" }), "Back up now", "Starting"],
    ["ok", Object.assign({}, signedIn, { gm_ms_bk: { at: H, kept: 5, phrase: "ok" } }), "Back up now", "Healthy"],
  ];
  for (const [s, seed, btn, word] of cases) {
    const d = app(seed), w = d.window; await wait(250);
    const v = w.gmBkView();
    ok(s + ": state", v.s === s, v.s);
    ok(s + ": one action, named for the state", v.btn === btn, v.btn);
    ok(s + ": health in words", v.word === word, v.word);
    ok(s + ": colour from tokens only", !/#|rgb/.test(String(v.tone)));
    if (s === "ok") {
      const sod = new Date(); sod.setHours(0, 0, 0, 0);   // two hours ago is yesterday when the test runs just after midnight
      ok("ok: relative time and copies kept", new RegExp("Last backup " + (H < sod.getTime() ? "yesterday" : "2 hours ago") + ", 5 copies kept\\.").test(v.line), v.line);
      ok("ok: no bare percent, no jargon", !/%|AES|ciphertext|PBKDF2/i.test(v.title + v.line), v.line);
    }
    if (s === "signin") ok("signin: calm, with the last good date", /safe/.test(v.line) && /last good backup is from/.test(v.line) && !/!|urgent|warning/i.test(v.line), v.line);
    if (s === "err") ok("err: a recent good copy keeps it amber, not red", v.tone === null, v.tone);
    d.window.close();
  }
  // a failure with no good copy for days is red, and Today shows one line for it
  let d = app(Object.assign({}, signedIn, { gm_ms_bk: { at: Date.now() - 6 * 864e5, kept: 2, phrase: "ok", err: "your OneDrive is full", errAt: Date.now() } })), w = d.window;
  await wait(250);
  ok("err with an old copy is red", w.gmBkView().tone === false);
  w.goTab("today"); await wait(80);
  ok("Today shows the failure once, with Back up now", w.document.querySelectorAll(".gm-bk-today").length === 1 && /Back up now/.test(w.document.querySelector(".gm-bk-today").textContent));
  d.window.close();
  // Today stays quiet when all is well
  d = app(Object.assign({}, signedIn, { gm_ms_bk: { at: H, kept: 5, phrase: "ok" } })); w = d.window; await wait(250);
  w.goTab("today"); await wait(80);
  ok("Today is quiet when backups are healthy", !w.document.querySelector(".gm-bk-today"));
  // the card on the Microsoft 365 panel and the health row both read the same state
  w.goTab("ops"); await wait(120);
  const card = w.document.querySelector("[data-bk-card]");
  ok("the Backups card shows on Ops", !!card, text(d).slice(0, 80));
  if (card) {
    ok("card: exactly one primary action", card.querySelectorAll("[data-bk-act]").length === 1);
    ok("card: restore is a quiet secondary, never the primary", !!card.querySelector("[data-bk-restore]") && !/gold/.test(card.querySelector("[data-bk-restore]").getAttribute("style")));
    ok("card: says healthy in words", /Healthy/.test(card.textContent));
  }
  ok("System health has the backups row", /Backed up to your OneDrive \(healthy\)/.test(text(d)), (text(d).match(/Backed up[^.]{0,60}/) || [""])[0]);
  ok("the old one-tap 'Restore newest backup' is gone", !/Restore newest backup/.test(text(d)));
  d.window.close();
  // the phrase step: Today invites it, the dialog confirms by the last four, and the card clears
  d = app(Object.assign({}, signedIn, { gm_ms_bk: { at: H, kept: 1, phrase: "new" }, gm_sync_od_bkphrase: "ABCD-EFGH-JKLM-NPQR-STUV" })); w = d.window; await wait(250);
  w.goTab("today"); await wait(80);
  ok("Today invites saving the phrase", /Save your backup phrase/.test((w.document.querySelector(".gm-bk-today") || {}).textContent || ""));
  w.gmBkPhraseDlg(); await wait(20);
  ok("the phrase dialog shows the phrase", /ABCD-EFGH-JKLM-NPQR-STUV/.test(w.document.getElementById("gmOverlay").textContent));
  ok("the phrase dialog has a Close button", !!w.document.querySelector("#gmOverlay .gm-x"));
  w.document.getElementById("gmBkLast").value = "QRST"; w.gmBkConfirm();
  ok("a wrong last four is not believed", JSON.parse(w.localStorage.getItem("gm_ms_bk")).phrase === "new");
  w.document.getElementById("gmBkLast").value = "stuv"; w.gmBkConfirm(); await wait(30);
  ok("the right last four clears the step", JSON.parse(w.localStorage.getItem("gm_ms_bk")).phrase === "ok" && !!w.localStorage.getItem("gm_bk_confirmed"));
  ok("and the card moves on", w.gmBkView().s === "ok", w.gmBkView().s);
  d.window.close();

  // 2. restore: a version list, a preview, the typed word, an undo, and device-only keys untouched
  const PH = "WXYZ-2345-6789-ABCD-EFGH";
  d = app(Object.assign({}, signedIn, { gm_sync_od_bkphrase: PH, gm_bk_confirmed: "2026-12-01" })); w = d.window; await wait(250);
  const old = { gm_note_a: JSON.stringify("old note"), gm_note_b: JSON.stringify("same"), gm_ms_tok: JSON.stringify({ access_token: "evil" }), gm_undo: "x", gm_sync_od_bkphrase: JSON.stringify("EVIL"), gm_ms_bk: JSON.stringify({ at: 1 }) };
  const sealed = await w.gmBackupSeal(old, PH);
  files = { "guiding-map-2026-12-01.enc.json": sealed, "guiding-map-2026-12-08.enc.json": sealed, "guiding-map-2026-11-20.enc.json": sealed, "notes.txt": "{}" };
  w.localStorage.setItem("gm_note_a", JSON.stringify("newer note")); w.localStorage.setItem("gm_note_b", JSON.stringify("same"));
  const plan = w.gmBkRestorePlan(JSON.parse(JSON.stringify(old)));
  ok("the plan never writes tokens, the phrase, the undo slot or this device's backup state", plan.keys.sort().join() === "gm_note_a,gm_note_b", plan.keys.join());
  ok("the plan counts what changed here and would be lost", plan.lost === 1, plan.lost);
  ok("restore opens a list", (await w.gmMsRestore()) === true);
  const picks = [...w.document.querySelectorAll("[data-bk-pick]")];
  ok("only sealed backups are listed", picks.length === 3, picks.length);
  ok("newest first", picks[0] && /8/.test(picks[0].textContent) && /newest/.test(picks[0].textContent), picks[0] && picks[0].textContent);
  ok("each copy shows its size", picks.every(p => /KB/.test(p.textContent)));
  ok("the list has a Close button", !!w.document.querySelector("#gmOverlay .gm-x"));
  // cancel at the typed word: nothing changes
  let done = w.gmBkPick(0); await wait(400);
  const ov = w.document.getElementById("gmOverlay");
  ok("a preview names what it replaces and what is lost", ov && /replaces 2 items/.test(ov.textContent) && /1 item changed here since that copy would be lost/.test(ov.textContent), ov && ov.textContent.slice(0, 200));
  ok("the safe step comes first", !!w.document.getElementById("gmTypeSafe"));
  w.document.getElementById("gmTypeCancel").click();
  ok("cancel restores nothing", (await done) === false && JSON.parse(w.localStorage.getItem("gm_note_a")) === "newer note");
  // confirm with the typed word
  w.gmMsRestore(); await wait(150);
  done = w.gmBkPick(0); await wait(400);
  const inp = w.document.getElementById("gmTypeIn"); inp.value = "RESTORE"; inp.dispatchEvent(new w.Event("input"));
  w.document.getElementById("gmTypeGo").click();
  ok("the typed word restores", (await done) === true);
  ok("the copy's value is back", JSON.parse(w.localStorage.getItem("gm_note_a")) === "old note");
  ok("the token was not overwritten", JSON.parse(w.localStorage.getItem("gm_ms_tok")).access_token === "fake");
  ok("the phrase was not overwritten", JSON.parse(w.localStorage.getItem("gm_sync_od_bkphrase")) === PH);
  const u = JSON.parse(w.localStorage.getItem("gm_undo") || "null");
  ok("a 30-minute undo was kept first", u && /before restoring the backup/.test(u.label), u && u.label);
  ok("the restore is in the who-touched-my-data log", Object.keys(w.localStorage).some(k => /^gm_access_/.test(k) && /Restored the backup/.test(w.localStorage.getItem(k))));
  d.window.close();
  // another device: no phrase here, so it asks once, and keeps the phrase for its own backups
  d = app(signedIn); w = d.window; await wait(250);
  await w.gmMsRestore(); done = w.gmBkPick(0); await wait(300);
  const pin = w.document.getElementById("gmPin");
  ok("a new device asks for the phrase", !!pin);
  if (pin) {
    pin.value = "wxyz 2345 6789 abcd efgh"; w.document.getElementById("gmOk").click(); await wait(400);
    ok("the right phrase opens to the preview", /replaces 2 items/.test((w.document.getElementById("gmOverlay") || {}).textContent || ""));
    ok("the new device keeps the phrase", JSON.parse(w.localStorage.getItem("gm_sync_od_bkphrase") || '""') === PH);
    w.document.getElementById("gmTypeCancel").click(); await done;
  }
  d.window.close();
  // a wrong phrase restores nothing and says so plainly
  d = app(signedIn); w = d.window; await wait(250);
  await w.gmMsRestore(); done = w.gmBkPick(1); await wait(300);
  w.document.getElementById("gmPin").value = "AAAA-BBBB-CCCC-DDDD-EEEE"; w.document.getElementById("gmOk").click();
  ok("a wrong phrase restores nothing", (await done) === false && !w.localStorage.getItem("gm_note_a"));
  d.window.close();

  console.log(`test303: ${P} passed, ${F} failed`); if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
})().catch(x => { console.log("test303 crashed: " + (x && x.stack || x)); process.exit(1); });
