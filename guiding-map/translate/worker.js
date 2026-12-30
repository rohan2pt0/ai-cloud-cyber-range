/* The translator at work (TinyTranslate, Apache-2.0, NOTICE.txt): off the page's own thread, one text at a time. It has no address to send anything to. */
"use strict";
let x = null, core = 0, tr = 0, pair = ""; const packs = {}, mem = () => new Uint8Array(x.memory.buffer);
const str = p => { if (!p) return ""; const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); };
const put = b => { const p = x.tinytranslate_alloc(b.length); if (!p) throw new Error("no room"); mem().set(b, p); return [p, b.length]; }, free = ([p, n]) => x.tinytranslate_dealloc(p, n);
function load(make, parts) { const held = parts.map(put), err = x.tinytranslate_alloc(256); mem()[err] = 0; const out = make(held.flat(), err), why = out ? "" : str(err); held.forEach(free); x.tinytranslate_dealloc(err, 256); if (!out) throw new Error(why || "not a language file"); return out; }
onmessage = e => {
  const m = e.data;
  try {
    if (m.wasm) x = new WebAssembly.Instance(new WebAssembly.Module(m.wasm), {}).exports;
    else if (m.core) core = load((a, err) => x.tinytranslate_core_load(...a, err, 256), [new Uint8Array(m.core)]);
    else if (m.pack) packs[m.name] = new Uint8Array(m.pack);
    else {
      if (pair !== m.from + ">" + m.to) { if (tr) x.tinytranslate_free(tr); tr = 0; pair = ""; tr = load((a, err) => x.tinytranslate_load(core, ...a, err, 256), [packs[m.from], packs[m.from + "_in"], packs[m.to], packs[m.to + "_out"]]); pair = m.from + ">" + m.to; }
      const text = put(new TextEncoder().encode(m.text)); let last = ""; try { const s = x.tinytranslate_stream_new(tr, text[0], text[1], 1, 4, 0); if (!s) throw new Error("could not begin"); try { for (let p; (p = x.tinytranslate_stream_next(s));) last = str(p); } finally { x.tinytranslate_stream_free(s); } } finally { free(text); }
      return postMessage({ id: m.id, text: last });
    }
    postMessage({ id: m.id });
  } catch (err) { postMessage({ id: m.id, error: String(err && err.message || err) }); }
};
