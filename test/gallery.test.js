// *********************************************************************************************** //
// gallery.test                                                                                    //
// Check the deployed gallery and the five examples it frames behave as a reader needs them to.     //
// *********************************************************************************************** //
// Run with node --test test/gallery.test.js, which npm test does after pages.test.js. The file is
// named rather than discovered, for the reason harness.test.js and pages.test.js are: node --test
// treats every .js file under a folder called test as a test file, and test/fixtures/bookmarklets
// holds fourteen that are bookmarklets.
//
// index.html and the five examples/ pages are the whole of the deployed site, and until this file
// nothing opened either: test/pages.test.js covers test/fixtures/pages/ only. Four defects sat in
// them while the suite stayed green. The slide show clicked a link whose target is the frame, and a
// frame navigation is a session history entry, so the page grew one entry every three seconds and
// Back rewound the show instead of leaving the gallery. It clicked every anchor on the page, so one
// without that target navigated the top level away from the site. Three of the five examples opened
// on a bare doctype and rendered in quirks mode, none of them named its language, every one skipped
// h1 to h3, and all five carried the same title and the same h1.
//
// A fifth sat in the two examples that hold a table: the box added to stop the article dragging
// sideways carried no tabindex and no role, so Tab never landed on it and the columns held out of
// view could not be reached without a pointer.
//
// The fifth's guards press the keys as well as reading the markup, because the attributes and the
// behaviour can part company: a box carrying tabindex and role that the page scrolls past, or that
// the arrow keys do not move, reads as repaired and is not.
//
// A sixth was in the ring that stop is drawn with. These five pages carry a background on their
// body, which propagates to the canvas, so each is painted near-white whatever scheme the reader
// asks for - while a dark branch recoloured the ring alone, for a surface that never arrives. Read
// as painted, the dark scheme gave 2.42:1 where WCAG 1.4.11 asks 3:1, and the light scheme 4.97:1,
// so the dark branch made the ring harder to see than no branch at all.
//
// The sixth's guard reads pixels, because a declared colour cannot say what surface it landed on: a
// clip of the box is shot focused and shot again unfocused, and the difference is the ring and the
// page behind it. Its companion asserts the surface is two surfaces - one per scheme - which is the
// whole reason the ring carries two colours.
//
// It asserted the opposite until 12.02.2026, and was right to. These five were saved before the
// color-scheme meta the bookmarklet added on 11.25.2026 and carried neither it nor a dark rule, so
// the background on their body composited over a canvas that never darkened and they were painted
// rgb(249,250,250) whatever the reader asked for - one surface, and one ring colour right for it.
// They carry the meta and the dark block now, by an edit rather than a re-save, since re-running
// the bookmarklet wants the original answers on a signed-in site. So the canvas here is the canvas
// test/paste-ready.test.js reads on the page the bookmarklet writes, rgb(249,250,250) in light and
// rgb(19,20,20) in dark, and the ring, the badge's border, the heading's rule, the table's grid and
// the code block's edge are each read against the surface their own scheme paints.
//
// That ring is read twice, because a reader meets it two ways and neither stands for the other: on
// the example opened on its own, and on the example as index.html frames it, which is how the
// deployed site shows it. The framed reading is also split by side, since the frame is the one thing
// that could take a side of the ring away, and a mean colour over the whole clip reads the same
// whether four sides were painted or three.
//
// A seventh was in the corner badge the saved page carries its byline on. The block is a share of
// the page wide and its label was a fixed 12pt, so the two parted company as the page narrowed: at a
// phone width the words were painted outside the black shape they are written on, white on a
// near-white page, and what was left of them landed on the h1 beside it. The guard above passes
// here, and correctly: it skips every run inside the block as the block's own text, so a label that
// leaves the block is invisible to it.
//
// The seventh's companion reads the block's own runs twice over - against the block's painted box,
// and against the heading's runs - on the example opened on its own and on the example as the
// gallery frames it. Both failed, and the framed one by more: there the label ended 21px and 31px
// past the block's right edge and covered 8x17px and 18x5px of the h1, against 8px and 18px past
// the edge and 3x5px of the h1 on the page opened on its own. The frame is 330px of a 390px
// viewport and lays the example out in 328px of that.
//
// The seventh's own sweep steps each example's layout width from 320px to 1600px and reads how far
// the label's last run is from the curve the block is clipped by. That is a distance, and a
// distance cannot say what the label says, so four ways of being wrong sat inside its shape and
// passed it: a word the wrap cut in half, a line that stopped starting where the icon above it
// starts, a wrap that came and went twice as the page widened, and five inline copies of the rule
// that had drifted apart. The label is read as words at the same widths, in the same loop, which is
// what makes it one more evaluate a width rather than a second sweep of the five pages.

// What this file holds are the guards for those, measured from the rendered page. The wider gallery
// reading - the sizing interval, the navigation and frame at three widths, Tab order, the slide
// show pause control - is the roadmap item under ## Test Harness in TODO.md, which proposes the
// rest of the driver in .tmp/ui-ux-gallery/ be promoted here beside these.

var test = require("node:test");
var assert = require("node:assert");
var fs = require("node:fs");
var path = require("node:path");
var playwright = require("playwright");

var root = path.resolve(__dirname, "..");
var origin = "https://gallery.test";

var types = {
 ".html": "text/html; charset=utf-8",
 ".css": "text/css; charset=utf-8",
 ".js": "text/javascript; charset=utf-8",
 ".svg": "image/svg+xml",
 ".png": "image/png",
 ".gif": "image/gif"
};

// The five pages the gallery frames, each with the word its own title has to carry. All five shared
// one title and one h1 until 11.20.2026, so in a tab, in history and in a bookmark they could not
// be told apart.
var EXAMPLES = [
 { file: "chatGPT_Bookmark_Schedule.html", names: "Schedule" },
 { file: "chatGPT_Bookmark_BroadwayMusical.html", names: "Broadway" },
 { file: "chatGPT_Bookmark_GreenMarketing.html", names: "Green" },
 { file: "chatGPT_Bookmark_IntroToComputerScience.html", names: "Computer Science" },
 { file: "chatGPT_Bookmark_SocialMediaMarketing.html", names: "Social Media" }
];

// A desktop width and a phone width. The table defect showed at the phone width alone: the document
// was 766px wide in a 390px viewport, and the reader dragged the whole article sideways.
var VIEWPORTS = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];

// Two full cycles of the five example links at three seconds each, and a little over. The old slide
// show added a history entry every tick and reached every anchor on the page within one cycle, so a
// wait this long is what makes either defect unmistakable rather than marginal.
var WATCH_MS = 30000;

// The widths the gallery's own layout is read at: a desktop, a narrow laptop, and a phone. The
// phone width is the one the absolutely positioned navigation and the floated frame failed at, each
// laid over the other; 1024 is the width either side of the stacking break worth reading, since the
// grid stacks below 760.
var GALLERY_WIDTHS = [1280, 1024, 390];

// Long enough for two advances at three seconds, and a little over, which is what makes "it stopped"
// and "it is between ticks" different readings.
var SHOW_WATCH_MS = 7400;

// The two examples the sizing is read with: the tallest of the five and the shortest. A frame left
// at the height of the page before is only visible as a defect when the two differ, so the pair is
// named rather than taken in file order.
var TALLEST = "chatGPT_Bookmark_IntroToComputerScience";
var SHORTEST = "chatGPT_Bookmark_Schedule";

// The href the appended anchor points at. Nothing serves it, and that is the point: a 404 is still
// a navigation, so if the slide show clicks it the top level leaves /index.html and says so.
var APPENDED = "/appended-anchor-should-never-be-clicked.html";

// The one page served that is not a file in the repository: somewhere for Back to land, so a press
// of it can be told apart from a press that only rewound the slide show.
var BEFORE = "/start.html";

// How far two pixels must differ, in any channel, to count as changed between the shot with the box
// focused and the shot with focus taken off it. Eight is past the noise a lossless screenshot does
// not carry and well under the step from the page to a ring drawn over it.
var CHANGED = 8;

// The contrast a focus indicator owes the colour behind it (WCAG 1.4.11), and the two schemes a
// reader can ask for. Until 11.22.2026 the dark scheme drew the ring at 2.42:1 on these five pages:
// none of them darkens, since the background on its body propagates to the canvas and no
// color-scheme meta was saved with it, and the ring alone was recoloured for a dark surface, so the
// dark branch made it harder to see rather than easier.
var RING_CONTRAST = 3;

// How far the two canvases must differ, in any channel, to count as two surfaces rather than one.
// test/paste-ready.test.js reads the same figure off the page the bookmarklet writes: light paints
// rgb(249,250,250) and dark rgb(19,20,20), 230 apart, so anything near a channel's whole range is
// two surfaces and a handful of levels is one surface read twice.
var SCHEMES_APART = 16;
var SCHEMES = ["light", "dark"];

// The widths the byline block's own layout is stepped across, and the step between them. The two
// readings above are taken at 390px and at 1280px, and the defect this one answers lies between
// them: at 840px to 849px and at 1191px to 1199px of the example's own layout width the label just
// fits on one line, so its tail reaches the block's rounded corner and the overflow that clips
// there took the end of the final letter off. A 1px step is what makes a band ten widths wide
// visible at all, and 1281 of them are read in a second.
//
// The range is of the example's own layout width rather than of a window, so it covers the example
// as index.html frames it too: the frame lays an example out narrower than the viewport holding it,
// and every width it can hand an example inside this range is a width stepped here. A viewport of
// 1137px to 1146px laid one out at 840px to 847px, and 1576px to 1584px at 1191px to 1197px.
var CORNER_WIDTHS = { from: 320, to: 1600, step: 1 };

// The three layouts the corner badge takes across that range, in the order a widening page brings
// them. The block is a share of the page wide and the icon on it is a fixed 41px, so the label's
// room grows faster than the label does: at a phone width it goes under the icon and wraps, then
// fits under it on one line, then fits beside it. On the five pages committed here the changes fall
// at 884px and at 1231px of the example's own layout width.
//
// The order is asserted as well as the set, because a wrap that comes and goes - one line at 900px,
// two at 950px, one again at 1000px - is a defect a reader watching a window resize sees and a
// reading of any one width cannot. Three shapes, one run each, is what says it happens once.
var BADGE_SHAPES = ["stacked under the icon", "on one line under the icon",
 "on one line beside the icon"];

// The contrast the corner badge's own 2px border owes the canvas beside it. It is 1.4.11 again
// rather than 1.4.3: the border is the block's outline and the 80px rounded corner that is the
// shape of the badge, so under it the block has no edge and no corner however well the white label
// on it reads. The four readings of this block above are all of where the label sits inside it, and
// none of them is of whether the block reads against what is behind it.
var BADGE_CONTRAST = 3;

// The contrast a run of words owes the surface it is painted on, and the contrast an edge that is a
// control's whole outline owes what is behind it. The first is WCAG 1.4.3 at this page's sizes, the
// second 1.4.11 again, which is the figure RING_CONTRAST and BADGE_CONTRAST already carry. Both are
// read once per scheme, because a value chosen for a white page is read on whatever the reader's
// scheme actually paints: #021 is 16.98:1 on white and 1.07:1 on the near-black canvas, and nothing
// about the declaration changes between the two.
var TEXT_CONTRAST = 4.5;
var EDGE_CONTRAST = 3;

// How far a wash or a quiet edge must stand off what is behind it to have been drawn at all. Asking
// 3:1 of either would be asking this page to stop drawing a key as a key: #d1d9e0 on the wash is
// 1.26:1 in light and #3d444d on it 1.58:1 in dark, and both are the edge a reader reads as a key.
// What is read of them is that something is there. Measured on 12.03.2026 at 1280px: the code and
// kbd wash composites to rgb(240,241,242) on the light canvas and rgb(34,36,38) on the dark, 15 and
// 16 off each, and a wash that stopped compositing reads 0.
var DRAWN_APART = 8;

// The badge's mark, read as pixels rather than as a fill. The icon is a path taking its fill from
// the inherited colour on an svg carrying `background: white`, so a scheme that flips that colour
// paints the mark in the disc's own white and nothing in the CSSOM says the disc went blank - the
// fill computes rgb(255,255,255) and reads as a colour like any other. Inside the disc at 1280x900
// the mark is 758 of the 1517 pixels the circle inscribed in the svg's 47x47 box holds, and a mark
// painted in the disc's white is 0 of them, read ten times out of ten on 12.03.2026 with the fill
// forced to #fff. 100 is well clear of either. 32 per channel is past a lossless screenshot's own
// noise and far under the step from white to the #000 the bookmarklet's own sheet pins.
var MARK_DIFFERS = 32;
var MARK_PIXELS = 100;

// The surfaces index.html paints itself, each named with what it is read against. The browser paints
// the canvas and the prose on it, which is what the color-scheme meta in the head hands it; these
// are the ones no browser can know about, so each is a light wash, a light face or a near-black edge
// chosen for a white page until a dark rule says otherwise.
//
// `on` says where the words on it are read: `own` for an element that paints its own face, `canvas`
// for one whose words sit on the page itself. `edge` names a border to read and `edgeOn` what it is
// read against - on the canvas it is a control's outline and owes EDGE_CONTRAST, on the element's
// own face it is a mark's quiet edge and owes DRAWN_APART. `wash` asks that the face stand off the
// canvas at all, which is what marks a run of code off from the prose around it.
//
// The border on the install animation is not here. It is inside a closed <details> holding an 11 MB
// GIF, so reading it as painted means fetching that twice for one 1px edge, and the reading two
// tests below is of the page not fetching it until a reader opens it. Its dark value is in the
// sheet with the rest.
// The widths the surfaces are read at: the desktop width the readings were taken at, and the phone
// width every other reading in this file already takes. The gallery's grid drops to one column
// under 761px, which moves the navigation out from beside the frame and puts it above it, so what
// each of these faces is painted on and how wide it is are different questions at the two widths.
// install.test.js reads its own page at two widths for the same reason, and there the second width
// paints two rules the first never reaches.
var SCHEME_WIDTHS = [GALLERY_WIDTHS[0], GALLERY_WIDTHS[2]];

var GALLERY_SURFACES = [
 { at: ".intro code", on: "own", wash: true },
 { at: ".intro kbd", on: "own", wash: true, edge: "border-top-color", edgeOn: "own" },
 { at: ".showControl button", on: "own", edge: "border-top-color", edgeOn: "canvas" },
 { at: ".showState", on: "canvas" },
 { at: ".sideNav h3", on: "own" },
 { at: ".sideNav a[data-example]:not([aria-current])", on: "own" },
 { at: ".sideNav a[aria-current='page']", on: "own" },
 { at: "iframe", on: "canvas", edge: "border-top-color", edgeOn: "canvas", noText: true }
];

// The ring a reader is given on Tab, and what each kind of focusable thing on the page is ringed
// against. The pass above reads the faces this page paints; this one reads the one shape drawn
// outside a face. outline-offset puts the ring beyond the element's own box, so what it lands on is
// whatever the parent paints - which for the navigation is the block the dark scheme raises to
// #262c36, and for everything else is the canvas. That is the whole reason it is read here and not
// against the canvas for all four: the block moved out from under the ring when it was raised, and
// a reading taken against the canvas sees nothing of it.
//
// `behind` is the box whose commonest pixel is that surface. It is the parent rather than the
// element, because the element's own shot is the face the ring is drawn outside of.
var GALLERY_RINGS = [
 { at: ".intro p a", behind: ".intro p", kind: "a prose link" },
 { at: "#showToggle", behind: ".showControl", kind: "the pause control" },
 { at: ".sideNav a[data-example]:not([aria-current])", behind: ".sideNav",
   kind: "a navigation link" },
 { at: ".sideNav a[aria-current='page']", behind: ".sideNav",
   kind: "the marked navigation link" }
];

// How many Tab presses the walk is given to meet all four. The page carries thirteen stops before
// the frame - six prose links, the disclosure's summary, the pause control and the five navigation
// links - so this is room and not a bound; the walk stops on the frame in any case, since one press
// past it is a press inside the example.
var RING_TABS = 24;

// The repository root, so index.html finds examples/ and the frame shares the origin of the page
// framing it, as it does on the deployed site. A path that climbs out of the root is a 404 the page
// sees.
function serveRoot(page) {
 return page.route(origin + "/**", async function (route) {
  var asked = "";
  try {
   asked = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, "");
  } catch (err) {
   asked = "";
  }
  if ("/" + asked === BEFORE) {
   await route.fulfill({ status: 200, contentType: types[".html"],
    body: "<!doctype html><html lang=en><head><title>Before the gallery</title></head>"
     + "<body><h1>Before the gallery</h1></body></html>" }).catch(function () { });
   return;
  }
  var file = path.resolve(root, asked || "index.html");
  if ((file !== root && file.indexOf(root + path.sep) !== 0)
   || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
   await route.fulfill({ status: 404, contentType: "text/plain; charset=utf-8",
    body: "not served: " + asked }).catch(function () { });
   return;
  }
  await route.fulfill({ status: 200,
   contentType: types[path.extname(file).toLowerCase()] || "application/octet-stream",
   body: fs.readFileSync(file) }).catch(function () { });
 });
}

// ---- collectors, each evaluated whole inside the page ----

// What the page can say about the slide show without being touched: the entries behind it, where
// the top level is, and what the frame is showing.
function readGallery() {
 var frame = document.getElementsByTagName("iframe")[0];
 var shown = null;
 try { shown = frame.contentWindow.location.pathname; } catch (err) { shown = "(unreachable)"; }
 return {
  entries: history.length,
  here: location.pathname,
  shown: shown,
  hash: location.hash,
  // The open example is marked with aria-current, which a screen reader announces. It was
  // data-active until 11.23.2026, an attribute nothing but the style sheet ever read.
  marked: Array.prototype.filter.call(document.querySelectorAll(".sideNav a"), function (a) {
   return a.getAttribute("aria-current") === "page";
  }).map(function (a) { return (a.textContent || "").trim(); }),
  stale: document.querySelectorAll("[data-active]").length
 };
}

