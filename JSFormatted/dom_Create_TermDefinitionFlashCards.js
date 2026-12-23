javascript:(function(){
 /* Declare global variables. */
 var hostCreateTermDefinitionFlashCards, glassCreateTermDefinitionFlashCards, boxCreateTermDefinitionFlashCards,
     labelCreateTermDefinitionFlashCards, countCreateTermDefinitionFlashCards, statusCreateTermDefinitionFlashCards,
     sideBtnCreateTermDefinitionFlashCards; /* added elements */
 var pickCreateTermDefinitionFlashCards = null; /* the shape under the pointer */
 var lastXCreateTermDefinitionFlashCards = -1, lastYCreateTermDefinitionFlashCards = -1; /* where the pointer was */

 /* Define global variables. */
 var hostIDCreateTermDefinitionFlashCards = "createTermDefinitionFlashCards--__-unlikely_-_name-__--createTermDefinitionFlashCards";
 var deckIDCreateTermDefinitionFlashCards = "createTermDefinitionFlashCardsDeck--__-unlikely_-_name-__--createTermDefinitionFlashCardsDeck";
 var stateKeyCreateTermDefinitionFlashCards = "createTermDefinitionFlashCardsState--__-unlikely_-_name-__--createTermDefinitionFlashCardsState";
 var fontCreateTermDefinitionFlashCards = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var itemTagsCreateTermDefinitionFlashCards = ["LI", "P", "DIV"];
 var leadTagsCreateTermDefinitionFlashCards = ["STRONG", "B"];
 var notCardsCreateTermDefinitionFlashCards = ["BODY", "HTML", "MAIN", "ARTICLE", "NAV", "HEADER", "FOOTER", "FORM"];

 /* What has been picked stays on the window, so a second run reopens the set being built rather
    than starting an empty one.                                                                  */
 var stateCreateTermDefinitionFlashCards = window[stateKeyCreateTermDefinitionFlashCards]
  || (window[stateKeyCreateTermDefinitionFlashCards] = { picks: [], termSide: "first", exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleCreateTermDefinitionFlashCards = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeCreateTermDefinitionFlashCards = (tag, css, text) => {
  let el = document.createElement(tag);
  styleCreateTermDefinitionFlashCards(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* The words an element reads, with runs of space collapsed into one. */
 const textOfCreateTermDefinitionFlashCards = (el) => {
  return String(el ? (el.innerText || el.textContent || "") : "").replace(/\s+/g, " ").trim();
 };

 /* What is left of a line once its term and the punctuation after it are taken off. */
 const afterTermCreateTermDefinitionFlashCards = (whole, term) => {
  return whole.slice(term.length).replace(/^[\s:.\-\u2013\u2014\u2022]+/, "").trim();
 };

 /* Shape one: a two column table, whose whole body is the set in a single pick. A header row of
    th cells is the column names rather than a pair, so it is left out.                          */
 const tablePairsCreateTermDefinitionFlashCards = (el) => {
  if (el.tagName != "TABLE" || !el.rows) { return null; }
  let rows = Array.prototype.slice.call(el.rows), out = [];
  if (!rows.length) { return null; }
  for (let i = 0; i < rows.length; i++) {
   let cells = rows[i].cells ? Array.prototype.slice.call(rows[i].cells) : [];
   if (cells.length != 2) { return null; }
   let heads = cells.every(function(c) { return c.tagName == "TH"; });
   if (heads && !out.length) { continue; }
   let a = textOfCreateTermDefinitionFlashCards(cells[0]), b = textOfCreateTermDefinitionFlashCards(cells[1]);
   if (a && b) { out.push([a, b]); }
  }
  return out.length ? out : null;
 };

 /* Shape two: a list item that opens with a bold term and carries its definition after it. */
 const itemPairsCreateTermDefinitionFlashCards = (el) => {
  if (itemTagsCreateTermDefinitionFlashCards.indexOf(el.tagName) < 0) { return null; }
  let lead = el.firstElementChild;
  if (!lead || leadTagsCreateTermDefinitionFlashCards.indexOf(lead.tagName) < 0) { return null; }
  let term = textOfCreateTermDefinitionFlashCards(lead), whole = textOfCreateTermDefinitionFlashCards(el);
  if (!term || whole.indexOf(term) !== 0) { return null; }
  let def = afterTermCreateTermDefinitionFlashCards(whole, term);
  return def ? [[term, def]] : null;
 };

 /* Shape three: a card holding one heading over its text. */
 const cardPairsCreateTermDefinitionFlashCards = (el) => {
  if (notCardsCreateTermDefinitionFlashCards.indexOf(el.tagName) >= 0 || !el.querySelectorAll) { return null; }
  let heads = el.querySelectorAll("h1,h2,h3,h4,h5,h6");
  if (heads.length != 1) { return null; }
  let term = textOfCreateTermDefinitionFlashCards(heads[0]), whole = textOfCreateTermDefinitionFlashCards(el);
  if (!term || whole.indexOf(term) !== 0) { return null; }
  let def = afterTermCreateTermDefinitionFlashCards(whole, term);
  return def ? [[term, def]] : null;
 };

 /* The innermost element at or above one that reads as a shape, and what it holds. */
 const shapeOfCreateTermDefinitionFlashCards = (start) => {
  let el = start;
  for (let step = 0; el && step < 12; step++) {
   if (el === document.body || el === document.documentElement) { break; }
   let pairs = tablePairsCreateTermDefinitionFlashCards(el), kind = "two column table";
   if (!pairs) { pairs = itemPairsCreateTermDefinitionFlashCards(el); kind = "list item"; }
   if (!pairs) { pairs = cardPairsCreateTermDefinitionFlashCards(el); kind = "card"; }
   if (pairs) { return { el: el, pairs: pairs, kind: kind }; }
   el = el.parentElement || (el.getRootNode && el.getRootNode().host) || null;
  }
  return null;
 };

 /* Topmost page element at a point, looking inside open shadow roots, never this bookmarklet. */
 const atPointCreateTermDefinitionFlashCards = (x, y) => {
  let scope = document, el = null;
  for (let d = 0; d < 10; d++) {
   let list = scope.elementsFromPoint(x, y), hit = null;
   for (let i = 0; i < list.length; i++) {
    if (list[i] !== hostCreateTermDefinitionFlashCards) { hit = list[i]; break; }
   }
   if (!hit || hit === el) { break; }
   el = hit;
   if (!el.shadowRoot || !el.shadowRoot.elementsFromPoint) { break; }
   scope = el.shadowRoot;
  }
  return (el === document.body || el === document.documentElement) ? null : el;
 };

 /* Which side of a pair the term is, as the panel has it set. */
 const termOfCreateTermDefinitionFlashCards = (pair) => {
  return stateCreateTermDefinitionFlashCards.termSide == "second" ? pair[1] : pair[0];
 };

 /* Every pair taken, in the order it was taken, with a pair taken twice counted once. */
 const pairsCreateTermDefinitionFlashCards = () => {
  let out = [];
  stateCreateTermDefinitionFlashCards.picks.forEach(function(pick) {
   pick.pairs.forEach(function(p) {
    let seen = out.some(function(q) { return q[0] === p[0] && q[1] === p[1]; });
    if (!seen) { out.push(p); }
   });
  });
  return out;
 };

 /* Outline the shape under the pointer and name it. */
 const drawBoxCreateTermDefinitionFlashCards = () => {
  let found = pickCreateTermDefinitionFlashCards;
  if (!found || !found.el.isConnected) {
   styleCreateTermDefinitionFlashCards(boxCreateTermDefinitionFlashCards, { display: "none" });
   styleCreateTermDefinitionFlashCards(labelCreateTermDefinitionFlashCards, { display: "none" });
   return;
  }
  let r = found.el.getBoundingClientRect();
  styleCreateTermDefinitionFlashCards(boxCreateTermDefinitionFlashCards, {
   display: "block", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px"
  });
  let says = found.pairs.length > 1
   ? found.kind + ": " + found.pairs.length + " pairs"
   : found.kind + ": " + termOfCreateTermDefinitionFlashCards(found.pairs[0]);
  labelCreateTermDefinitionFlashCards.textContent = says.length > 70 ? says.slice(0, 69) + "\u2026" : says;
  let labelTop = r.top >= 24 ? r.top - 24 : Math.min(Math.max(r.bottom + 4, 0), window.innerHeight - 24);
  styleCreateTermDefinitionFlashCards(labelCreateTermDefinitionFlashCards, {
   display: "block", left: Math.min(Math.max(r.left, 0), Math.max(window.innerWidth - 220, 0)) + "px", top: labelTop + "px"
  });
 };

 /* Read the page again at the last pointer position. */
 const repickCreateTermDefinitionFlashCards = () => {
  let el = lastXCreateTermDefinitionFlashCards < 0
   ? null
   : atPointCreateTermDefinitionFlashCards(lastXCreateTermDefinitionFlashCards, lastYCreateTermDefinitionFlashCards);
  pickCreateTermDefinitionFlashCards = el ? shapeOfCreateTermDefinitionFlashCards(el) : null;
  drawBoxCreateTermDefinitionFlashCards();
 };

 /* The count and the last thing done, in the panel. */
 const reportCreateTermDefinitionFlashCards = (message) => {
  countCreateTermDefinitionFlashCards.textContent = "Taken: " + pairsCreateTermDefinitionFlashCards().length + " pair(s)";
  if (message) { statusCreateTermDefinitionFlashCards.textContent = message; }
 };

 /* Take what is outlined. */
 const takeCreateTermDefinitionFlashCards = () => {
  let found = pickCreateTermDefinitionFlashCards;
  if (!found) {
   reportCreateTermDefinitionFlashCards("No term and definition here");
   return;
  }
  let before = pairsCreateTermDefinitionFlashCards().length;
  let taken = found.pairs.map(function(p) {
   return stateCreateTermDefinitionFlashCards.termSide == "second" ? [p[1], p[0]] : [p[0], p[1]];
  });
  stateCreateTermDefinitionFlashCards.picks.push({ kind: found.kind, pairs: taken });
  let added = pairsCreateTermDefinitionFlashCards().length - before;
  if (!added) { stateCreateTermDefinitionFlashCards.picks.pop(); }
  reportCreateTermDefinitionFlashCards(added
   ? "Took " + added + " pair(s) from a " + found.kind
   : "That " + found.kind + " is already taken");
 };

 /* Drop the whole of the last pick, which is one pair from a list item or a card and the body of
    a table from a table.                                                                        */
 const dropCreateTermDefinitionFlashCards = () => {
  let gone = stateCreateTermDefinitionFlashCards.picks.pop();
  reportCreateTermDefinitionFlashCards(gone ? "Dropped the last " + gone.kind : "Nothing taken yet");
 };

 /* Which side of a pick holds the term, so a table whose terms are in the right column reads the
    right way round. It governs the picks made after it rather than the ones already taken: each
    pick is turned the right way round as it is taken, so one deck can hold a list, a card and a
    table whose terms are on the other side, and every card in it still opens on its term. The
    setting itself rides into the copied bookmarklet as the record of how the deck was read.     */
 const flipSideCreateTermDefinitionFlashCards = () => {
  stateCreateTermDefinitionFlashCards.termSide = stateCreateTermDefinitionFlashCards.termSide == "second" ? "first" : "second";
  sideBtnCreateTermDefinitionFlashCards.textContent = "Term: " + stateCreateTermDefinitionFlashCards.termSide + " side";
  drawBoxCreateTermDefinitionFlashCards();
  reportCreateTermDefinitionFlashCards("The next pick reads its term from the "
   + stateCreateTermDefinitionFlashCards.termSide + " side");
 };

 /* A piece of text as a JavaScript string the bookmarks bar cannot spoil: everything outside plain
    ASCII, and the percent sign a URL field would decode, is written as an escape.                */
 const literalCreateTermDefinitionFlashCards = (text) => {
  let out = "\"";
  for (let i = 0; i < text.length; i++) {
   let c = text.charCodeAt(i);
   if (c > 31 && c < 127 && c !== 34 && c !== 92 && c !== 37) {
    out += text.charAt(i);
   } else {
    out += "\\u" + ("000" + c.toString(16)).slice(-4);
   }
  }
  return out + "\"";
 };

 /*********************************** THE COPIED BOOKMARKLET ***********************************/
 /** The study view, which String() below writes into the bookmarklet this one copies. It reads **/
 /** nothing outside itself for that reason, and holds no percent sign, which a bookmarks bar   **/
 /** would decode out of the line it is pasted into.                                            **/

 const deckCreateTermDefinitionFlashCards = function(pairsDeck, sideDeck) {
  var idDeck = "createTermDefinitionFlashCardsDeck--__-unlikely_-_name-__--createTermDefinitionFlashCardsDeck";
  var oldDeck = document.getElementById(idDeck);
  if (oldDeck) {
   if (oldDeck.parentNode) { oldDeck.parentNode.removeChild(oldDeck); }
   return;
  }
  if (!pairsDeck || !pairsDeck.length || !document.documentElement) { return; }
  var atDeck = 0, frontDeck = 0, openDeck = false;
  var styleDeck = function(elDeck, cssDeck) {
   Object.keys(cssDeck).forEach(function(keyDeck) { elDeck.style.setProperty(keyDeck, cssDeck[keyDeck], "important"); });
   return elDeck;
  };
  var makeDeck = function(tagDeck, cssDeck, textDeck) {
   var elDeck = document.createElement(tagDeck);
   styleDeck(elDeck, cssDeck);
   if (textDeck) { elDeck.textContent = textDeck; }
   return elDeck;
  };
  var fontDeck = "14px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
  var hostDeck = makeDeck("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostDeck.id = idDeck;
  var rootDeck = hostDeck.attachShadow({ mode: "open" });
  var panelDeck = makeDeck("div", {
   position: "fixed", top: "40px", left: "0", right: "0", "margin-left": "auto", "margin-right": "auto",
   width: "420px", "max-width": "90vw", "box-sizing": "border-box", font: fontDeck, color: "#f6f8fa",
   background: "#161b22", border: "1px solid #30363d", "border-radius": "10px", padding: "12px 14px",
   "box-shadow": "0 6px 24px rgba(0,0,0,.45)", "text-align": "left", "pointer-events": "auto"
  });
  var titleDeck = makeDeck("div", { "font-weight": "600" }, "Term and definition flash cards");
  var countDeck = makeDeck("div", { opacity: ".8", "margin-bottom": "8px" }, "");
  var faceDeck = makeDeck("div", { "font-size": "17px", "font-weight": "600", margin: "0 0 6px" }, "");
  faceDeck.setAttribute("data-term-definition-flash-card", "front");
  var backDeck = makeDeck("div", { display: "none", margin: "0 0 6px" }, "");
  backDeck.setAttribute("data-term-definition-flash-card", "back");
  var noteDeck = makeDeck("div", { opacity: ".8", "margin-top": "6px" }, "");
  var showBtnDeck = null;
  var drawDeck = function() {
   var pairDeck = pairsDeck[atDeck];
   countDeck.textContent = "Card " + (atDeck + 1) + " of " + pairsDeck.length;
   faceDeck.textContent = pairDeck[frontDeck];
   backDeck.textContent = openDeck ? pairDeck[frontDeck ? 0 : 1] : "";
   styleDeck(backDeck, { display: openDeck ? "block" : "none" });
   showBtnDeck.textContent = openDeck ? "Hide answer" : "Show answer";
   noteDeck.textContent = "Showing " + (frontDeck ? "definitions" : "terms")
    + " first. Built with the term on the " + sideDeck + " side of a pick.";
  };
  var stepDeck = function(byDeck) {
   atDeck = atDeck + byDeck;
   if (atDeck < 0) { atDeck = pairsDeck.length - 1; }
   if (atDeck > pairsDeck.length - 1) { atDeck = 0; }
   openDeck = false;
   drawDeck();
  };
  var turnDeck = function() {
   openDeck = !openDeck;
   drawDeck();
  };
  var flipDeck = function() {
   frontDeck = frontDeck ? 0 : 1;
   openDeck = false;
   drawDeck();
  };
  var keyDeck = function(eventDeck) {
   /* The deck can go off the page without closeDeck: a second run of either bookmarklet takes the
      host out by id, from code that cannot reach this closure. Stand down and unbind when that has
      happened, so the page keeps its own space bar, Enter and arrows.                             */
   if (!hostDeck.isConnected) { window.removeEventListener("keydown", keyDeck, true); return; }
   if (eventDeck.ctrlKey || eventDeck.metaKey || eventDeck.altKey) { return; }
   var pressedDeck = eventDeck.key;
   if (pressedDeck == "Escape") { closeDeck(); }
   else if (pressedDeck == "ArrowRight") { stepDeck(1); }
   else if (pressedDeck == "ArrowLeft") { stepDeck(-1); }
   else if (pressedDeck == " " || pressedDeck == "Enter") { turnDeck(); }
   else { return; }
   eventDeck.preventDefault();
   eventDeck.stopImmediatePropagation();
  };
  var closeDeck = function() {
   window.removeEventListener("keydown", keyDeck, true);
   if (hostDeck.parentNode) { hostDeck.parentNode.removeChild(hostDeck); }
   console.log("Bookmarklet stopped:");
  };
  var buttonDeck = function(labelDeck, runDeck) {
   var btnDeck = makeDeck("button", {
    font: fontDeck, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
    "border-radius": "6px", padding: "3px 10px", margin: "8px 6px 0 0", cursor: "pointer"
   }, labelDeck);
   btnDeck.type = "button";
   btnDeck.addEventListener("click", function(eventDeck) {
    eventDeck.preventDefault();
    eventDeck.stopPropagation();
    runDeck();
   });
   return btnDeck;
  };
  showBtnDeck = buttonDeck("Show answer", turnDeck);
  panelDeck.appendChild(titleDeck);
  panelDeck.appendChild(countDeck);
  panelDeck.appendChild(faceDeck);
  panelDeck.appendChild(backDeck);
  panelDeck.appendChild(showBtnDeck);
  panelDeck.appendChild(buttonDeck("Back", function() { stepDeck(-1); }));
  panelDeck.appendChild(buttonDeck("Next", function() { stepDeck(1); }));
  panelDeck.appendChild(buttonDeck("Turn the deck over", flipDeck));
  panelDeck.appendChild(buttonDeck("Close", function() { closeDeck(); }));
  panelDeck.appendChild(noteDeck);
  rootDeck.appendChild(panelDeck);
  document.documentElement.appendChild(hostDeck);
  window.addEventListener("keydown", keyDeck, true);
  drawDeck();
  console.log("Bookmarklet running:");
 };

 /********************************* WRITING THAT BOOKMARKLET **********************************/

 /* The pairs as a data literal, then the study view above, as one line a reader pastes as the URL
    of a second bookmark. Nothing is fetched and nothing is run from a string: the pairs are data
    and the view is the function written out as it stands.                                       */
 const sourceCreateTermDefinitionFlashCards = (pairs, side) => {
  let data = pairs.map(function(p) {
   return "[" + literalCreateTermDefinitionFlashCards(p[0]) + "," + literalCreateTermDefinitionFlashCards(p[1]) + "]";
  }).join(",");
  let view = String(deckCreateTermDefinitionFlashCards).replace(/[\r\n]+/g, " ");
  return "javascript:(function(){"
   + "var pairsCreateTermDefinitionFlashCardsDeck = [" + data + "];"
   + "var termSideCreateTermDefinitionFlashCardsDeck = " + literalCreateTermDefinitionFlashCards(side) + ";"
   + "(" + view + ")(pairsCreateTermDefinitionFlashCardsDeck, termSideCreateTermDefinitionFlashCardsDeck);"
   + "})();";
 };

 /* Write to the clipboard. navigator.clipboard wants a secure context and permission, so the
    textarea and execCommand below stands in where it is refused, as the other bookmarklets here
    that copy do.                                                                                */
 const copyCreateTermDefinitionFlashCards = (text, done) => {
  let byHand = function() {
   let box = makeCreateTermDefinitionFlashCards("textarea", {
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

 /* Done: the bookmarklet goes on the clipboard, and the deck it builds opens here, so what was
    copied is on screen the moment it is copied.                                                 */
 const doneCreateTermDefinitionFlashCards = () => {
  let pairs = pairsCreateTermDefinitionFlashCards();
  if (!pairs.length) {
   reportCreateTermDefinitionFlashCards("Take a term and definition first");
   return;
  }
  let side = stateCreateTermDefinitionFlashCards.termSide;
  copyCreateTermDefinitionFlashCards(sourceCreateTermDefinitionFlashCards(pairs, side), function(ok) {
   exitCreateTermDefinitionFlashCards();
   deckCreateTermDefinitionFlashCards(pairs, side);
   console.log(ok ? "Bookmarklet copied:" : "Bookmarklet not copied:");
  });
 };

 /* Keys work only while the bookmarklet is picking. */
 const onKeyCreateTermDefinitionFlashCards = (e) => {
  let k = e.key, handled = true;
  if (k == "Escape") {
   exitCreateTermDefinitionFlashCards();
  } else if (e.ctrlKey || e.metaKey || e.altKey) {
   handled = false;
  } else if (k == "Enter" || k == " ") {
   takeCreateTermDefinitionFlashCards();
  } else if (k == "u" || k == "U" || k == "Backspace") {
   dropCreateTermDefinitionFlashCards();
  } else if (k == "t" || k == "T") {
   flipSideCreateTermDefinitionFlashCards();
  } else if (k == "c" || k == "C") {
   doneCreateTermDefinitionFlashCards();
  } else {
   handled = false;
  }
  if (handled) {
   e.preventDefault();
   e.stopImmediatePropagation();
  }
 };
 const onScrollCreateTermDefinitionFlashCards = () => {
  repickCreateTermDefinitionFlashCards();
 };

 /* Mouse wheel: scroll the inner box under the pointer when there is one, else the page. */
 const onWheelCreateTermDefinitionFlashCards = (e) => {
  let unit = e.deltaMode == 1 ? 16 : (e.deltaMode == 2 ? window.innerHeight : 1);
  let dx = e.deltaX * unit, dy = e.deltaY * unit;
  let el = atPointCreateTermDefinitionFlashCards(e.clientX, e.clientY);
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

 /* One panel button. */
 const makeButtonCreateTermDefinitionFlashCards = (label, run) => {
  let b = makeCreateTermDefinitionFlashCards("button", {
   font: fontCreateTermDefinitionFlashCards, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* Glass over the page to catch the mouse, the outline, its label, and the panel. */
 const buildCreateTermDefinitionFlashCards = () => {
  hostCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostCreateTermDefinitionFlashCards.id = hostIDCreateTermDefinitionFlashCards;
  let root = hostCreateTermDefinitionFlashCards.attachShadow({ mode: "open" });
  glassCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", {
   position: "fixed", top: "0", right: "0", bottom: "0", left: "0", cursor: "crosshair", background: "transparent", "pointer-events": "auto"
  });
  boxCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", {
   position: "fixed", display: "none", "pointer-events": "none", "box-sizing": "border-box",
   border: "2px solid #1f6feb", background: "rgba(31,111,235,.18)", "border-radius": "2px"
  });
  labelCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", {
   position: "fixed", display: "none", "pointer-events": "none", font: fontCreateTermDefinitionFlashCards, color: "#fff",
   background: "#1f6feb", padding: "2px 6px", "border-radius": "4px", "white-space": "nowrap", "max-width": "60vw",
   overflow: "hidden", "text-overflow": "ellipsis"
  });
  let panel = makeCreateTermDefinitionFlashCards("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontCreateTermDefinitionFlashCards, color: "#f6f8fa",
   background: "#161b22", border: "1px solid #30363d", "border-radius": "8px", padding: "8px 10px",
   "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto", cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.setAttribute("data-term-definition-flash-cards", "panel");
  panel.appendChild(makeCreateTermDefinitionFlashCards("div", { "font-weight": "600", "margin-bottom": "4px" }, "Create - Term Definition Flash Cards"));
  panel.appendChild(makeCreateTermDefinitionFlashCards("div", {}, "Click a glossary item, a card or a two column table"));
  panel.appendChild(makeCreateTermDefinitionFlashCards("div", {}, "U: drop last \u00b7 T: term side \u00b7 C: copy \u00b7 Esc: quit"));
  countCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", { "margin-top": "4px", "font-weight": "600" }, "Taken: 0 pair(s)");
  countCreateTermDefinitionFlashCards.setAttribute("data-term-definition-flash-cards", "count");
  statusCreateTermDefinitionFlashCards = makeCreateTermDefinitionFlashCards("div", { opacity: ".8", "min-height": "17px" }, "Point at a term and its definition");
  statusCreateTermDefinitionFlashCards.setAttribute("data-term-definition-flash-cards", "status");
  panel.appendChild(countCreateTermDefinitionFlashCards);
  panel.appendChild(statusCreateTermDefinitionFlashCards);
  sideBtnCreateTermDefinitionFlashCards = makeButtonCreateTermDefinitionFlashCards(
   "Term: " + stateCreateTermDefinitionFlashCards.termSide + " side", flipSideCreateTermDefinitionFlashCards);
  panel.appendChild(sideBtnCreateTermDefinitionFlashCards);
  panel.appendChild(makeButtonCreateTermDefinitionFlashCards("Drop last", dropCreateTermDefinitionFlashCards));
  panel.appendChild(makeButtonCreateTermDefinitionFlashCards("Done", doneCreateTermDefinitionFlashCards));
  root.appendChild(glassCreateTermDefinitionFlashCards);
  root.appendChild(boxCreateTermDefinitionFlashCards);
  root.appendChild(labelCreateTermDefinitionFlashCards);
  root.appendChild(panel);

  /* the page never sees the clicks */
  ["mousedown", "mouseup", "pointerdown", "pointerup", "dblclick", "auxclick", "contextmenu"].forEach(function(type) {
   glassCreateTermDefinitionFlashCards.addEventListener(type, function(e) {
    e.preventDefault();
    e.stopPropagation();
   });
  });
  glassCreateTermDefinitionFlashCards.addEventListener("mousemove", function(e) {
   lastXCreateTermDefinitionFlashCards = e.clientX;
   lastYCreateTermDefinitionFlashCards = e.clientY;
   repickCreateTermDefinitionFlashCards();
  });
  glassCreateTermDefinitionFlashCards.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   lastXCreateTermDefinitionFlashCards = e.clientX;
   lastYCreateTermDefinitionFlashCards = e.clientY;
   if (!pickCreateTermDefinitionFlashCards) { repickCreateTermDefinitionFlashCards(); }
   takeCreateTermDefinitionFlashCards();
  });
  glassCreateTermDefinitionFlashCards.addEventListener("wheel", onWheelCreateTermDefinitionFlashCards, { passive: false });
 };

 /* Stop picking. What has been taken stays on the window, so the next run carries on with it. */
 const exitCreateTermDefinitionFlashCards = () => {
  window.removeEventListener("keydown", onKeyCreateTermDefinitionFlashCards, true);
  window.removeEventListener("scroll", onScrollCreateTermDefinitionFlashCards, true);
  window.removeEventListener("resize", drawBoxCreateTermDefinitionFlashCards);
  if (hostCreateTermDefinitionFlashCards && hostCreateTermDefinitionFlashCards.parentNode) {
   hostCreateTermDefinitionFlashCards.parentNode.removeChild(hostCreateTermDefinitionFlashCards);
  }
  pickCreateTermDefinitionFlashCards = null;
  stateCreateTermDefinitionFlashCards.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function CreateTermDefinitionFlashCards() {
  /* running already: the second click turns off whichever half is on the page */
  let deck = document.getElementById(deckIDCreateTermDefinitionFlashCards);
  if (stateCreateTermDefinitionFlashCards.exit || deck) {
   if (stateCreateTermDefinitionFlashCards.exit) { stateCreateTermDefinitionFlashCards.exit(); }
   if (deck && deck.parentNode) { deck.parentNode.removeChild(deck); }
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildCreateTermDefinitionFlashCards();
  document.documentElement.appendChild(hostCreateTermDefinitionFlashCards);
  window.addEventListener("keydown", onKeyCreateTermDefinitionFlashCards, true);
  window.addEventListener("scroll", onScrollCreateTermDefinitionFlashCards, true);
  window.addEventListener("resize", drawBoxCreateTermDefinitionFlashCards);
  stateCreateTermDefinitionFlashCards.exit = exitCreateTermDefinitionFlashCards;
  reportCreateTermDefinitionFlashCards("");
  console.log("Bookmarklet running:");
 }
 CreateTermDefinitionFlashCards();
})();
