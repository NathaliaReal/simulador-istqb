import { E, cargar, guardar, borrar, importar, exportar, fallaGuardado } from './almacen.js';
import * as M from './motor.js';
import { ponerMensajes, decir, situaciones } from './tono.js';
import { dibujar, deEspaldas, reaccionPara } from './regresion.js';
import { sendero, pagoda, rama, petalos, bombon, horaDelDia, ESTACIONES, HORAS, LOGROS } from './escenario.js';
import * as F from './final.js';
import { sonarVals, pararVals } from './vals.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const principal = $('#principal'), cabecera = $('#cabecera');
const url = new URLSearchParams(location.search);
let textosFinal, banco = [], porId = {}, est, glosario = [], sesion = null, reloj = 0, ocio = [];

const fecha = (t) => new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const nombreOa = (oa) => est.objetivos[oa] || oa;
const seccionDe = (oa) => oa.replace('FL-', '');
const horaActual = () => (HORAS.includes(url.get('hora')) ? url.get('hora') : horaDelDia());
const relojLocal = () => (url.has('h') ? +url.get('h') : new Date().getHours());
const quieto = () => E.ajustes.quieto || matchMedia('(prefers-reduced-motion:reduce)').matches;
const lectura = (html) => html.split('\n').map((l) => `<p>${l}</p>`).join('');

function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), 3200); }
function persistir() { guardar(); if (fallaGuardado) avisar('El navegador no dejó guardar el avance. Exporta una copia desde Ajustes.'); }

// ---------- Regresión en pantalla ----------
function globo(texto, reaccion, clase = '') {
  if (E.ajustes.serio) return '';
  return `<div class="dialogo ${clase}"><div class="tortuga" data-tortuga>${dibujar(reaccion, { intenso: E.ajustes.intensidad === 3 })}</div>${texto ? `<p class="globo">${esc(texto)}</p>` : ''}</div>`;
}
function esperar() {
  ocio.forEach(clearTimeout); ocio = [];
  const poner = (r) => { const t = $('[data-tortuga="espera"]'); if (t) t.innerHTML = dibujar(r); };
  if (!$('[data-tortuga="espera"]')) return;
  ocio = [[14000, 'bosteza'], [17000, 'quieta'], [32000, 'reloj'], [36000, 'quieta'], [75000, 'dormida']].map(([ms, r]) => setTimeout(() => poner(r), ms));
}

// ---------- Avance ----------
const oasDe = (cap) => Object.keys(est.objetivos).filter((oa) => +oa[3] === cap);
const avanceCap = (cap) => { const o = oasDe(cap); return o.filter((x) => E.dominados[x]).length / o.length; };
const avanceTotal = () => { const o = Object.keys(est.objetivos); return o.filter((x) => E.dominados[x]).length / o.length; };
function premiar(id) {
  if (E.logros[id]) return;
  E.logros[id] = Date.now();
  const frase = decir('logro');
  avisar(`Nuevo bombón: ${LOGROS[id][0]}. ${frase || ''}`);
}
function actualizarDominio(oas) {
  for (const oa of new Set(oas)) {
    if (!E.dominados[oa] && M.temaDominado(oa, banco, E.mem)) { E.dominados[oa] = Date.now(); avisar(`${nombreOa(oa)}. ${decir('dominado') || 'Tema dominado: nueva pieza en la pagoda.'}`); }
  }
  if (est.capitulos.some((c) => avanceCap(c.id) === 1)) premiar('piso');
  if (banco.filter((p) => p.dificultad === 3 && E.mem[p.id]?.ultOk).length >= 10) premiar('dificiles');
}
function anotar(p, ok, extra = {}) {
  const antes = E.mem[p.id] ? { ...E.mem[p.id] } : { mal: 0 };
  const m = M.registrar(E.mem, p.id, { ok, ...extra });
  E.racha = ok && !extra.adivinada ? E.racha + 1 : 0;
  if (!ok) E.petalos++;
  if (E.racha >= 5) premiar('racha5');
  if (E.racha >= 15) premiar('racha15');
  const graduada = antes.pend && !m.pend;
  if (graduada) premiar('cerrado');
  actualizarDominio([p.oa]);
  return { repetida: !ok && antes.mal > 0, pendiente: !!antes.pend, graduada, racha: E.racha };
}

