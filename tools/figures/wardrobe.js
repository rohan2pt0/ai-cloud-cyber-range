// Clothes of home (owner 2026-12-30): a saree, a kurta with a dupatta, a kurta, and a kurta under a bandhgala waistcoat. Each was cut once on the shape all the women, or all the men, share, sewn,
// and left to fall by cloth physics as the person sat down (wardrobe.py); here it is only put on, coloured and woven. The same cut in other colours is another person's own.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MeshPhysicalMaterial, SkinnedMesh } from "three";
// cut; then each piece: cloth, thread of the border, how wide the border is (m), pattern (0 plain, 1 small motifs, 2 checks, 3 fine stripes), how silken, how rough
export const WEAR = {
  w4: ["saree", ["#3c0a14", "#b98a3c", 0.022, 0, 0.5, 0.6], ["#7d1023", "#c9973f", 0.050, 1, 0.8, 0.45]],
  w1: ["saree", ["#14304a", "#c4a468", 0.012, 0, 0.2, 0.8], ["#c9b48a", "#9a3a1e", 0.042, 2, 0.25, 0.8]],
  w7: ["suit", ["#0d4a4c", "#c79a4e", 0.020, 1, 0.3, 0.7], ["#d9a441", "#8c3b1c", 0.030, 0, 0.5, 0.6]],
  w8: ["suit", ["#d8cfc0", "#9a7b45", 0.018, 3, 0.2, 0.8], ["#a8324a", "#d0a050", 0.028, 1, 0.5, 0.6]],
  m6: ["kurta", ["#e6dcc6", "#b79a62", 0.007, 0, 0.1, 0.9]],
  m10: ["jacket", ["#dfe3e2", "#b8bcb8", 0, 0, 0.1, 0.85], ["#2d3a2c", "#1f281f", 0, 3, 0.15, 0.9]],
  m1: ["kurta", ["#1f3a5a", "#a98f58", 0.012, 3, 0.35, 0.7]],
  m2: ["jacket", ["#efe9dc", "#cdbf9f", 0, 0, 0.1, 0.85], ["#5a1a22", "#3f1016", 0, 0, 0.3, 0.75]]
};
export function read(buf) {
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const take = (T, c) => { const a = new T(buf, o, c); o += a.byteLength; o += -o & 3; return a; };
  return { bones: h.bones, at: take(Int16Array, h.n * 3), turn: take(Int8Array, h.n * 4), bone: take(Uint8Array, h.n * 4), weight: take(Uint8Array, h.n * 4), uv: take(Int16Array, h.n * 2), mark: take(Uint8Array, h.n * 4), tri: take(Uint16Array, h.t) };
}
// What the garment hides of the office clothes underneath goes; hands, legs and shoes stay
export function strip(g, bones, sex) { const [hx, hy] = sex === "w" ? [.524, 1.063] : [.588, 1.046], P = g.attributes.position, cuff = i => (Math.abs(P.getX(i)) - hx) * .71 - (P.getY(i) - hy) * .71 < .030;
  const J = g.attributes.skinIndex, W = g.attributes.skinWeight, hid = i => { let b = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, b)) b = k; const n = bones[J.getComponent(i, b)].name; return (/_Hand/.test(n) && cuff(i)) || /Spine|Neck|Head|Clavicle|UpperArm|Forearm|Pelvis/.test(n); }, a = g.index.array, out = []; for (let i = 0; i < a.length; i += 3) if (!(hid(a[i]) || hid(a[i + 1]) || hid(a[i + 2]))) out.push(a[i], a[i + 1], a[i + 2]); g.setIndex(out); }
