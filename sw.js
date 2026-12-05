// Caches the app so it opens with no connection (after one online visit).
// Bump CACHE together with version.json and APP_VERSION in index.html.
//
// How updates work: this file changes on every release (CACHE), so the browser installs it as a new
// service worker. Install downloads every app file for that version in one go (with ?v= so no CDN or
// browser cache can hand back an old copy) and only succeeds if the core files arrive (others are fetched on first use or from Settings); then it takes over
// at once and the page reloads onto the new files. Until then the old version keeps working offline.
const CACHE = "edto-crz-1-11-56";
const VERSION = CACHE.slice("edto-crz-".length);
const FILES = ["index.html", "perf.js", "crz.js", "wmm.js", "airports.js", "world50.js", "vendor/pdfjs/pdf.min.js", "vendor/pdfjs/pdf.worker.min.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

async function fetchFresh(f) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(new Request(f + "?v=" + VERSION + "&r=" + Date.now(), { cache: "reload", credentials: "same-origin" }));
      if (r.ok) return r;
    } catch (e) {}
  }
  throw new Error("could not download " + f);
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    // core files must all arrive; the rest are kept if they arrive, and Settings > Offline can fetch any that did not
    const res = await Promise.allSettled(FILES.map(async (f) => [f, await fetchFresh(f)]));
    const CORE = ["index.html", "perf.js", "crz.js"];
    const got = res.filter((x) => x.status === "fulfilled").map((x) => x.value);
    if (!CORE.every((f) => got.some(([g]) => g === f))) throw new Error("core files missing");
    const c = await caches.open(CACHE);
    await Promise.all(got.map(([f, r]) => c.put(f, r)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("edto-crz-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "skipWaiting") self.skipWaiting(); });

// App files: from this version's cache (every file from the same release, works offline).
// version.json and anything else: network, cache as fallback.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith("/version.json") || url.pathname.endsWith("/sw.js")) return;   // always the network
  const scope = new URL(self.registration.scope).pathname;
  let key = url.pathname.startsWith(scope) ? url.pathname.slice(scope.length) : null;
  if (e.request.mode === "navigate" && (key === "" || key === null || !key.includes("."))) key = "index.html";
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (key && FILES.includes(key)) {
      const hit = await c.match(key);
      if (hit) return hit;
    }
    try {
      const r = await fetch(e.request);
      if (r.ok && key && FILES.includes(key)) c.put(key, r.clone());
      return r;
    } catch (err) {
      return (key && (await c.match(key))) || (e.request.mode === "navigate" && (await c.match("index.html"))) || Response.error();
    }
  })());
});
