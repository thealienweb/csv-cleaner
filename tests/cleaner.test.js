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