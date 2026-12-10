javascript:(function(){
 /* CONFIG VARIABLES */
 var fragmentClipboardQuoteSelectionWithSource = true;  /* true or false - whether the link carries a text fragment that opens on the quote; F switches it */
 var longestClipboardQuoteSelectionWithSource = 300;    /* how long a selection may be before the fragment names its first and last words instead of the whole of it */

 /* Declare global variables. */
 var hostClipboardQuoteSelectionWithSource, panelClipboardQuoteSelectionWithSource,
     linkLineClipboardQuoteSelectionWithSource,
     statusClipboardQuoteSelectionWithSource; /* added elements */

 /* Define global variables. */
 var hostIDClipboardQuoteSelectionWithSource = "clipboardQuoteSelectionWithSource--__-unlikely_-_name-__--clipboardQuoteSelectionWithSource";
 var stateKeyClipboardQuoteSelectionWithSource = "clipboardQuoteSelectionWithSourceState--__-unlikely_-_name-__--clipboardQuoteSelectionWithSourceState";
 var fontClipboardQuoteSelectionWithSource = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How many characters of each end a long selection's fragment names. A text fragment may give a
    start and an end rather than the whole passage, which is what keeps a link to three paragraphs
    short enough to paste.                                                                       */
 var endsClipboardQuoteSelectionWithSource = 60;
 /* How far the panel sits from the edge of the window, and the corners it is offered in turn.
    The first is where it starts and where it goes back to the moment nothing is behind it.  */
 var marginClipboardQuoteSelectionWithSource = 12;
 var cornersClipboardQuoteSelectionWithSource = [
  { right: true, bottom: true }, { right: true, top: true },
  { left: true, bottom: true }, { left: true, top: true }
 ];

 /* A per cent sign, built rather than written. A javascript: URL is unescaped on its way into the
    bookmark, so a per cent escape written out in this file would decode there and the decoded text
    is what runs: an escape for an open bracket would reach the bookmark as the bracket itself and
    encode nothing at all. The sign and its two digits are joined here instead.                  */
 var percentClipboardQuoteSelectionWithSource = String.fromCharCode(37);

 /* The fragment setting outlives an exit, so a second run copies the way the last one was left.
    The last selection is held with it: clicking the panel's own button collapses the page's
    selection before the click is heard, so what is copied is what was selected last rather than
    what is selected now.                                                                      */
 var stateClipboardQuoteSelectionWithSource = window[stateKeyClipboardQuoteSelectionWithSource] || (window[stateKeyClipboardQuoteSelectionWithSource] = { exit: null, fragment: fragmentClipboardQuoteSelectionWithSource, said: "" });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClipboardQuoteSelectionWithSource = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClipboardQuoteSelectionWithSource = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClipboardQuoteSelectionWithSource(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Whether a point in the page is one of this bookmarklet's own elements, so the panel is never
    read as the thing a reader selected.                                                       */
 const mineClipboardQuoteSelectionWithSource = (node) => {
  let el = node && node.nodeType == 1 ? node : (node ? node.parentElement : null);
  return !!(el && el.closest && el.closest("#" + hostIDClipboardQuoteSelectionWithSource));
 };

 /* What is selected on the page now, or an empty string. */
 const selectedClipboardQuoteSelectionWithSource = () => {
  let picked = window.getSelection();
  if (!picked || !picked.rangeCount || picked.isCollapsed) { return ""; }
  if (mineClipboardQuoteSelectionWithSource(picked.anchorNode)
   || mineClipboardQuoteSelectionWithSource(picked.focusNode)) { return ""; }
  return String(picked.toString() == null ? "" : picked.toString());
 };

 /* Every rectangle of the selection that is on the screen now. A passage across several lines is
    several rectangles rather than one box, and a selection scrolled out of the window is none:
    what is not on the screen is not something the panel can be sitting on.                    */
 const runsClipboardQuoteSelectionWithSource = () => {
  let picked = window.getSelection();
  let out = [];
  if (!picked || !picked.rangeCount || picked.isCollapsed) { return out; }
  if (mineClipboardQuoteSelectionWithSource(picked.anchorNode)
   || mineClipboardQuoteSelectionWithSource(picked.focusNode)) { return out; }
  let rects = picked.getRangeAt(0).getClientRects();
  for (let i = 0; i < rects.length; i++) {
   if (rects[i].width < 1 || rects[i].height < 1) { continue; }
   if (rects[i].bottom <= 0 || rects[i].top >= window.innerHeight) { continue; }
   if (rects[i].right <= 0 || rects[i].left >= window.innerWidth) { continue; }
   out.push(rects[i]);
  }
  return out;
 };

 /* Seat the panel in one of the corners above, the sides it is not held by set to auto. */
 const seatClipboardQuoteSelectionWithSource = (corner) => {
  let gap = marginClipboardQuoteSelectionWithSource + "px";
  ["top", "right", "bottom", "left"].forEach(function(side) {
   panelClipboardQuoteSelectionWithSource.style.setProperty(side,
    corner[side] ? gap : "auto", "important");
  });
 };

 /* Put the panel where it is not on top of what it is quoting. At a phone width the panel is
    most of the window's width and a fifth of its height, so the band it sits in is a band a
    reader selects in, and at the end of a page there is no scroll position that separates the
    two. Each corner is offered in turn and the first clear of every on-screen rectangle of the
    selection is taken. With a selection in the way of all four the panel stays where it is,
    since moving it would only put it on something else.                                      */
 const placeClipboardQuoteSelectionWithSource = () => {
  if (!panelClipboardQuoteSelectionWithSource) { return; }
  let runs = runsClipboardQuoteSelectionWithSource();
  if (!runs.length) { return; }
  let box = panelClipboardQuoteSelectionWithSource.getBoundingClientRect();
  let gap = marginClipboardQuoteSelectionWithSource;
  for (let i = 0; i < cornersClipboardQuoteSelectionWithSource.length; i++) {
   let corner = cornersClipboardQuoteSelectionWithSource[i];
   let left = corner.left ? gap : window.innerWidth - gap - box.width;
   let top = corner.top ? gap : window.innerHeight - gap - box.height;
   let clear = true;
   runs.forEach(function(run) {
    if (left < run.right - 0.5 && left + box.width > run.left + 0.5
     && top < run.bottom - 0.5 && top + box.height > run.top + 0.5) { clear = false; }
   });
   if (clear) {
    seatClipboardQuoteSelectionWithSource(corner);
    return;
   }
  }
 };

 /* The selection as a Markdown blockquote. Every line takes the marker, the blank ones included,
    or a reader's two paragraphs come back as a quote and then a paragraph of their own.        */
 const quoteOfClipboardQuoteSelectionWithSource = (said) => {
  let lines = said.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  let out = [];
  lines.forEach(function(line) {
   let words = line.replace(/\s+$/, "");
   /* one blank line between paragraphs, however many the page's markup left */
   if (!words.trim()) {
    if (out.length && out[out.length - 1] != ">") { out.push(">"); }
    return;
   }
   out.push("> " + words);
  });
  while (out.length && out[out.length - 1] == ">") { out.pop(); }
  return out.join("\n");
 };

 /* One end of a fragment, encoded. encodeURIComponent already escapes the comma that separates a
    fragment's parts and the ampersand that would end the directive; the hyphen it leaves is what
    marks a part as a prefix or a suffix, so it is escaped here. This is where this bookmarklet
    parts from window_URI_AnchorHighlightedText, which encodes with encodeURI and so hands the
    browser a comma of its own: a selection holding one is read there as a start and an end.   */
 const encodeClipboardQuoteSelectionWithSource = (said) => encodeURIComponent(said)
  .replace(/-/g, percentClipboardQuoteSelectionWithSource + "2D");

 /* The selection on one line, which is the only shape a text fragment can name: a fragment is
    matched against the page's text as the browser lays it out, where a line break inside a
    paragraph is a space.                                                                     */
 const flatClipboardQuoteSelectionWithSource = (said) => said.replace(/\s+/g, " ").trim();

 /* The text directive for a selection: the whole of it, or its first and last words where the
    whole would be too long to paste. Each end is cut back to a space so a fragment never names
    half a word, which the browser would not find.                                            */
 const textDirectiveClipboardQuoteSelectionWithSource = (said) => {
  let flat = flatClipboardQuoteSelectionWithSource(said);
  if (!flat) { return ""; }
  if (flat.length <= longestClipboardQuoteSelectionWithSource) {
   return encodeClipboardQuoteSelectionWithSource(flat);
  }
  let head = flat.slice(0, endsClipboardQuoteSelectionWithSource);
  let tail = flat.slice(flat.length - endsClipboardQuoteSelectionWithSource);
  let headCut = head.lastIndexOf(" ");
  let tailCut = tail.indexOf(" ");
  if (headCut > 0) { head = head.slice(0, headCut); }
  if (tailCut >= 0 && tailCut < tail.length - 1) { tail = tail.slice(tailCut + 1); }
  return encodeClipboardQuoteSelectionWithSource(head)
   + "," + encodeClipboardQuoteSelectionWithSource(tail);
 };

 /* The page's address with any text directive an earlier link left taken off. The page's own
    fragment stays: a text directive follows it rather than replacing it.                    */
 const baseClipboardQuoteSelectionWithSource = () => {
  let href = String(location.href);
  let cut = href.indexOf(":~:");
  let base = cut < 0 ? href : href.slice(0, cut);
  return base.replace(/#$/, "");
 };

 /* The address the quote is credited to. */
 const addressClipboardQuoteSelectionWithSource = (said) => {
  let base = baseClipboardQuoteSelectionWithSource();
  let directive = stateClipboardQuoteSelectionWithSource.fragment
   ? textDirectiveClipboardQuoteSelectionWithSource(said) : "";
  if (!directive) { return base; }
  return base + (base.indexOf("#") < 0 ? "#" : "") + ":~:text=" + directive;
 };

 /* The page's name, for the link's text. A page with no title of its own is credited by its
    first heading, and a page with neither by its address.                                   */
 const titleClipboardQuoteSelectionWithSource = () => {
  let said = String(document.title == null ? "" : document.title).replace(/\s+/g, " ").trim();
  if (said) { return said; }
  let head = document.querySelector("h1");
  said = head ? String(head.textContent == null ? "" : head.textContent).replace(/\s+/g, " ").trim() : "";
  return said || (location.hostname + location.pathname);
 };

 /* A link's text as Markdown. A backslash is escaped first, or the one a title holds would
    escape the bracket that follows it.                                                     */
 const mdTextClipboardQuoteSelectionWithSource = (said) => said
  .replace(/\\/g, "\\\\").replace(/\[/g, "\\[").replace(/\]/g, "\\]");

 /* A link's address, with the characters that would close the Markdown link encoded. */
 const mdAddressClipboardQuoteSelectionWithSource = (href) => String(href).replace(/[()\s]/g, function(ch) {
  return percentClipboardQuoteSelectionWithSource
   + (ch == "(" ? "28" : ch == ")" ? "29" : "20");
 });

 /* The whole of what a copy puts on the clipboard: the quote, a blank line, and the link. */
 const textOfClipboardQuoteSelectionWithSource = (said) => quoteOfClipboardQuoteSelectionWithSource(said)
  + "\n\n[" + mdTextClipboardQuoteSelectionWithSource(titleClipboardQuoteSelectionWithSource())
  + "](" + mdAddressClipboardQuoteSelectionWithSource(addressClipboardQuoteSelectionWithSource(said)) + ")";

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other clipboard
    bookmarklets here do.                                                                    */
 const copyClipboardQuoteSelectionWithSource = (text, done) => {
  let byHand = function() {
   let box = makeClipboardQuoteSelectionWithSource("textarea", {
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

 /* The link setting and the last thing done, in the panel. */
 const reportClipboardQuoteSelectionWithSource = (message) => {
  linkLineClipboardQuoteSelectionWithSource.textContent = "Link: "
   + (stateClipboardQuoteSelectionWithSource.fragment ? "opens on the quote" : "the page address");
  if (message != null) { statusClipboardQuoteSelectionWithSource.textContent = message; }
 };

 const switchFragmentClipboardQuoteSelectionWithSource = () => {
  stateClipboardQuoteSelectionWithSource.fragment = !stateClipboardQuoteSelectionWithSource.fragment;
  reportClipboardQuoteSelectionWithSource(stateClipboardQuoteSelectionWithSource.fragment
   ? "The link scrolls to the quote and highlights it"
   : "The link is the page's own address");
 };

 /* Copy the selection, held or current, as a quote with its source. */
 const copyQuoteClipboardQuoteSelectionWithSource = () => {
  let said = selectedClipboardQuoteSelectionWithSource() || stateClipboardQuoteSelectionWithSource.said;
  if (!said.trim()) {
   reportClipboardQuoteSelectionWithSource("Select something on the page first");
   return;
  }
  let quoted = quoteOfClipboardQuoteSelectionWithSource(said);
  copyClipboardQuoteSelectionWithSource(textOfClipboardQuoteSelectionWithSource(said), function(ok) {
   reportClipboardQuoteSelectionWithSource((ok ? "Copied " : "Could not copy ")
    + quoted.split("\n").length + " line(s) as a quote, credited to this page");
   /* The status line it has just written is a different length, so the panel is a different
      height, and the corner it was clear in may no longer be one.                          */
   placeClipboardQuoteSelectionWithSource();
  });
 };

 /* Hold on to whatever was selected last, so the panel's own button can copy it. */
 const onSelectClipboardQuoteSelectionWithSource = () => {
  let said = selectedClipboardQuoteSelectionWithSource();
  if (!said.trim()) { return; }
  stateClipboardQuoteSelectionWithSource.said = said;
  reportClipboardQuoteSelectionWithSource(said.replace(/\s+/g, " ").trim().length
   + " character(s) selected, ready to quote");
  placeClipboardQuoteSelectionWithSource();
 };

 /* The selection stays where it is on the page and moves on the screen, so a scroll or a resize
    is the other way the panel ends up on it. Capture, because a scroll never bubbles: a block
    of code scrolling in its own box is the case this reads.                                  */
 const onMoveClipboardQuoteSelectionWithSource = () => {
  placeClipboardQuoteSelectionWithSource();
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyClipboardQuoteSelectionWithSource = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateClipboardQuoteSelectionWithSource.exit();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "c" || k == "C") {
   copyQuoteClipboardQuoteSelectionWithSource();
  } else if (k == "f" || k == "F") {
   switchFragmentClipboardQuoteSelectionWithSource();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonClipboardQuoteSelectionWithSource = (label, run) => {
  let b = makeClipboardQuoteSelectionWithSource("button", {
   font: fontClipboardQuoteSelectionWithSource, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const buildClipboardQuoteSelectionWithSource = () => {
  hostClipboardQuoteSelectionWithSource = makeClipboardQuoteSelectionWithSource("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClipboardQuoteSelectionWithSource.id = hostIDClipboardQuoteSelectionWithSource;
  let root = hostClipboardQuoteSelectionWithSource.attachShadow({ mode: "open" });
  let panel = makeClipboardQuoteSelectionWithSource("div", {
   position: "fixed", "max-width": "330px", font: fontClipboardQuoteSelectionWithSource,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClipboardQuoteSelectionWithSource("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clipboard - Quote Selection With Source"));
  panel.appendChild(makeClipboardQuoteSelectionWithSource("div", {}, "C: copy the selection as a quote · F: what the link points at · Esc: done"));
  linkLineClipboardQuoteSelectionWithSource = makeClipboardQuoteSelectionWithSource("div", { "margin-top": "4px", "font-weight": "600" }, "Link: opens on the quote");
  statusClipboardQuoteSelectionWithSource = makeClipboardQuoteSelectionWithSource("div", { opacity: ".8", "min-height": "17px" }, "");
  panel.appendChild(linkLineClipboardQuoteSelectionWithSource);
  panel.appendChild(statusClipboardQuoteSelectionWithSource);
  panel.appendChild(makeButtonClipboardQuoteSelectionWithSource("Copy quote", copyQuoteClipboardQuoteSelectionWithSource));
  panel.appendChild(makeButtonClipboardQuoteSelectionWithSource("Link target", switchFragmentClipboardQuoteSelectionWithSource));
  panel.appendChild(makeButtonClipboardQuoteSelectionWithSource("Done", function() { stateClipboardQuoteSelectionWithSource.exit(); }));
  root.appendChild(panel);
  panelClipboardQuoteSelectionWithSource = panel;
  seatClipboardQuoteSelectionWithSource(cornersClipboardQuoteSelectionWithSource[0]);
 };

 /* Turn off: the page keeps the clipboard and nothing else. */
 const exitClipboardQuoteSelectionWithSource = () => {
  document.removeEventListener("selectionchange", onSelectClipboardQuoteSelectionWithSource, true);
  window.removeEventListener("keydown", onKeyClipboardQuoteSelectionWithSource, true);
  window.removeEventListener("scroll", onMoveClipboardQuoteSelectionWithSource, true);
  window.removeEventListener("resize", onMoveClipboardQuoteSelectionWithSource, true);
  if (hostClipboardQuoteSelectionWithSource && hostClipboardQuoteSelectionWithSource.parentNode) { hostClipboardQuoteSelectionWithSource.parentNode.removeChild(hostClipboardQuoteSelectionWithSource); }
  hostClipboardQuoteSelectionWithSource = null;
  panelClipboardQuoteSelectionWithSource = null;
  stateClipboardQuoteSelectionWithSource.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClipboardQuoteSelectionWithSource() {
  /* running already: the second click turns it off */
  if (stateClipboardQuoteSelectionWithSource.exit) {
   stateClipboardQuoteSelectionWithSource.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClipboardQuoteSelectionWithSource();
  document.documentElement.appendChild(hostClipboardQuoteSelectionWithSource);
  document.addEventListener("selectionchange", onSelectClipboardQuoteSelectionWithSource, true);
  window.addEventListener("keydown", onKeyClipboardQuoteSelectionWithSource, true);
  window.addEventListener("scroll", onMoveClipboardQuoteSelectionWithSource, true);
  window.addEventListener("resize", onMoveClipboardQuoteSelectionWithSource, true);
  stateClipboardQuoteSelectionWithSource.exit = exitClipboardQuoteSelectionWithSource;
  reportClipboardQuoteSelectionWithSource(null);
  /* a reader who selected first gets the copy without pressing anything */
  if (selectedClipboardQuoteSelectionWithSource().trim()) {
   copyQuoteClipboardQuoteSelectionWithSource();
  } else {
   reportClipboardQuoteSelectionWithSource("Select something on the page, then press C");
  }
  console.log("Bookmarklet running:");
 }
 ClipboardQuoteSelectionWithSource();
})();
