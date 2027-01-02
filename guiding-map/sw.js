/* SecuRAX — offline shell.
   The cache is named after the BUILD the page registered (sw.js?b=<commit>, from build.json, written by every
   `./securax up`), so a new build installs a new worker and drops the old cache by itself. Nothing to bump by hand. */
const BUILD = new URL(self.location.href).searchParams.get("b") || "dev";
const CACHE = "guiding-map-securax-" + BUILD;
const MINE = "guiding-map-", BEFORE = "gm-before", NOTES = "gm-notes";   // a few small facts this device keeps between versions: its place in the queue, a version that would not start
let signedOut = false;   // the Access session has run out: see the page-opening rule below
const SHELL = [
  "./",
  "./hub.html",
  "./map.html",
  "./features.js",
  "./manifest.json",
  "./hub.webmanifest",
  "./light-192.png",
  "./light-512.png",
  "./light-badge.png",
  "./first-light.webp", "./first-night.webp", "./first-glow.webp", "./first-light-phone.mp4", "./first-light-lite.mp4", "./first-light.mp3",
  "./remember.js", "./book.js", "./ways.js", "./how.js", "./clock.html", "./clock/clock.js", "./clock/words.js", "./clock/core.js", "./clock/clock.css", "./clock/rules.json", "./scan.html", "./scan/camera.js", "./scan/words.js", "./words-live.js", "./hub-words.js", "./heart/heart.js", "./heart/pulse-core.js", "./heart/heart.css", "./living/heart.js", "./moves/3d/heart.bin", "./moves/3d/chest.bin", "./wall/hands.html", "./wall/hands.js", "./wall/hands-words.js", "./wall/press.js", "./wall/wall.css", "./presence.html", "./presence/presence.js", "./presence/core.js", "./presence/skills.js", "./presence/room.js", "./presence/panel.js", "./presence/room-core.js", "./presence/mirror.js", "./presence/mirror-core.js", "./presence/cast.js", "./presence/people.js", "./presence/ears.js", "./presence/reply.js", "./presence/people-core.js", "./presence/atelier.js", "./presence/atelier-core.js", "./wall/score.js", "./presence/stories.js", "./presence/presence.css",   // the incident clock must open with no signal the first time too
  "./story.html", "./studio/fit.js", "./studio/film.js", "./story/score.mp3", "./story/score-phone.mp3", "./story/today.webp", "./story/goals.webp", "./story/rest.webp", "./story/wide.webp", "./moves/3d/view.js", "./moves/3d/figure.glb", "./moves/3d/athlete-squat.glb"   // the film plays with no signal
];

// The app first: it is ready for no signal as soon as its own pages are here. The films and the music follow on their own, once the new
// version is in charge (waiting for them kept a slow phone from being ready for over 90 seconds, sandbox 2026-12-27).
const LATER = /\.(mp4|mp3|glb)$|\/(story|studio|moves)\b/;

