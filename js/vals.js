// Vals op. 64 n.º 1 de Chopin (dominio público), compases 1 a 20, sintetizado con Web Audio.
// Notas tomadas de la edición CC0 de Mutopia Project. Cada nota: [midi, corcheas].
const giro = [67, 68, 72, 70];
const giros = (n, desde = 0) => Array.from({ length: n }, (_, i) => [giro[(i + desde) % 4], 1]);
const subida = [70, 72, 73, 75, 77, 78].map((m) => [m, 1]);
const bajaA = [[82, 3], [80, 1], [78, 1], [77, 1], [77, 1], [75, 1], [75, 1], [74, 1], [75, 2]];
const bajaB = [[82, 3], [80, 1], [78, 1], [77, 1], [77, 1], [75, 1], [74, 1], [75, 1], [77, 1], [70, 1]];
const bajaC = [[82, 3], [80, 1], [78, 1], [77, 1], [75, 1], [77, 1], [75, 1], [74, 1], [75, 1], [76, 1]];
const INTRO = [[68, 2], [67, 1], [68, 1], [72, 1], [70, 1], [67, 1], [68, 1], [70, 1], [68, 1], [72, 1], [70, 1], ...giros(12)];
const TEMA = [...giros(18), ...subida, ...bajaA, ...bajaB, ...giros(18), ...subida, ...bajaA, ...bajaC];
const RE = [56, 61, 65], LA = [56, 60, 66], LA2 = [60, 66];
const BAJO = [[49, RE], [53, RE], [49, RE], [53, RE], [44, LA], [51, LA], [44, LA2], [56, LA2], [49, RE], [53, RE], [49, RE], [53, RE], [44, LA], [51, LA], [44, LA], [56, LA2]];
const NEGRA = 60 / 252;
let ctx, salida, temporizador;

function tocar(midi, t, dur, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur * 1.5 + 0.08);
  o.connect(g).connect(salida);
  o.start(t); o.stop(t + dur * 1.5 + 0.1);
}
function melodia(notas, t) {
  for (const [m, d] of notas) { tocar(m, t, (d * NEGRA) / 2, 0.16); t += (d * NEGRA) / 2; }
  return t;
}
export function sonarVals() {
  pararVals();
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  salida = ctx.createGain(); salida.gain.value = 0.55; salida.connect(ctx.destination);
  let t = melodia(INTRO, ctx.currentTime + 0.1);
  const vuelta = () => {
    const ini = t;
    BAJO.forEach(([b, acorde], i) => {
      const c = ini + i * 3 * NEGRA;
      tocar(b, c, NEGRA, 0.13);
      for (const k of [1, 2]) for (const m of acorde) tocar(m, c + k * NEGRA, NEGRA * 0.6, 0.045);
    });
    t = melodia(TEMA, ini);
    temporizador = setTimeout(vuelta, (t - ctx.currentTime - 1) * 1000);
  };
  vuelta();
}
export function pararVals() {
  clearTimeout(temporizador);
  if (salida) { const s = salida; s.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => s.disconnect(), 500); salida = null; }
}
export const _compases = { intro: INTRO, tema: TEMA, bajo: BAJO };
