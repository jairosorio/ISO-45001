/* admin.js — ARCHIVO 2 · Vista Responsable SST / Gerencia / COPASST (ISO 45001)
   Línea Nebrija: Norma a pantalla completa en marco de arco, subtítulo, tarjetas Construir · Aprobar · Control · Indicadores.
   Construir el SG-SST (P), aprobarlo (cuatro ojos), controlarlo en el día a día (H-V) y mejorar con los reportes (A).
   Regla HITL: la voz y la IA preparan; solo el botón «Firmar» registra aprobaciones y cierres. */
window.VIEWS = window.VIEWS || {};
window.VIEWS.admin = (() => {
  const X = ISO, { S, esc, $ } = X;
  const [RSST, GER, COP] = X.GESTION;
  const G = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const ICON = {
    construir: `<svg viewBox="0 0 32 32" ${G}><path d="M5 27h22"/><path d="M8 27V13l8-6 8 6v14"/><path d="M13 27v-7h6v7"/><path d="M3 15l13-10 13 10"/></svg>`,
    aprobar: `<svg viewBox="0 0 32 32" ${G}><path d="M7 4h13l6 6v18H7z"/><path d="M20 4v6h6"/><path d="M11 18l3.5 3.5L21 15"/></svg>`,
    control: `<svg viewBox="0 0 32 32" ${G}><circle cx="16" cy="17" r="11"/><path d="M16 10v7l4.5 3"/><path d="M12 3h8M16 3v3"/></svg>`,
    indicadores: `<svg viewBox="0 0 32 32" ${G}><path d="M4 28h24"/><rect x="7" y="16" width="4" height="12"/><rect x="14" y="9" width="4" height="19"/><rect x="21" y="13" width="4" height="15"/></svg>`
  };
  const LOGO = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="21" fill="#f3ead8"/><circle cx="22" cy="22" r="17" fill="none" stroke="#7a5a26" stroke-width="1"/><text x="22" y="20" text-anchor="middle" font-size="8" font-weight="700" fill="#3a2a14" font-family="Cormorant Garamond,serif">SG-SST</text><text x="22" y="30" text-anchor="middle" font-size="7.5" fill="#3a2a14" font-family="Cormorant Garamond,serif">45001</text></svg>';
  let root, st, ctx = null, greeted = false, ai = {}, onStore, q = '';
  let actor = RSST;
  try { const a = localStorage.getItem('sst-gestion'); if (X.GESTION.includes(a)) actor = a; } catch { }
  const talk = (t, m, h) => st.talk(t, m, h);
  const sign = (txt, run) => st.confirm(txt, async () => { try { await run(); } catch (e) { talk(e.message, 'alertar'); } });
  const corto = a => a.split(' · ')[0];
  function done(ev, extra = '') { talk(`Firmado. Comprobante ${ev.id.split('-').pop()}. ${ev.entity_id} queda en ${X.ESTADOS[ev.to_state]?.l || X.F_EST[ev.to_state] || ev.to_state}. ${extra}`, 'confirmar'); refreshSheet(true); }

  const porConstruir = () => S.items.filter(e => ['POR_CREAR', 'BORRADOR', 'POR_REVISAR'].includes(e.estado)).sort((a, b) => a.vence.localeCompare(b.vence));
  const porAprobar = () => S.items.filter(e => e.estado === 'EN_APROBACION');
  const repNuevos = () => S.findings.filter(f => f.estado === 'REPORTADO');
  const repInvest = () => S.findings.filter(f => f.estado === 'EN_INVESTIGACION');
  const repVerif = () => S.findings.filter(f => f.estado === 'EN_VERIFICACION');
  const puedeAprobar = e => e.aprobador === actor && e.enviado_por !== actor;

  /* ---------- tarjetas ---------- */
  const TIT = { construir: 'Construir el sistema', aprobar: 'Aprobar y atender', control: 'Control del día a día', indicadores: 'Indicadores ISO 45001', ledger: 'Libro mayor', set: 'Ajustes' };
  function openCard(id, speak = true) {
    ctx = { kind: id }; renderSheet();
    if (!speak) return;
    const m = X.indicadores();
    if (id === 'construir') { const c = porConstruir(); return talk(`El sistema va en ${m.pImpl}%: ${m.vig} de ${m.n} elementos vigentes. ${c.length ? `Faltan ${c.length}; el más urgente es ${c[0].clausula}, ${c[0].titulo}. Puedo redactarte el borrador.` : 'No hay elementos por construir.'}`, 'guiar'); }
    if (id === 'aprobar') { const a = porAprobar(), mias = a.filter(puedeAprobar), n = repNuevos().length, v = repVerif().length; return talk(`${a.length} documento${a.length !== 1 ? 's' : ''} en aprobación${a.length ? `, ${mias.length} te corresponde${mias.length !== 1 ? 'n' : ''} firmar a ti` : ''}. ${n} reporte${n !== 1 ? 's' : ''} nuevo${n !== 1 ? 's' : ''} y ${v} ${v !== 1 ? 'acciones' : 'acción'} por verificar.`, n || mias.length ? 'alertar' : 'guiar'); }
    if (id === 'control') { const a = X.alertas().filter(x => x.d <= 1); return talk(a.length ? `${a.length} alerta${a.length > 1 ? 's' : ''}: ` + a.slice(0, 3).map(x => `${x.que}${x.tipo !== 'aprobacion' && x.tipo !== 'reporte' ? `, ${corto(x.quien)}` : ''}`).join('; ') + '.' : 'Todo al día. Nada vence en las próximas 24 horas.', a.length ? 'alertar' : 'confirmar'); }
    if (id === 'indicadores') return talk(`Implementación ${m.pImpl}%. Tareas al día ${m.pTareas}%. ${m.abiertos} reporte${m.abiertos !== 1 ? 's' : ''} abierto${m.abiertos !== 1 ? 's' : ''}. ${m.diasSin} días sin accidentes.`, 'explicar');
  }
  const back = () => ctx?.from ? () => { ctx = ctx.from; renderSheet(); } : null;
  const open = (kind, id) => { ctx = { kind, id, from: ctx && !['el', 'rep'].includes(ctx.kind) ? ctx : ctx?.from || null }; renderSheet(); };
  const erow = e => `<button class="row" data-el="${esc(e.id)}"><span class="cl">${esc(e.clausula)}</span><span class="ti">${esc(e.titulo)}<br><span class="muted small">${esc(e.tipo)} · aprueba ${esc(corto(e.aprobador))}</span></span><span class="st">${X.pill(e.estado)}</span><span class="meta">${X.sla(e.vence, e.estado)}</span></button>`;
  const fpill = f => `<span class="pill ${f.estado === 'CERRADO' ? 'st-ok' : f.estado === 'REPORTADO' ? 'st-nc' : 'st-rev'}">${esc(X.F_EST[f.estado])}</span>`;
  const rrow = f => `<button class="row" data-rep="${esc(f.id)}"><span class="cl">${esc(f.id)}</span><span class="ti">${esc(X.TIPOS[f.tipo])} · ${esc(f.clasificacion?.peligro || '')}<br><span class="muted small">${esc(f.lugar || '')} · gravedad ${esc(f.clasificacion?.gravedad_potencial || '?')}</span></span><span class="st">${fpill(f)}</span></button>`;
  function vConstruir() {
    const c = porConstruir(), m = X.indicadores();
    return `<p class="muted small" style="margin-top:0">${esc(X.ORG.nombre)} · ${m.vig} de ${m.n} elementos vigentes (${m.pImpl}%). Toca una estación para ver su capítulo.</p>${X.metro(S.items, ctx.cap || null)}
      <h3 style="margin-top:16px">${ctx.cap ? `Capítulo ${ctx.cap} · ${X.CAP[ctx.cap]}` : 'Por construir o revisar'}</h3>
      <div class="list">${(ctx.cap ? S.items.filter(e => e.capitulo === ctx.cap) : c).map(erow).join('') || '<div class="empty">Nada pendiente.</div>'}</div>
      <details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:700">Todos los elementos (${S.items.length})</summary><div class="list" style="margin-top:8px">${S.items.map(erow).join('')}</div></details>`;
  }
  function vAprobar() {
    const a = porAprobar(), n = repNuevos(), iv = repInvest(), v = repVerif();
    return `<h3 style="margin-top:0">Documentos en aprobación</h3>${a.length ? `<div class="list">${a.map(erow).join('')}</div>` : '<div class="empty">Nada en aprobación.</div>'}
      <h3 style="margin-top:16px">Reportes nuevos</h3>${n.length ? `<div class="list">${n.map(rrow).join('')}</div>` : '<div class="empty">Sin reportes nuevos.</div>'}
      ${iv.length ? `<h3 style="margin-top:16px">En investigación</h3><div class="list">${iv.map(rrow).join('')}</div>` : ''}
      <h3 style="margin-top:16px">Acciones por verificar</h3>${v.length ? `<div class="list">${v.map(rrow).join('')}</div>` : '<div class="empty">Nada por verificar.</div>'}
      <details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:700">Todos los reportes (${S.findings.length})</summary><div class="list" style="margin-top:8px">${S.findings.map(rrow).join('')}</div></details>`;
  }
  function vControl() {
    const a = X.alertas();
    const wa = a.filter(x => x.d <= 1 && ['tarea', 'accion', 'lectura'].includes(x.tipo)).slice(0, 2).map(x => `Norma SST · Recordatorio\n${x.que}\n${x.d < 0 ? `Atrasada ${-x.d} día(s)` : x.d === 0 ? 'Vence hoy' : 'Vence mañana'} (${X.fFecha(x.f)})\nRef: ${x.ref}\nRegístrala solo en la plataforma. Este canal no aprueba ni cierra nada.`);
    return `<p class="muted small" style="margin-top:0">Agente 4 · cálculo determinista sobre las fechas del libro mayor (sin IA). Crítico: vence hoy o mañana.</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Nivel</th><th>Qué</th><th>Quién</th><th class="num">Fecha</th><th></th></tr></thead><tbody>
      ${a.map(x => `<tr><td><span class="sla ${x.d < 0 ? 'late' : x.d <= 1 ? 'soon' : 'ok'}">${x.nivel}${x.d < 0 ? ` · ${-x.d} d` : ''}</span></td><td>${esc(x.que)}<br><code class="small">${esc(x.ref)}</code></td><td>${esc(corto(x.quien))}</td><td class="num">${esc(X.fFecha(x.f))}</td><td>${x.tipo === 'revision' ? `<button class="chip" data-act="vencer" data-id="${esc(x.ref)}">Abrir revisión</button>` : x.ref.startsWith('REP') ? `<button class="chip" data-rep="${esc(x.ref)}">Ver</button>` : x.tipo === 'meta' || x.tipo === 'aprobacion' ? `<button class="chip" data-el="${esc(x.ref)}">Ver</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">Sin alertas.</td></tr>'}</tbody></table></div>
      <h3 style="margin-top:20px">Canal periférico WhatsApp · vista previa</h3>
      <p class="muted small">Opcional y desactivado por defecto. Solo avisa con la referencia; nunca aprueba documentos ni cierra reportes.</p>
      <div class="grid2">${wa.length ? wa.map(m => `<div><div class="wa">${esc(m)}</div><button class="chip" data-copy="${esc(m)}" style="margin-top:6px">Copiar mensaje</button></div>`).join('') : '<div class="empty">Sin recordatorios críticos.</div>'}</div>`;
  }
  function vIndicadores() {
    const m = X.indicadores(), caps = [4, 5, 6, 7, 8, 9, 10], E = ['VIGENTE', 'EN_APROBACION', 'BORRADOR', 'POR_REVISAR', 'POR_CREAR'];
    const col = { VIGENTE: 'var(--green)', EN_APROBACION: 'var(--blue)', BORRADOR: 'var(--amber)', POR_REVISAR: 'var(--red)', POR_CREAR: 'var(--line)' };
    const bar = arr => `<div class="bar">${E.map(e => { const n = arr.filter(i => i.estado === e).length; return n ? `<i style="width:${n / arr.length * 100}%;background:${col[e]}" title="${X.ESTADOS[e].l}: ${n}"></i>` : ''; }).join('')}</div>`;
    const tipos = Object.keys(X.TIPOS).map(k => [X.TIPOS[k], S.findings.filter(f => f.tipo === k).length]);
    const kpi = (v, l) => `<div class="card" style="text-align:center"><b style="font-size:28px">${v}</b><p class="small muted" style="margin:2px 0 0">${l}</p></div>`;
    return `<div class="grid2" style="grid-template-columns:repeat(2,minmax(0,1fr))">${kpi(m.pImpl + '%', 'Implementación del SG-SST')}${kpi(m.pTareas + '%', `Tareas al día (${m.tareasOk}/${m.tareasTot})`)}${kpi(m.abiertos, 'Reportes abiertos')}${kpi(m.diasSin, 'Días sin accidentes')}</div>
      <div class="card" style="margin-top:14px"><h3>Avance por capítulo (PHVA)</h3>${caps.map(c => { const a = S.items.filter(i => i.capitulo === c); return a.length ? `<p style="margin:10px 0 4px"><b>${c} · ${X.CAP[c]}</b> <span class="muted small">${X.PHVA[c]} · ${a.length} elementos</span></p>${bar(a)}` : ''; }).join('')}
        <div class="legend" style="margin-top:12px">${E.map(e => `<span><i style="background:${col[e]}"></i>${X.ESTADOS[e].l}</span>`).join('')}</div></div>
      <div class="card" style="margin-top:14px"><h3>Reportes por tipo</h3><table><tbody>${tipos.map(([l, n]) => `<tr><td>${l}</td><td class="num"><b>${n}</b></td></tr>`).join('')}</tbody></table>
        <p class="small muted">Acciones: ${m.accOk} de ${m.acc} cerradas a tiempo · Eventos en libro mayor: ${S.ledger.length}</p></div>`;
  }
  function vLedger() {
    const L = [...S.ledger].reverse().filter(e => !q || X.words([e.id, e.type, e.entity_id, e.actor].join(' ')).includes(X.words(q)));
    return `<p class="muted small" style="margin-top:0">Solo se agregan eventos. Cada uno guarda la huella SHA-256 del anterior: si alguien altera un registro, la verificación lo detecta.</p>
      <div class="acts" style="margin-bottom:12px"><button class="btn" data-act="verify">Verificar integridad</button><input type="text" id="a-q" placeholder="Filtrar por TX, elemento, tipo o persona" value="${esc(q)}" style="flex:1 1 240px"></div><div id="a-vr"></div>
      <div class="scroll"><table class="stack"><thead><tr><th class="num">#</th><th>Transacción</th><th>Evento</th><th>Registro</th><th>Estado</th><th>Responsable</th><th>Huella</th></tr></thead><tbody>
      ${L.slice(0, 120).map(e => `<tr><td class="num">${e.seq}</td><td><code>${esc(e.id)}</code><br><span class="muted small">${esc(X.fHora(e.ts))}</span></td><td>${esc(e.type.replace(/_/g, ' ').toLowerCase())}</td><td>${esc(e.entity_id)} · v${e.version}</td><td>${esc(e.from_state || '—')} → ${esc(e.to_state)}</td><td>${esc(e.actor)}</td><td><code title="${esc(e.hash)}">${esc(e.hash.slice(0, 10))}…</code></td></tr>`).join('')}</tbody></table></div>
      ${S.mode === 'local' ? '<p class="small muted">Modo demo local: los datos viven en este navegador. <button class="chip" data-act="reset">Reiniciar demo</button></p>' : ''}`;
  }
  function setHtml() {
    return `<label for="a-actor">Firmo como</label><select id="a-actor">${X.GESTION.map(a => `<option${a === actor ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>
      <p class="small muted">Cuatro ojos: quien envía un documento no puede aprobarlo, y cada documento solo lo aprueba su aprobador (gerencia o COPASST).</p>
      <div class="chk" style="margin-top:12px"><label><input type="checkbox" data-voz ${X.V.on ? 'checked' : ''}> Respuestas habladas</label></div>
      <div class="box"><h4>Cómo hablar con Norma</h4><ul><li>«¿Cómo va el sistema?»</li><li>«Redacta la política» o «borrador del 6.2»</li><li>«¿Qué hay por aprobar?»</li><li>«Alertas de hoy»</li><li>«Investiga el REP-002»</li><li>«Verificar libro mayor»</li></ul><p class="small muted" style="margin:0">Norma redacta y contrasta. Aprobar y cerrar solo se firma con el botón.</p></div>
      <p class="small muted">${S.mode === 'nube' ? 'Conectado al libro mayor compartido' : 'Modo demo local'} · ${S.ledger.length} eventos. ${esc(X.ORG.nombre)}: datos de ejemplo ficticios.</p>`;
  }
  function renderSheet() {
    if (!ctx || !st) return;
    const k = ctx.kind;
    if (k === 'el') { const e = S.items.find(i => i.id === ctx.id); return st.sheet(e ? `${e.clausula} · ${e.titulo}` : 'Elemento', `<div class="detail">${e ? elHtml(e) : ''}</div>`, back()); }
    if (k === 'rep') { const f = S.findings.find(x => x.id === ctx.id); return st.sheet(f ? `${f.id} · ${X.TIPOS[f.tipo]}` : 'Reporte', `<div class="detail">${f ? repHtml(f) : ''}</div>`, back()); }
    const html = { construir: vConstruir, aprobar: vAprobar, control: vControl, indicadores: vIndicadores, ledger: vLedger, set: setHtml }[k];
    if (html) st.sheet(TIT[k], S.ready ? html() : '<div class="empty">Cargando libro mayor…</div>');
  }
  function refreshSheet(force) {
    if (!st || !st.open) return;
    const a = document.activeElement;
    if (!force && a && st.body.contains(a) && /TEXTAREA|INPUT|SELECT/.test(a.tagName) && !['radio', 'checkbox'].includes(a.type)) return;
    const keep = { y: st.body.scrollTop, vals: [...st.body.querySelectorAll('textarea[id],input[type=text][id]')].map(x => [x.id, x.value]) };
    renderSheet(); st.body.scrollTop = keep.y;
    if (!force) keep.vals.forEach(([id, v]) => { const n = st.body.querySelector('#' + id); if (n && id !== 'a-q') n.value = v; });
  }
  const tl = id => `<h4 style="margin:16px 0 0">Trazabilidad</h4><ul class="tl">${X.eventsOf(id).slice(-6).reverse().map(e => `<li><b>${esc(e.type.replace(/_/g, ' ').toLowerCase())}</b> · v${e.version} · ${esc(X.fHora(e.ts))}<br><span class="muted small">${esc(e.actor)} · <code>${esc(e.id)}</code></span></li>`).join('')}</ul>`;

  /* ---------- elemento del sistema: construir · aprobar · revisar ---------- */
  function elHtml(e) {
    const r = ai[e.id], editable = ['POR_CREAR', 'BORRADOR', 'POR_REVISAR'].includes(e.estado), txt = r?.contenido ?? e.contenido ?? '';
    const pend = X.pendientes(txt).length;
    let body = '';
    if (editable) body = `<div class="acts"><button class="btn blue" data-act="ai1">${txt ? 'Rehacer borrador' : 'Redactar borrador'} · Agente 1</button></div>
      ${r ? `<div class="box ai"><h4>Agente 1 · Constructor</h4><span class="src">${esc(r._fuente)}</span>${(r.criterios || []).length ? `<ul>${r.criterios.map(c => `<li>${esc(c.criterio)}: <b>${esc(c.cubierto)}</b></li>`).join('')}</ul>` : ''}${(r.completar || []).length ? `<p class="small" style="margin:4px 0 0"><b>Debes aportar:</b> ${esc(r.completar.join('; '))}</p>` : ''}</div>` : ''}
      ${e.devolucion ? `<div class="box warn"><h4>Devuelto por ${esc(corto(e.devolucion.por))}</h4>${esc(e.devolucion.comentario)}</div>` : ''}
      <label for="a-ct">Contenido</label><textarea id="a-ct" style="min-height:220px">${esc(txt)}</textarea>
      ${pend ? `<p class="small" style="color:var(--red)"><b>${pend} dato${pend > 1 ? 's' : ''} [COMPLETAR]</b> por llenar antes de enviar a aprobación.</p>` : ''}
      <label for="a-rt">Resumen para trabajadores (Peter lo lee en voz alta)</label><input type="text" id="a-rt" value="${esc(r?.resumen_trabajador ?? e.resumen_trabajador ?? '')}">
      <div class="acts"><button class="btn ghost" data-act="save">Guardar borrador</button><button class="btn" data-act="send">Enviar a aprobación</button></div>`;
    else if (e.estado === 'EN_APROBACION') body = `<div class="box"><h4>Contenido enviado por ${esc(corto(e.enviado_por || ''))}</h4><pre class="doc">${esc(e.contenido || '')}</pre></div>
      ${puedeAprobar(e) ? `<label for="a-com">Comentario</label><textarea id="a-com" placeholder="Obligatorio si devuelves"></textarea><div class="acts"><button class="btn green" data-act="aprobar">Aprobar y publicar</button><button class="btn ghost" data-act="devolver">Devolver</button></div>`
        : `<div class="box warn">${e.enviado_por === actor ? 'Tú lo enviaste: por cuatro ojos debe aprobarlo otra persona.' : `Solo ${esc(e.aprobador)} puede aprobarlo. Cambia el firmante en Ajustes.`}</div>`}`;
    else body = `<details open><summary class="small" style="cursor:pointer;font-weight:700">Documento vigente</summary><pre class="doc">${esc(e.contenido || '')}</pre></details>
      <p class="small muted">Aprobado por ${esc(e.aprobacion?.por || '')}${e.vigente_desde ? ' · vigente desde ' + esc(X.fFecha(e.vigente_desde)) : ''}${e.publico ? ` · lecturas confirmadas: ${(e.lecturas || []).length} de ${X.TRABAJADORES.length}` : ''}</p>
      ${e.tarea ? `<div class="box"><h4>Control asociado · ${esc(e.tarea.nombre)}</h4><ul>${(e.tarea.asignado === 'Todos' ? X.TRABAJADORES : [e.tarea.asignado]).map(p => { const rr = (e.tarea.registro || {})[p]; const f = rr?.proxima || e.tarea.proxima; return `<li>${esc(corto(p))}: ${e.tarea.tipo === 'lectura' ? ((e.lecturas || []).includes(p) ? 'leído' : 'pendiente') : `${rr ? 'último ' + esc(X.fFecha(rr.fecha)) + ' · ' : ''}próxima ${esc(X.fFecha(f))} ${X.sla(f, '')}`}</li>`; }).join('')}</ul></div>` : ''}
      <div class="acts"><button class="btn ghost" data-act="revisar">Nueva versión</button></div>`;
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${X.norma()}${X.pill(e.estado)}${X.sla(e.vence, e.estado)}<span class="muted small">v${e.version}</span></div>
      <p class="muted small" style="margin:8px 0 0">${esc(e.tipo)} · Responsable: ${esc(corto(e.responsable))} · Aprueba: ${esc(e.aprobador)}</p>
      <h4 style="margin:12px 0 0">Lo que debe contener (ISO 45001 ${esc(e.clausula)})</h4><ul class="crit">${e.criterios.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      ${body}${tl(e.id)}`;
  }
  async function runAi1(e) {
    talk(`Redacto el borrador de ${e.clausula}, ${e.titulo}. Lo que no sé lo dejo marcado para que lo completes.`, 'analizar');
    const notas = $('#a-ct')?.value || '';
    const r = X.checkCitas(await X.agent('constructor', [{ ...e, notas }, X.ORG], () => X.fb.constructor(e, X.ORG)));
    ai[e.id] = r; open('el', e.id);
    talk(`Borrador listo${r.completar_en_texto ? `, con ${r.completar_en_texto} datos por completar` : ''}. Revísalo y guárdalo; nada queda registrado hasta que tú lo guardes.`, r.completar_en_texto ? 'alertar' : 'explicar');
  }

  /* ---------- reporte: triage · investigación · acciones · eficacia ---------- */
  function repHtml(f) {
    const r = ai[f.id], c = f.clasificacion || {};
    let body = '';
    if (f.estado === 'REPORTADO') body = `<label for="a-com">Comentario</label><textarea id="a-com" placeholder="Obligatorio si cierras sin investigar"></textarea>
      <div class="acts"><button class="btn" data-act="investigar">Iniciar investigación</button><button class="btn ghost" data-act="cerrarsin">Cerrar sin investigar</button></div>`;
    if (f.estado === 'EN_INVESTIGACION') body = `<label for="a-ctx">Notas de la investigación (entrevistas, inspección)</label><textarea id="a-ctx">${esc(r?.contexto || '')}</textarea>
      <div class="acts"><button class="btn blue" data-act="ai3">Borrador · Agente 3</button></div>
      ${r ? `<p class="src">${esc(r._fuente)}: revisa con el COPASST${(r.supuestos || []).length ? '. Supuestos: ' + esc(r.supuestos.join('; ')) : ''}</p>` : ''}
      <label for="a-pq">5 Porqués (uno por línea)</label><textarea id="a-pq" style="min-height:120px">${esc((r?.porques || []).join('\n'))}</textarea>
      <label for="a-cr">Causa raíz</label><input type="text" id="a-cr" value="${esc(r?.causa_raiz || '')}">
      <label for="a-ac">Acciones (una por línea: acción | jerarquía | responsable | días)</label><textarea id="a-ac" style="min-height:100px">${esc((r?.acciones || []).map(a => `${a.accion} | ${a.jerarquia} | ${a.responsable_sugerido} | ${a.plazo_dias}`).join('\n'))}</textarea>
      <p class="small muted">Responsables posibles: ${esc(X.TRABAJADORES.map(corto).join(', '))}. Prefiere controles de ingeniería o eliminación antes que EPP.</p>
      <div class="acts"><button class="btn" data-act="acciones">Definir acciones</button></div>`;
    if (f.estado === 'EN_VERIFICACION') body = `<label for="a-com">Verificación de eficacia</label><textarea id="a-com" placeholder="Qué verificaste en campo y con qué registro"></textarea>
      <div class="acts"><button class="btn green" data-act="eficaz">Cerrar: acción eficaz</button><button class="btn ghost" data-act="noeficaz">No eficaz: reabrir</button></div>`;
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${fpill(f)}<span class="muted small">${esc(f.lugar || '')} · v${f.version}</span></div>
      <p>${esc(f.descripcion)}</p><p class="muted small">Reportado por ${esc(f.reportado_por)}</p>
      <div class="box ai ${c.gravedad_potencial === 'alta' ? 'bad' : ''}"><h4>Clasificación · Agente 2</h4><span class="src">${esc(c._fuente || '')}</span><p style="margin:4px 0">${esc(X.TIPOS[c.tipo] || '')} · peligro ${esc(c.peligro || '')} · gravedad <b>${esc(c.gravedad_potencial || '')}</b></p><p class="small" style="margin:0">${esc(c.accion_inmediata || '')}</p></div>
      ${f.causa ? `<div class="box"><h4>Investigación</h4><ol style="margin:4px 0;padding-inline-start:20px">${f.causa.porques.map(p => `<li>${esc(p)}</li>`).join('')}</ol><p style="margin:6px 0 0"><b>Causa raíz:</b> ${esc(f.causa.causa_raiz)}</p></div>` : ''}
      ${f.acciones ? `<div class="box"><h4>Acciones</h4><ul>${f.acciones.map(a => `<li>${esc(a.accion)} · <span class="muted small">${esc(a.jerarquia)} · ${esc(corto(a.responsable))} · ${esc(X.fFecha(a.vence))} ${a.hecha ? '· <b>hecha</b>' + (a.evidencia ? ': ' + esc(a.evidencia) : '') : X.sla(a.vence, '')}</span></li>`).join('')}</ul></div>` : ''}
      ${f.cierre ? `<div class="box good"><h4>Cerrado por ${esc(corto(f.cierre.por))}</h4>${esc(f.cierre.comentario)}</div>` : ''}
      ${body}${tl(f.id)}`;
  }
  async function runAi3(f) {
    const contexto = $('#a-ctx')?.value || '';
    talk('Preparo la investigación con 5 porqués y controles por jerarquía. Es un borrador para revisar con el COPASST.', 'analizar');
    const ip = S.items.find(i => i.id === 'EL-6-1-2');
    const r = await X.agent('causa', [{ ...f, contexto }, ip ? ip.contenido?.split('\n').find(l => /riesgo alto/i.test(l)) || '' : ''], () => X.fb.causa(f));
    ai[f.id] = { ...r, contexto }; open('rep', f.id);
    talk(`Borrador listo. Causa raíz propuesta: ${r.causa_raiz} ${r.actualizar_ipevr === 'si' ? 'Sugiero actualizar la matriz IPEVR.' : ''}`, 'explicar');
  }
  const quien = s => X.TRABAJADORES.find(p => X.words(p).includes(X.words(s).split(/\s+/)[0])) || X.GESTION.find(p => X.words(p).includes(X.words(s).split(/\s+/)[0])) || null;

  /* ---------- voz ---------- */
  async function handle(t) {
    t = (t || '').trim(); if (!t) return;
    const s = X.words(t);
    st.heard(t);
    if (st.pending && /^(si|confirm|firma|aprueb)/.test(s)) return talk('Por control humano, la firma se hace con el botón Firmar. Ya está listo en pantalla.', 'confirmar');
    if (/^(no|cancel)/.test(s) && st.pending) { st.clearConfirm(); return talk('Cancelado. No se firmó nada.', 'guiar'); }
    const rep = s.match(/rep[\s-]*0*(\d+)/);
    if (/verific|integridad|ledger|libro mayor/.test(s)) { ctx = { kind: 'ledger' }; renderSheet(); const r = await X.verify(); $('#a-vr') && ($('#a-vr').innerHTML = verifyBox(r)); return talk(r.ok ? `Libro mayor íntegro: ${r.n} eventos encadenados sin alteraciones.` : `Alerta: la cadena se rompe en ${r.at.id}, ${r.why}.`, r.ok ? 'confirmar' : 'alertar'); }
    if (rep) { const f = S.findings.find(x => x.id === 'REP-' + rep[1].padStart(3, '0')); if (!f) return talk('No encuentro ese reporte.', 'guiar'); open('rep', f.id); if (/investiga|analiza|causa/.test(s) && f.estado === 'EN_INVESTIGACION') return runAi3(f); return talk(`${f.id}, ${X.TIPOS[f.tipo].toLowerCase()} en ${f.lugar}: ${X.F_EST[f.estado].toLowerCase()}. ${f.descripcion}`, 'explicar'); }
    if (/aprueb|aprobar|firma|cerrar|publica/.test(s) && !/por aprobar|que hay/.test(s)) return talk('Puedo dejarlo listo, pero aprobar o cerrar lo firmas tú con el botón en pantalla.', 'guiar');
    const e = X.findItem(s);
    if (e && /redact|borrador|crea|escrib|arma/.test(s)) { open('el', e.id); if (['POR_CREAR', 'BORRADOR', 'POR_REVISAR'].includes(e.estado)) return runAi1(e); return talk(`${e.clausula} está ${X.ESTADOS[e.estado].l.toLowerCase()}. Para cambiarlo abre una nueva versión.`, 'guiar'); }
    if (/por aprobar|aprobacion|reporte|bandeja|que hay/.test(s)) return openCard('aprobar');
    if (/alerta|vencim|vence|atras|control|hoy/.test(s)) return openCard('control');
    if (/indicador|metric|resumen|accidente/.test(s)) return openCard('indicadores');
    if (/como va|construir|avance|falta|implementa|sistema/.test(s)) return openCard('construir');
    if (/ayuda|que puedes/.test(s)) { ctx = { kind: 'set' }; renderSheet(); return talk('Te ayudo a construir el sistema ISO 45001, aprobarlo y controlarlo. Puedo redactar borradores, leerte lo que hay por aprobar, las alertas del día y los indicadores, investigar reportes o verificar el libro mayor.', 'guiar'); }
    if (e) { open('el', e.id); return talk(`${e.clausula}, ${e.titulo}: ${X.ESTADOS[e.estado].l.toLowerCase()}, versión ${e.version}. Aprueba ${corto(e.aprobador)}.`, 'explicar'); }
    return talk('Puedo decirte cómo va el sistema, qué hay por aprobar, las alertas de hoy o los indicadores.', 'guiar');
  }
  const verifyBox = r => `<div class="box ${r.ok ? 'good' : 'bad'}">${r.ok ? `Íntegro: ${r.n} eventos encadenados. Última huella <code>${esc(r.last.slice(0, 24))}…</code>` : `Cadena rota en <code>${esc(r.at.id)}</code>: ${esc(r.why)}`}</div>`;

  /* ---------- eventos ---------- */
  function onInput(e) { if (e.target.id === 'a-q') { q = e.target.value; const p = e.target.selectionStart; e.target.blur(); renderSheet(); const n = $('#a-q'); n.focus(); n.setSelectionRange(p, p); } }
  function onChange(e) {
    if (e.target.matches('[data-voz]')) return X.setVoice(e.target.checked);
    if (e.target.id === 'a-actor') { actor = e.target.value; try { localStorage.setItem('sst-gestion', actor); } catch { } refreshAll(); }
  }
  async function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.card) return openCard(b.dataset.card);
    if (b.dataset.cap) { ctx = { kind: 'construir', cap: +b.dataset.cap }; renderSheet(); const a = S.items.filter(i => i.capitulo === +b.dataset.cap); return talk(`Capítulo ${b.dataset.cap}, ${X.CAP[b.dataset.cap]}: ${a.map(i => `${i.clausula} ${X.ESTADOS[i.estado].l.toLowerCase()}`).join('; ')}.`, 'explicar'); }
    if (b.dataset.el) return open('el', b.dataset.el);
    if (b.dataset.rep) return open('rep', b.dataset.rep);
    if (b.dataset.copy) { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Mensaje copiado'); } catch { toast('No se pudo copiar'); } return; }
    const act = b.dataset.act;
    if (act === 'verify') { const r = await X.verify(); $('#a-vr').innerHTML = verifyBox(r); return talk(r.ok ? `Libro mayor íntegro: ${r.n} eventos sin alteraciones.` : `Alerta: cadena rota en ${r.at.id}.`, r.ok ? 'confirmar' : 'alertar'); }
    if (act === 'reset') { await X.resetLocal(); return toast('Demo reiniciada'); }
    if (act === 'vencer') { const el = S.items.find(i => i.id === b.dataset.id); return sign(`¿Marcar la revisión de ${el.clausula} como vencida y abrir nueva versión?`, async () => { await X.tx({ entity: 'item', id: el.id, to: 'POR_REVISAR', type: 'REVISION_VENCIDA', actor, role: 'sst', expectVersion: el.version, payload: { vence: el.vence } }); open('el', el.id); talk(`${el.clausula} queda en revisión. Puedo redactarte la actualización.`, 'guiar'); }); }
    const el = ctx?.kind === 'el' ? S.items.find(i => i.id === ctx.id) : null;
    const f = ctx?.kind === 'rep' ? S.findings.find(x => x.id === ctx.id) : null;
    const com = $('#a-com')?.value.trim() || '';
    if (el) {
      if (act === 'ai1') return runAi1(el);
      if (act === 'save' || act === 'send') {
        const contenido = $('#a-ct').value.trim(), resumen = $('#a-rt').value.trim();
        if (contenido.length < 30) return talk('El contenido está muy corto. Redáctalo o pide el borrador.', 'guiar');
        const pend = X.pendientes(contenido).length;
        if (act === 'send' && pend) return talk(`Faltan ${pend} datos marcados con COMPLETAR. Sin ellos no se puede enviar a aprobación: no aprobamos datos inventados.`, 'alertar');
        return sign(act === 'send' ? `¿Enviar ${el.clausula} a aprobación de ${el.aprobador}?` : `¿Guardar el borrador de ${el.clausula}?`, async () => {
          let ev, cur = S.items.find(i => i.id === el.id);
          if (act === 'save' || cur.estado !== 'BORRADOR') ev = await X.tx({ entity: 'item', id: el.id, to: 'BORRADOR', type: cur.estado === 'BORRADOR' ? 'BORRADOR_GUARDADO' : 'BORRADOR_CREADO', actor, role: 'sst', expectVersion: cur.version, payload: { ia_asistida: !!ai[el.id], completar: pend }, patch: { contenido, resumen_trabajador: resumen || cur.resumen_trabajador || '', devolucion: null } });
          if (act === 'send') { cur = S.items.find(i => i.id === el.id); ev = await X.tx({ entity: 'item', id: el.id, to: 'EN_APROBACION', type: 'ENVIADO_A_APROBACION', actor, role: 'sst', expectVersion: cur.version, payload: { aprobador: el.aprobador }, patch: { contenido, resumen_trabajador: resumen || cur.resumen_trabajador || '', enviado_por: actor } }); }
          delete ai[el.id];
          done(ev, act === 'send' ? `Ahora lo debe aprobar ${corto(el.aprobador)}.` : '');
        });
      }
      if (act === 'aprobar') { if (!puedeAprobar(el)) return talk('No te corresponde aprobar este documento.', 'alertar'); return sign(`¿Aprobar y publicar ${el.clausula} ${el.titulo}?`, async () => done(await X.tx({ entity: 'item', id: el.id, to: 'VIGENTE', type: 'ELEMENTO_APROBADO', actor, role: 'aprobador', expectVersion: el.version, payload: { comentario: com }, patch: { aprobacion: { por: actor, comentario: com || 'Aprobado.' }, publicado: { contenido: el.contenido, resumen: el.resumen_trabajador || '', version: el.version + 1 }, vigente_desde: X.hoy(), vence: X.addDays(X.hoy(), 30 * (el.revision_meses || 12)), lecturas: [] } }), el.publico ? 'Los trabajadores ya lo ven y deben confirmar lectura.' : '')); }
      if (act === 'devolver') { if (com.length < 10) return talk('Indica qué debe corregirse.', 'guiar'); return sign(`¿Devolver ${el.clausula} a borrador?`, async () => done(await X.tx({ entity: 'item', id: el.id, to: 'BORRADOR', type: 'APROBACION_DEVUELTA', actor, role: 'aprobador', expectVersion: el.version, payload: { comentario: com }, patch: { devolucion: { por: actor, comentario: com } } }))); }
      if (act === 'revisar') return sign(`¿Abrir una nueva versión de ${el.clausula}? La versión publicada sigue en uso hasta aprobar la nueva.`, async () => { await X.tx({ entity: 'item', id: el.id, to: 'BORRADOR', type: 'NUEVA_VERSION', actor, role: 'sst', expectVersion: el.version, payload: {} }); open('el', el.id); talk('Nueva versión abierta en borrador.', 'guiar'); });
    }
    if (f) {
      if (act === 'ai3') return runAi3(f);
      if (act === 'investigar') return sign(`¿Iniciar la investigación de ${f.id}?`, async () => done(await X.tx({ entity: 'finding', id: f.id, to: 'EN_INVESTIGACION', type: 'INVESTIGACION_INICIADA', actor, role: 'sst', expectVersion: f.version, payload: { comentario: com } })));
      if (act === 'cerrarsin') { if (com.length < 10) return talk('Registra por qué se cierra sin investigar.', 'guiar'); return sign(`¿Cerrar ${f.id} sin investigación?`, async () => done(await X.tx({ entity: 'finding', id: f.id, to: 'CERRADO', type: 'REPORTE_CERRADO', actor, role: 'sst', expectVersion: f.version, payload: { comentario: com }, patch: { cierre: { comentario: com, por: actor } } }), 'El trabajador ya ve la respuesta.')); }
      if (act === 'acciones') {
        const porques = $('#a-pq').value.split('\n').map(x => x.trim()).filter(Boolean), causa = $('#a-cr').value.trim();
        const lines = $('#a-ac').value.split('\n').map(x => x.trim()).filter(Boolean);
        if (porques.length < 3 || !causa || !lines.length) return talk('Necesito al menos tres porqués, la causa raíz y una acción.', 'guiar');
        const acciones = lines.map(l => { const [accion, jer, resp, dias] = l.split('|').map(x => (x || '').trim()); return { accion, jerarquia: X.JERARQUIA.find(j => X.words(j) === X.words(jer || '')) || jer || 'Controles administrativos', responsable: quien(resp || '') || resp || RSST, vence: X.addDays(X.hoy(), +dias || 10) }; });
        const sinPersona = acciones.filter(a => !X.TRABAJADORES.includes(a.responsable) && !X.GESTION.includes(a.responsable));
        if (sinPersona.length) return talk(`Asigna una persona a cada acción. Sin responsable: ${sinPersona.map(a => a.accion).join('; ')}.`, 'guiar');
        return sign(`¿Definir ${acciones.length} acción${acciones.length > 1 ? 'es' : ''} para ${f.id}?`, async () => { const ev = await X.tx({ entity: 'finding', id: f.id, to: 'ACCION_DEFINIDA', type: 'ACCIONES_DEFINIDAS', actor, role: 'sst', expectVersion: f.version, payload: { acciones: acciones.length, ia_asistida: !!ai[f.id] }, patch: { causa: { porques, causa_raiz: causa }, acciones, vence_plan: acciones.map(a => a.vence).sort().pop() } }); delete ai[f.id]; done(ev, 'Los responsables ya ven sus tareas.'); });
      }
      if (act === 'eficaz') { if (com.length < 10) return talk('Registra qué verificaste en campo.', 'guiar'); return sign(`¿Cerrar ${f.id} como eficaz?`, async () => done(await X.tx({ entity: 'finding', id: f.id, to: 'CERRADO', type: 'EFICACIA_VERIFICADA', actor, role: 'sst', expectVersion: f.version, payload: { comentario: com }, patch: { cierre: { eficaz: true, comentario: com, por: actor } } }))); }
      if (act === 'noeficaz') { if (com.length < 10) return talk('Registra por qué no fue eficaz.', 'guiar'); return sign(`¿Marcar ${f.id} como no eficaz y reabrir las acciones?`, async () => done(await X.tx({ entity: 'finding', id: f.id, to: 'ACCION_DEFINIDA', type: 'EFICACIA_NO_VERIFICADA', actor, role: 'sst', expectVersion: f.version, payload: { comentario: com }, patch: { acciones: f.acciones.map(a => ({ ...a, hecha: false, vence: X.addDays(X.hoy(), 7) })) } }))); }
    }
  }

  function refreshAll() {
    if (!root || !st) return;
    st.badges({ construir: porConstruir().length, aprobar: porAprobar().filter(puedeAprobar).length + repNuevos().length + repVerif().length, control: X.alertas().filter(a => a.d < 0).length, indicadores: 0, msg: 0 });
    refreshSheet();
    if (S.ready && !greeted) {
      greeted = true;
      const m = X.indicadores(), ap = porAprobar().filter(puedeAprobar).length + repNuevos().length, late = X.alertas().filter(a => a.d < 0).length;
      st.quiet(S.items.length ? `Hola, ${corto(actor).split(' ')[0]}. Soy Norma, tu copiloto del sistema de gestión ISO 45001. El sistema va en ${m.pImpl}%. Tienes ${ap} pendiente${ap !== 1 ? 's' : ''} por atender y ${late} alerta${late !== 1 ? 's' : ''} vencida${late !== 1 ? 's' : ''}. Yo redacto y vigilo; tú apruebas y firmas.` : 'Hola, soy Norma. Aún no hay un sistema de gestión cargado.', late ? 'alertar' : 'guiar');
      let ab = null; try { ab = sessionStorage.getItem('abrir-admin'); sessionStorage.removeItem('abrir-admin'); } catch { }
      if (ab && S.items.length) openCard(ab, false);
    }
  }
  return {
    mount(el) {
      root = el; greeted = false; ctx = null;
      st = Stage.build(el, { key: 'a', theme: 'lina', name: 'NORMA', role: 'Copiloto SG-SST', logo: LOGO, picture: Stage.picture('teo', 'app/img/asistente.jpg'), voiceConfirm: false, yes: 'Firmar', voice: 'rounded',
        placeholder: 'Escribe a Norma…', cards: [{ id: 'construir', label: 'Construir', icon: ICON.construir }, { id: 'aprobar', label: 'Aprobar', icon: ICON.aprobar }, { id: 'control', label: 'Control', icon: ICON.control }, { id: 'indicadores', label: 'Indicadores', icon: ICON.indicadores }],
        onText: handle, onMessages: () => { ctx = { kind: 'ledger' }; renderSheet(); }, onSettings: () => { ctx = { kind: 'set' }; renderSheet(); }, onClose: () => { ctx = null; } });
      onStore = () => refreshAll(); X.subs.add(onStore);
      el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange);
      refreshAll();
    },
    unmount() { X.subs.delete(onStore); root.removeEventListener('click', onClick); root.removeEventListener('input', onInput); root.removeEventListener('change', onChange); st && st.unbind(); root = null; st = null; }
  };
})();
