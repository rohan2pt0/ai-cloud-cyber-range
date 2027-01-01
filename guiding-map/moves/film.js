// The trainer on film (owner 2027-01-01: "the people are not realistic ... keep as much as a realistic, even for the trainer"). Two invented people, a man and a woman, made with AI, filmed once for each move; no real person's likeness.
// It answers the few calls the 3D view answers (moves/3d/view.js), so the workout, its voice and its count stay as they are. The picture follows the count, never the other way round.
(function (w) {
  "use strict";
  // start: he sets off; deep: the far end of the move; end: he is back. box: the part of the picture he needs (left, right, top, bottom), as shares of it
  var STAND = [0.24, 0.45, 0.03, 0.99], FLOOR = [0.2, 0.8, 0.4, 0.96];
  var F = {
    squat: { t: [0.12, 2.6, 4.96], box: STAND }, pushup: { t: [0.29, 2.7, 4.54], box: FLOOR }, row: { t: [0.04, 2.56, 5.08], box: FLOOR }, press: { t: [0.04, 2.8, 5.08], box: [0.1, 0.62, 0.03, 0.99] },
    plank: { box: FLOOR }, easy: { box: STAND, rate: 1.03 }, march: { box: STAND }, roll: { box: STAND }, idle: { box: STAND }
  }, SHE = { squat: [0.04, 2.54, 5.08], pushup: [0.33, 2.7, 4.54], row: [0.04, 2.34, 5.08], press: [0.04, 3.3, 5.1] }, LITAT = { he: { squat: [0.12, 2.83, 4.92], pushup: [0.21, 2.27, 4.12], row: [0.04, 2.73, 5.1], press: [0.08, 2.5, 5.1] }, she: { squat: [0.08, 2.77, 5.08], pushup: [0.25, 2.52, 4.46], row: [0.04, 2.23, 5.1], press: [0.04, 3.17, 5.1] } }, WARM = ["easy", "march", "roll"], LIT = ["squat", "march", "pushup", "row", "press", "plank"], DIR = "moves/film/", VW = 1344, VH = 768;
  // The same two people in a suit that shows the muscles, the working ones lit. What was not filmed that way is shown in their own clothes
  function file(n, who, lit) { if (lit && n === "easy") n = "squat"; return DIR + (who === "she" ? "she/" : "") + (lit && LIT.indexOf(n) >= 0 ? "lit-" : "") + n + ".mp4"; }
  // The new cast (owner 2027-01-01: "this set is good, utilize the same") comes first; the films above stay behind it for the day one of theirs cannot be had. Each film has its own moments
  var CAST = { he: { squat: [0.17, 2.54, 4.88], pushup: [0.21, 2.46, 4.21], row: [0.04, 2.35, 5], press: [0.3, 2.2, 4.4] }, she: { squat: [0.08, 2.58, 5], pushup: [0.33, 2.56, 4.38], row: [0.04, 2.48, 5], press: [0.04, 2.3, 4.7] } }, CASTLIT = { he: { squat: [0.17, 2.65, 5], pushup: [0.33, 2.42, 4.29], row: [0.04, 2.17, 5], press: [0.3, 2.2, 4.4] }, she: { squat: [0.08, 2.33, 4.96], pushup: [0.29, 2.62, 4.58], row: [0.04, 2.21, 5], press: [0.2, 2.4, 4.7] } };
  function first(n, who, lit) { return file(n, who, lit).replace(DIR, "moves/cast/"); }
  function clip(A) { return A.act && F[A.act] ? A.act : A.k === "warm" ? "easy" : A.k === "done" ? "idle" : A.id; }
  // Where the film should be at this moment of the count, and how fast it moves there. Pure.
  function times(name, who, lit, cast) { var h = who === "she" ? "she" : "he"; return cast && (lit ? CASTLIT : CAST)[h][name] || lit && LITAT[h][name] || who === "she" && SHE[name] || F[name].t; }
  function want(name, A, m, who, lit, cast) {
    var t = times(name, who, lit, cast); if (A.k !== "work" || !t) return null; var x = Math.max(0, Math.min(1, A.ph || 0)), turn = x >= 1 || !m;
    return A.up ? { at: t[1] + (t[2] - t[1]) * x, v: turn ? 0 : (t[2] - t[1]) / m.b } : { at: t[0] + (t[1] - t[0]) * x, v: turn ? 0 : (t[1] - t[0]) / m.a };
  }
  // The film is laid so that he fills the free part of the screen, and the room goes on past its edges. Pure.
  function lay(box, free, all) {
    var k = Math.min(free.w / ((box[1] - box[0]) * VW), free.h / ((box[3] - box[2]) * VH)), cx = free.x + free.w / 2, cy = free.y + free.h / 2; if (all.w > all.h) k = Math.min(Math.max(k, all.h / VH * 0.9), all.h / VH * 1.02);
    var W = VW * k, H = VH * k, x = cx - (box[0] + box[1]) / 2 * W, y = all.w > all.h ? all.h - H : free.y + free.h - H * Math.min(1, box[3] + 0.03);
    if (all.w > all.h && x > 0) x = 0; return { x: x, y: y, w: W, h: H };
  }
  // One film kept to the count: still, resting, or a little faster or slower so that it stays with the voice. Gives back when it last looked
  function follow(v, n, A, o, who, lit, last) {
    if (o.still || !o.run) { if (!v.paused) v.pause(); if (o.still && F[n].t) { var to = A.u > 0.5 ? times(n, who, lit, v.sxCast)[1] : 0; if (Math.abs(v.currentTime - to) > 0.1) v.currentTime = to; } return last; }
    if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } var ms = performance.now(); if (ms - last < 180) return last; last = ms;
    var g = want(n, A, (w.GM_COACH || {})[A.id], who, lit, v.sxCast), r = F[n].rate || 1, D = v.duration || 5.16; if (A.k === "cool") r = 0.8;
    if (g) { var e = g.at - v.currentTime; if (e > D / 2) e -= D; if (e < -D / 2) e += D; if (Math.abs(e) > 0.9) { v.currentTime = g.at; e = 0; } r = Math.max(0.07, Math.min(2.5, g.v + e * 1.6)); }
    if (Math.abs(r - v.playbackRate) > 0.04) v.playbackRate = r;
    return last;
  }
  // The same trainer without his studio (moves/cast/cut: his colours above, how solid he is below), for the person's own room. Sizes in dots of the film; a man of 1.76 m and a woman of 1.66 m stand 400 and 412 dots a metre
  var CUT = { he: { easy: [372, 724, 7], idle: [242, 722, 7], march: [354, 726, 7], plank: [758, 268, 7], press: [394, 720, 7], pushup: [808, 390, 7], roll: [272, 724, 7], row: [640, 472, 36], squat: [382, 728, 7] }, she: { easy: [378, 706, 7], idle: [260, 702, 7], march: [356, 714, 7], plank: [766, 296, 7], press: [536, 694, 7], pushup: [770, 416, 7], roll: [318, 704, 7], row: [684, 480, 36], squat: [390, 708, 7] } };
  function cutout(who) {
    var d = document, h = who === "she" ? "she" : "he", host = d.createElement("div"), got = {}, els = {}, bad = {}, now = "", gone = false, last = 0; host.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none"; host.setAttribute("aria-hidden", "true"); d.body.appendChild(host);
    function get(n) {
      return got[n] || (got[n] = fetch("moves/cast/cut/" + (h === "she" ? "she-" : "") + n + ".mp4").then(function (r) { if (!r.ok) throw new Error(n); return r.blob(); }).then(function (b) {
        return new Promise(function (yes, no) { if (gone) return no(new Error("closed")); var v = d.createElement("video"); v.sxCast = true; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.onloadeddata = function () { v.width = v.videoWidth; v.height = v.videoHeight; els[n] = v; yes(v); }; v.onerror = function () { URL.revokeObjectURL(v.src); v.remove(); no(new Error(n)); }; v.src = URL.createObjectURL(b); host.appendChild(v); v.load(); });
      }).catch(function (e) { bad[n] = true; throw e; }));
    }
    // The film of this moment, or null while it cannot be had: then the drawn trainer stands there
    return { who: h, draw: function (A, o) {
      var n = clip(A); if (!CUT[h][n] || bad[n]) return null; if (!els[n]) { get(n).catch(function () {}); if (!els[now]) return null; n = now; }
      var v = els[n]; if (v.readyState < 2) return null; if (n !== now) { if (els[now]) els[now].pause(); now = n; last = 0; try { v.currentTime = F[n].t && A.k === "work" ? times(n, who, false, true)[0] : 0; } catch (e) {} }
      last = follow(v, n, A, o, who, false, last); var z = CUT[h][n], k = h === "she" ? 412 : 400; return { v: v, w: z[0] / k, h: z[1] / k, low: z[2] / k };
    }, end: function () { gone = true; Object.keys(els).forEach(function (n) { els[n].pause(); URL.revokeObjectURL(els[n].src); els[n].removeAttribute("src"); }); host.remove(); } };
  }
  function stage(canvas, who, lit) {
    var d = document, host = d.createElement("div"), got = {}, blobs = {}, els = {}, now = "", gone = false, size = "", last = 0;
    host.className = "sx-film"; var made = d.createElement("small"); made.textContent = "Made with AI"; host.appendChild(made);
    function get(n) {
      return got[n] || (got[n] = load1(first(n, who, lit), n, true).catch(function (e) { if (gone) throw e; return load1(file(n, who, lit), n, false); }).catch(function (e) { delete got[n]; throw e; }));
    }
    function load1(path, n, cast) {
      var one = blobs[path] = blobs[path] || fetch(path).then(function (r) { if (!r.ok) throw new Error(n); return r.blob(); }); one.catch(function () { delete blobs[path]; });   // two moves may share a film: it is fetched once
      return one.then(function (b) {
        return new Promise(function (yes, no) { if (gone) return no(new Error("closed")); var v = d.createElement("video"); v.sxCast = cast; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.onloadeddata = function () { els[n] = v; yes(v); }; v.onerror = function () { URL.revokeObjectURL(v.src); v.remove(); no(new Error(n)); }; v.src = URL.createObjectURL(b); host.appendChild(v); v.load(); });
      });
    }
    function place(name) {
      var o = canvas.closest("#gmCoach") || canvas.parentNode, st = canvas.parentNode; if (!o || !st) return; if (host.parentNode !== o) { o.appendChild(host); o.classList.add("co-real"); }
      var a = o.getBoundingClientRect(), f = st.getBoundingClientRect(), full = !!o.querySelector(".co-say"), key = [name, a.width, a.height, f.left, f.top, f.width, f.height, full].join(); if (key === size) return; size = key;
      var all = full ? a : f, tall = all.height >= all.width, L = lay(F[name].box, { x: f.left - all.left, y: f.top - all.top, w: f.width, h: f.height }, { w: all.width, h: all.height });
      host.classList.toggle("sx-film-tall", tall); host.classList.toggle("sx-film-card", !full); host.style.cssText = "left:" + (all.left - a.left) + "px;top:" + (all.top - a.top) + "px;width:" + all.width + "px;height:" + (full && tall ? f.bottom - a.top : all.height) + "px";
      var v = els[name]; if (v) v.style.cssText = "left:" + L.x + "px;top:" + L.y + "px;width:" + L.w + "px;height:" + L.h + "px;--fl:" + (L.x > 1 ? 9 : 0) + "%;--fr:" + (L.x + L.w < all.width - 1 ? 14 : 0) + "%;--ft:" + (L.y > 1 ? 14 : 0) + "%";
    }
    function draw(_, o) {
      var A = o.now || {}, n = clip(A), v = els[n], ms = performance.now(); if (!v || v.readyState < 2) { if (F[n]) get(n).catch(function () {}); v = els[now]; n = now; if (!v) return; }
      place(n); if (n !== now) { if (els[now]) { var old = els[now]; old.classList.remove("on"); setTimeout(function () { if (els[now] !== old) old.pause(); }, 450); } now = n; v.classList.add("on"); try { v.currentTime = F[n].t && A.k === "work" ? times(n, who, lit, v.sxCast)[0] : 0; } catch (e) {} last = 0; }
      last = follow(v, n, A, o, who, lit, last);
    }
    var none = function () {}, api = { film: true, who: (who || "") + (lit ? "+lit" : ""), draw: draw, show: none, body: none, calm: none, again: none, layer: none, only: none, touch: none, turn: none, zoom: none, muscles: function () { return []; }, sharp: function () { return 1; },
      load: function (id) { if (!F[id]) return Promise.reject(new Error(id)); var a = id === "squat" ? Promise.all([get("easy"), get("squat")]) : get(id); if (id === "squat") WARM.forEach(function (n) { get(n).catch(none); }); return a.then(function () { return { id: id }; }); },
      end: function () { gone = true; Object.keys(els).forEach(function (n) { els[n].pause(); URL.revokeObjectURL(els[n].src); els[n].removeAttribute("src"); }); if (host.parentNode) host.parentNode.classList.remove("co-real"); host.remove(); } };
    return api;
  }
  w.SXFilm = { stage: stage, cutout: cutout, CUT: CUT, want: want, lay: lay, clip: clip, file: file, first: first, CAST: CAST, CASTLIT: CASTLIT, CLIPS: F };
})(window);
