// SXPerson: the same body as an ordinary person, for everyone: skin, hair, open eyes and sports clothes. A working muscle is a soft warm light under them.
//   const f = await person(loader, url)      then everything SXFigure can do: move, time, effort, light, pick, where; and f.blink(seconds) for the eyes
//   f.suit(true)                             the same person in a training suit with his muscles drawn on it: calm, clothed, for anyone (owner 2026-12-29)
import { CustomBlending, DoubleSide, Matrix4, NearestFilter, OneFactor, ZeroFactor, MeshStandardMaterial, SkinnedMesh, Skeleton, Vector3 } from "three";
import { drive, table } from "./figure.js";

const VERT = `#include <common>
attribute vec4 aMus; attribute vec4 aHeavy; attribute vec4 aPart; attribute vec3 aLid; uniform sampler2D uState; uniform float uSize; uniform float uBlink;
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; vec4 st(float i) { return texture2D(uState, vec2((i + .5) / 256., .25)); }`;
const VBODY = `#include <begin_vertex>
{ vec4 a = st(aMus.x), b = st(aMus.y), c = st(aMus.z), d = st(aMus.w); vWork = vec2(dot(aHeavy, vec4(a.x, b.x, c.x, d.x)), dot(aHeavy, vec4(a.z, b.z, c.z, d.z))); }
vPart = vec4(aPart.x, (aPart.y / 255. - .5) * .2, aPart.z / 255., aPart.w); vRest = position * uSize; transformed += aLid * .02 / uSize * uBlink;`;
const FRAG = `#include <common>
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; uniform float uSwell; uniform vec3 uShirt, uShorts, uHair, uSkin, uGlow, uSuit, uMuscle, uLine, uWarm; uniform sampler2D uChart; uniform sampler2D uState; uniform float uWear;
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float part, bump, glow, lit;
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
  float far = clamp(1.6 - length(fwidth(vRest)) * 500., 0., 1.), weave = n3(vRest * vec3(900., 700., 900.)); diffuseColor.rgb *= 1. + (weave - .5) * .16 * far; bump += weave * .00006 * far; }
else if (part > 1.5 && part < 4.5) { float a = diffuseColor.a; diffuseColor.a = clamp((a - .32) / max(fwidth(a), .08) + .5, 0., 1.); if (diffuseColor.a < .05) discard; if (part < 3.5) diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (part > 2.5 && part < 3.5 ? 3.4 : 1.) * (.5 + 1.6 * dot(diffuseColor.rgb, vec3(.33))), .8); }
else { if (part > .5 && part < 1.5) { float l = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = mix(vec3(l) * vec3(1.15, .88, .70), diffuseColor.rgb, .25); } diffuseColor.a = 1.; }
if (part < .5) diffuseColor.rgb *= uSkin;
if (part < .5) bump = n3(vRest * 1400.) * .00003 * clamp(1.4 - length(fwidth(vRest)) * 900., 0., 1.);
diffuseColor.rgb *= mix(part < .5 ? vec3(.40, .20, .15) : vec3(.35), vec3(1.), pow(sky, .8));
glow = part > 7.5 ? 0. : uWear > .5 ? 0. : (part < .5 || part > 5.5) ? smoothstep(.10, 1., vWork.x * uSwell) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, uGlow * mix(.5, 1., sky), glow * (part > 5.5 ? .62 : .55));`;
const FNORM = `#include <normal_fragment_maps>
{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2)); }`;
const FGLOW = `#include <emissivemap_fragment>
{ float nv = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); if (part < .5) totalEmissiveRadiance += diffuseColor.rgb * vec3(.10, .035, .02) * pow(nv, 1.5); }
totalEmissiveRadiance += uGlow * (glow * .16 + inked * .20) + vec3(.35, .5, .9) * (part > 7.5 ? lit : clamp(vWork.y, 0., 1.)) * .30;`;
export const LOOK = { uShirt: [0.070, 0.115, 0.155], uShorts: [0.035, 0.055, 0.10], uHair: [0.028, 0.018, 0.012], uSkin: [1, 1, 1], uGlow: [0.95, 0.27, 0.02], uSuit: [0.052, 0.068, 0.092], uMuscle: [0.150, 0.190, 0.245], uLine: [0.046, 0.060, 0.084], uWarm: [0.52, 0.155, 0.045] };

