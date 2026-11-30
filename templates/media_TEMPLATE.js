javascript:(function(){
/*
 MEDIA TEMPLATE:
  Save a copy as JSFormatted/media_<Focus>_<WhatItDoes>.js, then replace every
  TheFocusWhatItDoes with the file's Focus and WhatItDoes run together, as
  VideoPlaybackSpeed for media_Video_PlaybackSpeed.js. The code runs in the
  page's own global scope, and a name with that suffix cannot meet one of the
  page's own.
  Block comments only, a semicolon after every statement, and no percent sign
  anywhere: the browser joins the file onto one line, and the address field
  decodes it.
*/

 /* ---- settings: the one place a reader edits ---- */
 var mediaTagsTheFocusWhatItDoes = "video,audio,img"; /* the elements to look for, comma separated */
 var shownOnlyTheFocusWhatItDoes = true;               /* true: skip media with no size on the page */

 /* ---- names this bookmarklet adds to the page ---- */
 var stateKeyTheFocusWhatItDoes = "--__-unlikely_-_name-__--TheFocusWhatItDoes";
 var badgeIdTheFocusWhatItDoes = "badge--__-unlikely_-_name-__--TheFocusWhatItDoes";
 var fontTheFocusWhatItDoes = "13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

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

 /* The page's media: the document first, then open shadow roots and frames from the same site.
    A frame from another site is out of reach, so it is counted rather than read, and the badge
    can say why nothing was found in it. */
 const findMediaTheFocusWhatItDoes = (root, found) => {
  found = found || { media: [], farFrames: 0 };
  root.querySelectorAll(mediaTagsTheFocusWhatItDoes).forEach(function(el) {
   if (!shownOnlyTheFocusWhatItDoes || el.getClientRects().length > 0) { found.media.push(el); }
  });
  root.querySelectorAll("*").forEach(function(el) {
   if (el.shadowRoot) { findMediaTheFocusWhatItDoes(el.shadowRoot, found); }
  });
  root.querySelectorAll("iframe, frame").forEach(function(frame) {
   let inner = null;
   try { inner = frame.contentDocument; } catch (err) { inner = null; }
   if (inner) { findMediaTheFocusWhatItDoes(inner, found); } else { found.farFrames++; }
  });
  return found;
 };

 /* The one with the most area on screen, for a bookmarklet that acts on a single video. */
 const largestTheFocusWhatItDoes = (list) => {
  let best = null, bestArea = -1;
  list.forEach(function(el) {
   let r = el.getBoundingClientRect(), area = r.width * r.height;
   if (area > bestArea) { best = el; bestArea = area; }
  });
  return best;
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

 /* A small fixed badge: what the bookmarklet is doing, and an Off button. */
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
  let found = findMediaTheFocusWhatItDoes(document);
  let shown = badgeTheFocusWhatItDoes(found.media.length + " media element(s) found");
  state.badge = shown.badge;
  if (found.media.length === 0 && found.farFrames > 0) {
   shown.said.textContent = "Nothing found here. A player in a frame from another site is out of reach.";
  }
  /* The work goes here. For each change the page should get back, push what undoes it,
     state.undo.push(function() { ... }); and add listeners with listenTheFocusWhatItDoes. */
 }

 mainTheFocusWhatItDoes();
})();