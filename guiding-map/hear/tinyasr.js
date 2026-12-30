// src/errors.ts
var TinyAsrError = class extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.code = code;
  }
  code;
  name = "TinyAsrError";
};

// src/audio.ts
var SAMPLE_RATE = 16e3;
async function toPcm(source, signal) {
  if (source instanceof Float32Array) return new Float32Array(source);
  if (source instanceof AudioBuffer) return resample(source);
  let bytes;
  if (source instanceof Blob) bytes = await source.arrayBuffer();
  else if (source instanceof ArrayBuffer) bytes = source.slice(0);
  else bytes = await fetchBytes(source, signal);
  signal?.throwIfAborted();
  try {
    return mono(await new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(bytes));
  } catch (cause) {
    throw new TinyAsrError("decode-failed", "This browser cannot decode the audio, or the file has none.", { cause });
  }
}
async function fetchBytes(url, signal) {
  let res;
  try {
    res = await fetch(url, { signal: signal ?? null });
  } catch (cause) {
    signal?.throwIfAborted();
    throw new TinyAsrError("download-failed", `Could not fetch ${url}`, { cause });
  }
  if (!res.ok) throw new TinyAsrError("download-failed", `${url}: HTTP ${res.status}`);
  return res.arrayBuffer();
}
async function resample(b) {
  if (b.sampleRate === SAMPLE_RATE) return mono(b);
  const ctx = new OfflineAudioContext(b.numberOfChannels, Math.max(1, Math.ceil(b.duration * SAMPLE_RATE)), SAMPLE_RATE);
  const node = ctx.createBufferSource();
  node.buffer = b;
  node.connect(ctx.destination);
  node.start();
  return mono(await ctx.startRendering());
}
function mono(b) {
  const out = new Float32Array(b.getChannelData(0));
  if (b.numberOfChannels === 1) return out;
  for (let c = 1; c < b.numberOfChannels; c++) {
    const ch = b.getChannelData(c);
    for (let i = 0; i < out.length; i++) out[i] += ch[i];
  }
  for (let i = 0; i < out.length; i++) out[i] /= b.numberOfChannels;
  return out;
}

