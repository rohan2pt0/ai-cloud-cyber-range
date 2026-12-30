// The living body (owner 2026-12-29: "realism using actual physics, biology, anatomy values"): one clock for heart, breath, eyelids and eyes. Pure: no page, no 3D, no network.
// Every person in SecuRAX who breathes, blinks or looks takes it from here, so they all live by the same true numbers. It shows a body; it measures nobody and advises nobody.
//   const a = alive({ seed, rest: 66 }); a.step(dt, { talking, sound, listening, effort, breath }); a.lungs 0..1, a.beat 0..1, a.bpm, a.lid 0..1, a.eye [yaw, pitch] in degrees
// The numbers: 17 blinks a minute at rest, 26 in talk, 4.5 while reading (Bentivoglio 1997, https://pubmed.ncbi.nlm.nih.gov/9399231/); a lid falls in about 90 ms and rises in about 200;
// an eye leaps for about 21 ms and 2.2 ms more for each degree, then holds still (the "main sequence" of eye movement); a quiet breath comes every 4 to 5 seconds, the way out
// longer than the way in; a speaker snatches air in half a second at a pause and spends it slowly; the heart quickens a little on the way in and slows on the way out.
export const BLINKS = { rest: 17, talk: 26, read: 4.5 }, leap = deg => 0.021 + 0.0022 * Math.abs(deg);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => { x = cl(x); return x * x * (3 - 2 * x); };
// The pressure at one point of a beat, 0..1: a steep rise, a rounded top, the small second hill when the valve shuts, a long fall
export const wave = p => { p = ((p % 1) + 1) % 1; return cl(smooth(p / 0.13) * Math.exp(-Math.max(0, p - 0.13) * 3.6) + 0.13 * Math.exp(-Math.pow((p - 0.43) / 0.06, 2))); };
export function alive({ seed = 1, rest = 66 } = {}) {
  let q = (Math.floor(Math.abs(seed) * 7919) % 2147483646) + 1; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  let air = rnd(), way = 1, quiet = 0, need = 0.25 + rnd() * 0.3, lidT = -1, next = 0.6 + rnd() * 2, twice = false, look = [0, 0], from = [0, 0], leapT = 9, leapFor = 0.03, hold = 0.4 + rnd(), was = false, phase = rnd(), loud = 0;
  const me = { lungs: air, beat: 0, bpm: rest, lid: 0, eye: [0, 0], in: false, stress: 0, phase };
  me.step = (dt, { talking = false, sound = null, listening = false, reading = false, effort = 0, breath = null } = {}) => {
    dt = cl(dt, 0, 0.1); loud = sound === null ? (talking ? 0.5 : 0) : loud + (sound - loud) * (1 - Math.exp(-dt * 18));
    // The breath
    if (breath !== null) { me.in = breath > me.lungs; me.lungs = breath; air = breath; } else if (talking) { quiet = loud < 0.06 ? quiet + dt : 0; if (!was) { way = 1; need = 0.86; } if (way > 0) { air += dt / 0.55 * (1.05 - air) * 1.6; if (air >= need) way = -1; } else { air -= dt * (0.06 + loud * 0.13); if ((quiet > 0.16 && air < 0.62) || air < 0.12) { way = 1; need = 0.74 + rnd() * 0.18; } } }
    else { const pace = 1 + effort * 1.9 + me.stress * 0.5, in_ = 1.45 / pace, out = 2.2 / pace, deep = 0.42 + effort * 0.5; if (way > 0) { air += dt / in_ * deep; if (air >= need) { way = -1; hold = 0; } } else { air -= dt / out * deep * (0.5 + air); if (air <= 0.08) { way = 1; need = 0.08 + deep * (0.85 + rnd() * 0.3); } } }
    if (breath === null) { air = cl(air); me.lungs += (air - me.lungs) * (1 - Math.exp(-dt * 9)); me.in = way > 0; }
    // The heart
    const want = rest * (1 + me.stress * 0.35 + (talking ? 0.08 : 0)) + effort * (170 - rest); me.bpm += (want + (me.in ? 3.5 : -2.5) * (1 - effort) - me.bpm) * (1 - Math.exp(-dt * (0.9))); phase += dt * me.bpm / 60; me.phase = phase; me.beat = wave(phase);
    // The lids
    if (lidT >= 0) { lidT += dt; me.lid = lidT < 0.09 ? smooth(lidT / 0.09) : 1 - smooth((lidT - 0.10) / 0.2); if (lidT > 0.31) { lidT = -1; me.lid = 0; if (twice) { twice = false; next = 0.12; } } } else if ((next -= dt) <= 0) { lidT = 0; const mean = 60 / (reading ? BLINKS.read : talking ? BLINKS.talk : BLINKS.rest); next = cl(-Math.log(1 - rnd() * 0.97) * mean * 0.95 + mean * 0.32, 0.7, mean * 3.5); twice = rnd() < 0.12; }
    // The eyes: a leap, then stillness. A speaker looks away to think as they begin and comes back to you; a listener stays on you and moves between your eyes and your mouth
    leapT += dt; if ((hold -= dt) <= 0 || (talking && !was)) { from = [...me.eye]; const far = talking ? (!was || rnd() < 0.2 ? 11 : 1.8) : listening ? 1.7 : 5; look = [(rnd() * 2 - 1) * far, (rnd() * 2 - 1.15) * far * (far > 5 ? 0.45 : 0.8)]; const d = Math.hypot(look[0] - from[0], look[1] - from[1]); leapFor = leap(d); leapT = 0; hold = far > 5 && talking ? 0.35 + rnd() * 0.6 : 0.35 + rnd() * (listening ? 1.9 : 1.4); if (d > 8 && !reading && lidT < 0 && rnd() < 0.4) lidT = 0; }
    const k = smooth(leapT / leapFor); me.eye = [from[0] + (look[0] - from[0]) * k, from[1] + (look[1] - from[1]) * k]; was = talking; return me;
  };
  return me;
}
