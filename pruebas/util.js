import fs from 'node:fs';
const leer = (r) => JSON.parse(fs.readFileSync(new URL(`../datos/${r}`, import.meta.url)));
export const estructura = leer('estructura.json');
export const mensajes = leer('mensajes.json');
export const glosario = leer('glosario.json');
export const banco = [1, 2, 3, 4, 5, 6].flatMap((c) => leer(`preguntas/cap${c}.json`));
export const porId = Object.fromEntries(banco.map((p) => [p.id, p]));

// Avance de ejemplo: un simulacro entregado por cada puntaje de la lista, con fechas separadas por dos días.
import { armarSimulacro, contarUsos, crearExamen, calificar, registrar } from '../js/motor.js';
export function avance(puntajes, { inicio = Date.parse('2026-12-10T15:40:00-05:00'), vacios = 0, soloCap = 0, ajustes = {}, rondas = [{ desde: 0 }] } = {}) {
  const historial = [], mem = {};
  puntajes.forEach((n, i) => {
    const t = inicio + i * 2 * 86400000, ids = armarSimulacro(banco, estructura, contarUsos(historial)), ex = crearExamen(ids, 60, t);
    let malas = 40 - n;
    const orden = soloCap ? [...ids].sort((a, b) => (porId[b].cap === soloCap) - (porId[a].cap === soloCap)) : ids.map((id, j) => ids[(j * 7 + i) % 40]);
    for (const id of orden) {
      const p = porId[id], otras = Object.keys(p.opciones).filter((o) => !p.respuesta.includes(o));
      ex.resp[id] = malas > 0 ? (malas <= vacios ? [] : otras.slice(0, p.respuesta.length)) : p.respuesta;
      malas--;
    }
    const r = calificar(ex, porId, estructura, t + 2900000 + i * 61000);
    for (const id of ids) registrar(mem, id, { ok: !r.falladas.includes(id), ahora: r.fecha });
    historial.push(r);
  });
  return { v: 1, ajustes: { intensidad: 2, ...ajustes }, mem, historial, rondas };
}
