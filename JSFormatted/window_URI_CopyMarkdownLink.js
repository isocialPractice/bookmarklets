javascript:(function(){
 /* Declare global variables. */
 var hostURICopyMarkdownLink, panelURICopyMarkdownLink, lineURICopyMarkdownLink,
     statusURICopyMarkdownLink; /* added elements */

 /* Define global variables. */
 var hostIDURICopyMarkdownLink = "uriCopyMarkdownLink--__-unlikely_-_name-__--uriCopyMarkdownLink";
 var stateKeyURICopyMarkdownLink = "uriCopyMarkdownLinkState--__-unlikely_-_name-__--uriCopyMarkdownLinkState";
 var fontURICopyMarkdownLink = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How much of the link is shown in the readout. The whole of it goes on the clipboard either way,
    so the readout is there to say what was copied rather than to be read instead of it.          */
 var mostURICopyMarkdownLink = 160;

 /* The readout's exit, so a second run closes the one the first run drew. */
 var stateURICopyMarkdownLink = window[stateKeyURICopyMarkdownLink] || (window[stateKeyURICopyMarkdownLink] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleURICopyMarkdownLink = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeURICopyMarkdownLink = (tag, css, text) => {
  let el = document.createElement(tag);
  styleURICopyMarkdownLink(el, css);
  if (text) { el.textContent = text; }
  return el;
 };
 /* One line of the readout. The panel aligns its own last line - the buttons - to the right edge it
    is seated against, so every line of words asks the left alignment back.                        */
 const rowURICopyMarkdownLink = (css, text) => {
  css["text-align"] = "left";
  return makeURICopyMarkdownLink("div", css, text);
 };

 /* The page's own name for itself. The title is what a reader would call the page, so it is taken
    first; a page that carries none falls back to its first heading and then to its host, because a
    link with nothing between its brackets is not a link anyone can read.                        */
 const titleOfURICopyMarkdownLink = () => {
  let title = String(document.title || "").replace(/\s+/g, " ").trim();
  if (title) { return title; }
  let h1 = document.querySelector("h1");
  let heading = h1 ? String(h1.textContent || "").replace(/\s+/g, " ").trim() : "";
  if (heading) { return heading; }
  return location.hostname || location.href;
 };

 /* Markdown reads a bracket in the link text as the end of the text, so the three characters that
    would break the link are escaped and nothing else is touched: the title keeps its own words.  */
 const escapeTextURICopyMarkdownLink = (text) => {
  return String(text).replace(/([\\\[\]])/g, "\\$1");
 };

 /* Markdown reads a bracket in the link target the same way, and a space ends it. An address
    holding any of those is wrapped in angle brackets, which is the form Markdown has for exactly
    this, rather than percent-encoded into something a reader would not recognise.              */
 const escapeUrlURICopyMarkdownLink = (url) => {
  let text = String(url);
  return /[ ()<>]/.test(text) ? "<" + text + ">" : text;
 };

 /* The clipboard API where the page allows it, and a hidden textarea and execCommand below stands
    in where it is refused, as the other clipboard bookmarklets here do.                         */
 const copyURICopyMarkdownLink = (text, done) => {
  let byHand = function() {
   let box = makeURICopyMarkdownLink("textarea", {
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

 /* What was copied, and whether it went. */
 const reportURICopyMarkdownLink = (markdown, message) => {
  if (lineURICopyMarkdownLink) {
   lineURICopyMarkdownLink.textContent = markdown.length > mostURICopyMarkdownLink
    ? markdown.slice(0, mostURICopyMarkdownLink - 1) + "\u2026" : markdown;
  }
  if (message != null && statusURICopyMarkdownLink) { statusURICopyMarkdownLink.textContent = message; }
 };

 /* Escape closes the readout, and nothing else is read: the page keeps every other key. */
 const onKeyURICopyMarkdownLink = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateURICopyMarkdownLink.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* One readout button. Each asks pointer events back for itself, because the panel's own box takes
    none: the readout is something to read, so every point of it but a button hands the click to the
    page behind it. They are the readout's last line and so the band a reader's click meets along
    its bottom, which is why the panel aligns that line to the right edge it is seated against. This
    panel's readout line is a monospace run of the whole link, so the box reaches its full cap at
    every width, and before 12.31.2026 its band took the click a reader aimed at a link beneath it
    at 880px and at 400px.                                                                         */
 const makeButtonURICopyMarkdownLink = (label, run) => {
  let b = makeURICopyMarkdownLink("button", {
   font: fontURICopyMarkdownLink, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* The readout, in a shadow root so the page's own rules never reach it. */
 const buildURICopyMarkdownLink = () => {
  hostURICopyMarkdownLink = makeURICopyMarkdownLink("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostURICopyMarkdownLink.id = hostIDURICopyMarkdownLink;
  let root = hostURICopyMarkdownLink.attachShadow({ mode: "open" });
  panelURICopyMarkdownLink = makeURICopyMarkdownLink("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontURICopyMarkdownLink,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "right"
  });
  panelURICopyMarkdownLink.appendChild(rowURICopyMarkdownLink({ "font-weight": "600", "margin-bottom": "4px" }, "URI - Copy Markdown Link"));
  lineURICopyMarkdownLink = rowURICopyMarkdownLink({
   "font-family": "ui-monospace,SFMono-Regular,Consolas,monospace", "font-size": "11px",
   "word-break": "break-all", "margin-bottom": "2px"
  }, "");
  statusURICopyMarkdownLink = rowURICopyMarkdownLink({ opacity: ".8", "min-height": "17px" }, "");
  panelURICopyMarkdownLink.appendChild(lineURICopyMarkdownLink);
  panelURICopyMarkdownLink.appendChild(statusURICopyMarkdownLink);
  panelURICopyMarkdownLink.appendChild(makeButtonURICopyMarkdownLink("Copy again", function() { copyNowURICopyMarkdownLink(); }));
  panelURICopyMarkdownLink.appendChild(makeButtonURICopyMarkdownLink("Done", function() { stateURICopyMarkdownLink.exit(); }));
  root.appendChild(panelURICopyMarkdownLink);
 };

 /* Build the link and put it on the clipboard. The address is read when the button is pressed
    rather than when the readout was drawn, so a page that moved while the readout was open is
    copied as it is now.                                                                      */
 const copyNowURICopyMarkdownLink = () => {
  let markdown = "[" + escapeTextURICopyMarkdownLink(titleOfURICopyMarkdownLink()) + "]("
   + escapeUrlURICopyMarkdownLink(location.href) + ")";
  reportURICopyMarkdownLink(markdown, "Copying\u2026");
  copyURICopyMarkdownLink(markdown, function(ok) {
   reportURICopyMarkdownLink(markdown, ok
    ? "Copied " + markdown.length + " character(s) as a Markdown link"
    : "Could not copy: the page refused the clipboard");
  });
 };

 /* Turn off: the readout goes and the page is left exactly as it was found. */
 const exitURICopyMarkdownLink = () => {
  window.removeEventListener("keydown", onKeyURICopyMarkdownLink, true);
  if (hostURICopyMarkdownLink && hostURICopyMarkdownLink.parentNode) { hostURICopyMarkdownLink.parentNode.removeChild(hostURICopyMarkdownLink); }
  hostURICopyMarkdownLink = null;
  panelURICopyMarkdownLink = null;
  lineURICopyMarkdownLink = null;
  statusURICopyMarkdownLink = null;
  stateURICopyMarkdownLink.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function URICopyMarkdownLink() {
  /* running already: the second click closes the readout the first one drew */
  if (stateURICopyMarkdownLink.exit) {
   stateURICopyMarkdownLink.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildURICopyMarkdownLink();
  document.documentElement.appendChild(hostURICopyMarkdownLink);
  window.addEventListener("keydown", onKeyURICopyMarkdownLink, true);
  stateURICopyMarkdownLink.exit = exitURICopyMarkdownLink;
  copyNowURICopyMarkdownLink();
  console.log("Bookmarklet running:");
 }
 URICopyMarkdownLink();
})();