// One anchor appended to the navigation with no target of its own, which is what every link the
// queued "Explain the page above the gallery" item adds will be: a README link, a raw file link, a
// gist link, a short.
function appendPlainAnchor(href) {
 var nav = document.querySelector(".sideNav");
 var added = document.createElement("a");
 added.href = href;
 added.textContent = "An ordinary link";
 nav.appendChild(added);
 return document.querySelectorAll(".sideNav a").length;
}

// Every glyph run on the page against every element the page has taken out of the flow and left
// floating over it, which on an example is the fixed div[data-side='1'] holding the byline. Text
// inside that block is its own and is skipped. Measured as glyph runs through Range.getClientRects
// rather than as element boxes, for the reason test/pages.test.js gives: a wide paragraph whose
// words stop short of an overlay is not a defect, and its element box says it is.
function readCoveredText() {
 var floating = Array.prototype.filter.call(document.querySelectorAll("body *"), function (el) {
  var s = getComputedStyle(el);
  return (s.position === "fixed" || s.position === "sticky")
   && s.visibility !== "hidden" && s.display !== "none" && el.getClientRects().length > 0;
 });
 var named = floating.map(function (f) {
  var box = f.getBoundingClientRect();
  return f.tagName.toLowerCase() + (f.getAttribute("data-side") ? "[data-side]" : "")
   + " at " + Math.round(box.left) + "," + Math.round(box.top)
   + " " + Math.round(box.width) + "x" + Math.round(box.height);
 });
 if (floating.length === 0) { return { overlays: named, total: 0, hits: [] }; }

 var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
 var hits = [];
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var owner = node.parentElement;
  if (!owner) { continue; }
  if (floating.some(function (f) { return f === owner || f.contains(owner); })) { continue; }
  var style = getComputedStyle(owner);
  if (style.visibility === "hidden" || style.display === "none") { continue; }
  var range = document.createRange();
  range.selectNodeContents(node);
  var runs = range.getClientRects();
  for (var i = 0; i < runs.length; i++) {
   var t = runs[i];
   if (!(t.width > 0 && t.height > 0)) { continue; }
   for (var j = 0; j < floating.length; j++) {
    var r = floating[j].getBoundingClientRect();
    var w = Math.min(r.right, t.right) - Math.max(r.left, t.left);
    var h = Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top);
    // A pixel of overlap is a rounding edge, not text a reader cannot read.
    if (w > 1 && h > 1) {
     hits.push({ overlay: named[j], owner: owner.tagName.toLowerCase(),
      text: node.nodeValue.trim().slice(0, 48), overlap: Math.round(w) + "x" + Math.round(h) });
    }
   }
  }
 }
 return { overlays: named, total: hits.length, hits: hits.slice(0, 6) };
}

// The byline block's own label, read against the block it is written on and against the heading
// beside it. readCoveredText above cannot answer either question: it skips every run inside the
// block as the block's own text, which is what the block is for, so a label that leaves the block
// is invisible to it.
//
// Both readings are glyph runs rather than element boxes, for the reason readCoveredText gives. The
// right and bottom edges are the two that matter: the block is fixed at the top left corner, so
// nothing can leave it by the left or the top.
//
// The svg carries its accessible name as a <text> parked at -9999, which no reader ever sees. A run
// that ends at or before the block's left edge is that name and nothing else, since the block's
// visible content starts inside it.
function readByline() {
 var block = document.querySelector("div[data-side='1']");
 if (!block) { return { error: "the page carries no byline block" }; }
 var box = block.getBoundingClientRect();
 var heading = [];
 var h1 = document.querySelector("h1");
 if (h1) {
  var headWalker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT, null);
  var headNode = null;
  while ((headNode = headWalker.nextNode())) {
   if (!headNode.nodeValue || !headNode.nodeValue.trim()) { continue; }
   var headRange = document.createRange();
   headRange.selectNodeContents(headNode);
   var headRuns = headRange.getClientRects();
   for (var h = 0; h < headRuns.length; h++) {
    if (headRuns[h].width > 0 && headRuns[h].height > 0) { heading.push(headRuns[h]); }
   }
  }
 }
 var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
 var label = [];
 var past = [];
 var onHeading = [];
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var range = document.createRange();
  range.selectNodeContents(node);
  var runs = range.getClientRects();
  for (var i = 0; i < runs.length; i++) {
   var t = runs[i];
   if (!(t.width > 0 && t.height > 0) || t.right <= box.left) { continue; }
   var said = node.nodeValue.trim().slice(0, 24);
   label.push(said + " at " + Math.round(t.left) + "," + Math.round(t.top)
    + " to " + Math.round(t.right) + "," + Math.round(t.bottom));
   // A pixel either way is a rounding edge, not a word a reader watches leave the shape.
   if (t.right > box.right + 1) {
    past.push(said + " ends " + Math.round(t.right - box.right) + "px past the right edge");
   }
   if (t.bottom > box.bottom + 1) {
    past.push(said + " ends " + Math.round(t.bottom - box.bottom) + "px below the bottom edge");
   }
   for (var j = 0; j < heading.length; j++) {
    var w = Math.min(heading[j].right, t.right) - Math.max(heading[j].left, t.left);
    var d = Math.min(heading[j].bottom, t.bottom) - Math.max(heading[j].top, t.top);
    if (w > 1 && d > 1) {
     onHeading.push(said + " is painted over the heading by "
      + Math.round(w) + "x" + Math.round(d) + "px");
    }
   }
  }
 }
 return {
  page: document.documentElement.clientWidth,
  block: Math.round(box.left) + "," + Math.round(box.top) + " "
   + Math.round(box.width) + "x" + Math.round(box.height),
  label: label, past: past, onHeading: onHeading,
  heading: heading.map(function (r) { return Math.round(r.left) + ".." + Math.round(r.right); })
 };
}

// The byline block's own label against the corner the block is clipped by. The two readings above
// answer whether the label leaves the block; this one answers whether it lands on the curve while
// still inside it, which is a different edge. overflow: hidden clips along the padding box, and the
// curve it clips with is the border-box radius less the border width, so neither the border box nor
// the radius the style sheet asks for is the figure to measure against: read against the border box
// and the asked 80px, a label the clip was visibly biting into came out 0.3px clear.
//
// The used radius is read rather than taken from the declaration, because CSS scales every radius
// on a box by one factor when a pair of them overruns the side they share. The block is a share of
// the page wide, so below about 400px of page the 80px it asks for is wider than the block is and
// the corner a reader sees is smaller than the one declared. The inner curve is an ellipse rather
// than a circle where the two borders differ, so its axes are taken separately.
//
// A run's lowest pixel is the one nearest the curve, so the ellipse is solved at that pixel's
// height above the padding box's bottom edge. The rect is the glyph run's own box and carries the
// font's ascent and descent, so a crossing here runs a little ahead of the ink: this reads the
// bands as 840px to 849px and 1191px to 1199px, where differencing a clipped shot of the badge
// against a released one showed ink actually going at 840px to 847px and 1191px to 1197px.
function readBadgeCorner() {
 var block = document.querySelector("div[data-side='1']");
 if (!block) { return { error: "the page carries no byline block" }; }
 var box = block.getBoundingClientRect();
 var style = getComputedStyle(block);
 var borderRight = parseFloat(style.borderRightWidth) || 0;
 var borderBottom = parseFloat(style.borderBottomWidth) || 0;
 var asked = parseFloat(style.borderBottomRightRadius) || 0;
 var scale = asked > 0 ? Math.min(1, box.width / asked, box.height / asked) : 1;
 var rx = Math.max(0, asked * scale - borderRight);
 var ry = Math.max(0, asked * scale - borderBottom);
 var right = box.right - borderRight;
 var bottom = box.bottom - borderBottom;
 var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
 var worst = null;
 var runs = 0;
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var range = document.createRange();
  range.selectNodeContents(node);
  var rects = range.getClientRects();
  for (var i = 0; i < rects.length; i++) {
   var t = rects[i];
   // The svg's accessible name is a <text> parked at -9999, which no reader ever sees; it ends
   // left of the block, where the block's visible content never starts. readByline above skips it
   // the same way.
   if (!(t.width > 0 && t.height > 0) || t.right <= box.left) { continue; }
   runs++;
   var gap = bottom - t.bottom;
   var limit = gap >= ry || ry <= 0 || rx <= 0
    ? right
    : right - rx + rx * Math.sqrt(Math.max(0, 1 - ((ry - gap) / ry) * ((ry - gap) / ry)));
   var over = t.right - limit;
   if (worst === null || over > worst.over) {
    worst = {
     said: node.nodeValue.trim().slice(0, 24),
     right: Math.round(t.right * 10) / 10,
     limit: Math.round(limit * 10) / 10,
     gap: Math.round(gap * 10) / 10,
     over: Math.round(over * 100) / 100
    };
   }
  }
 }
 return {
  page: document.documentElement.clientWidth,
  block: Math.round(box.width * 10) / 10 + "x" + Math.round(box.height * 10) / 10,
  radius: Math.round(rx * 10) / 10 + "x" + Math.round(ry * 10) / 10,
  runs: runs,
  worst: worst
 };
}

// The badge's own label, read as words rather than as a distance. readBadgeCorner above answers
// where the label's runs end; it cannot say what they say, so every way the label can be wrong
// while staying clear of the curve is inside its shape and passes it: a word broken across two
// lines, a line that stops starting where the icon starts, a wrap that comes and goes twice as the
// page widens, and five inline copies of the rule that have drifted apart.
//
// The label is read a character at a time, because a line box is what has to be named and a text
// node's client rects do not say which words landed in which. Each character's own rect gives the
// line it is on by its top, and the characters grouped by that top are that line's words. A
// character whose rect has no width is the space a break was taken at, which belongs to whichever
// line Chromium put it on and is trimmed out of both.
//
// A space is the only place the label may break, so a line's text is right when it is one or more
// of the label's whole words: "ChatGPT Bookmark", or "ChatGPT" and "Bookmark" one to a line, and
// never "ChatG" and "PT Bookmark". The words come from the label's own text rather than from a
// constant here, so renaming the badge in the bookmarklet does not have to be mirrored in this
// file - what is asserted is that the words survive the wrap, whatever they are.
//
// The shape is which of the three layouts the block is in: the label stacked under the icon, on one
// line under it, or on one line beside it. Under and beside are told apart by the left edge rather
// than by the tops, since both are inline-block and the label is pulled 15px up out of its line
// box: a label beside the icon starts at or past the icon's right edge, and a label under it starts
// back at the icon's own left edge.
function readBadgeLabel() {
 var block = document.querySelector("div[data-side='1']");
 if (!block) { return { error: "the page carries no byline block" }; }
 var icon = block.querySelector("svg");
 var h2 = block.querySelector("h2");
 if (!icon || !h2) { return { error: "the byline block carries no icon and label pair" }; }
 var walker = document.createTreeWalker(h2, NodeFilter.SHOW_TEXT, null);
 var node = null;
 var found = null;
 while ((found = walker.nextNode())) {
  if (found.nodeValue && found.nodeValue.trim()) { node = found; break; }
 }
 if (!node) { return { error: "the badge's label carries no words" }; }
 var text = node.nodeValue;
 var lines = [];
 for (var i = 0; i < text.length; i++) {
  var range = document.createRange();
  range.setStart(node, i);
  range.setEnd(node, i + 1);
  var rect = range.getBoundingClientRect();
  if (!(rect.height > 0)) { continue; }
  var at = null;
  for (var j = 0; j < lines.length; j++) {
   // A line box is one top to every character on it; a pixel either way is a rounding edge.
   if (Math.abs(lines[j].top - rect.top) <= 1) { at = lines[j]; break; }
  }
  if (!at) {
   at = { top: rect.top, left: rect.left, right: rect.right, said: "" };
   lines.push(at);
  }
  // The break's own space has no width and no side of its own to report.
  if (rect.width > 0) {
   at.left = Math.min(at.left, rect.left);
   at.right = Math.max(at.right, rect.right);
  }
  at.said += text.charAt(i);
 }
 lines.sort(function (a, b) { return a.top - b.top; });
 var iconBox = icon.getBoundingClientRect();
 var said = lines.map(function (l) { return l.said.trim(); });
 var lefts = lines.map(function (l) { return Math.round(l.left * 10) / 10; });
 var beside = lines.length > 0 && lines[0].left >= iconBox.right;
 return {
  page: document.documentElement.clientWidth,
  words: text.trim().split(/\s+/),
  said: said,
  lefts: lefts,
  iconLeft: Math.round(iconBox.left * 10) / 10,
  iconRight: Math.round(iconBox.right * 10) / 10,
  beside: beside,
  shape: lines.length === 0 ? "no label"
   : (lines.length > 1 ? "stacked under the icon"
    : (beside ? "on one line beside the icon" : "on one line under the icon"))
 };
}

function readExample() {
 var doc = document.documentElement;
 var culprits = [];
 if (doc.scrollWidth > doc.clientWidth + 1) {
  Array.prototype.forEach.call(document.querySelectorAll("*"), function (el) {
   var box = el.getBoundingClientRect();
   if (box.width > 0 && box.right > doc.clientWidth + 1) {
    culprits.push(el.tagName.toLowerCase() + " right=" + Math.round(box.right));
   }
  });
 }
 return {
  compatMode: document.compatMode,
  lang: doc.lang,
  title: document.title,
  h1: Array.prototype.map.call(document.querySelectorAll("h1"), function (h) {
   return (h.textContent || "").trim();
  }),
  outline: Array.prototype.map.call(document.querySelectorAll("h1,h2,h3,h4,h5,h6"),
   function (h) {
    return { level: Number(h.tagName.slice(1)), text: (h.textContent || "").trim().slice(0, 50) };
   }),
  scrollWidth: doc.scrollWidth,
  clientWidth: doc.clientWidth,
  culprits: culprits.slice(0, 6),
  tables: Array.prototype.map.call(document.querySelectorAll("table"), function (t) {
   var box = t.closest(".tableScrollPasteReady");
   // A table wider than the page is the ordinary case here and not a defect: what decides is
   // whether the box it sits in scrolls instead of the document. So the table is measured against
   // its box, and the box against the page.
   return {
    boxed: !!box,
    boxScrolls: box ? box.scrollWidth > box.clientWidth : false,
    outgrowsBox: box ? Math.round(t.scrollWidth) > Math.round(box.clientWidth) + 1 : true,
    boxWider: box ? Math.round(box.getBoundingClientRect().width) > doc.clientWidth + 1 : true,
    // What a reader cannot see, and what the keyboard is offered for it. The box decides its own
    // marking from scrollWidth against clientWidth, so hidden is read the same way rather than from
    // the table against the box: the two can disagree by a pixel, and a guard that keyed on the
    // other measure would turn a rounding edge into a failed suite.
    hidden: box ? Math.max(0, Math.round(box.scrollWidth - box.clientWidth)) : 0,
    tabIndex: box ? box.tabIndex : -1,
    role: box ? box.getAttribute("role") : null,
    // The box holds no caption, so the name a screen reader announces on entering the region is
    // taken from the nearest heading above it.
    ariaLabel: box ? box.getAttribute("aria-label") : null
   };
  })
 };
}

