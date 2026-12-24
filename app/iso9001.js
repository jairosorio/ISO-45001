/* iso9001.js — Contenido de la norma ISO 9001:2026 (sistema de gestión de la calidad) y el selector de normas.
   La empresa elige en «Empresa» qué normas aplica: solo ISO 45001, solo ISO 9001 o ambas (sistema integrado).
   Con ambas, arriba aparece la barra ISO 45001 · ISO 9001 · Integrado.
   Etiquetas: ISO_45001, ISO_9001 e INTEGRADO (lo que se hace una sola vez para las dos normas).
   ISO 9001:2026 se publicó el 16/09/2026 y reemplaza a la 2015. Mantiene los 10 capítulos de la estructura armonizada.
   Novedades: cultura de la calidad y comportamiento ético (5.1.1, 7.3), riesgos y oportunidades por separado (6.1.1 a 6.1.3),
   cambio climático en el contexto (4.1, 4.2) y planificación de los cambios (6.3). Revisado el 19/12/2026. */
window.NORMA = (() => {
  const LSV = 'norma-vista';
  const emp = () => { try { return (JSON.parse(localStorage.getItem('sst-panel-v1') || '{}').empresa) || {}; } catch { return {}; } };
  /* Los botones de la entrada abren cualquiera de las dos normas: este equipo queda con las dos, sin tocar los datos de la empresa */
  const LSA = 'norma-ambas';
  const abrir = v => { try { if (cfg() !== 'ambas' && cfg() !== v) localStorage.setItem(LSA, '1'); } catch { } setVista(v); };
  const soloEmpresa = () => { try { localStorage.removeItem(LSA); } catch { } };
  const cfg = () => { try { if (localStorage.getItem(LSA)) return 'ambas'; } catch { } const n = emp().normas; return n === '9001' || n === 'ambas' ? n : '45001'; };
  let forz = null; /* para crear las carpetas de cada norma por separado sin cambiar la pantalla */
  const forzar = v => { forz = v || null; };
  function vista() {
    if (forz) return forz;
    const c = cfg(); if (c !== 'ambas') return c;
    let v = ''; try { v = localStorage.getItem(LSV) || ''; } catch { }
    return ['45001', '9001', 'int'].includes(v) ? v : 'int';
  }
  const setVista = v => { try { localStorage.setItem(LSV, v); } catch { } };
  const tiene = n => vista() === n || vista() === 'int';
  const NOMBRE = { '45001': 'ISO 45001', '9001': 'ISO 9001', int: 'Sistema integrado' };
  const SUB = { '45001': 'Seguridad y salud en el trabajo', '9001': 'Gestión de la calidad', int: 'Calidad + SST' };
  const TAG = { ISO_45001: ['ISO 45001', 't45'], ISO_9001: ['ISO 9001', 't9'], INTEGRADO: ['Integrado', 'ti'] };
  const tagHtml = t => t && TAG[t] ? `<span class="nm-tag ${TAG[t][1]}">${TAG[t][0]}</span>` : '';
  const barra = () => cfg() !== 'ambas' ? '' : `<nav class="nm-bar" role="tablist" aria-label="Norma">${[['45001', 'ISO 45001'], ['9001', 'ISO 9001'], ['int', 'Integrado']].map(([v, n]) => `<button role="tab" data-vista="${v}" aria-selected="${vista() === v}">${n}</button>`).join('')}</nav>`;

  const LEGAL = [
    { g: 'Núcleo', n: 'ISO 9001:2026 (NTC-ISO 9001)', d: 'Requisitos del sistema de gestión de la calidad. Publicada el 16 de septiembre de 2026; reemplaza a la ISO 9001:2015. Capítulos 4 a 10.' },
    { g: 'Núcleo', n: 'ISO 9000', d: 'Fundamentos y vocabulario: los 7 principios de la calidad (enfoque al cliente, liderazgo, compromiso de las personas, enfoque a procesos, mejora, decisiones basadas en evidencia y gestión de las relaciones).' },
    { g: 'Transición', n: 'Certificados ISO 9001:2015', d: 'Siguen vigentes durante el periodo de transición de unos 3 años. Las certificaciones nuevas pasan a la versión 2026. Confirma las fechas con tu organismo certificador.', v: true },
    { g: 'Guías', n: 'ISO 19011', d: 'Directrices para auditar sistemas de gestión. Sirve para la auditoría interna integrada (calidad y SST).' },
    { g: 'Guías', n: 'ISO 9004', d: 'Gestión para el éxito sostenido: cómo ir más allá de los requisitos mínimos.' },
    { g: 'Guías', n: 'ISO 10002', d: 'Tratamiento de quejas de los clientes.' },
    { g: 'Colombia', n: 'Ley 1480 de 2011 (Estatuto del Consumidor)', d: 'Garantía, información y calidad de productos y servicios al consumidor.' },
    { g: 'Colombia', n: 'Subsistema Nacional de la Calidad (Decreto 1074 de 2015)', d: 'Reglamentos técnicos, normalización (ICONTEC), acreditación (ONAC) y metrología (INM). Aplica si tu producto tiene reglamento técnico.' }
  ];

  /* sh = ítem de la ISO 45001 con el que se comparte en el sistema integrado; ti = título integrado; pi = pasos extra de calidad en el integrado */
  const FASES = [
    { k: 'P', n: 'Planear', c: '#0a5cff', d: 'Entender el contexto y a los clientes, fijar la política y los objetivos de calidad, y planear riesgos, oportunidades y cambios.', items: [
      { id: 'Q1', t: 'Contexto de la organización y partes interesadas', iso: '4.1 · 4.2', ev: 'Análisis de contexto (DOFA o PESTEL) y matriz de partes interesadas', sh: 'P1', ti: 'Contexto, partes interesadas y evaluación inicial',
        p: ['Analiza las cuestiones internas y externas que afectan la calidad: clientes, mercado, competencia, tecnología y cambio climático.', 'Identifica las partes interesadas (clientes, proveedores, socios, autoridades) y lo que esperan de la empresa.', 'Decide cuáles de esas expectativas se vuelven requisitos del sistema.', 'Revisa el análisis al menos una vez al año o cuando cambie algo importante.'],
        pi: ['Agrega al análisis las cuestiones de calidad: clientes, mercado, competencia y cambio climático.', 'Agrega las expectativas de los clientes a la matriz de partes interesadas.'] },
      { id: 'Q2', t: 'Alcance del sistema y mapa de procesos', iso: '4.3 · 4.4', ev: 'Alcance escrito y caracterización de procesos', sh: 'P2', ti: 'Alcance del sistema integrado y mapa de procesos',
        p: ['Define qué productos, servicios y sedes cubre el sistema de calidad.', 'Si un requisito de la norma no aplica (por ejemplo, diseño), escribe por qué.', 'Haz el mapa de procesos: estratégicos, misionales y de apoyo.', 'Para cada proceso define entradas, salidas, responsable, recursos, riesgos e indicadores.'],
        pi: ['Agrega al alcance los productos y servicios, y justifica los requisitos de calidad que no apliquen.', 'Haz el mapa de procesos con entradas, salidas, responsable e indicadores.'] },
      { id: 'Q3', t: 'Liderazgo, enfoque al cliente y cultura de la calidad', iso: '5.1', ev: 'Acta de compromiso de la dirección y evidencias de enfoque al cliente', sh: 'P3', ti: 'Liderazgo y compromiso de la gerencia (calidad y SST)',
        p: ['La dirección asume la responsabilidad por la eficacia del sistema de calidad.', 'Promueve la cultura de la calidad y el comportamiento ético (novedad de la versión 2026).', 'Asegura el enfoque al cliente: se conocen sus requisitos y se busca aumentar su satisfacción.', 'Asigna los recursos y comunica la importancia de cumplir los requisitos.'],
        pi: ['La dirección promueve la cultura de la calidad y el comportamiento ético (ISO 9001:2026, 5.1.1).', 'La dirección asegura el enfoque al cliente y los recursos para la calidad.'] },
      { id: 'Q4', t: 'Política de la calidad', iso: '5.2', ev: 'Política de calidad aprobada, comunicada y disponible', sh: 'P4', ti: 'Política integrada de calidad y SST',
        p: ['Redacta la política de calidad de acuerdo con el contexto y la dirección estratégica.', 'Incluye el compromiso de cumplir los requisitos y de mejorar el sistema de forma continua.', 'Que sirva de marco para fijar los objetivos de calidad.', 'Apruébala, comunícala a todos y ponla a disposición de las partes interesadas.'],
        pi: ['Agrega los compromisos de calidad: cumplir los requisitos del cliente y mejorar el sistema de gestión de la calidad.'] },
      { id: 'Q5', t: 'Roles, responsabilidades y autoridades', iso: '5.3', ev: 'Perfiles de cargo y organigrama con responsabilidades de calidad', sh: 'P5', ti: 'Roles, responsabilidades y autoridades (calidad y SST)',
        p: ['Asigna quién asegura que el sistema cumpla la norma.', 'Asigna quién vela por que cada proceso dé el resultado previsto.', 'Define quién informa a la dirección sobre el desempeño y las oportunidades de mejora.', 'Incluye estas responsabilidades en los perfiles de cargo.'],
        pi: ['Agrega a la matriz las responsabilidades de calidad de cada proceso y quién informa el desempeño a la dirección.'] },
      { id: 'Q6', t: 'Riesgos y oportunidades', iso: '6.1.1 · 6.1.2 · 6.1.3', ev: 'Matriz de riesgos y oportunidades con acciones y seguimiento',
        p: ['Con el contexto y las partes interesadas, determina los riesgos y las oportunidades de cada proceso.', 'Define acciones para los riesgos: evitar, reducir, transferir o aceptar.', 'Define por separado acciones para aprovechar las oportunidades, con responsable y un resultado medible (novedad 2026).', 'Evalúa si las acciones fueron eficaces.'] },
      { id: 'Q7', t: 'Objetivos de la calidad', iso: '6.2', ev: 'Objetivos medibles con plan para lograrlos', sh: 'P9', ti: 'Objetivos integrados y plan de trabajo anual',
        p: ['Fija objetivos medibles coherentes con la política (por ejemplo: satisfacción del cliente, entregas a tiempo, reclamos).', 'Para cada objetivo define qué se hará, recursos, responsable, fecha y cómo se evaluará.', 'Haz seguimiento y comunícalos.'],
        pi: ['Agrega objetivos de calidad medibles: satisfacción del cliente, entregas a tiempo y reclamos.'] },
      { id: 'Q8', t: 'Planificación de los cambios', iso: '6.3', ev: 'Registro de cambios planificados',
        p: ['Antes de cambiar el sistema (procesos, personal, recursos) analiza el propósito y las consecuencias.', 'Asegura los recursos y la asignación de responsabilidades.', 'Verifica que el sistema siga funcionando durante y después del cambio.'] }
    ] },
    { k: 'H', n: 'Hacer', c: '#e6261f', d: 'Asegurar recursos y competencia, conocer los requisitos del cliente, controlar compras, producción o servicio y lo que no cumple.', items: [
      { id: 'Q9', t: 'Recursos: personas, infraestructura, ambiente y medición', iso: '7.1', ev: 'Plan de mantenimiento, hojas de vida de equipos y certificados de calibración',
        p: ['Determina las personas, la infraestructura y el ambiente de trabajo que necesitan los procesos.', 'Programa el mantenimiento de equipos e instalaciones.', 'Calibra o verifica los equipos de medición y guarda los certificados.', 'Protege el conocimiento de la organización (lecciones aprendidas, manuales).'] },
      { id: 'Q10', t: 'Competencia y toma de conciencia', iso: '7.2 · 7.3', ev: 'Matriz de competencias, evaluación de la formación y registros de asistencia', sh: 'H1', ti: 'Competencia, capacitación e inducción (calidad y SST)',
        p: ['Define la competencia necesaria para cada cargo que afecta la calidad.', 'Forma a las personas y evalúa si la formación funcionó.', 'Asegura que todos conozcan la política, los objetivos, la cultura de la calidad y el comportamiento ético.', 'Guarda la evidencia de la competencia.'],
        pi: ['Agrega las competencias de calidad por cargo y evalúa la eficacia de la formación.', 'Incluye en la inducción la política integrada, la cultura de la calidad y el comportamiento ético.'] },
      { id: 'Q11', t: 'Comunicación', iso: '7.4', ev: 'Matriz de comunicaciones', sh: 'H2', ti: 'Comunicación interna y externa (calidad y SST)',
        p: ['Define qué se comunica sobre calidad, a quién, cuándo, cómo y quién lo hace.', 'Incluye la comunicación con clientes y proveedores.'],
        pi: ['Agrega a la matriz las comunicaciones de calidad con clientes y proveedores.'] },
      { id: 'Q12', t: 'Información documentada', iso: '7.5', ev: 'Listado maestro de documentos y registros', sh: 'H3', ti: 'Información documentada del sistema integrado',
        p: ['Controla las versiones de cada documento (código, versión, fecha, aprobó).', 'Define dónde se guardan los registros, quién los consulta y cuánto tiempo se conservan.', 'Controla los documentos externos (de clientes, normas técnicas).'],
        pi: ['Agrega al listado maestro los documentos y registros de calidad.'] },
      { id: 'Q13', t: 'Requisitos de los productos y servicios', iso: '8.2', ev: 'Cotizaciones, contratos u órdenes revisadas',
        p: ['Define cómo te comunicas con el cliente: información, pedidos, quejas y propiedad del cliente.', 'Determina los requisitos del producto o servicio, incluidos los legales.', 'Revisa que puedes cumplir antes de comprometerte (cotización, contrato, pedido).', 'Si el pedido cambia, actualiza los documentos y avisa a las personas.'] },
      { id: 'Q14', t: 'Diseño y desarrollo', iso: '8.3', ev: 'Plan de diseño, revisiones, verificación y validación (o justificación de que no aplica)',
        p: ['Si la empresa diseña productos o servicios, planifica las etapas y responsables.', 'Define las entradas: requisitos funcionales, legales y lecciones anteriores.', 'Revisa, verifica y valida el diseño antes de entregarlo.', 'Si no diseñas, escríbelo en el alcance como requisito que no aplica.'] },
      { id: 'Q15', t: 'Control de proveedores externos', iso: '8.4', ev: 'Evaluación, selección y reevaluación de proveedores', sh: 'H6', ti: 'Compras, proveedores y contratistas (calidad y SST)',
        p: ['Define criterios para evaluar, seleccionar y reevaluar a los proveedores.', 'Informa a cada proveedor lo que debe cumplir.', 'Verifica lo que compras antes de usarlo.', 'Reevalúa a los proveedores al menos una vez al año.'],
        pi: ['Agrega criterios de calidad a la evaluación: cumplimiento de requisitos, entregas a tiempo y respuesta a reclamos.', 'Verifica lo que compras antes de usarlo.'] },
      { id: 'Q16', t: 'Producción y prestación del servicio', iso: '8.1 · 8.5', ev: 'Instrucciones, registros de producción o servicio y trazabilidad', sh: 'H4', ti: 'Control operacional (calidad y SST)',
        p: ['Planifica cada proceso: requisitos, criterios de aceptación y recursos.', 'Trabaja en condiciones controladas: instrucciones, equipos adecuados y personal competente.', 'Identifica el producto y asegura la trazabilidad cuando se requiera.', 'Cuida la propiedad del cliente y preserva el producto hasta la entrega.', 'Atiende las actividades posteriores a la entrega (garantía, soporte).'],
        pi: ['Planifica cada producto o servicio: requisitos, criterios de aceptación, trazabilidad y posventa.'] },
      { id: 'Q17', t: 'Liberación y salidas no conformes', iso: '8.6 · 8.7', ev: 'Registros de liberación y de producto o servicio no conforme',
        p: ['Antes de entregar, verifica que el producto o servicio cumple.', 'Registra quién autoriza la liberación.', 'Identifica y separa lo que no cumple para que no llegue al cliente.', 'Decide qué hacer (corregir, reprocesar, conceder, desechar) y regístralo.'] }
    ] },
    { k: 'V', n: 'Verificar', c: '#ffb400', d: 'Medir la satisfacción del cliente y el desempeño de los procesos, auditar y revisar con la dirección.', items: [
      { id: 'Q18', t: 'Satisfacción del cliente', iso: '9.1.2', ev: 'Encuestas, análisis de quejas e informe de satisfacción',
        p: ['Define cómo medirás la percepción del cliente (encuestas, entrevistas, quejas, devoluciones).', 'Aplica la medición con la frecuencia definida.', 'Analiza los resultados y abre acciones donde haya insatisfacción.'] },
      { id: 'Q19', t: 'Seguimiento, medición, análisis y evaluación', iso: '9.1.1 · 9.1.3', ev: 'Indicadores de proceso e informe de análisis de datos', sh: 'V1', ti: 'Indicadores del sistema integrado',
        p: ['Define qué medir en cada proceso, cómo y cuándo.', 'Analiza la conformidad del producto, la satisfacción, el desempeño de procesos y proveedores y la eficacia de las acciones.', 'Presenta los resultados a la dirección.'],
        pi: ['Agrega indicadores de calidad por proceso: conformidad, satisfacción, entregas a tiempo y proveedores.'] },
      { id: 'Q20', t: 'Auditoría interna', iso: '9.2', ev: 'Programa, plan e informe de auditoría', sh: 'V3', ti: 'Auditoría interna integrada (calidad y SST)',
        p: ['Haz un programa de auditoría que cubra todos los procesos al menos una vez al año.', 'Usa auditores competentes que no auditen su propio trabajo (guía: ISO 19011).', 'Registra hallazgos con evidencia e informa a la dirección.', 'Abre acciones correctivas sin demora.'],
        pi: ['Incluye en la auditoría todos los procesos de calidad (guía: ISO 19011).'] },
      { id: 'Q21', t: 'Revisión por la dirección', iso: '9.3', ev: 'Acta de revisión por la dirección', sh: 'V4', ti: 'Revisión por la dirección integrada',
        p: ['Al menos una vez al año, la dirección revisa el sistema de calidad.', 'Entradas: satisfacción, objetivos, desempeño de procesos, conformidad, auditorías, proveedores, riesgos y oportunidades.', 'Salidas: decisiones de mejora, cambios y recursos.'],
        pi: ['Agrega las entradas de calidad: satisfacción del cliente, desempeño de procesos, proveedores, riesgos y oportunidades.'] }
    ] },
    { k: 'A', n: 'Actuar', c: '#00a05a', d: 'Atender quejas y no conformidades con su causa raíz y mejorar de forma continua.', items: [
      { id: 'Q22', t: 'No conformidad y acción correctiva', iso: '10.2', ev: 'Registro de no conformidades, causa raíz y eficacia', sh: 'A1', ti: 'No conformidades y acciones correctivas (calidad y SST)',
        p: ['Registra cada no conformidad, incluidas las quejas de clientes.', 'Corrígela y atiende las consecuencias.', 'Busca la causa raíz y define la acción correctiva con responsable y fecha.', 'Verifica la eficacia y actualiza riesgos y oportunidades si hace falta.'],
        pi: ['Incluye las quejas de clientes y los productos no conformes en el registro de acciones.'] },
      { id: 'Q23', t: 'Mejora continua', iso: '10.1 · 10.3', ev: 'Registro de mejoras y su resultado', sh: 'A3', ti: 'Mejora continua del sistema integrado',
        p: ['Usa los resultados del análisis y de la revisión por la dirección para decidir mejoras.', 'Mejora productos, servicios, procesos y la satisfacción del cliente.', 'Vuelve a Planear: el ciclo PHVA no termina.'],
        pi: ['Usa los resultados de calidad y la satisfacción del cliente para decidir las mejoras.'] }
    ] }
  ];

  const CAPS = [
    [4, 'Contexto de la organización', ['4.1 Comprensión de la organización y su contexto (incluye cambio climático)', '4.2 Necesidades y expectativas de las partes interesadas', '4.3 Alcance del sistema de gestión de la calidad', '4.4 Sistema de gestión de la calidad y sus procesos']],
    [5, 'Liderazgo', ['5.1 Liderazgo y compromiso: cultura de la calidad, comportamiento ético y enfoque al cliente', '5.2 Política de la calidad', '5.3 Roles, responsabilidades y autoridades']],
    [6, 'Planificación', ['6.1.1 Determinación de riesgos y oportunidades', '6.1.2 Acciones para abordar los riesgos', '6.1.3 Acciones para abordar las oportunidades', '6.2 Objetivos de la calidad', '6.3 Planificación de los cambios']],
    [7, 'Apoyo', ['7.1 Recursos (personas, infraestructura, ambiente, medición, conocimiento)', '7.2 Competencia', '7.3 Toma de conciencia', '7.4 Comunicación', '7.5 Información documentada']],
    [8, 'Operación', ['8.1 Planificación y control operacional', '8.2 Requisitos de los productos y servicios', '8.3 Diseño y desarrollo', '8.4 Control de los procesos, productos y servicios suministrados externamente', '8.5 Producción y provisión del servicio', '8.6 Liberación', '8.7 Control de las salidas no conformes']],
    [9, 'Evaluación del desempeño', ['9.1.1 Seguimiento, medición, análisis y evaluación', '9.1.2 Satisfacción del cliente', '9.1.3 Análisis y evaluación', '9.2 Auditoría interna', '9.3 Revisión por la dirección']],
    [10, 'Mejora', ['10.1 Generalidades', '10.2 No conformidad y acción correctiva', '10.3 Mejora continua']]
  ];

  /* Diagnóstico: [clave, pregunta, ítem, formato, clave 45001 que la cubre en el integrado, pregunta integrada] */
  const DIAG = [
    ['qctx', 'Análisis de contexto y partes interesadas', 'Q1', 'Q01'],
    ['qalc', 'Alcance del sistema y mapa de procesos', 'Q2', 'Q04'],
    ['qpol', 'Política de calidad aprobada y comunicada', 'Q4', 'Q02', 'pol', 'Política integrada de calidad y SST firmada y publicada'],
    ['qobj', 'Objetivos de calidad medibles', 'Q7', 'Q03', 'plan', 'Objetivos integrados y plan de trabajo anual firmados'],
    ['qrie', 'Matriz de riesgos y oportunidades', 'Q6', 'Q05'],
    ['qrec', 'Mantenimiento de equipos y calibración de instrumentos', 'Q9', 'Q12'],
    ['qcom', 'Matriz de competencias por cargo', 'Q10', 'Q13'],
    ['qdoc', 'Control de documentos y registros', 'Q12', 'F19'],
    ['qcli', 'Revisión de requisitos del cliente antes de comprometerse', 'Q13', 'Q06'],
    ['qpro', 'Evaluación y reevaluación de proveedores', 'Q15', 'Q07'],
    ['qnc', 'Control de producto o servicio no conforme', 'Q17', 'Q10'],
    ['qsat', 'Medición de la satisfacción del cliente', 'Q18', 'Q09'],
    ['qque', 'Registro y tratamiento de quejas y reclamos', 'Q22', 'Q11'],
    ['qind', 'Indicadores de los procesos', 'Q19', 'F22', 'ind', 'Indicadores del sistema integrado (calidad y SST)'],
    ['qaud', 'Auditoría interna del sistema de calidad', 'Q20', 'F23', 'aud', 'Auditoría interna integrada anual'],
    ['qrev', 'Revisión por la dirección', 'Q21', 'F14', 'rev', 'Revisión por la dirección integrada'],
    ['qac', 'Acciones correctivas con causa raíz', 'Q22', 'F24']
  ];

  /* Actividades de calidad: frecuencia sugerida. sh = actividad de la ISO 45001 que se hace una sola vez en el integrado */
  const ACTS = [
    { f: 'd', id: 'q-d1', fm: 'Q10', t: 'Verificar la calidad del producto o servicio antes de entregarlo', it: 'Q17' },
    { f: 'd', id: 'q-d2', fm: 'Q11', t: 'Registrar y responder las quejas y reclamos del día', it: 'Q22' },
    { f: 's', id: 'q-s1', fm: 'Q06', t: 'Revisar pedidos, cotizaciones y contratos nuevos', it: 'Q13' },
    { f: 's', id: 'q-s2', fm: 'F24', t: 'Seguimiento a no conformidades y acciones correctivas de calidad', it: 'Q22', sh: 's3' },
    { f: 'm', id: 'q-m1', fm: 'F22', t: 'Medir los indicadores de los procesos (entregas, conformidad, reclamos)', it: 'Q19', sh: 'm4' },
    { f: 'm', id: 'q-m2', fm: 'Q12', t: 'Revisar el plan de mantenimiento y la calibración de equipos', it: 'Q9' },
    { f: 'm', id: 'q-m3', fm: 'Q05', t: 'Seguimiento a riesgos y oportunidades de los procesos', it: 'Q6' },
    { f: 't', id: 'q-t1', fm: 'Q09', t: 'Medir la satisfacción del cliente', it: 'Q18' },
    { f: 't', id: 'q-t2', fm: 'Q03', t: 'Seguimiento a los objetivos de calidad', it: 'Q7' },
    { f: 'e', id: 'q-e1', fm: 'Q07', t: 'Reevaluar a los proveedores', it: 'Q15' },
    { f: 'a', id: 'q-a1', fm: 'Q01', m: 0, t: 'Actualizar el contexto, las partes interesadas y el mapa de procesos', it: 'Q1' },
    { f: 'a', id: 'q-a2', fm: 'Q13', m: 1, t: 'Revisar la matriz de competencias y el plan de formación de calidad', it: 'Q10' },
    { f: 'a', id: 'q-a3', fm: 'F23', m: 8, t: 'Auditoría interna del sistema de calidad', it: 'Q20', sh: 'a8' },
    { f: 'a', id: 'q-a4', fm: 'F14', m: 10, t: 'Revisión por la dirección del sistema de calidad', it: 'Q21', sh: 'a10' },
    { f: 'a', id: 'q-a5', fm: 'Q02', m: 0, t: 'Revisar la política de calidad', it: 'Q4' }
  ];
  /* Qué pide la norma: 'iso' = requisito de la ISO 9001 (obligatorio para certificarse; la frecuencia la defines tú), 'rec' = buena práctica */
  const LEY = {
    'q-d1': ['iso', 'ISO 9001:2026, 8.6 (liberación)', 'Antes de cada entrega'],
    'q-d2': ['iso', 'ISO 9001:2026, 8.2.1 y 10.2 (quejas y no conformidades)', 'Tú defines la frecuencia'],
    'q-s1': ['iso', 'ISO 9001:2026, 8.2.3 (revisión de requisitos)', 'Antes de comprometerte con el cliente'],
    'q-s2': ['iso', 'ISO 9001:2026, 10.2 (acción correctiva)', 'Hasta cerrar cada acción'],
    'q-m1': ['iso', 'ISO 9001:2026, 9.1.1 y 9.1.3', 'Tú defines la frecuencia'],
    'q-m2': ['iso', 'ISO 9001:2026, 7.1.3 y 7.1.5 (infraestructura y medición)', 'Según el plan de cada equipo'],
    'q-m3': ['iso', 'ISO 9001:2026, 6.1 (riesgos y oportunidades)', 'Tú defines la frecuencia'],
    'q-t1': ['iso', 'ISO 9001:2026, 9.1.2 (satisfacción del cliente)', 'Tú defines la frecuencia'],
    'q-t2': ['iso', 'ISO 9001:2026, 6.2 (objetivos de la calidad)', 'Tú defines la frecuencia'],
    'q-e1': ['iso', 'ISO 9001:2026, 8.4.1 (reevaluación de proveedores)', 'Tú defines la frecuencia'],
    'q-a1': ['iso', 'ISO 9001:2026, 4.1 a 4.4', 'Sugerido cada año o cuando haya cambios'],
    'q-a2': ['iso', 'ISO 9001:2026, 7.2 (competencia)', 'Tú defines la frecuencia'],
    'q-a3': ['iso', 'ISO 9001:2026, 9.2 (auditoría interna, a intervalos planificados)', 'Lo usual es una vez al año'],
    'q-a4': ['iso', 'ISO 9001:2026, 9.3 (a intervalos planificados)', 'Lo usual es una vez al año'],
    'q-a5': ['iso', 'ISO 9001:2026, 5.2 (política de la calidad)', 'Sugerido cada año']
  };
  return { cfg, vista, forzar, setVista, abrir, soloEmpresa, tiene, NOMBRE, SUB, tagHtml, barra, LEGAL, FASES, CAPS, DIAG, ACTS, LEY };
})();
