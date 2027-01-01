/*! @license satellite.js, MIT. Copyright (C) 2013 Shashwat Kandadai, UCSC Jack Baskin School of Engineering. https://github.com/shashwatak/satellite-js */
// The living globe (owner 2026-12-29: "amaze everyone in house"): the earth as it is this minute. Day and night from the sun's own place, the lights of 64,000
// towns, today's earthquakes, the space station where it truly is, yesterday's real clouds from
// NASA, and the real ground to ten metres when you come near (ground.js). Built into guiding-map/wall/globe.js with three.js and satellite.js (both MIT):
//   npm i three@0.188.0 satellite.js@6.0.2 esbuild && npx esbuild globe.js --bundle --minify --format=esm --legal-comments=eof --outfile=../../guiding-map/wall/globe.js
// It draws and it moves; what to say, when to wander and who may turn it stay with the page.
import { AddEquation, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DoubleSide, BackSide, Group, LineBasicMaterial, LineSegments, Line, Mesh, OneFactor, ZeroFactor, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, Sprite, SpriteMaterial } from "three";
import { twoline2satrec, propagate, gstime, eciToGeodetic, eciToEcf, ecfToLookAngles } from "satellite.js";
import { ground } from "./ground.js";
import { LIGHT, TOP, DEEP } from "./light.js";
import { sun, D, pacer } from "../../guiding-map/wall/core.js";

const GLOW = { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, depthWrite: false };
export const at = (lat, lon, r = 1, v = new Vector3()) => v.set(Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D), Math.cos(lat * D) * Math.cos(lon * D)).multiplyScalar(r);
const wrap = x => ((x + 540) % 360 + 360) % 360 - 180, KM = 6371;

// Where the station is, and when it can be seen from a place: high enough, the sky dark, and the station itself still in the sun
export function station(l1, l2) {
  const sat = twoline2satrec(l1, l2), now = d => { const p = propagate(sat, d); if (!p || !p.position) return null; const g = eciToGeodetic(p.position, gstime(d)), v = p.velocity; return { lat: g.latitude / D, lon: g.longitude / D, km: g.height, kmh: Math.hypot(v.x, v.y, v.z) * 3600, eci: p.position }; };
  const lit = (d, e) => { const s = sun(d), th = gstime(d), a = s.lon * D + th, u = [Math.cos(s.lat * D) * Math.cos(a), Math.cos(s.lat * D) * Math.sin(a), Math.sin(s.lat * D)], k = e.x * u[0] + e.y * u[1] + e.z * u[2]; return k > 0 || Math.hypot(e.x - k * u[0], e.y - k * u[1], e.z - k * u[2]) > KM; };
  function next(lat, lon, from, days = 5) {
    const me = { latitude: lat * D, longitude: lon * D, height: 0 }; let run = null;
    for (let t = +from; t < +from + days * 864e5; t += 30000) {
      const d = new Date(t), s = sun(d), low = Math.sin(lat * D) * Math.sin(s.lat * D) + Math.cos(lat * D) * Math.cos(s.lat * D) * Math.cos((lon - s.lon) * D); if (low > -0.10 && !run) { t += 270000; continue; }   // by day nobody sees it: look again five minutes on
      const p = propagate(sat, d); if (!p || !p.position) return null; const k = ecfToLookAngles(me, eciToEcf(p.position, gstime(d))), up = k.elevation / D, see = up > 10 && low < -0.10 && lit(d, p.position);
      if (see) { run = run || { at: d, from: k.azimuth / D, top: 0 }; if (up > run.top) { run.top = up; run.best = d; } run.end = d; } else if (run) { if (run.top >= 25) return run; run = null; } else if (up < -35) t += 210000;
    }
    return null;
  }
  return { now, next };
}

