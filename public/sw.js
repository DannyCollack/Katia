const CACHE_NAME = "katia-assistant-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/src/main.tsx",
  "/src/App.tsx",
  "/src/index.css",
  "/icon.svg",
  "/manifest.json"
];

// 1. Install event: Cache essential shells
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] caching shell assets");
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  // Force active service worker to take control
  self.skipWaiting();
});

// 2. Activate event: Clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[Service Worker] clearing old cache", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Fetch event: Stale While Revalidate or Network-first strategy for index and requests
self.addEventListener("fetch", (event) => {
  const reqUrl = new URL(event.request.url);
  
  // Skip API calls or live dev-server (Vite) internal calls (like /@vite/client or HMR)
  if (reqUrl.pathname.startsWith("/api") || reqUrl.pathname.startsWith("/@") || reqUrl.hostname === "localhost" && reqUrl.port === "3000" && event.request.method !== "GET") {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache (Stale-while-revalidate)
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
          }
        }).catch(() => {/* Ignore offline fetch errors */});
        
        return cachedResponse;
      }

      return fetch(event.request).catch(() => {
        // Fallback for document navigation when offline
        if (event.request.mode === "navigate") {
          return caches.match("/index.html");
        }
      });
    })
  );
});
