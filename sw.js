
const CACHE_NAME = "janjua-tiktok-shop-v1";

const APP_FILES = [
  "./",
  "./index.html",
  "./products.html",
  "./product.html",
  "./order.html",
  "./admin.html",
  "./admin-login.html",
  "./music.html",
  "./orders.html",
  "./settings.html",
  "./style.css",
  "./firebase-config.js",
  "./app.js",
  "./products.js",
  "./product.js",
  "./order.js",
  "./admin.js",
  "./admin-auth.js",
  "./orders.js",
  "./music.js",
  "./settings.js",
  "./manifest.json"
];

// Install
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .catch(error => {
        console.error("Cache install error:", error);
      })
  );

  self.skipWaiting();
});

// Activate
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Fetch
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle this website's own files.
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // HTML pages: network first, cached copy as fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache =>
              cache.put(request, copy)
            );
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(cached =>
            cached || caches.match("./index.html")
          )
        )
    );

    return;
  }

  // Other local files: cache first.
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(request, copy)
          );
        }

        return response;
      });
    })
  );
});

