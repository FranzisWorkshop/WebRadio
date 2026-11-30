
const CACHE_NAME = 'webradio-v9';
const assetsToCache = [
    './',
    './radio_48.png?v=9',
    './radio_144.png?v=9',
    './radio_180.png?v=9',
    './radio_192.png?v=9',
    './radio_512.png?v=9',
    './radio_maskable_192.png?v=9',
    './radio_maskable_512.png?v=9',
    './index.ico?v=9',
    './manifest.json?v=4',
    './index.html',
    './jquery.mobile-1.4.5.min.css',
    './jquery-1.11.3.min.js',
    './jquery.mobile-1.4.5.min.js',
    './stations.js',
    './webradio.js',
    './images/ajax-loader.gif'
];

self.addEventListener('install', function(event) 
{
  // Fetch every asset fresh (bypassing the HTTP cache) and store it.
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return Promise.all(assetsToCache.map(function(url) {
        return fetch(url, { cache: 'reload' }).then(function(response) {
          if (!response || !response.ok) {
            throw new Error('Caching failed for ' + url);
          }
          return cache.put(url, response);
        });
      }));
    })
  );
});

self.addEventListener('activate', function(event) 
{
  // Remove outdated caches so updated files are served
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) { return key !== CACHE_NAME; })
            .map(function(key) { return caches.delete(key); })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  const request = event.request;

  // Only handle GET requests (audio streams, POST, etc. pass through)
  if (request.method !== 'GET') { return; }

  // Navigations: always try the network first, so app updates arrive.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(function(response) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(function(cache) { cache.put(request, copy); });
          return response;
        })
        .catch(function() {
          return caches.match(request).then(function(cached) {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  // Static assets: serve from cache, otherwise load and cache them.
  event.respondWith(
    caches.match(request).then(function(cached) {
      if (cached) { return cached; }
      return fetch(request).then(function(response) {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(function(cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
