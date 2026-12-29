// The source of guiding-map/write/harper.worker.js: bundled with esbuild from harper.js 3.2.0 (npm), with its slim WebAssembly file gzipped beside it.
import { LocalLinter } from "./h/package/dist/index.js"; import { BinaryModuleImpl, Dialect } from "./h/package/dist/BinaryModule-DMhzYB6c.js";
// Writing check (owner 2026-12-29). Harper runs here, in a worker of its own, so typing never waits; the page closes the worker when it is done with it.
let ready = null;
async function open() {
  // Kept in a store of its own, so an update of the app never asks for these 8 MB again. One of another version is let go.
  const at = new URL("harper.wasm.gz?v=3.2.0", self.location.href).href, c = self.caches ? await caches.open("sx-write").catch(() => null) : null; let r = c && await c.match(at);
  if (!r) { r = await fetch(at); if (!r.ok) throw new Error("absent"); if (c) { for (const k of await c.keys()) await c.delete(k); await c.put(at, r.clone()).catch(() => {}); } }
  let b = new Uint8Array(await r.arrayBuffer());
  if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());   // some hosts have already unpacked it
  const u = URL.createObjectURL(new Blob([b], { type: "application/wasm" })), l = new LocalLinter({ binary: BinaryModuleImpl.create(u, "slim"), dialect: Dialect.Indian });
  await l.setup(); URL.revokeObjectURL(u); return l;
}
self.onmessage = async e => {
  const { id, text, dialect, words } = e.data;
  try {
    ready = ready || open(); const l = await ready; await l.setDialect(Dialect[dialect] ?? Dialect.Indian); if (words && words.length) await l.importWords(words);
    const at = [0]; for (const ch of text) at.push(at[at.length - 1] + ch.length);   // Harper counts letters, the page counts units: an emoji is one and two
    const out = (await l.lint(text, { language: "plaintext" })).map(x => { const s = x.span(); return { a: at[s.start], b: at[s.end], kind: x.lint_kind_pretty(), say: x.message(), fix: x.suggestions().slice(0, 3).map(f => ({ how: f.kind(), t: f.get_replacement_text() })) }; });
    self.postMessage({ id, out });
  } catch (err) { ready = null; self.postMessage({ id, error: String(err && err.message || err) }); }
};
