/* The Life OS sealed store (queue app-lock, slice 3; threat model "lifeos-vault"; owner 2026-11-11 and 2026-12-09).
   build.js puts this file FIRST in the page, before any other script, because the app reads its whole state when it starts.
   With the privacy lock on and the store sealed, every Life OS value in localStorage is AES-GCM ciphertext under a random
   256-bit data key, its storage name bound as additional data (a swapped value fails like an edited one). The data key is
   never stored: only wrapped by a key from the device authenticator's PRF output (HKDF) and by a key from the recovery code
   (PBKDF2, 310,000 rounds, its own salt; never the lock's stored hash). The same design as the kit's lock (kit/core.js).
   Locked: sealed values read as missing, and every write or removal stays in this page's memory and is never saved, so an
   app that starts empty behind the lock can never overwrite the person's data (lv-e1). Unlock opens every value into memory
   and hands them, with the data key, to one fresh start of the page through the tab's own name, cleared by this script
   before anything else runs (lv-i2, accepted). Open: reads come from memory, writes are sealed on their way to storage.
   Locking starts the page afresh, so the opened values leave memory (lv-i3). The lock's own record and the kit apps' keys
   stay as they are. This is the Life OS's one crypto helper: the lock module uses GMVault, never a copy. */
(function () {
  if (window.GMVault) return;
  var LS = null; try { LS = window.localStorage; } catch (e) { return; }
  if (!LS || !window.Storage) return;
  var P = Storage.prototype, LEN = Object.getOwnPropertyDescriptor(P, "length");
  var raw = { get: P.getItem, set: P.setItem, rem: P.removeItem, key: P.key, clear: P.clear, len: LEN && LEN.get };
  var REC = "gm_vault", TAG = "gmv1:", HAND = "gmvault1:", INFO = "securax-lifeos-vault-v1";
  var OUTSIDE = /^(gm_lock|gm_vault|osk:)/;   // the lock's record and scene, this record, the kit apps: never sealed here
  var SUB = window.crypto && window.crypto.subtle, ENC = new TextEncoder(), DEC = new TextDecoder();
  function rget(k) { return raw.get.call(LS, k); }
  function rset(k, v) { raw.set.call(LS, k, v); }
  function rrem(k) { raw.rem.call(LS, k); }
  function rkeys() { var n = raw.len ? raw.len.call(LS) : 0, out = []; for (var i = 0; i < n; i++) { var k = raw.key.call(LS, i); if (k !== null) out.push(k); } return out; }
  function b64(u) { var s = ""; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function unb64(t) { var s = atob(String(t)), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function rnd(n) { var a = new Uint8Array(n); window.crypto.getRandomValues(a); return a; }
  function seal(key, text, aad) {
    var iv = rnd(12);
    return SUB.encrypt({ name: "AES-GCM", iv: iv, additionalData: ENC.encode(aad) }, key, ENC.encode(text)).then(function (ct) {
      var o = new Uint8Array(12 + ct.byteLength); o.set(iv); o.set(new Uint8Array(ct), 12); return TAG + b64(o); });
  }
  function unseal(key, c, aad) {
    var u = unb64(c.slice(TAG.length));
    return SUB.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: ENC.encode(aad) }, key, u.slice(12)).then(function (p) { return DEC.decode(p); });
  }
  function aesKey(rawKey) { return SUB.importKey("raw", rawKey, "AES-GCM", false, ["encrypt", "decrypt"]); }
  function kekPrf(prf, salt) {
    return SUB.importKey("raw", new Uint8Array(prf), "HKDF", false, ["deriveKey"]).then(function (k) {
      return SUB.deriveKey({ name: "HKDF", hash: "SHA-256", salt: salt, info: ENC.encode(INFO) }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); });
  }
  function norm(c) { return String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function kekCode(code, salt) {
    return SUB.importKey("raw", ENC.encode(norm(code)), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return SUB.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: 310000 }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); });
  }
  function wrap(kek, dkRaw) { return seal(kek, b64(dkRaw), "gm_vault:dk"); }
  function unwrap(kek, w) { return unseal(kek, w, "gm_vault:dk").then(unb64); }
  // A record is real only if the recovery code can open it; a damaged one reads as "not sealed" and nothing is overwritten
  // by this layer (the lock still offers the code: lv-d1).
  function rec() {
    try { var r = JSON.parse(rget(REC) || "null"); return r && r.v === 1 && typeof r.csalt === "string" && typeof r.cw === "string" ? r : null; } catch (e) { return null; }
  }
  function ours(k) { return typeof k === "string" && !OUTSIDE.test(k); }

  var mode = "plain", MEM = null, DKRAW = null, DK = null, WQ = Promise.resolve(), VER = {};
  var R0 = rec();
  if (R0) {
    mode = "locked"; MEM = {};
    var hand = null; try { hand = typeof window.name === "string" && window.name.indexOf(HAND) === 0 ? window.name : null; } catch (e) {}
    if (hand) {
      try { window.name = ""; } catch (e) {}
      try { var h = JSON.parse(hand.slice(HAND.length)); if (h && h.d && h.k) { MEM = h.d; DKRAW = unb64(h.k); DK = aesKey(DKRAW); mode = "open"; } } catch (e) { MEM = {}; }
    }
  }
  function later(k, v) {
    var n = VER[k] = (VER[k] || 0) + 1;
    WQ = WQ.then(function () { return DK; }).then(function (key) { return seal(key, v, k); }).then(function (c) {
      if (VER[k] === n && mode === "open") { try { rset(k, c); } catch (e) {} }
    }).catch(function () {});
  }
  function visible() {
    var out = rkeys().filter(function (k) { return !ours(k); });
    Object.keys(MEM || {}).forEach(function (k) { out.push(k); });
    return out;
  }
  function on(self) { return self === LS && mode !== "plain"; }
  P.getItem = function (k) { k = String(k); if (!on(this) || !ours(k)) return raw.get.call(this, k); return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : null; };
  P.setItem = function (k, v) { k = String(k); if (!on(this) || !ours(k)) return raw.set.call(this, k, v); v = String(v); MEM[k] = v; if (mode === "open") later(k, v); };
  P.removeItem = function (k) { k = String(k); if (!on(this) || !ours(k)) return raw.rem.call(this, k); delete MEM[k]; if (mode === "open") { VER[k] = (VER[k] || 0) + 1; try { rrem(k); } catch (e) {} } };
  P.key = function (i) { if (!on(this)) return raw.key.call(this, i); var v = visible(); return i >= 0 && i < v.length ? v[i] : null; };
  P.clear = function () { if (!on(this)) return raw.clear.call(this); var wasOpen = mode === "open"; MEM = {}; if (wasOpen) { raw.clear.call(this); mode = "plain"; MEM = null; DK = null; DKRAW = null; } };
  if (LEN) Object.defineProperty(P, "length", { configurable: true, enumerable: LEN.enumerable, get: function () { return on(this) ? visible().length : raw.len.call(this); } });

  // Open every value: each sealed one is decrypted with its own name; a plain leftover (a half-finished seal) is kept and
  // sealed on its next write; a value that fails (edited, swapped) reads as missing (lv-t1).
  function openAll(dkRaw) {
    return aesKey(dkRaw).then(function (key) {
      var out = {}, ks = rkeys().filter(ours);
      return Promise.all(ks.map(function (k) {
        var s = rget(k); if (s === null) return null;
        if (s.indexOf(TAG) !== 0) { out[k] = s; return null; }
        return unseal(key, s, k).then(function (t) { out[k] = t; }, function () {});
      })).then(function () { return out; });
    });
  }
  function handOff(dkRaw) {
    return openAll(dkRaw).then(function (d) {
      try { window.name = HAND + JSON.stringify({ d: d, k: b64(dkRaw) }); } catch (e) { return false; }
      api._reload(); return true;
    });
  }
  var api = window.GMVault = {
    state: function () { return mode; },                       // "plain" | "locked" | "open"
    sealed: function () { return !!rec(); },
    hasPrf: function () { var r = rec(); return !!(r && r.pw && r.psalt); },
    prfSalt: function () { var r = rec(); return r && r.psalt ? unb64(r.psalt) : null; },
    _reload: function () { try { window.location.reload(); } catch (e) {} },
    flush: function () { return WQ; },
    // Unlock with the authenticator's PRF output or the recovery code: a wrong one opens nothing (resolves false).
    openPrf: function (prf) {
      var r = rec(); if (!r || !r.pw || !prf) return Promise.resolve(false);
      return kekPrf(prf, unb64(r.psalt)).then(function (k) { return unwrap(k, r.pw); }).then(handOff, function () { return false; });
    },
    openCode: function (code) {
      var r = rec(); if (!r) return Promise.resolve(false);
      return kekCode(code, unb64(r.csalt)).then(function (k) { return unwrap(k, r.cw); }).then(handOff, function () { return false; });
    },
    // Seal what is stored now (plain, or the lock just turned on): the record goes first, so a page closed half-way leaves
    // plain leftovers that the next unlock still opens, never a value no key can read.
    seal: function (code, prf, psalt) {
      if (mode !== "plain" || !SUB) return Promise.resolve(false);
      var dkRaw = rnd(32), csalt = rnd(16), r = { v: 1, csalt: b64(csalt), at: Date.now() };
      return kekCode(code, csalt).then(function (k) { return wrap(k, dkRaw); }).then(function (cw) {
        r.cw = cw;
        if (!prf || !psalt) return null;
        return kekPrf(prf, psalt).then(function (k) { return wrap(k, dkRaw); }).then(function (pw) { r.pw = pw; r.psalt = b64(psalt); });
      }).then(function () {
        var d = {}; rkeys().filter(ours).forEach(function (k) { d[k] = rget(k); });
        rset(REC, JSON.stringify(r));
        MEM = d; DKRAW = dkRaw; DK = aesKey(dkRaw); mode = "open";
        Object.keys(d).forEach(function (k) { later(k, d[k]); });
        return WQ.then(function () { return true; });
      });
    },
    // Undo: every value written back plain, then the record goes. Only while open.
    unseal: function () {
      if (mode !== "open") return Promise.resolve(false);
      return WQ.then(function () {
        var d = MEM; mode = "plain"; MEM = null; DK = null; DKRAW = null;
        Object.keys(d).forEach(function (k) { try { rset(k, d[k]); } catch (e) {} });
        rrem(REC); return true;
      });
    },
    // A new recovery code (gmLockNewCode): the data key is wrapped again under it, so the new code opens the store.
    rewrapCode: function (code) {
      var r = rec(); if (mode !== "open" || !r || !DKRAW) return Promise.resolve(false);
      var csalt = rnd(16);
      return kekCode(code, csalt).then(function (k) { return wrap(k, DKRAW); }).then(function (cw) { r.csalt = b64(csalt); r.cw = cw; rset(REC, JSON.stringify(r)); return true; });
    },
    // Lock: pending writes land, then the page starts afresh with nothing opened in memory.
    lock: function () { if (mode !== "open") return Promise.resolve(false); return WQ.then(function () { try { window.name = ""; } catch (e) {} api._reload(); return true; }); }
  };
})();
