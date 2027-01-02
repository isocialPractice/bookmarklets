javascript:(function(){
 /* CONFIG VARIABLES */
 var defaultPercentPageOffsetScrollToPercent = "50"; /* <-- CHANGE - the percentage the prompt offers. */

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* How far the page can scroll, which is what the percentage is a percentage of. A page no longer
    than the window scrolls nowhere, so every percentage of it is the top.                      */
 const scrollableHeightPageOffsetScrollToPercent = () => {
  let doc = document.documentElement, body = document.body;
  let full = Math.max(doc ? doc.scrollHeight : 0, body ? body.scrollHeight : 0);
  return Math.max(full - window.innerHeight, 0);
 };

 /* A percentage from what was typed: a bare number, or one written with a percent sign. Anything
    else is nothing, and a number over a hundred is the bottom of the page.                     */
 const readPercentPageOffsetScrollToPercent = (typed) => {
  let cleaned = String(typed).replace(/\s|%/g, "");
  if (!/^[0-9]+(\.[0-9]+)?$/.test(cleaned)) { return null; }
  let value = parseFloat(cleaned);
  return value > 100 ? 100 : value;
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function PageOffsetScrollToPercent() {
  let typed = prompt("Scroll to what percent of the page?", defaultPercentPageOffsetScrollToPercent);
  /* cancelled: the page stays exactly where the reader left it */
  if (typed === null) {
   console.log("Bookmarklet did not run:");
   return;
  }
  let percent = readPercentPageOffsetScrollToPercent(typed);
  if (percent === null) {
   alert("Enter a number from 0 to 100.");
   console.log("Bookmarklet did not run:");
   return;
  }
  window.scrollTo(0, Math.round(scrollableHeightPageOffsetScrollToPercent() * percent / 100));
  console.log("Bookmarklet running:");
 }
 PageOffsetScrollToPercent();
})();
