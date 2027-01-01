// The Mirror's measuring (threat model interview-mirror). Pure: no page, no camera, no network, no AI. It reads only how far the lips open, whether the face and eyes are on the lens, and where the
// voice stopped. It never says who someone is, what they feel, whether they mean it, or what another person said.
export const STEP = 0.05;   // one loudness number every 50 ms, as the room takes them
const gap = (a, b, w, h) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
// One picture of one face: how open the lips are (inner gap over mouth width), and whether head or eyes have left the lens
export function measure(p, blend, w, h) {
  const wide = gap(p[61], p[291], w, h), face = gap(p[234], p[454], w, h); if (!wide || !face) return null;
  const turn = Math.abs(p[1].x - (p[234].x + p[454].x) / 2) * w / face, eyes = Math.max(0, ...(blend || []).filter(c => /^eyeLook(In|Out|Up)/.test(c.categoryName)).map(c => c.score));
  return { open: gap(p[13], p[14], w, h) / wide, away: turn > 0.16 || eyes > 0.65 };
}
// Where the voice stopped: [from, to] in seconds, inside the answer
export function stops(levels, least = 0.3) {
  const up = Array.from(levels).sort((a, b) => a - b), noise = up[Math.floor(up.length * 0.05)] || 0, loud = up[Math.floor(up.length * 0.92)] || 0, on = Array.from(levels, v => loud >= 0.004 && v > noise + (loud - noise) * 0.12), a = on.indexOf(true), b = on.lastIndexOf(true), out = []; let from = -1;
  for (let i = a; i >= 0 && i <= b; i++) { if (!on[i]) { if (from < 0) from = i; } else if (from >= 0) { if ((i - from) * STEP >= least) out.push([from * STEP, i * STEP]); from = -1; } }
  return { start: a < 0 ? 0 : a * STEP, end: a < 0 ? 0 : (b + 1) * STEP, out };
}
const LINE = {
  away: "Your face or eyes left the lens for much of it. Look at the camera as you begin and as you finish.",
  lips: "Your lips hardly opened. Open your mouth a little wider and every word carries further.",
  tail: "The end ran together: you paused before, and not in your last stretch. Say the last sentence as slowly as the first.",
  gone: "Your face was mostly out of the picture. Stand the phone at eye height, an arm away.",
  others: "Someone else was in the picture, so the mirror kept nothing of it.",
  none: "The mirror could not see this one.",
  good: "Lips and eyes looked steady."
};
const say = (key, fix) => ({ key, fix, text: LINE[key] });
// seen: one entry a picture, {faces, open, away, loud}. levels: the answer's loudness, or null with no microphone. fix: worth being the one thing to change.
export function reading(seen, levels) {
  if (seen.some(f => f.faces > 1)) return say("others", false); if (seen.length < 15) return say("none", false);
  const here = seen.filter(f => f.faces === 1); if (here.length < seen.length / 2) return say("gone", false);
  if (here.filter(f => f.away).length > here.length * 0.35) return say("away", true);
  if (levels && levels.length) {
    const top = Math.max(...levels), talk = here.filter(f => top >= 0.004 && f.loud > top * 0.15).map(f => f.open).sort((a, b) => a - b);
    if (talk.length >= 20 && talk[Math.floor(talk.length * 0.8)] < 0.12) return say("lips", true);
    const s = stops(levels), secs = s.end - s.start, last = s.end - Math.max(8, secs / 3), before = s.out.filter(p => p[1] <= last).length;
    if (secs >= 16 && before >= (last - s.start) / 8 && !s.out.some(p => p[1] > last)) return say("tail", true);
  }
  return say("good", false);
}
