/* Speak and it is typed (owner 2026-12-29: "I would be more happy to speak then it gets automatically typed even when there is noise nearby"). Fetched only when
   the microphone is tapped. Since 2026-12-30 it is written down on the device itself where the person fetched the language once (hear/hear.js): nothing is sent. The
   other way stays, and one is there when the other is not: through the person's own gateway to a hosted model, still the more right one in Marathi with voices
   nearby; it says so before the first time. Nothing of the sound is kept here. Threat model `speak-and-type`. */
(function () {
  "use strict";
  // the name the model is told, by code; the app hands over each language's own name (GM_TONGUES in ops.js), so a new one is added in one place
  var NAMES = { en: "English", hi: "Hindi", mr: "Marathi", gu: "Gujarati", bn: "Bengali", ta: "Tamil", te: "Telugu", kn: "Kannada", ml: "Malayalam", pa: "Punjabi", ur: "Urdu", or: "Odia", de: "German", es: "Spanish", fr: "French", pt: "Portuguese", id: "Indonesian", ru: "Russian", ja: "Japanese", zh: "Chinese" }, MAX_S = 150, RATE = 16000, now = null;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function ask(lang) {
    var name = Object.prototype.hasOwnProperty.call(NAMES, lang) ? NAMES[lang] : "";
    return "Write down exactly what the nearest, main speaker says, " + (name ? "in " + name + ", in its own script" : "in the language they speak and its own script") + ". Other voices may be heard behind: leave them out. Put in the punctuation. Do not translate, answer, shorten or add. If nobody speaks, answer with one dash. Answer with the words only.";
  }
  // 16-bit mono at 16,000 a second: what speech needs and no more (a minute is under 2 MB). Pure.
  function wav(x, rate) {
    var b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = function (at, t) { for (var i = 0; i < t.length; i++) v.setUint8(at + i, t.charCodeAt(i)); };
    s(0, "RIFF"); v.setUint32(4, 36 + x.length * 2, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, x.length * 2, true);
    for (var i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Uint8Array(b);
  }
  function b64(u) { var o = "", i; for (i = 0; i < u.length; i += 24576) o += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 24576))); return o; }
  // What came back, made fit to be typed: the words only. Pure.
  function words(t) { t = String(t || "").replace(/^```\w*\s*|\s*```$/g, "").trim().replace(/^["\u201c]([^"\u201c\u201d]*)["\u201d]$/, "$1").trim(); return /^[-\u2013\u2014.\s]*$/.test(t) ? "" : t; }
  // Put into the text where the cursor is, with a space where one is missing. Pure.
  function into(text, at, end, w) { var a = text.slice(0, at), z = text.slice(end), l = a && !/\s$/.test(a) ? " " : "", r = z && !/^[\s.,;:!?\u0964]/.test(z) ? " " : ""; return { text: a + l + w + r + z, at: (a + l + w + r).length }; }
  function bar(html) { var p = document.getElementById("sxSpeak"); if (p) p.innerHTML = html; return p; }
  function stop() { if (!now) return; clearInterval(now.tick); if (now.stream) now.stream.getTracks().forEach(function (t) { t.stop(); }); if (now.ctx) now.ctx.close().catch(function () {}); now.stream = now.ctx = null; }
  function close() { stop(); if (now && now.stop) now.stop.abort(); now = null; var p = document.getElementById("sxSpeak"); if (p) p.remove(); }
  function fail(t) { stop(); bar('<p role="alert">' + esc(t) + '</p><div class="sx-sp-row"><button type="button" class="btn btn-p" data-sp="go">Try again</button><button type="button" class="btn btn-s" data-sp="x">Close</button></div>'); }
  // The device's own ears, for a language: 2 = here, 1 = can be fetched, 0 = not. o.far: the hosted way is there too.
  function near(o, l) { l = l == null ? o.lang() : l; return !o.ear || !Object.prototype.hasOwnProperty.call(o.ear.langs, l) ? 0 : o.ear.ready(l) ? 2 : 1; }
  function here() { return !!now && !now.far && near(now.o) === 2; }
  function keep(o) { return '<button type="button" class="btn ' + (now && now.stream ? "btn-s" : "btn-p") + '" data-sp="get">Keep my voice here (' + (+o.ear.langs[o.lang()].mb || 34) + ' MB, once)</button>'; }
  function hello(o, far) {
    if (!far && near(o) === 1) return bar('<p><b>Speak, and it is typed.</b> This device can write it down by itself. Your voice then goes nowhere, and it works with no connection.</p><div class="sx-sp-row">' + keep(o) + (o.far !== false ? '<button type="button" class="btn btn-s" data-sp="far">Use Google\u2019s model instead</button>' : "") + '<button type="button" class="btn btn-s" data-sp="x">Not now</button></div>');
    if (o.far === false) return bar('<p>Choose a language this device can write down by itself.</p><div class="sx-sp-row" role="group" aria-label="Language">' + chips(o, true) + '</div><div class="sx-sp-row"><button type="button" class="btn btn-s" data-sp="x">Not now</button></div>');
    bar('<p><b>Speak, and it is typed.</b> Your voice goes through your own machine to Google\u2019s model, only while you speak. SecuRAX keeps no recording.</p><div class="sx-sp-row"><button type="button" class="btn btn-p" data-sp="ok">Start</button><button type="button" class="btn btn-s" data-sp="x">Not now</button></div>');
  }
  function get() {
    var me = now, o = me.o, l = o.lang(); stop(); bar('<p role="status">Fetching the language <b id="sxSpP">0%</b></p><div class="sx-sp-row"><button type="button" class="btn btn-s" data-sp="x">Cancel</button></div>');
    o.ear.get(l, function (p) { var e = document.getElementById("sxSpP"); if (now === me && e) e.textContent = p + "%"; }).then(function () { if (now !== me) return; me.far = false; listen(); })
      .catch(function () { if (now === me) fail("The language could not be fetched. Nothing is lost. Try again on Wi-Fi."); });
  }
  // Where the voice goes, always in sight while it listens, with the other way beside it.
  function way() {
    var o = now.o, n = near(o), e = document.getElementById("sxSpWay"); if (!e) return;
    e.innerHTML = here() ? '<span>On this device. Your voice stays here.</span>' + (o.far !== false ? '<button type="button" class="sx-sp-l" data-sp="far">Noisy here? Use Google\u2019s model</button>' : "")
      : '<span>Through your own machine to Google\u2019s model.</span>' + (n === 2 ? '<button type="button" class="sx-sp-l" data-sp="near">Keep my voice here</button>' : n === 1 ? keep(o) : "");
  }
  // The person's own languages, and the rest one tap away. "Any": the model finds it out by itself.
  function chips(o, all) {
    var on = o.lang(), mine = o.mine(), l = o.langs().filter(function (t) { return NAMES[t[0]] && (o.far !== false || near(o, t[0])) && (all || mine.indexOf(t[0]) >= 0 || t[0] === on); }).sort(function (a, b) { var x = mine.indexOf(a[0]), y = mine.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    return l.concat(o.far !== false ? [["", "Any"]] : []).map(function (t) { return '<button type="button" class="sx-sp-l" lang="' + (t[0] || "en") + '" data-sp="l" data-l="' + t[0] + '" aria-pressed="' + (t[0] === on) + '">' + esc(t[1]) + '</button>'; }).join("") + (all ? "" : '<button type="button" class="sx-sp-l" data-sp="all">More languages</button>');
  }
  function listen() {
    var o = now.o; if (!navigator.mediaDevices || !window.AudioContext) return fail("This browser does not let a page listen. The microphone on your keyboard does the same.");
    bar('<p role="status">Starting</p>');
    navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: true, autoGainControl: true } }).then(function (st) {
      if (!now) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      now.stream = st; now.parts = []; now.n = 0; now.loud = 0; var c = now.ctx = new AudioContext(), src = c.createMediaStreamSource(st), an = c.createAnalyser(), rec = c.createScriptProcessor(4096, 1, 1), t0 = Date.now(), d = new Uint8Array(256);
      an.fftSize = 512; src.connect(an); src.connect(rec); rec.connect(c.destination); if (c.state === "suspended") c.resume();
      rec.onaudioprocess = function (e) { if (now && now.stream) { var x = e.inputBuffer.getChannelData(0); now.parts.push(new Float32Array(x)); now.n += x.length; } };
      bar('<div class="sx-sp-live"><i id="sxSpDot" aria-hidden="true"></i><span role="status">Listening <b id="sxSpT">0:00</b></span></div><div class="sx-sp-row" role="group" aria-label="Language">' + chips(o, false) + '</div>' + (o.ear ? '<div class="sx-sp-row sx-sp-way" id="sxSpWay"></div>' : "") + '<div class="sx-sp-row"><button type="button" class="btn btn-p" data-sp="done">Type it</button><button type="button" class="btn btn-s" data-sp="x">Cancel</button></div>');
      way(); now.tick = setInterval(function () {
        if (!now || !now.stream) return; an.getByteTimeDomainData(d); var m = 0, i; for (i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); now.loud = Math.max(now.loud, m); var s = Math.floor((Date.now() - t0) / 1000), e = document.getElementById("sxSpT"), dot = document.getElementById("sxSpDot");
        if (e) e.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); if (dot) dot.style.transform = "scale(" + (1 + Math.min(1, m / 40)) + ")"; if (s >= MAX_S) done();
      }, 100);
    }).catch(function (e) { if (now) fail(e && e.name === "NotAllowedError" ? "The microphone is off for this page. Allow it in the browser\u2019s site settings, or use the microphone on your keyboard." : "No microphone was found."); });
  }
  function to16(parts, n, rate) {
    var all = new Float32Array(n), at = 0; parts.forEach(function (p) { all.set(p, at); at += p.length; }); if (rate === RATE) return Promise.resolve(all);
    var c = new OfflineAudioContext(1, Math.max(1, Math.ceil(n * RATE / rate)), RATE), b = c.createBuffer(1, n, rate), s = c.createBufferSource(); b.getChannelData(0).set(all); s.buffer = b; s.connect(c.destination); s.start(); return c.startRendering().then(function (r) { return r.getChannelData(0); });
  }
  function done() {
    var me = now; if (!me || !me.stream) return; var rate = me.ctx.sampleRate, parts = me.parts, n = me.n, quiet = me.loud < 3; stop(); if (quiet || n < rate * 0.3) return fail("Nothing was heard. Hold the phone nearer and try again.");
    bar('<p role="status">Writing it down</p><span class="sx-wait sx-own" aria-hidden="true"><i></i><i></i><i></i></span>');
    var typed = function (w) { if (now !== me) return; if (!w) return fail("No words were heard. Try again a little nearer."); close(); me.o.put(w); };
    if (here()) return to16(parts, n, rate).then(function (x) { me.parts = null; return me.o.ear.write(me.o.lang(), x); }).then(function (w) { typed(words(w)); }).catch(function () {
      if (now !== me) return; if (me.o.far !== false && me.o.ok()) { bar('<p role="status">Writing it down through Google\u2019s model</p>'); return hosted(); }     // agreed to before, so it may stand in
      fail("This device could not write it down just now. Nothing was sent. Close other apps and try again.");
    });
    return hosted();
    function hosted() { to16(parts, n, rate).then(function (x) { me.parts = null; return me.o.send({ model: "hearing", temperature: 0, max_tokens: 3000, messages: [{ role: "user", content: [{ type: "text", text: ask(me.o.lang()) }, { type: "input_audio", input_audio: { data: b64(wav(x, RATE)), format: "wav" } }] }] }); })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(r.status === 402 || r.status === 429 ? "This month\u2019s limit for paid models is reached. The microphone on your keyboard still works." : (j.error && j.error.type) === "ai_suspended" ? "AI is switched off on your machine." : "It could not be written down just now. Try again in a minute."); return words(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content); }); })
      .then(typed)
      .catch(function (e) { if (now === me) fail(navigator.onLine === false ? "There is no connection. What you said was not kept. The microphone on your keyboard may work offline." : /limit|switched|written/.test(e.message) ? e.message : "It could not be written down just now. Try again in a minute."); }); }
  }
  // A recording (a voice note, a meeting): other people's voices are in it, so it is written down on this device or not at all.
  function ask2() {
    var o = now.o, n = near(o), any = o.ear && Object.keys(o.ear.langs).length; if (!any) return bar('<p role="alert">A recording is written down only on this device, and your machine has no language for that yet. Nothing was sent.</p><div class="sx-sp-row"><button type="button" class="btn btn-s" data-sp="x">Close</button></div>');
    bar('<p><b>Which language is spoken?</b> It is written down on this device. Nobody\u2019s voice is sent.</p><div class="sx-sp-row" role="group" aria-label="Language">' + chips(o, false) + '</div><div class="sx-sp-row"><button type="button" class="btn btn-p" data-sp="file"' + (n ? "" : " disabled") + '>' + (n === 1 ? "Fetch it (" + (+o.ear.langs[o.lang()].mb || 34) + " MB, once) and write it down" : "Write it down") + '</button><button type="button" class="btn btn-s" data-sp="x">Not now</button></div>');
  }
  function write2() {
    var me = now, o = me.o, l = o.lang(), first = near(o) === 1 ? o.ear.get(l, function (p) { var e = document.getElementById("sxSpP"); if (now === me && e) e.textContent = "Fetching the language, " + p + "%"; }) : Promise.resolve();
    me.stop = new AbortController(); bar('<p role="status" id="sxSpP">Opening it</p><span class="sx-wait sx-own" aria-hidden="true"><i></i><i></i><i></i></span><div class="sx-sp-bar" aria-hidden="true"><i id="sxSpB"></i></div><p id="sxSpW" class="sx-sp-w"></p><div class="sx-sp-row"><button type="button" class="btn btn-s" data-sp="stop">Stop here</button></div>');
    first.catch(function () { throw new Error("line"); }).then(function () { if (now !== me) throw new Error("closed"); return o.ear.file(l, me.file, function (p, w) {
      if (now !== me) return; var a = document.getElementById("sxSpP"), b = document.getElementById("sxSpB"), c = document.getElementById("sxSpW"); if (a) a.textContent = "Writing it down, " + p + "%"; if (b) b.style.width = p + "%"; if (c) c.textContent = w.slice(-14).map(function (x) { return x.text; }).join(" "); }, me.stop.signal); })
      .then(function (t) { if (now !== me) return; if (!t) return me.stop.signal.aborted ? close() : fail2("No words were heard in it. Was it another language?"); close(); o.put(t); })
      .catch(function (e) { if (now === me) fail2(e.message === "line" ? "The language could not be fetched. Nothing is lost. Try again on Wi-Fi." : e.name === "TooLong" ? "This kind of file can be up to 30 minutes long. Cut it in two, or save it as MP3." : "This recording could not be opened here. The file itself is untouched."); });
  }
  function fail2(t) { bar('<p role="alert">' + esc(t) + '</p><div class="sx-sp-row"><button type="button" class="btn btn-p" data-sp="again">Try again</button><button type="button" class="btn btn-s" data-sp="x">Close</button></div>'); }
  window.SXSpeak = {
    wav: wav, words: words, into: into, ask: ask, close: close,
    // o: { at: the element the bar goes before, langs() [[code, own name]], mine() codes, lang(), setLang(l), ok(), say(), send(body) -> Response, put(words),
    //      far: false where there is no hosted way, ear: { langs {code: {mb}}, ready(l), get(l, tell), write(l, sound) } where the device can hear by itself }
    open: function (o, file) {
      if (now) { close(); if (!file) return; } now = { o: o, file: file || null }; if (file) o.far = false; var p = document.createElement("div"); p.id = "sxSpeak"; p.setAttribute("role", "group"); p.setAttribute("aria-label", "Speak"); o.at.parentNode.insertBefore(p, o.at);
      if (!document.getElementById("sxSpeakCss")) { var s = document.createElement("style"); s.id = "sxSpeakCss"; s.textContent = "#sxSpeak{flex:0 0 auto;padding:14px 16px;border-radius:18px;background:var(--cardAlt);border:1px solid var(--border);display:grid;gap:12px;font-size:16px}#sxSpeak p{margin:0;line-height:1.45}.sx-sp-row{display:flex;flex-wrap:wrap;gap:8px}.sx-sp-row .btn{flex:1 1 auto;min-height:48px}.sx-sp-live{display:flex;align-items:center;gap:16px;min-height:36px;padding-left:8px}.sx-sp-live i{width:14px;height:14px;border-radius:50%;background:#e5484d;transition:transform .1s}.sx-sp-way{align-items:center;font-size:15px}.sx-sp-way .btn{flex:0 1 auto}.sx-sp-bar{height:6px;border-radius:3px;background:var(--border);overflow:hidden}.sx-sp-bar i{display:block;height:100%;width:0;border-radius:3px;background:var(--sx-sel-solid,#8ab4f8);transition:width .3s}#sxSpeak .sx-sp-w{min-height:2.9em;color:var(--muted)}.sx-sp-l{min-height:44px;padding:0 15px;border-radius:22px;border:1px solid var(--border);background:transparent;color:var(--text);font:inherit;cursor:pointer}.sx-sp-l[aria-pressed=true]{background:var(--sx-sel,rgba(138,180,248,.28));border-color:transparent;font-weight:600}@media(prefers-reduced-motion:reduce){.sx-sp-live i{transition:none}}"; document.head.appendChild(s); }
      p.addEventListener("click", function (e) { var b = e.target.closest("[data-sp]"), k = b && b.getAttribute("data-sp"); if (!k || !now) return; if (k === "x") close(); else if (k === "file") write2(); else if (k === "again") ask2(); else if (k === "stop") { if (now.stop) now.stop.abort(); b.disabled = true; } else if (k === "ok") { o.say(); now.far = true; listen(); } else if (k === "get") get(); else if (k === "near") { now.far = false; way(); } else if (k === "far") { now.far = true; if (!o.ok()) { stop(); hello(o, true); } else if (now.stream) way(); else listen(); } else if (k === "go") listen(); else if (k === "done") done(); else if (k === "all") { b.parentNode.innerHTML = chips(o, true); } else if (k === "l") { o.setLang(b.getAttribute("data-l")); if (now.file) return ask2(); if (!here() && (o.far === false || !o.ok())) { stop(); return near(o) === 2 ? listen() : hello(o); } way(); [].forEach.call(p.querySelectorAll(".sx-sp-l"), function (x) { x.setAttribute("aria-pressed", x === b); }); } });
      if (file) ask2(); else if (here() || o.far !== false && o.ok()) listen(); else hello(o);
    }
  };
  window.addEventListener("pagehide", close); document.addEventListener("visibilitychange", function () { if (document.hidden && now && now.stream) close(); });   // never listening behind the person's back
})();
