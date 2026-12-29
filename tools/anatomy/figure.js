// SXFigure: the anatomical figure as one part any project can use (owner 2026-12-28). It needs three.js and figure.glb, and nothing of the Life OS.
//   const f = await SXFigure.load(loader, url)      f.root goes into any three.js scene
//   f.move("squat"); f.time(1.2)                    a move, and the moment in it (seconds)
//   f.effort({vast_lat: {at: .48}, glut_max: {}})    which muscles work and how hard (a share of their strongest, where a study measured it)
//   f.layer("all" | "deep" | "bone"); f.only("lat"); f.pick(raycaster) -> the muscle under a finger, with origin, insertion, action, nerve
// The look: a sculptor's study in clay and ivory, never raw flesh. A muscle is flesh where it is thick and pearl where it is tendon, and its grain runs the way its fibres run.
import { AnimationMixer, BufferAttribute, BufferGeometry, CylinderGeometry, DataTexture, FloatType, Group, Matrix4, Mesh, MeshStandardMaterial, NearestFilter, RGBAFormat, Skeleton, SkinnedMesh, Vector3 } from "three";

const N = 256;
const VERT = `#include <common>
attribute vec4 aFibre; attribute vec4 aPiece; uniform sampler2D uState; uniform float uSize; uniform float uSwell;
varying vec3 vRest; varying vec3 vDir; varying float vBelly; varying float vKind; varying float vSky; varying vec4 vState;`;
const VBODY = `#include <begin_vertex>
vState = texture2D(uState, vec2((aPiece.x + .5) / ${N}., aPiece.y > .5 ? .75 : .25)); vKind = aPiece.y; vSky = aPiece.w / 255.; vBelly = aFibre.w; vDir = aFibre.xyz; vRest = position * uSize;
transformed += normal * vBelly * vState.x * uSwell * .0045 / uSize;`;
const FRAG = `#include <common>
varying vec3 vRest; varying vec3 vDir; varying float vBelly; varying float vKind; varying float vSky; varying vec4 vState; uniform float uSwell; uniform float uSkull; uniform vec3 uFlesh, uDeep, uTendon, uBone, uHead, uGlow;
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float grain;`;
const FCOL = `#include <color_fragment>
if (vState.y < .5 || (vKind > 2.5 && uSkull < .5) || (vKind > 1.5 && vKind < 2.5 && uSkull > .5)) discard;
vec3 fd = normalize(vDir + 1e-5); vec3 q = vRest - fd * dot(vRest, fd) * .965;
float fade = clamp(1.6 - length(fwidth(q)) * 700., 0., 1.);                       // the grain rests when he is far away, so it never shimmers
grain = vKind < .5 ? (n3(q * 620.) * .62 + n3(q * 1500.) * .38) * fade + .5 * (1. - fade) : .5;
float flesh = smoothstep(.12, .72, vBelly + (grain - .5) * .35);
vec3 c = mix(uTendon, mix(uDeep, uFlesh, smoothstep(.15, .85, grain)), flesh);
if (vKind > .5) c = vKind > 1.5 && vKind < 2.5 ? uHead : uBone * (.93 + .07 * n3(vRest * 240.));
float sky = clamp(vSky, 0., 1.); c *= mix(vec3(.22, .13, .11), vec3(1.), pow(sky, .85));
float work = vState.x * uSwell * smoothstep(.05, .75, vBelly) * (vKind < .5 ? 1. : 0.); c = mix(c, uGlow * (.55 + .75 * grain) * mix(.45, 1., sky), clamp(work * 1.05, 0., .94));   // light that has been between muscles comes back red
diffuseColor.rgb = mix(c, vec3(dot(c, vec3(.33))) * .9 + .12, vState.w);`;
const FNORM = `#include <normal_fragment_maps>
if (vKind < .5) { float hh = grain * .00022; vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
  vec3 gr = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2); normal = normalize(abs(det) * normal - gr); }`;
const FGLOW = `#include <emissivemap_fragment>
totalEmissiveRadiance += uGlow * work * (.10 + .30 * grain) * mix(.25, 1., vSky) + vec3(.35, .5, .9) * vState.z * .35;`;

export const LOOK = { uFlesh: [0.40, 0.165, 0.105], uDeep: [0.215, 0.078, 0.052], uTendon: [0.60, 0.51, 0.40], uBone: [0.68, 0.60, 0.49], uHead: [0.56, 0.44, 0.34], uGlow: [0.98, 0.30, 0.035] };

