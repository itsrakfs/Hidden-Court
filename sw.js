/* THE HIDDEN COURT — offline cache. Network first, falls back to the last saved copy. Safe to upload once and forget. */
const V = 'hc-v1', FONT = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const key = u => new Request(u.origin + u.pathname);
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.allSettled(['./', 'index.html', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url), same = u.origin === location.origin;
  if(!same && !FONT.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(V), k = key(u);
    let hit = await c.match(k);
    if(!hit && r.mode === 'navigate') hit = (await c.match('index.html')) || (await c.match('./'));
    const net = fetch(r).then(res => { if(res && (res.ok || res.type === 'opaque')) c.put(k, res.clone()); return res; });
    if(!same && hit) { net.catch(() => {}); return hit; }
    if(hit){ return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 4000))]); }
    return net;
  })());
});
