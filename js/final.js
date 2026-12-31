// Gran final, constancia y reporte. app.js pasa en `k` lo que comparten las páginas.
import { E } from './almacen.js';
import * as M from './motor.js';
import { dibujar, deEspaldas, comoImagen } from './regresion.js';
import { pagoda, rama, petalos } from './escenario.js';
import * as H from './hojas.js';
import { crearPDF } from './pdf.js';

const $ = (s, r = document) => r.querySelector(s);
let k, textos, meta, letras;
export const preparar = (ctx, t) => { k = ctx; textos = t; meta = M.simulacrosSinRepetir(k.banco, k.est); };

// ---------- Ronda ----------
export const ronda = () => E.rondas[E.rondas.length - 1];
export const deRonda = () => E.historial.slice(ronda().desde);
export const tipo = () => M.tipoFinal(ronda(), E.historial, meta);
export const porVer = () => M.finalPorVer(ronda(), E.historial, meta);
export const progreso = () => ({ van: M.completos(deRonda()).length, meta });
export const logros = () => E.rondas.map((r, i) => ({ ...r.logro, ronda: i })).filter((l) => l.fecha);
function codigo() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(8)), s = [...b].map((x) => a[x % a.length]).join('');
  return `REG-${s.slice(0, 4)}-${s.slice(4)}`;
}
export const revisar = () => M.revisarRonda(ronda(), E.historial, meta, codigo);

// ---------- Textos ----------
const NUM = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince'];
const contar = (n) => `${NUM[n] || n} ${n === 1 ? 'simulacro' : 'simulacros'}`;
const mayus = (s) => s[0].toUpperCase() + s.slice(1);
function llenar(s, n) {
  const v = { n: contar(n), N: mayus(contar(n)), todos: n === 1 ? 'Lo hiciste completo' : 'Los hiciste todos', los: n === 1 ? 'el simulacro' : `los ${NUM[n] || n}` };
  return s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
}
const cuantos = (t) => (t === 'A' ? M.completos(E.historial.slice(ronda().desde, ronda().logro.hasta)) : M.completos(deRonda())).length;
export function guion(t, version) {
  const n = cuantos(t);
  if (E.ajustes.serio) return { lineas: textos.serio[t].map((l) => llenar(l, n)) };
  const op = textos[t].filter((x) => x.i === E.ajustes.intensidad), x = op[version % op.length];
  return { lineas: x.lineas.map((l) => llenar(l, n)), susurro: x.susurro };
}

