# Tareas 001 — Motor de limpieza del CSV
Estado: aprobado. Spec y plan aprobados.

- [x] **T1. Carga de tests y trimCell.** RF-1, RF-2
  - Archivos: tests/cleaner.test.js, js/cleaner.js.
  - Hecho cuando: `node --test` en verde con el test mínimo que carga
    `js/cleaner.js` con `fs.readFileSync` + `eval` y con los tests de
    `trimCell` (bordes sí, espacios internos no); `node --check js/cleaner.js`
    sin errores.
- [x] **T2. limpiar.** RF-3, RF-4, RF-5, RF-12, RF-16
  - Archivos: tests/cleaner.test.js, js/cleaner.js.
  - Hecho cuando: `node --test` en verde con tests que comprueban encabezados
    aparte y en orden, primera aparición conservada, filas con distinto número
    de columnas intactas, `antes` = filas recibidas, `despues` = `antes` -
    `duplicados` y `recortadas`; `node --check js/cleaner.js` sin errores.
- [x] **T3. Saltos de línea.** RF-8, RF-17
  - Archivos: tests/cleaner.test.js, js/cleaner.js.
  - Hecho cuando: `node --test` en verde con tests de `escanearSaltos`,
    `detectarSalto` (none, CRLF, LF, mixed) y `normalizarSaltos`, con saltos
    dentro de comillas y `""`; `node --check js/cleaner.js` sin errores.
- [x] **T4. BOM y salto final.** RF-9, RF-18
  - Archivos: tests/cleaner.test.js, js/cleaner.js.
  - Hecho cuando: `node --test` en verde con tests de `tieneBom`,
    `terminaEnSalto` y `decodificarBytes` (bytes EF BB BF más "a,b" empiezan
    por BOM); `node --check js/cleaner.js` sin errores.
- [x] **T5. Parser.** RF-6, RF-7, RF-9, RF-13, RF-15, RF-17
  - Archivos: tests/parser.test.js, js/parser.js.
  - Hecho cuando: `node --test` en verde con tests de líneas vacías,
    separador detectado (y coma si hay una sola columna), BOM fuera del
    primer encabezado, MissingQuotes, texto `\r\n\r\n`, 0 bytes y solo BOM
    con RF-15, y CRLF más LF; `node --check js/parser.js` sin errores.
- [x] **T6. nombreExportado.** RF-10, RF-11, RF-14
  - Archivos: tests/exporter.test.js, js/exporter.js.
  - Hecho cuando: `node --test` en verde con tests de `.csv`, `.CSV`, sin
    extensión y `datos_cleaned`; `node --check js/exporter.js` sin errores.
- [x] **T7. textoExportado.** RF-7, RF-8, RF-9, RF-12, RF-18
  - Archivos: tests/exporter.test.js, js/exporter.js.
  - Hecho cuando: `node --test` en verde con tests de separador (coma,
    punto y coma y tabulador), CRLF y LF, BOM sí y no, salto final sí y no,
    y salto dentro de comillas; `node --check js/exporter.js` sin errores.
- [x] **T8. index.html.** RF-16
  - Archivos: index.html.
  - Hecho cuando: `grep` encuentra `js/cleaner.js` y `js/exporter.js` en
    `index.html`, `cleaner.js` va antes que `parser.js`, los cuatro `li` de
    `state-results` llevan id y no queda ningún número de ejemplo en ese bloque.
- [x] **T9. app.js.** RF-10, RF-11, RF-13, RF-15, RF-16
  - Archivos: js/app.js, index.html.
  - Hecho cuando: `node --check js/app.js` sin errores y prueba a mano con un
    CSV con duplicados, espacios y BOM: los cuatro contadores coinciden con lo
    esperado y la descarga usa el nombre nuevo; un CSV con comillas sin cerrar
    muestra el mensaje en inglés de RF-13 y un archivo vacío muestra el de
    RF-15, sin ninguna descarga en ambos casos.
- [ ] **T10. Verificación manual en el móvil.** RF-9, RF-11, RNF-1
  - Archivos: MEMORY.md.
  - Hecho cuando: a mano en el móvil, la descarga termina en `_cleaned.csv`,
    `head -c 3 <ruta de descargas>/archivo.csv | od -c` devuelve `357 273 277`;
    `grep -rnE "fetch|XMLHttpRequest|WebSocket|sendBeacon" js/ index.html
    --exclude-dir=vendor` no encuentra nada; y MEMORY.md queda actualizado con
    el estado de la spec 001 y las decisiones tomadas (BOM, saltos de línea y
    huella).