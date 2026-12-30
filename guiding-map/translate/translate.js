/* Words from one language into another on this device (owner 2026-12-30, queue translate-on-device; threat model translate-here). TinyTranslate (Apache-2.0, NOTICE.txt) in a worker. A language is about
   17 MB, fetched once and only when asked for, from the machine that serves this page: never from an outside address, and what is translated goes nowhere. It is a machine's draft: lost() finds the
   figures that did not come through, because a wrong amount or dose is worse than an odd sentence. */
const HERE = new URL("./", import.meta.url).href, PACKS = HERE + "packs/", STORE = "sx-translate-1";
let list = null, w = null, seq = 0, rest = 0; const asks = new Map(), inside = new Set();
export async function ready() { if (list) return list; const r = await fetch(PACKS + "ready.json", { cache: "no-cache" }).catch(() => null), j = r && r.ok ? await r.json().catch(() => null) : null; const kept = () => { try { return JSON.parse(localStorage.getItem("gm_private_translate")); } catch (e) { return null; } }; const l = j && Array.isArray(j.langs) && j.langs.length > 1 ? j : kept(); if (!l || !Array.isArray(l.langs)) return { langs: [], files: {} }; if (l === j) try { localStorage.setItem("gm_private_translate", JSON.stringify(j)); } catch (e) {} return (list = l); }
const names = (from, to) => ["core", from, from + "_in", to, to + "_out"], url = n => PACKS + n + ".ttpack.gz";
// What is still to be fetched for this pair, in MB; 0 when it is all here
export async function wants(from, to) { const l = await ready(), c = await caches.open(STORE); let b = 0; for (const n of names(from, to)) if (!await c.match(url(n))) b += l.files[n] ? l.files[n][0] : 0; return Math.ceil(b / 1048576); }
const hex = b => Array.from(new Uint8Array(b), v => v.toString(16).padStart(2, "0")).join("");
export async function get(from, to, tell = () => {}) {
  const l = await ready(), c = await caches.open(STORE), todo = []; for (const n of names(from, to)) if (!await c.match(url(n))) todo.push(n); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); const all = todo.reduce((s, n) => s + l.files[n][0], 0); let got = 0;
  for (const n of todo) { const r = await fetch(url(n)); if (!r.ok) throw new Error("line"); const parts = [], rd = r.body.getReader(); for (;;) { const { value, done } = await rd.read(); if (done) break; parts.push(value); got += value.length; tell(Math.min(99, Math.round(got / all * 100))); } const b = await new Blob(parts).arrayBuffer(); if (b.byteLength !== l.files[n][0] || hex(await crypto.subtle.digest("SHA-256", b)) !== l.files[n][1]) throw new Error("not whole"); await c.put(url(n), new Response(b)); }
}
const tell = m => new Promise((yes, no) => { const id = ++seq; asks.set(id, [yes, no]); w.postMessage({ ...m, id }, [m.wasm, m.core, m.pack].filter(Boolean)); });
export function quit() { if (w) w.terminate(); w = null; inside.clear(); asks.forEach(([, no]) => no(new Error("closed"))); asks.clear(); }
async function start() { const get = f => fetch(HERE + "wasm/" + f).then(r => { if (!r.ok) throw new Error("line"); return r.arrayBuffer(); }); let b = await get("tinytranslate.wasm"); if (!WebAssembly.validate(b)) b = await get("tinytranslate-scalar.wasm"); w = new Worker(HERE + "worker.js"); w.onmessage = e => { const a = asks.get(e.data.id); asks.delete(e.data.id); if (a) e.data.error ? a[1](new Error(e.data.error)) : a[0](e.data.text); }; w.onerror = quit; await tell({ wasm: b }); }
const open = async r => new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
// Text in, text out, line by line and sentence by sentence, so a long note keeps its shape and shows as it comes
export async function run(from, to, text, show = () => {}, stop = null) {
  clearTimeout(rest); if (!w) await start(); const c = await caches.open(STORE); for (const n of names(from, to)) if (!inside.has(n)) { const b = await open(await c.match(url(n))); await tell(n === "core" ? { core: b } : { pack: b, name: n }); inside.add(n); }
  let out = ""; try { for (const p of cut(text)) { if (stop && stop.aborted) break; out += p.keep !== undefined ? p.keep : (await one(from, to, p.say)) + p.after; show(out); } } finally { rest = setTimeout(quit, 120000); } return out;
}
// The model does not know the sign ₹, and may drop the first digits of 1,240: so the sign becomes the word, and a sentence that lost a figure is tried once more with the figure written plainly
const RUPEES = { en: "rupees", hi: "रुपये", mr: "रुपये", gu: "રૂપિયા", bn: "টাকা", ta: "ரூபாய்", te: "రూపాయలు", kn: "ರೂಪಾಯಿ", ml: "രൂപ", pa: "ਰੁਪਏ", ur: "روپے", or: "ଟଙ୍କା" };
export const said = (from, t) => t.replace(/₹\s*(\p{Nd}[\p{Nd},.]*\p{Nd}|\p{Nd})(\s*(?:lakhs?|crores?|thousand|million|लाख|करोड़|कोटी|हजार|हज़ार))?/gu, (m, n, u) => n + (u || "") + " " + (RUPEES[from] || "Rs"));
// It writes the coin of India its own way now and then ("rubles", "रुपिये"): the right word is known, so it is put there
const COIN = { en: [[/\b(?:rubles?|rupiahs?|rupies)\b/gi, "rupees"], [/-(?:ruble|rupee)\b/g, "-rupee"]], hi: [[/रुपि(?:ये|या|यों)|रुपी/g, "रुपये"]], pa: [[/ਰੂਪੀ/g, "ਰੁਪਏ"]], te: [[/రూపీ(?=ల)/g, "రూపాయ"]], ta: [[/ரூபீ/g, "ரூபாய்"]], ml: [[/റൂപ്?പി(?=യു)/g, "രൂപ"], [/റൂപ്?പി/g, "രൂപ"]] };
const coin = (to, src, t) => (Object.values(RUPEES).some(w => src.includes(w)) || /\brs\b/i.test(src) ? (COIN[to] || []).reduce((s, [a, b]) => s.replace(a, b), t) : t);
async function one(from, to, t) { return coin(to, said(from, t), await twice(from, to, t)); }
async function twice(from, to, t) { const src = said(from, t), a = (await tell({ from, to, text: src })).trim(), miss = lost(t, a).length; if (!miss) return a; const b = (await tell({ from, to, text: src.replace(/(\p{Nd}),(?=\p{Nd})/gu, "$1") })).trim(); return lost(t, b).length < miss ? b : a; }
// Pieces the model can hold: whole sentences, never more than about 300 letters. What is not words (a bullet, an empty line) is kept as it is. Pure.
export function cut(text) {
  const out = []; String(text).split(/(\n)/).forEach(l => {
    if (l === "\n" || !/\p{L}/u.test(l)) { if (l) out.push({ keep: l }); return; } const lead = /^\s*(?:[-*•☐☑]\s*|\d+[.)]\s+)*/u.exec(l)[0]; if (lead) out.push({ keep: lead }); const s = l.slice(lead.length).trimEnd().split(/(?<=[.!?।॥۔])\s+/u).flatMap(x => { const r = []; while (x.length > 320) { let k = Math.max(x.lastIndexOf(", ", 320), x.lastIndexOf("; ", 320)); if (k < 80) k = x.lastIndexOf(" ", 320); if (k < 80) k = 320; r.push(x.slice(0, k + 1).trim()); x = x.slice(k + 1).trim(); } r.push(x); return r; }).filter(Boolean); s.forEach((x, i) => out.push({ say: x, after: i < s.length - 1 ? " " : "" }));
  }); return out;
}
// Every figure of the first text that is not in the second, whatever digits either is written in. Pure.
const ZERO = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66], plain = s => String(s).replace(/\p{Nd}/gu, c => { const k = c.codePointAt(0), z = ZERO.find(z => k >= z && k < z + 10); return z ? String(k - z) : c; });
export function lost(a, b) { const f = s => (plain(s).match(/\d[\d,.:/-]*\d|\d/g) || []).map(x => [x, x.replace(/[,\s]/g, "")]), have = f(b).map(x => x[1]), out = []; f(a).forEach(([x, k]) => { const i = have.indexOf(k); if (i >= 0) have.splice(i, 1); else if (!out.includes(x)) out.push(x); }); return out; }
// The language by its letters; Hindi and Marathi share theirs, so a few everyday Marathi words settle it. Pure.
const SCRIPT = { gu: /[\u0a80-\u0aff]/g, bn: /[\u0980-\u09ff]/g, ta: /[\u0b80-\u0bff]/g, te: /[\u0c00-\u0c7f]/g, kn: /[\u0c80-\u0cff]/g, ml: /[\u0d00-\u0d7f]/g, pa: /[\u0a00-\u0a7f]/g, or: /[\u0b00-\u0b7f]/g, ur: /[\u0600-\u06ff]/g, hi: /[\u0900-\u097f]/g, en: /[a-z]/gi };
export function which(t) { const n = Object.keys(SCRIPT).map(k => [(String(t).match(SCRIPT[k]) || []).length, k]).sort((a, b) => b[0] - a[0])[0]; if (!n[0]) return ""; if (n[1] !== "hi") return n[1]; const w = r => (String(t).match(r) || []).length; return w(/(?:^|\s)(?:आहे|आहेत|आणि|नाही|मध्ये|साठी|तुमच(?:े|ा|ी|्या)|माझ(?:े|ा|ी|्या)|होते|करा|हे|ते|ला)(?=[\s,.।!?]|$)|ळ/g) > w(/(?:^|\s)(?:है|हैं|और|नहीं|में|के|की|का|को|से|आपका|मेरा|यह|वह)(?=[\s,.।!?]|$)/g) ? "mr" : "hi"; }
export async function forget() { quit(); await caches.delete(STORE); }
