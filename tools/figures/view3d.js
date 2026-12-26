// The athlete as a live 3D figure (owner 2026-12-26: "movement not smooth, jitter and blur ... flawless and natural"). His true position is worked out
// for every frame the screen shows, so nothing is ever blended between two pictures. Built into guiding-map/moves/3d/view.js with three.js (MIT) and
// fetched only when a workout or a move is opened, so the app itself carries none of it:
//   npm i three@0.188.0 esbuild && npx esbuild view3d.js --bundle --minify --format=iife --legal-comments=eof --outfile=../../guiding-map/moves/3d/view.js
// One picture surface for the whole session: moves are loaded into it ahead of time and swapped, so there is no gap and no second graphics context.
// It draws what it is told: which move, how many seconds into it, and from where. The clock, the words and the safety rules stay with the coach.
import { ACESFilmicToneMapping, AnimationMixer, Box3, CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, RingGeometry, Scene, ShadowMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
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

  const cam = new PerspectiveCamera(30, 1, 0.1, 40), all = new Map(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion();
  let gone = false, now = null, rm = null, w = 0, h = 0, yaw = 0.75, up = 0.16, far = 1; const tmp = new Vector3(); let sharp = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : tier === "hi" ? 2.5 : 2);

  function drop(m) { m.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); const t = o.material; if (t) { if (t.map) t.map.dispose(); t.dispose(); } }); }

  async function fetchMove(id, url) {
    const loader = new GLTFLoader();
    // The published page's policy lets a picture made in memory be shown, not fetched. The loader fetches by default, which left him a white statue on
    // the live site (2026-12-26), so his skin is read as an ordinary picture and the policy stays as tight as it was.
    loader.register(p => { p.textureLoader = new TextureLoader(p.options.manager); return { name: "skin" }; });
    const g = await loader.loadAsync(url), root = g.scene, mix = new AnimationMixer(root), bones = {}, body = [], m = { root, mix, bones, base: new Map(), end: 0 };
    if (gone) { drop(m); return null; }
    g.animations.forEach(a => { mix.clipAction(a).play(); m.end = Math.max(m.end, a.duration - 0.001); });
    root.traverse(o => {
      if (o.isBone) bones[o.name] = o;
      if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
      if (o.isSkinnedMesh) { body.push(o); o.material.roughness = 0.36; o.material.metalness = 0.38; o.material.color.setRGB(0.66, 0.6, 0.56); if (o.material.map) { o.material.map.anisotropy = 4; r.initTexture(o.material.map); } }
    });
    // The space the whole move needs, so he never leaves the picture on the way. His own body decides, not a band that runs off to a wall.
    const box = new Box3(), v = new Vector3();
    for (const t of [0, 0.25, 0.5]) { mix.setTime(m.end * t); root.updateMatrixWorld(true); for (const b of body) for (let i = 0, n = b.geometry.attributes.position.count; i < n; i += 9) box.expandByPoint(b.getVertexPosition(i, v).applyMatrix4(b.matrixWorld)); }
    m.mid = box.getCenter(new Vector3()); m.size = box.getSize(new Vector3()); m.wide = Math.hypot(m.size.x, m.size.z);
    // made ready out of sight, on its own, so the first frame of a new move does not stall
    m.id = id; try { await r.compileAsync(root, cam, scene); } catch (e) { /* it is made ready on the first frame instead */ } if (gone) { drop(m); return null; }
    root.visible = false; set.add(root); return m;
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
      for (const [k, old] of all) { if (all.size <= KEEP) break; if (k === id || (now && now.id === k)) continue; all.delete(k); old.then(m => { if (m) { set.remove(m.root); drop(m); } }, () => {}); }
      return p;
    },
    show(m) { if (now) now.root.visible = false; now = m; m.root.visible = true; yaw = 0.75; up = 0.16; far = 1; },
    draw(time, o) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!now || (!rm && (!cw || !ch))) return false; o = o || {};
      if (!rm && (cw !== w || ch !== h)) { w = cw; h = ch; r.setPixelRatio(sharp); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      // undo what the last frame added by hand: the mixer writes a bone only when its own value has changed
      now.base.forEach((v, b) => { b.quaternion.copy(v.q); b.position.copy(v.p); }); now.base.clear();
      now.mix.setTime(Math.max(0, Math.min(now.end, time)));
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
    again() { if (rm) { rm.placed = rm.hit = false; set.visible = false; } },
    turn(dx, dy) { if (rm) { set.rotation.y += dx * 0.009; return; } yaw -= dx * 0.009; up = Math.max(-0.05, Math.min(1.35, up + dy * 0.007)); }, zoom(k) { far = Math.max(0.45, Math.min(1.6, far * k)); }, yaw: () => yaw,
    where(bone) { const b = now && now.bones[bone]; return b ? b.getWorldPosition(new Vector3()).toArray() : null; },   // for the test that he moves without a jump
    // How many dots it draws: fewer when the device runs late, never below one for one
    sharp(k) { if (k) { sharp = Math.max(1, k); w = 0; } return sharp; },
    end() { gone = true; scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }); if (scene.environment) scene.environment.dispose(); key.dispose(); r.dispose(); r.forceContextLoss(); }
  };
};
