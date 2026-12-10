javascript:(function(){
 /* ---- settings: the one place a reader edits ---- */
 var useRawArrayAudioSimpleProfanityFilter = false; /* true: filter the words typed below, not the built-in list */
 var useBothListsAudioSimpleProfanityFilter = false; /* true: filter the words typed below and the built-in list together */
 var customWordListAudioSimpleProfanityFilter = []; /* for example ["heck", "darn"], read when either line above is true */
 var muteMsAudioSimpleProfanityFilter = 3000; /* how long each filtered word mutes the video, in milliseconds; 0 holds the mute for as long as a filtered word is on screen */
 var captionsAudioSimpleProfanityFilter = "maskLine"; /* the captions on screen: "mask", "hide", "hideLine" or "maskLine"; hiding holds even on a player that redraws them */

/*
 AUDIO - SIMPLE PROFANITY FILTER:
  One click and it is on. While a video plays, it mutes the video when the
  captions show a filtered word, for three seconds, and masks the word in the
  captions as ****. Every filtered word new on screen mutes again, so
  words close behind one another are each muted, and the mute ends early once
  no filtered word is left on screen. A word further along a caption that
  shows its whole line at once keeps the mute on until about when it is said.
  The settings at the top choose the words (the built-in list, your own, or
  both), how long a mute lasts (0: as long as a filtered word is on screen),
  and what the captions on screen do: "mask" masks the word, "hide" keeps the
  captions off the screen while the filter still reads them, "hideLine"
  hides a caption only while it holds a filtered word, and "maskLine" shows
  the captions only while the filter has the video muted, the word masked, so
  what was said under the mute can still be read. Each hides through a
  stylesheet of the filter's own, so it holds even on a player that writes
  its captions' style afresh with every line. A player whose caption layer has
  no telling name has it found by what captions do: the part of the player
  beside the video whose text turns over to a new line three times while it
  plays.
  YouTube's own censored captions, written [ __ ], are filtered too. Drag the
  badge anywhere on the page, off the player's own controls, and it stays
  where it was put on that site the next time it runs. The round button on
  its corner folds it down to that button alone, which still counts, says
  the count in its label, and opens it again; the next run starts it folded
  or open, the way it was left. Run it again, or press Off, and it puts back
  everything it changed. When the page moves on to another video, as a
  streaming site does between episodes, it starts again by itself, its count
  back at 0 and its badge where it was left. It reads the page's own address
  for that, on the page, since nothing outside the page can see it.
  It hears the words through the captions, the way the Advanced Profanity
  Filter browser extension (github.com/FrostCo/AdvancedProfanityFilter) does
  its audio muting: the video's own caption track, and the captions a player
  draws on the page. No code is taken from that project. No speech is
  analysed, and nothing leaves the page.
  The built-in list keeps harmless stand-in words, made into the filtered words
  when it runs. To take a word off, delete its line.
*/

 /* ---- built-in list: harmless stand-ins, made into the filtered words at run time ---- */
 var wordListAudioSimpleProfanityFilter = [
  { word: "as",      add: "s",           match: "whole", ends: ["es", "hole", "holes"] },
  { word: "bit",     add: "ch",          match: "start" },
  { word: "cant",    swap: ["a", "u"],   match: "start" },
  { word: "duck",    swap: ["d", "f"],   match: "any" },
  { word: "shut",    swap: ["u", "i"],   match: "any" },
  { word: "dam",     add: "n",           match: "any" },
  { word: "custard", swap: ["cu", "ba"], match: "start" },
  { word: "dock",    swap: ["o", "i"],   match: "whole", ends: ["s", "head", "heads"] },
  { word: "kiss",    swap: ["k", "p"],   match: "start" },
  { raw: "\\[\\s*_+\\s*\\]|\\(\\s*_+\\s*\\)|\\b_{2,}\\b", match: "any" } /* YouTube's own censoring, written [ __ ] */
 ];
 var badWordListAudioSimpleProfanityFilter = []; /* the filtered words, built by makeBadWordListAudioSimpleProfanityFilter */
 var noteAudioSimpleProfanityFilter = "";        /* a line for the badge, such as an empty custom list */

 /* ---- names this bookmarklet adds to the page ---- */
 var stateKeyAudioSimpleProfanityFilter = "--__-unlikely_-_name-__--AudioSimpleProfanityFilter";
 var badgeIdAudioSimpleProfanityFilter = "badge--__-unlikely_-_name-__--AudioSimpleProfanityFilter";
 var placeKeyAudioSimpleProfanityFilter = "--__-unlikely_-_name-__--AudioSimpleProfanityFilter-badge"; /* localStorage: where the badge was dropped */
 var dragSlopAudioSimpleProfanityFilter = 4; /* how far a press on the badge moves, in pixels, before it is a drag and not a click */
 var markAttrAudioSimpleProfanityFilter = "data-hidden--__-unlikely_-_name-__--audiosimpleprofanityfilter"; /* on a caption the filter hides */
 var learnAfterAudioSimpleProfanityFilter = 3; /* how many new lines a nameless caption layer shows before it is taken for one */
 var maskAudioSimpleProfanityFilter = "****";
 var hintDelayAudioSimpleProfanityFilter = 4000; /* how long to wait for a caption before asking for one */
 var charsPerSecondAudioSimpleProfanityFilter = 12; /* a little under the pace of speech, so a guess at when a word is said runs late, not early */
 var recentMaxAudioSimpleProfanityFilter = 40;      /* how many caption lines are kept, to tell a line that grows from a new one */
 var fontAudioSimpleProfanityFilter = "13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

 /************************************* SUPPORT FUNCTIONS *************************************/

 /* The filtered words: the built-in list, the custom list in its place, or both together, as the
    settings at the top ask. A custom list that holds no word leaves the built-in one in use. */
 const makeBadWordListAudioSimpleProfanityFilter = (list) => {
  if (badWordListAudioSimpleProfanityFilter.length > 0) {
   return badWordListAudioSimpleProfanityFilter; /* built already in this run */
  }
  let both = useBothListsAudioSimpleProfanityFilter === true;
  let custom = [];
  if (both || useRawArrayAudioSimpleProfanityFilter === true) {
   custom = customWordListAudioSimpleProfanityFilter
    .map((w) => String(w).trim().toLowerCase())
    .filter((w) => w !== "")
    .map((w) => ({ word: w, match: "start", ends: [] }));
   if (custom.length > 0 && !both) {
    badWordListAudioSimpleProfanityFilter = custom;
    return badWordListAudioSimpleProfanityFilter;
   }
   if (custom.length === 0) {
    noteAudioSimpleProfanityFilter = "The custom list is empty, so only the built-in list is in use.";
   }
  }
  /* swap first: an entry that adds nothing is not one that swaps; raw passes through as written */
  badWordListAudioSimpleProfanityFilter = list.map(function(e) {
   if (e.raw) { return { raw: e.raw, match: e.match, ends: [] }; }
   return {
    word: e.swap ? e.word.replace(e.swap[0], e.swap[1]) : e.word + (e.add || ""),
    match: e.match,
    ends: e.ends || []
   };
  }).concat(custom);
  return badWordListAudioSimpleProfanityFilter;
 };

 const escapeAudioSimpleProfanityFilter = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

 /* The pattern, with g, for finding each word and masking it. Only replace() and matchAll() use it,
    and both leave its lastIndex at 0, where test() or exec() would carry it from one call to the
    next. A raw entry is its own pattern, joined in unescaped and unwrapped. */
 const makePatternAudioSimpleProfanityFilter = (bad, flags) => new RegExp(bad.map((e) => {
  if (e.raw) { return e.raw; }
  const w = escapeAudioSimpleProfanityFilter(e.word);
  if (e.match === "any") { return "[a-z]*" + w + "[a-z]*"; }
  if (e.match === "whole") {
   return "\\b" + w + (e.ends.length > 0 ? "(?:" + e.ends.map(escapeAudioSimpleProfanityFilter).join("|") + ")?" : "") + "\\b";
  }
  return "\\b" + w + "[a-z]*";
 }).join("|"), flags);

 /* Style through the CSSOM, which a strict content security policy still allows. */
 const styleAudioSimpleProfanityFilter = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeAudioSimpleProfanityFilter = (tag, css, text) => {
  let el = document.createElement(tag);
  styleAudioSimpleProfanityFilter(el, css);
  if (text) { el.textContent = text; }
  return el;
 };

 /* Parent element, stepping out of a shadow root to its host. */
 const parentOfAudioSimpleProfanityFilter = (el) => {
  return el.parentElement || (el.getRootNode && el.getRootNode().host) || null;
 };

 /* Whether an element holds the video, its shadow roots included. */
 const holdsVideoAudioSimpleProfanityFilter = (el, video) => {
  for (let up = video; up; up = parentOfAudioSimpleProfanityFilter(up)) {
   if (up === el) { return true; }
  }
  return false;
 };

 /* The page's videos: the document first, then open shadow roots and frames from the same site.
    A frame from another site is out of reach, so it is counted rather than read. */
 const findVideosAudioSimpleProfanityFilter = (root, found) => {
  found = found || { videos: [], farFrames: 0 };
  root.querySelectorAll("video").forEach(function(el) { found.videos.push(el); });
  root.querySelectorAll("*").forEach(function(el) {
   if (el.shadowRoot) { findVideosAudioSimpleProfanityFilter(el.shadowRoot, found); }
  });
  root.querySelectorAll("iframe, frame").forEach(function(frame) {
   let inner = null;
   try { inner = frame.contentDocument; } catch (err) { inner = null; }
   if (inner) { findVideosAudioSimpleProfanityFilter(inner, found); } else { found.farFrames++; }
  });
  return found;
 };

 /* The player around a video: the nearest ancestor at least the video's size, then on up through
    any wrapper the same size as that, which is where a player draws its captions. */
 const playerOfAudioSimpleProfanityFilter = (video) => {
  let v = video.getBoundingClientRect(), el = parentOfAudioSimpleProfanityFilter(video), player = null;
  while (el && el !== document.documentElement) {
   let r = el.getBoundingClientRect();
   if (r.width >= v.width && r.height >= v.height) { player = el; break; }
   el = parentOfAudioSimpleProfanityFilter(el);
  }
  if (!player) { player = parentOfAudioSimpleProfanityFilter(video) || document.body; }
  for (let up = parentOfAudioSimpleProfanityFilter(player); up && up !== document.body && up !== document.documentElement; up = parentOfAudioSimpleProfanityFilter(up)) {
   let a = player.getBoundingClientRect(), b = up.getBoundingClientRect();
   if (Math.abs(a.width - b.width) > 2 || Math.abs(a.height - b.height) > 2) { break; }
   player = up;
  }
  return player;
 };

 /* Every text node in a node a mutation added. */
 const textNodesInAudioSimpleProfanityFilter = (node, out) => {
  if (node.nodeType === 3) { out.push(node); return out; }
  if (node.nodeType !== 1 && node.nodeType !== 11) { return out; }
  let walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), t;
  while ((t = walker.nextNode())) { out.push(t); }
  return out;
 };

 const isCaptionTrackAudioSimpleProfanityFilter = (t) => t.kind === "captions" || t.kind === "subtitles";

 /*************************************** THE FILTER ***************************************/

 /* The filtered words in a caption's text, line by line. Each is keyed by its line up to and
    including the word, so a line drawn again, or one that grows a word at a time, keeps the keys
    of the words it already showed, and only a word new on screen gets a key not seen before.
    lead guesses how long until the word is said, from how far it sits into the text just shown:
    past the longest line read before that this line starts with, or from the line's start. */
 const wordsInAudioSimpleProfanityFilter = (state, text, isCaption) => {
  let out = [];
  text.split("\n").forEach(function(raw) {
   let line = raw.replace(/\s+/g, " ").trim(), low = line.toLowerCase(), from = 0;
   if (line === "") { return; }
   state.recent.forEach(function(r) {
    if (r.length > from && low.indexOf(r) === 0) { from = r.length; }
   });
   Array.from(line.matchAll(state.mask)).forEach(function(m) {
    out.push({
     key: low.slice(0, m.index + m[0].length),
     lead: Math.max(0, m.index - from) / charsPerSecondAudioSimpleProfanityFilter * 1000
    });
   });
   if (isCaption && state.recent.indexOf(low) < 0) {
    state.recent.push(low);
    if (state.recent.length > recentMaxAudioSimpleProfanityFilter) { state.recent.shift(); }
   }
  });
  return out;
 };

 /* End this filter's mute. A video the reader muted is left as it is. */
 const releaseAudioSimpleProfanityFilter = (state, watch) => {
  clearTimeout(watch.capTimer);
  watch.capTimer = 0;
  watch.until = 0;
  if (watch.mutedByUs && watch.video.muted) { watch.video.muted = false; }
  watch.mutedByUs = false;
  revealAudioSimpleProfanityFilter(state);
 };

 /* The filtered words on screen now, against the ones on screen before. A word new on screen mutes
    the video for muteMs from when it is due to be said, and a word close behind another pushes
    that end later, never earlier. The mute ends then, or once no filtered word is left on screen,
    whichever is first. A word both ways in show, as a player that draws the video's own track
    does, is counted once: the larger of the two counts for each key is what is on screen. */
 const decideAudioSimpleProfanityFilter = (state, watch) => {
  if (!watch.video.isConnected) { forgetWatchAudioSimpleProfanityFilter(state, watch); return; } /* never mute a video that left the page */
  let now = new Map(), fresh = [], v = watch.video;
  [watch.domHits, watch.cueHits].forEach(function(hits) {
   let counts = new Map();
   hits.forEach(function(words) {
    words.forEach(function(w) {
     let n = (counts.get(w.key) || 0) + 1;
     counts.set(w.key, n);
     if (n > (watch.onScreen.get(w.key) || 0)) { fresh.push(w); }
     if (n > (now.get(w.key) || 0)) { now.set(w.key, n); }
    });
   });
  });
  watch.onScreen = now;
  if (fresh.length > 0) {
   if (!v.muted) {
    v.muted = true;
    watch.mutedByUs = true;
    revealAudioSimpleProfanityFilter(state);
   }
   if (watch.mutedByUs) {
    state.count++;
    showBadgeAudioSimpleProfanityFilter(state);
    let cap = Math.max(0, Number(muteMsAudioSimpleProfanityFilter) || 0);
    if (cap > 0) {
     let wait = cap + Math.max.apply(null, fresh.map((w) => w.lead));
     if (Date.now() + wait > watch.until) {
      watch.until = Date.now() + wait;
      clearTimeout(watch.capTimer);
      watch.capTimer = setTimeout(function() { releaseAudioSimpleProfanityFilter(state, watch); }, wait);
     }
    }
   }
  }
  if (now.size === 0) { releaseAudioSimpleProfanityFilter(state, watch); }
 };

 /* A caption has been read, so the badge stops asking for them. */
 const heardAudioSimpleProfanityFilter = (state, text) => {
  if (state.heard || !/[a-z]/i.test(text)) { return; }
  state.heard = true;
  showBadgeAudioSimpleProfanityFilter(state);
 };

 /* The caption-like elements around a text node inside the player, innermost first: text a player
    draws as captions, rather than a tooltip, a title or a menu, sits in a layer the player names as
    caption, subtitle, timedtext, text-track or cue. The climb stops at an element that holds the
    video, since a caption layer never does, while a player's own element can carry such a name
    (YouTube's carries ytp-modern-caption), and hiding it would hide the video. A layer learned by
    its changes counts as well. Every text the player adds is still filtered; this says whether the
    captions are on, and what to hide. */
 const captionLayersAudioSimpleProfanityFilter = (node, watch) => {
  let out = [], learned = watch.learned;
  for (let el = node.parentElement; el && el !== watch.player && !holdsVideoAudioSimpleProfanityFilter(el, watch.video); el = el.parentElement) {
   if (/caption|subtitle|timedtext|text-?track|cue/i.test(String(el.className) + " " + el.id)
    || (learned && (el === learned.el || (learned.selector && el.matches(learned.selector))))) { out.push(el); }
  }
  return out;
 };

 /* "mask", "hide", "hideLine" or "maskLine", as the setting at the top asks. */
 const captionsModeAudioSimpleProfanityFilter = () => {
  let m = String(captionsAudioSimpleProfanityFilter).toLowerCase();
  return m === "hide" ? "hide" : m === "hideline" ? "hideLine" : m === "maskline" ? "maskLine" : "mask";
 };

 /* Whether the captions are kept off the screen as a whole: always in "hide", and in "maskLine"
    whenever the filter's mute is not on. */
 const hidesCaptionsAudioSimpleProfanityFilter = (mode) => mode === "hide" || mode === "maskLine";

 /* Whether the filter set a track's mode, so Off may put the mode it had back: hidden by the
    filter, or shown by a mute in "maskLine". A mode the reader chose since is left alone. */
 const ownsModeAudioSimpleProfanityFilter = (state, t) => t.mode === "hidden" || (t.mode === "showing" && state.shownTracks.has(t));

 /* maskLine: the captions come back while the filter has a video muted, every filtered word in
    them masked, so what was said under the mute can be read, and go off again once the mute
    ends. Drawn captions come back by switching the filter's own sheets off, and a track it hides
    by its mode. Any other mode keeps the captions as they are. */
 const revealAudioSimpleProfanityFilter = (state) => {
  let on = captionsModeAudioSimpleProfanityFilter() === "maskLine" && state.watches.some((w) => w.mutedByUs);
  if (on === state.revealed) { return; }
  state.revealed = on;
  state.sheets.forEach(function(sheet) { if (sheet) { sheet.disabled = on; } });
  if (on) {
   state.modes.forEach(function(was, t) {
    if (t.mode === "hidden") {
     t.mode = "showing";
     state.shownTracks.add(t);
    }
   });
  } else {
   state.shownTracks.forEach(function(t) { if (t.mode === "showing") { t.mode = "hidden"; } });
   state.shownTracks.clear();
  }
 };

 /* Hiding the page cannot undo: one stylesheet for each document, built through the CSSOM and
    adopted by each root that holds a caption layer, so a player that writes its layer's own style
    afresh, display and all, still loses to its rule. An adopted sheet is not an injected <style>,
    so a strict content security policy allows it. Its first rule hides whatever carries the
    filter's mark; in "hide", a layer learned by its changes adds its own. */
 const sheetForAudioSimpleProfanityFilter = (state, doc) => {
  if (state.sheets.has(doc)) { return state.sheets.get(doc); }
  let sheet = null;
  try {
   sheet = new doc.defaultView.CSSStyleSheet();
   state.rules.forEach(function(rule) { sheet.insertRule(rule, sheet.cssRules.length); });
   sheet.disabled = state.revealed; /* made during a mute in "maskLine": off, as the others are */
  } catch (err) { sheet = null; }
  state.sheets.set(doc, sheet);
  return sheet;
 };
 const adoptSheetAudioSimpleProfanityFilter = (state, root) => {
  if (!root || state.adopted.has(root) || !("adoptedStyleSheets" in root)) { return; }
  let sheet = sheetForAudioSimpleProfanityFilter(state, root.nodeType === 9 ? root : root.ownerDocument);
  if (!sheet) { return; }
  try {
   root.adoptedStyleSheets = root.adoptedStyleSheets.concat([sheet]);
   state.adopted.set(root, sheet);
  } catch (err) { return; }
 };
 const addRuleAudioSimpleProfanityFilter = (state, rule) => {
  if (state.rules.indexOf(rule) >= 0) { return; }
  state.rules.push(rule);
  state.sheets.forEach(function(sheet) {
   if (!sheet) { return; }
   try { sheet.insertRule(rule, sheet.cssRules.length); } catch (err) { return; }
  });
 };

 /* Take a caption element off the screen by marking it for the sheet's rule, and put it back by
    taking the mark off. Marking again what the page redrew is how the mark holds. */
 const markAudioSimpleProfanityFilter = (state, el) => {
  if (!el.hasAttribute(markAttrAudioSimpleProfanityFilter)) { el.setAttribute(markAttrAudioSimpleProfanityFilter, ""); }
  state.marked.add(el);
  adoptSheetAudioSimpleProfanityFilter(state, el.getRootNode());
 };
 const unmarkAudioSimpleProfanityFilter = (state, el) => {
  el.removeAttribute(markAttrAudioSimpleProfanityFilter);
  state.marked.delete(el);
 };

 /* Whether an element sits inside another, stepping out of shadow roots on the way up. */
 const insideAudioSimpleProfanityFilter = (el, box) => {
  for (let up = el; up; up = parentOfAudioSimpleProfanityFilter(up)) {
   if (up === box) { return true; }
  }
  return false;
 };

 /* A control, a menu or a tooltip is never a caption, whatever its text does. */
 const isControlAudioSimpleProfanityFilter = (el) => /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)
  || /^(button|slider|menu|menuitem|tooltip|progressbar)$/.test(String(el.getAttribute("role") || "").toLowerCase());

 /* The branch beside the video a text sits in: the outermost element between the text and the
    element that holds the video. A text under a control on the way up has none. */
 const candidateOfAudioSimpleProfanityFilter = (node, watch) => {
  let el = node.parentElement, last = null;
  while (el && !holdsVideoAudioSimpleProfanityFilter(el, watch.video)) {
   if (isControlAudioSimpleProfanityFilter(el)) { return null; }
   last = el;
   el = parentOfAudioSimpleProfanityFilter(el);
  }
  return el ? last : null;
 };

 /* What an element is called, as one change of its text found it: its id, its class tokens, its
    title, and its aria and data attributes, the filter's own mark left out. */
 const namesOfAudioSimpleProfanityFilter = (el) => {
  let names = { id: el.id || "", classes: Array.from(el.classList), title: el.getAttribute("title") || "", aria: {}, data: {} };
  Array.from(el.attributes).forEach(function(a) {
   if (a.name === markAttrAudioSimpleProfanityFilter) { return; }
   if (a.name.indexOf("aria-") === 0) { names.aria[a.name] = a.value; }
   if (a.name.indexOf("data-") === 0) { names.data[a.name] = a.value; }
  });
  return names;
 };

 /* The first selector that held the same at every change, in this order: an id that is not digits
    alone, the class tokens common to all, the title, an aria attribute, a data attribute. One that
    matches an element holding the video, or anything outside the player, is passed over, and so is
    one that misses the layer. The empty string when none held. */
 const selectorForAudioSimpleProfanityFilter = (watch, el, seen) => {
  let first = seen[0], tries = [];
  const same = (pick) => seen.every((n) => pick(n) === pick(first));
  if (first.id && !/^\d+$/.test(first.id) && same((n) => n.id)) { tries.push("#" + CSS.escape(first.id)); }
  let common = first.classes.filter((c) => seen.every((n) => n.classes.indexOf(c) >= 0));
  if (common.length > 0) { tries.push(common.map((c) => "." + CSS.escape(c)).join("")); }
  if (first.title && same((n) => n.title)) { tries.push("[title=\"" + CSS.escape(first.title) + "\"]"); }
  ["aria", "data"].forEach(function(kind) {
   Object.keys(first[kind]).forEach(function(name) {
    if (same((n) => n[kind][name])) { tries.push("[" + CSS.escape(name) + "=\"" + CSS.escape(first[kind][name]) + "\"]"); }
   });
  });
  let root = el.getRootNode();
  for (let i = 0; i < tries.length; i++) {
   let found = [];
   try { found = Array.from(root.querySelectorAll(tries[i])); } catch (err) { continue; }
   if (found.indexOf(el) >= 0 && found.every((f) => !holdsVideoAudioSimpleProfanityFilter(f, watch.video) && insideAudioSimpleProfanityFilter(f, watch.player))) {
    return tries[i];
   }
  }
  return "";
 };

 const overlapsAudioSimpleProfanityFilter = (a, b) => a.width > 0 && a.height > 0
  && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

 /* A caption layer no name gives away, found by what captions do. While the video plays, each text
    the player changes counts for the branch beside the video it sits in, when it holds a letter,
    reads differently from that branch's last text once its digits are taken out (so a clock never
    counts), sits under no control, and the branch's box overlaps the video's. The first branch to
    show three such texts is the layer, the one with more changes when two get there at once. It
    is learned for this run only. A named layer needs none of this, and one that leaves the page is
    learned again. */
 const learnAudioSimpleProfanityFilter = (state, watch, nodes) => {
  if (watch.learned && !watch.learned.el.isConnected) {
   watch.learned = null;
   watch.candidates = new Map();
  }
  let v = watch.video;
  if (watch.learned || watch.named || v.paused || v.ended) { return; }
  let batch = new Set();
  nodes.forEach(function(node) {
   let mine = state.masked.get(node);
   if (!node.isConnected || !node.parentElement || (mine && node.nodeValue === mine.masked)) { return; }
   if (captionLayersAudioSimpleProfanityFilter(node, watch).length > 0) { watch.named = true; return; }
   let el = candidateOfAudioSimpleProfanityFilter(node, watch);
   if (el) { batch.add(el); }
  });
  if (watch.named) { return; }
  let box = v.getBoundingClientRect(), ready = [];
  batch.forEach(function(el) {
   let c = watch.candidates.get(el) || { last: "", texts: 0, changes: 0, seen: [] };
   watch.candidates.set(el, c);
   c.changes++;
   let text = String(el.textContent || "").replace(/\d+/g, "").replace(/\s+/g, " ").trim();
   if (!/\p{L}/u.test(text) || text === c.last || !overlapsAudioSimpleProfanityFilter(el.getBoundingClientRect(), box)) { return; }
   c.last = text;
   c.texts++;
   c.seen.push(namesOfAudioSimpleProfanityFilter(el));
   if (c.seen.length > learnAfterAudioSimpleProfanityFilter) { c.seen.shift(); }
   if (c.texts >= learnAfterAudioSimpleProfanityFilter) { ready.push({ el: el, c: c }); }
  });
  if (ready.length === 0) { return; }
  ready.sort((a, b) => b.c.changes - a.c.changes);
  let won = ready[0];
  watch.learned = { el: won.el, selector: selectorForAudioSimpleProfanityFilter(watch, won.el, won.c.seen) };
  watch.candidates = new Map();
  if (watch.learned.selector && hidesCaptionsAudioSimpleProfanityFilter(captionsModeAudioSimpleProfanityFilter())) {
   addRuleAudioSimpleProfanityFilter(state, watch.learned.selector + " { display: none !important; }");
   adoptSheetAudioSimpleProfanityFilter(state, won.el.getRootNode());
  }
 };

 /* A track the browser draws is not something css can reach, so it is hidden by its mode, and the
    mode it had is kept to put back. */
 const hideTrackAudioSimpleProfanityFilter = (state, t) => {
  if (t.mode !== "showing") { return false; }
  if (!state.modes.has(t)) { state.modes.set(t, t.mode); }
  t.mode = "hidden";
  return true;
 };

 /* The video's own caption track: read each active cue, and mask it where the track is showing. */
 const onCueAudioSimpleProfanityFilter = (state, watch) => {
  let mode = captionsModeAudioSimpleProfanityFilter();
  watch.cueHits = new Map();
  watch.tracks.forEach(function(entry) {
   let t = entry.track, lineHit = false;
   if (hidesCaptionsAudioSimpleProfanityFilter(mode) && !state.revealed) { hideTrackAudioSimpleProfanityFilter(state, t); }
   if (t.mode === "disabled" || !t.activeCues) { return; }
   Array.prototype.forEach.call(t.activeCues, function(cue) {
    if (typeof cue.text !== "string") { return; }
    let text = state.cueText.has(cue) ? state.cueText.get(cue) : cue.text;
    heardAudioSimpleProfanityFilter(state, text);
    let words = wordsInAudioSimpleProfanityFilter(state, text, true);
    if (words.length === 0) { return; }
    watch.cueHits.set(cue, words);
    lineHit = true;
    /* masked where it shows, and in "maskLine" before the mute shows it */
    if ((t.mode === "showing" || mode === "maskLine") && !state.cueText.has(cue)) {
     state.cueText.set(cue, cue.text);
     cue.text = cue.text.replace(state.mask, maskAudioSimpleProfanityFilter);
    }
   });
   /* hideLine: off the screen while a filtered cue is on, and back once it has gone */
   if (mode === "hideLine") {
    if (lineHit && hideTrackAudioSimpleProfanityFilter(state, t)) { watch.lineTracks.add(t); }
    if (!lineHit && watch.lineTracks.has(t)) {
     watch.lineTracks.delete(t);
     t.mode = "showing";
    }
   }
  });
  decideAudioSimpleProfanityFilter(state, watch);
 };

 const listenToTrackAudioSimpleProfanityFilter = (state, watch, track) => {
  if (!isCaptionTrackAudioSimpleProfanityFilter(track) || watch.tracks.some((e) => e.track === track)) { return; }
  let listener = function() { onCueAudioSimpleProfanityFilter(state, watch); };
  track.addEventListener("cuechange", listener);
  watch.tracks.push({ track: track, listener: listener });
 };

 /* Load the cues of the first caption track, without drawing them, when none is on. */
 const turnOnTrackAudioSimpleProfanityFilter = (state, watch) => {
  let tracks = Array.prototype.filter.call(watch.video.textTracks || [], isCaptionTrackAudioSimpleProfanityFilter);
  if (tracks.length === 0 || tracks.some((t) => t.mode === "showing" || t.mode === "hidden")) { return; }
  state.modes.set(tracks[0], tracks[0].mode);
  tracks[0].mode = "hidden";
 };

 /* Captions a player draws as page elements: test only the text a mutation adds or changes. */
 const checkTextAudioSimpleProfanityFilter = (state, watch, node) => {
  let parent = node.parentElement;
  if (!node.isConnected || !parent || (state.badge && state.badge.contains(node))) { return; }
  if (/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(parent.tagName)) { return; }
  let text = node.nodeValue || "", mine = state.masked.get(node);
  /* a line already masked, by this watch or by another whose player holds it too: not read again,
     and the words it held still count here */
  if (mine && text === mine.masked) {
   if (mine.words) { watch.domHits.set(node, mine.words); }
   return;
  }
  let layers = captionLayersAudioSimpleProfanityFilter(node, watch), mode = captionsModeAudioSimpleProfanityFilter();
  if (layers.length) { heardAudioSimpleProfanityFilter(state, text); }
  /* hide and maskLine: the whole caption layer off the screen, while the filter goes on reading it */
  if (hidesCaptionsAudioSimpleProfanityFilter(mode) && layers.length) { markAudioSimpleProfanityFilter(state, layers[layers.length - 1]); }
  let words = wordsInAudioSimpleProfanityFilter(state, text, layers.length > 0);
  if (words.length > 0) {
   let masked = text.replace(state.mask, maskAudioSimpleProfanityFilter);
   state.masked.set(node, { original: text, masked: masked, words: words });
   node.nodeValue = masked;
   watch.domHits.set(node, words);
   /* hideLine: the caption holding the word, until the word has gone */
   if (mode === "hideLine") {
    let line = layers[0] || node.parentElement;
    markAudioSimpleProfanityFilter(state, line);
    watch.lineEls.add(line);
   }
  } else {
   watch.domHits.delete(node);
   state.masked.delete(node); /* the page wrote over it, so there is nothing to put back */
  }
 };

 const onMutationsAudioSimpleProfanityFilter = (state, watch, records) => {
  let seen = [];
  records.forEach(function(rec) {
   if (rec.type === "characterData") { seen.push(rec.target); return; }
   rec.addedNodes.forEach(function(n) { textNodesInAudioSimpleProfanityFilter(n, seen); });
  });
  learnAudioSimpleProfanityFilter(state, watch, seen);
  seen.forEach(function(node) { checkTextAudioSimpleProfanityFilter(state, watch, node); });
  /* a line taken off the player no longer holds the mute */
  watch.domHits.forEach(function(words, node) {
   if (!node.isConnected) {
    watch.domHits.delete(node);
    state.masked.delete(node);
   }
  });
  watch.lineEls.forEach(function(el) {
   let holds = false;
   watch.domHits.forEach(function(words, node) { if (el.contains(node)) { holds = true; } });
   if (!holds) {
    watch.lineEls.delete(el);
    unmarkAudioSimpleProfanityFilter(state, el);
   }
  });
  decideAudioSimpleProfanityFilter(state, watch);
 };

 /* Both ways in, for one video. */
 const watchVideoAudioSimpleProfanityFilter = (state, video) => {
  if (state.watches.some((w) => w.video === video)) { return; }
  let watch = {
   video: video, player: playerOfAudioSimpleProfanityFilter(video), tracks: [],
   domHits: new Map(), cueHits: new Map(), onScreen: new Map(), mutedByUs: false, until: 0,
   observer: null, onVolume: null, onAddTrack: null, capTimer: 0, lineEls: new Set(), lineTracks: new Set(),
   candidates: new Map(), learned: null, named: false
  };
  state.watches.push(watch);

  /* The reader unmuting during this filter's mute is theirs to keep, until the next filtered word.
     A change of volume alone leaves the mute as it is, so it still ends on time. */
  watch.onVolume = function() {
   if (watch.mutedByUs && !video.muted) { releaseAudioSimpleProfanityFilter(state, watch); }
  };
  video.addEventListener("volumechange", watch.onVolume);

  if (video.textTracks) {
   turnOnTrackAudioSimpleProfanityFilter(state, watch);
   Array.prototype.forEach.call(video.textTracks, function(t) { listenToTrackAudioSimpleProfanityFilter(state, watch, t); });
   watch.onAddTrack = function(event) {
    listenToTrackAudioSimpleProfanityFilter(state, watch, event.track);
    turnOnTrackAudioSimpleProfanityFilter(state, watch);
   };
   video.textTracks.addEventListener("addtrack", watch.onAddTrack);
   if (hidesCaptionsAudioSimpleProfanityFilter(captionsModeAudioSimpleProfanityFilter()) && !state.revealed) {
    Array.prototype.forEach.call(video.textTracks, function(t) {
     if (isCaptionTrackAudioSimpleProfanityFilter(t)) { hideTrackAudioSimpleProfanityFilter(state, t); }
    });
   }
  }

  watch.observer = new MutationObserver(function(records) { onMutationsAudioSimpleProfanityFilter(state, watch, records); });
  watch.observer.observe(watch.player, { childList: true, subtree: true, characterData: true });
 };

 /* Let a watch go, as Off does for every watch: its observer and its listeners, its mute, and the
    modes of its video's tracks. */
 const dropWatchAudioSimpleProfanityFilter = (state, watch) => {
  if (watch.observer) { watch.observer.disconnect(); }
  watch.tracks.forEach(function(entry) {
   entry.track.removeEventListener("cuechange", entry.listener);
   if (state.modes.has(entry.track)) {
    if (ownsModeAudioSimpleProfanityFilter(state, entry.track)) { entry.track.mode = state.modes.get(entry.track); }
    state.modes.delete(entry.track);
    state.shownTracks.delete(entry.track);
   }
  });
  if (watch.onAddTrack && watch.video.textTracks) { watch.video.textTracks.removeEventListener("addtrack", watch.onAddTrack); }
  watch.video.removeEventListener("volumechange", watch.onVolume);
  releaseAudioSimpleProfanityFilter(state, watch);
 };

 /* A video that left the page takes its watch with it. A site that moves on to the next episode
    puts a new video in the same player, and the old watch, still seeing that player's captions,
    would mask them and mute a video nobody hears, while the new one played on. */
 const forgetWatchAudioSimpleProfanityFilter = (state, watch) => {
  let at = state.watches.indexOf(watch);
  if (at < 0) { return; }
  state.watches.splice(at, 1);
  dropWatchAudioSimpleProfanityFilter(state, watch);
  showBadgeAudioSimpleProfanityFilter(state);
 };

 /*************************************** THE BADGE ***************************************/

 /* What the badge says: on, how many times it has muted, and what it is waiting for. */
 const showBadgeAudioSimpleProfanityFilter = (state) => {
  if (!state.badge) { return; }
  let n = state.count, hint = "";
  state.countLine.textContent = "Muted " + n + (n === 1 ? " time" : " times");
  if (state.watches.length === 0 && state.farFrames > 0) {
   hint = "The player is in a frame from another site, out of this filter's reach.";
  } else if (state.watches.length === 0) {
   hint = "No video here yet. A video the page adds later is filtered too.";
  } else if (!state.heard && state.hintDue) {
   hint = "Turn captions on (CC) so the filter can read them.";
  }
  let mode = captionsModeAudioSimpleProfanityFilter();
  let notes = [noteAudioSimpleProfanityFilter, mode === "hide" ? "Captions are hidden while the filter reads them."
   : mode === "hideLine" ? "A caption with a filtered word is hidden while it shows."
   : mode === "maskLine" ? "Captions show only while the filter mutes, the word masked." : ""].filter(Boolean).join(" ");
  state.noteLine.textContent = notes;
  styleAudioSimpleProfanityFilter(state.noteLine, { display: notes && !state.collapsed ? "block" : "none" });
  state.hintLine.textContent = hint;
  styleAudioSimpleProfanityFilter(state.hintLine, { display: hint && !state.collapsed ? "block" : "none" });
  /* folded, the button's label is what says the count */
  let label = (state.collapsed ? "Open" : "Fold") + " the profanity filter, muted " + n + (n === 1 ? " time" : " times");
  state.foldButton.setAttribute("aria-label", label);
  state.foldButton.setAttribute("title", label);
  holdBadgeAudioSimpleProfanityFilter(state); /* a line more or less can carry it past the edge */
 };

 /* Open, the badge shows everything and its fold button sits half outside its top right corner, a
    minus in a white ring; folded, the badge is that button alone, a plus. */
 const paintFoldAudioSimpleProfanityFilter = (state) => {
  let folded = state.collapsed === true, fold = state.foldButton;
  [state.title, state.countLine, state.offButton].forEach(function(el) {
   styleAudioSimpleProfanityFilter(el, { display: folded ? "none" : "block" });
  });
  styleAudioSimpleProfanityFilter(state.badge, folded
   ? { padding: "0", background: "transparent", "box-shadow": "none", "border-radius": "10px" }
   : { padding: "8px 16px 8px 10px", background: "#1f2328", "box-shadow": "0 2px 8px rgba(0,0,0,.35)", "border-radius": "6px" });
  styleAudioSimpleProfanityFilter(fold, { position: folded ? "static" : "absolute" });
  fold.textContent = folded ? "+" : "-";
  fold.setAttribute("aria-expanded", folded ? "false" : "true");
  showBadgeAudioSimpleProfanityFilter(state);
 };

 /* Fold or open, keeping the fold button's top right corner where it is on screen, then hold the
    badge inside the window and keep the state with its place. */
 const setFoldAudioSimpleProfanityFilter = (state, folded) => {
  let fold = state.foldButton, before = fold.getBoundingClientRect();
  state.collapsed = folded;
  paintFoldAudioSimpleProfanityFilter(state);
  let r = state.badge.getBoundingClientRect(), after = fold.getBoundingClientRect();
  state.placed = { left: r.left + before.right - after.right, top: r.top + before.top - after.top };
  state.placed = holdBadgeAudioSimpleProfanityFilter(state);
  writePlaceAudioSimpleProfanityFilter(state);
 };

 /* Every listener the filter adds outside a watch, kept so Off and a second run take each away. */
 const listenAudioSimpleProfanityFilter = (state, target, type, fn) => {
  target.addEventListener(type, fn);
  state.listeners.push({ target: target, type: type, fn: fn });
 };

 /* Where the badge was dropped on this site, under a key named for the filter. Storage that throws,
    as it does in a sandboxed frame or with storage turned off, leaves the badge in its corner. */
 const readPlaceAudioSimpleProfanityFilter = () => {
  let saved = null;
  try { saved = JSON.parse(window.localStorage.getItem(placeKeyAudioSimpleProfanityFilter) || "null"); } catch (err) { return null; }
  if (!saved || typeof saved.left !== "number" || typeof saved.top !== "number" || !isFinite(saved.left) || !isFinite(saved.top)) { return null; }
  return { left: saved.left, top: saved.top, collapsed: saved.collapsed === true };
 };
 const writePlaceAudioSimpleProfanityFilter = (state) => {
  if (!state.placed) { return; }
  try {
   window.localStorage.setItem(placeKeyAudioSimpleProfanityFilter, JSON.stringify({
    left: state.placed.left, top: state.placed.top, collapsed: state.collapsed === true
   }));
  } catch (err) { return; }
 };

 /* A whole pixel from least to most, which is least where the window is too small for both. */
 const clampAudioSimpleProfanityFilter = (n, least, most) => {
  least = Math.ceil(least);
  most = Math.max(least, Math.floor(most));
  return Math.round(Math.min(Math.max(n, least), most));
 };

 /* Put the badge where it was dropped, in whole pixels, held inside the window with its fold button,
    which sits half outside its corner while it is open. The first time it leaves its corner: right
    and bottom go, and left and top, read from its box, take their place. */
 const holdBadgeAudioSimpleProfanityFilter = (state) => {
  let badge = state.badge, at = state.placed;
  if (!badge || !at) { return at; }
  let r = badge.getBoundingClientRect(), f = state.foldButton ? state.foldButton.getBoundingClientRect() : r;
  let root = document.documentElement;
  let wide = Math.min(window.innerWidth, root.clientWidth || window.innerWidth);
  let high = Math.min(window.innerHeight, root.clientHeight || window.innerHeight);
  let left = clampAudioSimpleProfanityFilter(at.left, r.left - Math.min(r.left, f.left), wide - (Math.max(r.right, f.right) - r.left));
  let top = clampAudioSimpleProfanityFilter(at.top, r.top - Math.min(r.top, f.top), high - (Math.max(r.bottom, f.bottom) - r.top));
  badge.style.removeProperty("right");
  badge.style.removeProperty("bottom");
  styleAudioSimpleProfanityFilter(badge, { left: left + "px", top: top + "px" });
  return { left: left, top: top };
 };

 /* A press on the badge, away from its buttons, that moves past dragSlop is a drag: the badge
    follows the pointer, captured so it follows it off the badge and over the page, and stays where
    it is let go. A press that never moves that far is a click, so the buttons still work. No press
    on the badge reaches the page, so a player listening on the document does not take a press on
    the badge for a press on the video. */
 const dragBadgeAudioSimpleProfanityFilter = (state) => {
  let badge = state.badge, press = null;
  /* The fold button can be dragged too. The capture sends the click that follows a press on it to
     the badge rather than the button, so a press on it that never moved is its click, read here. */
  const letGo = function(ev) {
   if (!press || ev.pointerId !== press.id) { return; }
   let moved = press.moving, onFold = press.onFold;
   press = null;
   styleAudioSimpleProfanityFilter(badge, { cursor: "grab" });
   if (badge.hasPointerCapture && badge.hasPointerCapture(ev.pointerId)) { badge.releasePointerCapture(ev.pointerId); }
   if (moved) { writePlaceAudioSimpleProfanityFilter(state); }
   if (!moved && onFold && ev.type === "pointerup") {
    /* a click that does reach the button, straight after, is this same press */
    state.pressFolded = true;
    setTimeout(function() { state.pressFolded = false; }, 0);
    setFoldAudioSimpleProfanityFilter(state, !state.collapsed);
   }
  };
  listenAudioSimpleProfanityFilter(state, badge, "pointerdown", function(ev) {
   let onButton = ev.target.closest ? ev.target.closest("button") : null;
   state.pressFolded = false;
   if (ev.button !== 0 || (onButton && onButton !== state.foldButton)) { return; }
   let r = badge.getBoundingClientRect();
   press = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, left: r.left, top: r.top, moving: false, onFold: onButton === state.foldButton };
   try { badge.setPointerCapture(ev.pointerId); } catch (err) { press.loose = true; }
  });
  listenAudioSimpleProfanityFilter(state, badge, "pointermove", function(ev) {
   if (!press || ev.pointerId !== press.id) { return; }
   let dx = ev.clientX - press.x, dy = ev.clientY - press.y;
   if (!press.moving && Math.abs(dx) <= dragSlopAudioSimpleProfanityFilter && Math.abs(dy) <= dragSlopAudioSimpleProfanityFilter) { return; }
   press.moving = true;
   styleAudioSimpleProfanityFilter(badge, { cursor: "grabbing" });
   state.placed = { left: press.left + dx, top: press.top + dy };
   state.placed = holdBadgeAudioSimpleProfanityFilter(state);
  });
  listenAudioSimpleProfanityFilter(state, badge, "pointerup", letGo);
  listenAudioSimpleProfanityFilter(state, badge, "pointercancel", letGo);
  ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach(function(type) {
   listenAudioSimpleProfanityFilter(state, badge, type, function(ev) { ev.stopPropagation(); });
  });
  listenAudioSimpleProfanityFilter(state, window, "resize", function() { holdBadgeAudioSimpleProfanityFilter(state); });
 };

 const makeBadgeAudioSimpleProfanityFilter = (state) => {
  let badge = makeAudioSimpleProfanityFilter("div", {
   position: "fixed", right: "12px", bottom: "12px", "z-index": "2147483647", width: "max-content", "max-width": "300px",
   padding: "8px 16px 8px 10px", background: "#1f2328", color: "#ffffff", font: fontAudioSimpleProfanityFilter,
   "border-radius": "6px", "box-shadow": "0 2px 8px rgba(0,0,0,.35)", "text-align": "left",
   "touch-action": "none", cursor: "grab", "user-select": "none", "-webkit-user-select": "none"
  });
  badge.id = badgeIdAudioSimpleProfanityFilter;
  badge.setAttribute("role", "status");
  /* the fold button: round, a 2px white ring on the badge's own dark fill, half outside its corner */
  let fold = makeAudioSimpleProfanityFilter("button", {
   display: "block", position: "absolute", top: "-10px", right: "-10px", width: "20px", height: "20px",
   margin: "0", padding: "0", "box-sizing": "border-box", border: "2px solid #ffffff", "border-radius": "10px",
   background: "#1f2328", color: "#ffffff", font: "700 14px/16px Arial,Helvetica,sans-serif", "text-align": "center",
   "box-shadow": "0 1px 4px rgba(0,0,0,.45)", cursor: "pointer"
  }, "-");
  fold.type = "button";
  fold.setAttribute("aria-expanded", "true");
  /* a click that comes with no press, as Enter or Space gives, folds it here */
  listenAudioSimpleProfanityFilter(state, fold, "click", function() {
   if (state.pressFolded) { state.pressFolded = false; return; }
   setFoldAudioSimpleProfanityFilter(state, !state.collapsed);
  });
  state.foldButton = badge.appendChild(fold);
  state.title = badge.appendChild(makeAudioSimpleProfanityFilter("strong", { display: "block", "font-weight": "600" }, "Profanity filter on"));
  state.countLine = badge.appendChild(makeAudioSimpleProfanityFilter("span", { display: "block" }));
  state.noteLine = badge.appendChild(makeAudioSimpleProfanityFilter("span", { display: "none", "margin-top": "4px" }));
  state.hintLine = badge.appendChild(makeAudioSimpleProfanityFilter("span", { display: "none", "margin-top": "4px" }));
  let off = makeAudioSimpleProfanityFilter("button", {
   display: "block", "margin-top": "6px", padding: "2px 10px", font: fontAudioSimpleProfanityFilter,
   color: "#1f2328", background: "#ffffff", border: "0", "border-radius": "4px", cursor: "pointer"
  }, "Off");
  off.type = "button";
  listenAudioSimpleProfanityFilter(state, off, "click", function() { state.stop(); });
  state.offButton = badge.appendChild(off);
  (document.body || document.documentElement).appendChild(badge);
  state.badge = badge;
  dragBadgeAudioSimpleProfanityFilter(state);
  /* where it was left, open or folded */
  let saved = readPlaceAudioSimpleProfanityFilter();
  state.collapsed = !!(saved && saved.collapsed);
  paintFoldAudioSimpleProfanityFilter(state);
  state.placed = saved ? { left: saved.left, top: saved.top } : null;
  holdBadgeAudioSimpleProfanityFilter(state);
 };

 /* Off, and a second run: put back every change, then take the badge away. */
 const stopAudioSimpleProfanityFilter = () => {
  let state = window[stateKeyAudioSimpleProfanityFilter];
  if (!state) { return; }
  delete window[stateKeyAudioSimpleProfanityFilter];
  clearTimeout(state.hintTimer);
  state.listeners.forEach(function(l) { l.target.removeEventListener(l.type, l.fn); });
  state.listeners = [];
  clearInterval(state.addressTimer);
  clearTimeout(state.addressHold);
  if (state.pageObserver) { state.pageObserver.disconnect(); }
  state.watches.forEach(function(watch) { dropWatchAudioSimpleProfanityFilter(state, watch); });
  state.watches = [];
  state.marked.forEach(function(el) { el.removeAttribute(markAttrAudioSimpleProfanityFilter); });
  state.marked.clear();
  state.adopted.forEach(function(sheet, root) {
   try { root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== sheet); } catch (err) { return; }
  });
  state.adopted.clear();
  state.modes.forEach(function(was, track) { if (ownsModeAudioSimpleProfanityFilter(state, track)) { track.mode = was; } });
  state.cueText.forEach(function(original, cue) { cue.text = original; });
  state.masked.forEach(function(m, node) {
   if (node.isConnected && node.nodeValue === m.masked) { node.nodeValue = m.original; }
  });
  if (state.badge && state.badge.parentNode) { state.badge.parentNode.removeChild(state.badge); }
 };

 /************************************** ANOTHER VIDEO **************************************/

 /* Whether a new address names another video than the old one: the path changed, or a query value
    that names a video changed, came or went. Such a value is digits alone, as an episode or a track
    number is, or one under v, id, video, episode or ep. The hash, a time (t, time, start) and any
    other value are the same video. */
 const anotherVideoAudioSimpleProfanityFilter = (from, to) => {
  let a = null, b = null;
  try { a = new URL(from); b = new URL(to); } catch (err) { return false; }
  if (a.origin !== b.origin || a.pathname !== b.pathname) { return true; }
  const named = (u) => {
   let out = {};
   u.searchParams.forEach(function(value, key) {
    if (/^(t|time|start)$/i.test(key)) { return; }
    if (/^(v|id|video|episode|ep)$/i.test(key) || /^\d+$/.test(value)) { out[key] = value; }
   });
   return out;
  };
  let na = named(a), nb = named(b);
  return Object.keys(na).concat(Object.keys(nb)).some((k) => na[k] !== nb[k]);
 };

 /* The address moved. Once it has held still for a second, an address that names another video
    starts the filter again, as a second and a third run would: Off, then on, the count from 0, the
    videos and their players found afresh, and the badge back where it was left. Any other change
    is the same video, and the new address is what the next one is compared with. */
 const addressMovedAudioSimpleProfanityFilter = (state) => {
  if (location.href === state.addressSeen) { return; }
  state.addressSeen = location.href;
  clearTimeout(state.addressHold);
  state.addressHold = setTimeout(function() {
   if (window[stateKeyAudioSimpleProfanityFilter] !== state) { return; }
   let from = state.address;
   state.address = location.href;
   if (!anotherVideoAudioSimpleProfanityFilter(from, state.address)) { return; }
   stopAudioSimpleProfanityFilter();
   mainAudioSimpleProfanityFilter();
  }, 1000);
 };

 /* Read on the page, where the address is: the Navigation API's own event where the browser has it,
    and popstate, else a look once a second. A Web Worker could not see the page's address, and one
    made from this code would be code loaded at run time; history.pushState is the page's own, so it
    is never wrapped. Off takes all of it away, so nothing starts again after it. */
 const watchAddressAudioSimpleProfanityFilter = (state) => {
  state.address = state.addressSeen = location.href;
  const moved = function() { addressMovedAudioSimpleProfanityFilter(state); };
  if (window.navigation && typeof window.navigation.addEventListener === "function") {
   listenAudioSimpleProfanityFilter(state, window.navigation, "currententrychange", moved);
  } else {
   state.addressTimer = setInterval(moved, 1000);
  }
  listenAudioSimpleProfanityFilter(state, window, "popstate", moved);
 };

 /*************************************** MAIN FUNCTION ***************************************/
 function mainAudioSimpleProfanityFilter() {
  if (window[stateKeyAudioSimpleProfanityFilter]) {
   window[stateKeyAudioSimpleProfanityFilter].stop(); /* a second run turns it off */
   return;
  }
  let bad = makeBadWordListAudioSimpleProfanityFilter(wordListAudioSimpleProfanityFilter);
  let state = window[stateKeyAudioSimpleProfanityFilter] = {
   stop: stopAudioSimpleProfanityFilter,
   mask: makePatternAudioSimpleProfanityFilter(bad, "gi"),
   watches: [], farFrames: 0, count: 0, heard: false, hintDue: false, hintTimer: 0, recent: [],
   modes: new Map(), cueText: new Map(), masked: new Map(), pageObserver: null,
   marked: new Set(), sheets: new Map(), adopted: new Map(), rules: ["[" + markAttrAudioSimpleProfanityFilter + "] { display: none !important; }"],
   revealed: false, shownTracks: new Set(),
   badge: null, countLine: null, noteLine: null, hintLine: null, listeners: [], placed: null,
   title: null, offButton: null, foldButton: null, collapsed: false, pressFolded: false,
   address: "", addressSeen: "", addressTimer: 0, addressHold: 0
  };
  makeBadgeAudioSimpleProfanityFilter(state);

  let found = findVideosAudioSimpleProfanityFilter(document);
  state.farFrames = found.farFrames;
  found.videos.forEach(function(video) { watchVideoAudioSimpleProfanityFilter(state, video); });

  /* A video the page adds later, as a page that loads its player on a click does, and one the page
     takes away, whose watch goes with it. */
  state.pageObserver = new MutationObserver(function(records) {
   let before = state.watches.length;
   records.forEach(function(rec) {
    rec.removedNodes.forEach(function(n) {
     if (n.nodeType !== 1) { return; }
     state.watches.slice().forEach(function(w) {
      if (!w.video.isConnected && (n === w.video || n.contains(w.video))) { forgetWatchAudioSimpleProfanityFilter(state, w); }
     });
    });
    rec.addedNodes.forEach(function(n) {
     if (n.nodeType !== 1) { return; }
     if (n.tagName === "VIDEO") { watchVideoAudioSimpleProfanityFilter(state, n); }
     n.querySelectorAll("video").forEach(function(v) { watchVideoAudioSimpleProfanityFilter(state, v); });
    });
   });
   if (state.watches.length !== before) { showBadgeAudioSimpleProfanityFilter(state); }
  });
  state.pageObserver.observe(document.documentElement, { childList: true, subtree: true });
  watchAddressAudioSimpleProfanityFilter(state);

  state.hintTimer = setTimeout(function() {
   state.hintDue = true;
   showBadgeAudioSimpleProfanityFilter(state);
  }, hintDelayAudioSimpleProfanityFilter);
  showBadgeAudioSimpleProfanityFilter(state);
 }

 mainAudioSimpleProfanityFilter();
})();
