/* stage.js — Escenario del avatar (línea Mare / Nebrija), compartido por los dos archivos.
   Avatar a pantalla completa con estados (escuchando, hablando), subtítulo grande, tarjetas de temas,
   barra Inicio · Teclado · Hablar · Repetir · Mensajes y una hoja inferior donde vive la lógica transaccional. */
window.Stage = (() => {
  const X = ISO, { esc } = X;
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    kbd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    snd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>'
  };
  const MODOS = { guiar: 'en línea', escuchar: 'escuchando…', explicar: 'explicando', confirmar: 'confirmando', analizar: 'analizando…', alertar: 'alerta' };

  function build(root, cfg) {
    const k = cfg.key;
    const q = s => root.querySelector(s);
    let pending = null, last = '', buf = '', kb = false;
    root.innerHTML = `<div class="app th-${cfg.theme}">
      <header class="hd">
        <button class="logo" data-go="inicio" aria-label="Salir al inicio"><span class="logo-i">${cfg.logo}</span><span class="logo-t">${I.out} SALIR</span></button>
        <div class="who"><b>${esc(cfg.name)}</b><span><i class="dot"></i>${esc(cfg.role)} · <em id="${k}-st">en línea</em></span></div>
        <button class="ic" id="${k}-snd" aria-label="Respuestas habladas" aria-pressed="true">${I.snd}</button>
        <button class="ic" id="${k}-set" aria-label="Ajustes">${I.set}</button>
      </header>
      <section class="stage" id="${k}-stage">
        <div class="photo" id="${k}-photo">${cfg.picture}</div>
        <div class="vstate"><span class="wave"><i></i><i></i><i></i><i></i><i></i></span><b id="${k}-vs"></b></div>
        <div class="capt"><p class="sub" id="${k}-bub" aria-live="polite">Conectando…</p><p class="heard" id="${k}-heard"></p></div>
      </section>
      <div class="confirm" id="${k}-conf"><span id="${k}-conf-t"></span><div><button class="btn ok" id="${k}-yes">${esc(cfg.yes || 'Confirmar')}</button><button class="btn no" id="${k}-no">Cancelar</button></div></div>
      <nav class="cards" id="${k}-cards">${cfg.cards.map(c => `<button class="card-t" data-card="${c.id}"><span class="tile">${c.icon}<em class="bd" id="${k}-bd-${c.id}" hidden></em></span><span class="lb">${esc(c.label)}</span></button>`).join('')}</nav>
      <form class="kbd" id="${k}-ask"><input type="text" id="${k}-in" placeholder="${esc(cfg.placeholder)}" autocomplete="off" aria-label="Mensaje para ${esc(cfg.name)}"><button class="snd" aria-label="Enviar">${I.send}</button></form>
      <nav class="bar">
        <button data-go="inicio">${I.home}<span>Inicio</span></button>
        <button id="${k}-kb">${I.kbd}<span>Teclado</span></button>
        <button class="talk" id="${k}-mic" aria-label="Hablar con ${esc(cfg.name)}"><span class="seal">${I.mic}</span><span>Hablar</span></button>
        <button id="${k}-rep">${I.rep}<span>Repetir</span></button>
        <button id="${k}-msg">${I.msg}<span>Mensajes</span><em class="bd" id="${k}-bd-msg" hidden></em></button>
      </nav>
      <div class="scrim" id="${k}-scrim" hidden></div>
      <section class="sheet" id="${k}-sheet" aria-hidden="true" role="dialog" aria-labelledby="${k}-sheet-t">
        <div class="grab"></div>
        <div class="sheet-h"><button class="back" id="${k}-back" hidden aria-label="Volver">‹</button><b id="${k}-sheet-t"></b><button class="x" id="${k}-x" aria-label="Cerrar">×</button></div>
        <p class="say" id="${k}-say"></p><div class="sheet-b" id="${k}-sheet-b"></div>
      </section>
    </div>`;
    const stage = q(`#${k}-stage`), mic = q(`#${k}-mic`);
    const st = {
      body: q(`#${k}-sheet-b`),
      talk(text, mode = 'guiar', heard) {
        last = text;
        q(`#${k}-bub`).textContent = text; q(`#${k}-say`).textContent = text;
        q(`#${k}-st`).textContent = MODOS[mode] || 'en línea';
        stage.dataset.mode = mode;
        if (heard !== undefined) q(`#${k}-heard`).textContent = heard ? `Tú: “${heard}”` : '';
        X.say(text, cfg.voice);
      },
      quiet(text, mode = 'guiar') { last = text; q(`#${k}-bub`).textContent = text; q(`#${k}-say`).textContent = text; stage.dataset.mode = mode; q(`#${k}-st`).textContent = MODOS[mode]; },
      heard(t) { q(`#${k}-heard`).textContent = t ? `Tú: “${t}”` : ''; },
      confirm(text, run) { pending = run; q(`#${k}-conf-t`).textContent = text; q(`#${k}-conf`).classList.add('show'); st.talk(text + (cfg.voiceConfirm ? ' Di «sí, confirmo» o pulsa Confirmar.' : ' Revisa y pulsa Firmar: las decisiones no se firman por voz.'), 'confirmar'); },
      clearConfirm() { pending = null; q(`#${k}-conf`)?.classList.remove('show'); },
      get pending() { return pending; },
      async doConfirm() { const run = pending; st.clearConfirm(); if (!run) return; try { await run(); } catch (e) { st.talk('No se registró la transacción: ' + e.message, 'alertar'); } },
      sheet(title, html, back) {
        q(`#${k}-sheet-t`).textContent = title; st.body.innerHTML = html; st.body.scrollTop = 0;
        q(`#${k}-back`).hidden = !back; st.onBack = back || null;
        q(`#${k}-sheet`).classList.add('open'); q(`#${k}-sheet`).setAttribute('aria-hidden', 'false'); q(`#${k}-scrim`).hidden = false;
      },
      get open() { return q(`#${k}-sheet`).classList.contains('open'); },
      closeSheet() { q(`#${k}-sheet`).classList.remove('open'); q(`#${k}-sheet`).setAttribute('aria-hidden', 'true'); q(`#${k}-scrim`).hidden = true; cfg.onClose && cfg.onClose(); if (document.body.classList.contains('solo')) location.hash = '#asistente'; },
      badges(map) { Object.entries(map).forEach(([id, n]) => { const b = q(`#${k}-bd-${id}`); if (b) { b.hidden = !n; b.textContent = n > 9 ? '9+' : n; } }); },
      unbind() { X.V.onDict = null; X.V.onSpeak = null; pending = null; st.fit && removeEventListener('resize', st.fit); }
    };
    /* voz */
    X.V.onSpeak = b => stage.classList.toggle('talking', b);
    const micState = () => { mic.classList.toggle('na', !X.V.dict); mic.title = X.V.dict ? 'Hablar' : 'Dictado no disponible aquí: usa el teclado'; };
    micState();
    X.V.onDict = (t, a) => {
      if (t === 'ready') return micState();
      if (t === 'partial') q(`#${k}-heard`).textContent = `Escuchando: “${(buf + ' ' + a).trim()}”`;
      if (t === 'final') buf = (buf + ' ' + a).trim();
      if (t === 'state') {
        const on = a === 'listening';
        mic.classList.toggle('on', on); stage.classList.toggle('listening', on);
        if (on) { q(`#${k}-st`).textContent = MODOS.escuchar; q(`#${k}-vs`).textContent = 'Escuchando…'; }
        else if (buf) { const t2 = buf; buf = ''; cfg.onText(t2); }
      }
    };
    mic.onclick = () => {
      const d = X.V.dict;
      if (!d) { st.talk('El dictado no está disponible en este navegador. Abre el teclado y escríbeme.', 'guiar'); toggleKb(true); return; }
      if (mic.classList.contains('on')) { d.stop().catch(() => { }); return; }
      X.hush(); buf = '';
      d.start().catch(e => st.talk(e && e.code === 'not_granted' ? 'Sin permiso de micrófono. Puedes escribirme con el teclado.' : 'No pude activar el micrófono. Inténtalo de nuevo.', 'guiar'));
    };
    const snd = q(`#${k}-snd`);
    const sndState = () => { snd.setAttribute('aria-pressed', X.V.on); snd.classList.toggle('off', !X.V.on); };
    sndState();
    snd.onclick = () => { X.setVoice(!X.V.on); sndState(); toast(X.V.on ? 'Respuestas habladas activadas' : 'Voz apagada: solo texto'); };
    const app = root.querySelector('.app');
    const fit = () => { if (!q('.bar')) return removeEventListener('resize', fit); const h = q('.bar').offsetHeight + (kb ? q(`#${k}-ask`).offsetHeight : 0); app.style.setProperty('--barh', h + 'px'); };
    const toggleKb = v => { kb = v ?? !kb; app.classList.toggle('kb', kb); q(`#${k}-kb`).classList.toggle('on', kb); fit(); if (kb) q(`#${k}-in`).focus(); };
    st.fit = fit; requestAnimationFrame(fit); addEventListener('resize', fit);
    q(`#${k}-kb`).onclick = () => toggleKb();
    q(`#${k}-ask`).onsubmit = e => { e.preventDefault(); const t = q(`#${k}-in`).value.trim(); q(`#${k}-in`).value = ''; if (t) cfg.onText(t); };
    q(`#${k}-rep`).onclick = () => { if (last) { X.hush(); X.say(last, cfg.voice); } };
    q(`#${k}-msg`).onclick = () => cfg.onMessages();
    q(`#${k}-set`).onclick = () => cfg.onSettings();
    q(`#${k}-yes`).onclick = () => st.doConfirm();
    q(`#${k}-no`).onclick = () => { st.clearConfirm(); st.talk('Cancelado. No se registró nada.', 'guiar'); };
    q(`#${k}-x`).onclick = () => st.closeSheet();
    q(`#${k}-scrim`).onclick = () => st.closeSheet();
    q(`#${k}-back`).onclick = () => st.onBack && st.onBack();
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = '#' + b.dataset.go; });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && st.open) st.closeSheet(); });
    const ph = q('.photo img.ph');
    if (ph) {
      ph.addEventListener('load', () => q(`#${k}-photo`).classList.add('has-photo'));
      ph.addEventListener('error', () => ph.remove());
      ph.src = ph.dataset.src;
    }
    q(`#${k}-vs`).textContent = 'Hablando';
    return st;
  }

  /* Imagen del avatar: foto realista si existe en app/img, si no, ilustración de escena */
  function picture(kind, photo) {
    const N = kind === 'norma';
    const scene = N
      ? `<svg class="scene" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs><linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".55" stop-color="#f3efe6"/><stop offset="1" stop-color="#cfd6de"/></linearGradient>
          <linearGradient id="floorN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa5b1"/><stop offset="1" stop-color="#5d6874"/></linearGradient></defs>
          <rect width="400" height="700" fill="url(#skyN)"/>
          <g fill="#b9c2cc" opacity=".9"><rect x="0" y="120" width="400" height="300"/><path d="M0 120l50-40 50 40 50-40 50 40 50-40 50 40 50-40 50 40z"/></g>
          <g fill="#fff3d6" opacity=".85">${[20, 110, 200, 290].map(x => `<rect x="${x}" y="150" width="70" height="90" rx="4"/>`).join('')}</g>
          <g fill="#7d8894"><rect x="10" y="300" width="90" height="120" rx="6"/><rect x="300" y="280" width="100" height="140" rx="6"/><circle cx="350" cy="320" r="18" fill="#5c6670"/><rect x="40" y="270" width="12" height="30"/></g>
          <path d="M0 420h400v280H0z" fill="url(#floorN)"/><path d="M60 700L170 420M340 700L230 420" stroke="#ffb400" stroke-width="10"/>
          <rect width="400" height="700" fill="#0a2a7a" opacity=".08"/></svg>`
      : `<svg class="scene" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs><radialGradient id="lampT" cx=".75" cy=".2" r=".8"><stop offset="0" stop-color="#6b4a22"/><stop offset="1" stop-color="#140e08"/></radialGradient></defs>
          <rect width="400" height="700" fill="url(#lampT)"/>
          <g>${[0, 1, 2, 3, 4].map(r => `<rect x="0" y="${70 + r * 70}" width="150" height="6" fill="#3a2614"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(b => `<rect x="${6 + b * 16}" y="${22 + r * 70}" width="12" height="48" rx="2" fill="${['#5a2e1a', '#7a4a20', '#3d2a17', '#8b5a2b', '#6e3b1e'][(b + r) % 5]}"/>`).join('')).join('')}</g>
          <g opacity=".9"><rect x="250" y="60" width="130" height="190" rx="65" fill="#c9b27a" opacity=".35"/><path d="M315 60v190M250 150h130" stroke="#2a1d10" stroke-width="5"/></g>
          <g fill="none" stroke="#d4a64a" stroke-width="3" opacity=".8"><circle cx="330" cy="430" r="40"/><ellipse cx="330" cy="430" rx="40" ry="14"/><path d="M330 470v40M300 510h60"/></g>
          <rect y="560" width="400" height="140" fill="#1c130b"/></svg>`;
    return `${scene}<div class="figure">${X.avatar(kind)}</div><img class="ph" alt="" data-src="${photo || `app/img/${kind}.jpg`}"><span class="ph-hint">Espacio para foto · ${photo || `app/img/${kind}.jpg`}</span>`;
  }
  return { build, picture, I };
})();
