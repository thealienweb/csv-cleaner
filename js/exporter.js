// Export layer. Builds the output text and the new filename.
// Pure functions, no DOM access.

/**
 * Return the export filename: original name without its .csv extension
 * (case-insensitive) plus _cleaned.csv. If there is no .csv extension,
 * just append _cleaned.csv. Always adds the suffix, even if the name
 * already ends with _cleaned (RF-10, RF-11, RF-14).
 * @param {string} nombreOriginal - The original filename.
 * @returns {string} The new filename for the cleaned file.
 */
function nombreExportado(nombreOriginal) {
  let base = nombreOriginal;
  if (nombreOriginal.toLowerCase().endsWith(".csv")) {
    base = nombreOriginal.slice(0, -4);
  }
  return base + "_cleaned.csv";
}