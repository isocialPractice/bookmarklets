javascript:(function(){
 /* CONFIG VARIABLES */
 var defaultMinutesTimerFocusTimer = "25"; /* <-- CHANGE - the length the prompt offers. */

 /* Declare global variables. */
 var hostTimerFocusTimer, readoutTimerFocusTimer, noteTimerFocusTimer, pauseButtonTimerFocusTimer; /* added elements */
 var endAtTimerFocusTimer = 0;     /* when the countdown reaches zero, as a clock reading */
 var leftPausedTimerFocusTimer = 0; /* milliseconds still to run, while paused */
 var tickTimerFocusTimer = null;   /* the once-a-second redraw */

 /* Define global variables. */
 var hostIDTimerFocusTimer = "timerFocusTimer--__-unlikely_-_name-__--timerFocusTimer";
 var stateKeyTimerFocusTimer = "timerFocusTimerState--__-unlikely_-_name-__--timerFocusTimerState";
 var partAttrTimerFocusTimer = "data-focus-timer"; /* names a panel part */
 var fontTimerFocusTimer = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var stateTimerFocusTimer = window[stateKeyTimerFocusTimer] || (window[stateKeyTimerFocusTimer] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleTimerFocusTimer = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeTimerFocusTimer = (tag, css, text) => {
  let el = document.createElement(tag);
  styleTimerFocusTimer(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Minutes from what was typed: a bare number, or one written with a minute sign. */
 const readMinutesTimerFocusTimer = (typed) => {
  let cleaned = String(typed).replace(/\s|'|min(ute)?s?/gi, "");
  if (!/^[0-9]+(\.[0-9]+)?$/.test(cleaned)) { return null; }
  return parseFloat(cleaned);
 };

 /* Milliseconds as mm:ss, counting a part second as a whole one, so the last second is shown. */
 const clockTimerFocusTimer = (ms) => {
  let whole = Math.ceil(ms / 1000);
  let mins = Math.floor(whole / 60), secs = whole % 60;
  return (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
 };

 /* What is left to run: the clock reading while running, what was kept while paused. */
 const leftTimerFocusTimer = () => {
  if (tickTimerFocusTimer === null) { return Math.max(leftPausedTimerFocusTimer, 0); }
  return Math.max(endAtTimerFocusTimer - Date.now(), 0);
 };

 /* Redraw the countdown, and stop it when the time is up. */
 const drawTimerFocusTimer = () => {
  let left = leftTimerFocusTimer();
  if (left <= 0) {
   readoutTimerFocusTimer.textContent = "Time is up";
   styleTimerFocusTimer(readoutTimerFocusTimer, { color: "#ff7b72" });
   pauseButtonTimerFocusTimer.disabled = true;
   stopTickTimerFocusTimer();
   return;
  }
  readoutTimerFocusTimer.textContent = clockTimerFocusTimer(left);
 };

 const startTickTimerFocusTimer = () => {
  if (tickTimerFocusTimer === null) { tickTimerFocusTimer = setInterval(drawTimerFocusTimer, 250); }
 };
 const stopTickTimerFocusTimer = () => {
  if (tickTimerFocusTimer !== null) { clearInterval(tickTimerFocusTimer); }
  tickTimerFocusTimer = null;
 };

 /* Pause keeps what is left; resume counts from now again. */
 const pauseTimerFocusTimer = () => {
  if (leftTimerFocusTimer() <= 0) { return; }
  if (tickTimerFocusTimer === null) {
   endAtTimerFocusTimer = Date.now() + leftPausedTimerFocusTimer;
   startTickTimerFocusTimer();
   pauseButtonTimerFocusTimer.textContent = "Pause";
  } else {
   leftPausedTimerFocusTimer = endAtTimerFocusTimer - Date.now();
   stopTickTimerFocusTimer();
   pauseButtonTimerFocusTimer.textContent = "Resume";
  }
  drawTimerFocusTimer();
 };

 /* One panel button. */
 const makeButtonTimerFocusTimer = (label, run) => {
  let b = makeTimerFocusTimer("button", {
   font: fontTimerFocusTimer, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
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

 /* Escape closes the timer. Every other key is the page's own. */
 const onKeyTimerFocusTimer = (e) => {
  if (e.key !== "Escape" || !stateTimerFocusTimer.exit) { return; }
  e.preventDefault();
  e.stopImmediatePropagation();
  stateTimerFocusTimer.exit();
 };

 /* The countdown, in a shadow root so the page's own rules never reach it, and letting every
    click through to the page except the ones on its own buttons.                            */
 const buildTimerFocusTimer = () => {
  hostTimerFocusTimer = makeTimerFocusTimer("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostTimerFocusTimer.id = hostIDTimerFocusTimer;
  let root = hostTimerFocusTimer.attachShadow({ mode: "open" });
  let panel = makeTimerFocusTimer("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": "240px", font: fontTimerFocusTimer,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "auto",
   cursor: "default", "user-select": "none", "text-align": "left"
  });
  panel.appendChild(makeTimerFocusTimer("div", { "font-weight": "600", "margin-bottom": "4px" }, "Timer - Focus Timer"));
  readoutTimerFocusTimer = makeTimerFocusTimer("div", {
   font: fontTimerFocusTimer, "font-size": "28px", "font-weight": "700", "line-height": "1.1",
   "font-variant-numeric": "tabular-nums", color: "#7ee787"
  }, "00:00");
  readoutTimerFocusTimer.setAttribute("role", "timer");
  readoutTimerFocusTimer.setAttribute(partAttrTimerFocusTimer, "left");
  /* said at the start, because a reload takes the timer with it and nothing would say why */
  noteTimerFocusTimer = makeTimerFocusTimer("div", { opacity: ".8", "margin-top": "2px" }, "A reload clears this timer");
  noteTimerFocusTimer.setAttribute(partAttrTimerFocusTimer, "note");
  pauseButtonTimerFocusTimer = makeButtonTimerFocusTimer("Pause", pauseTimerFocusTimer);
  pauseButtonTimerFocusTimer.setAttribute(partAttrTimerFocusTimer, "pause");
  panel.appendChild(readoutTimerFocusTimer);
  panel.appendChild(noteTimerFocusTimer);
  panel.appendChild(pauseButtonTimerFocusTimer);
  panel.appendChild(makeButtonTimerFocusTimer("Done", function() { stateTimerFocusTimer.exit(); }));
  root.appendChild(panel);
 };

 /* Turn off: the countdown stops and the panel goes. */
 const exitTimerFocusTimer = () => {
  stopTickTimerFocusTimer();
  window.removeEventListener("keydown", onKeyTimerFocusTimer, true);
  if (hostTimerFocusTimer && hostTimerFocusTimer.parentNode) { hostTimerFocusTimer.parentNode.removeChild(hostTimerFocusTimer); }
  hostTimerFocusTimer = null;
  stateTimerFocusTimer.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function TimerFocusTimer() {
  /* running already: the second click turns it off */
  if (stateTimerFocusTimer.exit) {
   stateTimerFocusTimer.exit();
   return;
  }
  let typed = prompt("How many minutes of focus?", defaultMinutesTimerFocusTimer);
  /* cancelled: nothing is added to the page */
  if (typed === null) {
   console.log("Bookmarklet did not run:");
   return;
  }
  let minutes = readMinutesTimerFocusTimer(typed);
  if (minutes === null) {
   alert("Enter a number of minutes.");
   console.log("Bookmarklet did not run:");
   return;
  }
  buildTimerFocusTimer();
  document.documentElement.appendChild(hostTimerFocusTimer);
  window.addEventListener("keydown", onKeyTimerFocusTimer, true);
  stateTimerFocusTimer.exit = exitTimerFocusTimer;
  endAtTimerFocusTimer = Date.now() + minutes * 60000;
  leftPausedTimerFocusTimer = minutes * 60000;
  startTickTimerFocusTimer();
  drawTimerFocusTimer();
  console.log("Bookmarklet running:");
 }
 TimerFocusTimer();
})();
