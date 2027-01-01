javascript:(function(){
 /* CONFIG VARIABLES */
 /* The parameters to take out, separated by commas. A name ending in * matches every parameter
    starting with it, which is how one entry covers the whole utm_ family. Everything else is
    matched whole, and the comparison ignores case, as a query string's own names often do.    */
 var paramsURICleanTrackingParams = "utm_*,pk_*,mtm_*,matomo_*,hsa_*,fbclid,gclid,gclsrc,gbraid,"
  + "wbraid,dclid,msclkid,yclid,twclid,ttclid,igshid,igsh,mc_cid,mc_eid,mkt_tok,_hsenc,_hsmi,"
  + "_ga,_gl,vero_id,vero_conv,oly_anon_id,oly_enc_id,s_kwcid,icid,cmpid,campaign_id,spm,scm,si,"
  + "soc_src,soc_trk,trk,trkCampaign,ref_src,ref_url,share_id,__s,epik,irclickid,rb_clickid,sc_cid";

 /* Declare global variables. */
 var hostURICleanTrackingParams, panelURICleanTrackingParams, lineURICleanTrackingParams,
     takenURICleanTrackingParams, statusURICleanTrackingParams; /* added elements */

 /* Define global variables. */
 var hostIDURICleanTrackingParams = "uriCleanTrackingParams--__-unlikely_-_name-__--uriCleanTrackingParams";
 var stateKeyURICleanTrackingParams = "uriCleanTrackingParamsState--__-unlikely_-_name-__--uriCleanTrackingParamsState";
 var fontURICleanTrackingParams = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How much of the address is shown in the readout. The whole of it goes on the clipboard either
    way, so the readout says what the address became rather than standing in for it.            */
 var mostURICleanTrackingParams = 160;

 /* The readout's exit, so a second run closes the one the first run drew. */
 var stateURICleanTrackingParams = window[stateKeyURICleanTrackingParams] || (window[stateKeyURICleanTrackingParams] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleURICleanTrackingParams = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeURICleanTrackingParams = (tag, css, text) => {
  let el = document.createElement(tag);
  styleURICleanTrackingParams(el, css);
  if (text) { el.textContent = text; }
  return el;
 };
 /* One line of the readout. The panel aligns its own last line - the buttons - to the right edge it
    is seated against, so every line of words asks the left alignment back.                        */
 const rowURICleanTrackingParams = (css, text) => {
  css["text-align"] = "left";
  return makeURICleanTrackingParams("div", css, text);
 };

 /* The config list as two lists: the whole names, and the prefixes a trailing star asked for. */
 const rulesURICleanTrackingParams = () => {
  let whole = [], starts = [];
  String(paramsURICleanTrackingParams).split(",").forEach(function(raw) {
   let name = raw.trim().toLowerCase();
   if (!name) { return; }
   if (name.charAt(name.length - 1) == "*") {
    let stem = name.slice(0, -1);
    if (stem) { starts.push(stem); }
    return;
   }
   whole.push(name);
  });
  return { whole: whole, starts: starts };
 };

 /* Whether one parameter is one the config named. */
 const trackingURICleanTrackingParams = (name, rules) => {
  let key = String(name).toLowerCase();
  if (rules.whole.indexOf(key) > -1) { return true; }
  return rules.starts.some(function(stem) { return key.indexOf(stem) === 0; });
 };

 /* The address with every named parameter gone, and the names that went. The fragment is left
    exactly as it is: a site reads it with its own router rather than as a query, so a parameter
    inside one is the page's own address and not something an address bar put there.          */
 const cleanedURICleanTrackingParams = () => {
  let rules = rulesURICleanTrackingParams();
  let here;
  try { here = new URL(location.href); } catch (e) { return null; }
  let taken = [];
  let keys = [];
  here.searchParams.forEach(function(value, name) { keys.push(name); });
  keys.forEach(function(name) {
   if (!trackingURICleanTrackingParams(name, rules)) { return; }
   if (taken.indexOf(name) < 0) { taken.push(name); }
   here.searchParams.delete(name);
  });
  /* A query emptied of everything it held leaves no question mark behind: delete() sets the
     address's query to null once its serialization is empty, so href reads back without one. */
  return { url: here.href, taken: taken };
 };

 /* The clipboard API where the page allows it, and a hidden textarea and execCommand below stands
    in where it is refused, as the other clipboard bookmarklets here do.                         */
 const copyURICleanTrackingParams = (text, done) => {
  let byHand = function() {
   let box = makeURICleanTrackingParams("textarea", {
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

 /* What the address became, what came out of it, and whether the copy went. */
 const reportURICleanTrackingParams = (url, taken, message) => {
  if (lineURICleanTrackingParams) {
   lineURICleanTrackingParams.textContent = url.length > mostURICleanTrackingParams
    ? url.slice(0, mostURICleanTrackingParams - 1) + "\u2026" : url;
  }
  if (takenURICleanTrackingParams) {
   takenURICleanTrackingParams.textContent = taken.length
    ? "Removed " + taken.length + ": " + taken.join(", ") : "Removed 0: nothing to clean";
  }
  if (message != null && statusURICleanTrackingParams) { statusURICleanTrackingParams.textContent = message; }
 };

 /* Escape closes the readout, and nothing else is read: the page keeps every other key. */
 const onKeyURICleanTrackingParams = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateURICleanTrackingParams.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* One readout button. Each asks pointer events back for itself, because the panel's own box takes
    none: the readout is something to read, so every point of it but a button hands the click to the
    page behind it. They are the readout's last line and so the band a reader's click meets along
    its bottom, which is why the panel aligns that line to the right edge it is seated against - two
    buttons starting at the panel's left edge took the click a reader aimed at a link beneath them
    at 880px, as dom_Text_WordCount.js's three did before 12.25.2026.                              */
 const makeButtonURICleanTrackingParams = (label, run) => {
  let b = makeURICleanTrackingParams("button", {
   font: fontURICleanTrackingParams, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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
 const buildURICleanTrackingParams = () => {
  hostURICleanTrackingParams = makeURICleanTrackingParams("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostURICleanTrackingParams.id = hostIDURICleanTrackingParams;
  let root = hostURICleanTrackingParams.attachShadow({ mode: "open" });
  panelURICleanTrackingParams = makeURICleanTrackingParams("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "330px", font: fontURICleanTrackingParams,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "right"
  });
  panelURICleanTrackingParams.appendChild(rowURICleanTrackingParams({ "font-weight": "600", "margin-bottom": "4px" }, "URI - Clean Tracking Params"));
  lineURICleanTrackingParams = rowURICleanTrackingParams({
   "font-family": "ui-monospace,SFMono-Regular,Consolas,monospace", "font-size": "11px",
   "word-break": "break-all", "margin-bottom": "2px"
  }, "");
  takenURICleanTrackingParams = rowURICleanTrackingParams({ "font-weight": "600" }, "");
  statusURICleanTrackingParams = rowURICleanTrackingParams({ opacity: ".8", "min-height": "17px" }, "");
  panelURICleanTrackingParams.appendChild(lineURICleanTrackingParams);
  panelURICleanTrackingParams.appendChild(takenURICleanTrackingParams);
  panelURICleanTrackingParams.appendChild(statusURICleanTrackingParams);
  panelURICleanTrackingParams.appendChild(makeButtonURICleanTrackingParams("Copy again", function() { cleanNowURICleanTrackingParams(); }));
  panelURICleanTrackingParams.appendChild(makeButtonURICleanTrackingParams("Done", function() { stateURICleanTrackingParams.exit(); }));
  root.appendChild(panelURICleanTrackingParams);
 };

 /* Take the parameters out of the address bar and put what is left on the clipboard. The address
    is read here rather than when the readout was drawn, so a page that moved while the readout
    was open is cleaned as it stands now.                                                      */
 const cleanNowURICleanTrackingParams = () => {
  let clean = cleanedURICleanTrackingParams();
  if (!clean) {
   reportURICleanTrackingParams(String(location.href), [], "This page has no address to clean");
   return;
  }
  /* replaceState rather than assigning the address: the page is not loaded again, so nothing a
     reader has typed or scrolled to is lost, and the history entry behind this one stays.     */
  let moved = false;
  if (clean.taken.length) {
   try {
    history.replaceState(history.state, "", clean.url);
    moved = true;
   } catch (e) { moved = false; }
  }
  reportURICleanTrackingParams(clean.url, clean.taken, "Copying\u2026");
  copyURICleanTrackingParams(clean.url, function(ok) {
   let said = ok ? "Copied the clean address" : "Could not copy: the page refused the clipboard";
   if (clean.taken.length && !moved) { said = "The page refused the address bar. " + said; }
   reportURICleanTrackingParams(clean.url, clean.taken, said);
  });
 };

 /* Turn off: the readout goes, and the cleaned address stays, because putting the parameters
    back is the one thing nobody asked for.                                                   */
 const exitURICleanTrackingParams = () => {
  window.removeEventListener("keydown", onKeyURICleanTrackingParams, true);
  if (hostURICleanTrackingParams && hostURICleanTrackingParams.parentNode) { hostURICleanTrackingParams.parentNode.removeChild(hostURICleanTrackingParams); }
  hostURICleanTrackingParams = null;
  panelURICleanTrackingParams = null;
  lineURICleanTrackingParams = null;
  takenURICleanTrackingParams = null;
  statusURICleanTrackingParams = null;
  stateURICleanTrackingParams.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function URICleanTrackingParams() {
  /* running already: the second click closes the readout the first one drew */
  if (stateURICleanTrackingParams.exit) {
   stateURICleanTrackingParams.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildURICleanTrackingParams();
  document.documentElement.appendChild(hostURICleanTrackingParams);
  window.addEventListener("keydown", onKeyURICleanTrackingParams, true);
  stateURICleanTrackingParams.exit = exitURICleanTrackingParams;
  cleanNowURICleanTrackingParams();
  console.log("Bookmarklet running:");
 }
 URICleanTrackingParams();
})();
