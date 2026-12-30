// SXPerson: the same body as an ordinary person, for everyone: skin, hair, open eyes and sports clothes. A working muscle is a soft warm light under them.
//   const f = await person(loader, url)      then everything SXFigure can do: move, time, effort, light, pick, where; and f.blink(seconds) for the eyes
//   f.suit(true)                             the same person in a training suit with his muscles drawn on it: calm, clothed, for anyone (owner 2026-12-29)
import { CustomBlending, DoubleSide, Matrix4, NearestFilter, OneFactor, ZeroFactor, MeshStandardMaterial, ShaderChunk, SkinnedMesh, Skeleton, Vector3 } from "three";
import { drive, table } from "./figure.js";

// Cloth is never as smooth as the body under it. Where a shirt hangs from the chest and is held at the arm, it pulls into folds: long ones down the body, bunched ones above the hem, fans from the armpit and
// rings round the sleeve. Worked out from where on the body a point lies, so the same fold is there from every side, in the outline too (owner 2026-12-30: "still not up to the mark")
const NOISE = `float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float crest(float n) { float k = 1. - abs(2. * n - 1.); return k * k * (3. - 2. * k); }
float folds(vec3 p, float part) {
  vec3 q = p + .03 * vec3(n3(p * 9.) - .5, n3(p * 9. + 7.) - .5, n3(p * 9. + 13.) - .5);
  if (part > 6.5) return .30 + .35 * crest(n3(q * vec3(16., 34., 16.))) * smoothstep(.80, .95, p.y) + .25 * crest(n3(q * vec3(26., 9., 26.)));
  float arm = smoothstep(.185, .215, abs(p.x)), hang = crest(n3(q * vec3(15., 4.2, 15.))) * smoothstep(1.42, 1.20, p.y), hem = crest(n3(q * vec3(9., 30., 9.) + 4.)) * smoothstep(1.16, 1.00, p.y);
  vec2 pit = vec2(abs(q.x) - .235, q.y - 1.350); float away = length(pit), fan = crest(.5 + .5 * sin(atan(pit.y, -pit.x) * 8. + n3(q * 11.) * 6. + n3(q * 27.) * 1.6)) * smoothstep(.21, .10, away) * smoothstep(.055, .095, away) * (.35 + .9 * n3(p * 13. + 21.));
  float body = .80 * hang + .62 * hem + .50 * fan + .30 * crest(n3(q * vec3(30., 9., 30.) + 9.)) * smoothstep(1.46, 1.36, p.y), sleeve = .75 * crest(n3(q * vec3(13., 30., 13.) + 2.)) + .3 * crest(n3(q * vec3(32., 14., 32.)));
  return clamp(mix(body, sleeve, arm) + .12 * n3(q * 40.), 0., 1.2); }`;
