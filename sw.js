/* Offline support: keep the app's files on the phone. Network first, saved copy when offline. */
const CACHE = 'yaana-v31';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './skins.css', './fonts/fonts.css',
  './fonts/bricolage-grotesque-latin-400-normal.woff2', './fonts/bricolage-grotesque-latin-500-normal.woff2', './fonts/bricolage-grotesque-latin-600-normal.woff2', './fonts/bricolage-grotesque-latin-700-normal.woff2', './fonts/bricolage-grotesque-latin-800-normal.woff2', './fonts/bricolage-grotesque-latin-ext-400-normal.woff2', './fonts/bricolage-grotesque-latin-ext-500-normal.woff2', './fonts/bricolage-grotesque-latin-ext-600-normal.woff2', './fonts/bricolage-grotesque-latin-ext-700-normal.woff2', './fonts/bricolage-grotesque-latin-ext-800-normal.woff2', './fonts/hind-vadodara-gujarati-400-normal.woff2', './fonts/hind-vadodara-gujarati-500-normal.woff2', './fonts/hind-vadodara-gujarati-600-normal.woff2',
  './js/config.js', './js/core.js', './js/calc.js', './js/ui.js', './js/screens.js', './js/forms.js', './js/settings.js', './js/reports.js', './js/google.js', './js/demo.js', './js/boot.js', './vendor/xlsx.full.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
