// test370 ticket device key (owner 2026-12-22; queue id ticket-rail, slice 1 of 3). The ticket key is an ECDSA P-256
// key made on the device: ensure() returns a non-extractable key pair (IndexedDB when available, memory fallback
// otherwise) and never puts key material in localStorage, digest() is SHA-256 of the canonical fields, sign()/verify()
// prove the ticket came from this device, check() fails closed without crypto.subtle, and an edited ticket or a
// signature from another key is denied. Fake data only.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const webcrypto = (typeof globalThis.crypto !== "undefined" && globalThis.crypto && globalThis.crypto.subtle)
  ? globalThis.crypto : crypto.webcrypto;
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = (seed, extra) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
    Object.defineProperty(w, "crypto", { value: webcrypto, configurable: true });
    if (extra) extra(w);
  } });
// canonical JSON: keys sorted at every depth, undefined omitted, as ops.js canon does
const canon = (v) => {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
};
// tiny async IndexedDB fake: one shared object backing store, records open/put/get calls
const fakeIDB = () => {
  const databases = Object.create(null), log = { open: 0, put: 0, get: 0 };
  const makeRequest = () => ({ result: undefined, onsuccess: null, onerror: null, onupgradeneeded: null,
    _listeners: {}, addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); },
    removeEventListener() {} });
  const fire = (req, type) => {
    const ev = { target: req };
    if (typeof req["on" + type] === "function") req["on" + type](ev);
    (req._listeners[type] || []).forEach((fn) => fn(ev));
  };
  const makeDb = () => {
    const stores = Object.create(null);
    return {
      objectStoreNames: { contains: (n) => Object.prototype.hasOwnProperty.call(stores, n) },
      createObjectStore: (n, opts) => {
        if (!stores[n]) stores[n] = { keyPath: opts && opts.keyPath, rows: Object.create(null) };
        return { name: n };
      },
      transaction: (n) => {
        const store = stores[n];
        if (!store) throw new Error("fake IndexedDB: no object store " + n);
        const tx = { oncomplete: null, onerror: null, onsuccess: null, error: null, objectStore() { return {
          get(k) {
            log.get++;
            const req = makeRequest();
            setTimeout(() => {
              const row = store.rows[k];
              req.result = row === undefined ? undefined : { id: row.id, pair: row.pair };
              fire(req, "success");
            }, 0);
            return req;
          },
          put(v) {
            log.put++;
            const req = makeRequest();
            const key = store.keyPath ? v[store.keyPath] : v.id;
            store.rows[key] = { id: v.id, pair: v.pair };
            req.result = key;
            setTimeout(() => {
              fire(req, "success");
              if (typeof tx.oncomplete === "function") tx.oncomplete({ target: tx });
            }, 0);
            return req;
          }
        }; } };
        return tx;
      },
      close() {}
    };
  };
  return { log: log, indexedDB: {
    open(name) {
      log.open++;
      const req = makeRequest(), fresh = !databases[name];
      const db = fresh ? (databases[name] = makeDb()) : databases[name];
      setTimeout(() => {
        if (fresh) { req.result = db; fire(req, "upgradeneeded"); }
        req.result = db;
        fire(req, "success");
      }, 0);
      return req;
    }
  } };
};
const dom = boot({});
setTimeout(async () => {
  try {
    const w = dom.window, T = w.gmTicket, K = w.gmTicketKey;
    ok("window.gmTicketKey exists with ensure, sign and verify, and gmTicket.digest is a function",
      !!(K && typeof K.ensure === "function" && typeof K.sign === "function" && typeof K.verify === "function" &&
         T && typeof T.digest === "function"));
    if (!K || typeof K.ensure !== "function" || typeof K.sign !== "function" || typeof K.verify !== "function" ||
        !T || typeof T.digest !== "function")
      throw new Error("window.gmTicketKey is missing (or gmTicket.digest is not a function)");

    const spec = { purpose: "Fake pay household bills", scopes: { payments: { max_inr: 20000, max_count: 3 } }, expiry: "2026-12-31T23:59:59.000Z" };
    const NOW = "2026-12-22T10:00:00.000Z";
    const pay = { type: "payments", amount_inr: 500, payee: "Fake Utility" };
    const A = T.make(spec);

    // spy on localStorage.setItem only after make(); the ECDSA key must never be written there
    const setCalls = [], lsProto = Object.getPrototypeOf(w.localStorage), origSetItem = lsProto.setItem;
    lsProto.setItem = function (k, v) {
      if (this === w.localStorage) setCalls.push(String(k));
      return origSetItem.call(this, k, v);
    };

    const both = await Promise.all([K.ensure(), K.ensure()]);
    const kp = both[0], kp2 = both[1];
    ok("ensure() returns an ECDSA P-256 key pair with a non-extractable private key",
      !!(kp && kp.privateKey && kp.publicKey && kp.privateKey.extractable === false &&
         kp.privateKey.algorithm && kp.privateKey.algorithm.name === "ECDSA" &&
         kp.privateKey.algorithm.namedCurve === "P-256"),
      kp && kp.privateKey && kp.privateKey.algorithm && JSON.stringify(kp.privateKey.algorithm));
    ok("ensure() twice concurrently returns the same device key", !!(kp2 && kp2.privateKey === kp.privateKey));
    ok("ensure() writes nothing to localStorage", setCalls.length === 0, setCalls.join(","));

    const base = { purpose: spec.purpose, scopes: spec.scopes, expiry: spec.expiry, used: { count: 0, amount_inr: 0 } };
    const expected = crypto.createHash("sha256").update(canon(base), "utf8").digest("hex");
    const dig = T.digest(A);
    ok("digest() is SHA-256 of the canonical ticket fields", dig === expected && /^[0-9a-f]{64}$/.test(dig),
      dig + " vs " + expected);

    const sig = await K.sign(A);
    ok("sign() returns a non-empty signature string", typeof sig === "string" && sig.length > 0, String(sig));
    ok("verify() accepts the ticket's own signature", (await K.verify(A, sig)) === true);
    ok("sign() writes nothing to localStorage", setCalls.length === 0, setCalls.join(","));

    const tampers = [
      ["purpose changed", Object.assign({}, A, { sig, purpose: "Fake changed purpose" })],
      ["scopes.payments.max_inr changed", Object.assign({}, A, { sig, scopes: { payments: { max_inr: 25000, max_count: 3 } } })],
      ["expiry changed", Object.assign({}, A, { sig, expiry: "2027-12-31T23:59:59.000Z" })],
      ["used count changed", Object.assign({}, A, { sig, used: { count: 1, amount_inr: 0 } })]
    ];
    for (const [label, t] of tampers)
      ok("verify() rejects a ticket with " + label, (await K.verify(t, sig)) === false);
    ok("verify() rejects a malformed signature", (await K.verify(A, "not-a-signature")) === false);
    const otherKp = await webcrypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
    const otherRaw = await webcrypto.subtle.sign({ name: "ECDSA", hash: { name: "SHA-256" } }, otherKp.privateKey,
      new TextEncoder().encode(canon(base)));
    const otherSig = Buffer.from(otherRaw).toString("base64");
    ok("verify() rejects a signature from another ECDSA key", (await K.verify(A, otherSig)) === false);

    ok("check(): a signed, untouched ticket is allowed", (await T.check(A, pay, NOW)) === "allow",
      await T.check(A, pay, NOW));
    ok("check(): a ticket whose purpose was changed is denied",
      (await T.check(Object.assign({}, A, { purpose: "Fake other" }), pay, NOW)) === "deny");
    ok("check(): a ticket with a bad signature is denied",
      (await T.check(Object.assign({}, A, { sig: "bad" }), pay, NOW)) === "deny");
    const noSig = Object.assign({}, A); delete noSig.sig;
    ok("check(): a ticket with no signature is denied", (await T.check(noSig, pay, NOW)) === "deny");
    ok("check(): a new payee still asks on a signed ticket",
      (await T.check(A, Object.assign({}, pay, { new_payee: true }), NOW)) === "ask");

    Object.defineProperty(w, "crypto", {
      value: { getRandomValues: (a) => webcrypto.getRandomValues(a) }, configurable: true
    });
    ok("check(): fails closed (deny) when crypto.subtle is unavailable", (await T.check(A, pay, NOW)) === "deny");
    ok("the failure reason says this browser cannot sign",
      K.lastReason === "this browser cannot sign" || T.lastReason === "this browser cannot sign",
      String(K.lastReason) + " / " + String(T.lastReason));
    ok("verify(): returns false when crypto.subtle is unavailable", (await K.verify(A, sig)) === false);

    // second window with a tiny fake IndexedDB proves the durable path is used when available
    const fake = fakeIDB();
    const dom2 = boot({}, (w2) => { w2.indexedDB = fake.indexedDB; });
    await new Promise((r) => setTimeout(r, 1500));
    const w2 = dom2.window, T2 = w2.gmTicket, K2 = w2.gmTicketKey;
    const A2 = T2.make(spec);
    const leakedCalls = [], ls2 = w2.localStorage, ls2Proto = Object.getPrototypeOf(ls2), origSet2 = ls2Proto.setItem;
    ls2Proto.setItem = function (k, v) {
      if (this === ls2 && /ecdsa|idb|jwk/i.test(String(k))) leakedCalls.push(String(k));
      return origSet2.call(this, k, v);
    };
    await K2.ensure();
    ok("IndexedDB path: ensure() opens the database and stores the key",
      fake.log.open > 0 && fake.log.put > 0, JSON.stringify(fake.log));
    const leaked = Object.keys(w2.localStorage).filter((k) => /ecdsa|idb|jwk/i.test(k));
    ok("IndexedDB path: no key material is written to localStorage",
      leaked.length === 0 && leakedCalls.length === 0, leaked.concat(leakedCalls).join(","));
    const sig2 = await K2.sign(A2);
    ok("IndexedDB path: sign() returns a non-empty signature string", typeof sig2 === "string" && sig2.length > 0);
    ok("IndexedDB path: a signed ticket verifies", (await K2.verify(A2, sig2)) === true);

    // third window with the same database must reload the stored key pair, not make a new key
    const putsBeforeReload = fake.log.put;
    const dom3 = boot({}, (w3) => { w3.indexedDB = fake.indexedDB; });
    await new Promise((r) => setTimeout(r, 1500));
    const w3 = dom3.window, K3 = w3.gmTicketKey;
    const kp3 = await K3.ensure();
    ok("IndexedDB path: a new window loads the stored key pair", !!(kp3 && kp3.privateKey));
    ok("IndexedDB path: the stored pair was read instead of stored again",
      fake.log.get > 0 && fake.log.put === putsBeforeReload,
      JSON.stringify(fake.log) + " putsBefore=" + putsBeforeReload);
    ok("IndexedDB path: a ticket signed in the previous window verifies after reload",
      (await K3.verify(A2, sig2)) === true);
  } catch (err) {
    F++; e.push("exception: " + (err && err.stack ? err.stack.split("\n").slice(0, 3).join(" | ") : err));
  }
  console.log("test370 ticket device key: " + P + " passed, " + F + " failed");
  e.forEach((m) => console.log("  FAIL: " + m));
  process.exit(F ? 1 : 0);
}, 1500);
