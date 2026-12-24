// test_lock_keep: the kit lock off and on again (queue kit-lock-keep-phrase; owner, a real Android phone, 2026-11-24) keeps
// the same key and recovery phrase: no new setup, data encrypted again under the old key. A new phrase only by typed words.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), nodeCrypto = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'vantage', 'index.html'), 'utf8');
const PFX = "osk:vantage:", SECRET = "FAKE-SECRET-RISK-ZEBRA";
let device = "device-A", created = 0, typed = null;

function boot(store) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/vantage/",
    beforeParse(w) {
      w.scrollTo = () => {}; w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
      w.prompt = () => typed;
      Object.defineProperty(w, "crypto", { value: nodeCrypto.webcrypto, configurable: true });
      w.PublicKeyCredential = function () {};
      const ext = (salt) => () => ({ prf: { enabled: true, results: { first: new Uint8Array(nodeCrypto.createHmac("sha256", device).update(Buffer.from(salt)).digest()).buffer } } });
      Object.defineProperty(w.navigator, "credentials", { configurable: true, value: {
        create: (o) => { created++; return Promise.resolve({ rawId: new Uint8Array([created]).buffer, getClientExtensionResults: ext(o.publicKey.extensions.prf.eval.first) }); },
        get: (o) => Promise.resolve({ getClientExtensionResults: ext(o.publicKey.extensions.prf.eval.first) }) } });
      Object.entries(store).forEach(([k, v]) => w.localStorage.setItem(k, v));
    } });
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const rec = (w) => JSON.parse(w.localStorage.getItem(PFX + "~lock") || "null") || {};
const keyOf = (r) => JSON.stringify([r.cred, r.salt, r.wrapped, r.rsalt, r.rwrapped]);
const disk = (w) => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };

(async () => {
  const A = boot({ [PFX + "reg.risks"]: JSON.stringify([{ id: "r1", risk: SECRET, status: "Open" }]) }); await wait(600);
  const first = await A.window.OSK.lockEnable(), before = keyOf(rec(A.window));
  await A.window.OSK.lockDisable();
  ok("off: the lock is off and the data is plain", A.window.OSK.lockInfo().on === false && disk(A.window)[PFX + "reg.risks"].includes(SECRET));

  // back on, after a fresh start
  const B = boot(disk(A.window)); await wait(600);
  ok("off: a fresh start is not locked", B.window.OSK.locked === false);
  B.window.OSK.lockStart(); await wait(1500);
  ok("back on: the same stored key", keyOf(rec(B.window)) === before);
  ok("back on: no new setup screen, no new passkey", !B.window.OSK._phrase && created === 1 && /Lock is on/.test(B.window.document.getElementById("oskMain").textContent));
  ok("back on: encrypted on disk again", disk(B.window)[PFX + "reg.risks"].startsWith("enc1:") && !JSON.stringify(disk(B.window)).includes(SECRET));
  const C = boot(disk(B.window)); await wait(600);
  await C.window.OSK.unlockPhrase(first.phrase);
  ok("the phrase saved the first time still opens it", C.window.OSK.get("reg.risks", [])[0].risk === SECRET);

  // the old passkey no longer gives the key: nothing changes by itself; only the typed words make a new one
  await C.window.OSK.lockDisable(); device = "device-NEW";
  C.window.OSK.lockStart(); await wait(1500);
  ok("cannot reuse, words not typed: stays off, nothing made", C.window.OSK.lockInfo().on === false && created === 1 && disk(C.window)[PFX + "reg.risks"].includes(SECRET));
  typed = "new phrase"; C.window.OSK.lockStart(); await wait(2500);
  ok("cannot reuse, NEW PHRASE typed: a new setup", created === 2 && !!C.window.OSK._phrase && C.window.OSK._phrase !== first.phrase && C.window.OSK.lockInfo().on === true);

  console.log("kit lock keep: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
})().catch(x => { console.log("kit lock keep crashed: " + (x && x.stack || x)); process.exit(1); });
