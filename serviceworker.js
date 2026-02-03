
const CACHE_NAME = 'webradio';
const assetsToCache = [
    './',
    './radio_48.png',
    './radio_144.png',
    './radio_192.png',
    './radio_512.png',
    './manifest.json',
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
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('Opened cache');
        return cache.addAll( assetsToCache );
      })
  );
});

self.addEventListener('fetch', function(event) {
 console.log(event.request.url);

 event.respondWith(
   caches.match(event.request).then(function(response) {
     return response || fetch(event.request);
   })
 );
});
