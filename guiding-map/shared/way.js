/* The way to a person's own pages from the device in their hand (owner 2026-12-29: "Theatre doesn't work without tailscale"). One file, in
   every page that links to a machine. A page of theirs may live behind their front door, on their private network, or both; which one opens
   depends on this device, now. So no button ever leads to a browser's "This site can't be reached": it finds the way that answers by itself,
   the front door first, and only with none says in plain words what to do. */
(function () {
  "use strict";
  if (window.SXWay) return;
  var NET = /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.ts\.net(:\d+)?$/i, PLAIN = /^https:\/\/([a-z0-9-]+\.)+[a-z]{2,63}$/i, WAIT = 2500, answered = {};
  function told() {   // the front door's address: the app writes it down when it is opened there, and the person's sync carries it
    try { var f = JSON.parse(localStorage.getItem("gm_front_door")); return typeof f === "string" && PLAIN.test(f) && !NET.test(f) ? f : ""; } catch (e) { return ""; }
  }
  function atDoor() { return location.protocol === "https:" && (/(^|; )sx_door=1(;|$)/.test(document.cookie) || told() === location.origin); }
  function front() { return atDoor() ? location.origin : told(); }
  function url(u) { try { return new URL(u, location.href); } catch (e) { return null; } }
  function far(u) { var x = url(u); return !!x && NET.test(x.origin) && x.origin !== location.origin && !NET.test(location.origin.replace(/:\d+$/, "")); }
  // This page itself came from the private network and may have been opened from the copy on this device, with the network off (owner 2026-12-29).
  function away(u) { var x = url(u); return !!x && (far(u) || (x.origin === location.origin && NET.test(x.origin) && /^\/(watch|films|range|portal)(\/|$)/.test(x.pathname))); }
  // The same page through the front door, or "" for what never opens there (the vault and the keys).
  function other(u) {
    var f = front(), x = url(u); if (!f || !x) return "";
    if (x.port === "10000") return f + "/index.html#ask";
    if (/^\/(watch|films)(\/|$)/.test(x.pathname)) return f + "/theatre/" + x.hash;
    if (/^\/range(\/|$)/.test(x.pathname)) return f + "/range/";
    return x.pathname === "/" || /^\/((hub|index)\.html|portal\/.*)$/.test(x.pathname) ? f + x.pathname + x.hash : "";
  }
  // Does it answer this device? Nothing is read: an answer of any kind is a yes. `wait` is how long to listen.
  function hears(address, key, wait) {
    if (answered[key] > Date.now() - 120000 || typeof fetch !== "function") return Promise.resolve(true);
    return new Promise(function (done) {
      setTimeout(function () { done(false); }, wait);
      try { fetch(address + "?t=" + Date.now(), { mode: "no-cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }).then(function () { answered[key] = Date.now(); done(true); }, function () { done(false); }); } catch (e) { done(false); }
    });
  }
  // A newer browser asks the person before a page may look at a private network. While it asks, wait for them; after a "no", silence says nothing.
  function mayLook() {
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve("");
    return Promise.all(["local-network", "local-network-access"].map(function (n) { return navigator.permissions.query({ name: n }).then(function (r) { return r.state; }, function () { return ""; }); }))
      .then(function (a) { return a.indexOf("denied") >= 0 ? "denied" : a.indexOf("prompt") >= 0 ? "prompt" : ""; }, function () { return ""; });
  }
  function up(u, may) { var o = url(u).origin; return hears(o + "/_door.json", o, may === "prompt" ? 20000 : WAIT); }
  function doorUp() { var f = front(); return f ? atDoor() ? Promise.resolve(true) : hears(f + "/door/", f, 6000) : Promise.resolve(false); }
  var box = null;
  function shut() { if (!box) return; var b = box; box = null; try { b.close(); } catch (e) { /* never opened */ } b.remove(); }
  function el(tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; e.style.cssText = css || ""; return e; }
  // What the person types from memory, "Home.Example.org/anything" too, as an address; "" when it is not one.
  function tidy(s) { var x = url("https://" + String(s || "").trim().replace(/^https?:\/\//i, "")); return x && PLAIN.test(x.origin) && !NET.test(x.origin) ? x.origin : ""; }
  function note(f) { if (PLAIN.test(f) && !NET.test(f)) try { localStorage.setItem("gm_front_door", JSON.stringify(f)); return true; } catch (e) { /* a private window */ } return false; }
  // The machine tells a signed-in device on the private network its front door's address, so the day that network is off the way is known already.
  function learn(o) {
    if (told() || typeof fetch !== "function") return;
    try { fetch(o + "/_frontdoor.json", { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && typeof j.url === "string") note(j.url); }, function () { /* none, or not told */ }); } catch (e) { /* the same */ }
  }
  function sheet(title, words, acts, ask) {
    shut(); var b = box = el("dialog", "", "box-sizing:border-box;width:min(420px,calc(100vw - 32px));margin:auto;border:0;border-radius:24px;padding:24px;background:Canvas;color:CanvasText;color-scheme:light dark;font:17px/1.5 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35)");
    b.className = "sx-way"; b.setAttribute("aria-labelledby", "sxWayT");
    var h = el("h2", title, "font-size:21px;line-height:1.3;margin:0 0 8px;color:inherit"); h.id = "sxWayT"; b.appendChild(h);
    b.appendChild(el("p", words, "margin:0 0 16px;color:inherit"));
    if (ask) {
      var l = el("label", "Your own web address, the one you sign in to", "display:block;font-size:15px;margin:0 0 6px"), i = el("input", "", "box-sizing:border-box;width:100%;min-height:48px;padding:0 14px;border:1px solid currentColor;border-radius:14px;background:none;color:inherit;font:17px system-ui,sans-serif");
      i.type = "text"; i.spellcheck = false; i.setAttribute("inputmode", "url"); i.setAttribute("autocapitalize", "off"); i.autocomplete = "url"; i.id = "sxWayA"; l.htmlFor = i.id; b.appendChild(l); b.appendChild(i);
      var bad = el("p", "", "margin:6px 0 0;min-height:0"); bad.setAttribute("role", "alert"); b.appendChild(bad);
      acts = [["Open it there", function () { var f = tidy(i.value); if (!f) { bad.textContent = "That does not look like an address."; i.focus(); return; } note(f); ask(); }]].concat(acts);
    }
    acts.concat([["Close", shut]]).forEach(function (a, i) {
      var t = el("button", a[0], "display:block;width:100%;min-height:48px;margin:8px 0 0;border-radius:999px;font:600 16px/1.2 inherit;font-family:inherit;cursor:pointer;" + (i || acts.length < 1 ? "border:1px solid currentColor;background:none;color:inherit" : "border:0;background:CanvasText;color:Canvas"));
      t.type = "button"; t.addEventListener("click", a[1]); b.appendChild(t); });
    b.addEventListener("click", function (e) { if (e.target === b) shut(); }); b.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });
    document.body.appendChild(b); if (b.showModal) b.showModal(); else b.setAttribute("open", "");
  }
  /* The front door comes first and nothing is asked (owner 2026-12-29: "I don't want any such embarrassing moments"). Only with the door silent
     is the private network tried. Chat alone tries the private network first: the full Chat lives only there, and Ask answers at the door.
     A visit happens only after something answered, so no tap ends on a dead page. The one exception says why: a browser told never to let
     this page look cannot know, so the person who sees Tailscale on may say so. */
  function go(u, leave) {
    leave = leave || function (x) { location.href = x; };
    if (!away(u)) return Promise.resolve(leave(u));
    var alt = other(u), chat = url(u).port === "10000", may = "", slow = setTimeout(function () { sheet("Opening\u2026", "Finding your machine.", []); }, 500);
    var here = !far(u);                                        // on the private network's own page: the network first, it is the quicker one when it is on
    function net() { return here ? up(u).then(function (yes) { return yes ? u : ""; }) : mayLook().then(function (m) { may = m; return m === "denied" ? false : up(u, chat && alt ? "" : m); }).then(function (yes) { return yes ? u : ""; }); }
    function door() { return alt ? doorUp().then(function (yes) { return yes ? alt : ""; }) : Promise.resolve(""); }
    var first = chat || here ? net : door, then = chat || here ? door : net;
    return first().then(function (x) { return x || then(); }).then(function (x) {
      clearTimeout(slow); shut();
      if (x) { if (x === u) learn(url(u).origin); return leave(x); }
      var acts = [["Try again", function () { shut(); go(u, leave); }]], key = /^\/keysafe(\/|$)/.test(url(u).pathname);
      if (may === "denied") acts.push(["Tailscale is on: open it", function () { shut(); leave(u); }]);
      if (alt) return sheet("Your server is not answering", "Nothing is lost: everything on this device still opens. It may be starting again, or this device may be offline.", acts);
      if (!key && /^\/(watch|films|range)(\/|$)/.test(url(u).pathname)) return sheet("Open it at your own address", "Your server did not answer on the private network. Its own web address opens this page on any connection. Type it once; this device remembers.", acts, function () { shut(); go(u, leave); });
      sheet(key ? "The vault opens on your private network" : "This opens on your private network", (key ? "Your keys are kept off the internet on purpose. " : "") + "Switch on Tailscale on this device, then try again.", acts);
    });
  }
  // Every link on the page goes the same way, whoever wrote it.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || !away(a.href)) return;
    e.preventDefault(); go(a.href);
  });
  function learnHere() { if (NET.test(location.origin)) learn(location.origin); }   // the app and the list of apps ask this once they are drawn
  window.SXWay = { learnHere: learnHere, away: away, front: front, atDoor: atDoor, doorUp: doorUp, other: other, far: far, go: go, shut: shut };
})();
