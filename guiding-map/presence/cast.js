// Who is in the room today, and how they sound (owner 2026-12-29: "change all people ... randomly and occasionally, permutations and combinations"). Two casts, chosen at the door: eleven
// people of a boardroom and ten of a design studio; three seats, four rooms and four voices: thousands of different meetings, drawn anew each time you walk in and never changed while you are inside.
// The voices are sound files made once with an open model (tools/figures/voices.py); each comes with its own lip track. Nothing you say is ever sent here.
export const CASTS = { board: { name: "Boardroom", w: ["w1", "w2", "w3", "w4"], m: ["m1", "m2", "m3", "m4", "m5", "m6", "m7"] }, studio: { name: "Design studio", w: ["w5", "w6", "w7", "w8", "w9"], m: ["m8", "m9", "m10", "m11", "m12"] } }, PLACES = ["loft", "lythwood_lounge", "wooden_lounge", "reading_room"], VOICES = { w: ["bf_emma", "af_heart"], m: ["bm_george", "am_michael"] };
// The same true faces with the skin, hair and eyes of home: how much melanin each has (room3d.js works the colour out from it). The third choice at the door
export const HOME = { name: "Indian", w: ["w4", "w7", "w8", "w1"], m: ["m6", "m10", "m1", "m2"], tone: { w4: 0.5, w7: 0.42, w8: 0.4, w1: 0.12, m6: 0.55, m10: 0.75, m1: 0.6, m2: 0.55 } }, KINDS = { ...CASTS, home: HOME }, tone = (kind, who) => (KINDS[kind].tone || {})[who] || 0;
const shuffle = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
let last = null;
export const style = () => { try { return KINDS[localStorage.getItem("sx-room-cast")] ? localStorage.getItem("sx-room-cast") : "board"; } catch (e) { return "board"; } }, choose = k => { try { localStorage.setItem("sx-room-cast", k); } catch (e) {} };
// Two women and a man, or two men and a woman, so each has a voice of their own. Nobody and no room from the meeting before
export function draw(rnd = Math.random, before = last, kind = style()) {
  const fresh = a => { const f = a.filter(x => !before || !before.seats.includes(x)); return shuffle(f, rnd); }, two = rnd() < 0.5 ? "w" : "m", W = fresh(KINDS[kind].w).slice(0, two === "w" ? 2 : 1), M = fresh(KINDS[kind].m).slice(0, two === "m" ? 2 : 1), vw = shuffle(VOICES.w, rnd), vm = shuffle(VOICES.m, rnd);
  const all = shuffle([...W.map((f, i) => [f, vw[i]]), ...M.map((f, i) => [f, vm[i]])], rnd), place = shuffle(PLACES.filter(p => !before || p !== before.place), rnd)[0]; return (last = { place, seats: all.map(x => x[0]), voices: all.map(x => x[1]), tones: all.map(x => tone(kind, x[0])) });
}
// One person across the table: seat 1, the two beside it empty. For the older self, one of those who look it, or a chosen man or woman
const OLD_TONE = { m13: 0.5, m9: 0.55, w10: 0.4 }, OLD = { m: ["m13", "m9"], w: ["w10"] };
export function one(old, kind, rnd = Math.random) { const k = kind || (rnd() < 0.5 ? "w" : "m"), c = KINDS[style()], from = old ? OLD[k] : c[k]; const face = shuffle(from, rnd)[0], at = style(); return { tones: [0, at === "home" && old ? OLD_TONE[face] : old ? 0 : tone(at, face), 0], place: old ? shuffle(["lythwood_lounge", "reading_room"], rnd)[0] : shuffle(PLACES, rnd)[0], seats: [null, face, null], voices: [null, shuffle(VOICES[k], rnd)[0], null] }; }
// The mouth at one moment: the shape being made, melting into the next, as a real mouth does
export function lipsAt(track, t) {
  let i = -1; for (let a = 0, b = track.length - 1; a <= b;) { const m = (a + b) >> 1; if (track[m][0] <= t) { i = m; a = m + 1; } else b = m - 1; } if (i < 0) return {}; const [s, v, o] = track[i], n = track[i + 1], out = {}; if (!n) return out; const k = Math.min(1, Math.max(0, 1 - (n[0] - t) / Math.min(0.09, Math.max(0.03, n[0] - s)))); if (v) out[v] = o * (1 - k); if (n[1]) out[n[1]] = Math.max(out[n[1]] || 0, n[2] * k); return out;
}
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join(""), mark = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))).slice(0, 12), PAN = [-0.42, 0, 0.42];
// The sound of the meeting. open() must be called inside the tap; everything here may fail without harm: the room then uses the device's own voice, and silence
export async function sound(base) {
  const M = await import(new URL("wall/score.js", base)), books = {}; let s = null;
  const book = v => (books[v] = books[v] || fetch(new URL("moves/people/voice/" + v + "/lips.json", base)).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
  return { wanted: M.wanted, open() { s = s || M.open(); return s; }, on: () => s,
    async say(cast, seat, room, k, cut, text) { if (!s || !room) return null; const v = cast.voices[seat], id = room + "-" + k + (cut ? "c" : ""), L = (await book(v))[id]; if (!L || L.of !== await mark(text)) return null; const l = await s.line(new URL("moves/people/voice/" + v + "/" + id + ".mp3", base).href, PAN[seat]).catch(() => null); if (l) l.lips = () => lipsAt(L.lips, l.at()); return l; },
    ready(cast) { cast.voices.forEach(v => v && book(v)); },
    // Another written line, by its name; or a line made this moment by the person's own machine (apps/voice), which keeps nothing of it. An older voice is slower and lower
    async kept(cast, seat, id, text, old) { const v = cast.voices[seat], L = (await book(v))[id]; if (!s || !L || L.of !== await mark(text)) return null; const l = await s.line(new URL("moves/people/voice/" + v + "/" + id + ".mp3", base).href, PAN[seat], old ? 0.9 : 1); l.lips = () => lipsAt(L.lips, l.at()); return l; },
    async fresh(cast, seat, text, old) { if (!s || (typeof document !== "undefined" && document.querySelector && document.querySelector('meta[name="securax-host"][content="static"]'))) return null;   // the public copy has no machine of the person's behind it: nothing is sent there
       const r = await fetch("/voice/say", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, voice: cast.voices[seat] }) }); if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) return null; const j = await r.json(), b = Uint8Array.from(atob(j.sound), c => c.charCodeAt(0)), l = await s.line(b.buffer, PAN[seat], old ? 0.9 : 1); l.lips = () => lipsAt(j.lips, l.at()); return l; }, end() { if (s) s.end(); s = null; } };
}
