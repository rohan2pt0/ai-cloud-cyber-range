/* The Guiding Map — offline shell.
   The cache is named after the BUILD the page registered (sw.js?b=<commit>, from build.json, written by every
   `./securax up`), so a new build installs a new worker and drops the old cache by itself. Nothing to bump by hand. */
const BUILD = new URL(self.location.href).searchParams.get("b") || "dev";
const CACHE = "guiding-map-securax-" + BUILD;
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
  "./story.html", "./studio/fit.js", "./studio/film.js", "./story/score.mp3", "./story/score-phone.mp3", "./story/today.webp", "./story/goals.webp", "./story/rest.webp", "./story/wide.webp", "./moves/3d/view.js", "./moves/3d/athlete-squat.glb"   // the film plays with no signal
];

// The app first: it is ready for no signal as soon as its own pages are here. The films and the music follow on their own, once the new
// version is in charge (waiting for them kept a slow phone from being ready for over 90 seconds, sandbox 2026-12-27).
const LATER = /\.(mp4|mp3|glb)$|\/(story|studio|moves)\b/;
function store(c, files) {
  return files.reduce((before, u) => before.then(() =>
    fetch(new Request(u, { credentials: "same-origin", redirect: "follow" }))
      .then(res => {
        if (sameOriginMove(res)) return c.put(u, new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }));   // a host's clean address (hub.html -> hub)
        if (!cacheable(res)) return;            // 302 to Access, opaque, or error
        return c.put(u, res);
      })
      .catch(() => {})                          // one bad asset must not fail install
  ), Promise.resolve());
}
let rest = null;   // once in this worker's life; what is here already is not fetched again
function keepRest() {
  return rest || (rest = caches.open(CACHE).then(c => c.keys().then(ks => {
    const have = new Set(ks.map(q => q.url));
    return store(c, SHELL.filter(u => LATER.test(u) && !have.has(new URL(u, self.location.href).href)));
  })).catch(() => { rest = null; }));
}

// ---- Access-aware install: never let a redirect poison the precache ----
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      // One file at a time, handed straight to the store: all at once, each with a second copy kept in memory, added about 40 MB to the page
      // a person was using whenever a new build arrived (measured 2026-12-27, after "Aw, Snap!" on a phone).
      store(c, SHELL.filter(u => !LATER.test(u)))
        // the languages this device has read before come along to the new version, so it still opens in them with no signal
        .then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.indexOf("guiding-map-") === 0 && k !== CACHE).map(k => caches.open(k).then(o => o.keys()))))
        .then(all => [...new Set(all.flat().map(q => q.url).filter(u => /\/i18n\/more\/[a-z]{2}\.json$/.test(u)))]
          .reduce((before, u) => before.then(() => fetch(u, { credentials: "same-origin" }).then(res => { if (cacheable(res)) return c.put(u, res); }).catch(() => {})), Promise.resolve()))
        .catch(() => {})
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf("guiding-map-") === 0 && k !== CACHE)      // the store is shared: another app's offline copy is never ours to delete
       .map(k => caches.delete(k))))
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
self.addEventListener("fetch", e => {
  const req = e.request;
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

  // The program of a published page is named after its content (tools/pwa_publish.py): the kept copy is always the right one, so it never waits
  // for a network. One that is neither kept nor on the host is an honest 404: the page then opens anew by itself.
  if (/\/ops\.[0-9a-f]{12}\.js$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  // The opening film, its pictures and its sound: from the device first, so the sunrise starts at once and never waits for a network. Each
  // build has its own cache, so a new film arrives with a new build.
  if (/\/first-(light|light-phone|light-lite|night|glow)\.(web[mp]|mp[34])$/.test(url.pathname)) { e.respondWith(opening(url.href, req.headers.get("range"))); return; }

  // The workout's athlete: the same, so a workout starts at once and runs with no signal after the first time.
  if (/\/moves\/((hi\/)?[a-z-]+\.webp|3d\/[a-z-]+\.(glb|js))$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  // A language the person chose: from the device first, so the app opens in it at once and with no signal. Each build brings its own copy.
  if (/\/i18n\/more\/[a-z]{2}\.json$/.test(url.pathname)) { e.respondWith(opening(url.href, null).catch(() => new Response("", { status: 504 }))); return; }

  const net = () =>
    fetch(new Request(req, { credentials: "same-origin", redirect: "follow", cache: "no-cache" }))   // revalidate: skip the browser's heuristic freshness
      .then(res => {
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
        if (res.redirected) {
          // A page load must never be answered with a redirected response: the browser refuses it (ERR_FAILED on the phone,
          // 2026-12-09). Hand the browser a real redirect to where the page now lives; keep a clean copy if it is ours.
          if (sameOriginMove(res)) {
            const copy = cleanCopy(res);
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return Response.redirect(res.url, 302);
        }
        if (cacheable(res) && req.cache !== "no-store") {   // a live check is never kept: copying each answer filled a phone's memory (2026-12-28)
          if (req.mode === "navigate") signedOut = false;
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("./") : Response.error())));   // the app answers for a page only: a check or a picture that failed must fail
  // Opening the app: the network has a quarter of a second to answer, then the copy on this device opens (the phone's icon screen
  // used to stay for as long as the network took, owner 2026-12-25). The answer still arrives and is kept for the next open; a new
  // build brings its own worker and cache. While the sign-in has run out, only the network may answer, so the sign-in page can show.
  if (req.mode === "navigate" && !signedOut) {
    e.respondWith((async () => {
      const kept = await (await caches.open(CACHE)).match(req, { ignoreSearch: true });
      const live = net();
      if (!kept) return live;
      e.waitUntil(live.catch(() => {}));
      return Promise.race([live, new Promise(r => setTimeout(() => r(kept), 250))]);
    })());
    return;
  }
  e.respondWith(net());
});


// ---- Web Push (sent by a Web Push sender you run yourself; the estate's own nudges go through ntfy) ----
self.addEventListener("push", e => {
  let d = { title: "The Guiding Map", body: "Time for your check-in." };
  try { if (e.data) d = Object.assign(d, e.data.json()); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body,
    icon: "./light-192.png",
    badge: "./light-badge.png",
    tag: d.tag || "gm-nudge",
    renotify: false,
    data: { url: d.url || "./" }
  }));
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
