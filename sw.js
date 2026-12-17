/* Offline cache for the app shell. Data lives in the phone's storage and Supabase. */
const CACHE = 'yaana-v7';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './skins.css', './fonts/fonts.css', './js/core.js', './js/calc.js', './js/ui.js', './js/screens.js', './js/screens2.js', './js/reports.js', './js/heritage.js', './js/google.js', './js/config.js', './js/sync.js', './js/demo.js', './js/boot.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // never cache Supabase API calls
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
