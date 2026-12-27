/* The hosted health page (portal/cockpit.html) is built with no machine in sight. This puts the person's own machine back on top: live
   when it answers, else what this device last saw of it and when. Never blank, never a green nobody measured. Text only, no markup. */
(function () {
  "use strict";
  var box = document.getElementById("live"), M = window.SXMachines;
  if (!box || !M) return;
  var WORD = { red: "ACT", amber: "WATCH", green: "ALL CLEAR", unknown: "STARTING" };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ago(ms) {
    var m = Math.max(0, Math.round((Date.now() - ms) / 60000));
    return m < 2 ? "just now" : m < 60 ? m + " minutes ago" : m < 2880 ? Math.round(m / 60) + " hours ago" : Math.round(m / 1440) + " days ago";
  }
  // A machine this device knows, though the check got no answer: the browser may have blocked the check, never the visit.
  function tryIt(n) {
    box.textContent = ""; box.className = "card head unknown"; box.hidden = false;
    ["snapshot", "no-machine"].forEach(function (i) { var e = document.getElementById(i); if (e) e.hidden = true; });
    box.appendChild(el("h1", null, n.name + " did not answer a check from this page."));
    box.appendChild(el("p", null, "Your browser may have blocked the check. Opening the page itself still works while the machine is on and Tailscale is on."));
    box.appendChild(link(M.parts(n).health, "Open " + n.name + " now"));
  }
  function link(href, words) { var a = el("a", null, words); a.href = href; a.rel = "noopener"; a.style.cssText = "display:inline-block;min-height:44px;line-height:44px;font-weight:700"; return a; }
  function draw(best, told) {
    var h = M.last(); box.textContent = "";
    if (!h) { if (told && !best) tryIt(told); else box.hidden = true; return; }
    var up = !!best, st = up ? h.overall : "unknown", top = el("div", "topbar");
    box.className = "card head " + st; box.hidden = false;
    var snap = document.getElementById("snapshot"), nm = document.getElementById("no-machine");
    if (snap) snap.hidden = true;
    if (nm) nm.hidden = true;
    top.appendChild(el("span", "master " + st, up ? WORD[st] : "LAST SEEN"));
    top.appendChild(el("h1", null, up ? h.say + "." : h.name + " is not answering. When last seen: " + h.say.toLowerCase() + "."));
    top.appendChild(el("span", "muted meta", h.name + " \u00b7 " + ago(h.at)));
    box.appendChild(top);
    var ul = el("ul");
    h.rows.forEach(function (r) { var li = el("li"); li.appendChild(el("b", null, r.label + ": ")); li.appendChild(document.createTextNode(r.value + (r.action && up ? " \u2192 " + r.action : ""))); ul.appendChild(li); });
    box.appendChild(ul);
    box.appendChild(up ? link(M.parts(best).health, "Open the full live page") : told ? link(M.parts(told).health, "Open " + told.name + " now") : link("../command/", "See your machines"));
  }
  // This public copy can never read a machine by itself. When one of yours answers, its own live page takes over, once per visit.
  var gone = false;
  function look() {
    if (document.hidden || gone) return;
    M.find().then(function (r) {
      draw(r.best, r.nodes[0]);
      if (r.best && !gone) { gone = true; location.replace(M.parts(r.best).health); }
    }).catch(function () { draw(null); });
  }
  draw(null); look(); setInterval(look, 30000);
  document.addEventListener("visibilitychange", look); window.addEventListener("online", look);
})();
