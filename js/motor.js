// Reglas del simulador. Lógica pura: no toca el DOM ni el almacenamiento,
// así que se prueba igual en Node que en el navegador.

export const DIA = 86400000;
export const INTERVALOS = [0, 1 * DIA, 3 * DIA]; // espera tras 0, 1 y 2 aciertos seguidos
export const META_LISTO = { simulacros: 3, porcentaje: 80, capitulo: 65, maxCompartidas: 10 };

export function barajar(lista, azar = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Regla oficial: 1 punto si la selección es exactamente la correcta. No hay puntaje parcial.
export function esCorrecta(pregunta, seleccion = []) {
  const s = new Set(seleccion);
  return s.size === pregunta.respuesta.length && pregunta.respuesta.every((r) => s.has(r));
}

// Arma un simulacro según los grupos de la tabla oficial. `usos` cuenta cuántas
// veces salió cada pregunta en simulacros previos: siempre salen primero las menos usadas.
export function armarSimulacro(banco, estructura, usos = {}, azar = Math.random) {
  const elegidas = [];
  for (const g of estructura.grupos) {
    const libres = barajar(banco.filter((p) => p.k === g.k && g.oas.includes(p.oa)), azar)
      .sort((a, b) => (usos[a.id] || 0) - (usos[b.id] || 0));
    if (libres.length < g.n) throw new Error(`Faltan preguntas ${g.k} para ${g.oas.join(', ')}`);
    const vistos = new Set();
    for (let i = 0; i < g.n; i++) {
      const min = usos[libres[0].id] || 0;
      let j = libres.findIndex((p) => (usos[p.id] || 0) === min && !vistos.has(p.oa));
      if (j < 0) j = 0;
      const [p] = libres.splice(j, 1);
      vistos.add(p.oa);
      elegidas.push(p);
    }
  }
  return estructura.capitulos.flatMap((c) => barajar(elegidas.filter((p) => p.cap === c.id), azar)).map((p) => p.id);
}

export function contarUsos(historial) {
  const usos = {};
  for (const h of historial) for (const id of h.ids) usos[id] = (usos[id] || 0) + 1;
  return usos;
}

// El cronómetro se calcula contra una hora de cierre absoluta: cerrar la pestaña no lo detiene.
export function crearExamen(ids, minutos, ahora = Date.now()) {
  return { ids, minutos, inicio: ahora, fin: ahora + minutos * 60000, i: 0, resp: {}, marcadas: {}, adivinadas: {}, cambios: {} };
}
export const restante = (ex, ahora = Date.now()) => Math.max(0, ex.fin - ahora);
export const vencido = (ex, ahora = Date.now()) => ahora >= ex.fin;
export function reloj(ms) {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const sumar = (mapa, clave, ok) => {
  const m = (mapa[clave] ||= { ok: 0, total: 0 });
  m.total++;
  if (ok) m.ok++;
};
export const pct = (m) => (m && m.total ? Math.round((m.ok / m.total) * 100) : 0);

export function calificar(ex, porId, estructura, ahora = Date.now()) {
  const r = { fecha: Math.min(ahora, ex.fin), minutos: ex.minutos, ids: ex.ids, resp: ex.resp, adivinadas: ex.adivinadas, cambios: ex.cambios,
    usado: Math.min(ahora, ex.fin) - ex.inicio, puntaje: 0, total: ex.ids.length, cap: {}, k: {}, oa: {}, falladas: [] };
  for (const id of ex.ids) {
    const p = porId[id];
    const ok = esCorrecta(p, ex.resp[id]);
    if (ok) r.puntaje++; else r.falladas.push(id);
    sumar(r.cap, p.cap, ok); sumar(r.k, p.k, ok); sumar(r.oa, p.oa, ok);
  }
  r.porcentaje = (r.puntaje / r.total) * 100;
  r.aprobado = r.puntaje >= estructura.aprobacion;
  r.reforzar = porReforzar(r, porId);
  return r;
}

// Tres temas por reforzar: primero lo fallado; una adivinada pesa la mitad de un fallo.
export function porReforzar(r, porId, cuantos = 3) {
  const peso = {};
  for (const id of r.ids) {
    const { oa, cap } = porId[id];
    const ok = esCorrecta(porId[id], r.resp[id]);
    const v = ok ? (r.adivinadas[id] ? 0.5 : 0) : 1;
    if (v) peso[oa] = (peso[oa] || 0) + v + (1 - pct(r.cap[cap]) / 100) / 10;
  }
  return Object.entries(peso).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, cuantos).map(([oa]) => oa);
}

// ---------- Memoria por pregunta ----------
export function registrar(mem, id, { ok, adivinada = false, ahora = Date.now(), cuenta = true }) {
  const m = (mem[id] ||= { v: 0, ok: 0, mal: 0 });
  m.v++;
  m.ult = ahora;
  m.ultOk = ok && !adivinada;
  if (ok) m.ok++; else m.mal++;
  if (!ok) { m.pend = true; m.racha = 0; m.prox = ahora; }
  else if (m.pend && !adivinada && cuenta && ahora >= m.prox) {
    m.racha++;
    if (m.racha >= 3) { m.pend = false; m.graduada = true; }
    else m.prox = ahora + INTERVALOS[m.racha];
  }
  return m;
}
export function erroresPendientes(mem, ahora = Date.now()) {
  const todos = Object.entries(mem).filter(([, m]) => m.pend).sort((a, b) => a[1].prox - b[1].prox);
  return { hoy: todos.filter(([, m]) => m.prox <= ahora).map(([id]) => id), despues: todos.filter(([, m]) => m.prox > ahora).map(([id, m]) => ({ id, prox: m.prox })) };
}

// Un tema queda dominado con dos preguntas distintas bien (sin adivinar) y ninguna fallada en su último intento.
export function temaDominado(oa, banco, mem) {
  const vistas = banco.filter((p) => p.oa === oa).map((p) => mem[p.id]).filter(Boolean);
  const necesarias = Math.min(2, banco.filter((p) => p.oa === oa).length);
  return necesarias > 0 && vistas.filter((m) => m.ultOk).length >= necesarias && vistas.every((m) => m.ultOk);
}

export function temasDebiles(banco, mem, cuantos = 5) {
  const t = {};
  for (const p of banco) {
    const m = mem[p.id];
    if (m) { const x = (t[p.oa] ||= { bien: 0, total: 0 }); x.total++; if (m.ultOk) x.bien++; }
  }
  return Object.entries(t).filter(([, x]) => x.bien < x.total).sort((a, b) => a[1].bien / a[1].total - b[1].bien / b[1].total || b[1].total - a[1].total).slice(0, cuantos).map(([oa]) => oa);
}

// ---------- ¿Ya puedes presentarlo? ----------
const distintos = (a, b) => { const s = new Set(a.ids); return b.ids.filter((id) => s.has(id)).length <= META_LISTO.maxCompartidas; };
export function listo(historial) {
  const buenos = [];
  for (const h of [...historial].reverse()) {
    if (h.porcentaje >= META_LISTO.porcentaje && buenos.every((b) => distintos(b, h))) buenos.push(h);
  }
  const base = buenos.length ? buenos.slice(0, META_LISTO.simulacros) : historial.slice(-META_LISTO.simulacros);
  const cap = {};
  for (const h of base) for (const [c, m] of Object.entries(h.cap)) { const x = (cap[c] ||= { ok: 0, total: 0 }); x.ok += m.ok; x.total += m.total; }
  const flojos = Object.entries(cap).filter(([, m]) => (m.ok / m.total) * 100 < META_LISTO.capitulo).map(([c]) => +c);
  const n = Math.min(buenos.length, META_LISTO.simulacros);
  return { si: n >= META_LISTO.simulacros && !flojos.length, buenos: n, flojos, cap };
}

// ---------- Gran final ----------
export const MAX_FINAL = 6;
// Simulacros que permite el banco sin repetir ninguna pregunta, hasta seis.
export const simulacrosSinRepetir = (banco, estructura) => Math.max(1, Math.min(MAX_FINAL,
  ...estructura.grupos.map((g) => Math.floor(banco.filter((p) => p.k === g.k && g.oas.includes(p.oa)).length / g.n))));
const respondidas = (h) => h.ids.filter((id) => (h.resp[id] || []).length).length;
// Un simulacro entregado casi vacío no cuenta como completo.
export const completos = (historial) => historial.filter((h) => respondidas(h) >= h.ids.length / 2);

// Fecha del simulacro en que empezó a cumplirse el criterio sin volver a perderse.
export function fechaCriterio(historial) {
  let i = historial.length;
  if (!listo(historial).si) return null;
  while (i > 1 && listo(historial.slice(0, i - 1)).si) i--;
  return historial[i - 1].fecha;
}
// Sella el logro la primera vez que la ronda cumple todo. Una vez sellado no cambia.
export function revisarRonda(ronda, historial, meta, codigo) {
  const h = historial.slice(ronda.desde);
  if (!ronda.logro && completos(h).length >= meta && listo(h).si) ronda.logro = { fecha: fechaCriterio(h), hasta: historial.length, codigo: codigo() };
  return ronda;
}
export const tipoFinal = (ronda, historial, meta) => (ronda.logro ? 'A' : completos(historial.slice(ronda.desde)).length >= meta ? 'B' : null);
// El Final B se muestra solo una vez por ronda; el A, cuando se logra, aunque ya se haya visto el B.
export const finalPorVer = (ronda, historial, meta) => { const t = tipoFinal(ronda, historial, meta); return t && t !== ronda.visto && ronda.visto !== 'A' ? t : null; };

const sumarCaps = (hs) => { const c = {}; for (const h of hs) for (const [k, m] of Object.entries(h.cap)) { const x = (c[k] ||= { ok: 0, total: 0 }); x.ok += m.ok; x.total += m.total; } return c; };
// Lo que falta para cumplir el criterio: capítulos bajo 65 % y, si faltan simulacros de 80 %, los que quedan bajo 80 %.
export function pendientes(historial) {
  const l = listo(historial), faltanBuenos = META_LISTO.simulacros - l.buenos;
  const cap = faltanBuenos ? sumarCaps(completos(historial).slice(-META_LISTO.simulacros)) : l.cap;
  const meta = faltanBuenos ? META_LISTO.porcentaje : META_LISTO.capitulo;
  const temas = Object.entries(cap).map(([c, m]) => ({ cap: +c, va: Math.floor((m.ok / m.total) * 100), meta }))
    .filter((t) => t.va < t.meta).map((t) => ({ ...t, falta: t.meta - t.va })).sort((a, b) => b.falta - a.falta || a.cap - b.cap);
  return { buenos: l.buenos, faltanBuenos, temas };
}
export function recorrido(ronda, historial, mem) {
  const h = completos(historial.slice(ronda.desde)), mitad = Math.floor(h.length / 2);
  const vacias = historial.reduce((s, x) => s + x.ids.length - respondidas(x), 0);
  let mejora = null;
  if (mitad) {
    const a = sumarCaps(h.slice(0, mitad)), b = sumarCaps(h.slice(-mitad));
    for (const c of Object.keys(b)) { const d = pct(b[c]) - pct(a[c]); if (d > 0 && d > (mejora?.sube || 0)) mejora = { cap: +c, de: pct(a[c]), a: pct(b[c]), sube: d }; }
  }
  const peor = Object.entries(mem).filter(([, m]) => m.mal > 0).sort((a, b) => b[1].mal - a[1].mal || b[1].ult - a[1].ult)[0];
  return { respondidas: Math.max(0, Object.values(mem).reduce((s, m) => s + m.v, 0) - vacias), primero: h[0], ultimo: h[h.length - 1], mejora,
    fallada: peor && { id: peor[0], veces: peor[1].mal }, tiempo: h.reduce((s, x) => s + x.usado, 0), simulacros: h.length };
}
// Repaso después de un examen que no salió: primero temas débiles, luego los capítulos con más peso.
export function armarRepaso(banco, mem, estructura, cuantas = 20) {
  const deb = temasDebiles(banco, mem), n = (p) => estructura.capitulos.find((c) => c.id === p.cap)?.preguntas || 0;
  const orden = (p) => (deb.includes(p.oa) ? 0 : 10) + (mem[p.id]?.ultOk ? 5 : 0) - n(p) / 100;
  return { temas: deb, ids: barajar(banco).sort((a, b) => orden(a) - orden(b)).slice(0, cuantas).map((p) => p.id) };
}
