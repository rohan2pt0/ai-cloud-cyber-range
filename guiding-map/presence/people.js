// People who answer: Your Council, the Hard Talk, and You at eighty (owner 2026-12-29). They hear you, think on your own machine's gateway, and answer in a voice made by
// your own machine. Without that machine the same meeting runs in written words with voices that ship with the app. Threat model people-who-answer.
import { speak } from "./room.js";
import { SEATS, council, TALKS, talk, elder, sums, danger } from "./people-core.js";
const el = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === "button") { e.type = "button"; e.onclick = on; } return e; }, wait = ms => new Promise(y => setTimeout(y, ms));
const script = src => new Promise((yes, no) => { const s = document.createElement("script"); s.src = src; s.onload = yes; s.onerror = no; document.head.append(s); }), once = {}, load = src => (once[src] = once[src] || script(src).catch(e => { delete once[src]; throw e; }));
const tier = () => { const m = navigator.deviceMemory, c = navigator.hardwareConcurrency; return (m && m <= 2) || (c && c <= 2) ? "lite" : "std"; };

/* What the app handed over for this one meeting: a few lines about money that the person sees and can switch off, and whether AI must stay at home. It lives in this tab only */
const HAND = "sx-people"; export const hand = () => { try { const h = JSON.parse(sessionStorage.getItem(HAND)); return h && typeof h === "object" ? h : {}; } catch (e) { return {}; } };

/* The mind: the person's own gateway at this same address, or nobody. A page never talks to an AI company itself */
export const mind = {
  up: null, ears: false,
  head(h) { const o = { "Content-Type": "application/json" }; if (h.sealed) o["X-Ticket-Where"] = "local"; if (h.key) o.Authorization = "Bearer " + h.key; return o; },
  async ready() { const h = hand(); if (!h.ai) return false; if (this.up !== null) return this.up; try { const c = new AbortController(), t = setTimeout(() => c.abort(), 5000), r = await fetch("/v1/models", { headers: this.head(h), signal: c.signal }); clearTimeout(t); const j = r.ok && /json/.test(r.headers.get("content-type") || "") ? await r.json() : {}; this.ears = !h.sealed && (j.data || []).some(m => m.id === "hearing"); this.up = (j.data || []).length > 0; } catch (e) { this.up = false; } return this.up; },
  async ask(system, user, read) {   // two tries, a clear limit, and only an answer that passed the reader is ever used
    const h = hand(); for (let i = 0; i < 2; i++) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), h.sealed ? 90000 : 40000), r = await fetch("/v1/chat/completions", { method: "POST", headers: this.head(h), signal: c.signal, body: JSON.stringify({ model: h.sealed ? "bank-assistant-local" : "bank-assistant", temperature: 0.7, max_tokens: 5000, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) }); clearTimeout(t); if (r.status === 429 || r.status === 402 || r.status === 401 || r.status === 403) return null; if (!r.ok) continue; const j = await r.json(), out = read(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content); if (out) return out; } catch (e) {} } return null;
  }
};

