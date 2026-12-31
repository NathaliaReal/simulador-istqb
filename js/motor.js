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
