// What a body in front of the camera is doing, from 33 points of it (MediaPipe's numbering). Pure: no page, no network, no picture; it is given numbers and gives back a count, one correction, or a hint.
const L = { nose: 0, ls: 11, rs: 12, le: 13, re: 14, lw: 15, rw: 16, lh: 23, rh: 24, lk: 25, rk: 26, la: 27, ra: 28 }, D = 180 / Math.PI;
export const MOVES = {
  squat: { name: "Squats", up: 145, down: 112, deep: 100, need: ["ls", "rs", "lh", "rh", "lk", "rk", "la", "ra"], place: "Stand the phone against something at knee height, and step back about two metres.", aim: 12 },
  pushup: { name: "Push-ups", up: 135, down: 108, deep: 95, need: ["ls", "rs", "lh", "rh"], place: "Put the phone on the floor, on its side or upright, two metres from your side.", aim: 10 },
  plank: { name: "Plank", hold: true, need: ["ls", "rs", "lh", "rh"], place: "Put the phone on the floor, two metres from your side.", aim: 45 }
};
export function angle(a, b, c) { const u = a.map((x, i) => x - b[i]), v = c.map((x, i) => x - b[i]), d = u.reduce((s, x, i) => s + x * v[i], 0), n = Math.hypot(...u) * Math.hypot(...v); return n ? Math.acos(Math.max(-1, Math.min(1, d / n))) * D : 180; }
// w: the points in metres around the hips; p: the same on the picture, 0 to 1, with how well each is seen
export function read(id, w, p) {
  const M = MOVES[id], P = k => { const q = w[L[k]]; return [q.x, q.y, q.z]; }, seen = k => p[L[k]].visibility === undefined || p[L[k]].visibility > 0.5, inside = k => { const q = p[L[k]]; return q.x > -0.02 && q.x < 1.02 && q.y > -0.02 && q.y < 1.02; }, side = (a, b, c) => { const both = ["l", "r"].filter(s => [a, b, c].every(k => seen(s + k))); const all = both.map(x => angle(P(x + a), P(x + b), P(x + c))); return !all.length ? null : b === "e" ? Math.min(...all) : all.reduce((s, x) => s + x, 0) / all.length; };   // from the side one arm hides behind the body: the one that is seen to bend is believed
  const o = { ok: M.need.every(k => inside(k) && (id === "squat" ? seen(k) : true)), feet: inside("la") || inside("ra"), knee: side("h", "k", "a"), elbow: side("s", "e", "w"), hip: side("s", "h", "k") }; if (id !== "squat") o.ok = o.ok && (seen("ls") || seen("rs")) && (seen("lh") || seen("rh")) && o.hip !== null && (id === "plank" || o.elbow !== null);
  const mid = (a, b) => P(a).map((x, i) => (x + P(b)[i]) / 2), s = mid("ls", "rs"), h = mid("lh", "rh"); o.lean = Math.atan2(Math.hypot(s[0] - h[0], s[2] - h[2]), Math.abs(h[1] - s[1])) * D;   // 0 upright, 90 lying
  const kw = Math.abs(w[L.lk].x - w[L.rk].x), aw = Math.abs(w[L.la].x - w[L.ra].x), sw = Math.abs(w[L.ls].x - w[L.rs].x); o.front = sw > 0.2 && aw > 0.12; o.knees = aw ? kw / aw : 1; const k = mid("lk", "rk"), t = (h[0] - s[0]) / ((k[0] - s[0]) || 1e-6); o.sag = t > 0 && t < 1 ? h[1] - (s[1] + (k[1] - s[1]) * t) : 0;   // metres the hips hang under the line from shoulder to knee
  return o;
}
const SAY = { low: "A little lower, if it feels good", knees: "Knees out, over your toes", chest: "Chest up", sag: "Lift your hips. One straight line", pike: "Lower your hips. One straight line", slow: "Slower on the way down" };
// One set. see(numbers, seconds) -> { n, secs, new, say, hint, u, done }. A repetition counts when the body went down and came back; one thing is corrected at a time, and the same thing not twice in a row
export function set(id) {
  const M = MOVES[id]; let a = null, was = "wait", n = 0, low = 180, from = 0, bent = 0, last = "", quiet = 0, held = 0, before = 0, seen = 0, away = 0, still = 0, worst = {}, begun = false;
  const pick = w => { const o = ["sag", "pike", "knees", "chest", "low", "slow"].filter(k => w[k] && k !== last)[0]; if (!o) { last = ""; return ""; } last = o; return SAY[o]; };
  return { get n() { return n; }, get held() { return held; },
    see(o, t) {
      const dt = Math.min(0.5, Math.max(0, t - before)); before = t; if (!o || !o.ok) { away += dt; seen = 0; return { n, secs: held, u: 0, hint: away > 1.2 ? (o && !o.feet && id === "squat" ? "Step back until I see your feet" : "I need to see all of you") : "", done: begun && away > 15 }; } away = 0; seen += dt;
      const bent2 = id === "squat" ? o.knee : o.elbow, line = id !== "squat" && o.hip < 152 ? (o.sag > 0 ? "sag" : "pike") : "";
      if (M.hold) { const lying = o.lean > 50, good = lying && !line; if (good) { held += dt; begun = true; still = 0; } else if (begun) still += dt; const tell = lying && line && t - quiet > 4; if (tell) quiet = t; return { n: 0, secs: held, u: good ? 1 : 0, hint: !lying ? "Lie face down, then lift up onto your elbows" : "", say: tell ? SAY[line] : "", done: begun && still > 8 }; }
      a = a === null ? bent2 : a + (bent2 - a) * Math.min(1, dt * 14 + 0.12); const r = { n, u: Math.max(0, Math.min(1, (M.up - a) / (M.up - M.deep))), secs: 0, hint: "", say: "", new: false, done: false };
      if (id === "pushup" && o.lean < 40) { still += dt; r.hint = begun ? "" : "Get into the push-up, side on to the phone"; r.done = begun && still > 6; was = "wait"; return r; }
      if (was === "wait") { if (a > M.up && seen > 0.8) { was = "up"; from = t; } r.hint = seen > 0.8 ? "" : "Good, I see you"; }
      else if (was === "up") { if (a > M.up) { from = t; still += dt; } if (a < M.down) { was = "down"; low = a; bent = t; worst = {}; still = 0; } }
      else { low = Math.min(low, a); if (line) worst[line] = (worst[line] || 0) + dt; if (id === "squat") { if (o.front && o.knees < 0.75) worst.knees = (worst.knees || 0) + dt; if (o.lean > 58) worst.chest = (worst.chest || 0) + dt; }
        if (a > M.up) { n++; begun = true; was = "up"; still = 0; const w = {}; for (const k in worst) if (worst[k] > 0.25) w[k] = 1; if (low > M.deep) w.low = 1; if (bent - from < 0.22) w.slow = 1; from = t; r.n = n; r.new = true; r.say = pick(w); } }
      r.done = begun && still > 9; return r;
    } };
}
