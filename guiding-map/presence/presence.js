// Presence (owner 2026-12-29: "how do you present yourself, how do you speak, how do you walk ... a normal person doesn't have access to"). One skill at a
// time, two minutes a day, on this device only: a recording is heard, measured and gone; nothing is saved or sent (threat model presence).
import { SKILLS, PATHS, REPLIES, WRITE, READ, MYTHS, SRC } from "./skills.js";
import * as C from "./core.js";
import { open as faceRoom } from "./room.js";
import { ROOMS } from "./room-core.js";
import { STORIES } from "./stories.js";
import { PANEL } from "./panel.js";
import { open as meet } from "./people.js";
import { open as dress } from "./atelier.js";
const KEY = "sx-presence", GATE = "sx-presence-gate", $ = id => document.getElementById(id), rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const IN = /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone), get = () => ({ path: "everyday", who: "", did: {}, ...rd(KEY, {}) }), put = m => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { say("This device has no room left to remember it."); } };
const say = t => { $("out").textContent = t; }, by = id => SKILLS.find(s => s.id === id); let trail = [], now = home, busy = null, mic = null;
function el(tag, cls, text, on) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === "button") { e.type = "button"; e.onclick = on; } return e; }
function page(...parts) { if (busy) { busy(); busy = null; } mic = null; say(""); $("p").replaceChildren(...parts.flat().filter(Boolean)); $("b").hidden = !trail.length; window.scrollTo(0, 0); }
const go = (f, ...a) => { trail.push(now); now = () => f(...a); now(); }, back = () => { now = trail.pop() || home; now(); }; $("b").onclick = back;
const link = k => { const a = el("a", "", SRC[k][0]); a.href = SRC[k][1]; a.target = "_blank"; a.rel = "noopener noreferrer"; const p = el("p"); p.append(a); return p; }, fold = (t, ...kids) => { const d = el("details"); d.append(el("summary", "", t), ...kids.flat().filter(Boolean)); return d; };
const dots = n => { const b = el("div", "bar"); b.setAttribute("role", "img"); b.setAttribute("aria-label", n + " of " + C.SETTLED + " days"); for (let i = 0; i < C.SETTLED; i++) b.append(el("i", i < n ? "on" : "")); return b; };