// Two shots of the same clip, differenced inside a page of its own: a canvas is the one PNG decoder
// to hand, so no image library joins the manifest for this. Only focus changed between the shots, so
// every changed pixel is the ring, and what the second shot holds under those pixels is the page
// behind it. That is what makes the ring readable as painted rather than as declared, which is the
// whole of this reading: a declared colour cannot say what surface it landed on.
function diffShots(args) {
 function load(d) {
  return new Promise(function (res, rej) {
   var i = new Image();
   i.onload = function () { res(i); };
   i.onerror = rej;
   i.src = "data:image/png;base64," + d;
  });
 }
 function pixels(img) {
  var c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  var g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };
 }
 function lum(c) {
  var f = [c[0], c[1], c[2]].map(function (v) {
   v = v / 255;
   return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
 }
 function contrast(a, b) {
  var la = lum(a);
  var lb = lum(b);
  return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100;
 }
 return Promise.all([load(args.focused), load(args.blurred)]).then(function (both) {
  var A = pixels(both[0]);
  var B = pixels(both[1]);
  if (A.w !== B.w || A.h !== B.h) { return { error: "the two shots differ in size" }; }
  var count = 0;
  var ring = [0, 0, 0];
  var back = [0, 0, 0];
  // Each changed pixel also sorted into the side of the box it sits outside, when the caller says
  // where in the clip the box's border edges fell. A ring that reads at 4.97:1 on its left and is
  // not painted at all on its right is a ring an edge has clipped, and one mean colour over the
  // whole clip cannot tell the two apart. A caller that gives no box asks only for that mean.
  var per = {};
  var sides = ["left", "right", "top", "bottom"];
  sides.forEach(function (k) { per[k] = { ring: [0, 0, 0], back: [0, 0, 0], n: 0 }; });
  var inside = 0;
  var edge = args.box ? {
   l: args.box.left - args.clip.x, r: args.box.right - args.clip.x,
   t: args.box.top - args.clip.y, b: args.box.bottom - args.clip.y
  } : null;
  for (var y = 0; y < A.h; y++) {
   for (var x = 0; x < A.w; x++) {
    var i = (y * A.w + x) * 4;
    var d = Math.max(Math.abs(A.d[i] - B.d[i]), Math.abs(A.d[i + 1] - B.d[i + 1]),
     Math.abs(A.d[i + 2] - B.d[i + 2]));
    if (d <= args.changed) { continue; }
    count++;
    ring[0] += A.d[i]; ring[1] += A.d[i + 1]; ring[2] += A.d[i + 2];
    back[0] += B.d[i]; back[1] += B.d[i + 1]; back[2] += B.d[i + 2];
    if (!edge) { continue; }
    var where = null;
    if (x < edge.l) { where = "left"; }
    else if (x >= edge.r) { where = "right"; }
    else if (y < edge.t) { where = "top"; }
    else if (y >= edge.b) { where = "bottom"; }
    if (!where) { inside++; continue; }
    var q = per[where];
    q.n++;
    q.ring[0] += A.d[i]; q.ring[1] += A.d[i + 1]; q.ring[2] += A.d[i + 2];
    q.back[0] += B.d[i]; q.back[1] += B.d[i + 1]; q.back[2] += B.d[i + 2];
   }
  }
  if (!count) { return { changed: 0 }; }
  var mean = function (t, n) {
   return [Math.round(t[0] / n), Math.round(t[1] / n), Math.round(t[2] / n)];
  };
  var r = mean(ring, count);
  var b = mean(back, count);
  var out = {
   changed: count,
   clip: { w: A.w, h: A.h },
   ringColor: r,
   behindColor: b,
   contrast: contrast(r, b)
  };
  if (!edge) { return out; }
  out.inside = inside;
  out.perSide = {};
  sides.forEach(function (k) {
   var q = per[k];
   if (!q.n) { out.perSide[k] = { painted: 0 }; return; }
   var sr = mean(q.ring, q.n);
   var sb = mean(q.back, q.n);
   out.perSide[k] = { painted: q.n, ringColor: sr, behindColor: sb, contrast: contrast(sr, sb) };
  });
  return out;
 });
}

// What the gallery says about itself in its own markup: the parts a validator reads, the parts a
// phone needs, and the parts a reader is owed above the frame. Read from the rendered page rather
// than from the file, so an attribute the parser dropped is absent here too.
function readIdentity() {
 function at(sel, name) {
  var el = document.querySelector(sel);
  return el ? el.getAttribute(name) : null;
 }
 var frame = document.getElementById("examples");
 var toggle = document.getElementById("showToggle");
 var text = (document.body.textContent || "").replace(/\s+/g, " ");
 return {
  lang: document.documentElement.lang,
  viewport: at("meta[name='viewport']", "content"),
  description: at("meta[name='description']", "content"),
  icon: at("link[rel~='icon']", "href"),
  title: document.title,
  h1: Array.prototype.map.call(document.querySelectorAll("h1"), function (h) {
   return (h.textContent || "").trim();
  }),
  outline: Array.prototype.map.call(document.querySelectorAll("h1,h2,h3,h4,h5,h6"),
   function (h) { return Number(h.tagName.slice(1)); }),
  frameTitle: frame ? frame.getAttribute("title") : null,
  frameBorder: frame ? frame.getAttribute("frameborder") : null,
  frameName: frame ? frame.getAttribute("name") : null,
  // The attribute the open example used to be marked with, and the inline handlers the hover
  // behaviour used to live in. Both should be gone from the page entirely.
  staleActive: document.querySelectorAll("[data-active]").length,
  inlineHandlers: Array.prototype.filter.call(document.querySelectorAll("*"), function (el) {
   return el.hasAttribute("onclick") || el.hasAttribute("onmouseover");
  }).length,
  controls: toggle ? 1 : 0,
  toggleText: toggle ? (toggle.textContent || "").trim() : null,
  links: Array.prototype.map.call(document.querySelectorAll(".sideNav a[data-example]"),
   function (a) { return a.getAttribute("data-example"); }),
  practice: Array.prototype.map.call(document.querySelectorAll(".practice a"),
   function (a) { return a.getAttribute("href"); }),
  practiceNames: Array.prototype.map.call(document.querySelectorAll(".practice li"),
   function (li) { return (li.textContent || "").replace(/\s+/g, " ").trim(); }),
  installImg: at(".install img", "src"),
  installAlt: at(".install img", "alt"),
  // An 11 MB animation is a page nobody on a phone asked to download, so it waits for a
  // disclosure and loads lazily. Both together are what keep it off the first paint.
  installLazy: at(".install img", "loading"),
  installFolded: !!document.querySelector(".install details img"),
  // The two marks in the Installing one paragraphs, against the prose around them. The * rule at
  // the top of this page gives every element the body's own sans-serif, so a mark with no rule of
  // its own computes to the body's face at the body's size with no surface and no border - legible
  // as prose, and marked as nothing. The address is the text of an address and the keys are keys.
  marks: ["code", "kbd"].reduce(function (out, tag) {
   var el = document.querySelector(".install " + tag);
   if (!el) { out[tag] = null; return out; }
   var s = getComputedStyle(el);
   out[tag] = {
    words: (el.textContent || "").trim(),
    family: s.fontFamily,
    size: s.fontSize,
    surface: s.backgroundColor,
    borderStyle: s.borderTopStyle,
    borderWidth: s.borderTopWidth,
    padding: s.paddingLeft
   };
   return out;
  }, { prose: (function () {
   var p = document.querySelector(".install p");
   return p ? { family: getComputedStyle(p).fontFamily, size: getComputedStyle(p).fontSize } : null;
  })() }),
  tells: text
 };
}

// The navigation against the frame, at whatever width the viewport is set to. The two were an
// absolutely positioned block and a float until 11.23.2026, so at 390px the frame was painted over
// the right 29px of every 49px-wide nav link and took any press aimed there.
function readGalleryLayout() {
 var nav = document.querySelector(".sideNav");
 var frame = document.getElementById("examples");
 nav.scrollIntoView({ block: "start" });
 var navBox = nav.getBoundingClientRect();
 var frameBox = frame.getBoundingClientRect();
 var over = Math.min(navBox.right, frameBox.right) - Math.max(navBox.left, frameBox.left);
 var tall = Math.min(navBox.bottom, frameBox.bottom) - Math.max(navBox.top, frameBox.top);
 var covered = [];
 var clipped = [];
 Array.prototype.forEach.call(document.querySelectorAll(".sideNav a[data-example]"),
  function (a) {
   var name = a.getAttribute("data-example");
   var box = a.getBoundingClientRect();
   // A link's own words against the box they are laid in. A block link wraps, so this only ever
   // fires on a box too narrow for one word of it or on an overflow that hides the rest.
   if (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 1) {
    clipped.push(name + " " + a.scrollWidth + "x" + a.scrollHeight + " in "
     + a.clientWidth + "x" + a.clientHeight);
   }
   var x = Math.round(box.left + Math.min(box.width / 2, 40));
   var y = Math.round(box.top + box.height / 2);
   if (y < 0 || y > window.innerHeight - 1 || x < 0 || x > window.innerWidth - 1) {
    covered.push(name + " is off screen at " + x + "," + y);
    return;
   }
   var top = document.elementFromPoint(x, y);
   if (!top || !(top === a || a.contains(top))) {
    covered.push(name + " at " + x + "," + y + " is under "
     + (top ? top.tagName.toLowerCase() + "." + String(top.className || "") : "nothing"));
   }
  });
 return {
  // Overlap only counts where both axes overlap: two boxes side by side share a band of rows and
  // no columns, which is not one painted over the other.
  overlaps: over > 1 && tall > 1,
  overlap: Math.round(over) + "x" + Math.round(tall),
  nav: Math.round(navBox.left) + "," + Math.round(navBox.top)
   + " " + Math.round(navBox.width) + "x" + Math.round(navBox.height),
  frame: Math.round(frameBox.left) + "," + Math.round(frameBox.top)
   + " " + Math.round(frameBox.width) + "x" + Math.round(frameBox.height),
  stacked: Math.round(navBox.bottom) <= Math.round(frameBox.top) + 1,
  covered: covered,
  clipped: clipped,
  sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth
 };
}

// The frame's height against the height of the page inside it. The old sizing ran an interval every
// 100 ms and cleared it after 300, whether or not the example had arrived, so a frame could be left
// at the height of the page before.
function readFit() {
 var frame = document.getElementById("examples");
 var inside = null;
 try {
  var doc = frame.contentDocument;
  inside = {
   content: Math.round(doc.documentElement.getBoundingClientRect().height),
   scrollsInside: doc.documentElement.scrollHeight > doc.documentElement.clientHeight + 1
  };
 } catch (err) {
  inside = null;
 }
 var shows = "(unreachable)";
 try { shows = frame.contentWindow.location.pathname; } catch (err2) { shows = "(unreachable)"; }
 var style = getComputedStyle(frame);
 return {
  frameHeight: Math.round(frame.getBoundingClientRect().height),
  minHeight: Math.round(parseFloat(style.minHeight) || 0),
  // The frame is a border box, so its two pixels of border come out of the viewport the example
  // gets. A height set to the example's own height leaves it scrolling inside the frame by that.
  border: style.boxSizing === "border-box"
   ? Math.round((parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0))
   : 0,
  shows: shows,
  content: inside ? inside.content : 0,
  scrollsInside: inside ? inside.scrollsInside : false
 };
}

// ---- the passes that fill the report ----

// The gallery left alone for half a minute, reached from a page before it so that Back has
// somewhere to land, with one ordinary anchor appended to its navigation before the watch starts.
// Both slide show defects are answered by the same wait, so there is one, and the press of Back
// that follows it is what a reader does rather than what history.length says.
async function watchGallery() {
 var browser = await playwright.chromium.launch();
 try {
  var ctx = await browser.newContext({ viewport: VIEWPORTS[0] });
  var page = await ctx.newPage();
  await serveRoot(page);
  var asked = [];
  page.on("request", function (req) {
   if (req.resourceType() === "document") { asked.push(new URL(req.url()).pathname); }
  });
  await page.goto(origin + BEFORE, { waitUntil: "load" });
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  var navLinks = await page.evaluate(appendPlainAnchor, APPENDED);
  var atStart = await page.evaluate(readGallery);
  await page.waitForTimeout(WATCH_MS);
  var atEnd = await page.evaluate(readGallery);
  await page.goBack({ waitUntil: "load" });
  await page.waitForTimeout(500);
  var back = await page.evaluate(function () {
   return { here: location.pathname, title: document.title };
  });
  await ctx.close();
  return { navLinks: navLinks, atStart: atStart, atEnd: atEnd, asked: asked, back: back };
 } finally {
  await browser.close();
 }
}

// The gallery page itself: what it says in its markup, how it lays out at three widths, where Tab
// goes, what it logs, how the frame is sized, and what the address bar holds. One page serves all
// of it, because every reading is of the same unchanged page and the only thing that costs time is
// opening it.
async function readSite() {
 var browser = await playwright.chromium.launch();
 try {
  var ctx = await browser.newContext({ viewport: { width: GALLERY_WIDTHS[0], height: 800 } });
  var page = await ctx.newPage();
  await serveRoot(page);
  var logged = [];
  page.on("console", function (msg) { logged.push(msg.type() + ": " + msg.text()); });
  page.on("pageerror", function (err) { logged.push("pageerror: " + String(err && err.message)); });
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(900);
  var identity = await page.evaluate(readIdentity);

  var layout = {};
  for (var w = 0; w < GALLERY_WIDTHS.length; w++) {
   await page.setViewportSize({ width: GALLERY_WIDTHS[w], height: 844 });
   await page.waitForTimeout(400);
   layout[GALLERY_WIDTHS[w]] = await page.evaluate(readGalleryLayout);
  }
  await page.setViewportSize({ width: GALLERY_WIDTHS[0], height: 800 });
  await page.waitForTimeout(300);

  // Tab from the top of the page. The first press is also a key press, which stops the slide show,
  // so focus stays where it is put for the rest of the walk.
  await page.evaluate(function () {
   window.scrollTo(0, 0);
   if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
  });
  var stops = [];
  for (var t = 0; t < 24; t++) {
   await page.keyboard.press("Tab");
   var at = await page.evaluate(function () {
    var a = document.activeElement;
    if (!a || a === document.body) { return null; }
    var s = getComputedStyle(a);
    return {
     tag: a.tagName.toLowerCase(),
     example: a.getAttribute ? a.getAttribute("data-example") : null,
     // A ring a reader can see, read from the focused element rather than from the style sheet:
     // :focus-visible is what decides whether the ring is drawn at all.
     marked: a.matches(":focus-visible") && s.outlineStyle !== "none"
      && (parseFloat(s.outlineWidth) || 0) >= 1,
     text: (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40)
    };
   });
   stops.push(at);
   if (at && at.tag === "iframe") { break; }
  }

  // The frame sized to the example it is showing. The tallest of the five, then the shortest: a
  // frame left at the height of the page before shows as the second reading matching the first.
  var fit = {};
  var names = [TALLEST, SHORTEST];
  for (var f = 0; f < names.length; f++) {
   await page.locator(".sideNav a[data-example='" + names[f] + "']").click();
   await page.waitForTimeout(1500);
   fit[names[f]] = await page.evaluate(readFit);
  }

  // The address bar, and Back through it. Reached from a page before the gallery so the count of
  // entries this page adds can be told from the entries that were already there.
  await page.goto(origin + BEFORE, { waitUntil: "load" });
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(600);
  var atOpen = await page.evaluate(readGallery);
  await page.locator(".sideNav a[data-example='chatGPT_Bookmark_GreenMarketing']").click();
  await page.waitForTimeout(900);
  var firstPick = await page.evaluate(readGallery);
  await page.locator(".sideNav a[data-example='chatGPT_Bookmark_SocialMediaMarketing']").click();
  await page.waitForTimeout(900);
  var secondPick = await page.evaluate(readGallery);
  // history.back() rather than Playwright's goBack: this is a same-document navigation, and what
  // is being read is what the page does with it.
  await page.evaluate(function () { history.back(); });
  await page.waitForTimeout(900);
  var afterBack = await page.evaluate(readGallery);

  // The address a reader was given, used as an address: the gallery opened on it directly.
  await page.goto(origin + "/index.html#chatGPT_Bookmark_BroadwayMusical", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  var opened = await page.evaluate(readGallery);

  await ctx.close();
  return { identity: identity, layout: layout, stops: stops, fit: fit, logged: logged,
   atOpen: atOpen, firstPick: firstPick, secondPick: secondPick, afterBack: afterBack,
   opened: opened };
 } finally {
  await browser.close();
 }
}

// The pause control used. Content that moves on its own owes a reader a way to stop it (WCAG
// 2.2.2), and the only reading that settles whether it has one is pressing it: watch the frame
// advance, press pause, watch it not advance, press play, watch it advance again.
async function usePauseControl() {
 var browser = await playwright.chromium.launch();
 try {
  var ctx = await browser.newContext({ viewport: { width: GALLERY_WIDTHS[0], height: 800 } });
  var page = await ctx.newPage();
  await serveRoot(page);
  var asked = [];
  page.on("request", function (req) {
   if (req.resourceType() === "document" && req.url().indexOf("/examples/") >= 0) {
    asked.push(new URL(req.url()).pathname);
   }
  });
  var toggle = page.locator("#showToggle");
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(SHOW_WATCH_MS);
  var running = asked.length;
  var saysRunning = (await toggle.textContent()).trim();
  await toggle.click();
  await page.waitForTimeout(300);
  var atPause = asked.length;
  var saysPaused = (await toggle.textContent()).trim();
  await page.waitForTimeout(SHOW_WATCH_MS);
  var paused = asked.length;
  await toggle.click();
  await page.waitForTimeout(SHOW_WATCH_MS);
  var played = asked.length;
  var saysPlaying = (await toggle.textContent()).trim();
  await ctx.close();
  return { running: running, atPause: atPause, paused: paused, played: played,
   saysRunning: saysRunning, saysPaused: saysPaused, saysPlaying: saysPlaying };
 } finally {
  await browser.close();
 }
}

// The gallery opened by a reader whose system asks for reduced motion. The frame's own src is one
// document request and is not the show moving, so one request over this wait is the show never
// having started.
async function readReducedMotion() {
 var browser = await playwright.chromium.launch();
 try {
  var ctx = await browser.newContext({ viewport: { width: GALLERY_WIDTHS[0], height: 800 },
   reducedMotion: "reduce" });
  var page = await ctx.newPage();
  await serveRoot(page);
  var asked = [];
  page.on("request", function (req) {
   if (req.resourceType() === "document" && req.url().indexOf("/examples/") >= 0) {
    asked.push(new URL(req.url()).pathname);
   }
  });
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(SHOW_WATCH_MS + 2000);
  var found = await page.evaluate(function () {
   var toggle = document.getElementById("showToggle");
   var state = document.getElementById("showState");
   return {
    asks: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    toggleText: toggle ? (toggle.textContent || "").trim() : null,
    stateText: state ? (state.textContent || "").trim() : null
   };
  });
  var atRest = asked.length;
  // The reader asking for reduced motion is still owed the show if they want it, so the control
  // is pressed here too: paused by default is not the same as taken away.
  await page.locator("#showToggle").click();
  await page.waitForTimeout(SHOW_WATCH_MS);
  var afterPlay = asked.length;
  await ctx.close();
  return { asks: found.asks, toggleText: found.toggleText, stateText: found.stateText,
   navs: asked.slice(0, 8), atRest: atRest, afterPlay: afterPlay };
 } finally {
  await browser.close();
 }
}

// The install animation costs 11 MB, and two things together keep it off the first paint: the
// disclosure it sits behind, and loading="lazy". readIdentity reads both from the markup, and the
// markup and the behaviour can part company here as everywhere else - a details given an open
// attribute, an img lifted out of it, a lazy attribute dropped - each of which reads the same in
// one of the two attributes and still costs a phone 11 MB before anything is asked for. So the
// request itself is counted: every URL the page asks for while it paints, then every URL it asks
// for once the disclosure is opened. Read at the phone width, since that is the reader the
// download is heaviest for.
async function readInstallCost() {
 var browser = await playwright.chromium.launch();
 try {
  var ctx = await browser.newContext({ viewport: { width: GALLERY_WIDTHS[2], height: 844 } });
  var page = await ctx.newPage();
  var asked = [];
  page.on("request", function (req) { asked.push(new URL(req.url()).pathname); });
  await serveRoot(page);
  await page.goto(origin + "/index.html", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  var onPaint = asked.slice();
  await page.evaluate(function () {
   var summary = document.querySelector(".install details summary");
   if (summary) { summary.click(); }
  });
  await page.waitForTimeout(2500);
  var shown = await page.evaluate(function () {
   var details = document.querySelector(".install details");
   var img = document.querySelector(".install img");
   return { open: !!(details && details.open), complete: !!(img && img.complete),
    natural: img ? img.naturalWidth : 0 };
  });
  await ctx.close();
  return { onPaint: onPaint, afterOpening: asked.slice(), shown: shown };
 } finally {
  await browser.close();
 }
}

// The box's stop used rather than described. Whether tabIndex and role are set is read above, from
// the markup; whether a reader can actually land on the box and bring the hidden columns into view
// is only answerable by pressing the keys, and the two can part company - a stop the page scrolls
// past, or one the arrow keys do not move, still carries the right attributes.
async function useTableBox(page) {
 await page.evaluate(function () {
  if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
  window.scrollTo(0, 0);
 });
 var onBox = function () {
  return page.evaluate(function () {
   var a = document.activeElement;
   return !!a && typeof a.className === "string"
    && a.className.indexOf("tableScrollPasteReady") >= 0;
  });
 };
 var scrolledTo = function () {
  return page.evaluate(function () {
   var a = document.activeElement;
   return a && a.scrollLeft !== undefined ? Math.round(a.scrollLeft) : -1;
  });
 };
 // Twelve is well past the handful of stops either example offers: the box is the first of them on
 // a page opened directly, and a page whose table fits never reaches it at all.
 var landedAt = null;
 for (var i = 1; i <= 12; i++) {
  await page.keyboard.press("Tab");
  if (await onBox()) { landedAt = i; break; }
 }
 if (!landedAt) { return { landedAt: null }; }
 var ring = await page.evaluate(function () {
  var a = document.activeElement;
  var s = getComputedStyle(a);
  a.scrollLeft = 0;
  return {
   focusVisible: a.matches(":focus-visible"),
   outlineStyle: s.outlineStyle,
   outlineWidth: parseFloat(s.outlineWidth) || 0,
   max: Math.max(0, Math.round(a.scrollWidth - a.clientWidth))
  };
 });
 await page.keyboard.press("ArrowRight");
 await page.waitForTimeout(150);
 var afterOne = await scrolledTo();
 // Chromium carries 40px a press and animates it, and a press sent while the last one is still
 // animating is coalesced rather than queued. So a count of presses measures the machine as much as
 // the box: twenty five sent back to back carried the whole 474px on one run, 160px on the next, and
 // a single ArrowLeft after them moved nothing at all, with no change between the runs. What these
 // readings want is where the box comes to rest, so a key is pressed until it has got there rather
 // than a fixed number of times, on a budget well past the widest run either example hides.
 var pressUntil = async function (key, reached) {
  var at = await scrolledTo();
  for (var p = 0; p < 60 && !reached(at); p++) {
   await page.keyboard.press(key);
   await page.waitForTimeout(40);
   at = await scrolledTo();
  }
  return at;
 };
 var afterMany = await pressUntil("ArrowRight", function (at) { return at >= ring.max - 1; });
 var afterLeft = await pressUntil("ArrowLeft", function (at) { return at < afterMany; });
 return { landedAt: landedAt, ring: ring, afterOne: afterOne, afterMany: afterMany,
  afterLeft: afterLeft };
}

// Each example opened directly rather than inside the frame, which is how a reader reaches one from
// a bookmark or a link, at both widths.
async function readExamples() {
 var browser = await playwright.chromium.launch();
 var pages = {};
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveRoot(page);
   for (var e = 0; e < EXAMPLES.length; e++) {
    var resp = await page.goto(origin + "/examples/" + EXAMPLES[e].file, { waitUntil: "load" });
    // The pages write themselves with document.write and then tidy their own markup on a timer.
    await page.waitForTimeout(800);
    var found = await page.evaluate(readExample);
    found.covered = await page.evaluate(readCoveredText);
    found.byline = await page.evaluate(readByline);
    found.status = resp ? resp.status() : 0;
    // Only the two examples that hold a table have a box to press keys at. Last of the three, so
    // the presses and the scrolling they cause cannot disturb the two readings above.
    found.keyboard = found.tables.length ? await useTableBox(page) : null;
    pages[EXAMPLES[e].file + " @" + viewport.width + "px"] = found;
   }
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return pages;
}

// The box reached by Tab, shot focused, then shot again with focus taken off it at the same scroll
// position. Tab rather than box.focus(), because :focus-visible answers to how the element was
// reached: a programmatic focus is not a keyboard one, so the ring under test would not be drawn.
async function shootRing(page, decoder) {
 await page.evaluate(function () {
  if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
  window.scrollTo(0, 0);
 });
 var onBox = function () {
  return page.evaluate(function () {
   var a = document.activeElement;
   return !!a && typeof a.className === "string"
    && a.className.indexOf("tableScrollPasteReady") >= 0;
  });
 };
 var landed = false;
 for (var i = 1; i <= 12 && !landed; i++) {
  await page.keyboard.press("Tab");
  landed = await onBox();
 }
 if (!landed) { return { error: "twelve presses of Tab never landed on the box" }; }
 var box = await page.evaluate(function () {
  var a = document.activeElement;
  a.scrollLeft = 0;
  var r = a.getBoundingClientRect();
  return { focusVisible: a.matches(":focus-visible"), outline: getComputedStyle(a).outlineColor,
   x: r.left, y: r.top, w: r.width, h: r.height };
 });
 // A margin either side of the box, so the ring and the page it is drawn over are both in the clip,
 // and no more of a tall box than the viewport holds.
 var pad = 10;
 var size = page.viewportSize();
 var clip = {
  x: Math.max(0, Math.floor(box.x - pad)),
  y: Math.max(0, Math.floor(box.y - pad)),
  width: Math.ceil(box.w + pad * 2),
  height: Math.ceil(Math.min(box.h, 220) + pad * 2)
 };
 clip.width = Math.min(clip.width, size.width - clip.x);
 clip.height = Math.min(clip.height, size.height - clip.y);
 if (clip.width <= 0 || clip.height <= 0) { return { error: "the box is out of the viewport" }; }
 var focused = (await page.screenshot({ clip: clip })).toString("base64");
 await page.evaluate(function () {
  if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
 });
 await page.waitForTimeout(150);
 var blurred = (await page.screenshot({ clip: clip })).toString("base64");
 var read = await decoder.evaluate(diffShots, { focused: focused, blurred: blurred, changed: CHANGED });
 read.focusVisible = box.focusVisible;
 read.outline = box.outline;
 return read;
}

// The ring measured on every example and width whose box is a stop, once in each colour scheme. The
// scheme is emulated on the one page rather than given to a context of its own, so a width costs one
// browser context however many schemes are read in it.
async function readRings(targets) {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var decoder = await (await browser.newContext()).newPage();
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var here = targets.filter(function (t) { return t.width === viewport.width; });
   if (!here.length) { continue; }
   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveRoot(page);
   for (var s = 0; s < SCHEMES.length; s++) {
    await page.emulateMedia({ colorScheme: SCHEMES[s] });
    for (var t = 0; t < here.length; t++) {
     await page.goto(origin + "/examples/" + here[t].file, { waitUntil: "load" });
     // The pages write themselves with document.write and then tidy their own markup on a timer.
     await page.waitForTimeout(800);
     var read = await shootRing(page, decoder);
     read.scheme = SCHEMES[s];
     read.at = here[t].file + " @" + viewport.width + "px";
     found[read.at + " " + SCHEMES[s]] = read;
    }
   }
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return found;
}

// The gallery showing one chosen example, stopped the way a reader stops it. Hovering a nav link
// sets the page's own slide flag and the click then sets the clicked flag, so the slide show does
// not step on a reading halfway through it.
//
// The press lands on the link itself. Until 11.23.2026 it had to be aimed near the link's left edge,
// because at 390px the floated frame was painted over the right 29px of every 49px-wide nav link and
// took the press; the grid that replaced the float leaves the two side by side at every width.
async function showFramed(page, file) {
 await page.goto(origin + "/index.html", { waitUntil: "load" });
 await page.waitForTimeout(400);
 var link = page.locator(".sideNav a[href$='" + file + "']").first();
 await link.click();
 await page.waitForTimeout(1800);
 var frame = page.frames().find(function (f) {
  return f !== page.mainFrame() && f.url().indexOf(file) >= 0;
 });
 if (!frame) { return null; }
 await frame.waitForLoadState("load").catch(function () { });
 await page.waitForTimeout(600);
 return frame;
}

// The same ring, read on the page as the gallery frames it. A frame paints nothing outside its own
// rect, so this is where an edge could take a side of the ring away, and the whole clip's mean
// colour would still read 4.9:1 on the three sides that survived. So the reading is split by side,
// and a side is owed a ring only where the ring's reach lands inside both the frame's rect and the
// shot. Tab rather than box.focus(), for the reason shootRing gives.
async function shootFramedRing(page, frame, decoder) {
 var onBox = function () {
  return frame.evaluate(function () {
   var a = document.activeElement;
   var is = !!a && typeof a.className === "string"
    && a.className.indexOf("tableScrollPasteReady") >= 0;
   if (is) { a.setAttribute("data-ring-under-test", "1"); }
   return is;
  });
 };
 var landed = false;
 for (var i = 1; i <= 24 && !landed; i++) {
  await page.keyboard.press("Tab");
  landed = await onBox();
 }
 if (!landed) { return { error: "twenty four presses of Tab never reached the box in the frame" }; }
 var seen = await frame.evaluate(function () {
  var a = document.activeElement;
  a.scrollLeft = 0;
  return { focusVisible: a.matches(":focus-visible"), outline: getComputedStyle(a).outlineColor };
 });
 await page.waitForTimeout(120);
 // Located in the frame, because a page locator never reaches into one, but measured in main frame
 // coordinates, which is what boundingBox returns whatever frame the element sits in. So one clip
 // of the top level holds the ring the frame drew.
 var box = await frame.locator("[data-ring-under-test='1']").first().boundingBox();
 if (!box) { return { error: "the focused box has no box in the top level" }; }
 var size = page.viewportSize();
 var holder = await page.locator("iframe#examples").boundingBox();
 var edge = { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
 var pad = 10;
 var clip = {
  x: Math.max(0, Math.floor(edge.left - pad)),
  y: Math.max(0, Math.floor(edge.top - pad)),
  width: Math.ceil(box.width + pad * 2),
  height: Math.ceil(box.height + pad * 2)
 };
 clip.width = Math.min(clip.width, size.width - clip.x);
 clip.height = Math.min(clip.height, size.height - clip.y);
 if (clip.width <= 0 || clip.height <= 0) { return { error: "the box is out of the viewport" }; }
 // A 3px outline at 2px offset reaches 5px past the border edge.
 var reach = 5;
 var holds = {
  left: Math.max(0, holder.x, clip.x),
  top: Math.max(0, holder.y, clip.y),
  right: Math.min(size.width, holder.x + holder.width, clip.x + clip.width),
  bottom: Math.min(size.height, holder.y + holder.height, clip.y + clip.height)
 };
 var owed = {
  left: edge.left - reach >= holds.left, right: edge.right + reach <= holds.right,
  top: edge.top - reach >= holds.top, bottom: edge.bottom + reach <= holds.bottom
 };
 var focused = (await page.screenshot({ clip: clip })).toString("base64");
 await frame.evaluate(function () {
  if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
 });
 await page.waitForTimeout(150);
 var blurred = (await page.screenshot({ clip: clip })).toString("base64");
 var read = await decoder.evaluate(diffShots,
  { focused: focused, blurred: blurred, changed: CHANGED, clip: clip, box: edge });
 read.focusVisible = seen.focusVisible;
 read.outline = seen.outline;
 read.owed = owed;
 read.boxAt = { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width),
  h: Math.round(box.height) };
 read.holds = holds;
 return read;
}

// The framed reading over the same targets and the same two schemes as readRings, one browser
// context a width. A fresh gallery is opened for each, because stopping the slide show is a thing
// done to a page once and the next reading wants it running again from the start.
async function readFramedRings(targets) {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var decoder = await (await browser.newContext()).newPage();
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var here = targets.filter(function (t) { return t.width === viewport.width; });
   if (!here.length) { continue; }
   for (var s = 0; s < SCHEMES.length; s++) {
    var ctx = await browser.newContext({ viewport: viewport, colorScheme: SCHEMES[s] });
    var page = await ctx.newPage();
    await serveRoot(page);
    for (var t = 0; t < here.length; t++) {
     var frame = await showFramed(page, here[t].file);
     var at = here[t].file + " @" + viewport.width + "px framed";
     if (!frame) {
      found[at + " " + SCHEMES[s]] = { at: at, scheme: SCHEMES[s],
       error: "the frame never showed " + here[t].file };
      continue;
     }
     var read = await shootFramedRing(page, frame, decoder);
     read.scheme = SCHEMES[s];
     read.at = at;
     found[at + " " + SCHEMES[s]] = read;
    }
    await ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return found;
}

// The byline reading on each example as index.html frames it, over all five and both widths. One
// browser context a width and a fresh gallery for each, as readFramedRings does. All five rather
// than the ring pass's targets, because every one of them carries the block and the defect this
// answers showed on every one of them.
async function readFramedBylines() {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveRoot(page);
   for (var e = 0; e < EXAMPLES.length; e++) {
    var at = EXAMPLES[e].file + " @" + viewport.width + "px framed";
    var frame = await showFramed(page, EXAMPLES[e].file);
    if (!frame) {
     found[at] = { error: "the frame never showed " + EXAMPLES[e].file };
     continue;
    }
    found[at] = await frame.evaluate(readByline);
   }
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return found;
}

// ----------------------------------------------------------------------------------------------- //
// The corner badge against what is behind it
// ----------------------------------------------------------------------------------------------- //

// The sRGB relative luminance and contrast formulae, in node this time rather than inside a page:
// the colour of the block's border comes out of the CSSOM and the colour behind it out of a
// screenshot, and the two are compared here.
function lumOf(c) {
 var f = [c[0], c[1], c[2]].map(function (v) {
  v = v / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
 });
 return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
}

function contrastOf(a, b) {
 var la = lumOf(a);
 var lb = lumOf(b);
 return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100;
}

function rgbOf(text) {
 var m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(String(text || ""));
 return m ? [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])] : null;
}

// The mean of a clip, decoded in a page of its own: a canvas is the one PNG decoder to hand, as it
// is for diffShots above, so no image library joins the manifest for this.
function meanOfShot(shot) {
 return new Promise(function (res, rej) {
  var img = new Image();
  img.onerror = rej;
  img.onload = function () {
   var c = document.createElement("canvas");
   c.width = img.naturalWidth;
   c.height = img.naturalHeight;
   var g = c.getContext("2d", { willReadFrequently: true });
   g.drawImage(img, 0, 0);
   var d = g.getImageData(0, 0, c.width, c.height).data;
   var sum = [0, 0, 0];
   var n = d.length / 4;
   for (var i = 0; i < d.length; i += 4) {
    sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2];
   }
   res([Math.round(sum[0] / n), Math.round(sum[1] / n), Math.round(sum[2] / n)]);
  };
  img.src = "data:image/png;base64," + shot;
 });
}

// The widest step between two colours, per channel. It is how one surface is told from the same
// surface read twice, which a contrast ratio cannot do: two near-black values are 1.02:1 apart and
// so are two values a reader sees as one.
function apartOf(a, b) {
 return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}

// The commonest pixel in a clip, decoded in the page meanOfShot is decoded in. A mean is the wrong
// reading of a face with words on it - it answers a colour neither the face nor the words are -
// while the commonest pixel in every box read here is the face: measured on 12.03.2026 it is 0.67
// of the kbd's box, 0.77 of the pause control's, 0.88 of a navigation link's and 0.91 of the table
// header's, the rest being the glyphs on it.
function modeOfShot(shot) {
 return new Promise(function (res, rej) {
  var img = new Image();
  img.onerror = rej;
  img.onload = function () {
   var c = document.createElement("canvas");
   c.width = img.naturalWidth;
   c.height = img.naturalHeight;
   var g = c.getContext("2d", { willReadFrequently: true });
   g.drawImage(img, 0, 0);
   var d = g.getImageData(0, 0, c.width, c.height).data;
   var seen = {};
   var best = null;
   var most = 0;
   for (var i = 0; i < d.length; i += 4) {
    var key = d[i] + "," + d[i + 1] + "," + d[i + 2];
    seen[key] = (seen[key] || 0) + 1;
    if (seen[key] > most) { most = seen[key]; best = key; }
   }
   res({ rgb: best.split(",").map(Number),
    share: Math.round(most / (d.length / 4) * 100) / 100 });
  };
  img.src = "data:image/png;base64," + shot;
 });
}

// The mark on the badge's disc, counted in the same decoder page. The disc is the svg's own box with
// border-radius: 100% on it, so the circle inscribed in the shot is the disc and the four corners
// outside it are the block showing through; stopping a pixel short of the rim keeps the disc's own
// antialiased edge out of the count. What comes back is how many pixels inside the disc are not the
// colour the disc is painted, which is the mark: hundreds where a reader can see one, none where it
// is painted in the disc's own white.
function markOfShot(job) {
 return new Promise(function (res, rej) {
  var img = new Image();
  img.onerror = rej;
  img.onload = function () {
   var c = document.createElement("canvas");
   c.width = img.naturalWidth;
   c.height = img.naturalHeight;
   var g = c.getContext("2d", { willReadFrequently: true });
   g.drawImage(img, 0, 0);
   var d = g.getImageData(0, 0, c.width, c.height).data;
   var cx = (c.width - 1) / 2;
   var cy = (c.height - 1) / 2;
   var r = Math.min(cx, cy) - 1;
   var inside = 0;
   var drawn = 0;
   for (var y = 0; y < c.height; y++) {
    for (var x = 0; x < c.width; x++) {
     if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r) { continue; }
     inside++;
     var i = (y * c.width + x) * 4;
     if (Math.abs(d[i] - job.base[0]) > job.differs
      || Math.abs(d[i + 1] - job.base[1]) > job.differs
      || Math.abs(d[i + 2] - job.base[2]) > job.differs) { drawn++; }
    }
   }
   res({ inside: inside, drawn: drawn, box: c.width + "x" + c.height });
  };
  img.src = "data:image/png;base64," + job.shot;
 });
}

