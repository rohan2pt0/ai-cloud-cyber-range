// FIRST LIGHT, the film: how SecuRAX and the Life OS came to be, in one minute. One idea carries it: a person made of light. The light is drawn off them,
// comes home, is guarded, turns into a living body, and ends in a sunrise. Every frame is worked out from its time alone, so it can be drawn in any
// order, on any machine, at any size (tools/film/render.js). three.js (MIT); the athlete and the screens are the app's own. The clock is the music's:
// 64 beats a minute, a resting heart (tools/film/score.py uses the same numbers).
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const BEAT = 60 / 64, FPS = 24, END = 72 * BEAT;
const b = n => n * BEAT, cl = (x, a = 0, z = 1) => Math.min(z, Math.max(a, x)), sm = (a, z, x) => { const k = cl((x - a) / (z - a)); return k * k * (3 - 2 * k); }, so = (a, z, x) => 1 - Math.pow(1 - cl((x - a) / (z - a)), 3), mix = (a, z, k) => a + (z - a) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
function rnd(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wob = (t, s) => Math.sin(t * .9 + s) * .5 + Math.sin(t * 1.7 + s * 2.3) * .3 + Math.sin(t * 2.9 + s * 4.1) * .2;   // a hand that holds the camera

// the moments (seconds)
export const M = { gather: b(1), drain: b(7.4), hole: b(12), still: b(16), home: b(20), dome: b(22), brand: b(24), hits: [28, 28.5, 29, 29.75, 30, 30.5, 31, 31.5].map(b), why: b(32), rings: [36, 38, 40].map(b), flesh: b(37.5), app: b(44), dawn: b(54), sun: b(58), title: b(60), last: b(64) };
const HOLE = V(3.5, 17, -30), CHEST = V(0, 1.27, .06);

const NOISE = `float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// Points: size and softness follow the lens, so whatever is out of focus opens into a disc of light
const POINT_V = `uniform float uH,uFocus,uLens,uPx;varying vec3 vC;varying float vA,vSoft;
void put(vec3 w,float size,vec3 c){vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;float d=max(.05,-m.z),s=size*uH*projectionMatrix[1][1]*.5/d,coc=abs(d-uFocus)/d*uLens*uH*.02,z=max(1.25*uPx,s);
 float r=min(z+coc,uH*.12);gl_PointSize=r;vC=c*(s*s)/(z*z)*(z*z)/(r*r);vA=1.;vSoft=clamp(coc/(z+coc),0.,1.);}`;
const POINT_F = `varying vec3 vC;varying float vA,vSoft;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float g=exp(-r*r*4.2),k=smoothstep(1.,.86,r)*(.42+.22*r*r);gl_FragColor=vec4(vC*mix(g,k,vSoft)*vA,1.);}`;
const pts = (geo, vs, u) => { const p = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: POINT_F, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthWrite: false, transparent: true })); p.frustumCulled = false; return p; };
const glow = (vs, fs, u, o = {}) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: vs, fragmentShader: fs, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthWrite: false, transparent: true, side: T.DoubleSide }, o));

export async function make(canvas, W, H, base, scale = 1) {
  const OW = Math.round(W * scale), OH = Math.round(H * scale);
  const tall = H > W, r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(OW, OH, false); r.autoClear = false; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(30, W / H, .05, 400); scene.add(world); scene.background = null;
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), .04).texture;
  const U = { uH: { value: H }, uPx: { value: Math.max(1, H / 1080) }, uFocus: { value: 4 }, uLens: { value: 1 }, uT: { value: 0 } }, R = rnd(7), N = 90000;

  // ---- the athlete, and the points that sit on his skin
  const g = await new GLTFLoader().loadAsync(base + "moves/3d/athlete-squat.glb"), him = g.scene, mixer = new T.AnimationMixer(him); g.animations.forEach(a => mixer.clipAction(a).play());
  let skin; him.traverse(o => { if (o.isSkinnedMesh) skin = o; }); skin.frustumCulled = false; skin.castShadow = true; world.add(him);
  const solid = { value: 0 }, m0 = skin.material; m0.roughness = .52; m0.metalness = .06; m0.color.setRGB(.80, .74, .70); m0.envMap = env; m0.envMapIntensity = .22; if (m0.map) m0.map.anisotropy = 8;
  m0.onBeforeCompile = s => { s.uniforms.uSolid = solid; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW0;").replace("#include <project_vertex>", "#include <project_vertex>\nvW0=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW0;uniform float uSolid;" + NOISE).replace("#include <dithering_fragment>", `#include <dithering_fragment>
     float q=ns(vW0*9.)*.45+ns(vW0*34.)*.2+clamp(abs(vW0.y-1.15)/1.3,0.,1.)*.5,e=uSolid*1.3-q;if(e<0.)discard;gl_FragColor.rgb+=vec3(3.2,1.5,.5)*exp(-e*26.)*step(uSolid,.999);`); };
  const geo = skin.geometry, idx = geo.index.array, nv = geo.attributes.position.count, pos = new Float32Array(nv * 3), tmp = V(0, 0, 0); let lastPose = -1, tall0 = 1;
  const pose = s => { if (Math.abs(s - lastPose) < 1e-5) return false; lastPose = s; mixer.setTime(s); him.updateMatrixWorld(true); const inv = new T.Matrix4().copy(world.matrixWorld).invert(); for (let i = 0; i < nv; i++) { skin.getVertexPosition(i, tmp).applyMatrix4(skin.matrixWorld).applyMatrix4(inv); pos[i * 3] = tmp.x; pos[i * 3 + 1] = tmp.y; pos[i * 3 + 2] = tmp.z; } return true; };
  world.updateMatrixWorld(true); pose(0);
  const area = new Float32Array(idx.length / 3); let sum = 0; const A = V(), B = V(), C = V(), e1 = V(), e2 = V(), nn = V(), at = (v, i) => v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  for (let f = 0; f < area.length; f++) { at(A, idx[f * 3]); at(B, idx[f * 3 + 1]); at(C, idx[f * 3 + 2]); sum += e1.subVectors(B, A).cross(e2.subVectors(C, A)).length(); area[f] = sum; }
  let top = 0; const skull = V(), hn0 = [0]; for (let i = 0; i < nv; i++) top = Math.max(top, pos[i * 3 + 1]); for (let i = 0; i < nv; i++) if (pos[i * 3 + 1] > top - .22) { skull.x += pos[i * 3]; skull.y += pos[i * 3 + 1]; skull.z += pos[i * 3 + 2]; hn0[0]++; } skull.multiplyScalar(1 / hn0[0]);
  const tri = new Uint32Array(N), bar = new Float32Array(N * 2), home = new Float32Array(N * 3), nor = new Float32Array(N * 3), rn = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { let lo; for (let go = 0; go < 40; go++) { const x = R() * sum; lo = 0; let hi = area.length - 1; while (lo < hi) { const k = lo + hi >> 1; if (area[k] < x) lo = k + 1; else hi = k; } at(A, idx[lo * 3]); at(B, idx[lo * 3 + 1]); at(C, idx[lo * 3 + 2]); nn.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A)).normalize(); if (A.y < top - .27 || nn.dot(e1.set(A.x - skull.x, A.y - skull.y, A.z - skull.z).normalize()) > .25) break; } tri[i] = lo; let p = R(), q = R(); if (p + q > 1) { p = 1 - p; q = 1 - q; } bar[i * 2] = p; bar[i * 2 + 1] = q; for (let k = 0; k < 4; k++) rn[i * 4 + k] = R(); }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(home, 3)); pg.setAttribute("nor", new T.BufferAttribute(nor, 3)); pg.setAttribute("rn", new T.BufferAttribute(rn, 4));
  const vn = new Float32Array(nv * 3); function smooth() { vn.fill(0); for (let f = 0; f < idx.length; f += 3) { at(A, idx[f]); at(B, idx[f + 1]); at(C, idx[f + 2]); nn.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A)); for (let k = 0; k < 3; k++) { const v = idx[f + k] * 3; vn[v] += nn.x; vn[v + 1] += nn.y; vn[v + 2] += nn.z; } } }
  function sit() { smooth(); for (let i = 0; i < N; i++) { const f = tri[i] * 3; at(A, idx[f]); at(B, idx[f + 1]); at(C, idx[f + 2]); e1.subVectors(B, A); e2.subVectors(C, A); const p = bar[i * 2], q = bar[i * 2 + 1], j = i * 3, w = 1 - p - q, a = idx[f] * 3, c = idx[f + 1] * 3, d = idx[f + 2] * 3; nn.set(vn[a] * w + vn[c] * p + vn[d] * q, vn[a + 1] * w + vn[c + 1] * p + vn[d + 1] * q, vn[a + 2] * w + vn[c + 2] * p + vn[d + 2] * q).normalize(); home[j] = A.x + e1.x * p + e2.x * q; home[j + 1] = A.y + e1.y * p + e2.y * q; home[j + 2] = A.z + e1.z * p + e2.z * q; nor[j] = nn.x; nor[j + 1] = nn.y; nor[j + 2] = nn.z; } pg.attributes.position.needsUpdate = pg.attributes.nor.needsUpdate = true; } sit();

  const PU = Object.assign({ uGather: { value: 0 }, uDrain: { value: -1 }, uBack: { value: -1 }, uGain: { value: 1 }, uBeat: { value: 0 }, uFade: { value: 1 }, uHole: { value: HOLE }, uKeep: { value: 0 } }, U);
  const PV = `attribute vec3 nor;attribute vec4 rn;uniform float uT,uGather,uDrain,uBack,uGain,uBeat,uFade,uKeep;uniform vec3 uHole;${NOISE}${POINT_V}
  void main(){vec3 h=position+nor*(.004+.012*rn.z*rn.z);
   // out of the dark: each point drifts in from far away
   float g=clamp(uGather*1.7-rn.x*.7,0.,1.);g=1.-pow(1.-g,3.);float an=rn.y*6.283+uT*.05;vec3 far=vec3(cos(an)*(1.2+rn.w*5.),.1+rn.z*3.4,sin(an)*(1.2+rn.w*5.));far+=.25*vec3(sin(uT*.4+rn.x*20.),cos(uT*.33+rn.y*20.),sin(uT*.27+rn.z*20.));
   vec3 p=mix(far,h,g);p.xz=mat2(cos((1.-g)*2.2),-sin((1.-g)*2.2),sin((1.-g)*2.2),cos((1.-g)*2.2))*p.xz;
   // away: up a long twisting stream into the machine; and the same way back, much faster
   float leave=.0+rn.y*.62+(1.-clamp(h.y/1.8,0.,1.))*.22,a=clamp((uDrain-leave)/(.34+.2*rn.x),0.,1.);a*=a;float stay=step(rn.w,uKeep);a*=1.-stay;
   float bk=clamp((uBack-rn.z*.45)/.55,0.,1.);bk=1.-pow(1.-bk,2.4);a*=1.-bk;
   vec3 ax=uHole-h,q=h+ax*a+vec3(0.,5.*sin(a*3.1416),4.*sin(a*3.1416));float tw=a*9.+rn.y*6.283+uT*.5,rad=(.12+1.5*rn.x*rn.x)*sin(min(a*1.25,1.)*3.1416)+a*a*(2.+3.*rn.x);q+=vec3(cos(tw),sin(tw)*.6,sin(tw))*rad;
   p=mix(p,q,step(1e-5,a));
   vec3 vd=normalize(cameraPosition-p);float fr=pow(1.-abs(dot(vd,nor)),2.2),lit=.10+1.25*fr+.35*max(0.,dot(nor,normalize(vec3(-.5,.7,-.6))));
   lit=mix(lit,.55+rn.x,max(a*step(1e-5,a),1.-g));float tk=.55+.45*sin(uT*(1.5+3.*rn.x)+rn.y*40.);
   vec3 warm=mix(vec3(1.,.46,.14),vec3(1.,.80,.50),fr*.8+rn.x*.2),cold=vec3(.30,.56,1.15);vec3 c=mix(warm,cold,smoothstep(.12,.7,a));
   float ch=exp(-dot(h-vec3(0.,1.27,.08),h-vec3(0.,1.27,.08))*16.);c+=warm*ch*uBeat*2.6;
   float gone=stay>.5?1.:1.;c*=lit*tk*uGain*uFade*gone*(.55+.45*g)*(a>.985?0.:1.)*(1.+2.2*sin(bk*3.1416)*step(1e-5,a));
   put((modelMatrix*vec4(p,1.)).xyz,.0068*(.6+rn.z*.9)*(1.+1.6*a),c*2.1);}`;
  const body = pts(pg, PV, PU); world.add(body);

  // ---- the people around him: the same light, standing still
  const still = new T.BufferGeometry(), KU = Object.assign({}, PU, { uGather: { value: 0 }, uDrain: { value: -1 }, uBack: { value: -1 }, uGain: { value: .8 }, uBeat: { value: 0 }, uFade: { value: 1 } }); still.setAttribute("position", new T.BufferAttribute(home.slice(), 3)); still.setAttribute("nor", new T.BufferAttribute(nor.slice(), 3)); still.setAttribute("rn", pg.attributes.rn); still.setDrawRange(0, 30000);
  const kin = [[-1.2, -.75, .94, .5], [.98, -.5, .97, -.4], [-.62, .42, .60, .3], [.55, -1.25, .70, -.2], [-2.05, -1.2, .98, .7], [-1.45, -2.3, .92, .4]].map(([x, z, k, ry]) => { const q = pts(still, PV, KU); q.position.set(x, 0, z); q.scale.setScalar(k); q.rotation.y = ry; world.add(q); return q; });

  // ---- the ember: what is left when everything is gone
  const quad = new T.PlaneGeometry(1, 1), EU = { uC: { value: new T.Color(1, .5, .18) }, uG: { value: 0 } }, bill = `varying vec2 u;uniform float uS;void main(){u=uv*2.-1.;vec4 m=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}`;
  const ember = new T.Mesh(quad, glow(bill, `varying vec2 u;uniform vec3 uC;uniform float uG;void main(){float r=length(u);if(r>1.)discard;float k=smoothstep(1.,0.,r);gl_FragColor=vec4((uC*(.02*k*k/(r*r+.012))+vec3(1.,.86,.66)*exp(-r*r*900.)*3.)*uG*k,1.);}`, EU, { depthTest: false })); ember.position.copy(CHEST); ember.scale.setScalar(1.5); world.add(ember);

  // ---- the machine that takes: a dark sun with a cold disc
  const hole = new T.Group(); hole.position.copy(HOLE); hole.rotation.set(.98, 0, .20); hole.scale.setScalar(1.75); scene.add(hole); const hn = 70000, hp = new Float32Array(hn * 3), hr = new Float32Array(hn * 4);
  for (let i = 0; i < hn; i++) { const k = R(); hp[i * 3] = 4.6 + 9 * Math.pow(k, 1.9); hp[i * 3 + 1] = R() * 6.2832; hp[i * 3 + 2] = (R() + R() + R() - 1.5) * .16; for (let q = 0; q < 4; q++) hr[i * 4 + q] = R(); }
  const hg = new T.BufferGeometry(); hg.setAttribute("position", new T.BufferAttribute(hp, 3)); hg.setAttribute("rn", new T.BufferAttribute(hr, 4)); const HU = Object.assign({ uGain: { value: 0 }, uFeed: { value: 0 } }, U);
  hole.add(pts(hg, `attribute vec4 rn;uniform float uT,uGain,uFeed;${NOISE}${POINT_V}void main(){float r=position.x,a=position.y+uT*3.4/pow(r/4.6,1.5);vec3 p=vec3(cos(a)*r,position.z*(1.+(r-4.6)*.5),sin(a)*r);float band=.35+.65*ns(vec3(r*3.1,a*.7,1.))+.6*pow(ns(vec3(r*9.,2.,3.)),3.);vec3 w=(modelMatrix*vec4(p,1.)).xyz;
    float dop=1.+.75*sin(a+.4);vec3 c=mix(vec3(.75,.9,1.25),vec3(.10,.26,.95),clamp((r-4.6)/5.,0.,1.));c*=band*dop*exp(-(r-4.6)*.30)*(.5+rn.x)*uGain;put(w,.05*(.5+rn.y),c*1.5);}`, HU));
  hole.add(new T.Mesh(new T.SphereGeometry(4.1, 64, 48), new T.MeshBasicMaterial({ color: 0 })));
  const halo = new T.Mesh(quad, glow(bill, `varying vec2 u;uniform float uGain;void main(){float r=length(u)*2.6;if(r>2.6)discard;float d=r-1.075;float k=.55*exp(-d*d*1800.)+.10*exp(-abs(d)*16.)*step(0.,d)+.018*exp(-max(d,0.)*2.4)*step(0.,d);gl_FragColor=vec4(vec3(.42,.66,1.25)*k*uGain*2.4*smoothstep(2.6,1.6,r),1.);}`, HU)); halo.scale.setScalar(4.1 * 2 * 2.6); hole.add(halo);

  // ---- the shield
  const hits = M.hits.map((t, i) => { const a = [.5, -.9, .1, 1.15, -.35, -1.3, .75, -.05][i], e = [.35, .5, .95, .3, .22, .8, .7, .5][i], d = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); return { t, d }; });
  const RAD = 1.62, DU = { uT: U.uT, uGrow: { value: 0 }, uGain: { value: 0 }, uHit: { value: hits.map(h => new T.Vector4(h.d.x, h.d.y, h.d.z, h.t)) } };
  const dome = new T.Mesh(new T.SphereGeometry(RAD, 128, 96), glow(`varying vec3 n,w;void main(){n=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    `varying vec3 n,w;uniform float uT,uGrow,uGain;uniform vec4 uHit[8];
     float hex(vec2 p){p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;p=abs(mod(p,1.)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
     void main(){vec3 v=normalize(cameraPosition-w);float f=pow(1.-abs(dot(v,n)),3.2);float la=asin(n.y),lo=atan(n.x,n.z);vec2 q=vec2(lo*7.6,la*8.4);float e=hex(q),line=smoothstep(.10,.0,e);line*=smoothstep(1.35,.9,abs(la));
      float up=(n.y+.62)/1.62,front=uGrow*1.15-up;if(front<0.||w.y<0.)discard;float edge=exp(-front*26.)*(1.-smoothstep(.95,1.,uGrow));
      float x=0.;for(int i=0;i<8;i++){float s=uT-uHit[i].w;if(s>0.&&s<1.6){float d=acos(clamp(dot(n,uHit[i].xyz),-1.,1.));x+=(exp(-pow((d-s*1.5)*9.,2.))*.9+exp(-d*d*22.)*1.6*exp(-s*3.))*exp(-s*2.3);}}
      vec3 gold=vec3(1.,.62,.24);vec3 c=gold*(f*.55+line*(.05+.16*f+1.5*x)+.02)+gold*edge*(1.4+3.*line)+vec3(1.,.72,.42)*x*.5;gl_FragColor=vec4(c*uGain,1.);}`, DU)); dome.position.set(0, .42, 0); dome.scale.set(1, 1, 1); world.add(dome);
  // what is thrown at it, and the sparks
  const dn = 900, sp = hits.length * dn, dp = new Float32Array(sp * 3), dr = new Float32Array(sp * 4), dt = new Float32Array(sp); hits.forEach((h, i) => { for (let j = 0; j < dn; j++) { const k = i * dn + j; dp[k * 3] = h.d.x; dp[k * 3 + 1] = h.d.y; dp[k * 3 + 2] = h.d.z; dt[k] = h.t; for (let q = 0; q < 4; q++) dr[k * 4 + q] = R(); } });
  const dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dp, 3)); dg.setAttribute("rn", new T.BufferAttribute(dr, 4)); dg.setAttribute("t0", new T.BufferAttribute(dt, 1));
  const darts = pts(dg, `attribute vec4 rn;attribute float t0;uniform float uT;${POINT_V}void main(){float s=uT-t0;vec3 d=position,hit=vec3(0.,.42,0.)+d*${RAD.toFixed(2)},p,c;float z;
    if(s<0.){float l=-s*17.+rn.x*rn.x*2.6;vec3 side=normalize(cross(d,vec3(0.,1.,.01)));p=hit+d*l+(side*(rn.y-.5)+cross(side,d)*(rn.z-.5))*(.03+.06*rn.x);c=vec3(2.4,.16,.10)*exp(-rn.x*2.6)*smoothstep(-.75,-.45,s);z=.013;}
    else{vec3 o=normalize(vec3(rn.x-.5,rn.y-.5,rn.z-.5)+d*.42);float v=1.2+4.2*rn.w*rn.w,k=1.-exp(-s*2.6);p=hit+o*v*k*.62+vec3(0.,-1.5*s*s,0.);c=mix(vec3(3.2,1.5,.5),vec3(1.8,.22,.1),clamp(s*2.2,0.,1.))*exp(-s*(2.4+2.*rn.x));z=.010;if(p.y<0.)c*=0.;}
    if(s<-.8||s>2.2)c*=0.;put((modelMatrix*vec4(p,1.)).xyz,z*(.6+rn.w),c*1.7);}`, U); world.add(darts);
  // the wave that runs over the floor when the light comes home
  const FU = { uS: { value: -1 }, uGain: { value: 0 }, uT: U.uT }, wave = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), glow(`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, `varying vec3 w;uniform float uS,uGain,uT;${NOISE}void main(){float r=length(w.xz),x=0.;if(uS>0.){float d=r-uS*11.;x=exp(-d*d*(d>0.?30.:1.1))*exp(-uS*1.5);}float pool=exp(-r*r*.42)*uGain;gl_FragColor=vec4(vec3(1.,.55,.2)*(x*(.6+.7*ns(vec3(w.xz*3.,uS*3.)))+pool*.05),1.);}`, FU)); wave.position.y = .003; world.add(wave);

  // ---- three rings: body, mind, people
  const ring = [[1.02, .93, 0xff6a3c, .16, .4], [1.24, .93, 0x35d6a0, -.2, 2.3], [1.46, .93, 0x5b98ff, .1, 4.2]].map(([rad, y, c, tilt, ph], i) => { const u = { uP: { value: 0 }, uC: { value: new T.Color(c) }, uT: U.uT, uGain: { value: 1 } };
    const m = new T.Mesh(new T.TorusGeometry(rad, .0085, 12, 400), glow(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, `varying vec2 u;uniform float uP,uT,uGain;uniform vec3 uC;void main(){if(u.x>uP)discard;float h=exp(-(uP-u.x)*26.)*(1.-smoothstep(.98,1.,uP)),run=pow(.5+.5*sin((u.x-uT*.12)*6.2832),24.);gl_FragColor=vec4((uC*(1.15+1.6*run)+vec3(1.)*(h*4.+run*.3))*uGain,1.);}`, u)); m.rotation.set(Math.PI / 2 + tilt, tilt * .8, ph); m.position.y = y; world.add(m); return { m, u, ph, tilt }; });

  // ---- the app, on glass
  const tl = new T.TextureLoader(), shots = await Promise.all(["open", "today", "move", "rest", "life"].map(n => tl.loadAsync(base + "film/" + n + ".png").then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; }))), PW = .39 * 1.9, PH = .844 * 1.9;
  const round = (w, h, k) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + k, y); s.lineTo(x + w - k, y); s.absarc(x + w - k, y + k, k, -Math.PI / 2, 0); s.lineTo(x + w, y + h - k); s.absarc(x + w - k, y + h - k, k, 0, Math.PI / 2); s.lineTo(x + k, y + h); s.absarc(x + k, y + h - k, k, Math.PI / 2, Math.PI); s.lineTo(x, y + k); s.absarc(x + k, y + k, k, Math.PI, 1.5 * Math.PI); return s; };
  const bodyG = new T.ExtrudeGeometry(round(PW + .055, PH + .055, .115), { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 5, curveSegments: 20 }), scrG = new T.ShapeGeometry(round(PW, PH, .095), 20); { const p = scrG.attributes.position, uv = scrG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / PW + .5, p.getY(i) / PH + .5); }
  const phones = new T.Group(); world.add(phones); const frameM = new T.MeshStandardMaterial({ color: 0x15171c, metalness: 1, roughness: .22, envMap: env, envMapIntensity: .9 });
  const phone = shots.map(t => { const g = new T.Group(), f = new T.Mesh(bodyG, frameM), s = new T.Mesh(scrG, new T.ShaderMaterial({ uniforms: { map: { value: t }, uG: { value: 1 } }, vertexShader: `varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `varying vec2 u;varying vec3 n,w;uniform sampler2D map;uniform float uG;void main(){vec3 c=texture2D(map,u).rgb;vec3 v=normalize(cameraPosition-w),r=reflect(-v,n);float gl=pow(max(0.,1.-abs(dot(v,n))),4.)*.5+smoothstep(.10,.0,abs(r.x*.8+r.y*.5-.32))*.05;gl_FragColor=vec4(c*uG+vec3(.7,.82,1.)*gl*uG,1.);}` })); f.position.z = -.066; s.position.z = .001; g.add(f, s); phones.add(g); return { g, s }; });

  // ---- light for the living body, and dust in the air
  const key = new T.DirectionalLight(0xffd2a0, 3.4), rim = new T.DirectionalLight(0x8fb6ff, 4.2), rim2 = new T.DirectionalLight(0xff8a4a, 2.6), fill = new T.HemisphereLight(0x93a8d8, 0x0a0a10, .35); key.position.set(2.6, 3.2, 2.4); rim.position.set(-3, 2.8, -3); rim2.position.set(3.2, 1.4, -2.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1, near: .5, far: 9 }); key.shadow.radius = 5; key.shadow.normalBias = .02; world.add(key, rim, rim2, fill);
  const un = 5200, up = new Float32Array(un * 3), ur = new Float32Array(un * 4); for (let i = 0; i < un; i++) { up[i * 3] = (R() - .5) * 15; up[i * 3 + 1] = R() * 7; up[i * 3 + 2] = (R() - .5) * 15; for (let q = 0; q < 4; q++) ur[i * 4 + q] = R(); }
  const ug = new T.BufferGeometry(); ug.setAttribute("position", new T.BufferAttribute(up, 3)); ug.setAttribute("rn", new T.BufferAttribute(ur, 4)); const AU = Object.assign({ uGain: { value: 0 }, uCol: { value: new T.Color(1, .7, .42) } }, U), dust = pts(ug, `attribute vec4 rn;uniform float uT,uGain;uniform vec3 uCol;${POINT_V}void main(){vec3 p=position+.35*vec3(sin(uT*.22+rn.x*30.),sin(uT*.17+rn.y*30.),cos(uT*.2+rn.z*30.));put(p,.0065*(.4+rn.x),uCol*uGain*(.4+.6*sin(uT*(.6+rn.z)+rn.w*30.))*(.3+rn.w));}`, AU); scene.add(dust);

  // ---- the floor: black glass. The scene is drawn upside down first, then softly shown in it
  const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }, o));
  const mirror = rt(W >> 1, H >> 1, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), shot = rt(W, H, { depthBuffer: true }), acc = [rt(W, H, { type: T.FloatType }), rt(W, H, { type: T.FloatType })];
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { m: { value: mirror.texture }, z: { value: V(W, H, 0) }, uK: { value: 1 } }, vertexShader: `varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `varying vec3 w;uniform sampler2D m;uniform vec3 z;uniform float uK;${NOISE}void main(){vec2 u=gl_FragCoord.xy/z.xy;float r=length(w.xz);vec2 j=(vec2(ns(w*26.),ns(w*26.+9.))-.5)*.006;float f=.06+.9*pow(1.-abs(normalize(cameraPosition-w).y),4.),b=1.+2.6*ns(w*1.3);vec3 c=texture2D(m,u+j,b).rgb*.6+texture2D(m,u+j*2.,b+1.6).rgb*.4;gl_FragColor=vec4(c*f*.55*uK*exp(-r*.10),1.);}` })); scene.add(floor);

  // ---- the lens: many looks through a wide glass and an open shutter, added up; then glow, streaks, colour and grain
  const fs = new T.Mesh(new T.PlaneGeometry(2, 2)), fc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsc = new T.Scene(); fs.frustumCulled = false; fsc.add(fs);
  const pass = (f, u, o) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: "varying vec2 u;" + f, depthTest: false, depthWrite: false }, o)), run = (m, to) => { fs.material = m; r.setRenderTarget(to); r.render(fsc, fc); };
  const add = pass(`uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(60.))*k,1.);}`, { a: { value: null }, k: { value: 1 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  const bg = pass(`uniform sampler2D a;uniform float k;void main(){vec3 c=texture2D(a,u).rgb;c=pow(c,vec3(2.2));gl_FragColor=vec4(c*k/max(vec3(.12),1.02-c),1.);}`, { a: { value: null }, k: { value: 1 } });
  const L = 7, dn0 = [], up0 = []; for (let i = 0; i < L; i++) { const w = Math.max(2, W >> i + 1), h = Math.max(2, H >> i + 1); dn0.push(rt(w, h)); up0.push(rt(w, h)); }
  const down = pass(`uniform sampler2D a;uniform vec2 p;uniform float first;void main(){vec3 c=vec3(0.);float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 o=vec2(float(x)-.5,float(y)-.5);float w=exp(-dot(o,o)*.42);vec3 q=texture2D(a,u+o*p).rgb;if(first>.5){float l=max(q.r,max(q.g,q.b));w/=1.+l*.25;}c+=q*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`, { a: { value: null }, p: { value: new T.Vector2() }, first: { value: 0 } });
  const upm = pass(`uniform sampler2D a,c0;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(a,u+vec2(x,y)*p).rgb*w;s+=w;}gl_FragColor=vec4(texture2D(c0,u).rgb+c/s*k,1.);}`, { a: { value: null }, c0: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } });
  const str = [rt(W >> 2, H >> 2), rt(W >> 2, H >> 2)], streak = pass(`uniform sampler2D a;uniform float p,first;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-abs(float(i))*.22);vec3 q=texture2D(a,u+vec2(float(i)*p,0.)).rgb;if(first>.5)q=max(q-1.1,0.);c+=q*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`, { a: { value: null }, p: { value: 0 }, first: { value: 1 } });
  const txt = document.createElement("canvas"); txt.width = OW; txt.height = OH; const x2 = txt.getContext("2d"), tt = new T.CanvasTexture(txt); tt.generateMipmaps = false; tt.minFilter = T.LinearFilter; tt.colorSpace = T.NoColorSpace;
  const words = pass(`uniform sampler2D a;uniform vec3 c;void main(){vec4 q=texture2D(a,u);gl_FragColor=vec4(pow(q.rgb,vec3(2.2))*c,1.);}`, { a: { value: tt }, c: { value: V(1.5, 1.46, 1.38) } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  const last = pass(`uniform sampler2D a,g,s,w;uniform vec2 z,lo;vec3 cub(vec2 u){vec2 p=u*lo-.5,f=fract(p);p=floor(p)+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),m=w1+w2,q=(p+w2/m)/lo,p0=(p-1.)/lo,p3=(p+2.)/lo;vec3 c=texture2D(a,vec2(q.x,p0.y)).rgb*m.x*w0.y+texture2D(a,vec2(p0.x,q.y)).rgb*w0.x*m.y+texture2D(a,q).rgb*m.x*m.y+texture2D(a,vec2(p3.x,q.y)).rgb*w3.x*m.y+texture2D(a,vec2(q.x,p3.y)).rgb*m.x*w3.y;return max(c/(m.x*w0.y+w0.x*m.y+m.x*m.y+w3.x*m.y+m.x*w3.y),0.);}uniform float fx,f,ex,blk,flash,gl,cool,sk;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){vec2 d=u-.5;float r2=dot(d*vec2(1.,z.y/z.x*1.2),d*vec2(1.,z.y/z.x*1.2));vec2 o=d*min(r2,.5)*.008;vec3 c=cub(u);c.r=mix(c.r,texture2D(a,u+o).r,min(1.,r2*4.));c.b=mix(c.b,texture2D(a,u-o).b,min(1.,r2*4.));c+=pow(texture2D(w,u).rgb,vec3(2.2))*vec3(1.5,1.46,1.38);
     vec3 b=texture2D(g,u).rgb;c=c+b*gl+texture2D(s,u).rgb*vec3(.55,.72,1.2)*sk;c*=ex;{vec2 q=(u-vec2(fx,.42))*vec2(z.x/z.y,1.);c+=flash*vec3(1.,.74,.42)*(exp(-dot(q,q)*13.)*2.+.03);}c*=1.-(z.y>z.x?.45:.95)*r2;
     c=mix(c,c*vec3(.82,.95,1.22),cool);c=aces(c*.92);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.07);c=pow(max(c,0.),vec3(1./2.2));c+=vec3(.008,.011,.018)*(1.-l)*blk;
     vec2 q=floor(u*z/max(1.,z.y/1000.));float n=h(q+f*17.13)+h(q*1.7+f*9.7+31.)-1.;c+=n*.022*(1.-.55*l);c*=blk;c+=(h(u*z+f)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { a: { value: null }, g: { value: null }, s: { value: null }, w: { value: tt }, lo: { value: new T.Vector2(W, H) }, z: { value: new T.Vector2(OW, OH) }, fx: { value: .5 }, f: { value: 0 }, ex: { value: 1 }, blk: { value: 1 }, flash: { value: 0 }, gl: { value: .1 }, cool: { value: 0 }, sk: { value: .3 } });

  // ---- the words
  const F = '"Google Sans Flex"', S0 = tall ? OW / 1080 : OH / 804; await document.fonts.load(`300 40px ${F}`); await document.fonts.load(`600 40px ${F}`);
  function say(s, t, a, z, o = {}) { if (t < a || t > z) return; const i = so(a, a + (o.in || 1.1), t), q = 1 - sm(z - (o.out || .7), z, t), size = (o.size || 56) * S0 * (tall ? o.ts || 1.12 : 1), y = OH * (tall ? (o.ty || .84) : (o.y || .5)), cx = OW * (tall ? .5 : o.x || .70); x2.save(); x2.globalAlpha = i * q * (o.a || 1); x2.font = `${o.w || 400} ${size}px ${F}`; x2.textAlign = "center"; x2.textBaseline = "middle"; x2.fillStyle = o.c || "#fff"; if (i < 1) x2.filter = `blur(${((1 - i) * 7 * S0).toFixed(2)}px)`;
    const sp = (o.sp == null ? .035 : o.sp) * size * (1 + (o.open || .25) * (1 - i) + .06 * cl((t - a) / (z - a))); x2.letterSpacing = sp.toFixed(2) + "px"; const lines = o.t && (tall || !o.one) ? o.t : [].concat(s); lines.forEach((l, k) => x2.fillText(l, cx + sp / 2, y + (k - (lines.length - 1) / 2) * size * 1.32)); x2.restore(); }
  function type(t) { x2.clearRect(0, 0, OW, OH); x2.fillStyle = "#000"; x2.fillRect(0, 0, OW, OH);
say("This is you.", t, b(3.6), b(6.9), { size: 64 }); say("", t, b(8.2), b(11.3), { t: ["And every day,", "a little of you", "is taken."] });
    say("What if it all came home?", t, b(16.6), b(19.9), { x: .5, y: .83, ty: .74, size: 50, ts: 1.05, out: .25 });
    say("SecuRAX", t, M.brand, b(31.8), { size: 132, w: 600, sp: .015, x: .705, y: .44, ty: .82, ts: 1.2, open: .8, in: 1.6 }); say("", t, b(26), b(31.8), { t: ["A private AI.", "On your own machine."], size: 40, y: .64, ty: .895 });
    say("", t, b(33), b(35.8), { t: ["But what is", "it all for?"], size: 64 }); [["Your body.", 36], ["Your mind.", 38], ["Your people.", 40]].forEach(([s, k]) => say(s, t, b(k), b(k + (k === 40 ? 3.4 : 2)), { in: .7, out: .35, size: 72 }));
    say("One calm app.", t, b(45), b(48.6), { x: .5, y: .90, ty: .90, size: 48 }); say("One next step a day.", t, b(49), b(53), { x: .5, y: .90, ty: .90, size: 48 });
    say("Guiding Map", t, M.title, b(70), { size: 122, w: 300, x: .5, y: .27, ty: .24, ts: 1.12, sp: .03, open: 1.1, in: 2.2, out: 1.6 }); say("Your whole life. Kept yours.", t, b(62), b(70), { size: 40, x: .5, y: .43, ty: .325, in: 1.4, out: 1.6 }); say("securax.pages.dev", t, b(65), b(70), { size: 30, x: .5, y: .90, ty: .92, a: .9, out: 1.6 }); tt.needsUpdate = true; }

  // ---- the camera, shot by shot
  const P = V(), Q = V(); let plate = null, plateN = -1;
  const orbit = (a, y, d, ty, lens, focus) => { P.set(Math.sin(a) * d, y, Math.cos(a) * d); Q.set(0, ty, 0); return [lens, focus == null ? P.distanceTo(V(0, ty, 0)) : focus]; };
  function shoot(t) { let f, k, z = 1;
    if (t < M.drain) { k = sm(0, b(8), t); f = orbit(mix(-.55, -.12, k), mix(1.3, .62, k), mix(1.0, 4.9, sm(b(.6), b(6.6), t)), mix(1.27, .98, k), 34, null); z = mix(3.2, 1.1, k); }
    else if (t < M.hole) { k = sm(M.drain, M.hole + 1, t); f = orbit(mix(-.12, .16, k), mix(.60, .26, k), mix(4.9, 5.6, k), mix(.98, 2.35, k), mix(34, 44, k), 5.2); }
    else if (t < M.still) { k = (t - M.hole) / (M.still - M.hole); P.set(mix(-2.6, -1.2, k), mix(.7, .45, k), mix(13, 9.5, k)); Q.set(mix(1.2, 1.7, k), mix(6.2, 7.2, k), -10); f = [44, 12]; z = .7; }
    else if (t < M.home) { k = (t - M.still) / (M.home - M.still); f = orbit(mix(.5, .34, k), 1.34, mix(2.1, 1.55, k), 1.22, 32, null); z = 2.4; }
    else if (t < M.why) { k = (t - M.home) / (M.why - M.home); f = orbit(mix(-.5, .75, sm(0, 1, k)), mix(.34, 1.0, sm(0, 1, k)), mix(5.0, 6.3, so(0, .45, k)) - .7 * sm(.45, 1, k), mix(1.1, .98, k), 36, null); z = 1; }
    else if (t < M.app) { k = (t - M.why) / (M.app - M.why); f = orbit(mix(-.95, .62, sm(0, 1, k)), mix(1.35, .82, k), mix(5.3, 4.2, k), .93, 32, null); z = 1.5; }
    else { k = (t - M.app) / (M.dawn - M.app); P.set(mix(-2.6, 1.7, sm(0, 1, k)), mix(1.15, 1.0, k), mix(3.6, 4.5, k)); Q.set(mix(-1.15, .55, sm(0, 1, k)), .98, 0); f = [35, null]; f[1] = Math.abs(P.z - .25); z = 1.7; }
    if (tall) { const c = V().subVectors(P, Q); const far = t < M.app && t >= M.home ? 1.32 : t >= M.app ? 1.12 : 1.12; P.copy(Q).addScaledVector(c, far); f[1] = f[1] * far; f[0] *= 1.28; if (t >= M.app) f[0] *= 1.02; if (P.y < .2) P.y = .2; }
    const hh = t >= M.home && t < M.home + 1.2 ? .05 * Math.exp(-(t - M.home) * 3) : 0, shk = M.hits.reduce((s, h) => s + (t > h ? Math.exp(-(t - h) * 7) : 0), 0) * .012 + hh; P.x += .012 * wob(t, 1) + shk * Math.sin(t * 91); P.y += .010 * wob(t, 5) + shk * Math.sin(t * 77 + 2); Q.x += .008 * wob(t, 9); Q.y += .008 * wob(t, 13) + shk * .5 * Math.sin(t * 83);
    cam.position.copy(P); cam.up.set(.012 * wob(t * .6, 3), 1, 0); cam.fov = f[0]; cam.updateProjectionMatrix(); cam.lookAt(Q); U.uFocus.value = f[1]; U.uLens.value = z; return { focus: f[1], ap: t >= M.app ? .028 : t >= M.why ? .010 : 0 }; }

  // where he stands in the picture: on the left third when there are words beside him; higher on an upright screen, with the words below
  const side = t => { const k = t < M.still ? sm(b(1.6), b(5.4), t) * (1 - sm(b(11.4), M.hole, t)) : t < M.home ? 0 : t < M.app ? sm(b(20.6), M.brand, t) : 0; return tall ? [0, t >= M.app ? -.04 : t < M.hole ? -.07 * k : t < M.home ? 0 : -.07 * k] : [-.20 * k, t >= M.app ? -.055 : 0]; };

  // ---- the state of everything at one time
  function stage(t) { U.uT.value = t; const B0 = (t / BEAT) % 1, beat = Math.exp(-B0 * 4.4) * sm(0, .13, B0) * 1.15 + .5 * Math.exp(-Math.abs(B0 - .32) * 16), app = t >= M.app;
    PU.uGather.value = sm(M.gather, b(6.2), t); PU.uDrain.value = t < M.dome + .4 ? cl((t - M.drain) / (b(17) - M.drain), 0, 1.6) * 1.45 - .02 : -1; PU.uKeep.value = .012; PU.uBack.value = (t - M.home + .1) / (M.dome - M.home + .02); PU.uBeat.value = beat * (t < M.still ? .5 : t < M.home ? .9 : .45);
    const flesh = sm(M.flesh, M.flesh + b(3), t); solid.value = flesh; skin.visible = flesh > 0 && !app; PU.uFade.value = (1 - .97 * sm(.25, .95, flesh)); PU.uGain.value = mix(1, .16, sm(M.still - .4, M.still, t) * (1 - sm(M.home, M.home + .5, t))) * (1 + 1.3 * Math.exp(-Math.max(0, t - M.dome) * 1.4) * sm(M.home + .6, M.dome, t)); body.visible = !app; KU.uGather.value = sm(b(39.2), b(41.4), t); KU.uFade.value = sm(b(39.2), b(40.2), t); kin.forEach(q => { q.visible = !app && t > b(39.2); });
    // he rises out of a deep squat and goes down again, slowly: the first thing the living body does is move
    const mv = 3 * (.5 - .5 * Math.cos(cl((t - b(35.6)) / (b(40.6) - b(35.6))) * Math.PI * 2)); if (!app && pose(cl(mv, 0, 5.99))) sit();
    EU.uG.value = (t < M.home ? sm(0, .9, t) * (.6 + (t < b(3) ? .3 : .6) * beat) * mix(1, .55, sm(b(3), b(6), t)) * mix(1, 1.15, sm(M.still - .5, M.still, t)) : .35 * Math.exp(-(t - M.home))) * (app ? 0 : 1); ember.scale.setScalar(t < M.still ? 1.5 : 1.15);
    const hv = sm(M.drain + .6, M.hole, t) * (1 - sm(M.still - .02, M.still, t)); HU.uGain.value = hv; hole.visible = hv > 0;
    DU.uGrow.value = sm(M.dome - .1, M.brand, t); DU.uGain.value = (t > M.dome - .1 ? 1 : 0) * (1 + 1.4 * Math.exp(-Math.abs(t - M.brand) * 3)) * (1 - sm(M.why - .2, M.why + 1.6, t)); dome.visible = DU.uGain.value > .002; darts.visible = t > b(27) && t < b(34);
    FU.uS.value = t - (t < M.brand ? M.dome : M.brand); FU.uGain.value = app ? 0 : (t < M.home ? .4 * PU.uGather.value * (1 - sm(M.drain, M.still, t)) : 1); wave.visible = !app;
    ring.forEach((q, i) => { q.u.uP.value = so(M.rings[i], M.rings[i] + 1.5, t); q.m.visible = !app && t > M.rings[i]; q.m.rotation.set(Math.PI / 2 + q.tilt * Math.cos(t * .5 + i), q.tilt * .8 * Math.sin(t * .4 + i), q.ph + t * .1); });
    key.intensity = 2.7; phones.visible = app; if (app) { const s = t - M.app; phone.forEach((p, i) => { const o = [[-1.55, .25], [-.42, -.5], [.62, .12], [1.72, -.75], [-2.9, -1.35]][i], e = so(-.2 + i * .22, 1.6 + i * .22, s); p.g.position.set(o[0], .92 + .03 * Math.sin(t * .8 + i * 1.7) - (1 - e) * .9, o[1] - (1 - e) * 2.4); p.g.rotation.set(.02 * Math.sin(t * .6 + i), mix(1.3, [.30, .12, -.14, -.3, .42][i] + .05 * Math.sin(t * .5 + i * 2), e), 0); p.s.material.uniforms.uG.value = .82 * so(.1 + i * .3, 1.0 + i * .3, s); }); }
    AU.uGain.value = t < M.home ? .25 * sm(0, 3, t) : app ? .5 : .55; AU.uCol.value.setRGB(...(hv > .5 ? [.4, .6, 1] : app ? [.6, .75, 1] : [1, .68, .4])); }

  async function dawn(t) { const n = Math.max(0, Math.min(249, Math.round((t - M.sun) * FPS + 90))); if (n !== plateN) { plate && plate.dispose(); plate = await tl.loadAsync(base + "film/plate/" + (tall ? "tall" : "wide") + "/" + String(n).padStart(3, "0") + ".png"); plate.colorSpace = T.NoColorSpace; plate.minFilter = T.LinearFilter; plate.generateMipmaps = false; plateN = n; } }

  async function draw(fr, K0) { const t = fr / FPS; type(t); r.setRenderTarget(acc[0]); r.setClearColor(0, 1); r.clear();
    const cuts = [0, M.hole, M.still, M.home, M.why, M.app, M.dawn, END], from = Math.max(...cuts.filter(c => c <= t + 1e-6)), till = Math.min(...cuts.filter(c => c > t + 1e-6)) - 1e-3;
    if (t < M.dawn) { const fast = t > M.home - .1 && t < M.home + 2 || t > M.hits[0] - .5 && t < M.why; const K = K0 || (t >= M.app ? 16 : t >= M.flesh ? 8 : fast ? 7 : 4);
      for (let i = 0; i < K; i++) { const s = cl(t + ((i + .5) / K - .5) * .5 / FPS, from, till); stage(s); const c = shoot(s); if (c.ap) { const a = i * 2.39996, q = Math.sqrt((i + .5) / K) * c.ap, dir = V().subVectors(Q, P).normalize(), rt0 = V().crossVectors(dir, V(0, 1, 0)).normalize(), u0 = V().crossVectors(rt0, dir), foc = V().copy(P).addScaledVector(dir, c.focus); cam.position.addScaledVector(rt0, Math.cos(a) * q).addScaledVector(u0, Math.sin(a) * q); cam.lookAt(foc); }
        // a little less than a pixel of play, so every edge is smooth
        const sh = side(s); cam.setViewOffset(W, H, ((i * .7549) % 1) - .5 - sh[0] * W, ((i * .5698) % 1) - .5 - sh[1] * H, W, H);
        floor.visible = false; world.scale.y = -1; hole.visible && (hole.visible = false); world.updateMatrixWorld(true); const wasD = dust.visible; dust.visible = false; if (i % 3 === 0) { r.setRenderTarget(mirror); r.setClearColor(0, 1); r.clear(); r.render(scene, cam); } world.scale.y = 1; world.updateMatrixWorld(true); dust.visible = wasD; hole.visible = HU.uGain.value > 0; floor.visible = true;
        r.setRenderTarget(shot); r.setClearColor(0, 1); r.clear(); r.render(scene, cam); add.uniforms.a.value = shot.texture; add.uniforms.k.value = 1 / K; run(add, acc[0]); }
      cam.clearViewOffset(); }
    else { await dawn(t); bg.uniforms.a.value = plate; bg.uniforms.k.value = 1; run(bg, acc[0]); }
    r.setRenderTarget(acc[1]); r.setClearColor(0, 1); r.clear(); add.uniforms.a.value = acc[0].texture; add.uniforms.k.value = 1; run(add, acc[1]); run(words, acc[1]);
    let src = acc[1]; for (let i = 0; i < L; i++) { const d = dn0[i]; down.uniforms.a.value = src.texture; down.uniforms.p.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; run(down, d); src = d; }
    let hi = dn0[L - 1]; for (let i = L - 2; i >= 0; i--) { upm.uniforms.a.value = hi.texture; upm.uniforms.c0.value = dn0[i].texture; upm.uniforms.p.value.set(1 / hi.width, 1 / hi.height); upm.uniforms.k.value = .92; run(upm, up0[i]); hi = up0[i]; }
    streak.uniforms.a.value = dn0[1].texture; streak.uniforms.first.value = 1; streak.uniforms.p.value = 1.5 / str[0].width; run(streak, str[0]); streak.uniforms.first.value = 0; streak.uniforms.a.value = str[0].texture; streak.uniforms.p.value = 9 / str[0].width; run(streak, str[1]);
    const u = last.uniforms, D = t >= M.dawn; u.a.value = acc[0].texture; u.g.value = hi.texture; u.s.value = str[1].texture; u.f.value = fr % 997; u.fx.value = .5 + side(t)[0]; u.gl.value = D ? .025 : t >= M.app ? .035 : .085; u.sk.value = D ? .10 : .24; u.cool.value = sm(M.drain, M.hole, t) * (1 - sm(M.home - .02, M.home, t)) * .8 + (t >= M.app && !D ? .25 : 0);
    u.ex.value = D ? 1 : 1.05; u.flash.value = (t > M.dome - .04 ? .22 * Math.exp(-Math.max(0, t - M.dome) * 5) : 0) + (t > M.brand ? .34 * Math.exp(-(t - M.brand) * 5) : 0);
    const cut = [M.still, M.home], bl = sm(0, .7, t) * (1 - sm(b(69.4), b(71.4), t)) * (1 - sm(M.app - .45, M.app - .02, t) * (1 - sm(M.app, M.app + .8, t))) * (1 - sm(M.dawn - .9, M.dawn - .04, t) * (1 - sm(M.dawn, M.dawn + 1.2, t))) * (1 - sm(M.still - .35, M.still - .03, t) * (1 - sm(M.still, M.still + .9, t))) * (1 - .9 * sm(M.home - .5, M.home - .1, t) * (1 - sm(M.home - .02, M.home + .1, t))); u.blk.value = bl; r.setRenderTarget(null); run(last, null); }
  return { draw, gl: r.getContext(), frames: Math.round(END * FPS) };
}
window.FILM = { make, FPS, END };
