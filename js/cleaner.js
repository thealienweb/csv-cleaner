// Pure cleaning logic. No DOM, no storage: every function here is a global
// function so the browser and the Node tests can use it.

// Remove spaces, tabs and NBSP from both edges of a cell (RF-1, RF-2).
// String.prototype.trim() is not used: it also removes line breaks, and
// RF-1 only covers spaces, tabs and NBSP.
function trimCell(cell) {
  return cell.replace(/^[ \t\u00A0]+|[ \t\u00A0]+$/g, "");
}