/* SXFilm: the studio's picture engine. One world of light: the same few thousand points become a galaxy, a house, a gate, three rings
   and a sunrise, so a film is one moving thing and not a row of clips. No library and no network; plain WebGL, about 9 KB.

     var film = SXFilm(canvas, { scenes: [{ shape: "galaxy", secs: 8.6, tint: [.1,.2,.5], glow: .4, turn: .1 }, ...], hits: [[time, strength], ...],
                                  dark: [[from, to, depth], ...] });
     film.draw(seconds)      the picture at that moment, a pure function of time: the page, a seek and the video export all agree
     film.ease()             a slow phone: a lighter picture from now on, the same film
     film.at(x, y, z)        where a point of the world is on the screen now, in CSS pixels
   film is null where WebGL is missing: the page keeps its still sky and its words. */
(function () {
  "use strict";
  var TAU = Math.PI * 2, GOLD = [1, .72, .38], WARM = [1, .5, .28], BLUE = [.42, .66, 1], MINT = [.34, .86, .68], ICE = [.8, .9, 1], CORAL = [1, .46, .3];
  // how a point lives: 0 rests, 1 circles, 2 leaves home, 3 arrives at its moment, 4 goes at its moment, 5 passes the gate, 6 is water, 8 bursts out, 9 strikes the shield
  // the person: head, trunk, hips, arms, legs, each from one point to another with two widths
  var BODY = [[0, .66, 0, 0, .66, 0, .115, .115], [0, .5, 0, 0, .1, 0, .13, .125], [0, .44, 0, 0, .3, 0, .2, .17], [0, .1, 0, 0, -.16, 0, .125, .15], [-.2, .42, 0, -.33, .06, .03, .062, .05], [.2, .42, 0, .33, .06, .03, .062, .05],
    [-.33, .06, .03, -.4, -.26, .1, .05, .032], [.33, .06, .03, .4, -.26, .1, .05, .032], [-.09, -.12, 0, -.14, -.52, .02, .1, .065], [.09, -.12, 0, .14, -.52, .02, .1, .065], [-.14, -.52, .02, -.17, -.93, 0, .066, .04], [.14, -.52, .02, .17, -.93, 0, .066, .04], [0, .56, 0, 0, .46, 0, .05, .07]];
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function gauss(r) { return (r() + r() + r() + r() - 2) * .7; }
  function mixc(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }

  // each shape: (index, count, random, scene) -> [x, y, z, red, green, blue, size, kind, phase, start, extra]
  var SHAPES = {
    galaxy: function (i, n, r) {
      if (i % 9 === 0) return star(r);
      var arm = i % 3, u = Math.pow(r(), .62), a = arm * TAU / 3 + u * 5.2 + gauss(r) * .32, d = .06 + u * 1.25, c = mixc(GOLD, BLUE, Math.min(1, u * 1.25));
      return [Math.cos(a) * d, gauss(r) * .11 * (1.15 - u), Math.sin(a) * d, c[0], c[1], c[2], .5 + r() * .9, 1, r(), 0, .16 - u * .08];
    },
    home: function (i, n, r, s) {
      var u = i / n, k, e, w, t = s.mark || 5;
      if (u < .07) return star(r);
      if (u < .30) {                                                              // the house, drawn on its edges
        var P = [[-.42, -.5], [-.42, .06], [0, .42], [.42, .06], [.42, -.5]], z = r() < .5 ? -.3 : .3; e = Math.floor(r() * 6); k = r();
        if (e < 4) return [P[e][0] + (P[e + 1][0] - P[e][0]) * k, P[e][1] + (P[e + 1][1] - P[e][1]) * k, z, .95, .97, 1, .62, 0, r(), 0, 0];
        w = P[Math.floor(r() * 5)]; return [w[0], w[1], -.3 + .6 * k, .8, .88, 1, .5, 0, r(), 0, 0];
      }
      if (u < .37) return [-.11 + r() * .22, -.5 + r() * .34, .3, 1, .74, .4, 1, 0, r(), 0, 0];                   // the lit door
      if (u < .52) return [(r() - .5) * .5, -.3 + r() * .4, (r() - .5) * .4, WARM[0], WARM[1], WARM[2], 1.1, 2, r(), t, 0];   // what leaves
      if (u < .66) { k = r() * TAU; e = Math.sqrt(r()); w = [[-.2, 0, .2], [.05, .1, .27], [.28, -.02, .19]][i % 3];
        return [.62 + w[0] + Math.cos(k) * e * w[2], .98 + w[1] + Math.sin(k) * e * w[2] * .8, gauss(r) * .12, .55, .64, .8, .8, 4, r(), t, 0]; }   // the far cloud
      k = r() * TAU; e = Math.acos(r()); w = .92;                                                                  // the dome that closes over it
      return [Math.sin(e) * Math.cos(k) * w, -.5 + Math.cos(e) * w * 1.18, Math.sin(e) * Math.sin(k) * w, GOLD[0], GOLD[1], GOLD[2], .62, 3, r(), t - .3 + Math.cos(e) * 1.2, .5];
    },
    estate: function (i, n, r, s) {
      var u = i / n, a = Math.acos(2 * r() - 1), b = r() * TAU, k, o, c;
      if (u < .1) return star(r);
      if (u < .34) { k = .24 + gauss(r) * .012; return [Math.sin(a) * Math.cos(b) * k, Math.cos(a) * k, Math.sin(a) * Math.sin(b) * k, GOLD[0], GOLD[1], GOLD[2], .8, 0, r(), 0, 0]; }
      if (u < .44) { b = r() * TAU; k = .34 + r() * .03; return [Math.cos(b) * k, gauss(r) * .02, Math.sin(b) * k, 1, .85, .6, .5, 1, r(), 0, .9]; }
      o = i % 6; c = SXFilm.around(o, 6, .82); k = s.marks ? s.marks[o] : 1 + o;
      if (u < .62) { a = r(); return [c[0] * a, c[1] * a, c[2] * a, .5, .7, 1, .42, 3, r(), k - .5 + a * .5, .3]; }
      b = r() * TAU; a = Math.acos(2 * r() - 1); a = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      return [c[0] + a[0] * .13, c[1] + a[1] * .13, c[2] + a[2] * .13, BLUE[0], BLUE[1], BLUE[2], .7, 3, r(), k, .4];
    },
    gate: function (i, n, r) {
      var u = i / n, a = r() * TAU, k;
      if (u < .08) return star(r);
      if (u < .34) { k = .56 + gauss(r) * .02; return [gauss(r) * .02, Math.sin(a) * k, Math.cos(a) * k, ICE[0], ICE[1], ICE[2], .95, 0, r(), 0, 0]; }
      if (u < .46) { k = Math.sqrt(r()) * .54; k = Math.round(k * 9) / 9; return [0, Math.sin(a) * k, Math.cos(a) * k, .4, .7, 1, .34, 0, r(), 0, 0]; }
      k = Math.sqrt(r()) * .5; return [0, Math.sin(a) * k, Math.cos(a) * k, 1, .42, .28, 1.2, 5, r(), 0, r() < .22 ? 1 : 0];
    },
    rings: function (i, n, r, s) {
      if (i % 11 === 0) return star(r);
      var o = i % 3, a = r(), q = r() * TAU, R = [.92, .7, .48][o], k = .06 * Math.sqrt(r()), c = [CORAL, MINT, BLUE][o], th = Math.PI / 2 - a * TAU;
      return [Math.cos(th) * (R + Math.cos(q) * k), Math.sin(th) * (R + Math.cos(q) * k), Math.sin(q) * k, c[0] * 1.15, c[1] * 1.15, c[2] * 1.15, .95, 3, r(), (s.marks ? s.marks[o] : 1 + o) + a * 1.5, .5];
    },
    // a person of light under a dome, and a ray that strikes it at each mark: gold where it lands
    shield: function (i, n, r, s) {
      var u = i / n, a = r() * TAU, k, o, c, h, M = s.marks || [1, 2, 3];
      if (u < .07) return star(r);
      if (u < .17) return water(r);
      if (u < .46) {
        o = Math.floor(r() * 40); c = o < 4 ? BODY[0] : BODY[1 + o % 12]; h = r(); k = c[6] + (c[7] - c[6]) * h;                // along a limb, then round it
        var b = o < 4 ? Math.acos(2 * r() - 1) : 0, q = o < 4 ? k * Math.sin(b) : k; if (o < 4) h = 0;
        k = mixc(ICE, GOLD, .35 + .5 * r());
        return [c[0] + (c[3] - c[0]) * h + Math.cos(a) * q, c[1] + (c[4] - c[1]) * h + (o < 4 ? .115 * Math.cos(b) * 1.15 : 0), c[2] + (c[5] - c[2]) * h + Math.sin(a) * q * .7, k[0], k[1], k[2], .9, 0, r(), 0, 0];
      }
      if (u < .48) return [gauss(r) * .035 + .02, .12 + gauss(r) * .04, .13, 1, .7, .36, 1.7, 0, r(), 0, 0];                   // the heart
      if (u < .74) {                                                                                                            // the dome, on its own lines
        h = r(); if (i % 2) h = Math.round(h * 9) / 9; else a = Math.round(a / TAU * 28) / 28 * TAU; h *= 1.52; c = mixc(GOLD, ICE, h * .4);
        return [Math.sin(h) * Math.cos(a) * 1.2, -.98 + Math.cos(h) * 2.05, Math.sin(h) * Math.sin(a) * 1.2, c[0], c[1], c[2], .78, 3, r(), .15 + h * .5, .4];
      }
      o = i % M.length; a = [2.5, .7, 1.75, .35, 2.8, 1.2, 2.1, .95, 2.65, .5, 1.45, 1.9][o % 12]; k = .3 - .55 * ((o * 7) % 5) / 4; h = Math.cos(k);      // one ray
      return [Math.cos(a) * h * 1.2, -.98 + Math.sin(a) * h * 2.05, -Math.sin(k) * 1.2, CORAL[0], CORAL[1], CORAL[2], 1.05, 9, r(), M[o], 0];
    },
    halo: function (i, n, r) {
      if (i % 12 === 0) return star(r);
      if (i % 2) return water(r);
      var a = r() * TAU, k = .86 + gauss(r) * .13, c = mixc(GOLD, BLUE, r());
      return [Math.cos(a) * k, gauss(r) * .9, Math.sin(a) * k, c[0], c[1], c[2], .4 + r() * .8, 1, r(), 0, .22 + r() * .2];
    },
    water: function (i, n, r) {
      if (i % 9 === 0) return star(r);
      if (i % 4) return water(r);
      var a = r() * TAU, k = .62 + gauss(r) * .01 + (i % 3) * .16; return [Math.cos(a) * k, -.93, Math.sin(a) * k, GOLD[0], GOLD[1], GOLD[2], .6, 1, r(), 0, .3];
    },
    pillars: function (i, n, r, s) {
      if (i % 10 === 0) return star(r);
      if (i % 5 === 0) return water(r);
      var o = i % 4, h = r(), a = r() * TAU, k = .1 * Math.sqrt(r()), c = mixc(GOLD, ICE, h);
      return [(o - 1.5) * .54 + Math.cos(a) * k, -.95 + h * 2.1, Math.sin(a) * k - .5, c[0], c[1], c[2], 1.05 * (1.2 - h * .7), 3, r(), (s.marks ? s.marks[o] : o + 1) + h * .3, 1.2];
    },
    sunrise: function (i, n, r) {
      var u = i / n, a, k, c;
      if (u < .16) return star(r);
      if (u < .52) { a = gauss(r) * .62; k = 3 + Math.abs(gauss(r)) * -.05; c = mixc([1, .92, .74], BLUE, Math.min(1, Math.abs(a) * 1.9)); return [Math.sin(a) * k, -3.25 + Math.cos(a) * k, gauss(r) * .3, c[0], c[1], c[2], .62, 0, r(), 0, 0]; }
      if (u < .66) { a = r() * TAU; k = .15 * Math.sqrt(r()); return [Math.cos(a) * k, -.2 + Math.sin(a) * k, 0, 1, .86, .58, 1.5, 0, r(), 0, 0]; }
      a = Math.round(r() * 24) / 24 * Math.PI + gauss(r) * .012; k = .2 + Math.pow(r(), 1.7) * 1.7; c = mixc([1, .86, .56], WARM, k * .5);
      return [Math.cos(a) * k, -.2 + Math.sin(a) * k, 0, c[0], c[1], c[2], .75, 8, r(), 0, 0];
    }
  };
  function star(r) { var a = r() * TAU, k = 1.6 + r() * 3, c = mixc(ICE, GOLD, r() * .5); return [Math.cos(a) * k, (r() - .35) * 4.2, -1.2 - r() * 3, c[0], c[1], c[2], .35 + r() * r() * 1.1, 0, r(), 0, 0]; }
  function water(r) { var x = (r() - .5) * 4.6, z = 1.2 - r() * 4.4; return [Math.round(x * 16) / 16, -1, Math.round(z * 16) / 16, .34, .58, .95, .5, 6, r(), 0, 0]; }

  var VS = "attribute vec3 a,b,ca,cb;attribute vec4 ma,mb;attribute float e0,e1,e2;" +            // seed, size in a, size in b
    "uniform float ta,tb,k,H,hit,flip,D,lum;uniform vec2 asp,off,ra,rb;varying vec4 v;" +
    "mat2 R(float q){float c=cos(q),s=sin(q);return mat2(c,-s,s,c);}" +
    "vec4 live(vec3 p,vec4 m,float t,vec2 rot,inout vec3 c){float al=1.,n=m.x;" +
    "if(n<.5){p+=.007*sin(vec3(1.3,1.1,.9)*t+m.y*40.);al=.75+.25*sin(t*1.7+m.y*60.);}" +
    "else if(n<1.5)p.xz=R(t*m.w)*p.xz;" +
    "else if(n<2.5){float u=fract(t*.2+m.y);p+=vec3(.62,1.0,0.)*u*vec3(u,1.,1.)+vec3(0.,.16*sin(u*3.14),0.);al=smoothstep(0.,.12,u)*(1.-smoothstep(.82,1.,u));" +
      "float z=smoothstep(m.z,m.z+.7,t);float g=fract(m.y*413.7),o=fract(m.y*97.3);vec3 q=vec3(cos(t*(.35+g*.4)+m.y*6.28)*(.3+.46*g),-.42+.95*o*(1.-g*.45)+.03*sin(t+g*9.),sin(t*(.35+g*.4)+m.y*6.28)*(.3+.46*g));p=mix(p,q,z);al=mix(al,1.,z);c=mix(c,vec3(1.,.8,.5),z);}" +
    "else if(n<3.5){float z=smoothstep(m.z,m.z+.45,t),f=max(0.,1.-abs(t-m.z-.3)*1.6);al=z*(1.+f*2.2*m.w);p+=.005*sin(t*1.3+m.y*50.);}" +
    "else if(n<4.5)al=.8*(1.-smoothstep(m.z,m.z+.9,t));" +
    "else if(n<5.5){float u=fract(t*.17+m.y),x=mix(-1.7,1.7,u),w=1.+x*x*.35;p=vec3(x,p.y*w,p.z*w);al=smoothstep(0.,.1,u)*(1.-smoothstep(.88,1.,u));" +
      "if(m.w>.5&&x>-.04){p.x=-x*.8;p.yz*=1.+x*1.5;al*=1.-smoothstep(.1,1.,x);c=vec3(1.,.25,.2);}else c=mix(c,vec3(.36,.95,.62),smoothstep(-.03,.06,x));al*=1.+2.*exp(-x*x*90.);}" +
    "else if(n<6.5){float d=length(p.xz+vec2(0.,.3));p.y+=.045*sin(p.x*2.6+t*1.2)+.04*sin(p.z*3.1-t*.9)+.05*hit*sin(d*9.-t*7.)*exp(-d);al=.42*exp(-d*.42)*(1.+hit*1.4*exp(-d));}" +
    "else if(n>8.5){vec3 o=vec3(0.,-.98,0.),d=normalize(p-o);float f=(m.z-t)*3.6+m.y*1.1,g=max(0.,t-m.z-m.y*.3);vec3 j=vec3(sin(m.y*91.),cos(m.y*57.),sin(m.y*73.));j-=d*dot(j,d);" +
      "p+=d*max(0.,f)+j*(1.-exp(-g*2.2))*.5*fract(m.y*37.)-vec3(0.,.12*g*g,0.);al=f>0.?1.5*smoothstep(2.6,.6,f):2.2*exp(-g*2.4);c=mix(vec3(1.,.3,.2),vec3(1.,.8,.45),smoothstep(0.,.12,g));}" +
    "else{float z=1.-exp(-max(0.,t-m.y*.5)*1.1);p=vec3(p.x,p.y+.2,p.z)*z-vec3(0.,.2,0.);al=z*(.55+.45*sin(t*1.4+m.y*30.));}" +
    "if(n<5.5||n>6.5){if(p.z>-1.15){p.xz=R(rot.x)*p.xz;p.yz=R(rot.y)*p.yz;}}return vec4(p,al);}" +
    "void main(){vec3 e=vec3(e0,e1,e2);float s=e.x,z=clamp(k*1.7-s*.7,0.,1.);z=z*z*(3.-2.*z);vec3 A=ca,B=cb;vec4 p=live(a,ma,ta,ra,A),q=live(b,mb,tb,rb,B);" +
    "float f=sin(z*3.14159);vec3 w=mix(p.xyz,q.xyz,z);w+=f*.42*vec3(sin(s*91.+w.y*3.),cos(s*57.+w.x*3.),sin(s*73.+w.z*2.));w.xz=R(f*1.1)*w.xz;" +
    "if(flip>.5)w.y=-2.04-w.y;float d=D-w.z;vec3 col=mix(A,B,z);float sz=mix(e.y,e.z,z),al=mix(p.w,q.w,z)+f*.25;" +
    "float blur=clamp(abs(d-D)*.55,0.,3.)+flip*1.2;float big=step(.9,fract(s*7.13));sz*=1.+4.2*big;al*=1.-.86*big;float px=sz*H*.0115/max(d,.2)*D*.42*(1.+blur*.9);" +
    "gl_Position=vec4(w.xy*asp/max(d,.05)+off,0.,1.);if(d<.15)gl_Position=vec4(9.);gl_PointSize=clamp(px,1.5,110.);" +
    "v=vec4(col*(1.+hit*.55)*lum,al*.62/(1.+blur*blur*.8)*(flip>.5?.2*smoothstep(-2.2,-1.,w.y):1.)*smoothstep(.15,.7,d));}";
  var FS = "precision mediump float;varying vec4 v;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float g=exp(-d*5.)+.5*exp(-d*26.);gl_FragColor=vec4(v.rgb*v.a*g,1.);}";
  var BV = "attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}";
  var BF = "precision highp float;varying vec2 u;uniform vec3 tint;uniform float glow,t,ar,hx,hz,hit,lum;" +
    "float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
    "void main(){vec2 p=vec2(u.x*ar,u.y);float c=n(p*1.3+t*.03)*.55+n(p*2.7-t*.04)*.3+n(p*6.)*.15;float y=u.y-hz;p.x-=hx*ar;" +
    "vec3 k=vec3(.012,.018,.04)+tint*(.10+.24*c*c)*(1.-.5*abs(u.y));k+=tint*glow*(exp(-y*y*26.)*.5*exp(-p.x*p.x*.7)+exp(-dot(vec2(p.x,y)*vec2(1.,1.3),vec2(p.x,y)*vec2(1.,1.3))*2.6)*(.8+hit*.25));" +
    "k*=(1.-.32*dot(u,u)*.6)*lum;float m=max(k.r,max(k.g,k.b));if(m>.6)k*=(.6+.4*(1.-exp(-(m-.6)*1.6)))/m;k+=(h(gl_FragCoord.xy+fract(t))-.5)/200.;gl_FragColor=vec4(k,1.);}";

  function SXFilm(cv, o) {
    var gl = null; try { gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!o.keep }); } catch (e) {}
    if (!gl) return null;
    function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); return p; }
    var P, B; try { P = prog(VS, FS); B = prog(BV, BF); } catch (e) { if (window.console) console.warn("SXFilm", e.message); return null; }
    var S = o.scenes, fit = window.SXFit ? SXFit() : { quality: Math.min(innerWidth, innerHeight) < 700 ? 2 : 3 }, N = o.points || [0, 6000, 9000, 15000][fit.quality], starts = [], T = 0, u = {}, loc = {};
    S.forEach(function (s) { starts.push(T); T += s.secs; });
    function U(p, n) { var k = (p === P ? "p" : "b") + n; return k in u ? u[k] : (u[k] = gl.getUniformLocation(p, n)); }
    var made = {}, seeds = new Float32Array(N), q = rnd(11), i; for (i = 0; i < N; i++) seeds[i] = q();
    // one buffer a scene: position 3, colour 3, life 4, size 1. Made when first needed, kept after.
    function data(n) { if (made[n]) return made[n]; var r = rnd(n * 97 + 5), f = SHAPES[S[n].shape], d = new Float32Array(N * 11), i, x, j;
      for (i = 0; i < N; i++) { x = f(i, N, r, S[n]); j = i * 11; d[j] = x[0]; d[j + 1] = x[1]; d[j + 2] = x[2]; d[j + 3] = x[3]; d[j + 4] = x[4]; d[j + 5] = x[5]; d[j + 6] = x[7]; d[j + 7] = x[8]; d[j + 8] = x[9]; d[j + 9] = x[10]; d[j + 10] = x[6]; }
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return (made[n] = b); }
    var sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    function A(name, size, stride, off) { var l = name in loc ? loc[name] : (loc[name] = gl.getAttribLocation(P, name)); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
    var view = { D: 4, asp: [1, 1], off: [0, 0], w: 1, h: 1, rot: [0, 0] };
    // a wide short screen puts the picture beside the words, unless the scene is a centre piece (center: true), where the words sit below it
    function place(s, w, h) { var side = h < 560 && w > h && !s.center, low = h < 560 && w > h, tall = w < h * .85, room = side ? w * .46 : w, high = side ? h * .86 : low ? h * .6 : h * (tall ? .54 : .58); return [Math.min(room / 2.5, high / 2.35), side ? -.48 : 0, side ? 0 : tall ? .3 : .28]; }
    function lens(p, s, e) {
      var w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, dpr = eased ? 1 : o.dpr || Math.min(window.devicePixelRatio || 1, [0, 1.25, 2, 1.5][fit.quality]), W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var D = 4.2, A = place(p, w, h), Z = place(s, w, h), f = (A[0] + (Z[0] - A[0]) * e) * D;          // the picture keeps inside its share of the screen
      view = { D: D, asp: [2 * f / w, 2 * f / h], off: [A[1] + (Z[1] - A[1]) * e, A[2] + (Z[2] - A[2]) * e], w: w, h: h, H: H };
    }
    var eased = false;
    function hitAt(t) { var v = 0, H = o.hits || []; for (var i = 0; i < H.length; i++) { var d = t - H[i][0]; if (d >= 0 && d < 2) v = Math.max(v, H[i][1] * Math.exp(-d * 3.4)); } return v; }
    // the held breath: the light falls away just before the last arrival (scenes give dark: [[from, to, how deep], ...])
    function lumAt(t) { var v = 1, H = o.dark || []; for (var i = 0; i < H.length; i++) { var a = H[i][0], b = H[i][1]; if (t > a - .25 && t < b) v = Math.min(v, 1 - H[i][2] * Math.min(1, (t - a + .25) / .25)); } return v; }
    function rot(s, t, n) { return [(s.turn || 0) * t + (s.sway || 0) * Math.sin(t * .5) + (s.yaw || 0), (s.tilt || 0) + .03 * Math.sin(t * .4)]; }
    function draw(t) {
      var n = 0; while (n < S.length - 1 && t >= starts[n + 1]) n++;
      var s = S[n], p = S[Math.max(0, n - 1)], lt = t - starts[n], pt = n ? t - starts[n - 1] : lt, k = n ? Math.min(1, lt / (s.morph || 1.9)) : 1, e = k * k * (3 - 2 * k), hit = o.still ? 0 : hitAt(t), lum = o.still ? 1 : lumAt(t), i;
      lens(p, s, e); var ra = rot(p, pt), rb = rot(s, lt); view.rot = rb;
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(B); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      for (i = 0; i < 16; i++) gl.disableVertexAttribArray(i);
      var bl = gl.getAttribLocation(B, "p"); gl.enableVertexAttribArray(bl); gl.vertexAttribPointer(bl, 2, gl.FLOAT, false, 0, 0);
      var tint = mixc(p.tint, s.tint, e); gl.uniform3f(U(B, "tint"), tint[0], tint[1], tint[2]); gl.uniform1f(U(B, "glow"), p.glow + (s.glow - p.glow) * e); gl.uniform1f(U(B, "t"), t); gl.uniform1f(U(B, "ar"), view.w / view.h); gl.uniform1f(U(B, "hit"), hit); gl.uniform1f(U(B, "lum"), lum);
      gl.uniform1f(U(B, "hx"), view.off[0]); gl.uniform1f(U(B, "hz"), view.off[1] + (s.sun || 0) * view.asp[1] / view.D); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(bl);
      gl.useProgram(P); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, data(Math.max(0, n - 1))); A("a", 3, 11, 0); A("ca", 3, 11, 3); A("ma", 4, 11, 6); A("e1", 1, 11, 10);
      gl.bindBuffer(gl.ARRAY_BUFFER, data(n)); A("b", 3, 11, 0); A("cb", 3, 11, 3); A("mb", 4, 11, 6); A("e2", 1, 11, 10);
      gl.bindBuffer(gl.ARRAY_BUFFER, sb); A("e0", 1, 1, 0);
      var one = { ta: pt, tb: lt, k: k, H: view.asp[1] * view.H / 2 * Math.min(1, Math.pow(15000 / N, .22)), hit: hit, lum: lum * Math.min(1, Math.pow(15000 / N, .6)), D: view.D }; for (i in one) gl.uniform1f(U(P, i), one[i]);
      gl.uniform2fv(U(P, "asp"), view.asp); gl.uniform2fv(U(P, "off"), view.off); gl.uniform2fv(U(P, "ra"), ra); gl.uniform2fv(U(P, "rb"), rb);
      gl.uniform1f(U(P, "flip"), 0); gl.drawArrays(gl.POINTS, 0, N);
      if (s.floor !== false && !eased) { gl.uniform1f(U(P, "flip"), 1); gl.drawArrays(gl.POINTS, 0, Math.round(N * .6)); }
      if (n < S.length - 1 && lt > 3) data(n + 1);                                 // the next shape is ready before it is needed
      return n;
    }
    function at(x, y, z) { var c = Math.cos(view.rot[0]), s = Math.sin(view.rot[0]), a = c * x + s * z, b = -s * x + c * z, c2 = Math.cos(view.rot[1]), s2 = Math.sin(view.rot[1]), y2 = c2 * y + s2 * b, d = view.D - (-s2 * y + c2 * b); return [(a * view.asp[0] / d + view.off[0] + 1) / 2 * view.w, (1 - (y2 * view.asp[1] / d + view.off[1])) / 2 * view.h]; }
    return { draw: draw, at: at, ease: function () { eased = true; }, starts: starts, secs: T, points: N };
  }
  SXFilm.around = function (i, n, R) { var a = -Math.PI / 2 + i * TAU / n; return [Math.cos(a) * R, -Math.sin(a) * R * .92, Math.sin(a * 2) * .16]; };
  SXFilm.shapes = Object.keys(SHAPES);
  window.SXFilm = SXFilm;
})();
