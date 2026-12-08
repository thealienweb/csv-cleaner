// Tests for js/exporter.js. The browser files have no import/export: they
// define global functions, so this file loads the source with eval at the
// top level (not inside a test) to make those functions visible here.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const exporterPath = path.join(__dirname, "..", "js", "exporter.js");
const exporterSource = fs.readFileSync(exporterPath, "utf8");

eval(exporterSource);

test("nombreExportado drops .csv suffix and adds _cleaned.csv", function () {
  assert.strictEqual(nombreExportado("datos.csv"), "datos_cleaned.csv");
});

test("nombreExportado drops .CSV suffix and adds _cleaned.csv", function () {
  assert.strictEqual(nombreExportado("datos.CSV"), "datos_cleaned.csv");
});

test("nombreExportado drops .Csv suffix and adds _cleaned.csv", function () {
  assert.strictEqual(nombreExportado("datos.Csv"), "datos_cleaned.csv");
});

test("nombreExportado adds _cleaned.csv when there is no extension", function () {
  assert.strictEqual(nombreExportado("datos"), "datos_cleaned.csv");
});

test("nombreExportado adds _cleaned.csv even when name already ends with _cleaned.csv", function () {
  assert.strictEqual(nombreExportado("datos_cleaned.csv"), "datos_cleaned_cleaned.csv");
});

test("nombreExportado adds _cleaned.csv when name already ends with _cleaned", function () {
  assert.strictEqual(nombreExportado("datos_cleaned"), "datos_cleaned_cleaned.csv");
});

test("nombreExportado handles .csv as the whole name", function () {
  assert.strictEqual(nombreExportado(".csv"), "_cleaned.csv");
});

test("nombreExportado keeps dots inside the name", function () {
  assert.strictEqual(nombreExportado("mi.dato.csv"), "mi.dato_cleaned.csv");
});

test("nombreExportado never returns the original name (RF-11)", function () {
  const originales = ["datos.csv", "datos", "datos_cleaned.csv", "a.CSV"];
  for (const nombre of originales) {
    assert.notStrictEqual(nombreExportado(nombre), nombre);
  }
});

test("nombreExportado keeps other extensions and adds _cleaned.csv", function () {
  assert.strictEqual(nombreExportado("datos.txt"), "datos.txt_cleaned.csv");
});