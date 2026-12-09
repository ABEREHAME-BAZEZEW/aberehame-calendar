/* ============================================================
   service-worker.js
   Offline cache for Aberehame Calendar.
   Plain vanilla JavaScript. No framework, database or server.
   ============================================================ */

var CACHE_PREFIX = "aberehame-calendar-";
var CACHE_NAME = CACHE_PREFIX + "pwa-v2";

/* Exact local files used by the application. */
var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/translations.js",
  "./js/ethiopian-calendar.js",
  "./js/storage.js",
  "./js/recurring-events.js",
  "./js/events.js",
  "./js/reminders.js",
  "./js/export.js",
  "./js/app.js",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

function putInCache(request, response) {
  if (!response || !response.ok) return;
  var copy = response.clone();
  caches.open(CACHE_NAME).then(function (cache) {
    cache.put(request, copy);
  }).catch(function () {
    /* Cache write failure must not break the page. */
  });
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME) {
          return caches.delete(key);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;

  if (request.method !== "GET") return;

  var url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  /* Navigation: prefer fresh HTML, fall back to the cached app shell. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        putInCache("./index.html", response);
        return response;
      }).catch(function () {
        return caches.match("./index.html").then(function (cached) {
          return cached || Response.error();
        });
      })
    );
    return;
  }

  /* Static assets: cache first, then refresh quietly for the next load. */
  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) {
        fetch(request).then(function (response) {
          putInCache(request, response);
        }).catch(function () {
          /* Offline: keep using the cached copy. */
        });
        return cached;
      }

      return fetch(request).then(function (response) {
        putInCache(request, response);
        return response;
      });
    })
  );
});
