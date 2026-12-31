import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/motor.js';
import { banco, estructura as est, porId } from './util.js';

const cuenta = (l) => l.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {});
const resolver = (ids, malas = 0) => Object.fromEntries(ids.map((id, i) => [id, i < malas ? [] : porId[id].respuesta]));
const hacer = (ids, malas = 0, t = 0) => { const ex = M.crearExamen(ids, 60, t); ex.resp = resolver(ids, malas); return M.calificar(ex, porId, est, t + 1000); };

test('200 simulacros al azar cumplen la distribución oficial y no repiten preguntas', () => {
  for (let i = 0; i < 200; i++) {
    const ids = M.armarSimulacro(banco, est);
    assert.equal(ids.length, 40);
    assert.equal(new Set(ids).size, 40);
    const caps = cuenta(ids.map((id) => porId[id].cap));
    for (const c of est.capitulos) assert.equal(caps[c.id], c.preguntas);
    for (const g of est.grupos) assert.equal(ids.filter((id) => porId[id].k === g.k && g.oas.includes(porId[id].oa)).length, g.n);
  }
});
test('seis simulacros seguidos no comparten ninguna pregunta', () => {
  const h = [];
  for (let i = 0; i < 6; i++) h.push({ ids: M.armarSimulacro(banco, est, M.contarUsos(h)) });
  assert.equal(new Set(h.flatMap((x) => x.ids)).size, 240);
  assert.equal(M.armarSimulacro(banco, est, M.contarUsos(h)).length, 40);
});
test('las de elegir dos dan el punto solo con las dos correctas y ninguna de más', () => {
  const p = { respuesta: ['a', 'c'] };
  assert.equal(M.esCorrecta(p, ['c', 'a']), true);
  for (const s of [[], ['a'], ['a', 'b'], ['a', 'b', 'c']]) assert.equal(M.esCorrecta(p, s), false);
});
test('puntaje, porcentaje y corte de aprobación', () => {
  const ids = M.armarSimulacro(banco, est);
  const r26 = hacer(ids, 14), r25 = hacer(ids, 15);
  assert.deepEqual([r26.puntaje, r26.porcentaje, r26.aprobado], [26, 65, true]);
  assert.deepEqual([r25.puntaje, r25.aprobado], [25, false]);
  assert.equal(r25.falladas.length, 15);
  assert.equal(Object.values(r26.cap).reduce((a, c) => a + c.ok, 0), 26);
  assert.ok(r25.reforzar.length <= 3 && r25.reforzar.length > 0);
});
test('el cronómetro corre contra la hora de cierre, aun con la página cerrada', () => {
  const ex = M.crearExamen([], 75, 1000);
  assert.equal(M.reloj(M.restante(ex, 1000)), '75:00');
  const guardado = JSON.parse(JSON.stringify(ex));
  assert.equal(M.reloj(M.restante(guardado, 1000 + 10 * 60000)), '65:00');
  assert.equal(M.vencido(guardado, 1000 + 75 * 60000 - 1), false);
  assert.equal(M.vencido(guardado, 1000 + 75 * 60000), true);
  assert.equal(M.restante(guardado, 1e12), 0);
});
test('el tiempo usado nunca supera el límite', () => {
  const ids = M.armarSimulacro(banco, est), ex = M.crearExamen(ids, 60, 0);
  assert.equal(M.calificar(ex, porId, est, 9e9).usado, 3600000);
});
test('Mis errores: tres aciertos con esperas de 0, 1 y 3 días; fallar o adivinar no avanza', () => {
  const mem = {}, D = M.DIA;
  M.registrar(mem, 'x', { ok: false, ahora: 0 });
  assert.deepEqual(M.erroresPendientes(mem, 0).hoy, ['x']);
  M.registrar(mem, 'x', { ok: true, ahora: 10 });
  assert.equal(mem.x.prox, 10 + D);
  M.registrar(mem, 'x', { ok: true, ahora: 20 }); // antes de tiempo: no suma
  assert.equal(mem.x.racha, 1);
  M.registrar(mem, 'x', { ok: true, adivinada: true, ahora: 10 + D });
  assert.equal(mem.x.racha, 1);
  M.registrar(mem, 'x', { ok: true, ahora: 10 + D });
  assert.equal(mem.x.prox, 10 + 4 * D);
  M.registrar(mem, 'x', { ok: true, ahora: 10 + 4 * D });
  assert.equal(mem.x.pend, false);
  M.registrar(mem, 'x', { ok: false, ahora: 10 + 5 * D });
  assert.equal(mem.x.racha, 0);
});
test('las adivinadas no dominan un tema', () => {
  const b = [{ id: 'a', oa: 'T' }, { id: 'b', oa: 'T' }], mem = {};
  M.registrar(mem, 'a', { ok: true }); M.registrar(mem, 'b', { ok: true, adivinada: true });
  assert.equal(M.temaDominado('T', b, mem), false);
  M.registrar(mem, 'b', { ok: true });
  assert.equal(M.temaDominado('T', b, mem), true);
});
test('¿Ya puedes presentarlo?: exige tres simulacros distintos de 80 % y ningún capítulo bajo 65 %', () => {
  const h = [], sig = (malas) => { const ids = M.armarSimulacro(banco, est, M.contarUsos(h)); h.push(hacer(ids, malas)); };
  sig(0); sig(0);
  assert.equal(M.listo(h).si, false);
  h.push(h[1]);
  assert.equal(M.listo(h).si, false, 'repetir el mismo simulacro no cuenta');
  h.pop(); sig(0);
  assert.equal(M.listo(h).si, true);
  const flojo = []; // 32 de 40 (80 %) fallando los 8 del capítulo 1
  for (let i = 0; i < 3; i++) flojo.push(hacer(M.armarSimulacro(banco, est, M.contarUsos(flojo)), 8));
  assert.equal(flojo[0].porcentaje, 80);
  assert.deepEqual([M.listo(flojo).si, M.listo(flojo).flojos], [false, [1]]);
});
