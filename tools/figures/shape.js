// Faces made for India (owner 2026-12-30: "reslistic indian looking faces"). A face here is a set of measures laid over the maker's model: how wide the nose is at its wings, how full the lips, how
// strong the brow, where the chin ends. The middle of the range follows what was measured on people: noses of Indian men 38 to 39.5 mm wide against 34.8 in the North American tables, and in Indian
// women an eye gap of 0.86 of the nose's width against 1.01 (sources in docs/specs/living-globe.md). There is no one Indian face, so each of the eight is its own mix, some well away from the
// middle. No photograph and no real person was used. Everything is a smooth move of points about a landmark, the same on both sides, so nothing tears and every expression still works.
const near = (p, c, r) => { const x = (Math.abs(p[0]) - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2]; return Math.exp(-(x * x + y * y + z * z)); };
// The makers' women and men each share one skull: where the eyes, the nose's tip, the mouth and the chin are, in metres
export const MARKS = { w: { eye: [0.0308, 1.6113, 0.045], tip: [0, 1.580, 0.076], mouth: [0, 1.5475, 0.062], chin: [0, 1.504, 0.050] }, m: { eye: [0.033, 1.6845, 0.112], tip: [0, 1.651, 0.149], mouth: [0, 1.608, 0.132], chin: [0, 1.562, 0.124] } };
// nose: width at the wings; tip: forward and down (mm); bridge: height (mm); arch: a curve in the nose (mm); lips: fullness; wide: the mouth's width; cheek: cheekbones out (mm); full: soft cheeks (mm); jaw: width; chin: down and forward (mm); brow: ridge forward (mm)
export const INDIA = {
  w4: { nose: 1.10, tip: [0.4, 0.6], bridge: 0.8, arch: 0.5, lips: 1.26, wide: 1.03, cheek: 1.2, full: 1.0, jaw: 0.95, chin: [-1.0, 0.6], brow: 0 },
  w7: { nose: 1.05, tip: [1.4, 1.6], bridge: 2.0, arch: 1.3, lips: 1.18, wide: 1.05, cheek: 1.8, full: -0.4, jaw: 0.93, chin: [1.0, 1.0], brow: 0.3 },
  w8: { nose: 1.14, tip: [-0.4, 0.2], bridge: -0.4, arch: 0, lips: 1.30, wide: 1.00, cheek: 0.6, full: 2.2, jaw: 1.02, chin: [-1.6, 0], brow: 0 },
  w1: { nose: 1.02, tip: [0.8, 0.4], bridge: 1.2, arch: 0.3, lips: 1.00, wide: 1.00, cheek: 0.8, full: 0.8, jaw: 0.98, chin: [0, 0.6], brow: 0 },
  m6: { nose: 1.10, tip: [0.8, 1.4], bridge: 1.2, arch: 1.4, lips: 1.12, wide: 1.02, cheek: 0.8, full: 1.6, jaw: 1.03, chin: [0.6, 0.6], brow: 0.8 },
  m10: { nose: 1.16, tip: [-0.2, 0.4], bridge: 0.2, arch: 0.2, lips: 1.24, wide: 1.05, cheek: 1.2, full: 0.6, jaw: 1.00, chin: [0, 0.4], brow: 1.2 },
  m1: { nose: 1.07, tip: [1.8, 2.0], bridge: 2.2, arch: 2.0, lips: 1.10, wide: 1.02, cheek: 1.6, full: -0.6, jaw: 0.96, chin: [1.4, 1.2], brow: 1.0 },
  m2: { nose: 1.08, tip: [1.8, 1.4], bridge: 3.4, arch: 1.4, lips: 1.12, wide: 1.02, cheek: 0.4, full: 1.0, jaw: 0.99, chin: [0.6, 0.8], brow: 0.8 }
};
// How each one keeps their face: brow and kajal (how dark), beard, moustache and stubble (how full), one small bindi. Painted by the light itself, hair by hair, at the place on the face, not on a picture
export const KEPT = { w4: { brow: 1, kohl: 0.8, bindi: 1 }, w7: { brow: 0.9, kohl: 0.7 }, w8: { brow: 1, kohl: 1 }, w1: { brow: 0.5, kohl: 0.6 }, m6: { brow: 0.5, tache: 1, stubble: 0.35 }, m10: { brow: 0.9, stubble: 0.55, tache: 0.45 }, m1: { brow: 0.9, beard: 1, tache: 0.95, stubble: 0.4 }, m2: { brow: 1, stubble: 0.5, tache: 0.8 } };
export function kept(sex, k) {
  const M = MARKS[sex], n = x => x.toFixed(4), [ex, ey] = M.eye, ty = M.tip[1], my = M.mouth[1], mz = M.mouth[2]; k = { brow: 0, kohl: 0, bindi: 0, beard: 0, tache: 0, stubble: 0, ...k };
  return `{ vec3 at = vPore; float ax = abs(at.x), here = dot(diffuseColor.rgb, vec3(.333)), round_ = dot(texture2D(map, vMapUv, 3.5).rgb, vec3(.333)), dark_ = clamp((round_ - dot(texture2D(map, vMapUv).rgb, vec3(.333))) / max(.02, round_) * 2.6, 0., 1.);
      float browAt = exp(-pow((ax - ${n(ex)}) / .021, 4.) - pow((at.y - ${n(ey + 0.0175)}) / .0095, 4.)), lidAt = exp(-pow((ax - ${n(ex)}) / .019, 4.) - pow((at.y - ${n(ey)}) / .0085, 4.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .009, .008), flesh * clamp(dark_ * (browAt * ${n(k.brow)} + lidAt * ${n(k.kohl)}), 0., .92));
      float lip = exp(-pow(ax / .023, 4.) - pow((at.y - ${n(my)}) / .0088, 4.)) * step(${n(mz - 0.022)}, at.z); diffuseColor.rgb *= mix(vec3(1.), vec3(.86, .74, .72), lip * flesh);
      ${k.beard || k.tache || k.stubble ? `float line_ = ${n(my + 0.0135)} - 9. * ax * ax, tache = smoothstep(.0075, .0035, abs(at.y - line_)) * smoothstep(.031, .022, ax) * mix(.45, 1., smoothstep(.0, .0035, ax)) * step(${n(mz - 0.022)}, at.z), chin = smoothstep(${n(my - 0.0085)}, ${n(my - 0.0135)}, at.y), rim = ${n(my + 0.001)} + max(0., ax - .030) * 1.15 + smoothstep(.034, .024, ax) * .010, edge_ = (grain(at * 900.) - .5) * .011 + (grain(at * 260.) - .5) * .008, cheek = smoothstep(rim + .008, rim - .013, at.y + edge_) * smoothstep(.021, .031, ax + edge_ * .4) * smoothstep(.080, .066, ax), under = smoothstep(${n(my - 0.054)}, ${n(my - 0.036)}, at.y + min(0., at.z - ${n(mz - 0.02)}) * .45), jaw = max(chin, cheek) * under * (1. - lip) * step(.055, at.z);
      float fine = grain(vec3(at.x * 1500., at.y * 420., at.z * 900.)) * .5 + grain(vec3(at.x * 3100. + at.y * 500., at.y * 700., at.z * 1700.)) * .5, grown = clamp(tache * ${n(k.tache)} + jaw * ${n(k.beard)}, 0., 1.), short_ = clamp(max(jaw, tache * 1.2) * ${n(k.stubble)}, 0., 1.);
      float hairs = flesh * clamp(grown * (.74 + .5 * smoothstep(.72, .30, fine)) * smoothstep(.02, .45, grown), 0., .96); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.46, .42, .43), flesh * short_ * (.40 + .60 * smoothstep(.56, .40, fine))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.011, .009, .008) * (.6 + fine), hairs); keptHair = max(hairs, short_ * .35);` : ""}
      ${k.bindi ? `float dot_ = flesh * smoothstep(.0034, .0030, length(vec2(at.x, at.y - ${n(ey + 0.0215)}))) * step(${n(M.eye[2])}, at.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .004, .012), dot_);` : ""} }`;
}
export function mover(sex, f) {
  const M = MARKS[sex], [, ty, tz] = M.tip, my = M.mouth[1], mz = M.mouth[2], ey = M.eye[1], ez = M.eye[2], mm = 0.001;
  return p => {
    const q = [p[0], p[1], p[2]], s = Math.sign(p[0]), wing = near(p, [0.010, ty - 0.004, tz - 0.018], [0.014, 0.011, 0.018]), tip = near(p, [0, ty, tz], [0.012, 0.011, 0.014]), root = near(p, [0, ey - 0.004, ez + 0.018], [0.0075, 0.013, 0.016]), back = near(p, [0, (ey + ty) / 2, tz - 0.012], [0.008, 0.010, 0.014]);
    q[0] += p[0] * (f.nose - 1) * wing * 1.35; q[2] += (f.tip[0] * tip + f.bridge * root + f.arch * back) * mm; q[1] -= f.tip[1] * mm * tip;
    const lip = near(p, [0, my, mz], [0.024, 0.012, 0.016]), side = near(p, [0.024, my, mz - 0.010], [0.016, 0.014, 0.018]); q[1] += (p[1] - my) * (f.lips - 1) * lip * 1.5; q[2] += (f.lips - 1) * 6 * mm * near(p, [0, my, mz + 0.002], [0.020, 0.009, 0.010]); q[0] += p[0] * (f.wide - 1) * side * 1.6;
    q[0] += s * f.cheek * mm * near(p, [0.056, ey - 0.030, ez - 0.022], [0.020, 0.016, 0.028]); const soft = near(p, [0.042, my + 0.008, mz - 0.034], [0.020, 0.022, 0.026]); q[0] += s * f.full * 0.8 * mm * soft; q[2] += f.full * 0.6 * mm * soft;
    q[0] += p[0] * (f.jaw - 1) * near(p, [0.050, my - 0.022, mz - 0.050], [0.032, 0.026, 0.040]); const c = near(p, M.chin, [0.022, 0.018, 0.022]); q[1] -= f.chin[0] * mm * c; q[2] += f.chin[1] * mm * c;
    q[2] += f.brow * mm * near(p, [0.020, ey + 0.016, ez + 0.010], [0.024, 0.009, 0.016]); return q;
  };
}
// Moves every point of a part, and turns each normal as the skin under it turned. skip(i) keeps the eyeballs true spheres
export function shape(g, move, skip) {
  const P = g.attributes.position, N = g.attributes.normal, E = 2e-4, sub = (a, b) => a.map((x, k) => x - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }; let most = 0;
  for (let i = 0; i < P.count; i++) { if (skip && skip(i)) continue; const p = [P.getX(i), P.getY(i), P.getZ(i)], q = move(p), d = Math.hypot(...sub(q, p)); if (d < 1e-6) continue; most = Math.max(most, d);
    const n = unit([N.getX(i), N.getY(i), N.getZ(i)]), a = unit(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cross(n, a), m = unit(cross(sub(move(p.map((x, k) => x + a[k] * E)), q), sub(move(p.map((x, k) => x + b[k] * E)), q))); P.setXYZ(i, ...q); N.setXYZ(i, ...m); }
  P.needsUpdate = N.needsUpdate = true; return most;
}
