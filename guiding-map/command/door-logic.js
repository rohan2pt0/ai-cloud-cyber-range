/* The Command Center door: the decisions, with no page in them, so they can be tested on their own (doc 131).
   Which machines are valid, which one to open, and how a list of machines travels to another device in a link. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DoorLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var MAX_NODES = 8, MAX_NAME = 40;

  // The device you are on is reachable by plain http; any other machine must be https (a page opened over https cannot talk to http).
  function thisDevice(host) { return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || /\.localhost$/.test(host); }

  function cleanName(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, MAX_NAME); }

  // An address is where you open the Command Center on that machine. No sign-in details, no query, no fragment: just a place.
  function cleanUrl(s) {
    var u;
    try { u = new URL(String(s).trim()); } catch (e) { return ""; }
    if (u.username || u.password || !u.hostname) return "";
    if (!(u.protocol === "https:" || (u.protocol === "http:" && thisDevice(u.hostname)))) return "";
    return u.origin + u.pathname.replace(/\/+$/, "") + "/";
  }

  function validateNode(n) {
    if (!n || typeof n !== "object") return null;
    var url = cleanUrl(n.url);
    if (!url) return null;
    return { name: cleanName(n.name) || new URL(url).hostname, url: url, role: n.role === "standby" ? "standby" : "primary" };
  }

  function sanitizeList(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (n) {
      var v = validateNode(n);
      if (v && !seen[v.url] && out.length < MAX_NODES) { seen[v.url] = 1; out.push(v); }
    });
    return out;
  }

  // state: { <url>: { up: true|false, ms: number } }. Primaries share the work: the fastest one that answers wins (active-active).
  // A standby is used only when no primary answers (active-passive). Equal speed: the one listed first.
  function pickBest(nodes, state) {
    function best(role) {
      var b = null;
      nodes.forEach(function (n) {
        var s = state[n.url];
        if (n.role !== role || !s || !s.up) return;
        if (!b || s.ms < state[b.url].ms) b = n;
      });
      return b;
    }
    var p = best("primary");
    if (p) return { node: p, tier: "primary" };
    var q = best("standby");
    return q ? { node: q, tier: "standby" } : { node: null, tier: null };
  }

  // One machine you trust may introduce the others, so nobody types an address twice. It may only name machines on ITS OWN private
  // network (the same tailnet name), never an address from outside, so a machine that goes bad cannot send you to a look-alike site.
  function network(url) { var h = new URL(url).hostname, m = /^[a-z0-9-]+\.([a-z0-9-]+\.ts\.net)$/i.exec(h); return m ? m[1].toLowerCase() : ""; }
  function learn(nodes, from, found, removed) {
    var net = network(from.url), off = {};
    (Array.isArray(removed) ? removed : []).forEach(function (u) { off[u] = 1; });
    if (!net) return nodes;
    return sanitizeList(nodes.concat(sanitizeList(found).filter(function (n) { return n.url.indexOf("https:") === 0 && network(n.url) === net && !off[n.url]; })));
  }
  // Where the parts live on a machine: Chat has its own port on the private network, its own name everywhere else.
  // `front`: the person's own front door (shared/way.js). With one, everything but the vault opens there, so no tap needs the private network
  // (owner 2026-12-29). `near`: the machine answered on the private network just now, so the full Chat, which lives only there, opens too.
  function parts(n, front, near) {
    var u = new URL(n.url), hub = /^(beta-)?hub\.(.+)$/i.exec(u.hostname);
    if (front && network(n.url)) return { center: front + "/hub.html", health: front + "/portal/cockpit.html", vault: n.url + "keysafe/", theatre: front + "/theatre/", range: front + "/range/",
      chat: near ? "https://" + u.hostname + ":10000/" : front + "/index.html#ask", ask: !near };
    return { center: n.url + "hub.html", health: n.url + "portal/cockpit.html", vault: n.url + "keysafe/", theatre: network(n.url) ? n.url + "watch/" : "",
             chat: network(n.url) ? "https://" + u.hostname + ":10000/" : hub ? u.protocol + "//" + (hub[1] || "") + "chat." + hub[2] + "/" : "" };
  }

  // The health lines a device remembers: rebuilt from validated parts, so nothing a machine sends is trusted as it came.
  function cleanHealth(x) {
    var h = x && x.h, ok = { red: 1, amber: 1, green: 1, unknown: 1 };
    if (!h || h.v !== 1 || !(h.at > 0) || !ok[h.overall] || !Array.isArray(h.rows)) return null;
    function t(s) { return String(s == null ? "" : s).slice(0, 80); }
    return { name: cleanName(x.name), at: Number(h.at) * 1000, overall: h.overall, say: t(h.say),
             rows: h.rows.slice(0, 8).filter(function (r) { return r && ok[r.status]; }).map(function (r) { return { label: t(r.label), status: r.status, value: t(r.value), action: t(r.action) }; }) };
  }

  function b64uEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64uDecode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // The list as a link fragment, so one tap sets up another device. It carries addresses only: no keys, no passwords.
  function encodeSetup(nodes) {
    return "n=" + b64uEncode(JSON.stringify(sanitizeList(nodes).map(function (n) { return { name: n.name, url: n.url, role: n.role }; })));
  }
  // Anything that does not decode to at least one valid machine is ignored; nothing from a link is ever trusted as-is.
  function parseSetup(hash) {
    var m = /^#?n=([A-Za-z0-9_-]{1,4000})$/.exec(String(hash || ""));
    if (!m) return null;
    try { var list = sanitizeList(JSON.parse(b64uDecode(m[1]))); return list.length ? list : null; } catch (e) { return null; }
  }

  return { MAX_NODES: MAX_NODES, cleanUrl: cleanUrl, validateNode: validateNode, sanitizeList: sanitizeList,
           pickBest: pickBest, network: network, learn: learn, parts: parts, cleanHealth: cleanHealth, encodeSetup: encodeSetup, parseSetup: parseSetup };
});