// The block's own surface and border, as declared for the scheme in force, and the two values the
// mark on its disc is read with: the fill the path inherits and the colour the disc is painted.
function readBadgeSurface() {
 var block = document.querySelector("div[data-side='1']");
 if (!block) { return { error: "the page carries no byline block" }; }
 var s = getComputedStyle(block);
 var box = block.getBoundingClientRect();
 var svg = block.querySelector("svg");
 var icon = svg ? getComputedStyle(svg) : null;
 return {
  border: s.getPropertyValue("border-top-color"),
  width: s.getPropertyValue("border-top-width"),
  face: s.getPropertyValue("background-color"),
  radius: s.getPropertyValue("border-bottom-right-radius"),
  markFill: icon ? icon.getPropertyValue("color") : null,
  disc: icon ? icon.getPropertyValue("background-color") : null,
  block: Math.round(box.left) + "," + Math.round(box.top) + " "
   + Math.round(box.width) + "x" + Math.round(box.height)
 };
}

// The badge read against the canvas painted beside it, on all five examples and in both schemes.
// The canvas is read as a pixel because a painted canvas is not a computed style: the body's
// background is 3% of a colour and composites over the browser's own base, and nothing in the
// CSSOM says what came out. The body is half the page wide and centred and the block is fixed to
// the left, so the top right corner is the one place the canvas shows on its own.
//
// What this says of the five committed pages is a reading of one surface, because none of them
// darkens: each was saved before the color-scheme meta of 11.25.2026 and carries no dark rule, which
// is the reading two tests below. What it becomes when those five are brought in step with the
// bookmarklet is a reading of two. The live per-scheme reading, on the page the bookmarklet writes
// today, is in test/paste-ready.test.js.
async function readBadges() {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var decoder = await (await browser.newContext()).newPage();
  await decoder.goto("about:blank");
  for (var s = 0; s < SCHEMES.length; s++) {
   var ctx = await browser.newContext({ viewport: { width: 1280, height: 800 },
    colorScheme: SCHEMES[s] });
   var page = await ctx.newPage();
   await serveRoot(page);
   for (var e = 0; e < EXAMPLES.length; e++) {
    var at = EXAMPLES[e].file + " " + SCHEMES[s];
    await page.goto(origin + "/examples/" + EXAMPLES[e].file, { waitUntil: "load" });
    // The pages write themselves with document.write and then tidy their own markup on a timer.
    await page.waitForTimeout(800);
    var read = await page.evaluate(readBadgeSurface);
    read.scheme = SCHEMES[s];
    read.at = EXAMPLES[e].file;
    if (!read.error) {
     var shot = (await page.screenshot({ clip: { x: 1266, y: 4, width: 8, height: 8 } }))
      .toString("base64");
     read.canvas = await decoder.evaluate(meanOfShot, shot);
     // The mark on the disc, from the svg's own box rather than from a clip of the page: the box
     // is 47x47 and fixed to the top left corner, and the element's own shot is what keeps the
     // count independent of where the block happens to sit.
     var disc = rgbOf(read.disc) || [255, 255, 255];
     var icon = (await page.locator("div[data-side='1'] svg").first().screenshot())
      .toString("base64");
     read.mark = await decoder.evaluate(markOfShot,
      { shot: icon, base: disc, differs: MARK_DIFFERS });
    }
    found[at] = read;
   }
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return found;
}

// The corner reading on each example at every width in CORNER_WIDTHS, over all five. All five
// rather than one, because the rule lives in the bookmarklet and is copied inline into each of the
// five pages, so the copies are where it can part company - and the two byline readings, taken at
// 390px and at 1280px, are both outside either band, so a copy left unfixed would pass them.
//
// One context and one page for the whole pass: the viewport is what is stepped, and reloading
// between steps would cost the 800ms each of these pages takes to write itself far more often than
// it would buy anything. The height never changes, since the block is fixed to the top left corner
// and its own height follows its content.
async function readCornerSweep() {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var ctx = await browser.newContext({ viewport: { width: 900, height: 900 } });
  var page = await ctx.newPage();
  await serveRoot(page);
  for (var e = 0; e < EXAMPLES.length; e++) {
   await page.goto(origin + "/examples/" + EXAMPLES[e].file, { waitUntil: "load" });
   // The pages write themselves with document.write and then tidy their own markup on a timer.
   await page.waitForTimeout(800);
   var on = [];
   var closest = null;
   var steps = 0;
   var broke = null;
   // The label's own readings, taken at the same widths and in the same loop. Every one of them is
   // a width where something is wrong, so the lists are empty on a page that is right and name the
   // width and what was read on a page that is not. The shapes are run length encoded: a width is
   // only recorded where it reads differently from the width before it, so the whole sweep comes
   // back as three rows on these five pages and as however many rows a wrap that oscillates takes.
   var split = [];
   var offLeft = [];
   var offIcon = [];
   var shapes = [];
   var layout = [];
   for (var w = CORNER_WIDTHS.from; w <= CORNER_WIDTHS.to; w += CORNER_WIDTHS.step) {
    await page.setViewportSize({ width: w, height: 900 });
    var read = await page.evaluate(readBadgeCorner);
    if (read.error) {
     broke = read.error;
     break;
    }
    steps++;
    if (!read.worst) {
     broke = w + "px: the block holds no label run to read";
     break;
    }
    if (closest === null || read.worst.over > closest.over) {
     closest = { at: w, over: read.worst.over, block: read.block, radius: read.radius,
      said: read.worst.said, right: read.worst.right, limit: read.worst.limit,
      gap: read.worst.gap };
    }
    if (read.worst.over > 0) {
     on.push(w + "px: " + JSON.stringify(read.worst.said) + " ends at " + read.worst.right
      + ", " + read.worst.over + "px past the curve's " + read.worst.limit + " at "
      + read.worst.gap + "px above the bottom edge (block " + read.block + ", radius "
      + read.radius + ")");
    }
    var words = await page.evaluate(readBadgeLabel);
    if (words.error) {
     broke = w + "px: " + words.error;
     break;
    }
    if (!words.said.length) {
     broke = w + "px: the badge holds no label line to read";
     break;
    }
    // The lines, read in order and taken apart at their spaces, are the label's own words and
    // nothing else. A wrap that cut a word in half shows here as the halves: "Chat GPT Boo kma rk"
    // against "ChatGPT Bookmark", which is what a break-all on this label reads as at 420px.
    var carried = [];
    for (var l = 0; l < words.said.length; l++) {
     carried = carried.concat(words.said[l].split(/\s+/).filter(function (piece) {
      return piece.length > 0;
     }));
    }
    if (carried.join(" ") !== words.words.join(" ")) {
     split.push(w + "px: the label reads " + JSON.stringify(words.said.join(" / "))
      + ", which is not " + JSON.stringify(words.words.join(" ")) + " broken at its spaces");
    }
    // Every line starts at one left edge, and at the icon's own while they sit under it. A tenth
    // of a pixel either way is the rounding the used margin is reported with.
    for (var k = 1; k < words.lefts.length; k++) {
     if (Math.abs(words.lefts[k] - words.lefts[0]) > 0.2) {
      offLeft.push(w + "px: the lines start at " + words.lefts.join(", "));
      break;
     }
    }
    if (!words.beside && Math.abs(words.lefts[0] - words.iconLeft) > 0.2) {
     offIcon.push(w + "px: the label is " + words.shape + " and starts at " + words.lefts[0]
      + ", where the icon starts at " + words.iconLeft);
    }
    var reads = words.shape + ": " + words.said.join(" / ");
    if (!shapes.length || shapes[shapes.length - 1].reads !== reads) {
     shapes.push({ from: w, reads: reads });
    }
    // One short line a width, for reading the five against each other. The lefts are absolute, and
    // all five are laid out at the same page width at the same step, so a copy that has drifted
    // shows here as well as in the shape.
    layout.push(reads + " @" + words.lefts.join(",") + " icon " + words.iconLeft + ".."
     + words.iconRight);
   }
   found[EXAMPLES[e].file] = broke ? { error: broke }
    : { steps: steps, on: on, closest: closest,
     split: split, offLeft: offLeft, offIcon: offIcon, shapes: shapes, layout: layout };
  }
  await ctx.close();
 } finally {
  await browser.close();
 }
 return found;
}

