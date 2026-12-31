// Regresión, la tortuga auditora. Cada reacción combina partes: ojos, cejas, boca, manos y efectos.
// La animación vive en css/regresion.css, bajo la clase rx-<reacción>.
const TINTA = '#1D1F27', PAPEL = '#FFFDF8', PIEL = '#A3AF62', PIEL2 = '#8C984E', CARA = '#D9DDA6', MAG = '#E3087E', ROJO = '#C0392B', JADE = '#1F8A70';
const borde = `stroke="${PAPEL}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`;
const linea = (d, w = 4, c = TINTA) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const chulo = (x, y, s = 1) => linea(`M${x - 8 * s} ${y}l${6 * s} ${7 * s}l${11 * s} ${-14 * s}`, 4.5 * s, '#C6D3A4');
const equis = (x, y, s = 1) => linea(`M${x - 7 * s} ${y - 7 * s}l${14 * s} ${14 * s}M${x + 7 * s} ${y - 7 * s}l${-14 * s} ${14 * s}`, 4.5 * s, '#F0A79D');
const placa = (d) => `<path d="${d}" fill="#434759" stroke="#5B6077" stroke-width="2" stroke-linejoin="round"/>`;

const caparazon = () => `<g class="rg-caparazon">
<path d="M22 190C14 132 48 88 104 86c58-2 92 40 88 100-1 22-24 34-84 34-58 0-83-8-86-30z" fill="#2B2E3B" ${borde}/>
${placa('M44 122l26-22 26 10-4 32-34 6z')}${placa('M30 158l22-6 14 26-12 24-22-6z')}${placa('M102 108l30-8 26 18-8 28-48-2z')}${placa('M160 126l16 24 4 32-20 10-10-36z')}
${chulo(69, 124)}${equis(48, 177, 0.85)}${chulo(165, 160, 0.7)}
<path d="M24 196c30 14 134 16 166-2l-4 14c-26 18-132 18-158 2z" fill="#656B84"/></g>`;

