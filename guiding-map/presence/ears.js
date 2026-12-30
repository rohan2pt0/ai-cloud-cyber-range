// The ears of the rooms: what you say becomes words on this device (hear/hear.js, threat model speak-and-type), so the people across the table can answer it. Nothing of the sound is kept or sent.
export const RATE = 16000; let once = null, H = null, on = false, mb = 34, going = null;
export const ears = () => (once = once || (async () => {
  try {
    if (!window.WebAssembly || !window.Worker || !window.caches || !window.OfflineAudioContext || !navigator.mediaDevices) return null; H = await import("../hear/hear.js"); const l = await H.langs().catch(() => ({})); on = await H.has("en").catch(() => false); if (!on && !l.en) return null; mb = Math.round((l.en && l.en.mb) || mb);
    return { get kept() { return on; }, get mb() { return mb; }, get(tell = () => {}) { return (going = going || H.get("en", tell).then(() => { on = true; try { localStorage.setItem("gm_ears", JSON.stringify({ ...JSON.parse(localStorage.getItem("gm_ears") || "{}"), en: 1 })); } catch (e) {} }).catch(e => { going = null; throw e; })); }, warm: () => (on ? H.write("en", new Float32Array(RATE / 2)).catch(() => "") : null),
      async write(s) { if (!on || !s || s.n < s.rate * 0.4) return ""; const all = new Float32Array(s.n); let at = 0; s.parts.forEach(p => { all.set(p, at); at += p.length; }); const c = new OfflineAudioContext(1, Math.max(1, Math.ceil(s.n * RATE / s.rate)), RATE), b = c.createBuffer(1, s.n, s.rate), q = c.createBufferSource(); b.getChannelData(0).set(all); q.buffer = b; q.connect(c.destination); q.start(); const t = await H.write("en", (await c.startRendering()).getChannelData(0)); return /^[-–—.\s]*$/.test(t) ? "" : t; } };
  } catch (e) { return null; }
})());
// Fetched without asking only where it costs the person nothing: never on mobile data, nor where the phone saves data
export const free = () => { const c = navigator.connection; return !c || !(c.saveData || c.type === "cellular" || /2g|3g/.test(c.effectiveType || "")); };
