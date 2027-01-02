javascript:(function(){
 /* CONFIG VARIABLES */
 var rootSelectorClutterClearThenCopyAsMarkdown = "body";  /* subtree the copy is taken from      */
 var resolveRelativeLinksClutterClearThenCopyAsMarkdown = true;  /* relative hrefs to absolute    */

 var turndownCdnClutterClearThenCopyAsMarkdown =   /* cdn for html to markdown converter library  */
  "https://unpkg.com/turndown@7.1.2/dist/turndown.js";
 var gfmPluginCdnClutterClearThenCopyAsMarkdown =  /* cdn for github flavored markdown plugin     */
  "https://unpkg.com/turndown-plugin-gfm@1.0.2/dist/turndown-plugin-gfm.js";

 /* Subresource Integrity hashes of the two files above. The browser runs a file only if it is
    byte for byte the version reviewed, so a changed file on the cdn is refused, not run.     */
 var turndownSriClutterClearThenCopyAsMarkdown =
  "sha384-jz8bbuCPKxQBEcgaro/3+eMFneW3+kRVLS0pOVZX4CS6lSr8zG+aaBWqenopTc2Z";
 var gfmPluginSriClutterClearThenCopyAsMarkdown =
  "sha384-2TroN1N6OfLQ+K4qttptnIfMREzUlMa3hW/nZqDZXv7Sm9BkESfGEupDEqCbzyRl";

 /* Declare global variables. */
 var hostClutterClearThenCopyAsMarkdown, glassClutterClearThenCopyAsMarkdown,
     boxClutterClearThenCopyAsMarkdown, labelClutterClearThenCopyAsMarkdown,
     countClutterClearThenCopyAsMarkdown, statusClutterClearThenCopyAsMarkdown,
     copyButtonClutterClearThenCopyAsMarkdown; /* added elements */
 var targetClutterClearThenCopyAsMarkdown = null, widerClutterClearThenCopyAsMarkdown = [],
     lastXClutterClearThenCopyAsMarkdown = -1, lastYClutterClearThenCopyAsMarkdown = -1; /* pick */
 var copyingClutterClearThenCopyAsMarkdown = false; /* one conversion at a time */

 /* Define global variables. */
 var hostIDClutterClearThenCopyAsMarkdown = "clutterClearThenCopyAsMarkdown--__-unlikely_-_name-__--clutterClearThenCopyAsMarkdown";
 var stateKeyClutterClearThenCopyAsMarkdown = "clutterClearThenCopyAsMarkdownState--__-unlikely_-_name-__--clutterClearThenCopyAsMarkdownState";
 var resultKeyClutterClearThenCopyAsMarkdown = "clutterClearThenCopyAsMarkdownResult--__-unlikely_-_name-__--clutterClearThenCopyAsMarkdownResult";
 var markAttrClutterClearThenCopyAsMarkdown = "data-hidden-clutter"; /* what the copy step skips */
 var partAttrClutterClearThenCopyAsMarkdown = "data-clear-then-copy-as-markdown"; /* names a panel part */
 var fontClutterClearThenCopyAsMarkdown = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var skipStickyClutterClearThenCopyAsMarkdown = ["TH", "TD", "TR", "THEAD", "TBODY", "TFOOT", "CAPTION"];

 /* Hidden elements stay hidden after exit, so undo still works when the bookmarklet runs again. */
 var stateClutterClearThenCopyAsMarkdown = window[stateKeyClutterClearThenCopyAsMarkdown] || (window[stateKeyClutterClearThenCopyAsMarkdown] = { undo: [], exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleClutterClearThenCopyAsMarkdown = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeClutterClearThenCopyAsMarkdown = (tag, css, text) => {
  let el = document.createElement(tag);
  styleClutterClearThenCopyAsMarkdown(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Short name for an element, like div#banner.cookie.notice */
 const describeClutterClearThenCopyAsMarkdown = (el) => {
  let s = el.tagName.toLowerCase();
  if (el.id) { s += "#" + el.id; }
  let cls = typeof el.className == "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3) : [];
  if (cls.length) { s += "." + cls.join("."); }
  return s.length > 70 ? s.slice(0, 69) + "\u2026" : s;
 };

 /* Parent element, stepping out of shadow roots; never body or html. */
 const parentOfClutterClearThenCopyAsMarkdown = (el) => {
  let p = el.parentElement || (el.getRootNode && el.getRootNode().host) || null;
  return (p && p !== document.body && p !== document.documentElement) ? p : null;
 };

 /* Topmost page element at a point, looking inside open shadow roots, never this bookmarklet. */
 const pickAtClutterClearThenCopyAsMarkdown = (x, y) => {
  let scope = document, el = null;
  for (let d = 0; d < 10; d++) {
   let list = scope.elementsFromPoint(x, y), hit = null;
   for (let i = 0; i < list.length; i++) {
    if (list[i] !== hostClutterClearThenCopyAsMarkdown) { hit = list[i]; break; }
   }
   if (!hit || hit === el) { break; }
   el = hit;
   if (!el.shadowRoot || !el.shadowRoot.elementsFromPoint) { break; }
   scope = el.shadowRoot;
  }
  return (el === document.body || el === document.documentElement) ? null : el;
 };

 /* Outline the current pick and name it. */
 const drawBoxClutterClearThenCopyAsMarkdown = () => {
  let t = targetClutterClearThenCopyAsMarkdown;
  if (!t || !t.isConnected) {
   styleClutterClearThenCopyAsMarkdown(boxClutterClearThenCopyAsMarkdown, { display: "none" });
   styleClutterClearThenCopyAsMarkdown(labelClutterClearThenCopyAsMarkdown, { display: "none" });
   return;
  }
  let r = t.getBoundingClientRect();
  styleClutterClearThenCopyAsMarkdown(boxClutterClearThenCopyAsMarkdown, {
   display: "block", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px"
  });
  labelClutterClearThenCopyAsMarkdown.textContent = describeClutterClearThenCopyAsMarkdown(t) + "  " + Math.round(r.width) + " \u00d7 " + Math.round(r.height);
  let labelTop = r.top >= 24 ? r.top - 24 : Math.min(Math.max(r.bottom + 4, 0), window.innerHeight - 24);
  styleClutterClearThenCopyAsMarkdown(labelClutterClearThenCopyAsMarkdown, {
   display: "block", left: Math.min(Math.max(r.left, 0), Math.max(window.innerWidth - 220, 0)) + "px", top: labelTop + "px"
  });
 };

 /* Pick again at the last mouse position, keeping nothing of a bigger or smaller choice. */
 const repickClutterClearThenCopyAsMarkdown = () => {
  widerClutterClearThenCopyAsMarkdown = [];
  targetClutterClearThenCopyAsMarkdown = lastXClutterClearThenCopyAsMarkdown < 0 ? null : pickAtClutterClearThenCopyAsMarkdown(lastXClutterClearThenCopyAsMarkdown, lastYClutterClearThenCopyAsMarkdown);
  drawBoxClutterClearThenCopyAsMarkdown();
 };

 /* Count and the last thing done, in the panel. */
 const reportClutterClearThenCopyAsMarkdown = (message) => {
  let n = 0;
  stateClutterClearThenCopyAsMarkdown.undo.forEach(function(batch) {
   batch.forEach(function(c) { if (c.prop == "display") { n++; } });
  });
  countClutterClearThenCopyAsMarkdown.textContent = "Hidden: " + n;
  if (message) { statusClutterClearThenCopyAsMarkdown.textContent = message; }
 };

 /* Apply [element, property, value] changes as one undo step. A hidden element is marked as it
    goes, because the copy step skips what carries the mark, children and all.                */
 const applyClutterClearThenCopyAsMarkdown = (changes) => {
  let batch = [];
  changes.forEach(function(c) {
   batch.push({ el: c[0], prop: c[1], value: c[0].style.getPropertyValue(c[1]), priority: c[0].style.getPropertyPriority(c[1]) });
   c[0].style.setProperty(c[1], c[2], "important");
   if (c[1] == "display" && c[2] == "none") { c[0].setAttribute(markAttrClutterClearThenCopyAsMarkdown, "1"); }
  });
  if (batch.length) { stateClutterClearThenCopyAsMarkdown.undo.push(batch); }
  return batch.length;
 };
 const undoClutterClearThenCopyAsMarkdown = () => {
  let batch = stateClutterClearThenCopyAsMarkdown.undo.pop();
  if (!batch) {
   reportClutterClearThenCopyAsMarkdown("Nothing to undo");
   return;
  }
  batch.slice().reverse().forEach(function(c) {
   if (c.value) { c.el.style.setProperty(c.prop, c.value, c.priority); } else { c.el.style.removeProperty(c.prop); }
   if (c.prop == "display") { c.el.removeAttribute(markAttrClutterClearThenCopyAsMarkdown); }
  });
  repickClutterClearThenCopyAsMarkdown();
  reportClutterClearThenCopyAsMarkdown("Undid " + batch.length + " change(s)");
 };

 /* Hide the current pick. */
 const hideTargetClutterClearThenCopyAsMarkdown = () => {
  let t = targetClutterClearThenCopyAsMarkdown;
  if (!t) { return; }
  applyClutterClearThenCopyAsMarkdown([[t, "display", "none"]]);
  repickClutterClearThenCopyAsMarkdown();
  reportClutterClearThenCopyAsMarkdown("Hid " + describeClutterClearThenCopyAsMarkdown(t));
 };

 /* Changes that let a page scroll again after a pop-up locked it. */
 const unlockChangesClutterClearThenCopyAsMarkdown = () => {
  let changes = [];
  [document.documentElement, document.body].forEach(function(el) {
   if (!el) { return; }
   let cs = getComputedStyle(el);
   if (/hidden|clip/.test(cs.overflowY)) { changes.push([el, "overflow-y", "auto"]); }
   if (el === document.body && cs.position == "fixed") { changes.push([el, "position", "static"]); }
  });
  return changes;
 };
 const unlockClutterClearThenCopyAsMarkdown = () => {
  let n = applyClutterClearThenCopyAsMarkdown(unlockChangesClutterClearThenCopyAsMarkdown());
  reportClutterClearThenCopyAsMarkdown(n ? "Unlocked scrolling" : "Scrolling was not locked");
 };

 /* Hide every fixed or sticky element (headers, banners, chat bubbles) and unlock scrolling. */
 const hideFixedClutterClearThenCopyAsMarkdown = () => {
  let found = [];
  let all = document.body ? document.body.getElementsByTagName("*") : [];
  for (let i = 0; i < all.length; i++) {
   let el = all[i];
   if (el === hostClutterClearThenCopyAsMarkdown) { continue; }
   let cs = getComputedStyle(el);
   let pinned = cs.position == "fixed" || (cs.position == "sticky" && skipStickyClutterClearThenCopyAsMarkdown.indexOf(el.tagName) < 0);
   if (!pinned || cs.display == "none" || cs.visibility == "hidden") { continue; }
   let r = el.getBoundingClientRect();
   if (r.width < 1 || r.height < 1) { continue; }
   if (found.some(function(f) { return f.contains(el); })) { continue; }
   found.push(el);
  }
  let changes = found.map(function(el) { return [el, "display", "none"]; }).concat(unlockChangesClutterClearThenCopyAsMarkdown());
  applyClutterClearThenCopyAsMarkdown(changes);
  repickClutterClearThenCopyAsMarkdown();
  reportClutterClearThenCopyAsMarkdown(found.length ? "Hid " + found.length + " fixed or sticky element(s)" : "No fixed or sticky elements found");
 };

 /* Bigger: the parent of the pick. Smaller: back down again. */
 const widerClutterClearThenCopyAsMarkdownStep = () => {
  let p = targetClutterClearThenCopyAsMarkdown ? parentOfClutterClearThenCopyAsMarkdown(targetClutterClearThenCopyAsMarkdown) : null;
  if (!p) { return; }
  widerClutterClearThenCopyAsMarkdown.push(targetClutterClearThenCopyAsMarkdown);
  targetClutterClearThenCopyAsMarkdown = p;
  drawBoxClutterClearThenCopyAsMarkdown();
 };
 const narrowerClutterClearThenCopyAsMarkdownStep = () => {
  if (!widerClutterClearThenCopyAsMarkdown.length) { return; }
  targetClutterClearThenCopyAsMarkdown = widerClutterClearThenCopyAsMarkdown.pop();
  drawBoxClutterClearThenCopyAsMarkdown();
 };

 /* Dynamically load an external script, pinned to its integrity hash, and resolve once it has
    finished executing. A file that does not match the hash fires onerror and never runs.     */
 const loadScriptClutterClearThenCopyAsMarkdown = (url, integrity) => {
  return new Promise((resolve, reject) => {
   var s = document.createElement("script");
   s.integrity = integrity;
   s.crossOrigin = "anonymous";
   s.src = url;
   s.onload = () => resolve(true);
   s.onerror = () => reject(new Error("failed to load " + url));
   document.head.appendChild(s);
  });
 };

 /* Resolve a single relative url string against the base page url. */
 const absolutizeUrlClutterClearThenCopyAsMarkdown = (raw, baseUrl) => {
  if (!raw) { return raw; }
  if (raw.charAt(0) === "#") { return raw; }
  if (/^(javascript:|mailto:|tel:|data:)/i.test(raw)) { return raw; }
  try {
   return new URL(raw, baseUrl).href;
  } catch (e) {
   return raw;
  }
 };

 /* A copy of the subtree with every hidden element gone and relative urls made absolute. The mark
    is copied with the element, so dropping a marked node drops its children with it.          */
 const prepareCloneClutterClearThenCopyAsMarkdown = (rootEl, baseUrl) => {
  var clone = rootEl.cloneNode(true);
  var hidden = clone.querySelectorAll("[" + markAttrClutterClearThenCopyAsMarkdown + "]");
  for (var h = 0; h < hidden.length; h++) {
   if (hidden[h].parentNode) { hidden[h].parentNode.removeChild(hidden[h]); }
  }
  if (!resolveRelativeLinksClutterClearThenCopyAsMarkdown) { return clone; }
  var anchors = clone.querySelectorAll("a[href]");
  for (var i = 0; i < anchors.length; i++) {
   anchors[i].setAttribute("href", absolutizeUrlClutterClearThenCopyAsMarkdown(anchors[i].getAttribute("href"), baseUrl));
  }
  var imgs = clone.querySelectorAll("img[src]");
  for (var j = 0; j < imgs.length; j++) {
   imgs[j].setAttribute("src", absolutizeUrlClutterClearThenCopyAsMarkdown(imgs[j].getAttribute("src"), baseUrl));
  }
  return clone;
 };

 /* Normalize subtree so the gfm table rule can see clean inline cells and tidy whitespace. */
 const normalizeForMarkdownClutterClearThenCopyAsMarkdown = (rootEl) => {
  /* strip colgroup and col so turndown gfm tables do not get confused by them */
  var colgroups = rootEl.querySelectorAll("colgroup, col");
  for (var i = 0; i < colgroups.length; i++) {
   colgroups[i].parentNode.removeChild(colgroups[i]);
  }
  /* unwrap block paragraphs inside table cells so the gfm rule sees inline text */
  var cellParas = rootEl.querySelectorAll("td > p, th > p");
  for (var j = 0; j < cellParas.length; j++) {
   var p = cellParas[j];
   var parent = p.parentNode;
   while (p.firstChild) { parent.insertBefore(p.firstChild, p); }
   parent.insertBefore(rootEl.ownerDocument.createTextNode(" "), p);
   parent.removeChild(p);
  }
  /* promote first row td cells to th so turndown gfm recognizes a heading row */
  var tables = rootEl.querySelectorAll("table");
  for (var t = 0; t < tables.length; t++) {
   var firstRow = tables[t].querySelector("tr");
   if (!firstRow) { continue; }
   if (firstRow.querySelector("th")) { continue; }
   var tds = firstRow.querySelectorAll(":scope > td");
   for (var k = 0; k < tds.length; k++) {
    var td = tds[k];
    var th = rootEl.ownerDocument.createElement("th");
    for (var a = 0; a < td.attributes.length; a++) {
     th.setAttribute(td.attributes[a].name, td.attributes[a].value);
    }
    while (td.firstChild) { th.appendChild(td.firstChild); }
    td.parentNode.replaceChild(th, td);
   }
  }
  /* replace non breaking spaces with regular spaces to avoid clipboard mojibake */
  var walker = rootEl.ownerDocument.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
  var n;
  while ((n = walker.nextNode())) {
   if (n.nodeValue && n.nodeValue.indexOf("\u00A0") !== -1) {
    n.nodeValue = n.nodeValue.replace(/\u00A0/g, " ");
   }
  }
  return rootEl;
 };

 /* Convert an HTML element subtree into GitHub flavored markdown using turndown. */
 const convertHtmlToMdClutterClearThenCopyAsMarkdown = (el) => {
  var td = new window.TurndownService({
   headingStyle: "atx",
   codeBlockStyle: "fenced",
   bulletListMarker: "-",
   emDelimiter: "*",
   linkStyle: "inlined"
  });
  if (window.turndownPluginGfm && window.turndownPluginGfm.gfm) {
   td.use(window.turndownPluginGfm.gfm);
  }
  return td.turndown(el);
 };

 /* Legacy clipboard copy using a hidden textarea and execCommand for fallback compatibility. */
 const fallbackCopyClutterClearThenCopyAsMarkdown = (text) => {
  var ta = document.createElement("textarea");
  ta.value = text;
  styleClutterClearThenCopyAsMarkdown(ta, { position: "fixed", top: "-1000px", left: "-1000px" });
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  var ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
  return ok;
 };

 /* Copy a string to the system clipboard using the async api with a textarea fallback. */
 const copyToClipboardClutterClearThenCopyAsMarkdown = (text, onDone) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
   navigator.clipboard.writeText(text)
    .then(() => onDone(true))
    .catch(() => onDone(fallbackCopyClutterClearThenCopyAsMarkdown(text)));
   return;
  }
  onDone(fallbackCopyClutterClearThenCopyAsMarkdown(text));
 };

 /* Ready to Copy: the picking is over, so what is left of the page becomes Markdown. */
 const copyMarkdownClutterClearThenCopyAsMarkdown = () => {
  if (copyingClutterClearThenCopyAsMarkdown) { return; }
  copyingClutterClearThenCopyAsMarkdown = true;
  copyButtonClutterClearThenCopyAsMarkdown.disabled = true;
  /* the page takes its own clicks again, and nothing is outlined while the copy runs */
  styleClutterClearThenCopyAsMarkdown(glassClutterClearThenCopyAsMarkdown, { "pointer-events": "none", cursor: "default" });
  targetClutterClearThenCopyAsMarkdown = null;
  widerClutterClearThenCopyAsMarkdown = [];
  drawBoxClutterClearThenCopyAsMarkdown();
  reportClutterClearThenCopyAsMarkdown("Converting what is left...");
  loadScriptClutterClearThenCopyAsMarkdown(turndownCdnClutterClearThenCopyAsMarkdown, turndownSriClutterClearThenCopyAsMarkdown)
   .then(() => loadScriptClutterClearThenCopyAsMarkdown(gfmPluginCdnClutterClearThenCopyAsMarkdown, gfmPluginSriClutterClearThenCopyAsMarkdown))
   .then(() => {
    var rootEl = document.querySelector(rootSelectorClutterClearThenCopyAsMarkdown) || document.body;
    var prepared = prepareCloneClutterClearThenCopyAsMarkdown(rootEl, document.baseURI || location.href);
    normalizeForMarkdownClutterClearThenCopyAsMarkdown(prepared);
    var md = convertHtmlToMdClutterClearThenCopyAsMarkdown(prepared);
    copyToClipboardClutterClearThenCopyAsMarkdown(md, function(ok) {
     /* the result stays reachable when the clipboard is blocked */
     window[resultKeyClutterClearThenCopyAsMarkdown] = md;
     reportClutterClearThenCopyAsMarkdown(ok
      ? ("Copied " + md.length + " characters as Markdown")
      : "Clipboard copy failed. The Markdown is on this bookmarklet's window key");
     copyingClutterClearThenCopyAsMarkdown = false;
     copyButtonClutterClearThenCopyAsMarkdown.disabled = false;
    });
   })
   .catch((err) => {
    console.error("ClutterClearThenCopyAsMarkdown failed:", err);
    reportClutterClearThenCopyAsMarkdown("Could not convert the page: " + (err && err.message ? err.message : err));
    copyingClutterClearThenCopyAsMarkdown = false;
    copyButtonClutterClearThenCopyAsMarkdown.disabled = false;
   });
 };

 /* Mouse wheel: scroll the inner box under the pointer when there is one, else the page. */
 const onWheelClutterClearThenCopyAsMarkdown = (e) => {
  let unit = e.deltaMode == 1 ? 16 : (e.deltaMode == 2 ? window.innerHeight : 1);
  let dx = e.deltaX * unit, dy = e.deltaY * unit;
  let el = pickAtClutterClearThenCopyAsMarkdown(e.clientX, e.clientY);
  for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement || (el.getRootNode && el.getRootNode().host) || null) {
   let cs = getComputedStyle(el);
   if (!/(auto|scroll|overlay)/.test(cs.overflowY) || el.scrollHeight <= el.clientHeight + 1) { continue; }
   if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) {
    el.scrollBy(dx, dy);
    e.preventDefault();
    return;
   }
  }
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyClutterClearThenCopyAsMarkdown = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateClutterClearThenCopyAsMarkdown.exit();
  } else if ((k == "z" || k == "Z") && (e.ctrlKey || e.metaKey) && !e.altKey) {
   undoClutterClearThenCopyAsMarkdown();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "u" || k == "U" || k == "Backspace") {
   undoClutterClearThenCopyAsMarkdown();
  } else if (k == "ArrowUp" || k == "w" || k == "W") {
   widerClutterClearThenCopyAsMarkdownStep();
  } else if (k == "ArrowDown" || k == "n" || k == "N") {
   narrowerClutterClearThenCopyAsMarkdownStep();
  } else if (k == "Enter" || k == " ") {
   hideTargetClutterClearThenCopyAsMarkdown();
  } else if (k == "f" || k == "F") {
   hideFixedClutterClearThenCopyAsMarkdown();
  } else if (k == "s" || k == "S") {
   unlockClutterClearThenCopyAsMarkdown();
  } else if (k == "c" || k == "C") {
   copyMarkdownClutterClearThenCopyAsMarkdown();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };
 const onScrollClutterClearThenCopyAsMarkdown = () => {
  if (widerClutterClearThenCopyAsMarkdown.length) { drawBoxClutterClearThenCopyAsMarkdown(); } else { repickClutterClearThenCopyAsMarkdown(); }
 };

 /* One panel button. */
 const makeButtonClutterClearThenCopyAsMarkdown = (label, run) => {
  let b = makeClutterClearThenCopyAsMarkdown("button", {
   font: fontClutterClearThenCopyAsMarkdown, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* Glass over the page to catch the mouse, the outline, its label, and the help panel. */
 const buildClutterClearThenCopyAsMarkdown = () => {
  hostClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostClutterClearThenCopyAsMarkdown.id = hostIDClutterClearThenCopyAsMarkdown;
  let root = hostClutterClearThenCopyAsMarkdown.attachShadow({ mode: "open" });
  glassClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", {
   position: "fixed", top: "0", right: "0", bottom: "0", left: "0", cursor: "crosshair", background: "transparent", "pointer-events": "auto"
  });
  boxClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", {
   position: "fixed", display: "none", "pointer-events": "none", "box-sizing": "border-box",
   border: "2px solid #e5484d", background: "rgba(229,72,77,.18)", "border-radius": "2px"
  });
  labelClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", {
   position: "fixed", display: "none", "pointer-events": "none", font: fontClutterClearThenCopyAsMarkdown, color: "#fff",
   background: "#e5484d", padding: "2px 6px", "border-radius": "4px", "white-space": "nowrap", "max-width": "60vw",
   overflow: "hidden", "text-overflow": "ellipsis"
  });
  let panel = makeClutterClearThenCopyAsMarkdown("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontClutterClearThenCopyAsMarkdown, color: "#f6f8fa",
   background: "#161b22", border: "1px solid #30363d", "border-radius": "8px", padding: "8px 10px",
   "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto", cursor: "default", "user-select": "none", "text-align": "left",
   "overflow-wrap": "anywhere"
  });
  panel.appendChild(makeClutterClearThenCopyAsMarkdown("div", { "font-weight": "600", "margin-bottom": "4px" }, "Clutter - Clear Then Copy As Markdown"));
  panel.appendChild(makeClutterClearThenCopyAsMarkdown("div", {}, "Click: hide \u00b7 \u2191/\u2193: bigger/smaller \u00b7 U: undo"));
  panel.appendChild(makeClutterClearThenCopyAsMarkdown("div", {}, "F: hide fixed bars \u00b7 S: unlock scroll \u00b7 C: copy \u00b7 Esc: close"));
  countClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", { "margin-top": "4px", "font-weight": "600" }, "Hidden: 0");
  statusClutterClearThenCopyAsMarkdown = makeClutterClearThenCopyAsMarkdown("div", { opacity: ".8", "min-height": "17px" }, "Hide what you do not want, then Ready to Copy");
  statusClutterClearThenCopyAsMarkdown.setAttribute("role", "status");
  countClutterClearThenCopyAsMarkdown.setAttribute(partAttrClutterClearThenCopyAsMarkdown, "count");
  statusClutterClearThenCopyAsMarkdown.setAttribute(partAttrClutterClearThenCopyAsMarkdown, "status");
  copyButtonClutterClearThenCopyAsMarkdown = makeButtonClutterClearThenCopyAsMarkdown("Ready to Copy", copyMarkdownClutterClearThenCopyAsMarkdown);
  copyButtonClutterClearThenCopyAsMarkdown.setAttribute(partAttrClutterClearThenCopyAsMarkdown, "copy");
  panel.appendChild(countClutterClearThenCopyAsMarkdown);
  panel.appendChild(statusClutterClearThenCopyAsMarkdown);
  panel.appendChild(makeButtonClutterClearThenCopyAsMarkdown("Undo", undoClutterClearThenCopyAsMarkdown));
  panel.appendChild(makeButtonClutterClearThenCopyAsMarkdown("Hide fixed", hideFixedClutterClearThenCopyAsMarkdown));
  panel.appendChild(makeButtonClutterClearThenCopyAsMarkdown("Unlock scroll", unlockClutterClearThenCopyAsMarkdown));
  panel.appendChild(copyButtonClutterClearThenCopyAsMarkdown);
  root.appendChild(glassClutterClearThenCopyAsMarkdown);
  root.appendChild(boxClutterClearThenCopyAsMarkdown);
  root.appendChild(labelClutterClearThenCopyAsMarkdown);
  root.appendChild(panel);

  /* the page never sees the clicks */
  ["mousedown", "mouseup", "pointerdown", "pointerup", "dblclick", "auxclick", "contextmenu"].forEach(function(type) {
   glassClutterClearThenCopyAsMarkdown.addEventListener(type, function(e) {
    e.preventDefault();
    e.stopPropagation();
   });
  });
  glassClutterClearThenCopyAsMarkdown.addEventListener("mousemove", function(e) {
   lastXClutterClearThenCopyAsMarkdown = e.clientX;
   lastYClutterClearThenCopyAsMarkdown = e.clientY;
   repickClutterClearThenCopyAsMarkdown();
  });
  glassClutterClearThenCopyAsMarkdown.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   lastXClutterClearThenCopyAsMarkdown = e.clientX;
   lastYClutterClearThenCopyAsMarkdown = e.clientY;
   if (!targetClutterClearThenCopyAsMarkdown) { repickClutterClearThenCopyAsMarkdown(); }
   hideTargetClutterClearThenCopyAsMarkdown();
  });
  glassClutterClearThenCopyAsMarkdown.addEventListener("wheel", onWheelClutterClearThenCopyAsMarkdown, { passive: false });
 };

 /* Turn off: the hidden elements stay hidden until the page reloads. */
 const exitClutterClearThenCopyAsMarkdown = () => {
  window.removeEventListener("keydown", onKeyClutterClearThenCopyAsMarkdown, true);
  window.removeEventListener("scroll", onScrollClutterClearThenCopyAsMarkdown, true);
  window.removeEventListener("resize", drawBoxClutterClearThenCopyAsMarkdown);
  if (hostClutterClearThenCopyAsMarkdown && hostClutterClearThenCopyAsMarkdown.parentNode) { hostClutterClearThenCopyAsMarkdown.parentNode.removeChild(hostClutterClearThenCopyAsMarkdown); }
  stateClutterClearThenCopyAsMarkdown.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function ClutterClearThenCopyAsMarkdown() {
  /* running already: the second click turns it off */
  if (stateClutterClearThenCopyAsMarkdown.exit) {
   stateClutterClearThenCopyAsMarkdown.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildClutterClearThenCopyAsMarkdown();
  document.documentElement.appendChild(hostClutterClearThenCopyAsMarkdown);
  window.addEventListener("keydown", onKeyClutterClearThenCopyAsMarkdown, true);
  window.addEventListener("scroll", onScrollClutterClearThenCopyAsMarkdown, true);
  window.addEventListener("resize", drawBoxClutterClearThenCopyAsMarkdown);
  stateClutterClearThenCopyAsMarkdown.exit = exitClutterClearThenCopyAsMarkdown;
  reportClutterClearThenCopyAsMarkdown("");
  console.log("Bookmarklet running:");
 }
 ClutterClearThenCopyAsMarkdown();
})();
