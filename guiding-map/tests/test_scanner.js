// test_scanner (owner, 2026-12-29: "document scanner like Adobe scan ... best in a class ... without bloating the life OS app"): the page is found in hard
// pictures, a shadow goes and the letters stay, the page can reach no other address, only it may ask for the camera, and the app carries none of it.
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(root, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// a made-up photo: a page with lines of writing, turned and leaning, on a table; paper and table as bright as asked
function photo(q, table, paper, dark) {
  const W = 480, H = 640, d = new Uint8ClampedArray(W * H * 4), side = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = [0, 1, 2, 3].map(i => side(q[i], q[(i + 1) % 4], x, y) / L(q[i], q[(i + 1) % 4])), inn = Math.min(...s), k = (y * W + x) * 4; let c = table.map(v => v + (rnd() - 0.5) * 14 - (inn < 0 && inn > -7 ? 26 : 0));
    if (inn >= 0) { const u = s[3] / (s[3] + s[1]), v = s[0] / (s[0] + s[2]), ink = u > 0.08 && u < 0.92 && v > 0.06 && v < 0.94 && (v * 34 % 1) < 0.42 && Math.sin(u * 60 + Math.floor(v * 34) * 9) > -0.6; c = ink ? [60, 60, 66] : paper; }
    const sh = dark && x + y * 0.5 > 330 ? 0.45 : 1; for (let e = 0; e < 3; e++) d[k + e] = c[e] * sh; d[k + 3] = 255;
  } return { width: W, height: H, data: d };
}
(async () => {
  globalThis.ImageData = globalThis.ImageData || class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  // just enough of a canvas for the finder to make the picture small in: each dot the average of what it covers
  globalThis.document = { createElement: () => { const c = { width: 1, height: 1 }, x = { clearRect() {}, putImageData(i) { c.px = i; }, drawImage(s) { const i = s.px, W = c.width, H = c.height, o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) for (let e = 0; e < 4; e++) { let a = 0, n = 0; for (let v = Math.floor(y * i.height / H); v < Math.max(Math.floor(y * i.height / H) + 1, (y + 1) * i.height / H); v++) for (let u = Math.floor(q * i.width / W); u < Math.max(Math.floor(q * i.width / W) + 1, (q + 1) * i.width / W); u++) { a += i.data[(v * i.width + u) * 4 + e]; n++; } o[(y * W + q) * 4 + e] = a / n; } c.px = { width: W, height: H, data: o }; }, getImageData: () => c.px }; c.getContext = () => x; return c; } };
  const S = await import("../scan/scanic.js"), bytes = new Uint8Array(fs.readFileSync(path.join(root, "scan/doccornernet_lean.bin"))), K = ["topLeft", "topRight", "bottomRight", "bottomLeft"];
  const Q = [[[90, 90], [380, 110], [400, 520], [70, 540]], [[150, 70], [420, 160], [310, 560], [60, 450]], [[60, 190], [330, 80], [430, 440], [170, 570]]], T = [["a wooden table", [130, 90, 60], [246, 247, 248]], ["half in shadow", [70, 75, 80], [240, 242, 245], true], ["a white table", [222, 226, 230], [250, 250, 250]]];
  for (const [n, table, paper, dark] of T) { let worst = 0; for (const q of Q) { const p = photo(q, table, paper, dark), r = await S.scanDocument(new ImageData(p.data, p.width, p.height), { detector: "ml", ml: { modelBytes: bytes, numThreads: 1 } }); worst = Math.max(worst, r && r.corners ? Math.max(...K.map((k, i) => Math.hypot(r.corners[k].x - q[i][0], r.corners[k].y - q[i][1]))) / 640 : 9); } ok("the page is found on " + n, worst < 0.04, worst); }
  const js = rd("scan/scan.js"), clean = new Function("return " + js.slice(js.indexOf("function clean("), js.indexOf("const turned =")).trim())();
  const p = photo([[-9, -9], [489, -9], [489, 649], [-9, 649]], [0, 0, 0], [235, 232, 225], true), was = p.data.slice(), run = look => { const o = { width: 480, height: 640, data: was.slice() }; clean({ width: 480, height: 640, getContext: () => ({ getImageData: () => o, putImageData() {} }) }, look); return o.data; };
  const split = d => { const paper = [], ink = []; for (let i = 0; i < was.length; i += 4) { const x = i / 4 % 480, y = Math.floor(i / 4 / 480), near = Math.abs(x + y * 0.5 - 330) < 6, k = x + y * 0.5 > 330 ? 0.45 : 1, l = was[i] / k; if (near) continue; if (l > 220) paper.push(d[i]); else if (l < 80) ink.push(d[i]); } const s = a => a.sort((x, y) => x - y); return [s(paper), s(ink)]; };
  for (const look of ["clean", "ink"]) { const [a, b] = split(run(look)); ok(look + ": the paper is white in the shadow too", a[Math.floor(a.length * 0.03)] > 235, a[Math.floor(a.length * 0.03)]); ok(look + ": the letters stay dark", b[Math.floor(b.length * 0.97)] < 110, b[Math.floor(b.length * 0.97)]); }
  ok("as it is: not a dot is changed", Buffer.compare(Buffer.from(run("asis")), Buffer.from(was)) === 0);
  const whole = new Function("return " + js.slice(js.indexOf("const whole = ") + 14, js.indexOf(";\n", js.indexOf("const whole = "))))(), pic = q => ({ width: q.width, height: q.height, getContext: () => ({ getImageData: () => q }) });
  const shot = photo([[-9, -9], [489, -9], [489, 649], [-9, 649]], [0, 0, 0], [250, 250, 250], false); ok("a screenshot or a downloaded card is kept whole", whole(pic(shot)) === true);
  for (const [n, table, paper, dark] of T) ok("a photo is still straightened: " + n, whole(pic(photo(Q[0], table, paper, dark))) === false);
  const safe = new Function("title", "return (" + js.slice(js.indexOf("fileName = ") + 11, js.indexOf(";\n", js.indexOf("fileName = "))) + ")()"); ok("a name cannot leave the downloads", safe(() => "../../a<b>:c") === ".. .. a b c.pdf", safe(() => "../../a<b>:c"));
  // no other address, one page with the camera, and the app stays light
  ok("the page and its files name no other site", !/https?:\/\//.test(js + rd("scan.html").replace(/xmlns="[^"]*"/g, "")) && /modelUrl: new URL\("doccornernet_lean\.bin"/.test(js));
  for (const [f, h] of [["guiding-map.conf", fs.readFileSync(path.join(root, "../local/compose/guiding-map.conf"), "utf8")], ["_headers", fs.readFileSync(path.join(root, "../website/_headers"), "utf8")]]) {
    const at = h.slice(h.search(/scan(\.html)?( \{)?\n/)), one = at.slice(0, at.search(/portal|3D athlete/)); ok(f + ": it may use the camera and reach only its own address", /camera=\(self\)/.test(one) && /default-src 'none'/.test(one) && /connect-src 'self';/.test(one), one.slice(0, 200)); const rest = h.replace(one, "").replace(/\/presence\.html "camera=\(self\)[^\n]*|\/app\/presence(\.html)?\n  ! Permissions-Policy\n  Permissions-Policy: camera=\(self\)/g, "");   // and the interview's Mirror (owner 2027-01-01, threat model interview-mirror)
    ok(f + ": no other page may use the camera", rest.indexOf("camera=(self)") < 0 && /camera=\(\)/.test(rest));
  }
  const app = rd("ops.js"); ok("the app only links to it", /href="scan\.html"/.test(app) && !/scanic|doccornernet/.test(app) && !/scanic|scan\/scan\.js/.test(rd("index.html").slice(0, 200000)));
  ok("the camera is let go when the page is put away", /visibilitychange.*stop\(\)/.test(js)); ok("words are read only when the app's own worker answers", /\$\("read"\)\.hidden = !\(navigator\.serviceWorker && navigator\.serviceWorker\.controller\)/.test(js));
  console.log("test_scanner: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
