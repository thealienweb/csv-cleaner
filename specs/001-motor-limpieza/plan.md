# Plan 001 — Motor de limpieza del CSV
Estado: aprobado. Spec: specs/001-motor-limpieza/spec.md (aprobada).

## 1. Archivos y responsabilidad
- `js/parser.js` (modificar): se parte en dos. `parsearTexto(texto)` es pura:
  mira BOM y saltos, normaliza, llama a Papa Parse y devuelve `headers`,
  `rows`, `delimiter`, `errors`, `newline`, `hasBom` y `endsWithNewline`.
  `parseCsvFile(file)` mantiene el límite de 10 MB, lee `file.arrayBuffer()` y
  llama a `parsearTexto`; devuelve la Promise (`resolve` y `reject`) que
  `app.js` usa con `.then` y `.catch`. `decodificarBytes` vive aquí.
- `js/cleaner.js` (rellenar): funciones puras de texto y de limpieza. Sin DOM.
- `js/exporter.js` (rellenar): construye el texto de salida y el nombre nuevo.
- `js/app.js` (modificar): pinta los contadores, lanza la descarga y muestra
  los mensajes de error. No limpia.
- `index.html` (modificar): quitar los números de ejemplo de `state-results`,
  dar id a cada contador y cargar `cleaner.js` antes que `parser.js`.
- `tests/cleaner.test.js`, `tests/exporter.test.js` y `tests/parser.test.js`
  (nuevos): `node --test`.

## 2. Funciones puras (sin DOM ni localStorage)
- `trimCell(celda)` → celda sin espacios, tabuladores ni NBSP en los bordes.
- `limpiar(headers, filas)` → objeto con `headers`, `filas`, `recortadas`,
  `duplicados`, `antes` y `despues`.
- `huella(fila)` → texto que identifica la fila (JSON.stringify de la fila).
- `escanearSaltos(texto)` (interna y compartida) → lista de saltos FUERA de
  comillas, con posición y tipo ("CRLF" si es `\r\n`, "LF" si es `\n` solo).
  Cada `"` alterna dentro/fuera; `""` alterna dos veces y queda igual; el
  `\r` suelto no es salto (contenido, fuera de alcance).
- `normalizarSaltos(texto)` → texto con los CRLF de `escanearSaltos` a LF.
- `detectarSalto(texto)` → "none" si la lista está vacía, "CRLF" si solo hay
  CRLF, "LF" si solo hay LF, "mixed" si hay de los dos.
- `decodificarBytes(bytes)` → texto UTF-8 con `new TextDecoder("utf-8",
  { ignoreBOM: true })`, que conserva el BOM como primer carácter.
- `tieneBom(texto)` → true si el texto empieza por el carácter BOM.
- `terminaEnSalto(texto)` → true si el último carácter es salto de línea.
- `nombreExportado(nombreOriginal)` → nombre con `_cleaned.csv`.
- `textoExportado(headers, filas, separador, newline, hasBom, endsWithNewline)`
  → texto final; `newline` se mapea a `"\r\n"` si es "CRLF" y a `"\n"` en el
  resto de los casos.
- Las funciones de texto (`tieneBom`, `terminaEnSalto`, `escanearSaltos`,
  `detectarSalto`, `normalizarSaltos`) viven en `js/cleaner.js`.

## 3. Pseudocódigo
Leer: `parseCsvFile` mantiene el límite de 10 MB, lee `file.arrayBuffer()`,
llama a `decodificarBytes` y después a `parsearTexto`.
`parsearTexto`: `hasBom = tieneBom(texto)`; si es true, se quita ese primer
carácter ANTES de leer; si tras quitarlo no queda texto: RF-15.
`newline = detectarSalto(texto)`; `endsWithNewline = terminaEnSalto(texto)`;
`texto = normalizarSaltos(texto)`; después se llama a `Papa.parse`.
Recorrido de `escanearSaltos`: cada `"` cambia el estado; `""` lo deja igual;
fuera de comillas, `\r\n` es "CRLF", `\n` es "LF"; el `\r` suelto se ignora.
Opciones de `Papa.parse`: `parsearTexto` usa lo que devuelve y NO usa
`encoding`, `complete` ni `error`, que son de la lectura (INFERENCIA no
verificada). Se mantienen `delimiter`, `skipEmptyLines` y `newline: "\n"`.
Si `errors` trae MissingQuotes: RF-13 y no se llama a `limpiar`.
Recortar: para cada celda de encabezados y filas, `trimCell`; si cambia,
`recortadas` sube uno.
Quitar duplicados: `vistas = Set`; para cada fila, `h = huella(fila)`;
si `vistas` tiene `h`, `duplicados` sube uno y se descarta; si no, se añade
`h` y la fila se conserva. Así se conserva la primera aparición (RF-4).
Contar: `antes` = filas recibidas; `despues` = `antes - duplicados`.
Exportar: `textoExportado` con el `newline` del parser; si `endsWithNewline`
es true, se añade ese salto al final; BOM solo si `hasBom` es true.

## 4. Interfaz
- Contadores (RF-16): cuatro ids nuevos en `state-results`; `app.js` escribe
  los cuatro números reales con `textContent`.
- Descarga (RF-10, RF-11): `Blob` con el texto, `URL.createObjectURL` y un
  enlace temporal con `download` = nombre nuevo. El original no se toca.
- Errores (RF-13, RF-15): `state-error` con el mensaje en inglés que llega del
  parser o del motor; el botón "Try again" vuelve al inicio.

