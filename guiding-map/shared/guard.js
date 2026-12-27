/* The guard (owner 2026-12-27: "Aw, Snap!" on All apps). When the browser itself kills a page, no code of ours can run: so each page says
   it is open while a person looks at it and says goodbye when it closes or is put away. A page that never said goodbye was killed. The next
   page notes it (which page, after how long; on this device only) and opens gentler for 14 days: no glass blur, no motion without end
   (.sx-gentle in lux.css). A sure sign, the same tab again, is enough once; an old one (an empty battery looks the same) must come twice. */
(function () {
  "use strict";
  if (window.SXGuard) return;
  var OPEN = "sx-open-v1", LOG = "sx-stopped-v1", BEAT = 10000, DAY = 864e5, id = "", timer = 0, born = Date.now();
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no room or no storage: the page works without the guard */ } }
  try { id = sessionStorage.getItem("sx-tab") || ""; if (!id) { id = born.toString(36) + Math.random().toString(36).slice(2, 7); sessionStorage.setItem("sx-tab", id); } } catch (e) { id = "one"; }
  function list() { var l = read(LOG, []); return Array.isArray(l) ? l.filter(function (x) { return x && x.at > 0 && born - x.at < 30 * DAY; }) : []; }
  var open = read(OPEN, {}), log = list(), found = false;
  Object.keys(open).forEach(function (k) {
    var o = open[k] || {}, same = k === id;
    if (!same && born - (o.beat || 0) < 4 * BEAT) return;                    // another tab, alive and well
    delete open[k]; found = true;
    if (o.beat > 0) log.push({ at: o.beat, page: String(o.page || "").slice(0, 60), after: Math.max(0, Math.round((o.beat - o.from) / 1000)), sure: same });
  });
  if (found) { log = log.slice(-10); write(LOG, log); write(OPEN, open); }
  var late = log.filter(function (x) { return born - x.at < 14 * DAY; }), gentle = late.some(function (x) { return x.sure; }) || late.length > 1;
  if (gentle) document.documentElement.classList.add("sx-gentle");
  function here() { var o = read(OPEN, {}); o[id] = { page: location.pathname, from: born, beat: Date.now() }; write(OPEN, o); }
  function gone() { clearInterval(timer); timer = 0; var o = read(OPEN, {}); if (o[id]) { delete o[id]; write(OPEN, o); } }
  // It notes itself at once, so a crash while loading is seen; it ticks only once the page has really been drawn on a screen, and while it is shown.
  function drawn() { try { return !window.performance || !!performance.getEntriesByType && performance.getEntriesByType("paint").length > 0; } catch (e) { return true; } }
  function look() { if (document.visibilityState === "hidden") return gone(); here(); if (!timer && drawn()) timer = setInterval(here, BEAT); }
  document.addEventListener("visibilitychange", look); addEventListener("pagehide", gone); addEventListener("pageshow", look); look();
  try { if (window.PerformanceObserver) new PerformanceObserver(function () { if (!timer) look(); }).observe({ type: "paint", buffered: true }); } catch (e) { /* the next look starts it */ }
  window.SXGuard = { gentle: gentle, stopped: function () { return list().slice(); } };
})();
