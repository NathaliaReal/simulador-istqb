import test from 'node:test';
import assert from 'node:assert/strict';
import { E } from '../js/almacen.js';
import { decir, ponerMensajes, situaciones } from '../js/tono.js';
import { mensajes } from './util.js';
ponerMensajes(mensajes);
const todos = Object.values(mensajes).flatMap((g) => g.mensajes);

test('hay 150 mensajes o más, 80 o más para respuestas incorrectas, sin duplicados', () => {
  const fallo = Object.entries(mensajes).filter(([g]) => g.startsWith('fallo.')).flatMap(([, g]) => g.mensajes);
  assert.ok(todos.length >= 150); assert.ok(fallo.length >= 80);
  assert.equal(new Set(todos.map((m) => m.t)).size, todos.length);
  for (const m of todos) assert.ok([1, 2, 3].includes(m.i) && m.t.length > 8 && m.t.length < 170, m.t);
});
test('no repite un mensaje hasta agotar los de su grupo', () => {
  E.usados = {}; E.ajustes.intensidad = 2;
  const n = mensajes['fallo.generico'].mensajes.filter((m) => m.i === 2).length;
  const v = Array.from({ length: n }, () => decir('fallo.generico'));
  assert.equal(new Set(v).size, n);
  assert.ok(v.includes(decir('fallo.generico')));
});
test('la intensidad filtra y el modo serio calla', () => {
  for (const [i, ok] of [[1, [1]], [2, [2]], [3, [2, 3]]]) {
    E.usados = {}; E.ajustes.intensidad = i;
    for (let k = 0; k < 60; k++) { const t = decir(['fallo.facil', 'fallo.generico']); assert.ok(ok.includes(todos.find((m) => m.t === t).i)); }
  }
  E.ajustes.serio = true; assert.equal(decir('menu'), null); E.ajustes.serio = false;
});
test('todas las situaciones existen y cada una tiene mensaje en las tres intensidades', () => {
  const p = { cap: 4, oa: 'FL-4.2.2', dificultad: 1, respuesta: ['a'], diario: true, trampa: 'conceptos' };
  for (const g of [...situaciones(p, { ok: false, repetida: true, cambio: true, seg: 2 }), ...situaciones(p, { ok: true, adivinada: true, racha: 5, pendiente: true, graduada: true })]) assert.ok(mensajes[g], g);
  for (const i of [1, 2, 3]) { E.ajustes.intensidad = i; E.usados = {}; for (let c = 1; c <= 6; c++) assert.ok(decir([`fallo.cap${c}`, 'fallo.generico'])); }
});
