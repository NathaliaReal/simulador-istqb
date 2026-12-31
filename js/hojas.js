// Diseño de la constancia y del reporte como lista de operaciones. La misma lista pinta la vista previa,
// la imagen y el PDF, así que los tres siempre coinciden. Medidas en puntos; hoja carta de 612 × 792.
import { pct } from './motor.js';
const TINTA = '#1D1F27', TENUE = '#5A5D6B', PAPEL = '#FBF7F2', LINEA = '#D9D2C7', MAG = '#E3087E', MAG2 = '#BF0669', CEREZO = '#F7C6D9', JADE = '#1F8A70', LACA = '#C0392B', FONDO = '#E9E3D9';
// Franja izquierda completa como imagen: así la compresión no deja un recuadro visible alrededor de Regresión.
export const FRANJA = { color: CEREZO, w: 250, h: 612, x: 17, y: 236, lado: 216 };
export const CREDITO = 'Creado por Nathalia Real · QA Tech Leader';
export const AVISO = 'Constancia de práctica. No es un certificado oficial de ISTQB.';

const plano = (s) => s.replace(/\s/gu, ' ');
export const fechaLarga = (t) => plano(new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }));
export const fechaCorta = (t) => plano(new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }));
export const hora = (t) => plano(new Date(t).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true }));
export const fechaArchivo = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const nombreConstancia = (t, ext = 'pdf') => `constancia-simulador-istqb-${fechaArchivo(t)}.${ext}`;
export const nombreReporte = (t, ext = 'pdf') => `reporte-simulador-istqb-${fechaArchivo(t)}.${ext}`;
const pc = (v) => `${v.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`;

// Letras que las fuentes no traen: primero sin tilde ("Š" pasa a "S"); si tampoco, se omiten.
export function imprimible(s, m) {
  let faltan = '';
  const t = [...plano(s.normalize('NFC'))].map((c) => {
    if (m[c.codePointAt(0)]) return c;
    faltan += c;
    return [...c.normalize('NFD')].filter((x) => m[x.codePointAt(0)] && !/\p{M}/u.test(x)).join('');
  }).join('').replace(/ +/g, ' ').trim();
  return { t, faltan };
}
export const medidor = (fuentes) => (s, f, tam) => ([...s].reduce((a, c) => a + (fuentes[f].m[c.codePointAt(0)]?.[1] || 0), 0) * tam) / 1000;

export function partir(s, ancho, medir, f, tam) {
  const r = []; let l = '';
  for (let p of s.split(' ')) {
    if (medir(l ? `${l} ${p}` : p, f, tam) <= ancho) { l = l ? `${l} ${p}` : p; continue; }
    if (l) r.push(l);
    while (medir(p, f, tam) > ancho) { let n = p.length - 1; while (n > 1 && medir(p.slice(0, n), f, tam) > ancho) n--; r.push(p.slice(0, n)); p = p.slice(n); }
    l = p;
  }
  return l ? [...r, l] : r;
}
// Una línea grande si cabe; si no, dos líneas, achicando hasta que entre.
export function ajustarNombre(s, ancho, medir) {
  for (let t = 34; t >= 24; t--) if (medir(s, 'titulo', t) <= ancho) return { tam: t, lineas: [s] };
  for (let t = 24; t > 9; t--) { const l = partir(s, ancho, medir, 'titulo', t); if (l.length <= 2) return { tam: t, lineas: l }; }
  return { tam: 9, lineas: partir(s, ancho, medir, 'titulo', 9).slice(0, 3) };
}

function lienzo(w, h, medir) {
  const ops = [];
  return { ops, w, h,
    rect: (x, y, an, al, o) => ops.push({ t: 'rect', x, y, w: an, h: al, ...o }), linea: (p, borde, grosor = 1) => ops.push({ t: 'linea', p, borde, grosor }),
    circulo: (x, y, r, o) => ops.push({ t: 'circulo', x, y, r, ...o }), imagen: (n, x, y, an, al) => ops.push({ t: 'imagen', n, x, y, w: an, h: al }),
    texto: (s, x, y, tam, { f = 'texto', c = TINTA, a = 'i', giro } = {}) => { const an = medir(s, f, tam); ops.push({ t: 'texto', s, x: a === 'd' ? x - an : a === 'c' ? x - an / 2 : x, y, tam, f, relleno: c, an, giro }); return an; } };
}