// ---------- Escena ----------
const torii = '<svg class="torii" viewBox="0 0 120 130" aria-hidden="true"><path d="M4 18Q60 6 116 18l-3 14Q60 22 7 32z" fill="#1D1F27"/><path d="M14 44h92v10H14z" fill="#C0392B"/><path d="M26 30h12v96H26zM82 30h12v96H82z" fill="#C0392B"/><path d="M54 30h12v16H54z" fill="#C0392B"/></svg>';
function escenas(t, g) {
  const s = textos.escenas[t], hs = M.completos(deRonda());
  if (t === 'A') {
    return [
      { c: 'revisa', rx: 'revisa', x: s.revisa, ms: 4200, extra: `<ol class="fi-paginas">${hs.slice(-6).map((h, i) => `<li style="--n:${i}">Simulacro ${hs.length - Math.min(6, hs.length) + i + 1}: <b>${h.puntaje} de ${h.total}</b></li>`).join('')}</ol>` },
      { c: 'molesta', rx: 'molesta', x: s.molesta, ms: 3000 }, { c: 'escapa', rx: 'escapa', x: s.escapa, ms: 3400 },
      { c: 'rendida', rx: 'rendida', x: s.rendida, ms: 3600, extra: '<p class="fi-sello"><b>APTO</b> PARA EL EXAMEN</p>' },
      { c: 'corona', rx: 'orgullo', x: s.corona, ms: 4200, extra: `<div class="fi-pagoda">${pagoda(k.pisos().map((p) => ({ ...p, hechas: p.total })), true)}</div><div class="fi-rama">${rama(1, 'Rama florecida')}</div>${petalos()}${petalos()}` },
      ...g.lineas.map((x) => ({ c: 'despide', rx: 'despide', x, extra: torii })),
      { c: 'aleja', espalda: true, x: g.susurro, ms: 4600, extra: torii },
    ];
  }
  return [{ c: 'aplaude', rx: 'aplaude', x: s.aplaude, ms: 3400 }, { c: 'mira', rx: 'decepcion', x: s.mira, ms: 2800 }, ...g.lineas.map((x) => ({ c: 'ofrece', rx: 'ofrece', x }))];
}
let cerrarEscena = () => {};
export const salir = () => cerrarEscena();
function representar(t, g) {
  cerrarEscena();
  const ps = escenas(t, g), d = document.createElement('dialog');
  let i = -1, reloj, prev = '';
  d.className = `final final-${t}`;
  d.setAttribute('aria-label', 'Gran final');
  d.innerHTML = '<div class="fi-escena"></div><p class="fi-texto" aria-live="polite"></p><div class="fi-botones"><button class="btn suave" data-saltar>Saltar</button><button class="btn" data-seguir>Continuar</button></div>';
  const fin = () => { clearTimeout(reloj); cerrarEscena = () => {}; if (d.open) d.close(); d.remove(); $('#principal').focus({ preventScroll: true }); };
  const seguir = () => {
    clearTimeout(reloj);
    const p = ps[++i];
    if (!p) return fin();
    const clave = p.c + p.rx;
    if (clave !== prev) $('.fi-escena', d).innerHTML = `${p.extra || ''}<div class="fi-tortuga">${p.espalda ? deEspaldas() : dibujar(p.rx, { intenso: E.ajustes.intensidad === 3 })}</div>`;
    prev = clave;
    d.dataset.escena = p.c;
    const tx = $('.fi-texto', d); tx.textContent = p.x; tx.style.animation = 'none'; void tx.offsetWidth; tx.style.animation = '';
    if (i === ps.length - 1) { $('[data-seguir]', d).textContent = t === 'A' ? 'Ver el recorrido' : 'Ver lo que falta'; $('[data-saltar]', d).hidden = true; }
    reloj = setTimeout(seguir, p.ms || 2200 + p.x.length * 55);
  };
  d.addEventListener('close', fin);
  $('[data-saltar]', d).onclick = fin; $('[data-seguir]', d).onclick = seguir;
  document.body.append(d); d.showModal(); $('[data-seguir]', d).focus();
  cerrarEscena = fin;
  seguir();
}

