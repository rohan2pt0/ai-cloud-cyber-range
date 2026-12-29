// The scanner (owner 2026-12-29: "document scanner like Adobe scan ... best in a class ... without bloating the life OS app"). Its own page: the app only links
// to it. Point, hold still, next page. Everything is done here: the corners by a 1.7 MB model (scanic, MIT) kept in this folder, the straightening, the
// shadows, the PDF (pdf-lib). Nothing is sent anywhere; the page's own rules (nginx, _headers) refuse any other address.
import { scanDocument, extractDocument, createCornerEditor } from "./scanic.js";
const $ = id => document.getElementById(id), ML = { detector: "ml", ml: { modelUrl: new URL("doccornernet_lean.bin", import.meta.url).href, numThreads: 1 } };
const K = ["topLeft", "topRight", "bottomRight", "bottomLeft"], LOOKS = [["clean", "Clean"], ["ink", "Black and white"], ["asis", "As it is"]], SIZES = [[0, "Best"], [1000, "1 MB"], [500, "500 KB"], [200, "200 KB"]];
const pages = []; let stream = null, live = false, busy = false, auto = true, at = 0, limit = 0, editor = null, saved = true;
const wait = ms => new Promise(r => setTimeout(r, ms)), canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const blobOf = (c, q = 0.9) => new Promise((yes, no) => c.toBlob(b => b ? yes(b) : no(new Error("picture")), "image/jpeg", q));
const imageOf = b => new Promise((yes, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); yes(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error("picture")); }; i.src = u; });
const small = (im, max) => { const w = im.naturalWidth || im.videoWidth || im.width, h = im.naturalHeight || im.videoHeight || im.height, k = Math.min(1, max / Math.max(w, h)), c = canvas(w * k, h * k), x = c.getContext("2d", { willReadFrequently: max < 1000 }); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); return c; };
const area = q => Math.abs(q.reduce((a, p, i) => { const n = q[(i + 1) % 4]; return a + p.x * n.y - n.x * p.y; }, 0)) / 2;

// ---- finding the page ----
async function corners(c) {   // the model first; the edge follower when the model is unsure; null when neither sees a page
  let r = await scanDocument(c, ML).catch(() => null);
  if (!(r && r.success && r.corners && r.score > 0.6)) { const e = await scanDocument(c, { minDetectionConfidence: 0.5 }).catch(() => null); if (e && e.success && e.corners) r = e; else r = null; }
  return r && area(K.map(k => r.corners[k])) > c.width * c.height * 0.06 ? r.corners : null;
}
async function closer(c, q) {   // a second look at the page alone, larger: the model sees 224 dots across, so nearer is sharper. Kept only when it agrees with the first
  const xs = K.map(k => q[k].x), ys = K.map(k => q[k].y), W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys), m = 0.09 * Math.max(W, H), x0 = Math.max(0, Math.min(...xs) - m), y0 = Math.max(0, Math.min(...ys) - m), w = Math.min(c.width, Math.max(...xs) + m) - x0, h = Math.min(c.height, Math.max(...ys) + m) - y0;
  if (w * h > c.width * c.height * 0.93) return q; const k = Math.min(1, 900 / Math.max(w, h)), o = canvas(w * k, h * k); o.getContext("2d").drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); const r = await scanDocument(o, ML).catch(() => null);
  if (!(r && r.success && r.corners && r.score > 0.6)) return q; const n = Object.fromEntries(K.map(e => [e, { x: r.corners[e].x / k + x0, y: r.corners[e].y / k + y0 }]));
  return K.every(e => Math.hypot(n[e].x - q[e].x, n[e].y - q[e].y) < 0.06 * Math.hypot(W, H)) ? n : q;
}
const scale = (q, k) => Object.fromEntries(K.map(n => [n, { x: q[n].x * k, y: q[n].y * k }]));