const VERT = `#include <common>
${NOISE}
attribute vec4 aMus; attribute vec4 aHeavy; attribute vec4 aPart; attribute vec3 aLid; uniform sampler2D uState; uniform float uSize; uniform float uBlink;
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; varying float vFold; vec4 st(float i) { return texture2D(uState, vec2((i + .5) / 256., .25)); }`;
const VBODY = `#include <begin_vertex>
{ vec4 a = st(aMus.x), b = st(aMus.y), c = st(aMus.z), d = st(aMus.w); vWork = vec2(dot(aHeavy, vec4(a.x, b.x, c.x, d.x)), dot(aHeavy, vec4(a.z, b.z, c.z, d.z))); }
vPart = vec4(aPart.x, (aPart.y / 255. - .5) * .2, aPart.z / 255., aPart.w); vRest = position * uSize; transformed += aLid * .02 / uSize * uBlink;
vFold = 0.; if (aPart.x > 5.5 && aPart.x < 7.5) { float fold = vFold = folds(vRest, aPart.x), cap = smoothstep(.17, .23, abs(vRest.x)) * smoothstep(1.36, 1.44, vRest.y); transformed += normal * ((fold - .9) * .0045 - .009 * cap) / uSize; }`;
const FRAG = `#include <common>
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; varying float vFold; uniform float uSwell; uniform vec3 uShirt, uShorts, uHair, uSkin, uGlow, uSuit, uMuscle, uLine, uWarm; uniform sampler2D uChart; uniform sampler2D uState; uniform float uWear;
${NOISE}
vec3 vSkin = vec3(0.); float part, bump, glow, lit;
// The drawing on the suit. Each dot of it names a muscle, so four neighbours are asked and the strongest answer wins: the line between two stays thin and smooth
struct Ink { float id, line, flesh; vec3 way; };
Ink ink(vec2 uv, vec3 p) {
  vec2 g = uv * 1024. - .5, i = floor(g), f = g - i; vec3 a[4]; float w[4]; a[0] = texture2D(uChart, (i + .5) / 1024.).rgb; a[1] = texture2D(uChart, (i + vec2(1.5, .5)) / 1024.).rgb; a[2] = texture2D(uChart, (i + vec2(.5, 1.5)) / 1024.).rgb; a[3] = texture2D(uChart, (i + 1.5) / 1024.).rgb;
  w[0] = (1. - f.x) * (1. - f.y); w[1] = f.x * (1. - f.y); w[2] = (1. - f.x) * f.y; w[3] = f.x * f.y; float best = 0., id = 1., second = 0.;
  for (int j = 0; j < 4; j++) { float s = 0.; for (int k = 0; k < 4; k++) if (abs(a[k].r - a[j].r) < .001) s += w[k]; if (s > best) { best = s; id = a[j].r; } }
  float fl = 0., t = 0.; vec2 c = vec2(0.); for (int k = 0; k < 4; k++) if (abs(a[k].r - id) < .001) { float b = floor(a[k].b * 255. + .5), m = mod(b, 8.); fl += m / 7. * w[k]; t += w[k]; float an = (b - m) / 256. * 6.28318; c += w[k] * vec2(cos(an), sin(an)); }   // twice the angle: a fibre has no front
  float an = atan(c.y, c.x) * .5; vec3 px = dFdx(p), py = dFdy(p); vec2 ux = dFdx(uv) * vec2(1., -1.), uy = dFdy(uv) * vec2(1., -1.); float d = ux.x * uy.y - uy.x * ux.y; vec3 tu = (px * uy.y - py * ux.y) * sign(d), tv = (py * ux.x - px * uy.x) * sign(d);
  Ink o; o.id = floor(id * 255. + .5); o.line = 0.; for (int k = 0; k < 4; k++) o.line += a[k].g * w[k]; o.flesh = fl / max(t, .001); o.way = normalize(cos(an) * normalize(tu + 1e-9) + sin(an) * normalize(tv + 1e-9)); return o; }`;
