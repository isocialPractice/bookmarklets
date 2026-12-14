javascript:(function(){
 /* CONFIG VARIABLES */
 var tablesClutterRemoveStickyElements = "keep";  /* "keep" or "unfix" - whether a sticky table header, which is a feature rather than clutter, is left pinned */
 var unlockClutterRemoveStickyElements = "yes";   /* "yes" or "no" - whether a page a pop-up stopped scrolling is given its scrolling back in the same click */

 /* Declare global variables. */
 var hostClutterRemoveStickyElements, panelClutterRemoveStickyElements, countClutterRemoveStickyElements,
     statusClutterRemoveStickyElements, listClutterRemoveStickyElements; /* added elements */

 /* Define global variables. */
 var hostIDClutterRemoveStickyElements = "clutterRemoveStickyElements--__-unlikely_-_name-__--clutterRemoveStickyElements";
 var stateKeyClutterRemoveStickyElements = "clutterRemoveStickyElementsState--__-unlikely_-_name-__--clutterRemoveStickyElementsState";
 var fontClutterRemoveStickyElements = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginClutterRemoveStickyElements = 12;
 /* A sticky cell is a table holding its own heading row still, so it is left alone unless the
    config says otherwise. The pinned bars this bookmarklet is for are never table parts.      */
 var cellsClutterRemoveStickyElements = ["TH", "TD", "TR", "THEAD", "TBODY", "TFOOT", "CAPTION"];
 /* How many elements one sweep reads at most, so a click stays a click on a page built out of a
    hundred thousand nodes.                                                                     */
 var mostClutterRemoveStickyElements = 20000;
 /* How many names the panel lists before it stops naming them and counts the rest instead. */
 var namedClutterRemoveStickyElements = 6;

 /* What was changed, so Undo puts it back - kept on the window, so a second run can still undo a
    sweep the first run made.                                                                   */
 var stateClutterRemoveStickyElements = window[stateKeyClutterRemoveStickyElements] || (window[stateKeyClutterRemoveStickyElements] = { undo: [], exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClutterRemoveStickyElements = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClutterRemoveStickyElements = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClutterRemoveStickyElements(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Short name for an element, like div#top_bar.header, so the panel can say what it un-fixed. */
 const describeClutterRemoveStickyElements = (el) => {
  let s = el.tagName.toLowerCase();
  if (el.id) { s += "#" + el.id; }
  let cls = typeof el.className == "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
  if (cls.length) { s += "." + cls.join("."); }
  return s.length > 44 ? s.slice(0, 43) + "\u2026" : s;
 };

 /* Whether a node is one of this bookmarklet's own elements. The panel is fixed itself, so a
    sweep that did not ask this would un-fix the panel reporting the sweep.                   */
 const mineClutterRemoveStickyElements = (node) => {
  let el = node && node.nodeType == 1 ? node : null;
  return !!(el && el.closest && el.closest("#" + hostIDClutterRemoveStickyElements));
 };

 /* Apply [element, property, value] changes as one undo step, keeping what each property held and
    at what priority, so Undo writes the page's own value back rather than removing the property
    and leaving a value the page never had.                                                     */
 const applyClutterRemoveStickyElements = (changes) => {
  let batch = [];
  changes.forEach(function(c) {
   batch.push({ el: c[0], prop: c[1], value: c[0].style.getPropertyValue(c[1]), priority: c[0].style.getPropertyPriority(c[1]) });
   c[0].style.setProperty(c[1], c[2], "important");
  });
  if (batch.length) { stateClutterRemoveStickyElements.undo.push(batch); }
  return batch.length;
 };
 const undoClutterRemoveStickyElements = () => {
  let batch = stateClutterRemoveStickyElements.undo.pop();
  if (!batch) {
   reportClutterRemoveStickyElements("Nothing to undo", null);
   return;
  }
  batch.slice().reverse().forEach(function(c) {
   if (c.value) { c.el.style.setProperty(c.prop, c.value, c.priority); } else { c.el.style.removeProperty(c.prop); }
  });
  reportClutterRemoveStickyElements("Put back " + batch.length + " change(s)", null);
 };

 /* Every element the page is holding in place: computed position fixed or sticky, painting
    something, and not inside another element already found, since un-fixing the outer one
    carries its children with it.                                                           */
 const pinnedClutterRemoveStickyElements = () => {
  let found = [];
  let all = document.body ? document.body.getElementsByTagName("*") : [];
  let read = all.length > mostClutterRemoveStickyElements ? mostClutterRemoveStickyElements : all.length;
  let cells = String(tablesClutterRemoveStickyElements).toLowerCase() != "unfix";
  for (let i = 0; i < read; i++) {
   let el = all[i];
   if (mineClutterRemoveStickyElements(el)) { continue; }
   let now = window.getComputedStyle(el);
   if (!now) { continue; }
   let pinned = now.position == "fixed" || (now.position == "sticky" && !(cells && cellsClutterRemoveStickyElements.indexOf(el.tagName) >= 0));
   if (!pinned || now.display == "none" || now.visibility == "hidden") { continue; }
   let box = el.getBoundingClientRect();
   if (box.width < 1 || box.height < 1) { continue; }
   if (found.some(function(f) { return f.contains(el); })) { continue; }
   found.push(el);
  }
  return found;
 };

 /* The changes that let a page scroll again after a pop-up locked it. The lock is nearly always
    an overflow on the document element or the body, or the body held still with position fixed.
    Only the vertical axis is given back, as the companion bookmarklet gives it back: a page
    locked sideways reads fine, and overflow-x visible beside an overflow-y that scrolls is not a
    pair CSS allows - it computes back to a scrolling axis and reads as a value nobody wrote.   */
 const unlockChangesClutterRemoveStickyElements = () => {
  let changes = [];
  if (String(unlockClutterRemoveStickyElements).toLowerCase() != "yes") { return changes; }
  [document.documentElement, document.body].forEach(function(el) {
   if (!el) { return; }
   let now = window.getComputedStyle(el);
   if (!now) { return; }
   if (/hidden|clip/.test(now.overflowY)) { changes.push([el, "overflow-y", "auto"]); }
   if (el === document.body && now.position == "fixed") { changes.push([el, "position", "static"]); }
  });
  return changes;
 };

 /* One sweep: every pinned element becomes part of the page again, and the page gets its
    scrolling back, as one undo step.                                                     */
 const sweepClutterRemoveStickyElements = () => {
  let found = pinnedClutterRemoveStickyElements();
  let names = found.map(describeClutterRemoveStickyElements);
  let changes = found.map(function(el) { return [el, "position", "static"]; });
  let unlocked = unlockChangesClutterRemoveStickyElements();
  applyClutterRemoveStickyElements(changes.concat(unlocked));
  stateClutterRemoveStickyElements.unfixed = (stateClutterRemoveStickyElements.unfixed || 0) + found.length;
  let said = found.length ? "Un-fixed " + found.length + " pinned element(s)" : "Nothing is pinned on this page";
  if (unlocked.length) { said += found.length ? ", and unlocked scrolling" : ", but scrolling was locked and is not now"; }
  reportClutterRemoveStickyElements(said, names);
 };

 /* The count, the last thing done, and the names of what went. */
 const reportClutterRemoveStickyElements = (message, names) => {
  if (countClutterRemoveStickyElements) {
   countClutterRemoveStickyElements.textContent = "Un-fixed: " + (stateClutterRemoveStickyElements.unfixed || 0);
  }
  if (message != null && statusClutterRemoveStickyElements) { statusClutterRemoveStickyElements.textContent = message; }
  if (names && listClutterRemoveStickyElements) {
   let shown = names.slice(0, namedClutterRemoveStickyElements);
   let rest = names.length - shown.length;
   listClutterRemoveStickyElements.textContent = shown.join(", ") + (rest > 0 ? " and " + rest + " more" : "");
  }
 };

 /* One panel button. The panel's own box takes no pointer events, so each button asks for them
    back: the three buttons are the only part of it a reader clicks.                             */
 const makeButtonClutterRemoveStickyElements = (label, run) => {
  let b = makeClutterRemoveStickyElements("button", {
   font: fontClutterRemoveStickyElements, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* Escape is the only key this one takes. The page is still the reader's while the panel is up,
    so a letter key of this bookmarklet's own would be a letter they could not type into a field
    on the page behind it.                                                                      */
 const onKeyClutterRemoveStickyElements = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateClutterRemoveStickyElements.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* The panel, in a shadow root so the page's own rules never reach it. The page keeps every click
    the panel is not using: the panel is 352px wide, so at a phone width it covers most of the
    window, and a notice's own button under it would otherwise never be pressed.                 */
 const buildClutterRemoveStickyElements = () => {
  hostClutterRemoveStickyElements = makeClutterRemoveStickyElements("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClutterRemoveStickyElements.id = hostIDClutterRemoveStickyElements;
  let root = hostClutterRemoveStickyElements.attachShadow({ mode: "open" });
  let panel = makeClutterRemoveStickyElements("div", {
   position: "fixed", right: marginClutterRemoveStickyElements + "px", bottom: marginClutterRemoveStickyElements + "px",
   "max-width": "330px", font: fontClutterRemoveStickyElements,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClutterRemoveStickyElements("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clutter - Remove Sticky Elements"));
  panel.appendChild(makeClutterRemoveStickyElements("div", {},
   "Every pinned bar is part of the page again. Again: sweep what the page pinned since. Esc: done"));
  countClutterRemoveStickyElements = makeClutterRemoveStickyElements("div", { "margin-top": "4px", "font-weight": "600" }, "Un-fixed: 0");
  statusClutterRemoveStickyElements = makeClutterRemoveStickyElements("div", { "margin-top": "2px", "min-height": "17px" }, "");
  listClutterRemoveStickyElements = makeClutterRemoveStickyElements("div", { "margin-top": "2px", opacity: ".8", "word-break": "break-word" }, "");
  panel.appendChild(countClutterRemoveStickyElements);
  panel.appendChild(statusClutterRemoveStickyElements);
  panel.appendChild(listClutterRemoveStickyElements);
  panel.appendChild(makeButtonClutterRemoveStickyElements("Undo", undoClutterRemoveStickyElements));
  panel.appendChild(makeButtonClutterRemoveStickyElements("Again", sweepClutterRemoveStickyElements));
  panel.appendChild(makeButtonClutterRemoveStickyElements("Done", function() { stateClutterRemoveStickyElements.exit(); }));
  root.appendChild(panel);
  panelClutterRemoveStickyElements = panel;
 };

 /* Turn off: the panel goes and the page stays as the sweep left it, so a reader can read what
    was in the way. Undo is what puts the bars back, and the undo steps stay on the window for a
    later run to use.                                                                           */
 const exitClutterRemoveStickyElements = () => {
  window.removeEventListener("keydown", onKeyClutterRemoveStickyElements, true);
  if (hostClutterRemoveStickyElements && hostClutterRemoveStickyElements.parentNode) { hostClutterRemoveStickyElements.parentNode.removeChild(hostClutterRemoveStickyElements); }
  hostClutterRemoveStickyElements = null;
  panelClutterRemoveStickyElements = null;
  countClutterRemoveStickyElements = null;
  statusClutterRemoveStickyElements = null;
  listClutterRemoveStickyElements = null;
  stateClutterRemoveStickyElements.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClutterRemoveStickyElements() {
  /* running already: the second click puts the panel away and leaves the page readable */
  if (stateClutterRemoveStickyElements.exit) {
   stateClutterRemoveStickyElements.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClutterRemoveStickyElements();
  document.documentElement.appendChild(hostClutterRemoveStickyElements);
  window.addEventListener("keydown", onKeyClutterRemoveStickyElements, true);
  stateClutterRemoveStickyElements.exit = exitClutterRemoveStickyElements;
  sweepClutterRemoveStickyElements();
  console.log("Bookmarklet running:");
 }
 ClutterRemoveStickyElements();
})();
