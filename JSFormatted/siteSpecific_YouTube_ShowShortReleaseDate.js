javascript:(function() {

 /* OPTIONAL - alert with instructions. */
 var alertInstructionsYoutTubeShortRelease = 1;

 /* Declare global variables. */
 var checkPageInitYoutTubeShortRelease, youTubeShortReleaseURINotice,
     factoidsYoutTubeShortRelease, releaseDateYoutTubeShortRelease,
     actionsIDYoutTubeShortRelease, putReleaseYoutTubeShortRelease,
     youTubeShortPath, youTubeShortURI, reloadYouTubeShortRelease;

 /* Define ready global variables. */
 youTubeShortPath = "https://www.youtube.com/shorts";
 youTubeShortURI  = location.href;
 youTubeShortReleaseURINotice = /* not on shorts page */
 `
  You must be watching "Shorts" for bookmarklet to start.
 `;

 /* HOT-GLUE variable values used for globals defined in support functions. */
 var hotGlueDescrClassYouTubeShortRelease = /* CLASS parent of description  */
  "ytwFactoidRendererFactoid";
 var hotGlueplaceDateYouTubeShortRelease = () => {
  /* DEPRECATED:
  actionsIDYoutTubeShortRelease = 
   document.getElementById("actions");
  */
  return document.getElementsByTagName("reel-action-bar-view-model");
 };

 /***********************SUPPORT FUNCTIONS***********************/
 /*
  Check if on a shorts page. A first visit serves the short's description
  a moment after the page, so the main function waits for it rather than
  reloading the page.
 */
 const runInitYoutTubeShortRelease = () => {
  if (reloadYouTubeShortRelease == undefined) { /* don't repeat alerts */
    if (location.href.indexOf(youTubeShortPath) > -1) {
      checkPageInitYoutTubeShortRelease = 1; /* on shorts page */
      return 0;
    } else {
      alert(youTubeShortReleaseURINotice);
      return 1;
    }
  }
 };

 /* End if bookmarklet has not been initialised.  */
 reloadYouTubeShortRelease = runInitYoutTubeShortRelease();

  runInitYoutTubeShortRelease();
 /* Define DOM global variables.         *****/
 const defineVarYoutTubeShortRelease = () => {
  /* select parent containing short description */
  factoidsYoutTubeShortRelease =
   document.getElementsByClassName(hotGlueDescrClassYouTubeShortRelease);

  /* placing before this item*/
  actionsIDYoutTubeShortRelease =
   hotGlueplaceDateYouTubeShortRelease();

  /* get release date - undefined until the description is on the page */
  releaseDateYoutTubeShortRelease = factoidsYoutTubeShortRelease[2] ?
   factoidsYoutTubeShortRelease[2].textContent : undefined;
 };

 /* Create and style HTML to hold date. *****/
 const makeDateElementYoutTubeShortRelease = () => {
  /* create element to store release date */
  putReleaseYoutTubeShortRelease =
   document.createElement("p");

  /* make presentable */
  putReleaseYoutTubeShortRelease
  .style.fontFamily = "Roboto";
  putReleaseYoutTubeShortRelease
  .style.fontWeight = "bold";
  putReleaseYoutTubeShortRelease
  .style.marginLeft = "10px";
  putReleaseYoutTubeShortRelease
  .style.marginBottom = "10px";
  putReleaseYoutTubeShortRelease
  .style.textAlign = "center";
  /* The pair, set together: a background with no colour beside it is a chip that reads on the
     light theme and vanishes into the page on the dark one, where the page behind it is already
     near black and the text is whatever the page gives it. YouTube's theme is a setting of the
     account rather than of the browser, so nothing about the browser says which one the reader is
     looking at, and an explicit pair is the whole answer and needs no signal at all.             */
  putReleaseYoutTubeShortRelease
  .style.background = "rgba(255, 255, 255, .85)";
  putReleaseYoutTubeShortRelease
  .style.color = "#0f0f0f";
  putReleaseYoutTubeShortRelease
  .style.borderRadius = "25px";
  putReleaseYoutTubeShortRelease
  .style.width = "50px";
  putReleaseYoutTubeShortRelease
  .style.height = "50px";
  putReleaseYoutTubeShortRelease
  .style.paddingTop = "12px";
  putReleaseYoutTubeShortRelease
  .style.boxSizing = "border-box";
  putReleaseYoutTubeShortRelease
  .style.fontSize = "9pt";
  putReleaseYoutTubeShortRelease
  .style.position = "absolute";
  putReleaseYoutTubeShortRelease
  .style.top = "0px";

  /* Give id to remove if duplicates */
  putReleaseYoutTubeShortRelease
  .id = "putReleaseYoutTubeShortRelease";
 };

 /* Add item to right of short. *************/
 const addRelDateYoutTubeShortRelease = () => {
  actionsIDYoutTubeShortRelease[0]
  .insertAdjacentElement("beforebegin", putReleaseYoutTubeShortRelease);

  /* Select again */
  putReleaseYoutTubeShortRelease =
   document.getElementById("putReleaseYoutTubeShortRelease");

  /* Narrow window - the action bar sits on the video, so lift the date above it. The chip carries
     its own background and text colour from the block above, in either theme, so the top is all
     this branch has left to set. */
  let barBoxYoutTubeShortRelease =
   actionsIDYoutTubeShortRelease[0].getBoundingClientRect();
  let dateBoxYoutTubeShortRelease =
   putReleaseYoutTubeShortRelease.getBoundingClientRect();
  if (dateBoxYoutTubeShortRelease.bottom > barBoxYoutTubeShortRelease.top) {
   putReleaseYoutTubeShortRelease.style.setProperty("top",
    (barBoxYoutTubeShortRelease.top - dateBoxYoutTubeShortRelease.bottom - 10) + "px");
  }

  /* check if year is at end or beginning */
  let atEndYear = /^[a-zA-Z]+ \d{5,}$/;
  let atStartYear = /^\d{4}.*$/;

  /* make easier to read */
  if (atEndYear.test(releaseDateYoutTubeShortRelease)) {
   releaseDateYoutTubeShortRelease = /* year is at end */
    releaseDateYoutTubeShortRelease.replace(/([0-9]{1,})([0-9]{4})$/g, "$1, $2");
  } else if (atStartYear.test(releaseDateYoutTubeShortRelease)) {
   releaseDateYoutTubeShortRelease = /* year is at start */
    releaseDateYoutTubeShortRelease.replace(/([0-9]{4})/g, "$1, ");
  }

  /* Put in text of short release date. */
  putReleaseYoutTubeShortRelease.innerText =
   releaseDateYoutTubeShortRelease;
 };

 /* Check if url for short changes. *************/
 const checkCurrentShort = () => {
  /* check url */
  if (location.href.indexOf(youTubeShortPath) == -1) {
   /* remove listeners */
   document.body.removeEventListener("click", showShortReleaseDate);
   /* end bookmarklet */
   return;
  } else {
   /* get short release date */
   let curShort = location.href; /* recheck uri */
   if (curShort == youTubeShortURI) {
    /* do nothing */
    let skip;
   } else {
    /* change short release date */
    showShortReleaseDate();
    youTubeShortURI = location.href; /* redefine for next check */
   }
  }
 };

 /***************************************************************
                          MAIN FUNCTION
 ****************************************************************/
 function showShortReleaseDate() {
  /* Wait for the description and action bar, which a first visit serves late. */
  let triesYoutTubeShortRelease = 0;
  let waitYoutTubeShortRelease = setInterval(function() {
   triesYoutTubeShortRelease++;
   defineVarYoutTubeShortRelease();

   /* Not on the page yet - try again, and leave the short alone after 10 seconds. */
   if (releaseDateYoutTubeShortRelease == undefined ||
       actionsIDYoutTubeShortRelease.length == 0) {
    if (triesYoutTubeShortRelease >= 20) {
     clearInterval(waitYoutTubeShortRelease);
    }
    return;
   }
   clearInterval(waitYoutTubeShortRelease);

   /* Check id that is made to remove if already placed. */
   putReleaseYoutTubeShortRelease =
    document.getElementById("putReleaseYoutTubeShortRelease");

   /* If already placed remove. */
   if (putReleaseYoutTubeShortRelease) {
    putReleaseYoutTubeShortRelease.remove();
   }

   /* Prep element to be inserted. */
   makeDateElementYoutTubeShortRelease();

   /* insert short release date */
   addRelDateYoutTubeShortRelease();

   /* Check every half a second for content loading. */
  }, 500);
 }

 /* Adds interval to check for uri change - kept on window so a second run reuses it. */
 var runShortReleaseURIInterval =
  "runShortReleaseURIInterval--__-unlikely_-_name-__--runShortReleaseURIInterval";

 /* Run if on a shorts page.          */
 if (reloadYouTubeShortRelease == 0) { /* on shorts page */
  /* add functionality */
  /* Show instructions if turned on. */
  if (alertInstructionsYoutTubeShortRelease == 1) {
    alert(`
    INSTRUCTIONS - YOUTUBE SHOW SHORT RELEASE DATE \n
    ********************************************** \n
    After first short has loaded, remaining shorts \n
    will be automatically updated with release date. \n
    `);
  }
  showShortReleaseDate();
  /* interval to update when short changes - one, however often it is run */
  clearInterval(window[runShortReleaseURIInterval]);
  window[runShortReleaseURIInterval] = setInterval(checkCurrentShort, 500);
 }
})();