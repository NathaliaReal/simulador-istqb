// Elige el comentario de Regresión. Va de lo más específico a lo más general y no
// repite un mensaje hasta agotar los de su grupo.
import { E } from './almacen.js';

let M = {};
export const ponerMensajes = (m) => { M = m; };
const niveles = { 1: [1], 2: [2], 3: [3, 2] };

const cabe = (m, ctx) => niveles[E.ajustes.intensidad].includes(m.i) && (!m.n || m.n === ctx.racha);

export function decir(grupos, ctx = {}, azar = Math.random) {
  if (E.ajustes.serio) return null;
  const con = [].concat(grupos).filter((g) => M[g]?.mensajes.some((m) => cabe(m, ctx)));
  if (!con.length) return null;
  const libres = (g) => M[g].mensajes.filter((m) => cabe(m, ctx) && !(E.usados[g] || []).includes(m.t));
  let g = con.find((x) => libres(x).length);
  if (!g) { // todos agotados: se reinicia el más específico
    g = con[0];
    const deAhora = M[g].mensajes.filter((m) => cabe(m, ctx)).map((m) => m.t);
    E.usados[g] = (E.usados[g] || []).filter((t) => !deAhora.includes(t));
  }
  const op = libres(g);
  const m = op[Math.floor(azar() * op.length)];
  (E.usados[g] ||= []).push(m.t);
  return m.t.replace(/\{(\w+)\}/g, (_, k) => ctx[k] ?? '');
}

const TEMAS = { conceptos: 'fallo.conceptos', verval: 'fallo.verval', confreg: 'fallo.confreg', riesgo: 'fallo.riesgo', sevpri: 'fallo.sevpri' };
const TECNICAS = { 'FL-4.2.1': 'fallo.particion', 'FL-4.2.2': 'fallo.limite', 'FL-4.2.3': 'fallo.decision', 'FL-4.2.4': 'fallo.estados', 'FL-5.1.4': 'fallo.estimacion', 'FL-5.1.5': 'fallo.prioridad', 'FL-5.5.1': 'fallo.reporte' };

// Lista de situaciones de una respuesta, de la más a la menos específica.
export function situaciones(p, { ok, seg, cambio, repetida, adivinada, racha, pendiente, graduada }) {
  if (ok) {
    return [adivinada && 'acierto.adivinada', graduada && 'acierto.graduada', [5, 10, 15].includes(racha) && 'racha', pendiente && 'acierto.recuperada',
      p.dificultad === 3 && 'acierto.dificil', p.dificultad === 1 && 'acierto.facil', 'acierto.generico'].filter(Boolean);
  }
  return [repetida && 'fallo.repetida', cambio && 'fallo.cambio', seg <= 4 && 'fallo.rapido', TEMAS[p.trampa], TECNICAS[p.oa],
    p.respuesta.length > 1 && 'fallo.dos', p.dificultad === 1 && 'fallo.facil', p.diario && 'fallo.diario', p.dificultad === 3 && 'fallo.dificil',
    `fallo.cap${p.cap}`, 'fallo.generico'].filter(Boolean);
}
