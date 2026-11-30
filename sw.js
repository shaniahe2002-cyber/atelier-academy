/* Atelier Academy service worker: offline app shell, cached libraries and fonts. */
const VERSION = 'atelier-v2';
const RUNTIME = 'atelier-runtime-2';
const SHELL = ["./", "index.html", "app.js", "atlas.js", "manifest.webmanifest", "pwa.js", "c/atlas-africa.js", "c/atlas-americas-oceania.js", "c/atlas-asia.js", "c/atlas-europe.js", "c/atlas-maps.js", "c/core.js", "c/w01.js", "c/w02.js", "c/w03.js", "c/w04.js", "c/w05.js", "c/w06.js", "c/w07.js", "c/w08.js", "c/w09.js", "c/w10.js", "c/w11.js", "c/w12.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
const CDN = ['https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(SHELL);
    for (const u of CDN) { try { await c.add(u); } catch (err) {} }
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // app files: serve from cache, refresh in the background
    e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => {
      const net = fetch(req).then(res => { if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone())); return res; }).catch(() => hit || caches.match('index.html'));
      return hit || net;
    }));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(url.hostname)) {
    // fonts and libraries: cache first
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)); } return res; })));
    return;
  }
  if (url.hostname === 'images.metmuseum.org') {
    // paintings: always try the network, keep a copy for offline use
    e.respondWith(fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req).then(hit => hit || Response.error())));
    return;
  }
  if (url.hostname === 'collectionapi.metmuseum.org') {
    // museum records: network first, cached copy when offline; errors are never stored
    e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req).then(hit => hit || Response.error())));
  }
});
