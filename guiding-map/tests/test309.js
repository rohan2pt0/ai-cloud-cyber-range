// test309: the kit apps' backup is encrypted by default, on the estate's ONE crypto helper (queue app-lock (b), threat model
// kit-backup). The file holds ciphertext only; this device restores it with no typing; another device needs the phrase; a wrong
// phrase or an edited file restores nothing; an old readable backup still restores and says it was readable; without WebCrypto
// nothing readable is written; and the kit and the Life OS sealed store keep no private copy of the crypto (shared/seal.js).
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), nodeCrypto = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const GM = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(GM, 'vantage', 'index.html'), 'utf8');
const PFX = "osk:vantage:", SECRET = "FAKE-SECRET-HERON-PLUM";
const seed = { [PFX + "profile"]: JSON.stringify({ name: "Fake", at: "2026-01-01" }), [PFX + "reg.risks"]: JSON.stringify([{ id: "r1", risk: SECRET, status: "Open" }]) };

function boot(store, crypto = true) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/vantage/",
    beforeParse(w) {
      w.scrollTo = () => {}; w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
      Object.defineProperty(w, "crypto", { value: crypto ? nodeCrypto.webcrypto : { getRandomValues: (a) => nodeCrypto.webcrypto.getRandomValues(a) }, configurable: true });
      w.URL.createObjectURL = (b) => { w.__blobs = (w.__blobs || []).concat([b]); return "blob:fake"; }; w.URL.revokeObjectURL = () => {};
      w.PublicKeyCredential = function () {};
      const ext = (salt) => () => ({ prf: { enabled: true, results: { first: new Uint8Array(nodeCrypto.createHmac("sha256", "device-A").update(Buffer.from(salt)).digest()).buffer } } });
      Object.defineProperty(w.navigator, "credentials", { configurable: true, value: {
        create: (o) => Promise.resolve({ rawId: new Uint8Array([1, 2, 3, 4]).buffer, getClientExtensionResults: ext(o.publicKey.extensions.prf.eval.first) }),
        get: (o) => Promise.resolve({ rawId: new Uint8Array([1, 2, 3, 4]).buffer, getClientExtensionResults: ext(o.publicKey.extensions.prf.eval.first) }) } });
      Object.entries(store).forEach(([k, v]) => w.localStorage.setItem(k, v));
    } });
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const main = (w) => w.document.getElementById("oskMain").textContent;
const click = (w, a) => w.document.querySelector('[data-a="' + a + '"]').dispatchEvent(new w.MouseEvent("click", { bubbles: true }));

