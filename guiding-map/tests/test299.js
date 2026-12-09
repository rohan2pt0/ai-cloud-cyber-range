// test299: the Life OS sealed store (queue app-lock slice 3; threat model lifeos-vault; owner 2026-12-09).
// Data written while unlocked is ciphertext in localStorage; locked, nothing is readable and nothing is overwritten; existing
// plain data is sealed once and an undo exists; a wrong code or a wrong key opens nothing; a swapped value reads as missing.
const fs = require("fs"), path = require("path"), nodeCrypto = require("crypto"); const { JSDOM } = require("jsdom");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const PRF = new Uint8Array(32).fill(7), OTHER = new Uint8Array(32).fill(9);   // obviously fake authenticator outputs
const SECRET = "FAKE-SECRET-NOTE-ZZ";
// One boot of the page. `store` is the raw localStorage to start from (written before any script runs), `name` the tab's name.
const boot = (store, name, prf) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/",
  beforeParse(w) {
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    Object.defineProperty(w, "crypto", { value: nodeCrypto.webcrypto, configurable: true });
    const P = w.Storage.prototype; w.__raw = { get: P.getItem, set: P.setItem, key: P.key, len: Object.getOwnPropertyDescriptor(P, "length").get };
    w.localStorage.setItem("gm_intro_seen", "true");
    Object.keys(store || {}).forEach((k) => w.localStorage.setItem(k, store[k]));
    if (name) w.name = name;
    w.confirm = () => true; w.prompt = () => null;
    w.PublicKeyCredential = { isUserVerifyingPlatformAuthenticatorAvailable: () => Promise.resolve(true) };
    const ext = () => ({ prf: { enabled: true, results: prf ? { first: prf().buffer } : undefined } });
    Object.defineProperty(w.navigator, "credentials", { value: {
      create: () => Promise.resolve({ rawId: new Uint8Array([1, 2, 3, 4]).buffer, getClientExtensionResults: () => ({ prf: { enabled: !!prf } }) }),
      get: () => Promise.resolve({ id: "x", getClientExtensionResults: ext }) }, configurable: true });
  } }).window;
