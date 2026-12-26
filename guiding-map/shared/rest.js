/* SecuRAX rest and sounds (owner 2026-12-26: "white noise app is the suggestion somewhere. Don't rely on things"). The app used to send people to a
   white-noise app and to a video site for a guided rest; both are here now, made on the device: no download, no account, no network, no advert.
   This file is the sound and the words, with no screen of its own (that is gmRest in ops.js):
     SXRest.make(kind, secs, rate)  one seamless loop as samples. Pure.
     SXRest.wav(samples, rate)      the same as a file in memory, so a plain <audio> plays it: that goes on with the screen off, where a synth would stop
     SXRest.player()                play, pause, fade, stop at a time; the phone's own lock-screen buttons work
     SXRest.GUIDES                  the guided rests, as timed lines
   Held by tests/test_rest.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXRest) return;
  var R = window.SXRest = {}, RATE = 22050, SECS = 60;
  R.KINDS = { rain: ["Rain", "Steady, with drops"], sea: ["Sea", "Slow waves"], fan: ["Fan", "Even, like a room fan"], deep: ["Deep", "Low and soft"] };

  // A small, fixed random source: the same loop every time, and a test can hear it
  function rnd(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; }; }
  R.make = function (kind, secs, rate) {
    if (!R.KINDS[kind]) return null; secs = secs || SECS; rate = rate || RATE;
    var n = Math.round(secs * rate), x = Math.round(Math.min(2, secs / 4) * rate), a = new Float32Array(n + x), w = rnd(kind.length * 7919 + kind.charCodeAt(0)), i, v, low = 0, mid = 0, b0 = 0, b1 = 0, b2 = 0, drop = 0, ring = 0, ph = 0, k = 1 / rate;
    var c = function (hz) { return 1 - Math.exp(-2 * Math.PI * hz * k); }, cl = c(110), cm = c(700), waves = Math.max(1, Math.round(secs / 10));
    for (i = 0; i < n + x; i++) {
      v = w(); b0 = 0.997 * b0 + v * 0.029591; b1 = 0.985 * b1 + v * 0.032534; b2 = 0.950 * b2 + v * 0.048056; var pink = (b0 + b1 + b2 + v * 0.05) * 2.2;
      low += (v - low) * cl; mid += (v - mid) * cm;
      if (kind === "deep") a[i] = low * 7;
      else if (kind === "fan") a[i] = low * 3.2 + mid * 0.9 + 0.05 * Math.sin(2 * Math.PI * 98 * i * k);
      else if (kind === "sea") { var s = 0.5 - 0.5 * Math.cos(2 * Math.PI * waves * i / n), up = s * s; a[i] = low * (2.4 + 2.2 * s) + mid * 1.5 * up + (v - mid) * 0.10 * up * s; }
      else {   // rain: a soft wash, and drops that each ring for a few thousandths of a second
        if (w() > 0.9984) { drop = 0.5 + 0.5 * Math.abs(w()); ring = 900 + 2200 * Math.abs(w()); ph = 0; }
        drop *= 0.9955; ph += 2 * Math.PI * ring * k; a[i] = (pink - low) * 0.55 + drop * 0.16 * Math.sin(ph);
      }
    }
    // the end melts into the beginning, so the loop has no seam
    var out = new Float32Array(n), top = 0; for (i = 0; i < n; i++) { v = a[i]; if (i < x) { var t = i / x * Math.PI / 2; v = a[i] * Math.sin(t) + a[n + i] * Math.cos(t); } out[i] = v; if (Math.abs(v) > top) top = Math.abs(v); }
    for (i = 0; i < n; i++) out[i] *= 0.6 / (top || 1); return out;
  };
  R.wav = function (a, rate) {
    rate = rate || RATE; var b = new ArrayBuffer(44 + a.length * 2), d = new DataView(b), s = function (o, t) { for (var i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); d.setUint32(4, 36 + a.length * 2, true); s(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, "data"); d.setUint32(40, a.length * 2, true);
    for (var i = 0; i < a.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[i])) * 32767, true); return b;
  };

  // One player for the app. State is told through on(); a sound that stops, stops everywhere.
  var me = null;
  R.player = function () {
    if (me) return me; var el = null, url = "", tick = 0, FADE = 20; me = { kind: "", playing: false, until: 0, on: null };
    function tell() { if (me.on) try { me.on(me); } catch (e) {} }
    function vol(v) { try { if (el) el.volume = Math.max(0, Math.min(1, v)); } catch (e) {} }   // an iPhone keeps its own volume; it simply stops at the time
    function check() { if (!me.playing) return; if (me.until) { var left = (me.until - Date.now()) / 1000; if (left <= 0) return me.stop(); vol(me.level * Math.min(1, left / FADE)); } tell(); }
    me.level = 1;
    me.left = function () { return me.until ? Math.max(0, Math.round((me.until - Date.now()) / 1000)) : 0; };
    // mins: 0 plays until stopped. Call it inside a tap.
    me.play = function (kind, mins, level) {
      if (!R.KINDS[kind]) return Promise.resolve(false); if (!el) { el = document.createElement("audio"); el.loop = true; el.setAttribute("playsinline", ""); el.addEventListener("timeupdate", check); el.addEventListener("pause", function () { if (me.playing) { me.playing = false; tell(); } }); el.addEventListener("play", function () { if (!me.playing && me.kind) { me.playing = true; tell(); } }); }
      if (me.kind !== kind) { me.playing = false; el.pause(); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([R.wav(R.make(kind))], { type: "audio/wav" })); el.src = url; }
      me.kind = kind; me.level = level || 1; me.until = mins ? Date.now() + mins * 60000 : 0; vol(me.level); me.playing = true; clearInterval(tick); tick = setInterval(check, 1000);
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}   // heard on an iPhone set to silent, like any sleep sound
      try { if (navigator.mediaSession) { navigator.mediaSession.metadata = new MediaMetadata({ title: R.KINDS[kind][0], artist: "Rest and sounds" }); navigator.mediaSession.setActionHandler("play", function () { me.resume(); }); navigator.mediaSession.setActionHandler("pause", function () { me.pause(); }); navigator.mediaSession.setActionHandler("stop", function () { me.stop(); }); } } catch (e) {}
      tell(); var p; try { p = el.play(); } catch (e) {} return Promise.resolve(p).then(function () { return true; }, function () { me.playing = false; tell(); return false; });
    };
    me.timer = function (mins) { me.until = mins ? Date.now() + mins * 60000 : 0; vol(me.level); tell(); };
    me.pause = function () { if (el) el.pause(); me.playing = false; tell(); };
    me.resume = function () { if (el && me.kind) { me.playing = true; Promise.resolve(el.play()).catch(function () { me.playing = false; tell(); }); tell(); } };
    me.stop = function () { clearInterval(tick); me.playing = false; me.kind = ""; me.until = 0; if (el) { el.pause(); el.removeAttribute("src"); el.load(); } if (url) { URL.revokeObjectURL(url); url = ""; } try { if (navigator.mediaSession) navigator.mediaSession.metadata = null; if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch (e) {} tell(); };
    return me;
  };

  // The guided rests: [seconds from the start, the line]. Short lines, long quiet. Read aloud and shown.
  function lines(gap, l) { return l.map(function (t, i) { return [2 + i * gap, t]; }); }
  R.GUIDES = {
    scan: { t: "Body scan", d: "10 minutes, lying down", secs: 600, lines: lines(24, ["Lie on your back. Let your arms rest by your sides.", "Close your eyes. There is nothing to do now.", "Take a slow breath in. Let it go, longer than it came in.", "Bring your attention to your toes. Only notice them.", "The soles of your feet, and your heels.", "Your ankles. Let them be heavy.", "Your lower legs. Let the floor hold them.", "Your knees, front and back.", "Your thighs. Let them sink.", "Your hips and your seat.", "Your lower back. Let it soften.", "Your stomach, rising and falling.", "Your chest. Feel one whole breath.", "Your upper back and shoulder blades.", "Your hands. Each finger, one by one.", "Your forearms and elbows.", "Your upper arms and shoulders. Let them drop.", "Your neck and throat.", "Your jaw. Let your teeth part a little.", "Your eyes and forehead. Smooth.", "Your whole body, resting at once.", "If your mind has wandered, that is normal. Come back to the breath.", "Stay here. Nothing to do.", "Begin to move your fingers and toes.", "When you are ready, open your eyes. Take your time getting up."]) },
    ground: { t: "Calm down now", d: "2 minutes, anywhere safe", secs: 120, lines: lines(18, ["Put both feet on the floor. You are here.", "Look round. Name five things you can see.", "Name four things you can hear.", "Touch three things near you.", "Notice two things you can smell.", "And one thing you can taste.", "One slow breath in, and a longer one out. That is it."]) }
  };
  // One moment of a guided rest: the line in force and the time left. Pure.
  R.at = function (id, t) { var g = R.GUIDES[id], l = "", i = -1; if (!g) return null; g.lines.forEach(function (x, n) { if (t >= x[0]) { l = x[1]; i = n; } }); return { line: l, i: i, left: Math.max(0, Math.ceil(g.secs - t)), done: t >= g.secs }; };
})();
