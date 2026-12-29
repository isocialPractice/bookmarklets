javascript:(function() {
 /* OPTIONAL - set to 0 or delete to turn off instruciton pop-up, */
 var alertWithInstructions_strikethroughText = 1;  /* turn instruction alert on or off                 */
 var noPressKey_strikethroughText = "SHIFT";       /* button to press when using with other bookmarkel */

 /* Define global variables. */ 
 var numberOfKeyPresses_strikethroughText = 3;/* specify how many keypresses are used            */
 var currentStyleOpenTag_strikethroughText  = "<s>";  /* open tag to style selection     */
 var currentStyleCloseTag_strikethroughText = "</s>"; /* close tag to style selection    */ 
 var keyCombo_strikethroughText = "Control+Shift+s"; /* key combo to change style         */ 
 
 /* Declare global variables */
 var range_strikethroughText, selection_strikethroughText, selectionParent_strikethroughText, 
     selectedString_strikethroughText, parentIDWithSelectedText_strikethroughText;

 /* The key this run leaves on the window, so the next run of this file finds it rather than
    putting a second key listener on the page. Running a bookmarklet a second time is how a
    reader turns one off, and two listeners would style one selection twice from one combo.  */
 var stateKey_strikethroughText =
  "windowStyleStrikethroughSelectedText--__-unlikely_-_name-__--windowStyleStrikethroughSelectedText";
 var state_strikethroughText =
  window[stateKey_strikethroughText] || (window[stateKey_strikethroughText] = { stop: null });
 
 /******************************* MAIN FUNCTION *******************************/
 /*****************************************************************************/
 var keySwitch_strikethroughText = 0;      
 var lastThreeKeys_strikethroughText = []; /* enables last three key presses to be stored */
 function keypressToBookmarklet_strikethroughText(key_press) {
  /* keyboard combo that enablse text to be style strikethrough */       
  lastThreeKeys_strikethroughText.push(key_press);
  
  /* keep only the last three keys */
  if (lastThreeKeys_strikethroughText.length > numberOfKeyPresses_strikethroughText) {
   lastThreeKeys_strikethroughText.shift();
  }
  
  /* check key combo                                   */
  if (numberOfKeyPresses_strikethroughText == 2) {      
   /* check if key combo is keyCombo_strikethroughText variable */
   let checkIfKeyCombo_strikethroughText = 
    lastThreeKeys_strikethroughText[0] + "+" +
    lastThreeKeys_strikethroughText[1];
   if (checkIfKeyCombo_strikethroughText == keyCombo_strikethroughText) {   
    getParentElementOfSelection_strikethroughText(); /* get parent of selected text     */
   }
  } 
  else if (numberOfKeyPresses_strikethroughText == 3) {
   /* check if key combo is keyCombo_strikethroughText variable */
   let checkIfKeyCombo_strikethroughText = 
    lastThreeKeys_strikethroughText[0] + "+" +
    lastThreeKeys_strikethroughText[1] + "+" +
    lastThreeKeys_strikethroughText[2];   
   if (checkIfKeyCombo_strikethroughText == keyCombo_strikethroughText) {
    getParentElementOfSelection_strikethroughText(); /* get parent of selected text     */
   }    
  }
  else {
   /* check if key combo is keyCombo_strikethroughText variable */
   let checkIfKeyCombo_strikethroughText = 
    lastThreeKeys_strikethroughText[0];
   if (checkIfKeyCombo_strikethroughText == keyCombo_strikethroughText) {   
    getParentElementOfSelection_strikethroughText(); /* get parent of selected text     */
   }
  }
 }


 /***** Support Functions: *****/ 
 /* Get parent of selection, give it id and use it to style selected text. */
 const getParentElementOfSelection_strikethroughText = () => {
   /* get the current selection */
   selection_strikethroughText = window.getSelection();
   
   if (selection_strikethroughText.rangeCount > 0) { /* ensure something is selected            */
    /* prepare elements to change selection                                                 */
    range_strikethroughText = selection_strikethroughText.getRangeAt(0);  /* first object of selection        */
    selectionParent_strikethroughText = range_strikethroughText.commonAncestorContainer; /* node of selection */
 
    let temp = document.getElementById("bm_window_style");
    if (temp) {
     /* don't include prior global style ids */       
     let tempID = temp.getAttribute("id");
     if (tempID == "bm_window_style") {
      temp.removeAttribute("id");
     } else {
      temp.setAttribute("id", tempID.replace("bm_window_style", ""));
     }     
    }
    
     selectedString_strikethroughText = range_strikethroughText.toString(); /* store as string       */     
     /* ensure selection is a text node                                                      */
     if (selectionParent_strikethroughText.nodeType === 3) { /* if it is a text node             */
      let curPar = selectionParent_strikethroughText.parentElement; /* store the parent element  */
      let outText = curPar.outerHTML;  /* select all of the styled element                   */
      let keepText = curPar.innerText; /* select only the text of styled element             */
      let checkIfStyleApplied = /* check if the style has already been applied               */
       currentStyleOpenTag_strikethroughText.replace(/[<>]/g, "").toUpperCase();
      
      /* account for  style attributes that may be applied intemplate                        */
      if (checkIfStyleApplied.indexOf(" ") > -1) {
        checkIfStyleApplied = /* extract only the tag name                                   */
         checkIfStyleApplied.substr(0, checkIfStyleApplied.indexOf(" "));
      }
      
      if (checkIfStyleApplied == curPar.tagName) { /* remove if already applied              */
        let grandParentOfSelection = curPar.parentElement; /* get tag nesting selection      */
        let curChildStyle = /* get all tag names used from top style configuration           */
         grandParentOfSelection.getElementsByTagName(curPar.tagName);
         
        for (j = 0; j < curChildStyle.length; j++) { /* loop with all tags and check text     */
          let curCheck = curChildStyle[j]; /* get each tag with configged style tag           */
          let text = curCheck.innerText;   /* extract the text from tag                       */         
          /* HOT-GLUE - makes a pretty good guess as to whether or not this is selection      */
          if (outText.indexOf(text) > -1) { /* out text - selection parent outerHTML          */
            curCheck.outerText = text; /* Replace outerText which removes stringed style      */
            /* end loop as this is probably the selected text and no more styled tags to rm   */
            break;
          } else {
            /* Do nothing - not the tag to remove                                             */
            let skip;
          }
        }
      } else {
      /* give parent a global style id                    */
      if (curPar.hasAttribute("id") == true) {
       let curID = curPar.id;
       if (curID.indexOf("bm_window_style") > -1) {              
        /* set the parents' id to global style id         */
        curPar.id = "bm_window_style";
       } else {
        /* append global style id to the current id value */
        curPar.id += " bm_window_style";
       }
      } else {
       /* set the parents' id to global style id */
       curPar.setAttribute("id", "bm_window_style");
      }       
    
      /* select by id to get parent element */
      parentIDWithSelectedText_strikethroughText = 
       document.getElementById("bm_window_style");
      /* apply styling to selection */  
      strikethroughTheSelectedText();
    }
   } 
  }
 };
 
 /* Style text using the ID added to parent element in getParentElementOfSelection_strikethroughText(). */
 const strikethroughTheSelectedText = () => {
  /* store the curren innerHTML to update with strikethrough text */
  let curInnerHTML = parentIDWithSelectedText_strikethroughText.innerHTML;

  /* wrap selection in HTML u tag                                          */
  let strikethroughStyleSelection = /* use variables defined at top and in main function    */
   currentStyleOpenTag_strikethroughText + selectedString_strikethroughText + currentStyleCloseTag_strikethroughText;
  
  /* if only one occurence of selected text in parent element */
  if (curInnerHTML.indexOf(selectedString_strikethroughText) == 
      curInnerHTML.lastIndexOf(selectedString_strikethroughText)) {
   /* replace selection with newly styled text  */
   curInnerHTML = curInnerHTML.replace(selectedString_strikethroughText, strikethroughStyleSelection);
   
   /* Update parent HTML with newly styled text */
   parentIDWithSelectedText_strikethroughText.innerHTML = curInnerHTML;
  } else {
   /* variable used so insertion is not duplicated */
   let curLengthOfText = selectedString_strikethroughText.length;   
   /* HOT-GLUE - make a good guess as to where index of current selection is within parent */
   var getCurIndex = () => {    
    /* Ensure parent is an element node */
    if (selectionParent_strikethroughText.nodeType === Node.ELEMENT_NODE) {
     return range_strikethroughText.startOffset;
    } else {
     return range_strikethroughText.startOffset;         
    }
   };
   let curIndex = getCurIndex(); /* HOT-GLUE CALL - get the guessed index             */
   var insertAtIndex = (orgStr, insStr, index, insCount) => { /* insert new strikethrough text */
    return orgStr.slice(0, index) + insStr + orgStr.slice(Number(index + insCount));
   };   
   /* update the parent HTML with text containg strikethrough selection */
   parentIDWithSelectedText_strikethroughText.innerHTML = 
    insertAtIndex(curInnerHTML, strikethroughStyleSelection, curIndex, curLengthOfText);
  }
  selection_strikethroughText = undefined;
  lastThreeKeys_strikethroughText = [];
 };

 /* Listen form key combo to strikethrough text. */
 const onKeyDown_strikethroughText = (event) => {
  keypressToBookmarklet_strikethroughText(event.key);  
 };
 
 /* Turn off: the page keeps whatever was struck through, and this file's key combo stops being
    read. What the bookmarklet wrote is the reader's own text now, so none of it is taken back. */
 const stopKeyDown_strikethroughText = () => {
  document.body.removeEventListener("keydown", onKeyDown_strikethroughText);
  state_strikethroughText.stop = null;
  lastThreeKeys_strikethroughText = [];
  console.log("Bookmarklet stopped:");
 };
 
 const addKeyDown_strikethroughText = () => { 
  document.body.addEventListener("keydown", onKeyDown_strikethroughText);
  state_strikethroughText.stop = stopKeyDown_strikethroughText;
 }; 
 
 /****************************************************************** 
   Listen for keydonw event, running main function and strike through selected
   text if the keyboard input is keyCombo_strikethroughText variable.
   A run that finds the run before it still listening turns that one off and
   stops there, rather than reading the combo twice: that is the second click
   a reader makes to put the bookmarklet away.
 *******************************************************************/ 
 if (state_strikethroughText.stop) {
  state_strikethroughText.stop();
  return;
 }
 addKeyDown_strikethroughText();
 console.log("Bookmarklet running:");
 
 /* Add alert event so that instructions for use are communicated. */
 if (alertWithInstructions_strikethroughText != undefined && 
     alertWithInstructions_strikethroughText == 1) {
  let alertText = 
        "INSTRUCTIONS:     \n"   + 
        "*************     \n"   +
        "Press '" + keyCombo_strikethroughText + "' to make selected text struck through.             \n" +
        "To remove press '" + keyCombo_strikethroughText + "' some of previous styled text. \n\n" +
        "For best results: \n\n" +
        " - Avoid selecting text with different sytling.   \n"     +
        " - Avoid selecting a word that is often repeated. \n"     +
        " - Press each key specified one at a time.        \n"     +
        " - If using with another style bookmarklet, press '"      + noPressKey_strikethroughText + "'\n" +
        "   button THREE times with NO text selected       \n"     +
        "   before styling another with a different style  \n"     +
        "   and key combo.                                 \n"     +
        " - If style is not applied, press just '" + 
        keyCombo_strikethroughText[keyCombo_strikethroughText.length-1] + "' again.";        
  alert(alertText);
 } 
})();