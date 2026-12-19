// shortcut: bump V when any file changes so phones fetch the new version (they see it one launch later: stale-while-revalidate).
const V = 'tradehow-v7';
// Every file index.html loads. The 3 MB PDF is not here: it is cached the first time it is opened, so a failed PDF fetch can't break install.
const CORE = ['./', 'index.html', 'offline.js', 'base.css', 'visuals.css', 'book.css', 'tools.css', 'styles.css',
  'content.js', 'visuals.js', 'book.js', 'tools.js', 'app.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
// cache: 'reload' skips the browser's HTTP cache (GitHub Pages sends max-age=600), so a fresh install never stores stale files
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Serve from cache at once, refresh it in the background; anything new is cached as it's visited.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.status === 200) c.put(r, res.clone()).catch(() => {}); return res; }).catch(() => hit);
    return hit || net;
  }));
});
