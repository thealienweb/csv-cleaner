# Spec 001 — Motor de limpieza del CSV
Estado: borrador

## Contexto y objetivo
El usuario ya puede cargar un CSV y ver una vista previa, pero el archivo sale
igual que entra: con espacios sobrantes en los bordes y con registros repetidos.
El objetivo es que la limpieza deje el archivo correcto sin perder ni alterar
datos que no debe tocar, y que el resultado se pueda descargar sin pisar el
original. La prioridad es la integridad del archivo por encima de la comodidad.

## Usuarios
- Persona que trabaja con CSV en el navegador (por ejemplo, datos de una lista
  de contactos o de ventas) y necesita un archivo limpio para abrirlo en Excel.

## Historias de usuario
- HU-1. Como usuario, quiero que se quiten los espacios sobrantes del principio
  y del final de cada celda para que los datos no fallen al buscar o filtrar.
- HU-2. Como usuario, quiero quedarme con una sola copia de cada registro
  repetido para no contar dos veces lo mismo.
- HU-3. Como usuario, quiero descargar el resultado con un nombre nuevo para no
  perder el archivo original.
- HU-4. Como usuario, quiero que el archivo limpio se abra bien en Excel
  (acentos, saltos de línea y separador correctos) para no tener que arreglarlo
  a mano después.

## Definiciones
- **Registro**: una fila de datos, sin contar la fila de encabezados.
- **Duplicado exacto**: dos registros con los mismos valores, en el mismo orden,
  comparados como texto una vez quitados los espacios de los bordes. Dos
  registros que solo se diferencian en mayúsculas o en espacios internos NO son
  duplicados.
- **Primera aparición**: el registro duplicado que se conserva es el que aparece
  antes en el archivo original.

## Requisitos funcionales
- RF-1: EL SISTEMA quita los espacios en blanco del principio y del final de
  cada celda.
- RF-2: EL SISTEMA conserva sin cambios los espacios internos de cada celda.
- RF-3: EL SISTEMA mantiene la fila de encabezados separada de los registros:
  nunca la elimina y conserva su orden.
- RF-4: CUANDO dos registros son duplicados exactos, EL SISTEMA conserva la
  primera aparición y descarta las demás.
- RF-5: EL SISTEMA conserva el orden original de los registros que no se
  descartan.
- RF-6: EL SISTEMA ignora las líneas totalmente vacías y no las convierte en
  registros.
- RF-7: EL SISTEMA conserva el separador de columnas del archivo original.
- RF-8: CUANDO el archivo original usa CRLF, EL SISTEMA exporta con CRLF; CUANDO
  usa LF, EL SISTEMA exporta con LF.
- RF-9: SI el archivo original tiene BOM, ENTONCES EL SISTEMA añade BOM al
  archivo exportado; SI no lo tiene, ENTONCES exporta sin BOM.
- RF-10: CUANDO el usuario pide descargar el resultado, EL SISTEMA genera un
  archivo nuevo cuyo nombre es el del original con el sufijo `_cleaned.csv`.
- RF-11: EL SISTEMA nunca sobrescribe el archivo original.
- RF-12: EL SISTEMA conserva cada registro con su número de columnas tal como
  viene: no rellena con celdas vacías ni recorta columnas sobrantes.
- RF-13: SI el archivo tiene comillas sin cerrar, ENTONCES EL SISTEMA no lo
  limpia y explica el error al usuario.

## Requisitos no funcionales
- RNF-1: El archivo del usuario no sale del navegador en ningún momento.
- RNF-2: La limpieza no altera comas, comillas ni saltos de línea del contenido.
- RNF-3: Un archivo de hasta 10 MB se limpia sin bloquear la interfaz de forma
  perceptible.
- RNF-4: SI el archivo supera los 10 MB, ENTONCES EL SISTEMA avisa y no lo
  procesa.
- RNF-5: La lógica de limpieza es independiente de la interfaz y se prueba con
  tests automáticos.
- RNF-6: La interfaz y los mensajes están en inglés; la documentación, en
  español.

## Casos límite
- Archivo sin registros (solo encabezados): se exporta igual, con los
  encabezados intactos.
- Archivo vacío o sin ninguna línea de datos: se avisa y no se genera descarga.
- Archivo no UTF-8 (por ejemplo Windows-1252): el resultado saldrá con
  caracteres de reemplazo (el símbolo de carácter ilegible) en las celdas
  afectadas; el daño viene del archivo de entrada y
  se tratará en otra spec.
- Comillas sin cerrar: el archivo se bloquea y se explica el error; no se limpia
  nada.
- Filas con distinto número de columnas: se conservan tal cual, sin rellenar ni
  recortar.
- BOM: se quita del primer encabezado al leer y se decide al exportar según el
  original.
- Archivo de más de 10 MB: se rechaza con aviso.
- Todos los registros son duplicados entre sí: se conserva uno.

## Fuera de alcance
- Detección y reparación de codificaciones no UTF-8 (se decide en otra spec).
- Mojibake (texto ya dañado dentro del archivo, "CafÃ©"): no se repara.
- Informe de reparaciones, Pro, pagos, login, base de datos y backend.
- Validar emails, fechas u otros formatos.
- Limpieza por columna o configuración de reglas por el usuario.

## Criterios de finalización
- Los requisitos funcionales RF-1 a RF-13 están cubiertos por tests automáticos
  en verde.
- Un CSV de prueba con duplicados, espacios sobrantes y BOM se limpia y se
  descarga con el nombre esperado, sin modificar el original.
- La spec está aprobada por el usuario.

## Dudas abiertas
- [NECESITA ACLARACIÓN] ¿El trim de bordes se aplica también a la fila de
  encabezados o los encabezados se dejan exactamente como vienen?
- [NECESITA ACLARACIÓN] Mojibake (nota 1 de `notas/problemas-csv.md`): ¿avisar
  al usuario o no hacer nada?
- [NECESITA ACLARACIÓN] ¿La interfaz debe mostrar cuántos duplicados se han
  eliminado y cuántas celdas se han recortado?
- [NECESITA ACLARACIÓN] ¿Qué hacer si el nombre ya incluye el sufijo
  `_cleaned.csv`?