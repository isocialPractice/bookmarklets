javascript:(function(){
 /* CONFIG VARIABLES */
 var formatInspectCopyElementSelector = "shortest";  /* "shortest" or "path" - what a click copies; P switches it */

 /* Declare global variables. */
 var hostInspectCopyElementSelector, formatLineInspectCopyElementSelector,
     readingInspectCopyElementSelector, statusInspectCopyElementSelector; /* added elements */
 var markedInspectCopyElementSelector = null; /* the element under the pointer, outlined */
 var heldInspectCopyElementSelector = null;   /* the outline that element carried before */

 /* Define global variables. */
 var hostIDInspectCopyElementSelector = "inspectCopyElementSelector--__-unlikely_-_name-__--inspectCopyElementSelector";
 var stateKeyInspectCopyElementSelector = "inspectCopyElementSelectorState--__-unlikely_-_name-__--inspectCopyElementSelectorState";
 var fontInspectCopyElementSelector = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var outlineInspectCopyElementSelector = "2px solid #1f6feb";

 /* A name a selector can carry as written: a letter or an underscore, then letters, digits,
    hyphens and underscores. Anything else would have to be escaped, so it is passed over.  */
 var nameInspectCopyElementSelector = /^[A-Za-z_][A-Za-z0-9_-]*$/;

 /* The attributes worth naming an element by: what the markup means rather than how it looks.
    Every data attribute joins them, because a page that carries one carries it on purpose.  */
 var attrsInspectCopyElementSelector = ["name", "type", "role", "scope", "for", "aria-label",
  "aria-labelledby", "aria-controls", "placeholder", "title", "alt", "lang", "href"];
 var valueCapInspectCopyElementSelector = 48;  /* a value longer than this is named, not quoted */

 /* The format outlives an exit, so a second run copies the way the last one was left. */
 var stateInspectCopyElementSelector = window[stateKeyInspectCopyElementSelector] || (window[stateKeyInspectCopyElementSelector] = { exit: null, format: formatInspectCopyElementSelector });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleInspectCopyElementSelector = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeInspectCopyElementSelector = (tag, css, text) => {
  let el = document.createElement(tag);
  styleInspectCopyElementSelector(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Is the element one of this bookmarklet's own? */
 const mineInspectCopyElementSelector = (node) => !!hostInspectCopyElementSelector
  && (node === hostInspectCopyElementSelector || hostInspectCopyElementSelector.contains(node));

 /* How many elements a selector matches, and whether the one wanted is among them. The panel's
    own host is left out, so a selector is judged against the page as it stands without this
    bookmarklet on it: the selector a reader pastes into a test or a console is read there.  */
 const countInspectCopyElementSelector = (said, el) => {
  let found;
  try { found = document.querySelectorAll(said); } catch (e) { return { seen: 0, has: false }; }
  let seen = 0, has = false;
  for (let i = 0; i < found.length; i++) {
   if (mineInspectCopyElementSelector(found[i])) { continue; }
   seen++;
   if (found[i] === el) { has = true; }
  }
  return { seen: seen, has: has };
 };
 const onlyInspectCopyElementSelector = (said, el) => {
  let read = countInspectCopyElementSelector(said, el);
  return read.seen === 1 && read.has;
 };

 /* The classes an element carries that a selector can lean on. A class a build step generates
    carries a hash, so a long one, or one holding a run of digits, is passed over: a selector
    built on it stops matching the next time the site is built.                              */
 const classesInspectCopyElementSelector = (el) => {
  let out = [];
  let list = el.classList ? Array.prototype.slice.call(el.classList) : [];
  list.forEach(function(name) {
   if (!nameInspectCopyElementSelector.test(name)) { return; }
   if (name.length > 24 || /\d{3}/.test(name)) { return; }
   out.push(name);
  });
  return out;
 };

 /* The attribute bits an element can be named by, such as [scope="col"] or [data-row]. */
 const attrBitsInspectCopyElementSelector = (el) => {
  let out = [];
  let names = attrsInspectCopyElementSelector.slice();
  Array.prototype.forEach.call(el.attributes || [], function(attr) {
   if (attr.name.indexOf("data-") === 0 && names.indexOf(attr.name) < 0) { names.push(attr.name); }
  });
  names.forEach(function(name) {
   if (!nameInspectCopyElementSelector.test(name)) { return; }
   if (!el.hasAttribute(name)) { return; }
   let said = String(el.getAttribute(name) || "");
   if (!said || said.length > valueCapInspectCopyElementSelector || /["\r\n]/.test(said)) {
    out.push("[" + name + "]");
    return;
   }
   out.push("[" + name + '="' + said + '"]');
  });
  return out;
 };

 /* Where an element sits among its parent's children, as a selector can say it. */
 const atInspectCopyElementSelector = (el) => {
  let parent = el.parentElement;
  if (!parent) { return ""; }
  return ":nth-child(" + (Array.prototype.indexOf.call(parent.children, el) + 1) + ")";
 };

 /* Every way one element can be named, from the plainest to the most telling. */
 const partsInspectCopyElementSelector = (el) => {
  let tag = el.localName;
  let out = [];
  if (el.id && nameInspectCopyElementSelector.test(el.id)) { out.push("#" + el.id); }
  out.push(tag);
  let classes = classesInspectCopyElementSelector(el);
  classes.forEach(function(name) { out.push(tag + "." + name); });
  if (classes.length > 1) { out.push(tag + "." + classes.join(".")); }
  attrBitsInspectCopyElementSelector(el).forEach(function(bit) { out.push(tag + bit); });
  return out;
 };

 /* The way to name an element when the chain above it is what will narrow the selector down. */
 const plainInspectCopyElementSelector = (el) => {
  if (el.id && nameInspectCopyElementSelector.test(el.id)) { return "#" + el.id; }
  let classes = classesInspectCopyElementSelector(el);
  return classes.length ? el.localName + "." + classes.join(".") : el.localName;
 };

 /* A chain of steps as one selector. A step joined directly is a child of the one before it; a
    step joined by a space is a descendant, however deep.                                    */
 const saidInspectCopyElementSelector = (chain) => chain.map(function(step, i) {
  return (i ? (step.direct ? " > " : " ") : "") + step.sel;
 }).join("");

 /* The same selector with the steps it does not need taken out. A step can go when what is
    left still matches only this element, and the gap it leaves becomes a descendant.       */
 const shortenInspectCopyElementSelector = (chain, el) => {
  let keep = chain.slice();
  let again = true;
  while (again && keep.length > 1) {
   again = false;
   for (let i = keep.length - 2; i >= 0; i--) {
    let without = keep.slice(0, i).concat(keep.slice(i + 1));
    without[i] = { sel: without[i].sel, direct: false };
    if (onlyInspectCopyElementSelector(saidInspectCopyElementSelector(without), el)) {
     keep = without;
     again = true;
     break;
    }
   }
  }
  return saidInspectCopyElementSelector(keep);
 };

 /* The shortest selector that matches only this element. The chain grows upward from the
    element, trying every way of naming each step against the chain below it, and stops at the
    first ancestor that names only itself - an anchor, which nothing above it can improve on.
    Where the markup alone does not tell the element from its neighbours, the chain says where
    each step sits, deepest first, because a row's number tells two cells apart sooner than
    the section's does. The body is an anchor on every page, so this always ends somewhere.  */
 const selectorInspectCopyElementSelector = (el) => {
  let levels = [];
  let node = el;
  while (node && node.nodeType == 1) {
   levels.push(node);
   if (node === document.body || !node.parentElement) { break; }
   node = node.parentElement;
  }
  let chain = [];
  for (let i = 0; i < levels.length; i++) {
   let parts = partsInspectCopyElementSelector(levels[i]);
   let anchor = null;
   for (let p = 0; p < parts.length; p++) {
    let step = { sel: parts[p], direct: false };
    let grown = [step].concat(chain);
    if (onlyInspectCopyElementSelector(saidInspectCopyElementSelector(grown), el)) {
     return shortenInspectCopyElementSelector(grown, el);
    }
    if (anchor === null && onlyInspectCopyElementSelector(parts[p], levels[i])) { anchor = parts[p]; }
   }
   chain = [{ sel: anchor || plainInspectCopyElementSelector(levels[i]), direct: false }].concat(chain);
   if (chain.length > 1) { chain[1].direct = true; }
   if (anchor) { break; }
  }
  for (let i = 0; i < levels.length && i < chain.length; i++) {
   let step = chain[chain.length - 1 - i];
   step.sel = step.sel + atInspectCopyElementSelector(levels[i]);
   if (onlyInspectCopyElementSelector(saidInspectCopyElementSelector(chain), el)) {
    return shortenInspectCopyElementSelector(chain, el);
   }
  }
  return saidInspectCopyElementSelector(chain);
 };

 /* The whole way down from the body, every step saying where it sits. It is longer than the
    selector above and leans on nothing a site can rename, which is what makes it worth a key:
    a class or an attribute is the readable choice until the day the site changes it.        */
 const pathInspectCopyElementSelector = (el) => {
  let bits = [];
  let node = el;
  while (node && node.nodeType == 1) {
   if (node === document.body) { bits.unshift("body"); break; }
   if (!node.parentElement) { bits.unshift(node.localName); break; }
   bits.unshift(node.localName + atInspectCopyElementSelector(node));
   node = node.parentElement;
  }
  return bits.join(" > ");
 };

 /* What a click on this element would copy. */
 const readInspectCopyElementSelector = (el) => stateInspectCopyElementSelector.format == "path"
  ? pathInspectCopyElementSelector(el)
  : selectorInspectCopyElementSelector(el);

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other clipboard
    bookmarklets here do.                                                                    */
 const copyInspectCopyElementSelector = (text, done) => {
  let byHand = function() {
   let box = makeInspectCopyElementSelector("textarea", {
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

 /* Put back the outline the marked element carried, and forget it. */
 const unmarkInspectCopyElementSelector = () => {
  if (!markedInspectCopyElementSelector) { return; }
  if (heldInspectCopyElementSelector && heldInspectCopyElementSelector.value) {
   markedInspectCopyElementSelector.style.setProperty("outline", heldInspectCopyElementSelector.value, heldInspectCopyElementSelector.priority);
  } else {
   markedInspectCopyElementSelector.style.removeProperty("outline");
  }
  markedInspectCopyElementSelector = null;
  heldInspectCopyElementSelector = null;
 };

 /* Outline the element under the pointer, so a reader sees what a click would name. */
 const markInspectCopyElementSelector = (el) => {
  if (markedInspectCopyElementSelector === el) { return; }
  unmarkInspectCopyElementSelector();
  if (!el) { return; }
  markedInspectCopyElementSelector = el;
  heldInspectCopyElementSelector = {
   value: el.style.getPropertyValue("outline"),
   priority: el.style.getPropertyPriority("outline")
  };
  el.style.setProperty("outline", outlineInspectCopyElementSelector, "important");
 };

 /* The format, the selector under the pointer and the last thing done, in the panel. */
 const reportInspectCopyElementSelector = (said, message) => {
  formatLineInspectCopyElementSelector.textContent = "Copying: "
   + (stateInspectCopyElementSelector.format == "path" ? "the whole way down" : "the shortest that fits");
  if (said != null) { readingInspectCopyElementSelector.textContent = said; }
  if (message != null) { statusInspectCopyElementSelector.textContent = message; }
 };

 const switchFormatInspectCopyElementSelector = () => {
  stateInspectCopyElementSelector.format = stateInspectCopyElementSelector.format == "path" ? "shortest" : "path";
  let said = markedInspectCopyElementSelector ? readInspectCopyElementSelector(markedInspectCopyElementSelector) : null;
  reportInspectCopyElementSelector(said, stateInspectCopyElementSelector.format == "path"
   ? "Every step from the body down, leaning on nothing a site renames"
   : "The shortest selector that matches only the element");
 };

 /* The element a point in the page belongs to, never one of this bookmarklet's own. */
 const atPointInspectCopyElementSelector = (node) => {
  if (!node || node.nodeType != 1 || mineInspectCopyElementSelector(node)) { return null; }
  if (node === document.documentElement) { return null; }
  return node;
 };

 /* Point at an element: outline it and say what a click would copy. */
 const onOverInspectCopyElementSelector = (e) => {
  let el = atPointInspectCopyElementSelector(e.target);
  markInspectCopyElementSelector(el);
  if (!el) { return; }
  let said = readInspectCopyElementSelector(el);
  let read = countInspectCopyElementSelector(said, el);
  reportInspectCopyElementSelector(said, read.seen == 1
   ? "Matches this element and no other"
   : "Matches " + read.seen + " element(s) - click to copy it anyway");
 };

 /* Click an element: copy its selector, and let the page see nothing of the click, so a link
    or a button under the pointer is named rather than followed.                            */
 const onClickInspectCopyElementSelector = (e) => {
  let el = atPointInspectCopyElementSelector(e.target);
  if (!el) { return; }
  e.preventDefault();
  e.stopPropagation();
  markInspectCopyElementSelector(el);
  let said = readInspectCopyElementSelector(el);
  copyInspectCopyElementSelector(said, function(ok) {
   reportInspectCopyElementSelector(said, ok ? "Copied it" : "Could not copy it");
  });
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyInspectCopyElementSelector = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateInspectCopyElementSelector.exit();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "p" || k == "P") {
   switchFormatInspectCopyElementSelector();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonInspectCopyElementSelector = (label, run) => {
  let b = makeInspectCopyElementSelector("button", {
   font: fontInspectCopyElementSelector, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const buildInspectCopyElementSelector = () => {
  hostInspectCopyElementSelector = makeInspectCopyElementSelector("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostInspectCopyElementSelector.id = hostIDInspectCopyElementSelector;
  let root = hostInspectCopyElementSelector.attachShadow({ mode: "open" });
  let panel = makeInspectCopyElementSelector("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "360px", font: fontInspectCopyElementSelector,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeInspectCopyElementSelector("div", { "font-weight": "600", "margin-bottom": "4px" }, "Inspect - Copy Element Selector"));
  panel.appendChild(makeInspectCopyElementSelector("div", {}, "Click an element to copy its selector · P: how long · Esc: done"));
  formatLineInspectCopyElementSelector = makeInspectCopyElementSelector("div", { "margin-top": "4px", "font-weight": "600" }, "Copying: the shortest that fits");
  readingInspectCopyElementSelector = makeInspectCopyElementSelector("div", {
   "margin-top": "4px", "font-family": "ui-monospace,SFMono-Regular,Consolas,monospace",
   "word-break": "break-all", "min-height": "17px", "user-select": "text"
  }, "");
  statusInspectCopyElementSelector = makeInspectCopyElementSelector("div", { opacity: ".8", "min-height": "17px" }, "Point at an element to outline it");
  panel.appendChild(formatLineInspectCopyElementSelector);
  panel.appendChild(readingInspectCopyElementSelector);
  panel.appendChild(statusInspectCopyElementSelector);
  panel.appendChild(makeButtonInspectCopyElementSelector("Shortest or whole way", switchFormatInspectCopyElementSelector));
  panel.appendChild(makeButtonInspectCopyElementSelector("Done", function() { stateInspectCopyElementSelector.exit(); }));
  root.appendChild(panel);
 };

 /* Turn off: the page keeps the clipboard and nothing else. */
 const exitInspectCopyElementSelector = () => {
  window.removeEventListener("mouseover", onOverInspectCopyElementSelector, true);
  window.removeEventListener("click", onClickInspectCopyElementSelector, true);
  window.removeEventListener("keydown", onKeyInspectCopyElementSelector, true);
  unmarkInspectCopyElementSelector();
  if (hostInspectCopyElementSelector && hostInspectCopyElementSelector.parentNode) { hostInspectCopyElementSelector.parentNode.removeChild(hostInspectCopyElementSelector); }
  hostInspectCopyElementSelector = null;
  stateInspectCopyElementSelector.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function InspectCopyElementSelector() {
  /* running already: the second click turns it off */
  if (stateInspectCopyElementSelector.exit) {
   stateInspectCopyElementSelector.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildInspectCopyElementSelector();
  document.documentElement.appendChild(hostInspectCopyElementSelector);
  window.addEventListener("mouseover", onOverInspectCopyElementSelector, true);
  window.addEventListener("click", onClickInspectCopyElementSelector, true);
  window.addEventListener("keydown", onKeyInspectCopyElementSelector, true);
  stateInspectCopyElementSelector.exit = exitInspectCopyElementSelector;
  reportInspectCopyElementSelector("", "Point at an element to outline it");
  console.log("Bookmarklet running:");
 }
 InspectCopyElementSelector();
})();
