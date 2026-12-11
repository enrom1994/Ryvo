// Offline-first: cache the whole app on first visit, serve from cache after that.
// Bump VERSION whenever any file changes so phones pick up the update.
const VERSION = 'ryvo-v5';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'js/app.js', 'js/data.js', 'js/signs.js', 'js/progress.js', 'js/i18n.js',
  'js/lang/af.js', 'js/lang/af-content.js', 'js/lang/zu.js', 'js/lang/xh.js', 'js/lang/nso.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
