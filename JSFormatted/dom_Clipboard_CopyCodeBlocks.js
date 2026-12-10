javascript:(function(){
 /* CONFIG VARIABLES */
 var trimClipboardCopyCodeBlocks = true;  /* true or false - whether a copy drops the blank lines at the block's edges; T switches it */

 /* Declare global variables. */
 var hostClipboardCopyCodeBlocks, trimLineClipboardCopyCodeBlocks,
     statusClipboardCopyCodeBlocks; /* added elements */
 var addedClipboardCopyCodeBlocks = []; /* one record per block a button was added to */
 var hadClipboardCopyCodeBlocks = 0;    /* blocks left alone, because they already had one */

 /* Define global variables. */
 var hostIDClipboardCopyCodeBlocks = "clipboardCopyCodeBlocks--__-unlikely_-_name-__--clipboardCopyCodeBlocks";
 var markClipboardCopyCodeBlocks = "clipboardCopyCodeBlocksButton--__-unlikely_-_name-__--clipboardCopyCodeBlocksButton";
 var stateKeyClipboardCopyCodeBlocks = "clipboardCopyCodeBlocksState--__-unlikely_-_name-__--clipboardCopyCodeBlocksState";
 var fontClipboardCopyCodeBlocks = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How far up the page a wrapper is read as this block's own. A site wraps a block in a toolbar
    row or a figure and puts its copy button there, so the button is not inside the pre at all;
    a wrapper holding more than one pre is the page's furniture rather than this block's.      */
 var reachClipboardCopyCodeBlocks = 2;
 /* How far the button sits from the block's own edges, and the gap left under it. */
 var insetClipboardCopyCodeBlocks = 6;

 /* The trim setting outlives an exit, so a second run copies the way the last one was left. */
 var stateClipboardCopyCodeBlocks = window[stateKeyClipboardCopyCodeBlocks] || (window[stateKeyClipboardCopyCodeBlocks] = { exit: null, trim: trimClipboardCopyCodeBlocks });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClipboardCopyCodeBlocks = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClipboardCopyCodeBlocks = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClipboardCopyCodeBlocks(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Everything a control says about itself, in one string, for the reading below. A control's own
    words, the name a screen reader is given, the tooltip, and the names a stylesheet uses: a
    site that draws its copy button as an icon says "copy" in one of the last three.           */
 const saidClipboardCopyCodeBlocks = (el) => [
  el.textContent || "",
  el.getAttribute("aria-label") || "",
  el.getAttribute("title") || "",
  el.getAttribute("data-action") || "",
  el.className && el.className.baseVal !== undefined ? el.className.baseVal : (typeof el.className == "string" ? el.className : ""),
  el.id || ""
 ].join(" ");

 /* Whether something inside this container is already a copy button. Only a control counts - a
    button, a link, or anything the page marked as a button - so the word "copy" in the code
    itself is read as code and not as a button.                                               */
 const hasControlClipboardCopyCodeBlocks = (container) => {
  let controls = container.querySelectorAll("button, a, [role=\"button\"], input[type=\"button\"], input[type=\"submit\"]");
  for (let i = 0; i < controls.length; i++) {
   if (controls[i].closest("#" + hostIDClipboardCopyCodeBlocks)
    || controls[i].closest("." + markClipboardCopyCodeBlocks)) { continue; }
   if (/copy/i.test(saidClipboardCopyCodeBlocks(controls[i]))) { return true; }
  }
  return false;
 };

 /* Whether this block already has a copy button: in the block, or in a wrapper near it that
    holds this block alone. The walk stops at the body, at a wrapper holding a second block,
    and at the reach above, so a copy button somewhere else on the page is never read as this
    block's.                                                                                 */
 const hasCopyClipboardCopyCodeBlocks = (pre) => {
  let at = pre;
  for (let step = 0; at && step <= reachClipboardCopyCodeBlocks; step++) {
   if (hasControlClipboardCopyCodeBlocks(at)) { return true; }
   at = at.parentElement;
   if (!at || at === document.body || at === document.documentElement) { break; }
   if (at.getElementsByTagName("pre").length !== 1) { break; }
  }
  return false;
 };

 /* The block's code, as the page holds it. textContent is what a pre is for: it keeps every
    space and every line break, which innerText would not. The block is read through a copy of
    itself with this bookmarklet's own elements taken out, so what it adds is never copied.   */
 const codeOfClipboardCopyCodeBlocks = (pre) => {
  let copy = pre.cloneNode(true);
  let mine = copy.querySelectorAll("." + markClipboardCopyCodeBlocks);
  Array.prototype.forEach.call(mine, function(el) {
   if (el.parentNode) { el.parentNode.removeChild(el); }
  });
  /* A block written as <pre><code> holds its code in the code element; one whose pre holds a
     span a line, as a highlighter writes it, holds the code across all of them, so only a
     single code element that is the whole of the block stands in for it.                    */
  let inner = copy.children.length == 1 && copy.firstElementChild.tagName == "CODE"
   ? copy.firstElementChild : copy;
  let said = String(inner.textContent == null ? "" : inner.textContent);
  if (!stateClipboardCopyCodeBlocks.trim) { return said; }
  /* The blank lines a page leaves either side of a block are the markup's, not the code's. */
  return said.replace(/^(?:[ \t]*\r?\n)+/, "").replace(/(?:\r?\n[ \t]*)+$/, "");
 };

 /* How many lines the copy carried, for the panel to say. */
 const linesOfClipboardCopyCodeBlocks = (said) => said.length ? said.replace(/\r\n/g, "\n").split("\n").length : 0;

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other clipboard
    bookmarklets here do.                                                                    */
 const copyClipboardCopyCodeBlocks = (text, done) => {
  let byHand = function() {
   let box = makeClipboardCopyCodeBlocks("textarea", {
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

 /* The trim setting and the last thing done, in the panel. */
 const reportClipboardCopyCodeBlocks = (message) => {
  trimLineClipboardCopyCodeBlocks.textContent = "Trim: "
   + (stateClipboardCopyCodeBlocks.trim ? "on" : "off");
  if (message != null) { statusClipboardCopyCodeBlocks.textContent = message; }
 };

 const switchTrimClipboardCopyCodeBlocks = () => {
  stateClipboardCopyCodeBlocks.trim = !stateClipboardCopyCodeBlocks.trim;
  reportClipboardCopyCodeBlocks(stateClipboardCopyCodeBlocks.trim
   ? "The code alone, without the blank lines at its edges"
   : "The block exactly as the page holds it");
 };

 /* Copy one block, and say so on its own button for a moment. */
 const copyBlockClipboardCopyCodeBlocks = (pre, label) => {
  let said = codeOfClipboardCopyCodeBlocks(pre);
  if (!said) {
   reportClipboardCopyCodeBlocks("That block holds no code");
   return;
  }
  copyClipboardCopyCodeBlocks(said, function(ok) {
   label.textContent = ok ? "Copied" : "Could not copy";
   window.setTimeout(function() { label.textContent = "Copy"; }, 1200);
   reportClipboardCopyCodeBlocks((ok ? "Copied " : "Could not copy ")
    + linesOfClipboardCopyCodeBlocks(said) + " line(s), "
    + said.length + " character(s)");
  });
 };

 /* One block's own button, in a shadow root of its own so the page's rules never reach it. The
    host sits inside the block, out of the flow, which is what lets the browser place it in the
    corner as the block moves and wraps. It holds no text of its own, so the block's own
    textContent is the code and nothing else.                                                 */
 const addButtonClipboardCopyCodeBlocks = (pre) => {
  let seat = makeClipboardCopyCodeBlocks("span", {
   all: "initial", display: "block", position: "absolute",
   top: insetClipboardCopyCodeBlocks + "px", right: insetClipboardCopyCodeBlocks + "px",
   "z-index": "2147483646", "line-height": "0"
  });
  seat.className = markClipboardCopyCodeBlocks;
  let root = seat.attachShadow({ mode: "open" });
  let button = makeClipboardCopyCodeBlocks("button", {
   font: fontClipboardCopyCodeBlocks, color: "#f6f8fa", background: "#30363d",
   border: "1px solid #484f58", "border-radius": "6px", padding: "2px 8px", cursor: "pointer",
   opacity: ".92"
  }, "Copy");
  button.type = "button";
  button.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   copyBlockClipboardCopyCodeBlocks(pre, button);
  });
  root.appendChild(button);
  /* A block laid out as static would place the button against the page instead of the block. */
  let held = {
   pre: pre,
   seat: seat,
   value: pre.style.getPropertyValue("position"),
   priority: pre.style.getPropertyPriority("position"),
   moved: false,
   padValue: pre.style.getPropertyValue("padding-top"),
   padPriority: pre.style.getPropertyPriority("padding-top"),
   padded: false
  };
  if (window.getComputedStyle(pre).position == "static") {
   pre.style.setProperty("position", "relative", "important");
   held.moved = true;
  }
  pre.appendChild(seat);
  /* The band the button needs above the code. A block whose lines are longer than its column
     runs its first line the whole width of the box and straight under anything seated beside
     it, and the seat is in the block's own scrolling overflow, so it travels with the content
     and no scroll position shows a reader the characters it covers. A right padding does not
     answer that - an overflowing line paints across the padding - but a top padding does, at
     every scroll position, because the first line starts below the button and the two scroll
     together. A block already padded that far keeps its own padding.                        */
  let needs = Math.ceil(button.getBoundingClientRect().height)
   + insetClipboardCopyCodeBlocks * 2;
  if ((parseFloat(window.getComputedStyle(pre).paddingTop) || 0) < needs) {
   pre.style.setProperty("padding-top", needs + "px", "important");
   held.padded = true;
  }
  addedClipboardCopyCodeBlocks.push(held);
 };

 /* Every block on the page that has no copy button of its own gets one. */
 const addButtonsClipboardCopyCodeBlocks = () => {
  let blocks = document.getElementsByTagName("pre");
  Array.prototype.forEach.call(Array.prototype.slice.call(blocks), function(pre) {
   if (pre.closest("#" + hostIDClipboardCopyCodeBlocks)) { return; }
   if (!String(pre.textContent == null ? "" : pre.textContent).trim()) { return; }
   if (hasCopyClipboardCopyCodeBlocks(pre)) {
    hadClipboardCopyCodeBlocks++;
    return;
   }
   addButtonClipboardCopyCodeBlocks(pre);
  });
 };

 /* One property back the way the block held it, which is a value and its priority or nothing. */
 const restoreClipboardCopyCodeBlocks = (pre, name, value, priority) => {
  if (value) {
   pre.style.setProperty(name, value, priority);
  } else {
   pre.style.removeProperty(name);
  }
 };

 /* Take every button off again, and give each block the layout it had. */
 const removeButtonsClipboardCopyCodeBlocks = () => {
  addedClipboardCopyCodeBlocks.forEach(function(held) {
   if (held.seat && held.seat.parentNode) { held.seat.parentNode.removeChild(held.seat); }
   if (held.moved) {
    restoreClipboardCopyCodeBlocks(held.pre, "position", held.value, held.priority);
   }
   if (held.padded) {
    restoreClipboardCopyCodeBlocks(held.pre, "padding-top", held.padValue, held.padPriority);
   }
  });
  addedClipboardCopyCodeBlocks = [];
  hadClipboardCopyCodeBlocks = 0;
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyClipboardCopyCodeBlocks = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateClipboardCopyCodeBlocks.exit();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "t" || k == "T") {
   switchTrimClipboardCopyCodeBlocks();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonClipboardCopyCodeBlocks = (label, run) => {
  let b = makeClipboardCopyCodeBlocks("button", {
   font: fontClipboardCopyCodeBlocks, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const buildClipboardCopyCodeBlocks = () => {
  hostClipboardCopyCodeBlocks = makeClipboardCopyCodeBlocks("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClipboardCopyCodeBlocks.id = hostIDClipboardCopyCodeBlocks;
  let root = hostClipboardCopyCodeBlocks.attachShadow({ mode: "open" });
  let panel = makeClipboardCopyCodeBlocks("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontClipboardCopyCodeBlocks,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeClipboardCopyCodeBlocks("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clipboard - Copy Code Blocks"));
  panel.appendChild(makeClipboardCopyCodeBlocks("div", {}, "Copy on a block copies it \u00b7 T: trim the blank edges on or off \u00b7 Esc: done"));
  trimLineClipboardCopyCodeBlocks = makeClipboardCopyCodeBlocks("div", { "margin-top": "4px", "font-weight": "600" }, "Trim: on");
  statusClipboardCopyCodeBlocks = makeClipboardCopyCodeBlocks("div", { opacity: ".8", "min-height": "17px" }, "");
  panel.appendChild(trimLineClipboardCopyCodeBlocks);
  panel.appendChild(statusClipboardCopyCodeBlocks);
  panel.appendChild(makeButtonClipboardCopyCodeBlocks("Trim on or off", switchTrimClipboardCopyCodeBlocks));
  panel.appendChild(makeButtonClipboardCopyCodeBlocks("Done", function() { stateClipboardCopyCodeBlocks.exit(); }));
  root.appendChild(panel);
 };

 /* Turn off: the page keeps the clipboard and nothing else. */
 const exitClipboardCopyCodeBlocks = () => {
  window.removeEventListener("keydown", onKeyClipboardCopyCodeBlocks, true);
  removeButtonsClipboardCopyCodeBlocks();
  if (hostClipboardCopyCodeBlocks && hostClipboardCopyCodeBlocks.parentNode) { hostClipboardCopyCodeBlocks.parentNode.removeChild(hostClipboardCopyCodeBlocks); }
  hostClipboardCopyCodeBlocks = null;
  stateClipboardCopyCodeBlocks.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClipboardCopyCodeBlocks() {
  /* running already: the second click turns it off */
  if (stateClipboardCopyCodeBlocks.exit) {
   stateClipboardCopyCodeBlocks.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClipboardCopyCodeBlocks();
  document.documentElement.appendChild(hostClipboardCopyCodeBlocks);
  window.addEventListener("keydown", onKeyClipboardCopyCodeBlocks, true);
  stateClipboardCopyCodeBlocks.exit = exitClipboardCopyCodeBlocks;
  addButtonsClipboardCopyCodeBlocks();
  reportClipboardCopyCodeBlocks(addedClipboardCopyCodeBlocks.length
   ? addedClipboardCopyCodeBlocks.length + " block(s) got a button, "
     + hadClipboardCopyCodeBlocks + " already had one"
   : (hadClipboardCopyCodeBlocks
    ? "Every block here already has a copy button"
    : "No code block on this page"));
  console.log("Bookmarklet running:");
 }
 ClipboardCopyCodeBlocks();
})();
