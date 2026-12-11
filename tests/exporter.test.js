// Tests for js/exporter.js. The browser files have no import/export: they
// define global functions, so this file loads the source with eval at the
// top level (not inside a test) to make those functions visible here.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

global.Papa = require("../js/vendor/papaparse.min.js");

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

test("textoExportado uses comma separator", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b\n1,2");
});

test("textoExportado uses semicolon separator", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ";", "LF", false, false);
  assert.strictEqual(result, "a;b\n1;2");
});

test("textoExportado uses tab separator", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], "\t", "LF", false, false);
  assert.strictEqual(result, "a\tb\n1\t2");
});

test("textoExportado uses CRLF line breaks", function () {
  const result = textoExportado(["a", "b"], [["1", "2"], ["3", "4"]], ",", "CRLF", false, false);
  assert.strictEqual(result, "a,b\r\n1,2\r\n3,4");
});

test("textoExportado uses LF line breaks", function () {
  const result = textoExportado(["a", "b"], [["1", "2"], ["3", "4"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b\n1,2\n3,4");
});

test("textoExportado adds BOM when hasBom is true", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "LF", true, false);
  assert.strictEqual(result, "\uFEFFa,b\n1,2");
});

test("textoExportado omits BOM when hasBom is false", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b\n1,2");
});

test("textoExportado adds trailing newline when endsWithNewline is true", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "LF", false, true);
  assert.strictEqual(result, "a,b\n1,2\n");
});

test("textoExportado omits trailing newline when endsWithNewline is false", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b\n1,2");
});

test("textoExportado preserves inner CRLF in quoted field when exporting with CRLF", function () {
  const result = textoExportado(["a", "b"], [["x\r\ny", "2"]], ",", "CRLF", false, false);
  assert.strictEqual(result, "a,b\r\n\"x\r\ny\",2");
});

test("textoExportado preserves inner LF in quoted field when exporting with LF", function () {
  const result = textoExportado(["a", "b"], [["x\ny", "2"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b\n\"x\ny\",2");
});

test("textoExportado keeps rows with different column counts (RF-12)", function () {
  const result = textoExportado(["h"], [["a", "b"], ["a", "b", ""]], ",", "LF", false, false);
  assert.strictEqual(result, "h\na,b\na,b,");
});

test("textoExportado preserves inner LF in quoted field when exporting with CRLF", function () {
  const result = textoExportado(["a", "b"], [["x\ny", "2"]], ",", "CRLF", false, false);
  assert.strictEqual(result, "a,b\r\n\"x\ny\",2");
});

test("textoExportado adds trailing newline with CRLF when endsWithNewline is true", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "CRLF", false, true);
  assert.strictEqual(result, "a,b\r\n1,2\r\n");
});

test("textoExportado treats newline mixed as LF", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "mixed", false, true);
  assert.strictEqual(result, "a,b\n1,2\n");
});

test("textoExportado treats newline none as LF", function () {
  const result = textoExportado(["a", "b"], [["1", "2"]], ",", "none", false, true);
  assert.strictEqual(result, "a,b\n1,2\n");
});

test("textoExportado keeps a row shorter than the header (RF-12)", function () {
  const result = textoExportado(["a", "b", "c"], [["1", "2"]], ",", "LF", false, false);
  assert.strictEqual(result, "a,b,c\n1,2");
});