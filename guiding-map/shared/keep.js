/* SecuRAX storage guard (the amoeba principle, owner 2026-12-26: "bare minimum, vital functionality must work despite the issues").
   Runs before anything else in the page, because everything else assumes there is somewhere to write.

   1. No storage at all (the browser blocks it for this site): the app used to be a blank page. It now runs on a copy in memory, and says so.
   2. Storage full: what can be made again goes first, in the order of SPARE; the person's own entry is saved in the space. Only when that is
      not enough does the app say "not saved" (ops.js), and with the app lock on it says it too, where it used to stay silent.
   3. Storage kept: once there is a life in it, the browser is asked not to clear it.
   4. Sizing: how full, how fast it grows, and when it would run out, in SXKeep.view(), from one reading a week.
   Nothing here deletes a person's own entry. Held by tests/test_keep.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXKeep) return;
  var K = window.SXKeep = { blocked: false };
  // Made again by itself, or a second copy: safe to lose, the largest and least useful first.
  K.SPARE = ["gm_undo", "gm_undo_kept", "gm_estate_feed", "gm_on_cache", "gm_ms_cache", "gm_sync_base"];

  function Memory() {   // the same shape as localStorage, for this visit only
    var m = {}, has = function (k) { return Object.prototype.hasOwnProperty.call(m, k); };
    var api = { getItem: function (k) { k = String(k); return has(k) ? m[k] : null; }, setItem: function (k, v) { m[String(k)] = String(v); }, removeItem: function (k) { delete m[String(k)]; }, clear: function () { m = {}; }, key: function (i) { var a = Object.keys(m); return i >= 0 && i < a.length ? a[i] : null; } };
    return new Proxy(api, {
      get: function (t, k) { return k === "length" ? Object.keys(m).length : Object.prototype.hasOwnProperty.call(t, k) ? t[k] : has(k) ? m[k] : undefined; },
      set: function (t, k, v) { m[String(k)] = String(v); return true; }, deleteProperty: function (t, k) { delete m[k]; return true; },
      has: function (t, k) { return k in t || has(k); }, ownKeys: function () { return Object.keys(m); },
      getOwnPropertyDescriptor: function (t, k) { return has(k) ? { value: m[k], writable: true, enumerable: true, configurable: true } : undefined; } });
  }
  function dead(name) { try { return !window[name]; } catch (e) { return true; } }
  ["localStorage", "sessionStorage"].forEach(function (n) {
    if (!dead(n)) return; if (n === "localStorage") K.blocked = true;
    try { Object.defineProperty(window, n, { configurable: true, value: Memory() }); } catch (e) {}
  });

  // A copy in memory in place of the real store, asked for by the example life (shared/demo.js): what is on the device is not read and not touched.
  K.memory = function () { ["localStorage", "sessionStorage"].forEach(function (n) { Object.defineProperty(window, n, { configurable: true, value: Memory() }); }); };

  if (typeof location !== "undefined" && /[?&]demo(=|&|$)/.test(location.search)) { K.memory(); K.demo = true; }

  K.isFull = function (e) { return !!e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014); };
  // Try; if there is no room, let go of one spare thing at a time and try again. Throws only when nothing spare is left.
  K.put = function (set, remove, has, k, v) {
    try { return set(k, v); } catch (e) {
      if (!K.isFull(e)) throw e; var err = e;
      for (var i = 0; i < K.SPARE.length; i++) { var s = K.SPARE[i]; if (s === k || !has(s)) continue; remove(s); K.freed = (K.freed || 0) + 1; try { return set(k, v); } catch (x) { err = x; } }
      throw err;
    }
  };

  // Asked once a visit, and only when there is something to protect. Firefox shows a question for this, so there only in the installed app.
  K.protect = function () {
    try { var st = navigator.storage; if (K.asked || K.blocked || !st || !st.persist) return Promise.resolve(false); K.asked = true;
      var own = !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches); if (/Firefox\//.test(navigator.userAgent) && !own) return Promise.resolve(false);
      return st.persisted().then(function (p) { return p || st.persist(); }).catch(function () { return false; }); } catch (e) { return Promise.resolve(false); }
  };

  // ── Sizing. Browsers count letters, about five million; Safari keeps two bytes for each, so about half as many. ──
  K.limit = function (ua) { ua = ua || ""; return /Safari\//.test(ua) && !/Chrome|Chromium|Android/.test(ua) || /iPhone|iPad/.test(ua) ? 2600000 : 5200000; };
  // points: [{d: day number, n: letters}] → what is used, and in how many days it is full. The middle slope, so one odd week cannot fool it. Pure.
  K.forecast = function (points, used, limit) {
    var s = []; points.forEach(function (a, i) { points.slice(i + 1).forEach(function (b) { if (b.d - a.d >= 7) s.push((b.n - a.n) / (b.d - a.d)); }); }); s.sort(function (x, y) { return x - y; });
    var per = points.length >= 4 && s.length ? s[s.length >> 1] : null, days = per !== null && per > 0 ? Math.max(0, Math.floor((limit - used) / per)) : null;
    return { used: used, limit: limit, pct: Math.min(100, Math.round(used / limit * 100)), perDay: per, days: days, learning: per === null, level: used / limit > 0.9 || (days !== null && days < 30) ? "act" : used / limit > 0.7 || (days !== null && days < 120) ? "soon" : "fine" };
  };
  K.view = function (now) {
    var n = 0, ls = window.localStorage, d = Math.floor((now || Date.now()) / 864e5), h = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (K.SPARE.indexOf(k) < 0) n += k.length + (ls.getItem(k) || "").length; }
    try { h = JSON.parse(ls.getItem("gm_private_size")); } catch (e) {} if (!Array.isArray(h)) h = []; h = h.filter(function (x) { return x && x.d >= 0 && x.n >= 0 && x.d <= d; });
    if (!h.length || d - h[h.length - 1].d >= 7) { h = h.concat([{ d: d, n: n }]).slice(-26); try { ls.setItem("gm_private_size", JSON.stringify(h)); } catch (e) {} }
    return K.forecast(h, n, K.limit(navigator.userAgent));
  };

  // Said once, at the top, and it can be closed. Built by hand: at this moment nothing else may be working.
  if (K.blocked && typeof document !== "undefined") {
    var tell = function () {
      if (document.getElementById("sxKeepBar") || !document.body) return; var b = document.createElement("div"), t = document.createElement("span"), x = document.createElement("button"); b.id = "sxKeepBar"; b.setAttribute("role", "alert");
      b.style.cssText = "position:relative;z-index:9997;display:flex;gap:12px;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:#5c3b00;color:#fff;font-size:16px;line-height:1.4";
      t.textContent = "This browser is not letting the app save. You can look around, but what you enter will be gone when you close it. Allow site data for this page, then open it again."; t.style.flex = "1"; x.type = "button"; x.textContent = "Close"; x.style.cssText = "min-height:44px;min-width:64px;border:0;border-radius:22px;background:#fff;color:#3a2500;font:inherit;font-weight:600"; x.addEventListener("click", function () { b.remove(); });
      b.appendChild(t); b.appendChild(x); document.body.insertBefore(b, document.body.firstChild);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tell); else tell();
  }
})();
