/* A long recording, a piece at a time (owner 2026-12-30: voice notes, meetings, interviews). Opened whole, an hour of sound takes over a gigabyte and a phone
   ends the page; so a voice note (Ogg) and an MP3 are cut where the file itself allows it, and each piece ends in a quiet moment, never inside a word. Pure. */
export const RATE = 16000;
const at = (u, i, s) => { for (let k = 0; k < s.length; k++) if (u[i + k] !== s.charCodeAt(k)) return false; return true; };
// One Ogg page from `i`: where it ends and how far into the sound it is; null when it is not one.
function page(u, i) {
  if (i + 27 > u.length || !at(u, i, "OggS") || u[i + 4] !== 0) return null;
  const n = u[i + 26]; let end = i + 27 + n; if (end > u.length) return null;
  for (let k = 0; k < n; k++) end += u[i + 27 + k];
  let pos = 0; for (let k = 13; k >= 6; k--) pos = pos * 256 + u[i + k];
  return end <= u.length ? { end, pos } : null;
}
function ogg(u, size) {
  let i = 0, p, head = 0; while ((p = page(u, i)) && p.pos === 0) i = head = p.end;       // the first pages say what the sound is: each piece needs them
  if (!p || !head) return [u];
  const out = []; let from = i, whole = i;
  while ((p = page(u, i))) { i = whole = p.end; if (i - from >= size) { out.push([from, i]); from = i; } }
  if (whole > from) out.push([from, whole]);
  return out.length < 2 ? [u] : out.map(([a, b]) => { const x = new Uint8Array(head + b - a); x.set(u.subarray(0, head)); x.set(u.subarray(a, b), head); return x; });
}
function mp3(u, size) {
  const out = []; let from = 0;
  while (from < u.length) { let to = from + size; if (to >= u.length) to = u.length; else while (to < u.length - 1 && !(u[to] === 255 && (u[to + 1] & 224) === 224 && (u[to + 1] & 6) === 2)) to++; if (to >= u.length - 1) to = u.length; out.push(u.subarray(from, to)); from = to; }
  return out;
}
// The file in pieces of some minutes each; one piece when its kind cannot be cut.
export function pieces(u) {
  if (at(u, 0, "OggS")) return ogg(u, 1 << 20);
  if (at(u, 0, "ID3") || u[0] === 255 && (u[1] & 230) === 226) return mp3(u, 4 << 20);
  return [u];
}
// The quietest fifth of a second in the last eight: a piece ends there, and what is after it opens the next.
export function quiet(x) {
  const w = RATE / 5, from = Math.max(0, x.length - RATE * 8); if (x.length < RATE * 10) return x.length;
  let best = Infinity, cut = x.length;
  for (let i = from; i + w <= x.length; i += w / 2) { let s = 0; for (let k = i; k < i + w; k++) s += x[k] * x[k]; if (s < best) { best = s; cut = i + w / 2; } }
  return cut;
}
// Words with their times, set in paragraphs: at a long pause, or at the end of a sentence once there is enough to read in one go.
export function paragraphs(words) {
  let out = "", n = 0, last = null;
  for (const w of words) {
    if (last) { const end = /[.?!\u0964\u06d4]$/.test(last.text), gap = w.start - last.end; if (gap > 2.5 && n > 3 || end && (n >= 60 || gap > 1.2 && n > 20)) { out += "\n\n"; n = 0; } else if (!w.join) out += " "; }
    out += w.text; n++; last = w;
  }
  return out.trim();
}
