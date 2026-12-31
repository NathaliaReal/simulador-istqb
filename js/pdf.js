// Escritor de PDF mínimo: una hoja, letras TrueType incrustadas y texto que se puede seleccionar y buscar.
// Recibe las mismas operaciones que se dibujan en la vista previa (js/hojas.js). No envía nada a ningún servidor.
const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0');
const num = (n) => +n.toFixed(3);
const utf16 = (s) => `<FEFF${[...Array(s.length).keys()].map((i) => hex(s.charCodeAt(i))).join('')}>`;
const color = (c) => [1, 3, 5].map((i) => num(parseInt(c.slice(i, i + 2), 16) / 255)).join(' ');

function circulo(x, y, r) {
  const k = r * 0.5523, p = (...v) => v.map(num).join(' ');
  return `${p(x + r, y)} m ${p(x + r, y + k, x + k, y + r, x, y + r)} c ${p(x - k, y + r, x - r, y + k, x - r, y)} c ${p(x - r, y - k, x - k, y - r, x, y - r)} c ${p(x + k, y - r, x + r, y - k, x + r, y)} c h`;
}

export function crearPDF(hoja, fuentes, imagenes, { titulo, fecha = new Date() }) {
  const { w, h, ops } = hoja, usados = {}, partes = [], pos = [];
  let largo = 0;
  const poner = (x) => { const b = typeof x === 'string' ? Uint8Array.from(x, (c) => c.charCodeAt(0) & 255) : x; partes.push(b); largo += b.length; };
  const objeto = (n, dic, datos) => {
    pos[n] = largo; poner(`${n} 0 obj\n`);
    if (datos) { poner(`<<${dic}/Length ${datos.length}>>\nstream\n`); poner(datos); poner('\nendstream'); } else poner(dic);
    poner('\nendobj\n');
  };
  // Contenido: el PDF mide desde abajo, así que se voltea y se escribe el texto con una matriz que lo endereza.
  let c = `1 0 0 -1 0 ${h} cm\n`;
  for (const o of ops) {
    c += 'q ';
    if (o.giro) { const a = (o.giro.a * Math.PI) / 180, co = Math.cos(a), se = Math.sin(a), { x, y } = o.giro; c += `${num(co)} ${num(se)} ${num(-se)} ${num(co)} ${num(x)} ${num(y)} cm `; }
    if (o.relleno) c += `${color(o.relleno)} rg `;
    if (o.borde) c += `${color(o.borde)} RG ${o.grosor || 1} w 1 J 1 j `;
    const fin = o.relleno && o.borde ? 'B' : o.relleno ? 'f' : 'S';
    if (o.t === 'rect') c += `${num(o.x)} ${num(o.y)} ${num(o.w)} ${num(o.h)} re ${fin}`;
    else if (o.t === 'circulo') c += `${circulo(o.x, o.y, o.r)} ${fin}`;
    else if (o.t === 'linea') c += `${o.p.map(([x, y], i) => `${num(x)} ${num(y)} ${i ? 'l' : 'm'}`).join(' ')} S`;
    else if (o.t === 'imagen') c += `${num(o.w)} 0 0 ${num(-o.h)} ${num(o.x)} ${num(o.y + o.h)} cm /${o.n} Do`;
    else if (o.t === 'texto') {
      const f = fuentes[o.f], u = (usados[o.f] ||= new Map());
      const g = [...o.s].map((ch) => { const cp = ch.codePointAt(0), m = f.m[cp]; if (!m) return ''; u.set(m[0], [cp, m[1]]); return hex(m[0]); }).join('');
      c += `BT /${o.f} ${num(o.tam)} Tf 1 0 0 -1 ${num(o.x)} ${num(o.y)} Tm <${g}> Tj ET`;
    }
    c += ' Q\n';
  }
  const nf = Object.keys(usados), ni = Object.keys(imagenes);
  const bf = (i) => 6 + i * 5, bi = (i) => 6 + nf.length * 5 + i;
  poner('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');
  objeto(1, `<</Type/Catalog/Pages 2 0 R/Lang(es-CO)/ViewerPreferences<</DisplayDocTitle true>>>>`);
  objeto(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  objeto(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Contents 4 0 R/Resources<</Font<<${nf.map((k, i) => `/${k} ${bf(i)} 0 R`).join('')}>>/XObject<<${ni.map((k, i) => `/${k} ${bi(i)} 0 R`).join('')}>>>>>>`);
  objeto(4, '', Uint8Array.from(c, (x) => x.charCodeAt(0)));
  const d2 = (n) => String(n).padStart(2, '0'), z = -fecha.getTimezoneOffset(), za = Math.abs(z);
  objeto(5, `<</Title ${utf16(titulo)}/Creator ${utf16('Simulador CTFL 4.0')}/CreationDate(D:${fecha.getFullYear()}${[fecha.getMonth() + 1, fecha.getDate(), fecha.getHours(), fecha.getMinutes(), fecha.getSeconds()].map(d2).join('')}${z < 0 ? '-' : '+'}${d2(Math.floor(za / 60))}'${d2(za % 60)}')>>`);
  nf.forEach((k, i) => {
    const f = fuentes[k], n = bf(i), g = [...usados[k]].sort((a, b) => a[0] - b[0]), nom = `SIMULA+${f.nombre}`;
    objeto(n, `<</Type/Font/Subtype/Type0/BaseFont/${nom}/Encoding/Identity-H/DescendantFonts[${n + 1} 0 R]/ToUnicode ${n + 4} 0 R>>`);
    objeto(n + 1, `<</Type/Font/Subtype/CIDFontType2/BaseFont/${nom}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${n + 2} 0 R/CIDToGIDMap/Identity/DW 1000/W[${g.map(([id, [, a]]) => `${id}[${a}]`).join('')}]>>`);
    objeto(n + 2, `<</Type/FontDescriptor/FontName/${nom}/Flags 4/FontBBox[${f.caja.join(' ')}]/ItalicAngle 0/Ascent ${f.asc}/Descent ${f.desc}/CapHeight 700/StemV 90/FontFile2 ${n + 3} 0 R>>`);
    objeto(n + 3, `/Length1 ${f.datos.length}`, f.datos);
    const tr = [];
    for (let j = 0; j < g.length; j += 100) { const t = g.slice(j, j + 100); tr.push(`${t.length} beginbfchar\n${t.map(([id, [cp]]) => `<${hex(id)}><${hex(cp)}>`).join('\n')}\nendbfchar`); }
    const cmap = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry(Adobe)/Ordering(UCS)/Supplement 0>> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000><FFFF>\nendcodespacerange\n${tr.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
    objeto(n + 4, '', Uint8Array.from(cmap, (x) => x.charCodeAt(0)));
  });
  ni.forEach((k, i) => objeto(bi(i), `/Type/XObject/Subtype/Image/Width ${imagenes[k].w}/Height ${imagenes[k].h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, imagenes[k].jpeg));
  const xref = largo;
  poner(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${pos.length}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${xref}\n%%EOF\n`);
  const r = new Uint8Array(largo); let q = 0;
  for (const p of partes) { r.set(p, q); q += p.length; }
  return r;
}