// src/manifest.ts
var MODEL_BASE = ""; // SecuRAX: no outside address; hear.js says where the languages are
var VAD = { "file": "silero_vad.onnx.gz", "bytes": 1936861, "sha256": "4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13" };
var PARAGRAPHS = { "file": "tinypar.tpar.gz", "bytes": 714826, "sha256": "cc84c450dd4e4fd84932e09f1e4154cced22ce2026a2e949d26ceeca072a4d50" };
var PACKS = [
  { "file": "am.tzf.gz", "bytes": 36730123, "sha256": "51a75b6df8bdc1b1d220015c5a9849499dfe63b8e1c59b7e9d4fa5777f6bb827", "langs": ["am"] },
  { "file": "ar.tzf.gz", "bytes": 31288180, "sha256": "ab77dcb6a17fd2b4b0d0ecf1534f6b1147ab28dbabcd6e5a4c4340bdd5eeb4e3", "langs": ["ar", "ar-EG", "ar-Levantine", "ar-Gulf", "ar-IQ", "ar-MA", "ar-DZ", "ar-TN", "ar-LY", "ar-SD", "ar-YE", "ar-MR"] },
  { "file": "be.tzf.gz", "bytes": 36771925, "sha256": "550c75a2e67f7d9a8f9a294a30d174ea3d4e6823035ce7905581f034c406f744", "langs": ["be"] },
  { "file": "bg-sr-hr-bs-sl-mk.tzf.gz", "bytes": 36792910, "sha256": "5a0818f88129b4ca15a6e5684901329a056661d9b8b8025d69ac8bb242d9d189", "langs": ["bg", "sr", "sr_latn", "hr", "bs", "sl", "mk"] },
  { "file": "bn.tzf.gz", "bytes": 35834382, "sha256": "acf676cdf33b97072f83224a5af7af105f1a4d86d7e448b6a4afc5d387cba791", "langs": ["bn"] },
  { "file": "el.tzf.gz", "bytes": 35845004, "sha256": "d3f8672c1908d2bcc34c92ee33b32ea89deea0c0e94559b923d5b4a7f3cc2361", "langs": ["el"] },
  { "file": "en-es-it-pt.tzf.gz", "bytes": 32201841, "sha256": "7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20", "langs": ["es", "it", "pt"] },
  { "file": "en-km.tzf.gz", "bytes": 30127841, "sha256": "3c967ecf85208ef859f8610084df306b844f01a82f072aeda1413f960774d590", "langs": ["km"] },
  { "file": "en-ru-uk.tzf.gz", "bytes": 33400935, "sha256": "5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53", "langs": ["en", "ru", "uk"] },
  { "file": "fa.tzf.gz", "bytes": 35815690, "sha256": "88dce8f9af55e337f325834222808017fe5764a35e5a8ac52375b4779808e71f", "langs": ["fa"] },
  { "file": "fr-de.tzf.gz", "bytes": 32274593, "sha256": "bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226", "langs": ["fr", "de"] },
  { "file": "gu-bn-pa-si-or-as.tzf.gz", "bytes": 38290793, "sha256": "5199fb8981ed019731d7baa1b078043607814b9c10ee76f0ef741a4583d9c83d", "langs": ["gu", "pa", "si", "or", "as"] },
  { "file": "he.tzf.gz", "bytes": 37799563, "sha256": "dcda824d137c690816796803af6dfccaab82beb3a1d9387e446803b12aa2d365", "langs": ["he"] },
  { "file": "hi-mr-ur.tzf.gz", "bytes": 31845582, "sha256": "e3e961db0dfb0fc7508b70015280a1e7aae97d5a458840ca08b7d475e59a94ed", "langs": ["hi", "hi-Deva", "mr", "mr-Deva", "ur"] },
  { "file": "hu-fi-et.tzf.gz", "bytes": 37774766, "sha256": "1a9748a89206e1dd0d34111d36e9c26e6ce81118da9258287601adcaaebca353", "langs": ["hu", "fi", "et"] },
  { "file": "id-ms.tzf.gz", "bytes": 31307736, "sha256": "5f4dc3a9a59b4ffbac3dfcef3cbd487c1859cb3967f38c1400e7a85230ae7eac", "langs": ["id", "ms"] },
  { "file": "ja.tzf.gz", "bytes": 38764152, "sha256": "a45ae9ceefd835f445129186d305162ee40a2c7603b2c8bd762e4a51cbb303d7", "langs": ["ja", "ja-Hira", "ja-Kana"] },
  { "file": "ka-hy.tzf.gz", "bytes": 36813389, "sha256": "28977ea8f4dae34968e1bc8f717dc8c34773fdbad97e5991c4fa369e22e5d73b", "langs": ["ka", "hy"] },
  { "file": "kk-ky.tzf.gz", "bytes": 37766858, "sha256": "9af0bc3bb49824d7c5e02a9f81118b19d5d8984af75479a8ab18e8e0ccc7bd12", "langs": ["kk", "ky"] },
  { "file": "ko.tzf.gz", "bytes": 37771646, "sha256": "90628502ceb88b0d06f7d47a0d01f2a2c5be7ff5df940050c8a58837396a24f0", "langs": ["ko"] },
  { "file": "ku.tzf.gz", "bytes": 36787158, "sha256": "142e1985f19571e75761fecd7d40d27d67f6c21090e4245cdebbb28205b08ae8", "langs": ["ku-Kurmanji", "ku-Sorani"] },
  { "file": "lt-lv.tzf.gz", "bytes": 36807639, "sha256": "908d833e27a77289c20ff114b9567e45836d33eb7b79af037df649906b7d6991", "langs": ["lt", "lv"] },
  { "file": "mn.tzf.gz", "bytes": 36715471, "sha256": "4ad0c074a4996f2e7de27a96504b5967fb53dc218b1c701c7c7b34d87f50f295", "langs": ["mn"] },
  { "file": "my.tzf.gz", "bytes": 35838550, "sha256": "d0deec7b8c745e5f66424c3b98e745d300b0c5f881372a040216dfcbdffda7ce", "langs": ["my"] },
  { "file": "nl-sv-no-da-is-af.tzf.gz", "bytes": 38278216, "sha256": "f3953e13b986071c11fc333ae6d9ca973fc0a67e9364fb5203e4ac7082e8d234", "langs": ["nl", "sv", "no-Bokm\xE5l", "no-Nynorsk", "da", "is", "af"] },
  { "file": "pl-cs-sk.tzf.gz", "bytes": 31813763, "sha256": "66ecf9a7b787e9dc77e8b1eb56357e38f309101ea8c531825b34961f8da891fd", "langs": ["pl", "cs", "sk"] },
  { "file": "ro-sq.tzf.gz", "bytes": 36809390, "sha256": "3ded1e7a2330cf38ebabbf1521d90f91ab6f3c32fbf01be009910fc190546d91", "langs": ["ro", "sq"] },
  { "file": "ta-te-kn-ml.tzf.gz", "bytes": 38749394, "sha256": "650a602c38c3472f0edc7aed79419fa059dc1b8887dc2e49e2333503add04853", "langs": ["ta", "te", "kn", "ml"] },
  { "file": "tg.tzf.gz", "bytes": 36742394, "sha256": "362f72d70df36b7c7dfeb78b440165d2c3035468dcb39eed0997aa371ebe2f69", "langs": ["tg"] },
  { "file": "th-lo.tzf.gz", "bytes": 36804870, "sha256": "0293cfe94a3a344c308365e348570427d6436f7bcc737da961d69eedc4c2b7d8", "langs": ["th", "lo"] },
  { "file": "tk.tzf.gz", "bytes": 36778359, "sha256": "17c8a03f92f6a80f3d20536fea81b685b8fe801f7b2226c767cf0f27fb27c967", "langs": ["tk"] },
  { "file": "tr-az.tzf.gz", "bytes": 31313496, "sha256": "8c24de3262e4615cb0734a32be7ebf9e48eaddf60d9a9bfd4f95d16bb0691a78", "langs": ["tr", "az"] },
  { "file": "tt-ba.tzf.gz", "bytes": 37754681, "sha256": "3417ec872ce7cd9fff0935534a01d788d05b66d5c3e1b6c84f2b46d020442052", "langs": ["tt", "ba"] },
  { "file": "uz.tzf.gz", "bytes": 34192838, "sha256": "28593eb4d94907077162a508c3953913e25ee1ae7e1c49888812e86e4a955546", "langs": ["uz-Latn", "uz-Latin-Russian", "uz-Cyrl"] },
  { "file": "vi.tzf.gz", "bytes": 36794068, "sha256": "57435cb0ccc03aabd571b15fe550dcb5474f7abc75d4e7f541aaa7d5cf6d25fe", "langs": ["vi"] },
  { "file": "yue.tzf.gz", "bytes": 39728127, "sha256": "8e7cce5aed5c546930259bb7f0eb5073b72194c2a403775b5b30e00c32fec29e", "langs": ["yue"] },
  { "file": "zh.tzf.gz", "bytes": 37248428, "sha256": "533cd1ccf30fc6f4e0308dfa81f80f0323bacc51a927c1850a24e7a8e176bb59", "langs": ["zh-Hans", "zh-Hant"] }
];

