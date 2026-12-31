// Escenografía de papel recortado: sendero, pagoda, rama de cerezo y bombones. Todo SVG generado aquí.
export const HORAS = ['manana', 'tarde', 'atardecer', 'noche'];
export function horaDelDia(d = new Date()) {
  const h = d.getHours();
  return h >= 5 && h < 12 ? 'manana' : h >= 12 && h < 17 ? 'tarde' : h >= 17 && h < 19 ? 'atardecer' : 'noche';
}
export const ESTACIONES = ['Puerta', 'Puente', 'Casa de té', 'Jardín', 'Biblioteca', 'Mirador'];
const POS = [[95, 668], [292, 604], [98, 520], [288, 318], [104, 232], [262, 118]];

const techo = (w, h, y = 0, c = 'var(--teja)') => `<path d="M${-w} ${y + 5}Q${-w * 0.6} ${y + 1} ${-w * 0.42} ${y - h}H${w * 0.42}Q${w * 0.6} ${y + 1} ${w} ${y + 5}Q0 ${y - 3} ${-w} ${y + 5}z" fill="${c}"/><rect x="${-w * 0.46}" y="${y - h - 4}" width="${w * 0.92}" height="6" rx="2" fill="var(--teja2)"/><path d="M${-w * 0.88} ${y + 2.5}Q0 ${y - 5} ${w * 0.88} ${y + 2.5}" stroke="var(--teja2)" stroke-width="1.5" fill="none"/>`;
const caja = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const shoji = (x, y, w, h, n = 3) => `<g>${caja(x, y, w, h, 'var(--ventana)')}<path d="${Array.from({ length: n - 1 }, (_, i) => `M${x + ((i + 1) * w) / n} ${y}v${h}`).join('')}M${x} ${y + h / 2}h${w}" stroke="var(--madera)" stroke-width="1.6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--madera)" stroke-width="2.5"/></g>`;
const farol = (x, y) => `<g class="farol"><circle cx="${x}" cy="${y + 7}" r="17" class="halo"/><path d="M${x} ${y - 5}v5" stroke="var(--madera)" stroke-width="2"/><rect x="${x - 5}" y="${y}" width="10" height="14" rx="4" fill="var(--farol)"/><path d="M${x - 5} ${y + 5}h10M${x - 5} ${y + 9}h10" stroke="#00000033"/></g>`;

