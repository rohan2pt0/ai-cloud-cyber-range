/* SXSeal: the estate's ONE crypto helper (reuse-first; queue app-lock (b); threat models lifeos-vault, kit-lock, kit-backup).
   The Life OS sealed store (vault.js) and every kit app (kit/core.js: its lock and its backup file) seal and open with these
   functions and keep no private copy. AES-GCM with a fresh random 12-byte IV for every seal; keys come from the device
   authenticator's PRF output (HKDF-SHA-256) or from a code or phrase (PBKDF2-SHA-256, 310,000 rounds, a random salt). No key
   is ever written in plain text by this file: callers keep only wrapped keys and salts. Without WebCrypto (a page opened over
   plain http, an old browser) ok() is false and every seal refuses with a plain-words reason; nothing is written readable.
   build.js places this file before vault.js in the Life OS head; oskit.py builds it in with the other shared scripts. */
(function () {
  if (window.SXSeal) return;
  var C = window.crypto, SUB = C && C.subtle, ENC = new TextEncoder(), DEC = new TextDecoder();
  var NO = "this browser cannot encrypt here (open the app over https, or update the browser)";
  var ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";     // 32 symbols, none that read alike (I/1, O/0): 5 bits each, no bias
  function need() { if (!SUB) throw new Error(NO); }
  function b64(u) { u = new Uint8Array(u); var s = ""; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(t) { var s = atob(String(t)), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function rnd(n) { var a = new Uint8Array(n); C.getRandomValues(a); return a; }
  function alg(iv, aad) { var a = { name: "AES-GCM", iv: iv }; if (aad) a.additionalData = ENC.encode(aad); return a; }
  // seal: tag + base64(iv || ciphertext). aad (optional) binds a name, so a value moved to another name fails to open.
  function seal(key, text, tag, aad) {
    return Promise.resolve().then(function () {
      need(); var iv = rnd(12);
      return SUB.encrypt(alg(iv, aad), key, ENC.encode(text)).then(function (ct) {
        var o = new Uint8Array(12 + ct.byteLength); o.set(iv); o.set(new Uint8Array(ct), 12); return (tag || "") + b64(o); });
    });
  }
  function unseal(key, c, tag, aad) {
    return Promise.resolve().then(function () {
      need(); var u = unb64(String(c).slice((tag || "").length));
      return SUB.decrypt(alg(u.slice(0, 12), aad), key, u.slice(12)).then(function (p) { return DEC.decode(p); });
    });
  }
  function aesKey(raw, extractable) { need(); return SUB.importKey("raw", raw, "AES-GCM", !!extractable, ["encrypt", "decrypt"]); }
  function kekPrf(prf, salt, info) {
    return Promise.resolve().then(function () { need(); return SUB.importKey("raw", new Uint8Array(prf), "HKDF", false, ["deriveKey"]); }).then(function (k) {
      return SUB.deriveKey({ name: "HKDF", hash: "SHA-256", salt: salt, info: ENC.encode(info) }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); });
  }
  // The caller normalises the text first (case, dashes): each app keeps the phrase alphabet it has always shown.
  function kekPass(text, salt) {
    return Promise.resolve().then(function () { need(); return SUB.importKey("raw", ENC.encode(String(text)), "PBKDF2", false, ["deriveKey"]); }).then(function (k) {
      return SUB.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: 310000 }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); });
  }
  function norm(p) { return String(p || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  // A phrase made on the device: n symbols in groups of four (20 symbols = 100 bits).
  function phrase(n) { n = n || 20; var r = rnd(n), t = ""; for (var i = 0; i < n; i++) t += ABC[r[i] % 32] + (i % 4 === 3 && i < n - 1 ? "-" : ""); return t; }
  // A file that leaves the device (a backup): one JSON envelope, the whole content sealed under a key from the phrase.
  // meta (kind, app) stays readable so a wrong file is named plainly, and is bound as additional data so it cannot be swapped.
  var FALG = "AES-256-GCM, key PBKDF2-SHA256 x310000";
  function head(meta) { var m = meta || {}; return JSON.stringify({ kind: m.kind || "", app: m.app || "" }); }
  function sealFile(obj, pass, meta) {
    return Promise.resolve().then(function () {
      need(); var salt = rnd(16), iv = rnd(12), m = meta || {};
      return kekPass(norm(pass), salt).then(function (key) { return SUB.encrypt(alg(iv, head(m)), key, ENC.encode(JSON.stringify(obj))); }).then(function (ct) {
        return JSON.stringify({ v: 1, kind: m.kind || "", app: m.app || "", alg: FALG, salt: b64(salt), iv: b64(iv), ct: b64(ct) }); });
    });
  }
  function isFile(env) { return !!(env && typeof env === "object" && env.v === 1 && typeof env.salt === "string" && typeof env.iv === "string" && typeof env.ct === "string"); }
  // Resolves to the content; rejects when the phrase is wrong or the file was changed (AES-GCM authenticates all of it).
  function openFile(env, pass) {
    return Promise.resolve().then(function () {
      need(); if (!isFile(env)) throw new Error("not a sealed file");
      return kekPass(norm(pass), unb64(env.salt)).then(function (key) { return SUB.decrypt(alg(unb64(env.iv), head(env)), key, unb64(env.ct)); })
        .then(function (p) { return JSON.parse(DEC.decode(p)); });
    });
  }
  window.SXSeal = { ok: function () { return !!SUB; }, NO: NO, b64: b64, unb64: unb64, rnd: rnd, seal: seal, unseal: unseal, aesKey: aesKey,
    kekPrf: kekPrf, kekPass: kekPass, norm: norm, phrase: phrase, sealFile: sealFile, openFile: openFile, isFile: isFile };
})();