// Someone new to train with each day: another skin, hair and kit on the same exact body, so the movement you copy never changes (owner 2026-12-29: "change all people including trainer")
export const DAYS = [{}, { uSkin: [0.60, 0.47, 0.39], uHair: [0.010, 0.008, 0.007], uShirt: [0.33, 0.30, 0.26], uShorts: [0.030, 0.032, 0.036] }, { uHair: [0.085, 0.036, 0.016], uShirt: [0.030, 0.095, 0.062], uShorts: [0.022, 0.030, 0.028] }, { uSkin: [0.80, 0.69, 0.60], uHair: [0.012, 0.009, 0.008], uShirt: [0.150, 0.026, 0.034], uShorts: [0.030, 0.030, 0.034] },
  { uSkin: [1.04, 1.0, 0.98], uHair: [0.150, 0.142, 0.135], uShirt: [0.050, 0.052, 0.058], uShorts: [0.105, 0.100, 0.092] }, { uSkin: [0.42, 0.31, 0.25], uHair: [0.008, 0.007, 0.006], uShirt: [0.300, 0.150, 0.035], uShorts: [0.035, 0.040, 0.052] }, { uSkin: [0.90, 0.80, 0.70], uHair: [0.018, 0.012, 0.009], uShirt: [0.018, 0.105, 0.125], uShorts: [0.028, 0.034, 0.050] }];
export const today = (d = new Date()) => DAYS[Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5) % DAYS.length];

export async function person(loader, url, look) {
  const gltf = await loader.loadAsync(url), info = gltf.parser.json.extras, bones = {}; let src; gltf.scene.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) src = o; });
  const g = src.geometry; for (const [k, n] of [["_mus", "aMus"], ["_heavy", "aHeavy"], ["_part", "aPart"], ["_lid", "aLid"]]) { g.setAttribute(n, g.attributes[k]); g.deleteAttribute(k); }
  const map = src.material.map; map.anisotropy = 4; const mat = new MeshStandardMaterial({ map, roughness: 0.6, metalness: 0, side: DoubleSide, alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor })   /* a soft hair edge thins the hair, never the picture behind it: the page showed through as white dashes */, state = table();
  const U = { uState: { value: state }, uSize: { value: info.size }, uSwell: { value: 1 }, uBlink: { value: 0 }, uWear: { value: 0 }, uChart: { value: src.material.aoMap } }; Object.assign(U.uChart.value, { minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, needsUpdate: true }); for (const k in LOOK) U[k] = { value: new Vector3(...((look || {})[k] || LOOK[k])) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", VERT).replace("#include <begin_vertex>", VBODY);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", FRAG).replace("#include <color_fragment>", FCOL).replace("#include <normal_fragment_maps>", FNORM).replace("#include <emissivemap_fragment>", FGLOW)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = part < .5 ? .56 : part < 1.5 ? .10 : part < 4.5 ? .78 : part < 5.5 ? .6 : part > 7.5 ? .58 : .92;");
  };
  const mesh = new SkinnedMesh(g, mat); mesh.name = "person"; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; src.parent.add(mesh); mesh.bind(new Skeleton(src.skeleton.bones, src.skeleton.boneInverses), new Matrix4()); src.parent.remove(src);
  const a = g.attributes, top = (i, M) => { let b = 0; for (let j = 1; j < 4; j++) if (a.aHeavy.getComponent(i, j) > a.aHeavy.getComponent(i, b)) b = j; return M[a.aMus.getComponent(i, b)]; };
  const seen = i => { const p = a.aPart.getX(i); return U.uWear.value ? p === 8 || (p < 5.5 && (p || a.aPart.getY(i) > 127)) : p < 7.5; };
  return drive({ gltf, info, bones, mesh, mat, state, U }, ({ M, row, work }) => ({
    pick(ray) { const h = ray.intersectObject(mesh, false).find(x => seen(x.face.a)); if (!h) return null; const m = top(h.face.a, M); return a.aPart.getX(h.face.a) % 5 > .5 && a.aPart.getX(h.face.a) < 5.5 || !m ? { kind: "head", point: h.point } : { kind: "muscle", ...m, effort: work(m.id), side: a.aPart.getW(h.face.a) ? "left" : "right", point: h.point }; },
    where(id, side) { const v = new Vector3(), s = new Vector3(); let c = 0; for (let i = 0; i < a.aPart.count; i += 3) { const m = top(i, M); if (m && m.id === id && (side === "left") === !!a.aPart.getW(i)) { mesh.getVertexPosition(i, v); s.add(v); c++; } } return c ? s.divideScalar(c) : null; },
    suit(on) { U.uWear.value = on ? 1 : 0; }, suited: () => !!U.uWear.value,
    // Eyes that never close look like a doll's: one quick blink every few seconds
    blink(t) { const p = t % 4.3, q = t % 11.9, k = x => (x < .17 ? Math.sin(Math.PI * x / .17) : 0); U.uBlink.value = Math.max(k(p), k(q)); }
  }));
}
