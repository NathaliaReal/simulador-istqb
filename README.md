# Simulador CTFL 4.0

Practica en español para el examen ISTQB® Certified Tester Foundation Level 4.0: simulacros con reloj, 240 preguntas originales y explicación de cada opción.

**[Abrir el simulador](https://nathaliareal.github.io/simulador-istqb/)**

![Inicio del simulador, con el sendero de seis estaciones y la tortuga Regresión](docs/capturas/pc-sendero-atardecer.jpg)

Es para quien se prepara para el CTFL 4.0 y quiere saber en qué temas está flojo, por qué falló y si ya puede presentarlo. No pide cuenta ni instalación. El avance se guarda solo en tu navegador.

> Material de estudio independiente. No es oficial y no tiene aval de ISTQB®.

## Cómo es el examen

- 40 preguntas, un punto cada una. Se aprueba con 26 (65 %).
- 60 minutos, o 75 si no es en tu lengua materna.
- Unas preguntas piden una respuesta y otras piden dos. El enunciado lo dice.

| Capítulo | Preguntas |
|---|---|
| 1. Fundamentos de la prueba | 8 |
| 2. Prueba a lo largo del ciclo de vida | 6 |
| 3. Prueba estática | 4 |
| 4. Análisis y diseño de prueba | 11 |
| 5. Gestión de las actividades de prueba | 9 |
| 6. Herramientas de prueba | 2 |

Ocho preguntas son K1 (recordar), 24 son K2 (comprender) y ocho son K3 (aplicar).

## Cómo usar cada modo

- **Simulacro real.** 40 preguntas con reloj y con la distribución oficial. No muestra respuestas hasta entregar. Si cierras la página, el reloj sigue y puedes retomarlo. Los primeros seis simulacros no repiten preguntas y al terminarlos llega el gran final.
- **Práctica.** Eliges capítulo, objetivo o nivel K. Cada respuesta se explica al instante.
- **Mis errores.** Junta lo que fallaste. Una pregunta sale de la lista con tres aciertos: el primero cuando quieras, el segundo al menos un día después y el tercero al menos tres días después.
- **Vals del minuto.** Preguntas cortas durante 60 segundos, para repasar.
- **Trampas típicas.** Lo que más se confunde: error, defecto y fallo; verificación y validación; confirmación y regresión; riesgo de producto y de proyecto; severidad y prioridad.

Si respondiste sin saber, marca **La adiviné**. Así un golpe de suerte no cuenta como tema dominado.

Con teclado: `1` a `5` o `A` a `E` eligen una opción. En práctica, `Enter` responde y avanza. En el simulacro, las flechas cambian de pregunta y `M` la marca para revisar.

En **Ajustes** puedes cambiar el tono (Suave, Sarcástico, Sin anestesia), activar el modo serio, usar 75 minutos, reducir el movimiento y exportar, importar o borrar tu avance.

## El gran final

Aparece al completar seis simulacros. Cuenta cada uno que entregues con al menos la mitad respondida.

- **Si cumples el criterio**, Regresión se rinde, sella tu resultado y te manda al examen. También puedes crear tu constancia.
- **Si todavía no lo cumples**, te muestra cuánto falta en cada capítulo y te deja practicarlo ahí mismo. Cuando lo cumplas, aparece el final completo.

**Empezar otra ronda** reinicia la cuenta y el criterio, y conserva el historial y las constancias.

![Regresión se rinde y pone el sello de apto](docs/capturas/pc-final-a-4-rendida.jpg)

## Constancia y reporte

- **Constancia "Sobreviví a Regresión".** Tiene tu nombre, la fecha en que cumpliste el criterio, tus puntajes y un código. Es una constancia de práctica, no un certificado oficial de ISTQB. El código no se puede verificar en línea.
- **Reporte de resultados.** Está en el resultado de cada simulacro. Es sobrio, para compartirlo con quien quieras.

Los dos se descargan en PDF tamaño carta o como imagen. Se crean en tu navegador y no se envían a ningún servidor.

## Ruta de estudio de cuatro semanas

Supone cerca de una hora al día, cinco días por semana.

| Semana | Estudia | Practica |
|---|---|---|
| 1 | Capítulos 1 y 2 del syllabus | Los dos capítulos y Trampas típicas. Al final, un simulacro para saber de dónde partes. |
| 2 | Capítulos 3 y 4 | Las técnicas K3 con papel: particiones, valores frontera, tablas de decisión y estados. |
| 3 | Capítulos 5 y 6 | Estimación, priorización y riesgos. Mis errores cada día. Al final, el segundo simulacro. |
| 4 | Los tres temas por reforzar de cada resultado | Dos o tres simulacros en días distintos, el último dos días antes. La víspera, solo Mis errores. |

## Cómo leer tus resultados

- **Por capítulo** muestra dónde pierdes puntos. El 4 y el 5 suman la mitad del examen.
- **Por nivel K** muestra el tipo de problema. Si fallas en K1, faltan definiciones. Si fallas en K3, falta práctica con ejercicios.
- **Para reforzar** elige tres temas, con su sección del syllabus y un botón para practicarlos.
- **¿Ya puedes presentarlo?** dice que sí cuando, en la ronda actual, tienes tres simulacros distintos con 80 % o más y ningún capítulo por debajo de 65 %. Es una orientación, no una garantía.

## Cómo corregir o agregar preguntas

Las preguntas están en `datos/preguntas/`, un archivo por capítulo. **Reportar pregunta** copia el identificador, por ejemplo `C4-009`.

```json
{
  "id": "C1-049",
  "cap": 1,
  "oa": "FL-1.1.1",
  "k": "K1",
  "dificultad": 1,
  "seccion": "1.1.1",
  "enunciado": "Texto de la pregunta",
  "opciones": { "a": "…", "b": "…", "c": "…", "d": "…" },
  "respuesta": ["b"],
  "explicacion": "Por qué es correcta",
  "distractores": { "a": "Por qué no", "c": "Por qué no", "d": "Por qué no" }
}
```

- Las de dos respuestas llevan cinco opciones, dos letras en `respuesta` y la palabra "DOS" en el enunciado.
- `tabla`, `pregunta` (texto después de la tabla), `trampa`, `diario` y `ordenFijo` son opcionales.
- No cites letras de opción en las explicaciones: la práctica cambia el orden.
- `npm test` exige 240 preguntas repartidas para seis simulacros exactos. Si agregas una, reemplaza otra del mismo grupo o ajusta esa prueba. Si cambias los datos de una pregunta con cálculo, actualiza `pruebas/calculos.js`.

Los mensajes de Regresión están en `datos/mensajes.json`, agrupados por situación. `i` es la intensidad: 1 suave, 2 sarcástico, 3 sin anestesia. Los textos del gran final están en `datos/finales.json`, con al menos una versión por intensidad. Las burlas van dirigidas a la respuesta, nunca a la inteligencia, el cuerpo, el género, el origen, la edad, la salud o la vida personal de nadie.

## Pruebas

La página funciona sin instalar ni compilar nada. Para verla en tu computador:

```bash
python3 -m http.server 8123
```

Pruebas del banco, el motor y los mensajes (Node 20 o superior):

```bash
npm test
```

Pruebas en navegador, con Playwright disponible:

```bash
npm run test:navegador
```

La página `interno/reacciones.html` muestra todas las reacciones de Regresión.

## Fuentes y límites

Las preguntas se apoyan en el syllabus CTFL v4.0.1. El vocabulario sale del glosario oficial en español. Las versiones y fechas consultadas están en [FUENTES.md](FUENTES.md), y el proceso de revisión en [REVISION.md](REVISION.md).

- No reemplaza el syllabus ni un curso.
- Las preguntas son originales. No provienen de exámenes oficiales ni de otros bancos, así que el examen real se sentirá distinto.
- Las escribió y revisó una IA. Falta la revisión de una persona certificada.
- No se pudo consultar el syllabus en español.
- Un buen puntaje aquí no garantiza aprobar.

ISTQB® es una marca registrada de International Software Testing Qualifications Board.

## Autoría

Creado por **Nathalia Real · QA Tech Leader**
