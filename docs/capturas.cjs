// Genera las capturas de docs/capturas. Uso: npm run capturas (necesita Playwright y un servidor en el puerto 8123).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const U = process.env.URL_SIM || 'http://localhost:8123/';
const D = path.join(__dirname, 'capturas');
const est = JSON.parse(fs.readFileSync(path.join(__dirname, '../datos/estructura.json')));
const oas = Object.keys(est.objetivos);
const base = (n, petalos) => ({ v: 1, ajustes: { intensidad: 2 }, mem: {}, historial: [], logros: {}, petalos, dominados: Object.fromEntries(oas.filter((_, i) => i / oas.length < n).map((o) => [o, 1])) });
const vistas = [['pc', { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 }], ['tel', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]];

(async () => {
  const { avance } = await import('../pruebas/util.js');
  const b = await chromium.launch();
  await Promise.all(vistas.map(async ([n, o]) => {
    const abrir = async (ruta, estado, esquema = 'light') => {
      const c = await b.newContext({ ...o, colorScheme: esquema });
      const p = await c.newPage();
      p.on('pageerror', (e) => console.log(n, 'error', e.message));
      p.on('console', (m) => m.type() === 'error' && console.log(n, 'consola', m.text()));
      if (estado) await p.addInitScript((e) => { localStorage['simulador-ctfl-4'] ??= e; }, JSON.stringify(estado));
      await p.goto(U + ruta);
      return p;
    };
    const foto = async (p, nombre, sel) => {
      await p.waitForTimeout(1700);
      const f = path.join(D, `${n}-${nombre}.jpg`);
      if (sel) await p.locator(sel).first().screenshot({ path: f, type: 'jpeg', quality: 82 });
      else await p.screenshot({ path: f, type: 'jpeg', quality: 82 });
    };
    for (const [h, num] of [['manana', 8], ['tarde', 14], ['atardecer', 18], ['noche', 21]]) {
      const p = await abrir(`?hora=${h}&h=${num}`, base(0.35, 6), h === 'noche' ? 'dark' : 'light');
      await p.waitForSelector('.portada'); await foto(p, `sendero-${h}`); await p.context().close();
    }
    for (const [i, x] of [[1, 0.1], [2, 0.55], [3, 1]]) {
      const p = await abrir('?hora=tarde&h=14', base(x, i * 4));
      await p.waitForSelector('.pagoda'); await foto(p, `pagoda-${i}`, '.pagoda'); await p.context().close();
    }
    for (const [t, ps] of [['a', [24, 27, 30, 34, 33, 36]], ['b', [20, 22, 25, 27, 29, 33]]]) {
      const q = await abrir('?h=10#final', avance(ps)); await q.waitForSelector('dialog.final'); const ya = new Set();
      while (await q.locator('dialog.final').count()) {
        const e = await q.getAttribute('dialog.final', 'data-escena');
        if (!ya.has(e)) { ya.add(e); await q.waitForTimeout(e === 'aleja' ? 900 : 700); await foto(q, `final-${t}-${ya.size}-${e}`); }
        await q.click('[data-seguir]');
      }
      await q.screenshot({ path: path.join(D, `${n}-final-${t}-pagina.jpg`), type: 'jpeg', quality: 78, fullPage: true });
      if (t === 'a') {
        await q.goto(`${U}#constancia`); await q.fill('#nombre', 'Nombre de Ejemplo Muñoz'); await foto(q, 'constancia');
        await q.goto(`${U}#reporte/6`); await foto(q, 'reporte');
      }
      await q.context().close();
    }
    let p = await abrir('interno/reacciones.html'); await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(D, `${n}-reacciones.jpg`), type: 'jpeg', quality: 80, fullPage: true }); await p.context().close();
    p = await abrir('?h=10#practica'); await p.waitForSelector('#f-prac'); await p.click('#f-prac .btn'); await p.waitForSelector('.pregunta');
    await foto(p, 'pregunta');
    const m = await p.$$('.opcion'); await m[0].click(); if (await p.$('.opcion [type=checkbox]')) await m[1].click();
    await p.click('[data-ir=responder]'); await foto(p, 'respuesta'); await p.context().close();
    p = await abrir('?h=10#simulacro'); await p.click('[data-ir=empezar]'); await p.waitForSelector('.examen');
    await p.click('.opcion'); await p.click('#marcar'); await foto(p, 'simulacro');
    for (let i = 0; i < 40; i++) {
      const r = await p.evaluate(async () => { const e = JSON.parse(localStorage['simulador-ctfl-4']).enCurso; const id = e.ids[e.i];
        return (await (await fetch(`datos/preguntas/cap${id[1]}.json`)).json()).find((x) => x.id === id).respuesta; });
      if (i % 4) for (const v of r) { const l = p.locator(`.pregunta .opcion:has([value="${v}"])`); if (!(await l.locator('input').isChecked())) await l.click(); }
      if (i < 39) await p.click('[data-ir=sig]');
    }
    await p.click('[data-ir=confirmar]'); await p.waitForTimeout(300); await p.click('[data-ir=entregar]'); await p.waitForSelector('.resultado');
    if (await p.$('.opening')) { await p.waitForTimeout(4300); await p.screenshot({ path: path.join(D, `${n}-apertura.jpg`), type: 'jpeg', quality: 82 }); await p.click('.opening .btn'); }
    await foto(p, 'resultado');
    await p.screenshot({ path: path.join(D, `${n}-resultado-completo.jpg`), type: 'jpeg', quality: 78, fullPage: true });
    await p.context().close();
  }));
  await b.close();
})();
