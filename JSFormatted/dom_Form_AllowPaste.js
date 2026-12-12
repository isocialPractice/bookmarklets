javascript:(function(){
 /* CONFIG VARIABLES */
 var selectionFormAllowPaste = true;  /* true or false - whether text a page refuses to let you select is freed as well as the clipboard */

 /* Declare global variables. */
 var hostFormAllowPaste, panelFormAllowPaste,
     statusFormAllowPaste; /* added elements */

 /* Define global variables. */
 var hostIDFormAllowPaste = "formAllowPaste--__-unlikely_-_name-__--formAllowPaste";
 var stateKeyFormAllowPaste = "formAllowPasteState--__-unlikely_-_name-__--formAllowPasteState";
 var fontFormAllowPaste = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginFormAllowPaste = 12;
 /* The events a page blocks to stop a reader pasting, copying, cutting, selecting or opening the
    context menu. Each is heard on window in the capture phase, which is before the page's own
    listeners and before an inline handler on an element: stopping the event there leaves the
    browser's default - the paste, the copy, the menu - to happen as it would on a page that had
    never refused it.                                                                          */
 var blockedFormAllowPaste = ["paste", "copy", "cut", "beforepaste", "beforecopy", "beforecut",
  "contextmenu", "dragstart", "selectstart"];
 /* The same list as the inline attributes a page writes them in. A capture listener already stops
    an inline handler from being reached, so clearing these is the second half of the same job:
    the attributes stay cleared while the bookmarklet is on, which is what makes the panel's count
    a count of what the page was actually doing.                                                */
 var attributesFormAllowPaste = ["onpaste", "oncopy", "oncut", "onbeforepaste", "onbeforecopy",
  "onbeforecut", "oncontextmenu", "ondragstart", "onselectstart"];
 /* As one selector, which is how the elements carrying one are found. */
 var carryingFormAllowPaste = "[onpaste],[oncopy],[oncut],[onbeforepaste],[onbeforecopy],"
  + "[onbeforecut],[oncontextmenu],[ondragstart],[onselectstart]";
 /* How many elements a selection pass reads at most, so the bookmarklet stays a click rather than
    a wait on a page built out of a hundred thousand nodes.                                     */
 var mostFormAllowPaste = 4000;

 /* What was taken off the page, so Escape can put every bit of it back. */
 var stateFormAllowPaste = window[stateKeyFormAllowPaste] || (window[stateKeyFormAllowPaste] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleFormAllowPaste = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeFormAllowPaste = (tag, css, text) => {
  let el = document.createElement(tag);
  styleFormAllowPaste(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Whether a node is one of this bookmarklet's own elements. The panel is in a shadow root, so a
    selector on the document never reaches it, but an event from a panel button does.          */
 const mineFormAllowPaste = (node) => {
  let el = node && node.nodeType == 1 ? node : (node ? node.parentElement : null);
  return !!(el && el.closest && el.closest("#" + hostIDFormAllowPaste));
 };

 /* The one listener that frees the clipboard and the menu. It stops the event rather than the
    default: nothing after it hears the paste, so the page's refusal never runs, and the browser
    goes on to paste because nobody called preventDefault.                                     */
 const onBlockedFormAllowPaste = (e) => {
  if (mineFormAllowPaste(e.target)) { return; }
  freedFormAllowPaste[e.type] = (freedFormAllowPaste[e.type] || 0) + 1;
  e.stopImmediatePropagation();
  reportFormAllowPaste(null);
 };
 var freedFormAllowPaste = {};

 /* Take the inline handlers off, keeping what each was so Escape can write it back. The property
    is cleared as well as the attribute: a page that sets document.oncontextmenu from script has
    no attribute to clear.                                                                     */
 const clearInlineFormAllowPaste = () => {
  let put = [];
  let roots = [document, document.documentElement, document.body];
  let carrying = document.querySelectorAll(carryingFormAllowPaste);
  let all = roots.concat(Array.prototype.slice.call(carrying));
  all.forEach(function(el) {
   if (!el || mineFormAllowPaste(el)) { return; }
   attributesFormAllowPaste.forEach(function(name) {
    let attr = el.getAttribute ? el.getAttribute(name) : null;
    let prop = el[name];
    if (attr == null && typeof prop != "function") { return; }
    put.push({ el: el, name: name, attr: attr, prop: typeof prop == "function" ? prop : null });
    if (attr != null) { el.removeAttribute(name); }
    try { el[name] = null; } catch (err) { }
   });
  });
  return put;
 };

 /* Free the text a page refuses to let a reader select, so there is something to copy. Only the
    elements whose own computed value is none are touched, and each keeps what its style property
    held so Escape can put it back.                                                            */
 const freeSelectionFormAllowPaste = () => {
  let put = [];
  if (!selectionFormAllowPaste) { return put; }
  let all = document.querySelectorAll("*");
  let read = all.length > mostFormAllowPaste ? mostFormAllowPaste : all.length;
  for (let i = 0; i < read; i++) {
   let el = all[i];
   if (mineFormAllowPaste(el)) { continue; }
   let now = window.getComputedStyle(el);
   if (!now || now.userSelect != "none") { continue; }
   put.push({
    el: el,
    had: el.style.getPropertyValue("user-select"),
    was: el.style.getPropertyPriority("user-select"),
    hadWebkit: el.style.getPropertyValue("-webkit-user-select"),
    wasWebkit: el.style.getPropertyPriority("-webkit-user-select")
   });
   el.style.setProperty("user-select", "text", "important");
   el.style.setProperty("-webkit-user-select", "text", "important");
  }
  return put;
 };

 /* What the panel says it has done. */
 const reportFormAllowPaste = (message) => {
  if (!statusFormAllowPaste) { return; }
  if (message != null) {
   statusFormAllowPaste.textContent = message;
   return;
  }
  let names = Object.keys(freedFormAllowPaste);
  let total = 0;
  names.forEach(function(name) { total += freedFormAllowPaste[name]; });
  if (!total) { return; }
  names.sort();
  statusFormAllowPaste.textContent = "Let through " + total + " blocked event(s): " + names.join(", ");
 };

 /* One panel button. */
 const makeButtonFormAllowPaste = (label, run) => {
  let b = makeFormAllowPaste("button", {
   font: fontFormAllowPaste, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* Escape is the only key this one takes, so nothing it listens for is a character a reader
    could be typing into a field.                                                           */
 const onKeyFormAllowPaste = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateFormAllowPaste.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* The panel, in a shadow root so the page's own rules never reach it. */
 const buildFormAllowPaste = (cleared, freed) => {
  hostFormAllowPaste = makeFormAllowPaste("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostFormAllowPaste.id = hostIDFormAllowPaste;
  let root = hostFormAllowPaste.attachShadow({ mode: "open" });
  let panel = makeFormAllowPaste("div", {
   position: "fixed", top: marginFormAllowPaste + "px", right: marginFormAllowPaste + "px",
   "max-width": "330px", font: fontFormAllowPaste,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeFormAllowPaste("div", { "font-weight": "600", "margin-bottom": "4px" }, "Form - Allow Paste"));
  panel.appendChild(makeFormAllowPaste("div", {},
   "Paste, copy, cut, drag and the context menu are yours again. Esc: give the page them back"));
  panel.appendChild(makeFormAllowPaste("div", { "margin-top": "4px", "font-weight": "600" },
   "Cleared " + cleared + " inline handler(s), freed " + freed + " element(s) to select"));
  statusFormAllowPaste = makeFormAllowPaste("div", { "margin-top": "4px", "min-height": "17px", opacity: ".8" }, "");
  panel.appendChild(statusFormAllowPaste);
  panel.appendChild(makeButtonFormAllowPaste("Done", function() { stateFormAllowPaste.exit(); }));
  root.appendChild(panel);
  panelFormAllowPaste = panel;
 };

 /* Turn off: the page gets back every handler, attribute and style that was taken off it. */
 const exitFormAllowPaste = () => {
  blockedFormAllowPaste.forEach(function(name) {
   window.removeEventListener(name, onBlockedFormAllowPaste, true);
  });
  window.removeEventListener("keydown", onKeyFormAllowPaste, true);
  (stateFormAllowPaste.inline || []).forEach(function(put) {
   if (put.attr != null) { put.el.setAttribute(put.name, put.attr); }
   if (put.prop) {
    try { put.el[put.name] = put.prop; } catch (err) { }
   }
  });
  (stateFormAllowPaste.selection || []).forEach(function(put) {
   ["user-select", "-webkit-user-select"].forEach(function(name) {
    let had = name == "user-select" ? put.had : put.hadWebkit;
    let was = name == "user-select" ? put.was : put.wasWebkit;
    put.el.style.removeProperty(name);
    if (had) { put.el.style.setProperty(name, had, was); }
   });
  });
  stateFormAllowPaste.inline = null;
  stateFormAllowPaste.selection = null;
  if (hostFormAllowPaste && hostFormAllowPaste.parentNode) { hostFormAllowPaste.parentNode.removeChild(hostFormAllowPaste); }
  hostFormAllowPaste = null;
  panelFormAllowPaste = null;
  statusFormAllowPaste = null;
  freedFormAllowPaste = {};
  stateFormAllowPaste.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function FormAllowPaste() {
  /* running already: the second click gives the page back what it had */
  if (stateFormAllowPaste.exit) {
   stateFormAllowPaste.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  freedFormAllowPaste = {};
  blockedFormAllowPaste.forEach(function(name) {
   window.addEventListener(name, onBlockedFormAllowPaste, true);
  });
  stateFormAllowPaste.inline = clearInlineFormAllowPaste();
  stateFormAllowPaste.selection = freeSelectionFormAllowPaste();
  buildFormAllowPaste(stateFormAllowPaste.inline.length, stateFormAllowPaste.selection.length);
  document.documentElement.appendChild(hostFormAllowPaste);
  window.addEventListener("keydown", onKeyFormAllowPaste, true);
  stateFormAllowPaste.exit = exitFormAllowPaste;
  console.log("Bookmarklet running:");
 }
 FormAllowPaste();
})();
