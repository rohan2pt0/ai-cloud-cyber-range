// Face the Room (owner 2026-12-29): three people of light round a table, who look at you, speak, nod and lose patience. The body is the natural person we
// already ship (moves/3d/person.glb, CC0): only its shape is used, seated and moved here, so nothing new is downloaded but this file.
//   npm i three@0.188.0 esbuild && npx esbuild room3d.js --bundle --minify --format=iife --legal-comments=eof --outfile=../../guiding-map/moves/3d/room.js
// It draws what it is told: who speaks, who listens, how loud the person is. The questions, the clock and the microphone stay with the page.
import { AddEquation, CustomBlending, OneFactor, ZeroFactor, BufferAttribute, BufferGeometry, CapsuleGeometry, CircleGeometry, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Points, Quaternion, RingGeometry, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer, Euler, SkinnedMesh, Skeleton, Matrix4 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// What each dot of him is made of, painted on the shape itself so every edge stays sharp: skin, hair, a beard, a jacket open over a shirt, a tie
const WEAR = `varying vec3 vRest; varying float vPart; uniform float uHair, uBeard, uTie;
float wear() {
  vec3 p = vRest; float ax = abs(p.x); if (vPart > .5 && vPart < 1.5) return 1.7;
  if (vPart < .5) { float line = 1.60 + (p.z + .05) * .74 + smoothstep(.074, .086, ax) * .1, c = 1.12; c = mix(c, .24, smoothstep(line, line + .006, p.y) * uHair);
    float brow = p.z > .10 ? smoothstep(.006, .002, abs(p.y - 1.694 - ax * .10)) * smoothstep(.012, .016, ax) * smoothstep(.056, .046, ax) : 0.; c = mix(c, .4, brow);
    return mix(c, .40, p.z > .03 ? smoothstep(1.630, 1.616, p.y + ax * -.25) * smoothstep(1.550, 1.575, p.y) * uBeard : 0.); }
  float front = step(.02, p.z) * step(1.14, p.y), v = ax - (p.y - 1.14) * .20, open = front * smoothstep(.002, -.002, v), edge = front * smoothstep(.004, .001, abs(v - .003)), fold = front * smoothstep(.004, .001, abs(v - .034 * smoothstep(1.14, 1.34, p.y))) * step(1.2, p.y);
  float c = .26 + .6 * edge + .28 * fold; c = mix(c, .95, open * (1. - edge)); return mix(c, .34, open * uTie * smoothstep(.022 - (p.y - 1.14) * .03, .020 - (p.y - 1.14) * .03, ax)); }
`;
const LIGHT = `uniform vec3 uTint; uniform float uTime, uTalk, uIn; varying vec3 vN, vV, vW; varying float vPaint;
float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  if (vPaint < -.5) discard; float vP = PAINT;
  vec3 n = normalize(vN), v = normalize(vV); if (!gl_FrontFacing) n = -n;
  float edge = pow(1. - abs(dot(n, v)), 2.2), lamp = max(0., dot(n, normalize(vec3(-.45, .75, .6)))), under = max(0., dot(n, normalize(vec3(.1, -.8, .55))));   // a lamp above and the table's own glow below
  float scan = .90 + .10 * sin(vW.y * 620. - uTime * 5.), sweep = smoothstep(.05, 0., abs(fract(uTime * .11) * 2.2 - vW.y));
  float a = vP * (.13 + .56 * lamp + .32 * under) + edge * (.62 + .30 * uTalk) + sweep * .10;
  float rise = smoothstep(.62, .84, vW.y) * smoothstep(uIn * 2.1, uIn * 2.1 - .25, vW.y);   // they stand out of the table, and arrive from below
  gl_FragColor = vec4(mix(uTint, vec3(1.), clamp(lamp * vP * .55 + edge * .25, 0., 1.)) * a * scan * rise * (.86 + .22 * uTalk), 1.);
}`;
const BODY = `#define SIZE 1.80546
#include <common>
#include <skinning_pars_vertex>
attribute vec4 _part; uniform float uHair; varying vec3 vN, vV, vW, vRest; varying float vPart; varying float vPaint;
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  vec3 p = position * SIZE; float part = _part.x;   // the file keeps him as a fraction of his height
  bool under = part < .5 && (_part.y / 255. - .5) * .2 < -.004;    // skin that clothes cover
  float line = 1.60 + (p.z + .05) * .74 + smoothstep(.074, .086, abs(p.x)) * .1; if (part < .5) transformed += objectNormal * (.016 * smoothstep(line, line + .010, p.y) * uHair) / SIZE; if (part > 7.5) transformed += objectNormal * .009 / SIZE;
  vRest = p; vPart = part; vPaint = (under && p.y < 1.47) || (part > 1.5 && part < 7.5) ? -9. : 1.;
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.); vW = w.xyz; vV = cameraPosition - w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const PLAIN = `uniform float uPaint; varying vec3 vN, vV, vW; varying float vPaint;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vV = cameraPosition - w.xyz; vN = normalize(mat3(modelMatrix) * normal); vPaint = uPaint; gl_Position = projectionMatrix * viewMatrix * w; }`;

// Who sits there: where, how big, what light, and the small things one is known by
const WHO = [
  { x: -0.86, z: -0.66, tint: 0x5fb4ff, size: 0.97, wide: 0.90, head: 1.05, hair: 1, glasses: 1 },
  { x: 0, z: -1.02, tint: 0xffc978, size: 1.03, wide: 0.96, head: 1.04, hair: 0, beard: 1, tie: 1 },
  { x: 0.86, z: -0.66, tint: 0x7fe3c4, size: 0.93, wide: 0.84, head: 1.04, hair: 1, bun: 1 }
];
// Light is added and never darkens: the picture behind (the page, or a real room) keeps its own alpha
const GLOW = { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, depthWrite: false, side: DoubleSide };
const EYE = new Vector3(0, 1.19, 1.42), D = Math.PI / 180;
const ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));

// Only the shape and the bones: his pictures, his moves and his looks stay in the file, so no page policy has to allow a picture made in memory
async function shape(url) {
  const res = await fetch(url); if (!res.ok) throw new Error("no figure"); const b = await res.arrayBuffer(), dv = new DataView(b), n = dv.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n)));
  delete j.materials; delete j.textures; delete j.images; delete j.samplers; delete j.animations; j.meshes.forEach(m => m.primitives.forEach(p => delete p.material));
  ["extensionsUsed", "extensionsRequired"].forEach(k => { if (j[k]) j[k] = j[k].filter(x => !/texture/i.test(x)); });
  let t = new TextEncoder().encode(JSON.stringify(j)); const pad = (4 - t.length % 4) % 4, rest = new Uint8Array(b, 20 + n), out = new Uint8Array(20 + t.length + pad + rest.length), o = new DataView(out.buffer);
  out.fill(32, 20, 20 + t.length + pad); out.set(t, 20); out.set(rest, 20 + t.length + pad); o.setUint32(0, 0x46546c67, true); o.setUint32(4, 2, true); o.setUint32(8, out.length, true); o.setUint32(12, t.length + pad, true); o.setUint32(16, 0x4e4f534a, true);
  return new GLTFLoader().parseAsync(out.buffer, "");
}

window.SXRoom = function (canvas, tier) {
  const lite = tier === "lite", r = new WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: lite ? "low-power" : "default" }), scene = new Scene(), cam = new PerspectiveCamera(40, 1, 0.05, 30), room = new Group(); scene.add(room);
  const time = { value: 0 }, trash = [], people = [], q = new Quaternion(), e = new Euler(), v = new Vector3(), keepIt = x => { trash.push(x); return x; };
  let w = 0, h = 0, last = 0, gone = false, talking = -1, listening = false, loud = 0, loudNow = 0, look = 0, tilt = 0, pull = 0, pullUp = 0, wide = 1, rm = null, calm = false;
  const paint = (tint, extra, vert, wear) => keepIt(new ShaderMaterial({ uniforms: { uTint: { value: new Color(tint) }, uTime: time, uTalk: { value: 0 }, uIn: { value: 0 }, ...extra }, vertexShader: vert, fragmentShader: wear ? WEAR + LIGHT.replace("PAINT", "wear()") : LIGHT.replace("PAINT", "vPaint"), ...GLOW }));
  const hide = m => { const k = keepIt(m.clone()); k.colorWrite = false; k.depthWrite = true; k.blending = 1; k.transparent = false; k.uniforms = m.uniforms; return k; };   // drawn first, unseen: so an arm never shows through a chest

  // The table: a dark disc with rings of light, dust in its beam, and at its middle the voice of whoever speaks
  const T = new Group(); T.position.set(0, 0.74, -0.02); room.add(T); const flat = -Math.PI / 2, add = (g, c, o, y) => { const m = new Mesh(keepIt(g), keepIt(new MeshBasicMaterial({ color: new Color(c).multiplyScalar(o), ...GLOW }))); m.rotation.x = flat; m.position.y = y || 0; T.add(m); return m; };
  const top = new Mesh(keepIt(new CircleGeometry(0.86, 96)), keepIt(new MeshBasicMaterial({ color: 0x05080e, transparent: true, opacity: 0.86 }))); top.rotation.x = flat; top.position.y = -0.004; top.renderOrder = -1; T.add(top);
  add(new RingGeometry(0.845, 0.86, 128), 0x9fd0ff, 0.95); add(new RingGeometry(0.60, 0.603, 128), 0x5f90d0, 0.5); add(new RingGeometry(0.40, 0.402, 128), 0x5f90d0, 0.35);
  const ticks = add(new RingGeometry(0.78, 0.80, 96, 1, 0, Math.PI * 1.4), 0xffc978, 0.55), ticks2 = add(new RingGeometry(0.50, 0.507, 96, 1, 0, Math.PI * 0.9), 0x7fe3c4, 0.5);
  const N = 96, wave = new Float32Array(N * 2 * 3), idx = []; for (let i = 0; i < N; i++) { const a = i * 2, b = ((i + 1) % N) * 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const wg = keepIt(new BufferGeometry()); wg.setAttribute("position", new BufferAttribute(wave, 3)); wg.setIndex(idx); const wm = keepIt(new MeshBasicMaterial({ color: 0x9fd0ff, ...GLOW })), wv = new Mesh(wg, wm); wv.position.y = 0.012; wv.frustumCulled = false; T.add(wv);
  const M = lite ? 60 : 160, dust = new Float32Array(M * 3); for (let i = 0; i < M; i++) { const a = i * 2.39996, d = 0.8 * Math.sqrt((i + 0.5) / M); dust.set([Math.cos(a) * d, (i * 0.618) % 1, Math.sin(a) * d], i * 3); }
  const dg = keepIt(new BufferGeometry()); dg.setAttribute("position", new BufferAttribute(dust, 3)); const dm = keepIt(new ShaderMaterial({ uniforms: { uTime: time, uPx: { value: 2 } }, ...GLOW,
    vertexShader: "uniform float uTime, uPx; varying float vA; void main() { vec3 p = position; float y = fract(p.y + uTime * .035); p.y = y * .75; vA = sin(y * 3.14159); vec4 m = modelViewMatrix * vec4(p, 1.); gl_PointSize = uPx * 1.6 / -m.z; gl_Position = projectionMatrix * m; }",
    fragmentShader: "varying float vA; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.55, .75, 1.) * vA * smoothstep(.5, 0., d) * .55, 1.); }" })); const dp = new Points(dg, dm); dp.frustumCulled = false; T.add(dp);

  // Bend a joint, and half of it at the helper bone that keeps the cloth full at the elbow and the hip
  const HALF = { UpperLeg: "HipHalf", LowerLeg: "KneeHalf", LowerArm: "ElbowHalf", UpperArm: "ShoulderHalf" };
  function bend(P, name, x, y, z) { const b = P.bones[name]; if (!b) return; q.setFromEuler(e.set(x * D, (y || 0) * D, (z || 0) * D)); b.quaternion.copy(P.rest[name]).multiply(q); const s = name.startsWith("left") ? "left" : name.startsWith("right") ? "right" : "", hb = s && P.bones[s + HALF[name.slice(s.length)]]; if (hb) hb.quaternion.copy(P.rest[hb.name]).slerp(q, 0.5); }

  async function load(url) {
    const src = await shape(url); if (gone) return false; let sk; src.scene.traverse(o => { if (o.isSkinnedMesh) sk = o; }); keepIt(sk.geometry);
    WHO.forEach((c, i) => {
      const bones = sk.skeleton.bones.map(b => { const n = b.clone(false); return n; }); sk.skeleton.bones.forEach((b, k) => { const up = sk.skeleton.bones.indexOf(b.parent); if (up >= 0) bones[up].add(bones[k]); });
      const root = new Group(), P = { root, bones: {}, rest: {}, c, i, talk: 0, look: 0, nod: 0, lean: 0, away: 0, bored: 0, seed: i * 7.3, mats: [] }; bones.forEach(b => { if (!bones.includes(b.parent)) root.add(b); P.bones[b.name] = b; P.rest[b.name] = b.quaternion.clone(); });
      const mat = paint(c.tint, { uHair: { value: c.hair }, uBeard: { value: c.beard || 0 }, uTie: { value: c.tie || 0 } }, BODY, true), inv = sk.skeleton.boneInverses, S = keepIt(new Skeleton(bones, inv)), one = m => { const k = new SkinnedMesh(sk.geometry, m); k.frustumCulled = false; root.add(k); k.bind(S, new Matrix4()); return k; };
      one(hide(mat)).renderOrder = 1; one(mat).renderOrder = 2; P.mats.push(mat);
      const on = (g, x, y, z, lum, turn) => { const m = paint(c.tint, { uPaint: { value: lum } }, PLAIN), k = new Mesh(keepIt(g), m); k.position.set(x, y, z); if (turn) k.rotation.set(...turn); k.renderOrder = 3; P.bones.head.add(k); P.mats.push(m); return k; };
      if (c.glasses) { [-1, 1].forEach(s => on(new TorusGeometry(0.0215, 0.0016, 8, 40), s * 0.0315, 0.040, 0.106, 3)); on(new CapsuleGeometry(0.0013, 0.016, 4, 8), 0, 0.044, 0.109, 3, [0, 0, Math.PI / 2]); [-1, 1].forEach(s => on(new CapsuleGeometry(0.0013, 0.085, 4, 8), s * 0.0665, 0.043, 0.058, 2, [Math.PI / 2, 0, s * -0.30])); }
      if (c.bun) on(new SphereGeometry(0.043, 32, 20), 0, 0.088, -0.108, 0.26);
      P.bones.head.scale.setScalar(c.head); root.scale.set(c.size * c.wide, c.size, c.size); root.position.set(c.x, -0.42 * c.size, c.z); root.rotation.y = Math.atan2(EYE.x - c.x, EYE.z - c.z) * 0.72; room.add(root); people.push(P);
    });
    return true;
  }
  function sit(P, t, dt) {
    const s = P.seed, on = talking === P.i, k = calm ? 0 : 1; P.talk = ease(P.talk, on ? 1 : 0, dt, 5); P.lean = ease(P.lean, on ? 1 : P.bored ? -0.8 : 0, dt, 2); P.nod = Math.max(0, P.nod - dt); P.mats.forEach(m => { m.uniforms.uTalk.value = P.talk * (0.75 + 0.25 * Math.sin(t * 9 + s)); m.uniforms.uIn.value = Math.min(1.2, Math.max(0, (t - 0.25 - P.i * 0.35) / 1.3)); });
    const br = Math.sin(t * 1.35 + s) * k, sway = Math.sin(t * 0.31 + s) * k, say = P.talk * k * (Math.sin(t * 5.1 + s) * 0.6 + Math.sin(t * 8.3) * 0.4), hand = P.talk * k * (0.5 + 0.5 * Math.sin(t * 2.1 + s));
    // eyes on whoever speaks; on you when you do, or when they do
    const o = talking >= 0 && !on ? WHO[talking] : null, face = P.root.rotation.y, want = o ? Math.atan2(o.x - P.c.x, o.z - P.c.z) : Math.atan2(EYE.x - P.c.x, EYE.z - P.c.z); let d = (want - face) / D; while (d > 180) d -= 360; while (d < -180) d += 360;
    P.look = ease(P.look, Math.max(-52, Math.min(52, d)) + (P.bored && !on ? Math.sin(t * 0.5 + s) * 14 : 0), dt, 3); const nod = P.nod > 0 ? Math.sin((1 - P.nod) * Math.PI * 4) * 6 * k : 0;
    bend(P, "spine", 4 + P.lean * 6 + br * 0.5, sway * 1.4, 0); bend(P, "upperChest", 2 + P.lean * 3 + br * 0.8, P.look * 0.12, sway * 0.6); bend(P, "neck", 3 - P.lean * 3, P.look * 0.36, 0); bend(P, "head", (P.bored ? -3 : -2) + nod + say * 2.4, P.look * 0.46, sway * 1.6 + say * 1.4);
    ["left", "right"].forEach((L, n) => { const m = n ? -1 : 1, up = n === P.i % 2 ? hand : hand * 0.25; bend(P, L + "UpperLeg", -86, 0, m * 5); bend(P, L + "LowerLeg", 84, 0, 0); bend(P, L + "UpperArm", -30 - up * 10 - P.lean * 4, m * -14, m * 5); bend(P, L + "LowerArm", -58 - up * 26, m * -24, 0); bend(P, L + "Radius", 0, m * (up * 50 - 62), 0); bend(P, L + "Hand", 4 + up * 10, m * (up * 30 - 28), 0); });
  }
  function voice(t, dt) {
    const s = talking >= 0 ? 0.30 + 0.24 * Math.abs(Math.sin(t * 6.1) * Math.sin(t * 2.3 + 1)) : listening ? Math.min(1, loud * 5) : 0.03; loudNow = ease(loudNow, calm ? Math.min(0.2, s) : s, dt, 12); wm.color.set(talking >= 0 ? WHO[talking].tint : 0xcfe1ff).multiplyScalar(0.3 + 0.5 * Math.min(1, loudNow * 3));
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = 0.5 + 0.28 * Math.sin(a * 5 + t * 3.1) + 0.22 * Math.sin(a * 9 - t * 4.3), r0 = 0.20, r1 = r0 + 0.006 + 0.13 * loudNow * k; wave.set([Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * r1, 0.10 * loudNow * k, Math.sin(a) * r1], i * 6); } wg.attributes.position.needsUpdate = true;
  }
  function step(t) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; time.value = calm ? 1 : t; people.forEach(P => sit(P, t, dt)); voice(t, dt); if (!calm) { ticks.rotation.z = t * 0.10; ticks2.rotation.z = -t * 0.16; } return dt; }
  const me = {
    load, talk(i) { talking = i; }, listen(on) { listening = !!on; if (on) talking = -1; }, level(x) { loud = x || 0; }, nod(i) { if (people[i]) people[i].nod = 1; }, bored(i, on) { if (people[i]) people[i].bored = on ? 1 : 0; }, calm(on) { calm = !!on; }, looks: () => people.map(P => Math.round(P.look)),
    draw(t) {
      if (rm || gone) return false; const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false;
      if (cw !== w || ch !== h) { w = cw; h = ch; const px = Math.min(devicePixelRatio || 1, lite ? 1.25 : 2); r.setPixelRatio(px); r.setSize(w, h, false); dm.uniforms.uPx.value = 7 * px; cam.aspect = w / h; wide = Math.max(0, Math.min(1, (cam.aspect - 0.7) / 0.6)); cam.fov = 36 + 4 * wide; cam.updateProjectionMatrix(); }
      const dt = step(t), c = talking >= 0 ? WHO[talking] : null; look = ease(look, c ? Math.atan2(-c.x, EYE.z - c.z) * (1 - 0.82 * wide) : 0, dt, 2.2); pullUp = ease(pullUp, tilt, dt, 6);   // a narrow screen turns to whoever speaks; a wide one sees all three
      e.set(-0.075 + pullUp, look + pull, 0, "YXZ"); cam.quaternion.setFromEuler(e); cam.position.copy(EYE); cam.position.x += Math.sin(pull) * 0.25; cam.position.z += 0.18 * (1 - wide) + (c ? 0 : 0.35 * (1 - wide)); r.render(scene, cam); return true;
    },
    turn(dx, dy) { if (rm) { room.rotation.y += dx * 0.009; return; } pull = Math.max(-0.75, Math.min(0.75, pull + dx * 0.004)); tilt = Math.max(-0.3, Math.min(0.25, tilt + dy * 0.003)); },
    // At the person's own table or floor (WebXR on Android): the page never sees the camera's picture. on: {found(), placed(), end()}
    async room(session, on) {
      const m = rm = { put: false, hit: null }; room.visible = false; session.addEventListener("end", () => setTimeout(() => { if (rm !== m) return; rm = null; r.setAnimationLoop(null); r.xr.enabled = false; room.visible = true; room.position.set(0, 0, 0); room.rotation.set(0, 0, 0); room.scale.setScalar(1); w = 0; on.end(); }, 0));
      r.xr.enabled = true; r.xr.setReferenceSpaceType("local"); await r.xr.setSession(session); const src = await session.requestHitTestSource({ space: await session.requestReferenceSpace("viewer") });
      session.addEventListener("select", () => { if (m.put || !m.hit) return; m.put = true; room.visible = true; r.xr.getCamera().getWorldPosition(v); room.position.copy(m.hit); room.rotation.y = Math.atan2(v.x - m.hit.x, v.z - m.hit.z); on.placed(); });
      r.setAnimationLoop((ms, frame) => { if (rm !== m) return; if (!m.put && frame) { const a = frame.getHitTestResults(src)[0], p = a && a.getPose(r.xr.getReferenceSpace()), X = p && p.transform.matrix; if (X && X[5] > 0.9) { if (!m.hit) { m.hit = new Vector3(); on.found(); } m.hit.set(X[12], X[13], X[14]); } } step(ms / 1000 - (m.t0 = m.t0 || ms / 1000 - last)); r.render(scene, cam); });
    },
    end() { gone = true; r.setAnimationLoop(null); trash.forEach(x => x.dispose && x.dispose()); r.dispose(); r.forceContextLoss(); }
  };
  return me;
};
