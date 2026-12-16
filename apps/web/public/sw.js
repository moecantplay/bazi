/*
 * Daymaster service worker — offline-safe app shell.
 *
 * install:  precache the full static export (documents, RSC payloads, chunks,
 *           fonts, icons) as listed by scripts/generate-sw.mjs at build time.
 * fetch:    cache-first for same-origin GETs, filling the cache on a miss;
 *           navigations fall back to the cached Today screen when offline.
 * activate: drop caches from older versions and take control of open pages.
 * update:   a new deploy installs alongside the old one and WAITS; the page
 *           shows a refresh prompt and posts SKIP_WAITING when the user opts
 *           in, so running clients are never yanked to a half-updated state.
 *
 * retired: on the retired host (M19.8-10) this worker exists only to end the
 *           old one. It installs and waits like any update; once the reader
 *           accepts Refresh it deletes every cache, unregisters and stays out
 *           of every request, so the reload reaches the server, which sends it
 *           to the move page.
 *
 * No cross-origin requests are ever made — only same-origin asset fetches.
 * The three INJECT lines are rewritten in out/sw.js on every build; the values
 * here are dev-safe fallbacks.
 */

const CACHE_VERSION = "daymaster-dev"; // __INJECT_CACHE_VERSION__
const PRECACHE = ["/"]; // __INJECT_PRECACHE__
const RETIRED_HOST = ""; // __INJECT_RETIRED_HOST__

const RETIRED = RETIRED_HOST !== "" && self.location.hostname === RETIRED_HOST;

self.addEventListener("install", (event) => {
  if (RETIRED) {
    // Nothing will ever be served from a cache here.
    return;
  }
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      // All-or-nothing: the new version only ever activates complete.
      await cache.addAll(PRECACHE);
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      if (RETIRED) {
        await Promise.all(keys.map((key) => caches.delete(key)));
        await self.registration.unregister();
        return;
      }
      await Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (RETIRED || request.method !== "GET") {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      // A page's query (/today/?date=…, /today/topic/?topic=…) is read by the
      // client; the document is the same, so navigations match without it and
      // never add one cache entry per query.
      const navigateWithQuery = request.mode === "navigate" && url.search.length > 0;
      const cached = await cache.match(request, navigateWithQuery ? { ignoreSearch: true } : undefined);
      if (cached) {
        return cached;
      }
      try {
        const response = await fetch(request);
        if (response.ok && !navigateWithQuery) {
          cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        if (request.mode === "navigate") {
          // Offline navigation to something unprecached: land on Today (its
          // ProfileGate routes onward), never on the blank redirect shell.
          const fallback = (await cache.match("/today/")) ?? (await cache.match("/"));
          if (fallback) {
            return fallback;
          }
        }
        throw error;
      }
    })()
  );
});
