# MEMORY.md — CSV Cleaner
Memoria del proyecto entre sesiones. Máximo ~50 líneas.

## Estado actual
- Fase 5 completa: SDD instalado (skill sdd y 8 comandos /sdd-*); spec 001
  aprobada (RF-1 a RF-18), plan aprobado y tasks aprobadas (10 tareas), todo
  en GitHub.
- El motor de limpieza aún no está implementado: js/parser.js actual pasa el
  File a Papa.parse y no cumple RF-17; js/cleaner.js y js/exporter.js están
  vacíos.

## Decisiones (y por qué)
- Se conservan BOM, separador y saltos de línea del original (RF-7, 8, 9, 18);
  si los saltos están mezclados se exporta con LF.
- Los saltos mezclados se normalizan fuera de comillas antes de leer: Papa
  Parse solo reconoce un tipo de salto.
- Duplicados con Set y huella (JSON.stringify de la fila), no un hash, para no
  borrar filas distintas.
- escapeFormulae en false, para no alterar datos.
- El archivo se lee en bytes con TextDecoder (ignoreBOM) para no perder el BOM
  (inferencia a verificar con test).
- Un archivo de solo saltos de línea cuenta como vacío (RF-15).
- Tests con node --test cargando los archivos del navegador con eval (plan B:
  vm); funciones declaradas con `function nombre()`.

## Aprendizajes y errores a evitar
- Un commit dejó spec.md en una versión antigua: revisar git status --short y
  el diff antes de cada commit.
- Los informes de Pi son resúmenes: verificar con git diff o grep.
- Observado: Papa Parse solo reconoce un tipo de salto, unparse no añade salto
  final ni BOM y su newline por defecto es \r\n.
- ERNIE puede dar error 429 (límite compartido): esperar y comprobar si el
  archivo cambió antes de repetir.

## Próximos pasos
- Fase 6: implementar T1 a T10 de specs/001-motor-limpieza/tasks.md, una por
  una, con tests primero.
- Buscar un reemplazo gratuito para el modelo retirado (Ling).