const OJOS = {
  normal: (x) => ojo(x, 0, 2, 9),
  arriba: (x) => ojo(x, 0, -8, 0),
  lado: (x) => ojo(x, 7, 2, 6),
  abajo: (x) => ojo(x, -3, 8, 14),
  grandes: (x) => `<g class="rg-ojo"><circle cx="${x}" cy="72" r="24" fill="#fff" stroke="${TINTA}" stroke-width="3"/><circle cx="${x}" cy="73" r="5" fill="${TINTA}"/></g>`,
  furia: (x, s) => `<g class="rg-ojo"><circle cx="${x}" cy="74" r="20" fill="#fff" stroke="${TINTA}" stroke-width="3"/><circle cx="${x + 3 * s}" cy="78" r="6" fill="${TINTA}"/><path d="M${x - 23} ${s > 0 ? 50 : 72}L${x + 23} ${s > 0 ? 72 : 50}V44H${x - 23}z" class="rg-parpado-furia" fill="${PIEL}"/></g>`,
  felices: (x) => linea(`M${x - 16} 80q16 -24 32 0`, 6),
  cerrados: (x) => linea(`M${x - 15} 74q15 12 30 0`, 5),
  llorosos: (x) => ojo(x, 0, 2, 4) + `<path d="M${x - 14} 86q14 8 28 0" fill="none" stroke="#7FC4E0" stroke-width="5" stroke-linecap="round"/>`,
};
function ojo(x, dx, dy, parpado) {
  return `<g class="rg-ojo"><circle cx="${x}" cy="74" r="20" fill="#fff" stroke="${TINTA}" stroke-width="3"/>
<g class="rg-pupila"><circle cx="${x + dx}" cy="${74 + dy}" r="9" fill="${TINTA}"/><circle cx="${x + dx + 3}" cy="${71 + dy}" r="3" fill="#fff"/></g>
${parpado ? `<path d="M${x - 21} ${56 + parpado}Q${x} ${52 + parpado} ${x + 21} ${56 + parpado}A21.5 21.5 0 0 0 ${x - 21} ${56 + parpado}z" fill="${PIEL2}" transform="translate(0 ${parpado * 0.35})"/>` : ''}
<path class="rg-parpadeo" d="M${x - 21} 74a21 21 0 0 1 42 0a21 21 0 0 1 -42 0z" fill="${PIEL2}"/></g>`;
}
const CEJAS = {
  serias: linea('M92 47l30 3M156 50l30 -5', 6), furia: linea('M90 40l36 17M188 40l-36 17', 9), altas: linea('M90 40q16 -12 32 -4M156 36q16 -8 32 4', 6),
  una: linea('M92 50l30 2M154 40q16 -14 34 -4', 6), tristes: linea('M92 50q14 -4 28 -12M186 50q-14 -4 -28 -12', 6), nada: '',
};
const BOCAS = {
  seria: linea('M122 121q16 -7 32 0', 5),
  grito: `<path d="M108 128q2 -22 31 -22t31 22q-2 20 -31 20t-31 -20z" fill="#5B1520" stroke="${TINTA}" stroke-width="3"/><path d="M114 116h50l-4 8h-42z" fill="#fff"/><ellipse cx="139" cy="141" rx="14" ry="6" fill="#E57373"/>`,
  risa: `<path d="M106 110h66q-2 36 -33 36t-33 -36z" fill="#5B1520" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M110 112h58l-2 8h-54z" fill="#fff"/><ellipse cx="139" cy="137" rx="16" ry="7" fill="#E57373"/>`,
  sonrisa: linea('M118 114q20 16 42 -2', 5),
  o: `<ellipse cx="139" cy="125" rx="9" ry="12" fill="#5B1520" stroke="${TINTA}" stroke-width="3"/>`,
  bostezo: `<ellipse class="rg-bostezo" cx="139" cy="124" rx="17" ry="20" fill="#5B1520" stroke="${TINTA}" stroke-width="3"/>`,
  torcida: linea('M120 122q10 -8 18 -1t18 -4', 5),
  triste: linea('M120 125q19 -14 38 0', 5),
};
const gafas = (punta) => `<g class="rg-gafas"${punta ? ' transform="translate(0 9)"' : ''}><rect x="93" y="92" width="38" height="19" rx="9" fill="#ffffff66" stroke="${TINTA}" stroke-width="4"/><rect x="147" y="92" width="38" height="19" rx="9" fill="#ffffff66" stroke="${TINTA}" stroke-width="4"/>${linea('M131 99q8 -5 16 0M93 99l-14 -9M185 99l14 -9')}</g>`;

function cabeza(r, id) {
  const forma = 'M70 80C70 40 100 20 139 20s70 20 70 60c0 22-8 34-14 44-10 20-30 30-56 30s-46-10-56-30c-6-10-13-22-13-44z';
  return `<g class="rg-cabeza"><path d="M112 140h54v34h-54z" fill="${PIEL2}"/>
<clipPath id="${id}"><path d="${forma}"/></clipPath><path d="${forma}" fill="${PIEL}" ${borde}/>
<path d="M88 104q2 -20 51 -20t51 20q-2 46 -51 46t-51 -46z" fill="${CARA}"/>
<g fill="${PIEL2}"><ellipse cx="118" cy="33" rx="9" ry="5"/><ellipse cx="142" cy="29" rx="6" ry="4"/><ellipse cx="162" cy="35" rx="8" ry="5"/></g>
${r.rojo ? `<g clip-path="url(#${id})"><rect class="rg-rojo" x="60" y="14" width="160" height="146" fill="#D8402F" opacity=".82"/></g>` : ''}
${r.rubor ? '<g fill="#F19AA5" opacity=".8"><ellipse cx="88" cy="108" rx="11" ry="7"/><ellipse cx="190" cy="108" rx="11" ry="7"/></g>' : ''}
<path d="M133 109v2M145 109v2" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>
${BOCAS[r.boca || 'seria']}<g class="rg-ojos">${OJOS[r.ojos || 'normal'](108, 1)}${OJOS[r.ojos || 'normal'](170, -1)}</g>
${gafas(r.punta)}<g class="rg-cejas">${CEJAS[r.cejas || 'serias']}</g>
${r.pijama ? `<g class="rg-gorro"><path d="M82 48Q100 -4 160 6q50 8 66 58q-22 -22 -34 -20Q140 16 82 48z" fill="#6E7FB8" ${borde}/><path d="M78 50Q136 14 200 46l-3 12Q138 28 82 62z" fill="#F7C6D9"/><circle cx="224" cy="68" r="10" fill="#FBF7F2"/><g fill="#FBF7F2"><circle cx="130" cy="16" r="3"/><circle cx="166" cy="22" r="3"/><circle cx="192" cy="32" r="3"/></g></g>` : ''}
${r.telaranas ? `<g stroke="#F4F2EA" stroke-width="2.6" fill="none"><path d="M70 74L120 22M70 74L98 24M70 74L84 40M112 30q-8 -4 -14 -2t-12 14q-8 6 -10 16M98 44q-6 -4 -10 0t-8 12"/></g><g class="rg-arana"><path d="M196 30v66" stroke="#9AA0B5" stroke-width="2"/><circle cx="196" cy="100" r="6" fill="${TINTA}"/><path d="M188 95l-5 -4M188 101h-6M204 95l5 -4M204 101h6" stroke="${TINTA}" stroke-width="2"/></g>` : ''}</g>`;
}