// d: { nombre, fecha, codigo, simulacros: [{ fecha, puntaje, total, porcentaje }], cuantos: 'seis simulacros' }
export function constancia(d, medir) {
  const L = lienzo(792, 612, medir), X = 286, A = 792 - X - 44;
  L.rect(0, 0, 792, 612, { relleno: PAPEL });
  L.imagen('regresion', 0, 0, FRANJA.w, FRANJA.h);
  L.rect(250, 0, 4, 612, { relleno: TINTA });
  const g = { x: 125, y: 148, a: -9 };
  L.ops.push({ t: 'rect', x: -98, y: -50, w: 196, h: 100, relleno: PAPEL, borde: MAG, grosor: 7, giro: g }, { t: 'rect', x: -89, y: -41, w: 178, h: 82, borde: MAG, grosor: 1.5, giro: g });
  L.texto('APTO', 0, 1, 42, { f: 'titulo', c: MAG2, a: 'c', giro: g });
  L.texto('PARA EL EXAMEN', 0, 26, 16, { f: 'fuerte', c: MAG2, a: 'c', giro: g });
  L.texto('Código de la constancia', 125, 508, 10.5, { a: 'c' });
  L.texto(d.codigo, 125, 527, 15, { f: 'fuerte', a: 'c' });

  L.texto('Simulador en español del CTFL 4.0', X, 62, 12, { c: TENUE });
  L.texto('Sobreviví a Regresión', X, 108, 41, { f: 'titulo' });
  L.texto('Esta constancia es de', X, 146, 12.5, { c: TENUE });
  const n = ajustarNombre(d.nombre, A, medir), alto = n.tam * 1.16;
  n.lineas.forEach((l, i) => L.texto(l, X, 206 - (n.lineas.length - 1 - i) * alto, n.tam, { f: 'titulo', c: MAG2 }));
  L.linea([[X, 220], [X + A, 220]], TINTA, 1.5);
  const frase = `Completó ${d.cuantos} de práctica del examen ISTQB CTFL 4.0 y cumplió el criterio de preparación el ${fechaLarga(d.fecha)}.`;
  partir(frase, A, medir, 'texto', 13).forEach((l, i) => L.texto(l, X, 246 + i * 18.5, 13));

  const todos = d.simulacros, ver = todos.slice(-24), col = ver.length <= 6 ? 1 : ver.length <= 12 ? 2 : 3;
  const filas = Math.ceil(ver.length / col), aw = (A - (col - 1) * 18) / col, paso = col === 3 ? 17 : 22, tam = [12.5, 11, 9.5][col - 1], y0 = 338;
  L.texto('Simulacros', X, y0 - 20, 14, { f: 'titulo' });
  if (todos.length > 24) L.texto(`Los últimos 24 de ${todos.length}. El promedio los incluye todos.`, X + A, y0 - 20, 9.5, { c: TENUE, a: 'd' });
  ver.forEach((s, i) => {
    const x = X + Math.floor(i / filas) * (aw + 18), y = y0 + (i % filas) * paso + 3, num = todos.length - ver.length + i + 1;
    L.linea([[x, y - paso + 7], [x + aw, y - paso + 7]], LINEA, 0.7);
    L.texto(`${num}`, x, y, tam, { f: 'fuerte' });
    L.texto(col === 1 ? fechaLarga(s.fecha) : fechaCorta(s.fecha), x + (col === 1 ? 26 : 20), y, tam);
    L.texto(pc(s.porcentaje), x + aw, y, tam, { f: 'fuerte', a: 'd' });
    if (col === 1) L.texto(`${s.puntaje} de ${s.total}`, x + aw - 78, y, tam, { c: TENUE, a: 'd' });
  });
  const prom = todos.reduce((s, x) => s + x.porcentaje, 0) / todos.length;
  L.linea([[X, 484], [X + A, 484]], TINTA, 1.5);
  L.texto('Promedio', X, 509, 14, { f: 'titulo' });
  L.texto(pc(Math.round(prom * 10) / 10), X + A, 511, 24, { f: 'titulo', a: 'd' });
  L.texto(CREDITO, X, 556, 12.5, { f: 'fuerte' });
  L.texto(AVISO, X, 574, 11);
  return L;
}

