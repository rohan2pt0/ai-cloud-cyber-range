// Presence: what is next, whether it is open yet, and what a recording says. Pure: no page, no network, no AI.
export const DAY = 864e5, SETTLED = 5;   // practised on five days: settled, and the next one comes
const iso = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
// Closed until the vital few of the Stack are done (gate, written by the app). One honest way in: a day that matters, within two weeks, opens what it needs.
export function door(gate, me, now) {
  const big = me && me.big; if (big && Date.parse(big.day + "T23:59:59") >= now && Date.parse(big.day + "T00:00:00") - now <= 15 * DAY) return { open: gate && !gate.left.length ? "all" : "path", path: big.path, day: big.day };
  if (!gate || !Array.isArray(gate.left)) return { open: "", unknown: 1 };
  return gate.left.length ? { open: "", left: gate.left } : { open: "all" };
}
export const days = (me, id) => ((me.did || {})[id] || []).length;
export function order(skills, paths, path) { const first = (paths[path] || ["", []])[1]; return first.concat(skills.map(s => s.id).filter(id => !first.includes(id))); }
export function current(skills, paths, me, only) {   // the first one not settled yet; all settled: the one practised longest ago
  const o = only ? paths[only][1] : order(skills, paths, me.path), open = o.find(id => days(me, id) < SETTLED); if (open) return open;
  return o.slice().sort((a, b) => ((me.did[a] || []).slice(-1)[0] || "").localeCompare((me.did[b] || []).slice(-1)[0] || ""))[0];
}
export function practised(me, id, now) { const did = { ...(me.did || {}) }, d = iso(now), l = did[id] || []; if (!l.includes(d)) did[id] = [...l, d].slice(-60); return { ...me, did }; }
export function streak(me, now) {   // days with any practice in the last fourteen; a missed day takes nothing away
  const all = new Set(Object.values(me.did || {}).flat()); let n = 0; for (let i = 0; i < 14; i++) if (all.has(iso(now - i * DAY))) n++; return n;
}
// What the sound itself says about someone reading a known text: how fast, where they paused, whether the last words were lost. Loudness in 50 ms steps.
export function voice(pcm, rate, words) {
  const step = Math.round(rate / 20), n = Math.floor(pcm.length / step), e = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = i * step; k < (i + 1) * step; k++) s += pcm[k] * pcm[k]; e[i] = Math.sqrt(s / step); }
  const up = Array.from(e).sort((a, b) => a - b), noise = up[Math.floor(n * 0.02)] || 0, loud = up[Math.floor(n * 0.9)] || 0; if (n < 100 || loud < 0.004 || loud < noise * 2.5) return { ok: false, why: n < 100 ? "short" : loud < 0.004 ? "quiet" : "noise" };
  const on = Array.from(e, v => v > noise + (loud - noise) * 0.12); let a = on.indexOf(true), b = on.lastIndexOf(true); const secs = (b - a + 1) / 20, pauses = []; let run = 0;
  for (let i = a; i <= b; i++) { if (!on[i]) run++; else { if (run >= 8) pauses.push(run / 20); run = 0; } }
  if (words / secs * 60 > 260) return { ok: false, why: "part" };   // nobody reads that fast: the end was not read
  const mean = (x, y) => { let s = 0, c = 0; for (let i = Math.max(a, x); i <= Math.min(b, y); i++) if (on[i]) { s += e[i]; c++; } return c ? s / c : 0; }, tail = mean(b - 16, b), whole = mean(a, b);
  return { ok: true, secs, wpm: Math.round(words / secs * 60), pauses: pauses.length, longest: Math.max(0, ...pauses), fade: whole ? tail / whole : 1 };
}
export function advice(v, sentences) {   // one thing at a time, the one that helps most
  if (!v.ok) return v.why === "part" ? "Only a part of it was read. Read the text to its end, then tap Stop." : v.why === "short" ? "That was too short to hear. Read the whole text once." : v.why === "quiet" ? "It was very quiet. Hold the phone a hand’s width from your mouth." : "The room was louder than you. Try a quieter corner.";
  if (v.wpm > 165) return "Fast: about " + v.wpm + " words a minute. Read it again and stop for one breath at every full stop.";
  if (v.pauses < Math.ceil(sentences * 0.6)) return "The sentences ran together: " + v.pauses + (v.pauses === 1 ? " pause" : " pauses") + " for " + sentences + " sentences. Stop at each full stop and count one.";
  if (v.fade < 0.3) return "Your last words faded away. Keep the last three as strong as the first three.";
  if (v.wpm < 95) return "Slow: about " + v.wpm + " words a minute. Fine for a hard point; a little quicker for the rest.";
  return "Easy to follow: about " + v.wpm + " words a minute, with " + v.pauses + " clear pauses. Now say it without reading.";
}