// src/store.ts
var CACHE = "tinyasr-web-v1";
var PART = 4 * 1024 * 1024;
var ATTEMPTS = 4;
var STALL_MS = 2e4;
var PREFIX = new URL("./kept/", import.meta.url).href; // SecuRAX: names in this device's own store, never asked of anyone
var key = (a) => PREFIX + a.sha256;
var partKey = (a, i) => `${key(a)}/part/${i}`;
async function openCache() {
  try {
    return await caches.open(CACHE);
  } catch {
    return null;
  }
}
async function prune(cache) {
  const current2 = new Set([VAD, PARAGRAPHS, ...PACKS].map((a) => a.sha256));
  for (const r of await cache.keys()) {
    const sha = r.url.slice(PREFIX.length).split("/")[0];
    if (!sha || !current2.has(sha)) await cache.delete(r);
  }
}
var pruned = false;
async function put(cache, k, bytes) {
  if (!cache) return false;
  try {
    await cache.put(k, new Response(bytes));
    return true;
  } catch (err) {
    console.warn("tinyasr-web: could not store the model; it will be downloaded again next time.", err);
    return false;
  }
}
async function dropParts(cache, a) {
  if (!cache) return;
  await Promise.all(Array.from({ length: Math.ceil(a.bytes / PART) }, (_, i) => cache.delete(partKey(a, i))));
}
async function sha256(bytes) {
  if (!globalThis.crypto?.subtle) return null;
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(d, (b) => b.toString(16).padStart(2, "0")).join("");
}
var pause = (ms, signal) => new Promise((resolve, reject) => {
  const stop = () => {
    clearTimeout(t);
    reject(signal.reason);
  };
  const t = setTimeout(() => {
    signal.removeEventListener("abort", stop);
    resolve();
  }, ms);
  signal.addEventListener("abort", stop, { once: true });
});
async function download(base, a, cache, signal, onProgress) {
  const url = base + a.file;
  const buf = new Uint8Array(a.bytes);
  let got = 0;
  let stored = 0;
  for (; cache && got < a.bytes; stored++) {
    const hit = await cache.match(partKey(a, stored));
    if (!hit) break;
    const part = new Uint8Array(await hit.arrayBuffer());
    if (part.length !== Math.min(PART, a.bytes - got)) break;
    buf.set(part, got);
    got += part.length;
  }
  if (got) onProgress(got, a.bytes);
  let failures = 0;
  while (got < a.bytes) {
    signal.throwIfAborted();
    const from = got;
    const attempt = new AbortController();
    const forward = () => attempt.abort(signal.reason);
    signal.addEventListener("abort", forward, { once: true });
    let timer = 0;
    const expectData = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => attempt.abort(new Error(`${url}: no data for ${STALL_MS / 1e3} s`)), STALL_MS);
    };
    try {
      expectData();
      const r = await fetch(url, {
        signal: attempt.signal,
        cache: "no-store",
        headers: from ? { Range: `bytes=${from}-` } : {}
      });
      if (!r.ok) {
        await r.body?.cancel();
        const err = new TinyAsrError("download-failed", `${url}: HTTP ${r.status}`);
        if (r.status < 500 && r.status !== 408 && r.status !== 429) throw err;
        throw new Error(err.message);
      }
      if (from && r.status !== 206) got = stored = 0;
      const reader = r.body.getReader();
      for (; ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        expectData();
        if (got === 0 && (value[0] !== 31 || value.length > 1 && value[1] !== 139)) {
          await reader.cancel();
          throw new TinyAsrError(
            "download-failed",
            `${url} is not gzip data. If you host the models yourself, serve .gz files without "Content-Encoding: gzip".`
          );
        }
        if (got + value.length > a.bytes) {
          await reader.cancel();
          throw new TinyAsrError("checksum-mismatch", `${url} is larger than the ${a.bytes} bytes expected.`);
        }
        buf.set(value, got);
        got += value.length;
        onProgress(got, a.bytes);
        while (cache && got >= (stored + 1) * PART) {
          if (!await put(cache, partKey(a, stored), buf.slice(stored * PART, (stored + 1) * PART))) cache = null;
          stored++;
        }
      }
      if (got < a.bytes) throw new Error(`${url}: connection closed early`);
    } catch (err) {
      signal.throwIfAborted();
      if (err instanceof TinyAsrError) throw err;
      failures = got > from ? 1 : failures + 1;
      if (failures >= ATTEMPTS) {
        throw new TinyAsrError("download-failed", `Could not download ${url}`, { cause: err });
      }
      if (got === from && failures === ATTEMPTS - 1) got = stored = 0;
      await pause(500 * 2 ** (failures - 1), signal);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", forward);
    }
  }
  return buf;
}
async function load(base, a, signal, onProgress) {
  const cache = await openCache();
  if (cache && !pruned) {
    pruned = true;
    await prune(cache).catch(() => {
    });
  }
  const hit = await cache?.match(key(a));
  if (hit) {
    const bytes = new Uint8Array(await hit.arrayBuffer());
    if (bytes.length === a.bytes) {
      onProgress(a.bytes, a.bytes);
      return bytes;
    }
  }
  for (let last = false; ; last = true) {
    const bytes = await download(base, a, cache, signal, onProgress);
    const sum = await sha256(bytes);
    if (sum === null || sum === a.sha256) {
      await put(cache, key(a), bytes);
      await dropParts(cache, a);
      return bytes;
    }
    await dropParts(cache, a);
    if (last) throw new TinyAsrError("checksum-mismatch", `${base + a.file} is not the file this version expects.`);
  }
}
var running = /* @__PURE__ */ new Map();
async function fetchAsset(base, a, signal, onProgress) {
  signal?.throwIfAborted();
  const id = base + a.sha256;
  let r = running.get(id);
  if (!r) {
    const controller = new AbortController();
    const listeners = /* @__PURE__ */ new Set();
    const entry = { controller, listeners, waiting: 0, loaded: 0, promise: null };
    entry.promise = load(base, a, controller.signal, (n, total) => {
      entry.loaded = n;
      for (const f of listeners) f(n, total);
    }).finally(() => {
      if (running.get(id) === entry) running.delete(id);
    });
    entry.promise.catch(() => {
    });
    running.set(id, entry);
    r = entry;
  }
  const mine = r;
  mine.waiting++;
  if (onProgress) {
    mine.listeners.add(onProgress);
    if (mine.loaded) onProgress(mine.loaded, a.bytes);
  }
  try {
    return await abortable(mine.promise, signal);
  } finally {
    if (onProgress) mine.listeners.delete(onProgress);
    if (--mine.waiting === 0 && signal?.aborted) {
      if (running.get(id) === mine) running.delete(id);
      mine.controller.abort(signal.reason);
    }
  }
}
function abortable(p, signal) {
  if (!signal) return p;
  return new Promise((resolve, reject) => {
    const stop = () => reject(signal.reason);
    if (signal.aborted) return stop();
    signal.addEventListener("abort", stop, { once: true });
    p.then(resolve, reject).finally(() => signal.removeEventListener("abort", stop));
  });
}
async function isStored(a) {
  const cache = await openCache();
  return !!await cache?.match(key(a));
}
async function clearCache() {
  await globalThis.caches?.delete(CACHE);
}
async function gunzip(gz) {
  return new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

// src/engine.ts
var config = {};
var current = null;
function configure(options) {
  if (current) throw new Error("tinyasr-web: call configure() before anything else, or after dispose().");
  config = { ...config, ...options };
}
var modelBase = () => config.modelBase ? new URL(config.modelBase, document.baseURI).href : MODEL_BASE;
var RELAXED = new Uint8Array([
  0,
  97,
  115,
  109,
  1,
  0,
  0,
  0,
  1,
  5,
  1,
  96,
  0,
  1,
  123,
  3,
  2,
  1,
  0,
  10,
  15,
  1,
  13,
  0,
  65,
  1,
  253,
  15,
  65,
  2,
  253,
  15,
  253,
  128,
  2,
  11
]);
var wasmUrl = {
  "tinyasr.wasm": () => new URL("./wasm/tinyasr.wasm", import.meta.url),
  "tinyasr-relaxed.wasm": () => new URL("./wasm/tinyasr-relaxed.wasm", import.meta.url),
  "tinyasr-mt.wasm": () => new URL("./wasm/tinyasr-mt.wasm", import.meta.url),
  "tinyasr-mt-relaxed.wasm": () => new URL("./wasm/tinyasr-mt-relaxed.wasm", import.meta.url)
};
async function fetchWasm(threaded) {
  const name = `tinyasr${threaded ? "-mt" : ""}${WebAssembly.validate(RELAXED) ? "-relaxed" : ""}.wasm`;
  const url = config.wasmBase ? new URL(name, new URL(config.wasmBase, document.baseURI)) : wasmUrl[name]();
  const fail = (why, cause) => new TinyAsrError("download-failed", `Could not load the engine from ${url} (${why}). See configure({ wasmBase }).`, {
    cause
  });
  const r = await fetch(url).catch((err) => {
    throw fail("network error", err);
  });
  if (!r.ok) throw fail(`HTTP ${r.status}`);
  const bytes = await r.arrayBuffer();
  if (new DataView(bytes).getUint32(0) !== 6386541) throw fail("not a WebAssembly file");
  return bytes;
}
var Engine = class _Engine {
  constructor(worker) {
    this.worker = worker;
    worker.onmessage = (ev) => this.receive(ev.data);
    worker.onerror = (ev) => {
      ev.preventDefault();
      this.fail(new TinyAsrError("engine-failed", ev.message || "The recognizer's worker could not start."));
    };
  }
  worker;
  pending = /* @__PURE__ */ new Map();
  nextId = 1;
  files = Promise.resolve();
  loading = Promise.resolve();
  users = /* @__PURE__ */ new Map();
  closed = false;
  static async start(signal) {
    const wanted = config.threads ?? Math.min(4, navigator.hardwareConcurrency || 1);
    const isolated = globalThis.crossOriginIsolated && typeof SharedArrayBuffer === "function";
    if (wanted > 1 && !isolated) {
      console.info(
        'tinyasr-web: using one thread. To use several, serve the page with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp".'
      );
    }
    const threads = isolated ? Math.max(1, Math.floor(wanted)) : 1;
    const [wasm, threaded, vad] = await Promise.all([
      fetchWasm(false),
      threads > 1 ? fetchWasm(true).catch(() => null) : null,
      fetchAsset(modelBase(), VAD, signal).then(gunzip)
    ]);
    const url = URL.createObjectURL(new Blob(['"use strict";(()=>{var x=s=>s.toLowerCase().replace(/[^\\p{L}\\p{M}\\p{N}]/gu,""),A=class{constructor(e,t){this.openSession=e;this.emit=t;this.session=e(!1)}openSession;emit;session;lowPower=!1;savingPower=!1;received=0;sessionStart=0;lastFinal=0;lastActivity=0;recent=new T(72e4);shown=[];probability=0;unheard=0;replaying=!1;nextId=1;push(e,t=0){this.recent.add(e),this.received+=e.length,this.handle(this.session.push(e)),t>5&&(this.lowPower=!0),this.unheard?this.replayUnheard():this.shown.length?this.received-Math.max(this.lastFinal,this.sessionStart)>72e4&&this.cut():this.lowPower&&!this.savingPower&&this.lastFinal===this.received?this.restart(6400):this.received-Math.max(this.lastActivity,this.sessionStart+24e4)>192e4&&this.restart(24e4)}finish(){this.handle(this.session.finish(),1/0),this.unheard&&(this.replayUnheard(),this.handle(this.session.finish(),1/0))}free(){this.session.free()}cut(){let e=this.recent.last(4e4),t=e.length-W(e),r=this.received-t;this.handle(this.session.finish(),r/16e3),this.lastFinal=r,this.restart(t)}replayUnheard(){let e=this.unheard;this.unheard=0,this.replaying=!0,this.restart(e),this.replaying=!1}findUnheard(e){let t=this.received-Math.round(e.end*16e3);if(this.replaying||t<32e3)return 0;let r=this.recent.last(72e4),i=C(r),n=[...i].sort((h,c)=>h-c)[Math.floor(i.length*.9)];if(i.slice(Math.max(0,Math.ceil((r.length-t)/320))).filter(h=>h>n/100).length*320<12800)return 0;let a=Math.max(0,r.length-t-.2*16e3);return r.length-a-W(r.subarray(a,a+16e3))}restart(e){let t=this.recent.last(e);this.session.free(),this.session=this.openSession(this.lowPower),this.savingPower=this.lowPower,this.sessionStart=this.received-t.length,this.lastActivity=this.received,this.handle(this.session.push(t))}handle(e,t){let r=[],i=null;for(let o of e)o.type==="commit"?r.push(...o.words):o.type==="partial"?i=[...o.open,...o.tail]:o.type==="eou"&&(this.probability=o.p);if(!r.length&&!i)return;this.lastActivity=this.received;let n=t!==void 0&&t!==1/0,l=o=>({...o,start:o.start+this.sessionStart/16e3,end:o.end+this.sessionStart/16e3}),a=r.map(l);if(n){a=a.filter(E=>E.start<t);let o=a.at(-1);o&&(o.text=o.text.replace(/(\\.\\.\\.|\u2026)$/,""))}let h=this.identify(a);h.length&&(this.emit({type:"final",words:h}),this.lastFinal=this.received);let c=new Set(h.map(o=>o.id));this.shown=n?[]:i?this.identify(i.map(l),c):this.shown.filter(o=>!c.has(o.id)),this.emit({type:"partial",words:this.shown}),h.length&&!this.shown.length&&!n&&(this.unheard=this.findUnheard(h.at(-1))),h.length&&!this.shown.length&&!this.unheard&&t===void 0&&(this.emit({type:"turnEnd",at:this.received/16e3,probability:this.probability}),this.probability=0)}identify(e,t=new Set){let r=this.shown.filter(n=>!t.has(n.id)),i=0;return e.map(n=>{let l=x(n.text),a=c=>Math.abs(c.start-n.start)<.5,h=r.findIndex((c,o)=>o>=i&&a(c)&&x(c.text)===l);return h<0&&(h=r.findIndex((c,o)=>o>=i&&Math.abs(c.start-n.start)<.15)),h<0?{...n,id:this.nextId++}:(i=h+1,{...n,id:r[h].id})})}},T=class{constructor(e){this.size=e;this.buffer=new Float32Array(e)}size;buffer;total=0;add(e){let t=e.subarray(Math.max(0,e.length-this.size)),r=(this.total+e.length-t.length)%this.size,i=t.subarray(0,this.size-r);this.buffer.set(i,r),this.buffer.set(t.subarray(i.length)),this.total+=e.length}last(e){let t=Math.min(e,this.size,this.total),r=new Float32Array(t),i=((this.total-t)%this.size+this.size)%this.size,n=this.buffer.subarray(i,i+t);return r.set(n),r.set(this.buffer.subarray(0,t-n.length),n.length),r}};function W(s){let e=0,t=1/0;for(let r=0;r+1600<=s.length;r+=1600/4){let i=0;for(let n=r;n<r+1600;n++)i+=s[n]**2;i<t&&(t=i,e=r)}return e+1600/2}function C(s){let e=[];for(let t=0;t+320<=s.length;t+=320){let r=0;for(let i=t;i<t+320;i++)r+=s[i]**2;e.push(r)}return e}var m=class{constructor(e,t,r=1){this.asr=e;this.memory=t;this.threads=r}asr;memory;threads;loadModel(e,t,r){let i=this.withBytes(e,(n,l)=>this.withBytes(t,(a,h)=>this.checked("could not load the model",(c,o)=>this.asr.tinyasr_load(n,l,a,h,c,o))));return r&&this.withBytes(r,(n,l)=>this.checked("could not load the paragraph model",(a,h)=>this.asr.tinyasr_set_para(i,n,l,a,h))),this.threads>1&&this.asr.tinyasr_set_parallel_for(i,this.asr.tinyasr_web_parallel_for(),0,this.threads),i}freeModel(e){this.asr.tinyasr_free(e)}openSession(e,t,r,i){let{asr:n}=this,l=this.withLanguage(t,(a,h,c)=>n.tinyasr_session_new(e,a,n.tinyasr_clock(),r,i?1:0,h,c));return{push:a=>JSON.parse(this.withSamples(a,(h,c)=>this.text(n.tinyasr_session_push(l,h,c)))),finish:()=>JSON.parse(this.text(n.tinyasr_session_finish(l))),free:()=>n.tinyasr_session_free(l)}}openFile(e,t,r){let{asr:i}=this,n=this.withLanguage(t,(l,a,h)=>i.tinyasr_file_new(e,l,r,a,h));return{push:l=>this.withSamples(l,(a,h)=>i.tinyasr_file_push(n,a,h)),finish:()=>i.tinyasr_file_finish(n),next:()=>{let l=i.tinyasr_file_next(n);return l?JSON.parse(this.text(l)):null},position:()=>i.tinyasr_file_position(n),free:()=>i.tinyasr_file_free(n)}}heap(){return new Uint8Array(this.memory.buffer)}text(e){let t=this.heap();return new TextDecoder().decode(t.slice(e,t.indexOf(0,e)))}withBytes(e,t){let r=this.asr.tinyasr_alloc(e.length);try{return this.heap().set(e,r),t(r,e.length)}finally{this.asr.tinyasr_dealloc(r,e.length)}}withSamples(e,t){return this.withBytes(new Uint8Array(e.buffer,e.byteOffset,e.byteLength),r=>t(r,e.length))}withLanguage(e,t){return this.withBytes(new TextEncoder().encode(`${e}\\0`),r=>this.checked("could not start recognition",(i,n)=>t(r,i,n)))}checked(e,t){let r=this.asr.tinyasr_alloc(512);try{this.heap()[r]=0;let i=t(r,512);if(!i)throw new Error(this.text(r)||e);return i}finally{this.asr.tinyasr_dealloc(r,512)}}};var _=s=>self.postMessage(s),S=16e3,F=5*S,L=2e3,I=1<<20,H=8,p,M,v=new Map,b=new Set,R=new Map,U=()=>performance.now()/1e3;async function B(s,e,t){let r=[],i=URL.createObjectURL(new Blob([t],{type:"text/javascript"})),n;try{let l=new WebAssembly.Memory({initial:1024,maximum:16384,shared:!0}),a=new Int32Array(new SharedArrayBuffer(64)),h,c=(w,y,g)=>{for(a[1]=w,a[4]=y,a[5]=g,Atomics.store(a,2,0),Atomics.store(a,3,0),Atomics.add(a,0,1),Atomics.notify(a,0);;){let d=Atomics.add(a,2,1);if(d>=w)break;h(y,g,d)}for(let d=0,f;(f=Atomics.load(a,3))<e-1;d++)d>L&&Atomics.wait(a,3,f,1)},o=await WebAssembly.compile(s),u=(await WebAssembly.instantiate(o,{env:{memory:l,now:U,parallel_for:c}})).exports;return h=u.tinyasr_web_task,await new Promise((w,y)=>{n=setTimeout(()=>y(new Error("helper threads did not start in time")),1e4);let g=0;for(let d=1;d<e;d++){let f=new Worker(i);r.push(f),f.onerror=N=>{N.preventDefault(),y(new Error(N.message||"a helper thread failed to start"))},f.onmessage=()=>{++g===e-1&&w()};let D={module:o,memory:l,control:a,stackTop:u.tinyasr_alloc(I)+I,tls:u.tinyasr_alloc(u.__tls_size.value),spin:L};f.postMessage(D)}}),new m(u,l,e)}catch(l){for(let a of r)a.terminate();throw l}finally{clearTimeout(n),URL.revokeObjectURL(i)}}async function z(s){if(M=new Uint8Array(s.vad),s.threaded&&s.threads>1)try{return await B(s.threaded,s.threads,s.helper)}catch(t){console.warn("tinyasr-web: threads are not available, using one.",t)}let{instance:e}=await WebAssembly.instantiate(s.wasm,{env:{now:U}});return new m(e.exports,e.exports.memory)}function j(s){for(let t of s.drop)p.freeModel(v.get(t)),v.delete(t);let e=s.paragraphs&&new Uint8Array(s.paragraphs);v.set(s.model,p.loadModel(new Uint8Array(s.bytes),M,e))}var P=new MessageChannel,k=[];P.port1.onmessage=()=>k.shift()();function O(){return new Promise(s=>{k.push(s),P.port2.postMessage(0)})}async function q(s){let{id:e,pcm:t}=s,r=p.openFile(v.get(s.model),s.lang,s.beam);try{let i=t.length/S,n=()=>{for(let l;l=r.next();)_({id:e,type:"words",words:l,progress:Math.min(1,r.position()/i)})};for(let l=0;l<t.length;l+=F){if(b.has(e))return!1;r.push(t.subarray(l,l+F)),n(),await O()}return b.has(e)?!1:(r.finish(),n(),!0)}finally{r.free()}}async function G(s){let{id:e,audio:t,lang:r,beam:i}=s,n=v.get(s.model),l=new A(o=>p.openSession(n,r,o?1:i,o),o=>_({id:e,...o})),a=[],h=!1,c=()=>{};R.set(e,()=>{h=!0,c()}),t.onmessage=({data:o})=>{o?a.push(o):h=!0,c()};try{for(;!b.has(e);)if(a.length){let o=a.reduce((E,u)=>E+u.length,0);l.push(Q(a.splice(0,H)),o/S),await O()}else{if(h)return l.finish(),!0;await new Promise(o=>c=o)}return!1}finally{l.free(),t.close(),R.delete(e)}}function Q(s){let e=new Float32Array(s.reduce((r,i)=>r+i.length,0)),t=0;for(let r of s)e.set(r,t),t+=r.length;return e}self.onmessage=async({data:s})=>{if(s.type==="finish"){R.get(s.id)?.();return}if(s.type==="cancel"){b.add(s.id),R.get(s.id)?.();return}let e=performance.now();try{let t=!0;s.type==="init"?p=await z(s):s.type==="load"?j(s):s.type==="file"?t=await q(s):t=await G(s);let r=(performance.now()-e)/1e3;_(t?{id:s.id,type:"done",threads:p.threads,seconds:r}:{id:s.id,type:"cancelled"})}catch(t){let r=t instanceof WebAssembly.RuntimeError||t instanceof RangeError;_({id:s.id,type:"error",message:t instanceof Error?t.message:String(t),fatal:r})}finally{b.delete(s.id)}};})();\n'], { type: "text/javascript" }));
    const engine2 = new _Engine(new Worker(url, { name: "tinyasr" }));
    try {
      await engine2.call({ type: "init", wasm, threaded, threads, helper: '"use strict";(()=>{self.onmessage=n=>{let{module:r,memory:a,control:e,stackTop:l,tls:m,spin:c}=n.data,o=new WebAssembly.Instance(r,{env:{memory:a,now:()=>performance.now()/1e3,parallel_for:()=>{throw new Error("nested parallel step")}}}).exports;o.__stack_pointer.value=l,o.__wasm_init_tls(m),self.postMessage("up");let t=0;for(;;){for(let s=0;Atomics.load(e,0)===t;s++)s>c&&Atomics.wait(e,0,t);t=Atomics.load(e,0);let i=e[1],p=e[4],b=e[5];for(;;){let s=Atomics.add(e,2,1);if(s>=i)break;o.tinyasr_web_task(p,b,s)}Atomics.add(e,3,1),Atomics.notify(e,3)}};})();\n', vad }, [
        wasm,
        vad,
        ...threaded ? [threaded] : []
      ]);
      return engine2;
    } catch (err) {
      engine2.close();
      throw err;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  receive(m) {
    const p = this.pending.get(m.id);
    if (!p) return;
    if (m.type !== "done" && m.type !== "cancelled" && m.type !== "error") return p.onUpdate?.(m);
    this.pending.delete(m.id);
    if (m.type === "done") p.resolve(m);
    else if (m.type === "cancelled") p.reject(new DOMException("Cancelled", "AbortError"));
    else {
      const err = new TinyAsrError("engine-failed", m.message);
      p.reject(err);
      if (m.fatal) this.fail(err);
    }
  }
  fail(err) {
    this.close();
    for (const p of this.pending.values()) p.reject(err);
    this.pending.clear();
  }
  close() {
    this.closed = true;
    this.worker.terminate();
    if (active === this) {
      active = null;
      current = null;
    }
  }
  dispose() {
    this.fail(new TinyAsrError("engine-failed", "The recognizer was disposed."));
  }
  call(request, transfer, onUpdate, signal) {
    if (this.closed) return Promise.reject(new TinyAsrError("engine-failed", "The recognizer was disposed."));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const cancel = () => this.worker.postMessage({ type: "cancel", id });
      const settle = () => signal?.removeEventListener("abort", cancel);
      this.pending.set(id, {
        resolve: (m) => (settle(), resolve(m)),
        reject: (e) => (settle(), reject(e)),
        onUpdate
      });
      signal?.addEventListener("abort", cancel, { once: true });
      this.worker.postMessage({ ...request, id }, transfer);
    });
  }
  async withModel(choice, signal, use) {
    const model = choice.pack.file + (choice.paragraphs ? "+paragraphs" : "");
    const loaded = this.loading.then(async () => {
      if (!this.users.has(model)) await this.load(model, choice, signal);
      this.users.set(model, this.users.get(model) + 1);
    });
    this.loading = loaded.catch(() => {
    });
    await loaded;
    try {
      return await use(model);
    } finally {
      this.users.set(model, this.users.get(model) - 1);
    }
  }
  async load(model, { pack, paragraphs }, signal) {
    signal?.throwIfAborted();
    const fetchModel = async (asset) => gunzip(await fetchAsset(modelBase(), asset, signal));
    const [bytes, extra] = await Promise.all([fetchModel(pack), paragraphs ? fetchModel(PARAGRAPHS) : null]);
    const drop = [...this.users].filter(([, users]) => users === 0).map(([name]) => name);
    for (const name of drop) this.users.delete(name);
    await this.call({ type: "load", model, bytes, paragraphs: extra, drop }, extra ? [bytes, extra] : [bytes]);
    this.users.set(model, 0);
  }
  transcribeFile(job) {
    const { signal, lang, beam, pcm } = job;
    const result = this.files.then(
      () => this.withModel(job, signal, (model) => {
        signal?.throwIfAborted();
        const onUpdate = (update) => {
          if (!signal?.aborted) job.onUpdate(update);
        };
        return this.call({ type: "file", model, lang, beam, pcm }, [pcm.buffer], onUpdate, signal);
      })
    );
    this.files = result.catch(() => {
    });
    return abortable(result, signal);
  }
  transcribeLive(job) {
    const { lang, beam, audio } = job;
    let id = 0;
    let finished = false;
    const finish = () => {
      finished = true;
      if (id) this.worker.postMessage({ type: "finish", id });
    };
    const done = this.withModel(job, void 0, (model) => {
      id = this.nextId;
      const running2 = this.call({ type: "live", model, lang, beam, audio }, [audio], job.onUpdate);
      if (finished) finish();
      return running2;
    });
    return { done, finish };
  }
  isLoaded(pack) {
    return this.users.has(pack.file);
  }
};
var active = null;
function engine() {
  if (!current) {
    const p = Engine.start().then(
      (e) => {
        if (current === p) active = e;
        else e.close();
        return e;
      },
      (err) => {
        if (current === p) current = null;
        throw err;
      }
    );
    current = p;
  }
  return current;
}
function dispose() {
  const e = active;
  active = null;
  current = null;
  e?.dispose();
}
async function ensurePack(pack, signal, onProgress) {
  if (active?.isLoaded(pack)) return;
  await fetchAsset(modelBase(), pack, signal, onProgress);
}

// src/format.ts
function wordsToText(words) {
  let s = "";
  for (const w of words) s += (s && !w.join && !s.endsWith("\n") ? " " : "") + w.text;
  return s.trim();
}
var LINE = 42;
var MAX_CHARS = LINE * 2;
var MAX_SECONDS = 6;
var PAUSE = 0.8;
var SENTENCE_END = /[.?!…。？！।۔؟]["'”’»)]*$/;
function cues(words) {
  const groups = [];
  let g = [];
  const close = () => {
    if (g.length) groups.push(g);
    g = [];
  };
  for (const w of words) {
    if (!w.text.trim()) {
      close();
      continue;
    }
    const first = g[0];
    const prev = g.at(-1);
    if (first && prev) {
      const long = wordsToText([...g, w]).length > MAX_CHARS || w.end - first.start > MAX_SECONDS;
      if (long || w.start - prev.end > PAUSE || SENTENCE_END.test(prev.text) && !w.join) close();
    }
    g.push(w);
  }
  close();
  return groups.map((g2, i) => {
    const start = g2[0].start;
    const next = groups[i + 1]?.[0]?.start ?? Infinity;
    const end = Math.max(start + 0.1, Math.min(next, Math.max(g2.at(-1).end + 0.4, start + 1)));
    return { start, end, text: wrap(wordsToText(g2)) };
  });
}
function wrap(text) {
  if (text.length <= LINE) return text;
  let best = -1;
  for (let i = text.indexOf(" "); i >= 0; i = text.indexOf(" ", i + 1)) {
    if (best < 0 || Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2)) best = i;
  }
  return best < 0 ? text : text.slice(0, best) + "\n" + text.slice(best + 1);
}
function clock(t, decimal) {
  const ms = Math.round(t * 1e3);
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 36e5))}:${p(Math.floor(ms / 6e4) % 60)}:${p(Math.floor(ms / 1e3) % 60)}${decimal}${p(ms % 1e3, 3)}`;
}
function wordsToSrt(words) {
  return cues(words).map((c, i) => `${i + 1}