// ---------- Pregunta ----------
// Busca el término como palabra completa, en singular o plural y con o sin artículo ("caso(s) de (la) prueba")
const patron = (s) => new RegExp(`(?<!\\p{L})${s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^(\S+) /, '$1(?:e?s)? ').replace(/ de /g, ' del? (?:la )?')}(?:e?s)?(?!\\p{L})`, 'u');
function terminos(p) {
  const t = [p.enunciado, p.pregunta, ...Object.values(p.opciones), ...(p.tabla ? p.tabla.flat() : [])].join(' ').toLowerCase();
  return glosario.filter((g) => { g.re ||= [g.es, ...(g.variantes || [])].map(patron); return g.re.some((r) => r.test(t)); });
}
const tabla = (p) => (p.tabla ? `<div class="tabla"><table><thead><tr>${p.tabla[0].map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.tabla.slice(1).map((f) => `<tr>${f.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>` : '');
function cuerpo(p, orden, sel, { revela = false } = {}) {
  const multi = p.respuesta.length > 1, tipo = multi ? 'checkbox' : 'radio';
  const ing = terminos(p);
  return `<div class="enunciado" id="enun">${lectura(esc(p.enunciado))}${tabla(p)}${p.pregunta ? lectura(esc(p.pregunta)) : ''}</div>
<p class="cuantas">Elige ${multi ? '<strong>DOS</strong> opciones' : '<strong>UNA</strong> opción'}.</p>
<div class="opciones" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="enun">${orden.map((o, i) => {
    const marcada = sel.includes(o), buena = p.respuesta.includes(o);
    const estado = revela ? (buena ? 'buena' : marcada ? 'mala' : '') : '';
    return `<label class="opcion ${estado}${marcada ? ' marcada' : ''}"><input type="${tipo}" name="op" value="${o}" ${marcada ? 'checked' : ''} ${revela ? 'disabled' : ''}><span class="letra" aria-hidden="true">${'ABCDE'[i]}</span><span>${esc(p.opciones[o])}${revela && (buena || marcada) ? `<em>${buena ? `✓ Correcta${marcada ? ' (la marcaste)' : ''}` : '✕ Tu respuesta'}</em>` : ''}</span></label>`;
  }).join('')}</div>
${ing.length ? `<details class="ingles"><summary>Ver términos en inglés</summary><ul>${ing.map((g) => `<li><b>${esc(g.es)}</b>: <i lang="en">${esc(g.en)}</i></li>`).join('')}</ul></details>` : ''}`;
}
function explicacion(p, orden, sel) {
  const otras = orden.filter((o) => !p.respuesta.includes(o));
  return `<div class="explica"><h3>Por qué</h3>${lectura(esc(p.explicacion))}
<h3>Por qué no las otras</h3><ul class="porque">${otras.map((o) => `<li${sel.includes(o) ? ' class="tuya"' : ''}><b>${'ABCDE'[orden.indexOf(o)]}.</b> ${esc(p.distractores[o])}</li>`).join('')}</ul>
<p class="ficha">Syllabus, sección ${esc(p.seccion)} · ${esc(p.oa)}, ${esc(nombreOa(p.oa))} · ${p.k} · Dificultad ${p.dificultad} de 3</p>
<button class="enlace" data-reportar="${p.id}">Reportar pregunta</button></div>`;
}
function resumen(s) {
  const l = s.split('\n')[0];
  return l.length <= 120 ? l : `${l.slice(0, 120).replace(/\s+\S*$/, '')}…`;
}
async function reportar(id) {
  try { await navigator.clipboard.writeText(id); avisar(`Copiado: ${id}. Pégalo en tu reporte.`); }
  catch { prompt('Copia el identificador de la pregunta:', id); }
}

// ---------- Cabecera ----------
function ponerCabecera(modo, contenido = '') {
  document.body.dataset.modo = modo;
  cabecera.innerHTML = modo === 'examen' ? contenido : `<a class="marca" href="#inicio">Simulador <span>CTFL 4.0</span></a><nav aria-label="Principal">${[['inicio', 'Inicio'], ['practica', 'Practicar'], ['historial', 'Historial'], ['ajustes', 'Ajustes']].map(([r, t]) => `<a href="#${r}" ${location.hash.slice(1).split('/')[0] === r || (r === 'inicio' && !location.hash) ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
}

// ---------- Inicio ----------
function saludo() {
  const h = relojLocal(), dias = E.ultimaVisita ? Math.floor((Date.now() - E.ultimaVisita) / M.DIA) : 0;
  if (h >= 1 && h < 5) return [decir(['madrugada', 'noche']), 'adormir'];
  if (h >= 23 || h < 1) return [decir(['noche', 'menu']), 'pijama'];
  if (dias >= 3) return [decir('volver', { dias }), 'telaranas'];
  return [decir('menu'), 'quieta'];
}
function vistaListo() {
  const l = M.listo(F.deRonda()), pg = F.progreso(), t = F.tipo(), lg = F.logros().at(-1);
  const cond = [[l.buenos >= 3, `Tres simulacros distintos de 80 % o más: llevas ${l.buenos}.`],
    [l.buenos > 0 && !l.flojos.length, l.buenos ? (l.flojos.length ? `Ningún capítulo por debajo de 65 %: refuerza ${l.flojos.map((c) => `el ${c}`).join(', ')}.` : 'Ningún capítulo por debajo de 65 %.') : 'Ningún capítulo por debajo de 65 % en esos simulacros.']];
  return `<section class="listo" aria-labelledby="t-listo"><h2 id="t-listo">¿Ya puedes presentarlo?</h2><p class="veredicto ${l.si ? 'si' : ''}">${l.si ? 'Sí, los datos te respaldan.' : 'Todavía no.'}</p><ul>${cond.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${t}</li>`).join('')}</ul>
<p class="nota">El porcentaje de cada capítulo se suma entre esos simulacros. Es una guía basada en tu práctica, no una garantía del resultado oficial.</p>
${t ? `<p><a class="btn chico suave" href="#final">Ver el gran final</a></p>` : `<p class="nota">Gran final: llevas ${pg.van} de ${pg.meta} simulacros completos${E.rondas.length > 1 ? ' en esta ronda' : ''}. Cuenta el que entregas con al menos la mitad respondida.</p>`}${lg ? `<p><a href="#constancia/${lg.ronda}">Ver mi constancia</a></p>` : ''}</section>`;
}
const pisos = () => est.capitulos.map((c) => ({ total: oasDe(c.id).length, hechas: oasDe(c.id).filter((x) => E.dominados[x]).length }));
function inicio() {
  ponerCabecera('normal');
  const [texto, reac] = saludo();
  E.ultimaVisita = Date.now(); persistir();
  const err = M.erroresPendientes(E.mem), ex = E.enCurso;
  const modos = [
    ...(F.porVer() ? [['final', 'Tu gran final', 'Completaste los simulacros. Alguien quiere hablar contigo.', 'principal']] : []),
    ex ? ['examen', 'Retomar simulacro', `Quedan ${M.reloj(M.restante(ex))} y el reloj sigue corriendo.`, 'principal'] : ['simulacro', 'Simulacro real', '40 preguntas con reloj, como el examen.', F.porVer() ? '' : 'principal'],
    ['practica', 'Práctica', 'Por capítulo, objetivo, nivel K o tema débil.'],
    ['errores', 'Mis errores', err.hoy.length ? `${plural(err.hoy.length, 'pregunta', 'preguntas')} para hoy.` : err.despues.length ? `Próximo repaso: ${fecha(err.despues[0].prox)}.` : 'Nada pendiente.'],
    ['vals', 'Vals del minuto', `Un minuto, las que alcances.${E.mejorVals ? ` Tu mejor: ${E.mejorVals}.` : ''}`],
    ['trampas', 'Trampas típicas', 'Conceptos que se confunden y siempre preguntan.'],
  ];
  const tot = Object.keys(E.logros).length;
  principal.innerHTML = `${E.ajustes.serio ? '' : petalos()}<div class="portada"><div class="entrada-txt"><h1>Sube la montaña antes de presentar el examen</h1>
<p class="bajada">Práctica en español para el ISTQB Certified Tester Foundation Level 4.0. Material independiente, no oficial y sin aval de ISTQB.</p>
${globo(texto, reac, 'saludo').replace('data-tortuga', reac === 'quieta' ? 'data-tortuga="espera"' : 'data-tortuga')}
<ul class="modos">${modos.map(([r, t, d, c]) => `<li><a class="modo ${c || ''}" href="#${r}"><b>${t}</b><span>${d}</span></a></li>`).join('')}</ul></div>
<div class="montana">${sendero(horaActual(), Object.fromEntries(est.capitulos.map((c) => [c.id, avanceCap(c.id)])), est.capitulos.map((c) => c.nombre))}<p class="nota">Toca una estación para practicar su capítulo.</p></div></div>
<section class="avance" aria-labelledby="t-av"><h2 id="t-av">Tu avance</h2>${rama(avanceTotal(), 'Temas dominados')}<p class="nota">Porcentaje de temas dominados. Un tema queda dominado cuando aciertas dos preguntas distintas sin adivinar y no tienes ninguna fallada en el último intento.</p>
<div class="tres"><div>${pagoda(pisos(), M.listo(F.deRonda()).si)}</div>${vistaListo()}</div></section>
<section class="caja-b" aria-labelledby="t-bom"><h2 id="t-bom">Caja de bombones</h2><p class="nota">${tot} de ${Object.keys(LOGROS).length} logros.</p><ul class="bombones">${Object.keys(LOGROS).map((id) => bombon(id, E.logros[id])).join('')}</ul></section>`;
  esperar();
}

// ---------- Simulacro real ----------
function antesDelSimulacro() {
  if (E.enCurso) return ir('examen');
  ponerCabecera('normal');
  principal.innerHTML = `<div class="hoja"><h1>Simulacro real</h1><ul class="lista"><li>40 preguntas con la distribución oficial por capítulo y nivel K.</li><li>Apruebas con ${est.aprobacion} aciertos (65 %). Fallar no resta.</li><li>En las de elegir dos, el punto exige las dos correctas y ninguna de más.</li><li>El reloj no se detiene si cierras la página. Al llegar a cero, el simulacro se entrega solo.</li></ul>
<fieldset class="opc"><legend>Tiempo</legend>${[[60, '60 minutos', 'Tiempo oficial'], [75, '75 minutos', 'Con la extensión de 25 % si el examen no es en tu lengua materna']].map(([m, t, d]) => `<label><input type="radio" name="min" value="${m}" ${E.ajustes.minutos === m ? 'checked' : ''}><span><b>${t}</b> ${d}</span></label>`).join('')}</fieldset>
<p class="acciones"><button class="btn" data-ir="empezar">Empezar</button><a class="btn suave" href="#inicio">Volver</a></p><p class="nota">Teclado: 1 a 5 eligen, flechas para moverte, M marca para revisar.</p></div>`;
}
function empezarExamen() {
  E.ajustes.minutos = +($('[name=min]:checked')?.value || 60);
  E.enCurso = M.crearExamen(M.armarSimulacro(banco, est, M.contarUsos(E.historial)), E.ajustes.minutos);
  persistir(); ir('examen');
}
const contestada = (ex, id) => (ex.resp[id] || []).length === porId[id].respuesta.length;
function examen() {
  const ex = E.enCurso;
  if (!ex) return ir('simulacro');
  if (M.vencido(ex)) return entregar(true);
  const id = ex.ids[ex.i], p = porId[id], n = ex.ids.length;
  ponerCabecera('examen', `<span class="ex-n">Pregunta ${ex.i + 1} de ${n}</span><span class="ex-t" role="timer" aria-label="Tiempo restante">${M.reloj(M.restante(ex))}</span><button class="btn suave chico" data-ir="mapa">Mapa</button><button class="btn chico" data-ir="confirmar">Entregar</button>`);
  principal.innerHTML = `<div class="examen"><article class="pregunta">${cuerpo(p, Object.keys(p.opciones), ex.resp[id] || [])}
<div class="marcas"><label><input type="checkbox" id="marcar" ${ex.marcadas[id] ? 'checked' : ''}> Marcar para revisar</label><label><input type="checkbox" id="adivine" ${ex.adivinadas[id] ? 'checked' : ''}> La adiviné</label></div>
<div class="nav"><button class="btn suave" data-ir="ant" ${ex.i ? '' : 'disabled'}>Anterior</button><button class="btn" data-ir="sig" ${ex.i < n - 1 ? '' : 'disabled'}>Siguiente</button></div></article>
<aside class="mapa" aria-label="Mapa de preguntas">${mapa(ex)}</aside></div>
<dialog id="dlg-mapa"><h2>Mapa de preguntas</h2>${mapa(ex)}<button class="btn suave" data-ir="cerrar">Cerrar</button></dialog><dialog id="dlg-fin"></dialog>`;
  clearInterval(reloj);
  reloj = setInterval(tic, 500);
}
const mapa = (ex) => `<ol>${ex.ids.map((id, i) => {
  const c = contestada(ex, id), m = ex.marcadas[id];
  return `<li><button data-ir="q:${i}" class="${c ? 'hecha' : ''}${m ? ' ojo' : ''}" ${i === ex.i ? 'aria-current="true"' : ''} aria-label="Pregunta ${i + 1}, ${c ? 'respondida' : 'sin responder'}${m ? ', marcada para revisar' : ''}">${i + 1}</button></li>`;
}).join('')}</ol><p class="clave"><b><span class="c1"></span> Respondida</b> <b><span class="c2"></span> Para revisar</b> <b><span class="c3"></span> Sin responder</b></p>`;
function tic() {
  const ex = E.enCurso;
  if (!ex) return clearInterval(reloj);
  if (M.vencido(ex)) return entregar(true);
  const t = $('.ex-t');
  if (t) { t.textContent = M.reloj(M.restante(ex)); t.classList.toggle('poco', M.restante(ex) < 300000); }
}
function elegirExamen() {
  const ex = E.enCurso, id = ex.ids[ex.i], p = porId[id];
  const antes = M.esCorrecta(p, ex.resp[id]);
  ex.resp[id] = leerSeleccion(p);
  // Se anota sin mostrarlo: solo se usa en los resultados.
  if (antes && !M.esCorrecta(p, ex.resp[id])) ex.cambios[id] = 1; else if (M.esCorrecta(p, ex.resp[id])) delete ex.cambios[id];
  persistir();
  $$('.mapa,#dlg-mapa').forEach((m) => { const b = $(`[data-ir="q:${ex.i}"]`, m); b.classList.toggle('hecha', contestada(ex, id)); });
}
function leerSeleccion(p, cambiada) {
  let s = $$('[name=op]:checked').map((i) => i.value);
  if (s.length > p.respuesta.length) { // no deja marcar más de las pedidas
    const sobra = s.find((x) => x !== cambiada);
    const i = $(`[name=op][value="${sobra}"]`); i.checked = false;
    s = s.filter((x) => x !== sobra);
  }
  $$('.opcion').forEach((o) => o.classList.toggle('marcada', $('input', o).checked));
  return s;
}
function confirmarEntrega() {
  const ex = E.enCurso, faltan = ex.ids.filter((id) => !contestada(ex, id)).length, marc = ex.ids.filter((id) => ex.marcadas[id]).length, d = $('#dlg-fin');
  d.innerHTML = `<h2>¿Entregar el simulacro?</h2><p>${faltan ? `${plural(faltan, 'pregunta sin completar', 'preguntas sin completar')}.` : 'Respondiste todas.'} ${marc ? `${plural(marc, 'marcada', 'marcadas')} para revisar.` : ''}</p><p>Después de entregar no se puede cambiar nada.</p><p class="acciones"><button class="btn" data-ir="entregar">Entregar</button><button class="btn suave" data-ir="cerrar">Seguir respondiendo</button></p>`;
  d.showModal();
}
function entregar(porTiempo = false) {
  const ex = E.enCurso;
  if (!ex) return;
  clearInterval(reloj);
  const r = M.calificar(ex, porId, est);
  r.porTiempo = porTiempo;
  r.racha = E.racha;
  const listoAntes = M.listo(F.deRonda()).si;
  for (const id of ex.ids) M.registrar(E.mem, id, { ok: !r.falladas.includes(id), adivinada: !!ex.adivinadas[id], ahora: r.fecha });
  E.petalos += r.falladas.length;
  E.historial.push(r);
  E.enCurso = null;
  premiar('primero');
  if (r.aprobado) premiar('aprobado');
  if (r.porcentaje >= 80) premiar('sobrado');
  if (r.puntaje === r.total) premiar('perfecto');
  actualizarDominio(ex.ids.map((id) => porId[id].oa));
  if (!listoAntes && M.listo(F.deRonda()).si) premiar('listo');
  F.revisar();
  persistir();
  if (F.porVer()) return ir('final');
  reciente = E.historial.length;
  ir(`resultado/${E.historial.length}`);
}
let reciente = 0;

// ---------- Resultados ----------
const barra = (t, m, meta = 65) => { const v = M.pct(m); return `<li><span>${t}</span><div class="barra ${v >= meta ? 'bien' : 'mal'}"><i style="width:${v}%"></i></div><b>${m.ok}/${m.total} · ${v} %</b></li>`; };
function comentarioResultado(r) {
  const ctx = { puntaje: r.puntaje, total: r.total, faltan: est.aprobacion - r.puntaje };
  if (r.puntaje === r.total) return [decir('examen.perfecto', ctx), 'aprueba'];
  if (r.aprobado) return [decir(r.porcentaje >= 80 ? ['examen.sobrado', 'examen.aprobo'] : 'examen.aprobo', ctx), 'aprueba'];
  if (r.porTiempo) return [decir('examen.tiempo', ctx), 'reprueba'];
  return [decir(ctx.faltan <= 3 ? ['examen.casi', 'examen.reprobo'] : 'examen.reprobo', ctx), 'reprueba'];
}
function resultado(n) {
  const r = E.historial[n - 1];
  if (!r) return ir('historial');
  const nuevo = reciente === n; reciente = 0;
  ponerCabecera('normal');
  if (nuevo && r.aprobado && !E.ajustes.serio && !quieto()) opening();
  let com = '';
  if (nuevo) {
    const [t, rx] = comentarioResultado(r);
    com = globo(t, rx);
  }
  const min = Math.floor(r.usado / 60000), seg = Math.round((r.usado % 60000) / 1000);
  const cambios = Object.keys(r.cambios || {}).length;
  principal.innerHTML = `<div class="hoja ancha resultado"><h1>Resultado del simulacro ${n}</h1>${com}
<div class="nota-final ${r.aprobado ? 'si' : 'no'}"><p class="grande">${r.puntaje}<small> de ${r.total}</small></p><p><strong>${r.aprobado ? '✓ Aprobado' : '✕ No aprobado'}</strong><br>${r.porcentaje.toLocaleString('es-CO')} %. Se aprueba con ${est.aprobacion}.<br>Tiempo usado: ${min} min ${seg} s de ${r.minutos}.${r.porTiempo ? ' Se entregó al acabarse el tiempo.' : ''}</p></div>
${cambios ? `<p>Cambiaste ${plural(cambios, 'respuesta correcta', 'respuestas correctas')} por una incorrecta.</p>` : ''}
${r.reforzar.length ? `<section><h2>Para reforzar</h2><ol class="reforzar">${r.reforzar.filter((oa) => est.objetivos[oa]).map((oa) => `<li><div><b>${esc(nombreOa(oa))}</b><span>Syllabus, sección ${seccionDe(oa)} · ${oa}</span></div><button class="btn chico" data-ir="tema:${oa}">Practicar</button></li>`).join('')}</ol></section>` : ''}
<section><h2>Por capítulo</h2><ul class="barras">${est.capitulos.map((c) => r.cap[c.id] && barra(`${c.id}. ${esc(c.nombre)}`, r.cap[c.id])).join('')}</ul></section>
<section><h2>Por nivel K</h2><ul class="barras">${['K1', 'K2', 'K3'].map((k) => r.k[k] && barra({ K1: 'K1 Recordar', K2: 'K2 Comprender', K3: 'K3 Aplicar' }[k], r.k[k])).join('')}</ul></section>
<section><h2>Por objetivo de aprendizaje</h2><details><summary>Ver ${Object.keys(r.oa).length} objetivos evaluados</summary><ul class="barras">${Object.keys(r.oa).filter((oa) => est.objetivos[oa]).sort().map((oa) => barra(`${oa} ${esc(nombreOa(oa))}`, r.oa[oa])).join('')}</ul></details></section>
<section><h2>Revisar preguntas</h2><div class="filtros" role="group" aria-label="Filtro">${[['falladas', `Falladas (${r.falladas.length})`], ['adivinadas', `Adivinadas (${Object.values(r.adivinadas).filter(Boolean).length})`], ['todas', 'Todas']].map(([f, t], i) => `<button data-ir="filtro:${f}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div id="revision"></div></section>
<p class="acciones"><a class="btn" href="#simulacro">Otro simulacro</a><a class="btn suave" href="#reporte/${n}">Reporte para compartir</a><a class="btn suave" href="#historial">Ver evolución</a></p></div>`;
  revision(r, 'falladas');
  persistir();
}
function revision(r, f) {
  principal.dataset.f = f;
  const ids = r.ids.filter((id) => porId[id] && (f === 'todas' || (f === 'falladas' ? r.falladas.includes(id) : r.adivinadas[id])));
  $('#revision').innerHTML = ids.length ? ids.map((id) => {
    const p = porId[id], sel = r.resp[id] || [], ok = !r.falladas.includes(id), o = Object.keys(p.opciones);
    return `<details class="rev"><summary><span class="${ok ? 'v-ok' : 'v-mal'}">${ok ? '✓' : '✕'}</span> ${r.ids.indexOf(id) + 1}. ${esc(resumen(p.enunciado))}</summary>${sel.length ? '' : '<p class="nota">Sin responder.</p>'}${r.cambios?.[id] ? '<p class="nota">Tenías marcada la correcta y la cambiaste.</p>' : ''}${cuerpo(p, o, sel, { revela: true }).replaceAll('name="op"', `name="op-${id}"`).replaceAll('"enun"', `"enun-${id}"`)}${explicacion(p, o, sel)}</details>`;
  }).join('') : '<p class="nota">Ninguna en este grupo.</p>';
  $$('.filtros button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ir === `filtro:${f}`));
}
function opening() {
  const d = document.createElement('div');
  d.className = 'opening';
  d.innerHTML = `<div class="viento"></div>${petalos()}${petalos()}<div class="op-pagoda">${pagoda(pisos().map((p) => ({ ...p, hechas: p.total })), true)}</div><div class="op-tortuga">${deEspaldas()}</div><p class="op-txt"><span class="kanji">合格</span><b>Aprobado</b></p><button class="btn suave" autofocus>Saltar</button>`;
  document.body.append(d);
  const fin = () => { clearTimeout(t); d.remove(); document.removeEventListener('keydown', tecla); principal.focus({ preventScroll: true }); };
  const tecla = (e) => { if (e.key === 'Escape') fin(); };
  const t = setTimeout(fin, 6500);
  $('button', d).onclick = fin; $('button', d).focus();
  document.addEventListener('keydown', tecla);
}

// ---------- Práctica ----------
function practica() {
  ponerCabecera('normal');
  const cap = +(location.hash.split('/')[1] || 0), deb = M.temasDebiles(banco, E.mem), n = (f) => banco.filter(f).length;
  const txt = cap === 4 ? decir('escalera') : null;
  principal.innerHTML = `<div class="hoja"><h1>Práctica</h1>${txt ? globo(txt, 'quieta') : ''}<p>Respondes y ves la explicación de inmediato.</p>
<form id="f-prac"><label>Qué practicar<select name="que"><optgroup label="Capítulo">${est.capitulos.map((c) => `<option value="cap:${c.id}" ${c.id === cap ? 'selected' : ''}>${c.id}. ${esc(c.nombre)} (${n((p) => p.cap === c.id)})</option>`).join('')}</optgroup><optgroup label="Nivel K">${[['K1', 'Recordar'], ['K2', 'Comprender'], ['K3', 'Aplicar']].map(([k, t]) => `<option value="k:${k}">${k} ${t} (${n((p) => p.k === k)})</option>`).join('')}</optgroup><optgroup label="Objetivo de aprendizaje">${Object.entries(est.objetivos).filter(([oa]) => n((p) => p.oa === oa)).map(([oa, t]) => `<option value="oa:${oa}">${oa.slice(3)} ${esc(t)} (${n((p) => p.oa === oa)})</option>`).join('')}</optgroup></select></label>
<label>Cuántas<select name="n"><option>5</option><option selected>10</option><option>20</option><option value="999">Todas</option></select></label><button class="btn">Practicar</button></form>
<h2>Temas débiles</h2>${deb.length ? `<ol class="reforzar">${deb.map((oa) => `<li><div><b>${esc(nombreOa(oa))}</b><span>Sección ${seccionDe(oa)}</span></div><button class="btn chico" data-ir="tema:${oa}">Practicar</button></li>`).join('')}</ol><p><button class="btn suave" data-ir="debiles">Mezclar todos</button></p>` : '<p class="nota">Aparecen aquí cuando falles o adivines alguna. No hay afán.</p>'}</div>`;
}
// Primero las que no has visto, después las falladas y al final las que ya dominas.
const ordenar = (ps) => M.barajar(ps).sort((a, b) => peso(a) - peso(b));
const peso = (p) => { const m = E.mem[p.id]; return !m ? 0 : m.ultOk ? 2 : 1; };
function iniciarSesion(tipo, ps, titulo, extra = {}) {
  if (!ps.length) return avisar('No hay preguntas para esa selección.');
  sesion = { tipo, titulo, ids: ps.map((p) => p.id), i: 0, bien: 0, fallos: [], ...extra };
  if (location.hash === '#sesion') pregunta(); else ir('sesion');
}
const tema = (oa) => iniciarSesion('practica', ordenar(banco.filter((p) => p.oa === oa)), nombreOa(oa));

function pregunta() {
  if (!sesion) return ir('practica');
  if (sesion.i >= sesion.ids.length) return finSesion();
  ponerCabecera('sesion');
  const p = porId[sesion.ids[sesion.i]];
  sesion.orden = p.ordenFijo ? Object.keys(p.opciones) : M.barajar(Object.keys(p.opciones));
  sesion.t0 = Date.now(); sesion.tuvo = false; sesion.hecha = false;
  const efecto = p.dificultad === 1 && !E.ajustes.serio && !quieto() ? ' facil' : '';
  principal.innerHTML = `<div class="sesion"><div class="ses-cab"><div><h1>${esc(sesion.titulo)}</h1><p>Pregunta ${sesion.i + 1} de ${sesion.ids.length}</p></div>${E.ajustes.serio ? '' : `<div class="mini" data-tortuga="espera">${dibujar('quieta')}</div>`}</div>${rama(sesion.i / sesion.ids.length, 'Avance de la sesión')}
<article class="pregunta${efecto}">${cuerpo(p, sesion.orden, [])}<div class="marcas"><label><input type="checkbox" id="adivine"> La adiviné</label></div><div class="nav"><button class="btn" data-ir="responder" disabled>Responder</button><button class="btn suave" data-ir="terminar">Terminar</button></div></article><div id="retro" aria-live="polite"></div></div>`;
  scrollTo(0, 0); principal.focus({ preventScroll: true });
  esperar();
}
function responder() {
  const p = porId[sesion.ids[sesion.i]], sel = $$('[name=op]:checked').map((i) => i.value);
  if (sesion.hecha || sel.length !== p.respuesta.length) return;
  sesion.hecha = true;
  ocio.forEach(clearTimeout);
  const ok = M.esCorrecta(p, sel), adivinada = $('#adivine').checked, seg = (Date.now() - sesion.t0) / 1000;
  const info = { ok, adivinada, seg, cambio: !ok && sesion.tuvo, dificultad: p.dificultad, ...anotar(p, ok, { adivinada, cuenta: !sesion.adelanto }) };
  if (ok) { sesion.bien++; } else sesion.fallos.push(p.id);
  const texto = decir(situaciones(p, info), info);
  $('.pregunta').innerHTML = cuerpo(p, sesion.orden, sel, { revela: true });
  $('.pregunta').classList.remove('facil');
  $('.mini')?.remove();
  const r = $('.rama'); r.outerHTML = rama((sesion.i + 1) / sesion.ids.length, 'Avance de la sesión');
  if (!ok) $('.rama').classList.add('cae');
  const m = E.mem[p.id];
  $('#retro').innerHTML = `<section class="retro ${ok ? 'si' : 'no'}">${globo(texto, reaccionPara(info))}<h2>${ok ? '✓ Correcto' : '✕ Incorrecto'}</h2>${adivinada && ok ? '<p class="nota">La marcaste como adivinada: no cuenta como dominada.</p>' : ''}${m.pend ? `<p class="nota">En Mis errores: ${m.racha} de 3 aciertos.${m.racha ? ` Vuelve el ${fecha(m.prox)}.` : ''}</p>` : ''}${explicacion(p, sesion.orden, sel)}<button class="btn" data-ir="siguiente">${sesion.i + 1 < sesion.ids.length ? 'Siguiente' : 'Ver resumen'}</button></section>`;
  persistir();
  $('#retro').scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' });
  $('[data-ir=siguiente]').focus({ preventScroll: true });
}
function finSesion() {
  const s = sesion, hechas = s.i, pc = hechas ? (s.bien / hechas) * 100 : 0;
  sesion = null;
  if (!hechas) return ir('inicio');
  if (s.tipo === 'trampas' && hechas >= 10 && pc >= 90) premiar('trampas');
  const ctx = { puntaje: s.bien, total: hechas };
  const g = pc >= 80 ? 'practica.bien' : pc >= 50 ? 'practica.regular' : 'practica.mal';
  ponerCabecera('normal');
  const oas = [...new Set(s.fallos.map((id) => porId[id].oa))];
  principal.innerHTML = `<div class="hoja"><h1>${esc(s.titulo)}</h1>${globo(decir(g, ctx), pc >= 80 ? 'risa' : pc >= 50 ? 'orgullo' : 'decepcion')}<p class="grande">${s.bien}<small> de ${hechas}</small></p>
${oas.length ? `<h2>Para reforzar</h2><ol class="reforzar">${oas.map((oa) => `<li><div><b>${esc(nombreOa(oa))}</b><span>Syllabus, sección ${seccionDe(oa)}</span></div><button class="btn chico" data-ir="tema:${oa}">Practicar</button></li>`).join('')}</ol>` : ''}<p class="acciones"><a class="btn" href="#practica">Practicar más</a><a class="btn suave" href="#inicio">Inicio</a></p></div>`;
  persistir();
}

// ---------- Mis errores ----------
function errores() {
  ponerCabecera('normal');
  const e = M.erroresPendientes(E.mem), hoy = e.hoy.filter((id) => porId[id]), des = e.despues.filter((x) => porId[x.id]);
  principal.innerHTML = `<div class="hoja"><h1>Mis errores</h1>${!hoy.length && !des.length ? globo(decir('errores.vacio'), 'incredulidad') : ''}<p>Cada pregunta fallada vuelve hasta que la aciertes tres veces: el mismo día, un día después y tres días después. Si la fallas o la adivinas, la cuenta no avanza.</p>
<p class="grande">${hoy.length}<small> para hoy</small></p>${hoy.length ? '<button class="btn" data-ir="repasar">Repasar ahora</button>' : ''}
${des.length ? `<h2>Programadas</h2><p>${plural(des.length, 'pregunta', 'preguntas')}. La próxima vuelve el ${fecha(des[0].prox)}.</p><button class="btn suave" data-ir="adelantar">Practicarlas antes (no suma a la cuenta)</button>` : ''}</div>`;
  persistir();
}

// ---------- Vals del minuto ----------
function vals() {
  ponerCabecera('normal'); pararVals();
  principal.innerHTML = `<div class="hoja"><h1>Vals del minuto</h1><p>Un minuto y todas las preguntas que alcances. Son de una sola respuesta y sin cálculos: toca una opción y pasa a la siguiente. Al final ves las que fallaste con su explicación.</p>${E.mejorVals ? `<p>Tu mejor marca: <b>${E.mejorVals}</b>.</p>` : ''}
<label class="linea"><input type="checkbox" id="son" ${E.ajustes.sonido ? 'checked' : ''}> Con música: Vals op. 64 n.º 1, de Chopin</label><p class="acciones"><button class="btn" data-ir="bailar">Empezar</button><a class="btn suave" href="#inicio">Volver</a></p></div>`;
}
function bailar() {
  E.ajustes.sonido = $('#son').checked;
  if (E.ajustes.sonido) sonarVals();
  const cortas = banco.filter((p) => p.k !== 'K3' && p.respuesta.length === 1 && !p.tabla && p.enunciado.length < 330);
  sesion = { tipo: 'vals', ids: ordenar(cortas).map((p) => p.id), i: 0, bien: 0, fallos: [], fin: Date.now() + 60000 };
  clearInterval(reloj);
  reloj = setInterval(() => { const q = sesion.fin - Date.now(); if (q <= 0) return finVals(); $('.v-t').textContent = Math.ceil(q / 1000); $('.v-b i').style.width = `${q / 600}%`; }, 200);
  pasoVals();
}
function pasoVals() {
  if (!sesion || sesion.tipo !== 'vals') return;
  if (sesion.i >= sesion.ids.length) return finVals();
  const p = porId[sesion.ids[sesion.i]], q = Math.max(0, sesion.fin - Date.now());
  sesion.orden = M.barajar(Object.keys(p.opciones)); sesion.hecha = false;
  ponerCabecera('sesion');
  principal.innerHTML = `<div class="sesion"><div class="vals-cab"><b class="v-t" role="timer">${Math.ceil(q / 1000)}</b><div class="v-b"><i style="width:${q / 600}%"></i></div><span>${sesion.bien} bien</span></div><article class="pregunta">${cuerpo(p, sesion.orden, [])}</article></div>`;
  scrollTo(0, 0);
}
function pisar(v) {
  const p = porId[sesion.ids[sesion.i]];
  if (sesion.hecha) return;
  sesion.hecha = true;
  const ok = M.esCorrecta(p, [v]);
  anotar(p, ok);
  if (ok) sesion.bien++; else sesion.fallos.push([p.id, v]);
  const l = $(`[name=op][value="${v}"]`).closest('.opcion');
  l.classList.add(ok ? 'buena' : 'mala'); l.lastElementChild.insertAdjacentHTML('beforeend', `<em>${ok ? '✓ Correcta' : '✕ Incorrecta'}</em>`);
  sesion.i++;
  persistir();
  setTimeout(pasoVals, 450);
}
function finVals() {
  clearInterval(reloj); pararVals();
  const s = sesion; sesion = null;
  if (s.bien > E.mejorVals) E.mejorVals = s.bien;
  if (s.bien >= 6) premiar('vals');
  ponerCabecera('normal');
  principal.innerHTML = `<div class="hoja"><h1>Fin del vals</h1>${globo(decir(s.bien >= 4 ? 'vals.alto' : 'vals.bajo', { n: s.bien }), s.bien >= 4 ? 'baile' : 'verguenza')}<p class="grande">${s.bien}<small> correctas de ${s.i}</small></p>
${s.fallos.map(([id, v]) => { const p = porId[id], o = Object.keys(p.opciones); return `<details class="rev"><summary><span class="v-mal">✕</span> ${esc(p.enunciado.slice(0, 110))}</summary>${cuerpo(p, o, [v], { revela: true }).replaceAll('name="op"', `name="op-${id}"`).replaceAll('"enun"', `"enun-${id}"`)}${explicacion(p, o, [v])}</details>`; }).join('')}
<p class="acciones"><a class="btn" href="#vals" data-ir="otra-vals">Otra vez</a><a class="btn suave" href="#inicio">Inicio</a></p></div>`;
  persistir();
}

// ---------- Trampas ----------
const TRAMPAS = { conceptos: 'Error, defecto y fallo', verval: 'Verificación y validación', confreg: 'Confirmación y regresión', riesgo: 'Riesgo de proyecto y de producto', sevpri: 'Severidad y prioridad' };
function trampas() {
  ponerCabecera('normal');
  principal.innerHTML = `<div class="hoja"><h1>Trampas típicas</h1><p>Parejas y tríos que se parecen lo suficiente para costarte un punto.</p><ol class="reforzar">${Object.entries(TRAMPAS).map(([k, t]) => { const n = banco.filter((p) => p.trampa === k).length; return n ? `<li><div><b>${t}</b><span>${plural(n, 'pregunta', 'preguntas')}</span></div><button class="btn chico" data-ir="trampa:${k}">Practicar</button></li>` : ''; }).join('')}</ol><p><button class="btn" data-ir="trampa:*">Mezclar todas</button></p></div>`;
}

// ---------- Historial ----------
function historial() {
  ponerCabecera('normal');
  const H = E.historial, n = H.length;
  let com;
  if (!n) com = globo(decir('historial.vacio'), 'reloj');
  else if (n > 1) { const d = H[n - 1].puntaje - H[n - 2].puntaje; com = globo(decir(d > 0 ? 'historial.sube' : d < 0 ? 'historial.baja' : 'historial.igual', { n: Math.abs(d) }), d > 0 ? 'orgullo' : d < 0 ? 'decepcion' : 'reloj'); }
  const ult = H.slice(-12), x = (i) => 44 + (ult.length > 1 ? (i * 520) / (ult.length - 1) : 260), y = (v) => 190 - v * 1.7;
  principal.innerHTML = `<div class="hoja ancha"><h1>Historial</h1>${com || ''}${n ? `<figure class="evol"><svg viewBox="0 0 600 226" role="img" aria-label="Evolución: ${ult.map((h) => `${h.porcentaje} %`).join(', ')}"><g class="guia"><path d="M44 ${y(0)}H580M44 ${y(100)}H580"/><path d="M44 ${y(65)}H580" class="meta"/><path d="M44 ${y(80)}H580" class="meta2"/></g><g class="eje"><text x="36" y="${y(100) + 4}">100</text><text x="36" y="${y(80) + 4}">80</text><text x="36" y="${y(65) + 4}">65</text><text x="36" y="${y(0) + 4}">0</text></g><polyline points="${ult.map((h, i) => `${x(i)},${y(h.porcentaje)}`).join(' ')}"/>${ult.map((h, i) => `<circle cx="${x(i)}" cy="${y(h.porcentaje)}" r="6" class="${h.aprobado ? 'si' : 'no'}"/><text x="${x(i)}" y="${y(h.porcentaje) - 12}" class="val">${Math.round(h.porcentaje)}</text><text x="${x(i)}" y="212" class="val pie">${n - ult.length + i + 1}</text>`).join('')}</svg><figcaption>Porcentaje por simulacro. Líneas: 65 % para aprobar y 80 % del criterio de preparación.</figcaption></figure>
<div class="tabla"><table><thead><tr><th>Simulacro</th><th>Fecha</th><th>Puntaje</th><th>Resultado</th><th>Tiempo</th></tr></thead><tbody>${H.map((h, i) => `<tr><th scope="row"><a href="#resultado/${i + 1}">Simulacro ${i + 1}</a></th><td>${fecha(h.fecha)}</td><td>${+h.puntaje} de ${+h.total}</td><td>${h.aprobado ? '✓ Aprobado' : '✕ No aprobado'}</td><td>${Math.round(h.usado / 60000)} min</td></tr>`).reverse().join('')}</tbody></table></div>` : '<p><a class="btn" href="#simulacro">Hacer el primer simulacro</a></p>'}${vistaListo()}</div>`;
  persistir();
}

// ---------- Ajustes ----------
function ajustes() {
  ponerCabecera('normal');
  const a = E.ajustes, radio = (n, v, t, d, act) => `<label><input type="radio" name="${n}" value="${v}" ${act ? 'checked' : ''}><span><b>${t}</b> ${d}</span></label>`;
  const chk = (n, t, d) => `<label><input type="checkbox" name="${n}" ${a[n] ? 'checked' : ''}><span><b>${t}</b> ${d}</span></label>`;
  principal.innerHTML = `<div class="hoja"><h1>Ajustes</h1><form id="f-aj">
<fieldset class="opc"><legend>Intensidad de Regresión</legend>${radio('intensidad', 1, 'Suave', 'Ironía con cinturón de seguridad', a.intensidad === 1)}${radio('intensidad', 2, 'Sarcástico', 'Por defecto', a.intensidad === 2)}${radio('intensidad', 3, 'Sin anestesia', 'Lo pediste', a.intensidad === 3)}${chk('serio', 'Modo serio', 'Sin comentarios ni mascota')}</fieldset>
<fieldset class="opc"><legend>Apariencia</legend>${radio('tema', 'auto', 'Según el dispositivo', '', a.tema === 'auto')}${radio('tema', 'claro', 'Clara', '', a.tema === 'claro')}${radio('tema', 'oscuro', 'Oscura', '', a.tema === 'oscuro')}${chk('quieto', 'Reducir movimiento', 'También se respeta la opción de tu dispositivo')}</fieldset>
<fieldset class="opc"><legend>Sonido</legend>${chk('sonido', 'Música en el Vals del minuto', '')}</fieldset></form>
<h2>Tus datos</h2><p>Todo se guarda solo en este navegador.</p><p class="acciones"><button class="btn suave" data-ir="exportar">Exportar copia</button><label class="btn suave">Importar copia<input type="file" id="imp" accept="application/json,.json"></label><button class="btn peligro" data-ir="borrar">Borrar todo</button></p>
<dialog id="dlg-borrar"><h2>¿Borrar todo tu avance?</h2><p>Se eliminan historial, errores, logros y ajustes de este navegador. No se puede deshacer.</p><p class="acciones"><button class="btn peligro" data-ir="borrar-si">Borrar todo</button><button class="btn suave" data-ir="cerrar">Conservar</button></p></dialog>
<dialog id="dlg-imp"><h2>¿Reemplazar tu avance?</h2><p>La copia sustituye lo que hay ahora en este navegador.</p><p class="acciones"><button class="btn" data-ir="importar-si">Reemplazar</button><button class="btn suave" data-ir="cerrar">Cancelar</button></p></dialog></div>`;
}
function tema_() {
  const t = E.ajustes.tema;
  document.documentElement.dataset.tema = t === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'oscuro' : 'claro') : t;
  document.documentElement.classList.toggle('quieto', E.ajustes.quieto);
}
let porImportar = '';

// ---------- Rutas y eventos ----------
const RUTAS = { inicio, simulacro: antesDelSimulacro, examen, practica, errores, vals, trampas, historial, ajustes, sesion: pregunta, final: F.pagina, constancia: F.paginaConstancia, reporte: (n) => F.paginaReporte(+n), resultado: (n) => resultado(+n) };
function ir(r) { if (location.hash === `#${r}`) navegar(); else location.hash = r; }
function navegar() {
  const [r, arg] = (location.hash.slice(1) || 'inicio').split('/');
  if (r === 'principal') return;
  if (r !== 'examen') clearInterval(reloj);
  pararVals(); F.salir();
  if (sesion && r !== 'sesion') sesion = null;
  ocio.forEach(clearTimeout);
  (RUTAS[r] || inicio)(arg);
  if (r !== 'sesion') { scrollTo(0, 0); principal.focus({ preventScroll: true }); }
}
const ACC = {
  ...F.acciones,
  capitulo: (c) => ir(`practica/${c}`), empezar: empezarExamen, confirmar: confirmarEntrega, entregar: () => { $('#dlg-fin').close(); entregar(); }, cerrar: (_, b) => b.closest('dialog').close(),
  mapa: () => $('#dlg-mapa').showModal(), q: (i) => { E.enCurso.i = +i; persistir(); examen(); scrollTo(0, 0); }, ant: () => mover(-1), sig: () => mover(1),
  tema, responder, siguiente: () => { sesion.i++; pregunta(); }, terminar: finSesion,
  debiles: () => iniciarSesion('practica', ordenar(banco.filter((p) => M.temasDebiles(banco, E.mem).includes(p.oa))).slice(0, 15), 'Temas débiles'),
  repasar: () => iniciarSesion('errores', M.erroresPendientes(E.mem).hoy.map((id) => porId[id]).filter(Boolean).slice(0, 20), 'Mis errores'),
  adelantar: () => iniciarSesion('errores', M.erroresPendientes(E.mem).despues.map((x) => porId[x.id]).filter(Boolean).slice(0, 20), 'Mis errores, antes de tiempo', { adelanto: true }),
  bailar, 'otra-vals': () => ir('vals'),
  trampa: (k) => { let ps = ordenar(banco.filter((p) => (k === '*' ? p.trampa : p.trampa === k))); if (k === '*') ps = ps.slice(0, 15); iniciarSesion('trampas', ps, TRAMPAS[k] || 'Trampas típicas'); },
  filtro: (f) => revision(E.historial[+location.hash.split('/')[1] - 1], f),
  exportar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportar()], { type: 'application/json' })); a.download = `simulador-ctfl-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  borrar: () => $('#dlg-borrar').showModal(), 'borrar-si': () => { borrar(); tema_(); ir('inicio'); avisar('Avance borrado.'); },
  'importar-si': () => { try { importar(porImportar); tema_(); avisar('Copia importada.'); ir('inicio'); } catch (e) { $('#dlg-imp').close(); avisar(e instanceof SyntaxError ? 'El archivo no es un JSON válido.' : e.message); } },
};
function mover(d) { const ex = E.enCurso, i = ex.i + d; if (i >= 0 && i < ex.ids.length) ACC.q(i); }

document.addEventListener('click', (e) => {
  const rep = e.target.closest('[data-reportar]');
  if (rep) return reportar(rep.dataset.reportar);
  const b = e.target.closest('[data-ir]');
  if (!b || b.disabled) return;
  const [a, ...v] = b.dataset.ir.split(':');
  ACC[a]?.(v.join(':'), b);
});
document.addEventListener('change', (e) => {
  const t = e.target, modo = document.body.dataset.modo;
  if (t.name === 'op') {
    if (modo === 'examen') { leerSeleccion(porId[E.enCurso.ids[E.enCurso.i]], t.value); elegirExamen(); }
    else if (sesion?.tipo === 'vals') pisar(t.value);
    else if (sesion) { const p = porId[sesion.ids[sesion.i]], s = leerSeleccion(p, t.value); if (M.esCorrecta(p, s)) sesion.tuvo = true; $('[data-ir=responder]').disabled = s.length !== p.respuesta.length; }
  } else if (modo === 'examen' && (t.id === 'marcar' || t.id === 'adivine')) {
    const ex = E.enCurso, id = ex.ids[ex.i], donde = t.id === 'marcar' ? ex.marcadas : ex.adivinadas;
    if (t.checked) donde[id] = true; else delete donde[id];
    persistir();
    if (t.id === 'marcar') $$(`[data-ir="q:${ex.i}"]`).forEach((b) => b.classList.toggle('ojo', t.checked));
  } else if (t.form?.id === 'f-aj') {
    E.ajustes[t.name] = t.type === 'checkbox' ? t.checked : t.name === 'intensidad' ? +t.value : t.value;
    tema_(); persistir();
  } else if (t.id === 'imp' && t.files[0]) t.files[0].text().then((x) => { porImportar = x; t.value = ''; $('#dlg-imp').showModal(); });
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id !== 'f-prac') return;
  const f = new FormData(e.target), [t, v] = f.get('que').split(':');
  const ps = banco.filter((p) => (t === 'cap' ? p.cap === +v : t === 'k' ? p.k === v : p.oa === v));
  iniciarSesion('practica', ordenar(ps).slice(0, +f.get('n')), t === 'cap' ? est.capitulos[v - 1].nombre : t === 'k' ? `Nivel ${v}` : nombreOa(v));
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]') || $('.opening')) return;
  const t = e.target, modo = document.body.dataset.modo;
  if (t.matches('[role=button]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  if (t.matches('select,textarea,input[type=file]') || !['examen', 'sesion'].includes(modo)) return;
  const n = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
  const ops = $$('.pregunta [name=op]:not(:disabled)');
  if (e.key.length === 1 && n >= 0 && ops[n]) { e.preventDefault(); ops[n].click(); ops[n].focus(); return; }
  if (modo === 'examen') {
    if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); } else if (e.key.toLowerCase() === 'm') $('#marcar').click();
  } else if (e.key === 'Enter' && !t.matches('button,a,summary')) { const b = $('[data-ir=siguiente]') || $('[data-ir=responder]'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.dataset.modo === 'examen') tic(); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', tema_);
addEventListener('hashchange', navegar);

(async () => {
  try {
    const j = async (r) => { const x = await fetch(r); if (!x.ok) throw new Error(r); return x.json(); };
    const [e, g, m, fi, ...caps] = await Promise.all([j('datos/estructura.json'), j('datos/glosario.json'), j('datos/mensajes.json'), j('datos/finales.json'), ...[1, 2, 3, 4, 5, 6].map((c) => j(`datos/preguntas/cap${c}.json`))]);
    est = e; glosario = g; textosFinal = fi; ponerMensajes(m); banco = caps.flat(); porId = Object.fromEntries(banco.map((p) => [p.id, p]));
  } catch (err) { principal.innerHTML = '<p class="cargando">No se pudieron cargar las preguntas. Revisa la conexión y recarga la página.</p>'; throw err; }
  cargar(); tema_();
  F.preparar({ banco, porId, est, esc, globo, persistir, avisar, ir, quieto, pisos, plural, resumen, ordenar, iniciarSesion, cabecera: () => ponerCabecera('normal') }, textosFinal);
  F.revisar(); persistir();
  if (E.enCurso && !E.enCurso.ids.every((id) => porId[id])) { E.enCurso = null; persistir(); avisar('El simulacro guardado usaba preguntas que ya no existen y se descartó.'); }
  if (E.enCurso && M.vencido(E.enCurso)) return entregar(true);
  navegar();
  document.body.dataset.cargada = 'si';
})();
