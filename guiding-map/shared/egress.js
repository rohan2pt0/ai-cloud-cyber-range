/* SXEgress: where this page may send anything at all (threat model `egress`, 2026-12-28). The published policy has to allow every address,
   because nobody knows beforehand where a person keeps their own machine. The device does know. So once there is a life here to protect, a
   second, narrower policy is laid over the first, and the browser itself refuses everything else: a stray or hostile script finds no way out.
   Allowed: the page's own address, this computer, the person's own machines, and only those outside services they switched on themselves.
   Sealed mode (gm_sealed) allows no outside service at all. It cannot stop a person from opening a link, or a hostile phone from looking on. */
(function () {
  "use strict";
  if (window.SXEgress) return;
  var P = "http:" + "//";   // this computer only; the kit editions carry no plain web address, and a test holds them to it
  var HERE = ["'self'", P + "localhost:*", P + "127.0.0.1:*", P + "*.localhost:*", "https://*.localhost", "ws://localhost:*", "ws://127.0.0.1:*", "ws://*.localhost:*", "wss://*.localhost"];
  if (location.protocol === "http:" && location.hostname) HERE.push(P + location.hostname + ":*");      // the same machine's other doors, on a plain home address
  var OUT = {   // each outside service, and when it may be asked
    weather: ["https://api.open-meteo.com"], work: ["https://boards-api.greenhouse.io", "https://api.lever.co", "https://api.ashbyhq.com"],
    onedrive: ["https://graph.microsoft.com", "https://login.microsoftonline.com", "https://*.sharepoint.com", "https://*.1drv.com"]
  };
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function get(k) { try { return JSON.parse(raw(k)); } catch (e) { return null; } }
  function own(u) {   // one address of the person's own, and its live line
    try { var a = new URL(String(u)); return /^https?:$/.test(a.protocol) && !/['"\s;,*]/.test(a.host) ? [a.origin, (a.protocol === "https:" ? "wss://" : "ws://") + a.host] : []; } catch (e) { return []; }
  }
  function blank() { return raw("sovP") === null && raw("gm_sync_cfg") === null; }   // a new device: nothing to protect yet, and it may still be told of any machine
  function allowed() {
    var w = get("gm_wind"), s = get("gm_sync_cfg") || {}, p = get("gm_push_cfg") || {}, door = get("gm_front_door"), doors = get("securax-door-v1"), list = HERE.slice();
    var kits = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^osk:[^~]*~sync$/.test(k)) kits.push((get(k) || {}).url); } } catch (e) { /* none */ }   // a kit app (Vantage) with a pairing of its own
    [s.url, get("gm_ask_gw"), p.url, door].concat(kits, Array.isArray(doors) ? doors.map(function (d) { return d && (d.url || d.u || d); }) : []).forEach(function (u) { if (u && typeof u === "string") list = list.concat(own(u)); });
    if (!get("gm_sealed") && !window.SX_OWN_ONLY) {      // a page that needs no outside service names none
      list = list.concat(OUT.work); if (w && w.ok) list = list.concat(OUT.weather);
      if (get("gm_ms_cfg") || get("gm_sync_od")) list = list.concat(OUT.onedrive);
    }
    return list.filter(function (x, i) { return list.indexOf(x) === i; });
  }
  var now = null;
  function shut() {
    if (now || blank() || !document.head) return !!now;
    now = allowed();
    var m = document.createElement("meta"); m.httpEquiv = "Content-Security-Policy"; m.id = "sxEgress"; m.content = "connect-src " + now.join(" "); document.head.appendChild(m);
    // a direct line between browsers is not under that rule, and nothing here uses one
    ["RTCPeerConnection", "webkitRTCPeerConnection", "RTCDataChannel"].forEach(function (k) { try { if (k in window) Object.defineProperty(window, k, { value: undefined, writable: false, configurable: false }); } catch (e) { /* the browser keeps it */ } });
    return true;
  }
  function covers(list, u) { var o = own(u); return !!o.length && (list.indexOf(o[0]) >= 0 || list.indexOf(String(u).replace(/^(wss?:\/\/[^/]+).*/, "$1")) >= 0); }
  // Refused. If the person has just switched that service on, or named a new machine of their own, the page opens anew with it; else it is written down.
  document.addEventListener("securitypolicyviolation", function (e) {
    if (!now || !/^connect-src/.test(e.effectiveDirective || e.violatedDirective || "")) return;
    var u = String(e.blockedURI || "").replace(/^ws/, "http"), k = "sx-egress-" + u, may = allowed().some(function (x) { return now.indexOf(x) < 0 && covers([x.replace(/^ws/, "http")], u); });
    try {
      if (may && !sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); setTimeout(function () { location.reload(); }, 400); return; }
      if (may || covers(OUT.weather.concat(OUT.work, OUT.onedrive), u)) return;            // one of the app's own services, switched off: nothing to report
      var h = new URL(u).host, l = get("gm_blocked_out") || [], last = l[l.length - 1];
      if (last && last.h === h) { last.n++; last.at = Date.now(); } else l.push({ h: h, n: 1, at: Date.now() });
      localStorage.setItem("gm_blocked_out", JSON.stringify(l.slice(-20)));
    } catch (x) { /* no storage: it is refused all the same */ }
  });
  window.SXEgress = { allowed: allowed, shut: shut, now: function () { return now; }, blank: blank };
  shut();
})();
