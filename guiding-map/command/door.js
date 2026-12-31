/* The Command Center door (doc 131): a page on the product site, so it needs no machine of yours. It keeps your list of machines on
   this device, asks each one "are you up?", and opens the best one. A machine that is up also names the others on its private network,
   so a new one appears by itself. Other pages on this site (the Command Center) use the same finder: SXMachines.find().
   Text is always set as text, never as markup. */
(function () {
  "use strict";
  var L = window.DoorLogic, LIST = "securax-door-v1", SEEN = "securax-door-seen-v1", OFF = "securax-door-off-v1", LAST = "securax-last-health-v1", EVERY_MS = 15000, TIMEOUT_MS = 4000;
  var nodes = read(LIST, []), seen = read(SEEN, {}), state = {}, checkedAt = null, pending = null, door = false;   // door: the front door answered
  nodes = L.sanitizeList(nodes);

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  // No room? What can be made again goes first (the same order as shared/keep.js), so a full store never costs the person their machines.
  function write(k, v) {
    var t = JSON.stringify(v), spare = ["gm_undo", "gm_estate_feed", "gm_on_cache", "gm_ms_cache", "gm_sync_base"];
    for (;;) { try { localStorage.setItem(k, t); return true; } catch (e) { var s = spare.shift(); if (!s) return false; try { localStorage.removeItem(s); } catch (x) { return false; } } }
  }
  /* The list is never lost (owner 2026-12-27: "even after adding the VPS it keeps on removing automatically"). A window that was open before
     kept the list it had read at the start: it said "add a machine" and could write its old list over the new one. So the store is read again
     before every use, a change is made to what is stored now, a second copy is kept in the browser's database and brings the first one back,
     and the browser is asked not to clear either. Only "Remove", pressed by the person, takes a machine away. */
  function gone(u) { return read(OFF, []).indexOf(u) >= 0; }
  function join(a, b) { return L.sanitizeList(a.concat(b.filter(function (n) { return n && !gone(n.url) && !a.some(function (x) { return x.url === n.url; }); }))); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function reload() { var now = L.sanitizeList(read(LIST, [])); nodes = join(now, kept.concat(shy ? nodes : [])); if (!same(now, nodes)) shy = !write(LIST, nodes); }
  function save() { shy = !write(LIST, nodes); remember(); kept = nodes.slice(); second(function (st) { st.put({ list: nodes, off: read(OFF, []) }, "door"); }); protect(); }
  /* Two more ways back (owner 2026-12-28, "servers gone again"). The page's own address carries the list after its #, which no server ever
     sees, so the browser's history and a bookmark bring it back with one tap. And a small note, how many machines and since when, never which,
     lets an empty page tell "this browser cleared your list" from "nothing was ever added here". */
  function remember() {
    if (!$("import")) return;
    try { if (!incoming || $("import").hidden) history.replaceState(null, "", location.pathname + location.search + (nodes.length ? "#" + L.encodeSetup(nodes) : "")); } catch (e) { /* ignore */ }
    try { document.cookie = "sx_had=" + (nodes.length ? nodes.length + "." + Date.now() : "") + ";path=" + location.pathname.replace(/[^/]*$/, "") + ";max-age=" + (nodes.length ? 34560000 : 0) + ";SameSite=Strict" + (location.protocol === "https:" ? ";Secure" : ""); } catch (e) { /* ignore */ }
  }
  function had() { var m = /(?:^|; )sx_had=(\d+)\.(\d+)/.exec(document.cookie || ""); return m ? { n: +m[1], at: +m[2] } : null; }
  // A newer browser asks before a public page may reach a private address, and a "no" is for good. Then no answer says nothing about the machine.
  var blocked = false;
  function sight() {
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve();
    return Promise.all(["local-network", "local-network-access"].map(function (n) { return navigator.permissions.query({ name: n }).then(function (r) { return r.state; }, function () { return ""; }); }))
      .then(function (a) { blocked = a.indexOf("denied") >= 0; }, function () { /* unknown */ });
  }
  // The machine to open when no check came back: the one seen last, else the first primary. A visit works even where a check does not.
  function likely() {
    return nodes.slice().sort(function (a, b) { return String(seen[b.url] || "").localeCompare(String(seen[a.url] || "")) || (a.role === "standby") - (b.role === "standby"); })[0] || null;
  }
  var kept = [], shy = false, asked = false;                      // the second copy; whether the first store refused us; asked to stay
  function second(use, done) {
    done = done || function () {};
    try {
      var q = indexedDB.open("sx-door", 1);
      q.onupgradeneeded = function () { q.result.createObjectStore("s"); };
      q.onerror = q.onblocked = function () { done(); };
      q.onsuccess = function () { try { var t = q.result.transaction("s", "readwrite"); use(t.objectStore("s")); t.oncomplete = t.onerror = t.onabort = function () { q.result.close(); done(); }; } catch (e) { done(); } };
    } catch (e) { done(); }
  }
  function protect() { try { if (!asked && nodes.length && navigator.storage && navigator.storage.persist && !/Firefox\//.test(navigator.userAgent)) { asked = true; navigator.storage.persist().catch(function () {}); } } catch (e) { /* the two copies still stand */ } }
  var loaded = new Promise(function (ok) {
    if (typeof indexedDB === "undefined") return ok();
    var got = null; setTimeout(ok, 1500);                         // a stuck database never holds the page up
    second(function (st) { var r = st.get("door"); r.onsuccess = function () { got = r.result; }; }, function () {
      if (got) { if (localStorage.getItem(OFF) === null && Array.isArray(got.off) && got.off.length) write(OFF, got.off); kept = L.sanitizeList(got.list); }
      reload(); if (nodes.length && !same(kept, nodes)) save(); else protect();
      ok();
    });
  });
  function when(iso) { var d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); }

  // The truth about a machine comes from the machine itself: it answers one path, readable from any site, with a fixed sentence. A dead
  // tunnel still serves an error page, so "something answered" is not "it is up"; only that exact answer is.
  function probe(n) {
    var t0 = performance.now(), ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    return fetch(n.url + "_door.json?t=" + Date.now(), { cache: "no-store", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer", signal: ctl.signal })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.ok === true && j.service === "securax-command-center" ? { up: true, ms: Math.round(performance.now() - t0) } : { up: false, ms: 0 }; })
      .catch(function () { return { up: false, ms: 0 }; })
      .then(function (s) {
        clearTimeout(timer);
        state[n.url] = s;
        if (s.up) seen[n.url] = new Date().toISOString();
        return s;
      });
  }
  // Ask a machine that is up which others it knows (governance/nodes.py writes the list; only a device on the private network may read it).
  function askOthers(n) { return ask(n, "_machines.json").then(function (j) { return j && j.v === 1 ? j.machines : []; }); }
  function ask(n, path) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    return fetch(n.url + path, { cache: "no-store", credentials: "omit", mode: "cors", referrerPolicy: "no-referrer", signal: ctl.signal })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (j) { clearTimeout(timer); return j; });
  }
  // Opened on the machine itself? Then it needs no introduction.
  function addSelf() {
    var me = L.cleanUrl(location.origin);
    if (typeof fetch === "undefined" || !me || !(L.network(me) || /^(beta-)?hub\./i.test(location.hostname)) || nodes.some(function (n) { return n.url === me; }) || read(OFF, []).indexOf(me) >= 0) return Promise.resolve();
    var n = L.validateNode({ name: location.hostname.split(".")[0], url: me });
    return probe(n).then(function (s) { if (s.up) { nodes = L.sanitizeList(nodes.concat(n)); save(); } });
  }
  function find() {
    return loaded.then(function () { reload(); return addSelf(); }).then(function () { return Promise.all(nodes.map(probe)); }).then(function () {
      var up = nodes.filter(function (n) { return (state[n.url] || {}).up; }), known = nodes.length;
      return Promise.all(up.map(askOthers)).then(function (lists) {
        lists.forEach(function (l, i) { nodes = L.learn(nodes, up[i], l, read(OFF, [])); });
        var fresh = nodes.slice(known);
        if (fresh.length) save();
        return Promise.all(fresh.map(probe));
      });
    }).then(sight).then(function () {
      // No answer on the private network says little when there is a front door: the machine behind it is asked there (owner 2026-12-29).
      var way = window.SXWay; door = false;
      return L.pickBest(nodes, state).node || !nodes.length || !way || !way.front() ? null : way.doorUp().then(function (yes) { door = yes; });
    }).then(function () {
      checkedAt = new Date(); write(SEEN, seen);
      var best = L.pickBest(nodes, state).node, r = { nodes: nodes, state: state, best: best || (door ? likely() : null), door: door, likely: best || likely() };
      // Remember the few lines of its health on this device: with every machine off, the health page still says what was true, and when.
      return best ? ask(best, "_health.json").then(function (j) { if (j && j.v === 1) { write(LAST, { name: best.name, h: j }); r.rests = Array.isArray(j.rests) ? j.rests : []; } return r; }) : r;
    });
  }
  // Where a machine's pages open from here: through the person's own front door when there is one, else on the private network (shared/way.js).
  function parts(n) { return L.parts(n, window.SXWay ? window.SXWay.front() : "", (state[n.url] || {}).up); }
  window.SXMachines = { find: find, parts: parts, last: function () { return L.cleanHealth(read(LAST, null)); } };
  if (!$("import")) return;                                    // another page is using the finder: the rest draws this page only

  function checkAll() {
    pending = find().then(function () { render(); pending = null; });
    return pending;
  }

  function statusCard() {
    var box = $("status"); box.textContent = "";
    box.hidden = !$("import").hidden;                          // one question at a time: a link's machines first
    if (!nodes.length) {
      var was = had();
      box.appendChild(el("h2", null, was ? "This browser cleared your machines" : "Add your first machine"));
      if (was) box.appendChild(el("p", null, "It held " + was.n + (was.n === 1 ? " machine" : " machines") + ", saved " + when(was.at) + ". A cleaner app, \u201cclear data on exit\u201d or low space does this. Type \u201ccommand\u201d in the address bar: your history has a copy with the machines in it."));
      var synced = false; try { synced = !!localStorage.getItem("gm_sync_cfg"); } catch (e) { /* ignore */ }
      box.appendChild(el("p", null, synced ? "Your data is connected; your machines arrive with it. If none appears, open your server's setup link here once."
        : "This device isn't connected yet. If you use SecuRAX elsewhere, bring your data and machines here once. From then on, every machine you add appears here by itself."));
      if (!synced && document.querySelector('meta[name="securax-host"][content="static"]')) {
        var join = el("a", "btn", "Connect this device"); join.href = "../app/#join"; box.appendChild(join);
      }
      var go = el("button", "btn quiet", "No link? Add a machine by hand"); go.type = "button";
      go.addEventListener("click", function () { $("machines").open = true; $("byhand").open = true; $("f-url").focus(); });
      box.appendChild(go);
      return;
    }
    if (navigator.onLine === false) {
      box.appendChild(el("h2", null, "This device is offline"));
      box.appendChild(el("p", null, "Your machines cannot be reached from here right now. The Life OS and Vantage below still open from this device's own copy."));
      return;
    }
    if (!Object.keys(state).length) { box.appendChild(el("p", null, "Checking your machines…")); return; }
    var pick = L.pickBest(nodes, state); if (!pick.node && door) pick = { node: likely(), tier: "door" };
    var upCount = nodes.filter(function (n) { return state[n.url] && state[n.url].up; }).length;
    if (pick.node) {
      var h = el("h2"); h.appendChild(el("span", "dot up")); h.appendChild(el("span", null, pick.node.name + " is up"));
      box.appendChild(h);
      box.appendChild(el("p", null, pick.tier === "standby" ? "Your standby is doing the work: no primary machine is answering."
        : pick.tier === "door" ? "It opens through your front door. No Tailscale needed."
        : nodes.length === 1 ? "Everything on it is ready to open." : upCount + " of " + nodes.length + " machines are up. This one answers fastest."));
      var open = el("a", "btn", "Open Command Center"); open.href = parts(pick.node).center; open.rel = "noopener";
      box.appendChild(open);
    } else {
      var n = likely(), d = el("h2"); d.appendChild(el("span", "dot " + (blocked ? "checking" : "down"))); d.appendChild(el("span", null, n.name + (blocked ? " is saved here" : " is out of reach right now")));
      box.appendChild(d);
      box.appendChild(el("p", null, blocked ? "Your browser does not let this page check it, so its state is not known here." : "Your list is safe. " + (window.SXWay && window.SXWay.front() ? "It may be starting again. This page keeps looking." : "It opens on your private network: switch on Tailscale on this device.")));
      var visit = el("a", "btn", "Open " + n.name); visit.href = parts(n).center; visit.rel = "noopener"; box.appendChild(visit);   // the browser may block the check, never a visit
      var again = el("button", "btn quiet", "Check again"); again.type = "button"; again.addEventListener("click", checkAll);
      box.appendChild(again);
      var more = el("details", "why"); more.appendChild(el("summary", null, blocked ? "See it live here" : "What else can help"));
      var ol = el("ol");
      ["To see it live here, let this site reach your local network: the icon beside the address, Permissions, Local network, Allow. Your private network counts as one.",
       "A machine behind a sign-in page (Cloudflare Access) looks down here, because this check sends no cookies. Its private-network address works.",
       "On your laptop: ./securax up --safe. On a server: ./securax why says what stopped."].forEach(function (t) { ol.appendChild(el("li", null, t)); });
      more.appendChild(ol); box.appendChild(more);
    }
    if (checkedAt) box.appendChild(el("p", "mut", "Checked " + checkedAt.toLocaleTimeString([], { timeStyle: "short" })));
  }

  // Chat and Health open straight from the machine that is up; with none up they wait, and say so.
  function partsCard() {
    // the cyber range opens through the front door only: without one its row is not shown
    var to = L.pickBest(nodes, state).node || likely(), p = to ? parts(to) : {};   // known but unchecked still opens
    [["go-chat", p.chat], ["go-health", p.health], ["go-vault", p.vault], ["go-theatre", p.theatre]].forEach(function (x) {
      var a = $(x[0]);
      if (x[1]) { a.href = x[1]; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
      a.querySelector(".sx-val").textContent = x[1] ? (x[0] === "go-vault" && !(state[to.url] || {}).up && Object.keys(state).length ? "Private network" : "") : "Needs a machine";
    });
  }

  function rangeRow() { var n = nodes.length ? likely() : null, u = n ? parts(n).range : "", a = $("go-range"); a.hidden = !u; if (u) a.href = u; else a.removeAttribute("href"); }

  function listCard() {
    var ul = $("list"); ul.textContent = "";
    $("count").textContent = nodes.length ? String(nodes.length) : "";
    nodes.forEach(function (n, i) {
      var s = state[n.url], li = el("li", "node");
      li.appendChild(el("span", "dot " + (s ? (s.up || door && n === likely() ? "up" : "down") : "checking")));
      li.appendChild(el("strong", null, n.name));
      li.appendChild(el("span", "state", s ? (s.up ? "up, " + s.ms + " ms" : door && n === likely() ? "up, through your front door" : (blocked ? "not checked from here" : "no answer") + (seen[n.url] ? " (last seen " + when(seen[n.url]) + ")" : "")) : "checking"));
      li.appendChild(el("span", "url", n.url));
      var ctl = el("div", "ctl"), sel = el("select"); sel.setAttribute("aria-label", "Role of " + n.name);
      [["primary", "Primary"], ["standby", "Standby"]].forEach(function (o) { var op = el("option", null, o[1]); op.value = o[0]; if (n.role === o[0]) op.selected = true; sel.appendChild(op); });
      sel.addEventListener("change", function () { reload(); nodes.forEach(function (x) { if (x.url === n.url) x.role = sel.value === "standby" ? "standby" : "primary"; }); save(); render(); });
      var rm = el("button", "btn quiet", "Remove"); rm.type = "button"; rm.setAttribute("aria-label", "Remove " + n.name);
      rm.addEventListener("click", function () { write(OFF, read(OFF, []).concat(n.url).slice(-32)); reload(); nodes = nodes.filter(function (x) { return x.url !== n.url; }); save(); render();   // removed stays removed, until Undo
        var m = $("msg"), b = el("button", "btn quiet", "Undo"); b.type = "button"; m.textContent = n.name + " is removed from this list. "; m.hidden = false; m.appendChild(b);
        b.addEventListener("click", function () { m.hidden = true; if (nodes.some(function (x) { return x.url === n.url; }) || nodes.length >= L.MAX_NODES) return; welcome([n]); nodes.push(n); save(); render(); checkAll(); }); });
      ctl.appendChild(sel); ctl.appendChild(rm); li.appendChild(ctl); ul.appendChild(li);
    });
  }

  function welcome(list) { reload(); write(OFF, read(OFF, []).filter(function (u) { return !list.some(function (n) { return n.url === u; }); })); }   // added by hand or by link: wanted again
  function render() { statusCard(); partsCard(); rangeRow(); listCard(); }

  $("add").addEventListener("submit", function (e) {
    e.preventDefault(); reload();
    var msg = $("msg"), v = L.validateNode({ name: $("f-name").value, url: $("f-url").value, role: $("f-role").value });
    if (!v) { msg.hidden = false; msg.textContent = "Use the https address where you open the Command Center on that machine. Plain http works only for this device."; return; }
    if (nodes.some(function (n) { return n.url === v.url; })) { msg.hidden = false; msg.textContent = "That machine is already in the list."; return; }
    if (nodes.length >= L.MAX_NODES) { msg.hidden = false; msg.textContent = "That is the most machines this page can hold (" + L.MAX_NODES + ")."; return; }
    msg.hidden = true; welcome([v]); nodes.push(v); save(); $("add").reset(); render(); checkAll();
  });

  $("share").addEventListener("click", function () {
    if (!nodes.length) return;
    var link = location.origin + location.pathname + "#" + L.encodeSetup(nodes), box = $("share-box");
    box.value = link; box.hidden = false; box.focus(); box.select();
    try { navigator.clipboard.writeText(link); } catch (e) { /* the box is selected: copy it by hand */ }
  });

  // A setup link never changes anything by itself: it shows what it wants to add and waits for a yes.
  var incoming = L.parseSetup(location.hash);
  function clearHash() { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ } }
  if (incoming && incoming.every(function (n) { return nodes.some(function (x) { return x.url === n.url; }); })) incoming = null;   // this page's own address: nothing to ask
  if (incoming) {
    var ul = $("import-list");
    incoming.forEach(function (n) { var li = el("li"); li.appendChild(el("strong", null, n.name + " ")); li.appendChild(el("code", null, n.url)); ul.appendChild(li); });
    $("import").hidden = false;
    $("import-yes").addEventListener("click", function () { welcome(incoming); nodes = L.sanitizeList(nodes.concat(incoming)); save(); $("import").hidden = true; remember(); render(); checkAll(); });
    $("import-no").addEventListener("click", function () { $("import").hidden = true; clearHash(); render(); });
  }

  // The setup link tapped while this page was already open only changes the part after the #: open it properly, or the tap would do nothing.
  window.addEventListener("hashchange", function () { var l = L.parseSetup(location.hash); if (l && l.some(function (n) { return !nodes.some(function (x) { return x.url === n.url; }); })) location.reload(); });
  render();
  checkAll();
  setInterval(function () { if (!document.hidden && !pending) checkAll(); }, EVERY_MS);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkAll(); });
  window.addEventListener("storage", function (e) { if (e.key === LIST || e.key === OFF) checkAll(); });   // added or removed in another window: seen here at once
  window.addEventListener("online", checkAll);
  window.addEventListener("offline", render);

  // The page itself keeps working with the site host down: this device keeps its own copy (the same pattern as the Life OS).
  if ("serviceWorker" in navigator && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    fetch("build.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (b) {
        // The same site on a second host, for the day the first is down: one quiet link, only when it is a different address.
        try {
          if (b && b.second_host) {
            var u = new URL(b.second_host);
            if (u.origin !== location.origin) {
              var f = document.querySelector("footer"), a = el("a", null, "Also at the second address");
              a.href = b.second_host.replace(/\/?$/, "/") + "command/"; a.rel = "noopener";
              if (f) { var q = el("p", "mut"); q.appendChild(a); f.appendChild(q); }
            }
          }
        } catch (e) { /* optional */ }
        return navigator.serviceWorker.register("sw.js?b=" + encodeURIComponent((b && b.commit) || "dev")); }).catch(function () { /* optional */ });
  }
})();
