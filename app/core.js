/* core.js — Núcleo compartido por los dos archivos (usuario.js y admin.js)
   · Catálogos normativos y máquina de estados
   · Store: libro mayor compartido (db de la plataforma) con respaldo local
   · tx(): transacción "tipo banco" (versión, idempotencia, hash encadenado)
   · Voz: síntesis (tts) + dictado, con respaldo del navegador
   · Agentes IA (borradores) con reglas anti-alucinación y respaldo por reglas */
window.ISO = (() => {
  'use strict';
  /* ISO 45001:2018 · Sistema de gestión de SST: creación (P), operación (H), control (V) y mejora (A) */
  const NORMAS = { ISO_45001: { l: 'ISO 45001', k: 'n45001' } };
  // Elementos del SG-SST (documentos, matrices, programas y controles)
  const ESTADOS = {
    POR_CREAR: { l: 'Por crear', k: 'st-pend' },
    BORRADOR: { l: 'Borrador', k: 'st-rev' },
    EN_APROBACION: { l: 'En aprobación', k: 'st-env' },
    VIGENTE: { l: 'Vigente', k: 'st-ok' },
    POR_REVISAR: { l: 'Revisión vencida', k: 'st-nc' }
  };
  const T_ITEM = {
    POR_CREAR: ['BORRADOR'],
    BORRADOR: ['EN_APROBACION'],
    EN_APROBACION: ['VIGENTE', 'BORRADOR'],
    VIGENTE: ['POR_REVISAR', 'BORRADOR'],
    POR_REVISAR: ['BORRADOR', 'VIGENTE']
  };
  // Reportes de los trabajadores (10.2 incidentes · 5.4 participación)
  const F_EST = {
    REPORTADO: 'Reportado', EN_INVESTIGACION: 'En investigación', ACCION_DEFINIDA: 'Acción en curso',
    EN_VERIFICACION: 'Verificando eficacia', CERRADO: 'Cerrado'
  };
  const T_FIND = {
    REPORTADO: ['EN_INVESTIGACION', 'CERRADO'], EN_INVESTIGACION: ['ACCION_DEFINIDA'],
    ACCION_DEFINIDA: ['EN_VERIFICACION'], EN_VERIFICACION: ['CERRADO', 'ACCION_DEFINIDA'], CERRADO: []
  };
  const TIPOS = { ACCIDENTE: 'Accidente', INCIDENTE: 'Incidente', CASI_ACCIDENTE: 'Casi accidente', CONDICION_INSEGURA: 'Condición insegura', ACTO_INSEGURO: 'Acto inseguro', SUGERENCIA: 'Sugerencia' };
  const PELIGROS = ['Mecánico', 'Eléctrico', 'Locativo', 'Trabajo en alturas', 'Físico', 'Químico', 'Biomecánico', 'Psicosocial', 'Biológico', 'Tránsito', 'Fenómenos naturales'];
  const JERARQUIA = ['Eliminación', 'Sustitución', 'Controles de ingeniería', 'Controles administrativos', 'EPP'];
  const PHVA = { 4: 'P', 5: 'P', 6: 'P', 7: 'H', 8: 'H', 9: 'V', 10: 'A' };
  const CAP = { 4: 'Contexto', 5: 'Liderazgo', 6: 'Planificación', 7: 'Apoyo', 8: 'Operación', 9: 'Evaluación', 10: 'Mejora' };
  const COL = { items: 'sst_elementos', findings: 'sst_reportes', ledger: 'sst_ledger' };

  /* ---------- utilidades ---------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pad = n => String(n).padStart(2, '0');
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const diasHasta = f => { if (!f) return null; const [y, m, d] = f.split('-').map(Number); const t = new Date(); return Math.round((new Date(y, m - 1, d) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); };
  const fFecha = f => { if (!f) return '—'; const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short' }); };
  const fHora = iso => new Date(iso).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const stable = v => Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'
    : JSON.stringify(v ?? null);
  const canon = e => [e.prev_hash, e.seq, e.id, e.ts, e.type, e.entity, e.entity_id, e.from_state || '', e.to_state || '', e.version, e.actor, e.role, stable(e.payload || {}), e.idem].join('|');
  async function sha(input) {
    const buf = typeof input === 'string' ? new TextEncoder().encode(input) : input;
    const h = await crypto.subtle.digest('SHA-256', buf);
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const rnd = () => Math.random().toString(16).slice(2, 6).toUpperCase();

  /* ---------- store: fuente única de verdad ---------- */
  const S = { items: [], findings: [], ledger: [], ready: false, mode: 'conectando' };
  const subs = new Set();
  const emit = () => subs.forEach(f => { try { f(S); } catch (e) { console.error(e); } });
  const sortAll = () => {
    S.items.sort((a, b) => a.orden - b.orden);
    S.findings.sort((a, b) => a.id.localeCompare(b.id));
    S.ledger.sort((a, b) => a.seq - b.seq);
  };
  let db = null;
  const LS = 'norma-sst45001-v1';
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify({ items: S.items, findings: S.findings, ledger: S.ledger })); } catch { } };
  async function goLocal(why) {
    if (S.mode === 'nube') return;
    let data = null;
    try { data = JSON.parse(localStorage.getItem(LS) || 'null'); } catch { }
    if (!data) { try { data = await (await fetch('app/seed.json')).json(); } catch { data = { items: [], findings: [], ledger: [] }; } }
    Object.assign(S, data, { ready: true, mode: 'local', why });
    sortAll(); emit();
  }
  addEventListener('storage', e => { if (e.key === LS && S.mode === 'local') { try { Object.assign(S, JSON.parse(e.newValue)); sortAll(); emit(); } catch { } } });

  async function init() {
    const timer = setTimeout(() => goLocal('sin conexión al libro mayor'), 10000);
    if (!window.claude || !claude.use) { clearTimeout(timer); return goLocal('fuera de la plataforma'); }
    try {
      db = await claude.use('db');
      if (!db) { clearTimeout(timer); return goLocal('base compartida no disponible'); }
      const got = {};
      ['items', 'findings', 'ledger'].forEach(c => db.collection(COL[c]).onSnapshot(snap => {
        S[c] = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        got[c] = true;
        if (got.items && got.findings && got.ledger) {
          clearTimeout(timer);
          if (S.mode !== 'nube') { S.mode = 'nube'; S.ready = true; }
          sortAll(); emit();
        }
      }, err => { console.warn(err); clearTimeout(timer); db = null; goLocal('error de lectura'); }));
    } catch (e) { clearTimeout(timer); goLocal('error de conexión'); }
  }
  async function write(col, id, obj) {
    const arr = S[col], i = arr.findIndex(x => x.id === id);
    if (i >= 0) arr[i] = obj; else arr.push(obj);
    sortAll();
    if (S.mode === 'nube' && db) await db.doc(COL[col] + '/' + id).set(obj); else saveLocal();
    emit();
  }
  async function seedDemo(onStep) { // solo por clic del usuario y con el libro mayor vacío
    if (S.items.length || S.ledger.length) throw new Error('El libro mayor ya tiene datos');
    const data = await (await fetch('app/seed.json')).json();
    const all = [...data.items.map(x => ['items', x]), ...data.findings.map(x => ['findings', x]), ...data.ledger.map(x => ['ledger', x])];
    let n = 0;
    for (const [c, x] of all) { const { id, ...rest } = x; await write(c, id, { ...rest, id }); onStep && onStep(++n, all.length); }
  }
  async function resetLocal() { try { localStorage.removeItem(LS); } catch { } S.mode = 'conectando'; await goLocal('reiniciado'); }

  /* ---------- transacción tipo banco ---------- */
  let busy = Promise.resolve();
  function tx(o) { const run = busy.then(() => _tx(o)); busy = run.catch(() => { }); return run; }
  async function _tx({ entity, id, to, type, actor, role, payload = {}, patch = {}, idem, expectVersion }) {
    const col = entity === 'item' ? 'items' : 'findings';
    const T = entity === 'item' ? T_ITEM : T_FIND;
    const cur = S[col].find(x => x.id === id);
    const from = cur ? cur.estado : null;
    idem = idem || `${type}:${id}:${(cur?.version || 0) + 1}`;
    const dup = S.ledger.find(e => e.idem === idem);
    if (dup) return { ...dup, duplicado: true };
    if (cur && expectVersion != null && cur.version !== expectVersion) throw new Error(`Conflicto de versión: esperabas v${expectVersion} y el registro va en v${cur.version}. Recarga el registro.`);
    if (cur && to && to !== from && !(T[from] || []).includes(to)) throw new Error(`Transición no permitida: ${from} → ${to}`);
    const last = S.ledger[S.ledger.length - 1];
    const seq = (last?.seq || 0) + 1;
    const ts = new Date().toISOString();
    const version = (cur?.version || 0) + 1;
    const ev = {
      id: `TX-${ts.slice(0, 10).replace(/-/g, '')}-${String(seq).padStart(4, '0')}${rnd()}`, seq, ts, type, entity,
      entity_id: id, from_state: from, to_state: to || from, version, actor, role, payload, idem,
      prev_hash: last?.hash || 'GENESIS'
    };
    ev.hash = await sha(canon(ev));
    const next = { ...(cur || {}), ...patch, id, estado: to || from, version, updated_at: ts, last_tx: ev.id };
    await write('ledger', ev.id, ev);
    await write(col, id, next);
    return ev;
  }
  async function verify() {
    let prev = 'GENESIS';
    for (const e of S.ledger) {
      if (e.prev_hash !== prev) return { ok: false, at: e, why: 'enlace roto con el evento anterior' };
      if (await sha(canon(e)) !== e.hash) return { ok: false, at: e, why: 'el contenido no coincide con su huella' };
      prev = e.hash;
    }
    return { ok: true, n: S.ledger.length, last: prev };
  }
  const eventsOf = id => S.ledger.filter(e => e.entity_id === id);

  /* ---------- voz a voz ---------- */
  const V = { tts: null, dict: null, on: true, speaking: false, onSpeak: null, onDict: null };
  try { V.on = localStorage.getItem('norma-iso-voz') !== 'off'; } catch { }
  function setSpeak(b) { V.speaking = b; V.onSpeak && V.onSpeak(b); }
  /* Dictado del navegador (Chrome en el celular o el PC) cuando no hay dictado de Claude */
  function webDict() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
    const emit = (t, a, b) => V.onDict && V.onDict(t, a, b);
    let r = null;
    return {
      web: true,
      start() {
        return new Promise((res, rej) => {
          try {
            if (r) { try { r.abort(); } catch { } }
            let ok = false, err = '';
            r = new SR(); r.lang = 'es-CO'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
            r.onstart = () => { ok = true; emit('state', 'listening'); res(); };
            r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) emit('final', t); else p += t; } if (p) emit('partial', p); };
            r.onerror = e => { err = e.error; if (!ok) rej({ code: /not-allowed|service-not-allowed/.test(e.error) ? 'not_granted' : e.error }); };
            r.onend = () => { r = null; if (ok) emit('state', 'idle', err); };
            r.start();
          } catch (e) { rej(e); }
        });
      },
      stop() { try { r && r.stop(); } catch { } return Promise.resolve(); }
    };
  }
  V.dict = webDict();
  if (window.claude && claude.use) {
    claude.use('tts').then(t => { V.tts = t; if (t) t.onState(s => setSpeak(s.state === 'speaking')); }).catch(() => { });
    claude.use('dictation').then(d => {
      if (d) V.dict = d;
      if (d) {
        d.onPartial(({ text }) => V.onDict && V.onDict('partial', text));
        d.onFinal(({ text }) => V.onDict && V.onDict('final', text));
        d.onState(({ state, reason }) => V.onDict && V.onDict('state', state, reason));
      }
      V.onDict && V.onDict('ready');
    }).catch(() => { });
  }
  function synth(text) {
    if (!('speechSynthesis' in window)) return Promise.resolve();
    return new Promise(res => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'es-ES';
        const v = speechSynthesis.getVoices().find(x => /^es/i.test(x.lang)); if (v) u.voice = v;
        u.onstart = () => setSpeak(true); u.onend = u.onerror = () => { setSpeak(false); res(); };
        speechSynthesis.speak(u);
      } catch { setSpeak(false); res(); }
    });
  }
  async function say(text, voice) {
    if (!V.on || !text) return;
    if (V.tts) { try { await V.tts.speak(text.slice(0, 1900), { language: 'es', voice }); return; } catch (e) { if (e && (e.code === 'not_granted' || e.code === 'viewer_stopped')) return; } }
    return synth(text);
  }
  function hush() { try { V.tts && V.tts.stop(); } catch { } try { speechSynthesis.cancel(); } catch { } setSpeak(false); }
  function setVoice(on) { V.on = on; try { localStorage.setItem('norma-iso-voz', on ? 'on' : 'off'); } catch { } if (!on) hush(); }

  /* ---------- agentes IA (borradores, nunca deciden) ---------- */
  const samp = (window.claude && claude.use) ? claude.use('sample').catch(() => null) : Promise.resolve(null);
  const REGLAS = `REGLAS OBLIGATORIAS:
1. Trabajas solo con ISO 45001:2018 (sistemas de gestión de seguridad y salud en el trabajo). No mezcles otras normas.
2. Usa solo la información entregada. No inventes nombres, cifras, fechas, leyes, firmas ni registros. Donde falte un dato escribe [COMPLETAR: qué falta].
3. Toda afirmación sobre lo ocurrido debe salir del texto entregado; si es una deducción, márcala como "supuesto".
4. Eres un asistente: produces BORRADORES. Aprobar, cerrar o firmar es siempre de una persona.
5. Ante peligro inminente para la vida, la primera recomendación es detener la tarea y avisar al supervisor.
6. Responde solo con JSON válido, en español, sin texto adicional.`;
  const P = {
    constructor: (el, org) => `Eres el AGENTE 1 · CONSTRUCTOR DEL SG-SST (ISO 45001).
${REGLAS}
Tarea: redacta el borrador del elemento del sistema para que el responsable SST lo revise. Lenguaje claro, frases cortas, aplicable en planta.
ELEMENTO: ${el.clausula} ${el.titulo} (${el.tipo})
DEBE CONTENER: ${JSON.stringify(el.criterios)}
DATOS DE LA ORGANIZACIÓN: ${JSON.stringify(org)}
NOTAS DEL RESPONSABLE: """${el.notas || ''}"""
Devuelve: {"contenido":"texto del documento con secciones numeradas","criterios":[{"criterio":"…","cubierto":"si|parcial|no","donde":"sección o vacío"}],"completar":["datos que la persona debe aportar"],"resumen_trabajador":"máx 40 palabras, para leer en voz alta al trabajador"}`,
    reporte: (txt, ctx) => `Eres el AGENTE 2 · REPORTES DE SST (ISO 45001, 5.4 y 10.2).
${REGLAS}
Tarea: clasifica el reporte de un trabajador y di qué hacer de inmediato. No culpes a personas.
REPORTE (dicho por voz o escrito): """${txt}"""
LUGAR INDICADO: ${ctx.lugar || 'no indicado'}
Tipos: ACCIDENTE (hubo lesión) | INCIDENTE (daño sin lesión) | CASI_ACCIDENTE (pudo haber lesión) | CONDICION_INSEGURA | ACTO_INSEGURO | SUGERENCIA.
Peligros: ${PELIGROS.join(', ')}.
Devuelve: {"tipo":"…","peligro":"…","gravedad_potencial":"alta|media|baja","accion_inmediata":"una frase","lugar":"lugar mencionado o vacío","falta_preguntar":["dato que falta, p. ej. lugar exacto"],"resumen":"máx 25 palabras, sin nombres de personas"}`,
    causa: (f, ipevr) => `Eres el AGENTE 3 · INVESTIGACIÓN Y CONTROLES (ISO 45001, 10.2 y 8.1.2).
${REGLAS}
Tarea: propone un borrador de investigación con 5 Porqués y controles según la jerarquía (${JERARQUIA.join(' > ')}). Prefiere controles de mayor nivel. Marca como "supuesto" toda causa que no salga del texto.
REPORTE: ${TIPOS[f.tipo] || f.tipo} · peligro ${f.clasificacion?.peligro || 'sin clasificar'} · gravedad ${f.clasificacion?.gravedad_potencial || '?'}
DESCRIPCIÓN: """${f.descripcion}"""
LUGAR: ${f.lugar || 'no indicado'}
NOTAS DE LA INVESTIGACIÓN: """${f.contexto || ''}"""
RIESGO EN MATRIZ IPEVR: ${ipevr || 'no identificado'}
Devuelve: {"porques":["¿Por qué…? Porque…" (5)],"causa_raiz":"…","supuestos":["…"],"acciones":[{"accion":"…","jerarquia":"Eliminación|Sustitución|Controles de ingeniería|Controles administrativos|EPP","responsable_sugerido":"rol, no nombre","plazo_dias":10}],"actualizar_ipevr":"si|no","indicador_eficacia":"cómo se verificará que no se repite"}`,
    intencion: (txt, ctx) => `Clasifica la intención de una frase dicha a la guía de voz de un sistema de gestión de seguridad y salud en el trabajo (ISO 45001). Solo JSON.
Frase: """${txt}"""
Intenciones posibles: ${ctx}.
Devuelve: {"intencion":"…","tema":"palabra clave del documento o vacío","texto":"contenido libre útil o vacío"}`
  };
  async function agent(kind, args, fallback) {
    const s = await Promise.race([samp, sleep(4000).then(() => null)]);
    if (s) {
      try { const v = await s.json(P[kind](...args), { modelTier: 'default' }); if (v && typeof v === 'object') return { ...v, _fuente: 'IA · borrador' }; }
      catch (e) { if (e && e.code === 'not_granted') return { ...fallback(), _fuente: 'reglas locales (IA no autorizada)' }; }
    }
    return { ...fallback(), _fuente: 'reglas locales' };
  }
  const words = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const kw = c => words(c).split(/[^a-zñ0-9]+/).filter(w => w.length > 4);
  function covered(item, texto) {
    const t = words(texto);
    return item.criterios.map(c => { const k = kw(c); const hit = k.filter(w => t.includes(w.slice(0, 6))).length; return { criterio: c, hit: k.length ? hit / k.length : 0 }; });
  }
  const PEL_KW = [['Eléctrico', /cable|electr|tablero|enchufe|corriente|chispa/], ['Trabajo en alturas', /altura|andamio|escalera|arnes|techo|plataforma|cayo desde/], ['Locativo', /piso|resbal|derrame|grada|baranda|hueco|orden|aseo/], ['Mecánico', /maquina|herramienta|atrap|corte|golpe|torno|prensa|esmeril|banda/], ['Químico', /quimic|solvente|acido|vapor|gas\b/], ['Físico', /ruido|calor|ilumin|vibra|temperatura/], ['Biomecánico', /carga|levant|postura|espalda|repetit/], ['Tránsito', /montacarga|vehicul|moto|transito/], ['Psicosocial', /estres|acoso|presion/]];
  const fb = {
    constructor(el, org) {
      const sec = el.criterios.map((c, i) => `${i + 1}. ${c}\n   [COMPLETAR: cómo se cumple en ${org.nombre}]`).join('\n');
      return { contenido: `${el.clausula} · ${el.titulo}\nOrganización: ${org.nombre} · ${org.actividad}\nResponsable: ${el.responsable}\n\n${sec}\n\nAprueba: ${el.aprobador}. Revisión: cada ${el.revision_meses || 12} meses o ante cambios.`, criterios: el.criterios.map(c => ({ criterio: c, cubierto: 'parcial', donde: '' })), completar: el.criterios.map(c => 'Dato real para: ' + c), resumen_trabajador: `${el.titulo}: documento del sistema de seguridad que define ${el.criterios[0].toLowerCase()}.` };
    },
    reporte(txt) {
      const t = words(txt);
      const pel = (PEL_KW.find(([, r]) => r.test(t)) || ['Mecánico'])[0];
      const tipo = /lesion|herid|me corte|se corto|fractur|incapacid|accidente/.test(t) ? 'ACCIDENTE' : /casi|por poco|pudo|se salvo/.test(t) ? 'CASI_ACCIDENTE' : /sugier|propongo|seria bueno|mejorar/.test(t) ? 'SUGERENCIA' : /sin casco|sin arnes|no usa|sin guantes|retiro la guarda|corriendo/.test(t) ? 'ACTO_INSEGURO' : /se rompio|se dano/.test(t) ? 'INCIDENTE' : 'CONDICION_INSEGURA';
      const alta = ['Eléctrico', 'Trabajo en alturas'].includes(pel) || tipo === 'ACCIDENTE';
      const lm = String(txt).match(/(?:\ben|junto a|cerca de)\s+(?:el |la |los |las )?((?:linea|línea|zona|bodega|planta|taller|oficina|area|área|horno|patio|almac[eé]n|tablero|puesto|nave|montaje|corte|soldadura|pintura|despacho)[^,.;]*)/i);
      return { lugar: lm ? lm[1].trim() : '', tipo, peligro: pel, gravedad_potencial: alta ? 'alta' : tipo === 'SUGERENCIA' ? 'baja' : 'media', accion_inmediata: alta ? 'Detén la tarea en esa zona, señalízala y avisa al supervisor de turno.' : tipo === 'SUGERENCIA' ? 'No requiere acción inmediata.' : 'Señaliza el punto y avisa al supervisor.', falta_preguntar: /linea|zona|bodega|planta|taller|oficina|area|horno|patio|almacen|tablero|puesto/.test(t) ? [] : ['Lugar exacto'], resumen: `${TIPOS[tipo]} por peligro ${pel.toLowerCase()}.` };
    },
    causa(f) {
      const d = (f.descripcion || '').toLowerCase().replace(/\.$/, '');
      return { porques: ['¿Por qué ocurrió? Porque ' + d + '.', '¿Por qué? Supuesto: el control existente no se verificó antes de la tarea.', '¿Por qué? Supuesto: la inspección preoperacional no incluye ese punto.', '¿Por qué? Supuesto: no hay responsable asignado al seguimiento del control.', '¿Por qué? Supuesto: el riesgo está subvalorado en la matriz IPEVR.'], causa_raiz: 'Supuesto a validar con el equipo: control sin verificación periódica ni responsable, y riesgo subvalorado en la IPEVR.', supuestos: ['Todas las causas son supuestos: confírmalas con los trabajadores y el COPASST'], acciones: [{ accion: 'Corregir la condición en el punto reportado', jerarquia: 'Controles de ingeniería', responsable_sugerido: 'Mantenimiento', plazo_dias: 3 }, { accion: 'Agregar el punto a la inspección preoperacional y asignar responsable', jerarquia: 'Controles administrativos', responsable_sugerido: 'Supervisor de turno', plazo_dias: 10 }, { accion: 'Actualizar la valoración del riesgo en la matriz IPEVR', jerarquia: 'Controles administrativos', responsable_sugerido: 'Responsable SG-SST', plazo_dias: 15 }], actualizar_ipevr: 'si', indicador_eficacia: 'Cero reportes repetidos en el mismo punto en las siguientes 4 inspecciones semanales.' };
    }
  };
  // Anti-alucinación: lo que la IA no puede saber queda marcado [COMPLETAR] y bloquea el envío a aprobación.
  const pendientes = txt => (String(txt || '').match(/\[COMPLETAR[^\]]*\]/g) || []);
  function checkCitas(res) { res.completar_en_texto = pendientes(res.contenido).length; return res; }

  /* ---------- dominio SG-SST: personas, tareas y alertas (cálculo determinista · Agente 4) ---------- */
  const ORG = { nombre: 'Metalmecánica Andina S.A.S.', actividad: 'Fabricación de estructuras metálicas', sedes: 'Planta Norte', trabajadores: 86 };
  const TRABAJADORES = ['Carlos Méndez · Operario de mantenimiento', 'Diana Torres · Operaria de producción', 'Jorge Salas · Supervisor de turno'];
  const GESTION = ['Laura Gómez · Responsable SG-SST', 'Ricardo Díaz · Gerente general', 'Andrés Pineda · Presidente COPASST'];
  const addDays = (f, n) => { const [y, m, d] = f.split('-').map(Number); const x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  const asignados = t => t.asignado === 'Todos' ? TRABAJADORES : [t.asignado];
  function tareasDe(actor) {
    const out = [];
    S.items.filter(e => e.publicado && e.tarea && asignados(e.tarea).includes(actor)).forEach(e => {
      const t = e.tarea;
      if (t.tipo === 'lectura') { if (!(e.lecturas || []).includes(actor)) out.push({ k: 'lectura', id: e.id, el: e, nombre: t.nombre, f: t.proxima }); return; }
      const r = (t.registro || {})[actor];
      out.push({ k: 'tarea', id: e.id, el: e, nombre: t.nombre, f: r?.proxima || t.proxima, ultima: r });
    });
    S.findings.filter(f => f.estado === 'ACCION_DEFINIDA').forEach(f => (f.acciones || []).forEach((a, i) => { if (a.responsable === actor && !a.hecha) out.push({ k: 'accion', id: f.id, i, f: a.vence, nombre: a.accion, rep: f }); }));
    return out.map(x => ({ ...x, d: diasHasta(x.f) })).sort((a, b) => a.d - b.d);
  }
  function alertas() {
    const a = [], hoyS = hoy();
    S.items.forEach(e => {
      const d = diasHasta(e.vence);
      if (e.estado === 'VIGENTE' && d < 0) a.push({ ref: e.id, que: `${e.clausula} ${e.titulo}: revisión vencida`, quien: e.responsable, f: e.vence, d, tipo: 'revision' });
      else if (['POR_CREAR', 'BORRADOR', 'POR_REVISAR'].includes(e.estado) && d <= 15) a.push({ ref: e.id, que: `${e.clausula} ${e.titulo}: ${ESTADOS[e.estado].l.toLowerCase()}`, quien: e.responsable, f: e.vence, d, tipo: 'meta' });
      else if (e.estado === 'EN_APROBACION') a.push({ ref: e.id, que: `${e.clausula} ${e.titulo}: espera aprobación`, quien: e.aprobador, f: e.vence, d, tipo: 'aprobacion' });
    });
    TRABAJADORES.forEach(p => tareasDe(p).filter(t => t.d <= 1).forEach(t => a.push({ ref: t.id, que: t.k === 'accion' ? `Acción de ${t.id}: ${t.nombre}` : t.nombre, quien: p, f: t.f, d: t.d, tipo: t.k })));
    S.findings.filter(f => f.estado === 'REPORTADO').forEach(f => { const d = 2 - Math.round((Date.now() - new Date(f.updated_at)) / 864e5); a.push({ ref: f.id, que: `${TIPOS[f.tipo]} sin atender: ${(f.clasificacion?.resumen || '').replace(/\.$/, '')}`, quien: GESTION[0], f: addDays(hoyS, d), d, tipo: 'reporte' }); });
    return a.sort((x, y) => x.d - y.d).map(x => ({ ...x, nivel: x.d < 0 ? 'Vencido' : x.d <= 1 ? 'Crítico' : x.d <= 7 ? 'Próximo' : 'En plazo' }));
  }
  function indicadores() {
    const n = S.items.length, vig = S.items.filter(e => e.estado === 'VIGENTE').length;
    let tot = 0, ok = 0;
    TRABAJADORES.forEach(p => tareasDe(p).filter(t => t.k === 'tarea').forEach(t => { tot++; if (t.d >= 0) ok++; }));
    const acc = S.findings.flatMap(f => f.acciones || []), accOk = acc.filter(a => a.hecha && (!a.hecha_fecha || a.hecha_fecha <= a.vence)).length;
    const accid = S.findings.filter(f => f.tipo === 'ACCIDENTE');
    const ult = accid.length ? accid.map(f => f.updated_at).sort().pop() : '2026-06-14T00:00:00Z';
    return { n, vig, pImpl: n ? Math.round(vig / n * 100) : 0, tareasTot: tot, tareasOk: ok, pTareas: tot ? Math.round(ok / tot * 100) : 100, acc: acc.length, accOk, abiertos: S.findings.filter(f => f.estado !== 'CERRADO').length, diasSin: Math.max(0, Math.round((Date.now() - new Date(ult)) / 864e5)) };
  }

  /* ---------- avatar (SVG) ---------- */
  function avatar(kind) {
    const N = kind === 'norma';
    const skin = N ? '#b9825a' : '#e2b48f', hair = N ? '#2b1a12' : '#5a3a22';
    return `<svg viewBox="0 0 200 200" class="av-svg" aria-hidden="true">
      <circle cx="100" cy="100" r="96" class="av-bg"/>
      <path d="M38 200c4-42 30-62 62-62s58 20 62 62z" fill="${N ? '#0a5cff' : '#1c2430'}"/>
      ${N ? '<path d="M62 200l14-58h48l14 58z" fill="#ffb400"/><path d="M70 170h60M66 186h68" stroke="#e8edf3" stroke-width="5"/>' : '<path d="M86 140l14 26 14-26z" fill="#fff"/><path d="M98 146h4l3 40h-10z" fill="#e6261f"/><rect x="128" y="150" width="30" height="40" rx="3" fill="#f3efe6" transform="rotate(10 143 170)"/><path d="M134 162h18M134 170h18M134 178h12" stroke="#8a95a3" stroke-width="2.5" transform="rotate(10 143 170)"/>'}
      <rect x="88" y="118" width="24" height="26" rx="8" fill="${skin}"/>
      <ellipse cx="100" cy="92" rx="36" ry="40" fill="${skin}"/>
      ${N ? `<ellipse cx="100" cy="66" rx="40" ry="18" fill="${hair}"/><circle cx="134" cy="92" r="10" fill="${hair}"/>
        <path d="M56 70c0-26 20-42 44-42s44 16 44 42z" fill="#f7f8fa"/><path d="M50 70h100" stroke="#f7f8fa" stroke-width="9" stroke-linecap="round"/>
        <path d="M58 62h84" stroke="#0a5cff" stroke-width="5"/><text x="100" y="52" text-anchor="middle" font-size="13" font-weight="800" fill="#0a5cff" font-family="Figtree,sans-serif">ISO</text>`
      : `<path d="M64 84c-2-30 16-44 38-44 22 0 38 14 34 44-6-14-18-20-36-20s-30 6-36 20z" fill="${hair}"/>
        <g fill="none" stroke="#1c2430" stroke-width="3"><circle cx="86" cy="94" r="11"/><circle cx="116" cy="94" r="11"/><path d="M97 94h8"/></g>`}
      <g class="av-eyes" fill="#1c2430"><ellipse cx="86" cy="94" rx="4" ry="4.5"/><ellipse cx="116" cy="94" rx="4" ry="4.5"/></g>
      <path d="M78 80q8-5 16 0M108 80q8-5 16 0" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="av-closed" d="M88 114q12 8 24 0" stroke="#7a3b2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse class="av-open" cx="100" cy="115" rx="9" ry="6" fill="#7a3b2a"/>
    </svg>`;
  }
  const MODOS = { guiar: 'Guiando', escuchar: 'Escuchando', explicar: 'Explicando', confirmar: 'Confirmando transacción', analizar: 'Analizando', alertar: 'Alerta de vencimiento' };

  /* ---------- mapa de líneas (capítulos 4–10, PHVA) ---------- */
  function metro(items, sel) {
    const caps = [4, 5, 6, 7, 8, 9, 10];
    return `<div class="metro" role="list">${caps.map(c => {
      const its = items.filter(i => i.capitulo === c);
      return `<button class="stn${sel === c ? ' on' : ''}" data-cap="${c}" role="listitem" aria-label="Capítulo ${c} ${CAP[c]}">
        <span class="stn-phva">${PHVA[c]}</span><span class="stn-dot"></span>
        <span class="stn-n">${c}</span><span class="stn-l">${CAP[c]}</span>
        <span class="stn-items">${its.map(i => `<i class="${ESTADOS[i.estado]?.k || ''}" title="${esc(i.clausula + ' · ' + ESTADOS[i.estado]?.l)}"></i>`).join('')}</span>
      </button>`;
    }).join('')}</div>`;
  }
  const pill = e => `<span class="pill ${ESTADOS[e]?.k || ''}">${esc(ESTADOS[e]?.l || e)}</span>`;
  const norma = n => `<span class="tag n45001">${esc(n || 'ISO 45001')}</span>`;
  function sla(f, estado) {
    if (estado === 'CERRADO') return '<span class="sla ok">Cerrado</span>';
    const meta = ['POR_CREAR', 'BORRADOR', 'EN_APROBACION'].includes(estado);
    const d = diasHasta(f); if (d == null) return '';
    const k = d < 0 ? 'late' : d <= 3 ? 'soon' : 'ok';
    return `<span class="sla ${k}">${meta ? 'Meta · ' : ''}${d < 0 ? `Vencido hace ${-d} d` : d === 0 ? 'Vence hoy' : `Vence en ${d} d`}</span>`;
  }
  function receipt(e) {
    return `<div class="rcpt"><div class="rcpt-h"><b>Comprobante</b><code>${esc(e.id)}</code></div>
      <dl><dt>Operación</dt><dd>${esc(e.type.replace(/_/g, ' ').toLowerCase())}</dd><dt>Registro</dt><dd>${esc(e.entity_id)} · v${esc(e.version)}</dd>
      <dt>Estado</dt><dd>${esc(ESTADOS[e.from_state]?.l || F_EST[e.from_state] || e.from_state || '—')} → ${esc(ESTADOS[e.to_state]?.l || F_EST[e.to_state] || e.to_state)}</dd>
      <dt>Responsable</dt><dd>${esc(e.actor)}</dd><dt>Fecha</dt><dd>${esc(fHora(e.ts))}</dd><dt>Huella</dt><dd><code>${esc(e.hash.slice(0, 16))}…</code></dd></dl></div>`;
  }
  const clause = s => { const m = words(s).match(/\b(\d{1,2})(?:[\s.,]+(?:punto\s+)?(\d{1,2}))?(?:[\s.,]+(?:punto\s+)?(\d{1,2}))?\b/); return m ? [m[1], m[2], m[3]].filter(Boolean).join('.') : ''; };
  const findItem = (txt) => {
    const c = clause(txt), w = words(txt);
    if (c) { const hit = S.items.find(i => i.clausula === c) || S.items.find(i => i.clausula.startsWith(c + '.')); if (hit) return hit; }
    return S.items.find(i => (i.claves || []).some(k => w.includes(k))) || null;
  };

  return { ORG, TRABAJADORES, GESTION, addDays, tareasDe, alertas, indicadores, NORMAS, ESTADOS, T_ITEM, F_EST, T_FIND, TIPOS, PELIGROS, JERARQUIA, pendientes, PHVA, CAP, MODOS, S, subs, init, tx, verify, eventsOf, write, resetLocal, seedDemo, esc, $, sha, hoy, diasHasta, fFecha, fHora, V, say, hush, setVoice, agent, fb, checkCitas, avatar, metro, pill, norma, sla, receipt, clause, findItem, words, P };
})();
