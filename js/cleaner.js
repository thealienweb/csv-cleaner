// Pure cleaning logic. No DOM, no storage: every function here is a global
// function so the browser and the Node tests can use it.

// Remove spaces, tabs and NBSP from both edges of a cell (RF-1, RF-2).
// String.prototype.trim() is not used: it also removes line breaks, and
// RF-1 only covers spaces, tabs and NBSP.
function trimCell(cell) {
  return cell.replace(/^[ \t\u00A0]+|[ \t\u00A0]+$/g, "");
}

// Text that identifies a row: the exact JSON of its cells, not a hash, so two
// different rows never share a fingerprint.
function huella(row) {
  return JSON.stringify(row);
}

// Clean headers and rows: trim every cell, drop repeated rows keeping the
// first one, and count what changed (RF-3, RF-4, RF-5, RF-12, RF-16).
// The received arrays are never modified.
function limpiar(headers, rows) {
  const headersLimpios = [];
  let recortadas = 0;

  headers.forEach(function (header) {
    const celda = trimCell(header);

    if (celda !== header) {
      recortadas = recortadas + 1;
    }

    headersLimpios.push(celda);
  });

  const filasLimpias = [];
  const vistas = new Set();
  let duplicados = 0;

  rows.forEach(function (row) {
    const fila = row.map(trimCell);

    // A row that only exists to be discarded still counts its trimmed cells.
    for (let i = 0; i < fila.length; i = i + 1) {
      if (fila[i] !== row[i]) {
        recortadas = recortadas + 1;
      }
    }

    const h = huella(fila);

    if (vistas.has(h)) {
      duplicados = duplicados + 1;
      return;
    }

    vistas.add(h);
    filasLimpias.push(fila);
  });

  const antes = rows.length;

  return {
    headers: headersLimpios,
    filas: filasLimpias,
    recortadas: recortadas,
    duplicados: duplicados,
    antes: antes,
    despues: antes - duplicados,
  };
}
