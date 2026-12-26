/* SecuRAX shared immersive engine (owner 2026-12-26: "a dedicated engine for immersive reality ... XR, VR, AR"; reuse-first, amoeba).
   One place for what every app needs to show something real: what this device can do, how much picture it can carry, sound that sits under the
   person's music, and a real 3D model placed in their room by the viewer their phone already has. No library ships in the app for it.

   The rails for more, each on an open standard, so nothing is rebuilt when a headset arrives (governance/immersive.json says when, and which
   vetted open-source part to add then):
     the model   glTF 2.0 (.glb) and USD (.usdz), life size in metres, bones named as VRM 1.0 humanoid: any engine, any avatar
     the moment  SXImmersive.frame(A): the coach's clock as model + clip + seconds + words. A headset scene draws THIS; the words, the count,
                 the safety rules (shared/body.js) and the sound stay the same everywhere
     the space   WebXR where a browser has it: xr() asks, and answers no quietly on an iPhone, whose way in is AR Quick Look
   Held by tests/test_immersive.js and governance/tests/test_immersive_registry.py. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXImmersive) return;
  var I = window.SXImmersive = {};

  // How much picture this device can carry: "lite" halves it in memory, "hi" fetches the sharper one. Pure.
  I.tier = function (d) {
    d = d || {}; if (d.save || /(^|-)2g|^3g/.test(d.net || "")) return d.mem && d.mem <= 2 ? "lite" : "std";
    if ((d.mem && d.mem <= 2) || (d.cores && d.cores <= 2)) return "lite";
    if ((d.mem ? d.mem >= 6 : true) && d.cores >= 6 && (d.px || 0) >= 800) return "hi"; return "std";
  };
  I.device = function () { var c = navigator.connection || {}; return { mem: navigator.deviceMemory, cores: navigator.hardwareConcurrency, save: !!c.saveData, net: c.effectiveType, px: Math.min(innerWidth, innerHeight) * (window.devicePixelRatio || 1) }; };

  // A real 3D model in the person's own room, by the viewer the phone already has: "quicklook" (iPhone, iPad), "scene" (Android), or "" (none).
  I.ar = function (nav, doc) {
    nav = nav || navigator; doc = doc || document; var ua = nav.userAgent || "";
    try { var a = doc.createElement("a"); if (a.relList && a.relList.supports && a.relList.supports("ar")) return "quicklook"; } catch (e) {}
    return /Android/.test(ua) && /Chrome\/\d/.test(ua) && !/; wv\)/.test(ua) ? "scene" : "";
  };
  I.MODELS = { squat: "moves/3d/athlete-squat", pushup: "moves/3d/athlete-pushup", plank: "moves/3d/athlete-plank" };
  // The address each viewer opens. Only a public model file is named: no person, no data, no question mark of ours. Pure.
  I.arLink = function (kind, base, title, back) {
    if (kind === "quicklook") return base + ".usdz#allowsContentScaling=0";
    if (kind === "scene") return "intent://arvr.google.com/scene-viewer/1.0?file=" + encodeURIComponent(base + ".glb") + "&mode=ar_preferred&resizable=false&title=" + encodeURIComponent(title || "") + "#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;" + (back ? "S.browser_fallback_url=" + encodeURIComponent(back) + ";" : "") + "end;";
    return "";
  };
  I.place = function (id, title) {
    var k = I.ar(), m = I.MODELS[id]; if (!k || !m) return false; var a = document.createElement("a"); a.href = I.arLink(k, new URL(m, location.origin + location.pathname).href, title, location.origin + location.pathname);
    if (k === "quicklook") { a.rel = "ar"; a.appendChild(document.createElement("img")); }   // Safari opens the viewer only for a link that holds a picture
    a.style.display = "none"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000); return true;
  };

  // A headset or a see-through phone session, where the browser offers one. Never asks for permission by itself.
  I.xr = function () { var x = navigator.xr, ask = function (m) { return x && x.isSessionSupported ? x.isSessionSupported(m).catch(function () { return false; }) : Promise.resolve(false); }; return Promise.all([ask("immersive-vr"), ask("immersive-ar")]).then(function (r) { return { vr: !!r[0], ar: !!r[1] }; }); };
  // One moment of a workout (gmCoachAt) for any 3D scene: which file, which clip, how far into it, and what to say. Pure.
  I.PACE = { squat: [3, 0.5, 2, 0.5], pushup: [3, 0.5, 2, 0.5], plank: [4, 0, 4, 0] };
  I.frame = function (A) {
    var p = I.PACE[A.id], t = 0; if (!p || !I.MODELS[A.id]) return null;
    // u is where the body is: 0 at the start pose, 1 at the end; the clip eases the same way, so its time is the eased curve read backwards
    var u = Math.max(0, Math.min(1, A.u || 0)), lo = 0, hi = 1; for (var i = 0; i < 20; i++) { var x = (lo + hi) / 2; if (x * x * (3 - 2 * x) < u) lo = x; else hi = x; } t = lo * p[0];
    return { model: I.MODELS[A.id] + ".glb", clip: A.id, time: Math.round(t * 1000) / 1000, step: A.k, words: A.cue, count: A.big, of: A.of || "", tip: A.tip };
  };

  // Sound made on the device, no files. It is ambient, so the person's own music goes on; a tone follows an effort for as long as it lasts.
  // mode: voice | tones | off. quiet: a test is driving the page.
  I.sound = function (mode, quiet) {
    var ac = null, me = { mode: mode };
    function on() { if (me.mode === "off" || quiet) return null; try { if (!ac) { if (navigator.audioSession) navigator.audioSession.type = "ambient"; ac = new (window.AudioContext || window.webkitAudioContext)(); } if (ac.state === "suspended") ac.resume(); } catch (e) { ac = null; } return ac; }
    function tone(f1, f2, d, g, type) { var a = on(); if (!a) return; var o = a.createOscillator(), v = a.createGain(), t = a.currentTime; o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + Math.min(0.18, d / 4)); v.gain.setValueAtTime(g, t + d * 0.7); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v); v.connect(a.destination); o.start(t); o.stop(t + d + 0.05); o.onended = function () { o.disconnect(); v.disconnect(); }; }
    me.wake = on;
    me.play = function (k, d) { if (k === "tick") tone(660, 660, 0.14, 0.16); else if (k === "go") { tone(880, 880, 0.35, 0.2); } else if (k === "up") tone(196, 294, d, 0.07, "triangle"); else if (k === "down") tone(294, 196, d, 0.05, "triangle"); else if (k === "done") [523, 659, 784].forEach(function (f, i) { setTimeout(function () { tone(f, f, 0.6, 0.14); }, i * 170); }); };
    me.say = function (w) { if (me.mode !== "voice" || quiet) return; try { var y = window.speechSynthesis; if (!y) return; if (y.speaking || y.pending) y.cancel(); var u = new SpeechSynthesisUtterance(w), vs = y.getVoices() || [], en = vs.filter(function (v) { return /^en/i.test(v.lang) && v.localService; }), v = en.filter(function (v) { return /en[-_]IN/i.test(v.lang); })[0] || en[0]; if (v) u.voice = v; u.lang = v ? v.lang : "en-IN"; u.rate = 0.95; u.volume = 1; y.speak(u); } catch (e) {} };
    me.hush = function () { try { if (window.speechSynthesis && !quiet) speechSynthesis.cancel(); } catch (e) {} };
    me.end = function () { me.hush(); if (ac) { try { ac.close(); } catch (e) {} ac = null; } try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch (e) {} };
    return me;
  };
})();
