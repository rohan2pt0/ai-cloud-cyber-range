// A true heart, beating as hearts do, and the chest it lives in (owner 2026-12-29: "realism using actual physics, biology, anatomy values"). Shapes: BodyParts3D, (c) The Database
// Center for Life Science, CC BY 4.0, made lighter by tools/anatomy/organs.py. Its own small renderer: no library, no network but its one file.
//   const h = await open(canvas, { file: "moves/3d/heart.bin" }); each frame h.draw({ since, bpm }); the chest: h.draw({ since, bpm: 0, press, flow, wave })
// The beat: the upper rooms squeeze first; then the ventricles shorten from the base down while the tip stays, turn like a wrung cloth (the tip about 12 degrees one way, the base
// about 6 the other) and narrow. How long the squeeze lasts follows the pulse: 0.546 s less 0.0021 s for each beat a minute (Weissler's line for electromechanical systole).
export const systole = bpm => Math.max(0.2, 0.546 - 0.0021 * bpm);
const S = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function squeeze(since, bpm) { const T = 60 / Math.max(30, bpm), s = ((since % T) + T) % T, q = systole(bpm), low = S((s - 0.05) / (q * 0.62)) * (1 - S((s - q * 0.92) / 0.17)), a = (s - (T - 0.13)) / 0.13; return { low, high: a > 0 ? Math.sin(Math.PI * Math.min(1, a)) : 0 }; }
const VS = `#version 300 es
in vec4 p4; in vec4 n; out float vFar; uniform mat4 uP; uniform mat3 uV; uniform vec3 uBase, uAxis, uAtria, uPush; uniform float uLen, uLow, uHigh, uPress, uChest, uZoom, uAspect; uniform vec2 uShift; out vec3 vN, vP, vQ; flat out float vG; out float vS;
mat3 about(vec3 a, float t) { float c = cos(t), s = sin(t), o = 1. - c; return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c); }
void main() {
  vec3 p = p4.xyz; vFar = p4.w; float g = floor(n.w * 127. + .5); vec3 q = p, m = n.xyz; float s = dot(p - uBase, uAxis) / uLen; vS = s; bool heart = uChest < .5 || (g > 2.5 && g < 3.5);
  if (heart) { float e = s < 0. ? exp(s * 1.7) : 1., k = clamp(s, 0., 1.); vec3 on = uBase + uAxis * s * uLen, off = p - on; mat3 r = about(uAxis, uLow * mix(-.10, .21, k) * e);
    float thin = 1. - uLow * e * .17 * (1. - .25 * k) * smoothstep(-.35, .12, s); on += uAxis * uLen * .15 * uLow * (1. - k) * e; q = on + r * off * thin; m = r * m; if (s < .05 && uChest < .5 && g > .5 && g < 1.5) q = mix(q, uAtria + uAxis * uLen * .15 * uLow * e, uHigh * .11 - uLow * .03); }
  if (uChest > .5) { vec3 d = q - uPush; float w = exp(-dot(d.xz * vec2(1., .72), d.xz * vec2(1., .72)) / 5200.), front = smoothstep(75., -40., q.y - uPush.y); float give = g < .5 ? .8 : 1.; if (g < 4.5 || g > 6.5) q.y += uPress * w * front * give * (g > 2.5 ? .72 : 1.); if (heart) { float f = uPress / 60.; q.xz = uPush.xz + (q.xz - uPush.xz) * (1. + .09 * f * w); } }
  vG = g; vQ = p; vN = uV * m; vec3 v = uV * q * uZoom; vP = v; gl_Position = uP * vec4(v.x + uShift.x, v.y + uShift.y, v.z - 420., 1.);
}`, FS = `#version 300 es
precision highp float; in vec3 vN, vP, vQ; flat in float vG; in float vS, vFar; uniform float uChest, uLow, uFlow, uWave, uGhost, uWarm, uRim; uniform mat3 uTurn; uniform vec3 uPush; out vec4 o;
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float grain(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float tex(vec3 p) { return grain(p * .55) * .8 + grain(p * 1.3) * .35; }
float ggx(float nh, float a) { float d = nh * nh * (a * a - 1.) + 1.; return a * a / (3.14159 * d * d); }
vec3 sky(vec3 r) { float u = r.y * .5 + .5; vec3 c = mix(vec3(.05, .025, .03), vec3(.20, .24, .32), u); c += vec3(2.6, 2.3, 2.0) * smoothstep(.80, .95, dot(r, normalize(vec3(-.45, .7, .55)))); c += vec3(.35, .5, .9) * smoothstep(.72, .96, dot(r, normalize(vec3(.85, .1, -.25)))); return c; }
void main() {
  vec3 N = normalize(vN), V = normalize(vec3(0., 0., 420.) - vP); if (dot(N, V) < 0.) N = -N; float big = grain(vQ * .11) * .6 + grain(vQ * .27) * .4, fine = grain(vQ * .9) * .6 + grain(vQ * 2.1) * .4, g = vG; vec3 c; float wet = 1., deep = 1., glow = 0.;
  if (uChest < .5) {
    vec3 muscle = mix(vec3(.30, .035, .032), vec3(.50, .085, .065), big), fat = vec3(.74, .46, .17);
    if (g < .5) { float f = smoothstep(7.5, 1.5, vFar + (big - .5) * 7. + vS * 2.5) + .55 * exp(-vS * vS * 60.) * smoothstep(.35, .7, big); c = mix(muscle, mix(fat, muscle, .25 * fine), clamp(f, 0., 1.) * .5); }
    else if (g < 1.5) c = mix(vec3(.36, .07, .07), vec3(.60, .19, .15), big);
    else if (g < 2.5) c = mix(vec3(.72, .33, .26), vec3(.86, .56, .44), big);
    else if (g < 3.5) c = mix(vec3(.40, .22, .34), vec3(.60, .42, .50), big);
    else if (g < 4.5) c = mix(vec3(.26, .16, .30), vec3(.44, .30, .42), big);
    else if (g < 5.5) { c = vec3(.74, .07, .045); glow = .10; } else c = vec3(.12, .07, .20);
    c *= .86 + .28 * fine; float run = exp(-pow((fract(uWave) * 2.4 - .25 - (vS + .55)) * 3.2, 2.)); if (g > 1.5 && g < 2.5 || g > 4.5 && g < 5.5) glow += run * .55;
  } else {
    if (g > 6.5) c = vec3(.5); else if (g < .5) c = vec3(.80, .74, .64); else if (g < 1.5) c = vec3(.90, .84, .72); else if (g < 2.5) c = vec3(.58, .72, .78); else if (g < 3.5) c = mix(vec3(.42, .05, .045), vec3(.62, .12, .09), big);
    else if (g < 5.5) { c = vec3(.80, .10, .07); float up = (vQ.z - uPush.z) / 330.; glow = uFlow * (.25 + 1.5 * exp(-pow((uWave * 1.5 - .1 - up) * 3.6, 2.))); } else { c = mix(vec3(.20, .21, .27), vec3(.80, .36, .30), uFlow); glow = uFlow * .22; wet = .7; }
  }
  { float e = .55; vec3 k = vec3(tex(vQ + vec3(e, 0, 0)), tex(vQ + vec3(0, e, 0)), tex(vQ + vec3(0, 0, e))) - tex(vQ); k = uTurn * k / e; N = normalize(N - (k - dot(k, N) * N) * (uChest > .5 ? .10 : .34)); }
  vec3 L = normalize(vec3(-.45, .75, .62)), L2 = normalize(vec3(.9, .15, -.35)), H = normalize(L + V); float nl = dot(N, L), nv = clamp(dot(N, V), .02, 1.), nh = clamp(dot(N, H), 0., 1.), F = .035 + .965 * pow(1. - nv, 5.);
  vec3 w = vec3(.42, .16, .10) * deep, lit = clamp((nl + w) / (1. + w), 0., 1.); float hol = .55 + .45 * smoothstep(-.9, .6, N.y + big * .5);
  vec3 col = c * (lit * vec3(2.5, 2.3, 2.1) + vec3(.20, .22, .28) * hol + clamp(dot(N, L2) * .7 + .3, 0., 1.) * vec3(.22, .34, .62) * uRim) ;
  float spec = ggx(nh, .20 + .16 * fine) * .16 + ggx(nh, .42) * .10; col += wet * (clamp(nl, 0., 1.) * spec * vec3(1., .95, .9) * 1.5 + F * sky(reflect(-V, N)) * .85); col += c * glow * vec3(3.2, 1.5, 1.1) + glow * vec3(.5, .05, .03);
  float a = 1.; if (uChest > .5 && g > 6.5) { float e = pow(1. - nv, 2.6); a = .02 + .5 * e; col = vec3(.45, .62, .9) * (.2 + 1.6 * e); }
  if (uChest > .5 && g < 2.5) { float e = pow(1. - nv, 1.7); a = (.10 + .75 * e) * uGhost; col = mix(c, vec3(.62, .82, 1.), .55) * (.35 + 1.1 * e) + spec * .5; }
  if (uChest < .5) { a *= smoothstep(-92., -62., vQ.z) * (g > 3.5 && g < 4.5 ? smoothstep(96., 74., vQ.z) : 1.); }
  col *= uChest < .5 ? .40 : .46; col = mix(vec3(dot(col, vec3(.3, .6, .1))), col, 1.12); col = max(col, 0.); col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14); o = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) * a, a);
}`;
export async function open(canvas, { file, tilt = 0 } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw new Error("no 3D here"); const r = await fetch(file); if (!r.ok) throw new Error("no heart"); const b = await r.arrayBuffer(), z = new DataView(b).getUint32(0, true), I = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, z))), at = 4 + z, np = I.points, P = new Int16Array(b, at, np * 4), Q = new Int8Array(b, at + np * 8, np * 4), wide = np >= 65536, T = wide ? new Uint32Array(b, at + np * 12, I.triangles * 3) : new Uint16Array(b, at + np * 12, I.triangles * 3), chest = I.parts[0] === "ribs", hv = chest ? 3 : 0, k = I.size / 32767;
  // The heart's own axis, found in its shape: from the middle of the upper rooms' floor to the tip of the ventricles
  const mid = want => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < np; i++) if (want(Q[i * 4 + 3], i)) { for (let j = 0; j < 3; j++) m[j] += P[i * 4 + j] * k; n++; } return m.map(x => x / Math.max(1, n)); }, vent = mid(g => g === hv), atria = chest ? [vent[0] - 28, vent[1] + 22, vent[2] + 30] : mid(g => g === 1), sub = (a, c) => a.map((x, i) => x - c[i]), len = a => Math.hypot(...a), unit = a => a.map(x => x / len(a)); let axis = unit(sub(vent, atria)), tip = 0, top = 1e9; for (let i = 0; i < np; i++) if (Q[i * 4 + 3] === hv) { const d = P[i * 4] * k * axis[0] + P[i * 4 + 1] * k * axis[1] + P[i * 4 + 2] * k * axis[2]; tip = Math.max(tip, d); top = Math.min(top, d); }
  const c0 = vent[0] * axis[0] + vent[1] * axis[1] + vent[2] * axis[2], from = chest ? c0 - 46 : top + (tip - top) * 0.16, base = vent.map((x, i) => x + axis[i] * (from - c0)), L = tip - from, st = chest ? mid(g => g === 1) : [0, 0, 0], push = [st[0], st[1], st[2] - 45];
  const make = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram(); gl.attachShader(pr, make(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const buf = (t, d) => { const x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); }, F = new Float32Array(np * 4); for (let i = 0; i < np; i++) { for (let j = 0; j < 3; j++) F[i * 4 + j] = P[i * 4 + j] * k; F[i * 4 + 3] = P[i * 4 + 3] / 1000; } buf(gl.ARRAY_BUFFER, F); let l = gl.getAttribLocation(pr, "p4"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); buf(gl.ARRAY_BUFFER, Q); l = gl.getAttribLocation(pr, "n"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.BYTE, true, 0, 0);
  // Solid parts first, then the bones as clear glass over them
  let split = 0; if (chest) { const a = [], g = []; for (let i = 0; i < T.length; i += 3) (Q[T[i] * 4 + 3] < 3 || Q[T[i] * 4 + 3] === 7 ? g : a).push(T[i], T[i + 1], T[i + 2]); split = a.length; T.set(a.concat(g)); } buf(gl.ELEMENT_ARRAY_BUFFER, T); const U = {}, u = n => (U[n] = U[n] || gl.getUniformLocation(pr, n)), kind = wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; let yaw = 0, pitch = 0, W = 0, H = 0, gone = false;
  gl.enable(gl.DEPTH_TEST); gl.uniform3fv(u("uBase"), base); gl.uniform3fv(u("uAxis"), axis); gl.uniform3fv(u("uAtria"), atria); gl.uniform3fv(u("uPush"), push); gl.uniform1f(u("uLen"), L); gl.uniform1f(u("uChest"), chest ? 1 : 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return { chest, turn(dx, dy) { yaw += dx * 0.008; pitch = Math.max(-0.7, Math.min(0.7, pitch + dy * 0.006)); }, draw({ since = 0, bpm = 66, press = 0, flow = 1, wave = 0, zoom = 1, shift = [0, 0], sway = 0, still = false }) {
    if (gone) return; const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = /Tizen|SMART-TV|Web0S|BRAVIA/i.test(navigator.userAgent) ? 0.66 : Math.min(devicePixelRatio || 1, 2); if (!cw || !ch) return; if (cw !== W || ch !== H) { W = cw; H = ch; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); } gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const q = bpm ? squeeze(since, bpm) : { low: 0, high: 0 }, f = 1 / Math.tan(0.30), as = cw / ch, n = 60, fa = 1200, fit = Math.min(1, as * 1.05), y = yaw + sway + (chest ? 0.35 : 0.12), p = pitch + tilt, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
    // The atlas stands with z up and its face toward -y; the screen has y up and looks along -z
    ["uV", "uTurn"].forEach(m => gl.uniformMatrix3fv(u(m), false, [cy, sy * sp, -sy * cp, sy, -cy * sp, -cy * cp, 0, cp, sp])); gl.uniformMatrix4fv(u("uP"), false, [f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
    gl.uniform1f(u("uLow"), still ? 0 : q.low); gl.uniform1f(u("uHigh"), still ? 0 : q.high); gl.uniform1f(u("uPress"), press); gl.uniform1f(u("uFlow"), flow); gl.uniform1f(u("uWave"), wave); gl.uniform1f(u("uZoom"), zoom * fit * (chest ? 0.415 : 1.45)); gl.uniform2fv(u("uShift"), chest ? [shift[0], shift[1] - 58 * fit] : [shift[0] + 4, shift[1] - 6]); gl.uniform1f(u("uRim"), 1); gl.uniform1f(u("uGhost"), 0.9);
    if (!chest) { gl.enable(gl.BLEND); gl.drawElements(gl.TRIANGLES, T.length, kind, 0); } else { gl.disable(gl.BLEND); gl.drawElements(gl.TRIANGLES, split, kind, 0); gl.enable(gl.BLEND); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, T.length - split, kind, split * (wide ? 4 : 2)); gl.depthMask(true); }
  }, end() { gone = true; const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } };
}