// A room with people in it. who: which faces, a null for an empty place. Returns what a scene needs: say, turn, listen, end
async function enter(R) {
  const s = el("div", "room people"), cv = el("canvas"), top = el("div", "room-top"), foot = el("div", "room-foot"), slow = matchMedia("(prefers-reduced-motion: reduce)").matches; s.setAttribute("role", "dialog"); s.setAttribute("aria-label", R.title); cv.setAttribute("aria-hidden", "true"); foot.setAttribute("aria-live", "polite");
  let mute = false, view = null, score = null, left = false, raf = 0, now = null; const C = R.C, sound = R.sound, ahead = new Map(); let live = true;
  try { score = sound && sound.open(); } catch (e) {} mute = sound ? !sound.wanted() : false; const play = (w, ...a) => { try { if (score) score[w](...a); } catch (e) {} };
  const say = el("button", "ic", "", () => { mute = !mute; face(); play("sound", !mute); if (mute && now) now.stop(); }), face = () => { say.textContent = mute ? "🔇" : "🔊"; say.setAttribute("aria-label", mute ? "Turn the sound on" : "Turn the sound off"); }, x = el("button", "ic", "✕", () => R.leave()); face(); x.setAttribute("aria-label", "Leave the room");
  top.append(x, say); s.append(cv, top, foot); document.body.append(s); document.documentElement.classList.add("in-room"); foot.append(el("p", "room-who", R.door)); x.focus({ preventScroll: true }); play("mood", R.mood, 5); play("hit", "door");
  const esc = e => { if (e.key === "Escape") R.leave(); }; addEventListener("keydown", esc); let drag = null; cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!drag || !view) return; view.turn(e.clientX - drag[0], e.clientY - drag[1]); drag = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  try { if (!window.SXRoom) await load("moves/3d/room.js"); if (!left) { view = window.SXRoom(cv, tier()); view.calm(slow); await view.load("moves/people/", R.cast); } } catch (e) { if (view) try { view.end(); } catch (q) {} view = null; cv.hidden = true; s.classList.add("plain"); }
  if (left) return null; if (view) { const t0 = performance.now(), beat = () => { if (!view) return; view.draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(beat); }; beat(); }
  // The sound of a line: shipped with the app, else made now by the person's own machine; asked for before it is needed, so nobody waits between two speakers
  const get = l => { const k = l.who + "|" + l.say; if (!ahead.has(k)) ahead.set(k, !score || mute ? Promise.resolve(null) : (l.id ? sound.kept(R.cast, l.who, l.id, l.say, R.slow) : live ? sound.fresh(R.cast, l.who, l.say, R.slow).then(v => { if (!v) live = false; return v; }) : Promise.resolve(null)).catch(() => null)); return ahead.get(k); };
  return {
    foot, play, view: () => view, gone: () => left, soon(l) { l.forEach(get); },
    async say(l, name, stern) {
      if (left) return; const p = el("p", "room-ask", l.say); foot.replaceChildren(el("p", "room-who", name), p, el("button", "b q", "Skip", () => now && now.stop())); if (view) view.listen(false); play("hush", 0.26); let ends = null, line = null, off = false; now = { stop() { off = true; if (line) line.stop(); if (ends) ends.stop(); } }; const me = now, v = await Promise.race([get(l), wait(l.id ? 2500 : 14000).then(() => null)]);
      if (left || off) return; if (view) view.talk(l.who, v ? v.lips : null, !!stern); if (v && !mute) { line = v; v.play(); await v.done; } else { ends = speak(l.say, l.who, mute); await ends.said; } if (now === me) now = null; ahead.delete(l.who + "|" + l.say); if (view && !left) view.listen(false); if (!off && !left) await wait(260);
    },
    think(text) { foot.replaceChildren(el("p", "room-who think", text)); play("hush", 0.7); if (view) { view.listen(false); view.nod(1); } },
    // The person's turn: by voice where their own machine can hear, by hand always, or simply aloud
    turn(l, name, { label = "That is my answer", must = false, extra = null } = {}) {
      return new Promise(yes => {
        const t = el("textarea", "say"), go = el("button", "b", label, () => { const w = t.value.trim(); if (must && !w) { t.focus(); return; } if (window.SXSpeak) SXSpeak.close(); play("hush", false); yes(w); }), row = el("div", "saybar"); t.rows = 2; t.maxLength = 900; t.placeholder = mind.ears ? "Say it, or write it" : must ? "Write what you would say" : "Answer aloud. Write it too, if you like"; t.setAttribute("aria-label", "Your answer"); play("hush", true, 0.5); if (view) view.listen(true);
        if (mind.ears) { const m = el("button", "b", "Say it", async () => { play("hush", true, 0.2); try { await load("speak.js"); } catch (e) { return; } window.SXSpeak.open({ at: row, langs: () => [["en", "English"]], mine: () => ["en"], lang: () => "en", setLang() {}, ok: () => { try { return localStorage.getItem("sx-people-mic") === "1"; } catch (e) { return false; } }, say() { try { localStorage.setItem("sx-people-mic", "1"); } catch (e) {} }, send: b => fetch("/v1/chat/completions", { method: "POST", headers: mind.head(hand()), body: JSON.stringify(b) }), put: w => { t.value = (t.value ? t.value.trim() + " " : "") + w; go.click(); } }); }); m.classList.add("mic"); go.classList.add("q"); row.append(m); }
        row.append(go, ...(extra ? [extra(yes)] : [])); foot.replaceChildren(el("p", "room-who", name), el("p", "room-ask", l.say), t, row); if (must && !mind.ears) t.focus({ preventScroll: true });
      });
    },
    end(soft) { if (left) return; left = true; removeEventListener("keydown", esc); if (now) now.stop(); if (window.SXSpeak) SXSpeak.close(); cancelAnimationFrame(raf); if (view) { view.end(); view = null; } s.remove(); document.documentElement.classList.remove("in-room"); if (sound) setTimeout(() => sound.end(), soft ? 6500 : 0); }
  };
}