// The half that was left out of the file: the mirror of the right side, hung on the left side's bones
function both(g, swap) {
  const a = g.attributes, n = a.position.count, pc = a._piece, keep = [], to = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) if (pc.getZ(i) === 1) { to[i] = n + keep.length; keep.push(i); }
  const o = new BufferGeometry(), flip = { position: 1, normal: 1, _fibre: 1 };
  for (const [k, name] of [["position", "position"], ["normal", "normal"], ["skinIndex", "skinIndex"], ["skinWeight", "skinWeight"], ["_fibre", "aFibre"], ["_piece", "aPiece"]]) {
    const s = a[k], w = s.itemSize, step = s.isInterleavedBufferAttribute ? s.data.stride : w, off = s.offset || 0, src = s.isInterleavedBufferAttribute ? s.data.array : s.array, out = new src.constructor((n + keep.length) * w);
    for (let i = 0; i < n + keep.length; i++) { const f = i < n ? i : keep[i - n]; for (let j = 0; j < w; j++) { let v = src[f * step + off + j]; if (i >= n) { if (flip[k] && !j) v = -v; else if (k === "skinIndex") v = swap[v]; else if (k === "_piece" && j === 2) v = 2; } out[i * w + j] = v; } }
    o.setAttribute(name, new BufferAttribute(out, w, s.normalized));
  }
  const t = g.index.array, more = []; for (let i = 0; i < t.length; i += 3) if (to[t[i]] >= 0) more.push(to[t[i]], to[t[i + 2]], to[t[i + 1]]);
  const all = new Uint32Array(t.length + more.length); all.set(t); all.set(more, t.length); o.setIndex(new BufferAttribute(all, 1)); return o;
}

const DEEP = ["pec_stern", "pec_clav", "pec_abd", "delt_ant", "delt_mid", "delt_post", "lat", "trap_up", "trap_mid", "trap_low", "rectus_abd", "ext_oblique", "linea_alba", "glut_max", "itb", "tfl", "rectus_fem", "vast_lat", "vast_med", "sartorius", "gracilis",
    "bf_long", "semiten", "gastroc_med", "gastroc_lat", "scm", "biceps_long", "biceps_short", "triceps_lat", "triceps_long", "brachioradialis", "wrist_ext", "finger_ext", "wrist_flex", "tib_ant", "toe_ext", "fibularis"];
