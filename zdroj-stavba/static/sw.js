// Hlídač čerstvé verze: stránku bere vždy ze serveru, uloženou kopii použije jen bez internetu.
const C = 'blazniva-stavba';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.mode !== 'navigate' || u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname)) return;
  const fresh = fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(u.pathname, k)).catch(() => {}); } return r; });
  const slow = new Promise((res) => setTimeout(res, 7000)).then(() => caches.match(u.pathname));
  e.respondWith(Promise.race([fresh, slow.then((r) => r || fresh)]).catch(() => caches.match(u.pathname).then((r) => r || Response.error())));
});