// ---- Ready for many people at once (doc 141) ----
// A file that did not change is taken from the version already here (kept.json names each file's content): an update is then under a fifth of
// what it was, on the person's data plan and on ours.
const names = c => c.match("./kept.json").then(r => (r ? r.json() : {})).catch(() => ({}));
async function carried(c, u, now) {
  if (!now[u]) return false;
  for (const k of (await caches.keys()).filter(k => k.indexOf(MINE) === 0 && k !== CACHE).reverse()) {   // the newest first
    const old = await caches.open(k), had = (await names(old))[u] === now[u] && await old.match(u);
    if (had) { await c.put(u, had); return true; }
  }
  return false;
}
// The version before this one stays, without its films, as the way back. One that would not start never takes the place of one that did.
async function wayBack(k) {
  if (!k || await note("bad").catch(() => null) === k.slice("guiding-map-securax-".length)) return;
  const o = await caches.open(k); if (!(await o.match("./"))) return;
  await caches.delete(BEFORE); const b = await caches.open(BEFORE);
  for (const q of await o.keys()) if (!LATER.test(new URL(q.url).pathname)) await b.put(q, await o.match(q));
}
async function note(k, v) {
  const c = await caches.open(NOTES), key = "./note-" + k;
  if (v !== undefined) await c.put(key, new Response(JSON.stringify(v)));
  const r = await c.match(key); return r ? r.json() : null;
}
// A new version goes to one device in a hundred, then to more and more, over the hours the publisher set (build.json, "rollout"). Each device
// draws its own place, new for every version, and tells nobody. Held: whoever does not have it yet keeps what works.
async function due(b, now) {
  if (!b || !b.commit || b.commit === BUILD) return true;
  if ((await note("bad")) === b.commit) return false;
  const r = b.rollout || {};
  if (r.hold) return false;
  if (!(r.hours > 0) || !(r.at > 0)) return true;
  const x = (now - r.at) / (r.hours * 36e5); if (x >= 1) return true;
  let n = await note("place"); if (!n) n = await note("place", 1 + Math.floor(Math.random() * 4e9));
  let h = 2166136261; for (const ch of n + b.commit) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h % 10000 < Math.max(100, 10000 * x * x);
}
function published() {   // the host's own clock: a phone with a wrong date still waits its turn
  return fetch(new Request("./build.json", { cache: "no-store", credentials: "same-origin" })).then(async r => {
    if (!r.ok || r.redirected) return { b: null, now: 0 };
    return { b: await r.json(), now: Date.parse(r.headers.get("date") || "") || Date.now() };
  }).catch(() => ({ b: null, now: 0 }));
}
self.addEventListener("message", e => {
  const m = e.data || {}, port = e.ports && e.ports[0];
  if (m.type === "gm-sealed") e.waitUntil(note("sealed", !!m.on).catch(() => {}));   // what a notification may say on this device
  if (!port) return;
  if (m.type === "gm-where") port.postMessage(at);
  if (m.type === "gm-due") e.waitUntil(published().then(p => due(p.b, p.now)).catch(() => true).then(ok => port.postMessage(ok)));
  // The page says this version did not start. If the one before it is still here, it opens instead, until a newer one is published.
  if (m.type === "gm-bad-boot") e.waitUntil((async () => {
    // the page can be newer than this worker (it came from the network a moment before its own worker): then the way back is this worker's own copy
    const newer = typeof m.build === "string" && m.build && m.build !== BUILD, k = newer ? CACHE : BEFORE, bad = newer ? m.build : BUILD;
    const ok = !!(await (await caches.open(k)).match("./")) && (await note("bad")) !== bad;
    if (ok) await note("bad", bad);
    port.postMessage(ok);
  })().catch(() => port.postMessage(false)));
});

