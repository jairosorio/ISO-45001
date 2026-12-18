/* usuario.js — ARCHIVO 1 · Vista Trabajador / Operación (ISO 45001)
   Línea Mare: Peter a pantalla completa, subtítulo, tarjetas Reportar · Mis tareas · Consultar · Mis reportes · Mis EPP.
   El trabajador reporta peligros e incidentes, consulta lo vigente del SG-SST y cumple sus tareas.
   Nunca aprueba ni cierra: cada envío se confirma y deja comprobante en el libro mayor. */
window.VIEWS = window.VIEWS || {};
window.VIEWS.usuario = (() => {
  const X = ISO, { S, esc } = X;
  const ICON = {
    rep: '<svg viewBox="0 0 48 48"><path d="M24 5L44 40H4z" fill="#ffb400" stroke="#e08a00" stroke-width="2" stroke-linejoin="round"/><path d="M24 17v12" stroke="#1c2430" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="34.5" r="2.6" fill="#1c2430"/><circle cx="39" cy="11" r="7" fill="#e6261f"/><path d="M39 7.5v7M35.5 11h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    tar: '<svg viewBox="0 0 48 48"><rect x="9" y="7" width="30" height="36" rx="4" fill="#0a3fd1"/><rect x="13" y="12" width="22" height="27" rx="2" fill="#fff"/><rect x="17" y="4" width="14" height="7" rx="3" fill="#ffb400"/><path d="M17 20l2.5 2.5L24 18M17 29l2.5 2.5L24 27" stroke="#00a05a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 21h5M27 30h5" stroke="#9aa6b6" stroke-width="2.4" stroke-linecap="round"/><circle cx="37" cy="37" r="8" fill="#e6261f"/><path d="M37 33v4.5l2.5 1.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    con: '<svg viewBox="0 0 48 48"><path d="M6 10c6-3 12-3 18 1v29c-6-4-12-4-18-1z" fill="#0a3fd1"/><path d="M42 10c-6-3-12-3-18 1v29c6-4 12-4 18-1z" fill="#2f6bff"/><path d="M10 17c3-1 6-1 9 1M10 23c3-1 6-1 9 1M29 18c3-2 6-2 9-1M29 24c3-2 6-2 9-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="36" r="8" fill="#00a05a"/><path d="M37 32.5v1M37 35.5v4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    epp: '<svg viewBox="0 0 48 48"><path d="M8 30a16 16 0 0 1 32 0z" fill="#ffb400" stroke="#e08a00" stroke-width="2" stroke-linejoin="round"/><path d="M21 14h6v16h-6z" fill="#e08a00"/><rect x="4" y="29" width="40" height="6" rx="3" fill="#ffb400" stroke="#e08a00" stroke-width="2"/><circle cx="37" cy="37" r="8" fill="#00a05a"/><path d="M33 37l3 3 5-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mis: '<svg viewBox="0 0 48 48"><path d="M6 10a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H20l-9 8v-8h-1a4 4 0 0 1-4-4z" fill="#0a3fd1"/><path d="M13 15h22M13 22h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="33" r="8" fill="#00a05a"/><path d="M33 33l3 3 5-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const LOGO = '<svg viewBox="0 0 44 44"><rect width="44" height="44" fill="#fff"/><path d="M6 30L18 8l6 11z" fill="#0a3fd1"/><path d="M18 8h20L26 30z" fill="#ffb400"/><path d="M6 30h20l12-8v14H6z" fill="#00a05a"/><text x="22" y="42" text-anchor="middle" font-size="6.5" font-weight="900" fill="#0a3fd1" font-family="Nunito,sans-serif">45001</text></svg>';
  let root, st, ctx = null, awaiting = null, greeted = false, draft = {}, onStore;
  let actor = X.TRABAJADORES[0];
  try { const a = localStorage.getItem('sst-trabajador'); if (X.TRABAJADORES.includes(a)) actor = a; } catch { }
  const talk = (t, m, h) => st.talk(t, m, h);
  const $id = id => root.querySelector('#' + id);
  const first = () => actor.split(' ')[0];
  const tareas = () => X.tareasDe(actor);
  const consultables = () => S.items.filter(e => e.publico && e.publicado);
  const misReportes = () => S.findings.filter(f => f.reportado_por === actor).sort((a, b) => b.id.localeCompare(a.id));
  const cuando = d => d < 0 ? `atrasada ${-d} día${d < -1 ? 's' : ''}` : d === 0 ? 'para hoy' : d === 1 ? 'para mañana' : `en ${d} días`;

  /* ---------- tarjetas ---------- */
  const TIT = { rep: 'Reportar y mis reportes', tar: 'Mis tareas', con: 'Consultar', mis: 'Mis reportes' };
  function openCard(id, speak = true) {
    if (id === 'epp') { ctx = { kind: 'epp' }; X.hush(); renderSheet(); if (speak) st.quiet('Mira el clip: te muestro mis elementos de protección de pies a cabeza. Usa siempre los que exige tu tarea.', 'explicar'); return; }
    ctx = { kind: 'card', id }; renderSheet();
    if (!speak) return;
    if (id === 'rep') { awaiting = { kind: 'rep' }; return talk('Cuéntame qué viste o qué pasó y dónde. Por ejemplo: «cable pelado en el tablero de la línea 2». Si alguien está herido, primero pide primeros auxilios.', 'escuchar'); }
    if (id === 'tar') { const t = tareas(), late = t.filter(x => x.d < 0); return talk(t.length ? `Tienes ${t.length} tarea${t.length > 1 ? 's' : ''}${late.length ? `, ${late.length} atrasada${late.length > 1 ? 's' : ''}` : ''}. La primera: ${t[0].nombre}, ${cuando(t[0].d)}.` : 'No tienes tareas pendientes. ¡Buen trabajo!', late.length ? 'alertar' : 'guiar'); }
    if (id === 'con') return talk('Estos son los documentos vigentes que te aplican. Pregúntame, por ejemplo, «qué hago en una emergencia» o «cómo trabajo en alturas».', 'guiar');
    if (id === 'mis') { const m = misReportes(); return talk(m.length ? `Has hecho ${m.length} reporte${m.length > 1 ? 's' : ''}. ` + m.slice(0, 2).map(f => `${f.id}: ${X.F_EST[f.estado].toLowerCase()}`).join('; ') + '. Gracias por reportar.' : 'Aún no has hecho reportes. Cuando veas algo inseguro, dímelo.', 'guiar'); }
  }
  const trow = t => `<button class="row" data-t="${esc(t.k)}" data-id="${esc(t.id)}" data-i="${t.i ?? ''}"><span class="cl">${t.k === 'accion' ? esc(t.id) : esc(t.el.clausula)}</span><span class="ti">${esc(t.nombre)}<br><span class="muted small">${t.k === 'lectura' ? 'Lectura obligatoria' : t.k === 'accion' ? 'Acción asignada por SST' : `Cada ${t.el.tarea.frecuencia_dias === 1 ? 'día' : t.el.tarea.frecuencia_dias + ' días'}`}</span></span><span class="st"><span class="sla ${t.d < 0 ? 'late' : t.d <= 1 ? 'soon' : 'ok'}">${esc(cuando(t.d))}</span></span></button>`;
  const crow = e => `<button class="row" data-doc="${esc(e.id)}"><span class="cl">${esc(e.clausula)}</span><span class="ti">${esc(e.titulo)}<br><span class="muted small">${esc(e.tipo)} · v${e.publicado.version}</span></span><span class="st">${(e.lecturas || []).includes(actor) ? '<span class="pill st-ok">Leído</span>' : '<span class="pill st-pend">Sin leer</span>'}</span></button>`;
  const fpill = f => `<span class="pill ${f.estado === 'CERRADO' ? 'st-ok' : f.estado === 'REPORTADO' ? 'st-env' : 'st-rev'}">${esc(X.F_EST[f.estado])}</span>`;
  const rrow = f => `<button class="row" data-rep="${esc(f.id)}"><span class="cl">${esc(f.id)}</span><span class="ti">${esc(X.TIPOS[f.tipo])}<br><span class="muted small">${esc(f.lugar || '')}</span></span><span class="st">${fpill(f)}</span></button>`;
  function listHtml(id) {
    const empty = t => `<div class="empty">${S.ready ? t : 'Cargando…'}</div>`;
    if (id === 'rep') { const d = draft.rep || {}; return `<p class="muted small" style="margin-top:0">Reporta actos o condiciones inseguras, casi accidentes, incidentes o sugerencias. Nadie es sancionado por reportar (ISO 45001, 5.4).</p>
      <label for="u-rt">¿Qué viste o qué pasó?</label><textarea id="u-rt" placeholder="Ej.: derrame de aceite junto a la cizalla, el piso está resbaloso">${esc(d.texto || '')}</textarea>
      <label for="u-rl">¿Dónde?</label><input type="text" id="u-rl" value="${esc(d.lugar || '')}" placeholder="Área, línea o máquina">
      <label for="u-rf">Foto (opcional · se registra su huella SHA-256)</label><input type="file" id="u-rf" accept="image/*">
      ${d.archivo ? `<p class="small">Adjunto: <b>${esc(d.archivo.nombre)}</b> · <code>${esc(d.archivo.sha256.slice(0, 16))}…</code></p>` : ''}
      ${clasBox(d.clas)}
      <div class="acts"><button class="btn" data-act="rep">Revisar y enviar</button></div>
      <h3 style="margin:22px 0 8px">📨 Mis reportes</h3>${(m => m.length ? `<div class="list">${m.map(rrow).join('')}</div>` : empty('Sin reportes todavía.'))(misReportes())}`; }
    if (id === 'tar') { const t = tareas(); return t.length ? `<p class="muted small" style="margin-top:0">Ordenadas por fecha. Toca una para cumplirla.</p><div class="list">${t.map(trow).join('')}</div>` : empty('No tienes tareas pendientes.'); }
    if (id === 'con') { const c = consultables(); return c.length ? `<div class="list">${c.map(crow).join('')}</div>` : empty('No hay documentos vigentes publicados.'); }
    if (id === 'mis') { const m = misReportes(); return m.length ? `<div class="list">${m.map(rrow).join('')}</div>` : empty('Sin reportes todavía.'); }
    return '';
  }
  function clasBox(c) {
    if (!c) return '';
    return `<div class="box ai ${c.gravedad_potencial === 'alta' ? 'bad' : ''}"><h4>Clasificación · Agente 2</h4><span class="src">${esc(c._fuente || '')}</span>
      <p style="margin:4px 0"><b>${esc(X.TIPOS[c.tipo] || c.tipo)}</b> · peligro ${esc((c.peligro || '').toLowerCase())} · gravedad potencial <b>${esc(c.gravedad_potencial)}</b></p>
      <p style="margin:4px 0"><b>Ahora mismo:</b> ${esc(c.accion_inmediata)}</p>
      ${(c.falta_preguntar || []).length ? `<p class="small" style="margin:4px 0 0">Falta: ${esc(c.falta_preguntar.join(', '))}</p>` : ''}
      <p class="small muted" style="margin:4px 0 0">Es un borrador. El responsable SST lo revisa e investiga.</p></div>`;
  }

  /* ---------- hoja inferior ---------- */
  function renderSheet() {
    if (!ctx || !st) return;
    const bk = ctx.from ? () => { ctx = ctx.from; renderSheet(); } : null;
    if (ctx.kind === 'card') return st.sheet(TIT[ctx.id], listHtml(ctx.id));
    if (ctx.kind === 'tarea') return st.sheet('Cumplir tarea', `<div class="detail">${tareaHtml()}</div>`, bk);
    if (ctx.kind === 'doc') { const e = S.items.find(i => i.id === ctx.id); return st.sheet(e ? `${e.clausula} · ${e.titulo}` : 'Documento', `<div class="detail">${docHtml(e)}</div>`, bk); }
    if (ctx.kind === 'rep') { const f = S.findings.find(x => x.id === ctx.id); return st.sheet(f ? `${f.id} · ${X.TIPOS[f.tipo]}` : 'Reporte', `<div class="detail">${repHtml(f)}</div>`, bk); }
    if (ctx.kind === 'msgs') return st.sheet('Mensajes y comprobantes', msgsHtml());
    if (ctx.kind === 'imp') return st.sheet('¿Qué es la ISO 45001?', `<video src="app/img/peter-importancia.mp4" poster="app/img/peter-importancia.jpg" controls autoplay playsinline style="width:100%;max-height:60vh;border-radius:14px;background:#000"></video>`);
    if (ctx.kind === 'epp') return st.sheet('Mis elementos de protección', `<video src="app/img/peter-epp.mp4" poster="app/img/peter-epp.jpg" controls autoplay playsinline style="width:100%;max-height:60vh;border-radius:14px;background:#000"></video>`);
    if (ctx.kind === 'set') return st.sheet('Ajustes', setHtml());
  }
  function refreshSheet() {
    if (!st || !st.open || ['epp', 'imp'].includes(ctx?.kind)) return;
    const a = document.activeElement;
    if (a && st.body.contains(a) && /TEXTAREA|INPUT|SELECT/.test(a.tagName) && !['checkbox', 'radio', 'file'].includes(a.type)) return;
    const keep = st.body.scrollTop; renderSheet(); st.body.scrollTop = keep;
  }
  const go = c => { ctx = { ...c, from: ctx && ctx.kind === 'card' ? ctx : ctx?.from || null }; renderSheet(); };
  const tl = ids => { const ev = S.ledger.filter(e => ids.includes(e.entity_id)).slice(-5).reverse(); return ev.length ? `<h4 style="margin:16px 0 0">Trazabilidad</h4><ul class="tl">${ev.map(e => `<li><b>${esc(e.type.replace(/_/g, ' ').toLowerCase())}</b> · v${e.version} · ${esc(X.fHora(e.ts))}<br><span class="muted small">${esc(e.actor)} · <code>${esc(e.id)}</code></span></li>`).join('')}</ul>` : ''; };
  function curTarea() { return tareas().find(t => t.k === ctx.t && t.id === ctx.id && String(t.i ?? '') === String(ctx.i ?? '')); }
  function tareaHtml() {
    const t = curTarea();
    if (!t) return '<div class="empty">Esta tarea ya está cumplida. ¡Gracias!</div>';
    if (t.k === 'lectura') return docHtml(t.el);
    if (t.k === 'accion') return `<div class="box warn"><h4>Acción del ${esc(t.id)} · ${esc(t.rep.acciones[t.i].jerarquia || '')}</h4>${esc(t.nombre)}<p class="small" style="margin:6px 0 0">Fecha límite: <b>${esc(X.fFecha(t.f))}</b> ${X.sla(t.f, '')}</p></div>
      <p class="small muted">Origen: ${esc(t.rep.descripcion)}</p>
      <label for="u-tx">¿Qué hiciste? (evidencia)</label><textarea id="u-tx" placeholder="Qué se hizo, cuándo y dónde quedó el registro o la foto"></textarea>
      <div class="acts"><button class="btn" data-act="acc">Reportar acción cumplida</button></div>${tl([t.id])}`;
    const r = t.ultima;
    return `<div class="box"><h4>${esc(t.nombre)}</h4><p style="margin:0">${esc(t.el.clausula)} · ${esc(t.el.titulo)}</p><p class="small" style="margin:6px 0 0">${esc(cuando(t.d))} · ${esc(X.fFecha(t.f))}${r ? ` · última: ${esc(X.fFecha(r.fecha))} (${esc(r.resultado)})` : ''}</p></div>
      ${t.el.publicado?.resumen ? `<p class="small">${esc(t.el.publicado?.resumen)}</p>` : ''}
      <h4 style="margin:12px 0 0">Resultado</h4><div class="chk"><label><input type="radio" name="u-res" value="ok" checked> Todo en orden</label><label><input type="radio" name="u-res" value="nov"> Con novedad</label></div>
      <label for="u-tx">Observación</label><textarea id="u-tx" placeholder="Opcional si todo está en orden"></textarea>
      <div class="acts"><button class="btn" data-act="tarea">Registrar tarea cumplida</button></div>${tl([t.id])}`;
  }
  function docHtml(e) {
    if (!e) return '<div class="empty">Documento no encontrado.</div>';
    const leido = (e.lecturas || []).includes(actor), pb = e.publicado || { contenido: '', resumen: '', version: e.version };
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${X.norma()}<span class="pill st-ok">Vigente</span><span class="muted small">${esc(e.tipo)} · versión ${pb.version}</span></div>
      ${pb.resumen ? `<div class="box good" style="margin-top:10px"><h4>En pocas palabras</h4>${esc(pb.resumen)}</div>` : ''}
      <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">Documento completo</summary><pre class="doc">${esc(pb.contenido)}</pre></details>
      <p class="small muted">Aprobado por ${esc(e.aprobacion?.por || e.aprobador)}.</p>
      ${leido ? '<p class="small"><b>Ya confirmaste la lectura de esta versión.</b></p>' : `<div class="acts"><button class="btn" data-act="leer" data-id="${esc(e.id)}">Confirmar que lo leí y entendí</button></div>`}`;
  }
  function repHtml(f) {
    if (!f) return '<div class="empty">Reporte no encontrado.</div>';
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${fpill(f)}<span class="muted small">${esc(f.lugar || '')} · v${f.version}</span></div>
      <p>${esc(f.descripcion)}</p>${clasBox(f.clasificacion)}
      ${f.acciones ? `<div class="box"><h4>Acciones definidas por SST</h4><ul>${f.acciones.map(a => `<li>${esc(a.accion)} · <span class="muted small">${esc(a.responsable.split(' · ')[0])} · ${esc(X.fFecha(a.vence))}${a.hecha ? ' · hecha' : ''}</span></li>`).join('')}</ul></div>` : ''}
      ${f.cierre ? `<div class="box good"><h4>Cerrado</h4>${esc(f.cierre.comentario)}</div>` : ''}${tl([f.id])}`;
  }
  function msgsHtml() {
    const mine = misReportes().map(f => f.id);
    const avisos = S.ledger.filter(e => (mine.includes(e.entity_id) && e.role !== 'trabajador') || e.type === 'ELEMENTO_APROBADO' && S.items.find(i => i.id === e.entity_id)?.publico).slice(-6).reverse();
    const rx = S.ledger.filter(e => e.actor === actor).slice(-8).reverse();
    return `<h3 style="margin-top:0">Avisos</h3>${avisos.length ? `<ul class="tl">${avisos.map(e => `<li><b>${esc(e.type.replace(/_/g, ' ').toLowerCase())}</b> en ${esc(e.entity_id)}<br><span class="muted small">${esc(e.actor)} · ${esc(X.fHora(e.ts))}</span></li>`).join('')}</ul>` : '<div class="empty">Sin avisos.</div>'}
      <h3 style="margin-top:18px">Mis comprobantes</h3><p class="muted small">Cada envío queda como transacción inmutable en el libro mayor.</p>${rx.length ? rx.map(X.receipt).join('') : '<div class="empty">Aún no hay comprobantes.</div>'}`;
  }
  function setHtml() {
    return `<label for="u-actor">Soy</label><select id="u-actor">${X.TRABAJADORES.map(a => `<option${a === actor ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>
      <div class="chk" style="margin-top:12px"><label><input type="checkbox" data-voz ${X.V.on ? 'checked' : ''}> Respuestas habladas</label></div>
      <div class="box"><h4>Cómo hablar con Peter</h4><ul><li>«Quiero reportar: cable pelado en el tablero de la línea 2»</li><li>«¿Qué tareas tengo?»</li><li>«¿Qué hago en una emergencia?»</li><li>«¿Cómo trabajo en alturas?»</li><li>«¿En qué va mi reporte?»</li><li>«Muéstrame los elementos de protección»</li><li>«¿Qué es la ISO 45001?»</li></ul><p class="small muted" style="margin:0">Siempre te pido confirmación antes de registrar algo.</p></div>
      ${S.mode === 'local' ? '<div class="acts"><button class="btn ghost" data-act="reset">Reiniciar demo local</button></div>' : ''}
      <p class="small muted">${S.mode === 'nube' ? 'Conectado al libro mayor compartido' : 'Modo demo local'} · ${S.ledger.length} eventos. ${esc(X.ORG.nombre)}: datos de ejemplo ficticios.</p>`;
  }

  /* ---------- intención (reglas primero, IA como respaldo) ---------- */
  function intent(t) {
    const s = X.words(t).trim();
    if (st.pending && /^(si|confirm|dale|correcto|de acuerdo|adelante|ok)/.test(s)) return { i: 'si' };
    if (st.pending && /^(no|cancel|espera|detente)/.test(s)) return { i: 'no' };
    if (/ayuda|que puedes|como funciona/.test(s)) return { i: 'ayuda' };
    if (/comprobante|recibo|mensaje|aviso/.test(s)) return { i: 'msgs' };
    if (/reportar|reporto|reporte de|quiero avisar|hay un|hay una|casi (me|se)|se cayo|me corte|accidente|inseguro|peligro/.test(s) && !/mi(s)? reporte|en que va/.test(s)) return { i: 'reportar', texto: t.includes(':') ? t.split(':').slice(1).join(':').trim() : (/^(quiero |voy a )?report(ar|o)\.?$/.test(s) ? '' : t) };
    if (/mi(s)? reporte|en que va|estado de/.test(s)) return { i: 'card', c: 'mis' };
    if (/tarea|pendiente|que tengo|por hacer|inspeccion|charla/.test(s)) return { i: 'card', c: 'tar' };
    if (/que es (la )?(iso )?45001|por que (importa|es importante)|importancia|para que sirve (la )?(iso|norma)/.test(s)) return { i: 'imp' };
    if (/elementos? de proteccion|\bepp\b|que debo usar|que me pongo/.test(s)) return { i: 'epp' };
    const e = X.findItem(s);
    if (e && e.publico) return { i: 'doc', e };
    if (/document|consultar|politica|procedimiento|como (hago|trabajo)|que hago/.test(s)) return { i: 'card', c: 'con' };
    return null;
  }
  async function handle(t) {
    t = (t || '').trim(); if (!t) return;
    st.heard(t);
    if (awaiting?.kind === 'rep' && !st.pending && !/^(no|cancel)/i.test(t) && !/tarea|consultar|ayuda/.test(X.words(t))) { awaiting = null; return startRep(t, ''); }
    awaiting = null;
    let r = intent(t);
    if (!r) {
      st.quiet('Déjame entenderte…', 'analizar');
      const a = await X.agent('intencion', [t, 'reportar, tareas, consultar, mis_reportes, ayuda'], () => ({ intencion: '' }));
      const map = { tareas: 'tar', consultar: 'con', mis_reportes: 'mis' };
      if (map[a.intencion]) r = { i: 'card', c: map[a.intencion] };
      else if (a.intencion === 'reportar') r = { i: 'reportar', texto: a.texto || t };
      else if (a.intencion === 'ayuda') r = { i: 'ayuda' };
    }
    if (!r) return talk('No te entendí bien. Puedes decir: «quiero reportar», «qué tareas tengo» o «qué hago en una emergencia».', 'guiar');
    switch (r.i) {
      case 'si': return st.doConfirm();
      case 'no': st.clearConfirm(); return talk('Cancelado. No se registró nada.', 'guiar');
      case 'card': return openCard(r.c);
      case 'msgs': ctx = { kind: 'msgs' }; renderSheet(); { const e = [...S.ledger].reverse().find(e => e.actor === actor); return talk(e ? `Tu último comprobante es ${e.id.split('-').pop()}: ${e.type.replace(/_/g, ' ').toLowerCase()}, ${X.fHora(e.ts)}.` : 'Aún no tienes comprobantes.', 'confirmar'); }
      case 'ayuda': ctx = { kind: 'set' }; renderSheet(); return talk('Estoy para cuidarte. Puedes reportar algo inseguro, preguntarme tus tareas o cómo hacer un trabajo de forma segura. Antes de registrar algo te pido confirmación y te doy un comprobante.', 'guiar');
      case 'doc': go({ kind: 'doc', id: r.e.id }); return talk(r.e.publicado?.resumen || `${r.e.titulo}: está vigente, versión ${r.e.version}.`, 'explicar');
      case 'imp': ctx = { kind: 'imp' }; X.hush(); renderSheet(); return st.quiet('Mira el clip: te explico qué es la ISO 45001 y por qué importa para volver sano a casa.', 'explicar');
      case 'epp': ctx = { kind: 'epp' }; X.hush(); renderSheet(); return st.quiet('Mira el clip: te muestro mis elementos de protección de pies a cabeza. Usa siempre los que exige tu tarea.', 'explicar');
      case 'reportar': if (!r.texto) { openCard('rep'); return; } return startRep(r.texto, '');
    }
  }

  /* ---------- reporte: Agente 2 + confirmación + transacción ---------- */
  async function startRep(texto, lugar, archivo) {
    ctx = { kind: 'card', id: 'rep' };
    draft.rep = { ...(draft.rep || {}), texto, lugar: lugar || draft.rep?.lugar || '', archivo: archivo || draft.rep?.archivo || null, clas: null };
    renderSheet();
    talk('Lo reviso para clasificarlo…', 'analizar');
    const c = await X.agent('reporte', [texto, { lugar }], () => X.fb.reporte(texto));
    if (!X.TIPOS[c.tipo]) c.tipo = 'CONDICION_INSEGURA';
    draft.rep.clas = c; renderSheet();
    const alta = c.gravedad_potencial === 'alta';
    talk(`${alta ? 'Atención: ' + c.accion_inmediata + ' ' : ''}Lo clasifico como ${X.TIPOS[c.tipo].toLowerCase()}, peligro ${c.peligro.toLowerCase()}. ¿Lo envío al responsable SST? Di «sí, confirmo» o pulsa Confirmar.`, alta ? 'alertar' : 'confirmar');
    st.confirm(`${X.TIPOS[c.tipo]} · gravedad ${c.gravedad_potencial}. ¿Envío el reporte a SST?`, async () => {
      const d = draft.rep, n = S.findings.length + 1, id = 'REP-' + String(n).padStart(3, '0');
      const ev = await X.tx({ entity: 'finding', id, to: 'REPORTADO', type: 'REPORTE_CREADO', actor, role: 'trabajador', payload: { tipo: c.tipo, gravedad: c.gravedad_potencial, foto_sha256: d.archivo?.sha256 || null },
        patch: { tipo: c.tipo, descripcion: d.texto, lugar: d.lugar || $id('u-rl')?.value || c.lugar || 'Sin indicar', reportado_por: actor, clasificacion: c, foto: d.archivo || null } });
      draft.rep = {}; done(ev, `Tu reporte ${id} ya está con el responsable SST. Gracias por cuidar a tus compañeros.`);
    });
  }
  function done(ev, extra = '') {
    talk(`Listo. Comprobante ${ev.id.split('-').pop()}. ${extra}`, 'confirmar');
    ctx = { kind: 'msgs' }; renderSheet();
  }

  /* ---------- eventos dentro de la hoja ---------- */
  async function onChange(e) {
    if (e.target.matches('[data-voz]')) return X.setVoice(e.target.checked);
    if (e.target.id === 'u-actor') { actor = e.target.value; greeted = false; try { localStorage.setItem('sst-trabajador', actor); } catch { } return refreshAll(); }
    if (e.target.id === 'u-rf' && e.target.files[0]) {
      const f = e.target.files[0], hash = await X.sha(await f.arrayBuffer());
      draft.rep = { ...(draft.rep || {}), texto: $id('u-rt')?.value || '', lugar: $id('u-rl')?.value || '', archivo: { nombre: f.name, tam: f.size, sha256: hash } };
      renderSheet(); toast('Huella registrada: ' + hash.slice(0, 12) + '…');
    }
  }
  async function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.card) return openCard(b.dataset.card);
    if (b.dataset.t) { go({ kind: 'tarea', t: b.dataset.t, id: b.dataset.id, i: b.dataset.i }); const t = curTarea(); if (t) talk(t.k === 'lectura' ? `${t.el.titulo}. ${t.el.publicado?.resumen || ''} Cuando lo leas, confírmalo abajo.` : t.k === 'accion' ? `Acción del ${t.id}: ${t.nombre}. Cuéntame qué hiciste.` : `${t.nombre}, ${cuando(t.d)}. ¿Todo en orden o con novedad?`, 'guiar'); return; }
    if (b.dataset.doc) { const d = S.items.find(i => i.id === b.dataset.doc); go({ kind: 'doc', id: d.id }); return talk(d.publicado?.resumen || d.titulo, 'explicar'); }
    if (b.dataset.rep) { const f = S.findings.find(x => x.id === b.dataset.rep); go({ kind: 'rep', id: f.id }); return talk(`${f.id}, ${X.TIPOS[f.tipo].toLowerCase()}: ${X.F_EST[f.estado].toLowerCase()}.`, 'guiar'); }
    const act = b.dataset.act;
    if (act === 'reset') { await X.resetLocal(); return toast('Demo reiniciada'); }
    if (act === 'rep') {
      const t = $id('u-rt').value.trim(), l = $id('u-rl').value.trim();
      if (t.length < 10) return talk('Cuéntame un poco más: qué viste y qué podría pasar.', 'guiar');
      return startRep(t, l, draft.rep?.archivo);
    }
    if (act === 'leer') {
      const el = S.items.find(i => i.id === b.dataset.id);
      return st.confirm(`¿Confirmas que leíste y entendiste «${el.titulo}» versión ${el.publicado?.version}?`, async () => done(await X.tx({ entity: 'item', id: el.id, to: null, type: 'LECTURA_CONFIRMADA', actor, role: 'trabajador', payload: { version_doc: el.publicado?.version }, patch: { lecturas: [...(el.lecturas || []), actor] } }), 'Lectura registrada.'));
    }
    if (act === 'tarea') {
      const t = curTarea(); if (!t) return;
      const res = root.querySelector('input[name=u-res]:checked')?.value, obs = $id('u-tx').value.trim();
      if (res === 'nov' && obs.length < 8) return talk('Si hay novedad, descríbela para que SST la atienda.', 'guiar');
      const resultado = res === 'ok' ? (obs || 'Todo en orden') : 'Novedad: ' + obs;
      return st.confirm(`¿Registro «${t.nombre}» como cumplida${res === 'nov' ? ' con novedad' : ''}?`, async () => {
        const el = S.items.find(i => i.id === t.id), fecha = X.hoy();
        const ev = await X.tx({ entity: 'item', id: el.id, to: null, type: 'TAREA_CUMPLIDA', actor, role: 'trabajador', payload: { tarea: t.nombre, resultado, fecha }, patch: { tarea: { ...el.tarea, registro: { ...(el.tarea.registro || {}), [actor]: { fecha, resultado, proxima: X.addDays(fecha, el.tarea.frecuencia_dias) } } } } });
        done(ev, res === 'nov' ? 'Como hubo novedad, te abro el reporte para que SST la atienda.' : `Próxima: ${X.fFecha(X.addDays(fecha, el.tarea.frecuencia_dias))}.`);
        if (res === 'nov') { draft.rep = { texto: `${t.nombre}: ${obs}`, lugar: '' }; ctx = { kind: 'card', id: 'rep' }; renderSheet(); }
      });
    }
    if (act === 'acc') {
      const t = curTarea(); if (!t) return;
      const obs = $id('u-tx').value.trim();
      if (obs.length < 10) return talk('Cuéntame qué hiciste y dónde quedó el registro.', 'guiar');
      return st.confirm(`¿Reporto como cumplida la acción del ${t.id}?`, async () => {
        const f = S.findings.find(x => x.id === t.id);
        const acciones = f.acciones.map((a, i) => i === t.i ? { ...a, hecha: true, hecha_fecha: X.hoy(), evidencia: obs } : a);
        const todas = acciones.every(a => a.hecha);
        const ev = await X.tx({ entity: 'finding', id: f.id, to: todas ? 'EN_VERIFICACION' : null, type: todas ? 'EJECUCION_REPORTADA' : 'ACCION_CUMPLIDA', actor, role: 'trabajador', expectVersion: f.version, payload: { accion: t.i, evidencia: obs }, patch: { acciones } });
        done(ev, todas ? 'Todas las acciones están hechas: SST verificará la eficacia.' : 'SST ya lo ve.');
      });
    }
  }

  function refreshAll() {
    if (!root || !st) return;
    const t = tareas();
    st.badges({ rep: 0, tar: t.length, con: consultables().filter(e => !(e.lecturas || []).includes(actor)).length, mis: misReportes().filter(f => f.estado !== 'CERRADO').length, msg: 0 });
    refreshSheet();
    if (S.ready && !greeted) {
      greeted = true;
      const late = t.filter(x => x.d < 0), h = new Date().getHours(), sal = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
      st.quiet(S.items.length ? `${sal}, ${first()}. Soy Peter, tu guía de seguridad y salud en el trabajo. Tienes ${t.length} tarea${t.length !== 1 ? 's' : ''}${late.length ? `, ${late.length} atrasada${late.length > 1 ? 's' : ''}` : ''}. Si ves algo inseguro, dime «quiero reportar».` : `${sal}. Soy Peter. Aún no hay un sistema de gestión cargado.`, late.length ? 'alertar' : 'guiar');
      let ir = false; try { ir = sessionStorage.getItem('abrir-pendientes') === '1'; sessionStorage.removeItem('abrir-pendientes'); } catch { }
      if (ir && S.items.length) openCard('tar');
      let cd = null; try { cd = sessionStorage.getItem('abrir-card'); sessionStorage.removeItem('abrir-card'); } catch { }
      if (cd && !ir) openCard(cd);
    }
  }

  return {
    mount(el) {
      root = el; greeted = false; ctx = null;
      st = Stage.build(el, { key: 'u', theme: 'mare', name: 'Peter', role: 'Guía ISO 45001', logo: LOGO, picture: Stage.picture('norma', 'app/img/peter.jpg'), voiceConfirm: true, voice: 'airy',
        placeholder: 'Escribe a Peter…', cards: [{ id: 'rep', label: 'Reportar', icon: ICON.rep }, { id: 'tar', label: 'Mis tareas', icon: ICON.tar }, { id: 'con', label: 'Consultar', icon: ICON.con }, { id: 'mis', label: 'Mis reportes', icon: ICON.mis }, { id: 'epp', label: 'Mis EPP', icon: ICON.epp }],
        onText: handle, onMessages: () => { ctx = { kind: 'msgs' }; renderSheet(); }, onSettings: () => { ctx = { kind: 'set' }; renderSheet(); }, onClose: () => { st.body.querySelectorAll('video').forEach(v => v.pause()); ctx = null; awaiting = null; } });
      onStore = () => refreshAll(); X.subs.add(onStore);
      el.addEventListener('click', onClick); el.addEventListener('change', onChange);
      refreshAll();
    },
    unmount() { X.subs.delete(onStore); root.removeEventListener('click', onClick); root.removeEventListener('change', onChange); st && st.unbind(); root = null; st = null; }
  };
})();
