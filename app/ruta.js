/* ruta.js — Gestión · Ruta ISO 45001 (parte administrativa).
   Despliega el marco legal colombiano y el ciclo PHVA en orden, con los pasos de cada ítem,
   su referencia en ISO 45001:2018, Decreto 1072 de 2015 y Resolución 0312 de 2019, y la evidencia que se espera.
   El avance de cada paso se guarda en este navegador (no es una transacción del libro mayor).
   Referencias revisadas el 16/12/2026; las marcadas «verificar vigencia» deben confirmarse con el asesor jurídico o la ARL. */
window.VIEWS = window.VIEWS || {};
window.VIEWS.ruta = (() => {
  const X = ISO, { esc } = X;
  const LS = 'sst-ruta-pasos-v1';

  const LEGAL45 = [
    { g: 'Base', n: 'Ley 9 de 1979', d: 'Código Sanitario Nacional. Título III: salud ocupacional y obligaciones del empleador.' },
    { g: 'Base', n: 'Resolución 2400 de 1979', d: 'Higiene y seguridad en los establecimientos de trabajo (instalaciones, EPP, orden y aseo).' },
    { g: 'Base', n: 'Decreto Ley 1295 de 1994', d: 'Organización del Sistema General de Riesgos Laborales y afiliación a la ARL.' },
    { g: 'Base', n: 'Ley 1562 de 2012', d: 'Modifica el Sistema de Riesgos Laborales y crea el nombre SG-SST.' },
    { g: 'Núcleo', n: 'Decreto 1072 de 2015', d: 'Decreto Único del Sector Trabajo. Libro 2, Parte 2, Título 4, Capítulo 6 (arts. 2.2.4.6.1 a 2.2.4.6.42): cómo se diseña e implementa el SG-SST con el ciclo PHVA.' },
    { g: 'Núcleo', n: 'Resolución 0312 de 2019', d: 'Estándares mínimos del SG-SST según número de trabajadores y clase de riesgo. Autoevaluación cada diciembre y plan de mejoramiento.' },
    { g: 'Núcleo', n: 'ISO 45001:2018 (NTC-ISO 45001)', d: 'Norma internacional voluntaria del sistema de gestión de SST. Estructura de capítulos 4 a 10. Enmienda 1 de 2024 sobre cambio climático.' },
    { g: 'Temas', n: 'Resolución 1401 de 2007', d: 'Investigación de incidentes y accidentes de trabajo.' },
    { g: 'Temas', n: 'Resolución 2013 de 1986', d: 'Comité Paritario de SST (COPASST) o vigía en empresas de menos de 10 trabajadores.' },
    { g: 'Temas', n: 'Resolución 3461 de 2025', d: 'Comité de Convivencia Laboral: reunión cada mes y periodo de 2 años. Derogó las Resoluciones 652 y 1356 de 2012.', v: true },
    { g: 'Temas', n: 'Resolución 4927 de 2016', d: 'Curso virtual de 50 horas en SG-SST para el responsable del sistema.' },
    { g: 'Temas', n: 'Resolución 4272 de 2021', d: 'Trabajo seguro en alturas. Derogó la Resolución 1409 de 2012.' },
    { g: 'Temas', n: 'Resolución 1843 de 2025', d: 'Evaluaciones médicas ocupacionales. Derogó la Resolución 2346 de 2007.' },
    { g: 'Temas', n: 'Resolución 2646 de 2008 y 2764 de 2022', d: 'Riesgo psicosocial y batería de instrumentos para evaluarlo.' },
    { g: 'Guías', n: 'GTC 45 (ICONTEC)', d: 'Guía para identificar peligros y valorar riesgos. Es la metodología de referencia más usada en Colombia.' }
  ];

  /* Ciclo PHVA en el orden de implementación. iso = cláusula ISO 45001; dec = Decreto 1072; res = Resolución 0312 */
  const FASES45 = [
    { k: 'P', n: 'Planear', c: '#0a5cff', d: 'Entender la empresa, fijar la política, identificar peligros y requisitos legales, y planear objetivos y recursos.', items: [
      { id: 'P1', t: 'Evaluación inicial del SG-SST', iso: '4.1 · 4.2', dec: '2.2.4.6.16', res: 'Autoevaluación de estándares mínimos', ev: 'Informe de evaluación inicial y autoevaluación firmada',
        p: ['Reúne la información de la empresa: actividad, sedes, número de trabajadores y clase de riesgo ante la ARL.', 'Aplica la autoevaluación de estándares mínimos de la Resolución 0312 y anota el puntaje.', 'Identifica las cuestiones internas y externas y las partes interesadas (trabajadores, contratistas, ARL, autoridades).', 'Prioriza lo que falta y úsalo como base del plan de trabajo anual.'] },
      { id: 'P2', t: 'Alcance del sistema', iso: '4.3 · 4.4', dec: '2.2.4.6.1', res: '—', ev: 'Documento de alcance',
        p: ['Define qué sedes, procesos y actividades cubre el sistema.', 'Incluye contratistas, subcontratistas y trabajadores en misión.', 'Deja el alcance escrito y disponible para los trabajadores.'] },
      { id: 'P3', t: 'Liderazgo y compromiso de la gerencia', iso: '5.1', dec: '2.2.4.6.8', res: 'Recursos', ev: 'Acta de compromiso y presupuesto SST aprobado',
        p: ['La gerencia asume la responsabilidad del sistema y lo deja por escrito.', 'Aprueba un presupuesto para SST (personas, equipos, capacitación).', 'Designa al responsable del SG-SST con el curso de 50 horas vigente.', 'Verifica que todos los trabajadores estén afiliados a la ARL y al sistema de seguridad social.'] },
      { id: 'P4', t: 'Política de SST', iso: '5.2', dec: '2.2.4.6.5 · 2.2.4.6.6', res: 'Gestión integral', ev: 'Política firmada, fechada, publicada y comunicada',
        p: ['Redacta la política con los compromisos mínimos: identificar peligros y controlar riesgos, proteger la salud, cumplir la ley y mejorar de forma continua.', 'Revísala con el COPASST o el vigía.', 'La firma el representante legal, con fecha.', 'Publícala en lugar visible y comunícala a todos. Revísala al menos una vez al año.'] },
      { id: 'P5', t: 'Roles, responsabilidades y rendición de cuentas', iso: '5.3', dec: '2.2.4.6.8 · 2.2.4.6.10', res: 'Recursos', ev: 'Matriz de responsabilidades por cargo',
        p: ['Define las responsabilidades en SST de cada nivel: gerencia, jefes, trabajadores y contratistas.', 'Inclúyelas en los perfiles de cargo.', 'Establece cómo y cuándo cada nivel rinde cuentas.'] },
      { id: 'P6', t: 'Consulta y participación: COPASST y Comité de Convivencia', iso: '5.4', dec: '2.2.4.6.8', res: 'Recursos', ev: 'Actas de elección, conformación y reuniones mensuales',
        p: ['Convoca la elección del COPASST (o del vigía si son menos de 10 trabajadores).', 'Conforma el Comité de Convivencia Laboral.', 'Capacita a sus miembros en sus funciones.', 'Programa reuniones mensuales y guarda las actas.'] },
      { id: 'P7', t: 'Identificación de peligros y valoración de riesgos', iso: '6.1.2', dec: '2.2.4.6.15', res: 'Gestión de peligros y riesgos', ev: 'Matriz de peligros (GTC 45) actualizada',
        p: ['Recorre cada proceso, tarea y sede, incluidas las tareas no rutinarias.', 'Identifica peligros con participación de los trabajadores, usando la GTC 45.', 'Valora cada riesgo y define cuáles no son aceptables.', 'Actualízala al menos una vez al año, tras cada accidente grave o mortal y ante cualquier cambio.'] },
      { id: 'P8', t: 'Requisitos legales: matriz legal', iso: '6.1.3', dec: '2.2.4.6.8', res: 'Gestión integral', ev: 'Matriz legal con fecha de última revisión',
        p: ['Lista las normas que aplican a la empresa (este panel trae las principales).', 'Para cada norma, anota el artículo, lo que exige y cómo se cumple.', 'Asigna un responsable de revisarla cuando salga una norma nueva.'] },
      { id: 'P9', t: 'Objetivos, metas y plan de trabajo anual', iso: '6.1.4 · 6.2', dec: '2.2.4.6.17 · 2.2.4.6.18', res: 'Gestión integral', ev: 'Plan de trabajo anual firmado, con objetivos e indicadores',
        p: ['Fija objetivos medibles alineados con la política.', 'Para cada objetivo define meta, responsable, recursos y fechas.', 'Arma el plan de trabajo anual con las actividades del año.', 'Lo firman el empleador y el responsable del SG-SST.'] }
    ] },
    { k: 'H', n: 'Hacer', c: '#e6261f', d: 'Implementar los controles: capacitar, comunicar, documentar, controlar la operación y prepararse para emergencias.', items: [
      { id: 'H1', t: 'Competencia, capacitación e inducción', iso: '7.2 · 7.3', dec: '2.2.4.6.11', res: 'Recursos', ev: 'Programa de capacitación y registros de asistencia',
        p: ['Define las competencias en SST de cada cargo.', 'Haz inducción y reinducción en SST a todos, incluidos los contratistas.', 'Ejecuta el programa de capacitación anual según los peligros prioritarios.', 'Evalúa si la capacitación funcionó.'] },
      { id: 'H2', t: 'Comunicación interna y externa', iso: '7.4', dec: '2.2.4.6.14', res: 'Gestión integral', ev: 'Procedimiento de comunicación y canales activos',
        p: ['Define qué se comunica, a quién, cuándo y por qué canal.', 'Habilita un canal para que los trabajadores reporten peligros (en esta plataforma: «Reportar» con Peter).', 'Responde cada reporte y deja registro.'] },
      { id: 'H3', t: 'Información documentada', iso: '7.5', dec: '2.2.4.6.12 · 2.2.4.6.13', res: 'Gestión integral', ev: 'Listado maestro de documentos y registros',
        p: ['Controla las versiones de cada documento (código, versión, fecha, aprobó).', 'Define dónde y cómo se guardan los registros.', 'Conserva por 20 años los documentos que exige el Decreto 1072 (por ejemplo, resultados de exámenes ocupacionales y mediciones ambientales).'] },
      { id: 'H4', t: 'Control operacional y jerarquía de controles', iso: '8.1.1 · 8.1.2', dec: '2.2.4.6.23 · 2.2.4.6.24', res: 'Gestión de peligros y riesgos', ev: 'Procedimientos, permisos de trabajo e inspecciones',
        p: ['Para cada riesgo no aceptable aplica, en orden: eliminar, sustituir, controles de ingeniería, controles administrativos y, al final, EPP.', 'Escribe procedimientos seguros para las tareas de alto riesgo (alturas, espacios confinados, energías peligrosas).', 'Entrega el EPP, capacita en su uso y registra la entrega.', 'Programa inspecciones y mantenimiento de equipos.'] },
      { id: 'H5', t: 'Gestión del cambio', iso: '8.1.3', dec: '2.2.4.6.26', res: 'Gestión integral', ev: 'Registro de evaluación de cambios',
        p: ['Antes de cambiar un proceso, equipo, sede o la ley que aplica, evalúa los nuevos peligros.', 'Ajusta la matriz de peligros y los controles.', 'Informa y capacita a los afectados antes del cambio.'] },
      { id: 'H6', t: 'Compras y contratistas', iso: '8.1.4', dec: '2.2.4.6.27 · 2.2.4.6.28', res: 'Gestión integral', ev: 'Criterios SST en compras y evaluación de contratistas',
        p: ['Incluye requisitos de SST al comprar equipos, insumos y EPP.', 'Exige a los contratistas su afiliación a la ARL y su SG-SST.', 'Haz inducción a los contratistas y supervisa su trabajo.'] },
      { id: 'H7', t: 'Preparación y respuesta ante emergencias', iso: '8.2', dec: '2.2.4.6.25', res: 'Gestión de amenazas', ev: 'Plan de emergencias, brigada y actas de simulacro',
        p: ['Identifica las amenazas y la vulnerabilidad de cada sede.', 'Escribe el plan de emergencias con rutas, puntos de encuentro y contactos.', 'Conforma, capacita y dota a la brigada.', 'Haz al menos un simulacro al año y mejora el plan con lo aprendido.'] },
      { id: 'H8', t: 'Gestión de la salud', iso: '8.1', dec: '2.2.4.6.24', res: 'Gestión de la salud', ev: 'Perfil sociodemográfico, conceptos médicos y programas de vigilancia',
        p: ['Elabora el perfil sociodemográfico y el diagnóstico de condiciones de salud.', 'Realiza las evaluaciones médicas de ingreso, periódicas y de egreso según la Resolución 1843 de 2025.', 'Crea programas de vigilancia epidemiológica para los riesgos prioritarios (por ejemplo, osteomuscular o psicosocial).', 'Aplica la batería de riesgo psicosocial.'] },
      { id: 'H9', t: 'Reporte e investigación de incidentes y accidentes', iso: '10.2', dec: '2.2.4.6.32', res: 'Gestión de la salud', ev: 'FURAT, informes de investigación y plan de acción',
        p: ['Reporta el accidente a la ARL y a la EPS dentro de los 2 días hábiles siguientes.', 'Investiga dentro de los 15 días siguientes con el jefe del área, el COPASST y el responsable SST (Resolución 1401 de 2007).', 'Encuentra la causa raíz (5 porqués o Ishikawa) y define acciones.', 'Comunica las lecciones aprendidas.'] }
    ] },
    { k: 'V', n: 'Verificar', c: '#ffb400', d: 'Medir, auditar y revisar con la gerencia si el sistema funciona y si se cumple la ley.', items: [
      { id: 'V1', t: 'Indicadores de estructura, proceso y resultado', iso: '9.1.1', dec: '2.2.4.6.19 a 2.2.4.6.22', res: 'Indicadores mínimos', ev: 'Fichas técnicas e informe de indicadores',
        p: ['Define las fichas de indicadores: fórmula, frecuencia, meta y responsable.', 'Mide como mínimo frecuencia, severidad y mortalidad de accidentes, prevalencia e incidencia de enfermedad laboral y ausentismo.', 'Analiza las tendencias y repórtalas a la gerencia y al COPASST.'] },
      { id: 'V2', t: 'Evaluación del cumplimiento legal', iso: '9.1.2', dec: '2.2.4.6.8', res: 'Gestión integral', ev: 'Matriz legal con estado de cumplimiento',
        p: ['Revisa punto por punto la matriz legal: cumple, cumple parcialmente o no cumple.', 'Abre una acción por cada incumplimiento.', 'Repite la evaluación con la frecuencia definida.'] },
      { id: 'V3', t: 'Auditoría interna', iso: '9.2', dec: '2.2.4.6.29 · 2.2.4.6.30', res: 'Verificación', ev: 'Programa, plan e informe de auditoría',
        p: ['Haz la auditoría al menos una vez al año, planificada con el COPASST.', 'Usa auditores competentes e independientes del área auditada.', 'Registra los hallazgos con su evidencia: si no hay evidencia, se deja como vacío.', 'Entrega el informe a la gerencia y al COPASST.'] },
      { id: 'V4', t: 'Revisión por la dirección', iso: '9.3', dec: '2.2.4.6.31', res: 'Verificación', ev: 'Acta de revisión por la dirección',
        p: ['Al menos una vez al año, la gerencia revisa resultados, indicadores, auditorías, accidentes y recursos.', 'Decide los cambios y recursos para el siguiente año.', 'Comunica las conclusiones al COPASST y al responsable SST.'] },
      { id: 'V5', t: 'Autoevaluación anual de estándares mínimos', iso: '9.1', dec: '2.2.4.6.16', res: 'Resolución 0312, arts. 27 y 28', ev: 'Formulario de autoevaluación y registro en el aplicativo del Ministerio',
        p: ['Cada diciembre aplica la tabla de valores de la Resolución 0312.', 'Calcula el puntaje: menos de 60% es crítico, de 60% a 85% moderadamente aceptable y más de 85% aceptable.', 'Registra la autoevaluación y el plan de mejora en el aplicativo del Ministerio del Trabajo y envía copia a la ARL.'] }
    ] },
    { k: 'A', n: 'Actuar', c: '#00a05a', d: 'Corregir lo que falló, atacar la causa raíz y mejorar de forma continua.', items: [
      { id: 'A1', t: 'No conformidades y acciones correctivas', iso: '10.2', dec: '2.2.4.6.33', res: 'Mejoramiento', ev: 'Registro de acciones con causa raíz, responsable y fecha',
        p: ['Registra cada no conformidad que venga de auditorías, inspecciones, indicadores o reportes.', 'Corrige el problema inmediato.', 'Analiza la causa raíz y define la acción correctiva con responsable y fecha.', 'Verifica que la acción haya sido eficaz antes de cerrarla.'] },
      { id: 'A2', t: 'Plan de mejoramiento por estándares mínimos', iso: '10.3', dec: '2.2.4.6.34', res: 'Plan de mejoramiento', ev: 'Plan de mejoramiento e informe de avance',
        p: ['Con el resultado de la autoevaluación, arma el plan: actividad, responsable, plazo y recursos.', 'Si el puntaje fue de 85% o menos, envía a la ARL el informe de avance en julio.', 'Atiende las recomendaciones de la ARL y del Ministerio del Trabajo.'] },
      { id: 'A3', t: 'Mejora continua', iso: '10.1 · 10.3', dec: '2.2.4.6.34', res: 'Mejoramiento', ev: 'Registro de mejoras y su resultado',
        p: ['Recoge ideas de mejora de los trabajadores y del COPASST.', 'Incluye las mejoras en el plan de trabajo del año siguiente.', 'Vuelve a Planear: el ciclo PHVA no termina.'] }
    ] }
  ];
  FASES45.forEach(f => f.items.forEach(it => { it.tag = 'ISO_45001'; it.n = '45001'; }));
  /* Fases según la norma que se está viendo. En el integrado, los ítems comunes se hacen una sola vez:
     se unen el ítem de la 45001 y el de la 9001, con los pasos de los dos (cada paso guarda su propio avance). */
  const NQ = () => window.NORMA;
  const q9 = () => NQ().FASES.map(f => ({ ...f, items: f.items.map(it => ({ ...it, tag: 'ISO_9001', n: '9001' })) }));
  function fases() {
    const v = NQ() ? NQ().vista() : '45001';
    if (v === '45001') return FASES45;
    if (v === '9001') return q9();
    const Q = q9();
    return FASES45.map(f => {
      const qf = Q.find(x => x.k === f.k), items = f.items.map(it => {
        const q = qf.items.find(x => x.sh === it.id); if (!q) return it;
        return { ...it, t: q.ti, iso: `${it.iso} (45001) · ${q.iso} (9001)`, iso9: q.iso, tag: 'INTEGRADO', n: 'int', q: q.id, ev: `${it.ev} · ${q.ev}`, p: [...it.p, ...q.pi], keys: [...it.p.map((_, k) => `${it.id}.${k}`), ...q.pi.map((_, k) => `${q.id}.i${k}`)] };
      });
      return { ...f, d: f.d + ' Incluye calidad (ISO 9001).', items: [...items, ...qf.items.filter(q => !q.sh)] };
    });
  }
  const legal = () => { const v = NQ() ? NQ().vista() : '45001'; return v === '45001' ? LEGAL45 : v === '9001' ? NQ().LEGAL : [...LEGAL45, ...NQ().LEGAL.map(l => ({ ...l, g: 'Calidad · ' + l.g }))]; };
  let FASES = FASES45, LEGAL = LEGAL45, ALL = FASES.flatMap(f => f.items);
  const refrescar = () => { FASES = fases(); LEGAL = legal(); ALL = FASES.flatMap(f => f.items); };

  let root, done = {}, tab = 'L', open = null;
  try { done = JSON.parse(localStorage.getItem(LS) || '{}'); } catch { done = {}; }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(done)); } catch { } };
  const key = (id, n) => `${id}.${n}`;
  const kOf = (it, n) => it.keys ? it.keys[n] : key(it.id, n);
  const nItem = it => it.p.filter((_, n) => done[kOf(it, n)]).length;
  const pct = items => { const t = items.reduce((s, it) => s + it.p.length, 0), d = items.reduce((s, it) => s + nItem(it), 0); return t ? Math.round(d / t * 100) : 0; };

  function itemHtml(it, f) {
    const n = nItem(it), tot = it.p.length;
    return `<details class="rt-it${n === tot ? ' ok' : ''}" data-id="${it.id}"${open === it.id ? ' open' : ''} style="--c:${f.c}">
      <summary><span class="rt-id">${it.id}</span><span class="rt-t"><b>${esc(it.t)}</b><small>${NQ().tagHtml(it.tag)} ISO ${esc(it.iso)}${it.dec ? ` · Dec. 1072 art. ${esc(it.dec)}` : ''}</small></span><span class="rt-n">${n}/${tot}</span></summary>
      <ol class="rt-steps">${it.p.map((p, k) => `<li><label><input type="checkbox" data-k="${kOf(it, k)}"${done[kOf(it, k)] ? ' checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ol>
      <p class="rt-ev"><b>Evidencia:</b> ${esc(it.ev)}${it.res && it.res !== '—' ? ` · <b>Res. 0312:</b> ${esc(it.res)}` : ''}</p>
      ${(F => F.length ? `<div class="rt-docs"><b>📄 Documentos para estos pasos:</b>${F.map(d => `<a href="#documentos" data-rfmt="${d.id}">${d.id.replace('F', 'F-')} · ${esc(d.t)}</a>`).join('')}</div>` : '')(((window.VIEWS && VIEWS.panel && VIEWS.panel.FMTS) || []).filter(d => d.it === it.id || (({ V2: ['F04'], A2: ['F13', 'F03'], A1: ['F10'], V1: ['F03'], H9: ['F24'], P6: [], H4: [] })[it.id] || []).includes(d.id)))}
      <button class="rt-say" data-say="${it.id}">🔊 Escuchar los pasos</button>
    </details>`;
  }
  /* Videos de Peter para cada etapa (ISO 45001) */
  const PETER = { P: ['planear', 'Planear', 'Capítulos 4, 5 y 6'], H: ['hacer', 'Hacer', 'Capítulos 7 y 8'], V: ['verificar', 'Verificar', 'Capítulo 9'], A: ['actuar', 'Actuar', 'Capítulo 10'] };
  const peterClip = k => { const [a, t, d] = PETER[k]; return `<div class="rt-clip"><video src="app/img/peter-${a}.mp4" poster="app/img/peter-${a}.jpg" controls playsinline preload="metadata"></video><div><b>Peter explica: ${t}</b><span>ISO 45001 · ${d}</span></div></div>`; };
  function body() {
    if (tab === 'L') {
      const gs = [...new Set(LEGAL.map(l => l.g))];
      const v = NQ().vista();
      return (v !== '9001' ? `<div class="rt-clip"><video src="app/img/peter-importancia.mp4" poster="app/img/peter-importancia.jpg" controls playsinline preload="metadata"></video><div><b>¿Qué es la ISO 45001 y por qué importa?</b><span>Peter lo explica en un minuto. Buen punto de partida antes de revisar las normas.</span></div></div>` : '') + (v !== '45001' ? LINA.tarjeta() : '') + `
        <p class="rt-intro">${v === '9001' ? 'Normas del sistema de gestión de la calidad. La ISO 9001:2026 trae los requisitos; las demás son guías y normas colombianas que suelen aplicar.' : v === 'int' ? 'Normas del sistema integrado. Para SST: el Decreto 1072 dice cómo hacerlo, la Resolución 0312 cuánto se exige y la ISO 45001 da la estructura. Para calidad: la ISO 9001:2026. Las dos comparten los capítulos 4 a 10.' : 'Normas que sostienen el SG-SST en Colombia. El Decreto 1072 dice cómo hacerlo, la Resolución 0312 cuánto se exige según el tamaño y el riesgo, y la ISO 45001 da la estructura internacional.'}</p>
        ${gs.map(g => `<h3 class="rt-g">${esc(g)}</h3><ul class="rt-legal">${LEGAL.filter(l => l.g === g).map(l => `<li><b>${esc(l.n)}</b>${l.v ? ' <span class="rt-v">verificar vigencia</span>' : ''}<span>${esc(l.d)}</span></li>`).join('')}</ul>`).join('')}
        <p class="rt-note">Lista de referencia revisada en diciembre de 2026. No reemplaza la matriz legal de tu empresa: confírmala con tu ARL o asesor jurídico.</p>`;
    }
    const f = FASES.find(x => x.k === tab);
    return `<div class="rt-fase" style="--c:${f.c}"><b>${f.k} · ${f.n}</b><span>${esc(f.d)}</span><i style="--p:${pct(f.items)}%"></i><em>${pct(f.items)}% de los pasos hechos</em></div>
      ${NQ().vista() !== '9001' ? peterClip(f.k) : ''}${NQ().vista() !== '45001' ? LINA.tarjeta(f.k) : ''}
      ${f.items.map(it => itemHtml(it, f)).join('')}`;
  }
  function render() {
    root.innerHTML = `<div class="rt">
      <header class="rt-hd"><a href="#inicio" class="rt-back" aria-label="Volver a la portada">‹</a><img src="app/img/emilink-mark-blanco.jpg" alt="EmiLink" style="width:46px;height:34px;object-fit:cover;border-radius:8px;flex:none"><div><b>Ruta ${NQ().vista() === 'int' ? 'integrada' : NQ().NOMBRE[NQ().vista()]}</b><small>Gestión · normas y PHVA paso a paso</small></div>${NQ().vista() !== '9001' ? '<a href="#admin" class="rt-con">Consola SST</a>' : ''}</header>${NQ().barra()}
      <div class="rt-tot"><span>Avance total</span><i style="--p:${pct(ALL)}%"></i><b>${pct(ALL)}%</b></div>
      <nav class="rt-tabs" role="tablist">${[['L', 'Marco legal', '#12161c'], ...FASES.map(f => [f.k, f.n, f.c])].map(([k, n, c]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}" style="--c:${c}"><b>${k === 'L' ? '§' : k}</b><span>${n}</span></button>`).join('')}</nav>
      <main class="rt-b">${body()}</main>
    </div>`;
  }
  function onClick(e) {
    const r = e.target.closest('[data-rfmt]');
    if (r) { try { sessionStorage.setItem('pn-ver', r.dataset.rfmt); sessionStorage.setItem('pn-focus', 'fmt-' + r.dataset.rfmt); } catch { } return; }
    const vb = e.target.closest('[data-vista]');
    if (vb) { NQ().setVista(vb.dataset.vista); refrescar(); open = null; render(); return; }
    const t = e.target.closest('[data-tab]');
    if (t) { root.querySelectorAll('video').forEach(v => v.pause()); tab = t.dataset.tab; open = null; X.hush(); render(); root.querySelector('.rt-b').scrollTop = 0; return; }
    const ln = e.target.closest('[data-ln-say]');
    if (ln) return LINA.decir(ln);
    const s = e.target.closest('[data-say]');
    if (s) { const it = ALL.find(x => x.id === s.dataset.say); X.hush(); X.say(`${it.t}. ` + it.p.map((p, k) => `Paso ${k + 1}: ${p}`).join(' ') + ` Evidencia: ${it.ev}.`); }
  }
  function onChange(e) {
    const c = e.target.closest('input[data-k]'); if (!c) return;
    done[c.dataset.k] = c.checked; if (!c.checked) delete done[c.dataset.k]; save();
    open = c.closest('details').dataset.id;
    const sc = root.querySelector('.rt-b').scrollTop; render(); root.querySelector('.rt-b').scrollTop = sc;
  }
  function onToggle(e) { if (e.target.matches && e.target.matches('details.rt-it') && e.target.open) open = e.target.dataset.id; }
  return {
    mount(el) { root = el; refrescar(); try { done = JSON.parse(localStorage.getItem(LS) || '{}'); } catch { done = {}; } render(); el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.addEventListener('toggle', onToggle, true); },
    unmount() { X.hush(); root.removeEventListener('click', onClick); root.removeEventListener('change', onChange); root.removeEventListener('toggle', onToggle, true); root = null; },
    get LEGAL() { refrescar(); return LEGAL; }, get FASES() { refrescar(); return FASES; }, FASES45, LEGAL45, kOf
  };
})();