// Which version a page belongs to is written in the page itself, so nothing else has to be asked, or believed. Unstamped (a machine of one's own): ours.
async function ours(res) {
  if (!/html/.test(res.headers.get("content-type") || "")) return true;
  const m = /name="securax-build" content="([^"]*)"/.exec((await res.clone().text()).slice(0, 4000)); return !m || m[1] === BUILD;
}
// A download that goes silent (a phone that moves from Wi-Fi to mobile data) never ends by itself, and one of them kept the whole app from being
// ready for no signal (2026-12-28). So each may be silent for 15 seconds at most, however long it takes in all, and is then asked for once more.
// Saving it can go silent too: then the wait ends as well, and the second try does not hand over a running stream but the whole file.
let at = "start";   // what this worker is doing, for whoever asks why it is not ready (gm-where)
function fetched(u, init, keep) {
  if (typeof AbortController === "undefined") return fetch(new Request(u, init)).then(res => keep(res, copy => copy));   // an older browser: as it was
  const once = whole => {
    const stop = new AbortController(); let t = 0, quit; const silent = new Promise((_, no) => { quit = no; });
    const heard = () => { clearTimeout(t); t = setTimeout(() => { stop.abort(); quit(new Error("silent")); }, 15000); };
    heard(); at = (whole ? "again " : "") + u;
    const job = fetch(new Request(u, init), { signal: stop.signal }).then(async res => {
      heard();
      if (whole && res.body && res.body.getReader) {
        const parts = [], r = res.clone().body.getReader(); for (;;) { const x = await r.read(); if (x.done) break; heard(); parts.push(x.value); }
        const all = new Blob(parts); at = "saving " + u; heard(); return keep(res, copy => new Response(all, { status: copy.status, statusText: copy.statusText, headers: copy.headers }));
      }
      return keep(res, copy => {
        if (!copy.body || !copy.body.pipeThrough || typeof TransformStream === "undefined") return copy;
        return new Response(copy.body.pipeThrough(new TransformStream({ transform(part, out) { heard(); out.enqueue(part); }, flush() { at = "saving " + u; } })), { status: copy.status, statusText: copy.statusText, headers: copy.headers });
      });
    });
    return Promise.race([job, silent]).finally(() => clearTimeout(t));
  };
  return once(false).catch(() => once(true));
}
async function store(c, files) {
  const now = await names(c);
  return files.reduce((before, u) => before.then(() => carried(c, u, now).catch(() => false)).then(done => done ||
    fetched(u, { credentials: "same-origin", redirect: "follow" }, (res, watched) => {
        if (sameOriginMove(res)) return c.put(u, watched(new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers })));   // a host's clean address (hub.html -> hub)
        if (!cacheable(res)) return;            // 302 to Access, opaque, or error
        const w = watched(res);
        return ours(w).then(yes => yes ? c.put(u, w) : undefined);   // the host moved on while this version was coming in
      })
      .catch(() => {})                          // one bad asset must not fail install
  ), Promise.resolve());
}
let rest = null;   // once in this worker's life; what is here already is not fetched again
function keepRest() {
  return rest || (rest = caches.open(CACHE).then(c => c.keys().then(ks => {
    const have = new Set(ks.map(q => q.url));
    return store(c, SHELL.filter(u => !have.has(new URL(u, self.location.href).href)));   // the films, and whatever a first install did not wait for
  })).catch(() => { rest = null; }));
}

// ---- Access-aware install: never let a redirect poison the precache ----
// The very first time, whatever may hold it up, the app is ready after 40 seconds with what it has; the rest follows (keepRest). An update takes
// the time it needs, because until then the version before it, which is whole, stays in place.
const first = work => typeof AbortController === "undefined" ? work : caches.keys().then(ks => ks.some(k => k.indexOf(MINE) === 0 && k !== CACHE) ? work : Promise.race([work, new Promise(ok => setTimeout(ok, 40000))]));
self.addEventListener("install", e => {
  e.waitUntil(
    first(caches.open(CACHE).then(c =>
      // One file at a time, handed straight to the store: all at once, each with a second copy kept in memory, added about 40 MB to the page
      // a person was using whenever a new build arrived (measured 2026-12-27, after "Aw, Snap!" on a phone).
      fetched("./kept.json", { credentials: "same-origin", cache: "no-cache" }, (r, watched) => cacheable(r) ? c.put("./kept.json", watched(r)) : null).catch(() => {})
        .then(() => store(c, SHELL.filter(u => !LATER.test(u))))
        .then(async () => { const now = await names(c); for (const u of SHELL.filter(u => LATER.test(u))) await carried(c, u, now); })   // the films already here come along; no network
        // the languages this device has read before come along to the new version, so it still opens in them with no signal
        .then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.indexOf("guiding-map-") === 0 && k !== CACHE).map(k => caches.open(k).then(o => o.keys()))))
        .then(all => [...new Set(all.flat().map(q => q.url).filter(u => /\/i18n\/(more|thoughts)\/[a-z]{2}\.json$/.test(u)))]
          .reduce((before, u) => before.then(() => fetch(u, { credentials: "same-origin" }).then(res => { if (cacheable(res)) return c.put(u, res); }).catch(() => {})), Promise.resolve()))
        .catch(() => {})
    )).then(() => { at = "installed"; return self.skipWaiting(); })
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => keys.filter(k => k.indexOf(MINE) === 0 && k !== CACHE))      // the store is shared: another app's offline copy is never ours to delete
      .then(async old => { await wayBack(old[old.length - 1]).catch(() => {}); await Promise.all(old.map(k => caches.delete(k))); })
      .then(() => self.clients.claim())
  );
});

