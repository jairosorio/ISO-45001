/* sw.js — EmiLink · ISO 45001 · ISO 9001
   Guarda una copia de la app en el celular para que abra aunque el PC esté apagado.
   - Con el PC encendido: siempre trae lo más nuevo del PC (y actualiza la copia).
   - Con el PC apagado: abre la copia guardada. Los datos (localStorage) siguen en el celular;
     guardar Word/Excel en el PC no se puede hasta que el PC vuelva.
   - Lo que va a /api/ (datos, guardar, convertir…) nunca se guarda en la copia. */
const V = new URL(self.location).searchParams.get('v') || '0';
const CACHE = 'emilink-' + V;
const JS = ['sync.js', 'core.js', 'stage.js', 'usuario.js', 'admin.js', 'iso9001.js', 'ruta.js', 'panel.js', 'bienvenida.js', 'styles.css'];
const IMG = ['asistente-cara.jpg', 'asistente.jpg', 'emilink-blanco.jpg', 'emilink-mark-blanco.jpg', 'emilink-mark.jpg', 'emilink.jpg', 'fondo-planta.jpg',
  'icono5-180.png', 'icono5-192.png', 'icono5-512.png', 'iso-9001-45001.jpg', 'peter.jpg', 'peter-bienvenida.jpg', 'peter-epp.jpg', 'peter-importancia.jpg', 'sello-certificado.png'];
const PRE = ['./', 'version.txt', 'app/seed.json', 'manifest.json?v=' + V, ...JS.map(f => 'app/' + f + '?v=' + V), ...IMG.map(f => 'app/img/' + f)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRE.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('emilink-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Red con tiempo límite: si el PC no contesta pronto (apagado), se usa la copia */
/* Con el PC encendido pero la ventana negra cerrada, Tailscale contesta con error 502: también cuenta como «sin PC» */
const conLimite = (req, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sin PC')), ms); fetch(req).then(r => { clearTimeout(t); if (r.status >= 500) no(new Error('servidor apagado')); else ok(r); }, err => { clearTimeout(t); no(err); }); });

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/') || /\.mp4$/i.test(url.pathname)) return;
  /* Página: primero el PC (4 s); si no contesta, la copia */
  if (req.mode === 'navigate') {
    e.respondWith(conLimite(req, 4000).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put('./', c)); } return r; })
      .catch(() => caches.match('./', { cacheName: CACHE }).then(r => r || caches.match('./')).then(r => r || new Response('<meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">El computador está apagado y este celular aún no tiene la copia de la app. Ábrela una vez con el PC encendido.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  /* Archivos con versión (?v=): no cambian, se usa la copia si existe */
  if (url.searchParams.has('v') && !/version\.txt$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(r => r || conLimite(req, 8000).then(n => { if (n.ok) { const c = n.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return n; })));
    return;
  }
  /* Lo demás (imágenes, version.txt): primero el PC, si no, la copia */
  e.respondWith(conLimite(req, 4000).then(n => { if (n.ok) { const c = n.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return n; })
    .catch(() => caches.match(req).then(r => r || Response.error())));
});
