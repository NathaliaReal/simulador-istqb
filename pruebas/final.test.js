import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import * as M from '../js/motor.js';
import * as H from '../js/hojas.js';
import { crearPDF } from '../js/pdf.js';
import { validar } from '../js/almacen.js';
import { banco, estructura, avance } from './util.js';
const raiz = new URL('..', import.meta.url);
const textos = JSON.parse(fs.readFileSync(new URL('datos/finales.json', raiz)));
const meta = M.simulacrosSinRepetir(banco, estructura);
const cod = () => 'REG-TEST-0001';
const rev = (a, r = a.rondas.at(-1)) => { M.revisarRonda(r, a.historial, meta, cod); return M.tipoFinal(r, a.historial, meta); };
const letras = () => { const f = JSON.parse(fs.readFileSync(new URL('fuentes/pdf/metricas.json', raiz))); for (const k in f) f[k].datos = new Uint8Array(fs.readFileSync(new URL(`fuentes/pdf/${k}.ttf`, raiz))); return f; };

test('el número de simulacros sale del banco: seis hoy, menos si el banco es más corto', () => {
  assert.equal(meta, 6);
  const g = estructura.grupos[0], de = banco.filter((p) => p.k === g.k && g.oas.includes(p.oa)), quitar = new Set(de.slice(g.n * 4).map((p) => p.id));
  assert.equal(M.simulacrosSinRepetir(banco.filter((p) => !quitar.has(p.id)), estructura), 4);
});
test('no hay final antes de completar los seis, aunque ya se cumpla el criterio', () => {
  for (let n = 0; n < 6; n++) assert.equal(rev(avance(Array(n).fill(38))), null, `${n} simulacros`);
});
test('Final A solo con seis simulacros y criterio cumplido; Final B si falta el criterio', () => {
  assert.equal(rev(avance([24, 27, 30, 34, 33, 36])), 'A');
  assert.equal(rev(avance([20, 22, 25, 27, 34, 33])), 'B', 'solo dos de 80 %');
  const a = avance([34, 34, 34, 34, 34, 34], { soloCap: 3 });
  assert.equal(rev(a), 'B', 'un capítulo por debajo de 65 %');
  assert.equal(a.rondas[0].logro, undefined);
  assert.deepEqual(M.pendientes(a.historial).temas.map((t) => [t.cap, t.meta]), [[3, 65]]);
});
test('un simulacro entregado casi vacío no cuenta para el final', () => {
  const a = avance([34, 34, 34, 34, 34, 5], { vacios: 35 });
  assert.equal(M.completos(a.historial).length, 5); assert.equal(rev(a), null);
});
test('después del Final B, cumplir el criterio muestra el A; cada uno se muestra una vez', () => {
  const a = avance([20, 22, 25, 27, 34, 33, 28, 36]), todo = a.historial, r = a.rondas[0];
  a.historial = todo.slice(0, 6); rev(a); assert.equal(M.finalPorVer(r, a.historial, meta), 'B');
  r.visto = 'B';
  a.historial = todo.slice(0, 7); rev(a); assert.equal(M.finalPorVer(r, a.historial, meta), null);
  a.historial = todo; rev(a); assert.equal(M.finalPorVer(r, a.historial, meta), 'A');
  r.visto = 'A'; assert.equal(M.finalPorVer(r, a.historial, meta), null);
});
test('la fecha del logro es la del simulacro que cumplió el criterio y no cambia después', () => {
  const a = avance([34, 35, 36, 30, 31, 32, 20, 38]), todo = a.historial, r = a.rondas[0];
  a.historial = todo.slice(0, 6); rev(a);
  assert.equal(r.logro.fecha, todo[2].fecha);
  const antes = JSON.stringify(r.logro);
  a.historial = todo; M.revisarRonda(r, todo, meta, () => 'OTRO'); assert.equal(JSON.stringify(r.logro), antes);
  assert.equal(M.tipoFinal(r, todo, meta), 'A');
});
test('otra ronda empieza de cero sin usar los simulacros anteriores', () => {
  const a = avance([34, 35, 36, 34, 35, 36, 20, 20, 20, 20, 20, 20], { rondas: [{ desde: 0 }, { desde: 6 }] });
  assert.equal(rev(a), 'B');
});
test('resumen del recorrido', () => {
  const a = avance([20, 20, 20, 35, 35, 35]), r = M.recorrido(a.rondas[0], a.historial, a.mem);
  assert.equal(r.respondidas, 240); assert.equal(r.primero.puntaje, 20); assert.equal(r.ultimo.puntaje, 35);
  assert.ok(r.mejora.a > r.mejora.de); assert.equal(r.tiempo, a.historial.reduce((s, h) => s + h.usado, 0));
  const c = avance([35, 35, 35, 20, 20, 20]); assert.equal(M.recorrido(c.rondas[0], c.historial, c.mem).mejora, null);
});
test('hay tres o más versiones por final, en las tres intensidades y con el texto pedido', () => {
  for (const t of ['A', 'B']) {
    assert.ok(new Set(textos[t].map((x) => x.lineas.join())).size >= 3);
    for (const i of [1, 2, 3]) assert.ok(textos[t].filter((x) => x.i === i).length >= 2, `${t} intensidad ${i}`);
  }
  const a = textos.A.find((x) => x.i === 2);
  assert.equal(a.lineas[2], 'Ya puedes presentar el examen. Sí, en serio. Deja de buscar excusas.');
  assert.equal(a.susurro, '...Estoy orgullosa. Si lo cuentas, lo niego.');
  for (const x of textos.A) assert.match(x.lineas.join(' '), /[Yy]a puedes present/);
  const b = [...textos.B.flatMap((x) => x.lineas), ...textos.serio.B].join(' ');
  assert.doesNotMatch(b, /ya puedes/i);
  assert.doesNotMatch(JSON.stringify(textos), /\b(list[oa] para|preparad[oa]|bienvenid[oa]|campe[oó]n)/i);
});
test('una copia importada con rondas dañadas se limpia', () => {
  const a = avance([30]);
  assert.deepEqual(validar({ ...a, rondas: 'x' }).rondas.map((r) => r.desde), [0]);
  assert.deepEqual(validar({ ...a, rondas: [{ desde: 99 }] }).rondas.map((r) => r.desde), [0]);
  assert.equal(validar({ ...a, rondas: [{ desde: 0, logro: { fecha: 1, hasta: 9, codigo: '<b>' } }] }).rondas[0].logro, undefined);
  const sin = { ...a }; delete sin.rondas; assert.deepEqual(validar(sin).rondas.map((r) => r.desde), [0]);
});
test('fechas en español y nombres de archivo con la fecha local', () => {
  const t = new Date(2026, 11, 30, 23, 45).getTime();
  assert.equal(H.fechaLarga(t), '30 de diciembre de 2026');
  assert.equal(H.nombreConstancia(t), 'constancia-simulador-istqb-2026-12-30.pdf');
  assert.equal(H.nombreReporte(t), 'reporte-simulador-istqb-2026-12-30.pdf');
});

