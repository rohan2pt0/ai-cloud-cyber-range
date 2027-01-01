// The Mirror (owner 2027-01-01, threat model interview-mirror): after an answer you see your own face for a few seconds, a fine mesh on your lips, the sound of your answer with its pauses, and one thing
// to change. Off until tapped. The camera is on only while you have the floor. Pictures live in memory, are shown back once and are dropped with the answer's page: nothing here writes, keeps or sends them.
// The engine and the face model come from this machine only (governance/see.py); without them, or on a phone that cannot run them, the interview is as it was.
import { STEP, measure, reading, stops } from "./mirror-core.js";
const PACKS = new URL("../see/packs/", import.meta.url).href, KEEP = 60, WIDE = 360;
let make = null, live = null;
// How many MB it is, or 0 where it cannot be offered. Asks only for the small note beside the files.
export async function ready() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.WebAssembly) return 0;
  try { const r = await fetch(PACKS + "face.json", { cache: "no-cache" }); if (!r.ok) return 0; const mb = (await r.json()).mb; try { localStorage.setItem("gm_private_mirror", String(mb)); } catch (e) {} return mb; }
  catch (e) { try { return +localStorage.getItem("gm_private_mirror") || 0; } catch (q) { return 0; } }
}
function engine() {
  return make || (make = (async () => {
    const { FaceLandmarker } = await import("../see/packs/vision_bundle.mjs"), r = await fetch(PACKS + "face.task"); if (!r.ok) throw new Error("line");
    const model = new Uint8Array(await r.arrayBuffer()), eyes = await FaceLandmarker.createFromOptions({ wasmLoaderPath: PACKS + "vision_wasm_internal.js", wasmBinaryPath: PACKS + "vision_wasm_internal.wasm" },
      { baseOptions: { modelAssetBuffer: model, delegate: "CPU" }, runningMode: "VIDEO", numFaces: 2, outputFaceBlendshapes: true });
    const near = new Set(FaceLandmarker.FACE_LANDMARKS_LIPS.flatMap(c => [c.start, c.end]));
    return { eyes, mesh: FaceLandmarker.FACE_LANDMARKS_TESSELATION.filter(c => near.has(c.start) && near.has(c.end)).concat(FaceLandmarker.FACE_LANDMARKS_LIPS) };
  })().catch(e => { make = null; throw e; }));
}
export function off() { if (live) live.drop(); }
// One answer: heard(loudness), rest(true) while they break in, end(levels) gives {advice, pane}
export function turn() {
  off();
  let stream = null, timer = 0, E = null, loud = 0, resting = false, over = false, other = false, why = "", pane = null; const seen = [], shots = [], video = document.createElement("video"); video.muted = true; video.playsInline = true; video.setAttribute("playsinline", "");
  const shut = () => { over = true; clearTimeout(timer); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  const wipe = () => { shots.splice(0).forEach(s => { s.pic.width = 0; }); seen.length = 0; };
  const me = { drop() { shut(); wipe(); if (pane) pane.remove(); pane = null; if (live === me) live = null; } }; live = me;
  const look = () => {
    if (over) return; timer = setTimeout(look, 90); if (resting || video.readyState < 2 || !video.videoWidth) return;
    const w = Math.min(WIDE, video.videoWidth), h = Math.round(video.videoHeight * w / video.videoWidth), pic = document.createElement("canvas"); pic.width = w; pic.height = h; pic.getContext("2d").drawImage(video, 0, 0, w, h);
    let r; try { r = E.eyes.detectForVideo(pic, performance.now()); } catch (e) { return; }
    const n = r.faceLandmarks.length, m = n === 1 ? measure(r.faceLandmarks[0], r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories, w, h) : null;
    seen.push({ faces: n > 1 ? n : m ? 1 : 0, loud, open: m ? m.open : 0, away: !!(m && m.away) });
    if (n > 1) other = true, wipe(), seen.push({ faces: n }); else if (m && !other) { shots.push({ pic, p: r.faceLandmarks[0] }); if (shots.length > KEEP) shots.shift().pic.width = 0; }   // another face: nothing is kept, before or after
  };
  (async () => {
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }); if (over) return s.getTracks().forEach(t => t.stop()); stream = s; }
    catch (e) { why = "The camera is off for this page, so the mirror saw nothing. The interview goes on."; return; }
    video.srcObject = stream; await video.play().catch(() => {});
    try { E = await engine(); } catch (e) { why = "The mirror could not start on this device. The interview goes on."; return shut(); }
    if (!over) look();
  })();
  me.heard = v => { loud = v; }; me.rest = y => { resting = y; };
  me.end = levels => { shut(); const heard = levels ? levels.slice() : null, advice = why || !E ? { key: "none", fix: false, text: why || "The mirror was still waking up. It will be ready for the next answer." } : reading(seen, heard); pane = show(advice, heard, shots, E && E.mesh, () => me.drop()); return { advice, pane }; };
  return me;
}
// Your own face, shown back as in a mirror, and the sound of the answer under it
function show(advice, levels, shots, mesh, gone) {
  const box = document.createElement("div"), head = document.createElement("p"), note = document.createElement("p"), small = document.createElement("small"); box.className = "mirror"; head.className = "room-who"; head.textContent = "Your mirror"; note.textContent = advice.text; small.textContent = "Only on this device. It goes when you move on.";
  box.append(head);
  if (shots.length) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Your own face as you answered, with your lips traced"); cv.width = shots[0].pic.width; cv.height = shots[0].pic.height; box.append(cv);
    let i = 0, seenOnce = false; const paint = () => {
      const s = shots[i]; if (!s || (seenOnce && !box.isConnected)) return gone(); seenOnce = seenOnce || box.isConnected; const W = cv.width, H = cv.height;
      g.setTransform(-1, 0, 0, 1, W, 0); g.drawImage(s.pic, 0, 0, W, H); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = Math.max(0.6, W / 600); g.beginPath();
      for (const c of mesh) { g.moveTo(s.p[c.start].x * W, s.p[c.start].y * H); g.lineTo(s.p[c.end].x * W, s.p[c.end].y * H); } g.stroke();
      if (++i < shots.length) setTimeout(paint, 100); else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { i = 0; setTimeout(paint, 900); }
    }; paint();
  }
  if (levels && levels.length > 40) box.append(wave(levels));
  box.append(note, small); return box;
}
function wave(levels) {
  const cv = document.createElement("canvas"), W = 600, H = 80, N = 150, s = stops(levels), top = Math.max(0.004, ...levels), at = t => t / (levels.length * STEP) * W; cv.width = W; cv.height = H; cv.className = "wave"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "The sound of your answer, with " + s.out.length + (s.out.length === 1 ? " pause" : " pauses") + " marked");
  setTimeout(() => {   // painted once it is on the page, so it takes the page's own colour
    const g = cv.getContext("2d"); g.fillStyle = getComputedStyle(cv).color; g.globalAlpha = 0.18; for (const [a, b] of s.out) g.fillRect(at(a), 0, Math.max(3, at(b) - at(a)), H); g.globalAlpha = 0.9;
    for (let i = 0; i < N; i++) { const part = levels.slice(Math.floor(i * levels.length / N), Math.floor((i + 1) * levels.length / N) || 1), h = Math.max(2, Math.sqrt(Math.max(0, ...part) / top) * H); g.fillRect(i * W / N, (H - h) / 2, W / N * 0.6, h); }
  }, 0);
  return cv;
}
if (typeof document !== "undefined") { document.addEventListener("visibilitychange", () => { if (document.hidden) off(); }); addEventListener("pagehide", off); }
