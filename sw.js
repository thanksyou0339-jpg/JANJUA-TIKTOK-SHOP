
/* =========================================
   JANJUA TIKTOK SHOP
   Progressive Web App Service Worker
========================================= */

const CACHE_NAME = "janjua-tiktok-shop-v2";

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

// INSTALL
self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {

        for (const file of APP_FILES) {
          try {
            await cache.add(file);
          } catch (error) {
            console.warn("File cache skipped:", file, error);
          }
        }

      })
  );

  self.skipWaiting();

});

// ACTIVATE
self.addEventListener("activate", event => {

  event.waitUntil(

    caches.keys().then(keys =>

      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )

    ).then(() => self.clients.claim())

  );

});

// FETCH
self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // صرف اپنی ویب سائٹ کی فائلیں
  if (url.origin !== self.location.origin) {
    return;
  }

  // Firebase API اور دیگر متحرک درخواستیں Cache نہ کریں
  if (
    url.pathname.includes("/__/") ||
    url.pathname.includes("/api/") ||
    url.pathname.includes("/firestore/") ||
    url.pathname.includes("/storage/")
  ) {
    return;
  }

  // HTML صفحات: پہلے Network، پھر Cache
  if (request.mode === "navigate") {

    event.respondWith(

      fetch(request)
        .then(response => {

          if (response.ok) {

            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(request, copy));

          }

          return response;

        })
        .catch(async () => {

          const cached = await caches.match(request);

          if (cached) return cached;

          return caches.match("./index.html");

        })

    );

    return;
  }

  // CSS اور JavaScript: پہلے Cache، پھر Network
  event.respondWith(

    caches.match(request)
      .then(cached => {

        if (cached) return cached;

        return fetch(request).then(response => {

          if (response.ok && response.type === "basic") {

            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(request, copy));

          }

          return response;

        });

      })

  );

});

console.log("JANJUA TIKTOK SHOP Service Worker Ready");
