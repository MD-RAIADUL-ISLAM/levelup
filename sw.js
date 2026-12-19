// Level Up service worker: makes the site installable and opens fast.
// App files: network first, cached copy when offline. Supabase data is never cached.
const CACHE = 'levelup-v2';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'bg.jpg', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()))});
self.addEventListener('activate', e => {e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r}).catch(() => caches.match(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow('./')));
});
