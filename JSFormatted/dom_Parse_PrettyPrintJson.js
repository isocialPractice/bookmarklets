javascript:(function(){
 /* CONFIG VARIABLES */
 var openDepthParsePrettyPrintJson = "2";     /* how many levels of the tree stand open on the first run */
 var maxRowsParsePrettyPrintJson = "4000";    /* the most rows drawn, so a huge response still answers */

 /* Declare global variables. */
 var hostParsePrettyPrintJson, panelParsePrettyPrintJson, treeParsePrettyPrintJson,
     findParsePrettyPrintJson, countsParsePrettyPrintJson, statusParsePrettyPrintJson,
     sourceParsePrettyPrintJson;  /* added elements */

 /* Define global variables. */
 var hostIDParsePrettyPrintJson = "parsePrettyPrintJson--__-unlikely_-_name-__--parsePrettyPrintJson";
 var stateKeyParsePrettyPrintJson = "parsePrettyPrintJsonState--__-unlikely_-_name-__--parsePrettyPrintJsonState";
 var fontParsePrettyPrintJson = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var monoParsePrettyPrintJson = "12px/1.5 ui-monospace,SFMono-Regular,Consolas,Liberation Mono,Menlo,monospace";
 var openMarkParsePrettyPrintJson = "\u25be";   /* a branch standing open */
 var shutMarkParsePrettyPrintJson = "\u25b8";   /* a branch folded away */
 /* One entry per drawn row, in the order the rows were drawn, so a parent is always before its
    children and one pass over the list settles what is on screen.                              */
 var rowsParsePrettyPrintJson = [];
 var dataParsePrettyPrintJson = null;
 var cappedParsePrettyPrintJson = false;
 var searchingParsePrettyPrintJson = false;

 /* Kept on the window so a second run finds the first one's tree and puts it away rather than
    stacking another.                                                                          */
 var stateParsePrettyPrintJson = window[stateKeyParsePrettyPrintJson] || (window[stateKeyParsePrettyPrintJson] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleParsePrettyPrintJson = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 /* Every piece of this tree is written with textContent and never with markup, so a string the
    response happens to hold - a tag, an attribute, a whole element - is drawn as the characters
    it is rather than parsed into elements on the page's own origin. That is the whole reason this
    bookmarklet can be pointed at a response nobody has read yet.                                */
 const makeParsePrettyPrintJson = (tag, css, text) => {
  let el = document.createElement(tag);
  styleParsePrettyPrintJson(el, css);
  if (text != null) { el.textContent = text; }
  return el;
 };
 const lineParsePrettyPrintJson = (css, text) => {
  css.display = "block";
  return makeParsePrettyPrintJson("div", css, text);
 };

 /* What a value is, in the four shapes JSON has beyond a plain scalar. */
 const kindParsePrettyPrintJson = (value) => {
  if (value === null) { return "null"; }
  if (Array.isArray(value)) { return "array"; }
  return typeof value;
 };

 /* How a value reads on its own row. A container gives its size rather than its contents, because
    its contents are the rows nested under it; a string keeps its quotes, so an empty string and a
    missing one are told apart at a glance.                                                      */
 const readsParsePrettyPrintJson = (value) => {
  let kind = kindParsePrettyPrintJson(value);
  if (kind == "array") {
   return "[" + value.length + (value.length == 1 ? " item]" : " items]");
  }
  if (kind == "object") {
   let n = Object.keys(value).length;
   return "{" + n + (n == 1 ? " key}" : " keys}");
  }
  if (kind == "string") { return JSON.stringify(value); }
  return String(value);
 };

 /* The colour a value is drawn in, so the shapes are told apart without reading them. */
 const tintParsePrettyPrintJson = (value) => {
  let kind = kindParsePrettyPrintJson(value);
  if (kind == "string") { return "#a5d6ff"; }
  if (kind == "number") { return "#79c0ff"; }
  if (kind == "boolean") { return "#ffa657"; }
  if (kind == "null") { return "#8b949e"; }
  return "#8b949e";
 };

 /* One row, and its children under it. The row's own line is a div inside the li, so folding the
    branch hides the nested list and leaves the line that opens it on screen.                    */
 const drawParsePrettyPrintJson = (list, key, value, depth, parent) => {
  if (rowsParsePrettyPrintJson.length >= Number(maxRowsParsePrettyPrintJson)) {
   cappedParsePrettyPrintJson = true;
   return;
  }
  let kind = kindParsePrettyPrintJson(value);
  let branch = kind == "object" || kind == "array";
  let li = makeParsePrettyPrintJson("li", { display: "block", margin: "0", padding: "0", "list-style": "none" });
  let head = makeParsePrettyPrintJson("div", {
   display: "block", font: monoParsePrettyPrintJson, "white-space": "pre-wrap",
   "word-break": "break-word", padding: "1px 0", cursor: branch ? "pointer" : "default"
  });
  let mark = null;
  if (branch) {
   mark = makeParsePrettyPrintJson("span", {
    display: "inline-block", width: "12px", color: "#8b949e", "margin-right": "2px"
   }, openMarkParsePrettyPrintJson);
  } else {
   mark = makeParsePrettyPrintJson("span", { display: "inline-block", width: "12px", "margin-right": "2px" }, "");
  }
  head.appendChild(mark);
  head.appendChild(makeParsePrettyPrintJson("span", { color: "#7ee787" }, key == null ? "(root)" : key));
  head.appendChild(makeParsePrettyPrintJson("span", { color: "#8b949e" }, ": "));
  head.appendChild(makeParsePrettyPrintJson("span", { color: tintParsePrettyPrintJson(value) }, readsParsePrettyPrintJson(value)));
  li.appendChild(head);
  let kid = null;
  if (branch) {
   kid = makeParsePrettyPrintJson("ul", {
    display: "block", margin: "0", padding: "0 0 0 16px", "list-style": "none"
   });
   li.appendChild(kid);
  }
  list.appendChild(li);
  /* What the search reads: the key and the value as they are drawn, so a reader searching for what
     is on screen finds it.                                                                       */
  let row = {
   li: li, kid: kid, mark: mark, parent: parent,
   open: branch && depth < Number(openDepthParsePrettyPrintJson),
   hidden: false, was: false, shown: true,
   text: ((key == null ? "(root)" : key) + ": " + readsParsePrettyPrintJson(value)).toLowerCase()
  };
  let mine = rowsParsePrettyPrintJson.length;
  rowsParsePrettyPrintJson.push(row);
  if (branch && kid) {
   if (kind == "array") {
    for (let i = 0; i < value.length; i++) {
     drawParsePrettyPrintJson(kid, "[" + i + "]", value[i], depth + 1, mine);
    }
   } else {
    let keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
     drawParsePrettyPrintJson(kid, keys[i], value[keys[i]], depth + 1, mine);
    }
   }
  }
 };

 /* One pass over the rows settles the whole view. A row is on screen when nothing hid it and every
    row above it in its own branch is on screen and open, which is knowable in one pass because a
    parent is always drawn before its children.                                                   */
 const refreshParsePrettyPrintJson = () => {
  let shown = 0;
  for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
   let row = rowsParsePrettyPrintJson[i];
   let up = row.parent < 0 ? null : rowsParsePrettyPrintJson[row.parent];
   row.shown = !row.hidden && (up === null || (up.shown && up.open));
   styleParsePrettyPrintJson(row.li, { display: row.shown ? "block" : "none" });
   if (row.kid) {
    styleParsePrettyPrintJson(row.kid, { display: row.open ? "block" : "none" });
    row.mark.textContent = row.open ? openMarkParsePrettyPrintJson : shutMarkParsePrettyPrintJson;
   }
   if (row.shown) { shown++; }
  }
  if (countsParsePrettyPrintJson) {
   countsParsePrettyPrintJson.textContent = "Rows: " + shown + " of " + rowsParsePrettyPrintJson.length + " shown";
  }
  return shown;
 };

 const sayParsePrettyPrintJson = (message) => {
  if (statusParsePrettyPrintJson) { statusParsePrettyPrintJson.textContent = message; }
 };

 /* Every branch at once. Collapsing leaves the root open, so the response's own top level keys stay
    on screen rather than the view folding down to a single line. While a search is up this is the
    reader's own fold, exactly as a click on a branch is, so it is what the cleared box puts back
    rather than the state the search was started from - otherwise the button says it opened every
    branch and clearing the box throws the whole of it away.                                      */
 const foldParsePrettyPrintJson = (open) => {
  for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
   let row = rowsParsePrettyPrintJson[i];
   if (!row.kid) { continue; }
   row.open = open || row.parent < 0;
   if (searchingParsePrettyPrintJson) { row.was = row.open; }
  }
  refreshParsePrettyPrintJson();
  sayParsePrettyPrintJson(open ? "Opened every branch" : "Closed every branch");
 };

 /* Search hides every row that does not match and keeps the branch down to each one that does, so a
    match deep in a folded part of the response is on screen without the reader opening the way to
    it by hand. The open state each branch had is kept, and clearing the box puts it back.        */
 const seekParsePrettyPrintJson = () => {
  let want = (findParsePrettyPrintJson ? findParsePrettyPrintJson.value : "").trim().toLowerCase();
  if (!want) {
   if (searchingParsePrettyPrintJson) {
    for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
     rowsParsePrettyPrintJson[i].hidden = false;
     if (rowsParsePrettyPrintJson[i].kid) { rowsParsePrettyPrintJson[i].open = rowsParsePrettyPrintJson[i].was; }
    }
    searchingParsePrettyPrintJson = false;
    refreshParsePrettyPrintJson();
    sayParsePrettyPrintJson("Search cleared");
   }
   return;
  }
  if (!searchingParsePrettyPrintJson) {
   for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
    rowsParsePrettyPrintJson[i].was = rowsParsePrettyPrintJson[i].open;
   }
   searchingParsePrettyPrintJson = true;
  }
  let hits = 0;
  for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) { rowsParsePrettyPrintJson[i].hidden = true; }
  for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
   let row = rowsParsePrettyPrintJson[i];
   if (row.text.indexOf(want) < 0) { continue; }
   hits++;
   row.hidden = false;
   let up = row.parent;
   while (up >= 0) {
    let above = rowsParsePrettyPrintJson[up];
    above.hidden = false;
    above.open = true;
    up = above.parent;
   }
  }
  refreshParsePrettyPrintJson();
  sayParsePrettyPrintJson("Search: " + hits + " of " + rowsParsePrettyPrintJson.length + " rows match");
 };

 /* The response as a reader would want it pasted somewhere else: indented, and nothing added. */
 const copyParsePrettyPrintJson = () => {
  if (dataParsePrettyPrintJson === null) { return; }
  let text;
  try {
   text = JSON.stringify(dataParsePrettyPrintJson, null, 2);
  } catch (err) {
   sayParsePrettyPrintJson("This response is too deep to write out");
   return;
  }
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
   sayParsePrettyPrintJson("This browser gives no clipboard to write to");
   return;
  }
  navigator.clipboard.writeText(text).then(function() {
   sayParsePrettyPrintJson("The formatted JSON is on the clipboard: " + text.length + " characters");
  }, function() {
   sayParsePrettyPrintJson("The browser refused the clipboard");
  });
 };

 /* Where the response is on the page. A browser given application/json draws the body as one pre
    block, so that is read first; a page that holds its JSON somewhere else is read whole. Only
    JSON.parse decides - nothing here is run as code, and a page that is not a response at all is
    left exactly as it is.                                                                      */
 const findJsonParsePrettyPrintJson = () => {
  let tries = [];
  let pres = document.getElementsByTagName("pre");
  for (let i = 0; i < pres.length && i < 20; i++) {
   tries.push({ from: "the page's pre block", text: pres[i].textContent });
  }
  if (document.body) { tries.push({ from: "the page's text", text: document.body.textContent }); }
  for (let i = 0; i < tries.length; i++) {
   let text = String(tries[i].text == null ? "" : tries[i].text).trim();
   if (!text) { continue; }
   if ("{[\"-0123456789tfn".indexOf(text.charAt(0)) < 0) { continue; }
   try {
    return { from: tries[i].from, data: JSON.parse(text) };
   } catch (err) { continue; }
  }
  return null;
 };

 /* One toolbar button. */
 const makeButtonParsePrettyPrintJson = (label, run) => {
  let b = makeParsePrettyPrintJson("button", {
   font: fontParsePrettyPrintJson, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
   "border-radius": "6px", padding: "3px 9px", margin: "0 0 0 6px", cursor: "pointer"
  }, label);
  b.type = "button";
  b.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   run();
  });
  return b;
 };

 /* Escape is the only key this one takes: the search box is the page's own typing while the tree is
    up, so a letter key of this bookmarklet's own would be a letter the reader could not search for. */
 const onKeyParsePrettyPrintJson = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateParsePrettyPrintJson.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* A click anywhere on a branch's own line folds it or opens it. */
 const onClickParsePrettyPrintJson = (e) => {
  for (let i = 0; i < rowsParsePrettyPrintJson.length; i++) {
   let row = rowsParsePrettyPrintJson[i];
   if (!row.kid) { continue; }
   if (!row.li.firstChild.contains(e.target)) { continue; }
   row.open = !row.open;
   if (searchingParsePrettyPrintJson) { row.was = row.open; }
   refreshParsePrettyPrintJson();
   sayParsePrettyPrintJson(row.open ? "Opened a branch" : "Closed a branch");
   return;
  }
 };

 /* The tree, in a shadow root so the page's own rules never reach it, over a sheet of its own so
    the raw response behind it is out of the way without a character of the page being changed.  */
 const buildParsePrettyPrintJson = (from) => {
  hostParsePrettyPrintJson = makeParsePrettyPrintJson("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostParsePrettyPrintJson.id = hostIDParsePrettyPrintJson;
  let root = hostParsePrettyPrintJson.attachShadow({ mode: "open" });
  let panel = makeParsePrettyPrintJson("div", {
   position: "fixed", inset: "0", display: "flex", "flex-direction": "column",
   font: fontParsePrettyPrintJson, color: "#f6f8fa", background: "#0d1117",
   "pointer-events": "auto", "box-sizing": "border-box"
  });
  let bar = makeParsePrettyPrintJson("div", {
   display: "block", padding: "8px 10px", background: "#161b22",
   "border-bottom": "1px solid #30363d", "flex": "0 0 auto"
  });
  bar.appendChild(lineParsePrettyPrintJson({ "font-weight": "600", "margin-bottom": "6px" }, "Parse - Pretty Print Json"));
  findParsePrettyPrintJson = makeParsePrettyPrintJson("input", {
   font: fontParsePrettyPrintJson, color: "#f6f8fa", background: "#0d1117",
   border: "1px solid #30363d", "border-radius": "6px", padding: "3px 7px", width: "220px"
  });
  findParsePrettyPrintJson.type = "text";
  findParsePrettyPrintJson.setAttribute("placeholder", "Search keys and values");
  findParsePrettyPrintJson.addEventListener("input", seekParsePrettyPrintJson);
  let controls = makeParsePrettyPrintJson("div", { display: "block", "margin-bottom": "6px" });
  controls.appendChild(findParsePrettyPrintJson);
  controls.appendChild(makeButtonParsePrettyPrintJson("Expand all", function() { foldParsePrettyPrintJson(true); }));
  controls.appendChild(makeButtonParsePrettyPrintJson("Collapse all", function() { foldParsePrettyPrintJson(false); }));
  controls.appendChild(makeButtonParsePrettyPrintJson("Copy", copyParsePrettyPrintJson));
  controls.appendChild(makeButtonParsePrettyPrintJson("Done", function() { stateParsePrettyPrintJson.exit(); }));
  bar.appendChild(controls);
  countsParsePrettyPrintJson = lineParsePrettyPrintJson({ "margin-bottom": "2px", "font-weight": "600" }, "Rows: 0 of 0 shown");
  statusParsePrettyPrintJson = lineParsePrettyPrintJson({ "margin-bottom": "2px", "min-height": "17px" }, "");
  sourceParsePrettyPrintJson = lineParsePrettyPrintJson({ opacity: ".8" }, "Source: " + from);
  bar.appendChild(countsParsePrettyPrintJson);
  bar.appendChild(statusParsePrettyPrintJson);
  bar.appendChild(sourceParsePrettyPrintJson);
  panel.appendChild(bar);
  treeParsePrettyPrintJson = makeParsePrettyPrintJson("ul", {
   display: "block", margin: "0", padding: "8px 10px", "list-style": "none",
   "flex": "1 1 auto", "overflow": "auto", "overscroll-behavior": "contain"
  });
  panel.appendChild(treeParsePrettyPrintJson);
  treeParsePrettyPrintJson.addEventListener("click", onClickParsePrettyPrintJson);
  root.appendChild(panel);
  panelParsePrettyPrintJson = panel;
 };

 /* Turn off: the tree goes and the page is left exactly as it was, since nothing on it was changed
    to read it.                                                                                   */
 const exitParsePrettyPrintJson = () => {
  window.removeEventListener("keydown", onKeyParsePrettyPrintJson, true);
  if (hostParsePrettyPrintJson && hostParsePrettyPrintJson.parentNode) {
   hostParsePrettyPrintJson.parentNode.removeChild(hostParsePrettyPrintJson);
  }
  hostParsePrettyPrintJson = null;
  panelParsePrettyPrintJson = null;
  treeParsePrettyPrintJson = null;
  findParsePrettyPrintJson = null;
  countsParsePrettyPrintJson = null;
  statusParsePrettyPrintJson = null;
  sourceParsePrettyPrintJson = null;
  rowsParsePrettyPrintJson = [];
  dataParsePrettyPrintJson = null;
  searchingParsePrettyPrintJson = false;
  cappedParsePrettyPrintJson = false;
  stateParsePrettyPrintJson.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ParsePrettyPrintJson() {
  /* running already: the second click puts the tree away */
  if (stateParsePrettyPrintJson.exit) {
   stateParsePrettyPrintJson.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  let found = findJsonParsePrettyPrintJson();
  if (found === null) {
   buildParsePrettyPrintJson("nothing readable");
   document.documentElement.appendChild(hostParsePrettyPrintJson);
   window.addEventListener("keydown", onKeyParsePrettyPrintJson, true);
   stateParsePrettyPrintJson.exit = exitParsePrettyPrintJson;
   sayParsePrettyPrintJson("Nothing on this page parses as JSON");
   console.log("Bookmarklet running:");
   return;
  }
  dataParsePrettyPrintJson = found.data;
  buildParsePrettyPrintJson(found.from);
  document.documentElement.appendChild(hostParsePrettyPrintJson);
  window.addEventListener("keydown", onKeyParsePrettyPrintJson, true);
  stateParsePrettyPrintJson.exit = exitParsePrettyPrintJson;
  drawParsePrettyPrintJson(treeParsePrettyPrintJson, null, found.data, 0, -1);
  refreshParsePrettyPrintJson();
  sayParsePrettyPrintJson(cappedParsePrettyPrintJson
   ? "Drew the first " + rowsParsePrettyPrintJson.length + " rows of this response"
   : "Read the response as a tree");
  console.log("Bookmarklet running:");
 }
 ParsePrettyPrintJson();
})();
