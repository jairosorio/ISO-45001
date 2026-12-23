/* sw.js — EmiLink · ISO 45001 · ISO 9001
   Guarda una copia de la app en el celular para que abra aunque el PC esté apagado.
   - Con el PC encendido: siempre trae lo más nuevo del PC (y actualiza la copia).
   - Con el PC apagado: abre la copia guardada. Los datos (localStorage) siguen en el celular;
     guardar Word/Excel en el PC no se puede hasta que el PC vuelva.
   - Lo que va a /api/ (datos, guardar, convertir…) nunca se guarda en la copia. */
const V = new URL(self.location).searchParams.get('v') || '0';
const CACHE = 'emilink-' + V;
const JS = ['sync.js', 'core.js', 'stage.js', 'usuario.js', 'admin.js', 'iso9001.js', 'lina.js', 'ruta.js', 'panel.js', 'bienvenida.js', 'styles.css'];
const IMG = ['asistente-cara.jpg', 'asistente.jpg', 'asistente-45001.jpg', 'proceso-45001.jpg', 'emilink-blanco.jpg', 'emilink-mark-blanco.jpg', 'emilink-mark.jpg', 'emilink.jpg', 'fondo-planta.jpg',
  'icono5-180.png', 'icono5-192.png', 'icono5-512.png', 'iso-9001-45001.jpg', 'peter.jpg', 'peter-bienvenida.jpg', 'peter-epp.jpg', 'peter-importancia.jpg', 'peter-planear.jpg', 'peter-hacer.jpg', 'peter-verificar.jpg', 'peter-actuar.jpg', 'lina-9001.jpg', 'lina-cara.jpg', 'lina-clip-2.jpg', 'lina-clip-3.jpg', 'lina-clip-4.jpg', 'lina-clip-5.jpg', 'lina-clip-6.jpg', 'lina-clip-7.jpg', 'lina-clip-10.jpg', 'lina-clip-11.jpg', 'sello-certificado.png'];
const PRE = ['./', 'version.txt', 'app/seed.json', 'manifest.json?v=' + V, ...JS.map(f => 'app/' + f + '?v=' + V), ...IMG.map(f => 'app/img/' + f)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRE.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('emilink-') && k !== CACHE && k !== VCACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Videos de Peter (unos 28 MB) y los de Lina que ya estén listos (la página manda la lista desde lina.js): se guardan aparte, una sola vez, para verlos también con el PC apagado */
const VCACHE = 'emilink-videos', VIDEOS = ['peter-bienvenida.mp4', 'peter-epp.mp4', 'peter-importancia.mp4', 'peter-planear.mp4', 'peter-hacer.mp4', 'peter-verificar.mp4', 'peter-actuar.mp4'].map(f => 'app/img/' + f);
async function guardarVideos(lina) {
  const c = await caches.open(VCACHE);
  const van = [...VIDEOS, ...lina].map(f => new URL(f, self.location).href);
  for (const k of await c.keys()) if (!van.includes(k.url)) await c.delete(k); /* libera el espacio de videos que ya no se usan */
  for (const u of van) {
    if (await c.match(u)) continue;
    try { const r = await fetch(u, { cache: 'no-store' }); if (r.status === 200) await c.put(u, r); } catch { }
  }
}
self.addEventListener('message', e => { if (e.data && e.data.videos) e.waitUntil(guardarVideos(e.data.videos)); });
/* El reproductor pide el video por partes (Range): se las damos desde la copia */
async function videoDeCopia(req) {
  const url = req.url.split('#')[0].split('?')[0];
  const hit = await (await caches.open(VCACHE)).match(url);
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer(), tot = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const H = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
  if (!m) return new Response(buf, { status: 200, headers: { ...H, 'Content-Length': String(tot) } });
  let a = m[1] === '' ? Math.max(0, tot - +m[2]) : +m[1], b = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], tot - 1) : tot - 1;
  if (a >= tot) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${tot}` } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { ...H, 'Content-Range': `bytes ${a}-${b}/${tot}`, 'Content-Length': String(b - a + 1) } });
}

/* Red con tiempo límite: si el PC no contesta pronto (apagado), se usa la copia */
/* Con el PC encendido pero la ventana negra cerrada, Tailscale contesta con error 502: también cuenta como «sin PC» */
const conLimite = (req, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sin PC')), ms); fetch(req).then(r => { clearTimeout(t); if (r.status >= 500) no(new Error('servidor apagado')); else ok(r); }, err => { clearTimeout(t); no(err); }); });

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  if (/\.mp4$/i.test(url.pathname)) { e.respondWith(videoDeCopia(req).catch(() => Response.error())); return; }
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