const DIBUJOS = [
  () => `${caja(-36, -44, 7, 50, 'var(--madera)')}${caja(29, -44, 7, 50, 'var(--madera)')}${caja(-29, -30, 13, 36, 'var(--madera2)')}${caja(16, -30, 13, 36, 'var(--madera2)')}${caja(-42, -46, 84, 7, 'var(--madera)')}${techo(56, 22, -48)}<g><title>試験: "examen" en japonés</title><rect x="-17" y="-41" width="34" height="16" rx="1.5" fill="#FBF7F2"/><text x="0" y="-28.500" text-anchor="middle" class="kanji" font-size="13" fill="#1D1F27">試験</text></g>${farol(-46, -36)}${farol(46, -36)}`,
  () => `<path d="M-74 10q36 -14 72 0t76 0v16h-148z" fill="var(--agua)"/><path d="M-60 16q12 -4 24 0M20 18q14 -4 28 0" stroke="#ffffff88" stroke-width="2" fill="none"/><path d="M-58 8Q0 -40 58 8L48 10Q0 -24 -48 10z" fill="var(--madera)"/><path d="M-58 -8Q0 -56 58 -8" stroke="var(--puente)" stroke-width="5" fill="none"/><path d="M-54 6v-16M-34 -8v-15M-12 -16v-16M12 -16v-16M34 -8v-15M54 6v-16" stroke="var(--puente)" stroke-width="4"/>`,
  () => `${caja(-42, -30, 84, 32, 'var(--muro)')}${shoji(-34, -26, 40, 26, 4)}${caja(14, -26, 20, 28, 'var(--madera2)')}<path d="M14 -18h20" stroke="var(--acento)" stroke-width="7"/><path d="M20.500 -20v10M27.500 -20v10" stroke="var(--muro)" stroke-width="1.500"/>${caja(-50, 1, 100, 5, 'var(--madera)')}${techo(58, 28, -32, 'var(--paja)')}${farol(48, -24)}`,
  () => `<ellipse cx="4" cy="4" rx="62" ry="13" fill="var(--grava)"/><path d="M-46 3q50 -9 98 0M-50 8q54 -9 108 0M-30 -2q34 -7 68 0" stroke="var(--grava2)" stroke-width="2" fill="none"/><path d="M-8 4q4 -13 16 -10q10 -4 13 10z" fill="var(--piedra)"/><path d="M-34 6l0 -10h-5v-4h5v-12h-8l12 -10l12 10h-8v12h5v4h-5v10z" fill="var(--piedra)"/><rect x="-34.500" y="-18" width="9" height="8" fill="var(--farol)"/><path d="M44 6q-4 -18 4 -32" stroke="var(--tronco)" stroke-width="6" fill="none"/><g fill="var(--pino)"><ellipse cx="38" cy="-18" rx="19" ry="7"/><ellipse cx="56" cy="-29" rx="19" ry="7"/><ellipse cx="44" cy="-41" rx="14" ry="6"/></g>`,
  () => `${caja(-32, -58, 64, 62, 'var(--muro)')}${caja(-32, -16, 64, 20, '#4A5066')}<path d="M-32 -16l16 20l16 -20l16 20l16 -20M-32 4l16 -20l16 20l16 -20l16 20" stroke="#E9E6DE" stroke-width="2" fill="none"/>${shoji(-10, -48, 20, 16, 2)}${techo(46, 20, -58)}${caja(-46, -28, 92, 0, 'none')}${techo(42, 9, -22)}`,
  () => `${caja(-34, -2, 68, 7, 'var(--madera)')}<path d="M-28 0v-36M28 0v-36M-10 0v-36M10 0v-36" stroke="var(--madera)" stroke-width="5"/><path d="M-32 -12h64M-32 -6h64" stroke="var(--puente)" stroke-width="3"/>${techo(50, 26, -36)}<path d="M0 -66v-10" stroke="var(--dorado)" stroke-width="4" stroke-linecap="round"/>${farol(0, -30)}`,
];

const cerezo = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0q4 -22 -6 -40M0 -18q12 -8 16 -24" stroke="var(--tronco)" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="var(--flor2)"><circle cx="-22" cy="-46" r="17"/><circle cx="22" cy="-48" r="18"/><circle cx="0" cy="-60" r="20"/></g><g fill="var(--flor)"><circle cx="-12" cy="-52" r="14"/><circle cx="12" cy="-58" r="15"/><circle cx="28" cy="-44" r="10"/><circle cx="-28" cy="-42" r="9"/></g></g>`;
function escalera(x1, y1, x2, y2, n) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, w = 25 - 6 * t;
    d += `<path d="M${(x - w).toFixed(1)} ${y.toFixed(1)}h${(2 * w).toFixed(1)}v6h${(-2 * w).toFixed(1)}z" fill="var(--piedra)"/><path d="M${(x - w).toFixed(1)} ${y.toFixed(1)}h${(2 * w).toFixed(1)}" stroke="var(--grava)" stroke-width="2.5"/>`;
  }
  return d;
}

