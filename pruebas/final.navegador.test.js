// Gran final, constancia y reporte en el navegador. Necesita Playwright con Chromium.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { avance } from './util.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = path.resolve(import.meta.dirname, '..'), CLAVE = 'simulador-ctfl-4';
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2', ttf: 'font/ttf' };
const SI = [24, 27, 30, 34, 33, 36], NO = [20, 22, 25, 27, 29, 33];
let srv, nav, base;
before(async () => {
  srv = http.createServer((q, r) => { const f = path.join(raiz, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, ok)); base = `http://localhost:${srv.address().port}/`; nav = await chromium.launch();
});
after(async () => { await nav.close(); srv.close(); });
const abrir = async (estado, hash = '', op = {}) => {
  const c = await nav.newContext({ timezoneId: 'America/Bogota', ...op }), p = await c.newPage(); p.errores = []; p.fuera = [];
  p.on('pageerror', (e) => p.errores.push(e.message)); p.on('request', (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) p.fuera.push(r.url()); if (r.method() !== 'GET') p.fuera.push(r.method()); });
  await p.addInitScript(([k, e]) => { localStorage[k] ??= e; }, [CLAVE, JSON.stringify(estado)]);
  await p.goto(base + hash); await p.waitForSelector('main h1, .examen'); return p;
};
const datos = (p) => p.evaluate((k) => JSON.parse(localStorage[k]), CLAVE);
const cerrar = async (p) => { assert.deepEqual(p.errores, []); assert.deepEqual(p.fuera, []); await p.context().close(); };
// Deja el último simulacro respondido y sin entregar.
const porEntregar = (ps, op) => { const a = avance(ps, op), u = a.historial.pop(), t = Date.now() - 600000; return { ...a, enCurso: { ids: u.ids, minutos: 60, inicio: t, fin: t + 3600000, i: 0, resp: u.resp, marcadas: {}, adivinadas: {}, cambios: {} } }; };
const entregar = async (p) => { await p.click('[data-ir=confirmar]'); await p.click('[data-ir=entregar]'); };

