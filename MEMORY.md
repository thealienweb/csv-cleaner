# MEMORY.md — CSV Cleaner
Memoria del proyecto entre sesiones. Máximo ~50 líneas.

## Estado actual
- Fase 5 completa: SDD instalado (skill sdd y 8 comandos /sdd-*); spec 001
  aprobada (RF-1 a RF-18), plan aprobado y tasks aprobadas (10 tareas), todo
  en GitHub.
- Motor de limpieza: T1 a T7 hechas (tests/cleaner.test.js,
  tests/parser.test.js, tests/exporter.test.js; `trimCell`, `limpiar`, saltos y
  BOM en js/cleaner.js; `parsearTexto` y `parseCsvFile` en js/parser.js;
  `nombreExportado` y `textoExportado` en js/exporter.js).
- T7 reforzada: 5 tests nuevos en tests/exporter.test.js (83 en total).
- T8 hecha: index.html con ids en los 4 contadores y scripts cleaner/parser/exporter cargados.

## Decisiones (y por qué)
- Se conservan BOM, separador y saltos de línea del original (RF-7, 8, 9, 18);
  si los saltos están mezclados se exporta con LF.
- Los saltos se escanean FUERA de comillas (`""` no cambia el estado) y se
  normalizan antes de leer: Papa Parse solo reconoce un tipo de salto.
- Duplicados con Set y huella (JSON.stringify de la fila), no un hash.
- escapeFormulae en false, para no alterar datos.
- `decodificarBytes` vive en js/cleaner.js (tasks.md manda sobre plan.md); el
  plan ya está corregido. `tieneBom` mira el primer carácter y
  `terminaEnSalto` usa `endsWith("\n")`.
- `trimCell` usa la regex `/^[ \t\u00A0]+|[ \t\u00A0]+$/g` y no `String.trim()`,
  porque `trim()` quita también saltos de línea.
- `recortadas` cuenta también las celdas de filas descartadas por duplicadas, y
  `limpiar` no modifica los arrays recibidos.
- `parsearTexto` es pura y usa el valor que devuelve `Papa.parse`;
  `parseCsvFile` lee bytes con `file.arrayBuffer()` y mantiene la Promise.
- Cargar los archivos del navegador con `eval` en el nivel superior del test
  funciona (comprobado); plan B: `vm`; funciones con `function nombre()`.

## Aprendizajes y errores a evitar
- Un commit dejó spec.md en una versión antigua: revisar git status --short y
  el diff antes de cada commit.
- Los informes de Pi son resúmenes: verificar con git diff o grep.
- Observado: Papa Parse solo reconoce un tipo de salto, unparse no añade salto
  final ni BOM y su newline por defecto es \r\n.
- Papa Parse conserva los saltos internos en campos entre comillas al exportar
  (CRLF o LF según el contenido), sin alterarlos.
- ERNIE puede dar error 429 (límite compartido): esperar y comprobar si el
  archivo cambió antes de repetir.

## Próximos pasos
- Fase 6: implementar T8 a T10 de specs/001-motor-limpieza/tasks.md.
- Agente actual: OpenCode (en Ubuntu/proot, atajo csv) con DeepSeek V4.1 Flash Free. Pi dejó de conectar con OpenRouter.
- Un archivo de solo saltos de línea cuenta como vacío (RF-15).
- Pendiente: la comilla suelta dentro de un campo (ejemplo: 5" tubo) no está probada; riesgo anotado en plan.md.