export function sendero(hora, avance = {}, nombres = []) {
  const estaciones = POS.map(([x, y], i) => {
    const c = i + 1, p = Math.round((avance[c] || 0) * 100);
    return `<g class="estacion${p === 100 ? ' lista' : ''}" role="button" tabindex="0" data-ir="capitulo:${c}" aria-label="Capítulo ${c}, ${ESTACIONES[i]}: ${nombres[i] || ''}. ${p} % de los temas dominados. Practicar.">
<rect class="zona" x="${x - 78}" y="${y - 82}" width="156" height="124" rx="16"/>
<g transform="translate(${x} ${y})" class="pieza">${DIBUJOS[i]()}</g>
<g transform="translate(${x} ${y + 25})"><rect x="-58" y="-12" width="116" height="25" rx="4" class="letrero"/><text y="5" text-anchor="middle" class="rotulo">${c}. ${ESTACIONES[i]} · ${p} %</text></g></g>`;
  }).join('');
  const estrellas = [[40, 40], [90, 90], [150, 34], [330, 40], [370, 100], [200, 70], [60, 150], [350, 170], [120, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 2.3}"/>`).join('');
  return `<svg class="sendero" data-hora="${hora}" viewBox="0 0 400 730" role="group" aria-label="Sendero de la academia: seis estaciones, una por capítulo">
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cielo1)"/><stop offset="1" stop-color="var(--cielo2)"/></linearGradient></defs>
<rect width="400" height="730" fill="url(#cielo)"/><g class="estrellas" fill="#FBF7F2">${estrellas}</g><circle class="astro" cx="86" cy="86" r="30" fill="var(--astro)"/>
<path d="M0 60q20 -14 44 -6q14 -18 40 -8q20 -4 26 12h-110z" transform="translate(-10 96)" fill="var(--nube)"/><path d="M0 24q16 -16 38 -8q18 -16 38 0q18 -2 22 12h-98z" transform="translate(300 176)" fill="var(--nube)"/>
<g class="capa"><path d="M0 300L70 210L120 250L200 96Q216 74 236 92L300 190L340 160L400 240V730H0z" fill="var(--monte1)"/><path d="M200 96Q216 74 236 92L262 132L240 122L224 140L206 118L184 128z" fill="var(--nieve)"/></g>
<g class="capa"><path d="M0 390L60 300Q100 226 150 236L196 150Q250 96 330 138L400 210V730H0z" fill="var(--monte2)"/></g>
<g class="capa"><path d="M0 470Q30 260 90 246Q160 240 190 300Q230 330 300 322Q370 320 400 350V730H0z" fill="var(--monte3)"/></g>
<g class="capa"><path d="M0 560Q60 500 140 522Q230 570 300 590Q360 600 400 560V730H0z" fill="var(--monte4)"/></g>
<g class="capa"><path d="M0 690Q90 660 190 676Q300 640 400 636V730H0z" fill="var(--monte5)"/></g>
${escalera(150, 664, 232, 624, 3)}${escalera(232, 590, 158, 548, 3)}${escalera(150, 500, 262, 352, 11)}${escalera(226, 304, 164, 262, 4)}${escalera(164, 214, 222, 150, 5)}
${cerezo(372, 520, 1.1)}${cerezo(26, 640, 1.05)}${cerezo(370, 262, 0.75)}${cerezo(28, 452, 0.85)}${cerezo(28, 226, 0.6)}${cerezo(196, 712, 0.8)}
${estaciones}</svg>`;
}

// ---------- Pagoda: un piso por capítulo, una pieza por tema ----------
export function pagoda(pisos, corona) {
  const W = 260; let y = 372, s = '';
  pisos.forEach(({ total, hechas }, i) => {
    const w = 92 - i * 10, h = 32 - i, completo = total > 0 && hechas >= total, ancho = (2 * w) / total;
    y -= h;
    s += `<g class="piso${completo ? ' completo' : ''}"><title>Capítulo ${i + 1}: ${hechas} de ${total} piezas</title>`;
    for (let k = 0; k < total; k++) s += `<rect x="${(W / 2 - w + k * ancho).toFixed(2)}" y="${y}" width="${ancho.toFixed(2)}" height="${h}" class="${k < hechas ? `tabla t${k % 2}` : 'hueco'}"/>`;
    s += `<g transform="translate(${W / 2} ${y})" class="${completo ? 'techo' : 'techo hueco'}">${completo ? techo(w + 26, 15) : `<path d="M${-w - 26} 5Q${-w * 0.8} 1 ${-w * 0.55} -15H${w * 0.55}Q${w * 0.8} 1 ${w + 26} 5z"/>`}</g></g>`;
    y -= 20;
  });
  s += `<g class="${corona ? 'corona' : 'hueco'}"><title>${corona ? 'Corona del techo' : 'Falta la corona: se gana al cumplir el criterio para presentar el examen'}</title><path d="M130 ${y + 4}v-46" ${corona ? 'stroke="var(--dorado)" stroke-width="5"' : ''}/><path d="M118 ${y - 6}h24M120 ${y - 16}h20M122 ${y - 26}h16" ${corona ? 'stroke="var(--dorado)" stroke-width="5" stroke-linecap="round"' : ''}/><circle cx="130" cy="${y - 44}" r="6" ${corona ? 'fill="var(--dorado)"' : ''}/></g>`;
  return `<svg class="pagoda" viewBox="0 0 ${W} 384" role="img" aria-label="Pagoda de papel: ${pisos.reduce((a, p) => a + p.hechas, 0)} de ${pisos.reduce((a, p) => a + p.total, 0)} piezas${corona ? ', con corona' : ''}"><path d="M14 372h232v8H14z" fill="var(--piedra-ui)"/>${s}</svg>`;
}

// ---------- Rama de cerezo como barra de progreso ----------
export function rama(fraccion, etiqueta = 'Progreso') {
  const n = 14, p = Math.round(fraccion * 100), abiertas = Math.floor(fraccion * n + 1e-9);
  const flores = Array.from({ length: n }, (_, i) => {
    const x = 26 + i * 41, base = 39 - x * 0.02, y = base + (i % 2 ? -13 : 12) + Math.sin(i * 1.7) * 3;
    return `<path d="M${x - 6} ${base.toFixed(1)}Q${x - 2} ${y.toFixed(1)} ${x} ${y.toFixed(1)}" class="palo tallo"/>` + (i < abiertas
      ? `<g transform="translate(${x} ${y.toFixed(1)})" class="flor">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5" ry="7.500" transform="rotate(${a})"/>`).join('')}<circle r="3" class="centro"/></g>`
      : `<circle cx="${x}" cy="${y.toFixed(1)}" r="4.500" class="boton"/>`);
  }).join('');
  return `<div class="rama" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${etiqueta}"><svg viewBox="0 0 600 70" aria-hidden="true"><path d="M0 46Q90 30 180 38T360 34T600 24" class="palo"/><path d="M110 36q14 -12 26 -18M300 36q12 12 28 16M470 30q12 -10 24 -20" class="palo fino"/>${flores}<ellipse class="caido" cx="300" cy="20" rx="5" ry="8"/></svg><b>${p} %</b></div>`;
}

export const petalos = () => `<div class="petalos" aria-hidden="true">${[8, 27, 49, 68, 88].map((x, i) => `<i style="left:${x}%;animation-delay:${-i * 3.1}s;animation-duration:${13 + i * 2}s"></i>`).join('')}</div>`;

// ---------- Bombones ----------
const CH = ['#5A3425', '#7B4A32', '#3E241B', '#EADBC4'];
const FORMAS = {
  redondo: (c) => `<circle r="21" fill="${c}"/>`, cuadrado: (c) => `<rect x="-19" y="-19" width="38" height="38" rx="6" fill="${c}"/>`,
  corazon: (c) => `<path d="M0 20Q-30 -2 -18 -16Q-6 -24 0 -9Q6 -24 18 -16Q30 -2 0 20z" fill="${c}"/>`, hexagono: (c) => `<path d="M-21 0l10 -19h22l10 19l-10 19h-22z" fill="${c}"/>`,
  concha: (c) => `<path d="M-21 6Q-16 -20 0 -20T21 6Q12 20 0 18T-21 6z" fill="${c}"/>`, barra: (c) => `<rect x="-23" y="-13" width="46" height="26" rx="6" fill="${c}"/>`,
};
const ADORNOS = {
  hilos: '<path d="M-14 -6l8 -6M-14 6L6 -12M-6 12L14 -8M4 14l10 -8" stroke="#EADBC4" stroke-width="3" stroke-linecap="round"/>', petalo: '<path d="M0 -10q10 9 0 19q-10 -10 0 -19z" fill="#F7C6D9"/>', oro: '<path d="M-6 -5l7 -4l6 6l-5 7l-8 -2z" fill="#C9983A"/>',
  nuez: '<path d="M-9 0q9 -12 18 0q-9 12 -18 0zM0 -6v12" fill="#C08A57" stroke="#7B4A32" stroke-width="2"/>', matcha: '<circle cx="-7" cy="-5" r="3" fill="#A3B45C"/><circle cx="6" cy="-7" r="3.500" fill="#A3B45C"/><circle cx="1" cy="5" r="3" fill="#A3B45C"/><circle cx="-8" cy="7" r="2" fill="#A3B45C"/>',
  onda: '<path d="M-13 0q6 -9 13 0t13 0" stroke="#EADBC4" stroke-width="4" fill="none" stroke-linecap="round"/>', caparazon: '<path d="M0 -12l10 6v12l-10 6l-10 -6v-12zM0 -12v24M-10 -6l20 12M10 -6l-20 12" stroke="#EADBC4" stroke-width="2.500" fill="none"/>',
};
export const LOGROS = {
  primero: ['Primer simulacro', 'Entregaste un simulacro completo', 'redondo', 0, 'hilos'], aprobado: ['Aprobado', 'Pasaste con 26 o más', 'corazon', 1, 'petalo'],
  sobrado: ['Con margen', 'Simulacro de 80 % o más', 'hexagono', 2, 'oro'], perfecto: ['Impecable', 'Simulacro sin un solo fallo', 'corazon', 2, 'oro'],
  racha5: ['Cinco al hilo', 'Cinco aciertos seguidos', 'cuadrado', 1, 'onda'], racha15: ['Quince al hilo', 'Quince aciertos seguidos', 'cuadrado', 2, 'nuez'],
  cerrado: ['Defecto cerrado', 'Una pregunta de Mis errores acertada tres veces', 'hexagono', 1, 'caparazon'], vals: ['Buen paso', 'Seis correctas en el Vals del minuto', 'concha', 0, 'onda'],
  trampas: ['Sin caer', 'Diez o más trampas típicas con 90 %', 'barra', 2, 'matcha'], piso: ['Piso completo', 'Todos los temas de un capítulo', 'barra', 0, 'petalo'],
  dificiles: ['De las duras', 'Diez difíciles acertadas sin adivinar', 'redondo', 2, 'nuez'], listo: ['La cima', 'Cumpliste el criterio para presentar el examen', 'concha', 3, 'oro'],
};
export const bombon = (id, tiene) => {
  const [n, d, f, c, a] = LOGROS[id];
  return `<li class="${tiene ? 'tiene' : ''}"><svg viewBox="-34 -32 68 64" aria-hidden="true"><path d="M-30 -14L-26 26H26L30 -14L22 -20L14 -14L6 -20L-2 -14L-10 -20L-18 -14L-24 -20z" class="capsula"/>${tiene ? `<g>${FORMAS[f](CH[c])}<ellipse cx="-7" cy="-12" rx="7" ry="3" fill="#fff" opacity=".25"/>${ADORNOS[a]}</g>` : '<circle r="15" class="hueco"/>'}</svg><b>${n}</b><span>${d}${tiene ? '' : ' (pendiente)'}</span></li>`;
};