// Every surface a page paints itself, read as painted in the scheme the context was opened in. The
// canvas comes back as a pixel because the browser paints it and nothing in the CSSOM says what came
// out: index.html declares no background of its own, so getComputedStyle answers rgba(0, 0, 0, 0)
// in both schemes while the page is white in one and near-black in the other. Each named face comes
// back as the commonest pixel in the element's own shot, because a wash is a translucent colour over
// whatever is behind it and a face with words on it is mostly face. The words and the edges are the
// computed values, which are what a sheet pins; what each is read against is painted.
async function readPaintedSurfaces(page, decoder, spec, clip) {
 var canvas = await decoder.evaluate(meanOfShot,
  (await page.screenshot({ clip: clip })).toString("base64"));
 var prose = await page.evaluate(function () { return getComputedStyle(document.body).color; });
 var found = { canvas: canvas, prose: rgbOf(prose), at: {} };
 for (var i = 0; i < spec.length; i++) {
  var want = spec[i];
  var el = page.locator(want.at).first();
  if (!(await el.count())) {
   found.at[want.at] = { error: "the page carries nothing matching " + want.at };
   continue;
  }
  var styles = await el.evaluate(function (node, which) {
   var s = getComputedStyle(node);
   return { color: s.getPropertyValue("color"),
    edge: which ? s.getPropertyValue(which) : null };
  }, want.edge || null);
  var read = { color: rgbOf(styles.color), edge: rgbOf(styles.edge) };
  if (want.on === "own" || want.edgeOn === "own") {
   var mode = await decoder.evaluate(modeOfShot, (await el.screenshot()).toString("base64"));
   read.face = mode.rgb;
   read.share = mode.share;
  }
  read.surface = want.on === "own" ? read.face : canvas;
  read.edgeSurface = want.edgeOn === "own" ? read.face : canvas;
  found.at[want.at] = read;
 }
 return found;
}

// index.html in each of the two schemes, one context each. The slide show is stopped first and focus
// taken off the control that stopped it, so every box read is still and none of them carries a focus
// ring the reading would take for part of the face.
async function readGallerySchemes() {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var decoder = await (await browser.newContext()).newPage();
  await decoder.goto("about:blank");
  for (var w = 0; w < SCHEME_WIDTHS.length; w++) {
   var width = SCHEME_WIDTHS[w];
   var here = {};
   for (var s = 0; s < SCHEMES.length; s++) {
    var ctx = await browser.newContext({ viewport: { width: width, height: 900 },
     colorScheme: SCHEMES[s] });
    var page = await ctx.newPage();
    await serveRoot(page);
    await page.goto(origin + "/index.html", { waitUntil: "load" });
    await page.waitForTimeout(900);
    await page.locator("#showToggle").click();
    await page.evaluate(function () {
     if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
    });
    await page.waitForTimeout(200);
    here[SCHEMES[s]] = await readPaintedSurfaces(page, decoder, GALLERY_SURFACES,
     { x: width - 14, y: 4, width: 8, height: 8 });
    await ctx.close();
   }
   found[width] = here;
  }
 } finally {
  await browser.close();
 }
 return found;
}

// What the box Tab has just landed on says about its own ring, and which of the kinds asked for it
// is. The match is made inside the page because document.activeElement is the only thing that knows
// where the key went, and :focus-visible is a state no node attribute carries.
function ringOfActive(wanted) {
 var el = document.activeElement;
 if (!el || el === document.body || el === document.documentElement) { return null; }
 var s = getComputedStyle(el);
 var mine = null;
 for (var i = 0; i < wanted.length; i++) {
  if (el.matches(wanted[i])) { mine = wanted[i]; break; }
 }
 return {
  at: mine,
  tag: el.tagName.toLowerCase(),
  text: (el.textContent || "").trim().slice(0, 40),
  visible: el.matches(":focus-visible"),
  color: s.getPropertyValue("outline-color"),
  width: s.getPropertyValue("outline-width"),
  style: s.getPropertyValue("outline-style"),
  offset: s.getPropertyValue("outline-offset")
 };
}

// What a box a reader clicked says about its own ring. It is the element's own reading rather than
// document.activeElement's, so a click that landed somewhere else is a failure here instead of a
// reading of whatever took the focus instead.
function ringOfClicked(el) {
 var s = getComputedStyle(el);
 return {
  active: el === document.activeElement,
  tag: el.tagName.toLowerCase(),
  text: (el.textContent || "").trim().slice(0, 40),
  visible: el.matches(":focus-visible"),
  focused: el.matches(":focus"),
  color: s.getPropertyValue("outline-color"),
  width: s.getPropertyValue("outline-width"),
  style: s.getPropertyValue("outline-style")
 };
}

