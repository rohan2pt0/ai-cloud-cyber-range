/* The way to a person's own pages from the device in their hand (owner 2026-12-29: "Theatre doesn't work without tailscale"). One file, in
   every page that links to a machine. A page of theirs may live behind their front door, on their private network, or both; which one opens
   depends on this device, now. So no button ever leads to a browser's "This site can't be reached": it asks first, takes the other way by
   itself where there is one, and else says in plain words what is missing and what to do. */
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
  // The same page through the front door, or "" for what never opens there (the vault and the keys).
  function other(u) {
    var f = front(), x = url(u); if (!f || !x) return "";
    if (x.port === "10000") return f + "/index.html#ask";
    if (/^\/watch(\/|$)/.test(x.pathname)) return f + "/theatre/" + x.hash;
    return x.pathname === "/" || /^\/((hub|index)\.html|portal\/.*)$/.test(x.pathname) ? f + x.pathname + x.hash : "";
  }
  function up(u) {   // does it answer this device? Nothing is read: an answer of any kind is a yes
    var o = url(u).origin;
    if (answered[o] > Date.now() - 120000) return Promise.resolve(true);
    if (typeof fetch !== "function") return Promise.resolve(true);
    return new Promise(function (done) {
      setTimeout(function () { done(false); }, WAIT);
      try { fetch(o + "/_door.json?t=" + Date.now(), { mode: "no-cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }).then(function () { answered[o] = Date.now(); done(true); }, function () { done(false); }); } catch (e) { done(false); }
    });
  }
  var box = null;
  function shut() { if (!box) return; var b = box; box = null; try { b.close(); } catch (e) { /* never opened */ } b.remove(); }
  function el(tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; e.style.cssText = css || ""; return e; }
  function sheet(title, words, acts) {
    shut(); var b = box = el("dialog", "", "box-sizing:border-box;width:min(420px,calc(100vw - 32px));margin:auto;border:0;border-radius:24px;padding:24px;background:Canvas;color:CanvasText;color-scheme:light dark;font:17px/1.5 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35)");
    b.className = "sx-way"; b.setAttribute("aria-labelledby", "sxWayT");
    var h = el("h2", title, "font-size:21px;line-height:1.3;margin:0 0 8px;color:inherit"); h.id = "sxWayT"; b.appendChild(h);
    b.appendChild(el("p", words, "margin:0 0 16px;color:inherit"));
    acts.concat([["Close", shut]]).forEach(function (a, i) {
      var t = el("button", a[0], "display:block;width:100%;min-height:48px;margin:8px 0 0;border-radius:999px;font:600 16px/1.2 inherit;font-family:inherit;cursor:pointer;" + (i || acts.length < 1 ? "border:1px solid currentColor;background:none;color:inherit" : "border:0;background:#0b57d0;color:#fff"));
      t.type = "button"; t.addEventListener("click", a[1]); b.appendChild(t); });
    b.addEventListener("click", function (e) { if (e.target === b) shut(); }); b.addEventListener("cancel", function (e) { e.preventDefault(); shut(); });
    document.body.appendChild(b); if (b.showModal) b.showModal(); else b.setAttribute("open", "");
  }
  function go(u, leave) {
    leave = leave || function (x) { location.href = x; };
    if (!far(u)) return leave(u);
    var slow = setTimeout(function () { sheet("Opening\u2026", "Finding your machine.", []); }, 500), alt = other(u), one = /^\/watch(\/|$)/.test(url(u).pathname) || url(u).port === "10000";
    return up(u).then(function (yes) {
      clearTimeout(slow); shut();
      if (yes) return leave(u);
      if (alt && one) return leave(alt);                     // the same thing by the other way: nothing to ask
      var acts = [["Try again", function () { shut(); go(u, leave); }], ["Open it anyway", function () { shut(); leave(u); }]];
      if (alt) acts.unshift(["Open through your front door", function () { shut(); leave(alt); }]);
      sheet("Your machine did not answer", "This page opens on your private network only. Switch on Tailscale on this device, and check that the machine is on.", acts);
    });
  }
  // Every link on the page goes the same way, whoever wrote it.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || !far(a.href)) return;
    e.preventDefault(); go(a.href);
  });
  window.SXWay = { front: front, atDoor: atDoor, other: other, far: far, go: go, shut: shut };
})();
