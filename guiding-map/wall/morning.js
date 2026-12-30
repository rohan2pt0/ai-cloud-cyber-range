// The day in a minute (owner 2026-12-29: "ensure best quality in audio video and animation"): a person stands before the turning earth and tells what is true everywhere this morning:
// the hour, where the sun is coming up, who is asleep, whether the ground moved, where the space station is, and the moon tonight. The globe flies to each thing as it is said.
// A room is never one person: no name, no plan, no weather of yours is known here, so none can be said. Your own day stays on your phone (threat model living-globe).
import { sun, height, moon } from "./core.js";
const WINDS = { N: "north", E: "east", S: "south", W: "west" }, COMPASS = /\b(?:[NESW]|[NS][EW]|[NESW][NS][EW])\b(?= of )/g;
// As a voice says it, not as a list writes it: "104 km SSW of Kokopo" is one hundred and four kilometres south-southwest of Kokopo
export const aloud = s => String(s).replace(/\p{Lm}/gu, "").replace(/\bkm\b/g, "kilometres").replace(COMPASS, c => (c.length === 3 ? WINDS[c[0]] + "-" + WINDS[c[1]] + WINDS[c[2]] : [...c].map(x => WINDS[x]).join(""))).replace(/[^\p{L}\p{N} .,'’?!:;()-]/gu, " ").replace(/\s+/g, " ").trim();
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"), PART = h => (h < 4 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night");
export function hour(d) { const h = d.getHours(), m = d.getMinutes(), t = x => (x % 12) || 12, p = PART(h), q = p === "night" ? "at night" : "in the " + p; return m === 0 ? "exactly " + t(h) + " " + q : m === 15 ? "a quarter past " + t(h) + " " + q : m === 30 ? "half past " + t(h) + " " + q : m < 31 ? m + (m === 1 ? " minute" : " minutes") + " past " + t(h) + " " + q : m === 45 ? "a quarter to " + t(h + 1) : 60 - m + (m === 59 ? " minute" : " minutes") + " to " + t(h + 1); }
const LAST = ["The world got through another night. So did you.", "Somewhere, someone is starting again today. It may as well be you.", "It all turns without being pushed. Do the one thing that needs you.", "Nothing up here is in a hurry, and everything arrives.", "Seen from here, today is very small and entirely yours.", "The light reaches everyone in turn. This is your turn.", "One kind word travels farther than you will ever see.", "The sea has no deadline, and it has shaped every coast.", "Every one of those lights is someone's home. Be glad of yours.", "You are travelling at more than a hundred thousand kilometres an hour. You may sit still for a minute.", "What you water today is what will be green in spring.", "Leave one hour of this day with nothing in it."];
// The lines, each with where the globe looks while it is said. Only what is known now is told: with no list of earthquakes there is no word about them
export function lines(f) {
  const d = f.now, h = d.getHours(), p = PART(h), day = d.toLocaleDateString("en-GB", { weekday: "long" }), month = d.toLocaleDateString("en-GB", { month: "long" }), S = sun(d), out = [], hi = !!f.hindi, { SAY, town } = f.hindi || {}, add = (look, k, title, say, h_) => out.push({ look, ...(hi ? h_ : { k, h: title, say: aloud(say) }) }), seen = new Set(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const pick = (test, most) => { const l = f.cities.slice(0, hi ? 4000 : most).filter(c => !seen.has(c[0]) && (!hi || town(c[0])) && test(height(d, c[1], c[2]), ((c[2] - S.lon + 540) % 360) - 180)), c = l[Math.floor((f.rnd || Math.random)() * Math.min(l.length, 6))]; if (c) seen.add(c[0]); return c; };
  add({ lat: 14, lon: S.lon + 58, far: 3, mood: "dawn" }, day, nth(d.getDate()) + " " + month, (p === "night" ? "Hello" : "Good " + p) + ". It is " + day + ", the " + nth(d.getDate()) + " of " + month + ", " + hour(d) + ". Here is the world, in one minute.", hi && SAY.hello(d));
  const up = pick((a, w) => a > -1 && a < 5 && w < 0, 900); if (up) add({ lat: up[1], lon: up[2] + 4, far: 0.8, mood: "dawn", hit: "arrive" }, "Sunrise", up[0], "Just now, the sun is coming up over " + up[0] + ". A new day there, and the first cup of something hot.", hi && SAY.up(up[0]));
  const down = !up && pick((a, w) => a > -1 && a < 5 && w > 0, 900); if (down) add({ lat: down[1], lon: down[2] - 4, far: 0.8, mood: "dawn", hit: "arrive" }, "Sunset", down[0], "Just now, the sun is going down over " + down[0] + ". The day there is done, and someone is walking home.", hi && SAY.down(down[0]));
  const dark = pick(a => a < -20, 60); if (dark) add({ lat: dark[1], lon: dark[2], far: 0.34, mood: "night" }, "Asleep", dark[0], "In " + dark[0] + " it is deep night. Every light you see is a real town, with the kettle cold and the streets quiet.", hi && SAY.dark(dark[0]));
  const q = f.quakes && f.quakes.length ? [...f.quakes].sort((a, b) => b.mag - a.mag)[0] : null, where = q && q.where.replace(/^\d.*? of /, "");
  if (q) add({ lat: q.lat, lon: q.lon, far: 0.3, mood: "quake", hit: "ground" }, "The ground moved", "Magnitude " + q.mag.toFixed(1), (f.quakes.length === 1 ? "The ground moved strongly once in the last day" : "The ground moved strongly " + f.quakes.length + " times in the last day") + ". The largest was magnitude " + q.mag.toFixed(1) + ", near " + where + ".", hi && SAY.quake(f.quakes.length, q.mag.toFixed(1), q.where));
  if (f.station) add({ station: true, mood: "space", hit: "orbit" }, "The space station", Math.round(f.station.km) + " km up", "And this is the space station, " + Math.round(f.station.km) + " kilometres up, " + f.station.over + ". The people on board see about sixteen sunrises a day.", hi && SAY.station(Math.round(f.station.km)));
  const m = moon(d); add({ lat: 8, lon: S.lon + 160, far: 2.6, mood: "night" }, "The moon tonight", m.word[0].toUpperCase() + m.word.slice(1), "Tonight the moon is " + (/full|new/.test(m.word) ? m.word : "a " + m.word) + (m.word === "new" ? ", so the sky is at its darkest. A good night for stars." : ", " + Math.round(m.lit * 100) + " percent of it lit" + (m.word === "full" ? "." : m.growing ? ", and growing." : ", and shrinking.")), hi && SAY.moon(m));
  add({ lat: 16, lon: S.lon + 20, far: 3.2, mood: "dawn", hit: "good" }, "Your turn", "Go well", LAST[n % LAST.length] + " Your own day is waiting on your phone. Go well.", hi && SAY.last(n)); return out;
}
const rest = ms => new Promise(y => setTimeout(y, ms)), read = s => 1800 + s.split(" ").length * 330;
// The one who tells it: anyone of the two casts, never the one before, seated a step in front of the globe. A screen that cannot draw both keeps the globe
let last = ""; async function teller(box, calm, hindi) {
  const C = await import("../presence/cast.js"), kind = hindi || Math.random() < 0.5 ? "w" : "m", all = Object.keys(C.KINDS).filter(k => !hindi || k === "home").flatMap(k => C.KINDS[k][kind].map(w => [w, C.tone(k, w)])).filter(x => x[0] !== last), [who, tone] = all[Math.floor(Math.random() * all.length)]; last = who;
  if (!window.SXRoom) await new Promise((y, n) => { const s = document.createElement("script"); s.src = "../moves/3d/room.js"; s.onload = y; s.onerror = n; document.head.append(s); });
  const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); box.replaceChildren(c); const R = window.SXRoom(c, "lite"); R.calm(calm); const voices = hindi ? ["hf_beta"] : C.VOICES[kind], voice = voices[Math.floor(Math.random() * voices.length)]; let slow = 0, before = 0;
  const me = { voice, ready: R.load(new URL("../moves/people/", location.href).href, { place: "loft", seats: [null, who, null], tones: [0, tone, 0], open: true }).then(ok => { if (ok) box.classList.add("on"); return ok; }), says(line) { R.talk(line ? 1 : -1, line ? line.lips : null); }, lipsAt: C.lipsAt,
    draw(ms) { if (!me.up) return; const gap = ms - before; before = ms; if (gap < 1000) slow = slow * 0.97 + gap * 0.03; if (slow > 110) { me.end(); return; } R.draw(ms / 1000); }, end() { if (me.gone) return; me.gone = true; me.up = false; box.classList.remove("on"); setTimeout(() => { R.end(); c.remove(); }, 700); } };
  me.ready.then(ok => { me.up = !!ok; }, () => me.end()); return me;
}
// ctx: facts() or lines already made (news.js), look(look), words(k, h, s), voice(text, name) -> {sound, lips} or null, kept(names) -> {bytes, lips} for a language whose lines ship with the app, or null, music(), box, calm, over()
export function begin(ctx) {
  let on = true, who = null, line = null; const L = ctx.lines || lines(ctx.facts()), M = ctx.music(); let heard = false;
  const run = (async () => {
    for (let i = 0; M && !heard && i < 8; i++) { heard = M.on(); if (!heard) await rest(60); }   // a sound just opened needs a moment
    if (M) M.mood("dawn", 2); ctx.look(L[0].look); ctx.words(L[0].k, L[0].h, "");
    if (heard) who = await teller(ctx.box, ctx.calm, ctx.hindi).catch(() => null); if (!on) { if (who) who.end(); return; }
    // One line is made while the one before is being said, so a small machine keeps up. The first silence means there is no voice here: the words are then read
    const name = who ? who.voice : ctx.hindi ? "hf_beta" : "bf_emma"; let mute = !heard; const make = l => (mute ? Promise.resolve(null) : (l.clips && ctx.kept ? ctx.kept(l.clips) : ctx.voice(l.say, name)).catch(() => null).then(async v => { if (!v) { mute = true; return null; } return v; })); let next = make(L[0]);
    if (who) await Promise.race([who.ready.catch(() => 0), rest(9000)]);
    for (let i = 0; i < L.length && on; i++) {
      const l = L[i], v = await next; next = L[i + 1] ? make(L[i + 1]) : null; if (!on) break; if (i) ctx.look(l.look); if (v && i) await rest(900); if (!on) break; ctx.words(l.k, l.h, l.say);
      if (v && M) { M.hush(0.34); line = await M.line(v.bytes || Uint8Array.from(atob(v.sound), c => c.charCodeAt(0)).buffer, 0.12).catch(() => null); } if (!on) { if (line) line.stop(); break; }
      if (line) { const a = line; a.lips = () => (who ? who.lipsAt(v.lips, a.at()) : {}); if (who && !who.gone) who.says(a); a.play(); await Promise.race([a.done, rest(30000)]); if (who && !who.gone) who.says(null); if (M && on) M.hush(false, 1.2); line = null; await rest(700); } else await rest(read(l.say));
    }
  })().catch(() => {}).then(() => { if (who) who.end(); if (M) M.hush(false); if (on) { on = false; ctx.over(); } });
  return { draw: ms => who && who.draw(ms), stop() { if (!on) return; on = false; if (line) line.stop(); if (who) who.end(); if (M) M.hush(false); }, on: () => on, run };
}
