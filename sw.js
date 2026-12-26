/* sw.js - keeps the Get Help page on the phone for when there is no signal (2026-12-26).
   With internet it changes nothing: every page still comes from the network, so a
   reader never gets an old page because of this file. To switch it off everywhere,
   replace the whole file with:  self.addEventListener('install', () => self.skipWaiting());
   self.addEventListener('activate', (e) => e.waitUntil(caches.delete('help').then(() => self.registration.unregister()))); */
const HELP = '/need-help-today.html', STAMP = '/_help-saved', WEEK = 6048e5;

async function save() {
  const page = await fetch(HELP, { cache: 'no-cache' });
  if (!page.ok || page.redirected) return;
  const html = await page.clone().text(), cache = await caches.open('help');
  const parts = [...html.matchAll(/(?:href|src)="((?:styles|help)\.(?:css|js)(?:\?[^"]*)?)"/g)].map((m) => '/' + m[1]);
  const got = await Promise.all([...new Set(parts), '/assets/hustlin-logo.webp'].map(async (u) => [u, await fetch(u)]));
  if (got.some(([, r]) => !r.ok)) return;
  for (const k of await cache.keys()) await cache.delete(k);
  for (const [u, r] of got) await cache.put(u, r);
  await cache.put(HELP, page);
  await cache.put(STAMP, new Response(String(Date.now())));
}
async function saveIfOld() {
  const s = await caches.match(STAMP);
  if (!s || Date.now() - Number(await s.text()) > WEEK) await save();
}
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(save().catch(() => {})); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((x) => { if (x.ok) e.waitUntil(saveIfOld().catch(() => {})); return x; }).catch(async (err) => {
      const page = await caches.match(HELP);
      if (!page) throw err;
      return /^\/need-help-today(\.html)?$/.test(u.pathname) ? page : Response.redirect(HELP, 302);
    }));
  } else if (!navigator.onLine) {
    e.respondWith(caches.match(r, { ignoreSearch: true }).then((x) => x || fetch(r)));
  }
});
