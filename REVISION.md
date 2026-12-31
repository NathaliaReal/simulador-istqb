# Revisión del banco de preguntas

Fecha: 31 de diciembre de 2026.

| Resultado | Preguntas |
|---|---|
| Escritas | 240 |
| Revisadas en la segunda pasada | 240 |
| Con respuesta distinta a la clave | 0 |
| Corregidas por ambigüedad | 2 |
| Descartadas | 0 |
| Comprobadas con cálculo automático | 39, incluidas 36 de las 48 de nivel K3 |

## Cómo se hizo

1. **Escritura.** Cada pregunta parte de un objetivo de aprendizaje y de su sección en el syllabus v4.0.1.
2. **Segunda pasada sin clave.** Un programa mezcló las 240 preguntas y sus opciones, y ocultó las respuestas. Se resolvieron todas y se compararon con la clave.
3. **Cálculo.** [`pruebas/calculos.js`](pruebas/calculos.js) resuelve por su cuenta las preguntas con particiones, valores frontera, tablas de decisión, estados, cobertura, estimación y priorización. No lee la clave. Corre con `npm test`.
4. **Vocabulario.** Los términos se ajustaron al glosario oficial en español.
5. **Reglas automáticas.** Sin campos vacíos, sin duplicados, con explicación para cada distractor, posición de la respuesta repartida y distribución exacta para seis simulacros.

## Qué se corrigió

- **C5-049** (severidad y prioridad). El caso era el nombre de un producto mal escrito ante miles de personas. Se podía defender que el impacto era alto. Ahora es una tilde faltante que no afecta la lectura, y solo queda una respuesta posible.
- **C5-054** (informe de defecto). La pregunta mezclaba "actualizar" y "usar" datos. Ahora pide elegir dos acciones correctas.

También se corrigieron tablas a las que les faltaban celdas vacías al final de algunas filas.

## Límites de esta revisión

- **La segunda pasada no fue independiente.** La hizo el mismo autor (una IA) que escribió las preguntas. Que las 240 coincidieran dice menos que si las hubiera resuelto otra persona.
- Doce preguntas K3 no se pueden calcular, porque piden criterio: ATDD, informes de defecto y el paso siguiente en Planning Poker.
- La dificultad (1 a 3) es una estimación. No sale de respuestas reales.
- Falta la revisión de una persona certificada. Si algo no cuadra, usa **Reportar pregunta** en el simulador: copia el identificador.
