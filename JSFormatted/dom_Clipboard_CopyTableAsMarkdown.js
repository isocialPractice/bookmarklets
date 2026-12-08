javascript:(function(){
 /* CONFIG VARIABLES */
 var captionClipboardCopyTableAsMarkdown = true;  /* true or false - whether a copy carries the table's caption; C switches it */

 /* Declare global variables. */
 var hostClipboardCopyTableAsMarkdown, captionLineClipboardCopyTableAsMarkdown,
     statusClipboardCopyTableAsMarkdown; /* added elements */
 var markedClipboardCopyTableAsMarkdown = null; /* the table under the pointer, outlined */
 var heldClipboardCopyTableAsMarkdown = null;   /* the outline that table carried before */

 /* Define global variables. */
 var hostIDClipboardCopyTableAsMarkdown = "clipboardCopyTableAsMarkdown--__-unlikely_-_name-__--clipboardCopyTableAsMarkdown";
 var stateKeyClipboardCopyTableAsMarkdown = "clipboardCopyTableAsMarkdownState--__-unlikely_-_name-__--clipboardCopyTableAsMarkdownState";
 var fontClipboardCopyTableAsMarkdown = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var outlineClipboardCopyTableAsMarkdown = "2px solid #1f6feb";
 /* A link is kept as a link only where following it means opening a page or writing a message.
    A javascript: or data: href carries code, and a cell is not the place to hand a reader one. */
 var schemesClipboardCopyTableAsMarkdown = { "http:": true, "https:": true, "mailto:": true };

 /* The caption setting outlives an exit, so a second run copies the way the last one was left. */
 var stateClipboardCopyTableAsMarkdown = window[stateKeyClipboardCopyTableAsMarkdown] || (window[stateKeyClipboardCopyTableAsMarkdown] = { exit: null, caption: captionClipboardCopyTableAsMarkdown });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClipboardCopyTableAsMarkdown = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClipboardCopyTableAsMarkdown = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClipboardCopyTableAsMarkdown(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* A cell's own words, on one line. innerText is what a reader sees, so a cell the page keeps
    hidden contributes nothing; textContent stands in where innerText is not there. A pipe table
    holds one line per row, so a value that wrapped over several comes back as one.            */
 const cellTextClipboardCopyTableAsMarkdown = (cell) => {
  let said = typeof cell.innerText == "string" ? cell.innerText : cell.textContent;
  return String(said == null ? "" : said).replace(/\s+/g, " ").trim();
 };

 /* One cell's words as Markdown. A pipe ends a cell, so it is escaped; a backslash is escaped
    first, or the backslash a value holds would escape the pipe that follows it.               */
 const mdTextClipboardCopyTableAsMarkdown = (said) => said.replace(/\\/g, "\\\\").replace(/\|/g, "\\|");

 /* A per cent sign, built rather than written. A javascript: URL is unescaped on its way into the
    bookmark, so a per cent escape written out in this file would decode there and the decoded
    text is what runs: an escape for an open bracket would reach the bookmark as the bracket
    itself and encode nothing at all. The sign and its two digits are joined here instead.    */
 var percentClipboardCopyTableAsMarkdown = String.fromCharCode(37);

 /* A link's address, with the characters that would close the Markdown link encoded. */
 const addressClipboardCopyTableAsMarkdown = (href) => String(href).replace(/[()|\s]/g, function(ch) {
  return percentClipboardCopyTableAsMarkdown
   + (ch == "(" ? "28" : ch == ")" ? "29" : ch == "|" ? "7C" : "20");
 });

 /* One cell as Markdown. A cell whose whole content is one link keeps it, which is what a pipe
    table can carry and a spreadsheet cannot; anything else is the cell's words, escaped.      */
 const cellMarkdownClipboardCopyTableAsMarkdown = (cell) => {
  let said = cellTextClipboardCopyTableAsMarkdown(cell);
  let links = cell.querySelectorAll ? cell.querySelectorAll("a[href]") : [];
  if (said && links.length == 1) {
   let link = links[0];
   if (schemesClipboardCopyTableAsMarkdown[link.protocol]
    && cellTextClipboardCopyTableAsMarkdown(link) == said) {
    return "[" + mdTextClipboardCopyTableAsMarkdown(said).replace(/\]/g, "\\]") + "]("
     + addressClipboardCopyTableAsMarkdown(link.href) + ")";
   }
  }
  return mdTextClipboardCopyTableAsMarkdown(said);
 };

 /* The table as a grid of Markdown fields, every row as wide as the widest, so a value sits
    under the column a reader reads it under. A cell that covers more than one place repeats its
    value across every place it covers: colspan across the row, rowspan down the rows. A pipe
    table has no spanned cells either, so the choice is the value in each of them or a run of
    blanks, and this reads the table the way its CSV companion does.                           */
 const gridOfClipboardCopyTableAsMarkdown = (table) => {
  let rows = Array.prototype.slice.call(table.rows);
  let grid = rows.map(function() { return []; });
  rows.forEach(function(row, r) {
   let at = 0;
   Array.prototype.forEach.call(row.cells, function(cell) {
    let said = cellMarkdownClipboardCopyTableAsMarkdown(cell);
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

 /* How many of the table's rows are its heading. A pipe table has exactly one heading row, so
    the rows of a thead are read as one: each column takes the words above it, in order, with a
    value a rowspan repeated down the column said once. A table with no thead gives its first
    row, as the Markdown this bookmarklet's converter companion writes does.                   */
 const headRowsOfClipboardCopyTableAsMarkdown = (table) => {
  let heads = table.tHead ? table.tHead.rows.length : 0;
  return heads > 0 ? heads : 1;
 };
 const headingOfClipboardCopyTableAsMarkdown = (grid, heads) => {
  let wide = grid[0].length;
  let out = [];
  for (let c = 0; c < wide; c++) {
   let said = [];
   for (let r = 0; r < heads && r < grid.length; r++) {
    let word = grid[r][c];
    if (word && said.indexOf(word) < 0) { said.push(word); }
   }
   out.push(said.join(" "));
  }
  return out;
 };

 /* One pipe table row. */
 const lineOfClipboardCopyTableAsMarkdown = (fields) => "| " + fields.join(" | ") + " |";

 /* The grid as one GitHub-flavored Markdown table: the heading row, the row of dashes under it
    that makes it a table, then a line per row of the body. The caption, where the table has one
    and the setting is on, reads as a bold line above it.                                      */
 const textOfClipboardCopyTableAsMarkdown = (table, grid) => {
  let heads = headRowsOfClipboardCopyTableAsMarkdown(table);
  let lines = [];
  if (stateClipboardCopyTableAsMarkdown.caption && table.caption) {
   let said = cellTextClipboardCopyTableAsMarkdown(table.caption);
   if (said) { lines.push("**" + mdTextClipboardCopyTableAsMarkdown(said) + "**", ""); }
  }
  lines.push(lineOfClipboardCopyTableAsMarkdown(headingOfClipboardCopyTableAsMarkdown(grid, heads)));
  lines.push(lineOfClipboardCopyTableAsMarkdown(grid[0].map(function() { return "---"; })));
  for (let r = heads; r < grid.length; r++) {
   lines.push(lineOfClipboardCopyTableAsMarkdown(grid[r]));
  }
  return lines.join("\n");
 };

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other clipboard
    bookmarklets here do.                                                                    */
 const copyClipboardCopyTableAsMarkdown = (text, done) => {
  let byHand = function() {
   let box = makeClipboardCopyTableAsMarkdown("textarea", {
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
 const unmarkClipboardCopyTableAsMarkdown = () => {
  if (!markedClipboardCopyTableAsMarkdown) { return; }
  if (heldClipboardCopyTableAsMarkdown && heldClipboardCopyTableAsMarkdown.value) {
   markedClipboardCopyTableAsMarkdown.style.setProperty("outline", heldClipboardCopyTableAsMarkdown.value, heldClipboardCopyTableAsMarkdown.priority);
  } else {
   markedClipboardCopyTableAsMarkdown.style.removeProperty("outline");
  }
  markedClipboardCopyTableAsMarkdown = null;
  heldClipboardCopyTableAsMarkdown = null;
 };

 /* Outline the table under the pointer, so a reader sees which one a click would copy. */
 const markClipboardCopyTableAsMarkdown = (table) => {
  if (markedClipboardCopyTableAsMarkdown === table) { return; }
  unmarkClipboardCopyTableAsMarkdown();
  if (!table) { return; }
  markedClipboardCopyTableAsMarkdown = table;
  heldClipboardCopyTableAsMarkdown = {
   value: table.style.getPropertyValue("outline"),
   priority: table.style.getPropertyPriority("outline")
  };
  table.style.setProperty("outline", outlineClipboardCopyTableAsMarkdown, "important");
 };

 /* The caption setting and the last thing done, in the panel. */
 const reportClipboardCopyTableAsMarkdown = (message) => {
  captionLineClipboardCopyTableAsMarkdown.textContent = "Caption: "
   + (stateClipboardCopyTableAsMarkdown.caption ? "on" : "off");
  if (message != null) { statusClipboardCopyTableAsMarkdown.textContent = message; }
 };

 const switchCaptionClipboardCopyTableAsMarkdown = () => {
  stateClipboardCopyTableAsMarkdown.caption = !stateClipboardCopyTableAsMarkdown.caption;
  reportClipboardCopyTableAsMarkdown(stateClipboardCopyTableAsMarkdown.caption
   ? "The table's caption comes with it, as a bold line"
   : "The table alone, with no caption above it");
 };

 /* The table a point in the page belongs to, never one of this bookmarklet's own elements. */
 const tableOfClipboardCopyTableAsMarkdown = (node) => {
  if (!node || node === hostClipboardCopyTableAsMarkdown) { return null; }
  if (!node.closest) { return null; }
  return node.closest("table");
 };

 /* Copy the table that was clicked. */
 const copyTableClipboardCopyTableAsMarkdown = (table) => {
  let grid = gridOfClipboardCopyTableAsMarkdown(table);
  if (!grid.length || !grid[0].length) {
   reportClipboardCopyTableAsMarkdown("That table holds no cells");
   return;
  }
  let heads = headRowsOfClipboardCopyTableAsMarkdown(table);
  copyClipboardCopyTableAsMarkdown(textOfClipboardCopyTableAsMarkdown(table, grid), function(ok) {
   reportClipboardCopyTableAsMarkdown((ok ? "Copied " : "Could not copy ")
    + Math.max(grid.length - heads, 0) + " row(s) × " + grid[0].length
    + " column(s) as a Markdown table");
  });
 };

 /* Point at a table: outline it. */
 const onOverClipboardCopyTableAsMarkdown = (e) => {
  markClipboardCopyTableAsMarkdown(tableOfClipboardCopyTableAsMarkdown(e.target));
 };

 /* Click a table: copy it, and let the page see nothing of the click. A click anywhere else is
    the page's own, so a reader can still use the page while the bookmarklet is on.          */
 const onClickClipboardCopyTableAsMarkdown = (e) => {
  let table = tableOfClipboardCopyTableAsMarkdown(e.target);
  if (!table) { return; }
  e.preventDefault();
  e.stopPropagation();
  markClipboardCopyTableAsMarkdown(table);
  copyTableClipboardCopyTableAsMarkdown(table);
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyClipboardCopyTableAsMarkdown = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateClipboardCopyTableAsMarkdown.exit();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "c" || k == "C") {
   switchCaptionClipboardCopyTableAsMarkdown();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonClipboardCopyTableAsMarkdown = (label, run) => {
  let b = makeClipboardCopyTableAsMarkdown("button", {
   font: fontClipboardCopyTableAsMarkdown, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const buildClipboardCopyTableAsMarkdown = () => {
  hostClipboardCopyTableAsMarkdown = makeClipboardCopyTableAsMarkdown("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClipboardCopyTableAsMarkdown.id = hostIDClipboardCopyTableAsMarkdown;
  let root = hostClipboardCopyTableAsMarkdown.attachShadow({ mode: "open" });
  let panel = makeClipboardCopyTableAsMarkdown("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontClipboardCopyTableAsMarkdown,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClipboardCopyTableAsMarkdown("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clipboard - Copy Table As Markdown"));
  panel.appendChild(makeClipboardCopyTableAsMarkdown("div", {}, "Click a table to copy it · C: caption on or off · Esc: done"));
  captionLineClipboardCopyTableAsMarkdown = makeClipboardCopyTableAsMarkdown("div", { "margin-top": "4px", "font-weight": "600" }, "Caption: on");
  statusClipboardCopyTableAsMarkdown = makeClipboardCopyTableAsMarkdown("div", { opacity: ".8", "min-height": "17px" }, "Point at a table to outline it");
  panel.appendChild(captionLineClipboardCopyTableAsMarkdown);
  panel.appendChild(statusClipboardCopyTableAsMarkdown);
  panel.appendChild(makeButtonClipboardCopyTableAsMarkdown("Caption on or off", switchCaptionClipboardCopyTableAsMarkdown));
  panel.appendChild(makeButtonClipboardCopyTableAsMarkdown("Done", function() { stateClipboardCopyTableAsMarkdown.exit(); }));
  root.appendChild(panel);
 };

 /* Turn off: the page keeps the clipboard and nothing else. */
 const exitClipboardCopyTableAsMarkdown = () => {
  window.removeEventListener("mouseover", onOverClipboardCopyTableAsMarkdown, true);
  window.removeEventListener("click", onClickClipboardCopyTableAsMarkdown, true);
  window.removeEventListener("keydown", onKeyClipboardCopyTableAsMarkdown, true);
  unmarkClipboardCopyTableAsMarkdown();
  if (hostClipboardCopyTableAsMarkdown && hostClipboardCopyTableAsMarkdown.parentNode) { hostClipboardCopyTableAsMarkdown.parentNode.removeChild(hostClipboardCopyTableAsMarkdown); }
  hostClipboardCopyTableAsMarkdown = null;
  stateClipboardCopyTableAsMarkdown.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClipboardCopyTableAsMarkdown() {
  /* running already: the second click turns it off */
  if (stateClipboardCopyTableAsMarkdown.exit) {
   stateClipboardCopyTableAsMarkdown.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClipboardCopyTableAsMarkdown();
  document.documentElement.appendChild(hostClipboardCopyTableAsMarkdown);
  window.addEventListener("mouseover", onOverClipboardCopyTableAsMarkdown, true);
  window.addEventListener("click", onClickClipboardCopyTableAsMarkdown, true);
  window.addEventListener("keydown", onKeyClipboardCopyTableAsMarkdown, true);
  stateClipboardCopyTableAsMarkdown.exit = exitClipboardCopyTableAsMarkdown;
  let found = document.getElementsByTagName("table").length;
  reportClipboardCopyTableAsMarkdown(found
   ? found + " table(s) on this page"
   : "No table on this page");
  console.log("Bookmarklet running:");
 }
 ClipboardCopyTableAsMarkdown();
})();
