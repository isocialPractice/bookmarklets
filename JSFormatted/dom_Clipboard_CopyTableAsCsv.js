javascript:(function(){
 /* CONFIG VARIABLES */
 var formatClipboardCopyTableAsCsv = "csv";  /* "csv" or "tsv" - what a click copies; T switches it */

 /* Declare global variables. */
 var hostClipboardCopyTableAsCsv, formatLineClipboardCopyTableAsCsv,
     statusClipboardCopyTableAsCsv; /* added elements */
 var markedClipboardCopyTableAsCsv = null; /* the table under the pointer, outlined */
 var heldClipboardCopyTableAsCsv = null;   /* the outline that table carried before */

 /* Define global variables. */
 var hostIDClipboardCopyTableAsCsv = "clipboardCopyTableAsCsv--__-unlikely_-_name-__--clipboardCopyTableAsCsv";
 var stateKeyClipboardCopyTableAsCsv = "clipboardCopyTableAsCsvState--__-unlikely_-_name-__--clipboardCopyTableAsCsvState";
 var fontClipboardCopyTableAsCsv = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var outlineClipboardCopyTableAsCsv = "2px solid #1f6feb";

 /* The format outlives an exit, so a second run copies the way the last one was left. */
 var stateClipboardCopyTableAsCsv = window[stateKeyClipboardCopyTableAsCsv] || (window[stateKeyClipboardCopyTableAsCsv] = { exit: null, format: formatClipboardCopyTableAsCsv });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClipboardCopyTableAsCsv = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClipboardCopyTableAsCsv = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClipboardCopyTableAsCsv(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* A cell's own words, on one line. innerText is what a reader sees, so a cell the page keeps
    hidden contributes nothing; textContent stands in where innerText is not there.          */
 const cellTextClipboardCopyTableAsCsv = (cell) => {
  let said = typeof cell.innerText == "string" ? cell.innerText : cell.textContent;
  return String(said == null ? "" : said).replace(/\s+/g, " ").trim();
 };

 /* One CSV field. A comma, a quote or a line break inside the value means the whole field is
    quoted and its own quotes doubled, which is how a spreadsheet reads it back.             */
 const csvFieldClipboardCopyTableAsCsv = (said) => {
  if (!/[",\r\n]/.test(said)) { return said; }
  return '"' + said.replace(/"/g, '""') + '"';
 };

 /* One TSV field. TSV has no quoting at all, so a tab or a line break inside a value becomes a
    space: left in, it would be read as the end of the field or the end of the row.           */
 const tsvFieldClipboardCopyTableAsCsv = (said) => said.replace(/[\t\r\n]+/g, " ");

 /* The table as a grid of fields, every row as wide as the widest, so a value sits under the
    column a reader reads it under. A cell that covers more than one place repeats its value
    across every place it covers: colspan across the row, rowspan down the rows. A spreadsheet
    has no spanned cells, so the choice is the value in each of them or a run of blanks, and a
    column of blanks cannot be sorted, filtered or summed.                                    */
 const gridOfClipboardCopyTableAsCsv = (table) => {
  let rows = Array.prototype.slice.call(table.rows);
  let grid = rows.map(function() { return []; });
  rows.forEach(function(row, r) {
   let at = 0;
   Array.prototype.forEach.call(row.cells, function(cell) {
    let said = cellTextClipboardCopyTableAsCsv(cell);
    let across = cell.colSpan > 0 ? cell.colSpan : 1;
    let down = cell.rowSpan > 0 ? cell.rowSpan : 1;
    /* a cell carried down from an earlier row already holds this column */
    while (grid[r][at] !== undefined) { at++; }
    for (let dr = 0; dr < down && r + dr < rows.length; dr++) {
     for (let dc = 0; dc < across; dc++) { grid[r + dr][at + dc] = said; }
    }
    at += across;
   });
  });
  let wide = 0;
  grid.forEach(function(line) { if (line.length > wide) { wide = line.length; } });
  return grid.map(function(line) {
   let out = [];
   for (let i = 0; i < wide; i++) { out.push(line[i] === undefined ? "" : line[i]); }
   return out;
  });
 };

 /* The grid as one string. CSV rows end CRLF, as RFC 4180 has them. */
 const textOfClipboardCopyTableAsCsv = (grid, format) => {
  let tsv = format == "tsv";
  let field = tsv ? tsvFieldClipboardCopyTableAsCsv : csvFieldClipboardCopyTableAsCsv;
  return grid.map(function(line) { return line.map(field).join(tsv ? "\t" : ","); }).join("\r\n");
 };

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other clipboard
    bookmarklets here do.                                                                    */
 const copyClipboardCopyTableAsCsv = (text, done) => {
  let byHand = function() {
   let box = makeClipboardCopyTableAsCsv("textarea", {
    position: "fixed", top: "-1000px", left: "-1000px", width: "10px", height: "10px", opacity: "0"
   });
   box.value = text;
   document.body.appendChild(box);
   box.select();
   let ok = false;
   try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
   document.body.removeChild(box);
   done(ok);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
   navigator.clipboard.writeText(text).then(function() { done(true); }, byHand);
   return;
  }
  byHand();
 };

 /* Put back the outline the marked table carried, and forget it. */
 const unmarkClipboardCopyTableAsCsv = () => {
  if (!markedClipboardCopyTableAsCsv) { return; }
  if (heldClipboardCopyTableAsCsv && heldClipboardCopyTableAsCsv.value) {
   markedClipboardCopyTableAsCsv.style.setProperty("outline", heldClipboardCopyTableAsCsv.value, heldClipboardCopyTableAsCsv.priority);
  } else {
   markedClipboardCopyTableAsCsv.style.removeProperty("outline");
  }
  markedClipboardCopyTableAsCsv = null;
  heldClipboardCopyTableAsCsv = null;
 };

 /* Outline the table under the pointer, so a reader sees which one a click would copy. */
 const markClipboardCopyTableAsCsv = (table) => {
  if (markedClipboardCopyTableAsCsv === table) { return; }
  unmarkClipboardCopyTableAsCsv();
  if (!table) { return; }
  markedClipboardCopyTableAsCsv = table;
  heldClipboardCopyTableAsCsv = {
   value: table.style.getPropertyValue("outline"),
   priority: table.style.getPropertyPriority("outline")
  };
  table.style.setProperty("outline", outlineClipboardCopyTableAsCsv, "important");
 };

 /* The format and the last thing done, in the panel. */
 const reportClipboardCopyTableAsCsv = (message) => {
  formatLineClipboardCopyTableAsCsv.textContent = "Copying as: " + String(stateClipboardCopyTableAsCsv.format).toUpperCase();
  if (message != null) { statusClipboardCopyTableAsCsv.textContent = message; }
 };

 const switchFormatClipboardCopyTableAsCsv = () => {
  stateClipboardCopyTableAsCsv.format = stateClipboardCopyTableAsCsv.format == "tsv" ? "csv" : "tsv";
  reportClipboardCopyTableAsCsv(stateClipboardCopyTableAsCsv.format == "tsv"
   ? "Tabs now, for pasting straight into a spreadsheet"
   : "Commas now, for a .csv file");
 };

 /* The table a point in the page belongs to, never one of this bookmarklet's own elements. */
 const tableOfClipboardCopyTableAsCsv = (node) => {
  if (!node || node === hostClipboardCopyTableAsCsv) { return null; }
  if (!node.closest) { return null; }
  return node.closest("table");
 };

 /* Copy the table that was clicked. */
 const copyTableClipboardCopyTableAsCsv = (table) => {
  let grid = gridOfClipboardCopyTableAsCsv(table);
  if (!grid.length || !grid[0].length) {
   reportClipboardCopyTableAsCsv("That table holds no cells");
   return;
  }
  let format = stateClipboardCopyTableAsCsv.format;
  copyClipboardCopyTableAsCsv(textOfClipboardCopyTableAsCsv(grid, format), function(ok) {
   reportClipboardCopyTableAsCsv((ok ? "Copied " : "Could not copy ") + grid.length + " row(s) × "
    + grid[0].length + " column(s) as " + String(format).toUpperCase());
  });
 };

 /* Point at a table: outline it. */
 const onOverClipboardCopyTableAsCsv = (e) => {
  markClipboardCopyTableAsCsv(tableOfClipboardCopyTableAsCsv(e.target));
 };

 /* Click a table: copy it, and let the page see nothing of the click. A click anywhere else is
    the page's own, so a reader can still use the page while the bookmarklet is on.          */
 const onClickClipboardCopyTableAsCsv = (e) => {
  let table = tableOfClipboardCopyTableAsCsv(e.target);
  if (!table) { return; }
  e.preventDefault();
  e.stopPropagation();
  markClipboardCopyTableAsCsv(table);
  copyTableClipboardCopyTableAsCsv(table);
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyClipboardCopyTableAsCsv = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateClipboardCopyTableAsCsv.exit();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "t" || k == "T") {
   switchFormatClipboardCopyTableAsCsv();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonClipboardCopyTableAsCsv = (label, run) => {
  let b = makeClipboardCopyTableAsCsv("button", {
   font: fontClipboardCopyTableAsCsv, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
   "border-radius": "6px", padding: "2px 8px", margin: "6px 6px 0 0", cursor: "pointer"
  }, label);
  b.type = "button";
  b.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   run();
  });
  return b;
 };

 /* The help panel, in a shadow root so the page's own rules never reach it. */
 const buildClipboardCopyTableAsCsv = () => {
  hostClipboardCopyTableAsCsv = makeClipboardCopyTableAsCsv("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClipboardCopyTableAsCsv.id = hostIDClipboardCopyTableAsCsv;
  let root = hostClipboardCopyTableAsCsv.attachShadow({ mode: "open" });
  let panel = makeClipboardCopyTableAsCsv("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontClipboardCopyTableAsCsv,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClipboardCopyTableAsCsv("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clipboard - Copy Table As CSV"));
  panel.appendChild(makeClipboardCopyTableAsCsv("div", {}, "Click a table to copy it · T: commas or tabs · Esc: done"));
  formatLineClipboardCopyTableAsCsv = makeClipboardCopyTableAsCsv("div", { "margin-top": "4px", "font-weight": "600" }, "Copying as: CSV");
  statusClipboardCopyTableAsCsv = makeClipboardCopyTableAsCsv("div", { opacity: ".8", "min-height": "17px" }, "Point at a table to outline it");
  panel.appendChild(formatLineClipboardCopyTableAsCsv);
  panel.appendChild(statusClipboardCopyTableAsCsv);
  panel.appendChild(makeButtonClipboardCopyTableAsCsv("Commas or tabs", switchFormatClipboardCopyTableAsCsv));
  panel.appendChild(makeButtonClipboardCopyTableAsCsv("Done", function() { stateClipboardCopyTableAsCsv.exit(); }));
  root.appendChild(panel);
 };

 /* Turn off: the page keeps the clipboard and nothing else. */
 const exitClipboardCopyTableAsCsv = () => {
  window.removeEventListener("mouseover", onOverClipboardCopyTableAsCsv, true);
  window.removeEventListener("click", onClickClipboardCopyTableAsCsv, true);
  window.removeEventListener("keydown", onKeyClipboardCopyTableAsCsv, true);
  unmarkClipboardCopyTableAsCsv();
  if (hostClipboardCopyTableAsCsv && hostClipboardCopyTableAsCsv.parentNode) { hostClipboardCopyTableAsCsv.parentNode.removeChild(hostClipboardCopyTableAsCsv); }
  hostClipboardCopyTableAsCsv = null;
  stateClipboardCopyTableAsCsv.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClipboardCopyTableAsCsv() {
  /* running already: the second click turns it off */
  if (stateClipboardCopyTableAsCsv.exit) {
   stateClipboardCopyTableAsCsv.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClipboardCopyTableAsCsv();
  document.documentElement.appendChild(hostClipboardCopyTableAsCsv);
  window.addEventListener("mouseover", onOverClipboardCopyTableAsCsv, true);
  window.addEventListener("click", onClickClipboardCopyTableAsCsv, true);
  window.addEventListener("keydown", onKeyClipboardCopyTableAsCsv, true);
  stateClipboardCopyTableAsCsv.exit = exitClipboardCopyTableAsCsv;
  let found = document.getElementsByTagName("table").length;
  reportClipboardCopyTableAsCsv(found
   ? found + " table(s) on this page"
   : "No table on this page");
  console.log("Bookmarklet running:");
 }
 ClipboardCopyTableAsCsv();
})();