const EARTH_V = `varying vec3 vN; varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vN = normalize(position); vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
const EARTH_F = n => LIGHT(n) + `uniform sampler2D uDay, uNight, uSky; uniform vec3 uSun; uniform float uNear, uClouds; varying vec3 vN; varying vec2 vUv; varying vec3 vP;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float s = dot(n, uSun);
  vec3 d = texture2D(uDay, vUv).rgb, k = texture2D(uNight, vUv).rgb; vec3 y = texture2D(uSky, vUv).rgb; float have = uClouds * smoothstep(.012, .05, max(y.r, max(y.g, y.b))) * smoothstep(.975, .955, vUv.y), white = smoothstep(.10, .42, min(y.r, min(y.g, y.b)));   // black in NASA's picture means no light there yet: the still earth shows
  d = mix(d, mix(d, y * 1.04, .55 + .45 * white), have); float cloud = white * have; float sea = (1. - cloud) * smoothstep(.02, .10, d.b - d.r) * (1. - smoothstep(.30, .5, d.g));
  // The ground and the clouds under the sun that is left after the air, and under the sky itself; the sea is a mirror roughened by its waves
  vec3 sun = sunlight(cloud * 9. * uThick, s), half_ = normalize(uSun + v); float nh = max(0., dot(n, half_)), rough = .022, f = 1. + nh * nh * (rough - 1.), glint = rough / (3.1416 * f * f) * (.02 + .98 * pow(1. - max(0., dot(v, half_)), 5.));
  vec3 lit = pow(d, vec3(1.15)) * (sun * max(0., s) * 1.75 + vec3(.05, .09, .17) * smoothstep(-.12, .35, s)) + sea * sun * smoothstep(0., .12, s) * min(glint, 6.) * 1.3;
  float night = smoothstep(.02, -.16, s), town = max(0., max(k.r, k.g) - .16); vec3 dark = vec3(.0022, .0042, .0100) + d * vec3(.014, .022, .046) + vec3(1., .66, .32) * town * town * mix(3.4, 1.1, uNear) * (1. - .55 * cloud);
  vec3 o = cameraPosition * RG, e = -v, thru; vec2 g = meets(o, e, RG + ${TOP}. * uThick); vec2 hit = meets(o, e, RG - .5); float far_ = hit.x > 0. ? hit.x : distance(o, vP * RG); vec3 veil = air(o, e, max(0., g.x), far_, uSun, 1., thru) * 4.6;
  gl_FragColor = vec4(film((lit + dark * night) * thru + veil), 1.); }`;
// The band of air past the edge of the earth, and the sky when one stands inside it. Under it on the night side the thin green light the upper air makes by itself, ninety-five kilometres up
const AIR_F = n => LIGHT(n) + `uniform vec3 uSun; varying vec3 vP; void main() { vec3 o = cameraPosition * RG, d = normalize(vP - cameraPosition), thru; vec2 g = meets(o, d, RG + ${TOP}. * uThick), e = meets(o, d, RG); float end = e.x > 0. ? e.x : g.y; if (g.y < 0.) discard;
  float m = max(0., -dot(o, d)), low = length(o + d * m) - RG, glow = exp(-pow((low - 95. * uThick) / (7. * uThick), 2.)) * smoothstep(.1, -.3, dot(normalize(o + d * m), uSun)); vec3 c = air(o, d, max(0., g.x), end, uSun, 0., thru) * 7.5 + vec3(.10, .34, .16) * glow * .035; gl_FragColor = vec4(film(c), 1.); }`;

// open(canvas, {base, pictures, heights}): the earth is fetched from beside the page; the near ground only when the page names where from. Calls ready() when the earth is there; the towns and the coast follow.
export async function open(canvas, { base = "", lite = false, tv = false, calm = false, pictures = "", heights = "" } = {}) {
  const r = new WebGLRenderer({ canvas, antialias: !lite, alpha: false, powerPreference: "high-performance" }), scene = new Scene(), cam = new PerspectiveCamera(32, 1, 0.01, 60), world = new Group(); r.outputColorSpace = SRGBColorSpace; r.setClearColor(0x03060c); scene.add(world);
  const load = u => new Promise((yes, no) => new TextureLoader().load(base + u, t => { t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); yes(t); }, undefined, no)), linear = t => { t.colorSpace = SRGBColorSpace; return t; };
  const [day, night] = await Promise.all([load("day.webp"), load("night.webp")]), S = { value: new Vector3(1, 0, 0) }, near = { value: 0 }, time = { value: 0 }, px = { value: 1 }, U = { uDay: { value: linear(day) }, uNight: { value: linear(night) }, uSun: S, uNear: near, uSky: { value: day }, uClouds: { value: 0 }, uThick: { value: DEEP } }; let cloudy = 0;
  const ball = new Mesh(new SphereGeometry(1, lite ? 96 : 192, lite ? 64 : 128).rotateY(-Math.PI / 2), new ShaderMaterial({ uniforms: U, vertexShader: EARTH_V, fragmentShader: EARTH_F(lite ? 4 : 7) })); world.add(ball);
  world.add(new Mesh(new SphereGeometry((1 + TOP * DEEP / KM) * 1.002, lite ? 128 : 256, lite ? 96 : 160), new ShaderMaterial({ uniforms: { uSun: S, uThick: U.uThick }, vertexShader: EARTH_V, fragmentShader: AIR_F(lite ? 8 : 12), side: BackSide, ...GLOW })));
  const land = ground(world, S, { lite, pictures, heights }), far0 = { value: 1 };
  // the stars: a quiet, even sky; brighter ones are few
  let stars; { const n = lite ? 700 : 1800, p = new Float32Array(n * 3), m = new Float32Array(n); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, a = i * 2.39996 + Math.sin(i * 12.9) * 2, q = Math.sqrt(1 - y * y); p.set([Math.cos(a) * q * 30, y * 30, Math.sin(a) * q * 30], i * 3); m[i] = Math.pow(Math.abs(Math.sin(i * 78.233)), 7); }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("m", new BufferAttribute(m, 1)); scene.add(stars = new Points(g, new ShaderMaterial({ uniforms: { uPx: px }, ...GLOW, depthTest: true, vertexShader: "attribute float m; uniform float uPx; varying float vM; void main() { vM = .16 + .84 * m; gl_PointSize = uPx * (1.1 + 1.7 * m); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float vM; void main() { gl_FragColor = vec4(vec3(.82, .89, 1.) * vM * smoothstep(.5, .1, length(gl_PointCoord - .5)), 1.); }" }))); stars.renderOrder = -5; stars.frustumCulled = false; }
  const bin = async u => { const q = await fetch(base + u); if (!q.ok) throw new Error(u); return new DataView(await q.arrayBuffer()); };
  bin("lights.bin").then(b => { const n = b.byteLength / 6, p = new Float32Array(n * 3), m = new Float32Array(n), v = new Vector3(); for (let i = 0; i < n; i++) { at(b.getInt16(i * 6, true) / 32767 * 90, b.getInt16(i * 6 + 2, true) / 32767 * 180, 1.0006, v); p.set([v.x, v.y, v.z], i * 3); m[i] = b.getUint8(i * 6 + 4) / 255; }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("m", new BufferAttribute(m, 1)); const k = new Points(g, new ShaderMaterial({ uniforms: { uSun: S, uNear: near, uPx: px, uGone: far0 }, ...GLOW,
      vertexShader: "attribute float m; uniform vec3 uSun; uniform float uNear, uPx, uGone; varying float vA; void main() { vec4 w = modelMatrix * vec4(position, 1.); vec3 n = normalize(position), v = normalize(cameraPosition - w.xyz); float dark = smoothstep(.12, -.12, dot(n, uSun)); vA = mix(dark, 1., .22 * uNear) * (.10 + .55 * m + .5 * uNear) * smoothstep(0., .12, dot(n, v)) * uGone; gl_PointSize = uPx * (.8 + 2.4 * m) * mix(1., 2.6, uNear); gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: "varying float vA; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .80, .50) * vA * (smoothstep(.5, 0., d) * .55 + smoothstep(.18, 0., d) * .6), 1.); }" })); k.renderOrder = 2; world.add(k); }).catch(() => {});
  let coast = null; bin("coast.bin").then(b => { const p = []; let o = 0; const v = new Vector3(); while (o < b.byteLength) { const n = b.getUint16(o, true); o += 2; let last = null; for (let i = 0; i < n; i++, o += 4) { at(b.getInt16(o, true) / 32767 * 90, b.getInt16(o + 2, true) / 32767 * 180, 1.0004, v); if (last) p.push(...last, v.x, v.y, v.z); last = [v.x, v.y, v.z]; } }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); coast = new LineSegments(g, new LineBasicMaterial({ color: 0x000000, ...GLOW })); coast.renderOrder = 1; world.add(coast); }).catch(() => {});

  // Rings where the ground moved today, and one that says "here" at a place someone asked for
  const RV = "varying vec2 vQ; void main() { vQ = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", RF = "uniform float uT, uA; uniform vec3 uC; varying vec2 vQ; void main() { float d = length(vQ), a = 0.; for (int i = 0; i < 3; i++) { float k = fract(uT * .32 + float(i) / 3.); a += smoothstep(.035, 0., abs(d - k)) * (1. - k) * (1. - k); } gl_FragColor = vec4(uC * (a + smoothstep(.10, .02, d) * 1.1) * uA, 1.); }";
  const ring = (lat, lon, size, c) => { const m = new Mesh(new PlaneGeometry(size, size), new ShaderMaterial({ uniforms: { uT: time, uA: { value: 1 }, uC: { value: new Color(c) } }, vertexShader: RV, fragmentShader: RF, side: DoubleSide, ...GLOW })); at(lat, lon, 1.0012, m.position); m.lookAt(at(lat, lon, 2)); m.renderOrder = 3; world.add(m); return m; }, drop = m => { world.remove(m); m.geometry.dispose(); m.material.dispose(); };
  let shakes = [], here = null, sat = null, craft = null, path = null, pathAt = 0;
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(0.07, "#fff"); g.addColorStop(0.12, "#7f9fce"); g.addColorStop(0.3, "#26364f"); g.addColorStop(1, "#000"); x.fillStyle = "#000"; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();

  // Where we look: a place and a height above it. A turn has weight and settles; a flight rises, crosses and comes down
  const C = { lat: 18, lon: 76, far: 3.0, vx: 0, vy: 0, head: 0 }; let fly = null, w = 0, h = 0, last = 0, gone = false, follow = false, clock = () => new Date(); const LOW = 0.0014, HIGH = 5; let up1 = 0, still = 0, slow = 0.02, sharp = 1;
  // A TV has a small engine behind a large picture. There the earth is drawn only as often as something on it changes: thirty times a second while it travels, now and then while it hangs still, and
  // less when someone stands before it and needs the engine too (busy). What is on the glass stays there in between.
  const pace = tv ? pacer(0.72, 0.4) : null; let drawn = -1e9, went = false, busy = false; if (pace) sharp = pace.q;
  const spread = () => Math.min(1, Math.max(0.0003, C.far / 2.4));
  const me = {
    cam: C, clock(f) { clock = f; },
    turn(x, y) { fly = null; follow = false; still = 0; const c = Math.cos(C.head), s = Math.sin(C.head), k = 60 * spread(); C.vx += (x * c - y * s) * k; C.vy += (y * c + x * s) * k; }, zoom(k) { fly = null; C.far = Math.max(LOW, Math.min(HIGH, C.far * k)); }, stop() { C.vx = C.vy = 0; },
    go(lat, lon, far = 0.32, secs = 4.2) { follow = false; C.vx = C.vy = 0; const a = at(C.lat, C.lon), b = at(lat, lon), ang = a.angleTo(b); fly = { a, b, ang, from: C.far, to: far, t: 0, secs: calm ? 0.01 : secs * (0.6 + 0.4 * Math.min(1, ang / 1.2)), rise: Math.max(0, Math.min(1.9, ang * 1.15) - Math.max(C.far, far) * 0.4) }; land.ready(lat, lon, far); return fly.secs; },
    follow() { if (!sat) return false; const p = sat.now(clock()); if (!p) return false; me.go(p.lat, p.lon, 1.15, 3.6); follow = true; return p; }, flying: () => !!fly,
    here(lat, lon) { if (here) drop(here); here = lat === null ? null : ring(lat, lon, 0.03, 0x9ec5ff); if (here) { here.material.depthTest = false; here.place = [lat, lon]; } }, sky(img) { const t = linear(new CanvasTexture(img)); t.anisotropy = 4; U.uSky.value = t; cloudy = 1; }, ground: land, quakes(list) { shakes.forEach(drop); shakes = list.map(q => ring(q.lat, q.lon, 0.05 + 0.05 * Math.max(0, q.mag - 4), q.mag >= 6 ? 0xff5a3c : 0xffa24a)); },
    station(s) { sat = s; if (!craft) { craft = new Sprite(new SpriteMaterial({ map: dot, ...GLOW, depthTest: true })); craft.scale.setScalar(0.07); craft.renderOrder = 5; world.add(craft); path = new Line(new BufferGeometry(), new ShaderMaterial({ ...GLOW, vertexShader: "attribute float k; varying float vK; void main() { vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float vK; void main() { gl_FragColor = vec4(vec3(.55, .78, 1.) * vK, 1.); }" })); path.frustumCulled = false; world.add(path); } pathAt = 0; }, where: () => (sat ? sat.now(clock()) : null),
    // Where a place is on the screen now, or null when it is behind the earth
    screen(lat, lon, up = 1) { const p = at(lat, lon, up === 1 && C.far < 0.4 ? 1 + land.at(lat, lon) : up), f = cam.position.clone().sub(p); if (f.dot(p) < 0.02) return null; p.project(cam); return Math.abs(p.x) > 1 || Math.abs(p.y) > 1 ? null : [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; },
    draw(ms) {
      if (pace) {
        const goes = !!fly || Math.abs(C.vx) + Math.abs(C.vy) > 0.02, wait = goes ? (busy ? 48 : 30) : busy ? 1000 : follow || shakes.length ? 120 : C.far < 0.5 ? 60 : 500, gap = ms - drawn; if (gap < wait && canvas.clientWidth === w) return false;
        if (goes && went && !busy && pace.tell(gap)) { sharp = pace.q; w = 0; } if (!goes) pace.rest(); if (goes && !went) last = ms / 1000 - 0.03; went = goes; drawn = ms;
      }
      const t = ms / 1000, dt = Math.min(pace ? 0.5 : 0.1, Math.max(0.001, t - last)); last = t; time.value = calm ? 0.8 : t; if (!pace) { slow = slow * 0.97 + dt * 0.03; if (slow > 0.055 && sharp > 0.55) { sharp *= 0.8; slow = 0.02; w = 0; } }   // a screen that cannot keep up gets a softer picture, never a stutter
      const cw = canvas.clientWidth, ch = canvas.clientHeight, d = clock(); if (gone || !cw || !ch) return;
      if (cw !== w || ch !== h) { w = cw; h = ch; const q = Math.min(devicePixelRatio || 1, lite ? 1 : 2) * sharp; r.setPixelRatio(q); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); px.value = q * Math.max(0.8, Math.min(w, h) / 800); }
      if (fly) { fly.t += dt; const u = Math.min(1, fly.t / fly.secs), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, s = Math.sin(fly.ang) || 1, p = fly.ang < 1e-4 ? fly.b.clone() : fly.a.clone().multiplyScalar(Math.sin((1 - e) * fly.ang) / s).addScaledVector(fly.b, Math.sin(e * fly.ang) / s); C.lat = Math.asin(Math.max(-1, Math.min(1, p.y / p.length()))) / D; C.lon = Math.atan2(p.x, p.z) / D; C.far = Math.exp(Math.log(fly.from) * (1 - e) + Math.log(fly.to) * e) + fly.rise * Math.sin(Math.PI * e); if (u >= 1) fly = null; }
      else if (follow && sat) { const p = sat.now(d); if (p) { C.lat = p.lat; C.lon = p.lon; } }
      else { const k = Math.exp(-dt * 4.2); C.lon = wrap(C.lon - C.vx * dt * 4.2 / Math.max(0.35, Math.cos(C.lat * D))); C.lat = Math.max(-84, Math.min(84, C.lat + C.vy * dt * 4.2)); C.vx *= k; C.vy *= k; }
      const s = sun(d); at(s.lat, s.lon, 1, S.value); near.value = Math.max(0, Math.min(1, 1 - (C.far - 0.12) / 0.9)); const S01 = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); }, there = S01(1.25, 0.85, C.far), full = land.down() ? 0 : there, noon = S01(0.24, 0.10, C.far); U.uThick.value = 1 + (DEEP - 1) * S01(0.05, 0.9, C.far); U.uClouds.value = cloudy * S01(0.7, 1.35, C.far); far0.value = 1 - noon; ball.scale.setScalar(1 - 0.0022 * full); if (coast) { coast.visible = noon < 1; coast.material.color.setRGB(0.10, 0.16, 0.24).multiplyScalar(near.value * 0.9 * (1 - noon)); }
      if (sat) { const p = sat.now(d); if (p) { at(p.lat, p.lon, 1 + p.km / KM, craft.position); craft.scale.setScalar(0.075 * Math.max(0.12, Math.min(1.3, C.far / 2.2))); } if (ms - pathAt > 20000) { pathAt = ms; const n = 140, a = new Float32Array(n * 3), k = new Float32Array(n), v = new Vector3(); for (let i = 0; i < n; i++) { const m = (i / (n - 1) - 0.5) * 92, q = sat.now(new Date(+d + m * 60000)); if (q) { at(q.lat, q.lon, 1 + q.km / KM, v); a.set([v.x, v.y, v.z], i * 3); } k[i] = Math.pow(1 - Math.abs(i / (n - 1) - 0.5) * 2, 1.3) * 0.75; } path.geometry.dispose(); path.geometry = new BufferGeometry(); path.geometry.setAttribute("position", new BufferAttribute(a, 3)); path.geometry.setAttribute("k", new BufferAttribute(k, 1)); } }
      shakes.forEach(m => m.scale.setScalar(Math.max(0.004, Math.min(1.5, C.far / 1.5)))); if (here) here.scale.setScalar(Math.min(12, C.far * 5));
      // close to the ground the eye tips up toward the horizon and, once arrived, goes slowly round the place; far away it looks straight at the middle of the earth
      up1 += ((C.far < 0.5 ? land.at(C.lat, C.lon) : 0) - up1) * Math.min(1, dt * 2.5); still = fly || Math.abs(C.vx) + Math.abs(C.vy) > 0.02 * spread() ? 0 : still + dt; if (C.far < 0.06 && !calm) C.head += dt * 0.045 * Math.min(1, still / 3); else if (C.far > 0.4) C.head *= Math.exp(-dt * 1.5);
      const tip = Math.max(0, 1 - C.far / 0.9) * 0.55 + S01(0.12, 0.012, C.far) * 0.55, p = at(C.lat, C.lon), up = new Vector3(0, 1, 0), north = up.clone().addScaledVector(p, -p.y).normalize().applyAxisAngle(p, C.head), wide = cam.aspect < 1 ? 1 / Math.max(0.5, cam.aspect) : 1, f = C.far * wide; cam.up.copy(north);
      cam.near = Math.max(4e-5, f * 0.06); cam.far = f < 0.5 ? 2.2 : 14; cam.updateProjectionMatrix(); cam.position.copy(p).multiplyScalar(1 + up1 + f * Math.cos(tip)).addScaledVector(north, -f * Math.sin(tip)); cam.lookAt(p.multiplyScalar((1 + up1) * Math.max(0, 1 - Math.max(0, C.far - 0.9) * 0.6))); cam.updateMatrixWorld(); stars.position.copy(cam.position); stars.scale.setScalar(cam.far * 0.9 / 30);
      if (here) at(here.place[0], here.place[1], 1 + land.at(...here.place) + 2e-6, here.position); land.update(cam, h * r.getPixelRatio(), full, noon, C.far); r.render(scene, cam); return true;
    },
    // Someone stands before the earth and needs the engine: it is drawn less, and travels a little less smoothly
    busy(v) { busy = !!v; }, pace: () => ({ sharp, width: canvas.width, goes: went }),
    end() { gone = true; r.dispose(); r.forceContextLoss(); }
  };
  return me;
}
