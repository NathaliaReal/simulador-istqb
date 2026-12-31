// Resuelve por cálculo las preguntas con números, órdenes o recorridos y devuelve
// el texto que debe tener la opción correcta. No lee la clave del banco.
const pct = (a, b) => `${Math.round((a / b) * 100)} %`;
const particion = (cortes) => (v) => cortes.filter((c) => v >= c).length;
const cubiertas = (f, vs) => new Set(vs.map(f)).size;
const orden = (xs, clave) => [...xs].sort((a, b) => clave(a) - clave(b)).map((x) => x.id).join(', ');
const filas = (p) => p.tabla.slice(1);
const num = (s) => Number(String(s).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
const valores = (o) => o.split(/, | y /).map(num);
const mismos = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
const cumplen = (p, prueba) => Object.values(p.opciones).filter(prueba);

const limites2 = (a, b, paso) => [a - paso, a, b, b + paso];
const limites3 = (vs) => [...new Set(vs.flatMap((v) => [v - 1, v, v + 1]))].sort((a, b) => a - b);

// Reglas de la tabla de decisión que cumplen las condiciones dadas (– = irrelevante)
const reglas = (p, conds) => p.tabla[0].slice(1).filter((_, j) => conds.every((c, i) => ['–', c].includes(filas(p)[i][j + 1])));
const accion = (p, regla, nCond) => filas(p).slice(nCond).find((f) => f[p.tabla[0].indexOf(regla)] === 'X')[0];

// Recorre eventos sobre transiciones [desde, evento, hasta]
const recorrer = (inicio, trans, eventos) => {
  let estado = inicio; const usadas = new Set(); const estados = new Set([inicio]);
  for (const e of eventos) {
    const t = trans.find((x) => x[0] === estado && x[1] === e);
    if (!t) return { invalida: true };
    usadas.add(t.join('>')); estado = t[2]; estados.add(estado);
  }
  return { usadas: usadas.size, estados: estados.size };
};
const celdas = (p) => filas(p).flatMap((f) => f.slice(1).map((c, i) => [f[0], p.tabla[0][i + 1], c]));
const tres = (a, m, b) => ({ E: (a + 4 * m + b) / 6, SD: (b - a) / 6 });
const permutar = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x) => permutar(xs.filter((y) => y !== x)).map((r) => [x, ...r])));

