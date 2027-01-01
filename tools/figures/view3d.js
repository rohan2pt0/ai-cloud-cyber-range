// The athlete as a live 3D figure (owner 2026-12-26: "movement not smooth, jitter and blur ... flawless and natural"). His true position is worked out
// for every frame the screen shows, so nothing is ever blended between two pictures. Built into guiding-map/moves/3d/view.js with three.js (MIT) and
// fetched only when a workout or a move is opened, so the app itself carries none of it:
//   npm i three@0.188.0 esbuild && npx esbuild view3d.js --bundle --minify --format=iife --legal-comments=eof --outfile=../../guiding-map/moves/3d/view.js
// One picture surface for the whole session: moves are loaded into it ahead of time and swapped, so there is no gap and no second graphics context.
// It draws what it is told: which move, how many seconds into it, and from where. The clock, the words and the safety rules stay with the coach.
import { ACESFilmicToneMapping, Box3, CanvasTexture, DirectionalLight, Group, HemisphereLight, LinearFilter, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, RingGeometry, Scene, ShaderMaterial, ShadowMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { load as figure } from "../anatomy/figure.js";
import { person, today } from "../anatomy/person.js";
import { BROWN, parts } from "./eye.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const SIDE = new Vector3(1, 0, 0), KEEP = 3;

window.SXView3D = function (canvas, tier) {
  const lite = tier === "lite", r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: lite ? "low-power" : "default" });
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 0.92; r.shadowMap.enabled = !lite; r.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), pm = new PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; pm.dispose();
  const key = new DirectionalLight(0xfff0dc, 3.2), rim = new DirectionalLight(0x9fc0ff, 2.6);
  key.position.set(2.2, 4, 2.6); rim.position.set(-2.5, 2.6, -3); 
  // Everything that stands on the floor moves as one, so in a room his light and his shadow go with him
  const set = new Group(); set.add(key, key.target, rim, rim.target); scene.add(set, new HemisphereLight(0xbfd0ff, 0x20242e, 0.5));
  let floor;
  if (!lite) {
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -1.6, near: 0.5, far: 9 });
    key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    const soft = new ShadowMaterial({ opacity: 0.42 });   // the shadow fades out round him: an iPhone darkened the whole floor, and its straight edges showed (2026-12-26)
    soft.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vFar;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFar = position.xy;"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vFar;").replace("#include <fog_fragment>", "gl_FragColor.a *= smoothstep(1.9, 0.5, length(vFar));\n#include <fog_fragment>"); };
    floor = new Mesh(new PlaneGeometry(8, 8), soft); floor.receiveShadow = true;
  } else {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    floor = new Mesh(new PlaneGeometry(2.4, 2.4), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); floor.position.y = 0.002;
  }
  floor.rotation.x = -Math.PI / 2; set.add(floor);
  const ring = new Mesh(new RingGeometry(0.22, 0.27, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x2f7bf6, transparent: true, opacity: 0.95 })); ring.visible = false; scene.add(ring);

  const cam = new PerspectiveCamera(30, 1, 0.1, 40), all = new Map(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), ray = new Raycaster();
  let gone = false, now = null, rm = null, card = null, w = 0, h = 0, yaw = 0.75, up = 0.16, far = 1; const tmp = new Vector3(); const TV = /Tizen|SMART-TV|SmartTV|Web0S|BRAVIA|GoogleTV|AFT[A-Z]/i.test(navigator.userAgent); let sharp = TV ? 0.75 : Math.min(window.devicePixelRatio || 1, lite ? 1.5 : tier === "hi" ? 2.5 : 2);


  // One file holds him and all his moves, so a new move is ready at once. Two bodies on the same skeleton (tools/anatomy): the ordinary person, whom
  // everyone sees, and the muscles without skin, fetched only when someone has asked for the professional view
  let who = "person", suit = false; const men = {};
  async function fetchMove(id, url) {
    const kind = who; men[kind] = men[kind] || (() => {
      const loader = new GLTFLoader();
      // The published page's policy lets a picture made in memory be shown, not fetched, so any picture in a file is read as an ordinary one (2026-12-26).
      loader.register(p => { p.textureLoader = new TextureLoader(p.options.manager); return { name: "skin" }; });
      return (kind === "person" ? person : figure)(loader, url.replace(/[^/]*$/, kind + ".glb"), kind === "person" ? today() : undefined, { lite: lite || /Tizen|SMART-TV|SmartTV|Web0S|BRAVIA|GoogleTV|AFT[A-Z]/i.test(navigator.userAgent), eye: parts(BROWN, "n3") });
    })(); men[kind].catch(() => { men[kind] = null; });
    const f = await men[kind]; if (gone) { f.drop(); return null; } f.kind = kind;
    const was = now, m = { id, f, root: f.root, mix: f.mix, bones: f.bones, base: new Map(), end: 0 };
    // The space the whole move needs, so he never leaves the picture on the way
    const box = new Box3(), v = new Vector3(), n = f.mesh.geometry.attributes.position.count; f.move(id); m.end = f.end;
    for (const t of [0, 0.25, 0.5]) { f.time(m.end * t); f.root.updateMatrixWorld(true); for (let i = 0; i < n; i += 61) box.expandByPoint(f.mesh.getVertexPosition(i, v)); }
    m.mid = box.getCenter(new Vector3()); m.size = box.getSize(new Vector3()); m.wide = Math.hypot(m.size.x, m.size.z);
    if (!f.ready) { set.add(f.root); try { await r.compileAsync(f.root, cam, scene); } catch (e) { /* it is made ready on the first frame instead */ } f.ready = true; if (gone) return null; f.root.visible = !!now && now.f === f; }
    if ((was || now) && (now || was).f === f) f.move((now || was).id);                                    // he goes on with what he was doing
    return m;
  }

  // Turn a bone about the line from his left to his right, whatever way the bone itself points: forward is positive
  function swing(m, name, a) {
    const b = m.bones[name]; if (!b || !a) return; b.parent.getWorldQuaternion(q1); q2.setFromAxisAngle(tmp.copy(SIDE).applyQuaternion(set.quaternion), -a); q3.copy(q1).invert().multiply(q2).multiply(q1);
    b.quaternion.premultiply(q3); b.updateMatrixWorld(true);
  }
  // What the coach asks for without a clip of its own, and the breath that keeps him alive while he holds still
  function live(m, o) {
    const a = o.amp || 0, s = o.at || 0, B = m.bones;
    if (a && o.act === "march") {
      for (const [side, ph] of [["left", 0], ["right", Math.PI]]) {
        const l = Math.max(0, Math.sin(s * Math.PI * 0.95 + ph)), k = a * l * l, arm = a * Math.sin(s * Math.PI * 0.95 + ph);
        swing(m, side + "UpperLeg", 0.95 * k); swing(m, side + "LowerLeg", -1.25 * k); swing(m, side + "Foot", 0.3 * k); swing(m, side + "UpperArm", -0.32 * arm);
      }
    }
    if (a && o.act === "roll") for (const side of ["left", "right"]) { const b = B[side + "Shoulder"]; if (b) { const p = s * 1.7; lift(b, a * 0.022 * (1 - Math.cos(p)), a * 0.016 * Math.sin(p)); } }
    if (o.breath) { const c = B.upperChest, k = 1 + 0.018 * o.breath; if (c) { c.scale.setScalar(k); c.children.forEach(x => { if (x.isBone) x.scale.setScalar(1 / k); }); } }
  }
  function lift(b, y, z) { b.parent.getWorldQuaternion(q1); tmp.set(0, y, z).applyQuaternion(set.quaternion).applyQuaternion(q1.invert()); b.position.add(tmp); }

  return {
    load(id, url) {
      if (all.has(id)) { const p = all.get(id); all.delete(id); all.set(id, p); return p; }
      const p = fetchMove(id, url); all.set(id, p); p.catch(() => all.delete(id));
      for (const [k, old] of all) { if (all.size <= KEEP) break; if (k === id || (now && now.id === k)) continue; all.delete(k); }
      return p;
    },
    show(m) { const same = now && now.id === m.id; if (now && now.f !== m.f) now.root.visible = false; now = m; m.f.move(m.id); m.root.visible = true; if (same) return; yaw = 0.75; up = 0.16; far = 1; },
    // "person" for everyone, "figure" for a professional who asked: the one on the stage stays until the other is ready
    // "suit": the same person, his muscles drawn on a training suit; nothing more is fetched, so it is there at once
    body(k) { suit = k === "suit"; k = suit ? "person" : k; if (k === who) return; who = k; all.clear(); },
    draw(time, o) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!now || (!rm && (!cw || !ch))) return false; o = o || {};
      if (!rm && (cw !== w || ch !== h)) { w = cw; h = ch; r.setPixelRatio(sharp); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      // undo what the last frame added by hand: the mixer writes a bone only when its own value has changed
      now.base.forEach((v, b) => { b.quaternion.copy(v.q); b.position.copy(v.p); }); now.base.clear();
      now.f.time(time); if (now.f.suit) now.f.suit(suit); if (now.f.blink) now.f.blink(o.breath ? performance.now() / 1000 : 1);
      if (o.act || o.breath) { for (const n in now.bones) { const b = now.bones[n]; now.base.set(b, { q: b.quaternion.clone(), p: b.position.clone() }); } now.root.updateMatrixWorld(true); live(now, o); }
      if (rm) { rm.drawn = true; r.render(scene, cam); return true; }
      const v = Math.tan(Math.PI / 12), m = now.mid, y = yaw + (o.orbit || 0), d = (Math.max(now.size.y / 2 / v, now.wide / 2 / (v * cam.aspect)) * 1.19 + now.wide * 0.25) * far;
      cam.position.set(m.x + d * Math.cos(up) * Math.sin(y), Math.max(0.08, m.y + d * Math.sin(up)), m.z + d * Math.cos(up) * Math.cos(y)); tmp.copy(m); tmp.y += now.size.y * 0.04; cam.lookAt(tmp); r.render(scene, cam); return true;
    },
    // In the person's own room (WebXR): the phone finds the floor, a tap puts him there life size, and he stays while they walk round him. The page
    // never sees the camera's picture: the browser lays it behind him. on: {frame(now), found(), placed(), end()}
    async room(session, on) {
      const me = rm = { placed: false, hit: false, drawn: false }; set.visible = false;
      session.addEventListener("end", () => setTimeout(() => { if (rm !== me) return; rm = null; r.setAnimationLoop(null); r.xr.enabled = false; ring.visible = false; set.visible = true; set.position.set(0, 0, 0); set.rotation.set(0, 0, 0); w = 0; on.end(); }, 0));
      r.xr.enabled = true; r.xr.setReferenceSpaceType("local"); await r.xr.setSession(session);
      const src = await session.requestHitTestSource({ space: await session.requestReferenceSpace("viewer") });
      session.addEventListener("select", () => {
        if (me.placed || !me.hit) return; me.placed = true; ring.visible = false; set.visible = true; set.position.copy(ring.position);
        r.xr.getCamera().getWorldPosition(tmp); set.rotation.y = Math.atan2(tmp.x - set.position.x, tmp.z - set.position.z) - 0.6; on.placed();   // three quarters to the person, the view that shows a move best
      });
      r.setAnimationLoop((t, frame) => {
        if (rm !== me) return;
        if (!me.placed && frame) {
          const h = frame.getHitTestResults(src)[0], p = h && h.getPose(r.xr.getReferenceSpace()), M = p && p.transform.matrix;
          if (M && M[5] > 0.9) { ring.position.set(M[12], M[13], M[14]); ring.visible = true; if (!me.hit) { me.hit = true; on.found(); } }   // a floor or a table top, never a wall
        }
        me.drawn = false; on.frame(t); if (!me.drawn) r.render(scene, cam);
      });
    },
    // The filmed trainer in the room (owner 2027-01-01), on a flat card as tall as he is, always turned to the person. The drawn one waits behind him: with no film he is simply there
    flat(c) {
      if (!c || !rm) { if (card) card.visible = false; if (now) now.root.visible = true; return; }
      if (!card) {
        card = new Group(); const g = new PlaneGeometry(1, 1), b = document.createElement("canvas"); b.width = b.height = 64; const x = b.getContext("2d"), s = x.createRadialGradient(32, 32, 2, 32, 32, 32); s.addColorStop(0, "rgba(0,0,0,.42)"); s.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = s; x.fillRect(0, 0, 64, 64);
        card.man = new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: null } }, vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
          fragmentShader: "uniform sampler2D t; varying vec2 q; void main(){ float a = smoothstep(.12, .88, texture2D(t, vec2(q.x, q.y * .498 + .001)).g); if (a < .01) discard; gl_FragColor = vec4(texture2D(t, vec2(q.x, q.y * .498 + .501)).rgb, a); }" }));
        card.shade = new Mesh(g, new MeshBasicMaterial({ map: new CanvasTexture(b), transparent: true, depthWrite: false })); card.shade.rotation.x = -Math.PI / 2; card.shade.position.y = 0.004; card.man.renderOrder = 2; card.add(card.shade, card.man); scene.add(card);
      }
      const u = card.man.material.uniforms.t; if (!u.value || u.value.image !== c.v) { if (u.value) u.value.dispose(); const n = u.value = new Texture(c.v); n.generateMipmaps = false; n.minFilter = n.magFilter = LinearFilter; }
      u.value.needsUpdate = true; card.man.scale.set(c.w, c.h, 1); card.man.position.y = c.h / 2 - c.low; card.shade.scale.set(c.w * 1.1, Math.min(0.7, c.w * 0.6), 1); card.position.copy(set.position);
      r.xr.getCamera().getWorldPosition(tmp); card.rotation.y = Math.atan2(tmp.x - card.position.x, tmp.z - card.position.z); card.visible = rm.placed; if (now) now.root.visible = false;
    },
    again() { if (rm) { rm.placed = rm.hit = false; set.visible = false; } },
    turn(dx, dy) { if (rm) { set.rotation.y += dx * 0.009; return; } yaw -= dx * 0.009; up = Math.max(-0.05, Math.min(1.35, up + dy * 0.007)); }, zoom(k) { far = Math.max(0.45, Math.min(1.6, far * k)); }, yaw: () => yaw,
    where(bone) { const b = now && now.bones[bone]; return b ? b.getWorldPosition(new Vector3()).toArray() : null; },   // for the test that he moves without a jump
    // How many dots it draws: fewer when the device runs late, never below one for one
    sharp(k) { if (k) { sharp = Math.max(TV ? 0.45 : 1, k); w = 0; } return sharp; },
    // The muscle under a finger (0 to 1 across the picture and down it): its name, what it is fastened to, what it does and how hard it works now
    touch(x, y) { if (!now || rm) return null; ray.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), cam); const h = now.f.pick(ray); now.f.light(h && h.kind === "muscle" ? h.id : null); return h; },
    calm() { if (now) now.f.light(null); }, muscles: () => (now ? now.f.muscles : []), layer(k) { if (now) now.f.layer(k); }, only(ids) { if (now) now.f.only(...(ids || [])); },
    end() { gone = true; for (const k in men) if (men[k]) men[k].then(f => f.drop(), () => {}); if (card && card.man.material.uniforms.t.value) card.man.material.uniforms.t.value.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }); if (scene.environment) scene.environment.dispose(); key.dispose(); r.dispose(); r.forceContextLoss(); }
  };
};
