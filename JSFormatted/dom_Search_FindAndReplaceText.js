javascript:(function(){
 /* CONFIG VARIABLES */
 var mostSearchFindAndReplaceText = "5000";  /* most matches one replace will make, so a runaway pattern stops */
 var caseSearchFindAndReplaceText = "0";     /* 1 = start with Match case on, 0 = start with it off */
 var regexSearchFindAndReplaceText = "0";    /* 1 = start with Regular expression on, 0 = start with it off */

 /* Declare global variables. */
 var hostSearchFindAndReplaceText, panelSearchFindAndReplaceText, findSearchFindAndReplaceText,
     intoSearchFindAndReplaceText, reSearchFindAndReplaceText, caseBoxSearchFindAndReplaceText,
     foundSearchFindAndReplaceText, doneSearchFindAndReplaceText, stepsSearchFindAndReplaceText,
     statusSearchFindAndReplaceText; /* added elements */

 /* Define global variables. */
 var hostIDSearchFindAndReplaceText = "searchFindAndReplaceText--__-unlikely_-_name-__--searchFindAndReplaceText";
 var stateKeySearchFindAndReplaceText = "searchFindAndReplaceTextState--__-unlikely_-_name-__--searchFindAndReplaceTextState";
 var fontSearchFindAndReplaceText = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginSearchFindAndReplaceText = 12;
 /* Text a reader never sees, or text that is a field's value rather than the page's words. A
    textarea's child text node is its default value, which the browser stops reading once the
    field is drawn, so writing to it would change nothing a screenshot shows.                 */
 var skipSearchFindAndReplaceText = ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "TITLE"];

 /* What was changed, so Undo puts it back - kept on the window, so a second run can still undo a
    replace the first run made.                                                                 */
 var stateSearchFindAndReplaceText = window[stateKeySearchFindAndReplaceText] || (window[stateKeySearchFindAndReplaceText] = { undo: [], exit: null, replaced: 0 });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleSearchFindAndReplaceText = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeSearchFindAndReplaceText = (tag, css, text) => {
  let el = document.createElement(tag);
  styleSearchFindAndReplaceText(el, css);
  if (text) { el.textContent = text; }
  return el;
 };
 /* One line of the panel's readout. The panel aligns its own last line - the buttons - to the
    right edge it is seated against, so every line of words asks the left alignment back.     */
 const lineSearchFindAndReplaceText = (css, text) => {
  css["text-align"] = "left";
  return makeSearchFindAndReplaceText("div", css, text);
 };

 /* Whether a node is one of this bookmarklet's own elements, so a replace never rewrites the
    panel's own words.                                                                        */
 const mineSearchFindAndReplaceText = (node) => {
  let el = node && node.nodeType == 1 ? node : (node && node.parentElement ? node.parentElement : null);
  return !!(el && el.closest && el.closest("#" + hostIDSearchFindAndReplaceText));
 };

 /* Every text node on the page a reader can read, and nothing else. Markup is never touched, so a
    replacement holding < or & stays the words a reader typed rather than becoming an element on
    the page's own origin.                                                                      */
 const nodesSearchFindAndReplaceText = () => {
  let out = [];
  if (!document.body || !document.createTreeWalker) { return out; }
  let walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
   acceptNode: function(node) {
    if (!node.nodeValue) { return NodeFilter.FILTER_REJECT; }
    let el = node.parentElement;
    if (!el) { return NodeFilter.FILTER_REJECT; }
    if (skipSearchFindAndReplaceText.indexOf(el.tagName) > -1) { return NodeFilter.FILTER_REJECT; }
    if (mineSearchFindAndReplaceText(el)) { return NodeFilter.FILTER_REJECT; }
    return NodeFilter.FILTER_ACCEPT;
   }
  });
  let node;
  while ((node = walker.nextNode())) { out.push(node); }
  return out;
 };

 /* The pattern the two boxes describe. With Regular expression off the find text is taken
    literally, so a reader looking for a price types $5 and finds it.                      */
 const patternSearchFindAndReplaceText = (find) => {
  let flags = "g" + (caseBoxSearchFindAndReplaceText && caseBoxSearchFindAndReplaceText.checked ? "" : "i");
  if (reSearchFindAndReplaceText && reSearchFindAndReplaceText.checked) { return new RegExp(find, flags); }
  return new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
 };

 /* A pattern that matches the empty string would put the replacement between every character of
    the page, which is never what a find and replace was asked for.                             */
 const emptySearchFindAndReplaceText = (re) => {
  try { return new RegExp(re.source, re.flags.replace("g", "")).test(""); } catch (err) { return false; }
 };

 /* The replacement as the boxes mean it. With Regular expression on, $1 is the reader's own back
    reference and is left to work; with it off, a $ is the character they typed.                 */
 const intoTextSearchFindAndReplaceText = () => {
  let into = intoSearchFindAndReplaceText ? intoSearchFindAndReplaceText.value : "";
  if (reSearchFindAndReplaceText && reSearchFindAndReplaceText.checked) { return into; }
  return into.replace(/\$/g, "$$$$");
 };

 /* The pattern, or null with the reason said in the panel. */
 const readSearchFindAndReplaceText = () => {
  let find = findSearchFindAndReplaceText ? findSearchFindAndReplaceText.value : "";
  if (!find) {
   reportSearchFindAndReplaceText("Type what to find");
   return null;
  }
  let re;
  try {
   re = patternSearchFindAndReplaceText(find);
  } catch (err) {
   reportSearchFindAndReplaceText("That is not a regular expression this browser reads");
   return null;
  }
  if (emptySearchFindAndReplaceText(re)) {
   reportSearchFindAndReplaceText("That pattern matches an empty string, so it would land between every character");
   return null;
  }
  return re;
 };

 /* How many times the pattern is on the page, without changing anything. */
 const countSearchFindAndReplaceText = () => {
  let re = readSearchFindAndReplaceText();
  if (!re) { return; }
  let nodes = nodesSearchFindAndReplaceText();
  let hits = 0, places = 0;
  for (let i = 0; i < nodes.length; i++) {
   re.lastIndex = 0;
   let m = nodes[i].nodeValue.match(re);
   if (m) { hits += m.length; places++; }
  }
  if (foundSearchFindAndReplaceText) {
   foundSearchFindAndReplaceText.textContent = "Matches: " + hits + " in " + places + " place(s)";
  }
  reportSearchFindAndReplaceText(hits ? "Counted the matches, nothing changed" : "Nothing on the page matches");
 };

 /* Replace every match, keeping each text node's own words as one undo step, so Undo writes the
    page's text back rather than leaving a guess at what it held.                               */
 const replaceSearchFindAndReplaceText = () => {
  let re = readSearchFindAndReplaceText();
  if (!re) { return; }
  let nodes = nodesSearchFindAndReplaceText();
  let most = Number(mostSearchFindAndReplaceText);
  if (!(most > 0)) { most = 5000; }
  /* Each node's own count is kept, so what is reported as replaced is the matches in the nodes
     that changed rather than every match found: a replacement that reproduces the words it
     matched leaves its node as it was, and nothing was replaced there.                        */
  let found = [], hits = 0;
  for (let i = 0; i < nodes.length; i++) {
   re.lastIndex = 0;
   let m = nodes[i].nodeValue.match(re);
   if (m) { found.push({ node: nodes[i], count: m.length }); hits += m.length; }
  }
  if (!hits) {
   if (foundSearchFindAndReplaceText) { foundSearchFindAndReplaceText.textContent = "Matches: 0 in 0 place(s)"; }
   reportSearchFindAndReplaceText("Nothing on the page matches");
   return;
  }
  if (foundSearchFindAndReplaceText) {
   foundSearchFindAndReplaceText.textContent = "Matches: " + hits + " in " + found.length + " place(s)";
  }
  if (hits > most) {
   reportSearchFindAndReplaceText(hits + " matches is more than the " + most + " this one will change at once");
   return;
  }
  let into = intoTextSearchFindAndReplaceText();
  let batch = [], changed = 0;
  for (let i = 0; i < found.length; i++) {
   let was = found[i].node.nodeValue;
   re.lastIndex = 0;
   let now = was.replace(re, into);
   if (now === was) { continue; }
   batch.push({ node: found[i].node, value: was });
   found[i].node.nodeValue = now;
   changed += found[i].count;
  }
  if (!batch.length) {
   reportSearchFindAndReplaceText("Every match already reads that way");
   return;
  }
  stateSearchFindAndReplaceText.undo.push({ hits: changed, changes: batch });
  stateSearchFindAndReplaceText.replaced += changed;
  reportSearchFindAndReplaceText("Replaced " + changed + " match(es) in " + batch.length + " place(s)");
 };

 /* Put the last replace back, word for word, and take its matches off the running count: a panel
    reading Replaced: 1 beside Undo steps: 0 would be saying two things that cannot both hold.    */
 const undoSearchFindAndReplaceText = () => {
  let step = stateSearchFindAndReplaceText.undo.pop();
  if (!step) {
   reportSearchFindAndReplaceText("Nothing to undo");
   return;
  }
  let back = 0;
  step.changes.slice().reverse().forEach(function(c) {
   if (c.node) { c.node.nodeValue = c.value; back++; }
  });
  stateSearchFindAndReplaceText.replaced -= step.hits;
  if (stateSearchFindAndReplaceText.replaced < 0) { stateSearchFindAndReplaceText.replaced = 0; }
  reportSearchFindAndReplaceText("Put back " + back + " place(s)");
 };

 /* The counts and the last thing done. */
 const reportSearchFindAndReplaceText = (message) => {
  if (doneSearchFindAndReplaceText) {
   doneSearchFindAndReplaceText.textContent = "Replaced: " + stateSearchFindAndReplaceText.replaced;
  }
  if (stepsSearchFindAndReplaceText) {
   stepsSearchFindAndReplaceText.textContent = "Undo steps: " + stateSearchFindAndReplaceText.undo.length;
  }
  if (message != null && statusSearchFindAndReplaceText) { statusSearchFindAndReplaceText.textContent = message; }
 };

 /* One panel button. The panel's own box takes no pointer events, so each button asks for them
    back: the buttons and the two boxes are the only part of it a reader clicks, and a click on
    the page behind it still reaches the page.                                                 */
 const makeButtonSearchFindAndReplaceText = (label, run) => {
  let b = makeSearchFindAndReplaceText("button", {
   font: fontSearchFindAndReplaceText, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
   "border-radius": "6px", padding: "2px 8px", margin: "6px 6px 0 0", cursor: "pointer",
   "pointer-events": "auto"
  }, label);
  b.type = "button";
  b.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   run();
  });
  return b;
 };

 /* One of the two text boxes. */
 const makeFieldSearchFindAndReplaceText = (placeholder) => {
  let i = makeSearchFindAndReplaceText("input", {
   font: fontSearchFindAndReplaceText, color: "#f6f8fa", background: "#0d1117",
   border: "1px solid #30363d", "border-radius": "6px", padding: "3px 6px", margin: "4px 0 0 0",
   display: "block", width: "300px", "pointer-events": "auto"
  });
  i.type = "text";
  i.placeholder = placeholder;
  return i;
 };

 /* One of the two options, as a box a reader ticks. The box sits inside its own label, so the
    words beside it toggle it the way the page's own forms do, and only the label asks for the
    pointer events back: the rest of the line is the panel's box, which a click goes through.  */
 const makeOptionSearchFindAndReplaceText = (label, on) => {
  let row = lineSearchFindAndReplaceText({ "margin-top": "4px" });
  let box = makeSearchFindAndReplaceText("input", { margin: "0 6px 0 0", cursor: "pointer" });
  box.type = "checkbox";
  box.checked = on == "1";
  let text = makeSearchFindAndReplaceText("label", {
   cursor: "pointer", "pointer-events": "auto", display: "inline-block"
  });
  text.appendChild(box);
  text.appendChild(document.createTextNode(label));
  row.appendChild(text);
  return { row: row, box: box };
 };

 /* Escape is the only key this one takes, wherever the reader is: the page is still theirs while
    the panel is up, so a letter key of this bookmarklet's own would be a letter they could not
    type into the find box or into a field on the page behind it.                                */
 const onKeySearchFindAndReplaceText = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateSearchFindAndReplaceText.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* The panel, in a shadow root so the page's own rules never reach it. */
 const buildSearchFindAndReplaceText = () => {
  hostSearchFindAndReplaceText = makeSearchFindAndReplaceText("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostSearchFindAndReplaceText.id = hostIDSearchFindAndReplaceText;
  let root = hostSearchFindAndReplaceText.attachShadow({ mode: "open" });
  let panel = makeSearchFindAndReplaceText("div", {
   position: "fixed", right: marginSearchFindAndReplaceText + "px", bottom: marginSearchFindAndReplaceText + "px",
   "max-width": "330px", font: fontSearchFindAndReplaceText,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "right"
  });
  panel.appendChild(lineSearchFindAndReplaceText({ "font-weight": "600", "margin-bottom": "4px" }, "Search - Find And Replace Text"));
  panel.appendChild(lineSearchFindAndReplaceText({},
   "Rewrites the page's words for a mock-up. Nothing is saved, so a reload brings the page back. Esc: done"));
  findSearchFindAndReplaceText = makeFieldSearchFindAndReplaceText("Find");
  intoSearchFindAndReplaceText = makeFieldSearchFindAndReplaceText("Replace with");
  panel.appendChild(findSearchFindAndReplaceText);
  panel.appendChild(intoSearchFindAndReplaceText);
  let reOption = makeOptionSearchFindAndReplaceText("Regular expression", regexSearchFindAndReplaceText);
  let caseOption = makeOptionSearchFindAndReplaceText("Match case", caseSearchFindAndReplaceText);
  reSearchFindAndReplaceText = reOption.box;
  caseBoxSearchFindAndReplaceText = caseOption.box;
  panel.appendChild(reOption.row);
  panel.appendChild(caseOption.row);
  foundSearchFindAndReplaceText = lineSearchFindAndReplaceText({ "margin-top": "4px", "font-weight": "600" }, "Matches: 0 in 0 place(s)");
  doneSearchFindAndReplaceText = lineSearchFindAndReplaceText({ "margin-top": "2px" }, "Replaced: 0");
  stepsSearchFindAndReplaceText = lineSearchFindAndReplaceText({ "margin-top": "2px" }, "Undo steps: 0");
  statusSearchFindAndReplaceText = lineSearchFindAndReplaceText({ "margin-top": "2px", "min-height": "17px", opacity: ".9", "word-break": "break-word" }, "");
  panel.appendChild(foundSearchFindAndReplaceText);
  panel.appendChild(doneSearchFindAndReplaceText);
  panel.appendChild(stepsSearchFindAndReplaceText);
  panel.appendChild(statusSearchFindAndReplaceText);
  panel.appendChild(makeButtonSearchFindAndReplaceText("Count", countSearchFindAndReplaceText));
  panel.appendChild(makeButtonSearchFindAndReplaceText("Replace all", replaceSearchFindAndReplaceText));
  panel.appendChild(makeButtonSearchFindAndReplaceText("Undo", undoSearchFindAndReplaceText));
  panel.appendChild(makeButtonSearchFindAndReplaceText("Done", function() { stateSearchFindAndReplaceText.exit(); }));
  root.appendChild(panel);
  panelSearchFindAndReplaceText = panel;
 };

 /* Turn off: the panel goes and whatever was replaced stays replaced, since a mock-up is the
    point of it. The undo stack stays on the window, so a later run puts the words back.      */
 const exitSearchFindAndReplaceText = () => {
  window.removeEventListener("keydown", onKeySearchFindAndReplaceText, true);
  if (hostSearchFindAndReplaceText && hostSearchFindAndReplaceText.parentNode) {
   hostSearchFindAndReplaceText.parentNode.removeChild(hostSearchFindAndReplaceText);
  }
  hostSearchFindAndReplaceText = null;
  panelSearchFindAndReplaceText = null;
  findSearchFindAndReplaceText = null;
  intoSearchFindAndReplaceText = null;
  reSearchFindAndReplaceText = null;
  caseBoxSearchFindAndReplaceText = null;
  foundSearchFindAndReplaceText = null;
  doneSearchFindAndReplaceText = null;
  stepsSearchFindAndReplaceText = null;
  statusSearchFindAndReplaceText = null;
  stateSearchFindAndReplaceText.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function SearchFindAndReplaceText() {
  /* running already: the second click puts the panel away */
  if (stateSearchFindAndReplaceText.exit) {
   stateSearchFindAndReplaceText.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildSearchFindAndReplaceText();
  document.documentElement.appendChild(hostSearchFindAndReplaceText);
  window.addEventListener("keydown", onKeySearchFindAndReplaceText, true);
  stateSearchFindAndReplaceText.exit = exitSearchFindAndReplaceText;
  reportSearchFindAndReplaceText("Type what to find, then Replace all");
  findSearchFindAndReplaceText.focus();
  console.log("Bookmarklet running:");
 }
 SearchFindAndReplaceText();
})();
