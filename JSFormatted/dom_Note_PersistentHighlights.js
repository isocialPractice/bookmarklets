javascript:(function(){
 /* CONFIG VARIABLES */
 var colourNotePersistentHighlights = "yellow";  /* the background a highlight is drawn in */

 /* Declare global variables. */
 var hostNotePersistentHighlights, panelNotePersistentHighlights,
     statusNotePersistentHighlights; /* added elements */
 var inkedNotePersistentHighlights;  /* the colour the marked words are drawn in, worked out once */

 /* Define global variables. */
 var hostIDNotePersistentHighlights = "notePersistentHighlights--__-unlikely_-_name-__--notePersistentHighlights";
 var stateKeyNotePersistentHighlights = "notePersistentHighlightsState--__-unlikely_-_name-__--notePersistentHighlightsState";
 var fontNotePersistentHighlights = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* The attribute each mark carries, so a run finds its own marks and leaves the page's own spans
    alone. It is named for this file, which is what keeps a page from carrying one by accident. */
 var attrNotePersistentHighlights = "data-dom-note-persistent-highlights";
 /* Which of the page's runs of the same words a mark is, written on the mark itself. It is the
    `n` the saved list holds, and a click reads it back: a reader who highlighted "the library"
    twice and clicks one of them should keep the other, which cannot be told from the words
    alone because both marks read the same.                                                   */
 var atAttrNotePersistentHighlights = "data-dom-note-persistent-highlights-at";
 /* The one key this bookmarklet writes, named for itself and for the page it holds the
    highlights of, so a reader with highlights on two pages of one site keeps both. The host is
    already the key's scope: localStorage belongs to one origin, so the path and its query are
    what say which page inside it.                                                            */
 var storeKeyNotePersistentHighlights = "notePersistentHighlights--__-unlikely_-_name-__--notePersistentHighlights:"
  + location.pathname + location.search;
 var marginNotePersistentHighlights = 12;

 /* The panel's state outlives an exit, so the next run of this file finds the run before it and
    turns that one off rather than putting a second panel on the page.                         */
 var stateNotePersistentHighlights = window[stateKeyNotePersistentHighlights]
  || (window[stateKeyNotePersistentHighlights] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleNotePersistentHighlights = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeNotePersistentHighlights = (tag, css, text) => {
  let el = document.createElement(tag);
  styleNotePersistentHighlights(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* The colour the marked words are drawn in, worked out once from the background above rather
    than inherited from the page. A highlight that keeps the page's own colour is white on
    yellow the moment the page is a dark one, which is a highlight a reader cannot read: the
    text has to be chosen against the background it actually sits on. The configured value may
    be any colour the page's CSS accepts, so it is resolved by setting it on a probe the
    document has, read back as rgb, and judged by its relative luminance.                    */
 const inkNotePersistentHighlights = () => {
  if (inkedNotePersistentHighlights) { return inkedNotePersistentHighlights; }
  inkedNotePersistentHighlights = "#000";
  let probe = makeNotePersistentHighlights("span", {
   background: colourNotePersistentHighlights, position: "fixed", left: "-9999px", top: "-9999px"
  });
  document.documentElement.appendChild(probe);
  let read = "";
  try { read = String(window.getComputedStyle(probe).backgroundColor || ""); } catch (e) { read = ""; }
  if (probe.parentNode) { probe.parentNode.removeChild(probe); }
  let parts = read.match(/(\d+(?:\.\d+)?)/g);
  if (parts && parts.length >= 3) {
   let channel = function(v) {
    let c = Number(v) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
   };
   let lum = 0.2126 * channel(parts[0]) + 0.7152 * channel(parts[1]) + 0.0722 * channel(parts[2]);
   /* The crossover where black and white contrast equally against the background. */
   if (lum < 0.1791) { inkedNotePersistentHighlights = "#fff"; }
  }
  return inkedNotePersistentHighlights;
 };

 /* One mark. It is a span carrying a background of its own, which is the shape the
    window_Style_ bookmarklets already write into a selection and the one
    window_Style_ClearSelectedTextStyle takes back out, so a reader using those beside this one
    has one kind of mark on the page rather than two. The background is set through the CSSOM
    rather than written as a style string, which is what lets it draw on a site whose content
    security policy refuses an inline style.                                                  */
 const markNotePersistentHighlights = (at) => {
  let span = makeNotePersistentHighlights("span", {
   background: colourNotePersistentHighlights, color: inkNotePersistentHighlights(),
   "border-radius": "2px"
  });
  span.setAttribute(attrNotePersistentHighlights, "1");
  span.setAttribute(atAttrNotePersistentHighlights, String(Number(at) > 0 ? Number(at) : 0));
  span.title = "Click to take this highlight off";
  return span;
 };

 const marksNotePersistentHighlights = () => {
  return document.querySelectorAll("[" + attrNotePersistentHighlights + "]");
 };

 /* Every text node of the page, in the order it reads, with where each one starts in the page's
    text. The panel's own words are in a shadow root, which a walk of the document never reaches,
    so nothing of this bookmarklet's own is ever read as the page's text.                      */
 const textOfNotePersistentHighlights = () => {
  let walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
   acceptNode: function(node) {
    let parent = node.parentNode;
    if (!parent) { return NodeFilter.FILTER_REJECT; }
    let tag = parent.nodeName ? parent.nodeName.toLowerCase() : "";
    if (tag == "script" || tag == "style" || tag == "noscript" || tag == "template") {
     return NodeFilter.FILTER_REJECT;
    }
    if (!node.nodeValue) { return NodeFilter.FILTER_REJECT; }
    return NodeFilter.FILTER_ACCEPT;
   }
  });
  let parts = [], at = 0, node;
  while ((node = walker.nextNode())) {
   let len = String(node.nodeValue).length;
   parts.push({ node: node, from: at, to: at + len });
   at += len;
  }
  let whole = "";
  parts.forEach(function(part) { whole += String(part.node.nodeValue); });
  return { whole: whole, parts: parts };
 };

 /* Where a text node offset sits in the page's text. */
 const atNotePersistentHighlights = (read, node, offset) => {
  for (let i = 0; i < read.parts.length; i++) {
   if (read.parts[i].node === node) { return read.parts[i].from + offset; }
  }
  return -1;
 };

 /* The pieces of one range, each inside a single text node, clipped to the range. A reader who
    drags across two paragraphs selects part of each, and each part is marked and saved on its
    own: a range that reaches over an element boundary cannot be wrapped in one span without
    moving the page's own markup, which a bookmarklet has no business doing.                  */
 const piecesNotePersistentHighlights = (read, range) => {
  let out = [];
  for (let i = 0; i < read.parts.length; i++) {
   let part = read.parts[i];
   let inside = false;
   try { inside = range.intersectsNode(part.node); } catch (e) { inside = false; }
   if (!inside) { continue; }
   let start = 0, end = String(part.node.nodeValue).length;
   if (part.node === range.startContainer && range.startContainer.nodeType === 3) { start = range.startOffset; }
   if (part.node === range.endContainer && range.endContainer.nodeType === 3) { end = range.endOffset; }
   if (end <= start) { continue; }
   if (!String(part.node.nodeValue).slice(start, end).trim()) { continue; }
   out.push({ node: part.node, start: start, end: end, at: part.from + start });
  }
  return out;
 };

 /* Wrap one piece of one text node in a mark. surroundContents splits the text node either side
    of the range, which is why each piece is kept inside one node: a range reaching across two
    would throw rather than wrap.                                                             */
 const wrapNotePersistentHighlights = (node, start, end, at) => {
  let range = document.createRange();
  try {
   range.setStart(node, start);
   range.setEnd(node, end);
   range.surroundContents(markNotePersistentHighlights(at));
  } catch (e) {
   return false;
  }
  return true;
 };

 /* How a highlight is written down: the words themselves, and how many times those same words
    start earlier in the page, so the right one of several is found again on the next visit.  */
 const heldNotePersistentHighlights = (read, piece) => {
  let words = read.whole.slice(piece.at, piece.at + (piece.end - piece.start));
  let before = 0, from = 0;
  while (true) {
   let found = read.whole.indexOf(words, from);
   if (found < 0 || found >= piece.at) { break; }
   before++;
   from = found + 1;
  }
  return { t: words, n: before };
 };

 /* The saved list for this page, or an empty one. JSON.parse reads data and never runs it,
    which is why the list is written as JSON rather than as anything a page could be talked
    into executing.                                                                         */
 const savedNotePersistentHighlights = () => {
  let raw = null;
  try { raw = window.localStorage.getItem(storeKeyNotePersistentHighlights); } catch (e) { return []; }
  if (!raw) { return []; }
  let read = null;
  try { read = JSON.parse(raw); } catch (e) { return []; }
  if (!read || typeof read != "object" || !read.marks || !read.marks.length) { return []; }
  let out = [];
  for (let i = 0; i < read.marks.length; i++) {
   let one = read.marks[i];
   if (one && typeof one.t == "string" && one.t.length) {
    out.push({ t: one.t, n: Number(one.n) > 0 ? Number(one.n) : 0 });
   }
  }
  return out;
 };

 const writeNotePersistentHighlights = (list) => {
  try {
   if (!list.length) {
    window.localStorage.removeItem(storeKeyNotePersistentHighlights);
    return true;
   }
   window.localStorage.setItem(storeKeyNotePersistentHighlights, JSON.stringify({
    at: Date.now(), page: location.pathname + location.search, marks: list
   }));
  } catch (e) {
   return false;
  }
  return true;
 };

 /* Put the page's marks back the way they were written down. Each is looked for by its own words
    and by how many times those words start earlier in the page, so a highlight on the second
    "the library" of a page comes back on the second one. A highlight whose words are no longer
    anywhere on the page is counted and kept in the list: a page that changes for a day is not a
    reason to throw a reader's note away.                                                      */
 const layBackNotePersistentHighlights = () => {
  let list = savedNotePersistentHighlights();
  if (!list.length) { return { back: 0, gone: 0, held: 0 }; }
  let back = 0, gone = 0;
  for (let i = 0; i < list.length; i++) {
   let read = textOfNotePersistentHighlights();
   let one = list[i];
   let found = -1, from = 0, seen = 0;
   while (true) {
    found = read.whole.indexOf(one.t, from);
    if (found < 0) { break; }
    if (seen == one.n) { break; }
    seen++;
    from = found + 1;
   }
   if (found < 0) {
    gone++;
    continue;
   }
   let range = rangeAtNotePersistentHighlights(read, found, found + one.t.length);
   if (!range) {
    gone++;
    continue;
   }
   if (wrapNotePersistentHighlights(range.node, range.start, range.end, one.n)) { back++; } else { gone++; }
  }
  return { back: back, gone: gone, held: list.length };
 };

 /* The one text node a span of the page's text sits in, and where in it. A span that reaches
    over a node boundary is not laid back, because wrapping it would move the page's markup.  */
 const rangeAtNotePersistentHighlights = (read, from, to) => {
  for (let i = 0; i < read.parts.length; i++) {
   let part = read.parts[i];
   if (from >= part.from && to <= part.to) {
    return { node: part.node, start: from - part.from, end: to - part.from };
   }
  }
  return null;
 };

 /* Highlight what is selected now, and write it down. */
 const addNotePersistentHighlights = () => {
  let selection = window.getSelection();
  if (!selection || selection.rangeCount < 1 || selection.isCollapsed) {
   reportNotePersistentHighlights("Select some text first, then press H");
   return;
  }
  let read = textOfNotePersistentHighlights();
  let range = selection.getRangeAt(0);
  let pieces = piecesNotePersistentHighlights(read, range);
  if (!pieces.length) {
   reportNotePersistentHighlights("There is no text in that selection to highlight");
   return;
  }
  /* Written down before anything is wrapped, because wrapping splits the text nodes the pieces
     were read from and every offset after the first would then be of a page that has moved.  */
  let held = [];
  pieces.forEach(function(piece) { held.push(heldNotePersistentHighlights(read, piece)); });
  let marked = 0;
  for (let i = pieces.length - 1; i >= 0; i--) {
   if (wrapNotePersistentHighlights(pieces[i].node, pieces[i].start, pieces[i].end, held[i].n)) { marked++; }
  }
  if (!marked) {
   reportNotePersistentHighlights("That selection could not be highlighted");
   return;
  }
  let list = savedNotePersistentHighlights();
  held.forEach(function(one) {
   let already = false;
   list.forEach(function(was) { if (was.t == one.t && was.n == one.n) { already = true; } });
   if (!already) { list.push(one); }
  });
  selection.removeAllRanges();
  if (!writeNotePersistentHighlights(list)) {
   reportNotePersistentHighlights("Highlighted " + marked + ", but this page's storage refused to keep it");
   return;
  }
  reportNotePersistentHighlights("Highlighted " + marked + " piece(s), and this page now holds "
   + list.length + " highlight(s)");
 };

 /* Take one mark off, and out of the list. The list is keyed on the words and on which run of
    them the mark is, so both are read: a reader who highlighted the same words in two places and
    clicks one of them takes that one off, and the other is still there on the next visit. A mark
    carrying no count of its own - which nothing here writes - is taken off by its words alone,
    the way it was before the count was written on it.                                         */
 const dropNotePersistentHighlights = (mark) => {
  let words = String(mark.textContent);
  let at = mark.getAttribute(atAttrNotePersistentHighlights);
  let which = at == null ? null : Number(at);
  let list = savedNotePersistentHighlights(), left = [];
  list.forEach(function(one) {
   if (one.t != words || (which != null && one.n != which)) { left.push(one); }
  });
  let parent = mark.parentNode;
  if (parent) {
   while (mark.firstChild) { parent.insertBefore(mark.firstChild, mark); }
   parent.removeChild(mark);
   if (parent.normalize) { parent.normalize(); }
  }
  writeNotePersistentHighlights(left);
  reportNotePersistentHighlights("Took one highlight off, and this page now holds " + left.length);
 };

 /* Forget every highlight of this page: the marks come off and the list goes. */
 const forgetNotePersistentHighlights = () => {
  let marks = marksNotePersistentHighlights();
  let count = marks.length, held = savedNotePersistentHighlights().length;
  bareNotePersistentHighlights();
  writeNotePersistentHighlights([]);
  if (!count && !held) {
   reportNotePersistentHighlights("This page holds no highlights to forget");
   return;
  }
  reportNotePersistentHighlights("Forgot " + (held > count ? held : count) + " highlight(s) of this page");
 };

 /* Take every mark off the page and leave the words where they were. The list is untouched, so
    this is what a Done does: the page goes back to the way it was found, and the next run of
    the bookmarklet lays the highlights back on it.                                           */
 const bareNotePersistentHighlights = () => {
  let marks = marksNotePersistentHighlights();
  let parents = [];
  for (let i = marks.length - 1; i >= 0; i--) {
   let mark = marks[i], parent = mark.parentNode;
   if (!parent) { continue; }
   while (mark.firstChild) { parent.insertBefore(mark.firstChild, mark); }
   parent.removeChild(mark);
   if (parents.indexOf(parent) < 0) { parents.push(parent); }
  }
  parents.forEach(function(parent) { if (parent.normalize) { parent.normalize(); } });
 };

 const reportNotePersistentHighlights = (message) => {
  if (!statusNotePersistentHighlights || message == null) { return; }
  statusNotePersistentHighlights.textContent = message;
 };

 /* A click on a mark takes that one off, which is how a reader undoes one highlight without
    forgetting the page. The listener is on the document rather than on each mark, so a mark laid
    back by a later run is answered by it too.                                                  */
 const onClickNotePersistentHighlights = (e) => {
  let el = e.target && e.target.nodeType == 1 ? e.target : null;
  if (!el) { return; }
  let mark = el.closest ? el.closest("[" + attrNotePersistentHighlights + "]") : null;
  if (!mark) { return; }
  e.preventDefault();
  e.stopPropagation();
  dropNotePersistentHighlights(mark);
 };

 /* Whether the keystroke belongs to a field the reader is typing in. */
 const typingNotePersistentHighlights = (node) => {
  let el = node && node.nodeType == 1 ? node : (node ? node.parentElement : null);
  if (!el) { return false; }
  if (el.isContentEditable) { return true; }
  let tag = el.tagName ? el.tagName.toLowerCase() : "";
  return tag == "input" || tag == "textarea" || tag == "select";
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyNotePersistentHighlights = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateNotePersistentHighlights.exit();
  } else if (typingNotePersistentHighlights(e.target)) {
   handled = false;
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "h" || k == "H") {
   addNotePersistentHighlights();
  } else if (k == "x" || k == "X") {
   forgetNotePersistentHighlights();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonNotePersistentHighlights = (label, run) => {
  let b = makeNotePersistentHighlights("button", {
   font: fontNotePersistentHighlights, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* The panel, in a shadow root so the page's own rules never reach it. */
 const buildNotePersistentHighlights = () => {
  hostNotePersistentHighlights = makeNotePersistentHighlights("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostNotePersistentHighlights.id = hostIDNotePersistentHighlights;
  let root = hostNotePersistentHighlights.attachShadow({ mode: "open" });
  let gap = marginNotePersistentHighlights + "px";
  let panel = makeNotePersistentHighlights("div", {
   position: "fixed", right: gap, top: gap, "max-width": "320px", font: fontNotePersistentHighlights,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)",
   /* The page keeps every click the panel is not using. The panel is seated in a corner over a
      page whose own links a reader is still following - the whole point of a highlight is that
      the reading goes on around it - so a panel answering across its whole face would take the
      click aimed at a link under it. Its words are not text a reader selects anyway, so "none"
      costs it nothing, and each of its buttons asks for pointer events back.                 */
   "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeNotePersistentHighlights("div", { "font-weight": "600", "margin-bottom": "4px" },
   "Note - Persistent Highlights"));
  panel.appendChild(makeNotePersistentHighlights("div", {},
   "H: highlight the selection · X: forget this page · Esc: done"));
  panel.appendChild(makeNotePersistentHighlights("div", { "margin-top": "4px", opacity: ".8" },
   "Click a highlight to take it off. Done puts the page back; the highlights are kept for this page and come back the next time this bookmarklet runs on it. They are kept in the page's own storage, which the site's scripts can read."));
  statusNotePersistentHighlights = makeNotePersistentHighlights("div",
   { "margin-top": "4px", "min-height": "17px", "font-weight": "600" }, "");
  panel.appendChild(statusNotePersistentHighlights);
  panel.appendChild(makeButtonNotePersistentHighlights("Highlight", addNotePersistentHighlights));
  panel.appendChild(makeButtonNotePersistentHighlights("Forget page", forgetNotePersistentHighlights));
  panel.appendChild(makeButtonNotePersistentHighlights("Done", function() { stateNotePersistentHighlights.exit(); }));
  root.appendChild(panel);
  panelNotePersistentHighlights = panel;
 };

 /* Turn off: the marks come off and the page is the page again. The saved list stays, which is
    what the next run reads.                                                                  */
 const exitNotePersistentHighlights = () => {
  window.removeEventListener("keydown", onKeyNotePersistentHighlights, true);
  document.removeEventListener("click", onClickNotePersistentHighlights, true);
  bareNotePersistentHighlights();
  if (hostNotePersistentHighlights && hostNotePersistentHighlights.parentNode) {
   hostNotePersistentHighlights.parentNode.removeChild(hostNotePersistentHighlights);
  }
  hostNotePersistentHighlights = null;
  panelNotePersistentHighlights = null;
  statusNotePersistentHighlights = null;
  stateNotePersistentHighlights.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function NotePersistentHighlights() {
  /* running already: the second click turns it off */
  if (stateNotePersistentHighlights.exit) {
   stateNotePersistentHighlights.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildNotePersistentHighlights();
  document.documentElement.appendChild(hostNotePersistentHighlights);
  window.addEventListener("keydown", onKeyNotePersistentHighlights, true);
  document.addEventListener("click", onClickNotePersistentHighlights, true);
  stateNotePersistentHighlights.exit = exitNotePersistentHighlights;
  /* The click a reader makes on a page they have highlighted before is the one that should put
     those highlights back, so the saved list is laid on the page before anything else.       */
  let laid = layBackNotePersistentHighlights();
  if (!laid.held) {
   reportNotePersistentHighlights("No highlights saved for this page yet - select some text and press H");
  } else {
   reportNotePersistentHighlights("Laid " + laid.back + " of " + laid.held + " saved highlight(s) back"
    + (laid.gone ? ", and " + laid.gone + " is no longer on the page" : ""));
  }
  console.log("Bookmarklet running:");
 }
 NotePersistentHighlights();
})();
