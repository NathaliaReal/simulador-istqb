import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculos } from './calculos.js';

const leer = (r) => JSON.parse(readFileSync(new URL(`../datos/${r}`, import.meta.url)));
const E = leer('estructura.json');
const B = [1, 2, 3, 4, 5, 6].flatMap((n) => leer(`preguntas/cap${n}.json`));
const lleno = (s) => typeof s === 'string' && s.trim().length > 0;

test('ninguna pregunta tiene campos vacíos ni respuestas inválidas', () => {
  for (const p of B) {
    for (const c of ['id', 'oa', 'k', 'enunciado', 'explicacion', 'seccion']) assert.ok(lleno(p[c]), `${p.id}: falta ${c}`);
    const letras = Object.keys(p.opciones);
    assert.ok(letras.every((l) => lleno(p.opciones[l])), `${p.id}: opción vacía`);
    assert.equal(new Set(Object.values(p.opciones)).size, letras.length, `${p.id}: opciones repetidas`);
    assert.ok([1, 2, 3].includes(p.dificultad), `${p.id}: dificultad`);
    assert.ok(p.respuesta.every((l) => letras.includes(l)) && new Set(p.respuesta).size === p.respuesta.length, `${p.id}: respuesta inválida`);
    assert.deepEqual([p.respuesta.length, letras.length], p.respuesta.length === 2 ? [2, 5] : [1, 4], `${p.id}: número de opciones`);
    assert.deepEqual(Object.keys(p.distractores).sort(), letras.filter((l) => !p.respuesta.includes(l)), `${p.id}: distractores`);
    assert.ok(Object.values(p.distractores).every(lleno), `${p.id}: distractor sin explicación`);
    if (p.tabla) assert.equal(new Set(p.tabla.map((f) => f.length)).size, 1, `${p.id}: tabla irregular`);
  }
});

test('identificadores y enunciados no se repiten', () => {
  assert.equal(new Set(B.map((p) => p.id)).size, B.length);
  assert.equal(new Set(B.map((p) => p.enunciado)).size, B.length);
});

test('capítulo, nivel K, objetivo y sección concuerdan con la estructura oficial', () => {
  for (const p of B) {
    assert.equal(E.niveles[p.oa], p.k, p.id);
    assert.equal(p.oa, `FL-${p.seccion}`, p.id);
    assert.equal(p.cap, Number(p.seccion[0]), p.id);
    assert.ok(p.id.startsWith(`C${p.cap}-`), p.id);
  }
  assert.deepEqual(new Set(B.map((p) => p.oa)), new Set(Object.keys(E.objetivos)), 'algún objetivo no tiene preguntas');
});

test('hay exactamente las preguntas para seis simulacros sin repetir', () => {
  assert.equal(B.length, 240);
  for (const g of E.grupos) assert.equal(B.filter((p) => g.oas.includes(p.oa)).length, 6 * g.n, g.oas.join());
});

test('las preguntas de dos respuestas indican cuántas elegir', () => {
  for (const p of B) assert.equal(/\bDOS\b/.test(p.enunciado + (p.pregunta ?? '')), p.respuesta.length === 2, p.id);
});

test('la posición y la longitud no delatan la respuesta', () => {
  const u = B.filter((p) => p.respuesta.length === 1);
  for (const l of 'abcd') {
    const n = u.filter((p) => p.respuesta[0] === l).length / u.length;
    assert.ok(n > 0.2 && n < 0.3, `${l}: ${n}`);
  }
  const mas = u.filter((p) => Object.entries(p.opciones).every(([l, o]) => l === p.respuesta[0] || o.length < p.opciones[p.respuesta[0]].length));
  assert.ok(mas.length / u.length < 0.4, `la correcta es la más larga en ${mas.length} de ${u.length}`);
});

test('las explicaciones no citan letras de opción, porque la práctica las reordena', () => {
  for (const p of B) assert.doesNotMatch([p.explicacion, ...Object.values(p.distractores)].join(' ').replace(/\([^()]*[+−][^()]*\)/g, ''), /opci[oó]n(es)? [a-eA-E]\b|(^|\s|\()[a-e]\)\s/, p.id);
});

test('el cálculo independiente coincide con la clave', () => {
  const porId = Object.fromEntries(B.map((p) => [p.id, p]));
  const fallas = [];
  for (const [id, f] of Object.entries(calculos)) {
    const p = porId[id];
    const clave = p.respuesta.map((l) => p.opciones[l]).sort().join(' + ');
    const calculada = [...f(p)].sort().join(' + ');
    if (clave !== calculada) fallas.push(`${id}: clave «${clave}», cálculo «${calculada}»`);
  }
  assert.deepEqual(fallas, []);
});