(async () => {
  // 1. the one helper: both apps use it, neither keeps a private copy
  const core = fs.readFileSync(path.join(GM, 'kit', 'core.js'), 'utf8'), vault = fs.readFileSync(path.join(GM, 'vault.js'), 'utf8');
  const own = /subtle\.(encrypt|decrypt|deriveKey|importKey|generateKey)|crypto\.subtle/;
  ok("the kit core keeps no private crypto (it uses SXSeal)", !own.test(core) && /window\.SXSeal/.test(core));
  ok("the Life OS sealed store keeps no private crypto (it uses SXSeal)", !own.test(vault) && /window\.SXSeal/.test(vault));
  const life = fs.readFileSync(path.join(GM, 'index.html'), 'utf8'), head = life.slice(0, life.indexOf("</script>"));
  ok("the Life OS head carries SXSeal before the sealed store", head.indexOf("window.SXSeal = ") > 0 && head.indexOf("window.SXSeal = ") < head.indexOf("window.GMVault = "));
  ok("SXSeal is built in once per app", (life.match(/window\.SXSeal = /g) || []).length === 1 && (html.match(/window\.SXSeal = /g) || []).length === 1);

  // 2. export: ciphertext only, a fresh IV and salt each time, the phrase never inside
  const A = boot(seed); await wait(500); const K = A.window.OSK;
  const t1 = await K.backup(), t2 = await K.backup(), env = JSON.parse(t1), ph = K.bkPhrase(false);
  ok("the backup is an encrypted envelope for this app", env.v === 1 && env.kind === "securax-kit-backup" && env.app === "vantage" && /AES-256-GCM/.test(env.alg), t1.slice(0, 120));
  ok("the file holds nothing of the person in plain text", !t1.includes(SECRET) && !t1.includes("Fake") && !t1.includes("reg.risks"));
  ok("a phrase of 100 bits is made on the device and is not in the file", /^[A-Z2-9]{4}(-[A-Z2-9]{4}){4}$/.test(ph) && !t1.includes(ph) && !t1.includes(ph.replace(/-/g, "")), ph);
  ok("each backup has a fresh IV and salt", JSON.parse(t2).iv !== env.iv && JSON.parse(t2).salt !== env.salt);
  ok("the phrase stays on the device: never pushed or dumped", !JSON.stringify(K.dump()).includes(ph));

  // 3. the button: an encrypted download, the phrase shown once, then folded
  K.go("settings"); click(A.window, "exportNow"); await wait(1500);
  const blob = (A.window.__blobs || [])[0], dl = blob ? await blob.text() : "";
  ok("Export saves the encrypted file, never a readable one", dl.includes('"securax-kit-backup"') && !dl.includes(SECRET), dl.slice(0, 80));
  ok("the first export shows the backup phrase once", /Your backup phrase/.test(main(A.window)) && main(A.window).includes(ph));
  click(A.window, "bkSaved"); await wait(50);
  ok("'I have saved it' folds the phrase away", !/Your backup phrase/.test(main(A.window)) && /Export a backup/.test(main(A.window)));

  // 4. this device restores with no typing
  K.set("reg.risks", []); const r1 = await K.restore(t1);
  ok("this device restores its own backup with no typing", r1.plain === false && K.get("reg.risks", [])[0].risk === SECRET);

  // 5. another device: asked for the phrase, a wrong one opens nothing, the right one does and is adopted
  const B = boot({}); await wait(500); const KB = B.window.OSK;
  let need = null; try { await KB.restore(t1); } catch (x) { need = x; }
  ok("another device is asked for the phrase, in plain words", need && need.need === "phrase" && /another device/.test(need.message) && KB.get("reg.risks", null) === null);
  let bad = null; try { await KB.restore(t1, "AAAA-BBBB-CCCC-DDDD-EEEE"); } catch (x) { bad = x; }
  ok("a wrong phrase restores nothing", bad && /does not open/.test(bad.message) && KB.get("reg.risks", null) === null);
  await KB.restore(t1, ph.toLowerCase().replace(/-/g, " "));
  ok("the right phrase opens it (case and dashes do not matter) and the device keeps it", KB.get("reg.risks", [])[0].risk === SECRET && KB.bkPhrase(false));
  // the screen path: the file input opens a phrase field, Open restores
  const Cw = boot({}); await wait(500); const KC = Cw.window.OSK; KC.go("settings");
  await KC.restore(t1).catch(x => { KC._bkPending = t1; KC.render(); });
  ok("the screen asks one field: the phrase", Cw.window.document.getElementById("bkPh") && /Open and restore/.test(main(Cw.window)));
  Cw.window.document.getElementById("bkPh").value = ph; click(Cw.window, "bkOpen"); await wait(1500);
  ok("…and Open restores it", KC.get("reg.risks", [])[0] && KC.get("reg.risks", [])[0].risk === SECRET && !Cw.window.document.getElementById("bkPh"));

  // 6. an edited file restores nothing; another app's file is named plainly
  const ed = JSON.parse(t1); const ct = Buffer.from(ed.ct, "base64"); ct[5] ^= 1; ed.ct = ct.toString("base64");
  K.set("reg.risks", [{ id: "r9", risk: "FAKE-KEEP", status: "Open" }]);
  let tam = null; try { await K.restore(JSON.stringify(ed)); } catch (x) { tam = x; }
  ok("an edited backup restores nothing", tam && K.get("reg.risks", [])[0].risk === "FAKE-KEEP");
  const sw = JSON.parse(t1); sw.app = "other-app";
  let wrong = null; try { await K.restore(JSON.stringify(sw), ph); } catch (x) { wrong = x; }
  ok("another app's backup is refused by name", wrong && /not a backup of/.test(wrong.message));

  // 7. an old readable backup still restores, and is called readable
  const old = JSON.stringify({ app: "vantage", version: 1, at: "2026-01-01T00:00:00Z", data: { "reg.risks": JSON.stringify([{ id: "r2", risk: "FAKE-OLD-PLAIN", status: "Open" }]) }, meta: {} });
  const r2 = await K.restore(old);
  ok("an old plain backup restores and says it was plain", r2.plain === true && K.get("reg.risks", [])[0].risk === "FAKE-OLD-PLAIN");
  const D = boot(seed); await wait(500); D.window.OSK.go("settings");
  const toasts = []; D.window.OSK.toast = (m) => toasts.push(m);
  const f = new D.window.File([old], "old.json", { type: "application/json" }), inp = D.window.document.getElementById("impFile");
  Object.defineProperty(inp, "files", { value: [f] }); inp.dispatchEvent(new D.window.Event("change", { bubbles: true })); await wait(400);
  ok("…and the screen tells the person it was readable", toasts.some(m => /readable copy, not encrypted/.test(m)), JSON.stringify(toasts));

  // 8. no WebCrypto: nothing readable written, a plain reason; an old plain backup still restores
  const N = boot(seed, false); await wait(500); const KN = N.window.OSK;
  let none = null; try { await KN.backup(); } catch (x) { none = x; }
  ok("without WebCrypto no backup is written, in plain words", none && /cannot encrypt here/.test(none.message) && !(N.window.__blobs || []).length);
  const r3 = await KN.restore(old);
  ok("without WebCrypto an old plain backup still restores", r3.plain === true && KN.get("reg.risks", [])[0].risk === "FAKE-OLD-PLAIN");

  // 9. with the lock on: the phrase is sealed at rest like everything else, and the backup still opens on another device
  const L = boot(seed); await wait(500); const KL = L.window.OSK; const lph = KL.bkPhrase(true);
  const lr = await KL.lockEnable(); await wait(300);
  const disk = L.window.localStorage.getItem(PFX + "~bkphrase");
  ok("with the lock on the backup phrase is sealed on disk", lr.mode === "encrypted" && disk.startsWith("enc1:") && !disk.includes(lph.slice(0, 4) + "-"));
  const lt = await KL.backup(), M = boot({}); await wait(500);
  await M.window.OSK.restore(lt, lph);
  ok("…and a backup made while locked-on is still encrypted and opens elsewhere", !lt.includes(SECRET) && M.window.OSK.get("reg.risks", [])[0].risk === SECRET);
  ok("the phrase is a device key that no backup carries", Object.keys(KL.dump().data).every(k => k.charAt(0) !== "~"));

  console.log("test309 kit backup encrypted: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
})().catch(x => { console.log("test309 crashed: " + (x && x.stack || x)); process.exit(1); });
