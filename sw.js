// Fa que el programa s'obri sense connexió. Primer prova la web, i si no respon fa servir la còpia.
// No cal tocar-lo en actualitzar: el programa nou substitueix la còpia tot sol.
const CAU = 'pc-builder-3d';
const MOTOR = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FORA = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CAU).then(c => c.addAll(['./', 'manifest.webmanifest', 'icona-192.png']).then(() => c.add(MOTOR).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const desa = (req, r) => {
  if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CAU).then(k => k.put(req, c)); }
  return r;
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // El catàleg ja el guarda el programa mateix, i ha de saber si la comprovació ha anat bé
  if (u.pathname.endsWith('/cataleg.json')) return;
  if (FORA.includes(u.host)) e.respondWith(caches.match(e.request, { ignoreVary: true }).then(m => m || fetch(e.request).then(r => desa(e.request, r))));
  else if (u.origin === location.origin) {
    const clau = e.request.mode === 'navigate' ? './' : e.request;
    e.respondWith(fetch(e.request).then(r => desa(clau, r)).catch(() => caches.match(clau).then(m => m || Response.error())));
  }
});