// The room is open to everyone, lock or no lock: a hard meeting does not wait until the foundations hold
const MEET = { ...ROOMS, ...PANEL, ...STORIES }, asked = () => { const k = (/^#room=([a-z-]+)$/.exec(location.hash) || [])[1]; return MEET[k] ? k : "breach"; };
function room(k = asked()) {
  let out = null; const me = { page, end() { if (out) out(); busy = null; if (/^#room/.test(location.hash)) history.replaceState(null, "", location.pathname); trail = []; now = home; home(); }, again: () => room(k),
    others(R) { const g = el("div", "group"); Object.keys(MEET).filter(i => MEET[i] !== R).forEach(i => g.append(el("button", "row", MEET[i].name, () => { history.replaceState(null, "", "#room=" + i); now = () => room(i); room(i); }))); const d = el("div"); d.append(el("h2", "", "Another meeting"), g); return d; },
    done(...parts) { const m = get(), d = new Date().toLocaleDateString("en-CA"); put({ ...m, room: [...(m.room || []).filter(x => x !== d), d].slice(-60) }); page(...parts); } };
  out = faceRoom(me, MEET[k], k); busy = out;
}
const roomRow = () => { const n = (get().room || []).length, b = el("button", "row", "Face the room", () => go(() => room())), g = el("div", "group"); b.append(el("small", "", n ? "The board, the morning after a breach. Faced on " + n + (n === 1 ? " day" : " days") : "The board, the morning after a breach. Three people, five hard questions, never the same room twice")); const j = el("button", "row", PANEL.interview.name, () => go(() => { history.replaceState(null, "", "#room=interview"); room("interview"); })); j.append(el("small", "", "Two people on film, seven questions. Answer aloud, and hear the one thing to change")); g.append(b, j); return g; };

// People who answer: a council on a decision, a hard talk said here first, and you at eighty. Open to everyone too
const WITH = { council: ["Your council", "A real decision, argued aloud by three people who see it differently"], talk: ["The hard talk", "Say it here first, to someone who reacts"], eighty: ["You, at eighty", "Ten quiet minutes with an older you"], atelier: ["The atelier", "Dress someone in your own colours, cloths and patterns"] };
function company(k) { const kind = k === "eighty" ? "elder" : k; let out = null; out = (k === "atelier" ? dress : meet)({ page: (...p) => { busy = null; page(...p); busy = () => out && out(); }, end() { if (out) out(); busy = null; history.replaceState(null, "", location.pathname); trail = []; now = home; home(); } }, kind); busy = () => out && out(); }
const withRows = () => { const g = el("div", "group"); Object.keys(WITH).forEach(k => { const b = el("button", "row", WITH[k][0], () => go(() => company(k))); b.append(el("small", "", WITH[k][1])); g.append(b); }); return g; };

function home() {
  trail = []; const me = get(), d = C.door(rd(GATE, null), me, Date.now()); if (!d.open) return shut(d);
  const id = C.current(SKILLS, PATHS, me, d.open === "path" ? d.path : ""), s = by(id), n = C.days(me, id), st = C.streak(me, Date.now()), list = d.open === "path" ? PATHS[d.path][1] : C.order(SKILLS, PATHS, me.path), all = el("div", "group");
  list.forEach(k => { const x = by(k), r = el("button", "row", x.n, () => go(skill, k)); r.append(el("small", "", C.days(me, k) >= C.SETTLED ? "Settled" : C.days(me, k) ? C.days(me, k) + " of " + C.SETTLED + " days" : "Not started")); all.append(r); });
  const myth = el("div"); MYTHS.forEach(m => { myth.append(el("h2", "", m[0]), el("p", "", m[1])); if (m[2]) myth.append(link(m[2])); });
  page(el("p", "", d.open === "path" ? PATHS[d.path][0] + " on " + new Date(d.day + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long" }) : "Presence"), el("h1", "", s.n), dots(n), el("p", "why", s.why), el("button", "b", n ? "Practise, two minutes" : "Start, two minutes", () => go(skill, id)),
    st ? el("p", "", "You practised on " + st + " of the last 14 days. A missed day takes nothing away.") : null, roomRow(), withRows(), fold("All of them (" + list.length + ")", all),
    d.open === "path" ? null : el("button", "b q", "Something is coming up", () => go(coming)), fold("What does not work", myth), fold("Where this comes from", el("p", "", "Each claim about people rests on a published study, named with it. Table manners, dress and letters are custom: they differ by place, so follow your host. None of this is about being better-looking or lighter-skinned."), [...new Set(SKILLS.flatMap(x => x.src).concat("steroid", "pose"))].map(link)));
}
function shut(d) {
  if (d.unknown) return page(el("h1", "", "Open it from My SecuRAX"), el("p", "", "Presence checks your foundations first, and only the app knows them. In the app: Find, then Presence."), Object.assign(el("a", "b", "Open My SecuRAX"), { href: "./" }));
  const l = el("ol", "r"); d.left.forEach(t => l.append(el("li", "", t)));
  page(el("p", "", "Presence opens after this"), el("h1", "", d.left.length === 1 ? "One thing could still undo everything" : d.left.length + " things could still undo everything"), el("p", "", "How you come across opens doors. These keep a single bad day from closing them, so they come first."), l,
    Object.assign(el("a", "b", "Do the first one"), { href: "./" }), el("button", "b q", "I have an interview or a big day soon", () => go(coming)), el("h2", "", "Open to everyone"), roomRow(), withRows());
}
function coming() {
  const i = el("input"), me = get(); let path = "interview"; i.type = "date"; i.setAttribute("aria-label", "Which day"); const day = n => { const t = new Date(Date.now() + n * C.DAY); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }; i.min = day(0); i.max = day(14); i.value = day(7);
  const box = el("div", "chips"); Object.keys(PATHS).filter(k => k !== "everyday").forEach(k => { const b = el("button", "chip", PATHS[k][0], () => { path = k; [...box.children].forEach(x => x.setAttribute("aria-pressed", x === b)); }); b.setAttribute("aria-pressed", k === path); box.append(b); });
  page(el("h1", "", "What is coming?"), box, el("h2", "", "Which day"), i, el("p", "", "Within the next two weeks. You get only what that day needs, in the right order."), el("button", "b", "Prepare me", () => { if (!i.value || i.value < i.min || i.value > i.max) return say("Choose a day in the next two weeks."); put({ ...me, path, big: { path, day: i.value } }); home(); }), me.big ? el("button", "b q", "It is over", () => { const m = get(); delete m.big; m.path = "everyday"; put(m); home(); }) : null);
}
function skill(id) {
  const s = by(id), me = get(), r = el("ol", "r"), pair = el("div", "pair"), a = el("div"), g = el("div", "good"); s.rules.forEach(t => r.append(el("li", "", t))); a.append(el("b", "", "Not this"), el("p", "", s.bad)); g.append(el("b", "", "This"), el("p", "", s.good)); pair.append(a, g);
  const mine = (s.more || []).filter(x => !x[0] || (x[0] === "in" ? IN : !me.who || me.who === x[0])), more = el("div"); mine.forEach(x => more.append(el("p", "", (x[0] === "m" && !me.who ? "Men: " : x[0] === "w" && !me.who ? "Women: " : "") + x[1])));
  const pick = (s.more || []).some(x => x[0] === "m") ? el("div", "row2") : null; if (pick) [["m", "For men"], ["w", "For women"], ["", "Both"]].forEach(o => { const b = el("button", "chip", o[1], () => { put({ ...get(), who: o[0] }); skill(id); }); b.setAttribute("aria-pressed", (me.who || "") === o[0]); pick.append(b); });
  page(el("h1", "", s.n), el("p", "why", s.why), r, pair, s.stop ? el("p", "warn", s.stop) : null, mine.length ? [el("h2", "", "A little more"), pick, more] : null, el("button", "b", s.drill.t === "reply" ? "Try three moments" : s.drill.t === "voice" ? "Hear yourself" : "Try it now", () => go(DO[s.drill.t], id)), s.src.length ? fold("How we know", s.src.map(link)) : null);
}
function done(id, text) { put(C.practised(get(), id, Date.now())); const n = C.days(get(), id); trail = []; now = home; page(el("h1", "", n >= C.SETTLED ? "Settled" : "Done for today"), dots(Math.min(n, C.SETTLED)), el("p", "why", text || ""), el("p", "", n >= C.SETTLED ? "Five days: it is becoming yours. The next one is waiting, whenever you like." : "Notice it once today in real life. That is where it is learnt."), el("button", "b", "Good", home)); }
const DO = {
  tick(id) { const d = by(id).drill, box = el("div", "chips"), on = new Set(), b = el("button", "b", "Done", () => done(id, on.size === d.items.length ? "All of it." : on.size + " of " + d.items.length + ". The rest can wait.")); d.items.forEach((t, i) => { const c = el("button", "chip t", t, () => { on.has(i) ? on.delete(i) : on.add(i); c.setAttribute("aria-pressed", on.has(i)); b.disabled = !on.size; }); c.setAttribute("aria-pressed", false); box.append(c); }); b.disabled = true; page(el("h1", "", d.q), box, b); },
  say(id) {
    const d = by(id).drill, big = el("div", "big", ""), show = s => { big.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }; let t = null, end = 0; show(d.secs);
    const b = el("button", "b", "Start the time", () => { if (t) return done(id, "Well spoken."); end = Date.now() + d.secs * 1000; b.textContent = "I have done it"; t = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); show(s); if (!s) { clearInterval(t); if (navigator.vibrate) navigator.vibrate(60); } }, 250); busy = () => clearInterval(t); });
    page(el("h1", "", "Aloud"), el("p", "why", d.q), big, b);
  },
  reply(id) {   // three moments, those seen least first; the answers in a new order each time
    const me = get(), seen = me.seen || {}, todo = REPLIES.map((r, i) => i).sort((a, b) => (seen[a] || 0) - (seen[b] || 0) || a - b).slice(0, 3); let k = 0, right = 0;
    const ask = () => { const i = todo[k], r = REPLIES[i], box = el("div", "chips"), mix = [1, 2, 3].map(j => [j, crypto.getRandomValues(new Uint32Array(1))[0]]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      mix.forEach(j => box.append(el("button", "chip", r[j][0], () => { if (j === 1) right++; const m = get(); m.seen = { ...(m.seen || {}), [i]: ((m.seen || {})[i] || 0) + 1 }; put(m); const w = el("p", "note" + (j === 1 ? "" : " no"), r[j][1]), last = k === 2;
        page(el("p", "", r[0]), el("h1", "", j === 1 ? "That keeps the door open" : "Try the other way"), el("p", "why", r[j][0]), w, j === 1 ? null : [el("h2", "", "Say this one aloud"), el("p", "why", r[1][0]), el("p", "note", r[1][1])], el("button", "b", last ? "Finish" : "Next moment", () => { k++; last ? done(id, right + " of 3 at the first try.") : ask(); })); })));
      page(el("p", "", "Moment " + (k + 1) + " of 3"), el("h1", "", r[0]), box); }; ask();
  },
  write(id) { const k = C.days(get(), id) % WRITE.length, t = el("textarea"), w = WRITE[k]; t.setAttribute("aria-label", "Your version"); t.placeholder = "First line: what you want, from whom, by when"; page(el("h1", "", "Write it so that it is answered"), el("div", "read", w[0]), t, el("button", "b", "Compare", () => { if (t.value.trim().length < 12) return say("Write your own first. A rough one will do."); const mine = t.value.trim(); page(el("h1", "", "Side by side"), el("h2", "", "Yours"), el("div", "read", mine), el("h2", "", "One good way"), el("div", "read", w[1]), el("p", "", "Does the first line say what, who and when? Then yours is as good."), el("button", "b", "Done", () => done(id, "One clearer message in the world."))); })); },
  voice(id) {
    const me = get(), lang = READ[me.lang] ? me.lang : "en", text = READ[lang][1], row = el("div", "row2"), lvl = el("div", "lvl"), bar = el("i"); lvl.append(bar); lvl.hidden = true; Object.keys(READ).forEach(k => { const b = el("button", "chip", READ[k][0], () => { put({ ...get(), lang: k }); DO.voice(id); }); b.lang = k; b.setAttribute("aria-pressed", k === lang); row.append(b); });
    const t = el("div", "read", text); t.lang = lang; let rec = null; const b = el("button", "b", "Record", async () => { if (rec) return rec.stop(); b.disabled = true;
      try { rec = await record(v => { bar.style.width = Math.min(100, v * 420) + "%"; }, async blob => { rec = null; busy = mic = null; b.disabled = true; b.textContent = "Listening back"; heard(id, blob, text); }); busy = mic = rec.drop; lvl.hidden = false; b.disabled = false; b.textContent = "Stop"; say("Read it as if to ten people. Then tap Stop."); }
      catch (e) { rec = null; b.disabled = false; say(e && e.name === "NotAllowedError" ? "The microphone is switched off for this page. Allow it in the browser’s site settings, or read it aloud to someone." : "No microphone was found. Read it aloud to someone instead."); } });
    page(el("h1", "", "Read this aloud"), row, t, lvl, b, el("p", "", "It is heard on this device, then it is gone. Only the pace is remembered, here."), el("button", "b q", "I read it to someone instead", () => done(id, "Ask them for one thing to change. Only one.")));
  }
};
async function record(level, end) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(stream), parts = [], ctx = new AudioContext(), an = ctx.createAnalyser(), buf = new Float32Array(1024); let on = true, keep = true; ctx.createMediaStreamSource(stream).connect(an); an.fftSize = 1024;
  const off = () => { on = false; stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); }; r.ondataavailable = e => parts.push(e.data); r.onstop = () => { off(); if (keep) end(new Blob(parts, { type: r.mimeType })); }; r.start();
  const beat = () => { if (!on) return; an.getFloatTimeDomainData(buf); level(Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length)); requestAnimationFrame(beat); }; beat(); const cap = setTimeout(() => r.state !== "inactive" && r.stop(), 120000);
  return { stop() { clearTimeout(cap); if (r.state !== "inactive") r.stop(); }, drop() { keep = false; clearTimeout(cap); if (r.state !== "inactive") r.stop(); else off(); } };
}
async function heard(id, blob, text) {
  let v; try { const ctx = new AudioContext(), a = await ctx.decodeAudioData(await blob.arrayBuffer()); ctx.close(); v = C.voice(a.getChannelData(0), a.sampleRate, text.split(/\s+/).length); } catch (e) { v = { ok: false, why: "short" }; }
  const url = URL.createObjectURL(blob), au = el("audio"); au.controls = true; au.src = url; const n = (text.match(/[.।?!]/g) || []).length, me = get();
  if (v.ok) put({ ...me, voice: [...(me.voice || []), { d: new Date().toISOString().slice(0, 10), w: v.wpm, p: v.pauses }].slice(-30) }); const was = (me.voice || []).slice(-1)[0];
  page(el("p", "", "One thing to change"), el("h1", "", C.advice(v, n)), au, v.ok && was ? el("p", "", "Last time: " + was.w + " words a minute, " + was.p + " pauses.") : null, el("p", "", "Listen once as if it were someone else. Most talks are easy to follow at 120 to 150 words a minute; that is a speaker’s rule of thumb, not a law."), v.ok ? el("button", "b", "Done", () => done(id, "Each time you listen, the gap closes.")) : null, el("button", v.ok ? "b q" : "b", "Once more", () => DO.voice(id))); busy = () => URL.revokeObjectURL(url);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && mic) { mic(); DO.voice("voice"); } else if (document.hidden && document.querySelector(".room")) { busy(); busy = null; room(); } });   // put away in the middle of a meeting: the microphone goes, and the meeting starts afresh
const first = (/^#(council|talk|eighty|atelier)$/.exec(location.hash) || [])[1]; if (first) { now = () => company(first); company(first); } else if (/^#room/.test(location.hash)) { now = () => room(); room(); } else home();
