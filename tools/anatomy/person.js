// SXPerson: the same body as an ordinary person, for everyone: skin, hair, open eyes and sports clothes. A working muscle is a soft warm light under them.
//   const f = await person(loader, url)      then everything SXFigure can do: move, time, effort, light, pick, where; and f.blink(seconds) for the eyes
import { DoubleSide, Matrix4, MeshStandardMaterial, SkinnedMesh, Skeleton, Vector3 } from "three";
import { drive, table } from "./figure.js";

const VERT = `#include <common>
attribute vec4 aMus; attribute vec4 aHeavy; attribute vec4 aPart; attribute vec3 aLid; uniform sampler2D uState; uniform float uSize; uniform float uBlink;
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; vec4 st(float i) { return texture2D(uState, vec2((i + .5) / 256., .25)); }`;
const VBODY = `#include <begin_vertex>
{ vec4 a = st(aMus.x), b = st(aMus.y), c = st(aMus.z), d = st(aMus.w); vWork = vec2(dot(aHeavy, vec4(a.x, b.x, c.x, d.x)), dot(aHeavy, vec4(a.z, b.z, c.z, d.z))); }
vPart = vec4(aPart.x, (aPart.y / 255. - .5) * .06, aPart.z / 255., aPart.w); vRest = position * uSize; transformed += aLid * .02 / uSize * uBlink;`;
const FRAG = `#include <common>
varying vec3 vRest; varying vec4 vPart; varying vec2 vWork; uniform float uSwell; uniform vec3 uShirt, uShorts, uHair, uGlow;
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float part, bump, glow;`;
const FCOL = `#include <color_fragment>
part = floor(vPart.x + .5); bump = 0.; float sky = clamp(vPart.z, 0., 1.);
if (part > 5.5) { if (vPart.y < 0.) discard; diffuseColor = vec4(part > 6.5 ? uShorts : uShirt, 1.);
  float far = clamp(1.6 - length(fwidth(vRest)) * 500., 0., 1.), weave = n3(vRest * vec3(900., 700., 900.)); diffuseColor.rgb *= 1. + (weave - .5) * .16 * far; bump = weave * .00006 * far + n3(vRest * vec3(26., 11., 26.)) * .0016;
  diffuseColor.rgb *= 1. - .22 * smoothstep(.0012, .0, abs(vPart.y - .014)) - .12 * smoothstep(.003, 0., vPart.y); }
else if (part > 1.5 && part < 4.5) { float a = diffuseColor.a; diffuseColor.a = clamp((a - .32) / max(fwidth(a), .08) + .5, 0., 1.); if (diffuseColor.a < .05) discard; if (part < 3.5) diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (part > 2.5 && part < 3.5 ? 2.2 : 1.) * (.5 + 1.6 * dot(diffuseColor.rgb, vec3(.33))), .8); }
else { if (part > .5 && part < 1.5) { float l = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = mix(vec3(l) * vec3(1.15, .88, .70), diffuseColor.rgb, .25); } diffuseColor.a = 1.; }
if (part < .5) bump = n3(vRest * 1400.) * .00003 * clamp(1.4 - length(fwidth(vRest)) * 900., 0., 1.);
diffuseColor.rgb *= mix(part < .5 ? vec3(.40, .20, .15) : vec3(.35), vec3(1.), pow(sky, .8));
glow = (part < .5 || part > 5.5) ? smoothstep(.10, 1., vWork.x * uSwell) : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, uGlow * mix(.5, 1., sky), glow * (part > 5.5 ? .62 : .55));`;
const FNORM = `#include <normal_fragment_maps>
{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); normal = normalize(abs(det) * normal - sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2)); }`;
const FGLOW = `#include <emissivemap_fragment>
{ float nv = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); if (part < .5) totalEmissiveRadiance += diffuseColor.rgb * vec3(.10, .035, .02) * pow(nv, 1.5); }
totalEmissiveRadiance += uGlow * glow * .16 + vec3(.35, .5, .9) * clamp(vWork.y, 0., 1.) * .30;`;
export const LOOK = { uShirt: [0.070, 0.115, 0.155], uShorts: [0.035, 0.055, 0.10], uHair: [0.028, 0.018, 0.012], uGlow: [0.95, 0.27, 0.02] };

export async function person(loader, url, look) {
  const gltf = await loader.loadAsync(url), info = gltf.parser.json.extras, bones = {}; let src; gltf.scene.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) src = o; });
  const g = src.geometry; for (const [k, n] of [["_mus", "aMus"], ["_heavy", "aHeavy"], ["_part", "aPart"], ["_lid", "aLid"]]) { g.setAttribute(n, g.attributes[k]); g.deleteAttribute(k); }
  const map = src.material.map; map.anisotropy = 4; const mat = new MeshStandardMaterial({ map, roughness: 0.6, metalness: 0, side: DoubleSide, alphaToCoverage: true }), state = table();
  const U = { uState: { value: state }, uSize: { value: info.size }, uSwell: { value: 1 }, uBlink: { value: 0 } }; for (const k in LOOK) U[k] = { value: new Vector3(...((look || {})[k] || LOOK[k])) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", VERT).replace("#include <begin_vertex>", VBODY);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", FRAG).replace("#include <color_fragment>", FCOL).replace("#include <normal_fragment_maps>", FNORM).replace("#include <emissivemap_fragment>", FGLOW)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = part < .5 ? .56 : part < 1.5 ? .10 : part < 4.5 ? .78 : part < 5.5 ? .6 : .92;");
  };
  const mesh = new SkinnedMesh(g, mat); mesh.name = "person"; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; src.parent.add(mesh); mesh.bind(new Skeleton(src.skeleton.bones, src.skeleton.boneInverses), new Matrix4()); src.parent.remove(src);
  const a = g.attributes, top = (i, M) => { let b = 0; for (let j = 1; j < 4; j++) if (a.aHeavy.getComponent(i, j) > a.aHeavy.getComponent(i, b)) b = j; return M[a.aMus.getComponent(i, b)]; };
  return drive({ gltf, info, bones, mesh, mat, state, U }, ({ M, row, work }) => ({
    pick(ray) { const h = ray.intersectObject(mesh, false).find(x => a.aPart.getX(x.face.a) < 5.5 || a.aPart.getY(x.face.a) > 127); if (!h) return null; const m = top(h.face.a, M); return a.aPart.getX(h.face.a) % 5 > .5 && a.aPart.getX(h.face.a) < 5.5 || !m ? { kind: "head", point: h.point } : { kind: "muscle", ...m, effort: work(m.id), side: a.aPart.getW(h.face.a) ? "left" : "right", point: h.point }; },
    where(id, side) { const v = new Vector3(), s = new Vector3(); let c = 0; for (let i = 0; i < a.aPart.count; i += 3) { const m = top(i, M); if (m && m.id === id && (side === "left") === !!a.aPart.getW(i)) { mesh.getVertexPosition(i, v); s.add(v); c++; } } return c ? s.divideScalar(c) : null; },
    // Eyes that never close look like a doll's: one quick blink every few seconds
    blink(t) { const p = t % 4.3, q = t % 11.9, k = x => (x < .17 ? Math.sin(Math.PI * x / .17) : 0); U.uBlink.value = Math.max(k(p), k(q)); }
  }));
}