const F = letras(), medir = H.medidor(F);
const dentro = (hoja) => { for (const o of hoja.ops) if (o.t === 'texto' && !o.giro) { assert.ok(o.x >= 0 && o.x + o.an <= hoja.w - 30, `se sale: ${o.s}`); assert.ok(o.y < hoja.h - 12, o.s); } };
const hojaDe = (nombre, n) => H.constancia({ nombre, fecha: Date.now(), codigo: cod(), cuantos: `${n} simulacros`, simulacros: Array.from({ length: n }, () => ({ fecha: Date.now(), puntaje: 40, total: 40, porcentaje: 100 })) }, medir);
test('un nombre largo y muchos simulacros caben en la constancia', () => {
  for (const nombre of ['Ñ', 'María de los Ángeles Fernández-Ordóñez y Rodríguez de la Peña Echavarría Núñez X', 'W'.repeat(80), 'Ana '.repeat(20).trim()]) {
    for (const n of [1, 6, 7, 12, 13, 24, 60]) {
      const h = hojaDe(nombre, n); dentro(h);
      const l = h.ops.filter((o) => o.f === 'titulo' && o.relleno === '#BF0669' && !o.giro);
      assert.equal(l.map((o) => o.s).join('').replace(/ /g, ''), nombre.replace(/ /g, ''), 'nombre completo');
      assert.ok(l[0].y - l[0].tam > 146, 'no pisa la línea de arriba');
    }
  }
});
test('letras que la fuente no trae se ajustan y se avisan', () => {
  assert.deepEqual(H.imprimible('José Ñáñez', F.titulo.m), { t: 'José Ñáñez', faltan: '' });
  assert.equal(H.imprimible('Zoë Novák Čapek 🐢', F.titulo.m).t, 'Zoë Novák Capek');
});
const texto = (pdf, ...op) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pdf-')), f = path.join(d, 'x.pdf'); fs.writeFileSync(f, pdf);
  const r = spawnSync('pdftotext', [...op, f, '-'], { encoding: 'utf8' }), i = spawnSync('pdfinfo', [f], { encoding: 'utf8' }); fs.rmSync(d, { recursive: true });
  return r.error ? null : { t: r.stdout, err: r.stderr + i.stderr, i: i.stdout };
};
test('los PDF son de una hoja carta, con texto seleccionable, tildes y ñ', (t) => {
  const jpeg = Uint8Array.from(Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z', 'base64'));
  const c = texto(crearPDF(hojaDe('Nathalia Muñoz Peñaránda', 6), F, { regresion: { w: 1, h: 1, jpeg } }, { titulo: 'Constancia' }));
  if (!c) return t.skip('falta pdftotext');
  assert.equal(c.err, ''); assert.match(c.i, /Pages:\s+1\b/); assert.match(c.i, /792 x 612 pts \(letter\)/);
  for (const s of ['Sobreviví a Regresión', 'Nathalia Muñoz Peñaránda', H.CREDITO, 'Constancia de práctica. No es un certificado oficial de ISTQB.', cod()]) assert.ok(c.t.includes(s), s);
  for (const n of [1, 30]) {
    const a = avance(Array(n).fill(22)), r = a.historial.at(-1);
    const hoja = H.reporte({ r, n, est: estructura, reforzar: r.reforzar.map((oa) => ({ oa, nombre: estructura.objetivos[oa] })), evolucion: a.historial.map((h, i) => ({ n: i + 1, porcentaje: h.porcentaje })).slice(-12) }, medir);
    dentro(hoja);
    const x = texto(crearPDF(hoja, F, {}, { titulo: 'Reporte' }));
    assert.equal(x.err, ''); assert.match(x.i, /Pages:\s+1\b/); assert.match(x.i, /612 x 792 pts \(letter\)/);
    for (const s of ['Análisis y diseño de prueba', 'Evolución', 'No aprobado', 'Tiempo usado', H.fechaLarga(r.fecha)]) assert.ok(x.t.includes(s), s);
  }
});