// Each change must find its line: a new version of the library that renames one must not leave everyone in plain grey without a word
const fit = (text, ...to) => to.reduce((t, [a, b]) => { if (!t.includes(a)) throw new Error("the cloth has no such line: " + a); return t.replace(a, () => b); }, text);
export function sew(buf, body, look, keep) {
  const d = read(buf), S = body.skeleton, map = d.bones.map(n => S.bones.findIndex(b => b.name === n)); if (map.includes(-1)) throw new Error("a garment for another skeleton");
  const g = new BufferGeometry(), n = d.at.length / 3, at = new Float32Array(n * 3); for (let i = 0; i < at.length; i++) at[i] = d.at[i] / 20000;
  const pick = (a, c) => { const o = new a.constructor(n * c); for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) o[i * c + k] = a[i * 4 + k]; return o; };
  g.setAttribute("position", new BufferAttribute(at, 3)); g.setAttribute("normal", new BufferAttribute(pick(d.turn, 3), 3, true)); g.setAttribute("skinIndex", new BufferAttribute(d.bone.map(j => map[j]), 4)); g.setAttribute("skinWeight", new BufferAttribute(d.weight, 4, true)); g.setAttribute("aCloth", new BufferAttribute(Float32Array.from(d.uv, x => x / 20000), 2)); g.setAttribute("aMark", new BufferAttribute(d.mark, 4)); g.setIndex(new BufferAttribute(d.tri, 1));
  const P = look.slice(1); while (P.length < 3) P.push(P[P.length - 1]); const U = { uDye: { value: P.map(p => new Color(p[0])) }, uZari: { value: P.map(p => new Color(p[1])) }, uCut: { value: P.map(p => new Color().setRGB(p[2], p[3], p[4])) }, uRough: { value: P.map(p => p[5]) }, uKind: { value: look[0] === "jacket" ? 2 : look[0] === "kurta" ? 1 : 0 } };
  const m = keep(new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, sheen: 1, sheenRoughness: 0.45, sheenColor: new Color(0x3a3a3a), side: DoubleSide }));
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = fit(s.vertexShader, ["#include <common>", "#include <common>\nattribute vec2 aCloth; attribute vec4 aMark; varying vec2 vC; varying vec3 vM;"], ["#include <begin_vertex>", "#include <begin_vertex>\nvC = aCloth; vM = vec3(aMark.x / 2550., aMark.y / 255., aMark.z);"]);
    s.fragmentShader = fit(s.fragmentShader, ["#include <common>", `#include <common>
      uniform vec3 uDye[3], uZari[3], uCut[3]; uniform float uRough[3]; uniform int uKind; varying vec2 vC; varying vec3 vM; float gold_; vec3 dent_;
      float line_(float x, float w) { float f = fwidth(x) + 1e-6; return smoothstep(w + f, w, abs(x)); }`], ["#include <color_fragment>", `
      int k = int(vM.z + .5); vec3 dye = uDye[k], zari = uZari[k]; vec2 c = vC; float e = vM.x, wide = uCut[k].x, far = smoothstep(.0011, .0004, fwidth(c.x) + fwidth(c.y)); gold_ = 0.; dent_ = vec3(0.);
      // the weave: threads over and under, seen only from near; a silk shows its warp and its weft in two depths
      vec2 th = c * 1500.; float weave = sin(th.x) * sin(th.y); dye *= 1. + .16 * weave * far; dye *= 1. + .018 * sin(c.x * 211. + sin(c.y * 37.)) * sin(c.y * 173.);
      if (uCut[k].y > 2.5) dye *= 1. - .22 * line_(fract(c.x / .012) - .5, .10); else if (uCut[k].y > 1.5) { vec2 q = abs(fract(c / .034) - .5); dye = mix(dye, zari, .24 * max(line_(q.x, .035), line_(q.y, .035))); }
      else if (uCut[k].y > .5) { vec2 cell = c / vec2(.034, .040); cell.x += .5 * mod(floor(cell.y), 2.); vec2 q = fract(cell) - .5; q.y *= 1.15; float r = length(q), a = atan(q.x, q.y); gold_ = smoothstep(.02, .0, r - .10 - .05 * cos(a * 6.)) * step(wide + .012, e) * .85; }
      if (wide > 0. && e < wide) { float t = e / wide, w2 = fwidth(t); float band = smoothstep(.0, w2 + .01, t) * smoothstep(1., 1. - w2 - .01, t), row = smoothstep(.10, .06, abs(t - .12)) + smoothstep(.07, .03, abs(t - .9)); vec2 q = vec2(fract((c.x + c.y) / (wide * .62)) - .5, (t - .5) * 1.5); float leaf = smoothstep(.05, .0, abs(q.x) + abs(q.y) * .8 - .36) * (1. - smoothstep(.05, .0, abs(q.x) + abs(q.y) * .8 - .17)); gold_ = max(gold_, clamp(max(row, leaf) + .42, 0., 1.) * max(band, .5)); }
      dye = mix(dye, zari * (.8 + .35 * weave * far), gold_);
      // men's fronts: the placket, its stitches and its buttons
      if (uKind > 0 && vM.y > .5) { bool coat = uKind == 2 && k == 1; float low = coat ? .9 : 1.24; if (c.y > low) { float x = c.x; dye *= 1. - .62 * line_(x - (coat ? .011 : .014), .0007) - (coat ? 0. : .5 * line_(x + .014, .0007)); float yb = coat ? .072 : .058, b = (fract((c.y - low) / yb) - .5) * yb; vec2 q = vec2(x, b); float r = length(q), R = coat ? .0068 : .0048; if (r < R && c.y < 1.487) { float in_ = smoothstep(R, R * .8, r); dye = mix(dye * .45, coat ? zari * 2.2 + .02 : vec3(.62, .55, .42), in_); dent_ = vec3(q / R * 1.1, 0.) * in_; gold_ = max(gold_, coat ? .55 * in_ : .15); } } }
      if (!gl_FrontFacing) dye *= .85; diffuseColor.rgb *= dye;`], ["#include <roughnessmap_fragment>", "float roughnessFactor = mix(uRough[k], .36, gold_) + .06 * weave * far;"], ["#include <metalnessmap_fragment>", "float metalnessFactor = gold_ * .55;"], ["#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      normal = normalize(normal + dent_ + vec3(cos(th.x) * sin(th.y), sin(th.x) * cos(th.y), 0.) * .10 * far);`], ["#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.sheenColor = mix(vec3(.05), diffuseColor.rgb * 1.1 + .02, uCut[k].z);"]); };
  m.customProgramCacheKey = () => "wardrobe"; const o = new SkinnedMesh(keep(g), m); o.bind(S, body.bindMatrix); o.frustumCulled = false; o.name = "clothes"; return o;
}
