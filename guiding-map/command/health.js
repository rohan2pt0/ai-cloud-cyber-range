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
  function draw(best) {
    var h = M.last(); box.textContent = "";
    if (!h) { box.hidden = true; return; }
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
    var a = el("a", null, up ? "Open the full live page" : "See your machines");
    a.href = up ? M.parts(best).health : "../command/"; a.rel = "noopener"; a.style.cssText = "display:inline-block;min-height:44px;line-height:44px;font-weight:700";
    box.appendChild(a);
  }
  function look() { if (!document.hidden) M.find().then(function (r) { draw(r.best); }).catch(function () { draw(null); }); }
  draw(null); look(); setInterval(look, 30000);
  document.addEventListener("visibilitychange", look); window.addEventListener("online", look);
})();