const rawDump = (w) => { const o = {}, n = w.__raw.len.call(w.localStorage); for (let i = 0; i < n; i++) { const k = w.__raw.key.call(w.localStorage, i); o[k] = w.__raw.get.call(w.localStorage, k); } return o; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  try {
    // 1. A person with plain data turns the lock on, on a device whose authenticator gives a PRF output: sealed by default.
    const plainData = { gm_life: JSON.stringify({ note: SECRET }), gm_sync_odk: JSON.stringify({ k: "FAKEKEYFAKEKEY", salt: "FAKESALT" }), sovS: JSON.stringify({ x: SECRET }) };
    const a = boot(plainData, "", () => PRF); await wait(300);
    ok(a.GMVault && a.GMVault.state() === "plain", "before the lock, the store is plain");
    const code = await a.gmLockEnable();
    ok(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(code) && a.GMVault.state() === "open" && a.GMVault.sealed() && a.GMVault.hasPrf(), "turning the lock on seals the store, with the fingerprint's key and the code");
    a.localStorage.setItem("gm_note", JSON.stringify(SECRET)); await a.GMVault.flush();
    let raw = rawDump(a);
    ok(/^gmv1:/.test(raw.gm_life) && /^gmv1:/.test(raw.sovS) && /^gmv1:/.test(raw.gm_note) && /^gmv1:/.test(raw.gm_sync_odk), "every value, the sync key and a new write included, is ciphertext in localStorage");
    ok(!JSON.stringify(raw).includes(SECRET) && !JSON.stringify(raw).includes("FAKEKEYFAKEKEY"), "no plain value is anywhere in storage");
    ok(JSON.parse(a.localStorage.getItem("gm_life")).note === SECRET, "while unlocked, the app reads its values as before");
    const vrec = JSON.parse(raw.gm_vault);
    ok(vrec.cw && vrec.pw && !JSON.stringify(vrec).includes(code.replace(/-/g, "")) && vrec.csalt !== JSON.parse(raw.gm_lock).salt, "the record holds only wrapped keys, with its own salt, never the code");

    // 2. The next start: locked, nothing readable, and a write behind the lock never reaches storage.
    const b = boot(raw, "", () => PRF); await wait(300);
    ok(b.gmIsLocked() && b.GMVault.state() === "locked", "the next start opens locked");
    const seen = []; for (let i = 0; i < b.localStorage.length; i++) { const k = b.localStorage.key(i); seen.push(k + "=" + b.localStorage.getItem(k)); }
    ok(b.localStorage.getItem("gm_sync_odk") === null && !seen.join("\n").includes(SECRET) && !seen.filter((x) => !/^gm_vault=/.test(x)).join("\n").includes("gmv1:"), "locked, nothing sealed is readable or listed, the sync key included");
    b.localStorage.setItem("gm_life", "{}"); b.localStorage.removeItem("sovS");
    const rb = rawDump(b);
    ok(rb.gm_life === raw.gm_life && rb.sovS === raw.sovS, "a write or removal behind the lock never overwrites the sealed data");
    let reloads = 0; b.GMVault._reload = () => { reloads++; };
    ok(await b.gmUnlockCode("WRNG-WRNG-WRNG-WRNG") === false && b.GMVault.state() === "locked" && !b.name && reloads === 0, "a wrong recovery code opens nothing");
    const c0 = boot(raw, "", () => OTHER); await wait(300); c0.GMVault._reload = () => { reloads++; };
    ok(await c0.gmUnlock() === false && c0.GMVault.state() === "locked" && !c0.name, "another authenticator's key opens nothing");
    ok(await b.gmUnlock() === true && reloads === 1 && /^gmvault1:/.test(b.name), "this device's fingerprint or face opens it, for one fresh start");
    const hand = b.name;

    // 3. The fresh start: the opened values are in memory, the hand-off is cleared at once.
    const c = boot(rawDump(b), hand, () => PRF); await wait(300);
    ok(c.GMVault.state() === "open" && !c.gmIsLocked() && c.name === "", "after unlock the app starts open and the tab's name is cleared");
    ok(JSON.parse(c.localStorage.getItem("gm_life")).note === SECRET, "the app reads the opened values");
    let rel2 = 0; c.GMVault._reload = () => { rel2++; };
    c.gmLockNow(); await c.GMVault.flush(); await wait(20);
    ok(rel2 === 1 && c.gmIsLocked(), "Lock now starts the page afresh, so the opened values leave memory");

    // 4. The recovery code opens it too (a damaged lock record still offers it), and a swapped value reads as missing.
    const swapped = Object.assign({}, raw, { gm_life: raw.gm_note, gm_note: raw.gm_life }); delete swapped.gm_lock;
    const d = boot(swapped, "", null); await wait(300); d.GMVault._reload = () => {};
    ok(d.gmIsLocked(), "a sealed store with a damaged lock record still opens locked, never as an empty app");
    ok(await d.gmUnlockCode(code.toLowerCase()) === true && /^gmvault1:/.test(d.name), "the recovery code opens it (any case)");
    const e = boot(rawDump(d), d.name, null); await wait(300);
    ok(e.GMVault.state() === "open" && !String(e.localStorage.getItem("gm_life")).includes(SECRET) && e.localStorage.getItem("gm_note") === null && JSON.parse(e.localStorage.getItem("sovS")).x === SECRET, "swapped values read as missing, the rest opens");

    // 5. The undo: every value back to plain, the record gone.
    const f = boot(rawDump(b), hand, () => PRF); await wait(300);
    f.goTab("ops");
    ok(/sealed/.test(f.document.querySelector(".gm-lock-set").textContent) && f.document.querySelector(".gm-vault-undo"), "the Ops card says the data is sealed, with one quiet undo");
    ok(await f.gmVaultUndo() === true && f.GMVault.state() === "plain", "Stop sealing works while open");
    const rf = rawDump(f);
    ok(!rf.gm_vault && JSON.parse(rf.gm_life).note === SECRET && !/^gmv1:/.test(rf.sovS), "after the undo every value is plain again and the record is gone");
    f.goTab("ops");
    ok(f.document.querySelector(".gm-vault-off") && /not sealed/.test(f.document.querySelector(".gm-lock-set").textContent), "plain is said in plain words, with Seal my data");
    ok(await f.gmVaultSeal("WRNG-WRNG-WRNG-WRNG") === false && f.GMVault.state() === "plain", "sealing again with a wrong code does nothing");
    ok(await f.gmVaultSeal(code) === true && f.GMVault.state() === "open" && /^gmv1:/.test(rawDump(f).gm_life), "sealing again with the code seals once more");

    // 6. A new recovery code opens the store; the old one no longer does.
    const nc = await f.gmLockNewCode("NEW CODE"); await f.GMVault.flush();
    const g = boot(rawDump(f), "", null); await wait(300); g.GMVault._reload = () => {};
    ok(await g.gmUnlockCode(code) === false && await g.gmUnlockCode(nc) === true, "after a new recovery code, the new one opens the sealed data and the old one does not");
  } catch (err) { fail++; console.log("FAIL threw " + (err && err.stack || err)); }
  console.log("test299 sealed store: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
