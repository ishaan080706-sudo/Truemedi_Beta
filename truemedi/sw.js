const CACHE_NAME = 'truemedi-v3';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './hospitals.html',
    './ambulance.html',
    './impact.html',
    './login.html',
    './admin.html',
    './dashboard.html',
    './analytics.html',
    './hospital-detail.html',
    './medivault.html',
    './css/styles.css',
    './js/main.js',
    './js/data.js',
    './js/hospitals.js',
    './js/booking.js',
    './manifest.json',
    './images/icon-192.png',
    './images/icon-512.png'
];

// Install — cache all assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
    // Activate immediately without waiting for old SW to finish
    self.skipWaiting();
});

// Activate — clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        })
    );
    // Take control of all pages immediately
    self.clients.claim();
});

// Fetch — network-first strategy (try network, fall back to cache)
self.addEventListener('fetch', (event) => {
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clone and cache the fresh response
                const responseClone = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseClone);
                });
                return response;
            })
            .catch(() => {
                // Network failed, try cache
                return caches.match(event.request);
            })
    );
});
