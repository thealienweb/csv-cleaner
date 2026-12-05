// Tests for js/cleaner.js. The browser files have no import/export: they
// define global functions, so this file loads the source with eval at the
// top level (not inside a test) to make those functions visible here.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const cleanerPath = path.join(__dirname, "..", "js", "cleaner.js");
const cleanerSource = fs.readFileSync(cleanerPath, "utf8");

eval(cleanerSource);

test("cleaner.js defines trimCell", function () {
  assert.strictEqual(typeof trimCell, "function");
});

test("trimCell removes spaces at both edges", function () {
  assert.strictEqual(trimCell("  a  "), "a");
});

test("trimCell removes tabs at the edges", function () {
  assert.strictEqual(trimCell("\ta\t"), "a");
});

test("trimCell removes NBSP at the edges", function () {
  assert.strictEqual(trimCell("\u00A0a\u00A0"), "a");
});

test("trimCell removes a mix of spaces, tabs and NBSP at the edges", function () {
  assert.strictEqual(trimCell(" \t\u00A0a\u00A0\t "), "a");
});

test("trimCell keeps inner spaces", function () {
  assert.strictEqual(trimCell("a  b"), "a  b");
  assert.strictEqual(trimCell(" a  b "), "a  b");
});

test("trimCell turns a cell of only spaces into an empty string", function () {
  assert.strictEqual(trimCell("   "), "");
});

test("trimCell leaves a cell without extra spaces unchanged", function () {
  assert.strictEqual(trimCell("a"), "a");
});

test("trimCell does not remove line breaks at the edges", function () {
  assert.strictEqual(trimCell("\na\n"), "\na\n");
});
test("limpiar keeps headers and rows unchanged when there is nothing to clean", function () {
  const result = limpiar(["id", "name"], [["1", "Ana"], ["2", "Luis"]]);

  assert.deepStrictEqual(result, {
    headers: ["id", "name"],
    filas: [["1", "Ana"], ["2", "Luis"]],
    recortadas: 0,
    duplicados: 0,
    antes: 2,
    despues: 2,
  });
});

test("limpiar trims the header cells and counts them", function () {
  const result = limpiar([" id ", "name\t"], []);

  assert.deepStrictEqual(result.headers, ["id", "name"]);
  assert.strictEqual(result.recortadas, 2);
  assert.strictEqual(result.antes, 0);
  assert.strictEqual(result.despues, 0);
});

test("limpiar keeps repeated and empty headers as they are", function () {
  const result = limpiar(["a", "a", ""], [["1", "2", "3"]]);

  assert.deepStrictEqual(result.headers, ["a", "a", ""]);
  assert.deepStrictEqual(result.filas, [["1", "2", "3"]]);
});

test("limpiar keeps the first appearance of each duplicate", function () {
  const result = limpiar(["h"], [
    ["1", "Ana"],
    ["2", "Luis"],
    ["1", "Ana"],
    ["3", "Eva"],
    ["2", "Luis"],
  ]);

  assert.deepStrictEqual(result.filas, [["1", "Ana"], ["2", "Luis"], ["3", "Eva"]]);
  assert.strictEqual(result.duplicados, 2);
  assert.strictEqual(result.antes, 5);
  assert.strictEqual(result.despues, 3);
});

test("limpiar removes duplicates created by trimming", function () {
  const result = limpiar(["h"], [[" a "], ["a"]]);

  assert.deepStrictEqual(result.filas, [["a"]]);
  assert.strictEqual(result.duplicados, 1);
  assert.strictEqual(result.recortadas, 1);
  assert.strictEqual(result.antes, 2);
  assert.strictEqual(result.despues, 1);
});

test("limpiar treats upper and lower case as different", function () {
  const result = limpiar(["h"], [["A"], ["a"]]);

  assert.deepStrictEqual(result.filas, [["A"], ["a"]]);
  assert.strictEqual(result.duplicados, 0);
});

test("limpiar treats inner spaces as different", function () {
  const result = limpiar(["h"], [["a  b"], ["a b"]]);

  assert.deepStrictEqual(result.filas, [["a  b"], ["a b"]]);
  assert.strictEqual(result.duplicados, 0);
});

test("limpiar does not fill or cut columns", function () {
  const result = limpiar(["h"], [["a", "b"], ["a", "b", ""]]);

  assert.deepStrictEqual(result.filas, [["a", "b"], ["a", "b", ""]]);

  const shortHeader = limpiar(["h1"], [["1", "2", "3"]]);

  assert.deepStrictEqual(shortHeader.headers, ["h1"]);
  assert.deepStrictEqual(shortHeader.filas, [["1", "2", "3"]]);
});

test("limpiar keeps one of the rows made only of empty cells", function () {
  const emptyCells = limpiar(["h"], [["", ""], ["", ""]]);

  assert.deepStrictEqual(emptyCells.filas, [["", ""]]);
  assert.strictEqual(emptyCells.duplicados, 1);

  const afterTrim = limpiar(["h"], [["  ", ""], ["", ""]]);

  assert.deepStrictEqual(afterTrim.filas, [["", ""]]);
  assert.strictEqual(afterTrim.duplicados, 1);
  assert.strictEqual(afterTrim.recortadas, 1);
});

test("limpiar keeps a single row when all rows are duplicates", function () {
  const result = limpiar(["h"], [["x"], ["x"], ["x"]]);

  assert.deepStrictEqual(result.filas, [["x"]]);
  assert.strictEqual(result.duplicados, 2);
  assert.strictEqual(result.antes, 3);
  assert.strictEqual(result.despues, 1);
});

test("limpiar works with no rows", function () {
  const result = limpiar(["a"], []);

  assert.deepStrictEqual(result.filas, []);
  assert.strictEqual(result.antes, 0);
  assert.strictEqual(result.despues, 0);
});

test("limpiar keeps despues equal to antes minus duplicados", function () {
  const result = limpiar(["h"], [
    ["1", "Ana"],
    ["2", "Luis"],
    ["1", "Ana"],
    ["3", "Eva"],
    ["2", "Luis"],
  ]);

  assert.strictEqual(result.despues, result.antes - result.duplicados);
  assert.strictEqual(result.despues, result.filas.length);
});

test("limpiar does not modify the received headers and rows", function () {
  const headers = [" id ", "name"];
  const rows = [[" 1 ", "Ana"], ["1", "Ana"]];
  const headersCopy = JSON.parse(JSON.stringify(headers));
  const rowsCopy = JSON.parse(JSON.stringify(rows));

  limpiar(headers, rows);

  assert.deepStrictEqual(headers, headersCopy);
  assert.deepStrictEqual(rows, rowsCopy);
});

test("huella tells apart rows with a different number of cells", function () {
  assert.notStrictEqual(huella(["a", "b,c"]), huella(["a,b", "c"]));
  assert.strictEqual(huella(["a", "b"]), huella(["a", "b"]));
  assert.notStrictEqual(huella(["a", "b"]), huella(["a", "b", ""]));
});

test("limpiar counts trimmed cells of rows discarded as duplicates", function () {
  const result = limpiar(["h"], [["a"], [" a "]]);

  assert.deepStrictEqual(result.filas, [["a"]]);
  assert.strictEqual(result.duplicados, 1);
  assert.strictEqual(result.recortadas, 1);
  assert.strictEqual(result.antes, 2);
  assert.strictEqual(result.despues, 1);
});
