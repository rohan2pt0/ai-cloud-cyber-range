// The pulse from light: a fingertip over the camera glows red, and grows a shade darker with each beat, when more blood is in it. Pure sums: no camera, no page, no network.
// read(samples) takes [seconds, red, green, blue] (0 to 255), returns { bpm, sure 0..1, last: the second of the latest beat } or why it cannot tell.
export const RATE = 30, covers = ([, r, g, b]) => r > 55 && r > 1.6 * g && r > 1.6 * b;   // a finger with light behind it is red and nothing else
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
// One value for every thirtieth of a second, then without its slow drift and its fine noise: what is left is the beat
export function clean(samples) {
  const t0 = samples[0][0], n = Math.floor((samples[samples.length - 1][0] - t0) * RATE), red = mean(samples.map(s => s[1])), c = red > 250 ? 2 : 1, x = []; let j = 0; for (let i = 0; i < n; i++) { const t = t0 + i / RATE; while (j < samples.length - 2 && samples[j + 1][0] < t) j++; const a = samples[j], b = samples[j + 1], k = b[0] > a[0] ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0; x.push(-(a[c] + (b[c] - a[c]) * k)); }
  const box = (a, w) => { const o = new Array(a.length); for (let i = 0; i < a.length; i++) { let s = 0, m = 0; for (let k = Math.max(0, i - w); k <= Math.min(a.length - 1, i + w); k++) { s += a[k]; m++; } o[i] = s / m; } return o; }, slow = box(x, 15); return { t0, x: box(box(x.map((v, i) => v - slow[i]), 1), 1) };
}
export function read(samples, secs = 9) {
  const last = samples.length && samples[samples.length - 1][0], s = samples.filter(v => v[0] > last - secs); if (s.length < 60 || last - s[0][0] < 5) return { why: "wait" }; if (s.filter(covers).length < s.length * 0.92) return { why: "finger" };
  const { t0, x } = clean(s), n = x.length, e = x.reduce((a, v) => a + v * v, 0) / n; if (!(e > 1e-6)) return { why: "still" }; const got = []; for (let g = Math.floor(RATE * 60 / 190); g <= Math.ceil(RATE * 60 / 38); g++) { let a = 0, p = 0, q = 0; for (let i = 0; i + g < n; i++) { a += x[i] * x[i + g]; p += x[i] * x[i]; q += x[i + g] * x[i + g]; } got.push([g, a / Math.sqrt(p * q || 1)]); }
  // The first true hill in how much the wave looks like itself a moment later; a later, only slightly higher hill is two beats, not one
  const hills = got.filter((v, i) => i && i < got.length - 1 && v[1] >= got[i - 1][1] && v[1] > got[i + 1][1]), top = Math.max(0, ...hills.map(v => v[1])), h = hills.find(v => v[1] > top * 0.82); if (!h || h[1] < 0.35) return { why: "unsure" }; const i = got.indexOf(h), a = got[i - 1][1], b = h[1], c = got[i + 1][1], gap = (h[0] + 0.5 * (a - c) / (a - 2 * b + c || 1)) / RATE;
  let best = 0, at = 0; for (let ph = 0; ph < gap * RATE; ph++) { let sum = 0, m = 0; for (let k = n - 1 - ph; k >= 0; k -= gap * RATE) { sum += x[Math.round(k)] || 0; m++; } if (m && sum / m > best) { best = sum / m; at = ph; } }
  return { bpm: 60 / gap, sure: Math.min(1, (b - 0.35) / 0.5), last: t0 + (n - 1 - at) / RATE };
}
// Without a camera: tap with each beat you feel at the wrist. The middle gap of the last taps, so one slip does not count
export function taps(list) { const g = list.slice(1).map((t, i) => t - list[i]).slice(-10).sort((a, b) => a - b); if (g.length < 5) return null; const m = g[Math.floor(g.length / 2)], bpm = 60 / m; return bpm >= 35 && bpm <= 200 ? { bpm, last: list[list.length - 1] } : null; }
// The guide: in for four seconds, out for six: six breaths a minute. lungs 0..1 at a second
export const IN = 4, OUT = 6; export function guide(t) { const c = IN + OUT, s = ((t % c) + c) % c, w = x => (1 - Math.cos(Math.PI * x)) / 2; return s < IN ? { lungs: w(s / IN), in: true, left: Math.ceil(IN - s) } : { lungs: 1 - w((s - IN) / OUT), in: false, left: Math.ceil(c - s) }; }
// What may honestly be said of two readings. The error of one reading is a few beats, so a smaller change is no change
export function told(a, b) { const d = Math.round(a) - Math.round(b); return d >= 4 ? "Your heart slowed by about " + d + " beats a minute." : d <= -4 ? "Your heart is a little quicker than before. That happens; how you feel matters more than the number." : "Your heart kept its pace. Slow breathing can still settle you, even when the number stays."; }
export const unusual = bpm => bpm < 45 || bpm > 110;