const FCOL = `#include <color_fragment>
part = floor(vPart.x + .5); bump = 0.; lit = 0.; float sky = clamp(vPart.z, 0., 1.), inked = 0.;
if (uWear > .5 ? (part > 5.5 && part < 7.5) || (part < .5 && vPart.y < -.004) : part > 7.5) discard;
if (part > 7.5) { Ink k = ink(vec2(vMapUv.x * 2., vMapUv.y), vRest); vec4 s = texture2D(uState, vec2((k.id + .5) / 256., .25)); float has = k.id < 254.5 ? 1. : 0.; vec3 q = vRest - k.way * dot(vRest, k.way) * .97;
  float far = clamp(1.6 - length(fwidth(q)) * 420., 0., 1.), grain = mix(.5, n3(q * 420.) * .6 + n3(q * 1100.) * .4, far), flesh = has * smoothstep(.15, .6, k.flesh); inked = flesh * s.x * uSwell; lit = has * s.z;
  vec3 c = mix(uSuit, uMuscle * (.80 + .40 * grain), flesh); c = mix(c, mix(uWarm, uGlow, smoothstep(.2, .85, inked)) * (.70 + .5 * grain), smoothstep(.02, .22, inked)); c = mix(uLine, c, mix(1., smoothstep(0., .34, k.line), has)); diffuseColor = vec4(c, 1.); bump = has * (grain * .00012 * flesh + .0022 * sqrt(clamp(k.line, 0., 1.))); }
else if (part > 5.5) { float fold = dot(texture2D(map, vMapUv).rgb, vec3(.33)); fold = pow(fold, 1. / 2.2) * 255. / 150.; diffuseColor = vec4((part > 6.5 ? uShorts : uShirt) * mix(1., fold * fold, .8), 1.); bump = (fold - 1.) * .003;
  float f_ = FOLD; bump += f_ * DEEP; diffuseColor.rgb *= mix(.80, .88, step(.001, DEEP)) + .20 * f_;
  if (part < 6.5) { float seam = min(abs(vRest.y - .9585 - .004 * sin(vRest.x * 40.)), 1.), neck = length(vec2(vRest.x * .92, vRest.z - .018)); float px_ = fwidth(vRest.y) + .0004, rib = smoothstep(.082, .078, neck) * smoothstep(1.46, 1.48, vRest.y); diffuseColor.rgb *= 1. - .35 * smoothstep(.0012 + px_, .0004, seam); diffuseColor.rgb *= 1. - rib * (.16 + .10 * sin(atan(vRest.x, vRest.z - .018) * 150.)); bump += rib * .0012; }
  float far = clamp(1.6 - length(fwidth(vRest)) * 500., 0., 1.), weave = n3(vRest * vec3(900., 700., 900.)); diffuseColor.rgb *= 1. + (weave - .5) * .16 * far; bump += weave * .00006 * far; }
else if (part > 1.5 && part < 4.5) { float a = diffuseColor.a; if (part > 2.5) { vec2 b_ = vec2(abs(vRest.x), vRest.y); a *= part > 3.5 ? .5 : .50 + .55 * n3(vec3(b_.x * 1500. - b_.y * 900., b_.y * 260. + b_.x * 300., 3.)); } diffuseColor.a = part > 3.5 ? a : clamp((a - .32) / max(fwidth(a), part > 2.5 ? .30 : .08) + .5, 0., 1.); if (diffuseColor.a < .05) discard; if (part < 3.5) diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (part > 2.5 && part < 3.5 ? 5. : 1.) * (.5 + 1.6 * dot(diffuseColor.rgb, vec3(.33))), .8); }
else { if (part > .5 && part < 1.5) { vec2 to = vec2(abs(vRest.x) - .0302, 1.6728 - vRest.y) / .0060; THE_EYE diffuseColor.rgb = seen_ * .80; } diffuseColor.a = 1.; }
if (part < .5) { vSkin = vec3(1.); vec3 p = vRest; float ax = abs(p.x), face = smoothstep(1.54, 1.58, p.y) * smoothstep(.02, .06, p.z), rosy = face * (exp(-pow((ax - .042) / .020, 2.) - pow((p.y - 1.636) / .017, 2.)) + .9 * exp(-pow(ax / .014, 2.) - pow((p.y - 1.632) / .012, 2.))) + .8 * smoothstep(.070, .078, ax) * smoothstep(1.60, 1.62, p.y) * smoothstep(1.71, 1.69, p.y);
  float mottle = n3(p * 60.) * .5 + n3(p * 190.) * .5 - .5, joint = .5 * smoothstep(.36, .40, ax);   // knuckles, and wherever blood is near
  // his lips keep their own colour; the shadow of a beard shaved this morning; and the hair begins as single hairs, not at a line
  float grown = face * smoothstep(1.632, 1.600, p.y) * smoothstep(1.555, 1.575, p.y) * (1. - exp(-pow(ax / .027, 4.) - pow((p.y - 1.607) / .0085, 2.))), start = p.y - (1.7565 - 4.5 * p.x * p.x - 1500. * p.x * p.x * p.x * p.x), strands = n3(vec3(p.x * 900., p.y * 120., p.z * 300.)), line_ = smoothstep(.0, .05, p.z) * smoothstep(1.62, 1.66, p.y) * smoothstep(-.009, .001, start + (strands - .5) * .012);
  diffuseColor.rgb *= uSkin * mix(vec3(1.), vec3(1.05, .84, .82), clamp(rosy * .8 + joint + mottle * .5, -.4, 1.)); diffuseColor.rgb *= mix(vec3(1.), vec3(.80, .79, .81) * (.92 + .16 * n3(p * 2600.)), grown * .75); diffuseColor.rgb = mix(diffuseColor.rgb, uHair, line_ * .8); vSkin.y = 1. - line_; vSkin.z = face * exp(-pow(ax / .020, 2.)) + .5 * mottle; }
if (part < .5) bump = (n3(vRest * 1400.) * .6 + n3(vRest * 2900.) * .4) * .000055 * clamp(1.4 - length(fwidth(vRest)) * 900., 0., 1.);
diffuseColor.rgb *= mix(part < .5 ? vec3(.40, .20, .15) : vec3(.35), vec3(1.), pow(sky, .8));
glow = part > 7.5 ? 0. : uWear > .5 ? 0. : (part < .5 || part > 5.5) ? smoothstep(.10, 1., vWork.x * uSwell) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, uGlow * mix(.5, 1., sky), glow * (part > 5.5 ? .62 : .55));`;
const FNORM = `#include <normal_fragment_maps>
{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2)); }`;
const FGLOW = `#include <emissivemap_fragment>
{ float nv = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); if (part < .5) totalEmissiveRadiance += diffuseColor.rgb * vec3(.10, .035, .02) * pow(nv, 1.5); }
totalEmissiveRadiance += uGlow * (glow * .16 + inked * .20) + vec3(.35, .5, .9) * (part > 7.5 ? lit : clamp(vWork.y, 0., 1.)) * .30;`;
// Light goes into skin and comes out beside where it went in, red the farthest: the edge of a shadow on him is warm, as on the people of the rooms (tools/figures/room3d.js)
const SOFT = `float bare = dot( geometryNormal, directLight.direction ); vec3 deep = vec3( .34, .13, .07 ) * vSkin.x * vSkin.y, soaked = clamp( ( bare + deep ) / ( 1. + deep ), 0., 1. );
      reflectedLight.directDiffuse += mix( vec3( dotNL ), soaked, vSkin.x ) * directLight.color * diffuseBRDF * ( 1.0 - F );`;
