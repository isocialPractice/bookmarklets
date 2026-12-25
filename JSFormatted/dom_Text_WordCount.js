javascript:(function(){
 /* CONFIG VARIABLES */
 var wpmTextWordCount = "200";     /* words a minute the reading time is figured at */
 var keepTextWordCount = "75";     /* percent of a block's prose a child must hold to be read in its place */

 /* Declare global variables. */
 var hostTextWordCount, panelTextWordCount, wordsTextWordCount, charsTextWordCount,
     timeTextWordCount, statusTextWordCount, scopeTextWordCount; /* added elements */

 /* Define global variables. */
 var hostIDTextWordCount = "textWordCount--__-unlikely_-_name-__--textWordCount";
 var stateKeyTextWordCount = "textWordCountState--__-unlikely_-_name-__--textWordCountState";
 var fontTextWordCount = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginTextWordCount = 12;
 /* What counts as a block of prose. A candidate for the main content has to hold more than one of
    them, which is what keeps a lone heading or a one line notice out of the reckoning.            */
 var blocksTextWordCount = ["P", "LI", "BLOCKQUOTE", "PRE", "DD", "FIGCAPTION"];
 var leastTextWordCount = 2;
 /* How far down the page's own nesting one read will walk, so a page built out of a thousand
    wrappers still answers in a click.                                                        */
 var deepTextWordCount = 40;

 /* Kept on the window so a second run finds the first one's panel and puts it away rather than
    stacking another.                                                                           */
 var stateTextWordCount = window[stateKeyTextWordCount] || (window[stateKeyTextWordCount] = { exit: null, figures: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleTextWordCount = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeTextWordCount = (tag, css, text) => {
  let el = document.createElement(tag);
  styleTextWordCount(el, css);
  if (text) { el.textContent = text; }
  return el;
 };
 /* One line of the panel's readout. The panel aligns its own last line - the buttons - to the right
    edge it is seated against, so every line of words asks the left alignment back.                */
 const lineTextWordCount = (css, text) => {
  css["text-align"] = "left";
  return makeTextWordCount("div", css, text);
 };

 /* Short name for an element, like main or div#content.post, so the panel can say what it counted. */
 const describeTextWordCount = (el) => {
  let s = el.tagName.toLowerCase();
  if (el.id) { s += "#" + el.id; }
  let cls = typeof el.className == "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
  if (cls.length) { s += "." + cls.join("."); }
  return s.length > 44 ? s.slice(0, 43) + "\u2026" : s;
 };

 /* Whether a node is one of this bookmarklet's own elements, so the panel's own words are never
    counted and a selection made inside it is not read as the reader's.                          */
 const mineTextWordCount = (node) => {
  let el = node && node.nodeType == 1 ? node : (node && node.parentElement ? node.parentElement : null);
  return !!(el && el.closest && el.closest("#" + hostIDTextWordCount));
 };

 /* How much of an element's text is prose of its own rather than the labels of its links. A
    navigation column is almost all link text, so it reads as nearly empty however long it is,
    and that is what lets the main content be found without knowing what the site calls its
    parts. Only the picking uses this; the figures count every word the block holds.           */
 const proseTextWordCount = (el) => {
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
 const blocksTextWordCountIn = (el) => {
  let n = 0;
  for (let i = 0; i < blocksTextWordCount.length; i++) {
   n += el.getElementsByTagName(blocksTextWordCount[i]).length;
  }
  return n;
 };

 /* The page's own main content, read by what the page computes rather than by what the site calls
    it: start at the body and step into the child holding most of the prose, for as long as a child
    still holds nearly all of it. A wrapper is passed over for what it wraps, and the walk stops
    where the next step down would lose the rest of the text.                                     */
 const pickTextWordCount = () => {
  if (!document.body) { return null; }
  let keep = Number(keepTextWordCount) / 100;
  if (!(keep > 0 && keep <= 1)) { keep = 0.75; }
  let best = document.body;
  let score = proseTextWordCount(best);
  if (!score) { return null; }
  let guard = 0;
  while (guard++ < deepTextWordCount) {
   let kids = best.children, next = null, nextScore = 0;
   for (let i = 0; i < kids.length; i++) {
    let kid = kids[i];
    if (mineTextWordCount(kid)) { continue; }
    if (blocksTextWordCountIn(kid) < leastTextWordCount) { continue; }
    let s = proseTextWordCount(kid);
    if (s > nextScore) { next = kid; nextScore = s; }
   }
   if (!next || nextScore < score * keep) { break; }
   best = next;
   score = nextScore;
  }
  return best;
 };

 /* The reader's own selection, or an empty string. A selection inside the panel is not the
    reader's reading, and a collapsed one is a caret rather than a selection.                */
 const selectionTextWordCount = () => {
  let sel = window.getSelection ? window.getSelection() : null;
  if (!sel || !sel.rangeCount || sel.isCollapsed) { return ""; }
  if (mineTextWordCount(sel.anchorNode) || mineTextWordCount(sel.focusNode)) { return ""; }
  let text = String(sel);
  return text.replace(/\s+/g, " ").trim() ? text : "";
 };

 /* Words, characters and characters without spaces. The runs of whitespace a page's own markup
    leaves in its text - the newlines and the indenting of the source - are collapsed to one space
    first, so the character figure is the text a reader sees rather than the shape of the file it
    came in.                                                                                     */
 const figureTextWordCount = (text) => {
  let flat = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  let words = flat ? flat.split(" ").length : 0;
  return { words: words, chars: flat.length, bare: flat.replace(/\s/g, "").length };
 };

 /* Minutes at the configured reading speed, rounded up, because part of a minute is still a minute
    a reader spends. No words is no time rather than one minute.                                   */
 const minutesTextWordCount = (words) => {
  let wpm = Number(wpmTextWordCount);
  if (!(wpm > 0)) { wpm = 200; }
  return words > 0 ? Math.ceil(words / wpm) : 0;
 };

 /* One count: the selection where there is one, the page's main content where there is not. */
 const countTextWordCount = () => {
  let picked = selectionTextWordCount();
  let scope = "selection";
  let message = "Counted the selection";
  if (!picked) {
   let best = pickTextWordCount();
   if (!best) {
    stateTextWordCount.figures = null;
    reportTextWordCount({ words: 0, chars: 0, bare: 0 },
     "Nothing is selected and no block here holds enough prose to read on its own", "nothing");
    return;
   }
   picked = best.textContent || "";
   scope = describeTextWordCount(best);
   message = best === document.body ? "Counted the whole page" : "Counted the page's main content";
  }
  let figures = figureTextWordCount(picked);
  stateTextWordCount.figures = figures;
  reportTextWordCount(figures, message, scope);
 };

 /* The figures, the last thing done, and what was counted. */
 const reportTextWordCount = (figures, message, scope) => {
  if (wordsTextWordCount) { wordsTextWordCount.textContent = "Words: " + figures.words; }
  if (charsTextWordCount) {
   charsTextWordCount.textContent = "Characters: " + figures.chars + " (" + figures.bare + " without spaces)";
  }
  if (timeTextWordCount) { timeTextWordCount.textContent = "Reading time: " + minutesTextWordCount(figures.words) + " min"; }
  if (message != null && statusTextWordCount) { statusTextWordCount.textContent = message; }
  if (scope != null && scopeTextWordCount) { scopeTextWordCount.textContent = "Reading: " + scope; }
 };

 /* Copy puts the figures on the clipboard as one line, for a note or a message. Nothing of the
    page's own text is copied, only the counts of it.                                           */
 const copyTextWordCount = () => {
  let figures = stateTextWordCount.figures;
  if (!figures) {
   if (statusTextWordCount) { statusTextWordCount.textContent = "Nothing has been counted"; }
   return;
  }
  let line = figures.words + " words, " + figures.chars + " characters, "
   + minutesTextWordCount(figures.words) + " min read";
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
   if (statusTextWordCount) { statusTextWordCount.textContent = "This browser gives no clipboard to write to"; }
   return;
  }
  navigator.clipboard.writeText(line).then(function() {
   if (statusTextWordCount) { statusTextWordCount.textContent = "The figures are on the clipboard"; }
  }, function() {
   if (statusTextWordCount) { statusTextWordCount.textContent = "The browser refused the clipboard"; }
  });
 };

 /* One panel button. The panel's own box takes no pointer events, so each button asks for them
    back: the three buttons are the only part of it a reader clicks, and a click on the page
    behind it still reaches the page.
    They are the panel's last line, so they are the band a reader's click meets along its bottom,
    and the panel aligns that line to the right edge it is seated against. The corner a panel sits
    in is the emptiest part of the window - a page lays its prose in a column away from it - so a
    link under the rest of the band is clicked through the panel's own box rather than answered by
    a button. Three buttons starting at the panel's left edge took the click a reader aimed at a
    link beneath them at 880px and at 400px; dom_Edit_ToggleDesignMode.js seats its one button in
    the corner its badge sits in for the same reason.                                            */
 const makeButtonTextWordCount = (label, run) => {
  let b = makeTextWordCount("button", {
   font: fontTextWordCount, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const onKeyTextWordCount = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateTextWordCount.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* Selecting is how a reader asks for a part of the page, so the figures follow the selection
    rather than waiting for a button. Letting go of a selection counts the main content again.  */
 const onSelectTextWordCount = () => {
  if (!stateTextWordCount.exit) { return; }
  countTextWordCount();
 };

 /* The panel, in a shadow root so the page's own rules never reach it. */
 const buildTextWordCount = () => {
  hostTextWordCount = makeTextWordCount("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostTextWordCount.id = hostIDTextWordCount;
  let root = hostTextWordCount.attachShadow({ mode: "open" });
  let panel = makeTextWordCount("div", {
   position: "fixed", right: marginTextWordCount + "px", bottom: marginTextWordCount + "px",
   "max-width": "330px", font: fontTextWordCount,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "right"
  });
  panel.appendChild(lineTextWordCount({ "font-weight": "600", "margin-bottom": "4px" }, "Text - Word Count"));
  panel.appendChild(lineTextWordCount({},
   "Select text to count it. Nothing selected counts the page's main content. Esc: done"));
  wordsTextWordCount = lineTextWordCount({ "margin-top": "4px", "font-weight": "600" }, "Words: 0");
  charsTextWordCount = lineTextWordCount({ "margin-top": "2px" }, "Characters: 0 (0 without spaces)");
  timeTextWordCount = lineTextWordCount({ "margin-top": "2px" }, "Reading time: 0 min");
  statusTextWordCount = lineTextWordCount({ "margin-top": "2px", "min-height": "17px" }, "");
  scopeTextWordCount = lineTextWordCount({ "margin-top": "2px", opacity: ".8", "word-break": "break-word" }, "");
  panel.appendChild(wordsTextWordCount);
  panel.appendChild(charsTextWordCount);
  panel.appendChild(timeTextWordCount);
  panel.appendChild(statusTextWordCount);
  panel.appendChild(scopeTextWordCount);
  panel.appendChild(makeButtonTextWordCount("Recount", countTextWordCount));
  panel.appendChild(makeButtonTextWordCount("Copy", copyTextWordCount));
  panel.appendChild(makeButtonTextWordCount("Done", function() { stateTextWordCount.exit(); }));
  root.appendChild(panel);
  panelTextWordCount = panel;
 };

 /* Turn off: the panel goes and the page is left exactly as it was, since nothing on it was
    changed to count it.                                                                      */
 const exitTextWordCount = () => {
  window.removeEventListener("keydown", onKeyTextWordCount, true);
  document.removeEventListener("selectionchange", onSelectTextWordCount, true);
  if (hostTextWordCount && hostTextWordCount.parentNode) { hostTextWordCount.parentNode.removeChild(hostTextWordCount); }
  hostTextWordCount = null;
  panelTextWordCount = null;
  wordsTextWordCount = null;
  charsTextWordCount = null;
  timeTextWordCount = null;
  statusTextWordCount = null;
  scopeTextWordCount = null;
  stateTextWordCount.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function TextWordCount() {
  /* running already: the second click puts the panel away */
  if (stateTextWordCount.exit) {
   stateTextWordCount.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildTextWordCount();
  document.documentElement.appendChild(hostTextWordCount);
  window.addEventListener("keydown", onKeyTextWordCount, true);
  document.addEventListener("selectionchange", onSelectTextWordCount, true);
  stateTextWordCount.exit = exitTextWordCount;
  countTextWordCount();
  console.log("Bookmarklet running:");
 }
 TextWordCount();
})();
