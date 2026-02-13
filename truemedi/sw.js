const CACHE_NAME = 'truemedi-v1';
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
    './manifest.json',
    './images/icon-192.png',
    './images/icon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                return response || fetch(event.request);
            })
    );
});