export const LOOK = { uShirt: [0.070, 0.115, 0.155], uShorts: [0.035, 0.055, 0.10], uHair: [0.028, 0.018, 0.012], uSkin: [1, 1, 1], uGlow: [0.95, 0.27, 0.02], uSuit: [0.052, 0.068, 0.092], uMuscle: [0.150, 0.190, 0.245], uLine: [0.046, 0.060, 0.084], uWarm: [0.52, 0.155, 0.045] };

// Someone new to train with each day: another skin, hair and kit on the same exact body, so the movement you copy never changes (owner 2026-12-29: "change all people including trainer")
export const DAYS = [{}, { uSkin: [0.60, 0.47, 0.39], uHair: [0.010, 0.008, 0.007], uShirt: [0.33, 0.30, 0.26], uShorts: [0.030, 0.032, 0.036] }, { uHair: [0.085, 0.036, 0.016], uShirt: [0.030, 0.095, 0.062], uShorts: [0.022, 0.030, 0.028] }, { uSkin: [0.80, 0.69, 0.60], uHair: [0.012, 0.009, 0.008], uShirt: [0.150, 0.026, 0.034], uShorts: [0.030, 0.030, 0.034] },
  { uSkin: [1.04, 1.0, 0.98], uHair: [0.150, 0.142, 0.135], uShirt: [0.050, 0.052, 0.058], uShorts: [0.105, 0.100, 0.092] }, { uSkin: [0.42, 0.31, 0.25], uHair: [0.008, 0.007, 0.006], uShirt: [0.300, 0.150, 0.035], uShorts: [0.035, 0.040, 0.052] }, { uSkin: [0.90, 0.80, 0.70], uHair: [0.018, 0.012, 0.009], uShirt: [0.018, 0.105, 0.125], uShorts: [0.028, 0.034, 0.050] }];
export const today = (d = new Date()) => DAYS[Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5) % DAYS.length];