// ---------- Página del final ----------
const duracion = (ms) => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };
function vistaRecorrido() {
  const r = M.recorrido(ronda(), E.historial, E.mem), { esc } = k, cap = (c) => esc(k.est.capitulos.find((x) => x.id === c).nombre);
  const fila = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`, p = r.fallada && k.porId[r.fallada.id];
  return `<section><h2>Tu recorrido</h2><dl class="recorrido">${fila('Preguntas respondidas', `<b>${r.respondidas.toLocaleString('es-CO')}</b> entre simulacros y práctica`)}
${fila('Primer y último puntaje', `<b>${r.primero.puntaje}</b> y <b>${r.ultimo.puntaje}</b> de ${r.ultimo.total}`)}
${fila('Tema que más mejoró', r.mejora ? `<b>${cap(r.mejora.cap)}</b>, de ${r.mejora.de} % a ${r.mejora.a} %` : 'Ninguno subió entre la primera y la segunda mitad')}
${fila('Pregunta más fallada', p && r.fallada.veces > 1 ? `<b>${p.id}</b>, ${k.plural(r.fallada.veces, 'vez', 'veces')}. ${esc(k.resumen(p.enunciado))}` : r.fallada ? 'Ninguna más de una vez' : 'Ninguna')}
${fila('Tiempo total en simulacros', `<b>${duracion(r.tiempo)}</b>`)}</dl></section>`;
}
function vistaPendientes() {
  const p = M.pendientes(deRonda()), { esc } = k;
  return `<section class="pendientes"><h2>Lo que falta</h2><p>${p.faltanBuenos ? `Simulacros distintos de 80 % o más: llevas <b>${p.buenos} de 3</b>.` : 'Ya tienes tres simulacros de 80 % o más. Falta subir estos capítulos.'}</p>
${p.temas.length ? `<ol class="reforzar">${p.temas.map((t) => `<li><div><b>${esc(k.est.capitulos[t.cap - 1].nombre)}</b><span>Vas en ${t.va} %. ${t.falta === 1 ? 'Falta 1 punto' : `Faltan ${t.falta} puntos`} para llegar a ${t.meta} %.</span><div class="barra mal falta" style="--m:${t.meta}%"><i style="width:${t.va}%"></i></div></div><button class="btn chico" data-ir="practicar-cap:${t.cap}">Practicar</button></li>`).join('')}</ol><p class="nota">${p.faltanBuenos ? 'Porcentajes de tus tres últimos simulacros.' : 'Porcentajes de los simulacros que ya cumplen 80 %.'}</p>` : '<p>Tus capítulos van bien. Solo falta repetir el resultado en otro simulacro.</p>'}
<p class="acciones"><a class="btn" href="#simulacro">Hacer otro simulacro</a></p></section>`;
}
const DIA_EXAMEN = ['Documento de identidad vigente, con el mismo nombre de la inscripción.', 'Requisitos del proveedor del examen: hora de llegada, qué se puede llevar y qué no.', 'Si es virtual: conexión, cámara, equipo y un lugar sin interrupciones, probados antes.', 'Dormir bien. Una noche en vela no suma puntos.', 'Leer cada enunciado completo, hasta la última palabra.'];
function vistaExamen() {
  const x = ronda().examen, serio = E.ajustes.serio;
  if (!x) return '<p class="acciones"><button class="btn suave" data-ir="ya-presente">Ya lo presenté</button></p>';
  if (x.paso) return `${serio ? `<p>${textos.examen.paso.serio}</p>` : k.globo(textos.examen.paso.tono, 'orgullo')}<p class="acciones"><button class="btn suave" data-ir="ya-presente">Cambiar respuesta</button></p>`;
  const r = M.armarRepaso(k.banco, E.mem, k.est);
  return `${serio ? '' : `<div class="tortuga animo">${dibujar('ofrece')}</div>`}<p>${textos.examen.no.join('</p><p>')}</p>${r.temas.length ? `<ul class="lista">${r.temas.map((oa) => `<li>${k.esc(k.est.objetivos[oa])}</li>`).join('')}</ul>` : ''}<p class="acciones"><button class="btn" data-ir="repaso-examen">Empezar repaso de ${r.ids.length} preguntas</button><button class="btn suave" data-ir="ya-presente">Cambiar respuesta</button></p>`;
}
export function pagina() {
  const t = tipo(), r = ronda();
  if (!t) { k.ir('inicio'); return k.avisar(`El gran final aparece al completar ${contar(meta)}.`); }
  const nuevo = porVer() === t, g = guion(t, r.version || 0), serio = E.ajustes.serio;
  r.visto = t; k.persistir();
  k.cabecera();
  $('#principal').innerHTML = `<div class="hoja ancha gran-final"><h1>${t === 'A' ? 'Ya puedes presentarlo' : `Completaste ${contar(cuantos(t))}`}</h1>
<div class="fi-resumen">${serio ? '' : `<div class="fi-foto">${dibujar(t === 'A' ? 'despide' : 'ofrece')}${t === 'A' ? '<p class="fi-sello"><b>APTO</b> PARA EL EXAMEN</p>' : ''}</div>`}<div class="fi-dicho">${g.lineas.map((l) => `<p>${k.esc(l)}</p>`).join('')}${g.susurro ? `<p class="susurro">${k.esc(g.susurro)}</p>` : ''}</div></div>
${t === 'A' ? `<section class="listo"><h2>Tu constancia</h2><p>Cumpliste el criterio el ${H.fechaLarga(r.logro.fecha)}. Descárgala con tu nombre, en PDF o como imagen.</p><p class="acciones"><a class="btn" href="#constancia/${E.rondas.length - 1}">Crear mi constancia</a></p></section>` : vistaPendientes()}
${vistaRecorrido()}
<section><h2>Para el día del examen</h2><ul class="lista">${DIA_EXAMEN.map((x) => `<li>${x}</li>`).join('')}</ul><p>Confirma los requisitos con quien te aplica el examen. Pueden cambiar y aquí no se actualizan.</p></section>
<section id="ya"><h2>¿Ya presentaste el examen?</h2>${vistaExamen()}</section>
<p class="acciones"><button class="btn suave" data-ir="final-otra">Ver otra vez</button><button class="btn suave" data-ir="debil">Repasar lo débil</button><button class="btn suave" data-ir="ronda">Empezar otra ronda</button></p>
<dialog id="dlg-ronda"><h2>¿Empezar otra ronda?</h2><p>La cuenta de simulacros y el criterio vuelven a empezar. Tu historial, tus errores y tus constancias se conservan.</p><p class="acciones"><button class="btn" data-ir="ronda-si">Empezar otra ronda</button><button class="btn suave" data-ir="cerrar">Seguir en esta</button></p></dialog>
<dialog id="dlg-ya"><h2>¿Pasaste el examen?</h2><p class="acciones"><button class="btn" data-ir="presente:si">Sí, lo pasé</button><button class="btn" data-ir="presente:no">Esta vez no</button><button class="btn suave" data-ir="cerrar">Cancelar</button></p></dialog></div>`;
  if (nuevo && !serio && !k.quieto()) representar(t, g);
}
const practicar = (ps, titulo) => k.iniciarSesion('practica', ps, titulo);
export const acciones = {
  'final-otra': () => {
    const r = ronda(); r.version = (r.version || 0) + 1; pagina(); scrollTo(0, 0);
    if (!E.ajustes.serio && !k.quieto()) representar(tipo(), guion(tipo(), r.version));
  },
  debil: () => {
    const deb = M.temasDebiles(k.banco, E.mem);
    if (!deb.length) { k.avisar('No tienes temas débiles registrados. Elige qué practicar.'); return k.ir('practica'); }
    practicar(k.ordenar(k.banco.filter((p) => deb.includes(p.oa))).slice(0, 15), 'Temas débiles');
  },
  'practicar-cap': (c) => {
    const peso = (p) => { const m = E.mem[p.id]; return m && !m.ultOk ? 0 : m ? 2 : 1; };
    practicar(M.barajar(k.banco.filter((p) => p.cap === +c)).sort((a, b) => peso(a) - peso(b)).slice(0, 10), k.est.capitulos[c - 1].nombre);
  },
  ronda: () => $('#dlg-ronda').showModal(),
  'ronda-si': () => { E.rondas.push({ desde: E.historial.length }); k.persistir(); k.ir('inicio'); k.avisar('Nueva ronda. La cuenta va en cero.'); },
  'ya-presente': () => $('#dlg-ya').showModal(),
  presente: (v) => { $('#dlg-ya').close(); ronda().examen = { paso: v === 'si', fecha: Date.now() }; k.persistir(); $('#ya').innerHTML = `<h2 tabindex="-1">${v === 'si' ? 'Lo pasaste' : 'Vamos por el siguiente intento'}</h2>${vistaExamen()}`; $('#ya h2').focus({ preventScroll: true }); $('#ya').scrollIntoView({ block: 'center' }); },
  'repaso-examen': () => practicar(M.armarRepaso(k.banco, E.mem, k.est).ids.map((id) => k.porId[id]), 'Repaso para el siguiente intento'),
  'hoja-pdf': () => descargar('pdf'), 'hoja-img': () => descargar('png'),
};

// ---------- Hojas: vista previa, imagen y PDF ----------
async function cargarLetras() {
  if (letras) return letras;
  const pedir = async (f) => { const r = await fetch(`fuentes/pdf/${f}`); if (!r.ok) throw new Error(f); return r; };
  const met = await (await pedir('metricas.json')).json();
  await Promise.all(Object.keys(met).map(async (n) => {
    const b = await (await pedir(`${n}.ttf`)).arrayBuffer();
    met[n].datos = new Uint8Array(b);
    const f = new FontFace(`hoja-${n}`, b.slice(0)); await f.load(); document.fonts.add(f);
  }));
  return (letras = met);
}
let foto;
async function cargarFoto() {
  if (foto) return foto;
  const F = H.FRANJA, e = 4, w = F.w * e, h = F.h * e, lado = F.lado * e, im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(comoImagen('rendida', lado))}`;
  await new Promise((ok, mal) => { im.onload = ok; im.onerror = () => mal(new Error('imagen')); });
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = F.color; x.fillRect(0, 0, w, h); x.drawImage(im, F.x * e, F.y * e, lado, (lado * 256) / 260);
  return (foto = { w, h, lienzo: c, jpeg: Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.93).split(',')[1]), (s) => s.charCodeAt(0)) });
}
function pintar(cv, hoja, imgs, escala = 3) {
  cv.width = hoja.w * escala; cv.height = hoja.h * escala;
  const x = cv.getContext('2d');
  if ('fontKerning' in x) x.fontKerning = 'none';
  for (const o of hoja.ops) {
    x.save(); x.scale(escala, escala);
    if (o.giro) { x.translate(o.giro.x, o.giro.y); x.rotate((o.giro.a * Math.PI) / 180); }
    if (o.relleno) x.fillStyle = o.relleno;
    if (o.borde) { x.strokeStyle = o.borde; x.lineWidth = o.grosor || 1; x.lineCap = x.lineJoin = 'round'; }
    x.beginPath();
    if (o.t === 'rect') x.rect(o.x, o.y, o.w, o.h); else if (o.t === 'circulo') x.arc(o.x, o.y, o.r, 0, 7); else if (o.t === 'linea') o.p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    if (o.t === 'texto') { x.scale(1 / escala, 1 / escala); x.font = `${o.tam * escala}px hoja-${o.f}`; x.fillText(o.s, o.x * escala, o.y * escala); } else if (o.t === 'imagen') x.drawImage(imgs[o.n].lienzo, o.x, o.y, o.w, o.h); else { if (o.relleno) x.fill(); if (o.borde) x.stroke(); }
    x.restore();
  }
}
let actual = null;
function bajar(blob, nombre) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function descargar(ext) {
  const a = actual;
  if (!a?.hoja) { const n = $('#nombre'); if (n) { n.focus(); k.avisar('Escribe tu nombre para crear la constancia.'); } return; }
  try {
    if (ext === 'pdf') bajar(new Blob([crearPDF(a.hoja, letras, a.imgs, { titulo: a.titulo })], { type: 'application/pdf' }), a.archivo('pdf'));
    else bajar(await new Promise((ok, mal) => $('#hoja').toBlob((b) => (b ? ok(b) : mal(new Error('imagen'))), 'image/png')), a.archivo('png'));
    k.avisar(`Descarga iniciada: ${a.archivo(ext)}`);
  } catch { k.avisar('No se pudo crear el archivo en este navegador.'); }
}
const botones = (d) => `<p class="acciones"><button class="btn" data-ir="hoja-pdf" ${d ? 'disabled' : ''}>Descargar PDF</button><button class="btn suave" data-ir="hoja-img" ${d ? 'disabled' : ''}>Guardar imagen</button></p>`;
const fallo = () => { $('#estado-hoja').textContent = 'No se pudo preparar la vista previa. Revisa la conexión y recarga la página.'; };

