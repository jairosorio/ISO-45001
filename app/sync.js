/* EmiLink · ISO 45001 · ISO 9001 — sincroniza los datos de la app entre el PC y el celular
   cuando la app se abre desde el servidor del computador (http://localhost:4501, http://192.168.x.x:4501 o https://…ts.net con Tailscale).
   En GitHub o en Claude (https) no hace nada: los datos siguen solo en el navegador. */
(function () {
  /* http (PC o WiFi) o https de Tailscale (*.ts.net), que también sirve el PC */
  if (location.protocol !== 'http:' && !/\.ts\.net$/i.test(location.hostname)) return;
  const KEYS = ['sst-panel-v1', 'sst-ruta-pasos-v1', 'sst-actividades-v1', 'sst-gestion', 'sst-trabajador', 'norma-sst45001-v1'];
  const TS = 'sst-sync-ts', ls = window.localStorage, P = Storage.prototype, set0 = P.setItem, rem0 = P.removeItem, get0 = P.getItem;
  let ts = {}; try { ts = JSON.parse(get0.call(ls, TS) || '{}') || {}; } catch { ts = {}; }
  /* Para abrir rápido: si el PC no ha cambiado nada desde la última vez (misma «rev»), no se descargan otra vez todos los datos */
  const RV = 'sst-sync-rev', PEND = 'sst-sync-pend';
  const pend = () => { try { return JSON.parse(get0.call(ls, PEND) || '[]') || []; } catch { return []; } };
  const conPanel = get0.call(ls, 'sst-panel-v1') != null, rv0 = conPanel ? get0.call(ls, RV) : null;
  /* Equipo sin datos: espera los del PC antes de mostrar la app (así no aparece la empresa de ejemplo).
     Equipo que ya tiene datos: la app abre de una vez con lo que tiene y revisa el PC por detrás. */
  let rev = 0, dirty = {}, timer = null, listo = false;
  const saveTs = () => set0.call(ls, TS, JSON.stringify(ts));
  const aplicar = (k, s) => { if (s.v == null) rem0.call(ls, k); else set0.call(ls, k, s.v); ts[k] = s.ts; };
  const marcarPend = () => set0.call(ls, PEND, JSON.stringify(Object.keys(dirty)));
  const subir = k => { dirty[k] = (dirty[k] || 0) + 1; marcarPend(); if (!listo) return; clearTimeout(timer); timer = setTimeout(enviar, 600); };
  const saveRev = () => set0.call(ls, RV, String(rev));
  const url = 'api/datos' + (rv0 ? '?rev=' + encodeURIComponent(rv0) : '');

  /* Datos de ejemplo (Metalmecanica Andina) o vacíos nunca reemplazan a una empresa real */
  const nombre = v => { try { return String((JSON.parse(v || '{}').empresa || {}).nombre || '').trim(); } catch { return ''; } };
  const real = v => { const n = nombre(v); return !!n && !/metalmec[aá]nica andina/i.test(n); };
  /* 1 · Al abrir: tomar lo más nuevo. Devuelve true si cambió algo en este equipo */
  function inicio(srv) {
    if (!srv) return false;
    const igual = !srv.datos && srv.rev != null && String(srv.rev) === rv0;
    if (!igual && !srv.datos) return false;
    rev = srv.rev || 0; let cambio = false; const sinEnviar = pend();
    const tomar = (k, s) => { if (get0.call(ls, k) !== (s.v == null ? null : s.v)) cambio = true; aplicar(k, s); };
    if (igual) pend().forEach(k => { if (KEYS.includes(k)) subir(k); });   /* lo que quedó sin enviar la última vez */
    else {
      /* Dispositivo nuevo o con datos de ejemplo y PC con empresa real: todo se toma del PC, sin subir nada */
      const sp = srv.datos['sst-panel-v1'], equipoNuevo = !!(sp && real(sp.v)) && !real(get0.call(ls, 'sst-panel-v1'));
      if (equipoNuevo) { KEYS.forEach(k => { const s = srv.datos[k]; if (s) tomar(k, s); else if (get0.call(ls, k) != null) { cambio = true; rem0.call(ls, k); } }); dirty = {}; }
      else KEYS.forEach(k => {
        if (dirty[k]) return;   /* lo tocaste mientras abría: gana lo tuyo */
        const s = srv.datos[k], l = get0.call(ls, k), lt = ts[k] || 0;
        if (!s) { if (l != null) subir(k); return; }
        if (k === 'sst-panel-v1' && real(s.v) !== real(l)) { if (real(s.v)) tomar(k, s); else subir(k); return; }
        if (lt === 0 && l != null) { if (l.length > String(s.v || '').length) subir(k); else tomar(k, s); return; }
        if (s.ts > lt) {
          /* Este equipo tenía cambios sin enviar y el PC tiene algo más nuevo: gana el PC, pero queda copia de lo de aquí */
          if (sinEnviar.includes(k) && l != null && l !== s.v) try { set0.call(ls, 'respaldo-' + k, l); } catch { }
          tomar(k, s);
        } else if (lt > s.ts || sinEnviar.includes(k)) subir(k);
      });
      saveTs();
    }
    if (!Object.keys(dirty).length) { set0.call(ls, PEND, '[]'); saveRev(); }
    return cambio;
  }
  const arrancar = () => { listo = true; if (Object.keys(dirty).length) { clearTimeout(timer); timer = setTimeout(enviar, 600); } };
  if (!conPanel) {
    let srv = null;
    try { const x = new XMLHttpRequest(); x.open('GET', url, false); x.send(); if (x.status === 200) srv = JSON.parse(x.responseText); } catch { }
    inicio(srv); arrancar();
  } else {
    const ctl = window.AbortController ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), 30000);
    fetch(url, { cache: 'no-store', signal: ctl && ctl.signal }).then(r => r.ok ? r.json() : null).then(srv => {
      clearTimeout(to);
      if (inicio(srv)) {   /* llegaron cambios del PC: recarga cuando no estés escribiendo */
        sessionStorage.setItem('sync-msg', '1');
        const recargar = () => { if (ocupado()) return setTimeout(recargar, 1500); location.reload(); };
        if (window.SYNC) SYNC.recarga = true;
        recargar();
      }
      arrancar();
    }).catch(() => { clearTimeout(to); arrancar(); });
  }

  /* 2 · Cada cambio en este dispositivo se envía al computador */
  P.setItem = function (k, v) { set0.call(this, k, v); if (this === ls && KEYS.includes(k)) subir(k); };
  P.removeItem = function (k) { rem0.call(this, k); if (this === ls && KEYS.includes(k)) subir(k); };
  function enviar() {
    const env = { ...dirty }, cambios = {}; dirty = {};
    Object.keys(env).forEach(k => { cambios[k] = get0.call(ls, k); });
    if (!Object.keys(cambios).length) return;
    /* keepalive (terminar el envío aunque se cierre la página) solo admite 64 KB: con logo o firmas los datos pesan más y el navegador rechazaba el envío */
    const cuerpo = JSON.stringify({ cambios });
    fetch('api/datos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo, keepalive: new Blob([cuerpo]).size < 60000 })
      .then(r => r.json()).then(j => { rev = j.rev; marcarPend(); if (!Object.keys(dirty).length) saveRev(); Object.keys(j.ts || {}).forEach(k => { if (!dirty[k]) ts[k] = j.ts[k]; }); (j.rechazados || []).forEach(k => { ts[k] = 0; }); saveTs(); if ((j.rechazados || []).length) { rev = -1; revisar(); } })
      .catch(() => { Object.keys(env).forEach(k => { dirty[k] = (dirty[k] || 0) + env[k]; }); clearTimeout(timer); timer = setTimeout(enviar, 5000); });
  }
  addEventListener('pagehide', () => { if (Object.keys(dirty).length) enviar(); });

  /* 3 · Traer lo que se cambió en el otro dispositivo */
  const ocupado = () => { const a = document.activeElement; return (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || document.querySelector('#intro:not([hidden]), .sheet.open, #pn-ov:not([hidden]), .pn-pad'); };
  let nuevo = null;
  function revisar() {
    if (document.hidden || !listo) return;
    if (nuevo) {
      if (ocupado()) return;
      let cambio = false;
      KEYS.forEach(k => { const s = nuevo[k]; if (s && !dirty[k] && s.ts > (ts[k] || 0)) { if (get0.call(ls, k) !== s.v) cambio = true; aplicar(k, s); } });
      nuevo = null; saveTs();
      if (cambio) { sessionStorage.setItem('sync-msg', '1'); location.reload(); }
      return;
    }
    fetch('api/datos?rev=' + rev, { cache: 'no-store' }).then(r => r.json()).then(j => {
      if (!j.datos) return; rev = j.rev; if (!Object.keys(dirty).length) saveRev();
      if (KEYS.some(k => { const s = j.datos[k]; return s && !dirty[k] && s.ts > (ts[k] || 0) && get0.call(ls, k) !== s.v; })) { nuevo = j.datos; revisar(); }
      else { KEYS.forEach(k => { const s = j.datos[k]; if (s && !dirty[k] && s.ts > (ts[k] || 0)) ts[k] = s.ts; }); saveTs(); }
    }).catch(() => { });
  }
  setInterval(revisar, 8000);
  document.addEventListener('visibilitychange', revisar);
  window.SYNC = { ok: true, ahora: revisar };
  if (sessionStorage.getItem('sync-msg')) { sessionStorage.removeItem('sync-msg'); addEventListener('load', () => setTimeout(() => window.toast && toast('🔄 Actualizado con los cambios del otro dispositivo'), 600)); }
})();