const mango = `<g class="rg-sello"><path d="M205 178l0 -22q-9 -4 -9 -13a13 13 0 0 1 26 0q0 9 -9 13v22z" fill="${MAG}" ${borde}/><rect x="190" y="176" width="38" height="13" rx="4" fill="#A3055A"/><rect x="194" y="189" width="30" height="5" rx="2" fill="${MAG}"/></g>`;
const MANOS_D = {
  sello: `<g class="rg-brazo-d"><path d="M168 172q22 -2 38 -14" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="M168 172q22 -2 38 -14" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/>${mango}<circle cx="209" cy="162" r="11" fill="${PIEL}"/></g>`,
  te: `<g class="rg-brazo-d"><path d="M166 176q22 6 40 -4" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="M166 176q22 6 40 -4" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/><path d="M194 146h34l-4 30q-13 6 -26 0z" fill="#7E9E8C" ${borde}/><ellipse cx="211" cy="147" rx="17" ry="5" fill="#C9D77E"/><g class="rg-humito">${linea('M204 136q-5 -7 0 -14t0 -12M217 136q-5 -7 0 -14t0 -12', 3, '#A9AEBF')}</g><circle cx="200" cy="170" r="10" fill="${PIEL}"/></g>`,
  chocolate: `<g class="rg-brazo-d"><path d="M166 176q22 6 40 -4" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="M166 176q22 6 40 -4" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/><path d="M224 156q16 0 14 11t-17 9" fill="none" stroke="#F7C6D9" stroke-width="6"/><path d="M194 146h34v28q-17 8 -34 0z" fill="#F7C6D9" ${borde}/><ellipse cx="211" cy="147" rx="17" ry="5" fill="#5A3425"/><g class="rg-humito">${linea('M204 136q-5 -7 0 -14t0 -12M217 136q-5 -7 0 -14t0 -12', 3, '#A9AEBF')}</g><circle cx="200" cy="170" r="10" fill="${PIEL}"/></g>`,
};
const brazo = (d) => `<path d="${d}" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/>`;
Object.assign(MANOS_D, {
  nada: '',
  tapa: `<g class="rg-brazo-d rg-tapa">${brazo('M172 182q22 -20 -14 -48')}<ellipse cx="142" cy="124" rx="24" ry="14" fill="${PIEL}" ${borde}/><path d="M130 118v11M142 116v13M154 118v11" stroke="${PIEL2}" stroke-width="3" stroke-linecap="round"/></g>`,
  dorado: `<g class="rg-brazo-d">${brazo('M166 176q24 4 42 -8')}<path d="M186 146L191 176H235L240 146L232 140L224 146L216 140L208 146L200 140L192 146z" fill="#F7C6D9" ${borde}/><path d="M192 148a21 21 0 0 1 42 0q0 12 -21 12t-21 -12z" fill="#C9983A" stroke="#8F6A1F" stroke-width="2.5"/><path d="M200 142q5 -9 14 -9" stroke="#FFF1C9" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="206" cy="172" r="10" fill="${PIEL}"/></g>`,
});
// Van delante de todo el cuerpo, porque ocupan las dos manos.
const FRENTE = {
  carpeta: `<g class="rg-carpeta">${brazo('M100 172q-34 0 -52 12')}${brazo('M172 172q26 0 42 12')}<path d="M34 152l96 8l96 -8v70l-96 8l-96 -8z" fill="${MAG}" ${borde}/><path d="M42 146l88 10v66l-88 -9z" fill="#FBF7F2" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M218 146l-88 10v66l88 -9z" fill="#FBF7F2" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M54 162l62 7M54 175l62 7M54 188l44 5M206 162l-62 7M206 175l-62 7M206 188l-44 5" stroke="#9AA0B5" stroke-width="4" stroke-linecap="round"/><path class="rg-pagina" d="M130 156l84 -11v66l-84 11z" fill="#FFFDF8" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="188" r="11" fill="${PIEL}" ${borde}/><circle cx="222" cy="188" r="11" fill="${PIEL}" ${borde}/></g>`,
  aplauso: `<g class="rg-palma-i">${brazo('M100 178q4 16 22 12')}<path d="M122 200q-10 -14 -1 -29q8 -8 14 1q5 18 -3 28q-6 4 -10 0z" fill="${PIEL}" ${borde}/></g><g class="rg-palma-d">${brazo('M172 178q-4 16 -20 12')}<path d="M150 200q10 -14 1 -29q-8 -8 -14 1q-5 18 3 28q6 4 10 0z" fill="${PIEL}" ${borde}/></g>`,
};
const brazoI = (extra = '') => `<g class="rg-brazo-i"><path d="M106 174q-20 4 -30 20" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="M106 174q-20 4 -30 20" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/>${extra}</g>`;
const MANOS_I = {
  nada: brazoI(),
  libreta: brazoI(`<g class="rg-libreta" transform="rotate(-8 70 190)"><rect x="44" y="164" width="46" height="54" rx="4" fill="#FBF7F2" stroke="${TINTA}" stroke-width="3"/><path d="M44 172h46" stroke="${MAG}" stroke-width="4"/><path class="rg-escribe" pathLength="1" d="M51 184h31M51 194h26M51 204h29" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/><circle cx="90" cy="196" r="9" fill="${PIEL}"/></g>`),
  hoja: brazoI(`<g class="rg-hoja"><rect x="38" y="160" width="46" height="56" rx="4" fill="#FBF7F2" stroke="${TINTA}" stroke-width="3"/><path d="M46 174h28M46 184h22" stroke="#9AA0B5" stroke-width="4" stroke-linecap="round"/>${linea('M52 196l14 12M66 196l-14 12', 5, ROJO)}<circle cx="82" cy="198" r="9" fill="${PIEL}"/></g>`),
  reloj: `<g class="rg-brazo-i"><path d="M106 178q-26 -2 -36 -22" fill="none" stroke="${PAPEL}" stroke-width="26" stroke-linecap="round"/><path d="M106 178q-26 -2 -36 -22" fill="none" stroke="${PIEL}" stroke-width="18" stroke-linecap="round"/><circle cx="74" cy="160" r="13" fill="#FBF7F2" stroke="${TINTA}" stroke-width="4"/><path d="M74 152v8l6 3" stroke="${TINTA}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
};

MANOS_I.vacia = '';
MANOS_I.senala = `<g class="rg-brazo-i rg-senala">${brazo('M106 176q-34 4 -62 -14')}<path d="M44 162L18 152" stroke="${PAPEL}" stroke-width="17" stroke-linecap="round"/><path d="M44 162L18 152" stroke="${PIEL}" stroke-width="9" stroke-linecap="round"/><circle cx="46" cy="163" r="11" fill="${PIEL}"/></g>`;

const impacto = (txt, color) => `<g class="rg-impacto"><g transform="rotate(-10 48 62)"><rect x="4" y="34" width="88" height="54" rx="8" fill="${PAPEL}" stroke="${color}" stroke-width="7"/><text x="48" y="75" text-anchor="middle" font-family="Kaisei Tokumin,Georgia,serif" font-weight="700" font-size="38" fill="${color}">${txt}</text></g></g>`;
const nube = (x, y, s) => `<g class="rg-vapor" style="--s:${s}"><path d="M${x} ${y}q${12 * s} -14 ${26 * s} -4q${18 * s} -2 ${16 * s} 12q${-2 * s} 14 ${-20 * s} 10q${-18 * s} 6 ${-22 * s} -18z" fill="#fff" stroke="#A9AEBF" stroke-width="3"/></g>`;
const FX = {
  no: impacto('NO', ROJO), ok: impacto('OK', JADE),
  vapor: nube(206, 52, 1) + nube(72, 52, -1) + `<g class="rg-lineas">${linea('M139 8v-14M100 14l-8 -14M178 14l8 -14', 5, ROJO)}</g>`,
  gota: '<path class="rg-gota" d="M210 34q14 22 0 27q-14 -5 0 -27z" fill="#8CCBE6" stroke="#fff" stroke-width="3"/>',
  suspiro: `<g class="rg-suspiro">${linea('M206 112q12 -6 18 2t14 0M208 124q8 -3 14 1', 4, '#A9AEBF')}</g>`,
  lagrima: '<path class="rg-lagrima" d="M186 90q12 18 0 23q-12 -5 0 -23z" fill="#8CCBE6" stroke="#fff" stroke-width="2"/>',
  zzz: '<g class="rg-zzz" font-family="Kaisei Tokumin,Georgia,serif" font-weight="700" fill="#7C83A0"><text x="196" y="40" font-size="24">z</text><text x="212" y="22" font-size="30">Z</text></g>',
  brillo: `<g class="rg-lineas">${linea('M30 60l-14 -6M34 36l-10 -12M58 20l-2 -14M232 96l12 -4M226 40l10 -10', 5, '#C9983A')}</g>`,
  dramatico: `<g class="rg-rayos" stroke="#9AA0B5" stroke-width="3" opacity=".55"><path d="M10 -6v60M26 -6v38M42 -6v52M60 -6v26M206 -6v28M222 -6v48M238 -6v34"/></g>`,
  confeti: `<g class="rg-confeti">${[[20, MAG], [48, JADE], [76, '#C9983A'], [110, '#F7C6D9'], [160, MAG], [190, '#C9983A'], [216, JADE], [234, '#F7C6D9']].map(([x, c], i) => `<rect x="${x}" y="-6" width="9" height="13" rx="2" fill="${c}" style="--n:${i}"/>`).join('')}</g>`,
  notas: `<g class="rg-lineas" fill="${MAG}">${[[24, 40], [222, 30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5"/><path d="M${x + 5} ${y}v-24l12 5" fill="none" stroke="${MAG}" stroke-width="4"/>`).join('')}</g>`,
};

export const REACCIONES = {
  quieta: { nombre: 'Espera', dur: 0 },
  bosteza: { nombre: 'Bosteza', dur: 1800, ojos: 'cerrados', cejas: 'altas', boca: 'bostezo' },
  reloj: { nombre: 'Mira el reloj', dur: 1800, ojos: 'abajo', cejas: 'una', mi: 'reloj' },
  dormida: { nombre: 'Se duerme', dur: 0, ojos: 'cerrados', cejas: 'nada', fx: ['zzz'] },
  enojo: { nombre: 'Enojo', dur: 1700, ojos: 'furia', cejas: 'furia', boca: 'grito', rojo: true, fx: ['vapor', 'no'] },
  verguenza: { nombre: 'Vergüenza ajena', dur: 1500, cueva: true, fx: ['dramatico'] },
  incredulidad: { nombre: 'Incredulidad', dur: 1800, ojos: 'normal', cejas: 'una', boca: 'torcida', mi: 'hoja', fx: ['gota'] },
  decepcion: { nombre: 'Decepción', dur: 1800, ojos: 'abajo', cejas: 'tristes', boca: 'triste', mi: 'libreta', fx: ['suspiro'] },
  patasarriba: { nombre: 'Patas arriba', dur: 1600, ojos: 'arriba', cejas: 'altas', boca: 'seria' },
  risa: { nombre: 'Risa', dur: 1600, ojos: 'felices', cejas: 'altas', boca: 'risa', rubor: true, fx: ['ok'] },
  sorpresa: { nombre: 'Sorpresa', dur: 1400, ojos: 'grandes', cejas: 'altas', boca: 'o', fx: ['brillo'] },
  orgullo: { nombre: 'Orgullo disimulado', dur: 1800, ojos: 'lado', cejas: 'una', boca: 'sonrisa', rubor: true, doble: true },
  baile: { nombre: 'Racha', dur: 1800, ojos: 'felices', cejas: 'altas', boca: 'sonrisa', rubor: true, fx: ['notas'] },
  telaranas: { nombre: 'Vuelves después de días', dur: 1600, ojos: 'normal', cejas: 'una', telaranas: true },
  aprueba: { nombre: 'Apruebas', dur: 1800, ojos: 'lado', cejas: 'tristes', boca: 'sonrisa', rubor: true, fx: ['confeti', 'lagrima'] },
  reprueba: { nombre: 'Repruebas', dur: 1400, ojos: 'normal', cejas: 'tristes', boca: 'sonrisa', md: 'te' },
  entrega: { nombre: 'Entrega del simulacro', dur: 1500, ojos: 'abajo', cejas: 'serias', mi: 'libreta', fx: ['dramatico'] },
  pijama: { nombre: 'Pijama y chocolate', dur: 1500, ojos: 'normal', cejas: 'una', pijama: true, md: 'chocolate' },
  adormir: { nombre: 'Manda a dormir', dur: 1500, ojos: 'cerrados', cejas: 'serias', boca: 'bostezo', pijama: true, md: 'chocolate', fx: ['zzz'] },
  revisa: { nombre: 'Final: revisa la carpeta', dur: 0, ojos: 'abajo', cejas: 'furia', punta: true, mi: 'vacia', md: 'nada', frente: 'carpeta' },
  molesta: { nombre: 'Final: no encuentra nada', dur: 1600, ojos: 'furia', cejas: 'furia', boca: 'triste', punta: true, md: 'nada', mi: 'vacia', frente: 'carpeta', fx: ['suspiro'] },
  escapa: { nombre: 'Final: esconde la sonrisa', dur: 2400, ojos: 'lado', cejas: 'una', boca: 'sonrisa', rubor: true, md: 'tapa' },
  rendida: { nombre: 'Final: se rinde', dur: 2200, ojos: 'felices', cejas: 'altas', boca: 'risa', rubor: true, fx: ['lagrima', 'brillo'] },
  despide: { nombre: 'Final: bombón y puerta', dur: 1500, ojos: 'normal', cejas: 'una', boca: 'sonrisa', rubor: true, mi: 'senala', md: 'dorado' },
  aplaude: { nombre: 'Final: aplaude despacio', dur: 0, ojos: 'normal', cejas: 'una', boca: 'seria', mi: 'vacia', md: 'nada', frente: 'aplauso' },
  ofrece: { nombre: 'Final: pasa un té', dur: 1400, ojos: 'normal', cejas: 'altas', boca: 'sonrisa', md: 'te' },
};

let serie = 0;
export function dibujar(nombre = 'quieta', { intenso = false } = {}) {
  const r = REACCIONES[nombre], id = `rg${++serie}`;
  const cueva = `<g class="rg-cueva"><path d="M62 172c0-34 18-52 46-52s46 18 46 52c0 18-20 26-46 26s-46-8-46-26z" fill="#14151C" stroke="#656B84" stroke-width="6"/><g class="rg-asoma"><circle cx="90" cy="162" r="15" fill="#fff"/><circle cx="126" cy="162" r="15" fill="#fff"/><circle cx="94" cy="166" r="7" fill="${TINTA}"/><circle cx="122" cy="166" r="7" fill="${TINTA}"/><path d="M74 152l32 0M110 152l32 0" stroke="${PIEL2}" stroke-width="9"/></g></g>`;
  return `<svg class="regresion rx-${nombre}${intenso ? ' intenso' : ''}" viewBox="-8 -14 260 256" role="img" aria-label="Regresión, la tortuga auditora: ${r.nombre.toLowerCase()}">
<ellipse class="rg-sombra" cx="124" cy="228" rx="92" ry="9" fill="#1D1F27" opacity=".16"/>
${r.fx?.includes('dramatico') ? FX.dramatico : ''}
<g class="rg-todo">${r.cueva ? '' : `<path class="rg-cola" d="M30 204q-18 4 -26 16q18 2 34 -6z" fill="${PIEL}" ${borde}/>`}${caparazon()}
${r.cueva ? cueva : `<g class="rg-pies"><ellipse class="rg-pie-i" cx="106" cy="220" rx="21" ry="12" fill="${PIEL}" ${borde}/><ellipse class="rg-pie-d" cx="164" cy="220" rx="21" ry="12" fill="${PIEL}" ${borde}/></g>
<path class="rg-panza" d="M98 176q0 -28 38 -28t38 28q2 42 -38 42t-38 -42z" fill="${CARA}" ${borde}/>${linea('M106 180h60M108 196h56', 3, '#BFC588')}
${r.pijama ? `<path d="M98 172q0 -20 38 -20t38 20v30q-38 12 -76 0z" fill="#6E7FB8"/><g fill="#FBF7F2"><circle cx="136" cy="168" r="3"/><circle cx="136" cy="182" r="3"/><circle cx="136" cy="196" r="3"/></g>` : ''}
${MANOS_I[r.mi || 'nada']}${cabeza(r, id)}${MANOS_D[r.md || 'sello']}${r.frente ? FRENTE[r.frente] : ''}`}</g>
${(r.fx || []).filter((f) => f !== 'dramatico').map((f) => FX[f]).join('')}</svg>`;
}

// De espaldas, para la secuencia de aprobación.
export const deEspaldas = () => `<svg class="regresion rx-espaldas" viewBox="-8 -14 260 256" aria-hidden="true"><g class="rg-todo"><path d="M70 90C70 46 96 26 126 26s56 20 56 64z" fill="${PIEL}" ${borde}/><path d="M66 74l-10 10M186 74l10 10" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/><ellipse cx="92" cy="224" rx="20" ry="11" fill="${PIEL}" ${borde}/><ellipse cx="160" cy="224" rx="20" ry="11" fill="${PIEL}" ${borde}/><path d="M36 170c0-56 36-92 90-92s90 36 90 92c0 34-30 50-90 50s-90-16-90-50z" fill="#2B2E3B" ${borde}/>${placa('M100 100h52l16 34-42 24-42-24z')}${placa('M62 122l22 18 34 22-10 40-46-14z')}${placa('M190 122l-22 18-34 22 10 40 46-14z')}${chulo(126, 128, 1.4)}${equis(86, 170, 1.1)}${chulo(166, 172, 1.1)}<path d="M126 219l-9 12h18z" fill="${PIEL}"/></g></svg>`;

// ---------- Elección de la reacción ----------
let ultima = '';
const sinRepetir = (lista) => {
  const op = lista.filter((x) => x !== ultima);
  return (ultima = (op.length ? op : lista)[Math.floor(Math.random() * (op.length || lista.length))]);
};
export function reaccionPara({ ok, repetida, racha, adivinada, dificultad, seg, cambio }) {
  if (!ok) {
    if (repetida && ultima !== 'patasarriba') return sinRepetir(['patasarriba']);
    if (cambio) return sinRepetir(['incredulidad', 'decepcion']);
    if (dificultad === 1 || seg <= 4) return sinRepetir(['enojo', 'verguenza', 'incredulidad']);
    if (dificultad === 3) return sinRepetir(['decepcion', 'incredulidad']);
    return sinRepetir(['enojo', 'verguenza', 'incredulidad', 'decepcion']);
  }
  if ([5, 10, 15].includes(racha)) return sinRepetir(['baile']);
  if (dificultad === 3 || adivinada) return sinRepetir(['sorpresa', 'risa']);
  return sinRepetir(['risa', 'orgullo', 'sorpresa']);
}

// La misma tortuga como imagen fija, para la constancia: sin hojas de estilo, el párpado animado quedaría cerrado.
export const comoImagen = (nombre, lado) => dibujar(nombre).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${Math.round((lado * 256) / 260)}" `).replace('>', '><style>.rg-parpadeo{display:none}</style>');