// The table the graphics card reads: for each muscle, how hard it works, whether it shows and whether it is the one under a finger
export function table() { const t = new DataTexture(new Float32Array(N * 2 * 4), N, 2, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; return t; }
// What both bodies do in the same way: the moves, the moment in them, the working muscles and the band. `more` adds what each does its own way
export function drive({ gltf, info, bones, mesh, mat, state, U }, more) {
  const data = state.image.data;
  const root = new Group(); root.add(gltf.scene); const mix = new AnimationMixer(root), clips = {}, M = info.muscles, row = Object.fromEntries(M.map((m, i) => [m.id, i])); let now = null, deep = "all", alone = null, work = {}, lit = null;
  gltf.animations.forEach(a => { clips[a.name] = a; });
  function write() {
    for (let i = 0; i < N; i++) { const m = M[i], w = m && work[m.id], see = !m ? 1 : alone ? alone.has(m.id) : deep === "bone" ? 0 : deep === "deep" ? !DEEP.includes(m.id) : 1; data.set([w ? w.show : 0, see ? 1 : 0, lit && m && lit === m.id ? 1 : 0, 0], i * 4); data.set([0, i === 255 ? 1 : 1, 0, 0], (N + i) * 4); }
    state.needsUpdate = true;
  }
  write();
  // the elastic band of the row and the press: from each fist to the feet, or to the wall behind him, stretched true at every moment
  const red = new MeshStandardMaterial({ color: 0xb8301a, roughness: .45 }), cords = ["left", "right"].map(() => { const c = new Mesh(new CylinderGeometry(.0052, .0052, 1, 10), red); c.castShadow = true; c.visible = false; root.add(c); return c; }), a3 = new Vector3(), b3 = new Vector3(), up = new Vector3(0, 1, 0);
  function band() {
    const on = now && (now.name === "row" || now.name === "press");
    cords.forEach((c, i) => { c.visible = !!on; if (!on) return; const s = i ? "right" : "left"; root.updateMatrixWorld(true); root.worldToLocal(bones[s + "MiddleProximal"].getWorldPosition(a3)); a3.add(root.worldToLocal(bones[s + "ThumbProximal"].getWorldPosition(b3))).multiplyScalar(.5);
      if (now.name === "row") { root.worldToLocal(bones[s + "Foot"].getWorldPosition(b3)); b3.add(new Vector3(0, .035, .085)); } else b3.set(i ? -.16 : .16, 1.30, -1.25);
      c.position.copy(a3).add(b3).multiplyScalar(.5); b3.sub(a3); c.scale.set(1, b3.length(), 1); c.quaternion.setFromUnitVectors(up, b3.normalize()); });
  }
  const f = {
    root, mesh, bones, mix, muscles: M, angles: info.angles, get end() { return now ? now.duration - 0.001 : 0; }, moves: Object.keys(clips),
    move(id) { if (now !== clips[id]) { mix.stopAllAction(); now = clips[id]; mix.clipAction(now).play(); f.effort(info.effort[id]); } return f; },
    time(s) { mix.setTime(Math.max(0, Math.min(f.end, s))); band(); },
    // {muscle: {at: 0..1 measured share of its strongest effort} or {} when it works but no fitting study put a number on it}
    effort(map) { work = {}; for (const k in map || {}) if (k in row) { const a = map[k].at; work[k] = { ...map[k], show: a === undefined ? 0.22 : 0.18 + 0.82 * Math.min(1, a / 0.75) }; } write(); return f; },
    swell(k) { U.uSwell.value = k; }, layer(k) { deep = k; if (U.uSkull) U.uSkull.value = k === "bone" ? 1 : 0; alone = null; write(); return f; }, only(...ids) { alone = ids.length && ids[0] ? new Set(ids) : null; write(); return f; }, light(id) { lit = id || null; write(); return f; },
    drop() { cords.forEach(c => c.geometry.dispose()); red.dispose(); mesh.geometry.dispose(); if (mat.map) mat.map.dispose(); mat.dispose(); state.dispose(); mesh.skeleton.dispose(); }
  };
  return Object.assign(f, more({ M, row, work: id => work[id], data }));
}

export async function load(loader, url, look) {
  const gltf = await loader.loadAsync(url), info = gltf.parser.json.extras, bones = {}; let src;
  gltf.scene.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) src = o; });
  const mat = new MeshStandardMaterial({ roughness: 0.52, metalness: 0 }), state = table();
  const U = { uState: { value: state }, uSize: { value: info.size }, uSwell: { value: 1 }, uSkull: { value: 0 } }; for (const k in LOOK) U[k] = { value: new Vector3(...((look || {})[k] || LOOK[k])) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", VERT).replace("#include <begin_vertex>", VBODY);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", FRAG).replace("#include <color_fragment>", FCOL).replace("#include <normal_fragment_maps>", FNORM).replace("#include <emissivemap_fragment>", FGLOW)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = vKind > 1.5 ? .50 : vKind > .5 ? .62 : mix(.40, .56, smoothstep(.1, .7, vBelly)) + (grain - .5) * .12;");
  };
  const mesh = new SkinnedMesh(both(src.geometry, info.mirror), mat); mesh.name = "figure"; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  src.parent.add(mesh); mesh.bind(new Skeleton(src.skeleton.bones, src.skeleton.boneInverses), new Matrix4()); src.parent.remove(src); src.geometry.dispose();
  return drive({ gltf, info, bones, mesh, mat, state, U }, ({ M, row, work, data }) => ({
    pick(ray) { const seen = data; const h = ray.intersectObject(mesh, false).find(x => { const i = mesh.geometry.attributes.aPiece.getX(x.face.a), k = mesh.geometry.attributes.aPiece.getY(x.face.a); return k || seen[i * 4 + 1] > .5; }); if (!h) return null; const p = mesh.geometry.attributes.aPiece, i = h.face.a; return p.getY(i) ? { kind: p.getY(i) === 2 ? "head" : "bone", point: h.point } : { kind: "muscle", ...M[p.getX(i)], effort: work(M[p.getX(i)].id), side: p.getZ(i) === 2 || (!p.getZ(i) && h.point.x > 0) ? "left" : "right", point: h.point }; },
    // Where a muscle's belly is right now, for a label's line
    where(id, side) { const a = mesh.geometry.attributes, i0 = row[id], v = new Vector3(), s = new Vector3(); let c = 0; for (let i = 0; i < a.aPiece.count; i += 3) if (a.aPiece.getX(i) === i0 && !a.aPiece.getY(i) && (side === "left") === (a.aPiece.getZ(i) === 2) && a.aFibre.getW(i) > .8) { mesh.getVertexPosition(i, v); s.add(v); c++; } return c ? s.divideScalar(c) : null; }
  }));
}
