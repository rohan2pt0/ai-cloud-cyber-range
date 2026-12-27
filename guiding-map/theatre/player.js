/* Theatre, the film player: our own controls on the browser's own video, so there is nothing to load and nothing to break. */
(function () {
  "use strict";
  var L = window.TL, box = document.getElementById("play"), P = null;
  var ICON = {
    back: "M15 5l-7 7 7 7", fold: "M5 9l7 7 7-7", play: "M8 5.5v13l11-6.5z", pause: "M8 5v14M16 5v14", b10: "M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5", f10: "M20 12a8 8 0 1 1-3-6.2M20 4v4.5h-4.5", cc: "M4 6h16v12H4zM8 13h3M13 13h3", gear: "M5 7h8M17 7h2M5 17h2M11 17h8M15 5v4M9 15v4",
    full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", pip: "M4 5h16v14H4zM12 12h6v5h-6z", air: "M5 17H4V5h16v12h-1M8 20l4-5 4 5z", vol: "M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11", mute: "M4 10v4h3l5 4V6L7 10zM16 9.5l5 5M21 9.5l-5 5", next: "M6 6v12l9-6zM18 6v12",
    prev: "M18 6v12L9 12zM6 6v12", plus: "M12 5v14M5 12h14", tick: "M5 12.5l4.5 4.5L19 7.5", down: "M12 4v11M7 11l5 5 5-5M5 20h14", x: "M6 6l12 12M18 6L6 18", heart: "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z", find: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.500L20 20",
    mix: "M4 7h3l9 10h4M4 17h3l2.5-2.800M13.5 9.800L16 7h4M18 4.500L20.5 7 18 9.500M18 14.500l2.5 2.5-2.5 2.5", again: "M5 11V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3", moon: "M19 14.500A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.500z", list: "M4 7h16M4 12h16M4 17h10", edit: "M5 19h4L19 9l-4-4L5 15z", info: "M12 11v6M12 7.500v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", photo: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500v.1", shelf: "M5 4v16M9.500 4v16M13 5l5.500 14.500M4 20h16", film: "M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M4 14h4M16 10h4M16 14h4", song: "M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z", bin: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"
  };
  // a small maker of elements: words go in as text, never as markup
  function h(tag, at, kids) { var e = document.createElement(tag), k; for (k in at || {}) if (at[k] != null && at[k] !== false) { if (k === "on") for (var n in at.on) e.addEventListener(n, at.on[n]); else if (k in { hidden: 1, disabled: 1, checked: 1, value: 1, muted: 1, loop: 1 }) e[k] = at[k]; else e.setAttribute(k, at[k] === true ? "" : at[k]); } [kids].flat(9).forEach(function (c) { if (c != null && c !== false) e.append(c); }); return e; }
  function icon(n) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "i i-" + n); p.setAttribute("d", ICON[n]); s.appendChild(p); return s; }
  function btn(name, i, go, cls) { return h("button", { type: "button", "class": "ib " + (cls || ""), "aria-label": name, title: name, on: { click: function (e) { e.stopPropagation(); go(e); } } }, icon(i)); }
  function set(b, i, name) { b.replaceChildren(icon(i)); b.setAttribute("aria-label", name); b.title = name; }
  var pref = { get: function (k, d) { try { var v = localStorage.getItem("theatre." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem("theatre." + k, JSON.stringify(v)); } catch (e) {} } };
  window.TU = { h: h, icon: icon, btn: btn, set: set, pref: pref };
  var probe = document.createElement("video"), can = function (k) { return !!probe.canPlayType(k); };
  // how fast this line is, measured on the film itself: up to 3 MB or 2.5 seconds
  function speed(t, list) {
    var v = list[list.length - 1], c = new AbortController(), t0, got = 0, stop = setTimeout(function () { c.abort(); }, 2500);
    if (!v) return Promise.resolve(0);
    return fetch(L.url(t.id, v.file), { headers: { Range: "bytes=0-2999999" }, signal: c.signal, cache: "no-store" }).then(function (r) { var rd = r.body.getReader(); t0 = performance.now(); return (function go() { return rd.read().then(function (x) { if (x.done) return; got += x.value.length; return go(); }); })(); }).catch(function () {}).then(function () { clearTimeout(stop); var s = (performance.now() - t0) / 1000; return got > 2e5 && s > 0 ? got * 8 / s : got ? 1e6 : 0; });
  }

  function open(t, o) {
    var swap = !!P; close(swap); o = o || {};
    var list = L.versions(t), wish = pref.get("quality", "auto"), now = null, subs = [], sub = "", hide = 0, dragging = false, saved = 0, stalls = [], tapped = 0, tapAt = 0, was = document.activeElement;
    var v = h("video", { playsinline: true, preload: "auto", "x-webkit-airplay": "allow" }), say = h("div", { "class": "cap", "aria-live": "off" }), spin = h("div", { "class": "spin" }), flash = h("div", { "class": "flash" });
    var pp = btn("Pause", "pause", toggle, "big"), t1 = h("span", { "class": "t" }, "0:00"), t2 = h("span", { "class": "t" }, L.clock(t.secs)), fill = h("i"), buf = h("b"), knob = h("u"), peek = h("div", { "class": "peek", hidden: true }, [h("div"), h("span")]);
    var bar = h("div", { "class": "bar", role: "slider", tabindex: "0", "aria-label": "Where you are", "aria-valuemin": "0" }, [h("div", { "class": "rail" }, [buf, fill].concat((t.chapters || []).slice(1).map(function (c) { return h("em", { style: "left:" + (c[0] / t.secs * 100) + "%" }); }))), knob, peek]);
    var vol = btn("Mute", "vol", function () { v.muted = !v.muted; }), full = btn("Full screen", "full", screen_), ccb = btn("Subtitles", "cc", function () { menu("subs"); }), gear = btn("Quality and speed", "gear", function () { menu("set"); });
    var pip = document.pictureInPictureEnabled ? btn("Small window", "pip", function () { (document.pictureInPictureElement ? document.exitPictureInPicture() : v.requestPictureInPicture()).catch(function () {}); }) : null, air = window.WebKitPlaybackTargetAvailabilityEvent ? btn("AirPlay", "air", function () { v.webkitShowPlaybackTargetPicker(); }) : null;
    var skip = h("button", { type: "button", "class": "pill skip", hidden: true, on: { click: function (e) { e.stopPropagation(); v.currentTime = t.skip[1]; } } }, "Skip intro"), menuBox = h("div", { "class": "menu", hidden: true, role: "dialog", "aria-label": "Choices" }), end = h("div", { "class": "end", hidden: true }), chap = h("span", { "class": "chap" });
    var ui = h("div", { "class": "ui" }, [h("div", { "class": "row up" }, [btn("Close the film", "back", close), h("h2", {}, t.title), h("span", { "class": "grow" }), air, pip]), h("div", { "class": "mid" }, [btn("Back 10 seconds", "b10", function () { jump(-10); }), pp, btn("On 10 seconds", "f10", function () { jump(10); })]),
      h("div", { "class": "low" }, [h("div", { "class": "row tl" }, [t1, bar, t2]), h("div", { "class": "row" }, [vol, chap, h("span", { "class": "grow" }), ccb, gear, full])])]);
    box.replaceChildren(v, say, spin, flash, ui, skip, menuBox, end); box.hidden = false; document.body.classList.add("playing"); if (window.TM) TM.pause();
    P = { close: close, v: v, t: t };
    function wake() { box.classList.remove("idle"); clearTimeout(hide); hide = setTimeout(function () { if (!v.paused && menuBox.hidden && !dragging && !ui.contains(document.activeElement === bar ? null : document.querySelector("#play .ib:focus-visible"))) box.classList.add("idle"); }, 3200); }
    function toggle() { v.paused ? v.play().catch(function () {}) : v.pause(); wake(); }
    function jump(s) { v.currentTime = Math.max(0, Math.min((v.duration || t.secs) - .2, v.currentTime + s)); flash.textContent = (s > 0 ? "+" : "−") + Math.abs(s) + " s"; flash.className = "flash go " + (s > 0 ? "r" : "l"); setTimeout(function () { flash.className = "flash"; }, 500); wake(); }
    function use(x, keep) {
      if (!x) return; var at = keep ? v.currentTime : o.at || 0, play = keep ? !v.paused || keep === "go" : true; now = x; v.src = L.url(t.id, x.file);
      v.addEventListener("loadedmetadata", function () { if (at > 1 && at < v.duration - 3) v.currentTime = at; v.playbackRate = pref.get("rate", 1); if (play) v.play().catch(function () { box.classList.remove("idle"); }); }, { once: true }); v.load();
    }
    v.addEventListener("error", function () { var n = L.lower(list, can, now); if (n) use(n, "go"); else { spin.hidden = true; say.textContent = "This device cannot play that film. Download it, or wait for its lighter copy."; say.className = "cap on"; } });
    v.addEventListener("waiting", function () { box.classList.add("wait"); if (v.currentTime < 1 || v.seeking || wish !== "auto") return; var n = Date.now(); stalls = stalls.filter(function (x) { return n - x < 60000; }).concat(n); if (stalls.length >= 2) { var d = L.lower(list, can, now); stalls = []; if (d) use(d, "go"); } });
    ["playing", "seeked", "canplay"].forEach(function (e) { v.addEventListener(e, function () { box.classList.remove("wait"); }); });
    v.addEventListener("play", function () { set(pp, "pause", "Pause"); end.hidden = true; wake(); }); v.addEventListener("pause", function () { set(pp, "play", "Play"); box.classList.remove("idle"); keep(); });
    v.addEventListener("volumechange", function () { set(vol, v.muted || !v.volume ? "mute" : "vol", v.muted ? "Sound on" : "Mute"); pref.set("volume", v.volume); });
    v.addEventListener("timeupdate", paint); v.addEventListener("progress", paint); v.addEventListener("ended", finish);
    function paint() {
      var d = v.duration || t.secs || 1, c = v.currentTime, i; if (!dragging) { fill.style.width = knob.style.left = c / d * 100 + "%"; t1.textContent = L.clock(c); } t2.textContent = "−" + L.clock(d - c);
      for (i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= c && v.buffered.end(i) >= c) buf.style.width = v.buffered.end(i) / d * 100 + "%";
      bar.setAttribute("aria-valuemax", Math.round(d)); bar.setAttribute("aria-valuenow", Math.round(c)); bar.setAttribute("aria-valuetext", L.clock(c) + " of " + L.clock(d));
      if (subs.length) { var x = L.cueAt(subs, c); if (say.textContent !== x) { say.textContent = x; say.className = "cap" + (x ? " on" : ""); } }
      skip.hidden = !(t.skip && t.skip.length === 2 && c >= t.skip[0] && c < t.skip[1] - 1); var ch = (t.chapters || []).filter(function (k) { return k[0] <= c + .1; }).pop(); chap.textContent = ch ? ch[1] : "";
      if (Math.abs(c - saved) > 5) keep();
    }
    function keep() { if (!v.duration) return; saved = v.currentTime; o.keep && o.keep({ id: t.id, "do": "at", t: v.currentTime, d: v.duration }); }
    function finish() {
      keep(); var n = o.next; box.classList.remove("idle"); end.replaceChildren(); end.hidden = false; var left = 8, tm = 0;
      var again = h("button", { type: "button", "class": "pill", on: { click: function () { clearInterval(tm); end.hidden = true; v.currentTime = 0; v.play(); } } }, "Watch again"), out = h("button", { type: "button", "class": "pill", on: { click: function () { clearInterval(tm); close(); } } }, "Back to the theatre");
      if (n) { var go = h("button", { type: "button", "class": "pill main", on: { click: function () { clearInterval(tm); o.open(n); } } }, "Play next: " + n.title); end.append(h("img", { src: L.wide(n), alt: "" }), go); if (pref.get("autonext", false)) { tm = setInterval(function () { if (end.hidden || !P || P.v !== v) return clearInterval(tm); go.textContent = "Playing " + n.title + " in " + --left; if (left < 1) { clearInterval(tm); o.open(n); } }, 1000); } }
      end.append(again, out); (end.querySelector("button")).focus();
    }
    // the time bar: drag anywhere, with a small picture of where you will land
    function at(e) { var r = bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
    function show(f) { var d = v.duration || t.secs || 1, s = f * d, pic = peek.firstChild; peek.hidden = false; peek.lastChild.textContent = L.clock(s); peek.style.left = Math.max(9, Math.min(91, f * 100)) + "%"; if (t.files["thumbs.jpg"] && t.step) { var n = Math.min(99, Math.floor(s / t.step)); pic.style.cssText = "background:url(" + L.url(t.id, "thumbs.jpg") + ") -" + n % 10 * 192 + "px -" + Math.floor(n / 10) * 108 + "px"; } else pic.style.display = "none"; }
    bar.addEventListener("pointerdown", function (e) { e.stopPropagation(); dragging = true; bar.setPointerCapture(e.pointerId); move(e); }); bar.addEventListener("pointermove", move);
    function move(e) { var f = at(e); if (dragging || e.pointerType === "mouse") show(f); if (dragging) { fill.style.width = knob.style.left = f * 100 + "%"; t1.textContent = L.clock(f * (v.duration || t.secs)); } wake(); }
    function drop(e) { if (dragging) { v.currentTime = at(e) * (v.duration || t.secs); dragging = false; } peek.hidden = true; } bar.addEventListener("pointerup", drop); bar.addEventListener("pointercancel", function () { dragging = false; peek.hidden = true; }); bar.addEventListener("pointerleave", function () { if (!dragging) peek.hidden = true; });
    // one tap shows or hides the controls, two on a side jump ten seconds; a mouse click plays and pauses
    box.onpointermove = function (e) { if (e.pointerType === "mouse") wake(); };
    box.onclick = function (e) {
      if (e.target.closest("button,.menu,.bar,.end")) return wake(); if (!menuBox.hidden) { menuBox.hidden = true; return; }
      if (e.pointerType === "mouse") return e.detail === 2 ? screen_() : toggle();
      var n = Date.now(), side = e.clientX < innerWidth * .36 ? -10 : e.clientX > innerWidth * .64 ? 10 : 0; if (n - tapped < 320 && side && side === tapAt) { jump(side); tapped = n; return; } tapped = n; tapAt = side; if (box.classList.contains("idle")) wake(); else if (!v.paused) box.classList.add("idle");
    };
    function screen_() { var d = document, el = d.fullscreenElement || d.webkitFullscreenElement; if (el) return (d.exitFullscreen || d.webkitExitFullscreen).call(d); var f = box.requestFullscreen || box.webkitRequestFullscreen; if (f) { var p = f.call(box); if (p && p.then) p.then(function () { if (screen.orientation && screen.orientation.lock && t.w > t.h) screen.orientation.lock("landscape").catch(function () {}); }).catch(function () {}); } else if (v.webkitEnterFullscreen) { native(); v.webkitEnterFullscreen(); } }
    function native() { [].slice.call(v.querySelectorAll("track")).forEach(function (x) { x.remove(); }); if (sub) { var k = h("track", { kind: "subtitles", srclang: sub, label: L.language(sub), src: L.url(t.id, "subs/" + sub + ".vtt"), "default": true }); v.append(k); k.track.mode = "showing"; } }
    function subtitles(code, tell) { sub = code; subs = []; say.textContent = ""; say.className = "cap"; if (tell) pref.set("sub", code || "off"); ccb.classList.toggle("on", !!code); if (code) fetch(L.url(t.id, "subs/" + code + ".vtt")).then(function (r) { return r.ok ? r.text() : ""; }).then(function (x) { if (sub === code) { subs = L.cues(x); say.lang = code; say.dir = "auto"; paint(); } }).catch(function () {}); }
    function menu(kind) {
      if (!menuBox.hidden && menuBox.dataset.k === kind) { menuBox.hidden = true; return; } menuBox.dataset.k = kind; menuBox.replaceChildren(); menuBox.hidden = false;
      function group(name, items, cur, go) { menuBox.append(h("h3", {}, name), h("div", { "class": "opts" + (items.length > 8 ? " many" : ""), role: "radiogroup", "aria-label": name }, items.map(function (i) { return h("button", { type: "button", role: "radio", "aria-checked": String(i[0] === cur), on: { click: function (e) { e.stopPropagation(); go(i[0]); menuBox.hidden = true; wake(); } } }, [h("span", {}, i[1]), i[2] ? h("small", {}, i[2]) : null]); }))); }
      if (kind === "subs") { group("Subtitles", [["", "Off"]].concat(t.subs.map(function (c) { return [c, L.language(c)]; })), sub, function (c) { subtitles(c, true); }); group("Size of the words", [["s", "Small"], ["m", "Medium"], ["l", "Large"]], pref.get("capsize", "m"), function (s) { pref.set("capsize", s); box.dataset.cap = s; }); }
      else { group("Quality", [["auto", "Best for this line", wish === "auto" && now ? now.name : ""]].concat(list.map(function (x) { return [x.file, x.name, x.need ? (x.need / 1e6).toFixed(0) + " megabits a second" : L.size(x.size)]; })), wish, function (q) { wish = q; pref.set("quality", q === "auto" ? "auto" : q); if (q === "auto") pickAuto("go"); else use(list.filter(function (x) { return x.file === q; })[0], "go"); }); group("Speed", [[.75, "Slower"], [1, "Normal"], [1.25, "1.25 ×"], [1.5, "1.5 ×"]], v.playbackRate, function (r) { v.playbackRate = r; pref.set("rate", r); }); if ((t.chapters || []).length) group("Chapters", t.chapters.map(function (c) { return [c[0], c[1], L.clock(c[0])]; }), -1, function (s) { v.currentTime = s; }); }
      var f = menuBox.querySelector("[aria-checked=true]") || menuBox.querySelector("button"); if (f) f.focus({ preventScroll: false });
    }
    function pickAuto(keepAt) { speed(t, list).then(function (s) { if (P && P.v === v) use(L.choose(list, can, s, Math.max(screen.width, screen.height) * 9 / 16 * (devicePixelRatio || 1), pref.get("saver", false)), keepAt); }); }
    function key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, hit = true;
      if (k === "Escape") { if (!menuBox.hidden) menuBox.hidden = true; else if (!document.fullscreenElement) close(); } else if ((k === " " || k === "k") && !e.target.closest("button")) toggle(); else if (k === "ArrowLeft" && !menuBox.contains(e.target) || k === "j") jump(-10); else if (k === "ArrowRight" && !menuBox.contains(e.target) || k === "l") jump(10);
      else if (k === "f") screen_(); else if (k === "m") v.muted = !v.muted; else if (k === "c") { if (sub) subtitles("", true); else menu("subs"); } else if (k === "s" && !skip.hidden) skip.click(); else if (k === "ArrowUp" && !menuBox.contains(e.target)) v.volume = Math.min(1, v.volume + .1); else if (k === "ArrowDown" && !menuBox.contains(e.target)) v.volume = Math.max(0, v.volume - .1); else if (k === "ArrowDown" || k === "ArrowUp") { var b = [].slice.call(menuBox.querySelectorAll("button")), n = b.indexOf(document.activeElement) + (k === "ArrowDown" ? 1 : -1); if (b[n]) b[n].focus(); } else hit = false;
      if (hit) { e.preventDefault(); wake(); }
    }
    document.addEventListener("keydown", key); addEventListener("pagehide", keep); if (!swap) history.pushState({ film: 1 }, ""); function gone() { close(true); } addEventListener("popstate", gone);
    P.end = function (fromBack) { clearTimeout(hide); keep(); document.removeEventListener("keydown", key); removeEventListener("pagehide", keep); removeEventListener("popstate", gone); v.pause(); v.removeAttribute("src"); v.load(); if (document.fullscreenElement) document.exitFullscreen(); box.hidden = true; box.replaceChildren(); box.className = ""; box.onclick = box.onpointermove = null; document.body.classList.remove("playing"); if (!fromBack && history.state && history.state.film) history.back(); if (was && was.focus) was.focus(); o.closed && o.closed(); };
    if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: "Theatre", artwork: L.wide(t) ? [{ src: new URL(L.wide(t), location.href).href }] : [] }); [["play", function () { v.play(); }], ["pause", function () { v.pause(); }], ["seekbackward", function () { jump(-10); }], ["seekforward", function () { jump(10); }], ["seekto", function (d) { v.currentTime = d.seekTime; }], ["nexttrack", null], ["previoustrack", null]].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a[0], a[1]); } catch (e) {} }); }
    v.volume = pref.get("volume", 1); box.dataset.cap = pref.get("capsize", "m"); ccb.hidden = !t.subs.length; subtitles(L.subFor(t.subs, pref.get("sub", ""), navigator.language)); var fixed = list.filter(function (x) { return x.file === wish; })[0]; if (fixed) use(fixed); else { wish = "auto"; box.classList.add("wait"); pickAuto(); } wake(); pp.focus({ preventScroll: true });
  }
  function close(fromBack) { var p = P; P = null; if (p && p.end) p.end(fromBack === true); }
  window.TP = { open: open, close: close, can: can, get now() { return P; } };
})();