const help = (host, close) => host.page(el("h1", "", "This needs a real person, now"), el("p", "why", "What you said matters more than any rehearsal. Please talk to someone today, and do not stay alone with it."), el("p", "", "In India: Tele-MANAS, 14416, free, day and night. In danger right now: 112. Anywhere else: your local emergency number, or a crisis line in your country."), el("p", "", "If you can, call one person you trust and say: I am not all right, can you stay with me?"), el("button", "b", "Close", close));
// What is worth keeping goes back to the app and opens there as a note to read and change; nothing is stored here
function keep(title, text) { try { sessionStorage.setItem("sx-keep", JSON.stringify({ title, text })); } catch (e) {} location.href = "./#kept"; }
const list = (...rows) => { const d = el("div", "verdict"); rows.filter(r => r[1]).forEach(([a, b]) => d.append(el("b", "", a), el("p", "", b))); return d; }, asText = rows => rows.filter(r => r[1]).map(([a, b]) => a + "\n" + b).join("\n\n");

export function open(host, kind) {   // host: { page(...parts), end() } like the other rooms
  let C = null, sound = null, cast = null, st = null, over = false; const h = hand(), facts = (h.facts || []).filter(f => f && typeof f.t === "string").map(f => ({ t: f.t.slice(0, 120), on: f.on !== false })), leave = () => { over = true; if (st) { st.end(); st = null; } }, close = () => { leave(); host.end(); };
  const got = import("./cast.js").then(async m => { C = m; cast = kind === "council" ? m.draw() : m.one(kind === "elder"); sound = await m.sound(document.baseURI); sound.ready(cast); }).catch(() => {}), door = p => p.then(y => { if (over) return; note.textContent = y ? (h.sealed ? "They think on your own machine only. Nothing leaves it." : "They think through your own machine, with the AI you set up there. " + (kind === "council" ? "Only the lines switched on above go with your words." : "Only your words go.")) : "Your own AI is not reachable here, so they follow a written script and ask you to answer aloud. Nothing leaves this device."; }), note = el("p", "", "One moment"); door(mind.ready());
  const enterWith = async o => { await Promise.race([got, wait(3000)]); if (over) return null; st = await enter({ C, sound, cast: cast || undefined, leave: close, slow: kind === "elder", ...o }); return over ? null : st; };
  const sink = d => async w => { d.said.push(w || "(answered aloud)"); if (w && danger(w)) { leave(); over = true; help(host, () => host.end()); return false; } if (w) d.told.push("The person: " + w.slice(0, 500)); return true; };

  function councilDoor() {
    const t = el("textarea", "say"), ex = el("div", "chips"), box = el("div", "facts-on"), go = el("button", "b", "Call them in", () => { if (t.value.trim().length < 6) { t.focus(); return; } sit(t.value.trim()); }); t.rows = 3; t.maxLength = 900; t.placeholder = "Should I…"; t.setAttribute("aria-label", "The decision"); t.value = h.what || "";
    ["Should I leave my job for something of my own?", "Should we buy the flat now, or wait two years?", "Should my parent come and live with us?"].forEach(q => ex.append(el("button", "chip", q, () => { t.value = q; t.focus(); })));
    facts.forEach(f => { const b = el("button", "chip t", f.t, () => { f.on = !f.on; b.setAttribute("aria-pressed", String(f.on)); }); b.setAttribute("aria-pressed", String(f.on)); box.append(b); });
    host.page(el("p", "", "Your council"), el("h1", "", "What are you deciding?"), t, ex, facts.length ? [el("h2", "", "What they may know"), box] : null, go, note);
  }
  async function sit(what) {
    const ai = await mind.ready(), use = facts.filter(f => f.on).map(f => f.t), d = { what, facts: ai ? [...use, ...sums(what, facts.every(f => f.on) ? h.n : null)] : [], told: [], said: [] }, take = sink(d); let next = ai ? mind.ask(council.system, council.turn(0, d), r => council.read(0, r, d)) : null, plain = !ai, verdict = null;
    const s = await enterWith({ title: "Your council", door: "They take their seats", mood: "room" }); if (!s) return;
    for (let k = 0; k < (plain ? 4 : 3); k++) {
      let part = null; if (!plain) { if (next) s.think(k ? "They look at each other" : "They read what you wrote"); part = await next; if (over) return; if (!part && k === 0) plain = true; else if (!part) break; } if (plain) part = council.plain[k]; if (!part) break;
      const all = [...part.lines, ...(part.ask ? [part.ask] : [])]; s.soon(all.slice(0, 2)); if (k) s.play("mood", part.ask ? "press" : "held");
      for (let i = 0; i < all.length; i++) { s.soon(all.slice(i, i + 3)); const l = all[i]; await s.say(l, SEATS[l.who], l.who === 0); if (over) return; d.told.push(SEATS[l.who] + ": " + l.say); }
      if (part.verdict) verdict = part.verdict; if (!part.ask) break; if (!(await take(await s.turn(part.ask, SEATS[part.ask.who] + " asks", { must: !plain })))) return; if (over) return; if (!plain) next = mind.ask(council.system, council.turn(k + 1, d), r => council.read(k + 1, r, d));
    }
    s.play("mood", "held", 2); s.play("hush", false, 1); s.play("hit", "arrive"); s.end(true); st = null;
    const rows = verdict ? [["Why", verdict.because], ["The best case against it", verdict.against], ["Find out first", verdict.find], ["The step you can undo", verdict.step], ["Stop if", verdict.stop]] : council.card.map((c, i) => [c, d.said[i] && d.said[i] !== "(answered aloud)" ? d.said[i] : ""]), any = rows.some(r => r[1]);
    host.page(el("p", "", "The council rises"), el("h1", "", verdict ? { yes: "They lean towards yes", no: "They lean towards no", "not yet": "They say: not yet" }[verdict.lean] : any ? "What you said" : "You have heard yourself answer"), any ? list(...rows) : el("p", "why", "How it could fail, the small version, and what you would tell someone you love. Write one line about each while it is fresh."), el("p", "", "The decision is yours. " + (verdict ? "An AI wrote their words: check anything binding with a professional." : "They only asked.")), any ? el("button", "b", "Keep it as a note", () => keep("Decision: " + what.slice(0, 60), what + "\n\n" + (verdict ? "They leaned: " + verdict.lean + "\n\n" : "") + asText(rows))) : el("button", "b", "Done", close), any ? el("button", "b q", "Done", close) : null);
  }

  function talkDoor() {
    const g = el("div", "group"); Object.keys(TALKS).forEach(k => { const T = TALKS[k], b = el("button", "row", T.name, () => (k === "own" ? own() : ready(k, ""))); b.append(el("small", "", T.who)); g.append(b); }); host.page(el("p", "", "The hard talk"), el("h1", "", "Say it here first"), el("p", "why", "One person, who reacts to how you say it. As often as you like, and nobody is hurt."), g, note);
  }
  function own() { const t = el("textarea", "say"); t.rows = 4; t.maxLength = 600; t.setAttribute("aria-label", "Who they are and what it is about"); t.placeholder = "My sister. She wants to sell our parents’ house and I do not."; host.page(el("h1", "", "Who is it, and what is it about?"), t, el("button", "b", "Go on", () => { if (t.value.trim().length < 6) { t.focus(); return; } ready("own", t.value.trim()); }), el("p", "", "No real names are needed.")); }
  function ready(k, what) { const T = TALKS[k], l = el("ul", "facts"); T.hold.forEach(x => l.append(el("li", "", x))); host.page(el("p", "", T.who), el("h1", "", T.name), el("p", "", "Have these three with you:"), l, el("button", "b", "Begin", () => meet(k, what))); }
  async function meet(k, what) {
    const T = TALKS[k], ai = await mind.ready(), d = { what: what || T.name, told: [], said: [] }, take = sink(d), s = await enterWith({ title: T.name, door: "They look up", mood: "room" }); if (!s) return; let l = { id: "talk-" + k + "-0", who: 1, say: T.plain[0] }, mood = "guarded", stop = false;
    for (let i = 0; i < (ai ? 7 : 4) && !stop; i++) {
      s.soon([l]); s.play("mood", mood === "cross" ? "press" : mood === "open" ? "held" : "room"); if (s.view()) s.view().bored(1, false); await s.say(l, T.who, mood === "cross"); if (over) return; d.told.push(T.who + ": " + l.say); if (s.view() && mood === "cross") s.view().bored(1, true);
      const w = await s.turn(l, T.who, { label: "Say it to them", must: ai, extra: i ? yes => el("button", "b q", "End the talk", () => { stop = true; yes(""); }) : null }); if (over) return; if (stop) break; if (!(await take(w))) return; if (!ai) { l = { id: "talk-" + k + "-" + (i + 1), who: 1, say: T.plain[i + 1] }; if (!T.plain[i + 1]) break; continue; }
      s.think("They take it in"); const r = await mind.ask(talk.system(T), talk.turn(d), x => talk.read(x, d)); if (over) return; if (!r) break; l = { who: 1, say: r.say }; mood = r.mood; if (r.end) { await s.say(l, T.who); if (over) return; d.told.push(T.who + ": " + l.say); break; }
    }
    let a = null; if (ai && d.said.some(x => x !== "(answered aloud)")) { s.think("One quiet moment"); a = await mind.ask("You are a kind, exact coach of hard conversations. Answer with one JSON object and nothing else.", talk.after(d), x => talk.readAfter(x, d)); if (over) return; }
    s.play("mood", "held", 2); s.play("hush", false, 1); s.play("hit", "good"); s.end(true); st = null; const rows = a ? [["Keep this", a.kept], ["Change one thing", a.change], ["Say it like this", a.line]] : [["Did you say all three?", T.hold.join(". ") + "."]];
    host.page(el("p", "", T.name), el("h1", "", a ? "One thing to carry into the real talk" : "You have said it once aloud"), list(...rows), el("button", "b", "Again", () => { over = false; cast = C ? C.one(false) : cast; meet(k, what); }), a ? el("button", "b q", "Keep it as a note", () => keep(T.name, asText(rows))) : null, el("button", "b q", "Done", close));
  }

  function elderDoor() {
    const a = el("textarea", "say"), b = el("textarea", "say"), pick = el("div", "chips"), show = () => { pick.replaceChildren(...[["m", "A man"], ["w", "A woman"]].map(([k, n]) => { const c = el("button", "chip", n, () => { if (C) cast = C.one(true, k); show(); }); c.setAttribute("aria-pressed", String(!!cast && (cast.seats[1] || "")[0] === k)); return c; })); }; a.rows = b.rows = 2; a.maxLength = b.maxLength = 300; a.setAttribute("aria-label", "What matters most to you now"); b.setAttribute("aria-label", "What worries you now"); a.placeholder = "My daughter. Doing work I am proud of."; b.placeholder = "That I am running out of time."; got.then(show);
    host.page(el("p", "", "You, at eighty"), el("h1", "", "Someone would like to meet you"), el("h2", "", "What matters most to you now"), a, el("h2", "", "What worries you now"), b, el("h2", "", "Who sits there"), pick, el("button", "b", "Sit down with them", () => visit(a.value.trim(), b.value.trim())), el("p", "", "One imagined future, not a prediction. The person there is a model, not a picture of you."), note);
  }
  async function visit(matters, worry) {
    if (danger(matters + " " + worry)) { over = true; return help(host, () => host.end()); } const ai = (await mind.ready()) && (matters || worry), d = { matters, worry, told: [], said: [] }, take = sink(d), s = await enterWith({ title: elder.who, door: "An evening, many years from now", mood: "dawn" }); if (!s) return; let l = { ...elder.plain[0], who: 1 }, stop = false; await s.say(l, elder.who); if (over) return; d.told.push("Older self: " + l.say); l = { ...elder.plain[1], who: 1 };
    for (let i = 0; i < (ai ? 7 : 3) && !stop; i++) {
      s.soon([l]); await s.say(l, elder.who); if (over) return; d.told.push("Older self: " + l.say); const w = await s.turn(l, elder.who, { label: "Tell them", must: !!ai, extra: i ? yes => el("button", "b q", "Say goodbye", () => { stop = true; yes(""); }) : null }); if (over) return; if (stop) break; if (!(await take(w))) return; if (!ai) { l = { ...elder.plain[i + 2], who: 1 }; continue; }
      s.think("They smile, and think"); const r = await mind.ask(elder.system, elder.turn(d), x => elder.read(x, d)); if (over) return; if (!r) break; l = { who: 1, say: r.say }; if (r.end) { await s.say(l, elder.who); if (over) return; d.told.push("Older self: " + l.say); stop = true; }
    }
    if (!ai) { await s.say({ ...elder.plain[4], who: 1 }, elder.who); if (over) return; } let a = null; if (ai && d.said.length) { s.think("They hold your hand a moment"); a = await mind.ask("You sum up a tender conversation in plain, warm words. Answer with one JSON object and nothing else.", elder.after(d), x => talk.readAfter(x, { what: matters + " " + worry, said: d.said, told: d.told })); if (over) return; }
    s.play("hush", false, 1); s.play("hit", "arrive"); s.end(true); st = null; const rows = a ? [["They wanted you to hear", a.kept], ["This week", a.change]] : [];
    host.page(el("p", "", elder.who), el("h1", "", a ? "“" + a.line.replace(/^["“]|["”]$/g, "") + "”" : "They are glad you came"), rows.length ? list(...rows) : el("p", "why", "One small thing this week that they would still thank you for. You know which."), a ? el("button", "b", "Keep it as a note", () => keep("From me, at eighty", a.line + "\n\n" + asText(rows))) : el("button", "b", "Done", close), a ? el("button", "b q", "Done", close) : null);
  }
  ({ council: councilDoor, talk: talkDoor, elder: elderDoor })[kind](); return leave;
}
