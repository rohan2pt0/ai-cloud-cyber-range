// The studio bench: any picture of the figure, for any project, from one line of settings. still.py drives it; a page can too.
//   SXBench.shot({ w, h, move: "squat", t: 3.2, from: [x, y, z], to: [x, y, z], fov, swell, effort, layer, only, look, floor }) draws one picture on the canvas
import { ACESFilmicToneMapping, DirectionalLight, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { load } from "./figure.js";
import { person } from "./person.js";
import { BROWN, parts } from "../figures/eye.js";
let r, scene, fig, floor, key, side;
async function ready(url, look) {
  if (fig) return; r = new WebGLRenderer({ canvas: document.querySelector("canvas"), antialias: true, alpha: true, preserveDrawingBuffer: true });
  Object.assign(r, { outputColorSpace: SRGBColorSpace, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.0 }); r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  scene = new Scene(); const pm = new PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  key = new DirectionalLight(0xfff0dc, 3.4); side = new DirectionalLight(0x9fc0ff, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -1.6, near: 0.5, far: 9 }); key.shadow.radius = 6; key.shadow.bias = -0.0003; key.shadow.normalBias = 0.012;
  floor = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(key, side, new HemisphereLight(0xbfd0ff, 0x20242e, 0.5), floor);
  fig = await (/person/.test(url) ? person : load)(new GLTFLoader(), url, look, { eye: parts(BROWN, "n3") }); scene.add(fig.root);
}
window.SXBench = {
  async shot(o) {
    await ready(o.url || "figure.glb", o.look); r.setPixelRatio(1); r.setSize(o.w, o.h, false); fig.move(o.move); if (o.effort) fig.effort(o.effort); fig.layer(o.layer || "all"); if (o.only) fig.only(...o.only); fig.swell(o.swell === undefined ? 1 : o.swell); fig.time(o.t || 0); if (fig.suit) fig.suit(!!o.suit); if (fig.blink) fig.blink(o.blink === undefined ? 1 : o.blink); fig.root.updateMatrixWorld(true); floor.visible = o.floor !== false;
    const f = new Vector3(...o.from), t = new Vector3(...o.to), d = f.clone().sub(t).setY(0).normalize();                 // the light stands beside the camera, wherever that is
    key.position.set(t.x + d.x * 2.4 - d.z * 1.4, 4, t.z + d.z * 2.4 + d.x * 1.4); key.target.position.copy(t).setY(0.5); scene.add(key.target); side.position.set(t.x - d.x * 3, 2.6, t.z - d.z * 3 - 1);
    const cam = new PerspectiveCamera(o.fov || 26, o.w / o.h, 0.05, 40); cam.position.copy(f); cam.lookAt(t); r.render(scene, cam); return true;
  },
  muscles: () => fig.muscles, angles: () => fig.angles
};
