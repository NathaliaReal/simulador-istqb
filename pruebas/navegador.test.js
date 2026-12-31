// Necesita Playwright con Chromium. Levanta su propio servidor estático.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { porId, mensajes } from './util.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = path.resolve(import.meta.dirname, '..'), CLAVE = 'simulador-ctfl-4';
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2' };
let srv, nav, base;
before(async () => {
  srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, ok));
  base = `http://localhost:${srv.address().port}/`;
  nav = await chromium.launch();
});
after(async () => { await nav.close(); srv.close(); });
const abrir = async (hash = '', op = {}) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', ...op }), p = await c.newPage(); p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message)); await p.goto(base + hash); await p.waitForSelector('main h1, .examen'); return p;
};
const datos = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), CLAVE);
const examen = async (p) => { await p.goto(`${base}#simulacro`); await p.click('[data-ir=empezar]'); await p.waitForSelector('.examen'); };
const marcar = async (p, ids, sel) => { for (const v of ids) { const o = p.locator(`${sel} .opcion:has(input[value="${v}"])`); if (!(await o.locator('input').isChecked())) await o.click(); } };

test('durante el simulacro no hay respuestas, chistes ni mascota en ninguna de las 40 preguntas', async () => {
  const p = await abrir(); await examen(p);
  const chistes = Object.values(mensajes).flatMap((g) => g.mensajes.map((m) => m.t)).filter((t) => !t.includes('{'));
  const { enCurso } = await datos(p);
  for (let i = 0; i < 40; i++) {
    const q = porId[enCurso.ids[i]];
    await marcar(p, q.respuesta, '.pregunta');
    const html = await p.content(), texto = await p.locator('body').innerText();
    assert.equal(await p.locator('.regresion,.globo,.petalos,.sendero,.pagoda,.rama,.buena,.mala,.explica').count(), 0);
    assert.ok(!html.includes(q.explicacion) && !/Correct[ao]\b|Incorrect[ao]\b/.test(texto.replace(q.enunciado, '').replace(Object.values(q.opciones).join('|'), '').split('Elige')[0].replace(await p.locator('.enunciado').innerText(), '')));
    for (const d of Object.values(q.distractores)) assert.ok(!html.includes(d));
    for (const t of chistes) assert.ok(!texto.includes(t));
    if (i < 39) await p.keyboard.press('ArrowRight');
  }
  await p.click('[data-ir=confirmar]'); await p.click('[data-ir=entregar]'); await p.waitForSelector('.resultado');
  assert.match(await p.locator('.nota-final').innerText(), /40 de 40[\s\S]*Aprobado[\s\S]*100 %/);
  assert.equal(await p.locator('.regresion').count(), 1);
  assert.deepEqual(p.errores, []); await p.context().close();
});
test('al recargar se retoma el simulacro con respuestas, marcas y tiempo correcto', async () => {
  const p = await abrir(); await examen(p);
  await p.click('.pregunta .opcion'); await p.click('#marcar'); await p.click('[data-ir=sig]');
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.enCurso.inicio -= 600000; d.enCurso.fin -= 600000; localStorage.setItem(k, JSON.stringify(d)); }, CLAVE);
  await p.reload(); await p.waitForSelector('.examen');
  assert.match(await p.locator('.ex-t').innerText(), /^(49:\d\d|50:00)$/);
  assert.match(await p.locator('.ex-n').innerText(), /Pregunta 2 de 40/);
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('.pregunta .opcion input:checked').count(), 1);
  assert.equal(await p.locator('#marcar').isChecked(), true);
  await p.context().close();
});
test('entrega automática: con la página abierta y también al volver con el tiempo vencido', async () => {
  for (const recargar of [false, true]) {
    const p = await abrir(); await p.clock.install(); await p.goto(`${base}#simulacro`); await p.reload(); await examen(p);
    if (recargar) await p.goto('about:blank');
    await p.clock.fastForward(3601000);
    if (recargar) await p.goto(base);
    await p.waitForSelector('.resultado');
    assert.match(await p.locator('.nota-final').innerText(), /0 de 40[\s\S]*60 min 0 s[\s\S]*acabarse el tiempo/);
    assert.equal((await datos(p)).enCurso, null); await p.context().close();
  }
});
test('práctica: comentario, veredicto y explicación aparecen a la vez, y el avance sobrevive a la recarga', async () => {
  const p = await abrir('#practica'); await p.click('#f-prac .btn'); await p.waitForSelector('.pregunta');
  const n = await p.locator('.opcion input[type=checkbox]').count() ? 2 : 1;
  for (let i = 0; i < n; i++) await p.keyboard.press(String(i + 1));
  await p.click('[data-ir=responder]');
  for (const s of ['.globo', '.retro h2', '.explica', '[data-ir=siguiente]', '[data-reportar]']) assert.equal(await p.locator(s).first().isVisible(), true, s);
  const antes = (await datos(p)).mem; await p.reload(); await p.waitForSelector('main h1');
  assert.deepEqual((await datos(p)).mem, antes); assert.equal(Object.keys(antes).length, 1);
  await p.context().close();
});
test('en las de elegir dos no se pueden marcar tres', async () => {
  const dos = Object.values(porId).find((x) => x.respuesta.length === 2), p = await abrir();
  await p.evaluate(([k, oa]) => { location.hash = `practica/${oa}`; }, [CLAVE, dos.cap]); await p.waitForSelector('#f-prac');
  await p.selectOption('[name=que]', `oa:${dos.oa}`); await p.selectOption('[name=n]', '999'); await p.click('#f-prac .btn'); await p.waitForSelector('.pregunta');
  for (let i = 0; i < 40 && !(await p.locator('.pregunta input[name=op][type=checkbox]').count()); i++) { await p.waitForSelector('[data-ir=responder]'); await p.keyboard.press('1'); await p.click('[data-ir=responder]'); await p.click('[data-ir=siguiente]'); }
  for (const k of '123') await p.keyboard.press(k);
  assert.equal(await p.locator('[name=op]:checked').count(), 2); await p.context().close();
});
test('modo serio: sin mascota ni comentarios en inicio, práctica e historial', async () => {
  const p = await abrir('#ajustes'); await p.check('[name=serio]');
  for (const h of ['#inicio', '#historial', '#errores']) { await p.goto(base + h); await p.waitForSelector('main h1'); assert.equal(await p.locator('.regresion,.globo,.petalos').count(), 0, h); }
  await p.goto(`${base}#practica`); await p.click('#f-prac .btn'); await p.waitForSelector('.pregunta'); assert.equal(await p.locator('.regresion').count(), 0); await p.context().close();
});
test('exportar, borrar con confirmación e importar', async () => {
  const p = await abrir(); await examen(p); await p.click('[data-ir=confirmar]'); await p.click('[data-ir=entregar]'); await p.waitForSelector('.resultado');
  await p.goto(`${base}#ajustes`);
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-ir=exportar]')]); const f = await d.path();
  await p.click('[data-ir=borrar]'); assert.equal((await datos(p)).historial.length, 1);
  await p.click('[data-ir=borrar-si]'); await p.waitForSelector('.portada'); assert.equal((await datos(p)).historial.length, 0);
  await p.goto(`${base}#ajustes`); await p.setInputFiles('#imp', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"v":9}') }); await p.click('[data-ir=importar-si]');
  assert.match(await p.locator('#aviso').innerText(), /no es una copia/);
  await p.setInputFiles('#imp', { name: 'c.json', mimeType: 'application/json', buffer: fs.readFileSync(f) }); await p.click('[data-ir=importar-si]'); await p.waitForSelector('.portada');
  assert.equal((await datos(p)).historial.length, 1); await p.context().close();
});
test('Vals del minuto termina solo a los 60 segundos', async () => {
  const p = await abrir(); await p.clock.install(); await p.goto(`${base}#vals`); await p.reload(); await p.click('[data-ir=bailar]'); await p.click('.opcion');
  await p.clock.runFor(61000); assert.match(await p.locator('h1').innerText(), /Fin del vals/); assert.deepEqual(p.errores, []); await p.context().close();
});
test('ninguna pantalla se desborda a lo ancho en 360 px, en claro y oscuro', async () => {
  for (const colorScheme of ['light', 'dark']) {
    const p = await abrir('', { viewport: { width: 360, height: 740 }, colorScheme });
    for (const h of ['#inicio', '#simulacro', '#practica', '#errores', '#vals', '#trampas', '#historial', '#ajustes']) { await p.goto(base + h); await p.waitForSelector('main h1'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360), h); }
    await examen(p); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360)); await p.context().close();
  }
});
test('las preguntas con tabla caben en el teléfono y "Siguiente" recibe el toque, en simulacro, resultado y práctica', async () => {
  const con = Object.values(porId).filter((q) => q.tabla).map((q) => q.id), ids = [...con, ...Object.keys(porId).filter((i) => !con.includes(i))].slice(0, 40);
  const p = await abrir('', { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true }); await examen(p);
  const e = await datos(p); e.enCurso.ids = ids;
  const q = await p.context().newPage(); await p.close();
  await q.addInitScript(([k, v]) => { if (!sessionStorage.listo) { sessionStorage.listo = 1; localStorage.setItem(k, v); } }, [CLAVE, JSON.stringify(e)]);
  await q.goto(`${base}#examen`); await q.waitForSelector('.examen');
  const cabe = () => q.evaluate(() => document.documentElement.scrollWidth <= 360);
  for (const id of con) { assert.ok(await cabe(), `simulacro ${id}`); await q.tap('[data-ir=sig]', { timeout: 3000 }); }
  await q.tap('[data-ir=confirmar]'); await q.tap('[data-ir=entregar]'); await q.waitForSelector('.resultado');
  await q.evaluate(() => document.querySelectorAll('.rev').forEach((d) => { d.open = true; })); assert.ok(await q.locator('.rev table').count() > 0); assert.ok(await cabe(), 'resultado');
  await q.goto(`${base}#practica`); await q.selectOption('[name=que]', 'oa:FL-4.2.4'); await q.tap('#f-prac .btn'); await q.waitForSelector('.pregunta table'); assert.ok(await cabe(), 'práctica');
  await q.context().close();
});
