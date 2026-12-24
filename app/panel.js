/* panel.js — Panel de inicio y los 6 módulos del SG-SST (ISO 45001), estilo celular.
   Inicio: saludo a la empresa, Peter, 6 módulos y avance de implementación.
   Módulos: 1 Empresa · 2 Diagnóstico · 3 Requisitos (Cap. 4–10) · 4 Documentos · 5 Seguimiento · 6 Asistente IA.
   Los datos del panel se guardan en este navegador. Los pasos son los mismos de la Ruta ISO 45001 (ruta.js). */
window.VIEWS = window.VIEWS || {};
window.VIEWS.panel = (() => {
  const X = ISO, { esc } = X;
  const LS = 'sst-panel-v1', LSR = 'sst-ruta-pasos-v1';
  const R = () => window.VIEWS.ruta;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  let D = load(LS, {});
  D.empresa = D.empresa || (window.SYNC ? { nombre: '' } : null) || { nombre: X.ORG.nombre, actividad: X.ORG.actividad, trabajadores: String(X.ORG.trabajadores), sedes: X.ORG.sedes };
  D.diag = D.diag || {}; D.chat = D.chat || []; D.asist = D.asist || [];
  const save = () => store(LS, D);
  const pasos = () => load(LSR, {});
  /* Norma que se está viendo: 45001, 9001 o int (integrado). Ver iso9001.js */
  const NQ = window.NORMA, V9 = () => NQ.vista(), T45 = () => NQ.tiene('45001'), T9 = () => NQ.tiene('9001');
  const FID = s => String(s || '').replace(/^([FQ])(\d)/, '$1-$2');
  const kOf = (it, k) => it.keys ? it.keys[k] : `${it.id}.${k}`;
  const SG = () => V9() === '9001' ? 'sistema de gestión de la calidad' : V9() === 'int' ? 'sistema integrado de calidad y SST' : 'SG-SST';

  /* ---------- íconos ---------- */
  const ic = {
    emp: '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="18" height="28" rx="2" fill="#0a3fd1"/><rect x="25" y="6" width="16" height="36" rx="2" fill="#2f6bff"/><g fill="#fff">' + [0, 1, 2, 3].map(r => `<rect x="11" y="${19 + r * 6}" width="4" height="3"/><rect x="17" y="${19 + r * 6}" width="4" height="3"/><rect x="29" y="${11 + r * 7}" width="3" height="4"/><rect x="34" y="${11 + r * 7}" width="3" height="4"/>`).join('') + '</g><rect x="4" y="41" width="40" height="3" rx="1.5" fill="#0b2a6b"/></svg>',
    dia: '<svg viewBox="0 0 48 48"><rect x="9" y="7" width="30" height="36" rx="4" fill="#0a3fd1"/><rect x="13" y="12" width="22" height="27" rx="2" fill="#fff"/><rect x="17" y="4" width="14" height="7" rx="3" fill="#ffb400"/><path d="M16 19l2 2 4-4M16 27l2 2 4-4M16 35l2 2 4-4" stroke="#00a05a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 19h7M25 27h7M25 35h7" stroke="#9aa6b6" stroke-width="2.4" stroke-linecap="round"/></svg>',
    req: '<svg viewBox="0 0 48 48"><path d="M5 10c6-3 13-3 19 1v29c-6-4-13-4-19-1z" fill="#0a3fd1"/><path d="M43 10c-6-3-13-3-19 1v29c6-4 13-4 19-1z" fill="#2f6bff"/><path d="M9 17c3-1 7-1 10 1M9 23c3-1 7-1 10 1M29 18c3-2 7-2 10-1M29 24c3-2 7-2 10-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    doc: '<svg viewBox="0 0 48 48"><path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#2f6bff"/><path d="M4 18h40v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#0a3fd1"/><rect x="30" y="4" width="12" height="16" rx="1.5" fill="#fff" stroke="#0a3fd1" stroke-width="1.5"/><path d="M33 9h6M33 13h6" stroke="#9aa6b6" stroke-width="1.6"/></svg>',
    seg: '<svg viewBox="0 0 48 48"><rect x="6" y="28" width="8" height="14" rx="1.5" fill="#2f6bff"/><rect x="18" y="20" width="8" height="22" rx="1.5" fill="#0a3fd1"/><rect x="30" y="10" width="8" height="32" rx="1.5" fill="#0a3fd1"/><path d="M6 20l12-8 10 5L42 6" stroke="#00a05a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ia: '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="24" rx="9" fill="#0a3fd1"/><circle cx="24" cy="8" r="3" fill="#ffb400"/><path d="M24 11v3" stroke="#0a3fd1" stroke-width="2.5"/><rect x="13" y="20" width="22" height="12" rx="6" fill="#fff"/><circle cx="19" cy="26" r="2.6" fill="#0a3fd1"/><circle cx="29" cy="26" r="2.6" fill="#0a3fd1"/><rect x="4" y="22" width="4" height="9" rx="2" fill="#2f6bff"/><rect x="40" y="22" width="4" height="9" rx="2" fill="#2f6bff"/><path d="M18 42h12" stroke="#0a3fd1" stroke-width="3" stroke-linecap="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
  };
  const LOGO = '<svg viewBox="0 0 64 64" class="pn-logo-i"><path d="M32 3l25 14v30L32 61 7 47V17z" fill="#0a3fd1"/><path d="M17 33a15 15 0 0 1 30 0z" fill="#ffb400"/><rect x="13" y="32" width="38" height="5" rx="2.5" fill="#ffb400"/><rect x="30" y="18" width="4" height="14" fill="#e08a00"/><circle cx="44" cy="45" r="9" fill="#00a05a" stroke="#fff" stroke-width="2.5"/><path d="M40 45l3 3 5-6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const MODS = [
    { id: 'empresa', n: 1, t: 'Empresa', i: ic.emp },
    { id: 'diagnostico', n: 2, t: 'Diagnóstico', i: ic.dia },
    { id: 'requisitos', n: 3, t: 'Requisitos', i: ic.req },
    { id: 'documentos', n: 4, t: 'Documentos', i: ic.doc },
    { id: 'seguimiento', n: 5, t: 'Seguimiento', i: ic.seg },
    { id: 'asistente', n: 6, t: 'Asistente IA', i: ic.ia }
  ];
  const CLIPS = {
    bien: { t: 'Bienvenida de Peter', src: 'app/img/peter-bienvenida.mp4', poster: 'app/img/peter-bienvenida.jpg' },
    epp: { t: 'Mis elementos de protección', src: 'app/img/peter-epp.mp4', poster: 'app/img/peter-epp.jpg' },
    imp: { t: '¿Qué es la ISO 45001 y por qué importa?', src: 'app/img/peter-importancia.mp4', poster: 'app/img/peter-importancia.jpg' }
  };
  CLIPS.proc45 = LINA.P45; CLIPS.asis45 = LINA.A45;
  for (const c of LINA.L) CLIPS[c.id] = { ...c, t: 'Lina · ' + c.t };

  /* ---------- 1 · Empresa ---------- */
  /* Sectores económicos: riesgo típico, normas propias del sector y peligros frecuentes.
     El riesgo real es el que aparece en el certificado de afiliación a la ARL (Decreto 768 de 2022). */
  const SECTORES = [
    { n: 'Construcción y obras civiles', ciiu: 'F 41-43', r: 'IV o V', nm: [['Resolución 4272 de 2021', 'Trabajo seguro en alturas'], ['Resolución 0491 de 2020', 'Trabajo en espacios confinados'], ['Resolución 2413 de 1979', 'Higiene y seguridad en la construcción']], pg: [['Trabajo en alturas', 'Condiciones de seguridad · locativo'], ['Caída de objetos y golpes', 'Condiciones de seguridad · mecánico'], ['Contacto eléctrico', 'Condiciones de seguridad · eléctrico'], ['Material particulado (cemento, sílice)', 'Químico'], ['Ruido y vibración de equipos', 'Físico'], ['Manipulación de cargas', 'Biomecánico']] },
    { n: 'Industria manufacturera y metalmecánica', ciiu: 'C 10-33', r: 'III o IV', nm: [['Resolución 4272 de 2021', 'Trabajo seguro en alturas'], ['Resolución 0491 de 2020', 'Espacios confinados'], ['Decreto 1496 de 2018 (SGA)', 'Clasificación y etiquetado de productos químicos']], pg: [['Máquinas y herramientas en movimiento', 'Condiciones de seguridad · mecánico'], ['Ruido industrial', 'Físico'], ['Humos de soldadura y vapores', 'Químico'], ['Trabajo en caliente (soldadura, corte)', 'Condiciones de seguridad · incendio'], ['Posturas y movimientos repetitivos', 'Biomecánico'], ['Manipulación de cargas', 'Biomecánico']] },
    { n: 'Comercio al por mayor y al por menor', ciiu: 'G 45-47', r: 'I o II', nm: [['Resolución 2764 de 2022', 'Batería de riesgo psicosocial'], ['Ley 1503 de 2011 y Res. 40595 de 2022', 'Plan Estratégico de Seguridad Vial, si hay flota o domicilios']], pg: [['Manipulación de cargas y bodegaje', 'Biomecánico'], ['Atención al público', 'Psicosocial'], ['Caídas al mismo nivel', 'Condiciones de seguridad · locativo'], ['Atracos y robos', 'Condiciones de seguridad · público'], ['Desplazamientos en vía', 'Condiciones de seguridad · tránsito']] },
    { n: 'Servicios profesionales, oficinas y tecnología', ciiu: 'J, K, M, N', r: 'I', nm: [['Resolución 2764 de 2022', 'Batería de riesgo psicosocial'], ['Ley 1221 de 2008 y Ley 2088 de 2021', 'Teletrabajo y trabajo en casa'], ['Ley 1010 de 2006', 'Acoso laboral y Comité de Convivencia']], pg: [['Uso prolongado de computador', 'Biomecánico'], ['Carga mental y estrés', 'Psicosocial'], ['Iluminación deficiente', 'Físico'], ['Caídas al mismo nivel', 'Condiciones de seguridad · locativo']] },
    { n: 'Transporte, logística y almacenamiento', ciiu: 'H 49-53', r: 'IV', nm: [['Ley 1503 de 2011 y Res. 40595 de 2022', 'Plan Estratégico de Seguridad Vial (PESV)'], ['Decreto 1079 de 2015', 'Reglamento del sector transporte'], ['Resolución 4272 de 2021', 'Alturas (cargue y descargue en plataformas)']], pg: [['Accidentes de tránsito', 'Condiciones de seguridad · tránsito'], ['Jornadas largas de conducción', 'Psicosocial'], ['Cargue y descargue', 'Biomecánico'], ['Vibración del vehículo', 'Físico'], ['Atracos en ruta', 'Condiciones de seguridad · público']] },
    { n: 'Salud y asistencia social', ciiu: 'Q 86-88', r: 'III', nm: [['Decreto 780 de 2016', 'Reglamento del sector salud'], ['Decreto 351 de 2014', 'Residuos de la atención en salud'], ['Resolución 2764 de 2022', 'Batería de riesgo psicosocial']], pg: [['Contacto con fluidos y agentes biológicos', 'Biológico'], ['Pinchazos con cortopunzantes', 'Biológico'], ['Movilización de pacientes', 'Biomecánico'], ['Turnos y carga emocional', 'Psicosocial'], ['Radiaciones ionizantes (si aplica)', 'Físico']] },
    { n: 'Agricultura, ganadería y pesca', ciiu: 'A 01-03', r: 'III o IV', nm: [['Decreto 1843 de 1991', 'Uso y manejo de plaguicidas'], ['Decreto 1496 de 2018 (SGA)', 'Etiquetado de químicos'], ['Resolución 4272 de 2021', 'Alturas (cosecha en árboles, silos)']], pg: [['Aplicación de plaguicidas', 'Químico'], ['Herramientas cortantes', 'Condiciones de seguridad · mecánico'], ['Exposición al sol y calor', 'Físico'], ['Mordeduras y picaduras', 'Biológico'], ['Posturas y cargas en campo', 'Biomecánico']] },
    { n: 'Minería y canteras', ciiu: 'B 05-09', r: 'V', nm: [['Decreto 1886 de 2015', 'Seguridad en labores mineras subterráneas'], ['Decreto 2222 de 1993', 'Seguridad en minería a cielo abierto'], ['Resolución 0491 de 2020', 'Espacios confinados']], pg: [['Derrumbes y caída de rocas', 'Condiciones de seguridad · locativo'], ['Atmósferas peligrosas y gases', 'Químico'], ['Explosivos', 'Condiciones de seguridad · explosión'], ['Polvo de sílice', 'Químico'], ['Ruido y vibración', 'Físico']] },
    { n: 'Hoteles, restaurantes y alimentos', ciiu: 'I 55-56', r: 'II', nm: [['Resolución 2674 de 2013', 'Manipulación de alimentos'], ['Resolución 2764 de 2022', 'Batería de riesgo psicosocial']], pg: [['Quemaduras con superficies calientes', 'Condiciones de seguridad · térmico'], ['Cortes con cuchillos', 'Condiciones de seguridad · mecánico'], ['Pisos mojados', 'Condiciones de seguridad · locativo'], ['Gas y riesgo de incendio', 'Condiciones de seguridad · incendio'], ['Turnos y atención al público', 'Psicosocial']] },
    { n: 'Educación', ciiu: 'P 85', r: 'I', nm: [['Resolución 2764 de 2022', 'Batería de riesgo psicosocial'], ['Ley 1010 de 2006', 'Acoso laboral y Comité de Convivencia']], pg: [['Uso de la voz', 'Biomecánico'], ['Carga mental', 'Psicosocial'], ['Caídas en escaleras', 'Condiciones de seguridad · locativo'], ['Atención de grupos', 'Psicosocial']] },
    { n: 'Electricidad, gas y agua', ciiu: 'D 35 · E 36-39', r: 'IV o V', nm: [['RETIE', 'Reglamento Técnico de Instalaciones Eléctricas'], ['Resolución 4272 de 2021', 'Trabajo seguro en alturas'], ['Resolución 0491 de 2020', 'Espacios confinados']], pg: [['Contacto eléctrico y arco eléctrico', 'Condiciones de seguridad · eléctrico'], ['Trabajo en alturas en postes y torres', 'Condiciones de seguridad · locativo'], ['Espacios confinados (tanques, redes)', 'Condiciones de seguridad · locativo'], ['Agentes biológicos en aguas residuales', 'Biológico']] },
    { n: 'Vigilancia y seguridad privada', ciiu: 'N 80', r: 'IV', nm: [['Decreto Ley 356 de 1994', 'Estatuto de vigilancia y seguridad privada'], ['Resolución 2764 de 2022', 'Batería de riesgo psicosocial']], pg: [['Atracos y agresiones', 'Condiciones de seguridad · público'], ['Turnos nocturnos', 'Psicosocial'], ['Bipedestación prolongada', 'Biomecánico'], ['Manejo de armas', 'Condiciones de seguridad · mecánico']] },
    { n: 'Otro sector', ciiu: '', r: 'según la ARL', nm: [], pg: [] }
  ];
  const sectorDe = () => SECTORES.find(x => x.n === D.empresa.sector) || null;
  const CAMPOS = [
    ['nombre', 'Razón social', 'text', 'i'], ['comercial', 'Nombre comercial (opcional)', 'text', 'i'], ['eslogan', 'Eslogan', 'text', 'i'],
    ['sector', 'Sector económico', 'sector', 'c'], ['ciiu', 'Código CIIU de la actividad principal', 'text', 'c'], ['riesgo', 'Clase de riesgo ante la ARL', 'riesgo', 'c'], ['trabajadores', 'Número de trabajadores directos', 'number', 'c'],
    ['nit', 'NIT', 'text', 'g'], ['actividad', 'Actividad económica (en palabras)', 'text', 'g'],
    ['arl', 'ARL', 'text', 'g'], ['ciudad', 'Ciudad', 'text', 'g'],
    ['representante', 'Representante legal', 'text', 'g'], ['responsable', 'Responsable del SG-SST', 'text', 'g'],
    ['contratistas', 'Contratistas o trabajadores en misión', 'number', 't'], ['vehiculos', 'Vehículos o flota (cantidad y tipo)', 'text', 't'],
    ['sedes', 'Sedes (una por línea)', 'area', 'p'], ['procesos', 'Procesos y actividades (uno por línea)', 'area', 'p']
  ];
  const REQ = ['nombre', 'sector', 'nit', 'actividad', 'riesgo', 'arl', 'ciudad', 'representante', 'responsable', 'trabajadores', 'sedes', 'procesos'];
  const pEmp = () => Math.round(REQ.filter(k => String(D.empresa[k] || '').trim()).length / REQ.length * 100);
  function estandares() {
    const n = parseInt(D.empresa.trabajadores, 10), r = D.empresa.riesgo;
    if (!n || !r) return null;
    const alto = r === 'IV' || r === 'V';
    if (n <= 10 && !alto) return { n: 7, cap: 'Capítulo I', d: 'Empresas de 10 o menos trabajadores, riesgo I, II o III.' };
    if (n <= 50 && !alto) return { n: 21, cap: 'Capítulo II', d: 'Empresas de 11 a 50 trabajadores, riesgo I, II o III.' };
    return { n: 60, cap: 'Capítulo III', d: n > 50 ? 'Empresas de más de 50 trabajadores.' : 'Empresas de 50 o menos trabajadores con riesgo IV o V.' };
  }
  /* Lo que cambia según la clasificación de la empresa */
  function clasif() {
    const n = parseInt(D.empresa.trabajadores, 10), sc = sectorDe(), veh = parseInt(D.empresa.vehiculos, 10), out = [];
    if (n) {
      out.push(['📏 Tamaño', n <= 10 ? 'Microempresa (hasta 10 trabajadores)' : n <= 50 ? 'Pequeña empresa (11 a 50 trabajadores)' : n <= 200 ? 'Mediana empresa (51 a 200 trabajadores)' : 'Gran empresa (más de 200 trabajadores)']);
      const rep = n < 50 ? 1 : n < 500 ? 2 : n < 1000 ? 3 : 4;
      out.push(['🤝 Comité', n < 10 ? 'Vigía de SST (menos de 10 trabajadores) en vez de COPASST.' : `COPASST con ${rep} representante${rep > 1 ? 's' : ''} del empleador y ${rep} de los trabajadores, con sus suplentes (Resolución 2013 de 1986).`]);
      out.push(['⚖️ Convivencia', 'Comité de Convivencia Laboral (Ley 1010 de 2006 y Resolución 3461 de 2025, que derogó las 652 y 1356 de 2012). Se reúne cada mes.']);
    }
    if (sc && sc.r) out.push(['⚠️ Riesgo típico del sector', `Clase ${sc.r}. Confírmalo con el certificado de afiliación a tu ARL.`]);
    if (veh >= 10) out.push(['🚚 Seguridad vial', `Con ${veh} vehículos debes tener Plan Estratégico de Seguridad Vial (Ley 1503 de 2011, Resolución 40595 de 2022).`]);
    return out;
  }
  async function cargarLogo(file) {
    if (!file || !/^image\//.test(file.type)) return toast('Elige una imagen (JPG o PNG)');
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 320 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d'), png = /png|webp|svg/.test(file.type);
      if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      D.empresa.logo = c.toDataURL(png ? 'image/png' : 'image/jpeg', .88); save(); renderMod(); toast('Logo guardado');
    };
    img.onerror = () => toast('No se pudo leer la imagen');
    img.src = url;
  }
  function empresaHtml() {
    const campo = ([k, l, t]) => {
      const v = esc(D.empresa[k] || ''), ok = String(D.empresa[k] || '').trim() ? ' ok' : '';
      const f = t === 'riesgo' ? `<select data-e="${k}"><option value="">Elige…</option>${['I', 'II', 'III', 'IV', 'V'].map(x => `<option${D.empresa[k] === x ? ' selected' : ''}>${x}</option>`).join('')}</select>`
        : t === 'sector' ? `<select data-e="${k}"><option value="">Elige el sector…</option>${SECTORES.map(x => `<option value="${esc(x.n)}"${D.empresa[k] === x.n ? ' selected' : ''}>${esc(x.n)}${x.ciiu ? ` (CIIU ${x.ciiu})` : ''}</option>`).join('')}</select>`
        : t === 'area' ? `<textarea data-e="${k}" rows="3">${v}</textarea>` : `<input data-e="${k}" type="${t === 'number' ? 'number' : 'text'}" inputmode="${t === 'number' ? 'numeric' : 'text'}" value="${v}">`;
      return `<label class="pn-f${REQ.includes(k) ? '' : ' opt'}${ok}"><span>${l}</span>${f}</label>`;
    };
    const grp = (g, tit, ico, extra = '') => `<div class="pn-box"><h3>${ico} ${tit}</h3>${extra}${CAMPOS.filter(c => c[3] === g).map(campo).join('')}</div>`;
    const e = estandares(), sc = sectorDe(), cl = clasif(), lg = D.empresa.logo;
    const ident = `<div class="pn-idc">${lg ? `<img src="${lg}" alt="Logo">` : `<span class="pn-idc-ph">🏢</span>`}<span><b>${esc(D.empresa.comercial || D.empresa.nombre || 'Nombre de tu empresa')}</b><em>${esc(D.empresa.eslogan || 'Tu eslogan aquí')}</em></span></div>
      <p class="pn-logo-b"><label class="pn-ib pn-upl">📷 ${lg ? 'Cambiar logo' : 'Subir logo'}<input type="file" accept="image/*" data-logo="1" hidden></label>${lg ? '<button class="pn-ib" data-logo-del="1">Quitar logo</button>' : ''}</p>
      <p class="pn-logo-b"><span class="pn-help" style="margin:0;align-self:center">O usa el de EmiLink:</span><button class="pn-ib pn-logo-op" data-logo-app="app/img/emilink-blanco.jpg"><img src="app/img/emilink-blanco.jpg" alt="">Logo completo</button><button class="pn-ib pn-logo-op" data-logo-app="app/img/emilink-mark-blanco.jpg"><img src="app/img/emilink-mark-blanco.jpg" alt="">Solo el símbolo</button></p>`;
    const cfgN = NQ.cfg(), nmBox = `<div class="pn-box"><h3>📘 Normas que vas a implementar</h3><p class="pn-help" style="margin:0 0 8px">Elige una o las dos. Con las dos, arriba aparece la barra para ver la ISO 45001, la ISO 9001 o el sistema integrado.</p><p class="pn-seg pn-nm-seg" role="group" aria-label="Normas">${[['45001', '🦺 ISO 45001', 'Seguridad y salud'], ['9001', '📘 ISO 9001', 'Calidad'], ['ambas', '🔗 Las dos', 'Sistema integrado']].map(([v, n, d]) => `<button data-normas="${v}" aria-pressed="${cfgN === v}"><b>${n}</b><small>${d}</small></button>`).join('')}</p></div>`;
    return `<div class="pn-prog"><b>${pEmp()}%</b><i style="--p:${pEmp()}%"></i><span>Datos de la empresa completos</span></div>
      ${nmBox}${grp('i', 'Identidad de la empresa', '🏷️', ident)}
      ${grp('c', 'Clasificación de la empresa', '🧭', '<p class="pn-help" style="margin:0 0 8px">Con el sector, la clase de riesgo y el número de trabajadores, la app ajusta los estándares, el comité, las normas y los peligros de tus formatos.</p>')}
      ${T45() ? (() => `<div class="pn-box pn-hl"><h3>Lo que aplica a tu empresa</h3>${e ? `<p class="pn-big">${e.n} estándares mínimos</p><p>Resolución 0312 de 2019, ${e.cap}. ${e.d}</p>` : '<p>Escribe el número de trabajadores y la clase de riesgo para saber cuántos estándares te aplican.</p>'}
        ${cl.map(([t, d]) => `<p class="pn-cl-i"><b>${t}:</b> ${esc(d)}</p>`).join('')}
        ${sc && sc.nm.length ? `<h4>Normas propias de tu sector</h4><ul class="pn-cl">${sc.nm.map(([n, d]) => `<li><b>${esc(n)}</b> · ${esc(d)}</li>`).join('')}</ul>` : ''}
        ${sc && sc.pg.length ? `<h4>Peligros frecuentes del sector</h4><p class="pn-chips">${sc.pg.map(([p]) => `<span>${esc(p)}</span>`).join('')}</p><p class="pn-help" style="margin:4px 0 0">Ya quedaron en tu Matriz de peligros (F-05) y en la Matriz legal (F-04).</p>` : ''}</div>`)() : ''}${T9() ? `<div class="pn-box pn-hl"><h3>📘 ISO 9001:2026 en tu empresa</h3><p>La ISO 9001 es voluntaria: la exigen muchos clientes y licitaciones. Tiene los mismos capítulos 4 a 10 que la 45001.</p><p class="pn-cl-i"><b>Requisitos:</b> ${NQ.FASES.reduce((s, f) => s + f.items.length, 0)} ítems en la Ruta, con ${FMTS9.length} formatos propios (Q-01 a Q-14).</p><p class="pn-cl-i"><b>Novedades de la versión 2026:</b> cultura de la calidad y comportamiento ético, riesgos y oportunidades por separado, cambio climático en el contexto y planificación de los cambios.</p><p class="pn-cl-i"><b>Diseño y desarrollo (8.3):</b> si tu empresa no diseña productos ni servicios, escríbelo en el alcance como requisito que no aplica.</p>${NQ.cfg() === 'ambas' ? '<p class="pn-cl-i"><b>Sistema integrado:</b> política, objetivos, roles, documentos, competencia, compras, indicadores, auditoría, revisión por la dirección y acciones correctivas se hacen una sola vez para las dos normas.</p>' : ''}</div>` : ''}
      ${grp('g', 'Datos generales', '🏢')}${grp('t', 'Trabajadores', '👷')}${grp('p', 'Procesos y sedes', '📍')}`;
  }

  /* ---------- 2 · Diagnóstico ---------- */
  const DIAG45 = [
    ['pol', 'Política de SST firmada y publicada', 'P4', 'F02'], ['resp', 'Responsable del SG-SST con curso de 50 horas', 'P3'],
    ['arl', 'Trabajadores afiliados a ARL y seguridad social', 'P3'], ['cop', 'COPASST o vigía conformado', 'P6', 'F07'],
    ['conv', 'Comité de Convivencia Laboral conformado', 'P6'], ['mat', 'Matriz de peligros (GTC 45) actualizada', 'P7', 'F05'],
    ['leg', 'Matriz de requisitos legales', 'P8', 'F04'], ['plan', 'Objetivos y plan de trabajo anual firmados', 'P9', 'F03'],
    ['cap', 'Programa de capacitación e inducción', 'H1', 'F12'], ['epp', 'Entrega y control de EPP', 'H4', 'F11'],
    ['eme', 'Plan de emergencias y brigada', 'H7', 'F08'], ['med', 'Evaluaciones médicas ocupacionales', 'H8', 'F06'],
    ['inv', 'Reporte e investigación de incidentes', 'H9', 'F10'], ['ind', 'Indicadores del SG-SST', 'V1'],
    ['aud', 'Auditoría interna anual', 'V3'], ['rev', 'Revisión por la dirección', 'V4', 'F14'], ['auto', 'Autoevaluación de estándares mínimos', 'V5', 'F13']
  ];
  const VAL = { si: 1, parcial: .5, no: 0 };
  function DG() {
    const v = V9(), Q = NQ.DIAG;
    if (v === '45001') return DIAG45;
    if (v === '9001') return Q.map(([k, t, it, f]) => [k, t, it, f]);
    return [...DIAG45.map(d => { const q = Q.find(x => x[4] === d[0]); return q ? [d[0], q[5], d[2], d[3]] : d; }), ...Q.filter(x => !x[4]).map(([k, t, it, f]) => [k, t, SHQ[it] || it, f])];
  }
  const pDiag = () => Math.round(DG().reduce((s, [k]) => s + (VAL[D.diag[k]] || 0), 0) / DG().length * 100);
  const nDiag = () => DG().filter(([k]) => D.diag[k]).length;
  function diagHtml() {
    return `<div class="pn-prog"><b>${pDiag()}%</b><i style="--p:${pDiag()}%"></i><span>${nDiag()} de ${DG().length} preguntas respondidas</span></div>
      <p class="pn-help">¿Tu empresa ya tiene cada elemento? Marca <b>Sí</b>, <b>Parcial</b> o <b>No</b>. Lo que falte se convierte en tareas del plan.</p>
      <div class="pn-list">${DG().map(([k, t, it, f]) => `<div class="pn-dg${D.diag[k] ? ' ' + D.diag[k] : ''}"><span class="pn-dg-t">${esc(t)}</span>
        <span class="pn-seg" role="group" aria-label="${esc(t)}">${['si', 'parcial', 'no'].map(v => `<button data-d="${k}" data-v="${v}" aria-pressed="${D.diag[k] === v}">${v === 'si' ? 'Sí' : v === 'parcial' ? 'Parcial' : 'No'}</button>`).join('')}</span>
        ${D.diag[k] && D.diag[k] !== 'si' ? `<span class="pn-dg-go"><a href="#requisitos" data-item="${it}">Ver pasos</a>${f ? ` · <a href="#documentos" data-fmt="${f}">Formato ${FID(f)}</a>` : ''}</span>` : ''}</div>`).join('')}</div>`;
  }

  /* ---------- 3 · Requisitos ---------- */
  const CAPS45 = [
    [4, 'Contexto de la organización', ['4.1 Comprensión de la organización y su contexto', '4.2 Necesidades y expectativas de los trabajadores y otras partes interesadas', '4.3 Alcance del sistema', '4.4 Sistema de gestión de la SST']],
    [5, 'Liderazgo y participación', ['5.1 Liderazgo y compromiso', '5.2 Política de la SST', '5.3 Roles, responsabilidades y autoridades', '5.4 Consulta y participación de los trabajadores']],
    [6, 'Planificación', ['6.1.2 Identificación de peligros y evaluación de riesgos y oportunidades', '6.1.3 Requisitos legales y otros requisitos', '6.1.4 Planificación de acciones', '6.2 Objetivos de la SST y planificación para lograrlos']],
    [7, 'Apoyo', ['7.1 Recursos', '7.2 Competencia', '7.3 Toma de conciencia', '7.4 Comunicación', '7.5 Información documentada']],
    [8, 'Operación', ['8.1.1 Planificación y control operacional', '8.1.2 Eliminar peligros y reducir riesgos', '8.1.3 Gestión del cambio', '8.1.4 Compras y contratistas', '8.2 Preparación y respuesta ante emergencias']],
    [9, 'Evaluación del desempeño', ['9.1 Seguimiento, medición, análisis y evaluación', '9.1.2 Evaluación del cumplimiento', '9.2 Auditoría interna', '9.3 Revisión por la dirección']],
    [10, 'Mejora', ['10.1 Generalidades', '10.2 Incidentes, no conformidades y acción correctiva', '10.3 Mejora continua']]
  ];
  const CAPS = () => V9() === '45001' ? CAPS45 : V9() === '9001' ? NQ.CAPS : CAPS45.map(([c, t, cl]) => { const q = NQ.CAPS.find(x => x[0] === c); return [c, t === q[1] ? t : `${t} · ${q[1]}`, [...cl.map(x => 'ISO 45001 · ' + x), ...q[2].map(x => 'ISO 9001 · ' + x)]]; });
  const ITEMS = () => R().FASES.flatMap(f => f.items.map(it => ({ ...it, f })));
  const capOf = it => parseInt(it.iso, 10);
  const nIt = (it, P) => it.p.filter((_, k) => P[kOf(it, k)]).length;
  let openCap = null, openItem = null;
  function itemCard(it, P) {
    const n = nIt(it, P), tot = it.p.length, fm = FMT_DE[it.id];
    return `<details class="pn-it${n === tot ? ' ok' : ''}" data-it="${it.id}"${openItem === it.id ? ' open' : ''} style="--c:${it.f.c}"><summary><span class="pn-id">${it.id}</span><span class="pn-it-t"><b>${esc(it.t)}</b><small>${NQ.tagHtml(it.tag)} ${it.f.k} · ${it.f.n} · ISO ${esc(it.iso)}${it.dec ? ` · Dec. 1072 art. ${esc(it.dec)}` : ''}</small></span><span class="pn-n">${n}/${tot}</span></summary>
      <ol>${it.p.map((p, k) => `<li><label><input type="checkbox" data-k="${kOf(it, k)}"${P[kOf(it, k)] ? ' checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ol>
      <p class="pn-ev"><b>Evidencia:</b> ${esc(it.ev)}</p>
      <p class="pn-acts"><button data-say="${it.id}">🔊 Escuchar los pasos</button>${fm ? `<a href="#documentos" data-fmt="${fm}">Formato ${FID(fm)}</a>` : ''}</p></details>`;
  }
  function reqHtml() {
    const P = pasos(), its = ITEMS();
    const sc = sectorDe();
    return `${!T45() ? '' : sc && sc.nm.length ? `<div class="pn-box pn-hl"><h3>🧭 Normas de tu sector: ${esc(sc.n)}</h3><ul class="pn-cl">${sc.nm.map(([n, d]) => `<li><b>${esc(n)}</b> · ${esc(d)}</li>`).join('')}</ul></div>` : `<p class="pn-help">💡 Elige el sector de tu empresa en <a href="#empresa">Empresa</a> para ver aquí las normas propias de tu sector.</p>`}<p class="pn-help">${V9() === '45001' ? 'La ISO 45001 tiene' : V9() === '9001' ? 'La ISO 9001:2026 tiene' : 'La ISO 45001 y la ISO 9001 comparten'} 7 capítulos que se cumplen (del 4 al 10). Toca uno para ver qué pide y los pasos para lograrlo.${V9() === 'int' ? ' Lo marcado <b>Integrado</b> se hace una sola vez para las dos normas.' : ''} El marco normativo está en <a href="#ruta">la Ruta</a>.</p>
      <div class="pn-list">${CAPS().map(([c, t, cl]) => {
        const mine = its.filter(it => capOf(it) === c), tot = mine.reduce((s, it) => s + it.p.length, 0), d = mine.reduce((s, it) => s + nIt(it, P), 0);
        return `<details class="pn-cap"${openCap === c ? ' open' : ''} data-cap="${c}"><summary><span class="pn-cn">${c}</span><span class="pn-it-t"><b>${t}</b><small>${tot ? Math.round(d / tot * 100) : 0}% de los pasos hechos</small></span><span class="pn-ch">›</span></summary>
          <ul class="pn-cl">${cl.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${mine.map(it => itemCard(it, P)).join('')}</details>`;
      }).join('')}</div>`;
  }

  /* ---------- 4 · Documentos ---------- */
  const E = () => D.empresa, hoy = () => new Date().toLocaleDateString('es-CO');
  const C = x => x ? esc(x) : '<span class="cmp">[COMPLETAR]</span>';
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const fechaDMA = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
  /* El logo, el nombre del formato, el código y la fecha van en el encabezado de cada página (Word y Excel); aquí solo el título y los datos */
  const head = t => `<h1>${esc(t)}</h1><p><b>Empresa:</b> ${C(E().nombre)} · <b>NIT:</b> ${C(E().nit)} · <b>Fecha:</b> ${hoy()} · <b>Versión:</b> 1</p>`;
  /* Encabezado para el .doc sencillo (sin el PC): igual al de muestra, en una tabla */
  const encHtml = f => `<div class="enc"><table class="enc-t"><tr><td class="enc-l">${E().logo ? `<img src="${E().logo}" height="56" alt="Logo">` : `<b>${esc(E().comercial || E().nombre || '')}</b>`}</td><td class="enc-c"><b>Nombre del formato:</b><br>${esc(f.t)}</td><td class="enc-r"><b>Código:</b> ${FID(f.id)}<br><b>Fecha:</b> ${fechaDMA()}<br><b>Norma:</b> ${normaFmt(f)}</td></tr></table></div>`;
  const pieHtml = () => `<div class="pie">${esc(E().comercial || E().nombre || '')}${E().nit ? ' · NIT ' + esc(E().nit) : ''}${E().eslogan ? ' · <i>' + esc(E().eslogan) + '</i>' : ''}</div>`;
  const firma = (...q) => `<table class="fr"><tr>${q.map(x => `<td>______________________<br>${x}</td>`).join('')}</tr></table>`;
  const FMTS45 = [
    { id: 'F01', t: 'Información de la empresa', k: 'doc', it: 'P1', g: () => head('F-01 Información de la empresa') + `<table>${CAMPOS.map(([k, l]) => `<tr><th>${l}</th><td>${C(E()[k]).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>${(() => { const e = estandares(); return e ? `<p><b>Estándares mínimos aplicables:</b> ${e.n} (Res. 0312 de 2019, ${e.cap}).</p>` : ''; })()}` },
    { id: 'F02', get t() { return V9() === 'int' ? 'Política integrada de calidad y SST' : 'Política de seguridad y salud en el trabajo'; }, k: 'doc', it: 'P4', g: () => V9() === 'int' ? head('F-02 Política integrada de calidad y seguridad y salud en el trabajo') + `<p>${C(E().nombre)}, dedicada a ${C((E().actividad || "").replace(/^./, c => c.toLowerCase()))}, se compromete a entregar productos y servicios que cumplan los requisitos de sus clientes y a cuidar la seguridad y la salud de sus trabajadores, contratistas y visitantes en todas sus sedes. Para ello:</p><ol><li>Conoce y cumple los requisitos de sus clientes y busca aumentar su satisfacción.</li><li>Identifica los peligros, evalúa y valora los riesgos y establece los controles necesarios.</li><li>Gestiona los riesgos y aprovecha las oportunidades de sus procesos.</li><li>Cumple la normatividad vigente en riesgos laborales, los requisitos legales de sus productos y servicios y los demás que suscriba.</li><li>Promueve la consulta y participación de los trabajadores y del COPASST o vigía, la cultura de la calidad y el comportamiento ético.</li><li>Asigna los recursos humanos, técnicos y financieros necesarios.</li><li>Mejora de forma continua el sistema integrado de gestión de la calidad y de la SST.</li></ol><p>Esta política se revisa al menos una vez al año, se publica en lugar visible, se comunica a todos y está disponible para las partes interesadas (ISO 9001:2026, 5.2 · ISO 45001:2018, 5.2 · Decreto 1072 de 2015, art. 2.2.4.6.5).</p>` + firma(`${C(E().representante)}<br>Representante legal`) : head('F-02 Política de seguridad y salud en el trabajo') + `<p>${C(E().nombre)}, dedicada a ${C((E().actividad || "").replace(/^./, c => c.toLowerCase()))}, se compromete con la seguridad y la salud de sus trabajadores, contratistas y visitantes en todas sus sedes, y para ello:</p><ol><li>Identifica los peligros, evalúa y valora los riesgos y establece los controles necesarios.</li><li>Protege la seguridad y la salud de todos los trabajadores mediante la mejora continua del SG-SST.</li><li>Cumple la normatividad nacional vigente en riesgos laborales y los demás requisitos que suscriba.</li><li>Promueve la consulta y la participación de los trabajadores y del COPASST o vigía.</li><li>Asigna los recursos humanos, técnicos y financieros necesarios.</li></ol><p>Esta política se revisa al menos una vez al año, se publica en lugar visible y se comunica a todos.</p>` + firma(`${C(E().representante)}<br>Representante legal`) },
    { id: 'F03', t: 'Objetivos y plan de trabajo anual', k: 'csv', it: 'P9', g: () => [['Fase', 'Ítem', 'Actividad', 'Responsable', 'Fecha', 'Recursos', 'Estado'], ...ITEMS().flatMap(it => it.p.map((p, k) => [it.f.n, `${it.id} ${it.t}`, p, '', '', '', pasos()[kOf(it, k)] ? 'Hecho' : 'Pendiente']))] },
    { id: 'F04', t: 'Matriz de requisitos legales', k: 'csv', it: 'P8', g: () => [['Norma', 'Tema', 'Qué exige', 'Cómo se cumple', 'Responsable', 'Estado', 'Última revisión'], ...(sectorDe() ? sectorDe().nm.map(([n, d]) => [n, 'Sector: ' + sectorDe().n, d, '', '', '', '']) : []), ...R().LEGAL.map(l => [l.n, l.g, l.d, '', '', '', ''])] },
    { id: 'F05', t: 'Matriz de peligros y valoración de riesgos (GTC 45)', k: 'csv', it: 'P7', g: () => [['Proceso', 'Zona o lugar', 'Actividad', 'Tarea', 'Rutinaria (Sí/No)', 'Peligro: descripción', 'Peligro: clasificación', 'Efectos posibles', 'Controles existentes: fuente', 'Medio', 'Individuo', 'Nivel de deficiencia', 'Nivel de exposición', 'Nivel de probabilidad', 'Nivel de consecuencia', 'Nivel de riesgo', 'Aceptabilidad', 'Nº expuestos', 'Peor consecuencia', 'Requisito legal', 'Eliminación', 'Sustitución', 'Controles de ingeniería', 'Controles administrativos', 'EPP'], ...(sectorDe() && sectorDe().pg.length ? sectorDe().pg.map(([pg, cl]) => [lines(E().procesos)[0] || '[COMPLETAR]', '', '', '', '', pg, cl, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']) : []), ...(lines(E().procesos).length ? lines(E().procesos) : ['[COMPLETAR]']).map(p => [p, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''])] },
    { id: 'F06', t: 'Perfil sociodemográfico y condiciones de salud', k: 'csv', it: 'H8', g: () => [['Nombre', 'Documento', 'Cargo', 'Edad', 'Sexo', 'Escolaridad', 'Estado civil', 'Antigüedad', 'Tipo de contrato', 'EPS', 'AFP', 'Fecha examen de ingreso', 'Fecha examen periódico', 'Concepto médico', 'Restricciones']] },
    { id: 'F07', t: 'Acta de conformación del COPASST', k: 'doc', it: 'P6', g: () => head('F-07 Acta de conformación del COPASST') + `<p>En ${C(E().ciudad)}, el día ${hoy()}, se reunieron los representantes del empleador y los trabajadores elegidos por votación para conformar el Comité Paritario de Seguridad y Salud en el Trabajo (Resolución 2013 de 1986), por un período de dos años.</p><table><tr><th>Representantes del empleador</th><th>Representantes de los trabajadores</th></tr><tr><td>Principal: [COMPLETAR]<br>Suplente: [COMPLETAR]</td><td>Principal: [COMPLETAR]<br>Suplente: [COMPLETAR]</td></tr></table><p>Presidente (designado por el empleador): [COMPLETAR]. Secretario (elegido por el comité): [COMPLETAR]. Reuniones: una vez al mes.</p>` + firma('Presidente', 'Secretario') },
    { id: 'F08', t: 'Plan de prevención, preparación y respuesta ante emergencias', k: 'doc', it: 'H7', g: () => head('F-08 Plan de emergencias') + `<h2>1. Información general</h2><p>Sedes: ${C(lines(E().sedes).join(', '))}. Trabajadores: ${C(E().trabajadores)}.</p><h2>2. Análisis de amenazas y vulnerabilidad</h2><p>Naturales, tecnológicas y sociales de cada sede: [COMPLETAR]</p><h2>3. Brigada de emergencias</h2><p>Integrantes, funciones y dotación: [COMPLETAR]</p><h2>4. Procedimientos operativos</h2><p>Evacuación, incendio, sismo, primeros auxilios, derrames: [COMPLETAR]</p><h2>5. Rutas y punto de encuentro</h2><p>[COMPLETAR]</p><h2>6. Contactos de emergencia</h2><p>Línea de emergencias 123 · ARL ${C(E().arl)}: [COMPLETAR]</p><h2>7. Simulacros</h2><p>Al menos uno al año, con acta y lecciones aprendidas.</p>` },
    { id: 'F09', t: 'Formato de inspección de seguridad', k: 'csv', it: 'H4', g: () => [['Fecha', 'Área', 'Elemento inspeccionado', 'Cumple (Sí/No)', 'Hallazgo', 'Acción', 'Responsable', 'Fecha de cierre'], ...['Orden y aseo', 'Extintores', 'Botiquín', 'Señalización', 'Rutas de evacuación', 'Instalaciones eléctricas', 'Herramientas', 'EPP en uso'].map(x => ['', '', x, '', '', '', '', ''])] },
    { id: 'F10', t: 'Reporte e investigación de incidentes y accidentes', k: 'doc', it: 'H9', g: () => head('F-10 Reporte e investigación de incidentes y accidentes') + `<p>Resolución 1401 de 2007. Investigar dentro de los 15 días siguientes. Reportar el accidente a la ARL y la EPS dentro de los 2 días hábiles.</p><table>${['Fecha y hora', 'Lugar', 'Trabajador afectado', 'Cargo', 'Tipo de evento', 'Descripción de lo ocurrido', 'Lesión y parte del cuerpo', 'Testigos', 'Equipo investigador (jefe, COPASST, responsable SST)', 'Causas inmediatas', 'Causas básicas (5 porqués)', 'Acciones correctivas, responsable y fecha', 'Verificación de eficacia'].map(x => `<tr><th>${x}</th><td>[COMPLETAR]</td></tr>`).join('')}</table>` + firma('Investigador', 'COPASST') },
    { id: 'F11', t: 'Registro de entrega de EPP', k: 'csv', it: 'H4', g: () => [['Fecha', 'Trabajador', 'Documento', 'Cargo', 'Elemento entregado', 'Cantidad', 'Capacitación en uso (Sí/No)', 'Firma']] },
    { id: 'F12', t: 'Programa de capacitación', k: 'csv', it: 'H1', g: () => [['Tema', 'Dirigido a', 'Peligro que atiende', 'Mes', 'Duración', 'Responsable', 'Asistentes', 'Evaluación'], ['Inducción en SST', 'Todos los trabajadores nuevos', 'General', '', '', '', '', ''], ['Uso de EPP', 'Operativos', '', '', '', '', '', ''], ['Plan de emergencias', 'Todos', 'Emergencias', '', '', '', '', '']] },
    { id: 'F13', t: 'Autoevaluación de estándares mínimos', k: 'csv', it: 'V5', g: () => [['Elemento', 'Respuesta del diagnóstico', 'Valor'], ...DIAG45.map(([k, t]) => [t, D.diag[k] || 'sin responder', VAL[D.diag[k]] ?? '']), ['Resultado', '', pDiag() + '%']] },
    { id: 'F14', n: 'all', it9: 'Q21', t: 'Acta de revisión por la dirección', k: 'doc', it: 'V4', g: () => { const v = V9(), sst = ['Cumplimiento del plan de trabajo', 'Resultado de indicadores de SST', 'Accidentes, incidentes y enfermedades', 'Cumplimiento legal en SST'], cal = ['Satisfacción del cliente y retroalimentación', 'Cumplimiento de los objetivos de la calidad', 'Desempeño de los procesos y conformidad de productos y servicios', 'Desempeño de los proveedores', 'Riesgos y oportunidades y eficacia de las acciones'], com = ['Resultado de la auditoría interna', 'No conformidades y acciones correctivas', 'Cambios en el contexto', 'Recursos', 'Oportunidades de mejora', 'Decisiones y cambios para el próximo año'];
      const L = v === '45001' ? [...sst, ...com] : v === '9001' ? [...cal, ...com] : [...sst, ...cal, ...com];
      return head(`F-14 Acta de revisión por la dirección${v === 'int' ? ' (sistema integrado)' : ''}`) + `<p>${v === '9001' ? 'Revisión del sistema de gestión de la calidad (ISO 9001:2026, 9.3), a intervalos planificados.' : v === 'int' ? 'Revisión anual del sistema integrado: ISO 9001:2026, 9.3 · ISO 45001:2018, 9.3 · Decreto 1072 de 2015, art. 2.2.4.6.31.' : 'Revisión anual del SG-SST (Decreto 1072 de 2015, art. 2.2.4.6.31).'}</p><table>${L.map(x => `<tr><th>${x}</th><td>[COMPLETAR]</td></tr>`).join('')}</table>` + firma(`${C(E().representante)}<br>Representante legal`, `${C(E().responsable)}<br>${v === '9001' ? 'Responsable de calidad' : v === 'int' ? 'Responsable del sistema integrado' : 'Responsable SST'}`); } },
    { id: 'F15', t: 'Alcance del SG-SST', k: 'doc', it: 'P2', g: () => head('F-15 Alcance del Sistema de Gestión de SST') + `<p>El SG-SST de ${C(E().nombre)} aplica a todos los trabajadores directos, contratistas, subcontratistas, aprendices y visitantes, en todas sus sedes y procesos.</p><table><tr><th>Actividad económica</th><td>${C(E().actividad)}</td></tr><tr><th>Sedes incluidas</th><td>${C(lines(E().sedes).join(', '))}</td></tr><tr><th>Procesos incluidos</th><td>[COMPLETAR]</td></tr><tr><th>Número de trabajadores</th><td>${C(E().trabajadores)}</td></tr><tr><th>Exclusiones justificadas</th><td>Ninguna / [COMPLETAR]</td></tr><tr><th>Cuestiones internas y externas consideradas (ISO 4.1)</th><td>[COMPLETAR]</td></tr><tr><th>Partes interesadas y sus necesidades (ISO 4.2)</th><td>Trabajadores, ARL, EPS, Ministerio del Trabajo, clientes, contratistas: [COMPLETAR]</td></tr></table>` + firma(`${C(E().representante)}<br>Representante legal`) },
    { id: 'F16', t: 'Acta de compromiso de la gerencia y presupuesto SST', k: 'doc', it: 'P3', g: () => head('F-16 Acta de compromiso de la gerencia y asignación de recursos') + `<p>La gerencia de ${C(E().nombre)} asume la responsabilidad del SG-SST (Decreto 1072, art. 2.2.4.6.8) y asigna los siguientes recursos para el año ${new Date().getFullYear() + (new Date().getMonth() > 9 ? 1 : 0)}:</p><table><tr><th>Rubro</th><th>Valor</th></tr>${['Exámenes médicos ocupacionales', 'Elementos de protección personal', 'Capacitación', 'Brigada y equipos de emergencia', 'Mediciones y estudios', 'Señalización', 'Asesoría o personal SST', 'Otros'].map(x => `<tr><td>${x}</td><td>$ [COMPLETAR]</td></tr>`).join('')}<tr><th>Total</th><th>$ [COMPLETAR]</th></tr></table><p>Responsable del SG-SST designado: ${C(E().responsable)}.</p>` + firma(`${C(E().representante)}<br>Representante legal`, `${C(E().responsable)}<br>Responsable del SG-SST`) },
    { id: 'F17', t: 'Matriz de roles, responsabilidades y rendición de cuentas', k: 'csv', it: 'P5', g: () => [['Cargo o rol', 'Responsabilidades en SST', 'Autoridad', 'Cómo rinde cuentas', 'Frecuencia'], ['Gerencia', 'Política, recursos, revisión por la dirección', 'Aprobar y asignar recursos', 'Informe anual', 'Anual'], ['Responsable del SG-SST', 'Diseñar, implementar y hacer seguimiento al sistema', 'Coordinar el plan de trabajo', 'Informe de gestión', 'Semestral'], ['Jefes y supervisores', 'Controlar riesgos de su área, inspecciones, reportes', 'Detener trabajos inseguros', 'Reporte de inspecciones', 'Mensual'], ['Trabajadores', 'Cumplir normas, usar EPP, reportar peligros', 'Negarse a trabajos inseguros', 'Autoevaluación', 'Anual'], ['COPASST', 'Vigilar el sistema, investigar accidentes, inspeccionar', 'Proponer medidas', 'Actas', 'Mensual'], ['Brigada de emergencias', 'Responder ante emergencias', 'Coordinar evacuación', 'Informe de simulacro', 'Anual'], ['Contratistas', 'Cumplir requisitos SST de la empresa', '—', 'Evaluación de desempeño', 'Por contrato']] },
    { id: 'F18', t: 'Matriz de comunicaciones internas y externas', k: 'csv', it: 'H2', g: () => [['Qué se comunica', 'A quién', 'Quién comunica', 'Cómo (medio)', 'Cuándo', 'Evidencia'], ['Política y objetivos de SST', 'Todos los trabajadores', 'Gerencia', 'Cartelera, inducción', 'Al ingreso y cada año', 'Registro de asistencia'], ['Peligros y controles del puesto', 'Trabajadores del área', 'Jefe inmediato', 'Charla de 5 minutos', 'Diario', 'Registro de charla'], ['Resultados de indicadores', 'Gerencia y COPASST', 'Responsable SST', 'Reunión', 'Mensual', 'Acta'], ['Reporte de accidentes', 'ARL y EPS', 'Responsable SST', 'FURAT', 'Dentro de 2 días hábiles', 'Radicado'], ['Requisitos SST', 'Contratistas', 'Compras', 'Correo y reunión', 'Antes de iniciar', 'Acta de inicio'], ['Quejas y sugerencias en SST', 'Responsable SST', 'Trabajadores', 'Buzón o app', 'Permanente', 'Registro']] },
    { id: 'F19', n: 'all', it9: 'Q12', t: 'Listado maestro de documentos y registros', k: 'csv', it: 'H3', g: () => [['Código', 'Nombre del documento', 'Tipo (documento/registro)', 'Versión', 'Fecha de aprobación', 'Responsable', 'Ubicación', 'Tiempo de conservación'], ...FMV().map(f => [FID(f.id), f.t, f.k === 'doc' ? 'Documento' : 'Registro', '1', '', '', 'Digital', '20 años'])] },
    { id: 'F20', t: 'Gestión del cambio', k: 'csv', it: 'H5', g: () => [['Fecha', 'Cambio propuesto (proceso, equipo, sede, norma, personal)', 'Área', 'Peligros nuevos o modificados', 'Riesgo', 'Controles necesarios', 'Requisito legal', 'Comunicación y capacitación', 'Responsable', 'Aprobado por', 'Fecha de implementación', 'Verificación']] },
    { id: 'F21', t: 'Evaluación de contratistas y proveedores en SST', k: 'csv', it: 'H6', g: () => [['Contratista', 'NIT', 'Servicio', 'Afiliación a seguridad social', 'SG-SST implementado', 'Certificados de competencia (alturas, etc.)', 'EPP adecuados', 'Accidentes reportados', 'Cumplimiento de normas', 'Calificación (1-5)', 'Observaciones', 'Fecha']] },
    { id: 'F22', n: 'all', it9: 'Q19', t: 'Fichas técnicas de indicadores', k: 'csv', it: 'V1', g: () => { const sst = [['Frecuencia de accidentalidad', 'Resultado', '(Nº accidentes del mes / Nº trabajadores) × 100', '', 'Mensual', 'FURAT', '', ''], ['Severidad de accidentalidad', 'Resultado', '(Días de incapacidad + días cargados / Nº trabajadores) × 100', '', 'Mensual', 'Incapacidades', '', ''], ['Proporción de accidentes mortales', 'Resultado', '(Nº mortales del año / Nº accidentes del año) × 100', '0', 'Anual', 'FURAT', '', ''], ['Prevalencia de enfermedad laboral', 'Resultado', '(Casos de EL / promedio de trabajadores) × 100.000', '', 'Anual', 'Calificaciones', '', ''], ['Incidencia de enfermedad laboral', 'Resultado', '(Casos nuevos / promedio de trabajadores) × 100.000', '', 'Anual', 'Calificaciones', '', ''], ['Ausentismo por causa médica', 'Resultado', '(Días de ausencia / días de trabajo programados) × 100', '', 'Mensual', 'Nómina', '', ''], ['Cumplimiento del plan de trabajo', 'Proceso', '(Actividades ejecutadas / programadas) × 100', '90%', 'Mensual', 'Plan de trabajo', '', ''], ['Cobertura de capacitación', 'Proceso', '(Trabajadores capacitados / programados) × 100', '90%', 'Trimestral', 'Asistencias', '', ''], ['Política y objetivos firmados', 'Estructura', 'Sí / No', 'Sí', 'Anual', 'F-02 · F-03', '', '']], cal = [['Satisfacción del cliente', 'Resultado', '(Clientes satisfechos / clientes encuestados) × 100', '90%', 'Trimestral', 'Encuestas (Q-09)', '', ''], ['Entregas a tiempo', 'Proceso', '(Pedidos entregados a tiempo / pedidos totales) × 100', '95%', 'Mensual', 'Pedidos', '', ''], ['Quejas y reclamos', 'Resultado', 'Nº de quejas del mes', '', 'Mensual', 'Q-11', '', ''], ['Producto o servicio no conforme', 'Proceso', '(Salidas no conformes / salidas totales) × 100', '', 'Mensual', 'Q-10', '', ''], ['Desempeño de proveedores', 'Proceso', '(Proveedores aprobados / evaluados) × 100', '90%', 'Semestral', 'Q-07', '', ''], ['Eficacia de acciones correctivas', 'Proceso', '(Acciones eficaces / acciones cerradas) × 100', '90%', 'Trimestral', 'F-24', '', '']], v = V9();
      return [['Indicador', 'Tipo', 'Fórmula', 'Meta', 'Frecuencia', 'Fuente', 'Responsable', 'Resultado'], ...(v === '45001' ? sst : v === '9001' ? cal : [...sst, ...cal])]; } },
    { id: 'F23', n: 'all', it9: 'Q20', t: 'Programa e informe de auditoría interna', k: 'doc', it: 'V3', g: () => { const v = V9(), nm = v === '9001' ? 'del sistema de gestión de la calidad' : v === 'int' ? 'del sistema integrado (calidad y SST)' : 'del SG-SST';
      return head(`F-23 Programa e informe de auditoría interna ${nm}`) + `<p>${v === '9001' ? 'ISO 9001:2026, 9.2 · guía ISO 19011. A intervalos planificados (lo usual es una vez al año), cubriendo todos los procesos.' : v === 'int' ? 'ISO 9001:2026, 9.2 · ISO 45001:2018, 9.2 · Decreto 1072, arts. 2.2.4.6.29 y 2.2.4.6.30 · guía ISO 19011. Al menos una vez al año, con participación del COPASST.' : 'Decreto 1072, arts. 2.2.4.6.29 y 2.2.4.6.30 · ISO 45001, 9.2. Al menos una vez al año, con participación del COPASST.'}</p><h2>1. Programa</h2><table><tr><th>Objetivo</th><td>Verificar el cumplimiento ${nm}</td></tr><tr><th>Alcance</th><td>[COMPLETAR]</td></tr><tr><th>Criterios</th><td>${v === '9001' ? 'ISO 9001:2026 y requisitos del cliente' : v === 'int' ? 'ISO 9001:2026, ISO 45001:2018, Decreto 1072 de 2015, Resolución 0312 de 2019 y requisitos del cliente' : 'ISO 45001:2018, Decreto 1072 de 2015, Resolución 0312 de 2019'}</td></tr><tr><th>Auditor(es) y su independencia</th><td>[COMPLETAR]</td></tr><tr><th>Fecha</th><td>[COMPLETAR]</td></tr></table><h2>2. Hallazgos</h2><table><tr><th>Requisito</th><th>Hallazgo</th><th>Tipo (conformidad / no conformidad / observación)</th><th>Evidencia</th></tr>${['4 Contexto', '5 Liderazgo', '6 Planificación', '7 Apoyo', '8 Operación', '9 Evaluación', '10 Mejora'].map(x => `<tr><td>${x}</td><td>[COMPLETAR]</td><td></td><td></td></tr>`).join('')}</table><h2>3. Conclusiones y acciones</h2><p>[COMPLETAR]</p>` + firma('Auditor', `${C(E().responsable)}<br>Responsable ${v === '9001' ? 'de calidad' : v === 'int' ? 'del sistema integrado' : 'del SG-SST'}`); } },
    { id: 'F24', n: 'all', it9: 'Q22', t: 'Registro de acciones correctivas y preventivas', k: 'csv', it: 'A1', g: () => [['Nº', 'Fecha', V9() === '9001' ? 'Origen (auditoría, queja de cliente, producto no conforme, indicador, proveedor)' : V9() === 'int' ? 'Origen (auditoría, inspección, accidente, queja de cliente, producto no conforme, indicador, reporte)' : 'Origen (auditoría, inspección, accidente, indicador, reporte)', 'No conformidad o hallazgo', 'Corrección inmediata', 'Causa raíz (5 porqués)', 'Acción correctiva', 'Responsable', 'Fecha límite', 'Verificación de eficacia', 'Estado']] },
    { id: 'F25', t: 'Plan de mejoramiento por estándares mínimos', k: 'csv', it: 'A2', g: () => [['Estándar no cumplido', 'Actividad de mejora', 'Responsable', 'Recursos', 'Fecha de inicio', 'Fecha final', 'Avance (%)', 'Seguimiento'], ...DIAG45.filter(([k]) => D.diag[k] !== 'si').map(([k, t]) => [t, '', '', '', '', '', '0', ''])] },
    { id: 'F26', n: 'all', it9: 'Q23', t: 'Registro de mejoras', k: 'csv', it: 'A3', g: () => [['Fecha', 'Idea de mejora', V9() === '9001' ? 'Propuesta por (trabajador, cliente, gerencia)' : V9() === 'int' ? 'Propuesta por (trabajador, cliente, COPASST, gerencia)' : 'Propuesta por (trabajador, COPASST, gerencia)', 'Beneficio esperado', 'Aprobada (Sí/No)', 'Responsable', 'Fecha de implementación', 'Resultado obtenido']] },
    { id: 'F27', t: 'Permiso de trabajo de alto riesgo', k: 'doc', it: 'H4', g: () => head('F-27 Permiso de trabajo de alto riesgo') + `<table>${['Tipo de trabajo (alturas · espacio confinado · en caliente · eléctrico)', 'Lugar', 'Fecha y hora de inicio y fin', 'Descripción de la tarea', 'Trabajadores autorizados y certificados', 'Peligros identificados', 'Controles y aislamientos', 'EPP y equipos de protección contra caídas', 'Plan de rescate', 'Verificación del área antes de iniciar', 'Cierre del permiso'].map(x => `<tr><th>${x}</th><td>[COMPLETAR]</td></tr>`).join('')}</table>` + firma('Trabajador ejecutante', 'Coordinador de trabajo en alturas', 'Emisor del permiso') },
    { id: 'F28', t: 'Registro de asistencia a charlas y capacitaciones', k: 'csv', it: 'H1', g: () => [['Fecha', 'Tema', 'Tipo (charla 5 min · capacitación · inducción)', 'Facilitador', 'Duración', 'Nombre del asistente', 'Documento', 'Cargo', 'Firma'], ...D.asist.flatMap(a => a.p.map((x, j) => [a.fecha, a.tema, a.tipo, a.fac, a.dur, x[0] || '', x[1] || '', x[2] || '', a.fi && a.fi[j] ? `Firmado electrónicamente ${fechaHora(a.fi[j].ts)} · código ${a.fi[j].cod}` : '']))] },
    { id: 'F29', t: 'Acta de reunión de comité (COPASST o Convivencia)', k: 'doc', it: 'P6', g: () => head('F-29 Acta de reunión de comité') + `<table>${['Comité (COPASST / Convivencia Laboral)', 'Acta Nº', 'Fecha, hora y lugar', 'Asistentes', 'Orden del día', 'Seguimiento a compromisos anteriores', 'Temas tratados (inspecciones, accidentes, quejas)', 'Compromisos (qué, quién, cuándo)', 'Próxima reunión'].map(x => `<tr><th>${x}</th><td>[COMPLETAR]</td></tr>`).join('')}</table>` + firma('Presidente del comité', 'Secretario del comité') }
  ];
  /* Formatos de la ISO 9001 (Q-01 a Q-14). sh = formato de la 45001 que lo reemplaza en el integrado */
  const procs = () => lines(E().procesos);
  const FMTS9 = [
    { id: 'Q01', t: 'Análisis de contexto y partes interesadas', k: 'csv', it: 'Q1', g: () => [['Sección', 'Tema', 'Descripción', 'Efecto en la calidad o expectativa', '¿Se vuelve requisito? (Sí/No)', 'Acción', 'Responsable'], ...['Clientes y mercado', 'Competencia', 'Tecnología y digitalización', 'Legal y reglamentario', 'Cambio climático', 'Personas y cultura', 'Infraestructura', 'Finanzas'].map(x => ['Contexto', x, '', '', '', '', '']), ...['Clientes', 'Proveedores', 'Trabajadores', 'Socios o accionistas', 'Autoridades', 'Comunidad'].map(x => ['Parte interesada', x, '', '', '', '', ''])] },
    { id: 'Q02', t: 'Política de la calidad', k: 'doc', it: 'Q4', sh: 'F02', g: () => head('Q-02 Política de la calidad') + `<p>${C(E().nombre)}, dedicada a ${C((E().actividad || "").replace(/^./, c => c.toLowerCase()))}, se compromete a entregar productos y servicios que cumplan los requisitos de sus clientes y los legales que apliquen. Para ello:</p><ol><li>Conoce los requisitos de sus clientes y busca aumentar su satisfacción.</li><li>Gestiona los riesgos y aprovecha las oportunidades de sus procesos.</li><li>Cuenta con personas competentes y promueve la cultura de la calidad y el comportamiento ético.</li><li>Fija objetivos de la calidad medibles y les hace seguimiento.</li><li>Mejora de forma continua el sistema de gestión de la calidad.</li></ol><p>Esta política es coherente con el contexto y la dirección estratégica de la empresa, se comunica a todos y está disponible para las partes interesadas (ISO 9001:2026, 5.2).</p>` + firma(`${C(E().representante)}<br>Representante legal`) },
    { id: 'Q03', t: 'Objetivos de la calidad', k: 'csv', it: 'Q7', g: () => [['Objetivo', 'Indicador', 'Meta', 'Frecuencia', 'Qué se hará', 'Recursos', 'Responsable', 'Fecha', 'Resultado'], ['Aumentar la satisfacción del cliente', 'Satisfacción del cliente', '90%', 'Trimestral', '', '', '', '', ''], ['Cumplir las entregas a tiempo', 'Entregas a tiempo', '95%', 'Mensual', '', '', '', '', ''], ['Reducir las quejas y reclamos', 'Nº de quejas', '', 'Mensual', '', '', '', '', ''], ['Contar con proveedores confiables', 'Proveedores aprobados', '90%', 'Semestral', '', '', '', '', '']] },
    { id: 'Q04', t: 'Mapa y caracterización de procesos', k: 'csv', it: 'Q2', g: () => [['Proceso', 'Tipo (estratégico / misional / apoyo)', 'Objetivo', 'Responsable', 'Proveedores', 'Entradas', 'Actividades (PHVA)', 'Salidas', 'Clientes', 'Recursos', 'Riesgos', 'Indicadores'], ['Direccionamiento estratégico', 'Estratégico', '', '', '', '', '', '', '', '', '', ''], ...(procs().length ? procs() : ['[COMPLETAR: proceso principal]']).map(x => [x, 'Misional', '', '', '', '', '', '', '', '', '', '']), ...['Compras y proveedores', 'Talento humano', 'Gestión de la calidad'].map(x => [x, 'Apoyo', '', '', '', '', '', '', '', '', '', ''])] },
    { id: 'Q05', t: 'Matriz de riesgos y oportunidades', k: 'csv', it: 'Q6', g: () => [['Proceso', 'Tipo (riesgo / oportunidad)', 'Descripción', 'Causa o fuente', 'Probabilidad (1-5)', 'Impacto (1-5)', 'Nivel (P × I)', 'Acción', 'Responsable', 'Fecha', 'Resultado medible', 'Eficacia (Sí/No)'], ...(procs().length ? procs() : ['']).flatMap(x => [[x, 'Riesgo', '', '', '', '', '', '', '', '', '', ''], [x, 'Oportunidad', '', '', '', '', '', '', '', '', '', '']])] },
    { id: 'Q06', t: 'Revisión de requisitos del cliente', k: 'csv', it: 'Q13', g: () => [['Fecha', 'Cliente', 'Pedido, cotización o contrato', 'Producto o servicio', 'Requisitos del cliente', 'Requisitos legales', '¿Podemos cumplir? (Sí/No)', 'Cambios acordados', 'Revisó', 'Aprobó']] },
    { id: 'Q07', t: 'Evaluación y reevaluación de proveedores', k: 'csv', it: 'Q15', g: () => [['Proveedor', 'NIT', 'Producto o servicio', 'Calidad (1-5)', 'Entrega a tiempo (1-5)', 'Precio (1-5)', 'Respuesta a reclamos (1-5)', 'Puntaje total', 'Resultado (aprobado / condicionado / no aprobado)', 'Fecha de evaluación', 'Próxima reevaluación']] },
    { id: 'Q08', t: 'Planificación de los cambios', k: 'csv', it: 'Q8', g: () => [['Fecha', 'Cambio', 'Propósito', 'Consecuencias posibles', 'Recursos', 'Responsable', 'Fecha de implementación', 'Verificación', 'Estado']] },
    { id: 'Q09', t: 'Encuesta de satisfacción del cliente', k: 'doc', it: 'Q18', g: () => head('Q-09 Encuesta de satisfacción del cliente') + `<p>Califique de 1 (muy insatisfecho) a 5 (muy satisfecho). Sus respuestas nos ayudan a mejorar (ISO 9001:2026, 9.1.2).</p><table><tr><th>Cliente</th><td>[COMPLETAR]</td></tr><tr><th>Fecha</th><td>[COMPLETAR]</td></tr></table><table><tr><th>Aspecto</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>${['Calidad del producto o servicio', 'Cumplimiento de los tiempos de entrega', 'Atención y amabilidad', 'Respuesta a sus solicitudes y reclamos', 'Relación calidad y precio', 'Satisfacción general'].map(x => `<tr><td>${x}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table><p><b>¿Nos recomendaría? (Sí / No)</b></p><p><b>Comentarios y sugerencias:</b> [COMPLETAR]</p>` + firma('Cliente') },
    { id: 'Q10', t: 'Control de producto o servicio no conforme', k: 'csv', it: 'Q17', g: () => [['Fecha', 'Producto o servicio', 'Lote u orden', 'Descripción de la no conformidad', 'Detectado por', 'Cantidad', 'Tratamiento (corregir, reprocesar, concesión, desechar)', 'Autorizó', '¿Requiere acción correctiva? (Sí/No)', '¿Se informó al cliente? (Sí/No)']] },
    { id: 'Q11', t: 'Registro de quejas y reclamos', k: 'csv', it: 'Q22', g: () => [['Nº', 'Fecha', 'Cliente', 'Medio (teléfono, correo, presencial, web)', 'Descripción', 'Producto o servicio', 'Responsable', 'Respuesta', 'Fecha de respuesta', '¿Procede? (Sí/No)', 'Acción correctiva', '¿Cliente satisfecho? (Sí/No)']] },
    { id: 'Q12', t: 'Mantenimiento de equipos y calibración', k: 'csv', it: 'Q9', g: () => [['Equipo o instrumento', 'Código', 'Ubicación', 'Tipo (mantenimiento / calibración / verificación)', 'Frecuencia', 'Última fecha', 'Próxima fecha', 'Proveedor o laboratorio', 'Certificado Nº', 'Estado', 'Responsable']] },
    { id: 'Q13', t: 'Matriz de competencias por cargo', k: 'csv', it: 'Q10', g: () => [['Cargo', 'Educación', 'Formación', 'Habilidades', 'Experiencia', 'Competencia en calidad', 'Persona', '¿Cumple? (Sí/No)', 'Brecha', 'Acción de formación', 'Eficacia evaluada']] },
    { id: 'Q14', t: 'Plan de diseño y desarrollo', k: 'doc', it: 'Q14', g: () => head('Q-14 Plan de diseño y desarrollo') + `<p>ISO 9001:2026, 8.3. Si la empresa no diseña productos ni servicios, déjalo escrito en el alcance como requisito que no aplica.</p><table>${['Producto o servicio a diseñar', 'Responsable y equipo', 'Etapas y fechas', 'Entradas: requisitos funcionales, legales y lecciones anteriores', 'Revisiones del diseño (fecha y resultado)', 'Verificación: ¿las salidas cumplen las entradas?', 'Validación: ¿funciona para el uso previsto?', 'Salidas del diseño (planos, fichas, especificaciones)', 'Cambios del diseño y su aprobación'].map(x => `<tr><th>${x}</th><td>[COMPLETAR]</td></tr>`).join('')}</table>` + firma('Responsable del diseño', 'Aprobó') }
  ];
  FMTS9.forEach(f => { f.n = '9001'; });
  /* En la ISO 9001 los formatos compartidos llevan su propio código Q (Q-15 a Q-20), así la ISO 9001 queda con solo formatos Q y en su carpeta */
  const Q9 = { F14: 'Q15', F19: 'Q16', F22: 'Q17', F23: 'Q18', F24: 'Q19', F26: 'Q20' };
  const FMTA = [...FMTS45, ...FMTS9, ...FMTS45.filter(f => Q9[f.id]).map(f => ({ ...f, id: Q9[f.id], n: '9001', it: f.it9, sh: f.id }))];
  /* Formatos visibles según la norma que se está viendo */
  const FMV = () => { const v = V9(); return FMTA.filter(f => v === '45001' ? f.n !== '9001' : v === '9001' ? f.n === '9001' : !f.sh); };
  const SHQ = {}; NQ.FASES.forEach(f => f.items.forEach(q => { if (q.sh) SHQ[q.id] = q.sh; }));
  const itOf = f => V9() === '9001' && f.it9 ? f.it9 : V9() === 'int' && SHQ[f.it] ? SHQ[f.it] : f.it;
  const FMT_DE = new Proxy({}, { get: (_, id) => { const f = FMV().find(x => itOf(x) === id); return f ? f.id : undefined; } });
  /* Norma a la que pertenece cada formato (sale en el encabezado de Word y Excel) */
  const normaFmt = f => { const t = fmtTag(f) || (V9() === '9001' ? 'ISO_9001' : 'ISO_45001'); return t === 'ISO_9001' ? 'ISO 9001' : t === 'INTEGRADO' ? 'Integrada 9001 · 45001' : 'ISO 45001'; };
  const fmtTag = f => f.n === '9001' ? 'ISO_9001' : f.n === 'all' ? (V9() === 'int' ? 'INTEGRADO' : '') : V9() === 'int' && f.id === 'F02' ? 'INTEGRADO' : V9() === 'int' ? 'ISO_45001' : '';
  const csvTxt = rows => '﻿' + rows.map(r => r.map(c => { const s = String(c ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
  const docTxt = f => `<html><head><meta charset="utf-8"><title>${esc(f.t)}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}h1{font-size:16pt;color:#0a3fd1}h2{font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px;text-align:left;vertical-align:top}.fr td{border:0;padding-top:40px}.enc{border-top:5px solid #0b1f5c;margin-bottom:14px}.enc-t td{border:0;vertical-align:middle;padding:8px 10px}.enc-c,.enc-r{border-left:1px solid #b8c2cc!important;color:#0b1f5c}.enc-c b{font-size:13pt}.pie{border-top:2px solid #0b1f5c;margin-top:24px;padding-top:4px;font-size:8pt;color:#405060}</style></head><body>${encHtml(f)}${f.g()}${firmasDoc(f.id)}${pieHtml()}</body></html>`;
  /* Para el Excel real: logo, nombre, eslogan y las firmas dibujadas (fila de datos, columna, imagen) */
  function xlsExtra(f) {
    const e = E(), imgs = [];
    if (f.id === 'F28') { let k = 1; D.asist.forEach(a => a.p.forEach((x, j) => { if (a.fi && a.fi[j] && a.fi[j].img) imgs.push([k, 8, a.fi[j].img]); k++; })); }
    return { logo: e.logo || '', nombre: e.comercial || e.nombre || '', eslogan: e.eslogan || '', nit: e.nit || '', imgs, codigo: FID(f.id), formato: f.t, fecha: fechaDMA(), norma: normaFmt(f) };
  }
  function fileOf(f) { return f.k === 'csv' ? { name: `${f.id}-${slug(f.t)}.csv`, type: 'text/csv;charset=utf-8', body: csvTxt(f.g()) } : { name: `${f.id}-${slug(f.t)}.doc`, type: 'application/msword', body: docTxt(f) }; }
  const slug = s => X.words(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  async function bajarReal(f) {
    try {
      const o = fileOf(f), r = await fetch('api/convertir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: FID(f.id), titulo: f.t, ext: f.k, contenido: o.body, extra: xlsExtra(f) }) });
      if (!r.ok) throw 0; const u = URL.createObjectURL(await r.blob()), a = document.createElement('a');
      a.href = u; a.download = `${FID(f.id)} ${f.t.slice(0, 40)}.${f.k === 'csv' ? 'xlsx' : 'docx'}`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      toast(`Descargando ${a.download}. Llénalo y súbelo con ⬆️`);
    } catch { SRV.ok = false; bajar(f); SRV.ok = true; }
  }
  async function subirPC(f, file) {
    if (file.size > 4e7) return toast('El archivo pesa más de 40 MB');
    toast('Subiendo al PC…');
    try {
      const q = new URLSearchParams({ empresa: E().nombre || 'Mi empresa', id: FID(f.id), titulo: f.t, cap: capFmt(f), nombre: file.name });
      const r = await fetch('api/subir?' + q, { method: 'POST', body: file }), j = await r.json(); if (!j.ok) throw new Error(j.error);
      toast('✓ Guardado en el PC: ' + j.archivo.split('/').pop());
    } catch (e) { toast('No se pudo subir: ' + e.message); }
  }
  function bajar(f) {
    if (SRV.ok) return bajarReal(f);
    const o = fileOf(f);
    try { const u = URL.createObjectURL(new Blob([o.body], { type: o.type })); const a = document.createElement('a'); a.href = u; a.download = o.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast(`Descargando ${o.name}`); }
    catch { toast('Este navegador no permite descargar aquí. Usa «Ver» y copia el contenido.'); }
  }
  let hlFmt = null;
  const CAPN = { 4: 'Contexto de la organización', 5: 'Liderazgo y participación', 6: 'Planificación', 7: 'Apoyo', 8: 'Operación', 9: 'Evaluación del desempeño', 10: 'Mejora' };
  const CAPF = { 4: 'P', 5: 'P', 6: 'P', 7: 'H', 8: 'H', 9: 'V', 10: 'A' };
  const capFmt = f => { const it = ITEMS().find(i => i.id === itOf(f)); return it ? capOf(it) : 0; };
  function srvHtml() {
    return SRV.ok ? `<div class="pn-srv"><b>🖥️ Conectado al servidor de tu computador</b><span>Crea en una sola vez todas las carpetas ${V9() === '9001' ? 'de la ISO 9001' : V9() === 'int' ? 'del sistema integrado' : 'de la ISO 45001'} (capítulos 4 a 10) con sus ${FMV().length} formatos en Word y Excel.</span><p><button class="pn-save" data-crear-todo="1">🗂️ Crear todo el sistema en el computador</button><button class="pn-ib" data-indice="1">📑 Ver índice</button>${NQ.cfg() === 'ambas' ? (T45() ? '<button class="pn-ib" data-abrir-pc="45001">🦺 Carpeta ISO 45001</button>' : '') + (T9() ? '<button class="pn-ib" data-abrir-pc="9001">📘 Carpeta ISO 9001</button>' : '') : ''}<button class="pn-ib" data-abrir-pc="1">📂 Carpeta de la empresa</button></p></div>` : '';
  }
  function docsHtml() {
    const capsDe = l => [...new Set(l.map(capFmt))].sort((a, b) => a - b);
    const bloque = lista => capsDe(lista).map(c => `<h4 class="pn-caph"><span class="pn-capb">${CAPF[c] || ''}</span>Capítulo ${c} · ${CAPN[c] || ''}</h4><div class="pn-list">${lista.filter(f => capFmt(f) === c).map(f => `<div class="pn-doc${hlFmt === f.id ? ' hl' : ''}" id="fmt-${f.id}"><span class="pn-ft ${f.k}">${f.k === 'csv' ? 'X' : 'W'}</span><span class="pn-it-t"><b>${FID(f.id)} ${esc(f.t)}</b><small>${NQ.tagHtml(fmtTag(f))} Ítem ${itOf(f)} de la ruta</small></span><button class="pn-ib" data-ver="${f.id}" aria-label="Ver ${esc(f.t)}">Ver</button><button class="pn-ib dl" data-dl="${f.id}" aria-label="Descargar ${esc(f.t)}">${ic.dl}</button>${SRV.ok ? `<button class="pn-ib pn-up" data-subir="${f.id}" aria-label="Subir al PC ${esc(f.t)}" title="Subir al PC">⬆️</button>` : ''}</div>`).join('')}</div>`).join('');
    const caps = [...new Set(FMV().map(capFmt))].sort((a, b) => a - b);
    return `<p class="pn-help">Formatos listos con los datos de tu empresa, ordenados por capítulo de la ${V9() === '9001' ? 'ISO 9001' : V9() === 'int' ? 'ISO 9001 y la ISO 45001' : 'ISO 45001'}. Los de Word (W) traen marcado <span class="cmp">[COMPLETAR]</span> lo que falta; los de Excel (X) se abren como hoja de cálculo.</p>
      <div id="pn-srv">${srvHtml()}</div>
      ${V9() === 'int' ? [['🦺', 'ISO 45001 - SST', 'n45', f => !/^Q/.test(f.id)], ['📘', 'ISO 9001 - Calidad', 'n9', f => /^Q/.test(f.id)]].map(([ic2, t, cl, fl]) => { const l = FMV().filter(fl); return l.length ? `<h3 class="pn-normah ${cl}">${ic2} ${t} <small>${l.length} formatos</small></h3>` + bloque(l) : ''; }).join('') : bloque(FMV())}
      <input type="file" id="pn-up-file" hidden accept=".docx,.xlsx,.doc,.xls,.csv,.pdf,.jpg,.jpeg,.png,.heic,.webp">`;
  }
  /* ---------- Firmas electrónicas (sin papel) ---------- */
  D.firmas = D.firmas || {};
  const fechaHora = ts => new Date(ts).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
  const codigo = t => { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).toUpperCase().padStart(8, '0'); };
  function firmasDoc(fid) {
    const L = D.firmas[fid] || []; if (!L.length) return '';
    return `<h2>Firmas electrónicas</h2><table><tr><th>Firma</th><th>Nombre y cargo</th><th>Documento</th><th>Fecha y hora</th></tr>${L.map(x => `<tr><td><img src="${x.img}" height="48" alt="Firma"></td><td>${esc(x.nombre)}<br>${esc(x.cargo || '')}</td><td>${esc(x.doc)}</td><td>${fechaHora(x.ts)}<br>Código ${x.cod}</td></tr>`).join('')}</table><p><i>Firmado electrónicamente según la Ley 527 de 1999 y el Decreto 2364 de 2012.</i></p>`;
  }
  function firmasPanel(f) {
    const L = D.firmas[f.id] || [];
    return `<div class="pn-firmas"><h4>✍️ Firmas sin papel</h4><p class="pn-help" style="margin:0 0 8px">Quien firma lo hace con el dedo en la pantalla. Se guarda con su nombre, cédula, fecha, hora y un código de verificación.</p>${L.map((x, i) => `<p class="pn-fi"><img src="${x.img}" alt=""><span><b>${esc(x.nombre)}</b> · ${esc(x.cargo || '')}<small>C.C. ${esc(x.doc)} · ${fechaHora(x.ts)} · ${x.cod}</small></span><button class="pn-link" data-firma-del="${f.id}.${i}">Quitar</button></p>`).join('')}<button class="pn-save" data-firmar="${f.id}">✍️ Firmar este formato</button></div>`;
  }
  function f28Firmas() {
    if (!D.asist.length) return '';
    return `<div class="pn-firmas"><h4>✍️ Firmas de los asistentes</h4>${D.asist.map((a, i) => `<p class="pn-ref"><b>${esc(a.fecha)} · ${esc(a.tema)}</b></p>${a.p.map((x, j) => { const fi = a.fi && a.fi[j]; return `<p class="pn-fi">${fi ? `<img src="${fi.img}" alt="">` : '<span class="pn-fi-no">✍️</span>'}<span><b>${esc(x[0])}</b><small>${fi ? `Firmó ${fechaHora(fi.ts)} · ${fi.cod}` : 'Sin firmar'}</small></span>${fi ? '' : `<button type="button" class="pn-ib" data-f28firma="${i}.${j}">Firmar</button>`}</p>`; }).join('')}`).join('')}</div>`;
  }
  function padFirma(pre, titulo) {
    return new Promise(res => {
      const ov = document.createElement('div'); ov.className = 'pn-pad';
      ov.innerHTML = `<div class="pn-pad-c"><h3>✍️ ${esc(titulo)}</h3><div class="g2"><label>Nombre<input name="nombre" value="${esc(pre.nombre || '')}"></label><label>Cédula<input name="doc" inputmode="numeric" value="${esc(pre.doc || '')}"></label></div><label>Cargo o rol<input name="cargo" value="${esc(pre.cargo || '')}"></label>
        <p class="pn-pad-h">Firma con el dedo dentro del recuadro</p><canvas width="700" height="260"></canvas>
        <label class="pn-pad-ok"><input type="checkbox" name="acepto"> Acepto que esta firma electrónica me identifica y apruebo el contenido del formato.</label>
        <p class="pn-acts"><button data-x="borrar">Borrar</button><button data-x="cancelar">Cancelar</button><button class="pn-save" data-x="guardar">Guardar firma</button></p></div>`;
      document.body.appendChild(ov);
      const cv = ov.querySelector('canvas'), g = cv.getContext('2d'); let dib = false, hay = false, last = null;
      g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0b1f4d';
      const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
      cv.addEventListener('pointerdown', e => { dib = true; last = pt(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
      cv.addEventListener('pointermove', e => { if (!dib) return; const p = pt(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; hay = true; e.preventDefault(); });
      ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { dib = false; }));
      const fin = v => { ov.remove(); res(v); };
      ov.addEventListener('click', e => {
        const x = e.target.dataset.x; if (!x) return;
        if (x === 'borrar') { g.clearRect(0, 0, cv.width, cv.height); hay = false; return; }
        if (x === 'cancelar') return fin(null);
        const v = Object.fromEntries(['nombre', 'doc', 'cargo'].map(k => [k, ov.querySelector(`[name=${k}]`).value.trim()]));
        if (!v.nombre || !v.doc) return toast('Escribe el nombre y la cédula');
        if (!hay) return toast('Firma dentro del recuadro');
        if (!ov.querySelector('[name=acepto]').checked) return toast('Marca la casilla de aceptación');
        /* recortar la firma y reducirla */
        const d = g.getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
        for (let y = 0; y < cv.height; y++) for (let xx = 0; xx < cv.width; xx++) if (d[(y * cv.width + xx) * 4 + 3]) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 12, h = y1 - y0 + 12, k = Math.min(1, 360 / w), o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k);
        o.getContext('2d').drawImage(cv, x0 - 6, y0 - 6, w, h, 0, 0, o.width, o.height);
        const ts = new Date().toISOString();
        fin({ ...v, img: o.toDataURL('image/png'), ts, cod: codigo(v.nombre + v.doc + ts + titulo) });
      });
    });
  }
  async function firmarFmt(fid) {
    const f = FMTA.find(x => x.id === fid), rolDef = { F02: ['representante', 'Representante legal'], F16: ['representante', 'Representante legal'], F14: ['representante', 'Gerencia'] }[fid];
    const r = await padFirma(rolDef ? { nombre: E()[rolDef[0]] || '', cargo: rolDef[1] } : {}, `Firmar ${FID(fid)} ${f.t}`);
    if (!r) return; (D.firmas[fid] = D.firmas[fid] || []).push(r); save(); toast('Firma guardada'); verFmt(f);
  }
  async function firmarAsist(i, j) {
    const a = D.asist[i], x = a.p[j], r = await padFirma({ nombre: x[0], doc: x[1], cargo: x[2] }, `Asistencia: ${a.tema}`);
    if (!r) return; a.fi = a.fi || {}; a.fi[j] = { img: r.img, ts: r.ts, cod: r.cod }; if (r.doc) x[1] = r.doc; save(); toast('Firma guardada'); verFmt(FMTA.find(f => f.id === 'F28'));
  }
  let f28Pre = '';
  const f28Tipo = () => /pausa/i.test(f28Pre) ? 'Pausa activa' : /capacitaci/i.test(f28Pre) ? 'Capacitación' : /inducci/i.test(f28Pre) ? 'Inducción' : 'Charla 5 min';
  function f28Ej() {
    const sc = sectorDe(), n = sc ? sc.n : '';
    const C = { 'Servicios profesionales, oficinas y tecnología': ['Analista', 'Desarrollador'], 'Educación': ['Docente', 'Coordinador'], 'Comercio al por mayor y al por menor': ['Vendedora', 'Bodeguero'], 'Salud y asistencia social': ['Enfermera', 'Auxiliar de salud'], 'Transporte, logística y almacenamiento': ['Conductora', 'Auxiliar de bodega'], 'Hoteles, restaurantes y alimentos': ['Cocinera', 'Mesero'], 'Vigilancia y seguridad privada': ['Vigilante', 'Supervisor'], 'Agricultura, ganadería y pesca': ['Operaria de campo', 'Mayordomo'], 'Construcción y obras civiles': ['Oficial de obra', 'Ayudante'], 'Industria manufacturera y metalmecánica': ['Operaria', 'Soldador'], 'Minería y canteras': ['Minera', 'Supervisor'], 'Electricidad, gas y agua': ['Liniero', 'Técnico'] }[n] || ['Auxiliar', 'Coordinador'];
    return { tema: sc && sc.pg.length ? 'Ej.: prevención de ' + sc.pg[0][0].toLowerCase() : 'Ej.: pausas activas y postura', c1: C[0], c2: C[1] };
  }
  function verFmt(f) {
    const body = f.k === 'csv' ? (() => { const r = f.g(); return `<div class="pn-paper pn-enc-only">${encHtml(f)}</div><div class="scroll"><table class="pn-tb"><tr>${r[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.slice(1, 40).map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>${r.length > 41 ? `<p class="pn-help">… y ${r.length - 41} filas más en el archivo.</p>` : ''}`; })() : `<div class="pn-paper">${encHtml(f)}${f.g()}${firmasDoc(f.id)}${pieHtml()}</div>${firmasPanel(f)}`;
    const form = f.id === 'F28' ? `<form class="pn-f28" id="pn-f28"><h4>✍️ Registrar una charla o capacitación</h4><div class="g2"><label>Fecha<input name="fecha" type="date" value="${new Date().toISOString().slice(0, 10)}"></label><label>Tipo<select name="tipo">${['Charla 5 min', 'Pausa activa', 'Capacitación', 'Inducción', 'Reunión'].map(x => `<option${x === f28Tipo() ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div><label>Tema<input name="tema" value="${esc(f28Pre && !/charla de 5/i.test(f28Pre) ? f28Pre : '')}" placeholder="${esc(f28Ej().tema)}"></label><div class="g2"><label>Facilitador<input name="fac" value="${esc(E().responsable || '')}"></label><label>Duración<input name="dur" placeholder="15 min"></label></div><label>Asistentes (uno por línea: nombre, documento, cargo)<textarea name="p" rows="4" placeholder="Ana Pérez, 1020304050, ${esc(f28Ej().c1)}&#10;Luis Gómez, 80123456, ${esc(f28Ej().c2)}"></textarea></label><button class="pn-f28-ok">Agregar al registro</button>${f28Firmas()}${D.asist.length ? `<p class="pn-ref">${D.asist.length} registro(s) · ${D.asist.reduce((n, a) => n + a.p.length, 0)} asistentes. <button type="button" class="pn-link" data-f28clear="1">Vaciar</button></p>` : ''}</form>` : '';
    sheet(FID(f.id) + ' ' + f.t, form + body + `<p class="pn-acts"><button data-dl="${f.id}">Descargar</button><button data-copy="${f.id}">Copiar texto</button>${SRV.ok ? `<button class="pn-save" data-save="${f.id}">💾 Guardar en el computador</button><button data-subir="${f.id}">⬆️ Subir archivo lleno</button>` : ''}</p>${SRV.ok ? '' : `<p class="pn-off">💾 <b>No aparece «Guardar en el computador»</b> porque ${desdePC ? 'la app no encuentra el PC' : 'abriste la app desde internet, no desde tu PC'}. Para guardar: 1) abre la ventana negra (INICIAR) en el PC; 2) en el celular, enciende <b>Tailscale</b> (o conéctate al WiFi de la casa); 3) entra por la dirección de Tailscale (la que termina en <b>.ts.net</b>). La firma ya quedó guardada en el celular y pasa sola al PC.</p>`}`);
    if (f.id === 'F28') { const fm = root.querySelector('#pn-f28'); fm.onsubmit = ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(fm)); const P = String(v.p || '').split('\n').map(x => x.split(',').map(y => y.trim())).filter(x => x[0]); if (!v.tema || !P.length) return toast('Escribe el tema y al menos un asistente'); D.asist.push({ fecha: v.fecha, tipo: v.tipo, tema: v.tema, fac: v.fac, dur: v.dur, p: P }); save(); toast(`Registrados ${P.length} asistentes`); verFmt(f); }; }
  }
  /* Servidor local en el computador (opcional): si existe, los formatos se guardan como archivos */
  const SRV = { ok: false };
  /* ¿Está encendido el PC? Si la app se abrió desde el PC (WiFi o Tailscale) y no contesta, se puede consultar pero no guardar en el PC */
  const desdePC = location.protocol === 'http:' || /\.ts\.net$/i.test(location.hostname);
  const apagado = () => { if (!desdePC || SRV.off) return; SRV.off = true; window.PC_APAGADO = true; if (root) rerender(); };
  /* Revisa el PC al abrir y, si no contestó, vuelve a revisar cada 20 s: cuando prende, aparecen solos los botones de guardar */
  function revisarPC() {
    const ctl = window.AbortController ? new AbortController() : null, to = setTimeout(() => { ctl && ctl.abort(); }, 12000);
    fetch('api/estado', { cache: 'no-store', signal: ctl && ctl.signal }).then(r => r.ok ? r.json() : null).then(j => {
      clearTimeout(to);
      if (j && j.ok) { const antes = SRV.ok; SRV.ok = true; SRV.carpeta = j.carpeta; SRV.off = false; window.PC_APAGADO = false; autoCrear(); if (root && !antes && !document.querySelector('#pn-ov:not([hidden])') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) rerender(); }
      else { apagado(); setTimeout(revisarPC, 20000); }
    }).catch(() => { clearTimeout(to); apagado(); setTimeout(revisarPC, 20000); });
  }
  revisarPC();
  async function guardarPC(f) {
    const o = fileOf(f);
    try {
      const r = await fetch('api/guardar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ empresa: E().nombre || 'Mi empresa', id: FID(f.id), titulo: f.t, cap: capFmt(f), ext: f.k === 'csv' ? 'csv' : 'doc', contenido: o.body, extra: xlsExtra(f) }) });
      const j = await r.json(); if (!j.ok) throw new Error(j.error);
      toast('Guardado en el computador: ' + j.archivo);
    } catch (e) { toast('No se pudo guardar en el computador: ' + e.message); }
  }
  /* Al conectar con el PC: crea solo los formatos que falten, cada norma en su carpeta (ISO 45001 - SST / ISO 9001 - Calidad). No reemplaza nada. */
  let autoHecho = false;
  async function autoCrear() {
    if (autoHecho || !E().nombre) return; autoHecho = true;
    try {
      const emp = E().nombre, j = await fetch('api/existentes?empresa=' + encodeURIComponent(emp), { cache: 'no-store' }).then(r => r.json());
      const hay = new Set(j.ids || []), formatos = [], c = ['9001', 'ambas'].includes(E().normas) ? E().normas : '45001', normas = c === 'ambas' ? ['45001', '9001'] : [c];
      for (const v of normas) {
        NQ.forzar(v);
        try { FMV().forEach(f => { const id = FID(f.id); if (hay.has(id)) return; hay.add(id); formatos.push({ id, titulo: f.t, cap: capFmt(f), ext: f.k === 'csv' ? 'csv' : 'doc', contenido: fileOf(f).body, extra: xlsExtra(f) }); }); }
        finally { NQ.forzar(null); }
      }
      if (!formatos.length) return;
      const r = await fetch('api/crear-todo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ empresa: emp, formatos, auto: true }) }).then(r => r.json());
      if (r.ok && r.total) toast(`Se crearon en el computador ${r.total} formatos que faltaban (${normas.map(n => 'ISO ' + n).join(' y ')})`);
    } catch { autoHecho = false; }
  }
  async function crearTodo(btn) {
    btn.disabled = true; btn.textContent = 'Creando carpetas…';
    try {
      const formatos = FMV().map(f => ({ id: FID(f.id), titulo: f.t, cap: capFmt(f), ext: f.k === 'csv' ? 'csv' : 'doc', contenido: fileOf(f).body, extra: xlsExtra(f) }));
      const r = await fetch('api/crear-todo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ empresa: E().nombre || 'Mi empresa', formatos }) });
      const j = await r.json(); if (!j.ok) throw new Error(j.error);
      toast(`Listo: ${j.total} formatos en 7 capítulos. Toca «Ver índice» para abrirlos.`);
      btn.textContent = '✓ Sistema creado (crear de nuevo)';
    } catch (e) { toast('No se pudo crear: ' + e.message); btn.textContent = '🗂️ Crear todo el sistema en el computador'; }
    btn.disabled = false;
  }

  /* ---------- 5 · Seguimiento ---------- */
  function fasePct(k) { const P = pasos(), f = R().FASES.find(x => x.k === k), t = f.items.reduce((s, it) => s + it.p.length, 0); return Math.round(f.items.reduce((s, it) => s + nIt(it, P), 0) / t * 100); }
  function avance() {
    const P = pasos(), its = ITEMS(), t = its.reduce((s, it) => s + it.p.length, 0), d = its.reduce((s, it) => s + nIt(it, P), 0);
    return Math.round(pEmp() * .1 + (nDiag() / DG().length * 100) * .2 + (d / t * 100) * .7);
  }
  function plan() {
    const dg = Math.round((pEmp() + nDiag() / DG().length * 100) / 2);
    return [['Diagnóstico', dg, 'empresa'], ['Planificación', fasePct('P'), 'P'], ['Implementación', fasePct('H'), 'H'], ['Verificación', fasePct('V'), 'V'], ['Mejora', fasePct('A'), 'A']];
  }
  function pendientes() {
    const P = pasos(), out = [];
    DG().forEach(([k, t, it]) => { if (D.diag[k] === 'no' || D.diag[k] === 'parcial') out.push({ t, it, w: D.diag[k] === 'no' ? 0 : 1 }); });
    return out.sort((a, b) => a.w - b.w).slice(0, 6).map(o => ({ ...o, n: (() => { const x = ITEMS().find(i => i.id === o.it); return x ? `${nIt(x, P)}/${x.p.length}` : ''; })() }));
  }
  function segHtml() {
    const a = avance(), pl = plan(), pe = pendientes(), al = X.S && X.S.ready && X.alertas ? X.alertas() : [];
    return `<div class="pn-ring" style="--p:${a}"><b>${a}%</b><span>Avance de implementación</span></div>
      <div class="pn-box"><h3>Plan de trabajo</h3><ul class="pn-plan">${pl.map(([n, p, k]) => `<li class="${p >= 100 ? 'ok' : ''}"><span class="pn-ck">${p >= 100 ? '✓' : ''}</span><b>${n}</b><i style="--p:${p}%"></i><em>${p}%</em></li>`).join('')}</ul></div>
      <div class="pn-box"><h3>Lo más urgente</h3>${pe.length ? `<ul class="pn-urg">${pe.map(o => `<li><a href="#requisitos" data-item="${o.it}"><b>${esc(o.t)}</b><span>Ítem ${o.it} · ${o.n} pasos</span></a></li>`).join('')}</ul>` : '<p>Responde el diagnóstico para ver aquí lo que falta primero.</p>'}</div>
      ${al.length ? `<div class="pn-box"><h3>Alertas del libro mayor</h3><ul class="pn-urg">${al.slice(0, 5).map(x => `<li><a href="#admin"><b>${esc(x.que)}</b><span>${x.d < 0 ? `Atrasada ${-x.d} día(s)` : x.d === 0 ? 'Vence hoy' : `Vence en ${x.d} día(s)`}</span></a></li>`).join('')}</ul></div>` : ''}
      <p class="pn-help">El avance suma los datos de la empresa (10%), el diagnóstico (20%) y los pasos de la ruta (70%).</p>`;
  }

  /* ---------- 6 · Asistente IA ---------- */
  const SUG9 = ['¿Qué cambió en la ISO 9001:2026?', '¿Cómo hago la matriz de riesgos y oportunidades?', '¿Cómo mido la satisfacción del cliente?', '¿Cómo evalúo a los proveedores?', '¿Qué hago con un producto no conforme?', '¿Cómo hago la auditoría interna?'];
  const SUGS = () => V9() === '9001' ? SUG9 : V9() === 'int' ? [SUG9[0], SUG9[1], '¿Qué estándares mínimos me aplican?', '¿Cómo conformo el COPASST?', SUG9[2], '¿Cómo investigo un accidente?'] : SUG;
  const SUG = ['¿Qué es la ISO 45001?', '¿Cómo elaboro la matriz de peligros?', '¿Qué estándares mínimos me aplican?', '¿Cómo investigo un accidente?', '¿Qué EPP debo usar?', '¿Cómo conformo el COPASST?'];
  if (X.P && !X.P.asesor) X.P.asesor = (q, ctx) => `Eres Lina, copiloto de sistemas de gestión para empresas en Colombia. ${ctx.norma === '9001' ? 'Ayudas a implementar el sistema de gestión de la calidad según ISO 9001:2026 (publicada el 16/09/2026; reemplaza a la 2015).' : ctx.norma === 'int' ? 'Ayudas a implementar un sistema integrado: calidad con ISO 9001:2026 y SST con ISO 45001:2018, el Decreto 1072 de 2015 y la Resolución 0312 de 2019. Los requisitos comunes (política, objetivos, auditoría, revisión por la dirección, acciones correctivas) se hacen una sola vez.' : 'Ayudas a implementar el SG-SST según ISO 45001:2018, el Decreto 1072 de 2015 y la Resolución 0312 de 2019.'}
Reglas: lenguaje sencillo y frases cortas; no inventes normas, artículos ni cifras; si no estás seguro, dilo y recomienda confirmar con la ARL. La decisión final la toma la empresa y su responsable SST.
EMPRESA: ${JSON.stringify(ctx.empresa)}
PASOS DE REFERENCIA DE LA PLATAFORMA: ${JSON.stringify(ctx.ref)}
PREGUNTA: ${q}
Responde SOLO JSON: {"respuesta":"2 a 4 frases","pasos":["paso 1","paso 2"],"formato":"F-xx o null"}`;
  function buscar(q) {
    const w = X.words(q).split(/[^a-z0-9ñ]+/).filter(x => x.length > 3);
    const sc = ITEMS().map(it => { const t = X.words(it.t + ' ' + it.ev), b = X.words(it.p.join(' ')); return { it, s: w.reduce((s, x) => s + (t.includes(x.slice(0, 6)) ? 3 : 0) + (b.includes(x.slice(0, 6)) ? 1 : 0), 0) }; }).sort((a, b) => b.s - a.s);
    return sc[0] && sc[0].s >= 3 ? sc[0].it : null;
  }
  function local(q) {
    const s = X.words(q);
    if (/estandar|0312|cuantos estand/.test(s)) { const e = estandares(); return e ? { r: `Con ${E().trabajadores} trabajadores y riesgo ${E().riesgo}, te aplican ${e.n} estándares mínimos de la Resolución 0312 de 2019 (${e.cap}).`, p: ['Haz la autoevaluación cada diciembre.', 'Arma el plan de mejora con lo que falte.', 'Regístralo en el aplicativo del Ministerio del Trabajo y envía copia a la ARL.'], f: 'F13' } : { r: 'Para decirte cuántos estándares te aplican necesito el número de trabajadores y la clase de riesgo. Complétalos en el módulo Empresa.', p: [], go: 'empresa' }; }
    if (/\bepp\b|proteccion personal|elementos de proteccion/.test(s)) return { r: 'Peter te muestra sus elementos de protección de pies a cabeza en este clip. El EPP es el último control: primero se elimina, se sustituye o se controla el peligro.', p: [], clip: 'epp', f: 'F11' };
    if (/9001|2026/.test(s) && /cambi|nuev|novedad|que es|diferencia/.test(s)) return { r: 'La ISO 9001:2026 se publicó el 16 de septiembre de 2026 y reemplaza a la 2015. Mantiene los capítulos 4 a 10. Lo nuevo: la dirección debe promover la cultura de la calidad y el comportamiento ético (5.1.1), los riesgos y las oportunidades se tratan por separado (6.1.1 a 6.1.3), el cambio climático entra en el contexto (4.1 y 4.2) y los cambios se planifican (6.3).', p: ['Actualiza el análisis de contexto con el cambio climático.', 'Separa en la matriz las acciones para riesgos y para oportunidades.', 'Incluye la cultura de la calidad y la ética en la inducción.', 'Los certificados 2015 siguen vigentes durante la transición: confirma las fechas con tu certificador.'], f: 'Q05', it: 'Q6' };
    if (/que es (la )?(iso )?45001|por que importa|para que sirve/.test(s)) return { r: 'Mira este clip: Peter te explica qué es la ISO 45001 y por qué importa.', p: [], clip: 'imp' };
    if (/cada cuanto|cuando|plazo|frecuencia|obligatori|cuantos dias|se reune|reunion|que dice la ley|que norma|vence/.test(s)) {
      const STOP = /^(cada|cuanto|cuando|plazo|frecuencia|obligatoria|obligatorio|reune|reunion|tengo|hacer|debe|deben|para|como|donde|sobre|entre|desde|norma|segun|todos|todas|esta|este|estos|dias|dice)$/;
      const toks = s.split(/[^a-z0-9]+/).filter(w => w.length > 3 && !STOP.test(w)).map(w => w.replace(/(es|s)$/, ''));
      const C = [...actsEmp(true).map(a => ({ t: a.t, fm: a.fm, it: a.it, l: leyDe(a) })), ...EVENTOS.map(([e, t, pl, ley, fm]) => ({ t, fm, l: { k: 'ob', ley, pl } }))];
      let best = null, bs = 0;
      C.forEach(c => { const w = X.words(c.t + ' ' + c.l.ley); const sc = toks.filter(k => w.includes(k)).length; if (sc > bs) { bs = sc; best = c; } });
      if (best) return { r: `«${best.t}»: ${LEY_K[best.l.k].replace(/^\S+ /, '')}. Plazo: ${best.l.pl}. Norma: ${best.l.ley}.`, p: [], f: best.fm, it: best.it };
    }
    const it = buscar(q);
    if (it) return { r: `Te guío paso a paso con «${it.t}» (ISO ${it.iso}${it.dec ? `, Decreto 1072 art. ${it.dec}` : ''}).`, p: it.p, f: FMT_DE[it.id], it: it.id, ev: it.ev };
    return { r: `No encontré ese tema en la ruta de la norma. Prueba con palabras como ${V9() === '9001' ? 'contexto, riesgos y oportunidades, proveedores, cliente, no conforme, auditoría o indicadores' : 'matriz de peligros, política, COPASST, emergencias, accidente, auditoría o indicadores'}.`, p: [] };
  }
  async function preguntar(q) { cerrarArriba();
    q = q.trim(); if (!q) return;
    const L = local(q);
    if (L.clip) { D.chat.push({ de: 'tu', t: q }); D.chat.push({ de: 'peter', t: L.r, p: [], clip: L.clip }); D.chat = D.chat.slice(-30); save(); renderMod(true); return clip(L.clip); }
    D.chat.push({ de: 'tu', t: q }); D.chat.push({ de: 'peter', t: 'Déjame revisar…', wait: true }); save(); renderMod(true);
    let a = { r: L.r, p: L.p, f: L.f, src: V9() === '9001' ? 'Ruta ISO 9001:2026' : V9() === 'int' ? 'Ruta integrada' : 'Ruta ISO 45001' };
    if (!L.clip && !L.go) {
      const ref = L.it ? ITEMS().find(i => i.id === L.it) : null;
      const v = await X.agent('asesor', [q, { norma: V9(), empresa: D.empresa, ref: ref ? { item: ref.t, iso: ref.iso, decreto: ref.dec, pasos: ref.p, evidencia: ref.ev } : null }], () => ({}));
      if (v && v.respuesta) a = { r: v.respuesta, p: Array.isArray(v.pasos) ? v.pasos.slice(0, 8) : [], f: (String(v.formato || '').match(/F-?(\d\d)/) || [])[1] ? 'F' + String(v.formato).match(/F-?(\d\d)/)[1] : L.f, src: v._fuente };
    }
    D.chat.pop(); D.chat.push({ de: 'peter', t: a.r, p: a.p, f: a.f, it: L.it, src: a.src, clip: L.clip, go: L.go }); D.chat = D.chat.slice(-30); save();
    renderMod(true); X.hush(); X.say(a.r + (a.p.length ? ' ' + a.p.slice(0, 3).map((x, k) => `Paso ${k + 1}: ${x}`).join(' ') : ''));
    if (L.clip) clip(L.clip);
  }
  function siguientes(n = 5) {
    const P = pasos(), out = [];
    const pri = new Set(pendientes().map(o => o.it));
    const its = ITEMS().sort((a, b) => (pri.has(b.id) ? 1 : 0) - (pri.has(a.id) ? 1 : 0));
    for (const it of its) { const k = it.p.findIndex((_, j) => !P[kOf(it, j)]); if (k >= 0) out.push({ it, k }); if (out.length >= n) break; }
    return out;
  }
  const IC2 = {
    tar: '<svg viewBox="0 0 48 48"><rect x="9" y="7" width="30" height="36" rx="4" fill="#0a3fd1"/><rect x="13" y="12" width="22" height="27" rx="2" fill="#fff"/><rect x="17" y="4" width="14" height="7" rx="3" fill="#ffb400"/><path d="M17 20l2.5 2.5L24 18M17 29l2.5 2.5L24 27" stroke="#00a05a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 21h5M27 30h5" stroke="#9aa6b6" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pet: '<svg viewBox="0 0 48 48"><path d="M10 28a14 14 0 0 1 28 0z" fill="#ffb400"/><rect x="6" y="27" width="36" height="6" rx="3" fill="#ffb400" stroke="#e08a00" stroke-width="1.5"/><rect x="22" y="12" width="4" height="15" fill="#e08a00"/><circle cx="24" cy="38" r="7" fill="#f1c19a"/><circle cx="37" cy="13" r="7" fill="#e6261f"/><path d="M37 9.5v4.5M37 16v.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    rep: '<svg viewBox="0 0 48 48"><path d="M24 5L44 40H4z" fill="#ffb400" stroke="#e08a00" stroke-width="2" stroke-linejoin="round"/><path d="M24 17v12" stroke="#1c2430" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="34.5" r="2.6" fill="#1c2430"/></svg>',
    con: '<svg viewBox="0 0 48 48"><rect x="4" y="8" width="40" height="27" rx="4" fill="#0a3fd1"/><rect x="8" y="12" width="32" height="19" rx="2" fill="#fff"/><path d="M12 26l6-6 5 4 7-8 6 5" stroke="#00a05a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 42h12M24 35v7" stroke="#0a2a8a" stroke-width="3" stroke-linecap="round"/></svg>',
    cons: '<svg viewBox="0 0 48 48"><path d="M6 22L24 8l18 14v20H6z" fill="#0a3fd1"/><path d="M4 23L24 7l20 16" stroke="#ffb400" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="19" y="28" width="10" height="14" rx="1.5" fill="#fff"/></svg>',
    apr: '<svg viewBox="0 0 48 48"><path d="M12 4h17l9 9v31H12z" fill="#fff" stroke="#0a3fd1" stroke-width="3" stroke-linejoin="round"/><path d="M29 4v9h9" fill="none" stroke="#0a3fd1" stroke-width="3" stroke-linejoin="round"/><path d="M18 28l5 5 9-10" stroke="#00a05a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ctl: '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="16" fill="#fff" stroke="#0a3fd1" stroke-width="3.5"/><path d="M24 17v10l7 4" stroke="#e6261f" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="19" y="4" width="10" height="5" rx="2" fill="#0a3fd1"/></svg>',
    ind: '<svg viewBox="0 0 48 48"><rect x="7" y="26" width="8" height="16" rx="2" fill="#0a3fd1"/><rect x="20" y="16" width="8" height="26" rx="2" fill="#2f6bff"/><rect x="33" y="8" width="8" height="34" rx="2" fill="#00a05a"/><path d="M5 44h38" stroke="#0a2a8a" stroke-width="3" stroke-linecap="round"/></svg>',
    mis: '<svg viewBox="0 0 48 48"><path d="M6 10a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H20l-9 8v-8h-1a4 4 0 0 1-4-4z" fill="#0a3fd1"/><path d="M13 15h22M13 22h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="33" r="8" fill="#00a05a"/><path d="M33 33l3 3 5-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cst: '<svg viewBox="0 0 48 48"><path d="M6 10c6-3 12-3 18 1v29c-6-4-12-4-18-1z" fill="#0a3fd1"/><path d="M42 10c-6-3-12-3-18 1v29c6-4 12-4 18-1z" fill="#2f6bff"/><path d="M10 17c3-1 6-1 9 1M10 23c3-1 6-1 9 1M29 18c3-2 6-2 9-1M29 24c3-2 6-2 9-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    epp: '<svg viewBox="0 0 48 48"><path d="M8 30a16 16 0 0 1 32 0z" fill="#ffb400" stroke="#e08a00" stroke-width="2" stroke-linejoin="round"/><path d="M21 14h6v16h-6z" fill="#e08a00"/><rect x="4" y="29" width="40" height="6" rx="3" fill="#ffb400" stroke="#e08a00" stroke-width="2"/><circle cx="37" cy="38" r="7" fill="#00a05a"/><path d="M33.5 38l2.5 2.5 4.5-4.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chat: '<svg viewBox="0 0 48 48"><path d="M6 10a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H20l-9 8v-8h-1a4 4 0 0 1-4-4z" fill="#0a3fd1"/><circle cx="16" cy="20" r="2.8" fill="#fff"/><circle cx="24" cy="20" r="2.8" fill="#fff"/><circle cx="32" cy="20" r="2.8" fill="#fff"/></svg>'
  };
  function tareasHtml() {
    const sg = siguientes();
    return `<p class="pn-acts" style="margin:0 0 12px"><a href="#usuario" data-pend="1">👷 Tareas de los trabajadores (inspecciones, charlas, lecturas)</a></p><h4 style="margin:4px 0 8px">Pasos para implementar el sistema</h4>` + (sg.length ? `<ul class="pn-td">${sg.map(({ it, k }) => `<li><label><input type="checkbox" data-k="${it.id}.${k}"><span><b>${esc(it.p[k])}</b><small>${it.id} · ${esc(it.t)} · paso ${k + 1} de ${it.p.length}</small></span></label></li>`).join('')}</ul><p class="pn-acts" style="margin:8px 0 0"><button data-say-tareas="1">🔊 Que Lina me las lea</button><a href="#requisitos">Ver todos los pasos</a></p>` : '<p>¡No hay tareas pendientes! El sistema está al día.</p>');
  }
  function itemOvHtml(id) {
    const it = ITEMS().find(x => x.id === id), P = pasos(), f = FMT_DE[id], hechos = it.p.filter((_, j) => P[kOf(it, j)]).length;
    return `<p class="pn-ref">${NQ.tagHtml(it.tag)} ISO ${esc(it.iso)}${it.dec ? ` · Decreto 1072 art. ${esc(it.dec)}` : ''}</p>
      <p style="margin:6px 0 10px"><b>Evidencia:</b> ${esc(it.ev)}</p>
      <p class="pn-cnt"><b>${hechos} de ${it.p.length}</b> pasos cumplidos</p>
      <ol class="pn-steps">${it.p.map((p, k) => `<li><label><input type="checkbox" data-k="${kOf(it, k)}"${P[kOf(it, k)] ? ' checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ol>
      <p class="pn-acts" style="margin:10px 0 0"><button data-say="${id}">🔊 Que Lina lo lea</button>${f ? `<a href="#documentos" data-fmt="${f}">📄 Formato ${FID(f)}</a>` : ''}<a href="#requisitos" data-item="${id}">Ver en la ruta</a></p>`;
  }
  function multiOvHtml(ids) { return ids.map(id => { const it = ITEMS().find(x => x.id === id); return `<section class="pn-multi"><h3><span class="pn-tile-id" style="background:${it.f.c}">${id}</span>${esc(it.t)}</h3>${itemOvHtml(id)}</section>`; }).join(''); }
  function planHtml() {
    return `<ul class="pn-plan">${plan().map(([n, p]) => `<li class="${p >= 100 ? 'ok' : ''}"><span class="pn-ck">${p >= 100 ? '✓' : ''}</span><b>${n}</b><i style="--p:${p}%"></i><em>${p}%</em></li>`).join('')}</ul><p class="pn-acts" style="margin:8px 0 0"><a href="#seguimiento">Ver seguimiento completo</a></p>`;
  }
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  /* Calendario sugerido del año (meses de 0 a 11; m: -1 = todos los meses) */
  const CAL45 = [
    { m: -1, it: 'P6', t: 'Reunión mensual del COPASST' },
    { m: -1, it: 'V1', t: 'Medir los indicadores del mes' },
    { m: 0, it: 'P9', t: 'Aprobar objetivos y plan de trabajo anual' },
    { m: 0, it: 'P5', t: 'Rendición de cuentas en SST' },
    { m: 1, it: 'H1', t: 'Arrancar el programa de capacitación' },
    { m: 2, it: 'P7', t: 'Actualizar la matriz de peligros' },
    { m: 3, it: 'H8', t: 'Exámenes médicos periódicos' },
    { m: 5, it: 'V2', t: 'Evaluar el cumplimiento legal' },
    { m: 6, it: 'A2', t: 'Informe de avance a la ARL (si el puntaje fue 85% o menos)' },
    { m: 8, it: 'V3', t: 'Auditoría interna' },
    { m: 9, it: 'H7', t: 'Simulacro de emergencia' },
    { m: 10, it: 'V4', t: 'Revisión por la gerencia' },
    { m: 11, it: 'V5', t: 'Autoevaluación de estándares mínimos' },
    { m: 11, it: 'A2', t: 'Plan de mejoramiento del año siguiente' }
  ];
  const CAL9 = () => NQ.ACTS.filter(a => a.f === 'a' || a.f === 'm').map(a => ({ m: a.f === 'm' ? -1 : a.m, it: V9() === 'int' && SHQ[a.it] ? SHQ[a.it] : a.it, t: a.t, sh: a.sh }));
  const CAL = { filter: fn => (V9() === '45001' ? CAL45 : V9() === '9001' ? CAL9() : [...CAL45, ...CAL9().filter(c => !c.sh)]).filter(fn) };
  const faltan = id => { const it = ITEMS().find(x => x.id === id), P = pasos(); return it ? it.p.filter((_, j) => !P[kOf(it, j)]).length : 0; };
  function calRow(c, mes) { const ok = !faltan(c.it); return `<li class="${ok ? 'ok' : mes < 0 ? 'late' : ''}"><button data-ov="item:${c.it}"><span class="pn-cal-st">${ok ? '✓' : mes < 0 ? '!' : ''}</span><span><b>${esc(c.t)}</b><small>${c.it} · ${mes < 0 ? 'venció en ' + MESES[c.m] : c.m < 0 ? 'cada mes' : MESES[c.m]}</small></span></button></li>`; }
  function calHtml(full) {
    const hoy = new Date().getMonth();
    if (full) return MESES.map((n, i) => { const L = CAL.filter(c => c.m === i); return `<h4 class="pn-cal-m${i === hoy ? ' now' : ''}">${n}${i === hoy ? ' · este mes' : ''}</h4>${L.length ? `<ul class="pn-cal">${L.map(c => calRow(c, i < hoy ? -1 : 0)).join('')}</ul>` : '<p class="pn-ref" style="margin:0 0 6px">Sin actividades fijas: sigue con los pendientes.</p>'}`; }).join('') + `<h4 class="pn-cal-m">Todos los meses</h4><ul class="pn-cal">${CAL.filter(c => c.m < 0).map(c => calRow(c, 0)).join('')}</ul>`;
    const este = CAL.filter(c => c.m === hoy || c.m < 0), venc = CAL.filter(c => c.m >= 0 && c.m < hoy && faltan(c.it));
    return `<section class="pn-box pn-calbox"><h3>📅 Calendario con Lina · ${MESES[hoy]}</h3>
      ${venc.length ? `<p class="pn-cal-h late">Vencido (${venc.length})</p><ul class="pn-cal">${venc.slice(-3).map(c => calRow(c, -1)).join('')}</ul>${venc.length > 3 ? `<p class="pn-ref" style="margin:0 0 6px">y ${venc.length - 3} más en el año completo</p>` : ''}` : ''}
      <p class="pn-cal-h">Este mes</p><ul class="pn-cal">${este.map(c => calRow(c, 0)).join('')}</ul>
      <p class="pn-acts" style="margin:10px 0 0"><button data-ov="cal">Ver el año completo</button></p></section>`;
  }
  /* ---------- Actividades del año por frecuencia ---------- */
  const LSA = 'sst-actividades-v1';
  const ACTS_BASE = [
    { f: 'd', id: 'd1', fm: 'F28', t: 'Charla de 5 minutos al inicio del turno', it: 'H1' },
    { f: 'd', id: 'd2', fm: 'F09', t: 'Inspección preoperacional de equipos, herramientas y vehículos', it: 'H4', go: 'href="#usuario" data-pend="1"', gt: 'Mis tareas' },
    { f: 'd', id: 'd3', fm: 'F11', t: 'Verificar el uso de los EPP en cada puesto', it: 'H4' },
    { f: 'd', id: 'd4', fm: 'F27', t: 'Permisos de trabajo para tareas de alto riesgo (alturas, espacios confinados, en caliente)', it: 'H4' },
    { f: 'd', id: 'd5', fm: 'F10', t: 'Revisar los reportes de actos y condiciones inseguras', it: 'H9', go: 'href="#usuario" data-card="rep"', gt: 'Reportes' },
    { f: 'd', id: 'd6', t: 'Revisar las alertas y vencimientos del sistema', it: 'V1', go: 'href="#admin" data-adm="control"', gt: 'Alertas' },
    { f: 's', id: 's1', fm: 'F09', t: 'Inspección de orden y aseo de las áreas', it: 'H4' },
    { f: 's', id: 's2', fm: 'F11', t: 'Inspección del estado de los EPP', it: 'H4' },
    { f: 's', id: 's3', fm: 'F24', t: 'Seguimiento a las acciones correctivas abiertas', it: 'A1' },
    { f: 's', id: 's4', fm: 'F06', t: 'Revisar ausentismo, incapacidades y novedades de salud', it: 'H8' },
    { f: 's', id: 's5', fm: 'F19', t: 'Aprobar documentos y cerrar reportes pendientes', it: 'H3', go: 'href="#admin" data-adm="aprobar"', gt: 'Aprobar' },
    { f: 'm', id: 'm1', fm: 'F29', t: 'Reunión del COPASST y su acta', it: 'P6' },
    { f: 'm', id: 'm2', fm: 'F09', t: 'Inspección de extintores, botiquines y camillas', it: 'H7' },
    { f: 'm', id: 'm3', fm: 'F09', t: 'Inspección de instalaciones locativas y eléctricas', it: 'H4' },
    { f: 'm', id: 'm4', fm: 'F22', t: 'Medir los indicadores del mes (accidentalidad, ausentismo, cumplimiento)', it: 'V1', go: 'href="#admin" data-adm="indicadores"', gt: 'Indicadores' },
    { f: 'm', id: 'm5', fm: 'F03', t: 'Seguimiento al plan de trabajo anual y al cronograma de capacitación', it: 'P9' },
    { f: 'm', id: 't1', fm: 'F29', t: 'Reunión del Comité de Convivencia Laboral', it: 'P6' },
    { f: 't', id: 't2', fm: 'F21', t: 'Seguimiento a contratistas y proveedores', it: 'H6' },
    { f: 'e', id: 'e1', fm: 'F08', t: 'Revisar el plan de emergencias y entrenar a la brigada', it: 'H7' },
    { f: 'e', id: 'e2', fm: 'F12', t: 'Evaluar el avance del plan de capacitación', it: 'H1' },
    { f: 'e', id: 'e3', fm: 'F06', t: 'Revisar las recomendaciones médicas y el seguimiento a casos de salud', it: 'H8' },
    { f: 'a', id: 'a1', fm: 'F03', m: 0, t: 'Objetivos, metas y plan de trabajo del año', it: 'P9' },
    { f: 'a', id: 'a2', m: 0, t: 'Rendición de cuentas en SST', it: 'P5' },
    { f: 'a', id: 'a3', fm: 'F12', m: 1, t: 'Programa de capacitación e inducción del año', it: 'H1' },
    { f: 'a', id: 'a4', fm: 'F05', m: 2, t: 'Actualizar la matriz de peligros y riesgos', it: 'P7' },
    { f: 'a', id: 'a5', fm: 'F06', m: 3, t: 'Exámenes médicos ocupacionales periódicos', it: 'H8' },
    { f: 'a', id: 'a6', fm: 'F04', m: 5, t: 'Actualizar la matriz legal y evaluar su cumplimiento', it: 'V2' },
    { f: 'a', id: 'a7', fm: 'F25', m: 6, t: 'Informe de avance a la ARL (si el puntaje fue 85% o menos)', it: 'A2' },
    { f: 'a', id: 'a8', fm: 'F23', m: 8, t: 'Auditoría interna del SG-SST', it: 'V3' },
    { f: 'a', id: 'a9', fm: 'F08', m: 9, t: 'Simulacro de emergencia', it: 'H7' },
    { f: 'a', id: 'a10', fm: 'F14', m: 10, t: 'Revisión por la gerencia', it: 'V4' },
    { f: 'a', id: 'a11', fm: 'F13', m: 11, t: 'Autoevaluación de estándares mínimos (Res. 0312)', it: 'V5' },
    { f: 'a', id: 'a12', fm: 'F25', m: 11, t: 'Plan de mejoramiento para el año siguiente', it: 'A2' }
  ];
  /* Actividades propias de cada sector (se suman a las generales) */
  const ACTS_SECTOR = {
    'Construcción y obras civiles': [['d', 'Verificar líneas de vida, andamios y escaleras antes de trabajar en alturas', 'F27', 'H4'], ['d', 'Inspeccionar excavaciones, señalización y cerramiento de la obra', 'F09', 'H4'], ['s', 'Inspeccionar arneses, eslingas y equipos contra caídas', 'F09', 'H4']],
    'Industria manufacturera y metalmecánica': [['d', 'Verificar guardas y paradas de emergencia de las máquinas', 'F09', 'H4'], ['s', 'Revisar etiquetas y hojas de seguridad de los químicos (SGA)', 'F09', 'H4'], ['e', 'Mediciones de ruido y seguimiento a audiometrías', 'F06', 'H8']],
    'Comercio al por mayor y al por menor': [['d', 'Pausas activas y control del levantamiento de cargas', 'F28', 'H8'], ['s', 'Inspeccionar estanterías, bodegas y rutas de evacuación', 'F09', 'H4']],
    'Servicios profesionales, oficinas y tecnología': [['d', 'Pausas activas frente al computador', 'F28', 'H8'], ['m', 'Revisar puestos de trabajo con computador (silla, pantalla, iluminación)', 'F09', 'H4'], ['e', 'Seguimiento a trabajo en casa y teletrabajo', 'F09', 'H8'], ['a', 'Aplicar la batería de riesgo psicosocial', 'F06', 'H8', 4]],
    'Transporte, logística y almacenamiento': [['d', 'Inspección preoperacional del vehículo y control de alcohol', 'F09', 'H4'], ['d', 'Controlar jornada y descansos de los conductores', '', 'H8'], ['m', 'Seguimiento a comparendos, siniestros e indicadores del PESV', 'F22', 'V1']],
    'Salud y asistencia social': [['d', 'Verificar el protocolo de bioseguridad y la separación de residuos', 'F09', 'H4'], ['m', 'Seguimiento al esquema de vacunación del personal', 'F06', 'H8'], ['a', 'Aplicar la batería de riesgo psicosocial', 'F06', 'H8', 4]],
    'Agricultura, ganadería y pesca': [['d', 'Controlar la aplicación de plaguicidas y el EPP para químicos', 'F11', 'H4'], ['s', 'Inspeccionar la bodega de agroquímicos', 'F09', 'H4']],
    'Minería y canteras': [['d', 'Medir gases antes de ingresar a la labor', 'F27', 'H4'], ['d', 'Inspeccionar el sostenimiento y la ventilación', 'F09', 'H4'], ['m', 'Simulacro de evacuación de la mina', 'F08', 'H7']],
    'Hoteles, restaurantes y alimentos': [['d', 'Verificar la higiene y manipulación de alimentos', 'F09', 'H4'], ['d', 'Revisar estufas, gas y extintores de la cocina', 'F09', 'H7']],
    'Educación': [['d', 'Pausas activas y cuidado de la voz', 'F28', 'H8'], ['a', 'Aplicar la batería de riesgo psicosocial', 'F06', 'H8', 4]],
    'Electricidad, gas y agua': [['d', 'Aplicar las 5 reglas de oro antes de trabajos eléctricos', 'F27', 'H4'], ['s', 'Inspeccionar herramientas dieléctricas y EPP eléctrico', 'F09', 'H4']],
    'Vigilancia y seguridad privada': [['d', 'Verificar dotación, comunicación y estado de los puestos', 'F09', 'H4'], ['m', 'Seguimiento a turnos, fatiga y descansos', 'F06', 'H8']]
  };
  /* Qué tan obligatoria es cada actividad y de dónde sale.
     ob = la ley fija la frecuencia o la fecha · oe = la ley la exige pero la frecuencia la define la empresa · rec = buena práctica */
  const LEY = {
    d1: ['rec', 'Buena práctica. Apoya el programa de capacitación (Decreto 1072 de 2015, art. 2.2.4.6.11)', 'Tú defines la frecuencia'],
    d2: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.24 (inspección y mantenimiento de equipos). Con vehículos: Res. 40595 de 2022 (PESV)', 'Antes de usar el equipo o el vehículo'],
    d3: ['oe', 'Ley 9 de 1979, art. 122 y Decreto 1072 de 2015, art. 2.2.4.6.24 (EPP)', 'Tú defines la frecuencia'],
    d4: ['ob', 'Res. 4272 de 2021 (trabajo en alturas) y Res. 491 de 2020 (espacios confinados)', 'Antes de cada tarea de alto riesgo'],
    d5: ['rec', 'Buena práctica. Los trabajadores deben reportar peligros (Decreto 1072 de 2015, art. 2.2.4.6.10)', 'Tú defines la frecuencia'],
    d6: ['rec', 'Buena práctica de seguimiento del sistema', 'Tú defines la frecuencia'],
    s1: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.24 (inspecciones sistemáticas)', 'Tú defines la frecuencia'],
    s2: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.24 (mantenimiento y reposición de EPP)', 'Tú defines la frecuencia'],
    s3: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.33 (acciones preventivas y correctivas)', 'Hasta cerrar cada acción'],
    s4: ['oe', 'Res. 0312 de 2019, art. 30 (indicador de ausentismo)', 'El indicador se mide cada mes'],
    s5: ['rec', 'Buena práctica de control de documentos (Decreto 1072 de 2015, art. 2.2.4.6.12)', 'Tú defines la frecuencia'],
    m1: ['ob', 'Res. 2013 de 1986, art. 7 (COPASST o Vigía de SST)', 'Al menos una vez al mes'],
    m2: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.25 (emergencias). La NTC 2885 recomienda revisar extintores cada mes', 'Tú defines la frecuencia (sugerida mensual)'],
    m3: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.24 (inspecciones sistemáticas)', 'Tú defines la frecuencia'],
    m4: ['ob', 'Res. 0312 de 2019, art. 30 (indicadores mínimos)', 'Accidentalidad y ausentismo cada mes; mortalidad y enfermedad laboral cada año'],
    m5: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.8 y Res. 0312 de 2019 (plan anual de trabajo)', 'Tú defines la frecuencia'],
    t1: ['ob', 'Ley 1010 de 2006 y Res. 3461 de 2025 (derogó las 652 y 1356 de 2012)', 'Una reunión ordinaria cada mes y otra cada vez que llegue una queja'],
    t2: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.28 (contratación)', 'Tú defines la frecuencia'],
    e1: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.25 (plan de emergencias y brigada)', 'Tú defines la frecuencia'],
    e2: ['oe', 'Decreto 1072 de 2015, art. 2.2.4.6.11 (capacitación)', 'El programa se revisa al menos una vez al año'],
    e3: ['oe', 'Res. 1843 de 2025 (evaluaciones médicas ocupacionales)', 'Tú defines la frecuencia'],
    a1: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.8 y Res. 0312 de 2019 (plan anual firmado)', 'Al empezar el año'],
    a2: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.8 (rendición de cuentas)', 'Al menos una vez al año'],
    a3: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.11 (inducción, reinducción y capacitación)', 'Inducción antes de empezar a trabajar; el programa, cada año'],
    a4: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.15 (matriz de peligros)', 'Al menos cada año, y cuando haya un accidente mortal o un cambio'],
    a5: ['ob', 'Res. 1843 de 2025, que derogó la 2346 de 2007 (exámenes de ingreso, periódicos y de retiro)', 'Periódicos según el riesgo; confirma la periodicidad con tu médico laboral'],
    a6: ['oe', 'Decreto 1072 de 2015 (requisitos legales) y Res. 0312 de 2019 (matriz legal actualizada)', 'Mantenerla al día; sugerido revisarla cada año'],
    a7: ['ob', 'Res. 0312 de 2019, art. 28 (si el puntaje fue 85% o menos)', 'En julio'],
    a8: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.29 (auditoría, con el COPASST)', 'Al menos una vez al año'],
    a9: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.25 (simulacros)', 'Al menos una vez al año'],
    a10: ['ob', 'Decreto 1072 de 2015, art. 2.2.4.6.31 (revisión por la alta dirección)', 'Al menos una vez al año'],
    a11: ['ob', 'Res. 0312 de 2019, arts. 27 y 28 (registrar en la plataforma del Ministerio del Trabajo)', 'En diciembre'],
    a12: ['ob', 'Res. 0312 de 2019, art. 28 (plan de mejoramiento)', 'En diciembre, con la autoevaluación'],
    'xv-1': ['ob', 'Ley 2050 de 2020 y Res. 40595 de 2022 (PESV)', 'Según el nivel del PESV']
  };
  const LEY_TXT = [
    [/alturas|arneses/i, 'oe', 'Res. 4272 de 2021 (trabajo en alturas)', 'Antes de cada uso'],
    [/químicos \(SGA\)/i, 'oe', 'Decreto 1496 de 2018 (SGA)', 'Tú defines la frecuencia'],
    [/Pausas activas/i, 'oe', 'Ley 1355 de 2009 (las empresas deben promover las pausas activas)', 'Tú defines la frecuencia'],
    [/psicosocial/i, 'ob', 'Res. 2764 de 2022 (batería de riesgo psicosocial)', 'Cada año si el riesgo es alto; cada 2 años si es medio o bajo'],
    [/vehículo|conductores|PESV/i, 'oe', 'Ley 2050 de 2020 y Res. 40595 de 2022 (PESV)', 'Tú defines la frecuencia'],
    [/residuos/i, 'oe', 'Decreto 351 de 2014 (residuos en salud)', 'Tú defines la frecuencia'],
    [/gases|sostenimiento|mina/i, 'ob', 'Decreto 1886 de 2015 (seguridad en minería subterránea)', 'Antes de cada ingreso y según el reglamento minero'],
    [/alimentos/i, 'oe', 'Res. 2674 de 2013 (manipulación de alimentos)', 'Tú defines la frecuencia'],
    [/reglas de oro|dieléctricas/i, 'oe', 'Reglamento Técnico de Instalaciones Eléctricas (RETIE)', 'Antes de cada trabajo eléctrico']
  ];
  const LEY_K = { ob: '⚖️ Obligatoria por ley', oe: '⚖️ Obligatoria', rec: '💡 Recomendada', iso: '📘 Requisito ISO 9001' };
  function leyDe(a) {
    const q = NQ.LEY[a.id]; if (q) return { k: q[0], ley: q[1], pl: q[2] };
    const b = LEY[a.id]; if (b) return { k: b[0], ley: a.tag === 'INTEGRADO' ? b[1] + ' · ISO 9001:2026' : b[1], pl: b[2] };
    const t = LEY_TXT.find(x => x[0].test(a.t)); return t ? { k: t[1], ley: t[2], pl: t[3] } : { k: 'rec', ley: 'Buena práctica para el sector', pl: 'Tú defines la frecuencia' };
  }
  const leyHtml = a => { const l = leyDe(a); return `${a.tag && V9() === 'int' ? NQ.tagHtml(a.tag) : ''}<small class="pn-ley ${l.k}" title="${esc(l.ley)}">${LEY_K[l.k]} · ${esc(l.pl)}</small><small class="pn-ley-f">${esc(l.ley)}</small>`; };
  /* Obligaciones que no tienen fecha fija: se hacen cuando pasa algo o cada 2 años */
  const EVENTOS = [
    ['🚑', 'Reportar el accidente o la enfermedad laboral a la ARL y a la EPS', 'Dentro de los 2 días hábiles siguientes', 'Res. 156 de 2005 y Decreto 1295 de 1994, art. 62'],
    ['🔎', 'Investigar el accidente o incidente de trabajo', 'Dentro de los 15 días siguientes', 'Res. 1401 de 2007', 'F07'],
    ['🗳️', 'Elegir el COPASST o el Vigía de SST', 'Cada 2 años', 'Res. 2013 de 1986 y Decreto 1295 de 1994, art. 63'],
    ['🤝', 'Elegir el Comité de Convivencia Laboral', 'Cada 2 años', 'Res. 3461 de 2025'],
    ['🩺', 'Examen médico de ingreso y de retiro', 'Antes de empezar y al terminar el contrato', 'Res. 1843 de 2025'],
    ['🎓', 'Inducción en SST a cada trabajador nuevo', 'Antes de empezar a trabajar', 'Decreto 1072 de 2015, art. 2.2.4.6.11']
  ];
  const eventosHtml = () => `<details class="pn-fq" style="--c:#c0392b"><summary><span class="pn-fq-e">📌</span><span class="pn-fq-n">Cuando ocurra y cada 2 años<small>Obligaciones con plazo de ley que no van en el calendario</small></span></summary><ul class="pn-ac">${EVENTOS.map(([e, t, pl, ley, fm]) => `<li class="pn-prog-li"><span><b>${e} ${esc(t)}</b><small class="pn-ley ob">⚖️ ${esc(pl)}</small><small class="pn-ley-f">${esc(ley)}</small></span>${fm && FMTA.some(f => f.id === fm) ? `<span class="pn-ac-b"><button class="doc" data-ver="${fm}">📄 ${FID(fm)}</button></span>` : ''}</li>`).join('')}</ul></details>`;
  /* Actividades de la empresa según su clasificación: sector, riesgo, trabajadores y vehículos */
  function actsEmp(todas) {
    const sc = sectorDe(), r = D.empresa.riesgo || '', n = parseInt(D.empresa.trabajadores, 10) || 0, veh = parseInt(D.empresa.vehiculos, 10) || 0;
    const bajo = (r === 'I' || r === 'II') && (!sc || /Servicios|Educación|Comercio/.test(sc.n));
    const v = V9(), L = v === '9001' ? [] : ACTS_BASE.filter(a => !(bajo && (a.id === 'd4' || a.id === 'd3'))).map(a => {
      if (a.id === 'd2' && !veh) return { ...a, t: 'Inspección preoperacional de equipos y herramientas' };
      if (a.id === 'm1' && n && n < 10) return { ...a, t: 'Revisión mensual del Vigía de SST y su registro' };
      return a;
    });
    if (v !== '9001') (ACTS_SECTOR[sc && sc.n] || []).forEach(([f, t, fm, it, m], i) => L.push({ f, id: 'x' + SECTORES.indexOf(sc) + '-' + i, fm: fm || undefined, t, it, m }));
    if (v !== '9001' && veh >= 10 && !(sc && /Transporte/.test(sc.n))) L.push({ f: 'm', id: 'xv-1', fm: 'F22', t: 'Seguimiento al Plan Estratégico de Seguridad Vial', it: 'H4' });
    /* Calidad (ISO 9001): en el integrado, lo común se hace una sola vez */
    const INT_T = { s3: 'Seguimiento a las acciones correctivas (SST y calidad)', m4: 'Medir los indicadores del mes (SST y procesos de calidad)', a8: 'Auditoría interna integrada (calidad y SST)', a10: 'Revisión por la dirección integrada' };
    if (v !== '45001') NQ.ACTS.forEach(q => { if (v === 'int' && q.sh) { const i = L.findIndex(x => x.id === q.sh); if (i >= 0) { L[i] = { ...L[i], t: INT_T[q.sh] || L[i].t, tag: 'INTEGRADO' }; return; } } L.push({ ...q, it: v === 'int' && SHQ[q.it] ? SHQ[q.it] : q.it, tag: 'ISO_9001' }); });
    const FQ = D.freqs || {}, hoyM = new Date().getMonth();
    const L2 = L.map(a => FQ[a.id] && FQ[a.id] !== a.f ? { ...a, f: FQ[a.id], base: a.f, m: FQ[a.id] === 'a' ? (a.m ?? hoyM) : a.m } : a).filter(a => a.f !== 'x' || todas);
    const ord = 'dsmteax'; return L2.sort((x, y) => ord.indexOf(x.f) - ord.indexOf(y.f));
  }
  const FREQ = [
    { f: 'd', n: 'Diarias', e: '☀️', c: '#f26b1d' },
    { f: 's', n: 'Semanales', e: '📆', c: '#e6261f' },
    { f: 'm', n: 'Mensuales', e: '🗓️', c: '#1a8fd6' },
    { f: 't', n: 'Trimestrales', e: '🔁', c: '#7a4fd6' },
    { f: 'e', n: 'Semestrales', e: '🌓', c: '#00a05a' },
    { f: 'a', n: 'Anuales', e: '📅', c: '#0b2f6b' }
  ];
  function periodo(f, d = new Date()) {
    const y = d.getFullYear(), m = d.getMonth();
    if (f === 'd') return `${y}-${m + 1}-${d.getDate()}`;
    if (f === 's') { const t = new Date(Date.UTC(y, m, d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return `${t.getUTCFullYear()}-S${Math.ceil(((t - y1) / 864e5 + 1) / 7)}`; }
    if (f === 'm') return `${y}-${m + 1}`;
    if (f === 't') return `${y}-T${Math.floor(m / 3) + 1}`;
    if (f === 'e') return `${y}-E${m < 6 ? 1 : 2}`;
    return `${y}`;
  }
  const PER_TXT = { d: () => 'hoy', s: () => 'esta semana', m: () => 'este mes', t: () => `trimestre ${Math.floor(new Date().getMonth() / 3) + 1}`, e: () => `semestre ${new Date().getMonth() < 6 ? 1 : 2}`, a: () => `año ${new Date().getFullYear()}` };
  const hecha = (a, A) => A[a.id] === periodo(a.f);
  let openFreq = 'd', progFq = false;
  function actRow(a, A, c) {
    const ok = hecha(a, A), hoyM = new Date().getMonth(), late = a.f === 'a' && !ok && a.m < hoyM, now = a.f === 'a' && a.m === hoyM;
    if (progFq) return `<li class="pn-prog-li"><span><b>${esc(a.t)}</b><small>${a.base ? 'Cambiada por ti · antes ' + FREQ.find(x => x.f === a.base).n.toLowerCase() : 'Frecuencia sugerida'}</small>${leyHtml(a)}</span><select data-fq-set="${a.id}" aria-label="Frecuencia de ${esc(a.t)}">${[...FREQ.map(x => [x.f, x.n.replace(/s$/, '').replace(/le$/, 'l')]), ['x', 'No aplica']].map(([v, n]) => `<option value="${v}"${a.f === v ? ' selected' : ''}>${n}</option>`).join('')}</select></li>`;
    return `<li class="${ok ? 'ok' : late ? 'late' : now ? 'now' : ''}"><label><input type="checkbox" data-ak="${a.id}"${ok ? ' checked' : ''}><span><b>${esc(a.t)}</b><small>${a.f === 'a' ? `${MESES[a.m]}${late ? ' · vencida' : now ? ' · este mes' : ''} · ` : ''}ISO ${esc((ITEMS().find(x => x.id === a.it) || {}).iso || '')} · ${a.it}</small>${leyHtml(a)}</span></label><span class="pn-ac-b">${a.go ? `<a ${a.go}>${a.gt}</a>` : ''}${a.fm ? `<button class="doc" data-ver="${a.fm}" data-act="${esc(a.t)}" title="${esc((FMTA.find(f => f.id === a.fm) || {}).t || '')}">📄 ${FID(a.fm)}</button>` : `<button class="doc ev" data-ov="item:${a.it}">📋 Evidencia</button>`}<button class="iso" data-ov="item:${a.it}">📖 Norma</button></span></li>`;
  }
  function controlHtml() {
    const A = load(LSA, {});
    const hoyAll = actsEmp().filter(a => a.f === 'd'), hoyOk = hoyAll.filter(a => hecha(a, A)).length;
    const sec = FREQ.map(F => {
      const L = actsEmp().filter(a => a.f === F.f), ok = L.filter(a => hecha(a, A)).length, pc = L.length ? Math.round(ok * 100 / L.length) : 100;
      const late = F.f === 'a' ? L.filter(a => !hecha(a, A) && a.m < new Date().getMonth()).length : 0;
      return `<details class="pn-fq" style="--c:${F.c}" data-fq="${F.f}"${openFreq === F.f ? ' open' : ''}><summary><span class="pn-fq-e">${F.e}</span><span class="pn-fq-n">${F.n}<small>${PER_TXT[F.f]()} · ${ok} de ${L.length} hechas${late ? ` · <b style="color:#e6261f">${late} vencidas</b>` : ''}</small></span><span class="pn-fase-p"><i style="--p:${pc}%"></i><em>${pc}%</em></span></summary><ul class="pn-ac">${L.map(a => actRow(a, A, F.c)).join('') || '<li class="pn-prog-li"><span><small>No tienes actividades con esta frecuencia.</small></span></li>'}</ul><button class="pn-fq-mic" data-say-fq="${F.f}"><span>${ic.mic}</span>Lina, ¿qué actividades ${F.f === 'd' ? 'tengo hoy' : 'son'}?</button></details>`;
    }).join('');
    return `<div class="pn-hero pn-hero-norma"><button class="pn-hero-hit" data-proc="${T9() ? 'lina11' : 'asis45'}" aria-label="Ver el video de Lina, tu asistente virtual"></button><img src="app/img/fondo-planta.jpg" alt="" class="pn-hero-bg"><img src="app/img/${T9() ? 'lina-9001' : 'asistente'}.jpg" alt="Lina, tu asistente virtual" class="pn-hero-p pn-hero-n"><button class="pn-hero-vid" data-proc="${T9() ? 'lina11' : 'asis45'}">${ic.play} Ver video</button><span class="pn-hero-t"><b>Lina</b> · tu asistente virtual</span><span class="pn-hero-k pn-hk2">Hoy: ${hoyOk} de ${hoyAll.length} hechas</span><span class="pn-hero-bt"><span class="pn-hb-row"><a href="#admin" data-adm="indicadores">📊 Indicadores</a><a href="#usuario" data-card="rep">📝 Reporte</a></span><button data-chat="1">💬 Preguntar a Lina</button></span></div>
      <h3 class="pn-sec">🗂️ Actividades del año</h3>
      <p class="pn-ref" style="margin:-4px 0 10px">${T45() ? '<span class="pn-ley ob">⚖️ Obligatoria por ley</span> la norma fija el plazo. <span class="pn-ley oe">⚖️ Obligatoria</span> la ley la exige y tú defines cada cuánto. <span class="pn-ley rec">💡 Recomendada</span> buena práctica. ' : ''}${T9() ? '<span class="pn-ley iso">📘 Requisito ISO 9001</span> lo pide la norma para certificarse; tú defines cada cuánto. ' : ''}Debajo de cada actividad va la norma que la pide. Marca cada actividad cuando la hagas. Se reinicia sola cada día, semana, mes, trimestre, semestre o año. A la derecha: 📄 el formato que necesitas (o 📋 la evidencia) y 📖 lo que pide la norma.</p>
      <p class="pn-acts" style="margin:0 0 10px"><button class="${progFq ? 'pn-save' : ''}" data-prog-fq="1">⏱️ ${progFq ? 'Listo, guardar frecuencias' : 'Programar frecuencias'}</button>${progFq && Object.keys(D.freqs || {}).length ? '<button data-fq-reset="1">Volver a las sugeridas</button>' : ''}</p>
      ${progFq ? '<p class="pn-help" style="margin:-4px 0 10px">Elige cada cuánto haces cada actividad. Si no aplica a tu empresa, elige «No aplica». Puedes cambiarlo cuando quieras.</p>' : ''}
      <div class="pn-phva">${sec}${T45() ? eventosHtml() : ''}${progFq ? (() => { const X = actsEmp(true).filter(a => a.f === 'x'); return X.length ? `<details class="pn-fq" open style="--c:#8a94a8"><summary><span class="pn-fq-e">🚫</span><span class="pn-fq-n">No aplican<small>${X.length} actividad${X.length > 1 ? 'es' : ''}</small></span></summary><ul class="pn-ac">${X.map(a => actRow(a, A, '#8a94a8')).join('')}</ul></details>` : ''; })() : ''}</div>
      <h3 class="pn-sec" id="pn-sec-chat">💬 Consultar a Lina</h3><p class="pn-acts" style="margin:0 0 10px"><a href="#usuario" data-card="con">📚 Ver documentos vigentes</a></p>`;
  }


  function iaHtml() {
    const msgs = D.chat.length ? D.chat : [{ de: 'peter', t: `¡Hola! Soy Lina, tu copiloto ${V9() === '9001' ? 'de calidad' : V9() === 'int' ? 'del sistema integrado' : 'de SST'}. Pregúntame cómo hacer cualquier parte del ${SG()} de ${E().nombre || 'tu empresa'} y te guío paso a paso, con el formato para descargar.` }];
    return controlHtml() + `<div class="pn-chat" id="pn-chat">${msgs.map(m => m.de === 'tu' ? `<p class="pn-me">${esc(m.t)}</p>` : `<div class="pn-pt"><img src="app/img/${T9() ? 'lina-cara' : 'asistente-cara'}.jpg" alt="" onerror="this.onerror=null;this.src='app/img/peter.jpg'"><div class="pn-bub${m.wait ? ' wait' : ''}"><p>${esc(m.t)}</p>${(m.p || []).length ? `<ol>${m.p.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${m.f || m.it || m.go || m.clip ? `<p class="pn-acts">${m.clip ? `<button data-clip="${m.clip}">▶ Ver videoclip</button>` : ''}${m.it ? `<a href="#requisitos" data-item="${m.it}">Ver en la ruta</a>` : ''}${m.f ? `<a href="#documentos" data-fmt="${m.f}">Formato ${FID(m.f)}</a>` : ''}${m.go ? `<a href="#${m.go}">Ir a ${m.go}</a>` : ''}</p>` : ''}${m.src ? `<small>Fuente: ${esc(m.src)}</small>` : ''}</div></div>`).join('')}</div>
      <div class="pn-sug">${SUGS().map(s => /45001\?$/.test(s) ? `<button data-clip="imp">▶ ${esc(s)}</button>` : `<button data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <form class="pn-ask" id="pn-ask"><input id="pn-q" type="text" placeholder="Escribe tu consulta…" autocomplete="off" aria-label="Pregunta para Lina">${X.V.dict ? `<button type="button" class="pn-mic" id="pn-mic" aria-label="Preguntar por voz">${ic.mic}</button>` : ''}<button class="pn-send" aria-label="Enviar">${ic.send}</button></form>
      ${D.chat.length ? '<p class="pn-help"><button class="pn-link" data-clear="1">Borrar conversación</button></p>' : ''}`;
  }

  /* ---------- armado ---------- */
  let root = null, mod = null, ovK = null, openFase = null;
  const MODHTML = { empresa: empresaHtml, diagnostico: diagHtml, requisitos: reqHtml, documentos: docsHtml, seguimiento: segHtml, asistente: iaHtml };
  /* Encabezado de la portada (logo EmiLink + norma), saludo con el eslogan y marca al pie: iguales en Inicio y en Asistente */
  const topHtml = (al, atras) => `<header class="pn-top"><button class="pn-ic" data-menu="1" aria-label="Menú">${ic.menu}</button>${atras ? `<a href="#inicio" class="pn-ic pn-atras" data-atras="1" aria-label="Volver a la página anterior">‹</a>` : ''}<span class="pn-logo"><img src="app/img/emilink-mark-blanco.jpg" alt="EmiLink" class="pn-el"><span><b>EmiLink</b><em>${V9() === 'int' ? 'ISO 45001 · 9001' : NQ.NOMBRE[V9()]}</em></span></span><a class="pn-ic pn-bell" href="#seguimiento" aria-label="Pendientes: ${al}">${ic.bell}${al ? `<i>${al}</i>` : ''}</a><button class="pn-ic pn-salir" data-salir="1" aria-label="Salir del sistema"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg><small>Salir</small></button></header>`;
  const holaHtml = () => (SRV.off ? '<p class="pn-off">🔌 <b>El computador está apagado.</b> Puedes entrar y consultar todo. Para guardar documentos en el PC, enciéndelo; los cambios que hagas aquí se pasan solos cuando vuelva.</p>' : '') + `<h1 class="pn-hola">${E().logo ? `<img src="${E().logo}" alt="" class="pn-hola-logo">` : ''}<span class="pn-hola-t">¡Hola!<span>${esc(E().comercial || E().nombre || 'Tu empresa')}</span>${E().eslogan ? `<em>${esc(E().eslogan)}</em>` : ''}</span></h1>`;
  const brandHtml = () => `<footer class="pn-brand"><img src="app/img/emilink-blanco.jpg" alt="EmiLink IA &amp; Tech · Conecta. Automatiza. Evoluciona."><small class="pn-copia" data-copia="1"></small></footer>`;
  /* Dice si este celular ya tiene la copia para abrir sin el PC */
  async function verCopia() {
    const el = document.querySelector('[data-copia]'); if (!el) return;
    let t = '';
    if (!('serviceWorker' in navigator) || !window.isSecureContext) t = '⚠️ Copia sin PC: no disponible en esta dirección (' + location.host + '). Entra por la dirección de Tailscale (https://…ts.net).';
    else { try { const ok = (await caches.keys()).some(k => k.startsWith('emilink-')) && !!navigator.serviceWorker.controller; t = ok ? '✅ Copia sin PC lista en este celular' : '⏳ Guardando la copia sin PC… deja la app abierta unos segundos y vuelve a abrirla'; } catch { t = ''; } }
    el.textContent = t;
  }
  function hub() {
    const a = avance(), al = pendientes().length;
    return `<div class="pn pn-hub">
      ${topHtml(al)}
      <main class="pn-body">
        ${holaHtml()}
        ${NQ.barra()}
        ${V9() === '9001' ? `<div class="pn-hero pn-hero-norma"><button class="pn-hero-hit" data-clip="lina3" aria-label="Ver a Lina: por qué importa la ISO 9001"></button><img src="app/img/fondo-planta.jpg" alt="" class="pn-hero-bg"><img src="app/img/lina-9001.jpg" alt="Lina, guía ISO 9001" class="pn-hero-p pn-hero-n"><span class="pn-hero-t"><b>Lina</b> · tu guía ISO 9001</span><a href="#ruta" class="pn-hero-ruta">📚 Ruta ISO 9001</a><button class="pn-hero-pl" data-clip="lina3">${ic.play} ¿Por qué importa?</button></div>` : V9() === 'int' ? `<div class="pn-hero pn-hero-duo"><button class="pn-hero-hit" data-clip="bien" aria-label="Ver la bienvenida de Peter"></button><img src="app/img/fondo-planta.jpg" alt="" class="pn-hero-bg"><img src="app/img/lina-9001.jpg" alt="Lina, guía ISO 9001" class="pn-hero-p2"><button class="pn-hero-hit2" data-clip="lina3" aria-label="Ver a Lina: por qué importa la ISO 9001"></button><img src="app/img/peter.jpg" alt="Peter, guía ISO 45001" class="pn-hero-p"><span class="pn-duo-l l1">Lina · Calidad</span><span class="pn-duo-l l2">Peter · SST</span><span class="pn-hero-t"><b>Peter y Lina</b>tus guías ISO 45001 y 9001</span><a href="#ruta" class="pn-hero-ruta">📚 Ruta integrada</a><button class="pn-hero-pl" data-clip="bien">${ic.play} Peter</button><button class="pn-hero-pl pn-hero-pl2" data-clip="lina3">${ic.play} Lina</button></div>`
        : `<div class="pn-hero"><button class="pn-hero-hit" data-clip="bien" aria-label="Ver la bienvenida de Peter"></button><img src="app/img/fondo-planta.jpg" alt="" class="pn-hero-bg"><img src="app/img/peter.jpg" alt="Peter, guía ISO 45001" class="pn-hero-p"><span class="pn-hero-t"><b>Peter</b> · ${V9() === 'int' ? 'tu guía en SST · Lina, en calidad' : 'tu guía ISO 45001'}</span><a href="#ruta" class="pn-hero-ruta">📚 ${V9() === 'int' ? 'Ruta integrada' : 'Ruta ISO 45001'}</a><button class="pn-hero-pl" data-clip="bien">${ic.play} Bienvenida</button></div>`}
        <button class="ln-hub${T9() ? '' : ' p45'}" data-proc="${T9() ? 'lina10' : 'proc45'}"><img src="${CLIPS[T9() ? 'lina10' : 'proc45'].poster}" alt=""><span><b>Implementación de la norma, paso a paso</b><small>${T9() ? 'Lina te explica cada parte de EmiLink' : 'Peter te explica cada parte de EmiLink'}</small></span><em>${T9() || LINA.P45.ok ? `${ic.play} Ver video` : '🔊 Escuchar'}</em></button>
        <nav class="pn-grid">${MODS.map(m => `<a href="#${m.id}" class="pn-tile">${m.i}<span>${m.t}</span></a>`).join('')}</nav>
        <a class="pn-av" href="#seguimiento"><span>Avance de implementación</span><i style="--p:${a}%"></i><b>${a}%</b></a>
        <div class="pn-mini one"><a href="#asistente">📋 Ver mis pendientes</a></div>
        ${brandHtml()}
      </main>${menuHtml()}${ovHtml()}</div>`;
  }
  function menuHtml() {
    return `<div class="pn-drw" id="pn-drw" hidden><nav class="pn-drw-b"><p class="pn-drw-h"><img src="app/img/emilink-mark-blanco.jpg" alt="" class="pn-el"><b>EmiLink · ${V9() === 'int' ? 'Sistema integrado' : NQ.NOMBRE[V9()]}</b></p>
      <a href="#inicio">🏠 Inicio</a>${MODS.map(m => `<a href="#${m.id}">${m.n}. ${m.t}</a>`).join('')}
      ${R().FASES.map(f => `<p class="pn-drw-f" style="--c:${f.c}">${f.n.toUpperCase()}</p>${f.items.map(it => `<a href="#requisitos" data-item="${it.id}">${esc(it.t)}${FMT_DE[it.id] ? '<em class="pn-ia">IA</em>' : ''}</a>`).join('')}`).join('')}
      <hr><a href="#ruta">📚 Ruta ${V9() === 'int' ? 'integrada' : NQ.NOMBRE[V9()]}: marco normativo y PHVA</a><a href="#asistente">🤖 Asistente IA: tareas, reportes y consola</a>
      <hr>${T45() ? '<button data-clip="bien">▶ Bienvenida de Peter</button><button data-clip="epp">▶ Mis elementos de protección</button><button data-clip="imp">▶ ¿Por qué importa la ISO 45001?</button>' : ''}${T9() ? '<button data-clip="lina3">▶ Lina · ¿Por qué importa la ISO 9001?</button><button data-ln-lista="1">🎬 Todos los videos de Lina</button>' : ''}<hr><button data-salir="1">🚪 Salir del sistema</button></nav></div>`;
  }
  const ovHtml = () => `<div class="pn-ov" id="pn-ov" hidden><div class="pn-ov-b"><button class="pn-x" data-close="1" aria-label="Cerrar">×</button><h3 id="pn-ov-t"></h3><div id="pn-ov-c"></div></div></div>`;
  function modPage() {
    const m = MODS.find(x => x.id === mod);
    if (mod === 'asistente') { const al = pendientes().length;
      return `<div class="pn pn-mod pn-mod-as">${topHtml(al, true)}<nav class="pn-tabs">${MODS.map(x => `<a href="#${x.id}"${x.id === mod ? ' aria-current="page"' : ''}>${x.i}<span>${x.t}</span></a>`).join('')}</nav>
      <main class="pn-mb" id="pn-mb"></main>${menuHtml()}${ovHtml()}</div>`; }
    return `<div class="pn pn-mod"><header class="pn-mh"><span class="pn-mh-l"><button class="pn-ic" data-menu="1" aria-label="Menú">${ic.menu}</button><a href="#inicio" class="pn-back" aria-label="Volver al inicio">‹</a></span><span class="pn-mh-c"><span class="pn-mh-i">${m.i}</span><b>${m.n} · ${m.t}</b></span><span class="pn-mh-r"><button class="pn-ic pn-salir" data-salir="1" aria-label="Salir del sistema"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg><small>Salir</small></button></span></header>
      <nav class="pn-tabs">${MODS.map(x => `<a href="#${x.id}"${x.id === mod ? ' aria-current="page"' : ''}>${x.i}<span>${x.t}</span></a>`).join('')}</nav>
      ${SRV.off ? '<p class="pn-off pn-off-m">🔌 <b>El computador no contesta.</b> Puedes consultar; para guardar en el PC abre la ventana negra y enciende Tailscale en el celular.</p>' : ''}${NQ.barra()}<main class="pn-mb" id="pn-mb">${MODHTML[mod]()}</main>${menuHtml()}${ovHtml()}</div>`;
  }
  function rerender() { if (!root) return; sinCortar(() => { root.innerHTML = mod ? modPage() : hub(); if (mod === 'asistente') pintaMod(); }); setTimeout(verCopia, 300); elegirNorma(); }
  /* Con las dos normas: al entrar se elige con cuál trabajar, y solo salen sus formatos y pasos. Se cambia arriba (ISO 45001 · ISO 9001 · Integrado). */
  function elegirNorma() {
    if (NQ.cfg() !== 'ambas' || document.getElementById('nm-elige')) return;
    try { if (sessionStorage.getItem('norma-elegida')) return; } catch { return; }
    const d = document.createElement('div'); d.id = 'nm-elige'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Elegir norma');
    d.innerHTML = `<div class="nm-el-c"><img src="app/img/iso-9001-45001.jpg" alt=""><h2>¿Con qué norma vas a trabajar?</h2><p>Solo verás los formatos y pasos de la norma que elijas. La puedes cambiar arriba cuando quieras.</p>${[['45001', '🦺', 'ISO 45001', 'Seguridad y salud en el trabajo · formatos F'], ['9001', '📘', 'ISO 9001', 'Gestión de la calidad · formatos Q'], ['int', '🔗', 'Integrado', 'Las dos normas, cada una en su sección']].map(([v, ic2, t, sub]) => `<button data-el="${v}" class="nm-el-${v}"><span>${ic2}</span><b>${t}</b><small>${sub}</small></button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-el]'); if (!b) return; NQ.setVista(b.dataset.el); try { sessionStorage.setItem('norma-elegida', b.dataset.el); } catch { } d.remove(); rerender(); });
    document.body.appendChild(d);
  }
  /* Botones de la entrada: abre el Inicio de la norma elegida */
  function abrirNorma(v) {
    NQ.abrir(v); try { sessionStorage.setItem('norma-elegida', v); } catch { }
    document.getElementById('nm-elige')?.remove();
    if (window.SYNC && SYNC.recarga) { location.hash = '#inicio'; return location.reload(); }   /* llegaron cambios del PC durante la entrada */
    if (mod || !root) location.hash = '#inicio'; else rerender();
  }
  function renderMod(down) { if (!root || !mod) return; sinCortar(() => pintaMod(down)); }
  function pintaMod(down) { const mb = root.querySelector('#pn-mb'), sc = mb.scrollTop; mb.innerHTML = mod === 'asistente' ? holaHtml() + NQ.barra() + MODHTML[mod]() + brandHtml() : MODHTML[mod](); mb.scrollTop = sc; if (mod === 'asistente') { const c = root.querySelector('#pn-chat'); if (down && c && c.lastElementChild) c.lastElementChild.scrollIntoView({ block: 'end' }); bindAsk(); } }
  function sheet(t, html) { const o = root.querySelector('#pn-ov'); root.querySelector('#pn-ov-t').textContent = t; root.querySelector('#pn-ov-c').innerHTML = html; o.hidden = false; }
  /* Videos que se ven arriba y pequeños, en lugar de la portada, para dejar a la vista lo de abajo (los 6 módulos o las actividades) */
  const ARRIBA = {
    lina10: ['Implementación de la norma, paso a paso', 'Lina te explica. Abajo tienes los módulos: toca uno para entrar.'],
    proc45: ['Implementación de la norma, paso a paso', 'Peter te explica. Abajo tienes los módulos: toca uno para entrar.'],
    asis45: ['Lina, tu asistente virtual', 'Lina te cuenta cómo te ayuda. Abajo siguen tus actividades.'],
    lina11: ['Lina, tu asistente virtual', 'Lina te cuenta cómo te ayuda. Abajo siguen tus actividades.']
  };
  async function videoArriba(id) {
    const C = CLIPS[id], hero = root.querySelector('.pn-hero'); if (!hero || root.querySelector('#ln-in')) return;
    if (C.ok !== false && SRV.off && !(window.videoGuardado && await window.videoGuardado(C.src))) return toast('🔌 Este video aún no está guardado en el celular. Ábrelo una vez con el computador encendido');
    X.hush();
    const d = document.createElement('section'); d.id = 'ln-in'; d.className = 'ln-in'; d.setAttribute('aria-label', C.t); d.dataset.v = id; if (id === 'proc45' || id === 'asis45') d.classList.add('p45');
    if (C.ok === false) d.innerHTML = `<img src="${C.poster}" alt=""><div><b>${ARRIBA[id][0]}</b><span class="ln-tag">🎬 Video próximamente</span><div class="ln-in-g">${C.g.map(x => `<p>${esc(x)}</p>`).join('')}</div><button data-ln-say="${id}">🔊 Escuchar</button> <button data-proc-x="1" aria-label="Cerrar">✕</button></div>`;
    else d.innerHTML = `<video src="${C.src}" poster="${C.poster}" controls playsinline></video><div><b>${ARRIBA[id][0]}</b><p>${ARRIBA[id][1]}</p><button data-proc-x="1">✕ Cerrar video</button></div>`;
    const v = d.querySelector('video'); if (v) v.onended = cerrarArriba; if (v) v.onerror = () => { cerrarArriba(); toast('No se pudo cargar el video. Revisa la conexión con el PC'); };
    hero.before(d); root.querySelector('.pn').classList.add('ln-on'); root.querySelectorAll('.pn, .pn-body, .pn-mb').forEach(x => { x.scrollTop = 0; }); scrollTo(0, 0);
    if (v) v.play().catch(() => { }); else LINA.decir(d.querySelector('[data-ln-say]'));
  }
  function cerrarArriba() { const d = root && root.querySelector('#ln-in'); if (!d) return; const v = d.querySelector('video'); if (v) { v.onerror = null; v.pause(); } else X.hush(); d.remove(); root.querySelector('.pn').classList.remove('ln-on'); }
  /* Vuelve a dibujar la pantalla sin cortar el video que está corriendo arriba */
  function sinCortar(dibuja) {
    const vp = root.querySelector('#ln-in'), vd = vp && vp.querySelector('video'), corre = vd && !vd.paused; dibuja();
    const hero = vp && root.querySelector('.pn-hero'); if (!hero || vp.dataset.v !== (mod ? (T9() ? 'lina11' : 'asis45') : (T9() ? 'lina10' : 'proc45'))) { if (vp && !vd) X.hush(); return; }
    if (!vp.isConnected) hero.before(vp); root.querySelector('.pn').classList.add('ln-on'); if (corre) vd.play().catch(() => { });
  }
  async function clip(c) { if (root.querySelector('#ln-in')) cerrarArriba(); const C = CLIPS[c]; if (C.ok === false) { X.hush(); return sheet(C.t, LINA.pronto(C)); } if (SRV.off && !(window.videoGuardado && await window.videoGuardado(C.src))) return toast('🔌 Este video aún no está guardado en el celular. Ábrelo una vez con el computador encendido'); X.hush(); sheet(C.t, `<video src="${C.src}" poster="${C.poster}" controls autoplay playsinline></video>`); const v = root.querySelector('#pn-ov video'); if (!v) return; v.onerror = () => toast(SRV.off ? '🔌 Los videos se ven con el computador encendido' : 'No se pudo cargar el video. Revisa la conexión con el PC'); v.play().catch(() => { }); }
  function closeOv() { const o = root.querySelector('#pn-ov'); X.hush(); o.querySelectorAll('video').forEach(v => v.pause()); o.hidden = true; }
  function bindAsk() {
    const f = root.querySelector('#pn-ask'); if (!f) return;
    f.onsubmit = e => { e.preventDefault(); const i = root.querySelector('#pn-q'); const t = i.value; i.value = ''; preguntar(t); };
    const m = root.querySelector('#pn-mic');
    if (m) m.onclick = () => { if (m.classList.contains('on')) { X.V.dict.stop(); return; } cerrarArriba(); let buf = ''; X.V.onDict = (t, a, r) => { if (t === 'partial') root.querySelector('#pn-q').value = (buf + ' ' + a).trim(); if (t === 'final') buf = (buf + ' ' + a).trim(); if (t === 'state') { m.classList.toggle('on', a === 'listening'); if (a !== 'listening') { X.V.onDict = null; if (buf) { root.querySelector('#pn-q').value = ''; preguntar(buf); } else toast(r === 'not-allowed' ? 'Sin permiso de micrófono. Toca el candado junto a la dirección y permite el micrófono.' : 'No te escuché. Toca el micrófono y habla de nuevo.'); } } }; X.hush(); X.V.dict.start().catch(e => { m.classList.remove('on'); X.V.onDict = null; toast(e && e.code === 'not_granted' ? 'Sin permiso de micrófono. Toca el candado junto a la dirección y permite el micrófono.' : 'No pude activar el micrófono. Puedes escribir tu pregunta.'); }); };
  }
  addEventListener('hashchange', ev => { try { const o = new URL(ev.oldURL).hash || '#inicio'; if (o !== location.hash) sessionStorage.setItem('pn-prev', o); } catch { } });
  function onClick(e) {
    const at = e.target.closest('[data-atras]'); if (at) { e.preventDefault(); const pv = sessionStorage.getItem('pn-prev'); location.hash = pv && pv !== location.hash ? pv : '#inicio'; return; }
    const t = e.target.closest('button,a'); if (t && t.dataset.vista) { NQ.setVista(t.dataset.vista); return rerender(); }
    if (t && t.dataset.normas) { D.empresa.normas = t.dataset.normas; NQ.soloEmpresa(); save(); toast(t.dataset.normas === 'ambas' ? 'Listo: sistema integrado. Usa la barra de arriba para cambiar de norma.' : `Listo: ${NQ.NOMBRE[t.dataset.normas]}`); return rerender(); }
    if (!t) { if (e.target.id === 'pn-drw') e.target.hidden = true; if (e.target.id === 'pn-ov') closeOv(); return; }
    if (t.dataset.pend) { try { sessionStorage.setItem('abrir-pendientes', '1'); } catch { } }
    if (t.dataset.adm) { try { sessionStorage.setItem('abrir-admin', t.dataset.adm); } catch { } }
    if (t.dataset.card) { try { sessionStorage.setItem('abrir-card', t.dataset.card); } catch { } }
    if (t.dataset.ov && t.dataset.ov.startsWith('item:')) { ovK = t.dataset.ov; const ids = ovK.slice(5).split(','); if (ids.length === 1) { const it = ITEMS().find(x => x.id === ids[0]); return sheet(`${it.id} · ${it.t}`, itemOvHtml(it.id)); } return sheet(t.dataset.tt || ids.join(' · '), multiOvHtml(ids)); }
    if (t.dataset.ov === 'cal') { ovK = 'cal'; return sheet('📅 Calendario del año', calHtml(true)); }
    if (t.dataset.ov) { ovK = t.dataset.ov; return ovK === 'tareas' ? sheet('📋 Pendientes', tareasHtml()) : sheet('📈 Seguimiento de procesos', planHtml()); }
    if (t.dataset.chat) { const q = root.querySelector('#pn-q'); root.querySelector('#pn-sec-chat')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); q && setTimeout(() => q.focus({ preventScroll: true }), 400); return; }
    if (t.dataset.menu) { root.querySelector('#pn-drw').hidden = false; return; }
    if (t.closest('#pn-drw') && t.tagName === 'A') root.querySelector('#pn-drw').hidden = true;
    if (t.dataset.lnLista) { root.querySelector('#pn-drw').hidden = true; return sheet('🎬 Videos de Lina · ISO 9001', LINA.lista()); }
    if (t.dataset.lnSay) return LINA.decir(t);
    if (t.dataset.proc) return videoArriba(t.dataset.proc);
    if (t.dataset.procX) return cerrarArriba();
    if (t.dataset.clip) { root.querySelector('#pn-drw').hidden = true; return clip(t.dataset.clip); }
    if (t.dataset.close) return closeOv();
    if (t.dataset.d) { D.diag[t.dataset.d] = D.diag[t.dataset.d] === t.dataset.v ? undefined : t.dataset.v; save(); return renderMod(); }
    if (t.dataset.item) { openItem = t.dataset.item; const it = ITEMS().find(i => i.id === openItem); openCap = it ? capOf(it) : null; sessionStorage.setItem('pn-focus', 'it-' + openItem); }
    if (t.dataset.fmt) { hlFmt = t.dataset.fmt; sessionStorage.setItem('pn-focus', 'fmt-' + hlFmt); }
    if (t.dataset.ver) { f28Pre = t.dataset.act || ''; return verFmt(FMTA.find(f => f.id === t.dataset.ver)); }
    if (t.dataset.dl) return bajar(FMTA.find(f => f.id === t.dataset.dl));
    if (t.dataset.subir) { const inp = root.querySelector('#pn-up-file'); inp.value = ''; inp.onchange = () => { const fl = inp.files[0]; if (fl) subirPC(FMTA.find(x => x.id === t.dataset.subir), fl); }; inp.click(); return; }
    if (t.dataset.progFq) { progFq = !progFq; if (progFq) openFreq = openFreq || 'd'; else toast('Frecuencias guardadas'); return renderMod(); }
    if (t.dataset.fqReset) { D.freqs = {}; save(); toast('Volvimos a las frecuencias sugeridas'); return renderMod(); }
    if (t.dataset.firmar) return firmarFmt(t.dataset.firmar);
    if (t.dataset.f28firma) { const [i, j] = t.dataset.f28firma.split('.').map(Number); return firmarAsist(i, j); }
    if (t.dataset.firmaDel) { const [fid, i] = t.dataset.firmaDel.split('.'); D.firmas[fid].splice(+i, 1); save(); return verFmt(FMTA.find(f => f.id === fid)); }
    if (t.dataset.logoApp) { fetch(t.dataset.logoApp).then(r => r.blob()).then(b => { if (!D.empresa.eslogan && /emilink-blanco/.test(t.dataset.logoApp)) D.empresa.eslogan = 'Conecta. Automatiza. Evoluciona.'; cargarLogo(b); }).catch(() => toast('No se pudo cargar el logo')); return; }
    if (t.dataset.logoDel) { delete D.empresa.logo; save(); return renderMod(); }
    if (t.dataset.crearTodo) return crearTodo(t);
    if (t.dataset.indice) { window.open('indice?empresa=' + encodeURIComponent(E().nombre || 'Mi empresa'), '_blank'); return; }
    if (t.dataset.abrirPc) { fetch('api/abrir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ empresa: E().nombre || 'Mi empresa', norma: t.dataset.abrirPc }) }).then(r => r.json()).then(j => toast(j.ok ? 'Abriendo la carpeta en el computador' : t.dataset.abrirPc === '9001' ? 'Aún no hay formatos de la ISO 9001 en el PC: elige «Integrado» y toca «Crear todo el sistema»' : 'Primero crea el sistema o guarda un formato')).catch(() => toast('No se pudo abrir')); return; }
    if (t.dataset.save) return guardarPC(FMTA.find(f => f.id === t.dataset.save));
    if (t.dataset.f28clear) { D.asist = []; save(); return verFmt(FMTA.find(f => f.id === 'F28')); }
    if (t.dataset.copy) { const f = FMTA.find(x => x.id === t.dataset.copy), o = fileOf(f); const txt = f.k === 'csv' ? o.body.slice(1) : root.querySelector('.pn-paper')?.innerText || ''; navigator.clipboard.writeText(txt).then(() => toast('Copiado'), () => toast('No se pudo copiar')); return; }
    if (t.dataset.say) { const it = ITEMS().find(i => i.id === t.dataset.say); X.hush(); X.say(`${it.t}. ` + it.p.map((p, k) => `Paso ${k + 1}: ${p}`).join(' ')); return; }
    if (t.dataset.q) return preguntar(t.dataset.q);
    if (t.dataset.sayFq) { cerrarArriba(); const F = FREQ.find(x => x.f === t.dataset.sayFq), A = load(LSA, {}), L = actsEmp().filter(a => a.f === F.f), P = L.filter(a => !hecha(a, A)); X.hush(); X.say(`Actividades ${F.n.toLowerCase()}, ${PER_TXT[F.f]()}. ` + (P.length ? `Te faltan ${P.length} de ${L.length}. ` + P.map((a, j) => `${j + 1}: ${a.t}${a.f === 'a' ? ', en ' + MESES[a.m] : ''}.`).join(' ') : `Ya hiciste las ${L.length}. ¡Muy bien!`)); t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 4000); return; }
    if (t.dataset.sayHoy) { const A = load(LSA, {}), L = actsEmp().filter(a => a.f === 'd' && !hecha(a, A)), an = actsEmp().filter(a => a.f === 'a' && !hecha(a, A) && a.m === new Date().getMonth()); X.hush(); X.say(L.length ? `Hoy te faltan ${L.length} actividades. ` + L.map((a, j) => `${j + 1}: ${a.t}.`).join(' ') + (an.length ? ` Y este mes toca: ${an.map(a => a.t).join(', ')}.` : '') : '¡Ya hiciste todas las actividades de hoy!'); return; }
    if (t.dataset.sayTareas) { const sg = siguientes(); X.hush(); X.say(sg.length ? `Tienes ${sg.length} tareas. ` + sg.map(({ it, k }, j) => `Tarea ${j + 1}: ${it.p[k]}`).join(' ') : 'No tienes tareas pendientes.'); return; }
    if (t.dataset.clear) { D.chat = []; save(); return renderMod(); }
  }
  function onInput(e) {
    const f = e.target.dataset.e; if (f) { D.empresa[f] = e.target.value; save(); const p = root.querySelector('.pn-prog'); if (p) { p.querySelector('b').textContent = pEmp() + '%'; p.querySelector('i').style.setProperty('--p', pEmp() + '%'); } e.target.closest('.pn-f')?.classList.toggle('ok', !!e.target.value.trim()); }
  }
  function onChange(e) {
    if (e.target.dataset.e) { if (['riesgo', 'trabajadores', 'sector', 'vehiculos', 'nombre', 'comercial', 'eslogan'].includes(e.target.dataset.e)) renderMod(); return; }
    if (e.target.dataset.logo) return cargarLogo(e.target.files[0]);
    if (e.target.dataset.fqSet) { const id = e.target.dataset.fqSet, base = actsEmp(true).find(a => a.id === id), orig = base.base || base.f; D.freqs = D.freqs || {}; if (e.target.value === orig) delete D.freqs[id]; else D.freqs[id] = e.target.value; save(); const l = leyDe(base), v = e.target.value, ord = 'dsmtea'; toast(v === 'x' && l.k !== 'rec' ? 'Ojo: esta actividad es obligatoria por ley. Déjala en «No aplica» solo si de verdad no aplica a tu empresa.' : l.k === 'ob' && ord.indexOf(v) > ord.indexOf(orig) ? 'Ojo: la ley pide ' + l.pl.toLowerCase() + '.' : v === 'x' ? 'Marcada como «No aplica»' : 'Frecuencia cambiada'); return renderMod(); }
    if (e.target.dataset.ak) { const A = load(LSA, {}), a = actsEmp().find(x => x.id === e.target.dataset.ak); if (e.target.checked) A[a.id] = periodo(a.f); else delete A[a.id]; store(LSA, A); openFreq = a.f; return setTimeout(renderMod, 250); }
    const k = e.target.dataset.k; if (!k) return;
    const P = pasos(); if (e.target.checked) P[k] = true; else delete P[k]; store(LSR, P);
    openItem = k.split('.')[0]; const it = ITEMS().find(i => i.id === openItem); openCap = it ? capOf(it) : openCap; renderMod();
    const ov = root.querySelector('#pn-ov'); if (ov && !ov.hidden && ovK === 'tareas') setTimeout(() => { root.querySelector('#pn-ov-c').innerHTML = tareasHtml(); }, 350);
    if (ov && !ov.hidden && ovK && ovK.startsWith('item:')) { const ids = ovK.slice(5).split(','); root.querySelector('#pn-ov-c').innerHTML = ids.length === 1 ? itemOvHtml(ids[0]) : multiOvHtml(ids); }
  }
  function onToggle(e) { const d = e.target; if (!d.matches) return; if (d.matches('.pn-fq')) { if (d.open) { openFreq = d.dataset.fq; root.querySelectorAll('.pn-fq[open]').forEach(x => { if (x !== d) x.open = false; }); } else if (openFreq === d.dataset.fq) openFreq = null; return; } if (d.matches('.pn-fase')) { if (d.open) { openFase = d.dataset.fase; root.querySelectorAll('.pn-fase[open]').forEach(x => { if (x !== d) x.open = false; }); } else if (openFase === d.dataset.fase) openFase = null; } if (d.matches('.pn-cap') && d.open) openCap = +d.dataset.cap; if (d.matches('.pn-it') && d.open) openItem = d.dataset.it; }
  return {
    MODS: MODS.map(m => m.id),
    get FMTS() { return FMV().map(f => ({ id: f.id, t: f.t, it: itOf(f) })); },
    abrirNorma,
    mount(el, id) {
      root = el; mod = MODS.some(m => m.id === id) ? id : null;
      el.innerHTML = mod ? modPage() : hub();
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange); el.addEventListener('toggle', onToggle, true);
      if (mod === 'asistente') renderMod();
      setTimeout(verCopia, 1500); setTimeout(verCopia, 8000);
      const fx = sessionStorage.getItem('pn-focus'); sessionStorage.removeItem('pn-focus');
      if (fx && mod) requestAnimationFrame(() => { const n = root.querySelector(fx.startsWith('it-') ? `[data-it="${fx.slice(3)}"]` : `#${fx}`); n && n.scrollIntoView({ block: 'center' }); });
      if (!mod) { hlFmt = null; }
      const vf = sessionStorage.getItem('pn-ver'); sessionStorage.removeItem('pn-ver');
      if (vf && mod === 'documentos') { hlFmt = vf; setTimeout(() => { const f = FMTA.find(x => x.id === vf); f && verFmt(f); }, 120); }
    },
    unmount() { if (!root) return; closeOv(); X.hush(); X.V.onDict = null; root.removeEventListener('click', onClick); root.removeEventListener('input', onInput); root.removeEventListener('change', onChange); root.removeEventListener('toggle', onToggle, true); root = null; }
  };
})();