// lite: a small device, or a TV, works the folds out at the corners of the cloth only, and shades them instead of bending the light at every dot
// eye: how an iris and a white are drawn, handed in by whoever shows him (tools/figures/eye.js); without it he keeps the eyes of his own picture
export async function person(loader, url, look, { lite = false, eye = "vec3 seen_ = diffuseColor.rgb;" } = {}) {
  const gltf = await loader.loadAsync(url), info = gltf.parser.json.extras, bones = {}; let src; gltf.scene.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) src = o; });
  const g = src.geometry; for (const [k, n] of [["_mus", "aMus"], ["_heavy", "aHeavy"], ["_part", "aPart"], ["_lid", "aLid"]]) { g.setAttribute(n, g.attributes[k]); g.deleteAttribute(k); }
  const map = src.material.map; map.anisotropy = 4; const mat = new MeshStandardMaterial({ map, roughness: 0.6, metalness: 0, side: DoubleSide, alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor })   /* a soft hair edge thins the hair, never the picture behind it: the page showed through as white dashes */, state = table();
  const U = { uState: { value: state }, uSize: { value: info.size }, uSwell: { value: 1 }, uBlink: { value: 0 }, uWear: { value: 0 }, uChart: { value: src.material.aoMap } }; Object.assign(U.uChart.value, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, needsUpdate: true }); for (const k in LOOK) U[k] = { value: new Vector3(...((look || {})[k] || LOOK[k])) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.defines = { ...s.defines, FOLD: lite ? "vFold" : "folds(vRest, part)", DEEP: lite ? "0." : ".0072" }; s.vertexShader = s.vertexShader.replace("#include <common>", VERT).replace("#include <begin_vertex>", VBODY);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", FRAG).replace("#include <color_fragment>", FCOL.replace("THE_EYE", eye)).replace("#include <normal_fragment_maps>", FNORM).replace("#include <emissivemap_fragment>", FGLOW).replace("#include <lights_physical_pars_fragment>", ShaderChunk.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );", SOFT).replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );", SOFT))
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = part < .5 ? clamp(.56 - .13 * vSkin.z, .4, .7) : part < 1.5 ? .10 : part < 4.5 ? .78 : part < 5.5 ? .6 : part > 7.5 ? .58 : .92;");
  };
  const mesh = new SkinnedMesh(g, mat); mesh.name = "person"; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; src.parent.add(mesh); mesh.bind(new Skeleton(src.skeleton.bones, src.skeleton.boneInverses), new Matrix4()); src.parent.remove(src);
  const a = g.attributes, top = (i, M) => { let b = 0; for (let j = 1; j < 4; j++) if (a.aHeavy.getComponent(i, j) > a.aHeavy.getComponent(i, b)) b = j; return M[a.aMus.getComponent(i, b)]; };
  const seen = i => { const p = a.aPart.getX(i); return U.uWear.value ? p === 8 || (p < 5.5 && (p || a.aPart.getY(i) > 127)) : p < 7.5; };
  return drive({ gltf, info, bones, mesh, mat, state, U }, ({ M, row, work }) => ({
    pick(ray) { const h = ray.intersectObject(mesh, false).find(x => seen(x.face.a)); if (!h) return null; const m = top(h.face.a, M); return a.aPart.getX(h.face.a) % 5 > .5 && a.aPart.getX(h.face.a) < 5.5 || !m ? { kind: "head", point: h.point } : { kind: "muscle", ...m, effort: work(m.id), side: a.aPart.getW(h.face.a) ? "left" : "right", point: h.point }; },
    where(id, side) { const v = new Vector3(), s = new Vector3(); let c = 0; for (let i = 0; i < a.aPart.count; i += 3) { const m = top(i, M); if (m && m.id === id && (side === "left") === !!a.aPart.getW(i)) { mesh.getVertexPosition(i, v); s.add(v); c++; } } return c ? s.divideScalar(c) : null; },
    suit(on) { U.uWear.value = on ? 1 : 0; }, suited: () => !!U.uWear.value,
    // Eyes that never close look like a doll's: one quick blink every few seconds
    blink(t) { const p = t % 4.3, q = t % 11.9, k = x => (x < .17 ? Math.sin(Math.PI * x / .17) : 0); U.uBlink.value = Math.max(0.13, k(p), k(q)); }
  }));
}
