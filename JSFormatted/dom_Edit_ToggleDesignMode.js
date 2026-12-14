javascript:(function(){
 /* CONFIG VARIABLES */
 var cornerEditToggleDesignMode = "bottom left";  /* "top left", "top right", "bottom left" or "bottom right" - which corner the badge sits in */
 var spellcheckEditToggleDesignMode = "off";      /* "off" or "on" - whether the browser underlines misspellings while the page is editable */

 /* Declare global variables. */
 var hostEditToggleDesignMode, badgeEditToggleDesignMode, countEditToggleDesignMode,
     statusEditToggleDesignMode; /* added elements */

 /* Define global variables. */
 var hostIDEditToggleDesignMode = "editToggleDesignMode--__-unlikely_-_name-__--editToggleDesignMode";
 var stateKeyEditToggleDesignMode = "editToggleDesignModeState--__-unlikely_-_name-__--editToggleDesignModeState";
 var fontEditToggleDesignMode = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var marginEditToggleDesignMode = 12;
 /* How many edits are counted before the badge stops saying how many and says "many", so a reader
    holding a key down is not watching a number race.                                            */
 var mostEditToggleDesignMode = 999;

 /* What the page had before, so a second run puts every bit of it back. */
 var stateEditToggleDesignMode = window[stateKeyEditToggleDesignMode] || (window[stateKeyEditToggleDesignMode] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleEditToggleDesignMode = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeEditToggleDesignMode = (tag, css, text) => {
  let el = document.createElement(tag);
  styleEditToggleDesignMode(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Where the badge sits, read from the config value rather than from four separate settings. */
 const cornerCssEditToggleDesignMode = () => {
  let want = String(cornerEditToggleDesignMode).toLowerCase();
  let m = marginEditToggleDesignMode + "px";
  let css = {};
  css[want.indexOf("top") >= 0 ? "top" : "bottom"] = m;
  css[want.indexOf("right") >= 0 ? "right" : "left"] = m;
  return css;
 };

 /* Short name for an element, like p#intro.lead, for saying where the last edit landed. */
 const describeEditToggleDesignMode = (el) => {
  if (!el || el.nodeType != 1) { return "the page"; }
  let s = el.tagName.toLowerCase();
  if (el.id) { s += "#" + el.id; }
  let cls = typeof el.className == "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
  if (cls.length) { s += "." + cls.join("."); }
  return s.length > 44 ? s.slice(0, 43) + "\u2026" : s;
 };

 /* Whether a node is one of this bookmarklet's own elements. The badge is in a shadow root, so a
    selector on the document never reaches it, but an event from the badge does.                */
 const mineEditToggleDesignMode = (node) => {
  let el = node && node.nodeType == 1 ? node : (node ? node.parentElement : null);
  return !!(el && el.closest && el.closest("#" + hostIDEditToggleDesignMode));
 };

 /* The count and the last thing edited, in the badge. */
 const reportEditToggleDesignMode = (message) => {
  if (!countEditToggleDesignMode) { return; }
  let n = stateEditToggleDesignMode.edits || 0;
  countEditToggleDesignMode.textContent = "Edits: " + (n > mostEditToggleDesignMode ? "many" : n);
  if (message != null && statusEditToggleDesignMode) { statusEditToggleDesignMode.textContent = message; }
 };

 /* Where the edit landed. The input event of an editable document is aimed at the editing host,
    which is the body, so the caret says more than the event does: the element the selection sits
    in is the paragraph or the heading a reader actually typed into.                             */
 const editedAtEditToggleDesignMode = (e) => {
  let sel = window.getSelection ? window.getSelection() : null;
  let node = sel ? sel.anchorNode : null;
  let at = node ? (node.nodeType == 1 ? node : node.parentElement) : null;
  if (at && !mineEditToggleDesignMode(at) && at !== document.body && at !== document.documentElement) { return at; }
  return e.target && e.target.nodeType == 1 ? e.target : null;
 };

 /* Every keystroke the page takes while it is editable comes through here, which is what lets the
    badge say the page really is taking them rather than only that it was switched on.          */
 const onInputEditToggleDesignMode = (e) => {
  if (mineEditToggleDesignMode(e.target)) { return; }
  stateEditToggleDesignMode.edits = (stateEditToggleDesignMode.edits || 0) + 1;
  reportEditToggleDesignMode("Edited " + describeEditToggleDesignMode(editedAtEditToggleDesignMode(e)));
 };

 /* Escape is the only key this one takes, which matters more here than anywhere else: every other
    key is a character a reader is typing into the page.                                        */
 const onKeyEditToggleDesignMode = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateEditToggleDesignMode.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* One badge button. The badge's own box takes no pointer events, so each button asks for them
    back: the badge is the only part of it a reader clicks.                                     */
 const makeButtonEditToggleDesignMode = (label, run) => {
  let b = makeEditToggleDesignMode("button", {
   font: fontEditToggleDesignMode, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* The badge, in a shadow root so the page's own rules never reach it, and marked uneditable so
    an editable document does not hand a reader the badge's own words to retype.                */
 const buildEditToggleDesignMode = () => {
  hostEditToggleDesignMode = makeEditToggleDesignMode("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostEditToggleDesignMode.id = hostIDEditToggleDesignMode;
  hostEditToggleDesignMode.setAttribute("contenteditable", "false");
  let root = hostEditToggleDesignMode.attachShadow({ mode: "open" });
  let css = cornerCssEditToggleDesignMode();
  css.position = "fixed";
  css["max-width"] = "300px";
  css.font = fontEditToggleDesignMode;
  css.color = "#f6f8fa";
  css.background = "#161b22";
  css.border = "1px solid #30363d";
  css["border-radius"] = "8px";
  css.padding = "8px 10px";
  css["box-shadow"] = "0 4px 16px rgba(0,0,0,.4)";
  /* The page keeps every click the badge is not using. The badge is 322px wide and the page under
     it is editable, so a corner clear of the text is not on offer at a phone width, and a seat
     that covers a link would otherwise take the click a reader aimed at it. Its words are not
     text a reader selects anyway, so "none" costs the badge nothing.                           */
  css["pointer-events"] = "none";
  css.cursor = "default";
  css["user-select"] = "none";
  css["text-align"] = "left";
  badgeEditToggleDesignMode = makeEditToggleDesignMode("div", css);
  badgeEditToggleDesignMode.appendChild(makeEditToggleDesignMode("div", { "font-weight": "600", "margin-bottom": "4px" }, "Edit - Toggle Design Mode"));
  badgeEditToggleDesignMode.appendChild(makeEditToggleDesignMode("div", {},
   "The page is editable: click any text and type. Esc, or a second run, gives it back"));
  countEditToggleDesignMode = makeEditToggleDesignMode("div", { "margin-top": "4px", "font-weight": "600" }, "Edits: 0");
  statusEditToggleDesignMode = makeEditToggleDesignMode("div", { "margin-top": "2px", "min-height": "17px", opacity: ".8" }, "Nothing edited yet");
  badgeEditToggleDesignMode.appendChild(countEditToggleDesignMode);
  badgeEditToggleDesignMode.appendChild(statusEditToggleDesignMode);
  badgeEditToggleDesignMode.appendChild(makeButtonEditToggleDesignMode("Done", function() { stateEditToggleDesignMode.exit(); }));
  root.appendChild(badgeEditToggleDesignMode);
 };

 /* Turn off: design mode and the spellcheck setting go back to what the page had, and the text a
    reader typed stays, because taking that back out would be the one thing nobody asked for.   */
 const exitEditToggleDesignMode = () => {
  window.removeEventListener("keydown", onKeyEditToggleDesignMode, true);
  document.removeEventListener("input", onInputEditToggleDesignMode, true);
  try { document.designMode = stateEditToggleDesignMode.was || "off"; } catch (err) { }
  if (document.body && stateEditToggleDesignMode.spell != null) {
   if (stateEditToggleDesignMode.spell === "") { document.body.removeAttribute("spellcheck"); }
   else { document.body.setAttribute("spellcheck", stateEditToggleDesignMode.spell); }
  }
  if (hostEditToggleDesignMode && hostEditToggleDesignMode.parentNode) { hostEditToggleDesignMode.parentNode.removeChild(hostEditToggleDesignMode); }
  hostEditToggleDesignMode = null;
  badgeEditToggleDesignMode = null;
  countEditToggleDesignMode = null;
  statusEditToggleDesignMode = null;
  stateEditToggleDesignMode.was = null;
  stateEditToggleDesignMode.spell = null;
  stateEditToggleDesignMode.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function EditToggleDesignMode() {
  /* running already: the second click gives the page back */
  if (stateEditToggleDesignMode.exit) {
   stateEditToggleDesignMode.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  stateEditToggleDesignMode.was = document.designMode == "on" ? "on" : "off";
  stateEditToggleDesignMode.edits = 0;
  try { document.designMode = "on"; } catch (err) { }
  if (document.designMode != "on") {
   console.log("Bookmarklet did not run:");
   stateEditToggleDesignMode.was = null;
   return;
  }
  stateEditToggleDesignMode.spell = document.body.hasAttribute("spellcheck") ? document.body.getAttribute("spellcheck") : "";
  document.body.setAttribute("spellcheck", String(spellcheckEditToggleDesignMode).toLowerCase() == "on" ? "true" : "false");
  buildEditToggleDesignMode();
  document.documentElement.appendChild(hostEditToggleDesignMode);
  document.addEventListener("input", onInputEditToggleDesignMode, true);
  window.addEventListener("keydown", onKeyEditToggleDesignMode, true);
  stateEditToggleDesignMode.exit = exitEditToggleDesignMode;
  reportEditToggleDesignMode(null);
  console.log("Bookmarklet running:");
 }
 EditToggleDesignMode();
})();
