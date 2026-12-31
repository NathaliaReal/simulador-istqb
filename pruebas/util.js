import fs from 'node:fs';
const leer = (r) => JSON.parse(fs.readFileSync(new URL(`../datos/${r}`, import.meta.url)));
export const estructura = leer('estructura.json');
export const mensajes = leer('mensajes.json');
export const glosario = leer('glosario.json');
export const banco = [1, 2, 3, 4, 5, 6].flatMap((c) => leer(`preguntas/cap${c}.json`));
export const porId = Object.fromEntries(banco.map((p) => [p.id, p]));