export const calculos = {
  // Partición de equivalencia
  'C4-001': (p) => {
    const f = particion([1000, 50001]);
    const ok = cumplen(p, (o) => cubiertas(f, valores(o)) === 3);
    const min = Math.min(...ok.map((o) => valores(o).length));
    return ok.filter((o) => valores(o).length === min);
  },
  'C4-002': () => [pct(cubiertas(particion([0, 12, 18, 60]), [8, 15, 17, 35]), 5)],
  'C4-003': () => [String(Math.max(4, 3))],
  'C4-004': (p) => {
    const f = particion([1, 101, 501, 1001]); const ya = new Set([50, 250, 900].map(f));
    return cumplen(p, (o) => !ya.has(f(num(o))));
  },
  'C4-005': () => {
    const trato = (n) => (n < 1 ? 'baja' : n > 99 ? 'alta' : n < 10 ? 0 : n < 50 ? 5 : 10);
    const t = new Set(Array.from({ length: 140 }, (_, i) => trato(i - 20)));
    const inv = [...t].filter((x) => typeof x === 'string').length;
    return [`${t.size - inv} válidas y ${inv} inválidas`];
  },
  'C4-006': (p) => {
    const ya = filas(p).flatMap((f) => f.slice(1)).map((x) => x.toLowerCase());
    const faltan = ['efectivo', 'tarjeta', 'transferencia', 'domicilio', 'tienda', 'nuevo', 'frecuente'].filter((x) => !ya.includes(x));
    return cumplen(p, (o) => faltan.every((x) => o.toLowerCase().includes(x)));
  },
  // Valores límite
  'C4-007': (p) => cumplen(p, (o) => mismos(valores(o), limites2(1, 30, 1))),
  'C4-008': (p) => cumplen(p, (o) => mismos(valores(o), limites3([10, 50]))),
  'C4-009': () => { const l = [1, 100, 101, 500, 501, 1000]; return [pct([1, 100, 250, 501, 1000].filter((v) => l.includes(v)).length, l.length)]; },
  'C4-010': () => limites3([5]).filter((v) => ![4, 5].includes(v) && (v >= 5) !== (v === 5)).map(String),
  'C4-011': (p) => cumplen(p, (o) => mismos(o.split(/; | y /).map(num), limites2(10, 2000, 0.01))),
  'C4-012': (p) => cumplen(p, (o) => mismos(valores(o), limites3([64, 65]))),
  // Tabla de decisión
  'C4-013': (p) => reglas(p, ['V', 'F', 'V']).map((r) => accion(p, r, 3)),
  'C4-014': (p) => [pct(new Set([['V', 'V', 'V'], ['V', 'F', 'V'], ['V', 'F', 'F']].flatMap((c) => reglas(p, c))).size, 4)],
  'C4-015': () => [String(2 * 2 * 3)],
  'C4-016': () => {
    let n = 0;
    for (const menor of [0, 1]) for (const mayor of [0, 1]) for (const afiliada of [0, 1]) if (!(menor && mayor)) n += afiliada >= 0 ? 1 : 0;
    return [String(n)];
  },
  'C4-017': (p) => {
    const regla = (monto, nacional) => reglas(p, [monto > 200 ? 'V' : 'F', nacional ? 'V' : 'F'])[0];
    const ya = [regla(300, true), regla(50, true), regla(80, false)];
    return cumplen(p, (o) => {
      const r = regla(num(o.match(/de (\d+)/)[1]), /destino nacional/.test(o));
      return !ya.includes(r) && accion(p, r, 2).toLowerCase() === o.split('espera ')[1];
    });
  },
  'C4-018': (p) => cumplen(p, (o) => reglas(p, [/no frecuente/.test(o) ? 'F' : 'V', num(o.match(/de (\d+)/)[1]) > 100 ? 'V' : 'F']).length > 1),
  // Transición de estados
  'C4-019': (p) => {
    const v = celdas(p).filter((t) => t[2] !== '–');
    return [pct(recorrer('Inactiva', v, ['activar', 'bloquear', 'desbloquear', 'cancelar']).usadas, v.length)];
  },
  'C4-020': (p) => [String(celdas(p).filter((t) => t[2] === '–').length)],
  'C4-021': (p) => {
    const T = filas(p); const caminos = [];
    const ir = (estado, hechas) => {
      const sig = T.filter((t) => t[0] === estado);
      if (!sig.length) caminos.push(new Set(hechas)); else if (hechas.length < 7) sig.forEach((t) => ir(t[2], [...hechas, t[1]]));
    };
    ir('Borrador', []);
    if (caminos.some((c) => c.size === T.length)) return ['1'];
    return [caminos.some((a) => caminos.some((b) => new Set([...a, ...b]).size === T.length)) ? '2' : 'más de 2'];
  },
  'C4-022': () => {
    let e = 'Esperando clave'; let f = 0;
    for (const x of ['errada', 'errada', 'correcta', 'cerrar', 'errada', 'errada']) {
      if (x === 'errada' && f < 2) f += 1; else if (x === 'errada') e = 'Bloqueada';
      if (x === 'correcta') { f = 0; e = 'En sesión'; }
      if (x === 'cerrar') e = 'Esperando clave';
    }
    return [`${e}, con ${f} fallos`];
  },
  'C4-023': (p) => cumplen(p, (o) => recorrer('Cerrado', filas(p), o.toLowerCase().split(', ')).invalida),
  'C4-024': (p) => {
    const r = recorrer('Prueba', filas(p), ['pagar', 'vencer']);
    return [`${pct(r.estados, 3)} de estados y ${pct(r.usadas, filas(p).length)} de transiciones válidas`];
  },
  // Criterio de aceptación con cálculo
  'C4-028': (p) => cumplen(p, (o) => {
    const [monto, comision] = [...o.matchAll(/de (\d[\d\s]*)/g)].map((x) => num(x[1]));
    return Math.max(monto * 0.02, 3000) === comision;
  }),
  // Caja blanca
  'C4-037': (p) => cumplen(p, (o) => o.includes(`cobertura de sentencia es del ${pct(34, 40)} y quedan ${40 - 34} sentencias`)),
  'C4-040': () => {
    const ejecuta = (monto) => (monto > 100 ? [1, 2, 3, 4, 6] : [1, 2, 3, 6]);
    return [[50, 150].some((m) => ejecuta(m).length === 5) ? '1' : '2'];
  },
  'C4-043': () => [pct(6 + 4, 8 + 4)],
  // Estimación
  'C5-037': () => [`${(350 * 2) / 5} días-persona`],
  'C5-038': () => [`${[30, 42, 38, 46].slice(-3).reduce((a, b) => a + b) / 3} horas-persona`],
  'C5-039': () => { const r = tres(4, 7, 16); return [`${r.E} ± ${r.SD} horas-persona`]; },
  'C5-040': () => { const r = tres(10, 16, 34); return [`Entre ${r.E - r.SD} y ${r.E + r.SD}`]; },
  'C5-041': () => [String((500 * 2) / (3 + 2))],
  // Priorización
  'C5-043': (p) => [orden(filas(p).map((f) => ({ id: f[0], v: f[1] * f[2] })), (x) => -x.v)],
  'C5-044': (p) => [orden(filas(p).map((f) => ({ id: f[0], v: f[1].split(', ').length })), (x) => -x.v)],
  'C5-045': (p) => {
    const quedan = filas(p).map((f) => ({ id: f[0], c: f[1].split(', ') })); const ya = new Set(); const sal = [];
    while (quedan.length) {
      const nuevas = (x) => x.c.filter((k) => !ya.has(k)).length;
      quedan.sort((a, b) => nuevas(b) - nuevas(a));
      const x = quedan.shift(); x.c.forEach((k) => ya.add(k)); sal.push(x.id);
    }
    return [sal[2]];
  },
  'C5-046': (p) => {
    const casos = filas(p).map((f) => ({ id: f[0].slice(0, 3), v: +f[1], de: f[2] })).sort((a, b) => a.v - b.v); const sal = [];
    const poner = (c) => { if (sal.includes(c.id)) return; if (c.de !== '–') poner(casos.find((x) => x.id === c.de)); sal.push(c.id); };
    casos.forEach(poner);
    return [sal.join(', ')];
  },
  'C5-047': (p) => [orden(filas(p).map((f) => ({ id: f[0], v: +f[2] })), (x) => x.v)],
  'C5-048': () => [permutar(['CP1', 'CP2', 'CP3']).filter((x) => x[1] === 'CP3').sort((a, b) => a[0].localeCompare(b[0]))[0].join(', ')],
};