export async function paginaConstancia(n) {
  const i = n === undefined ? logros().at(-1)?.ronda : +n, r = E.rondas[i];
  if (!r?.logro) { k.ir('inicio'); return k.avisar('La constancia se habilita al cumplir el criterio y completar los simulacros.'); }
  k.cabecera(); actual = null;
  $('#principal').innerHTML = `<div class="hoja ancha"><h1>Constancia</h1><form id="f-nombre"><label for="nombre">Tu nombre, como quieres que aparezca</label><input id="nombre" maxlength="80" autocomplete="name" value="${k.esc(E.nombre)}"><p class="nota" id="estado-hoja" role="status">Revisa la vista previa. Puedes corregir el nombre cuando quieras.</p></form>
<canvas id="hoja" class="papel" role="img" aria-label="Vista previa de la constancia"></canvas>${botones(true)}
<p class="nota">Se crea en tu dispositivo y no se envía a ningún lado. El código distingue tu constancia de otras; no se puede verificar en línea.</p><p><a href="${tipo() === 'A' && i === E.rondas.length - 1 ? '#final' : '#historial'}">Volver</a></p></div>`;
  const ruta = location.hash, cv = $('#hoja');
  let imgs;
  try { await cargarLetras(); imgs = { regresion: await cargarFoto() }; } catch { return location.hash === ruta && fallo(); }
  if (location.hash !== ruta || !cv.isConnected) return;
  const medir = H.medidor(letras), sims = M.completos(E.historial.slice(r.desde, r.logro.hasta));
  const ver = () => {
    const { t, faltan } = H.imprimible($('#nombre').value, letras.titulo.m);
    const hoja = H.constancia({ nombre: t || 'Tu nombre', fecha: r.logro.fecha, codigo: r.logro.codigo, simulacros: sims, cuantos: contar(sims.length) }, medir);
    pintar(cv, hoja, imgs);
    cv.setAttribute('aria-label', `Vista previa: ${hoja.ops.filter((o) => o.s).map((o) => o.s).join('. ')}`);
    actual = t ? { hoja, imgs, titulo: `Constancia de práctica: ${t}`, archivo: (e) => H.nombreConstancia(r.logro.fecha, e) } : null;
    for (const b of document.querySelectorAll('[data-ir^=hoja-]')) b.disabled = !t;
    $('#estado-hoja').textContent = faltan ? `Estos caracteres no se pueden imprimir y se ajustaron: ${[...new Set(faltan)].join(' ')}` : t ? 'Revisa la vista previa. Puedes corregir el nombre cuando quieras.' : 'Escribe tu nombre para habilitar la descarga.';
  };
  $('#nombre').addEventListener('input', () => { E.nombre = $('#nombre').value.trim(); k.persistir(); ver(); });
  ver();
  if (!E.nombre) $('#nombre').focus({ preventScroll: true });
}

