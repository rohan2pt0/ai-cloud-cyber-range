// Face the Room (owner 2026-12-29): a hard meeting before the real one. Three people ask, wait, nod and break in; you answer aloud. Who they are, their voices and the room change each time (cast.js). Your sound is turned
// into one loudness number twenty times a second and is gone: nothing is recorded, kept or sent (threat model presence). The words are never judged.
import { ROOMS, CAP, AIM, shape, advice, most, NEXT, cutAt } from "./room-core.js";
const el = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === "button") { e.type = "button"; e.onclick = on; } return e; };
const COUNT = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const script = src => new Promise((yes, no) => { const s = document.createElement("script"); s.src = src; s.onload = yes; s.onerror = no; document.head.append(s); });
const tier = () => { const m = navigator.deviceMemory, c = navigator.hardwareConcurrency; return (m && m <= 2) || (c && c <= 2) ? "lite" : "std"; };

async function ear() {   // the microphone as one number: how loud, now
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } }), ctx = new AudioContext(), an = ctx.createAnalyser(), buf = new Float32Array(1024); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an); if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return { now() { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }, off() { stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); } };
}
export function speak(text, who, mute) {   // the device's own voice; where it has none the words are on the screen long enough to read
  const least = text.split(/\s+/).length * 0.36 + 1.2; let stop = () => {};
  const said = new Promise(yes => { let t = setTimeout(yes, least * 1000); stop = () => { clearTimeout(t); try { speechSynthesis.cancel(); } catch (e) {} yes(); };
    if (mute || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(text), all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && v.localService); if (all.length) u.voice = all[who % all.length]; u.lang = u.voice ? u.voice.lang : "en"; u.pitch = [1, 0.78, 1.16][who]; u.rate = 0.97;
      u.onstart = () => { clearTimeout(t); t = setTimeout(yes, (least * 2 + 6) * 1000); }; u.onend = () => { clearTimeout(t); yes(); }; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} });
  return { said, stop };
}

