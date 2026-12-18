// shortcut: bump V when files change so phones fetch the new version.
const V = 'tradehow-v6';
const CORE = ['./', 'index.html', 'base.css', 'visuals.css', 'tools.css', 'styles.css',
  'content.js', 'visuals.js', 'tools.js', 'app.js', 'offline.js', 'book.js', 'book.css', 'TradeHow-guide.pdf', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Serve from cache at once, refresh it in the background; anything new is cached as it's visited.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