const NIVEL = { K1: 'K1 Recordar', K2: 'K2 Comprender', K3: 'K3 Aplicar' };
// d: { r: resultado, n, est, reforzar: [{ nombre, oa }], evolucion: [{ n, porcentaje }] }
export function reporte({ r, n, est, reforzar, evolucion }, medir) {
  const L = lienzo(612, 792, medir), X = 50, A = 512, fin = X + A;
  const seg = Math.round(r.usado / 1000);
  L.rect(0, 0, 612, 792, { relleno: '#FFFFFF' });
  L.rect(0, 0, 612, 8, { relleno: MAG });
  L.texto('Reporte de resultados', X, 58, 26, { f: 'titulo' });
  L.texto(`Simulacro ${n} de práctica para el ISTQB CTFL 4.0`, X, 79, 12, { c: TENUE });
  L.texto(fechaLarga(r.fecha), fin, 58, 12, { f: 'fuerte', a: 'd' });
  L.texto(`Entregado a las ${hora(r.fecha)}`, fin, 79, 12, { c: TENUE, a: 'd' });

  L.rect(X, 97, A, 72, { relleno: r.aprobado ? '#E2F1EB' : '#FBE9E5' });
  const an = L.texto(`${r.puntaje}`, X + 18, 148, 42, { f: 'titulo' });
  L.texto(`de ${r.total}`, X + 26 + an, 148, 16, { f: 'titulo' });
  const c2 = X + 178, c3 = X + 350;
  L.texto('Resultado', c2, 123, 10.5, { c: TENUE });
  L.texto(r.aprobado ? 'Aprobado' : 'No aprobado', c2, 142, 15, { f: 'fuerte', c: r.aprobado ? '#17705A' : '#B03325' });
  L.texto(`${pc(r.porcentaje)}. Se aprueba con ${est.aprobacion}.`, c2, 158, 10.5);
  L.texto('Tiempo usado', c3, 123, 10.5, { c: TENUE });
  L.texto(`${Math.floor(seg / 60)} min ${seg % 60} s`, c3, 142, 15, { f: 'fuerte' });
  L.texto(`de ${r.minutos} minutos${r.porTiempo ? ', se agotó el tiempo' : ''}`, c3, 158, 10.5);

  const titulo = (t, y) => L.texto(t, X, y, 15, { f: 'titulo' });
  const barra = (t, m, y) => {
    const v = pct(m), x = X + 268, w = 150;
    L.texto(t, X, y, 11.5);
    L.rect(x, y - 8, w, 8, { relleno: FONDO });
    if (v) L.rect(x, y - 8, (w * v) / 100, 8, { relleno: v >= 65 ? JADE : LACA });
    L.linea([[x + w * 0.65, y - 11], [x + w * 0.65, y + 3]], TINTA, 1);
    L.texto(`${m.ok} de ${m.total}`, fin - 42, y, 11, { a: 'd', c: TENUE });
    L.texto(`${v} %`, fin, y, 11.5, { f: 'fuerte', a: 'd' });
  };
  titulo('Por capítulo', 200);
  L.texto('La marca señala el 65 %', fin, 200, 9.5, { c: TENUE, a: 'd' });
  est.capitulos.forEach((c, i) => r.cap[c.id] && barra(`${c.id}. ${c.nombre}`, r.cap[c.id], 222 + i * 20));
  titulo('Por nivel K', 366);
  ['K1', 'K2', 'K3'].forEach((k, i) => r.k[k] && barra(NIVEL[k], r.k[k], 388 + i * 20));
  titulo('Temas por reforzar', 470);
  if (!reforzar.length) L.texto('Ninguno en este simulacro.', X, 492, 11.5);
  reforzar.forEach((t, i) => {
    let s = t.nombre; while (medir(s, 'fuerte', 11.5) > 370) s = `${s.replace(/…$/, '').replace(/\s*\S+$/, '')}…`;
    L.texto(s, X, 492 + i * 20, 11.5, { f: 'fuerte' });
    L.texto(`Syllabus ${t.oa.replace('FL-', '')}`, fin, 492 + i * 20, 11, { c: TENUE, a: 'd' });
  });

  titulo('Evolución', 574);
  L.texto('Porcentaje de cada simulacro. Línea: 65 % para aprobar.', fin, 574, 9.5, { c: TENUE, a: 'd' });
  const y = (v) => 696 - v * 0.9, x = (i) => (evolucion.length > 1 ? X + 48 + (i * (A - 78)) / (evolucion.length - 1) : X + 48 + (A - 78) / 2);
  for (const v of [0, 100]) { L.linea([[X + 30, y(v)], [fin, y(v)]], LINEA, 0.8); L.texto(`${v}`, X + 22, y(v) + 3.5, 9.5, { c: TENUE, a: 'd' }); }
  L.linea([[X + 30, y(65)], [fin, y(65)]], TENUE, 0.8); L.texto('65', X + 22, y(65) + 3.5, 9.5, { c: TENUE, a: 'd' });
  if (evolucion.length > 1) L.linea(evolucion.map((e, i) => [x(i), y(e.porcentaje)]), TINTA, 1.8);
  evolucion.forEach((e, i) => {
    const alto = y(e.porcentaje);
    L.circulo(x(i), alto, 4, { relleno: e.porcentaje >= 65 ? JADE : LACA, borde: '#FFFFFF', grosor: 1.2 });
    const s = `${Math.round(e.porcentaje)}`, a2 = medir(s, 'fuerte', 10), ty = e.porcentaje > 92 ? alto + 15 : alto - 8;
    L.rect(x(i) - a2 / 2 - 1.5, ty - 8.5, a2 + 3, 10.5, { relleno: '#FFFFFF' });
    L.texto(s, x(i), ty, 10, { f: 'fuerte', a: 'c' });
    L.texto(`${e.n}`, x(i), 710, 9.5, { c: TENUE, a: 'c' });
  });

  L.linea([[X, 730], [fin, 730]], LINEA, 1);
  L.texto(CREDITO, X, 748, 10.5, { f: 'fuerte' });
  L.texto('Reporte de práctica. No es un documento oficial de ISTQB ni garantiza el resultado del examen.', X, 763, 9.5, { c: TENUE });
  return L;
}
