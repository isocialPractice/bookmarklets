javascript:(function(){
 /* CONFIG VARIABLES */
 var scopeFormSaveFormDraft = "";  /* a CSS selector to read the fields inside, such as "#checkout"; empty reads every field on the page */

 /* Declare global variables. */
 var hostFormSaveFormDraft, panelFormSaveFormDraft,
     statusFormSaveFormDraft; /* added elements */

 /* Define global variables. */
 var hostIDFormSaveFormDraft = "formSaveFormDraft--__-unlikely_-_name-__--formSaveFormDraft";
 var stateKeyFormSaveFormDraft = "formSaveFormDraftState--__-unlikely_-_name-__--formSaveFormDraftState";
 var fontFormSaveFormDraft = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How many days a saved draft is offered for. A run that finds one older than this saves over it
    rather than restoring it: a draft from last month is more likely to be forgotten work than work
    somebody is in the middle of.                                                                */
 var daysFormSaveFormDraft = 30;
 /* The one key this bookmarklet writes, named for itself and for the page it holds a draft of, so
    a reader with a draft of two forms on one site keeps both. The host is already the key's scope:
    localStorage belongs to one origin, so the path and its query say which page inside it.      */
 var storeKeyFormSaveFormDraft = "formSaveFormDraft--__-unlikely_-_name-__--formSaveFormDraft:"
  + location.pathname + location.search;
 /* The reasons a field is left out, in the order the panel names them. */
 var leftOutFormSaveFormDraft = ["password", "hidden", "payment", "one-time code", "file"];
 /* How far the panel sits from the edge of the window, and the corners it is offered in turn. The
    first is where it starts and where it goes back to the moment no field is behind it.        */
 var marginFormSaveFormDraft = 12;
 var cornersFormSaveFormDraft = [
  { right: true, top: true }, { right: true, bottom: true },
  { left: true, top: true }, { left: true, bottom: true }
 ];

 /* The panel's state outlives an exit, so the next run of this file finds the run before it and
    turns that one off rather than putting a second panel on the page. The draft itself is not in
    here: it is in the one localStorage key below, which is what a reader comes back to.      */
 var stateFormSaveFormDraft = window[stateKeyFormSaveFormDraft] || (window[stateKeyFormSaveFormDraft] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleFormSaveFormDraft = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeFormSaveFormDraft = (tag, css, text) => {
  let el = document.createElement(tag);
  styleFormSaveFormDraft(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Every field on the page, in the order the markup puts them, which is what makes the keys below
    the same on the next visit. The panel's own controls are in a shadow root, which a selector on
    the document never reaches, so nothing of this bookmarklet's own is ever read as a field.    */
 const fieldsFormSaveFormDraft = () => {
  let root = document;
  if (scopeFormSaveFormDraft) { root = document.querySelector(scopeFormSaveFormDraft) || document; }
  let all = root.querySelectorAll("input, select, textarea");
  let out = [];
  for (let i = 0; i < all.length; i++) {
   if (carriesFormSaveFormDraft(all[i])) { out.push(all[i]); }
  }
  return out;
 };

 /* Whether the element is a field a draft can hold at all. A button carries nothing a reader
    typed, so it is not a field that was left out either: it is not a field.                  */
 const carriesFormSaveFormDraft = (el) => {
  let tag = el.tagName.toLowerCase();
  if (tag == "select" || tag == "textarea") { return true; }
  if (tag != "input") { return false; }
  let type = String(el.type == null ? "text" : el.type).toLowerCase();
  return ["submit", "reset", "button", "image"].indexOf(type) < 0;
 };

 /* Why a field is left out of a draft, or an empty string for one that is saved. A draft is held
    where the site's own scripts can read it, so a password, a card number and a one-time code are
    counted and named rather than written down. A file input is left out because script cannot set
    one back, so saving it would promise a restore that never happens.                          */
 const leftOutOfFormSaveFormDraft = (el) => {
  let tag = el.tagName.toLowerCase();
  let type = tag == "input" ? String(el.type == null ? "text" : el.type).toLowerCase() : tag;
  /* The autofill spec lets a field name carry a scope in front of it, so a card number is written
     "cc-number" on one checkout page and "billing cc-number" on the next, and a code sent to a
     phone is "one-time-code" on one and "section-login one-time-code" on the next. The value is
     read as the words it is made of and the field name is the last of them, because a test on the
     whole string would write down the card number of every page that named a scope.           */
  let auto = String(el.getAttribute("autocomplete") == null ? "" : el.getAttribute("autocomplete"))
   .toLowerCase().trim().split(/\s+/);
  let named = auto[auto.length - 1];
  if (type == "password") { return "password"; }
  if (type == "hidden") { return "hidden"; }
  if (named.indexOf("cc-") == 0) { return "payment"; }
  if (named == "one-time-code") { return "one-time code"; }
  if (type == "file") { return "file"; }
  return "";
 };

 /* A name for each field that is the same on the next visit: its own id where it has one, then its
    name with the count of the fields before it sharing that name, which is what tells one radio of
    a group from the next, and its position where it has neither.                                */
 const namesFormSaveFormDraft = (list) => {
  let seen = {}, out = [];
  for (let i = 0; i < list.length; i++) {
   let el = list[i];
   if (el.id) {
    out.push("#" + el.id);
   } else if (el.name) {
    let named = String(el.name);
    seen[named] = (seen[named] || 0) + 1;
    out.push("[" + named + "]" + (seen[named] > 1 ? ":" + seen[named] : ""));
   } else {
    out.push("@" + i);
   }
  }
  return out;
 };

 /* What one field holds: a list of the options a multiple select has picked, the state of a box or
    a radio, or the text of everything else.                                                    */
 const valueOfFormSaveFormDraft = (el) => {
  let tag = el.tagName.toLowerCase();
  if (tag == "select" && el.multiple) {
   let picked = [];
   for (let i = 0; i < el.options.length; i++) {
    if (el.options[i].selected) { picked.push(String(el.options[i].value)); }
   }
   return { m: picked };
  }
  if (tag == "input") {
   let type = String(el.type == null ? "text" : el.type).toLowerCase();
   if (type == "checkbox" || type == "radio") { return { c: !!el.checked }; }
  }
  return { v: String(el.value == null ? "" : el.value) };
 };

 /* Put a saved value back, then say so the way a reader typing would. A page that watches its own
    fields - a character count, a button it enables - hears an input and a change event, so a
    restored draft reaches it rather than sitting in a field nothing has noticed.               */
 const putBackFormSaveFormDraft = (el, held) => {
  let tag = el.tagName.toLowerCase();
  if (held && held.m && tag == "select") {
   for (let i = 0; i < el.options.length; i++) {
    el.options[i].selected = held.m.indexOf(String(el.options[i].value)) >= 0;
   }
  } else if (held && typeof held.c == "boolean") {
   el.checked = held.c;
  } else if (held && typeof held.v == "string") {
   el.value = held.v;
  } else {
   return false;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
 };

 /* The draft this page holds, or null. JSON.parse reads data and never runs it, which is why the
    draft is written as JSON rather than as anything a page could be talked into executing.     */
 const draftFormSaveFormDraft = () => {
  let raw = null;
  try { raw = window.localStorage.getItem(storeKeyFormSaveFormDraft); } catch (e) { return null; }
  if (!raw) { return null; }
  let held = null;
  try { held = JSON.parse(raw); } catch (e) { return null; }
  if (!held || typeof held != "object" || !held.fields || typeof held.fields != "object") { return null; }
  return held;
 };

 /* How long ago the draft was saved, in words. */
 const agedFormSaveFormDraft = (held) => {
  let at = Number(held.at);
  if (!at || at > Date.now()) { return "just now"; }
  let minutes = Math.floor((Date.now() - at) / 60000);
  if (minutes < 1) { return "just now"; }
  if (minutes < 60) { return minutes + " minute(s) ago"; }
  let hours = Math.floor(minutes / 60);
  if (hours < 24) { return hours + " hour(s) ago"; }
  return Math.floor(hours / 24) + " day(s) ago";
 };

 const staleFormSaveFormDraft = (held) => {
  let at = Number(held.at);
  if (!at) { return false; }
  return (Date.now() - at) > daysFormSaveFormDraft * 86400000;
 };

 /* The fields left out, counted and named in a fixed order, so two runs of the same page report
    the same sentence.                                                                         */
 const sayLeftOutFormSaveFormDraft = (counted) => {
  let parts = [], total = 0;
  leftOutFormSaveFormDraft.forEach(function(why) {
   if (counted[why]) {
    total += counted[why];
    parts.push(counted[why] + " " + why);
   }
  });
  if (!total) { return ""; }
  return ", and left " + total + " out: " + parts.join(", ");
 };

 /* Write the page's fields down. */
 const saveFormSaveFormDraft = (over) => {
  let list = fieldsFormSaveFormDraft();
  let names = namesFormSaveFormDraft(list);
  let held = { at: Date.now(), page: location.pathname + location.search, fields: {} };
  let kept = 0, counted = {};
  for (let i = 0; i < list.length; i++) {
   let why = leftOutOfFormSaveFormDraft(list[i]);
   if (why) {
    counted[why] = (counted[why] || 0) + 1;
    continue;
   }
   held.fields[names[i]] = valueOfFormSaveFormDraft(list[i]);
   kept++;
  }
  if (!kept) {
   reportFormSaveFormDraft("No field on this page can be saved" + sayLeftOutFormSaveFormDraft(counted));
   return;
  }
  let ok = true;
  try { window.localStorage.setItem(storeKeyFormSaveFormDraft, JSON.stringify(held)); } catch (e) { ok = false; }
  if (!ok) {
   reportFormSaveFormDraft("Could not save: this page's storage refused the draft");
   return;
  }
  reportFormSaveFormDraft("Saved " + kept + " field(s) for this page"
   + sayLeftOutFormSaveFormDraft(counted) + (over ? ", over a draft " + over : ""));
 };

 /* Put the saved draft back into the fields it came from. The draft is left where it is, so a
    reader who restores into the wrong page can reload and restore again.                      */
 const restoreFormSaveFormDraft = () => {
  let held = draftFormSaveFormDraft();
  if (!held) {
   reportFormSaveFormDraft("No draft saved for this page yet - press S to save one");
   return;
  }
  let list = fieldsFormSaveFormDraft();
  let names = namesFormSaveFormDraft(list);
  let back = 0, gone = 0;
  Object.keys(held.fields).forEach(function(name) {
   let at = names.indexOf(name);
   if (at < 0) {
    gone++;
    return;
   }
   if (leftOutOfFormSaveFormDraft(list[at])) {
    gone++;
    return;
   }
   if (putBackFormSaveFormDraft(list[at], held.fields[name])) { back++; }
  });
  reportFormSaveFormDraft("Restored " + back + " field(s) from the draft saved "
   + agedFormSaveFormDraft(held)
   + (gone ? ", and " + gone + " field(s) are no longer on the page" : ""));
 };

 const forgetFormSaveFormDraft = () => {
  if (!draftFormSaveFormDraft()) {
   reportFormSaveFormDraft("There is no draft of this page to forget");
   return;
  }
  try { window.localStorage.removeItem(storeKeyFormSaveFormDraft); } catch (e) { }
  reportFormSaveFormDraft("The draft of this page is forgotten");
 };

 const reportFormSaveFormDraft = (message) => {
  if (!statusFormSaveFormDraft || message == null) { return; }
  statusFormSaveFormDraft.textContent = message;
  /* The line it has just written is a different length, so the panel is a different height, and
     the corner it was clear in may no longer be one.                                          */
  placeFormSaveFormDraft();
 };

 /* Seat the panel in one of the corners above, the sides it is not held by set to auto. */
 const seatFormSaveFormDraft = (corner) => {
  let gap = marginFormSaveFormDraft + "px";
  ["top", "right", "bottom", "left"].forEach(function(side) {
   panelFormSaveFormDraft.style.setProperty(side, corner[side] ? gap : "auto", "important");
  });
 };

 /* Every field's rectangle that is on the screen now. A field scrolled out of the window is not
    something the panel can be sitting on.                                                     */
 const runsFormSaveFormDraft = () => {
  let list = fieldsFormSaveFormDraft();
  let out = [];
  for (let i = 0; i < list.length; i++) {
   let box = list[i].getBoundingClientRect();
   if (box.width < 1 || box.height < 1) { continue; }
   if (box.bottom <= 0 || box.top >= window.innerHeight) { continue; }
   if (box.right <= 0 || box.left >= window.innerWidth) { continue; }
   out.push(box);
  }
  return out;
 };

 /* Put the panel where it is not on top of a field the reader is answering. Each corner is
    offered in turn and the first clear of every field on screen is taken. A form fills the
    middle of a page, so on a wide window a corner is usually clear and at a phone width often
    none is: with a field in the way of all four the panel stays where it is, since moving it
    would only put it on another one.                                                         */
 const placeFormSaveFormDraft = () => {
  if (!panelFormSaveFormDraft) { return; }
  let runs = runsFormSaveFormDraft();
  if (!runs.length) { return; }
  let box = panelFormSaveFormDraft.getBoundingClientRect();
  let gap = marginFormSaveFormDraft;
  for (let i = 0; i < cornersFormSaveFormDraft.length; i++) {
   let corner = cornersFormSaveFormDraft[i];
   let left = corner.left ? gap : window.innerWidth - gap - box.width;
   let top = corner.top ? gap : window.innerHeight - gap - box.height;
   let clear = true;
   runs.forEach(function(run) {
    if (left < run.right - 0.5 && left + box.width > run.left + 0.5
     && top < run.bottom - 0.5 && top + box.height > run.top + 0.5) { clear = false; }
   });
   if (clear) {
    seatFormSaveFormDraft(corner);
    return;
   }
  }
 };

 /* The fields stay where they are on the page and move on the screen, so a scroll or a resize is
    the other way one ends up under the panel. Capture, because a scroll never bubbles: a form in
    its own scrolling box is the case this reads.                                               */
 const onMoveFormSaveFormDraft = () => {
  placeFormSaveFormDraft();
 };

 /* Whether the keystroke belongs to a field the reader is typing in. This bookmarklet's keys are
    plain letters and its page is a form, so a reader answering a question presses S, R and X in
    the ordinary course of writing a sentence: the panel's own buttons are what those readers use,
    and the keys are for a page whose focus is nowhere in particular.                           */
 const typingFormSaveFormDraft = (node) => {
  let el = node && node.nodeType == 1 ? node : (node ? node.parentElement : null);
  if (!el) { return false; }
  if (el.isContentEditable) { return true; }
  let tag = el.tagName ? el.tagName.toLowerCase() : "";
  return tag == "input" || tag == "textarea" || tag == "select";
 };

 /* Keys work only while the bookmarklet is on. */
 const onKeyFormSaveFormDraft = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   stateFormSaveFormDraft.exit();
  } else if (typingFormSaveFormDraft(e.target)) {
   handled = false;
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "s" || k == "S") {
   saveFormSaveFormDraft("");
  } else if (k == "r" || k == "R") {
   restoreFormSaveFormDraft();
  } else if (k == "x" || k == "X") {
   forgetFormSaveFormDraft();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };

 /* One panel button. */
 const makeButtonFormSaveFormDraft = (label, run) => {
  let b = makeFormSaveFormDraft("button", {
   font: fontFormSaveFormDraft, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* The panel, in a shadow root so the page's own rules never reach it. It is seated in the top
    right corner: a form runs down the middle of a page, and the status line is read while the
    fields below it are looked at rather than instead of them.                                */
 const buildFormSaveFormDraft = () => {
  hostFormSaveFormDraft = makeFormSaveFormDraft("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostFormSaveFormDraft.id = hostIDFormSaveFormDraft;
  let root = hostFormSaveFormDraft.attachShadow({ mode: "open" });
  let panel = makeFormSaveFormDraft("div", {
   position: "fixed", "max-width": "330px", font: fontFormSaveFormDraft,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeFormSaveFormDraft("div", { "font-weight": "600", "margin-bottom": "4px" }, "Form - Save Form Draft"));
  panel.appendChild(makeFormSaveFormDraft("div", {}, "S: save · R: restore · X: forget · Esc: done"));
  panel.appendChild(makeFormSaveFormDraft("div", { "margin-top": "4px", opacity: ".8" },
   "The draft is kept in this page's own storage, which the site's scripts can read. Password, hidden, payment and one-time-code fields are never saved."));
  statusFormSaveFormDraft = makeFormSaveFormDraft("div", { "margin-top": "4px", "min-height": "17px", "font-weight": "600" }, "");
  panel.appendChild(statusFormSaveFormDraft);
  panel.appendChild(makeButtonFormSaveFormDraft("Save", function() { saveFormSaveFormDraft(""); }));
  panel.appendChild(makeButtonFormSaveFormDraft("Restore", restoreFormSaveFormDraft));
  panel.appendChild(makeButtonFormSaveFormDraft("Forget", forgetFormSaveFormDraft));
  panel.appendChild(makeButtonFormSaveFormDraft("Done", function() { stateFormSaveFormDraft.exit(); }));
  root.appendChild(panel);
  panelFormSaveFormDraft = panel;
  seatFormSaveFormDraft(cornersFormSaveFormDraft[0]);
 };

 /* Turn off: the page keeps its fields and its draft, and nothing else. */
 const exitFormSaveFormDraft = () => {
  window.removeEventListener("keydown", onKeyFormSaveFormDraft, true);
  window.removeEventListener("scroll", onMoveFormSaveFormDraft, true);
  window.removeEventListener("resize", onMoveFormSaveFormDraft, true);
  if (hostFormSaveFormDraft && hostFormSaveFormDraft.parentNode) { hostFormSaveFormDraft.parentNode.removeChild(hostFormSaveFormDraft); }
  hostFormSaveFormDraft = null;
  panelFormSaveFormDraft = null;
  statusFormSaveFormDraft = null;
  stateFormSaveFormDraft.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function FormSaveFormDraft() {
  /* running already: the second click turns it off */
  if (stateFormSaveFormDraft.exit) {
   stateFormSaveFormDraft.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildFormSaveFormDraft();
  document.documentElement.appendChild(hostFormSaveFormDraft);
  window.addEventListener("keydown", onKeyFormSaveFormDraft, true);
  window.addEventListener("scroll", onMoveFormSaveFormDraft, true);
  window.addEventListener("resize", onMoveFormSaveFormDraft, true);
  stateFormSaveFormDraft.exit = exitFormSaveFormDraft;
  placeFormSaveFormDraft();
  /* The click a reader makes after a crash is the one that should put their answers back, so a
     page with a draft of its own is restored and a page without one is written down.         */
  let held = draftFormSaveFormDraft();
  if (held && !staleFormSaveFormDraft(held)) {
   restoreFormSaveFormDraft();
  } else if (held) {
   saveFormSaveFormDraft("more than " + daysFormSaveFormDraft + " days old");
  } else {
   saveFormSaveFormDraft("");
  }
  console.log("Bookmarklet running:");
 }
 FormSaveFormDraft();
})();
