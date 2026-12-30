/* The ears of this device (owner 2026-12-30): speech becomes words here, with no connection, and the sound goes nowhere. TinyASR by its authors (Apache-2.0,
   NOTICE.txt), run in a worker. A language is about 34 MB, fetched once, and only when the person asks for it, from the machine that serves this page: never from
   an outside address. Each file is checked against its fingerprint. Fetched by ops.js only where the machine has the languages. Threat model `speak-and-type`. */
import { pieces, quiet, paragraphs, RATE } from "./cut.js";
const PACKS = new URL("packs/", import.meta.url).href;
let list = null, lib = null, rest = 0;
const engine = async () => { if (!lib) { lib = await import("./tinyasr.js"); lib.configure({ modelBase: PACKS }); } return lib; };
// Which languages this machine can hand over: { hi: { mb: 31 } }. Empty when it has none, or when there is no line and nothing was fetched.
export async function langs() {
  if (list) return list;
  const r = await fetch(PACKS + "ready.json", { cache: "no-cache" }); if (!r.ok) return {};
  const j = await r.json(); return list = j && typeof j.langs === "object" && j.langs || {};
}
export async function has(lang) { return (await engine()).isDownloaded(lang).catch(() => false); }
export async function get(lang, tell) {
  const l = await engine(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await l.preload(lang, { onProgress: p => { if (p.phase === "download") tell(Math.min(99, Math.round(p.progress * 100))); } });
  if (!await has(lang)) throw new Error("not kept");
}
// Sound (one channel, 16,000 a second) in, words out. The engine leaves memory two minutes after the last use.
export async function write(lang, sound) {
  const l = await engine(); clearTimeout(rest);
  try { return (await l.transcribe(sound, { lang, paragraphs: false })).text.trim(); } finally { rest = setTimeout(() => l.dispose(), 120000); }
}
const MAX_WHOLE = 30 * 60;   // seconds: a kind of file that cannot be cut is opened whole, so a longer one would end the page
const length = blob => new Promise(ok => { const a = new Audio(), u = URL.createObjectURL(blob), done = n => { URL.revokeObjectURL(u); ok(n); }; a.preload = "metadata"; a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0); a.onerror = () => done(0); a.src = u; });
const open = async bytes => { const b = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes), a = new Float32Array(b.getChannelData(0)); for (let c = 1; c < b.numberOfChannels; c++) { const x = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = (a[i] * c + x[i]) / (c + 1); } return a; };
// A recording in, its words out, in paragraphs. tell(percent, the words so far); a stop gives back what is written by then.
export async function file(lang, blob, tell, signal) {
  const l = await engine(); clearTimeout(rest); let lock = null; try { lock = await navigator.wakeLock.request("screen"); } catch (e) { /* the screen may rest */ }
  try {
    const parts = pieces(new Uint8Array(await blob.arrayBuffer())), words = []; let left = new Float32Array(0), t0 = 0;
    if (parts.length === 1 && await length(blob) > MAX_WHOLE) throw Object.assign(new Error("long"), { name: "TooLong" });
    for (let i = 0; i < parts.length && !signal.aborted; i++) {
      const now = await open(parts[i].slice().buffer), all = new Float32Array(left.length + now.length); all.set(left); all.set(now, left.length); parts[i] = null;
      const cut = i < parts.length - 1 ? quiet(all) : all.length, x = all.slice(0, cut); left = all.slice(cut);
      if (x.length < RATE / 4) continue;
      const base = words.length, add = w => words.push(...w.map(y => ({ text: y.text, join: y.join, start: y.start + t0, end: y.end + t0 })));
      try { await l.transcribe(x, { lang, signal, onWords: add, onProgress: p => { if (p.phase === "transcribe") tell(Math.min(99, Math.round(100 * (i + p.progress) / parts.length)), words); } }); }
      catch (e) { if (!signal.aborted) throw e; }
      if (words.length > base && words[base].join) words[base].join = false;
      t0 += x.length / RATE;
    }
    return paragraphs(words);
  } finally { if (lock) lock.release().catch(() => {}); rest = setTimeout(() => l.dispose(), 120000); }
}
export async function forget() { const l = await engine(); l.dispose(); await l.clearCache(); }