${clock(c.start, ",")} --> ${clock(c.end, ",")}
${c.text}
`).join("\n");
}
function wordsToVtt(words) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return "WEBVTT\n\n" + cues(words).map((c) => `${clock(c.start, ".")} --> ${clock(c.end, ".")}
${esc(c.text)}
`).join("\n");
}

// src/languages.ts
var byCode = /* @__PURE__ */ new Map();
for (const pack of PACKS) for (const code of pack.langs) byCode.set(code.toLowerCase(), { code, pack });
var ALIASES = {
  zh: "zh-Hans",
  "zh-cn": "zh-Hans",
  "zh-sg": "zh-Hans",
  "zh-tw": "zh-Hant",
  "zh-hk": "zh-Hant",
  "zh-mo": "zh-Hant",
  uz: "uz-Latn",
  ku: "ku-Kurmanji",
  kmr: "ku-Kurmanji",
  ckb: "ku-Sorani",
  no: "no-Bokm\xE5l",
  nb: "no-Bokm\xE5l",
  nn: "no-Nynorsk",
  "sr-latn": "sr_latn"
};
function resolveLanguage(tag) {
  for (let t = tag.trim().toLowerCase(); t; t = t.includes("-") ? t.slice(0, t.lastIndexOf("-")) : "") {
    const hit = byCode.get((ALIASES[t] ?? t).toLowerCase());
    if (hit) return hit;
  }
  throw new TinyAsrError("unsupported-language", `No TinyASR model for language "${tag}". See languages().`);
}
function languages() {
  return PACKS.flatMap((p) => p.langs).sort();
}

// src/recognizer.ts
var RAW_VOICE = {
  channelCount: 1,
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false
};
var FLUSH_TIMEOUT = 1e3;
var Recognizer = class {
  constructor(lang, beam) {
    this.lang = lang;
    this.beam = beam;
  }
  lang;
  beam;
  listeners = {};
  current = "idle";
  capture = null;
  run = null;
  starting = null;
  stopping = null;
  get state() {
    return this.current;
  }
  on(event, listener) {
    const listeners = this.listeners[event] ??= /* @__PURE__ */ new Set();
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  start(options = {}) {
    if (this.current !== "idle") {
      return Promise.reject(new Error(`tinyasr-web: start() was called while ${this.current}.`));
    }
    this.setState("starting");
    this.starting = this.open(options);
    return this.starting;
  }
  stop() {
    this.stopping ??= this.finish().finally(() => this.stopping = null);
    return this.stopping;
  }
  async open(options) {
    const opening = Capture.open(options, () => this.lost());
    try {
      const [capture, asr] = await Promise.all([opening, engine()]);
      const { code, pack } = resolveLanguage(this.lang);
      const run = asr.transcribeLive({
        pack,
        lang: code,
        beam: this.beam,
        audio: capture.audio,
        onUpdate: (update) => this.receive(update)
      });
      this.capture = capture;
      this.run = run;
      run.done.catch((err) => this.fail(run, err));
      this.setState("listening");
    } catch (err) {
      opening.then((capture) => capture.close()).catch(() => {
      });
      this.setState("idle");
      throw err;
    }
  }
  async finish() {
    await this.starting?.catch(() => {
    });
    const { capture, run } = this;
    if (!capture || !run) return;
    this.setState("stopping");
    capture.end();
    const timer = setTimeout(run.finish, FLUSH_TIMEOUT);
    await run.done.catch(() => {
    });
    clearTimeout(timer);
    this.release(run);
  }
  lost() {
    if (this.current !== "listening") return;
    this.emit("error", new TinyAsrError("microphone-lost", "The microphone was disconnected or turned off."));
    void this.stop();
  }
  fail(run, err) {
    if (this.run !== run) return;
    this.release(run);
    this.emit("error", err);
  }
  release(run) {
    if (this.run !== run) return;
    this.capture?.close();
    this.capture = null;
    this.run = null;
    this.setState("idle");
  }
  receive(update) {
    if (update.type === "partial") this.emit("partial", update.words);
    else if (update.type === "final") this.emit("final", update.words);
    else if (update.type === "turnEnd") this.emit("turnEnd", { at: update.at, probability: update.probability });
  }
  setState(state) {
    if (state === this.current) return;
    this.current = state;
    this.emit("state", state);
  }
  emit(event, value) {
    for (const listener of [...this.listeners[event] ?? []]) {
      try {
        listener(value);
      } catch (err) {
        reportError(err);
      }
    }
  }
};
var Capture = class _Capture {
  constructor(audio, context, source, node, release) {
    this.audio = audio;
    this.context = context;
    this.source = source;
    this.node = node;
    this.release = release;
  }
  audio;
  context;
  source;
  node;
  release;
  static async open({ stream, microphone }, onLost) {
    const context = new AudioContext();
    const url = URL.createObjectURL(new Blob(['"use strict";(()=>{var l=class{constructor(e,t){this.from=e;this.to=t;this.ratio=Math.min(1,t/e)*.92,this.half=Math.ceil(16/this.ratio),this.history=new Float32Array(this.half),this.index=this.half}from;to;ratio;half;kernels=new Map;history;index;remainder=0;process(e){if(this.from===this.to)return e.slice();let t=new Float32Array(this.history.length+e.length);t.set(this.history),t.set(e,this.history.length);let s=[];for(;this.index+this.half<t.length;){let r=this.kernel(this.remainder),o=this.index-this.half+1,n=0;for(let i=0;i<r.length;i++)n+=t[o+i]*r[i];s.push(n),this.remainder+=this.from,this.index+=Math.floor(this.remainder/this.to),this.remainder%=this.to}let a=Math.min(t.length,Math.max(0,this.index-this.half+1));return this.history=t.slice(a),this.index-=a,Float32Array.from(s)}kernel(e){let t=this.kernels.get(e);if(!t){t=new Float32Array(this.half*2);let s=e/this.to,a=0;for(let r=0;r<t.length;r++){let o=r-this.half+1-s,n=Math.PI*o*this.ratio,i=o===0?1:Math.sin(n)/n,f=.5+.5*Math.cos(Math.PI*o/this.half);t[r]=i*f,a+=t[r]}for(let r=0;r<t.length;r++)t[r]/=a;this.kernels.set(e,t)}return t}};var h=640,p=128,c=class extends AudioWorkletProcessor{resampler=new l(sampleRate,16e3);block=new Float32Array(h);filled=0;target=null;ended=!1;constructor(){super(),this.port.onmessage=({data:e})=>{if(e!=="end"){this.target=e;return}this.ended=!0,this.send(this.block.slice(0,this.filled)),this.target?.postMessage(null)}}process([e]){if(this.ended)return!1;let t=this.resampler.process(e?.[0]??new Float32Array(p));for(let s of t)this.block[this.filled++]=s,this.filled===h&&(this.send(this.block),this.block=new Float32Array(h),this.filled=0);return!0}send(e){e.length&&this.target?.postMessage(e,[e.buffer])}};registerProcessor("tinyasr-capture",c);})();\n'], { type: "text/javascript" }));
    let owned = null;
    try {
      const [input] = await Promise.all([
        stream ?? openMicrophone(microphone).then((s) => owned = s),
        context.audioWorklet.addModule(url)
      ]);
      const track = input.getAudioTracks()[0];
      if (!track) throw new TinyAsrError("microphone-unavailable", "The stream has no audio track.");
      const node = new AudioWorkletNode(context, "tinyasr-capture", {
        numberOfOutputs: 0,
        channelCount: 1,
        channelCountMode: "explicit"
      });
      const { port1, port2 } = new MessageChannel();
      node.port.postMessage(port1, [port1]);
      const player = new Audio();
      player.muted = true;
      player.srcObject = input;
      const source = context.createMediaStreamSource(input);
      source.connect(node);
      const resume = () => {
        if (context.state !== "running" && context.state !== "closed") context.resume().catch(() => {
        });
      };
      resume();
      track.addEventListener("ended", onLost);
      context.addEventListener("statechange", resume);
      document.addEventListener("visibilitychange", resume);
      return new _Capture(port2, context, source, node, () => {
        track.removeEventListener("ended", onLost);
        context.removeEventListener("statechange", resume);
        document.removeEventListener("visibilitychange", resume);
        player.srcObject = null;
        stopTracks(owned);
      });
    } catch (err) {
      stopTracks(owned);
      void context.close();
      throw err;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  end() {
    this.node.port.postMessage("end");
  }
  close() {
    this.release();
    this.source.disconnect();
    if (this.context.state !== "closed") void this.context.close();
  }
};
function stopTracks(stream) {
  for (const track of stream?.getTracks() ?? []) track.stop();
}
async function openMicrophone(constraints = {}) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new TinyAsrError("microphone-unavailable", "The microphone needs a secure page (https or localhost).");
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { ...RAW_VOICE, ...constraints } });
  } catch (cause) {
    const denied = cause instanceof DOMException && ["NotAllowedError", "SecurityError"].includes(cause.name);
    throw denied ? new TinyAsrError("microphone-denied", "The microphone was not allowed.", { cause }) : new TinyAsrError("microphone-unavailable", "No usable microphone was found.", { cause });
  }
}

// src/index.ts
async function transcribe(source, options) {
  const { signal, onProgress, onWords, paragraphs = false, beam = 0 } = options;
  const { code, pack } = resolveLanguage(options.lang);
  signal?.throwIfAborted();
  const setup = new AbortController();
  const stop = () => setup.abort(signal.reason);
  signal?.addEventListener("abort", stop, { once: true });
  let ready;
  try {
    ready = await Promise.all([
      toPcm(source, setup.signal),
      engine(),
      ensurePack(pack, setup.signal, (n, total) => onProgress?.({ phase: "download", progress: n / total }))
    ]);
  } catch (err) {
    setup.abort(err);
    throw err;
  } finally {
    signal?.removeEventListener("abort", stop);
  }
  const [pcm, e] = ready;
  const duration = pcm.length / SAMPLE_RATE;
  const words = [];
  onProgress?.({ phase: "transcribe", progress: 0 });
  const { threads, seconds } = await e.transcribeFile({
    pack,
    lang: code,
    pcm,
    beam,
    paragraphs,
    signal,
    onUpdate(update) {
      if (update.type !== "words") return;
      words.push(...update.words);
      onWords?.(update.words);
      onProgress?.({ phase: "transcribe", progress: update.progress });
    }
  });
  onProgress?.({ phase: "transcribe", progress: 1 });
  return {
    text: wordsToText(words),
    words,
    srt: wordsToSrt(words),
    vtt: wordsToVtt(words),
    lang: code,
    duration,
    elapsed: seconds,
    threads
  };
}
async function preload(lang, options = {}) {
  const { signal, onProgress } = options;
  const { pack } = resolveLanguage(lang);
  await Promise.all([
    engine(),
    ensurePack(pack, signal, (n, total) => onProgress?.({ phase: "download", progress: n / total }))
  ]);
}
async function isDownloaded(lang) {
  return isStored(resolveLanguage(lang).pack);
}
async function createRecognizer(options) {
  await preload(options.lang, options);
  return new Recognizer(options.lang, options.beam ?? 0);
}
export {
  TinyAsrError,
  clearCache,
  configure,
  createRecognizer,
  dispose,
  isDownloaded,
  languages,
  preload,
  transcribe,
  wordsToSrt,
  wordsToText,
  wordsToVtt
};
