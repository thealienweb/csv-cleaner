# Plan 001 — Motor de limpieza del CSV
Estado: borrador. Spec: specs/001-motor-limpieza/spec.md (aprobada).

## 1. Archivos y responsabilidad
- `js/parser.js` (modificar): lee el archivo y devuelve datos crudos. Además
  de `headers`, `rows`, `delimiter` y `errors`, devolverá `newline`
  ("CRLF", "LF", "mixed" o "none"), `hasBom` y `endsWithNewline`.
- `js/cleaner.js` (rellenar): funciones puras de limpieza y de conteo. Sin DOM.
- `js/exporter.js` (rellenar): construye el texto de salida y el nombre nuevo.
- `js/app.js` (modificar): pinta los contadores, lanza la descarga y muestra
  los mensajes de error. No limpia.
- `index.html` (modificar): quitar los números de ejemplo de `state-results` y
  dar id a cada contador.
- `tests/cleaner.test.js` y `tests/exporter.test.js` (nuevos): `node --test`.

## 2. Funciones puras (sin DOM ni localStorage)
- `trimCell(celda)` → celda sin espacios, tabuladores ni NBSP en los bordes.
- `limpiar(headers, filas)` → objeto con `headers`, `filas`, `recortadas`,
  `duplicados`, `antes` y `despues`.
- `huella(fila)` → texto que identifica la fila (JSON.stringify de la fila).
- `detectarSalto(texto)` → "CRLF", "LF", "mixed" o "none".
- `tieneBom(texto)` → true si el texto empieza por el carácter BOM.
- `terminaEnSalto(texto)` → true si el último carácter es salto de línea.
- `nombreExportado(nombreOriginal)` → nombre con `_cleaned.csv`.
- `textoExportado(headers, filas, separador, salto, conBom)` → texto final.

## 3. Pseudocódigo
Leer: el parser entrega texto leído, `headers`, `filas`, `separador`,
`salto`, `bom` y `saltoFinal`. Si no hay texto o solo hay BOM: RF-15.
Si hay comillas sin cerrar: RF-13 y no se sigue.
Recortar: para cada celda de encabezados y filas, `trimCell`; si cambia,
`recortadas` sube uno.
Quitar duplicados: `vistas = Set`; para cada fila, `h = huella(fila)`;
si `vistas` tiene `h`, `duplicados` sube uno y se descarta; si no, se añade
`h` y la fila se conserva. Así se conserva la primera aparición (RF-4).
Contar: `antes` = filas recibidas; `despues` = `antes - duplicados`.
Detectar saltos: `detectarSalto` mira el texto y cuenta CRLF y LF por separado;
"mixed" si hay de los dos; "none" si no hay ninguno.
Exportar: `saltoFinalElegido` = CRLF si todo CRLF, LF en los demás casos;
texto = `textoExportado(...)` con `newline` explícito; si el original acababa
en salto, se añade ese salto al final; BOM solo si el original lo tenía.

## 4. Interfaz
- Contadores (RF-16): cuatro ids nuevos en `state-results`; `app.js` escribe
  los cuatro números reales con `textContent`.
- Descarga (RF-10, RF-11): `Blob` con el texto, `URL.createObjectURL` y un
  enlace temporal con `download` = nombre nuevo. El original no se toca.
- Errores (RF-13, RF-15): `state-error` con el mensaje en inglés que llega del
  parser o del motor; el botón "Try again" vuelve al inicio.

## 5. Decisiones técnicas
- `Set` + huella en vez de comparar con todos los anteriores: 40.000 registros
  en 152 ms frente a 10.090 ms. Alternativa descartada: `find` sobre el array.
- `detectarSalto` propia en vez de `meta.linebreak`: devuelve un solo valor y
  no distingue mezcla. Alternativa descartada: confiar en `meta.linebreak`.
- `skipEmptyLines: true` se mantiene: ya descarta la fila `[""]` que añade
  Papa Parse al final (RF-6).
- `escapeFormulae: false`: no altera datos. Alternativa descartada: `true`.
- `newline` siempre explícito en `unparse`: por defecto es `\r\n` (RF-8).
- Salto final y BOM añadidos a mano: `unparse` no los pone (RF-9, RF-18).
- Pruebas con `eval` del archivo: sin dependencias ni build (ver punto 6).

## 6. Tests con `node --test` sin instalar nada
Los archivos del navegador no usan `import`/`export`: definen funciones
globales. En el test se lee el archivo con `fs.readFileSync` y se ejecuta su
texto con `eval` dentro del propio test; después se llaman las funciones.
Alternativa descartada: añadir `module.exports` (ensuciaría el código del
navegador) y usar `vm` (más complejo para lo que se necesita).
Se prueban: recorte, duplicados, conteos, salto, BOM, nombre y texto final.
La descarga y los mensajes se comprueban a mano en el móvil.

## 7. Cobertura de RF
| RF | Cubierto por | Prueba |
|----|--------------|--------|
| RF-1 | `trimCell` | node --test |
| RF-2 | `trimCell` | node --test |
| RF-3 | `limpiar` (encabezados aparte) | node --test |
| RF-4 | `limpiar` + `Set` | node --test |
| RF-5 | `limpiar` (orden intacto) | node --test |
| RF-6 | parser `skipEmptyLines` | node --test |
| RF-7 | parser `delimiter` | node --test |
| RF-8 | `detectarSalto` + `textoExportado` | node --test |
| RF-9 | `tieneBom` + `textoExportado` | node --test |
| RF-10 | `nombreExportado` | node --test |
| RF-11 | `nombreExportado` + app | node --test y mano |
| RF-12 | `limpiar` (sin rellenar) | node --test |
| RF-13 | parser (MissingQuotes) | mano |
| RF-14 | `nombreExportado` | node --test |
| RF-15 | parser (0 bytes o solo BOM) | node --test y mano |
| RF-16 | `limpiar` + `state-results` | node --test y mano |
| RF-17 | parser + `detectarSalto` | node --test |
| RF-18 | `terminaEnSalto` + `textoExportado` | node --test |

## 8. Riesgos y dudas
- `js/parser.js` actual no devuelve `salto`, `bom` ni `saltoFinal`: hay que
  ampliarlo. Es una decisión de este plan, no de la spec.
- `js/parser.js` actual no cumple RF-17: Papa Parse solo reconoce un tipo de
  salto y el otro queda dentro de las celdas. El plan lo corrige, pero el
  código actual contradice la spec hasta que se implemente.
- `js/parser.js` rechaza 0 bytes con "This file is empty." y no detecta el
  caso "solo BOM": RF-15 pide un mensaje propio. Falta decidir el texto final.
- Con `skipEmptyLines: true`, "registros antes" se cuenta después de descartar
  las líneas vacías; la spec no dice si deben contar.
- RF-13 dice "no se aplica ningún otro": el parser ya bloquea antes de limpiar,
  pero no está escrito en el motor. Hay que decidir dónde vive esa prioridad.
- `index.html` aún no carga `cleaner.js` ni `exporter.js`, y `state-selected`
  sigue en el HTML y en `STATE_NAMES`: no es de esta spec, se deja para la
  integración.
- AGENTS.md pide preguntar antes de crear archivos: `tests/` es nuevo.
- La descarga con `Blob` y `createObjectURL` se decide aquí; la spec
  no la nombra.
- El `\r` suelto queda fuera de alcance: Papa Parse lo trata como contenido.
