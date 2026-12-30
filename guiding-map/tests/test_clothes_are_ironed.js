// Ironed clothes (owner 2026-12-30: "need more realistic things"): where cloth physics had left crumples that looked like tears at the armholes and jagged pleats at the shoulder, neighbours now lie
// evenly (tools/figures/iron.py). Two neighbouring triangles that fold sharply back on each other are what the eye read as a tear, so their share is what is held here.
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../moves/people/wear"); let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + d))); };
const MOST = { kurta: 0.025, jacket: 0.023, suit: 0.042, saree: 0.043 };   // before the iron: 0.043, 0.037, 0.072, 0.072
for (const f in MOST) {
  const b = fs.readFileSync(path.join(D, f + ".bin")), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)); let o = 4 + n; const take = (s, c, g) => { const a = Array.from({ length: c }, (_, i) => g(o + i * s)); o += c * s; o += -o & 3; return a; };
  const at = take(2, h.n * 3, i => b.readInt16LE(i) / 20000); take(1, h.n * 4, () => 0); take(1, h.n * 4, () => 0); take(1, h.n * 4, () => 0); take(2, h.n * 2, () => 0); take(1, h.n * 4, () => 0); const tri = take(2, h.t, i => b.readUInt16LE(i));
  const key = i => [0, 1, 2].map(c => Math.round(at[i * 3 + c] * 5000)).join(), side = {}; let sharp = 0, all = 0;
  for (let t = 0; t < tri.length; t += 3) { const [p, q, r] = [0, 1, 2].map(k => at.slice(tri[t + k] * 3, tri[t + k] * 3 + 3)), u = q.map((x, i) => x - p[i]), v = r.map((x, i) => x - p[i]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...c); if (l < 1e-9) continue;
    const m = c.map(x => x / l), K = [0, 1, 2].map(k => key(tri[t + k])); for (let k = 0; k < 3; k++) { const e = [K[k], K[(k + 1) % 3]].sort().join("|"), w = side[e]; if (w) { all++; if (w[0] * m[0] + w[1] * m[1] + w[2] * m[2] < 0.5) sharp++; } else side[e] = m; } }
  if (process.argv[2]) console.log(f, (sharp / all).toFixed(4)); ok(f + ": hardly a sharp crease left", sharp / all < MOST[f], (sharp / all).toFixed(4));
}
console.log("test_clothes_are_ironed: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