// ---- making it clean: the light on the paper is measured in small squares and divided out, so a shadow goes and the paper is white ----
function clean(c, look) {
  if (look === "asis") return c;
  const W = c.width, H = c.height, x = c.getContext("2d"), im = x.getImageData(0, 0, W, H), d = im.data, s = Math.max(8, Math.round(Math.max(W, H) / 170)), w = Math.ceil(W / s), h = Math.ceil(H / s);
  let g = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {   // each square's paper: the bright end of what is in it
    const hist = [new Uint16Array(64), new Uint16Array(64), new Uint16Array(64)]; let n = 0;
    for (let y = j * s; y < Math.min(H, j * s + s); y += 2) for (let q = i * s; q < Math.min(W, i * s + s); q += 2) { const k = (y * W + q) * 4; hist[0][d[k] >> 2]++; hist[1][d[k + 1] >> 2]++; hist[2][d[k + 2] >> 2]++; n++; }
    for (let e = 0; e < 3; e++) { let left = n * 0.12, b = 63; while (b > 0 && (left -= hist[e][b]) > 0) b--; g[(j * w + i) * 3 + e] = b * 4 + 2; }
  }
  const pass = (f, r) => {   // 1 the brightest around (over the letters), -1 the darkest (back to where a shadow's edge really is), 0 smooth
     const o = new Float32Array(g.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let e = 0; e < 3; e++) { let a = 0, n = 0; for (let v = Math.max(0, j - r); v <= Math.min(h - 1, j + r); v++) for (let u = Math.max(0, i - r); u <= Math.min(w - 1, i + r); u++) { const z = g[(v * w + u) * 3 + e]; a = !n ? z : f > 0 ? Math.max(a, z) : f < 0 ? Math.min(a, z) : a + z; n++; } o[(j * w + i) * 3 + e] = f ? a : a / n; } g = o; };
  pass(1, 3); pass(-1, 3); pass(0, 1);
  const bw = look === "ink";
  for (let y = 0; y < H; y++) {
    const fy = Math.min(h - 1.001, Math.max(0, y / s - 0.5)), j = fy | 0, ty = fy - j, a0 = j * w * 3, a1 = Math.min(h - 1, j + 1) * w * 3;
    for (let q = 0; q < W; q++) {
      const fx = Math.min(w - 1.001, Math.max(0, q / s - 0.5)), i = fx | 0, tx = fx - i, i1 = Math.min(w - 1, i + 1), k = (y * W + q) * 4; let v = [0, 0, 0];
      for (let e = 0; e < 3; e++) { const p = (g[a0 + i * 3 + e] * (1 - tx) + g[a0 + i1 * 3 + e] * tx) * (1 - ty) + (g[a1 + i * 3 + e] * (1 - tx) + g[a1 + i1 * 3 + e] * tx) * ty; v[e] = d[k + e] / Math.max(24, p); }
      if (bw) { const l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11, o = l > 0.86 ? 255 : l < 0.5 ? 0 : (l - 0.5) / 0.36 * 255; d[k] = d[k + 1] = d[k + 2] = o; }
      else for (let e = 0; e < 3; e++) { const t = v[e]; d[k + e] = t > 0.93 ? 255 : 255 * Math.pow(t / 0.93, 1.25); }
    }
  }
  x.putImageData(im, 0, 0); return c;
}
const turned = (c, r) => { if (!r) return c; const side = r % 2, o = canvas(side ? c.height : c.width, side ? c.width : c.height), x = o.getContext("2d"); x.translate(o.width / 2, o.height / 2); x.rotate(r * Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o; };
// Covered for good: solid black in the picture itself, before it is saved, shared or read, so nothing lies under it. Kept as parts of the page before it is turned.
const cover = (c, all) => { const x = c.getContext("2d"); x.fillStyle = "#000"; (all || []).forEach(b => x.fillRect(Math.floor(b.x * c.width), Math.floor(b.y * c.height), Math.ceil(b.w * c.width) + 1, Math.ceil(b.h * c.height) + 1)); return c; };
const unturn = (b, r) => r === 1 ? { x: b.y, y: 1 - b.x - b.w, w: b.h, h: b.w } : r === 2 ? { x: 1 - b.x - b.w, y: 1 - b.y - b.h, w: b.w, h: b.h } : r === 3 ? { x: 1 - b.y - b.h, y: b.x, w: b.h, h: b.w } : b;   // from the page as seen to the page before its turn
async function render(p) {
  const im = await imageOf(p.src); let c;
  if (p.corners) { const r = await extractDocument(im, p.corners, { output: "canvas" }); c = r && r.output; }
  c = small(c || im, 2600); clean(c, p.look); cover(c, p.cover); c = turned(c, p.turn); const b = await blobOf(c, 0.9); if (p.url) URL.revokeObjectURL(p.url); p.out = b; p.w = c.width; p.h = c.height; p.url = URL.createObjectURL(b); return p;
}
// A picture that is already a page (a screenshot, a downloaded card): its whole edge is one plain light colour, as no photo of a table is. It is kept whole.
const whole = c => { const W = c.width, H = c.height, d = c.getContext("2d").getImageData(0, 0, W, H).data, at = (x, y) => { const k = (y * W + x) * 4; return d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; }, e = []; for (let x = 0; x < W; x += 3) e.push(at(x, 1), at(x, H - 2)); for (let y = 0; y < H; y += 3) e.push(at(1, y), at(W - 2, y)); e.sort((p, q) => p - q); const n = e.length; return e[n >> 1] > 232 && e[Math.floor(n * 0.98)] - e[Math.floor(n * 0.02)] < 5; };
async function add(im) {   // a picture in, a finished page out
  const c = small(im, 4000), s = small(c, 900), f = whole(s) ? null : await corners(s), q = f && await closer(c, scale(f, c.width / s.width)), p = { src: await blobOf(c, 0.94), corners: q, found: !!q, look: q ? "clean" : "asis", turn: 0, cover: [] };
  await render(p); pages.push(p); saved = false; count(); return p;
}

// ---- the camera ----
const say = t => { if ($("say").textContent !== t) $("say").textContent = t; };
function count() { const p = pages[pages.length - 1]; $("done").disabled = !p; $("n").textContent = pages.length || ""; $("last").hidden = !p; if (p) $("last").src = p.url; }
async function start() {
  if (stream || !$("rev").hidden) return;
  try {
    if (!navigator.mediaDevices) throw 0;
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
    $("no").hidden = true; const v = $("v"); v.srcObject = stream; await v.play(); const t = stream.getVideoTracks()[0], can = t.getCapabilities ? t.getCapabilities() : {}; $("lamp").hidden = !can.torch; live = true; say("Hold it over the page"); look();
  } catch (e) { stop(); $("no").hidden = false; say(""); $("auto").hidden = true; if (e && e.name === "NotAllowedError") $("why").textContent = "The camera is switched off for this page. Take a photo of each page instead, or allow the camera in the browser’s site settings."; }
}
function stop() { live = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; $("v").srcObject = null; const o = $("o"); o.getContext("2d").clearRect(0, 0, o.width, o.height); $("lamp").setAttribute("aria-pressed", "false"); }
let still = 0, was = null, taken = null;
async function look() {   // where the page is, many times a second; still for a moment, and it is taken
  while (live) {
    const v = $("v"); if (busy || document.hidden || !v.videoWidth) { await wait(120); continue; }
    const c = small(v, 480), r = await scanDocument(c, ML).catch(() => null); if (!live) return; if (busy) continue;
    const q = r && r.success && r.score > 0.7 && r.corners ? K.map(k => ({ x: r.corners[k].x / c.width, y: r.corners[k].y / c.height })) : null, big = q ? area(q) : 0, inside = q && q.every(p => p.x > 0.005 && p.x < 0.995 && p.y > 0.005 && p.y < 0.995);
    const moved = q && was ? Math.max(...q.map((p, i) => Math.hypot(p.x - was[i].x, p.y - was[i].y))) : 1; draw(q && big > 0.06 ? q : null, v); was = q; const now = performance.now();
    if (!q || moved > 0.02) still = now;
    if (taken && (!q || Math.max(...q.map((p, i) => Math.hypot(p.x - taken[i].x, p.y - taken[i].y))) > 0.12)) taken = null;   // the page has been changed: ready for the next one
    if (!q || big <= 0.06) say(pages.length ? "Next page, or tap the picture to finish" : "Hold it over the page"); else if (taken) say("Got it. Next page, or tap the picture to finish"); else if (big < 0.16) say("Come closer"); else if (!inside) say("Show all four corners"); else if (!auto) say("Ready"); else { say("Hold still"); if (now - still > 850) { taken = q; await take(); } }
    await wait(70);
  }
}
function draw(q, v) {
  const o = $("o"), W = o.width = o.clientWidth, H = o.height = o.clientHeight, x = o.getContext("2d"); x.clearRect(0, 0, W, H); if (!q) return;
  const k = Math.min(W / v.videoWidth, H / v.videoHeight), dx = (W - v.videoWidth * k) / 2, dy = (H - v.videoHeight * k) / 2; x.beginPath(); q.forEach((p, i) => x[i ? "lineTo" : "moveTo"](p.x * v.videoWidth * k + dx, p.y * v.videoHeight * k + dy)); x.closePath(); x.fillStyle = "rgba(158,197,255,.22)"; x.strokeStyle = "#cfe1ff"; x.lineWidth = 3; x.lineJoin = "round"; x.fill(); x.stroke();
}
async function take() {
  if (busy || !stream) return; busy = true; $("blink").className = ""; void $("blink").offsetWidth; $("blink").className = "on"; if (navigator.vibrate) navigator.vibrate(20); say("One moment");
  try {
    const v = $("v"), t = stream.getVideoTracks()[0]; let im = null;
    if (window.ImageCapture && v.videoWidth < 2500) im = await Promise.race([new window.ImageCapture(t).takePhoto().then(imageOf), wait(3500)]).catch(() => null);   // the phone's own full-size photo, where it can
    await add(im || small(v, 4000));
  } catch (e) { say("That did not come out. Once more"); await wait(900); }
  busy = false;
}
async function photos(input) {
  const fs = [...input.files].slice(0, 40); input.value = ""; if (!fs.length) return; busy = true; let bad = 0;
  for (let i = 0; i < fs.length; i++) { say("Page " + (i + 1) + " of " + fs.length); try { await add(await imageOf(fs[i])); } catch (e) { bad++; } }
  busy = false; say(bad ? bad + (bad === 1 ? " picture" : " pictures") + " could not be opened here" : ""); if (pages.length) show("rev");
}

// ---- the pages ----
function show(id, back) {
  const order = ["cam", "rev", "edit"], now = order.find(k => !$(k).hidden), up = order.indexOf(now) - order.indexOf(id); if (now === id) return; if (editor) { editor.destroy(); editor = null; } hiding = null;
  ["cam", "rev", "edit"].forEach(k => { $(k).hidden = k !== id; }); if (!back && up > 0) { quiet = true; history.go(-up); } else if (!back) history.pushState({ s: id }, "");   // going back is going back: the phone's own Back then leads on up, never down again
  if (id === "cam") start(); else stop(); if (id === "rev") list(); if (id === "edit") one();
}
let quiet = false;
window.addEventListener("popstate", e => { if (quiet) { quiet = false; return; } const s = e.state && e.state.s || "cam"; show(s === "edit" && !pages[at] ? "rev" : s !== "cam" && !pages.length ? "cam" : s, true); });
window.addEventListener("beforeunload", e => { if (!saved) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("edit").hidden) show("rev"); else if (e.key === "Escape" && !$("rev").hidden) show("cam"); });
const chips = (el, rows, on, go) => { el.replaceChildren(...rows.map(([v, t]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t; b.setAttribute("aria-pressed", v === on); b.onclick = () => go(v); return b; })); };
function list() {
  const none = !pages.length; ["save", "share", "safe", "read", "bin"].forEach(k => { $(k).disabled = none; }); $("t").textContent = none ? "No pages yet" : pages.length === 1 ? "1 page" : pages.length + " pages"; $("out").textContent = ""; $("read").textContent = pages.length > 1 ? "Read page 1" : "Read the words";
  $("pages").replaceChildren(...pages.map((p, i) => { const b = document.createElement("button"), im = new Image(), n = document.createElement("b"); b.type = "button"; b.setAttribute("aria-label", "Page " + (i + 1) + ", open"); im.src = p.url; im.alt = ""; n.textContent = i + 1; b.append(im, n); b.onclick = () => { at = i; show("edit"); }; return b; }));
  chips($("size"), SIZES, limit, v => { limit = v; made = null; list(); }); warn();
}
function one() {
  const p = pages[at]; $("et").textContent = "Page " + (at + 1); const im = new Image(); im.src = p.url; im.alt = "Page " + (at + 1); $("stage").replaceChildren(im); $("up").hidden = !at; $("crop").textContent = "Move the corners"; $("ok").textContent = "Done"; $("look").hidden = $("turn").hidden = $("hide").hidden = false; $("crop").hidden = p.cover.length > 0; $("tip").textContent = ""; $("hide").textContent = p.cover.length ? "Covered: change" : "Cover a number";   // moving the corners would move what lies under a cover: take the covers off first
  chips($("look"), LOOKS, p.look, async v => { p.look = v; await redo(p); });
}
async function redo(p) { saved = false; made = null; $("edit").setAttribute("aria-busy", "true"); await render(p); $("edit").removeAttribute("aria-busy"); if (!$("edit").hidden) one(); }
async function crop() {
  const p = pages[at], im = await imageOf(p.src), host = document.createElement("div"); host.className = "host"; $("stage").replaceChildren(host); $("look").hidden = $("turn").hidden = $("up").hidden = $("hide").hidden = true; $("crop").textContent = "Whole picture"; $("ok").textContent = "Use these corners";
  editor = createCornerEditor({ container: host, image: im, corners: p.corners || undefined, toolbar: { enabled: false }, theme: { accent: "#9ec5ff" }, magnifier: { zoom: 2, size: 120 } });
}
// Cover what the reader does not need (an ID number, an account number): drag over it; tap a cover to take it off.
let hiding = null;
function hide() {
  const p = pages[at], box = document.createElement("div"), im = new Image(), st = $("stage"), k = Math.min((st.clientWidth - 32) / p.w, (st.clientHeight - 16) / p.h), turn = p.turn, back = (4 - turn) % 4;
  hiding = p.cover.map(b => unturn(b, back)); box.className = "hide"; box.style.width = p.w * k + "px"; box.style.height = p.h * k + "px"; im.src = p.url; im.alt = "Page " + (at + 1); im.draggable = false; st.replaceChildren(box);
  $("look").hidden = $("turn").hidden = $("up").hidden = $("crop").hidden = $("hide").hidden = true; $("ok").textContent = "Cover for good"; $("tip").textContent = "Drag over what nobody else needs, such as an ID or account number." + (/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? " On an Aadhaar card: the first eight digits and the square code." : "") + " Tap a cover to take it off."; const byHand = $("tip").textContent, mine = hiding;
  const paint = extra => box.replaceChildren(im, ...hiding.concat(extra || []).map((b, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "cov"; e.setAttribute("aria-label", "Cover " + (i + 1) + ": take it off"); e.style.cssText = `left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%`; if (!extra) e.onclick = () => { hiding.splice(i, 1); paint(); }; return e; }));
  const where = e => { const r = box.getBoundingClientRect(), f = v => Math.min(1, Math.max(0, v)); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; }; let from = null, now = null;
  box.onpointerdown = e => { if (e.target.className === "cov" || from) return; from = where(e); now = null; try { box.setPointerCapture(e.pointerId); } catch (x) { /* a finger that is already gone */ } };
  box.onpointermove = e => { if (!from) return; const [x, y] = where(e); now = { x: Math.min(x, from[0]), y: Math.min(y, from[1]), w: Math.abs(x - from[0]), h: Math.abs(y - from[1]) }; paint(now); };
  box.onpointerup = box.onpointercancel = () => { if (!from) return; if (now && now.w > 0.015 && now.h > 0.006) hiding.push(now); from = now = null; paint(); }; paint();
  $("tip").textContent = "Looking for card and ID numbers. " + byHand;
  seek(p).then(found => { if (hiding !== mine) return; const more = (found || []).filter(b => !mine.some(o => over(o, b))); mine.push(...more); if (!from) paint(); $("tip").textContent = more.length ? "Found and covered for you. Check that nothing is missed" + (window.BarcodeDetector ? "" : ", the square code too") + ", then Cover for good. Drag to add one, tap one to take it off." : byHand; rest(); });
}
async function useCovers() { const p = pages[at]; p.cover = hiding.map(b => unturn(b, p.turn)); hiding = null; await redo(p); $("tip").textContent = p.cover.length ? "Covered. It is gone from the PDF, not only hidden." : ""; }
async function useCorners(whole) { const p = pages[at]; p.corners = whole ? null : editor.getCorners(); editor.destroy(); editor = null; await redo(p); }

