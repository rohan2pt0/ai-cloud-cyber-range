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
    box.appendChild(el("h1", null, n.name + " is out of reach right now."));
    box.appendChild(el("p", null, "Its live health is read on the machine itself. This page keeps looking, and shows it when it answers."));
    box.appendChild(link(M.parts(n).health, "Open " + n.name + " now"));
  }
  function link(href, words) { var a = el("a", null, words); a.href = href; a.rel = "noopener"; a.style.cssText = "display:inline-block;min-height:44px;line-height:44px;font-weight:700"; return a; }
  // Behind the front door it is up, but its health is read only after a sign-in: said so, and never shown as a green nobody measured.
  function atDoor(n, h) {
    box.textContent = ""; box.className = "card head unknown"; box.hidden = false;
    ["snapshot", "no-machine"].forEach(function (i) { var e = document.getElementById(i); if (e) e.hidden = true; });
    box.appendChild(el("h1", null, n.name + " is up."));
    box.appendChild(el("p", null, (h ? "When last read, " + ago(h.at) + ": " + h.say.toLowerCase() + ". " : "") + "Its live health opens through your front door."));
    box.appendChild(link(M.parts(n).health, "Open the live health"));
  }
  function draw(best, told, door) {
    var h = M.last(); box.textContent = "";
    if (door) return atDoor(best, h);
    if (!h) { if (told && !best) tryIt(told); else box.hidden = true; return; }
    var up = !!best, st = up ? h.overall : "unknown", top = el("div", "topbar");
    box.className = "card head " + st; box.hidden = false;
    var snap = document.getElementById("snapshot"), nm = document.getElementById("no-machine");
    if (snap) snap.hidden = true;
    if (nm) nm.hidden = true;
    top.appendChild(el("span", "master " + st, up ? WORD[st] : "LAST SEEN"));
    top.appendChild(el("h1", null, up ? h.say + "." : h.name + " is out of reach right now. When last seen: " + h.say.toLowerCase() + "."));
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
      draw(r.best, r.nodes[0], r.door);
      if (r.best && !r.door && !gone) { gone = true; location.replace(r.best.url + "portal/cockpit.html"); }
    }).catch(function () { draw(null); });
  }
  draw(null); look(); setInterval(look, 30000);
  document.addEventListener("visibilitychange", look); window.addEventListener("online", look);
})();