// The ring on each kind of focusable thing index.html carries, in each of the two schemes, read on
// the surface painted behind it.
//
// It is reached by pressing Tab and never by focus(), and the two do not answer the same thing:
// :focus-visible is a heuristic about how the box was reached, so a programmatic focus leaves the
// rule unmatched and outline-color at its initial currentColor - the box's own text colour, which
// on every box read here clears 3:1 several times over in both schemes (16.98:1 for a navigation
// link's white on the light block), so it says nothing about the ring a reader sees. A pass built
// on focus() is green on a page with no ring at all.
//
// The surfaces are read first, with nothing focused, so no ring is in the shot being read as the
// thing behind a ring.
async function readGalleryRings() {
 var browser = await playwright.chromium.launch();
 var found = {};
 try {
  var decoder = await (await browser.newContext()).newPage();
  await decoder.goto("about:blank");
  for (var s = 0; s < SCHEMES.length; s++) {
   var ctx = await browser.newContext({ viewport: { width: GALLERY_WIDTHS[0], height: 900 },
    colorScheme: SCHEMES[s] });
   var page = await ctx.newPage();
   await serveRoot(page);
   await page.goto(origin + "/index.html", { waitUntil: "load" });
   await page.waitForTimeout(900);
   var read = { at: {}, walked: [] };
   for (var b = 0; b < GALLERY_RINGS.length; b++) {
    var want = GALLERY_RINGS[b];
    var behind = page.locator(want.behind).first();
    if (!(await behind.count())) {
     read.at[want.at] = { error: "the page carries nothing matching " + want.behind };
     continue;
    }
    var mode = await decoder.evaluate(modeOfShot, (await behind.screenshot()).toString("base64"));
    read.at[want.at] = { surface: mode.rgb, share: mode.share };
   }
   var wanted = GALLERY_RINGS.map(function (r) { return r.at; });
   for (var n = 0; n < RING_TABS; n++) {
    await page.keyboard.press("Tab");
    var on = await page.evaluate(ringOfActive, wanted);
    if (!on) { continue; }
    read.walked.push(on.at || on.tag);
    if (on.at && read.at[on.at] && !read.at[on.at].ring) { read.at[on.at].ring = on; }
    // The walk's own first Tab is what stops the show: index.html stops it on any keydown, click
    // or focusin that is not on the control, so the marked link is already still by the time the
    // walk reaches the navigation below it. Pressing the control's key here therefore starts the
    // show back up, and the next Tab of the walk stops it again - a press of the key and not a
    // click because a click would move the sequential focus navigation starting point to the
    // control, and a walk begun after that starts in the navigation and never meets the four stops
    // above it. The show advances three seconds after it is started, which the next press is well
    // inside, so no example changes while the navigation is read.
    if (on.at === "#showToggle") {
     await page.keyboard.press("Space");
     await page.waitForTimeout(200);
    }
    // One press past the frame is a press inside the example, which is a different document and
    // not this page's to read.
    if (on.tag === "iframe") { break; }
   }
   // The other half of :focus-visible, and the half no assertion above can reach: a box a reader
   // clicks is given no ring. It is taken after the walk and never before it, because a click
   // moves the sequential focus navigation starting point - a walk begun after one starts in the
   // navigation and never meets the four stops above it, which is why the walk itself stops the
   // show with the key rather than the pointer.
   // The element is taken hold of before the click rather than after it, because the click is what
   // marks it as the open example: a locator written for a link without aria-current resolves to a
   // different link once this one has it, and the reading would be of a box nothing happened to.
   var link = await page.locator(GALLERY_RINGS[2].at).first().elementHandle();
   if (link) {
    await link.click();
    await page.waitForTimeout(200);
    read.clicked = await link.evaluate(ringOfClicked);
   } else {
    read.clicked = { error: "the page carries nothing matching " + GALLERY_RINGS[2].at };
   }
   found[SCHEMES[s]] = read;
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return found;
}

var watched = null;
var cornerSweep = null;
var badges = null;
var examples = null;
var rings = null;
var framedRings = null;
var framedBylines = null;
var site = null;
var paused = null;
var reduced = null;
var install = null;
var schemes = null;
var galleryRings = null;

function eachExample(run) {
 Object.keys(examples).forEach(function (at) { run(at, examples[at]); });
}

// Both ways a reader meets an example, for the byline readings: opened on its own, and framed by
// the gallery. Neither stands for the other, since the frame is narrower than the viewport holding
// it, so a label that fits standalone can still leave the block in the frame.
function eachByline(run) {
 Object.keys(examples).forEach(function (at) { run(at, examples[at].byline); });
 Object.keys(framedBylines).forEach(function (at) { run(at, framedBylines[at]); });
}

test.before(async function () {
 watched = await watchGallery();
 site = await readSite();
 paused = await usePauseControl();
 reduced = await readReducedMotion();
 install = await readInstallCost();
 examples = await readExamples();
 // Only a box Tab reaches has a ring to measure, and which boxes those are is what the pass above
 // has just read, so the ring pass is handed its targets rather than opening all five pages to find
 // them. SocialMediaMarketing at 1280px holds nothing out of view, is correctly no stop at all, and
 // so is not among them.
 var targets = [];
 Object.keys(examples).forEach(function (at) {
  var found = examples[at];
  if (!found.tables.length || !found.tables[0].boxScrolls) { return; }
  if (!found.keyboard || !found.keyboard.landedAt) { return; }
  targets.push({ file: at.split(" @")[0], width: Number(/@(\d+)px/.exec(at)[1]) });
 });
 rings = await readRings(targets);
 framedRings = await readFramedRings(targets);
 framedBylines = await readFramedBylines();
 cornerSweep = await readCornerSweep();
 badges = await readBadges();
 schemes = await readGallerySchemes();
 galleryRings = await readGalleryRings();
}, { timeout: 600000 });

// ----------------------------------------------------------------------------------------------- //
// The slide show, left alone
// ----------------------------------------------------------------------------------------------- //

test("the slide show advances on its own, so the two guards below are not green by accident",
 function () {
  assert.strictEqual(watched.navLinks, 6, "the navigation should hold the five example links and "
   + "the one appended for this test, it holds " + watched.navLinks);
  var framed = watched.asked.filter(function (at) { return at.indexOf("/examples/") === 0; });
  assert.ok(framed.length >= 3, "in " + (WATCH_MS / 1000) + " seconds the frame should have been "
   + "sent to at least three examples, it was sent to " + framed.length);
  assert.strictEqual(watched.atEnd.marked.length, 1,
   "one link should be marked as the open one, " + watched.atEnd.marked.length + " are");
 });

test("the slide show adds no session history entry, so Back can leave the gallery", function () {
 assert.strictEqual(watched.atEnd.entries, watched.atStart.entries,
  "left alone for " + (WATCH_MS / 1000) + " seconds the gallery went from "
  + watched.atStart.entries + " history entries to " + watched.atEnd.entries
  + ", so Back rewinds the slide show instead of leaving the page");
 // What a reader does, rather than what the count says: one press, after the show has run twice
 // round, from the page before the gallery. Counting entries and pressing Back can disagree, so
 // the press is here too.
 assert.strictEqual(watched.back.here, BEFORE, "one press of Back should land on the page before "
  + "the gallery (" + BEFORE + "), it landed on " + watched.back.here
  + " (" + watched.back.title + ")");
});

test("the slide show steps the example links only, and never navigates the top level", function () {
 assert.strictEqual(watched.atEnd.here, "/index.html",
  "the top level should still be the gallery, it is " + watched.atEnd.here);
 var offSite = watched.asked.filter(function (at) { return at === APPENDED; });
 assert.deepStrictEqual(offSite, [], "the appended anchor has no target of its own, so clicking it "
  + "navigates the top level off the site: the slide show asked for it " + offSite.length
  + " time(s)");
 assert.ok(watched.atEnd.shown.indexOf("/examples/") === 0,
  "the frame should be showing an example, it is showing " + watched.atEnd.shown);
});

// ----------------------------------------------------------------------------------------------- //
// The slide show, with a reader at it
// ----------------------------------------------------------------------------------------------- //

test("a reader is given a control that pauses the slide show, and starts it again", function () {
 assert.strictEqual(site.identity.controls, 1, "the page should carry one slide show control, it "
  + "carries " + site.identity.controls);
 assert.ok(paused.running >= 3, "in " + (SHOW_WATCH_MS / 1000) + " seconds the show should have "
  + "moved the frame at least twice past its own src, it asked for " + paused.running
  + " example(s) in all");
 assert.strictEqual(paused.saysRunning, "Pause the slide show", "while the show runs the control "
  + "should offer to pause it, it reads " + JSON.stringify(paused.saysRunning));
 assert.strictEqual(paused.paused, paused.atPause, "paused, the show should move the frame no "
  + "further: it went from " + paused.atPause + " to " + paused.paused + " examples over "
  + (SHOW_WATCH_MS / 1000) + " seconds");
 assert.strictEqual(paused.saysPaused, "Play the slide show", "paused, the control should offer to "
  + "play it, it reads " + JSON.stringify(paused.saysPaused));
 assert.ok(paused.played > paused.paused, "played again, the show should move the frame: it stayed "
  + "at " + paused.played + " examples");
 assert.strictEqual(paused.saysPlaying, "Pause the slide show", "playing again, the control should "
  + "offer to pause it, it reads " + JSON.stringify(paused.saysPlaying));
});

test("the slide show never starts for a reader who asks for reduced motion", function () {
 assert.ok(reduced.asks, "the context should be asking for reduced motion");
 assert.strictEqual(reduced.atRest, 1, "the frame's own src is one document request and is not the "
  + "show moving, so " + (SHOW_WATCH_MS + 2000) / 1000 + " seconds should hold exactly that one: "
  + JSON.stringify(reduced.navs));
 assert.strictEqual(reduced.toggleText, "Play the slide show", "the control should offer to play "
  + "the show, it reads " + JSON.stringify(reduced.toggleText));
 assert.ok(/reduced motion/i.test(String(reduced.stateText)), "the page should say why the show is "
  + "not running, it says " + JSON.stringify(reduced.stateText));
 assert.ok(reduced.afterPlay > reduced.atRest, "a reader asking for reduced motion who presses "
  + "play should get the show: it stayed at " + reduced.afterPlay + " example(s)");
});

// ----------------------------------------------------------------------------------------------- //
// The example a reader is looking at, and its address
// ----------------------------------------------------------------------------------------------- //

test("choosing an example names it in the address bar, and adds one entry per choice", function () {
 assert.strictEqual(site.firstPick.hash, "#chatGPT_Bookmark_GreenMarketing",
  "choosing an example should name it in the address bar, it reads "
  + JSON.stringify(site.firstPick.hash));
 assert.ok(site.firstPick.shown.indexOf("GreenMarketing") >= 0,
  "the frame should be showing the chosen example, it shows " + site.firstPick.shown);
 assert.strictEqual(site.secondPick.entries - site.atOpen.entries, 2,
  "two choices should add two history entries, they added "
  + (site.secondPick.entries - site.atOpen.entries));
});

test("Back returns to the example chosen before it", function () {
 assert.strictEqual(site.afterBack.hash, "#chatGPT_Bookmark_GreenMarketing",
  "one press of Back should return to the example chosen before, the address reads "
  + JSON.stringify(site.afterBack.hash));
 assert.ok(site.afterBack.shown.indexOf("GreenMarketing") >= 0,
  "and the frame should be showing it, it shows " + site.afterBack.shown);
 assert.deepStrictEqual(site.afterBack.marked, ["ChatGPT - Green Marketing"],
  "and its link should be the one marked as open, these are: "
  + JSON.stringify(site.afterBack.marked));
});

test("opening the gallery on an example's address shows that example", function () {
 assert.ok(site.opened.shown.indexOf("BroadwayMusical") >= 0,
  "opened on #chatGPT_Bookmark_BroadwayMusical the frame should show that example, it shows "
  + site.opened.shown);
 assert.deepStrictEqual(site.opened.marked, ["ChatGPT - Broadway Musical"],
  "and its link should be the one marked as open, these are: "
  + JSON.stringify(site.opened.marked));
});

test("the open example is marked with aria-current, and nothing with data-active", function () {
 assert.strictEqual(site.identity.staleActive, 0, "data-active was read by the style sheet alone "
  + "and says nothing to a screen reader: " + site.identity.staleActive + " element(s) carry it");
 assert.strictEqual(site.atOpen.stale, 0, "and none should appear once the page has run");
 assert.strictEqual(site.atOpen.marked.length, 1, "one link should be marked as the open one, "
  + site.atOpen.marked.length + " are");
});

// ----------------------------------------------------------------------------------------------- //
// The gallery page itself
// ----------------------------------------------------------------------------------------------- //

test("the gallery names its language, asks a phone to lay it out, and describes itself",
 function () {
  assert.ok(site.identity.lang, "the page should name its language, so a screen reader does not "
   + "guess it");
  assert.ok(/width=device-width/.test(String(site.identity.viewport)),
   "the page should carry a viewport meta, so a phone lays it out at its own width rather than at "
   + "980px scaled down: " + JSON.stringify(site.identity.viewport));
  assert.ok(String(site.identity.description).length > 40, "the page should carry a description, "
   + "it carries " + JSON.stringify(site.identity.description));
  assert.strictEqual(site.identity.icon, "favicon.png", "the page should use the repository's own "
   + "favicon, it names " + JSON.stringify(site.identity.icon));
 });

test("the tab's title and the page's heading read the same", function () {
 assert.deepStrictEqual(site.identity.h1, [site.identity.title], "the title and the one h1 should "
  + "read alike; the title is " + JSON.stringify(site.identity.title) + " and the h1s are "
  + JSON.stringify(site.identity.h1));
});

test("the frame is named for a reader, and carries no obsolete attribute", function () {
 assert.ok(/example/i.test(String(site.identity.frameTitle)), "the frame should carry a title "
  + "naming what it holds, it carries " + JSON.stringify(site.identity.frameTitle));
 assert.strictEqual(site.identity.frameBorder, null, "the frameborder attribute is obsolete and is "
  + "a validator error; the border is CSS. It reads "
  + JSON.stringify(site.identity.frameBorder));
 assert.strictEqual(site.identity.frameName, "examples", "the frame should keep its name, so a "
  + "link's target still reaches it with the page's script off");
 assert.strictEqual(site.identity.inlineHandlers, 0, "the hover that the slide show read as a "
  + "click lived in an inline handler; " + site.identity.inlineHandlers + " element(s) still carry "
  + "one");
});

test("no heading level is skipped going down the gallery's outline", function () {
 var levels = site.identity.outline;
 assert.ok(levels.length >= 4, "the page should have an outline to read, it has " + levels.length
  + " heading(s)");
 assert.strictEqual(levels[0], 1, "the outline should open at h1, it opens at h" + levels[0]);
 for (var i = 1; i < levels.length; i++) {
  assert.ok(levels[i] <= levels[i - 1] + 1, "h" + levels[i - 1] + " is followed by h" + levels[i]
   + ", which skips a level");
 }
});

test("the page says what the examples are and where they came from", function () {
 var tells = site.identity.tells;
 assert.ok(/bookmarklet/i.test(tells), "the page should say the examples came from a bookmarklet");
 assert.ok(/Paste Ready Bookmark Response/.test(tells), "and name the bookmarklet that saved them");
 assert.ok(/github\.com|repositor/i.test(tells), "and point at the repository");
 assert.ok(/gist/i.test(tells), "and link its gist");
 assert.ok(/short/i.test(tells), "and link its short");
 assert.strictEqual(site.identity.installImg, "support/Demo-ReadyToUse.gif",
  "the install note should show the repository's own install animation, it shows "
  + JSON.stringify(site.identity.installImg));
 assert.ok(String(site.identity.installAlt).length > 20, "the animation should describe itself for "
  + "a reader who cannot see it, its alt reads " + JSON.stringify(site.identity.installAlt));
 assert.strictEqual(site.identity.installLazy, "lazy", "an 11 MB animation should load when it is "
  + "asked for, not on the first paint; its loading attribute reads "
  + JSON.stringify(site.identity.installLazy));
 assert.ok(site.identity.installFolded, "and it should sit behind a disclosure, which is what "
  + "keeps a lazy image out of the first paint");
});

test("the install animation is fetched when a reader opens it, and never on the first paint",
 function () {
  var gif = site.identity.installImg;
  var where = GALLERY_WIDTHS[2] + "px";
  var onPaint = install.onPaint.filter(function (url) { return url.indexOf(gif) >= 0; });
  assert.deepStrictEqual(onPaint, [], where + ": the page should paint without fetching the 11 MB "
   + "animation, it asked for " + JSON.stringify(onPaint) + " of "
   + install.onPaint.length + " requests");
  var afterOpening = install.afterOpening.filter(function (url) { return url.indexOf(gif) >= 0; });
  assert.strictEqual(afterOpening.length, 1, where + ": opening the disclosure should fetch the "
   + "animation once, it was fetched " + afterOpening.length + " time(s)");
  assert.ok(install.shown.open, where + ": the disclosure should be open after its summary is "
   + "pressed");
  assert.ok(install.shown.complete && install.shown.natural > 0, where + ": and the animation "
   + "should have arrived, it reads complete=" + install.shown.complete + " naturalWidth="
   + install.shown.natural);
 });

test("the gallery lists the practice pages, each with what to try on it", function () {
 var wanted = ["article", "table", "form", "sidebar", "video", "footage", "captions", "images",
  "lazy", "scroll", "snippet", "code", "sticky", "glossary"];
 wanted.forEach(function (page) {
  var href = "test/fixtures/pages/" + page + ".html";
  assert.ok(site.identity.practice.indexOf(href) >= 0, "the practice list should link " + href
   + ", it links " + JSON.stringify(site.identity.practice));
 });
 assert.ok(site.identity.practice.indexOf("test/fixtures/pages/index.html") >= 0,
  "and the index of the practice pages");
 assert.strictEqual(site.identity.practiceNames.length, wanted.length, "one entry per page: "
  + site.identity.practiceNames.length + " entries for " + wanted.length + " pages");
 site.identity.practiceNames.forEach(function (said) {
  assert.ok(/try/i.test(said), "each entry should name the bookmarklets to try on its page: "
   + JSON.stringify(said.slice(0, 60)));
 });
});

test("the navigation and the frame never overlap, at a desktop, a laptop or a phone", function () {
 GALLERY_WIDTHS.forEach(function (width) {
  var at = site.layout[width];
  var where = width + "px";
  assert.ok(!at.overlaps, where + ": the navigation and the frame should not be laid over each "
   + "other, they overlap by " + at.overlap + " (nav " + at.nav + ", frame " + at.frame + ")");
  assert.deepStrictEqual(at.covered, [], where + ": every example link should be the thing under "
   + "the pointer at its own middle");
  assert.deepStrictEqual(at.clipped, [], where + ": a link's own words should fit the box they are "
   + "laid in");
  assert.ok(!at.sideways, where + ": the page should not scroll sideways, it is " + at.scrollWidth
   + " wide in " + at.clientWidth);
 });
 assert.ok(site.layout[390].stacked, "390px: the navigation should stack above the frame rather "
  + "than beside it (nav " + site.layout[390].nav + ", frame " + site.layout[390].frame + ")");
 assert.ok(!site.layout[1280].stacked, "1280px: the navigation should sit beside the frame (nav "
  + site.layout[1280].nav + ", frame " + site.layout[1280].frame + ")");
});

test("Tab reaches the five example links in the order they are listed, each visibly marked",
 function () {
  var reached = site.stops.filter(function (at) { return at && at.example; });
  assert.deepStrictEqual(reached.map(function (at) { return at.example; }),
   site.identity.links, "Tab should reach the five example links in the order the navigation "
   + "lists them, it reached " + JSON.stringify(reached.map(function (at) { return at.example; })));
  var unmarked = reached.filter(function (at) { return !at.marked; })
   .map(function (at) { return at.example; });
  assert.deepStrictEqual(unmarked, [], "every focused link should be drawn with a ring a reader "
   + "can see; these were not: " + JSON.stringify(unmarked));
 });

test("the frame is sized to the example it is showing, not to the one before it", function () {
 var tall = site.fit[TALLEST];
 var short = site.fit[SHORTEST];
 assert.ok(tall.shows.indexOf(TALLEST) >= 0, "the first reading should be of " + TALLEST
  + ", it is of " + tall.shows);
 assert.ok(short.shows.indexOf(SHORTEST) >= 0, "the second reading should be of " + SHORTEST
  + ", it is of " + short.shows);
 assert.ok(tall.content - short.content > 100, "the two examples should differ in height by enough "
  + "for a frame left at the first one's height to show: " + tall.content + " and " + short.content);
 [[TALLEST, tall], [SHORTEST, short]].forEach(function (pair) {
  var at = pair[1];
  var want = Math.max(at.content + at.border, at.minHeight);
  assert.ok(Math.abs(at.frameHeight - want) <= 4, pair[0] + ": the frame should be "
   + want + "px for " + at.content + "px of page, plus " + at.border + "px of border (min-height "
   + at.minHeight + "), it is " + at.frameHeight + "px");
  assert.ok(!at.scrollsInside, pair[0] + ": the example should be read down the gallery rather "
   + "than inside a frame with a scrollbar of its own");
 });
});

test("the gallery's own script logs nothing", function () {
 var bad = site.logged.filter(function (said) {
  return !/^(log|debug|info):/.test(said);
 });
 assert.deepStrictEqual(bad, [], "the page should raise nothing over a run that opens it, resizes "
  + "it three times, walks it with Tab and clicks through it: " + JSON.stringify(bad));
});

// ----------------------------------------------------------------------------------------------- //
// The five pages the gallery frames
// ----------------------------------------------------------------------------------------------- //

test("every example is served, in standards mode, and names its language", function () {
 assert.strictEqual(Object.keys(examples).length, EXAMPLES.length * VIEWPORTS.length);
 eachExample(function (at, found) {
  assert.strictEqual(found.status, 200, at + ": should be served, got " + found.status);
  assert.strictEqual(found.compatMode, "CSS1Compat", at + ": a bare doctype has no name and is not "
   + "a doctype, so the page renders in quirks mode and its box sizing is not the one its style "
   + "was written against");
  assert.ok(found.lang, at + ": should name its language, so a screen reader does not guess it");
 });
});

test("no example skips a heading level going down its outline", function () {
 eachExample(function (at, found) {
  assert.ok(found.outline.length > 0, at + ": should carry headings");
  var prev = 0;
  found.outline.forEach(function (h) {
   if (prev > 0 && h.level > prev + 1) {
    assert.fail(at + ": outline skips h" + prev + " to h" + h.level + " at " + h.text);
   }
   prev = h.level;
  });
 });
});

test("each example names its own subject in its title and its one h1", function () {
 var titles = {};
 EXAMPLES.forEach(function (example) {
  VIEWPORTS.forEach(function (viewport) {
   var at = example.file + " @" + viewport.width + "px";
   var found = examples[at];
   assert.strictEqual(found.h1.length, 1,
    at + ": should carry exactly one h1, it carries " + found.h1.length);
   assert.ok(found.title.indexOf(example.names) >= 0, at + ": the title should name the subject of "
    + "the example (" + example.names + "), it reads " + JSON.stringify(found.title));
   assert.ok(found.h1[0].indexOf(example.names) >= 0, at + ": the h1 should name the subject of "
    + "the example (" + example.names + "), it reads " + JSON.stringify(found.h1[0]));
  });
  titles[examples[example.file + " @" + VIEWPORTS[0].width + "px"].title] = example.file;
 });
 assert.strictEqual(Object.keys(titles).length, EXAMPLES.length,
  "the five examples should carry five different titles, they carry "
  + Object.keys(titles).length + ": " + Object.keys(titles).join(" | "));
});

test("no example scrolls the document sideways, and a wide table scrolls in its own box",
 function () {
  eachExample(function (at, found) {
   assert.ok(found.scrollWidth <= found.clientWidth + 1, at + ": scrollWidth " + found.scrollWidth
    + " over clientWidth " + found.clientWidth + ", widened by " + found.culprits.join(", "));
   found.tables.forEach(function (t, n) {
    var which = at + ": table " + (n + 1);
    assert.ok(t.boxed, which + " should sit in a scrolling box of its own, so a table wider than "
     + "the page scrolls rather than the article");
    assert.ok(!t.boxWider, which + ": the box holding it is wider than the page it is on");
    if (t.outgrowsBox) {
     assert.ok(t.boxScrolls, which + " is wider than its box, so the box should have something to "
      + "scroll");
    }
   });
  });
 });

test("a table box on an example is a keyboard stop only where it scrolls", function () {
 eachExample(function (at, found) {
  found.tables.forEach(function (t, n) {
   var which = at + ": table " + (n + 1);
   if (t.boxScrolls) {
    assert.strictEqual(t.tabIndex, 0, which + ": " + t.hidden + "px of the table is out of view, "
     + "so the box should be a keyboard stop, its tabIndex is " + t.tabIndex);
    assert.strictEqual(t.role, "region", which + ": it scrolls, so it should be announced as a "
     + "region, its role is " + JSON.stringify(t.role));
   } else {
    assert.strictEqual(t.tabIndex, -1, which + ": the table fits its box, so the stop should not "
     + "be there, its tabIndex is " + t.tabIndex);
    assert.strictEqual(t.role, null, which + ": the table fits its box, so the region should not "
     + "be there, its role is " + JSON.stringify(t.role));
   }
  });
 });
});

test("Tab lands on a table box that scrolls, and passes one whose table fits", function () {
 eachExample(function (at, found) {
  if (!found.tables.length) { return; }
  var t = found.tables[0];
  var k = found.keyboard;
  if (t.boxScrolls) {
   assert.ok(k.landedAt, at + ": " + t.hidden + "px of the table is out of view, so Tab should "
    + "land on the box, twelve presses never did");
   assert.strictEqual(k.ring.focusVisible, true, at + ": reached by Tab, so the box should match "
    + ":focus-visible and be given a ring, it does not");
   assert.notStrictEqual(k.ring.outlineStyle, "none", at + ": the focused box draws no outline");
   assert.ok(k.ring.outlineWidth >= 2, at + ": the ring should be thick enough to see, it is "
    + k.ring.outlineWidth + "px");
  } else {
   assert.strictEqual(k.landedAt, null, at + ": the table fits its box, so Tab should pass the box "
    + "by, it landed on it at press " + k.landedAt);
  }
 });
});

test("the focus ring on a table box is visible against the page as it is painted, in both schemes",
 function () {
  var ids = Object.keys(rings);
  assert.ok(ids.length >= 2, "the ring should have been read in both schemes, it was read at "
   + JSON.stringify(ids));
  SCHEMES.forEach(function (scheme) {
   assert.ok(ids.some(function (id) { return rings[id].scheme === scheme; }),
    "nothing was read in the " + scheme + " scheme: " + JSON.stringify(ids));
  });
  ids.forEach(function (id) {
   var r = rings[id];
   assert.ok(!r.error, id + ": " + r.error);
   assert.strictEqual(r.focusVisible, true, id + ": the box was reached by Tab, so it should match "
    + ":focus-visible and be given a ring");
   assert.ok(r.changed > 0, id + ": focusing the box changed no pixel in the clip, so whatever the "
    + "ring is declared as, none was painted");
   assert.ok(r.contrast >= RING_CONTRAST, id + ": the ring is rgb(" + r.ringColor + ") over rgb("
    + r.behindColor + "), a contrast of " + r.contrast + ":1, under the " + RING_CONTRAST
    + ":1 WCAG 1.4.11 asks of a focus indicator");
  });
 });

// The same ring where a reader on the site actually meets it, inside index.html's frame, and split
// by side. The reading above opens the example on its own, which is the other way in; neither
// stands for the other, because the frame is the thing that could clip a side of the ring away, and
// a mean colour over the whole clip reads the same whether four sides were painted or three.
test("the focus ring survives the gallery frame, on every side the frame holds, in both schemes",
 function () {
  var ids = Object.keys(framedRings);
  assert.ok(ids.length >= 2, "the framed ring should have been read in both schemes, it was read at "
   + JSON.stringify(ids));
  SCHEMES.forEach(function (scheme) {
   assert.ok(ids.some(function (id) { return framedRings[id].scheme === scheme; }),
    "nothing was read framed in the " + scheme + " scheme: " + JSON.stringify(ids));
  });
  ids.forEach(function (id) {
   var r = framedRings[id];
   assert.ok(!r.error, id + ": " + r.error);
   assert.strictEqual(r.focusVisible, true, id + ": the box was reached by Tab through the frame, "
    + "so it should match :focus-visible and be given a ring");
   assert.ok(r.changed > 0, id + ": focusing the box changed no pixel in the clip, so the frame is "
    + "showing a box the ring is not painted on");
   assert.ok(r.contrast >= RING_CONTRAST, id + ": framed, the ring is rgb(" + r.ringColor
    + ") over rgb(" + r.behindColor + "), a contrast of " + r.contrast + ":1, under the "
    + RING_CONTRAST + ":1 WCAG 1.4.11 asks of a focus indicator");
   Object.keys(r.owed).forEach(function (side) {
    if (!r.owed[side]) { return; }
    var got = r.perSide[side];
    assert.ok(got && got.painted > 0, id + ": the " + side + " of the ring reaches no further than "
     + "the frame's own rect and the shot, and not a pixel of it was painted - the box is at "
     + JSON.stringify(r.boxAt) + " on a surface of " + JSON.stringify(r.holds) + ", so the frame "
     + "edge has clipped that side of it");
    assert.ok(got.contrast >= RING_CONTRAST, id + ": the " + side + " of the ring is rgb("
     + got.ringColor + ") over rgb(" + got.behindColor + "), " + got.contrast + ":1, under "
     + RING_CONTRAST + ":1");
   });
  });
 });

// The reading that explains the one above: the ring carries a colour per scheme because the page
// carries a surface per scheme. These five were painted alike in both until 12.02.2026 - saved
// before the color-scheme meta the bookmarklet added on 11.25.2026, so the background on their body
// composited over a canvas that never darkened - and one outline-color was right for them while
// that held. They carry the meta and the dark block now, so the ring is read the way
// test/paste-ready.test.js reads it on the page the bookmarklet writes: #0969da against the
// rgb(249,250,250) light paints, #58a6ff against the rgb(19,20,20) dark paints.
//
// Both halves are asserted, and neither stands for the other. A page that stopped darkening would
// leave the dark colour on a light surface, which is the 2.42:1 the ring read before 11.22.2026; a
// page that darkened while one colour served both would be the same defect from the other side.
test("each committed example darkens with the reader's scheme, so its ring carries a colour per surface",
 function () {
  var byPage = {};
  Object.keys(rings).forEach(function (id) {
   var r = rings[id];
   if (r.error) { return; }
   byPage[r.at] = byPage[r.at] || {};
   byPage[r.at][r.scheme] = { behind: r.behindColor, outline: r.outline };
  });
  var pages = Object.keys(byPage);
  assert.ok(pages.length > 0, "no ring was read, so there is nothing to compare");
  pages.forEach(function (at) {
   var light = byPage[at].light;
   var dark = byPage[at].dark;
   assert.ok(light && dark, at + ": the page was not read in both schemes");
   var apart = Math.max(Math.abs(light.behind[0] - dark.behind[0]),
    Math.abs(light.behind[1] - dark.behind[1]), Math.abs(light.behind[2] - dark.behind[2]));
   assert.ok(apart > SCHEMES_APART, at + ": the page behind the box is rgb(" + light.behind
    + ") in light and rgb(" + dark.behind + ") in dark, " + apart + " apart per channel, where "
    + SCHEMES_APART + " is the least that is two surfaces rather than one read twice. The "
    + "color-scheme meta in the head and the background on the body are what darken it, and a page "
    + "painted alike in both has lost one of them - which leaves the ring's two colours one "
    + "surface to be read on.");
   assert.ok(lumOf(dark.behind) < lumOf(light.behind), at + ": the dark scheme should paint the "
    + "darker surface behind the box, it painted rgb(" + dark.behind + ") against the rgb("
    + light.behind + ") light paints");
   assert.notStrictEqual(light.outline, dark.outline, at + ": both schemes draw the ring "
    + light.outline + ". The page is painted light or dark with the reader's scheme, so one colour "
    + "is read on two surfaces: #0969da is 4.97:1 on the light canvas and 3.55:1 on the dark, "
    + "#58a6ff 2.42:1 on the light and 7.31:1 on the dark.");
  });
 });

test("the arrow keys bring the hidden columns into view, and take them back out", function () {
 eachExample(function (at, found) {
  if (!found.tables.length || !found.tables[0].boxScrolls) { return; }
  var k = found.keyboard;
  assert.ok(k.afterOne > 0, at + ": one press of ArrowRight on the focused box moved it to "
   + k.afterOne);
  // A pixel of slack: scrollWidth and clientWidth are whole numbers while the extent scrollLeft
  // can reach is fractional, so a box reading 474px out of view stops scrolling at 473.
  assert.ok(k.afterMany >= k.ring.max - 1, at + ": the arrow keys should reach the end of the "
   + k.ring.max + "px held out of view, they reached " + k.afterMany);
  assert.ok(k.afterLeft < k.afterMany, at + ": ArrowLeft should take the columns back out, it went "
   + "from " + k.afterMany + " to " + k.afterLeft);
 });
});

test("a table box that scrolls is named from the nearest heading above it", function () {
 eachExample(function (at, found) {
  found.tables.forEach(function (t, n) {
   var which = at + ": table " + (n + 1);
   if (!t.boxScrolls) {
    assert.strictEqual(t.ariaLabel, null, which + ": the table fits, so the box should carry no "
     + "name either, it is named " + JSON.stringify(t.ariaLabel));
    return;
   }
   assert.ok(t.ariaLabel && t.ariaLabel.length > 0, which + ": a region with no name is announced "
    + "as an unnamed region, its aria-label is " + JSON.stringify(t.ariaLabel));
   var headings = found.outline.map(function (h) { return h.text; });
   assert.ok(headings.indexOf(t.ariaLabel) >= 0, which + ": the box is named "
    + JSON.stringify(t.ariaLabel) + ", which is not one of the page's headings "
    + JSON.stringify(headings));
  });
 });
});

test("the fixed byline block covers none of the article's text", function () {
 eachExample(function (at, found) {
  // The block is fixed at the top left corner at every width, and the article is centred inside
  // half the page, so the two clear each other by the margin alone. A heading's vertical margin
  // changes with its level, and the heading inside the block became an h2 on 11.20.2026, so the
  // block is a different height now than the page was drawn against.
  assert.ok(found.covered.overlays.length > 0,
   at + ": the byline block should be fixed over the page, nothing on it is");
  assert.strictEqual(found.covered.total, 0, at + ": the block " + found.covered.overlays[0]
   + " covers " + found.covered.total + " text run(s): " + JSON.stringify(found.covered.hits));
 });
});

test("the byline block's own label stays inside the block", function () {
 assert.strictEqual(Object.keys(framedBylines).length, EXAMPLES.length * VIEWPORTS.length,
  "the framed reading should cover all five examples at both widths, it covers "
  + Object.keys(framedBylines).length);
 eachByline(function (at, read) {
  assert.ok(read && !read.error, at + ": " + (read ? read.error : "no byline reading"));
  assert.ok(read.label.length > 0, at + ": the block should hold a label, it holds none");
  assert.deepStrictEqual(read.past, [], at + ": the block is " + read.block + " on a " + read.page
   + "px page, and its own label leaves it: " + JSON.stringify(read.past));
 });
});

// The widths between the two the readings above are taken at. The label's tail reached the curve
// the block is clipped by at 840px to 849px and at 1191px to 1199px, where it just fits on one
// line, and the clip took about a square pixel off the final letter at the first band and two at
// the second. Both words still read at both bands, so this was a look rather than a break, and it
// is the same shape of thing as the dark focus ring was: correct at the two widths anybody read.
test("the byline block's label lands on the block's rounded corner at no width", function () {
 var names = Object.keys(cornerSweep);
 assert.strictEqual(names.length, EXAMPLES.length, "the sweep should cover all five examples, it "
  + "covers " + names.length + ": " + JSON.stringify(names));
 var expected = Math.floor((CORNER_WIDTHS.to - CORNER_WIDTHS.from) / CORNER_WIDTHS.step) + 1;
 names.forEach(function (file) {
  var read = cornerSweep[file];
  assert.ok(read && !read.error, file + ": " + (read ? read.error : "no corner reading"));
  assert.strictEqual(read.steps, expected, file + ": the sweep should read " + expected
   + " widths from " + CORNER_WIDTHS.from + "px, it read " + read.steps);
  // No tolerance is allowed here, and none is wanted: this is layout geometry rather than pixels,
  // so it repeats exactly, and the run rect crosses the curve a little before the ink does. The
  // reserve on the label leaves 6px between the two at the closest approach.
  assert.deepStrictEqual(read.on, [], file + ": the label lands on the block's rounded corner at "
   + read.on.length + " of " + read.steps + " widths, the first of them " + read.on[0]);
 });
});

// The same sweep, read for what the label says rather than for where it ends. The reading above is
// of a distance, so every one of these four passes it: a word the wrap cut in half, a line that
// stopped starting where the icon starts, a wrap that comes and goes twice as the page widens, and
// five inline copies of the rule that have drifted apart. Each is read at the widths the sweep
// already steps, which is why it costs one evaluate a width and not a second pass over the pages.
function eachCornerSweep(run) {
 var names = Object.keys(cornerSweep);
 assert.strictEqual(names.length, EXAMPLES.length, "the sweep should cover all five examples, it "
  + "covers " + names.length + ": " + JSON.stringify(names));
 var expected = Math.floor((CORNER_WIDTHS.to - CORNER_WIDTHS.from) / CORNER_WIDTHS.step) + 1;
 names.forEach(function (file) {
  var read = cornerSweep[file];
  assert.ok(read && !read.error, file + ": " + (read ? read.error : "no corner reading"));
  assert.strictEqual(read.layout.length, expected, file + ": the label should be read at "
   + expected + " widths from " + CORNER_WIDTHS.from + "px, it was read at "
   + read.layout.length);
  run(file, read, expected);
 });
}

test("the badge's label reads as its own whole words at every width", function () {
 eachCornerSweep(function (file, read, expected) {
  assert.deepStrictEqual(read.split, [], file + ": the wrap breaks a word of the label at "
   + read.split.length + " of " + expected + " widths, the first of them " + read.split[0]);
 });
});

test("the badge's label starts at one left edge, and at the icon's while it sits under it",
 function () {
  eachCornerSweep(function (file, read, expected) {
   assert.deepStrictEqual(read.offLeft, [], file + ": the label's lines start at different left "
    + "edges at " + read.offLeft.length + " of " + expected + " widths, the first of them "
    + read.offLeft[0]);
   assert.deepStrictEqual(read.offIcon, [], file + ": the label sits under the icon and starts "
    + "somewhere else at " + read.offIcon.length + " of " + expected + " widths, the first of "
    + "them " + read.offIcon[0]);
  });
 });

test("the badge takes its three shapes once each, and in that order, as the page widens",
 function () {
  eachCornerSweep(function (file, read) {
   var order = read.shapes.map(function (row) { return row.reads.split(":")[0]; });
   assert.deepStrictEqual(order, BADGE_SHAPES, file + ": the badge should take its three shapes "
    + "once each in order, it reads as " + read.shapes.length + " run(s): "
    + JSON.stringify(read.shapes.map(function (row) { return row.from + "px " + row.reads; })));
  });
 });

test("the five examples lay the badge's label out alike at every width", function () {
 var names = Object.keys(cornerSweep);
 var first = names[0];
 var reference = cornerSweep[first];
 assert.ok(reference && !reference.error,
  first + ": " + (reference ? reference.error : "no corner reading"));
 names.slice(1).forEach(function (file) {
  var read = cornerSweep[file];
  assert.ok(read && !read.error, file + ": " + (read ? read.error : "no corner reading"));
  var differs = [];
  for (var i = 0; i < reference.layout.length && differs.length < 3; i++) {
   if (read.layout[i] !== reference.layout[i]) {
    differs.push((CORNER_WIDTHS.from + i * CORNER_WIDTHS.step) + "px: " + first + " reads "
     + JSON.stringify(reference.layout[i]) + " and " + file + " reads "
     + JSON.stringify(read.layout[i]));
   }
  }
  assert.deepStrictEqual(differs, [], "the rule is copied inline into each of the five pages and "
   + "these two copies have parted company: " + JSON.stringify(differs));
 });
});

test("the byline block's own label is painted over none of the heading beside it", function () {
 eachByline(function (at, read) {
  assert.ok(read && !read.error, at + ": " + (read ? read.error : "no byline reading"));
  assert.deepStrictEqual(read.onHeading, [], at + ": the label is at " + JSON.stringify(read.label)
   + " and the heading's runs at " + JSON.stringify(read.heading) + ": "
   + JSON.stringify(read.onHeading));
 });
});

// The fifth reading of the block, and the first of the block itself rather than of the label on it.
// The other four all answer where the label sits; this one answers whether the shape the label is
// written on reads against the page beside it. The block is `background: #000` behind a `2px solid
// black` border with an 80px bottom-right radius, so the border is its whole outline: at 20.08:1 on
// a near-white canvas the shape is unmistakable, and at 1.14:1 on the near-black canvas the
// bookmarklet paints today it is gone, corner and all, while the white label on it still reads at
// 21:1. The bookmarklet was given a dark-scheme border on 11.27.2026, and what these five say is
// read in the test two below: none of them darkens, so both schemes here are one surface until they
// are brought in step with it.
test("the corner badge reads against the canvas behind it, in both schemes", function () {
 var ids = Object.keys(badges);
 assert.strictEqual(ids.length, EXAMPLES.length * SCHEMES.length, "the badge should have been read "
  + "on all five examples in both schemes, it was read at " + ids.length + ": "
  + JSON.stringify(ids));
 ids.forEach(function (id) {
  var read = badges[id];
  assert.ok(read && !read.error, id + ": " + (read ? read.error : "no badge reading"));
  var border = rgbOf(read.border);
  var face = rgbOf(read.face);
  assert.ok(border, id + ": the block carries no border colour to read, it gives "
   + JSON.stringify(read.border));
  assert.ok(face, id + ": the block carries no surface colour to read, it gives "
   + JSON.stringify(read.face));
  assert.ok(parseFloat(read.width) >= 1, id + ": the block's border is " + read.width
   + " wide, so there is no outline to read whatever colour it is");
  assert.ok(parseFloat(read.radius) > 0, id + ": the block's bottom right corner is square, and "
   + "the rounded corner is the shape of the badge");
  assert.ok(lumOf(face) < 0.05, id + ": the block's surface is rgb(" + face + "). The white label "
   + "on it is read against that surface, so the surface stays dark and the border is what carries "
   + "the shape.");
  var got = contrastOf(border, read.canvas);
  assert.ok(got >= BADGE_CONTRAST, id + ": the block's border is rgb(" + border + ") over the rgb("
   + read.canvas + ") painted beside it, a contrast of " + got + ":1, under the " + BADGE_CONTRAST
   + ":1 WCAG 1.4.11 asks of a shape a reader has to make out. The border is the block's own "
   + "outline and the 80px corner that is the shape of the badge, so under it the block has no "
   + "edge and no corner, however well the label on it reads. The bookmarklet's own dark value is "
   + "#6e7681, 4.02:1 on the rgb(19,20,20) it paints in dark.");
 });
});

// The sixth reading of the block, and the first of what is drawn on the disc rather than of the
// block or the label. The other five all answer where something sits or what it reads against; this
// one answers whether anything was drawn at all. It is a pixel count rather than a ratio because
// there is no text run inside the disc to measure and the block's own border still passed 1.4.11 at
// 4.02:1 while the mark was gone: the icon is `<path fill='currentColor'>` on an svg carrying
// `background: white`, and these five sheets set no colour on `div[data-side='1'] svg`, so the fill
// came from the inherited colour - which is exactly what the color-scheme meta added on 12.02.2026
// let the browser flip. Read on 12.02.2026 signed out of everything: in light the fill computed
// rgb(0,0,0) and the mark was most of the disc, in dark it computed rgb(255,255,255) and none of it
// was, on every page and in both views. The bookmarklet's own sheet pins `color: #000` on that rule
// and has since after these five were saved, which is the one declaration in either sheet a scheme
// flip can strand.
test("the badge's own mark is painted on its disc, in both schemes", function () {
 var ids = Object.keys(badges);
 assert.strictEqual(ids.length, EXAMPLES.length * SCHEMES.length, "the mark should have been read "
  + "on all five examples in both schemes, it was read at " + ids.length + ": "
  + JSON.stringify(ids));
 ids.forEach(function (id) {
  var read = badges[id];
  assert.ok(read && !read.error, id + ": " + (read ? read.error : "no badge reading"));
  assert.ok(read.mark, id + ": the block carries no disc to read a mark off");
  assert.ok(read.mark.inside > 0, id + ": the disc's shot is " + read.mark.box + " and holds no "
   + "pixel inside the circle inscribed in it, so there was nowhere for a mark to be");
  assert.ok(read.mark.drawn >= MARK_PIXELS, id + ": " + read.mark.drawn + " of the "
   + read.mark.inside + " pixels inside the disc differ from the " + read.disc + " the disc is "
   + "painted, where " + MARK_PIXELS + " is the least that is a mark a reader can see. The icon "
   + "takes its fill from the inherited colour, which computes " + read.markFill + " here, so a "
   + "scheme that flips it paints the mark in the disc's own colour and the badge opens on a blank "
   + "disc - the brightest thing on a near-black page, and the first thing a reader's eye lands "
   + "on. `color: #000` on div[data-side='1'] svg is what pins it, as the bookmarklet's own sheet "
   + "has it.");
 });
});

// The address and the keys in the two Installing one paragraphs, added to the page on 11.26.2026.
// install.html names a monospace stack for its own file names and is painted in it; index.html
// opens with `* { font-family: sans-serif, system-ui, helvetica; }` and carried no code or kbd rule
// until 11.27.2026, so both marks computed to the body's own face at the body's own size with no
// surface and no border. #000 on white at 21:1 is legible, and legible as prose: nothing said that
// the javascript: in the first paragraph is the text of an address, or that the Ctrl and A in the
// second are keys.
test("the address and the keys in the Installing one paragraphs are drawn as marks, not as prose",
 function () {
  var marks = site.identity.marks;
  assert.ok(marks.prose, "the Installing one section carries no paragraph to read the prose off");
  ["code", "kbd"].forEach(function (tag) {
   var mark = marks[tag];
   assert.ok(mark, "the Installing one paragraphs carry no <" + tag + ">, and the two of them are "
    + "where the address and the keys are written");
   assert.ok(/mono/i.test(mark.family), "the <" + tag + "> holding " + JSON.stringify(mark.words)
    + " is drawn in " + mark.family + ", which is the prose's own face (" + marks.prose.family
    + "). install.html names ui-monospace, SFMono-Regular, Consolas, monospace for its file names "
    + "and this page's marks follow it.");
   assert.notStrictEqual(mark.surface, "rgba(0, 0, 0, 0)", "the <" + tag + "> holding "
    + JSON.stringify(mark.words) + " is painted on the page's own canvas, so nothing but its face "
    + "marks it off from the words around it");
   assert.ok(parseFloat(mark.padding) > 0, "the <" + tag + "> holding " + JSON.stringify(mark.words)
    + " has no padding, so the surface behind it is drawn tight against the glyphs");
  });
  // A key is a key because it is drawn as one. The address is not: a border around it would read as
  // a box rather than as an address, which is why only one of the two carries one.
  assert.strictEqual(marks.kbd.borderStyle, "solid", "the <kbd> holding "
   + JSON.stringify(marks.kbd.words) + " is drawn with a " + marks.kbd.borderStyle + " border, so "
   + "it is a word on a wash rather than a key");
  assert.ok(parseFloat(marks.kbd.borderWidth) >= 1, "the <kbd> holding "
   + JSON.stringify(marks.kbd.words) + " has a border " + marks.kbd.borderWidth + " wide");
  assert.strictEqual(marks.code.borderStyle, "none", "the <code> holding "
   + JSON.stringify(marks.code.words) + " is boxed in a " + marks.code.borderStyle + " border, "
   + "which draws an address as a key");
 });

// ----------------------------------------------------------------------------------------------- //
// The gallery in the reader's own colour scheme
// ----------------------------------------------------------------------------------------------- //

// The page the five examples are framed by, read the way the examples themselves are read above.
// Until 12.03.2026 index.html declared no color-scheme and put no background on its body, so the
// browser painted it light whatever the reader asked for - and from 12.02.2026 the five examples it
// frames darken, which left a dark reader a white page of black prose framing a near-black example,
// with install.html beside it white too. Nothing in the suite read either page's own surface, so
// every reading in this file and in test/install.test.js passed on it: the canvas is not a declared
// value, and each of the two tests here is of something no CSSOM answers.
test("the gallery darkens with the reader's scheme, as the examples it frames do", function () {
 SCHEME_WIDTHS.forEach(function (width) {
  var here = schemes[width];
  assert.ok(here, "the gallery was not read at " + width + "px");
  var light = here.light;
  var dark = here.dark;
  var at = "@" + width + "px";
  assert.ok(light && dark, at + ": the gallery was not read in both schemes");
  var apart = apartOf(light.canvas, dark.canvas);
  assert.ok(apart > SCHEMES_APART, at + ": the gallery's canvas is rgb(" + light.canvas + ") in "
   + "light and rgb(" + dark.canvas + ") in dark, " + apart + " apart per channel, where "
   + SCHEMES_APART + " is the least that is two surfaces rather than one read twice. The "
   + "color-scheme meta in the head is what hands the canvas to the browser, and a page that "
   + "declares none is painted light whatever the reader asked for - which frames five examples "
   + "that darken in a page that does not.");
  assert.ok(lumOf(dark.canvas) < lumOf(light.canvas), at + ": the dark scheme should paint the "
   + "darker canvas, it painted rgb(" + dark.canvas + ") against the rgb(" + light.canvas + ") "
   + "light paints");
  SCHEMES.forEach(function (scheme) {
   var read = here[scheme];
   var got = contrastOf(read.prose, read.canvas);
   assert.ok(got >= TEXT_CONTRAST, scheme + " " + at + ": the page's own prose is rgb(" + read.prose
    + ") on the rgb(" + read.canvas + ") it paints, a contrast of " + got + ":1, under the "
    + TEXT_CONTRAST + ":1 WCAG 1.4.3 asks. The browser pairs the two when the meta names both "
    + "schemes, so a page that reads badly here has pinned one of them and left the other to the "
    + "browser.");
  });
 });
});

// The surfaces the page paints itself, which the browser cannot pair with anything: each is a light
// wash, a light face or a near-black edge chosen for a white page, and a scheme flip moves the
// canvas out from under every one of them at once. The two readings are different failures - the one
// above is a page that did not darken, this one a page that darkened and left its own surfaces
// behind - and neither stands for the other. #021 words on the near-black canvas read 1.07:1 and a
// #021 frame edge on it 1.02:1, which is a frame with no edge around the example a reader came for.
test("every surface the gallery paints itself is read on what it is painted on, in both schemes",
 function () {
  SCHEME_WIDTHS.forEach(function (width) {
   var here = schemes[width];
   assert.ok(here, "the gallery was not read at " + width + "px");
   SCHEMES.forEach(function (scheme) {
    var read = here[scheme];
    assert.ok(read, "the gallery was not read in " + scheme + " at " + width + "px");
    GALLERY_SURFACES.forEach(function (want) {
     var found = read.at[want.at];
     var at = scheme + " @" + width + "px " + want.at;
     assert.ok(found && !found.error, at + ": " + (found ? found.error : "no surface reading"));
     assert.ok(found.surface, at + ": nothing was read of the surface behind it");
     if (!want.noText) {
      assert.ok(found.color, at + ": no colour to read the words in");
      var got = contrastOf(found.color, found.surface);
      assert.ok(got >= TEXT_CONTRAST, at + ": the words are rgb(" + found.color + ") on the rgb("
       + found.surface + ") painted behind them, a contrast of " + got + ":1, under the "
       + TEXT_CONTRAST + ":1 WCAG 1.4.3 asks at this page's sizes");
     }
     if (want.wash) {
      var off = apartOf(found.surface, read.canvas);
      assert.ok(off >= DRAWN_APART, at + ": the wash composites to rgb(" + found.surface
       + ") over the rgb(" + read.canvas + ") canvas, " + off + " apart per channel, under the "
       + DRAWN_APART + " that is a wash drawn at all rather than the canvas read twice. The wash "
       + "is the whole of what marks the run off from the prose around it");
     }
     if (want.edge) {
      assert.ok(found.edge, at + ": no edge colour to read, and " + want.edge + " is what draws "
       + "it");
      if (want.edgeOn === "canvas") {
       var edged = contrastOf(found.edge, found.edgeSurface);
       assert.ok(edged >= EDGE_CONTRAST, at + ": the edge is rgb(" + found.edge + ") on the rgb("
        + found.edgeSurface + ") painted behind it, " + edged + ":1, under the " + EDGE_CONTRAST
        + ":1 WCAG 1.4.11 asks of a shape a reader has to make out. The edge is this control's "
        + "whole outline, so under it there is no control there to see");
      } else {
       var step = apartOf(found.edge, found.edgeSurface);
       assert.ok(step >= DRAWN_APART, at + ": the edge is rgb(" + found.edge + ") on the rgb("
        + found.edgeSurface + ") it is drawn on, " + step + " apart per channel, under the "
        + DRAWN_APART + " that is an edge drawn at all. A key reads as a key because it is drawn "
        + "with one");
      }
     }
    });
   });
  });
 });


// The ring, which is the one thing this page draws outside a face it paints. The pass above walks
// the faces; a ring at a 2px offset is on none of them, it is on whatever the parent paints, and
// until 12.04.2026 the dark scheme raised the navigation block to #262c36 without giving the ring a
// colour for it. #0969da reads 3.27:1 on the #021 block a light reader sees and 2.7:1 on the raised
// one, under the 3:1 WCAG 1.4.11 asks of a shape a reader has to make out - so the one page state
// that tells a keyboard reader where they are was the state the scheme work moved out from under.
//
// Every reading is taken by pressing Tab. focus() does not match :focus-visible, so the rule never
// applies and outline-color stays at its initial currentColor, which is the box's own text colour
// and clears 3:1 several times over on every box read here: a pass written that way is green
// against a page with no ring at all.
test("the ring Tab draws is read on what it lands on, in both schemes", function () {
 SCHEMES.forEach(function (scheme) {
  var read = galleryRings[scheme];
  assert.ok(read, "the gallery's rings were not read in " + scheme);
  GALLERY_RINGS.forEach(function (want) {
   var found = read.at[want.at];
   var at = scheme + " " + want.kind;
   assert.ok(found && !found.error, at + ": " + (found ? found.error : "no reading"));
   assert.ok(found.ring, at + ": Tab never landed on " + want.at + " in " + RING_TABS
    + " presses, it walked " + JSON.stringify(read.walked) + ". A kind of focusable thing the "
    + "keyboard cannot reach is a defect of its own, and its ring cannot be read either way");
   assert.ok(found.ring.visible, at + ": " + want.at + " was reached by Tab and :focus-visible "
    + "does not match it, so the ring rule never applied. outline-color is "
    + found.ring.color + ", which is the initial currentColor rather than a ring");
   assert.strictEqual(found.ring.style, "solid", at + ": the ring is drawn " + found.ring.style);
   var ringed = rgbOf(found.ring.color);
   assert.ok(ringed, at + ": no outline colour to read, getComputedStyle answers "
    + found.ring.color);
   var got = contrastOf(ringed, found.surface);
   assert.ok(got >= EDGE_CONTRAST, at + ": the ring is rgb(" + ringed + ") at an offset of "
    + found.ring.offset + ", which puts it on the rgb(" + found.surface + ") "
    + want.behind + " paints behind it (" + found.share + " of that box), a contrast of " + got
    + ":1, under the " + EDGE_CONTRAST + ":1 WCAG 1.4.11 asks of a shape a reader has to make "
    + "out. Read against the canvas instead this passes, which is why it is not read there: the "
    + "ring is painted on the parent, and a parent this page gives a face to is a parent that "
    + "owes the ring a colour");
  });
 });
});

// The other half of the same rule, and the one the pass above cannot see. :focus-visible is the
// browser's own state and matches after a Tab whatever the sheet spells, so a rule written :focus
// instead would pass every assertion above - the state matches, the outline is solid, the colour is
// the colour - and still draw a ring round every link a reader clicks. Only a pointer tells the two
// spellings apart.
//
// Read on 12.06.2026 in both schemes: :focus-visible matches neither, and outline-style reads none
// in both, so this is a guard rather than a repair. It is read at 1280px alone, where the ring pass
// is: read at 390px the four stops answer what they answer at 1280px to the byte, because what the
// ring lands on comes from .sideNav's own 5px side padding and from the canvas, and the grid
// dropping to one column moves neither.
test("a navigation link reached by clicking it is given no ring, which is the other half of "
 + ":focus-visible", function () {
  SCHEMES.forEach(function (scheme) {
   var read = galleryRings[scheme];
   assert.ok(read, "the gallery's rings were not read in " + scheme);
   var on = read.clicked;
   assert.ok(on && !on.error, scheme + ": " + ((on && on.error) || "nothing was clicked"));
   assert.ok(on.active, scheme + ": the click should have left the focus on the link it was aimed "
    + "at (" + on.tag + " " + JSON.stringify(on.text) + "), and it did not - so what is read "
    + "below is a box the pointer never reached");
   assert.ok(on.focused, scheme + ": the clicked link does not match :focus either, so the click "
    + "gave it nothing to be read for");
   assert.strictEqual(on.visible, false, scheme + ": " + GALLERY_RINGS[2].kind + " was reached by "
    + "clicking it and :focus-visible matches it, so the ring rule applies to a pointer as well as "
    + "to the key. A sheet spelling :focus instead of :focus-visible reads exactly like this, and "
    + "passes every assertion the walk above makes");
   assert.strictEqual(on.style, "none", scheme + ": " + GALLERY_RINGS[2].kind + " is drawn an "
    + "outline of " + on.style + " " + on.width + " " + on.color + " after a click. A ring is "
    + "where the keyboard is, so one round a box a reader just clicked says the key is somewhere "
    + "it is not");
  });
 });
