/* bienvenida.js — Bienvenida de Peter (ISO 45001) en la pantalla de Inicio.
   Seis bloques con su gesto y su tono. Cada bloque se dice en voz alta (claude tts o speechSynthesis),
   se muestra como subtítulo y anima la foto según el gesto. Pausa de 0,5 s entre bloques.
   Si existe app/img/peter-bienvenida.mp4 (video exportado de HeyGen), se reproduce ese video en lugar de la voz sintética. */
window.Bienvenida = (() => {
  const X = ISO, { esc } = X;
  const VIDEO = 'app/img/peter-bienvenida.mp4';
  const PAUSA = 500;
  const EPP = 'app/img/peter-epp.mp4';
  const CLIPS = { epp: { t: 'Mis elementos de protección', src: EPP, poster: 'app/img/peter-epp.jpg' }, imp: { t: '¿Qué es la ISO 45001 y por qué importa?', src: 'app/img/peter-importancia.mp4', poster: 'app/img/peter-importancia.jpg' } };
  const EPP_LISTA = [['⛑️', 'Casco', 'contra golpes y caída de objetos.'], ['🥽', 'Gafas', 'contra partículas y salpicaduras.'], ['🎧', 'Protección auditiva', 'en zonas de ruido.'], ['😷', 'Respirador', 'contra gases, vapores y polvo.'], ['🦺', 'Chaleco reflectivo', 'para que te vean.'], ['🪢', 'Arnés y eslinga', 'para trabajo en alturas.'], ['🧤', 'Guantes', 'contra cortes y abrasión.'], ['🦵', 'Rodilleras', 'para trabajo de rodillas.'], ['🥾', 'Botas de seguridad', 'con puntera y suela antideslizante.']];
  /* g = gesto (clase CSS de la foto), tono = velocidad y altura de la voz sintética */
  const BLOQUES = [
    { g: 'saluda', ico: '👋', gesto: 'Saluda con la mano abierta y sonríe', tono: 'Cálido y enérgico', rate: 1.05, pitch: 1.1,
      t: '¡Hola! Soy Peter, y voy a acompañarte en el sistema de gestión de Seguridad y Salud en el Trabajo con la norma ISO 45001.' },
    { g: 'pecho', ico: '🤲', gesto: 'Mano al pecho, asiente suave', tono: 'Seguro y calmado', rate: .95, pitch: 1,
      t: 'Mi trabajo es sencillo: ayudarte a identificar los peligros, controlar los riesgos y que cada evidencia quede registrada. Nada se pierde y nada queda en el aire.' },
    { g: 'tableta', ico: '📋', gesto: 'Muestra la tableta y señala la pantalla', tono: 'Práctico y claro', rate: .97, pitch: 1,
      t: 'Aquí podrás consultar tus pendientes, enviarme evidencias por voz o subiendo tus archivos, reportar incidentes, responder observaciones y seguir tus planes de acción. Cada cosa que hagas tendrá su número de referencia y su comprobante, como en un banco.' },
    { g: 'serio', ico: '✋', gesto: 'Mano abierta al frente, mirada directa', tono: 'Serio y honesto, más lento', rate: .88, pitch: .95,
      t: 'Yo te ayudo a organizar y revisar, pero la decisión final siempre la toma un auditor humano. Y si falta algo, te lo voy a decir con claridad, sin inventar nada.' },
    { g: 'casco', ico: '⛑️', gesto: 'Se toca el casco con dos dedos', tono: 'Firme y cercano', rate: .92, pitch: 1,
      t: 'Recuerda: usa siempre tus elementos de protección. La seguridad empieza por ti y volver sano a casa es lo más importante.' },
    { g: 'pulgar', ico: '👍', gesto: 'Pulgar arriba con una sonrisa', tono: 'Animado, invita a actuar', rate: 1.05, pitch: 1.1,
      t: '¿Empezamos? Dime «ver mis pendientes» y te muestro qué tenemos para hoy.' }
  ];

  let root = null, i = -1, run = 0, video = null, playing = false;
  const q = s => root && root.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* voz masculina en español si el navegador la tiene */
  function vozPeter() {
    const vs = ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)) : [];
    const male = /jorge|diego|pablo|enrique|carlos|juan|raul|álvaro|alvaro|miguel|andr[eé]s|tom[aá]s|male|hombre/i;
    return vs.find(v => male.test(v.name) && /es-(CO|MX|US|419)/i.test(v.lang)) || vs.find(v => male.test(v.name)) || vs.find(v => /es-(CO|MX|US|419)/i.test(v.lang)) || vs[0] || null;
  }
  function decir(b) {
    if (!X.V.on) return wait(Math.max(2500, b.t.length * 55)); // sin voz: tiempo de lectura
    if (X.V.tts) return X.V.tts.speak(b.t, { language: 'es' }).catch(() => synth(b));
    return synth(b);
  }
  function synth(b) {
    if (!('speechSynthesis' in window)) return wait(Math.max(2500, b.t.length * 55));
    return new Promise(res => {
      const u = new SpeechSynthesisUtterance(b.t);
      u.lang = 'es-CO'; u.rate = b.rate; u.pitch = b.pitch;
      const v = vozPeter(); if (v) { u.voice = v; u.lang = v.lang; }
      u.onstart = () => q('.pb-stage')?.classList.add('talking');
      u.onend = u.onerror = () => { q('.pb-stage')?.classList.remove('talking'); res(); };
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    });
  }

  function pintar(n) {
    i = n;
    const b = BLOQUES[n], stg = q('.pb-stage');
    if (!stg) return;
    stg.dataset.g = b ? b.g : '';
    q('.pb-sub').textContent = b ? b.t : (window.NORMA && NORMA.cfg() === 'ambas' ? '¡Hola! Somos Peter, tu guía en seguridad y salud (ISO 45001), y Lina, tu guía en calidad (ISO 9001). Pulsa «Escuchar a Peter» para empezar.' : window.NORMA && NORMA.cfg() === '9001' ? '¡Hola! Soy Lina, tu guía en calidad con la ISO 9001. Entra a Gestión para ver la ruta de la norma.' : '¡Hola! Pulsa «Escuchar a Peter» para empezar la bienvenida.');
    root.querySelectorAll('.pb-dots i').forEach((d, k) => { d.classList.toggle('on', k === n); d.classList.toggle('done', k < n); });
    q('#pb-go').classList.toggle('hot', n === BLOQUES.length - 1);
  }

  async function play(desde = 0) {
    const id = ++run; playing = true; X.hush();
    q('#pb-play').textContent = 'Pausar';
    for (let n = desde; n < BLOQUES.length; n++) {
      if (id !== run) return;
      pintar(n);
      await decir(BLOQUES[n]);
      if (id !== run) return;
      await wait(PAUSA);
    }
    if (id === run) { playing = false; q('#pb-play').textContent = 'Escuchar otra vez'; escuchar(); }
  }
  function stop() { run++; playing = false; X.hush(); q('.pb-stage')?.classList.remove('talking'); if (q('#pb-play')) q('#pb-play').textContent = 'Continuar'; }

  /* voz a voz: al final, Peter escucha «ver mis pendientes» si el dictado está disponible */
  function escuchar() {
    const d = X.V.dict; if (!d || !root) return;
    let buf = '';
    X.V.onDict = (t, a) => {
      if (t === 'final') buf += ' ' + a;
      if (t === 'state' && a !== 'listening') { X.V.onDict = null; if (/pendiente|tarea|empez|si\b|sí/i.test(buf)) irPendientes(); }
    };
    q('.pb-heard').textContent = 'Escuchando… di «ver mis pendientes»';
    d.start().catch(() => { q('.pb-heard').textContent = ''; X.V.onDict = null; });
  }
  function irPendientes() {
    stop();
    try { sessionStorage.setItem('abrir-pendientes', '1'); } catch { }
    location.hash = '#usuario';
  }

  function html() {
    const cfg = window.NORMA ? NORMA.cfg() : '45001', NM = { '45001': 'ISO 45001', '9001': 'ISO 9001', ambas: 'ISO 45001 · ISO 9001' }[cfg], solo9 = cfg === '9001';
    return `<div class="pb pb-phone">
      <header class="pb-hd">
        <span class="pb-logo"><b>EmiLink</b><em>${NM}</em></span>
        <a class="pb-adm" href="#ruta" aria-label="Gestión: documentación y ruta de la norma">${GEAR}<span>Gestión</span></a>
      </header>
      <section class="pb-stage" data-g="">
        <img src="app/img/fondo-planta.jpg" alt="" class="pb-bg" aria-hidden="true">
        ${solo9 ? '<img src="app/img/lina-9001.jpg" alt="Lina, guía ISO 9001" class="pb-photo">' : '<img src="app/img/peter.jpg" alt="Peter, guía ISO 45001, con casco, gafas, protección auditiva, respirador y arnés" class="pb-photo">'}${cfg === 'ambas' ? '<figure class="pb-duo"><img src="app/img/lina-9001.jpg" alt="Lina, guía ISO 9001"><figcaption><b>Lina</b>Calidad · ISO 9001</figcaption></figure>' : ''}
        <video class="pb-video" playsinline preload="none" hidden></video>
        <button class="pb-play" id="pb-play">Escuchar a Peter</button>
        <span hidden><button id="pb-prev"></button><button id="pb-next"></button></span>
        <span class="pb-state"><i></i>${solo9 ? 'Lina · Guía ISO 9001' : cfg === 'ambas' ? 'Peter · SST · ISO 45001' : 'Peter · Guía ISO 45001'}</span>
      </section>
      <section class="pb-card">
        <div class="pb-dots" aria-hidden="true">${BLOQUES.map(() => '<i></i>').join('')}</div>
        <p class="pb-sub" aria-live="polite"></p>
        <p class="pb-heard"></p>
        <nav class="pb-quick">
          <button id="pb-go">${IC.tar}<span>Mis pendientes</span></button>
          <button id="pb-epp">${IC.epp}<span>Mis EPP</span></button>
          <button id="pb-imp">${IC.imp}<span>¿Por qué 45001?</span></button>
          <a href="#usuario">${IC.usr}<span>Hablar</span></a>
        </nav>
      </section>
      <div class="pb-ov" id="pb-ov" hidden><div class="pb-ov-b"><button class="pb-x" id="pb-x" aria-label="Cerrar">×</button><h3 id="pb-ov-t"></h3>
        <video controls playsinline preload="metadata"></video>
        <div id="pb-ov-epp"><ul class="pb-list">${EPP_LISTA.map(([i, n, d]) => `<li><span>${i}</span><b>${esc(n)}</b> ${esc(d)}</li>`).join('')}</ul>
        <p class="small muted">El EPP es el último nivel de la jerarquía de controles (ISO 45001, 8.1.2): protege cuando el peligro no se pudo eliminar, sustituir ni controlar con ingeniería o procedimientos.</p></div>
        <p class="small muted" id="pb-ov-imp">Peter explica qué es la ISO 45001 y por qué importa. Para ver toda la ruta de la norma, pulsa «Gestión» arriba.</p>
      </div></div>
    </div>`;
  }
  const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>';
  const IC = {
    tar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11l1.5 1.5 3-3M8.5 16.5l1.5 1.5 3-3"/></svg>',
    epp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15a8 8 0 0 1 16 0zM3 15h18v2H3zM12 7V4"/></svg>',
    imp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.01"/></svg>',
    usr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
  };

  function mount(el) {
    el.innerHTML = html();
    root = el.querySelector('.pb');
    pintar(-1);
    q('.pb-sub').textContent = '¡Hola! Pulsa «Escuchar a Peter» para empezar la bienvenida.';
    q('#pb-play').onclick = async () => {
      if (window.PC_APAGADO && !video && !(window.videoGuardado && await window.videoGuardado(VIDEO))) return window.toast && toast('🔌 Este video aún no está guardado en el celular');
      if (video) { video.paused ? video.play() : video.pause(); return; }
      if (playing) return stop();
      play(i < 0 || i >= BLOQUES.length - 1 ? 0 : i);
    };
    q('#pb-prev').onclick = () => { stop(); pintar(Math.max(0, i - 1)); };
    q('#pb-next').onclick = () => { stop(); pintar(Math.min(BLOQUES.length - 1, i + 1)); };
    q('#pb-go').onclick = irPendientes;
    const ov = q('#pb-ov');
    const clip = async c => { if (window.PC_APAGADO && !(window.videoGuardado && await window.videoGuardado(CLIPS[c].src))) return window.toast && toast('🔌 Este video aún no está guardado en el celular'); stop(); if (video) video.pause(); const C = CLIPS[c], v = ov.querySelector('video'); q('#pb-ov-t').textContent = C.t; v.poster = C.poster; v.src = C.src; q('#pb-ov-epp').hidden = c !== 'epp'; q('#pb-ov-imp').hidden = c !== 'imp'; ov.hidden = false; v.play().catch(() => { }); };
    q('#pb-epp').onclick = () => clip('epp');
    q('#pb-imp').onclick = () => clip('imp');
    const cerrar = () => { ov.hidden = true; ov.querySelector('video').pause(); };
    q('#pb-x').onclick = cerrar; ov.onclick = e => { if (e.target === ov) cerrar(); };
    /* video de HeyGen opcional */
    fetch(VIDEO, { method: 'HEAD' }).then(r => {
      if (!r.ok || !/video/.test(r.headers.get('content-type') || '')) return;
      video = q('.pb-video'); video.poster = 'app/img/peter-bienvenida.jpg'; video.src = VIDEO; video.onclick = () => q('#pb-play').click(); video.hidden = false; q('.pb-photo').hidden = true;
      q('.pb-stage').classList.add('has-video');
      video.onplay = () => { q('#pb-play').textContent = 'Pausar'; q('#pb-play').classList.add('on'); };
      video.onpause = () => { q('#pb-play').textContent = 'Continuar'; q('#pb-play').classList.remove('on'); };
      video.onended = () => { pintar(BLOQUES.length - 1); q('#pb-play').textContent = 'Ver otra vez'; escuchar(); };
      /* subtítulos aproximados: reparte el texto por duración */
      const tot = BLOQUES.reduce((s, b) => s + b.t.length, 0);
      video.ontimeupdate = () => { if (!video.duration) return; let acc = 0, p = video.currentTime / video.duration * tot; for (let n = 0; n < BLOQUES.length; n++) { acc += BLOQUES[n].t.length; if (p <= acc) { if (n !== i) pintar(n); break; } } };
      q('#pb-prev').hidden = q('#pb-next').hidden = true;
    }).catch(() => { });
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  }
  function unmount() { root && root.querySelectorAll('video').forEach(v => v.pause()); stop(); if (X.V.onDict) X.V.onDict = null; root = null; video = null; i = -1; }
  return { mount, unmount, BLOQUES, EPP };
})();
