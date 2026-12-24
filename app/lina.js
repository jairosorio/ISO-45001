/* lina.js — Los videos de Lina para la ISO 9001 (solo salen con ISO 9001 o Integrado; en la 45001 guía Peter, salvo el clip 11, que es la portada del Asistente en las dos normas).
   Para activar un video: guarda app/img/lina-clip-N.mp4 y app/img/lina-clip-N.jpg (N = número del clip)
   y pon ok: true en su línea. Nada más: el celular también lo guarda para verlo sin el PC.
   Si cambias un video por otro, usa un número nuevo (los celulares guardan cada video por su nombre).
   Mientras ok sea false, el espacio muestra la foto de Lina y su explicación para leer o escuchar, sin reproductor. */
window.LINA = (() => {
  const X = ISO, { esc } = X;
  const L = [
    { n: 3, t: 'Por qué importa la ISO 9001', d: 'Para tu empresa y tus clientes', ok: true, g: [] },
    { n: 2, legal: true, t: 'Marco legal de la ISO 9001', d: 'La norma y la ley colombiana', ok: true, g: [
      'Hola, soy Lina. Hoy quiero contarte qué es la ISO 9001, y por qué es tan importante.',
      'La ISO 9001 es la norma internacional para los sistemas de gestión de la calidad. Su objetivo es claro: entregar productos y servicios que cumplan, y lograr clientes satisfechos.',
      'Funciona con el ciclo PHVA: planear, hacer, verificar y actuar. Primero entendemos al cliente y los riesgos. Luego controlamos los procesos, medimos los resultados y mejoramos continuamente.',
      '¿Por qué importa? Porque protege lo más valioso de tu empresa: la confianza de tus clientes. Además, reduce errores, reclamos y costos, y abre puertas a nuevos negocios.',
      'También te ayuda a cumplir la ley. En Colombia, la Ley 1480 de 2011, el Estatuto del Consumidor, y el Decreto 1074 de 2015, que regula el Subsistema Nacional de la Calidad. La norma es voluntaria. La ley, no.',
      'Y algo clave: la calidad la hacemos todos. Tu trabajo, tus ideas y tus reportes hacen parte del sistema.',
      'Recuerda: un trabajo bien hecho es un cliente que vuelve. La calidad empieza por ti.'] },
    { n: 4, fase: 'P', t: 'Planear', d: 'Capítulos 4, 5 y 6', ok: true, g: [
      'Empecemos por planear. Aquí defines hacia dónde va tu empresa.',
      'Primero, conoces tu contexto, tus clientes y lo que necesitan. Luego, la dirección se compromete, define la política de calidad y asigna responsables.',
      'Después, identificas riesgos y oportunidades, y pones objetivos que se puedan medir.',
      'Son los capítulos cuatro, cinco y seis de la norma. Quien planea bien, corrige menos.'] },
    { n: 5, fase: 'H', t: 'Hacer', d: 'Capítulos 7 y 8', ok: true, g: [
      'Ahora vamos a hacer. Es el momento de llevar el plan a la práctica.',
      'Preparas a tu equipo, los recursos y los documentos. Defines con claridad lo que pide el cliente. Controlas a tus proveedores, y produces o prestas el servicio de forma controlada.',
      'Y si algo sale mal, lo separas y lo corriges antes de entregarlo.',
      'Son los capítulos siete y ocho. Haz lo planeado, y guarda la evidencia.'] },
    { n: 6, fase: 'V', t: 'Verificar', d: 'Capítulo 9', ok: true, g: [
      'Llegó el momento de verificar. Aquí compruebas si lo que haces está funcionando.',
      'Mides tus indicadores, y preguntas a tus clientes si están satisfechos. Realizas auditorías internas, y la dirección revisa los resultados.',
      'Es el capítulo nueve de la norma. No se trata de buscar culpables. Se trata de decidir con datos, y no con suposiciones.'] },
    { n: 7, fase: 'A', t: 'Actuar', d: 'Capítulo 10', ok: true, g: [
      'Y ahora, actuar. Aquí la empresa aprende y mejora.',
      'Cuando algo no cumple, primero lo corriges. Después buscas la causa, preguntando por qué, hasta llegar al fondo. Defines una acción, un responsable y una fecha.',
      'Al final, compruebas que la solución sí funcionó.',
      'Es el capítulo diez. Y el ciclo vuelve a empezar, cada vez mejor.'] },
    { n: 10, t: 'Implementación de la norma, paso a paso', d: 'De Empresa al Asistente: qué se hace en cada parte', ok: true, g: [
      'Hola, soy Lina. Te explico cómo es el proceso de implementación de la norma, paso a paso.',
      'Primero, Empresa. Registras el nombre, el logo, el sector y el número de trabajadores, y eliges la norma que vas a implementar. Con esos datos, la aplicación se ajusta a tu empresa.',
      'Segundo, Diagnóstico. Es una lista de preguntas. Respondes sí, parcial o no. Así ves qué tienes y qué te falta, y lo que falta se convierte en tareas.',
      'Tercero, Requisitos. Aquí consultas qué pide la norma, del capítulo cuatro al diez, explicado en palabras sencillas.',
      'Cuarto, Documentos. Aquí creas y completas los formatos de tu sistema, con los datos y el logo de tu empresa. Son la evidencia de tu trabajo.',
      'Quinto, Seguimiento. Aquí ves cuánto has avanzado, qué actividades están pendientes y qué acciones debes cerrar.',
      'Y sexto, el Asistente virtual. Soy tu guía y tu soporte en todo el sistema. Ahí te acompaño todos los días, para mantener el sistema al día.'] },
    { n: 11, t: 'El asistente virtual', d: 'Cómo te acompaña Lina cada día', ok: true, g: [
      'Soy Lina, tu asistente virtual. Implementar la norma es solo el comienzo. Lo importante es mantenerla viva.',
      'Te asesoro. Me preguntas con tu voz o por escrito, y te explico qué hacer.',
      'Vigilo contigo. Cada día ves qué actividades tocan, cuáles hiciste y cuáles faltan.',
      'Y te ayudo a controlar. En lo diario, registras los controles de tu operación. Cada mes, revisas indicadores y acciones pendientes. Y cada año, preparas la auditoría interna y la revisión por la dirección.',
      'Cada actividad te muestra el formato o la evidencia que necesitas. Al final, sacas tu reporte.',
      'Yo te guío y te recuerdo lo pendiente. La decisión final siempre es tuya.'] }
  ];
  for (const c of L) if (c.n) { c.id = 'lina' + c.n; c.src = `app/img/lina-clip-${c.n}.mp4`; c.poster = c.ok ? `app/img/lina-clip-${c.n}.jpg` : 'app/img/lina-9001.jpg'; }
  /* Videos propios de la ISO 45001: Peter con el proceso (Inicio) y Lina con casco y gafas (Asistente) */
  const P45 = { id: 'proc45', t: 'Implementación de la norma, paso a paso', ok: true, src: 'app/img/proceso-45001.mp4', poster: 'app/img/proceso-45001.jpg', g: [
    'Hola, te explico cómo es el proceso de implementación de la ISO 45001, paso a paso.',
    'Primero, Empresa. Registras el nombre, el logo, el sector, la clase de riesgo y el número de trabajadores. Con esos datos, la aplicación te muestra qué le aplica a tu empresa.',
    'Segundo, Diagnóstico. Respondes sí, parcial o no. Así ves qué tienes y qué te falta para proteger a tu gente, y lo que falta se convierte en tareas.',
    'Tercero, Requisitos. Consultas qué pide la norma, del capítulo cuatro al diez, en palabras sencillas.',
    'Cuarto, Documentos. Creas y completas tus formatos, como la política, la matriz de peligros y el plan de emergencias. Son tu evidencia.',
    'Quinto, Seguimiento. Ves tu avance, las actividades pendientes y las acciones por cerrar.',
    'Y sexto, el Asistente virtual. Es tu guía y tu soporte en todo el sistema, todos los días.'] };
  const A45 = { id: 'asis45', t: 'Lina, tu asistente virtual', ok: true, src: 'app/img/asistente-45001.mp4', poster: 'app/img/asistente-45001.jpg' };
  const videos = () => [...L, P45, A45].filter(c => c.ok).map(c => c.src);
  const de = id => id === 'proc45' ? P45 : L.find(c => c.id === id);
  const guion = c => `<div class="ln-g">${c.g.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
  /* Lee la explicación con la voz del equipo. Va párrafo por párrafo porque Chrome corta los textos largos.
     El mismo botón detiene; cerrar la ventana o cambiar de página también (X.hush cancela la cola). */
  let btn = null;
  const fin = b => { b.textContent = '🔊 Escuchar'; if (btn === b) btn = null; };
  function decir(b) {
    const g = de(b.dataset.lnSay).g, era = btn === b;
    X.hush(); if (btn) fin(btn);
    if (era) return;
    if (!X.V.on) return toast('La voz está apagada. Puedes leer la explicación');
    if (!X.V.tts && !('speechSynthesis' in window)) return toast('Este equipo no tiene voz. Puedes leer la explicación');
    btn = b; b.textContent = '⏹ Detener';
    if (X.V.tts) { X.say(g.join(' ')).finally(() => { if (btn === b) fin(b); }); return; }
    const v = speechSynthesis.getVoices().find(x => /^es/i.test(x.lang));
    g.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = 'es-ES'; if (v) u.voice = v; u.onerror = () => { if (btn === b) fin(b); }; if (i === g.length - 1) u.onend = u.onerror; speechSynthesis.speak(u); });
  }
  /* Ventana de un clip que todavía no tiene video */
  const pronto = c => `<div class="ln-p"><img src="${c.poster}" alt="Lina, guía ISO 9001"><div><span class="ln-tag">🎬 Video próximamente</span><p>Mientras llega, escucha o lee lo que explica Lina.</p><button class="ln-b" data-ln-say="${c.id}">🔊 Escuchar</button></div></div>${guion(c)}`;
  /* Lista de todos los clips (menú) */
  const lista = () => `<ul class="ln-l">${L.map(c => `<li><button data-clip="${c.id}"><img src="${c.poster}" alt=""><span><b>${esc(c.t)}</b><small>${esc(c.d)}</small></span><em class="${c.ok ? 'ok' : ''}">${c.ok ? '▶ Ver' : 'Próximamente'}</em></button></li>`).join('')}</ul>`;
  /* Tarjetas dentro de la Ruta: marco legal (sin fase) o la fase P, H, V, A */
  const tarjeta = f => L.filter(c => f ? c.fase === f : c.legal).map(una).join('');
  const una = c => {
    const t = c.fase ? `Lina explica: ${c.t}` : c.t;
    return c.ok ? `<div class="rt-clip ln-c"><video src="${c.src}" poster="${c.poster}" controls playsinline preload="metadata"></video><div><b>${esc(t)}</b><span>ISO 9001 · ${esc(c.d)}</span></div></div>`
      : `<div class="rt-clip ln-c"><img src="${c.poster}" alt="Lina, guía ISO 9001"><div><b>${esc(t)}</b><span>ISO 9001 · ${esc(c.d)}</span><span class="ln-tag">🎬 Video próximamente</span><button class="ln-b" data-ln-say="${c.id}">🔊 Escuchar</button></div><details><summary>Leer la explicación</summary>${guion(c)}</details></div>`; };
  return { L, P45, A45, videos, de, decir, pronto, lista, tarjeta };
})();