// A response is cacheable only if it is a real, non-redirected, OK, basic response.
// opaqueredirect / redirected / !ok are exactly how a stale shell gets pinned forever.
function cacheable(res) {
  if (!res) return false;
  if (res.type === "opaqueredirect" || res.type === "opaque") return false;
  if (res.redirected) return false;
  if (!res.ok) return false;
  return true;
}

// A host that serves clean addresses (Cloudflare Pages answers /app/hub.html with a 308 to /app/hub) moves a page within this
// same origin. That is not the stale-shell risk above: the page is ours, so a clean copy (no redirect flag) may be cached and
// served offline. A redirect to another origin (the Access login, anything else) never counts.
function sameOriginMove(res) {
  try {
    return !!res && res.redirected && res.ok && res.type === "basic" && new URL(res.url).origin === location.origin;
  } catch (err) { return false; }
}

function cleanCopy(res) {
  return new Response(res.clone().body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

function isAccessRedirect(res) {
  try {
    return res.redirected && new URL(res.url).hostname.endsWith("cloudflareaccess.com");
  } catch (err) { return false; }
}

function tellClients(msg) {
  return self.clients.matchAll({ type: "window", includeUncontrolled: true })
    .then(cs => cs.forEach(c => c.postMessage(msg)));
}

// A module must be called JavaScript or the browser refuses it; a copy this device kept from before the server said so is put right here.
const module = href => opening(href, null).then(async r => !r.ok || /javascript/.test(r.headers.get("Content-Type") || "") ? r : new Response(await r.blob(), { headers: { "Content-Type": "text/javascript", "X-Content-Type-Options": "nosniff" } }));
async function opening(href, range) {
  const c = await caches.open(CACHE);
  let res = await c.match(href);
  if (!res) {
    res = await fetch(new Request(href, { credentials: "same-origin" }));
    if (!cacheable(res)) return res;
    await c.put(href, res.clone()).catch(() => {});
  }
  const m = /^bytes=(\d+)-(\d*)$/.exec(range || "");   // a film is asked for in parts; Safari refuses a whole one
  if (!m) return res;
  const all = await res.arrayBuffer(), from = +m[1], to = Math.min(m[2] ? +m[2] : all.byteLength - 1, all.byteLength - 1);
  if (from > to) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + all.byteLength } });
  return new Response(all.slice(from, to + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "video/webm",
    "Accept-Ranges": "bytes", "Content-Range": "bytes " + from + "-" + to + "/" + all.byteLength } });
}