## 5. Decisiones técnicas
- `Set` + huella en vez de comparar con todos los anteriores: evita recorrer
  todo el array por cada fila. Alternativa descartada: `find` sobre el array.
- La huella es el texto exacto de la fila (JSON.stringify), no un hash.
- `detectarSalto` propia en vez de `meta.linebreak`: devuelve un solo valor y
  no distingue mezcla. Alternativa descartada: confiar en `meta.linebreak`.
- `normalizarSaltos` antes de leer: Papa Parse solo reconoce un tipo de salto.
  Alternativa descartada: leer el texto original y arreglar las celdas luego.
- `escanearSaltos` con recorrido propio en vez de una regex global sobre el
  texto: la regex tocaría los saltos dentro de comillas (RNF-2).
- `skipEmptyLines: true` se mantiene: descarta la fila `[""]` que añade Papa
  Parse al final (RF-6).
- `escapeFormulae: false`: no altera datos. Alternativa descartada: `true`.
- `newline` siempre explícito en `unparse`: por defecto es `\r\n` (RF-8).
- `decodificarBytes` con `ignoreBOM: true` conserva el BOM (RF-9).
  Alternativa descartada: `file.text()` o `FileReader.readAsText`, porque
  suelen quitar el BOM (INFERENCIA no verificada).
- Salto final y BOM añadidos a mano: `unparse` no los pone (RF-9, RF-18).
- "Registros antes" no cuenta las líneas vacías (RF-6 y definición de Registro).
- RF-15: el mismo mensaje "This file is empty." sirve para 0 bytes y solo BOM.
- RF-13: la prioridad vive en `parsearTexto`; si devuelve `errors` no se llama
  a `limpiar`.
- Descarga con `Blob` + `createObjectURL`: compatible con RNF-1.
- Pruebas con `eval` del archivo: sin dependencias ni build (ver punto 6).

## 6. Tests con `node --test` sin instalar nada
Los archivos del navegador no usan `import`/`export`: definen funciones
globales. Regla: las funciones nuevas se declaran con `function nombre()`, no
con `const`/`let`, y el archivo de test no usa `'use strict'` ni `.mjs`.
En el test se lee el archivo con `fs.readFileSync` y se ejecuta con `eval`.
La PRIMERA tarea será un test mínimo de carga; si falla, plan B: `vm`.
`tests/parser.test.js` carga Papa con `require` de
`js/vendor/papaparse.min.js`, lo deja como global y carga `js/cleaner.js`
ANTES que `js/parser.js`.
Se prueban: recorte, duplicados, conteos, salto, BOM, nombre y texto final.
Un test comprueba que el primer encabezado no empieza por el carácter BOM.
Un test pasa los bytes EF BB BF más "a,b" a `decodificarBytes`: el texto
empieza por BOM y `tieneBom` da true. Otro test comprueba que `Papa.parse`
con texto devuelve datos y errores sin `encoding`, `complete` ni `error`.
Manual: descargar un CSV que empezaba por BOM y mirar sus 3 primeros bytes con
`head -c 3 archivo.csv | od -c`; esperado `357 273 277` (RF-9).
La descarga y los mensajes se comprueban a mano en el móvil.

## 7. Cobertura de RF
| RF | Cubierto por | Prueba |
|----|--------------|--------|
| RF-1 | `trimCell` | node --test |
| RF-2 | `trimCell` | node --test |
| RF-3 | `limpiar` (encabezados aparte) | node --test |
| RF-4 | `limpiar` + `Set` | node --test |
| RF-5 | `limpiar` (orden intacto) | node --test |
| RF-6 | `parsearTexto` (`skipEmptyLines`) | node --test |
| RF-7 | `parsearTexto` (`delimiter`) | node --test |
| RF-8 | `detectarSalto` + `normalizarSaltos` + `textoExportado` | node --test |
| RF-9 | `tieneBom`+`decodificarBytes`+`textoExportado` | node --test y mano |
| RF-10 | `nombreExportado` | node --test |
| RF-11 | `nombreExportado` + app | node --test y mano |
| RF-12 | `limpiar` (sin rellenar) | node --test |
| RF-13 | `parsearTexto` (MissingQuotes) | node --test y mano |
| RF-14 | `nombreExportado` | node --test |
| RF-15 | `parsearTexto` (0 bytes o solo BOM) | node --test y mano |
| RF-16 | `limpiar` + `state-results` | node --test y mano |
| RF-17 | `normalizarSaltos` + `parsearTexto` | node --test |
| RF-18 | `terminaEnSalto` + `textoExportado` | node --test |

## 8. Riesgos
- Un archivo formado solo por saltos de línea no está cubierto por la spec:
  pendiente de /sdd-change antes de implementar RF-15.
- El parser actual no cumple RF-17 hasta que se implemente `normalizarSaltos`.
- Los archivos de `tests/` son nuevos: se autorizan al aprobar este plan.
- Suposición a verificar con un test: Papa Parse conserva un CRLF dentro de
  comillas cuando se lee con `newline: "\n"` (RNF-2).
- `index.html` aún no carga `cleaner.js` ni `exporter.js`; se hace en este
  plan, y `state-selected` se deja para la integración.
- INFERENCIA no verificada: una comilla suelta en una celda sin comillas
  (ejemplo: `5" tubo`) puede descuadrar el recorrido; los saltos posteriores
  podrían clasificarse mal o quedar sin normalizar. Falta un test que lo
  compruebe y documente; no se afirma que no haya pérdida de datos.