export async function paginaReporte(n) {
  const r = E.historial[n - 1];
  if (!r) return k.ir('historial');
  k.cabecera(); actual = null;
  $('#principal').innerHTML = `<div class="hoja ancha"><h1>Reporte del simulacro ${n}</h1><p class="nota" id="estado-hoja" role="status">Sin comentarios de Regresión, para que puedas compartirlo.</p>${botones(true)}<canvas id="hoja" class="papel vertical" role="img" aria-label="Vista previa del reporte"></canvas><p class="nota">Se crea en tu dispositivo y no se envía a ningún lado.</p><p><a href="#resultado/${n}">Volver al resultado</a></p></div>`;
  const ruta = location.hash, cv = $('#hoja');
  try { await cargarLetras(); } catch { return location.hash === ruta && fallo(); }
  if (location.hash !== ruta || !cv.isConnected) return;
  const evolucion = E.historial.slice(0, n).map((h, i) => ({ n: i + 1, porcentaje: h.porcentaje })).slice(-12);
  const hoja = H.reporte({ r, n, est: k.est, reforzar: (r.reforzar || []).filter((oa) => k.est.objetivos[oa]).slice(0, 3).map((oa) => ({ oa, nombre: k.est.objetivos[oa] })), evolucion }, H.medidor(letras));
  pintar(cv, hoja, {});
  cv.setAttribute('aria-label', `Vista previa: ${hoja.ops.filter((o) => o.s).map((o) => o.s).join('. ')}`);
  actual = { hoja, imgs: {}, titulo: `Reporte de resultados: simulacro ${n}`, archivo: (e) => H.nombreReporte(r.fecha, e) };
  for (const b of document.querySelectorAll('[data-ir^=hoja-]')) b.disabled = false;
}
