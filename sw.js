'use strict';
// Offline: every file is cached on the first visit and served from the cache after that.
// Change VERSION whenever a file changes, or phones keep the old one.
const PREFIX = 'braille-coop-'; // other github.io sites share this cache storage
const VERSION = PREFIX + '11';
const FILES = [
  './', './index.html', './style.css', './letters.js', './logic.js', './story.js', './art.js', './app.js',
  './fonts/gabarito.woff2', './fonts/atkinson.woff2',
  './manifest.webmanifest', './icon.svg',
];

addEventListener('install', event => {
  skipWaiting();
  event.waitUntil(caches.open(VERSION)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))));
});

addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => clients.claim()));
});

addEventListener('fetch', event => {
  event.respondWith(caches.open(VERSION)
    .then(cache => cache.match(event.request, { ignoreSearch: true }))
    .then(hit => hit || fetch(event.request)));
});