// Network-first for the app shell so a redeploy lands immediately;
// cache is the fallback, so a dead connection still opens the app.
// Pages that live on the private network only. When it is off they said nothing and the app opened in their place, an old copy without the person's own things
// (owner 2026-12-29): now a calm page says which switch to turn on.
const PRIVATE = /^\/(keysafe|keys|watch|films)(\/|$)/;
// The Theatre has a second way in: the person's own front door, on any connection (owner 2026-12-29: "Without external tailscale app, theatre module was
// not working, fix it once for all"). This device's own page reads where that is, asks whether it answers, and goes there; it is asked for once when unknown.
const doorPage = () => new Response(String.raw`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theatre</title><body style="margin:0;min-height:100vh;box-sizing:border-box;display:grid;place-content:center;text-align:center;font:18px/1.5 system-ui,sans-serif;background:#07090e;color:#e8ecf4;padding:24px"><h1 id="h" style="font-size:26px;font-weight:500;margin:0 0 12px">Opening the Theatre</h1><p id="p" style="margin:0 auto;max-width:34ch">By your own address, without the private network.</p>
<form id="f" hidden style="margin:20px 0 0"><label for="a" style="display:block;font-size:16px;margin:0 0 8px">Your own web address, the one you sign in to</label><input id="a" type="text" inputmode="url" spellcheck="false" autocapitalize="off" autocomplete="url" style="box-sizing:border-box;width:min(340px,100%);min-height:52px;border-radius:14px;border:1px solid #7d8699;background:none;color:inherit;font:17px system-ui,sans-serif;padding:0 14px"><br><button style="margin:14px 0 0;min-height:52px;padding:0 32px;border:0;border-radius:28px;background:#fff;color:#0c1220;font:600 17px system-ui,sans-serif">Open it there</button><p style="margin:20px auto 0;max-width:34ch;font-size:16px;color:#aab3c5">Nothing of yours is lost. With Tailscale switched on, it opens here as before.</p></form>
<p id="r" hidden style="margin:24px 0 0"><a href="" style="display:inline-block;padding:14px 32px;border-radius:28px;background:#fff;color:#0c1220;font-weight:600;text-decoration:none">Try again</a></p><script>(function(){
var ok=/^https:\/\/([a-z0-9-]+\.)+[a-z]{2,63}$/,net=/\.ts\.net$/,$=function(i){return document.getElementById(i)},door="";
function say(h,p){$("h").textContent=h;$("p").textContent=p}
function ask(p){say("Open it at your own address",p);$("f").hidden=false;$("a").focus()}
function go(){var t=setTimeout(function(){no()},8000),over=false;function no(){if(over)return;over=true;clearTimeout(t);say("Your server is not answering","Nothing is lost. It may be starting again, or this device may be offline.");$("r").hidden=false}
fetch(door+"/door/?t="+Date.now(),{mode:"no-cors",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"}).then(function(){if(over)return;over=true;clearTimeout(t);location.replace(door+"/theatre/"+location.hash)},no)}
$("f").onsubmit=function(e){e.preventDefault();var o="";try{o=new URL("https://"+$("a").value.trim().replace(/^https?:\/\//i,"")).origin}catch(x){}
if(!ok.test(o)||net.test(o)){ask("That does not look like an address. Type it as you sign in, such as home.example.org.");return}door=o;try{localStorage.setItem("gm_front_door",JSON.stringify(o))}catch(x){}$("f").hidden=true;say("Opening the Theatre","By your own address.");go()};
try{door=JSON.parse(localStorage.getItem("gm_front_door"))||""}catch(x){}
if(typeof door==="string"&&ok.test(door)&&!net.test(door))go();else ask("The private network is off. Your own web address opens the Theatre on any connection. Type it once; this device remembers.")
})()</script>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
const awayPage = path => /^\/(watch|films)(\/|$)/.test(path) ? doorPage() : new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your private network is off</title><body style="margin:0;min-height:100vh;box-sizing:border-box;display:grid;place-content:center;text-align:center;font:18px/1.5 system-ui,sans-serif;background:#07090e;color:#e8ecf4;padding:24px"><h1 style="font-size:26px;font-weight:500;margin:0 0 12px">Your private network is off</h1><p style="margin:0;max-width:34ch">This page opens only on it. Open Tailscale on this device and switch it on. Nothing of yours is lost.</p><p style="margin:24px 0 0"><a href="" style="display:inline-block;padding:14px 32px;border-radius:28px;background:#fff;color:#0c1220;font-weight:600;text-decoration:none">Try again</a></p>',
  { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });

self.addEventListener("fetch", e => {
  const req = e.request;
  // A picture, screenshot or PDF shared from another app (threat model lifeos-share-in): taken here, on the device. It never goes to the web host.
  if (req.method === "POST" && new URL(req.url).origin === location.origin && new URL(req.url).pathname.endsWith("/share-in")) {
    e.respondWith((async () => {
      const home = new URL("./#shared", req.url).href;
      try {
        const f = await req.formData(), c = await caches.open("gm-share"), t = ["st", "sx", "su"].map(k => f.get(k)).filter(x => typeof x === "string" && x).join("\n").slice(0, 20000);
        const voice = f.getAll("sa").concat(f.getAll("sf")).find(x => x && typeof x !== "string" && x.size > 0 && x.size <= 2e8 && /^(audio\/|application\/ogg)/.test(x.type));   // a voice note or a recording
        const file = voice || f.getAll("sf").find(x => x && typeof x !== "string" && x.size > 0 && x.size <= 15e6 && /^(image\/|application\/pdf|text\/plain)/.test(x.type));
        if (t) await c.put("./shared-text", new Response(t));
        if (file) await c.put("./shared-file", new Response(file, { headers: { "Content-Type": file.type } }));
      } catch (err) { /* nothing readable was shared: the app simply opens */ }
      return Response.redirect(home, 303);
    })());
    return;
  }
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return; // let fonts/CDN fail silently offline
  if (!rest && e.waitUntil) e.waitUntil(new Promise(ok => setTimeout(ok, 4000)).then(keepRest));   // after the page has what it asked for
  // Shared from another app (Web Share Target): answered here, on the device. The text (a bank SMS, say) is never sent to
  // the web host: it goes to a local cache entry the app reads once and deletes (threat model lifeos-share-in).
  if (url.pathname.endsWith("/share-in")) {
    e.respondWith((async () => {
      const t = ["st", "sx", "su"].map(k => url.searchParams.get(k)).filter(Boolean).join("\n").slice(0, 20000);
      const c = await caches.open("gm-share"); await c.put("./shared-text", new Response(t));
      return Response.redirect(new URL("./#shared", url).href, 303);
    })());
    return;
  }

  // The door's own pages, and a paper shared by a link: always the machine's own answer, and nothing of them is ever kept here.
  if (/^\/(door|send)\//.test(url.pathname)) return;

  if (url.pathname === "/tv") return;          // the big screen's own address: never answered with the app, also when the line is poor (owner 2026-12-30)
  if (url.pathname === "/pdf-tools") return;   // it leads to another address, which only the browser itself may follow

  // The Theatre's films, songs and answers go straight to the machine: a film kept here would fill the phone.
  if (/^\/(watch|theatre)\/(media|api)\//.test(url.pathname)) return;

  // The program of a published page is named after its content (tools/pwa_publish.py): the kept copy is always the right one, so it never waits
  // for a network. One that is neither kept nor on the host is an honest 404: the page then opens anew by itself.
  if (/\/ops\.[0-9a-f]{12}\.js$/.test(url.pathname)) { e.respondWith(caches.match(url.href).then(r => r || opening(url.href, null)).catch(() => new Response("", { status: 504 }))); return; }

  // The opening film, its pictures and its sound: from the device first, so the sunrise starts at once and never waits for a network. Each
  // build has its own cache, so a new film arrives with a new build.
  if (/\/first-(light|light-phone|light-lite|night|glow)\.(web[mp]|mp[34])$/.test(url.pathname)) { e.respondWith(opening(url.href, req.headers.get("range"))); return; }

  // The workout's athlete: the same, so a workout starts at once and runs with no signal after the first time.
  if (/\/moves\/((hi\/)?[a-z-]+\.webp|3d\/[a-z-]+\.(glb|js))$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  // The search engine and its index: named by content, so the kept copy is always the right one, with or without a signal.
  if (/\/find\.js$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  // The writing checker keeps its own 8 MB in a store that outlives an update (write/harper.worker.js): never a second copy here.
  if (/\/write\/harper\.wasm\.gz$/.test(url.pathname)) return;

  // The ears: the engine from the device first; a language is kept by the engine itself (hear/hear.js), so never a second 34 MB copy here.
  if (/\/hear\/packs\//.test(url.pathname)) return;
  if (/\/(see\/packs|pdf)\/[a-z._]+\.mjs$/.test(url.pathname)) { e.respondWith(module(url.href).catch(() => new Response("", { status: 504 }))); return; }
  if (/\/see\/((see|core)\.js|see\.css|packs\/[a-z_]+\.(js|mjs|wasm|task))$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }   // the trainer's eyes: fetched when first opened, then kept
  if (/\/translate\/packs\//.test(url.pathname)) return;   // kept once, by the page itself (translate/translate.js)
  if (/\/translate\/((translate|view|worker)\.js|wasm\/[a-z-]+\.wasm)$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }
  if (/\/hear\/((hear|cut|tinyasr)\.js|wasm\/[a-z-]+\.wasm)$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  // A language the person chose: from the device first, so the app opens in it at once and with no signal. Each build brings its own copy.
  if (/\/i18n\/(more|thoughts)\/[a-z]{2}\.json$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  const net = () =>
    fetch(new Request(req, { credentials: "same-origin", redirect: "follow", cache: "no-cache" }))   // revalidate: skip the browser's heuristic freshness
      .then(async res => {
        if (isAccessRedirect(res)) {
          signedOut = true;
          // The Access session is gone. A service worker cannot complete an
          // interactive email-OTP login, so hand it back to the page.
          tellClients({ type: "AUTH_EXPIRED" });
          return new Response("", {
            status: 401,
            statusText: "Access session expired",
            headers: { "Cache-Control": "no-store" }
          });
        }
        // Behind a front door whose sign-in has run out, a page leads to the sign-in, never to the web server's bare 401 (the owner's TV, 2026-12-30)
        if (req.mode === "navigate" && res.status === 401 && res.headers.get("X-Door") === "signin") { signedOut = true; return Response.redirect(new URL("/door/", url).href, 302); }
        const mine = !cacheable(res) && !res.redirected || await ours(res);   // a newer version's page is shown, but this version's store stays whole
        if (res.redirected) {
          // A page load must never be answered with a redirected response: the browser refuses it (ERR_FAILED on the phone,
          // 2026-12-09). Hand the browser a real redirect to where the page now lives; keep a clean copy if it is ours.
          if (sameOriginMove(res) && mine) {
            const copy = cleanCopy(res);
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return Response.redirect(res.url, 302);
        }
        if (cacheable(res) && req.cache !== "no-store") {   // a live check is never kept: copying each answer filled a phone's memory (2026-12-28)
          if (req.mode === "navigate") signedOut = false;
          const copy = mine && res.clone();
          if (copy) caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        if (req.mode === "navigate" && PRIVATE.test(url.pathname)) return awayPage(url.pathname);
        // This version's own copy first, never the one kept as the way back; the app answers for a page only: a check or a picture that failed must fail
        const c = await caches.open(CACHE), r = await c.match(req) || (req.mode === "navigate" ? await c.match("./") : null);
        return r || caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("./") : Response.error()));
      });
  // Opening the app: the network has a quarter of a second to answer, then the copy on this device opens (the phone's icon screen
  // used to stay for as long as the network took, owner 2026-12-25). The answer still arrives and is kept for the next open; a new
  // build brings its own worker and cache. While the sign-in has run out, only the network may answer, so the sign-in page can show.
  if (req.mode === "navigate" && !signedOut) {
    e.respondWith((async () => {
      let kept = await (await caches.open(CACHE)).match(req, { ignoreSearch: true });
      if (!kept) return net();
      const back = await note("bad").catch(() => null) === BUILD && await (await caches.open(BEFORE)).match(req, { ignoreSearch: true });
      if (back) kept = back;
      // Asked at once: the page, and whose turn it is.
      const turn = published().then(p => back && (!p.b || p.b.commit === BUILD) ? false : due(p.b, p.now)).catch(() => true);
      const live = net().then(async r => r.status === 401 || signedOut || await turn ? r : kept.clone());
      e.waitUntil(live.catch(() => {}));
      return Promise.race([live, new Promise(r => setTimeout(() => r(kept.clone()), 250))]);
    })());
    return;
  }
  e.respondWith(net());
});


// ---- Web Push (sent by a Web Push sender you run yourself; the estate's own nudges go through ntfy) ----
self.addEventListener("push", e => {
  let d = { title: "SecuRAX", body: "Time for your check-in." };
  try { if (e.data) d = Object.assign(d, e.data.json()); } catch (err) {}
  // Sealed mode: whoever sees the locked screen learns that something waits, and nothing else.
  e.waitUntil(note("sealed").catch(() => false).then(sealed => self.registration.showNotification(sealed ? "SecuRAX" : d.title, {
    body: sealed ? "Something needs you." : d.body,
    icon: "./light-192.png",
    badge: "./light-badge.png",
    tag: d.tag || "gm-nudge",
    renotify: false,
    data: { url: d.url || "./" }
  })));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
      for (const c of cs) if ("focus" in c) return c.focus();
      return self.clients.openWindow(target);
    })
  );
});

// Periodic Background Sync (an installed app on Chrome, run by the browser's own engagement rules, never in a tab):
// the worker has no access to the person's data or sign-in, so it only wakes an open app to back up when due.
self.addEventListener("periodicsync", e => {
  if (e.tag !== "gm-backup") return;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(cs => cs.forEach(c => c.postMessage({ type: "gm-backup" }))));
});
