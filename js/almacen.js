// Todo el avance vive en localStorage, en una sola clave, para exportarlo e importarlo completo.
const CLAVE = 'simulador-ctfl-4';
export const vacio = () => ({
  v: 1,
  ajustes: { intensidad: 2, serio: false, tema: 'auto', sonido: false, quieto: false, minutos: 60 },
  mem: {}, historial: [], enCurso: null, usados: {}, logros: {}, dominados: {},
  ultimaVisita: 0, racha: 0, mejorVals: 0, petalos: 0, avisos: {}, nombre: '', rondas: [{ desde: 0 }],
});
const esObjeto = (x) => x && typeof x === 'object' && !Array.isArray(x);

export function validar(d) {
  if (!esObjeto(d) || d.v !== 1 || !esObjeto(d.mem) || !Array.isArray(d.historial) || !esObjeto(d.ajustes)) throw new Error('El archivo no es una copia de este simulador.');
  if (!d.historial.every((h) => Array.isArray(h.ids) && esObjeto(h.cap) && esObjeto(h.oa) && esObjeto(h.k) && esObjeto(h.resp) && typeof h.porcentaje === 'number')) throw new Error('El historial del archivo está incompleto.');
  const b = vacio();
  const limpio = {};
  for (const k of Object.keys(b)) limpio[k] = k in d ? d[k] : b[k];
  const a = { ...b.ajustes };
  if ([1, 2, 3].includes(d.ajustes.intensidad)) a.intensidad = d.ajustes.intensidad;
  if (['auto', 'claro', 'oscuro'].includes(d.ajustes.tema)) a.tema = d.ajustes.tema;
  if ([60, 75].includes(d.ajustes.minutos)) a.minutos = d.ajustes.minutos;
  for (const k of ['serio', 'sonido', 'quieto']) a[k] = d.ajustes[k] === true;
  limpio.ajustes = a;
  for (const h of limpio.historial) for (const k of ['puntaje', 'total', 'porcentaje', 'minutos', 'usado', 'fecha']) h[k] = Number(h[k]) || 0;
  for (const k of ['mejorVals', 'racha', 'petalos', 'ultimaVisita']) limpio[k] = Number(limpio[k]) || 0;
  limpio.nombre = String(limpio.nombre || '').slice(0, 80);
  const N = limpio.historial.length, ent = (x) => Number.isInteger(x) && x >= 0 && x <= N;
  limpio.rondas = (Array.isArray(limpio.rondas) ? limpio.rondas : []).filter((r) => esObjeto(r) && ent(r.desde)).map((r) => {
    const o = { desde: r.desde }, l = r.logro;
    if (esObjeto(l) && ent(l.hasta) && l.hasta > r.desde && Number(l.fecha) > 0) o.logro = { fecha: Number(l.fecha), hasta: l.hasta, codigo: String(l.codigo || '').slice(0, 20) };
    if (['A', 'B'].includes(r.visto)) o.visto = r.visto;
    if (esObjeto(r.examen)) o.examen = { paso: r.examen.paso === true, fecha: Number(r.examen.fecha) || 0 };
    o.version = Number(r.version) || 0;
    return o;
  });
  if (!limpio.rondas.length) limpio.rondas = [{ desde: 0 }];
  return limpio;
}
export let E = vacio();
export let fallaGuardado = false;
export function cargar() {
  try { const t = localStorage.getItem(CLAVE); if (t) E = validar(JSON.parse(t)); } catch { E = vacio(); }
  return E;
}
export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(E)); fallaGuardado = false; } catch { fallaGuardado = true; }
}
export function borrar() { E = vacio(); guardar(); }
export function importar(texto) { E = validar(JSON.parse(texto)); guardar(); }
export const exportar = () => JSON.stringify(E, null, 1);
