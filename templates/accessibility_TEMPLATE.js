javascript:(function(){
/*
 ACCESSIBILITY TEMPLATE:
  Save a copy as JSFormatted/accessibility_<Focus>_<WhatItDoes>.js, then replace
  every TheFocusWhatItDoes with the file's Focus and WhatItDoes run together, as
  HeadingsShowOutline for accessibility_Headings_ShowOutline.js. The code runs in
  the page's own global scope, and a name with that suffix cannot meet one of the
  page's own.
  Block comments only, a semicolon after every statement, and no percent sign
  anywhere: the browser joins the file onto one line, and the address field
  decodes it.
  An accessibility bookmarklet reads the page and says what it found. It never
  repairs the page: a reader who cannot tell a fixed page from a broken one
  cannot report the fault. Mark what is wrong, count it, and leave it.
*/

 /* ---- settings: the one place a reader edits ---- */
 var checkTheFocusWhatItDoes = "h1,h2,h3,h4,h5,h6"; /* the elements to read, comma separated */
 var shownOnlyTheFocusWhatItDoes = true;            /* true: skip anything with no size on the page */
 var labelsTheFocusWhatItDoes = true;               /* true: draw a label beside each element read */

 /* ---- names this bookmarklet adds to the page ---- */
 var stateKeyTheFocusWhatItDoes = "--__-unlikely_-_name-__--TheFocusWhatItDoes";
 var badgeIdTheFocusWhatItDoes = "badge--__-unlikely_-_name-__--TheFocusWhatItDoes";
 var markClassTheFocusWhatItDoes = "mark--__-unlikely_-_name-__--TheFocusWhatItDoes";
 var fontTheFocusWhatItDoes = "13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

 /* What a finding is drawn in. Never colour alone: a reader who sees no difference between
    these two needs the label to say which it is. */
 var okColorTheFocusWhatItDoes = "#1a7f37";    /* passes */
 var faultColorTheFocusWhatItDoes = "#cf222e"; /* fails */

 /************************************* SUPPORT FUNCTIONS *************************************/

 /* Style through the CSSOM, which a strict content security policy still allows. */
 const styleTheFocusWhatItDoes = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeTheFocusWhatItDoes = (tag, css, text) => {
  let el = document.createElement(tag);
  styleTheFocusWhatItDoes(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* The elements to read: the document first, then open shadow roots and frames from the same
    site. A frame from another site is out of reach, so it is counted rather than read, and the
    badge can say that part of the page was not checked. Saying so matters more here than
    elsewhere: a review that quietly skipped a third of the page reads as a clean review. */
 const findTheFocusWhatItDoes = (root, found) => {
  found = found || { elements: [], farFrames: 0 };
  root.querySelectorAll(checkTheFocusWhatItDoes).forEach(function(el) {
   if (!shownOnlyTheFocusWhatItDoes || el.getClientRects().length > 0) { found.elements.push(el); }
  });
  root.querySelectorAll("*").forEach(function(el) {
   if (el.shadowRoot) { findTheFocusWhatItDoes(el.shadowRoot, found); }
  });
  root.querySelectorAll("iframe, frame").forEach(function(frame) {
   let inner = null;
   try { inner = frame.contentDocument; } catch (err) { inner = null; }
   if (inner) { findTheFocusWhatItDoes(inner, found); } else { found.farFrames++; }
  });
  return found;
 };

 /* The name a reader of the page hears for an element, which is what most checks here are
    about. The attributes first, then the element's own words. */
 const nameTheFocusWhatItDoes = (el) => {
  let label = el.getAttribute("aria-label");
  if (label && label.trim()) { return label.trim(); }
  let names = el.getAttribute("aria-labelledby");
  if (names) {
   let said = names.split(/\s+/).map(function(id) {
    let by = el.ownerDocument.getElementById(id);
    return by ? (by.textContent || "").trim() : "";
   }).filter(Boolean).join(" ");
   if (said) { return said; }
  }
  if (el.hasAttribute("alt")) { return el.getAttribute("alt").trim(); }
  return (el.textContent || "").trim();
 };

 /* An outline on the element itself, and its own outline put back by Off. */
 const outlineTheFocusWhatItDoes = (state, el, color) => {
  let was = el.style.getPropertyValue("outline");
  let wasPriority = el.style.getPropertyPriority("outline");
  let wasOffset = el.style.getPropertyValue("outline-offset");
  state.undo.push(function() {
   if (was) { el.style.setProperty("outline", was, wasPriority); } else { el.style.removeProperty("outline"); }
   if (wasOffset) { el.style.setProperty("outline-offset", wasOffset); } else { el.style.removeProperty("outline-offset"); }
  });
  styleTheFocusWhatItDoes(el, { outline: "2px solid " + color, "outline-offset": "1px" });
 };

 /* A label beside an element, saying in words what the outline says in colour. */
 const labelTheFocusWhatItDoes = (state, el, text, color) => {
  if (!labelsTheFocusWhatItDoes) { return; }
  let box = el.getBoundingClientRect();
  let tag = makeTheFocusWhatItDoes("span", {
   position: "absolute", "z-index": "2147483646", padding: "1px 5px", background: color,
   color: "#ffffff", font: fontTheFocusWhatItDoes, "border-radius": "3px",
   "white-space": "nowrap", "pointer-events": "none",
   top: (box.top + (el.ownerDocument.defaultView.scrollY || 0)) + "px",
   left: (box.left + (el.ownerDocument.defaultView.scrollX || 0)) + "px"
  }, text);
  tag.className = markClassTheFocusWhatItDoes;
  (el.ownerDocument.body || el.ownerDocument.documentElement).appendChild(tag);
  state.undo.push(function() { if (tag.parentNode) { tag.parentNode.removeChild(tag); } });
 };

 /* A listener that Off takes away again. */
 const listenTheFocusWhatItDoes = (state, target, type, fn, options) => {
  target.addEventListener(type, fn, options);
  state.undo.push(function() { target.removeEventListener(type, fn, options); });
 };

 /* Off, and a second run: undo every change, newest first, then take the badge away. */
 const stopTheFocusWhatItDoes = () => {
  let state = window[stateKeyTheFocusWhatItDoes];
  if (!state) { return; }
  delete window[stateKeyTheFocusWhatItDoes];
  state.undo.slice().reverse().forEach(function(undo) {
   try { undo(); } catch (err) { /* an element the page took away has nothing to put back */ }
  });
  if (state.badge && state.badge.parentNode) { state.badge.parentNode.removeChild(state.badge); }
 };

 /* A small fixed badge: what was checked, what failed, and an Off button. */
 const badgeTheFocusWhatItDoes = (text) => {
  let badge = makeTheFocusWhatItDoes("div", {
   position: "fixed", right: "12px", bottom: "12px", "z-index": "2147483647", "max-width": "320px",
   padding: "8px 10px", background: "#1f2328", color: "#ffffff", font: fontTheFocusWhatItDoes,
   "border-radius": "6px", "box-shadow": "0 2px 8px rgba(0,0,0,.35)", "text-align": "left"
  });
  badge.id = badgeIdTheFocusWhatItDoes;
  badge.setAttribute("role", "status");
  let said = makeTheFocusWhatItDoes("span", { display: "block" }, text);
  let off = makeTheFocusWhatItDoes("button", {
   "margin-top": "6px", padding: "2px 10px", font: fontTheFocusWhatItDoes, color: "#1f2328",
   background: "#ffffff", border: "0", "border-radius": "4px", cursor: "pointer"
  }, "Off");
  off.type = "button";
  off.addEventListener("click", stopTheFocusWhatItDoes);
  badge.appendChild(said);
  badge.appendChild(off);
  (document.body || document.documentElement).appendChild(badge);
  return { badge: badge, said: said };
 };

 /*************************************** MAIN FUNCTION ***************************************/
 function mainTheFocusWhatItDoes() {
  if (window[stateKeyTheFocusWhatItDoes]) {
   stopTheFocusWhatItDoes(); /* a second run turns it off */
   return;
  }
  let state = window[stateKeyTheFocusWhatItDoes] = { undo: [], badge: null };
  let found = findTheFocusWhatItDoes(document);
  let shown = badgeTheFocusWhatItDoes("reading " + found.elements.length + " element(s)");
  state.badge = shown.badge;
  let faults = 0;

  /* The check goes here, one element at a time. This one stands in for it: an element with no
     name a reader could hear is the fault, and everything else passes. Replace the test, the
     words and the label, and leave the shape - outline, label, count, then say the total. */
  found.elements.forEach(function(el) {
   let name = nameTheFocusWhatItDoes(el);
   let fault = !name;
   if (fault) { faults++; }
   let color = fault ? faultColorTheFocusWhatItDoes : okColorTheFocusWhatItDoes;
   outlineTheFocusWhatItDoes(state, el, color);
   labelTheFocusWhatItDoes(state, el, fault ? "no name" : el.tagName.toLowerCase(), color);
  });

  let says = found.elements.length + " read, " + faults + " to look at";
  if (found.elements.length === 0) {
   says = "nothing here matches " + checkTheFocusWhatItDoes;
  }
  if (found.farFrames > 0) {
   says += ". " + found.farFrames + " frame(s) from another site were not checked";
  }
  shown.said.textContent = says;
 }

 mainTheFocusWhatItDoes();
})();