// It looks for the numbers itself (owner 2026-12-29, queue share-safely-everywhere): the app's own reader, on this device. It only proposes; the person covers.
// words: [{ t, x, y, w, h }], one line at a time, as parts of the picture. An ID in 4-4-4 keeps its last four, a long card or ID number that adds up keeps its last four.
const numbers = lines => {
  const D = "0123456789 1234067895 2340178956 3401289567 4012395678 5987604321 6598710432 7659821043 8765932104 9876543210".split(" "), T = "0123456789 1576283094 5803796142 8916043527 9453126870 4286573901 2793806415 7046913258".split(" ");
  const verhoeff = n => { let c = 0; [...n].reverse().forEach((d, i) => { c = +D[c][+T[i % 8][+d]]; }); return c === 0; }, luhn = n => [...n].reverse().reduce((a, d, i) => a + (i % 2 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : +d), 0) % 10 === 0;
  const out = [], put = (run, hide) => {   // cover the first so many digits of a run of words, with a little air around them
    let left = hide; for (const w of run) { if (left <= 0) break; const n = Math.min(1, left / w.t.length), a = w.h * 0.22; out.push({ x: Math.max(0, w.x - a), y: Math.max(0, w.y - a), w: w.w * n + (n < 1 ? a : a * 2), h: w.h + a * 2 }); left -= w.t.length; } };
  for (const line of lines) {
    const w = line.map(e => ({ ...e, t: e.t.replace(/^[^0-9A-Za-z]+|[^0-9A-Za-z]+$/g, "") })); let i = 0;
    while (i < w.length) {
      let j = i; while (j < w.length && /^\d+$/.test(w[j].t) && (j === i || w[j].x - w[j - 1].x - w[j - 1].w < w[j].h * 2.5)) j++;
      const run = w.slice(i, j), n = run.map(e => e.t).join(""), four = run.length && run.every(e => e.t.length === 4);
      if (n.length === 12 && /^[2-9]/.test(n) && (four || verhoeff(n))) put(run, 8);
      else if (n.length === 16 && (four || luhn(n) || verhoeff(n)) || n.length >= 13 && n.length <= 19 && run.every(e => e.t.length > 2) && luhn(n)) put(run, n.length - 4);
      i = Math.max(j, i + 1);
    }
  }
  return out;
};
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
let reader = null, turnOf = Promise.resolve();
const ocr = f => new URL("../ocr/" + f, import.meta.url).href;
async function words(b) {
  if (!window.Tesseract) await new Promise((yes, no) => { const s = document.createElement("script"); s.src = ocr("tesseract.min.js"); s.onload = yes; s.onerror = () => { s.remove(); no(new Error("absent")); }; document.head.appendChild(s); });
  reader = reader || window.Tesseract.createWorker("eng", 1, { workerPath: ocr("worker.min.js"), corePath: ocr("tesseract-core-simd-lstm.wasm.js"), langPath: ocr("").replace(/\/$/, "") }).then(async w => { await w.setParameters({ tessedit_pageseg_mode: "11" }); return w; });
  const w = await reader.catch(e => { reader = null; throw e; }), c = small(await imageOf(b), 2000), d = (await w.recognize(c, {}, { blocks: true })).data, lines = [];
  (d.blocks || []).forEach(k => k.paragraphs.forEach(q => q.lines.forEach(l => lines.push(l.words.map(e => ({ t: e.text, x: e.bbox.x0 / c.width, y: e.bbox.y0 / c.height, w: (e.bbox.x1 - e.bbox.x0) / c.width, h: (e.bbox.y1 - e.bbox.y0) / c.height })))))); return lines;
}
function seek(p) {   // one page at a time, once for each picture of it; null: it could not look
  if (p.seen && p.seen.of === p.out) return p.seen.got; const of = p.out;
  const got = turnOf.then(async () => { const n = numbers(await words(of)); if (n.length && window.BarcodeDetector) try { const c = small(await imageOf(of), 2000); for (const q of await new window.BarcodeDetector({ formats: ["qr_code"] }).detect(c)) { const r = q.boundingBox; n.push({ x: r.x / c.width, y: r.y / c.height, w: r.width / c.width, h: r.height / c.height }); } } catch (e) { /* this browser cannot find square codes: the tip still says so */ } return n; }).catch(() => null);
  turnOf = got; p.seen = { of, got }; got.then(n => { if (!n && p.seen && p.seen.of === of) p.seen = null; }); return got;
}
const rest = () => { const last = turnOf; last.then(() => { if (last !== turnOf || !reader) return; const r = reader; reader = null; r.then(w => w.terminate(), () => {}); }); };   // its memory goes back when nothing is waiting to be looked at
let looking = 0;
async function warn() {   // on the pages screen: say it once, where the paper is about to leave
  const me = ++looking; for (const p of pages.slice(0, 6)) { if (p.cover.length) continue; const n = await seek(p); if (me !== looking) return; if (!n) break; if (!n.length || $("rev").hidden || !pages.includes(p) || $("out").textContent) continue;
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = "Cover it"; b.onclick = () => { at = pages.indexOf(p); if (at < 0) return; show("edit"); hide(); }; $("out").replaceChildren("Page " + (pages.indexOf(p) + 1) + " shows a card or ID number. ", b); break; }
  rest();
}

