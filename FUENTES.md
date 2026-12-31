# Fuentes

Consultadas el **31 de diciembre de 2026** en los sitios oficiales de ISTQB®.

| Fuente | Versión | Para qué se usó |
|---|---|---|
| [Syllabus CTFL](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) (inglés) | v4.0.1, 15 de septiembre de 2024 | Respaldo de cada pregunta. Se leyeron completos los capítulos 1 a 6. |
| [Exam Structures & Rules, tablas](https://istqb.org/wp-content/uploads/2026/11/ISTQB_Exam-Structure-Tables_v1.21.pdf) | v1.21, 9 de noviembre de 2026 | Distribución por capítulo, nivel K y grupo de objetivos. |
| [Exam Structures and Rules](https://istqb.org/?sdm_process_download=1&download_id=3829) | v1.2, 2 de mayo de 2025 | Puntaje por pregunta, corte de aprobación y tiempo adicional. |
| [Glosario ISTQB](https://glossary.istqb.org/es_ES/) | Consulta del 31 de diciembre de 2026 | Nombre en español y en inglés de los 210 términos asociados a Foundation v4.0. |

## Lo que se confirmó

- 40 preguntas, un punto cada una. Se aprueba con 26 (65 %).
- 60 minutos, o 75 si el examen no es en la lengua materna (25 % más).
- Por capítulo: 8, 6, 4, 11, 9 y 2.
- Por nivel: K1, 8 preguntas; K2, 24; K3, 8.
- Por grupo de objetivos: está en [`datos/estructura.json`](datos/estructura.json), con la misma agrupación de la tabla oficial. El simulacro sortea dentro de cada grupo.

La distribución por capítulo coincide con la de referencia del encargo, así que no hubo que ajustarla.

## Lo que quedó sin verificar

- **Syllabus en español.** No se encontró en istqb.org, y el sitio del comité español (sstqb.es) cerró la conexión en todos los intentos. Las preguntas se apoyan en la versión en inglés. El vocabulario sale del glosario oficial en español.
- **Preguntas de dos respuestas.** Las reglas dicen que cada pregunta de Foundation vale exactamente un punto, pero no describen cómo se califica una respuesta incompleta. El simulador da el punto solo si se marcan las dos correctas y ninguna de más. Es una interpretación.
- **Exámenes de muestra.** Existen y son públicos, pero no se abrieron sus preguntas a propósito, para no copiarlas ni parafrasearlas.

## Decisiones de vocabulario

- El glosario dice "valor frontera" donde muchos cursos dicen "valor límite". Se usa el oficial.
- El glosario dice "prueba de IPA". Se escribe "prueba de API", que es como se reconoce el término.
- El glosario da "depurar" para *debugging*. Se usa el sustantivo "depuración".
- "Línea base", "prueba de humo", "enfoque de equipo completo" y "lista de trabajo" son traducciones propias: no figuran entre los 210 términos consultados.

## Otros materiales

- **Música.** Vals op. 64 n.º 1 de Frédéric Chopin (dominio público), compases 1 a 20. El navegador lo sintetiza nota por nota: no hay ninguna grabación. Las notas salen de la edición CC0 de [Mutopia Project](https://www.mutopiaproject.org/).
- **Letras.** Kaisei Tokumin y Zen Kaku Gothic New, con licencia SIL Open Font License. Las licencias están en [`fuentes/`](fuentes/). `fuentes/pdf/` tiene las mismas letras, recortadas a los caracteres latinos, para incrustarlas en los PDF.
- **Dibujos y animaciones.** Originales, hechos en SVG y CSS para este proyecto.

ISTQB® es una marca registrada de International Software Testing Qualifications Board. Este material es independiente, no es oficial y no tiene aval de ISTQB.
