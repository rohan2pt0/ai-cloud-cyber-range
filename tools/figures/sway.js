// Cloth that swings (owner 2026-12-30: "the dupatta that swings"). A dupatta held at both shoulders is a row of pendulums: a point that hangs L metres of cloth below the pin swings with the period of a
// pendulum of that length, 2 pi sqrt(L / 9.81), so the short cloth at the neck answers quickly and the long fall in front slowly. Around the shape it fell into (wardrobe.py) a small net of points is
// carried by the shoulders, left behind when they move, slowed by the air, pulled along by its neighbours, stirred by a hand that passes, and never pushed into the body. The fine cloth follows the net.
export const G = 9.81, NU = 26, NV = 7, AIR = 4, RUB = 1.6, DRAG = 14.6;   // a hand's wake; the cloth's own friction; and the air, by the square of the speed: G / (0.82 m/s) squared, the speed at which 50 g of cloth a square metre falls flat
// Which points of the garment make the net, and how much cloth lies between each and its pin. A pallu is held at the waist and the shoulder; a dupatta at both shoulders, its ends free
export function net(d, two) {
  let a = 0; const n = d.at.length / 3, part = i => d.mark[i * 4 + 2]; while (a < n && part(a) !== 1) a++; let z = a; while (z < n && part(z) === 1) z++; let nu = 1; while (d.uv[(a + nu) * 2 + 1] !== 0) nu++; const ns = (z - a) / nu, high = (from, to) => { let b = from, m = -1e9; for (let u = from; u < to; u++) { let y = 0; for (let s = 0; s < ns; s++) y += d.at[(a + s * nu + u) * 3 + 1]; if (y > m) { m = y; b = u; } } return b; }, pins = two ? [high(0, nu >> 1), high(nu >> 1, nu)] : [0, high(0, nu)], along = u => (d.uv[(a + u) * 2 + 1] & 65535) / 20000;   // a long cloth runs past what the file's signed numbers hold, so they are read as unsigned
  const at = [], hang = []; for (let v = 0; v < NV; v++) for (let u = 0; u < NU; u++) { const q = Math.round(u * (nu - 1) / (NU - 1)), s = Math.round(v * (ns - 1) / (NV - 1)); at.push(a + s * nu + q); hang.push(pins.some(p => Math.round(p * (NU - 1) / (nu - 1)) === u) ? 0 : Math.min(...pins.map(p => Math.abs(along(p) - along(q))))); }
  return { from: a, ns, nu, pins, at, hang };
}
// One net, moved. p: where the body carries each point now; axis: the middle of the body; hands: [x, y, z, and how fast]
export function swing(hang, firm = 1) {
  const n = hang.length, x = new Float32Array(n * 3), v = new Float32Array(n * 3), was = new Float32Array(n * 3), off = new Float32Array(n * 3); let born = false;
  return { off, step(p, dt, axis, hands = []) {
    if (!born || Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]) > 0.3) { born = true; x.set(p); v.fill(0); was.set(p); off.fill(0); return; }
    const m = Math.max(1, Math.ceil(dt * 90)), h = dt / m;
    for (let k = 1; k <= m; k++) { const f = k / m;
      for (let i = 0; i < n; i++) { const L = hang[i], u = i % NU, w = L > 0 ? firm * G / Math.max(L, 0.05) : 0, slow = RUB + DRAG * Math.hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); for (let c = 0; c < 3; c++) { const j = i * 3 + c, to = was[j] + (p[j] - was[j]) * f; if (!L) { x[j] = to; v[j] = 0; off[j] = 0; continue; } const o = off[j], l = u ? off[j - 3] : o, r = u < NU - 1 ? off[j + 3] : o, up = i >= NU ? off[j - NU * 3] : o, dn = i < n - NU ? off[j + NU * 3] : o; let air = 0; for (const q of hands) { const e = (x[i * 3] - q[0]) ** 2 + (x[i * 3 + 1] - q[1]) ** 2 + (x[i * 3 + 2] - q[2]) ** 2; if (e < 0.09) air += q[3 + c] * AIR * Math.exp(-e / 0.012); } v[j] += h * (w * (to - x[j]) - slow * v[j] + 90 * (l + r + up + dn - 4 * o) + air); } }
      for (let i = 0; i < n; i++) { if (!hang[i]) continue; const j = i * 3, to = c => was[j + c] + (p[j + c] - was[j + c]) * f; for (let c = 0; c < 3; c++) { x[j + c] += v[j + c] * h; off[j + c] = x[j + c] - to(c); }
        let a = to(0) - axis[0], b = to(2) - axis[2]; const s = Math.hypot(a, b) || 1; a /= s; b /= s; const inn = off[j] * a + off[j + 2] * b; if (inn < -0.003) { const g = inn + 0.003; off[j] -= g * a; off[j + 2] -= g * b; const q = v[j] * a + v[j + 2] * b; if (q < 0) { v[j] -= q * a; v[j + 2] -= q * b; } }
        const big = Math.hypot(off[j], off[j + 1], off[j + 2]), most = Math.min(0.09, hang[i] * 0.45); if (big > most) for (let c = 0; c < 3; c++) off[j + c] *= most / big; for (let c = 0; c < 3; c++) x[j + c] = to(c) + off[j + c]; } }
    was.set(p);
  } };
}