// ---- the file ----
let made = null;
const pdfLib = () => window.PDFLib ? Promise.resolve(window.PDFLib) : new Promise((yes, no) => { const s = document.createElement("script"); s.src = new URL("../pdf/pdf-lib.min.js", import.meta.url).href; s.onload = () => yes(window.PDFLib); s.onerror = () => no(new Error("absent")); document.head.appendChild(s); });
async function pdf(q, k) {
  const L = await pdfLib(), d = await L.PDFDocument.create(); d.setTitle(title());
  for (const p of pages) { let b = p.out; if (q < 0.9 || k < 1) b = await blobOf(small(await imageOf(p.out), Math.max(p.w, p.h) * k), q); const im = await d.embedJpg(await b.arrayBuffer()), a = p.h / p.w, r = Math.max(a, 1 / a), wide = p.w > p.h, long = 842, short = Math.abs(r - 1.414) < 0.09 ? 595 : long / r, W = wide ? long : short, H = wide ? short : long; d.addPage([W, H]).drawImage(im, { x: 0, y: 0, width: W, height: H }); }
  return new Blob([await d.save()], { type: "application/pdf" });
}
const title = () => $("name").value.trim() || $("name").placeholder, fileName = () => title().replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim().slice(0, 80) + ".pdf";
async function make() {   // the best that fits the size asked for: quality first, then fewer pixels
  if (made) return made; const top = limit * 1024; let b = null;
  for (const [q, k] of limit ? [[0.9, 1], [0.75, 1], [0.6, 0.85], [0.55, 0.7], [0.5, 0.58], [0.45, 0.46], [0.4, 0.36], [0.35, 0.28]] : [[0.9, 1]]) { b = await pdf(q, k); if (!top || b.size <= top) break; }
  made = { blob: b, fits: !top || b.size <= top }; return made;
}
const human = n => n > 1023 * 1024 ? (n / 1048576).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB";
async function out(how) {
  const acts = [$("save"), $("share"), $("safe"), $("read")]; acts.forEach(b => { b.disabled = true; }); $("out").textContent = "Making the PDF";
  try {
    const m = await make(), size = human(m.blob.size), tight = m.fits ? "" : " It is still over the size you chose: take out a page, or choose Black and white.";
    if (how === "share") { await navigator.share({ files: [new File([m.blob], fileName(), { type: "application/pdf" })] }).then(() => { saved = true; }, e => { if (e.name !== "AbortError") throw e; }); $("out").textContent = size + "." + tight; }
    else if (how === "safe") { await (await caches.open("gm-share")).put("/hand", new Response(m.blob, { headers: { "Content-Type": "application/pdf", "X-Name": encodeURIComponent(fileName()) } })); saved = true; location.href = "/send/"; }   // the door's own page marks it, locks it and makes the link
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(m.blob); a.download = fileName(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); saved = true; $("out").textContent = "Saved, " + size + "." + tight; }
  } catch (e) { $("out").textContent = e.message === "absent" ? "The PDF part could not be fetched. Connect once and try again." : "The PDF could not be made. Try fewer pages."; }
  acts.forEach(b => { b.disabled = !pages.length; });
}
$("take").onclick = () => { taken = was; take(); }; $("done").onclick = () => show("rev"); $("more").onclick = () => show("cam"); $("save").onclick = () => out("save"); $("share").onclick = () => out("share"); $("safe").onclick = () => out("safe"); $("safe").hidden = !/(^|; )sx_door=1/.test(document.cookie); $("name").oninput = () => { made = null; };
$("auto").onclick = () => { auto = !auto; $("auto").setAttribute("aria-pressed", auto); $("auto").textContent = auto ? "Takes it by itself" : "You take it"; };
$("lamp").onclick = () => { const on = $("lamp").getAttribute("aria-pressed") !== "true", t = stream && stream.getVideoTracks()[0]; if (t) t.applyConstraints({ advanced: [{ torch: on }] }).then(() => $("lamp").setAttribute("aria-pressed", on), () => {}); };
$("pick").onchange = e => photos(e.target); $("shot").onchange = $("pick2").onchange = e => photos(e.target);
$("hide").onclick = hide; $("eb").onclick = () => { if (hiding) { hiding = null; one(); } else if (editor) { editor.destroy(); editor = null; one(); } else show("rev"); }; $("ok").onclick = () => hiding ? useCovers() : editor ? useCorners() : show("rev"); $("crop").onclick = () => editor ? useCorners(true) : crop();
$("turn").onclick = () => { const p = pages[at]; p.turn = (p.turn + 1) % 4; redo(p); }; $("up").onclick = () => { if (!at) return; [pages[at - 1], pages[at]] = [pages[at], pages[at - 1]]; at--; made = null; one(); };
let gone = null; const undo = (t, back) => { gone = back; $("out").replaceChildren(t + " "); const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = "Undo"; b.onclick = () => { back(); gone = null; count(); made = null; list(); }; $("out").append(b); };
$("del").onclick = () => { const p = pages.splice(at, 1)[0], i = at; made = null; count(); show("rev"); undo("Page removed.", () => pages.splice(i, 0, p)); };
$("bin").onclick = () => { const all = pages.splice(0); made = null; saved = true; count(); list(); undo("Thrown away.", () => { pages.push(...all); saved = false; }); };
// the words, by the app itself: the page goes to the app's own share door, which reads it on this device
$("read").onclick = () => { if (!pages.length) return; const dt = new DataTransfer(); dt.items.add(new File([pages[0].out], "scan.jpg", { type: "image/jpeg" })); $("sf").files = dt.files; const s = saved; if (!s) out("save").then(() => $("give").submit()); else $("give").submit(); };
$("read").hidden = !(navigator.serviceWorker && navigator.serviceWorker.controller);   // without the app's own worker the page would leave the device: then it is not offered
$("name").placeholder = "Scan " + new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date());
try { $("share").hidden = !(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] })); } catch (e) { /* no share sheet here: Save is enough */ }
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (!$("cam").hidden && $("no").hidden) start(); });
window.SXScan = { numbers, whole, seek, hide, cover, unturn, turned, add, closer, clean, pages, corners, small, make, imageOf, show };   // for the test
start();
