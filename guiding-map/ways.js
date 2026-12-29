// My emergency page (owner 2026-12-28, queue one-emergency-page, threat model emergency-page): every code and key a person must be able to find in the
// worst hour: what it opens, where it is kept, and when it was last tried. It never holds a code: a page with all of them on it would be the one thing to
// steal and the one thing to lose. Fetched when opened, so the app stays light; behind the app's own lock; kept on this device and on paper.
(function (root) {
  "use strict";
  var DAY = 864e5, STALE = 180, PLACES = [["home", "Papers at home"], ["locker", "Bank locker"], ["pw", "Password manager"], ["person", "Someone I trust"], ["device", "Another device"]];
  // weight: what to put right first. inside: a place that cannot count, because it is what the key opens. apart: how many different places it needs.
  var WAYS = [
    { id: "mail", n: "Backup codes of your main e-mail", o: "Your e-mail, when the phone with its codes is gone. Whoever has your e-mail can reset almost everything else.", how: "Open the security page of your Google, Microsoft or Apple account and find Backup codes. Compare the first two with your copy. Do not use one up.", always: 1 },
    { id: "pw", n: "Master password of your password manager", o: "Every other password you have.", how: "On another device, sign in to your password manager by typing it from your copy.", always: 1, inside: "pw" },
    { id: "backup", n: "Backup phrase of this app", o: "The sealed backups of your Life OS, on a new phone.", type: "backup" },
    { id: "sync", n: "Sync code of this app", o: "What your devices share, when you add a new one.", type: "sync" },
    { id: "vault", n: "Three emergency codes of your vault", o: "Your own machine\u2019s keys and backups, on a new machine. Any two of the three are enough.", how: "With your private network on, open the vault from All apps, then Emergency codes, and type any two.", apart: 3 },
    { id: "door", n: "A second device that opens your front door", o: "Your SecuRAX address, when this device is lost.", how: "On that device, open your SecuRAX address and sign in with its fingerprint, face or code.", only: "device" },
    { id: "lock", n: "Recovery code of this app\u2019s lock", o: "This app, when your fingerprint or face stops working.", type: "lock" }];
  var place = function (p) { for (var i = 0; i < PLACES.length; i++) if (PLACES[i][0] === p) return PLACES[i][1]; return p; };
  function codeLike(t) { return /(?:[A-Z0-9]{4}[- ]){2,}[A-Z0-9]{2,}/.test(t) || /\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{10,}\b/.test(t) || /\d{6,}/.test(t); }   // a code typed where a place belongs
  // What stands between this person and getting back in: the first problem of each, or null. Pure.
  function problem(w, k, now) {
    k = k || {}; var at = (k.at || []).filter(function (p) { return p !== w.inside; });
    if (k.off) return null;
    if (!at.length) return (k.at || []).length ? { p: 0, t: "It is kept only inside what it opens", a: "at" } : { p: 0, t: "Not kept anywhere yet", a: "at" };
    if (w.apart && at.length < w.apart) return { p: 1, t: "Keep the three in three different places", a: "at" };
    if (!k.ok) return { p: 2, t: "Never tried from the saved copy", a: "try" };
    var d = Math.floor((now - Date.parse(k.ok + "T12:00:00")) / DAY); if (!(d < STALE)) return { p: 3, t: "Last tried " + Math.round(d / 30) + " months ago", a: "try" };
    return null;
  }
  function rows(have, kept, now) {
    var own = (kept.own || []).map(function (x) { return { id: x.id, n: x.n, o: x.o || "", how: "Use it once from your saved copy.", own: 1 }; });
    return WAYS.filter(function (w) { return w.always || have[w.id]; }).concat(own).map(function (w) { var k = (kept.ways || {})[w.id] || {}; return { w: w, k: k, bad: problem(w, k, now) }; });
  }
  function next(rs) { return rs.filter(function (r) { return r.bad; }).sort(function (a, b) { return a.bad.p - b.bad.p; })[0] || null; }
  // Everything that is kept, in one and the same place: a fire or a theft there takes it all.
  function basket(rs) { var on = rs.filter(function (r) { return !r.k.off && (r.k.at || []).length; }); if (on.length < 3) return ""; return PLACES.map(function (p) { return p[0]; }).filter(function (p) { return on.every(function (r) { return r.k.at.length === 1 && r.k.at[0] === p; }); })[0] || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function day(d) { var t = new Date(d + "T12:00:00"); return isNaN(t) ? "" : t.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  function where(k) { return (k.at || []).map(place).join(", ") + (k.w ? ": " + k.w : ""); }
  function paper(rs, today) {   // the printed page: enough to find each one, nothing that opens anything
    return "<h1>If a phone is lost, or I cannot act</h1><p>This page holds no code and no password. It says where each one is kept. Keep it apart from the codes.</p>" + rs.filter(function (r) { return !r.k.off; }).map(function (r) {
      return "<h2>" + esc(r.w.n) + "</h2><p>Opens: " + esc(r.w.o || "\u2014") + "</p><p>Kept in: <b>" + (where(r.k) ? esc(where(r.k)) : "____________________") + "</b></p><p>Last tried: " + (r.k.ok ? esc(day(r.k.ok)) : "not yet") + "</p>"; }).join("")
      + "<h2>First steps</h2><p>1. Find or lock the lost phone from another device, and ask the mobile company to block the SIM. 2. Get into the main e-mail. 3. Open the password manager. 4. Then the rest.</p><p>Printed " + esc(day(today)) + ". Print it again when something moves.</p>";
  }
  root.SXWays = { problem: problem, rows: rows, next: next, basket: basket, paper: paper, codeLike: codeLike, WAYS: WAYS, open: open };

  // ---- the screen ----
  var before = null, E = null;   // from the app: get, put, have(), check(id, typed), dlg, toast, today
  var row = function (go, arg, t, sub, warn) { return '<button type="button" class="sx-row" data-w="' + go + '" data-a="' + esc(arg) + '" style="min-height:60px"><div><b>' + esc(t) + '</b><span' + (warn ? ' style="color:var(--text)"' : "") + '>' + esc(sub) + "</span></div></button>"; };
  var head = function (t, p) { return '<div style="font-weight:700;font-size:20px;margin-bottom:4px">' + esc(t) + "</div>" + (p ? '<p style="font-size:16px;margin:0 0 12px;color:var(--muted)">' + esc(p) + "</p>" : ""); };
  function kept() { var k = E.get(); return k && typeof k === "object" ? k : {}; }
  function edit(id, f) { var k = kept(); k.ways = k.ways || {}; k.ways[id] = k.ways[id] || {}; f(k.ways[id]); E.put(k); }
  function find(id) { return rows(E.have(), kept(), Date.now()).filter(function (r) { return r.w.id === id; })[0]; }
  function show(html) {
    E.dlg('<style>#sxWays .sx-way{text-align:start}#sxWays .sx-way[aria-pressed=true]{background:var(--sx-sel-bg)!important;border-color:var(--sx-sel-solid)!important}#sxWays .sx-way[aria-pressed=true]::after{content:"\u2713";float:inline-end;color:var(--sx-sel-solid)}</style><div id="sxWays">' + html + '<p id="sxWaysSay" role="status" style="font-size:16px;min-height:1.4em;margin:10px 0 0"></p></div>'); var b = document.getElementById("sxWays"), o = b.parentNode; if (o) { o.style.maxHeight = "88vh"; o.style.overflow = "auto"; }
    b.addEventListener("click", function (e) { var x = e.target.closest ? e.target.closest("[data-w]") : null; if (x) act[x.getAttribute("data-w")](x.getAttribute("data-a"), x); });
  }
  function say(t) { var s = document.getElementById("sxWaysSay"); if (s) s.textContent = t; }
  function open(env) { E = env || E; act.home(); }
  var act = {
    home: function () {
      var rs = rows(E.have(), kept(), Date.now()), n = next(rs), one = basket(rs), good = rs.filter(function (r) { return !r.bad && !r.k.off; }).length, all = rs.filter(function (r) { return !r.k.off; }).length;
      show(head("My emergency page", n ? "If this phone were lost today, " + good + " of " + all + " ways back would surely work." : "If this phone were lost today, you would get back in.")
        + (n ? '<div style="margin:0 0 14px"><b style="font-size:17px">' + esc(n.w.n) + '</b><p style="font-size:16px;margin:2px 0 10px">' + esc(n.bad.t) + '.</p><button type="button" class="btn btn-p" data-w="' + n.bad.a + '" data-a="' + esc(n.w.id) + '">' + (n.bad.a === "at" ? "Say where it is kept" : "Try it now") + "</button></div>" : "")
        + (one ? '<p style="font-size:16px;margin:0 0 12px">Everything is in one place (' + esc(place(one).toLowerCase()) + "). One fire or theft there takes it all: put a second copy somewhere else.</p>" : "")
        + '<details' + (n ? "" : " open") + '><summary style="min-height:48px;display:flex;align-items:center;cursor:pointer;font-size:16px">All of them (' + rs.length + ')</summary><div class="sx-rows sx-group">' + rs.map(function (r) { return row("at", r.w.id, r.w.n, r.k.off ? "Not used" : r.bad ? r.bad.t : where(r.k) + ". Tried " + day(r.k.ok), r.bad); }).join("") + row("add", "", "Add another", "A safe, a locker, a machine: anything with a code") + "</div></details>"
        + '<button type="button" class="btn btn-s" style="margin-top:12px" data-w="print">Print the page</button><p style="font-size:15px;color:var(--muted);margin:8px 0 0">It never holds a code, only where each one is. It stays on this device and on your paper.</p>');
    },
    at: function (id) {
      var r = find(id); if (!r) return act.home(); var on = r.k.at || [];
      show(head(r.w.n, r.w.o) + (r.w.apart ? '<p style="font-size:16px;margin:0 0 10px">Choose three: one code in each, never two together.</p>' : "") + '<div role="group" aria-label="Where it is kept" style="display:grid;gap:8px">' + PLACES.filter(function (p) { return r.w.only ? p[0] === r.w.only : p[0] !== r.w.inside; }).map(function (p) { var y = on.indexOf(p[0]) >= 0; return '<button type="button" class="btn btn-s sx-way" data-w="tick" data-a="' + p[0] + '" aria-pressed="' + y + '">' + esc(p[1]) + "</button>"; }).join("") + "</div>"
        + '<label style="display:block;margin:14px 0 0;font-size:16px">Where exactly, or with whom<input id="sxWaysW" type="text" maxlength="90" autocomplete="off" value="' + esc(r.k.w || "") + '" placeholder="Blue folder, second shelf" style="display:block;width:100%;margin-top:6px;font-size:16px"></label>'
        + '<button type="button" class="btn btn-p" style="margin-top:14px" data-w="save" data-a="' + esc(id) + '">Save</button> <button type="button" class="btn btn-s" style="margin-top:14px" data-w="home">Back</button>' + '<button type="button" class="btn btn-s" style="margin-top:8px" data-w="' + (r.w.own ? "gone" : "off") + '" data-a="' + esc(id) + '">' + (r.w.own ? "Take it off the page" : r.k.off ? "I use this after all" : "I do not use this") + "</button>");
    },
    tick: function (p, el) { el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"); },
    save: function (id) {
      var w = document.getElementById("sxWaysW").value.trim(), at = [].map.call(document.querySelectorAll('#sxWays [data-w="tick"][aria-pressed="true"]'), function (b) { return b.getAttribute("data-a"); });
      if (codeLike(w)) return say("That looks like the code itself. Write only where it is: this page must never open anything."); if (!at.length) return say("Choose a place first.");
      var r = find(id), moved = JSON.stringify([at, w]) !== JSON.stringify([r.k.at || [], r.k.w || ""]); edit(id, function (k) { k.at = at; k.w = w; delete k.off; if (moved) delete k.ok; }); act.home();   // a copy in a new place has not been tried
    },
    off: function (id) { edit(id, function (k) { if (k.off) delete k.off; else k.off = 1; }); act.home(); },
    gone: function (id) { var k = kept(), was = JSON.stringify(k); k.own = (k.own || []).filter(function (x) { return x.id !== id; }); if (k.ways) delete k.ways[id]; E.put(k); before = was; act.home(); var s = document.getElementById("sxWaysSay"); s.innerHTML = 'Taken off the page. <button type="button" class="btn btn-s" data-w="undo">Undo</button>'; },
    undo: function () { if (before) E.put(JSON.parse(before)); before = null; act.home(); },
    add: function () { show(head("Add another", "Its name and what it opens. Never the code.") + '<label style="display:block;font-size:16px">Name<input id="sxWaysN" type="text" maxlength="60" autocomplete="off" placeholder="Home safe" style="display:block;width:100%;margin:6px 0 12px;font-size:16px"></label><label style="display:block;font-size:16px">What it opens<input id="sxWaysO" type="text" maxlength="90" autocomplete="off" placeholder="The papers and the locker key" style="display:block;width:100%;margin-top:6px;font-size:16px"></label><button type="button" class="btn btn-p" style="margin-top:14px" data-w="added">Add</button> <button type="button" class="btn btn-s" style="margin-top:14px" data-w="home">Back</button>'); },
    added: function () { var n = document.getElementById("sxWaysN").value.trim(), o = document.getElementById("sxWaysO").value.trim(); if (!n) return say("Give it a name."); if (codeLike(n) || codeLike(o)) return say("That looks like a code. Write only its name."); var k = kept(), id = "own" + Date.now().toString(36); k.own = (k.own || []).concat({ id: id, n: n, o: o }).slice(0, 20); E.put(k); act.at(id); },
    "try": function (id) {
      var r = find(id); if (!r) return act.home(); var back = ' <button type="button" class="btn btn-s" style="margin-top:12px" data-w="home">Back</button>';
      if (r.w.type) return show(head("Try it: " + r.w.n, "Fetch your saved copy (" + where(r.k) + ") and type it from there, not from this screen.") + '<input id="sxWaysT" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="The code from your saved copy" placeholder="XXXX-XXXX-XXXX" style="width:100%;font-size:17px"><button type="button" class="btn btn-p" style="margin-top:12px" data-w="check" data-a="' + r.w.id + '">Check</button>' + back);
      show(head("Try it: " + r.w.n, r.w.how) + '<button type="button" class="btn btn-p" data-w="works" data-a="' + esc(id) + '">It worked</button>' + back + '<button type="button" class="btn btn-s" style="margin-top:8px" data-w="fails" data-a="' + esc(id) + '">It did not work</button>');
    },
    check: function (id, el) { var t = document.getElementById("sxWaysT"), v = t.value; if (!v.trim()) return say("Type it from your saved copy."); el.disabled = true; say("Checking\u2026"); Promise.resolve(E.check(find(id).w.type, v)).then(function (yes) { el.disabled = false; if (yes) { t.value = ""; act.works(id); } else say("That is not the same. Look again; a 0 may be an O. If the copy is wrong, save a new one today."); }, function () { el.disabled = false; say("It could not be checked just now. Try again."); }); },
    works: function (id) { edit(id, function (k) { k.ok = E.today(); }); act.home(); E.toast("It works. That is a proven way back in."); },
    fails: function (id) { edit(id, function (k) { delete k.ok; k.at = []; }); show(head("Good that you found out today", "Nothing is lost while you are still signed in. Make a new code where this one came from, put it in its place, then say here where it is.") + '<button type="button" class="btn btn-p" data-w="at" data-a="' + esc(id) + '">Say where the new one is</button> <button type="button" class="btn btn-s" data-w="home">Later</button>'); },
    print: function () {
      var d = document.createElement("div"), s = document.createElement("style"), end = function () { d.remove(); s.remove(); window.removeEventListener("afterprint", end); }; d.id = "sxWaysPaper"; d.innerHTML = paper(rows(E.have(), kept(), Date.now()), E.today());
      s.textContent = "#sxWaysPaper{display:none}@media print{body>*:not(#sxWaysPaper){display:none!important}html,body{background:#fff!important}#sxWaysPaper{display:block!important;color:#000;background:#fff;font:12pt/1.45 Georgia,serif;padding:0}#sxWaysPaper h1{font-size:20pt}#sxWaysPaper h2{font-size:13pt;margin:12pt 0 2pt;break-after:avoid}#sxWaysPaper p{margin:2pt 0}}";
      document.head.appendChild(s); document.body.appendChild(d); window.addEventListener("afterprint", end); setTimeout(function () { try { window.print(); } catch (e) { end(); } }, 200);
    }
  };
})(typeof window === "undefined" ? globalThis : window);
