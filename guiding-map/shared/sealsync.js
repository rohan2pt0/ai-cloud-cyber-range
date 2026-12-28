/* SXSealSync: sync the machine in the middle cannot read (threat model `sealed-sync`). The person's devices share one family code; the
   machine never sees it. From the code come two keys: one seals each entry (its name and its value together), one hides its name. What the
   machine holds is a list of meaningless names, sealed values and times, and it can still keep the newer of two.
   The number that must never repeat (the IV) is worked out from the entry itself, so the same entry always gives the same sealed text: two
   devices that agree send the same thing, and nothing is learned but "this has not changed". The time is bound in: an old value cannot be
   shown as a new one. Built into the Life OS and every kit app from this one file; the ciphers are SXSeal's own (AES-256-GCM, HKDF, HMAC). */
(function () {
  "use strict";
  if (window.SXSealSync) return;
  var STORE = "gm_sync_family", ENC = new TextEncoder(), DEC = new TextDecoder(), kept = {}, SUB = window.crypto && crypto.subtle;
  var ABC = /^[A-HJ-NP-Z2-9]{28}$/;                                   // 28 symbols of 32: 140 bits, made on a device and never chosen by a person
  var L = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function add(a, b, way) { var o = ""; for (var i = 0; i < 28; i++) o += L[(L.indexOf(a[i]) + way * L.indexOf(b[i]) + 32) % 32]; return o; }
  function dash(p) { return norm(p).replace(/(.{4})(?=.)/g, "$1-"); }
  function norm(p) { return String(p || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function read() { try { var v = JSON.parse(localStorage.getItem(STORE)); return v && ABC.test(norm(v.p)) ? v : null; } catch (e) { return null; } }
  function url64(u) { return SXSeal.b64(u).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function keys(code) {
    var p = norm(code); if (kept[p]) return kept[p];
    if (!SUB || !window.SXSeal) return Promise.reject(new Error("this browser cannot encrypt here"));
    kept[p] = SUB.importKey("raw", ENC.encode(p), "HKDF", false, ["deriveKey"]).then(function (k) {
      function one(info, alg, use) { return SUB.deriveKey({ name: "HKDF", hash: "SHA-256", salt: ENC.encode("securax-sync-v1"), info: ENC.encode(info) }, k, alg, false, use); }
      return Promise.all([one("entries", { name: "AES-GCM", length: 256 }, ["encrypt", "decrypt"]), one("names", { name: "HMAC", hash: "SHA-256", length: 256 }, ["sign"])]);
    }).then(function (r) { return { box: r[0], mac: r[1] }; });
    kept[p].catch(function () { delete kept[p]; });
    return kept[p];
  }
  function mac(k, text) { return SUB.sign("HMAC", k.mac, ENC.encode(text)).then(function (b) { return new Uint8Array(b); }); }
  function hide(k, name) { return mac(k, "name\u0000" + name).then(function (b) { return "sx1." + url64(b).slice(0, 22); }); }
  function shut(k, name, value, ts) {
    return Promise.all([hide(k, name), mac(k, "iv\u0000" + JSON.stringify([name, value, ts]))]).then(function (r) {
      var iv = r[1].slice(0, 12);
      return SUB.encrypt({ name: "AES-GCM", iv: iv, additionalData: ENC.encode(r[0] + "|" + ts) }, k.box, ENC.encode(JSON.stringify([name, value]))).then(function (ct) {
        var o = new Uint8Array(12 + ct.byteLength); o.set(iv); o.set(new Uint8Array(ct), 12); return [r[0], "sx1:" + SXSeal.b64(o), ts]; });
    });
  }
  // {name: value}, {name: time}  ->  the same, sealed
  function seal(code, map, times) {
    return keys(code).then(function (k) { return Promise.all(Object.keys(map).map(function (n) { return shut(k, n, String(map[n]), +times[n] || 1); })); }).then(function (l) {
      var o = { payload: {}, meta: {} }; l.forEach(function (x) { o.payload[x[0]] = x[1]; o.meta[x[0]] = x[2]; }); return o; });
  }
  // The way back. An entry that does not open, or stands under a name that is not its own, is left out and counted: the machine cannot slip one in.
  function open(code, map, times) {
    var o = { payload: {}, meta: {}, bad: 0, plain: {} };
    return keys(code).then(function (k) {
      return Promise.all(Object.keys(map || {}).map(function (h) {
        var c = String(map[h]), ts = +(times || {})[h] || 0;
        if (!/^sx1\./.test(h) || c.slice(0, 4) !== "sx1:") { o.plain[h] = map[h]; return null; }
        return Promise.resolve().then(function () { var u = SXSeal.unb64(c.slice(4)); return SUB.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: ENC.encode(h + "|" + ts) }, k.box, u.slice(12)); })
          .then(function (p) { var e = JSON.parse(DEC.decode(p)); return hide(k, e[0]).then(function (again) { if (again !== h) throw 0; o.payload[e[0]] = e[1]; o.meta[e[0]] = ts; }); })
          .catch(function () { o.bad++; });
      }));
    }).then(function () { return o; });
  }
  window.SXSealSync = {
    ok: function () { return !!(SUB && window.SXSeal); }, store: STORE, norm: norm, valid: function (p) { return ABC.test(norm(p)); },
    // on: sealed. go: about to be, and not before the machine has said yes. Neither: turned off, and the code kept so that it still opens an older copy.
    code: function () { var v = read(); return v && (v.on || v.go !== 0) ? v.p : ""; }, on: function () { var v = read(); return !!(v && v.on); }, saved: function () { var v = read(); return v ? v.p : ""; },
    keep: function (p, on) { var v = read() || {}; localStorage.setItem(STORE, JSON.stringify({ p: dash(p), on: on ? 1 : 0, go: on ? 0 : 1, t: v.t || 0, mine: v.mine || 0 })); },
    turn: function (t) { var v = read(); if (!v) return 0; if (t && t !== v.t) { v.t = t; localStorage.setItem(STORE, JSON.stringify(v)); } return v.t || 0; },
    first: function (m) { var v = read(); if (v && m) { v.mine = 1; localStorage.setItem(STORE, JSON.stringify(v)); } return !!(v && v.mine); },   // this device did the sealing: it is no second way in
    off: function (t) { var v = read(); if (v) { v.on = v.go = v.mine = 0; v.t = t || v.t; localStorage.setItem(STORE, JSON.stringify(v)); } },
    // Turning it off on one device tells the others with a word only the family code can write: the machine cannot talk a device out of sealing.
    note: function (t) { var v = read(); return v ? keys(v.p).then(function (k) { return mac(k, "off\u0000" + t); }).then(function (b) { return t + "|" + url64(b); }) : Promise.resolve(""); },
    // A trusted person's piece: the code is the sum of two random halves. Either one alone says nothing at all about it.
    split: function (code) { var a = SXSeal.phrase(28), n = norm(code); return { person: dash(a), machine: add(n, norm(a), -1) }; },
    pieceOf: function (code, machine) { return ABC.test(norm(machine)) ? dash(add(norm(code), norm(machine), -1)) : ""; },
    join: function (person, machine) { return dash(add(norm(person), norm(machine), 1)); },
    make: function () { return SXSeal.phrase(28); }, seal: seal, open: open
  };
})();