test('al entregar el sexto simulacro sale el Final A, línea por línea, y habilita la constancia', async () => {
  const p = await abrir(porEntregar(SI), '#examen'); await entregar(p); await p.waitForSelector('dialog.final-A');
  const vistas = [], dichas = [];
  while (await p.locator('dialog.final').count()) { vistas.push(await p.getAttribute('dialog.final', 'data-escena')); dichas.push(await p.locator('.fi-texto').innerText()); await p.click('[data-seguir]'); }
  assert.deepEqual([...new Set(vistas)], ['revisa', 'molesta', 'escapa', 'rendida', 'corona', 'despide', 'aleja']);
  assert.deepEqual(dichas.slice(5), ['Seis simulacros. Los hiciste todos. Buen trabajo.', 'No te acostumbres, no lo voy a repetir.', 'Ya puedes presentar el examen. Sí, en serio. Deja de buscar excusas.', 'Lee bien los enunciados, administra el tiempo y no cambies respuestas por nervios. Te estoy viendo.', 'Buena suerte. Y más te vale pasarlo, que yo no hice todo esto para nada.', '...Estoy orgullosa. Si lo cuentas, lo niego.']);
  assert.equal(await p.locator('a[href="#constancia/0"]').count(), 1);
  await p.reload(); await p.waitForSelector('.gran-final'); assert.equal(await p.locator('dialog.final').count(), 0, 'no se repite solo');
  await p.click('[data-ir=final-otra]'); await p.waitForSelector('dialog.final-A'); await p.keyboard.press('Escape'); await p.waitForSelector('dialog.final', { state: 'detached' });
  assert.doesNotMatch(await p.locator('.fi-dicho').innerText(), /No te acostumbres/, 'cambia de versión');
  await cerrar(p);
});
test('sin cumplir el criterio sale el Final B, con lo que falta y sin constancia', async () => {
  const p = await abrir(porEntregar(NO), '#examen'); await entregar(p); await p.waitForSelector('dialog.final-B');
  await p.click('[data-saltar]'); await p.waitForSelector('dialog.final', { state: 'detached' });
  const t = await p.locator('.gran-final').innerText();
  assert.match(t, /Terminaste los seis/); assert.match(t, /Vas en \d+ %\. Faltan? \d+ puntos?/); assert.doesNotMatch(t, /ya puedes/i);
  assert.equal(await p.locator('a[href^="#constancia"]').count(), 0);
  await p.goto(`${base}#constancia`); await p.waitForSelector('.portada'); assert.equal(await p.locator('#nombre').count(), 0);
  await p.goto(`${base}#final`); await p.click('.pendientes [data-ir^=practicar-cap]'); await p.waitForSelector('.sesion .pregunta'); await cerrar(p);
});
test('después del Final B, cumplir el criterio muestra el A completo', async () => {
  const p = await abrir(porEntregar([...NO, 34, 35], { rondas: [{ desde: 0, visto: 'B' }] }), '#examen'); await entregar(p); await p.waitForSelector('dialog.final-A'); await cerrar(p);
});
test('con cinco simulacros no hay final ni constancia', async () => {
  const p = await abrir(porEntregar([36, 36, 36, 36, 36]), '#examen', { reducedMotion: 'reduce' }); await entregar(p); await p.waitForSelector('.resultado');
  for (const h of ['#final', '#constancia', '#constancia/0']) { await p.goto(base + h); await p.waitForSelector('.portada'); }
  assert.match(await p.locator('.listo').innerText(), /llevas 5 de 6/); await cerrar(p);
});
test('modo serio: mensaje sobrio y sin mascota. Reducir movimiento: sin escena, con el texto completo', async () => {
  let p = await abrir(avance(SI, { ajustes: { serio: true } }), '#final');
  assert.equal(await p.locator('dialog.final, .regresion').count(), 0); assert.match(await p.locator('.fi-dicho').innerText(), /cumples el criterio/); await cerrar(p);
  p = await abrir(avance(SI, { ajustes: { intensidad: 3 } }), '#final', { reducedMotion: 'reduce' });
  assert.equal(await p.locator('dialog.final').count(), 0); assert.equal(await p.locator('.fi-dicho p').count(), 6); assert.match(await p.locator('.fi-dicho').innerText(), /desastre/); await cerrar(p);
});
test('"Ya lo presenté" responde distinto si pasó o no, y arma un repaso', async () => {
  const p = await abrir(avance(SI), '#final', { reducedMotion: 'reduce' });
  await p.click('[data-ir=ya-presente]'); await p.click('[data-ir="presente:si"]'); assert.match(await p.locator('#ya').innerText(), /Lo sabía\. Bueno, lo sospechaba\./);
  await p.click('[data-ir=ya-presente]'); await p.click('[data-ir="presente:no"]'); assert.match(await p.locator('#ya').innerText(), /Un resultado no borra/);
  await p.click('[data-ir=repaso-examen]'); await p.waitForSelector('.sesion .pregunta'); assert.match(await p.locator('.ses-cab').innerText(), /1 de 20/); await cerrar(p);
});
test('empezar otra ronda reinicia la cuenta y conserva historial y constancia', async () => {
  const p = await abrir(avance(SI), '#final', { reducedMotion: 'reduce' });
  await p.click('[data-ir=ronda]'); await p.click('[data-ir=ronda-si]'); await p.waitForSelector('.portada');
  const l = await p.locator('.listo').innerText(); assert.match(l, /Todavía no/); assert.match(l, /llevas 0 de 6/); assert.match(l, /Ver mi constancia/);
  const d = await datos(p); assert.equal(d.historial.length, 6); assert.deepEqual(d.rondas.map((r) => r.desde), [0, 6]);
  await p.click('.listo a[href="#constancia/0"]'); await p.waitForSelector('#nombre'); await cerrar(p);
});
test('constancia: pide nombre, permite corregirlo y descargarla otro día no cambia la fecha', async () => {
  const p = await abrir(avance(SI), '#constancia'); await p.waitForSelector('#nombre');
  await p.waitForFunction(() => document.querySelector('#hoja').width > 2000); assert.ok(await p.isDisabled('[data-ir=hoja-pdf]')); assert.ok(await p.isDisabled('[data-ir=hoja-img]'));
  await p.fill('#nombre', 'Nathalia Munoz'); await p.fill('#nombre', 'Nathalia Muñoz');
  const bajar = async (b) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`[data-ir=${b}]`)]); return [d.suggestedFilename(), fs.readFileSync(await d.path())]; };
  const [n, a] = await bajar('hoja-pdf'); assert.equal(n, 'constancia-simulador-istqb-2026-12-20.pdf'); assert.equal(a.subarray(0, 5).toString(), '%PDF-');
  const [m, png] = await bajar('hoja-img'); assert.equal(m, 'constancia-simulador-istqb-2026-12-20.png'); assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2376, 1836]);
  const antes = await p.getAttribute('#hoja', 'aria-label'); assert.match(antes, /Nathalia Muñoz.*20 de diciembre de 2026/); assert.match(antes, /REG-\w{4}-\w{4}/);
  await p.clock.install({ time: new Date('2027-03-05T10:00:00-05:00') }); await p.reload(); await p.waitForFunction(() => /Vista previa: /.test(document.querySelector('#hoja')?.getAttribute('aria-label')));
  assert.equal(await p.getAttribute('#hoja', 'aria-label'), antes); assert.equal(await p.inputValue('#nombre'), 'Nathalia Muñoz');
  assert.equal((await bajar('hoja-pdf'))[0], n); await cerrar(p);
});
test('el reporte se descarga después de cualquier simulacro, aunque no apruebe, y no trae sarcasmo', async () => {
  const p = await abrir(porEntregar([12]), '#examen'); await entregar(p); await p.click('a[href="#reporte/1"]'); await p.waitForSelector('[data-ir=hoja-pdf]:not([disabled])');
  assert.equal(await p.locator('.regresion').count(), 0);
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-ir=hoja-pdf]')]); assert.match(d.suggestedFilename(), /^reporte-simulador-istqb-\d{4}-\d\d-\d\d\.pdf$/);
  assert.match(await p.getAttribute('#hoja', 'aria-label'), /No aprobado.*Temas por reforzar.*Evolución/); await cerrar(p);
});
test('nada se sale a 360 px ni en pantallas bajas', async () => {
  for (const [w, h] of [[360, 640], [740, 360]]) for (const ps of [SI, NO]) {
    const p = await abrir(avance(ps), '#final', { viewport: { width: w, height: h } }); await p.waitForSelector('dialog.final');
    while (await p.locator('dialog.final').count()) {
      const r = await p.evaluate(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(), t = q('.fi-texto'), b = q('.fi-botones'); return t.bottom <= b.top + 1 && t.top >= 0 && t.left >= 0 && t.right <= innerWidth && b.bottom <= innerHeight; });
      assert.ok(r, `${w}x${h} ${await p.getAttribute('dialog.final', 'data-escena')}`); await p.click('[data-seguir]');
    }
    for (const r of ['#final', '#constancia', '#reporte/6']) { await p.goto(base + r); await p.waitForTimeout(200); assert.ok(await p.evaluate((x) => document.documentElement.scrollWidth <= x, w), r); }
    await p.context().close();
  }
});
