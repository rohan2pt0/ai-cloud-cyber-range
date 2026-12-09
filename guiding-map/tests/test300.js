// test300: add a device to OneDrive sync by scanning (owner 2026-12-09; friction sync-paste-key; threat model sync-join).
// The old device seals its sync key under a fresh one-time code, parks it as one file in the person's own OneDrive app
// folder and shows the code only as a QR of a link (#sxjoin=CODE). The new device, signed in to the same account, opens the
// link, drops it from the address bar at once, opens the file, keeps the key and deletes the file. The code is never stored,
// logged or put in a file name; it works once and for 10 minutes; closing the dialog deletes the invite. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto');
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL", n, d === undefined ? "" : ":: " + d); } };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const GRAPH = "https://graph.microsoft.com/v1.0", JOIN = "/me/drive/special/approot:/sync/join.enc.json";
const drive = {}; let etagN = 0; const deletes = [];
function fakeFetch(url, opt) {
  opt = opt || {}; const m = (opt.method || "GET").toUpperCase();
  const resp = (status, body) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body), text: () => Promise.resolve(typeof body === "string" ? body : JSON.stringify(body)) });
  if (url.indexOf("https://dl.example/") === 0) { const f = drive[decodeURIComponent(url.slice(19))]; return f ? resp(200, f.body) : resp(404, {}); }
  if (url.indexOf(GRAPH) !== 0) return resp(404, {});
  let p = url.slice(GRAPH.length); const content = /:\/content$/.test(p); p = p.replace(/:\/content$/, "");
  if (m === "PUT" && content) { drive[p] = { body: String(opt.body), etag: "e" + (++etagN) }; return resp(201, { eTag: drive[p].etag }); }
  if (m === "DELETE") { deletes.push(p); const f = drive[p], im = (opt.headers || {})["If-Match"]; if (!f) return resp(404, {}); if (im && im !== f.etag) return resp(412, {}); delete drive[p]; return resp(204, {}); }
  if (m === "GET") { const f = drive[p]; return f ? resp(200, { eTag: f.etag, "@microsoft.graph.downloadUrl": "https://dl.example/" + encodeURIComponent(p) }) : resp(404, {}); }
  return resp(404, {});
}
const logs = [];
function boot(seed, url) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: url || "https://securax.pages.dev/app/",
    beforeParse(w) {
      Object.defineProperty(w, "crypto", { value: webcrypto });
      w.matchMedia = mm; w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => true;
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
      if (seed && seed.gm_ms_tok) w.localStorage.setItem("gm_ms_cfg", JSON.stringify({ id: "abcdefab-cdef-abcd-efab-cdefabcdefab" }));   // fake app id
      Object.keys(seed || {}).forEach(k => w.localStorage.setItem(k, seed[k]));
      w.fetch = fakeFetch;
      const cl = w.console.log; w.console.log = function () { logs.push([].join.call(arguments, " ")); };
    } });
}
const tok = JSON.stringify({ access_token: "fake-token", refresh_token: "fake-refresh", expires_at: Date.now() + 3600e3 });
const KEY = { k: Buffer.from("fake-sync-key-for-test-only-0123").toString("base64"), salt: Buffer.from("fake-salt-16byte").toString("base64") };
const store = (w) => { let s = ""; for (const st of [w.localStorage, w.sessionStorage]) for (let i = 0; i < st.length; i++) { const k = st.key(i); s += k + "=" + st.getItem(k) + "\n"; } return s; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  // ── the old device: OneDrive sync on, signed in ──
  const old = boot({ gm_sync_odk: JSON.stringify(KEY), gm_sync_od: JSON.stringify({ on: 1, since: "2026-12-01" }), gm_ms_tok: tok });
  const ow = old.window; await wait(400);
  let link = ""; const svg0 = ow.SXQR.svg; ow.SXQR.svg = function (t, alt) { link = t; return svg0.call(this, t, alt); };
  const toastsOld = []; ow.gmToast = (m) => toastsOld.push(m);
  const addR = await ow.gmSyncAddDevice(); ok("Add a device answers", addR === true, addR + " " + toastsOld.join(" | ") + " sxqr=" + typeof ow.SXQR);
  const code = (/#sxjoin=([A-HJ-NP-Z2-9]{16})$/.exec(link) || [])[1] || "";
  ok("the QR is a link to this app with an 80-bit code after #", link.indexOf("https://securax.pages.dev/app/#sxjoin=") === 0 && code.length === 16, link);
  ok("the dialog shows the QR, one Done and the link fallback", !!ow.document.querySelector("#gmSjDlg svg") && /No camera there\? Send a link instead/.test(ow.document.getElementById("gmSjDlg").innerHTML));
  ok("one file is parked in the app folder", !!drive[JOIN]);
  const parked = drive[JOIN] ? drive[JOIN].body : "";
  ok("the parked file is ciphertext: no key, no code", parked && !parked.includes(KEY.k) && !parked.includes(code) && /"ct"/.test(parked));
  ok("the code is in no file name", !Object.keys(drive).some(p => p.includes(code)));
  ok("the code is never stored on the old device", !store(ow).includes(code));
  ok("the code is in no OneDrive address", deletes.every(p => !p.includes(code)));
  // ── the sealed invite: wrong code, past its time ──
  let why = ""; await ow.gmSyncJoinOpen(parked, "ABCDEFGHJKLMNPQR").catch(e => { why = e.message; });
  ok("a wrong code opens nothing", /does not match/.test(why), why);
  why = ""; let ended = false; await ow.gmSyncJoinOpen(parked, code, Date.now() + 11 * 60 * 1000).catch(e => { why = e.message; ended = e.ended; });
  ok("after 10 minutes the invite is refused", ended && /ended/.test(why), why);
  const opened = await ow.gmSyncJoinOpen(parked, code);
  ok("the right code, in time, opens the key", opened.od.k === KEY.k && opened.od.salt === KEY.salt);
  // ── a new device, not signed in yet: asks for the one door, keeps nothing ──
  const ns = boot({}, "https://securax.pages.dev/app/#sxjoin=" + code); await wait(1200);
  ok("the link is dropped from the address bar at once", ns.window.location.hash === "", ns.window.location.href);
  ok("signed out: one Sign in with Microsoft, nothing kept", /Sign in with Microsoft/.test(ns.window.document.body.innerHTML) && !ns.window.localStorage.getItem("gm_sync_odk") && !store(ns.window).includes(code));
  // ── the new device, signed in to the same account: joins with no typing ──
  const nw = boot({ gm_ms_tok: tok }, "https://securax.pages.dev/app/#sxjoin=" + code);
  const toastsNew = []; nw.window.gmToast = (m) => toastsNew.push(m);
  ok("the joining device drops the link before anything else", nw.window.location.hash === "");
  await wait(2500);
  const got = JSON.parse(nw.window.localStorage.getItem("gm_sync_odk") || "{}");
  ok("the new device has the same sync key", got.k === KEY.k && got.salt === KEY.salt, JSON.stringify(got));
  ok("and OneDrive sync is on there", !!nw.window.localStorage.getItem("gm_sync_od"));
  ok("it says so in plain words", toastsNew.some(m => /in sync now/.test(m)), toastsNew.join(" | "));
  ok("the invite is deleted on use", !drive[JOIN]);
  ok("the code is never stored on the new device", !store(nw.window).includes(code));
  // ── used once: the same code again does nothing ──
  const again = boot({ gm_ms_tok: tok }, "https://securax.pages.dev/app/#sxjoin=" + code);
  const toastsAgain = []; again.window.gmToast = (m) => toastsAgain.push(m);
  await wait(2000);
  ok("a used code is refused", !again.window.localStorage.getItem("gm_sync_odk") && toastsAgain.some(m => /No code is waiting/.test(m)), toastsAgain.join(" | "));
  // ── closing the dialog deletes a waiting invite ──
  ow.gmClose(); await ow.gmSyncAddDevice();
  ok("a fresh code parks a fresh invite", !!drive[JOIN]);
  ow.gmClose(); await wait(1800);
  ok("closing the dialog deletes the invite", !drive[JOIN]);
  ok("no code reached any log", !logs.some(l => l.includes(code)));
  // ── without OneDrive sync, Add a device sends a link instead ──
  const plain = boot({}); await wait(300); let shared = 0; plain.window.gmSyncShare = () => { shared++; return Promise.resolve(false); };
  await plain.window.gmSyncAddDevice();
  ok("no OneDrive sync: it falls back to the share link", shared === 1);
  // ── the card ──
  ok("the OneDrive card offers Add a device", /data-sync-add onclick="gmSyncAddDevice\(\)">Add a device</.test(src));
  ok("the code is never written to storage in the source", !/S_\("[^"]*", *code\)|setItem\([^)]*code\)/.test(src.slice(src.indexOf("Add a device by scanning"), src.indexOf("window.gmSyncJoinTake") + 4000)));
  console.log("test300 add a device by scanning: " + P + " passed, " + F + " failed");
  process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL crashed", e && e.stack); process.exit(1); });
