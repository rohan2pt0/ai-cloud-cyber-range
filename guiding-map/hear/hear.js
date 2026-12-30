/* The ears of this device (owner 2026-12-30): speech becomes words here, with no connection, and the sound goes nowhere. TinyASR by its authors (Apache-2.0,
   NOTICE.txt), run in a worker. A language is about 34 MB, fetched once, and only when the person asks for it, from the machine that serves this page: never from
   an outside address. Each file is checked against its fingerprint. Fetched by ops.js only where the machine has the languages. Threat model `speak-and-type`. */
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
export async function forget() { const l = await engine(); l.dispose(); await l.clearCache(); }
