javascript:(function(){
 /* CONFIG VARIABLES */
 var widthClutterReaderView = "680";   /* the readable column's width in CSS pixels */
 var sizeClutterReaderView = "18";     /* the article's text size in CSS pixels */
 var keepClutterReaderView = "75";     /* percent of a block's prose a child must hold to be read in its place */

 /* Declare global variables. */
 var hostClutterReaderView, panelClutterReaderView, countClutterReaderView,
     statusClutterReaderView, pickedClutterReaderView; /* added elements */

 /* Define global variables. */
 var hostIDClutterReaderView = "clutterReaderView--__-unlikely_-_name-__--clutterReaderView";
 var stateKeyClutterReaderView = "clutterReaderViewState--__-unlikely_-_name-__--clutterReaderViewState";
 var fontClutterReaderView = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginClutterReaderView = 12;
 /* What counts as a block of prose. A candidate for the article has to hold more than one of
    them, which is what keeps a lone heading or a one line notice out of the reckoning.       */
 var blocksClutterReaderView = ["P", "LI", "BLOCKQUOTE", "PRE", "DD", "FIGCAPTION"];
 var leastClutterReaderView = 2;
 /* How far down the page's own nesting one read will walk, so a page built out of a thousand
    wrappers still answers in a click.                                                        */
 var deepClutterReaderView = 40;
 /* Pixels the Wider button adds to the column each press. */
 var stepClutterReaderView = 80;

 /* What was changed, so Undo puts it back - kept on the window, so a second run can still undo a
    read the first run made.                                                                    */
 var stateClutterReaderView = window[stateKeyClutterReaderView] || (window[stateKeyClutterReaderView] = { undo: [], exit: null, article: null, width: 0 });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClutterReaderView = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClutterReaderView = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClutterReaderView(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Short name for an element, like main or div#content.post, so the panel can say what it read. */
 const describeClutterReaderView = (el) => {
  let s = el.tagName.toLowerCase();
  if (el.id) { s += "#" + el.id; }
  let cls = typeof el.className == "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
  if (cls.length) { s += "." + cls.join("."); }
  return s.length > 44 ? s.slice(0, 43) + "\u2026" : s;
 };

 /* Whether a node is one of this bookmarklet's own elements, so a read never hides its own panel
    or mistakes it for the article.                                                              */
 const mineClutterReaderView = (node) => {
  let el = node && node.nodeType == 1 ? node : null;
  return !!(el && el.closest && el.closest("#" + hostIDClutterReaderView));
 };

 /* Apply [element, property, value] changes as one undo step, keeping what each property held and
    at what priority, so Undo writes the page's own value back rather than removing the property
    and leaving a value the page never had.                                                     */
 const applyClutterReaderView = (changes) => {
  let batch = [];
  changes.forEach(function(c) {
   batch.push({ el: c[0], prop: c[1], value: c[0].style.getPropertyValue(c[1]), priority: c[0].style.getPropertyPriority(c[1]) });
   c[0].style.setProperty(c[1], c[2], "important");
  });
  if (batch.length) { stateClutterReaderView.undo.push(batch); }
  return batch.length;
 };
 const undoClutterReaderView = () => {
  let batch = stateClutterReaderView.undo.pop();
  if (!batch) {
   reportClutterReaderView("Nothing to undo", null);
   return;
  }
  batch.slice().reverse().forEach(function(c) {
   if (c.value) { c.el.style.setProperty(c.prop, c.value, c.priority); } else { c.el.style.removeProperty(c.prop); }
  });
  let empty = !stateClutterReaderView.undo.length;
  if (empty) { stateClutterReaderView.article = null; }
  reportClutterReaderView("Put back " + batch.length + " change(s)", empty ? "nothing" : null);
 };

 /* How much of an element's text is prose of its own rather than the labels of its links. A
    navigation column is almost all link text, so it reads as nearly empty however long it is,
    and that is what lets the article be found without knowing what the site calls its parts. */
 const proseClutterReaderView = (el) => {
  let all = (el.textContent || "").replace(/\s+/g, " ").trim().length;
  if (!all) { return 0; }
  let links = 0;
  let as = el.getElementsByTagName("a");
  for (let i = 0; i < as.length; i++) {
   links += (as[i].textContent || "").replace(/\s+/g, " ").trim().length;
  }
  return all - links > 0 ? all - links : 0;
 };

 /* How many blocks of prose an element holds. */
 const blocksClutterReaderViewIn = (el) => {
  let n = 0;
  for (let i = 0; i < blocksClutterReaderView.length; i++) {
   n += el.getElementsByTagName(blocksClutterReaderView[i]).length;
  }
  return n;
 };

 /* The page's own article, read by what the page computes rather than by what the site calls it:
    start at the body and step into the child holding most of the prose, for as long as a child
    still holds nearly all of it. A wrapper is passed over for what it wraps, and the walk stops
    where the next step down would lose the rest of the article.                                */
 const pickClutterReaderView = () => {
  if (!document.body) { return null; }
  let keep = Number(keepClutterReaderView) / 100;
  if (!(keep > 0 && keep <= 1)) { keep = 0.75; }
  let best = document.body;
  let score = proseClutterReaderView(best);
  if (!score) { return null; }
  let guard = 0;
  while (guard++ < deepClutterReaderView) {
   let kids = best.children, next = null, nextScore = 0;
   for (let i = 0; i < kids.length; i++) {
    let kid = kids[i];
    if (mineClutterReaderView(kid)) { continue; }
    if (blocksClutterReaderViewIn(kid) < leastClutterReaderView) { continue; }
    let s = proseClutterReaderView(kid);
    if (s > nextScore) { next = kid; nextScore = s; }
   }
   if (!next || nextScore < score * keep) { break; }
   best = next;
   score = nextScore;
  }
  return best;
 };

 /* Everything beside the article, level by level up to the body: at each step the article's
    siblings go, which leaves the article and the line of ancestors holding it.               */
 const hideChangesClutterReaderView = (best) => {
  let changes = [];
  let el = best;
  let guard = 0;
  while (el && el.parentElement && el !== document.body && guard++ < deepClutterReaderView) {
   let kids = el.parentElement.children;
   for (let i = 0; i < kids.length; i++) {
    let kid = kids[i];
    if (kid === el || mineClutterReaderView(kid)) { continue; }
    let now = window.getComputedStyle(kid);
    if (!now || now.display == "none") { continue; }
    changes.push([kid, "display", "none"]);
   }
   el = el.parentElement;
  }
  return changes;
 };

 /* The article as a column a reader can read, and the ancestors between it and the page given
    the width back, since a layout column or a grid cell around the article would otherwise hold
    it where the site put it.                                                                   */
 const columnChangesClutterReaderView = (best, px) => {
  let size = Number(sizeClutterReaderView);
  if (!(size > 0)) { size = 18; }
  let changes = [
   [best, "max-width", px + "px"],
   [best, "width", "auto"],
   [best, "min-width", "0"],
   [best, "float", "none"],
   [best, "margin", "0 auto"],
   [best, "padding", "24px 20px"],
   [best, "box-sizing", "border-box"],
   [best, "font-size", size + "px"],
   [best, "line-height", "1.65"]
  ];
  let el = best.parentElement;
  let guard = 0;
  while (el && el !== document.documentElement && guard++ < deepClutterReaderView) {
   changes.push([el, "display", "block"]);
   changes.push([el, "max-width", "none"]);
   changes.push([el, "width", "auto"]);
   changes.push([el, "float", "none"]);
   el = el.parentElement;
  }
  return changes;
 };

 /* One read: find the article, hide what is beside it, and lay it out as a column, as one undo
    step.                                                                                      */
 const readClutterReaderView = () => {
  let best = pickClutterReaderView();
  if (!best || best === document.body) {
   reportClutterReaderView("No article here: nothing on this page holds enough prose to read on its own", "nothing");
   return;
  }
  let px = Number(widthClutterReaderView);
  if (!(px > 0)) { px = 680; }
  let hide = hideChangesClutterReaderView(best);
  let changes = hide.concat(columnChangesClutterReaderView(best, px));
  applyClutterReaderView(changes);
  stateClutterReaderView.article = best;
  stateClutterReaderView.width = px;
  reportClutterReaderView("Hid " + hide.length + " block(s) around the article", describeClutterReaderView(best));
 };

 /* Wider: the column grows a step, as its own undo step, for a page whose article is a table or
    a set of figures that 680px cuts into.                                                      */
 const widerClutterReaderView = () => {
  let best = stateClutterReaderView.article;
  if (!best) {
   reportClutterReaderView("Nothing is being read", null);
   return;
  }
  stateClutterReaderView.width = (stateClutterReaderView.width || 680) + stepClutterReaderView;
  applyClutterReaderView([[best, "max-width", stateClutterReaderView.width + "px"]]);
  reportClutterReaderView("The column is " + stateClutterReaderView.width + "px wide", null);
 };

 /* The count, the last thing done, and what is being read. The count is read off the undo steps
    still standing rather than kept as a running total, so Undo lowers it and a second read does
    not add to a number the first read's hiding no longer holds. The column's own ancestors are in
    the same steps with a display of their own, so what is counted is the ones hidden.           */
 const reportClutterReaderView = (message, picked) => {
  if (countClutterReaderView) {
   let n = 0;
   stateClutterReaderView.undo.forEach(function(batch) {
    batch.forEach(function(c) {
     if (c.prop == "display" && c.el.style.getPropertyValue("display") == "none") { n++; }
    });
   });
   countClutterReaderView.textContent = "Hidden: " + n;
  }
  if (message != null && statusClutterReaderView) { statusClutterReaderView.textContent = message; }
  if (picked != null && pickedClutterReaderView) { pickedClutterReaderView.textContent = "Reading: " + picked; }
 };

 /* One panel button. The panel's own box takes no pointer events, so each button asks for them
    back: the three buttons are the only part of it a reader clicks.                             */
 const makeButtonClutterReaderView = (label, run) => {
  let b = makeClutterReaderView("button", {
   font: fontClutterReaderView, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const onKeyClutterReaderView = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateClutterReaderView.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* The panel, in a shadow root so the page's own rules never reach it. */
 const buildClutterReaderView = () => {
  hostClutterReaderView = makeClutterReaderView("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClutterReaderView.id = hostIDClutterReaderView;
  let root = hostClutterReaderView.attachShadow({ mode: "open" });
  let panel = makeClutterReaderView("div", {
   position: "fixed", right: marginClutterReaderView + "px", bottom: marginClutterReaderView + "px",
   "max-width": "330px", font: fontClutterReaderView,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClutterReaderView("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clutter - Reader View"));
  panel.appendChild(makeClutterReaderView("div", {},
   "The article is a column and the rest of the page is out of the way. Wider: more room. Esc: done"));
  countClutterReaderView = makeClutterReaderView("div", { "margin-top": "4px", "font-weight": "600" }, "Hidden: 0");
  statusClutterReaderView = makeClutterReaderView("div", { "margin-top": "2px", "min-height": "17px" }, "");
  pickedClutterReaderView = makeClutterReaderView("div", { "margin-top": "2px", opacity: ".8", "word-break": "break-word" }, "");
  panel.appendChild(countClutterReaderView);
  panel.appendChild(statusClutterReaderView);
  panel.appendChild(pickedClutterReaderView);
  panel.appendChild(makeButtonClutterReaderView("Undo", undoClutterReaderView));
  panel.appendChild(makeButtonClutterReaderView("Wider", widerClutterReaderView));
  panel.appendChild(makeButtonClutterReaderView("Done", function() { stateClutterReaderView.exit(); }));
  root.appendChild(panel);
  panelClutterReaderView = panel;
 };

 /* Turn off: the panel goes and the page stays as the read left it, so a reader keeps the column
    they asked for. Undo is what puts the page back, and the undo steps stay on the window for a
    later run to use.                                                                           */
 const exitClutterReaderView = () => {
  window.removeEventListener("keydown", onKeyClutterReaderView, true);
  if (hostClutterReaderView && hostClutterReaderView.parentNode) { hostClutterReaderView.parentNode.removeChild(hostClutterReaderView); }
  hostClutterReaderView = null;
  panelClutterReaderView = null;
  countClutterReaderView = null;
  statusClutterReaderView = null;
  pickedClutterReaderView = null;
  stateClutterReaderView.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClutterReaderView() {
  /* running already: the second click puts the panel away and leaves the column readable */
  if (stateClutterReaderView.exit) {
   stateClutterReaderView.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClutterReaderView();
  document.documentElement.appendChild(hostClutterReaderView);
  window.addEventListener("keydown", onKeyClutterReaderView, true);
  stateClutterReaderView.exit = exitClutterReaderView;
  readClutterReaderView();
  console.log("Bookmarklet running:");
 }
 ClutterReaderView();
})();