// open({page, say, end}): page shows the calm pages of Presence, end goes back to them. Returns a function that leaves at once.
export function open(host, which = "breach", id = typeof which === "string" ? which : "") {   // the name of a room here, or a whole room (stories.js) and its name
  const R = typeof which === "object" ? which : ROOMS[which], slow = matchMedia("(prefers-reduced-motion: reduce)").matches; let mic = null, view = null, stage = null, raf = 0, left = false, voice = null, session = null, mute = false, loop = 0, cast = null, score = null; const keys = [], room = import("./cast.js").then(async C => { cast = C.draw(); who(C); const s = await C.sound(document.baseURI); s.ready(cast); return s; }).catch(() => null); let sounds = null; room.then(s => { sounds = s; if (s) mute = !s.wanted(); });
  const play = (what, ...a) => { try { if (score) score[what](...a); } catch (e) {} };   // music never stops a meeting
  const leave = () => { left = true; quiet(); if (session) session.end().catch(() => {}); };
  const quiet = () => { clearInterval(loop); if (voice) voice.stop(); const old = sounds; score = null; if (old) setTimeout(() => old.end(), left ? 0 : 6500); if (mic) { mic.off(); mic = null; } cancelAnimationFrame(raf); if (view) { view.end(); view = null; } if (stage) { stage.remove(); stage = null; } document.documentElement.classList.remove("in-room"); };
  // Who you would like to face: a boardroom or a design studio. Remembered, and never asked again unless you change it
  const casts = el("div", "chips"); casts.setAttribute("role", "group"); casts.setAttribute("aria-label", "Who is in the room"); casts.hidden = true;
  function who(C) { const now = C.style(); casts.hidden = false; casts.replaceChildren(...Object.keys(C.KINDS).map(k => { const b = el("button", "chip", C.KINDS[k].name, () => { C.choose(k); cast = C.draw(); if (sounds) sounds.ready(cast); who(C); casts.children[Object.keys(C.KINDS).indexOf(k)].focus(); }); b.setAttribute("aria-pressed", String(k === now)); return b; })); }
  function intro() {
    const l = el("ul", "facts"); R.brief.forEach(t => l.append(el("li", "", t))); const go = el("button", "b", "Walk in", () => walk(true)), ar = el("button", "b q", "At my own table", () => walk(true, true)); ar.hidden = true;
    const others = host.others ? host.others(R) : null; if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported("immersive-ar").then(y => { ar.hidden = !y; }, () => {});
    host.page(el("p", "", "Face the room"), el("h1", "", R.name), l, el("p", "", "Three people, " + COUNT[R.asks.length] + " questions, about " + COUNT[R.asks.length + 1] + " minutes. Answer aloud, as you would there. They may break in."), casts, go, ar, el("button", "b q", "Walk in without the microphone", () => walk(false)), el("p", "", "Your voice is measured on this device as loudness only. Nothing is recorded or sent, and your words are not judged."), others);
  }
  // Their words: the voice made for whoever sits there, with lips that follow it; else the device's own voice; else the words on the screen, long enough to read
  function talk(k, q, cut) {
    const text = cut ? q.cut : q.ask; let line = null, off = false, other = null; const early = setTimeout(() => begin(null), 1400); let begun = false, finish; const said = new Promise(y => { finish = y; });
    const begin = l => { if (begun || off) return; begun = true; clearTimeout(early); line = l; if (view) view.talk(q.who, l ? l.lips : null, !!cut); if (l) { l.done.then(finish); l.play(); } else { other = speak(text, q.who, mute); other.said.then(finish); } };
    if (!sounds || !score || mute) begin(null); else sounds.say(cast, q.who, id, k, cut, text).then(begin, () => begin(null)); return { said, stop() { off = true; clearTimeout(early); if (line) line.stop(); if (other) other.stop(); finish(); }, get made() { return !!line; } };
  }
  async function walk(hear, own) {
    try { score = sounds && sounds.open(); } catch (e) { score = null; } play("mood", "room", 5); play("hit", "door");   // inside the tap, or a phone stays silent
    const s = stage = el("div", "room"), cv = el("canvas"), top = el("div", "room-top"), foot = el("div", "room-foot"); s.setAttribute("role", "dialog"); s.setAttribute("aria-label", R.name); cv.setAttribute("aria-hidden", "true");
    const say = el("button", "ic", "🔊", () => { mute = !mute; face(); play("sound", !mute); if (mute && window.speechSynthesis) speechSynthesis.cancel(); }), face = () => { say.textContent = mute ? "🔇" : "🔊"; say.setAttribute("aria-label", mute ? "Turn the sound on" : "Turn the sound off"); }, x = el("button", "ic", "✕", () => host.end()); face(); x.setAttribute("aria-label", "Leave the room");
    top.append(x, say); s.append(cv, top, foot); document.body.append(s); document.documentElement.classList.add("in-room"); foot.append(el("p", "room-who", "The door opens")); x.focus({ preventScroll: true });
    let drag = null; cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!drag || !view) return; view.turn(e.clientX - drag[0], e.clientY - drag[1]); drag = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
    const want = own ? navigator.xr.requestSession("immersive-ar", { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay"], domOverlay: { root: s } }).catch(() => null) : null;   // asked inside the tap, or the browser refuses
    let note = ""; if (hear) try { const m = await ear(); if (left) return m.off(); mic = m; } catch (e) { note = e && e.name === "NotAllowedError" ? "The microphone is off for this page, so nothing is measured. Answer aloud all the same." : "No microphone was found, so nothing is measured. Answer aloud all the same."; }
    session = want ? await want : null; if (left) return session && session.end().catch(() => {});
    try { if (!window.SXRoom) await script("moves/3d/room.js"); if (left) return; view = window.SXRoom(cv, tier()); view.calm(slow); await view.load("moves/people/", cast || undefined); if (left) return; }
    catch (e) { if (view) { try { view.end(); } catch (q) {} } view = null; cv.hidden = true; s.classList.add("plain"); }   // no 3D here: the same meeting, in words
    if (view) { const t0 = performance.now(), beat = () => { if (!view) return; view.draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(beat); }; beat(); }
    if (own && session && view) await place(s, foot); else if (own) note = note || "Your phone did not open the room view, so they are here on the screen.";
    if (left) return; if (note) { foot.replaceChildren(el("p", "room-who", note), el("button", "b", "Go on", () => ask(0))); } else ask(0);
  }
  function place(s, foot) {
    s.classList.add("own"); s.addEventListener("beforexrselect", e => { if (e.target.closest("button")) e.preventDefault(); }); foot.replaceChildren(el("p", "room-who", "Point at a clear floor and move the phone slowly"));
    return new Promise(yes => { view.room(session, { found() { foot.replaceChildren(el("p", "room-who", "Tap to seat them there")); }, placed: yes, end() { session = null; s.classList.remove("own"); yes(); } }).catch(() => { if (session) session.end().catch(() => {}); yes(); }); });
  }
  async function ask(k) {
    const q = R.asks[k], foot = stage.querySelector(".room-foot"), by = q.by || R.people[q.who], who = el("p", "room-who", by), text = el("p", "room-ask", q.ask), b = el("button", "b", "Answer now", () => voice.stop()); foot.replaceChildren(who, text, b); foot.setAttribute("aria-live", "polite");
    if (view) { view.listen(false); view.bored(q.who, false); } play("mood", q.cut || k === R.asks.length - 1 ? "press" : "room"); play("hush", 0.28); voice = talk(k, q); await voice.said; if (left || !stage) return; play("hush", true, 0.5);   // while you have the floor there is no music at all
    const levels = [], began = performance.now(); let cut = false, held = false, nod = 0, over = false, lost = 0; const secs = () => (performance.now() - began) / 1000 - lost, bar = el("div", "room-time"), fill = el("i"); bar.append(fill); bar.setAttribute("aria-hidden", "true");
    const fin = () => { clearInterval(loop); if (voice) voice.stop(); if (view) { view.listen(false); view.level(0); R.people.forEach((p, i) => view.bored(i, false)); } if (left || !stage) return; after(k, mic ? shape(levels) : null); };
    who.textContent = "You have the floor"; b.textContent = "That is my answer"; b.onclick = () => { if (performance.now() - began > 700) fin(); };   /* the same button a moment ago said Answer now: a tap meant for that never ends an answer */ b.before(bar); if (view) view.listen(true);
    loop = setInterval(async () => {
      if (held) return; const t = secs(), v = mic ? mic.now() : 0; if (mic) { while (levels.length < t / 0.05) levels.push(v); if (view) view.level(v); } fill.style.width = Math.min(100, t / CAP * 100) + "%"; bar.classList.toggle("late", t > AIM + 15);
      if (view && t - nod > 7) { nod = t; view.nod((q.who + Math.floor(t / 7)) % 3); } if (!over && t > AIM + 15) { over = true; if (view) view.bored(2, true); }
      if (cutAt(q, t, cut)) { cut = held = true; const from = performance.now(); who.textContent = by + " breaks in"; text.textContent = q.cut; play("hit", "turn"); voice = talk(k, q, true); await voice.said; if (left || !stage) return; lost += (performance.now() - from) / 1000; held = false; who.textContent = "You have the floor"; if (view) view.listen(true); return; }   // their turn is not counted as your silence
      if (t > CAP) fin();
    }, 50);
  }
  function after(k, s) {
    const q = R.asks[k], a = advice(s); play("mood", a.key === "good" ? "held" : "room"); play("hush", false); if (a.key === "good") play("hit", "good"); const l = el("ul", "facts"), foot = stage.querySelector(".room-foot"), last = k === R.asks.length - 1, m = el("details"); keys[k] = a.key; q.hold.forEach(t => l.append(el("li", "", t))); m.append(el("summary", "", q.model ? "Hear one good way" : "What happens without them"), ...(q.model ? [el("p", "", q.model)] : [q.miss.map(t => el("p", "", t))].flat()));
    foot.replaceChildren(el("p", "room-who", "One thing"), el("p", "room-ask", a.text), el("p", "room-who", "A strong answer holds"), l, m, el("button", "b", last ? "Finish" : "Next question", () => (last ? over() : ask(k + 1))), el("button", "b q", "Say it again", () => ask(k)));
  }
  function over() {
    const top = most(keys), steady = keys.filter(k => k === "good").length; play("mood", "held", 2); play("hush", false, 1); play("hit", "arrive"); quiet(); if (session) session.end().catch(() => {});
    host.done(el("p", "", "The door closes behind you"), el("h1", "", top ? NEXT[top] : "You held the room"), el("p", "why", top ? "That is the one thing to carry into the real meeting. It came up most today." : steady ? steady + (steady === 1 ? " answer was" : " answers were") + " steady." : "Hard questions, answered aloud. The first time is the hardest, and it is behind you."), el("button", "b", "Done", () => host.end()), el("button", "b q", "Face them again", () => { left = false; keys.length = 0; host.again(); }));
  }
  intro(); return leave;
}
