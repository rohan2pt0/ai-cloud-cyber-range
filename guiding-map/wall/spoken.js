// Lines that were spoken once and ship with the app: a few short recordings put one after another as one sound, with the lip track that fits. No voice engine, no connection.
// Each file is bare MP3 frames of one voice at one rate, so the bytes simply follow each other; lips.json holds, for each name, a mark of its words, its length and its lip shapes.
const mark = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("");
// words: { name: the sentence }. A recording of other words than these is never played: then the line is read instead
export function join(parts) { let at = 0, n = 0; const lips = [], bytes = new Uint8Array(parts.reduce((s, p) => s + p.bytes.byteLength, 0)); for (const p of parts) { bytes.set(new Uint8Array(p.bytes), n); n += p.bytes.byteLength; for (const [t, shape, open] of p.lips) lips.push([+(t + at).toFixed(2), shape, open]); at += p.secs; } return { bytes: bytes.buffer, lips, secs: at }; }
export function spoken(base, words) {
  let book = null; const url = f => new URL(f, new URL(base, location.href)).href;
  return async names => {
    book = book || fetch(url("lips.json")).then(r => (r.ok ? r.json() : {})).catch(() => ({})); const B = await book;
    return join(await Promise.all(names.map(async n => { const b = B[n]; if (!b || (crypto.subtle && b.of !== await mark(words[n]))) throw new Error("not said: " + n); const r = await fetch(url(n + ".mp3")); if (!r.ok) throw new Error("no " + n); return { bytes: await r.arrayBuffer(), lips: b.lips, secs: b.secs }; })));
  };
}
