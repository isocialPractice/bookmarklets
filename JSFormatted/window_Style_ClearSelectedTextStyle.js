javascript:(function() {
 /* OPTIONAL - set to 0 or delete to turn off instruciton pop-up, */
 var alertWithInstructions_clearStyleText = 1;  /* turn instruction alert on or off                 */
 var noPressKey_clearStyleText = "SHIFT";       /* button to press when using with other bookmarkel */

 /* Define global variables. */ 
 var numberOfKeyPresses_clearStyleText = 3;/* specify how many keypresses are used            */
 var keyCombo_clearStyleText = "Control+Shift+x"; /* key combo to clear style         */ 
 /* What the window_Style_ bookmarklets write into a selection, which is what this one takes back
    out. The first four are the tags bold, italic, underline and strikethrough wrap the selection
    in. The fifth is the mark the highlight one writes and the one dom_Note_PersistentHighlights
    lays back: a span carrying a background of its own, which is the shape all three settled on,
    rather than a class or a tag name a page could be using for something else.                */
 var styleTags_clearStyleText = ["strong", "em", "u", "s"];
 var styleMark_clearStyleText = "span[style*='background']";
 /* The id the family gives the parent of a selection while it styles it. It is left on the page
    afterwards, so a clear takes it off the elements it just unwrapped text out of.            */
 var familyID_clearStyleText = "bm_window_style";

 /* Declare global variables */
 var range_clearStyleText, selection_clearStyleText;

 /* The key this run leaves on the window, so the next run of this file finds it rather than
    putting a second key listener on the page. Running a bookmarklet a second time is how a
    reader turns one off, and two listeners would read one combo twice.                      */
 var stateKey_clearStyleText =
  "windowStyleClearSelectedTextStyle--__-unlikely_-_name-__--windowStyleClearSelectedTextStyle";
 var state_clearStyleText =
  window[stateKey_clearStyleText] || (window[stateKey_clearStyleText] = { stop: null });

 /******************************* MAIN FUNCTION *******************************/
 /*****************************************************************************/
 var lastThreeKeys_clearStyleText = []; /* enables last three key presses to be stored */
 function keypressToBookmarklet_clearStyleText(key_press) {
  /* keyboard combo that enables the styling in a selection to be cleared */       
  lastThreeKeys_clearStyleText.push(key_press);
  
  /* keep only the last three keys */
  if (lastThreeKeys_clearStyleText.length > numberOfKeyPresses_clearStyleText) {
   lastThreeKeys_clearStyleText.shift();
  }
  
  /* check key combo, built from as many of the last keys as the combo above names */
  let checkIfKeyCombo_clearStyleText =
   lastThreeKeys_clearStyleText.slice(0 - numberOfKeyPresses_clearStyleText).join("+");
  if (checkIfKeyCombo_clearStyleText == keyCombo_clearStyleText) {
   clearTheSelectedTextStyle_clearStyleText(); /* clear the styling in the selection */
  }
 }


 /***** Support Functions: *****/ 
 /* Whether an element is one of the marks the family writes. A span is only counted when it
    carries a background of its own, so a page's own span stays as it is. The other four are
    bare tags the family shares with the page, so a strong, em, u or s the page itself wrote
    inside the selection is counted with them and comes off.                                */
 const isStyleMark_clearStyleText = (el) => {
  if (!el || el.nodeType !== 1) { return false; }
  if (styleTags_clearStyleText.indexOf(el.tagName.toLowerCase()) > -1) { return true; }
  return el.matches(styleMark_clearStyleText);
 };

 /* Every mark the selection touches, in the order the page holds them. The walk starts at the
    document element rather than at the selection, because a reader who selects part of a word
    inside a bold run has the mark above the selection and not inside it: intersectsNode is true
    for an ancestor of the range as well as for a node within it.                              */
 const marksInSelection_clearStyleText = (range) => {
  let all = document.documentElement.querySelectorAll(
   styleTags_clearStyleText.join(",") + "," + styleMark_clearStyleText
  );
  let out = [];
  for (let i = 0; i < all.length; i++) {
   if (!isStyleMark_clearStyleText(all[i])) { continue; }
   let touched = false;
   try { touched = range.intersectsNode(all[i]); } catch (e) { touched = false; }
   if (touched) { out.push(all[i]); }
  }
  return out;
 };

 /* Take one mark off the page and leave its text where it was. The children move up into the
    mark's own place, so the words keep their order and anything nested inside them - a link, a
    second mark - is kept rather than flattened into plain text.                               */
 const unwrap_clearStyleText = (el) => {
  let parent = el.parentNode;
  if (!parent) { return null; }
  while (el.firstChild) { parent.insertBefore(el.firstChild, el); }
  parent.removeChild(el);
  return parent;
 };

 /* Clear the styling the family wrote inside, or around, the current selection. */
 const clearTheSelectedTextStyle_clearStyleText = () => {
  selection_clearStyleText = window.getSelection();
  if (!selection_clearStyleText || selection_clearStyleText.rangeCount < 1) { return; }
  range_clearStyleText = selection_clearStyleText.getRangeAt(0);
  let marks = marksInSelection_clearStyleText(range_clearStyleText);
  if (!marks.length) {
   lastThreeKeys_clearStyleText = [];
   return;
  }
  /* The marks are unwrapped from the outside in, which is the order the walk already gives them:
     a mark that is still inside one being taken off moves up with its text rather than being
     lost, so a selection holding bold inside a highlight comes back as plain text.            */
  let touched = [];
  for (let i = 0; i < marks.length; i++) {
   let parent = unwrap_clearStyleText(marks[i]);
   if (parent && touched.indexOf(parent) < 0) { touched.push(parent); }
  }
  /* Unwrapping leaves the text of a mark beside the text that was either side of it, so each
     parent is normalized: a reader who selects the same words again gets one text node rather
     than three, and a bookmarklet that counts the page's words reads them as one run.        */
  touched.forEach(function(parent) {
   if (parent.normalize) { parent.normalize(); }
   if (parent.nodeType === 1 && parent.id && parent.id.indexOf(familyID_clearStyleText) > -1) {
    let left = parent.id.replace(familyID_clearStyleText, "").trim();
    if (left) { parent.setAttribute("id", left); } else { parent.removeAttribute("id"); }
   }
  });
  /* The selection's own boundaries pointed into nodes that are no longer where they were, so it
     is dropped rather than left pointing at a place the reader cannot see.                    */
  selection_clearStyleText.removeAllRanges();
  lastThreeKeys_clearStyleText = [];
  console.log("Bookmarklet cleared " + marks.length + " styled element(s):");
 };

 /* Listen form key combo to clear the styling in a selection. */
 const onKeyDown_clearStyleText = (event) => {
  keypressToBookmarklet_clearStyleText(event.key);  
 };

 /* Turn off: the page keeps whatever is on it now, and this file's key combo stops being read. */
 const stopKeyDown_clearStyleText = () => {
  document.body.removeEventListener("keydown", onKeyDown_clearStyleText);
  state_clearStyleText.stop = null;
  lastThreeKeys_clearStyleText = [];
  console.log("Bookmarklet stopped:");
 };

 const addKeyDown_clearStyleText = () => { 
  document.body.addEventListener("keydown", onKeyDown_clearStyleText);
  state_clearStyleText.stop = stopKeyDown_clearStyleText;
 }; 

 /****************************************************************** 
   Listen for keydown event, running main function and clearing the
   styling the window_Style_ bookmarklets wrote if the keyboard input
   is the keyCombo_clearStyleText variable. A run that finds the run
   before it still listening turns that one off and stops there,
   which is the second click a reader makes to put it away.
 *******************************************************************/ 
 if (state_clearStyleText.stop) {
  state_clearStyleText.stop();
  return;
 }
 addKeyDown_clearStyleText();
 console.log("Bookmarklet running:");

 /* Add alert event so that instructions for use are communicated. */
 if (alertWithInstructions_clearStyleText != undefined && 
     alertWithInstructions_clearStyleText == 1) {
  let alertText = 
        "INSTRUCTIONS:     \n"   + 
        "*************     \n"   +
        "Select styled text and press '" + keyCombo_clearStyleText + "' to clear it.     \n" +
        "It takes out the bold, italic, underline, strikethrough and  \n" +
        "highlight the window style bookmarklets wrote. A highlight   \n" +
        "is told from the page's own spans by its background, but the \n" +
        "other four are bare tags the family shares with the page, so \n" +
        "a strong or an em the page wrote inside the selection comes  \n" +
        "off with them.                                               \n\n" +
        "For best results: \n\n" +
        " - Select the whole of the styled text.           \n"     +
        " - Press each key specified one at a time.        \n"     +
        " - If using with another style bookmarklet, press '"      + noPressKey_clearStyleText + "'\n" +
        "   button THREE times with NO text selected       \n"     +
        "   before clearing with a different key combo.    \n"     +
        " - If nothing is cleared, press just '" + 
        keyCombo_clearStyleText[keyCombo_clearStyleText.length-1] + "' again.";        
  alert(alertText);
 } 
})();
