// *********************************************************************************************** //
// pages.test                                                                                      //
// Check the practice pages under test/fixtures/pages are fit to show a reader.                     //
// *********************************************************************************************** //
// Run with node --test test/pages.test.js, which npm test does between harness.test.js and the
// bookmarklets themselves. The file is named rather than discovered, for the reason harness.test.js
// is: node --test treats every .js file under a folder called test as a test file, and
// test/fixtures/bookmarklets holds fourteen that are bookmarklets.
//
// These pages are two things at once - the fixtures test-bm.js runs against, and the practice pages
// the deployed site links to. test-bm.js proves the bookmarklets still work on them, and
// harness.test.js proves the harness reads them correctly. Neither asserts the pages are fit to
// show anyone, which is what this file is for. Three defects sat in them from the day they were
// committed while the suite stayed green: a heading level skipped on six of the nine, a table that
// scrolled the whole document sideways under 400px, and a fixed readout sitting on top of the text
// it reports on.
//
// Everything is measured from the rendered page at three viewports, served from the same fake origin
// test-bm.js uses so links, anchors and the embedded frame resolve as they would on a site. Text is
// measured as glyph runs, through Range.getClientRects, rather than as element boxes: a wide list
// item whose words stop short of an overlay is not a defect, and an element box says it is.

var test = require("node:test");
var assert = require("node:assert");
var fs = require("node:fs");
var path = require("node:path");
var playwright = require("playwright");

var pagesDir = path.resolve(__dirname, "fixtures", "pages");
var origin = "https://fixtures.test";

var types = {
 ".html": "text/html; charset=utf-8",
 ".css": "text/css; charset=utf-8",
 ".js": "text/javascript; charset=utf-8",
 ".svg": "image/svg+xml",
 ".png": "image/png",
 ".webm": "video/webm"
};

// The thirteen pages a reader is shown. Four more sit in the same folder and are not among them, for a
// test to read rather than for anyone to practise on: self-test-noisy.html logs a console error and
// throws on purpose, self-test-overflow.html paints a heading out of its own cell on purpose, over a
// heading that paints its words in one table and over one served at font-size 0 in the next,
// self-test-drag.html moves a box by pointer events and says where it landed, for the harness's drag
// step, and self-test-answer.html holds an answer with backslash sequences in it, for the entry of
// the bookmarklet that copies one.
var PAGES = ["index.html", "article.html", "table.html", "form.html", "sidebar.html",
 "video.html", "footage.html", "captions.html", "images.html", "lazy.html", "scroll.html",
 "snippet.html", "code.html"];

// A desktop width, a tablet width and a phone width. Two of the three defects above showed at the
// desktop width and not the phone width, or the other way about. 880px is here for a third reason:
// it sits in the band between scroll.html's two readout breakpoints, where the readout is narrowed
// but the page no longer insets its text for it. Nothing measured that band until it was added, and
// it is the first width at which the inset is off, so a breakpoint moved by a pixel reads as a
// failure here rather than as a page nobody looked at.
var VIEWPORTS = [{ width: 1280, height: 720 }, { width: 880, height: 720 }, { width: 400, height: 720 }];

// snippet.html's table carries no caption, and is the one table here that should not. That page is a
// converter fixture holding one of each construct, and dom_Clipboard_ConvertPageToMarkdown pins its
// whole markdown output in test-bm.json, which a caption would change. Every table a reader reads as
// content is on table.html, and all three of those are captioned. The third, added on 12.07.2026
// for dom_Clipboard_CopyTableAsCsv, is the one carrying spanned cells: a two-row header whose Loop
// column spans both rows, two headings spanning a pair of columns each, and a footer row spanning
// three and then two. Nothing else here holds a colspan or a rowspan, so it is the only page that
// says what a bookmarklet reading a table does with one.
var UNCAPTIONED = ["snippet.html"];

// The one page a bookmarklet is run on here, and the two bookmarklets run on it. Everything above
// reads the pages as they are served; these two appear only once a reader has run something, and
// nothing in this repository asserted where they paint. test-bm.json counts what a bookmarklet
// added and reads the clipboard it wrote, and readCoveredText below measures the pages' own
// furniture alone, so the two defects the 12.09.2026 review found - a copy button seated on the
// one line of code it belonged to, and a panel reporting a quote while sitting on the line it had
// just quoted - both passed every check the suite ran. These read the geometry instead, at the
// same three viewports.
var OVERLAY_PAGE = "code.html";
var OVERLAYS = [
 { file: "dom_Clipboard_CopyCodeBlocks.js",
   mark: "clipboardCopyCodeBlocksButton--__-unlikely_-_name-__--clipboardCopyCodeBlocksButton" },
 { file: "dom_Clipboard_QuoteSelectionWithSource.js",
   host: "clipboardQuoteSelectionWithSource--__-unlikely_-_name-__--clipboardQuoteSelectionWithSource" }
];
var jsDir = path.resolve(__dirname, "..", "JSFormatted");

// A pixel of overlap is a rounding edge rather than a character a reader cannot read, which is the
// tolerance readCoveredText already uses.
var TOUCH = 1;

function overlap(a, b) {
 var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
 var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
 return (w > TOUCH && h > TOUCH) ? { w: Math.round(w), h: Math.round(h) } : null;
}

function box(r) {
 return Math.round(r.left) + "," + Math.round(r.top) + " to "
  + Math.round(r.right) + "," + Math.round(r.bottom);
}

// What a URL field leaves of a pasted bookmarklet, and the percent escapes decoded the way a
// browser decodes a javascript: URL, as test-bm.js and paste-ready.test.js both do it. The point
// is that what is run here is what a reader's bookmark runs, line breaks taken out and all.
function percentDecode(text) {
 return String(text).replace(/(?:%[0-9A-Fa-f]{2})+/g, function (run) {
  try {
   return decodeURIComponent(run);
  } catch (err) {
   return run.replace(/%([0-9A-Fa-f]{2})/g, function (all, hex) {
    return String.fromCharCode(parseInt(hex, 16));
   });
  }
 });
}

function pasteable(file) {
 var text = fs.readFileSync(path.join(jsDir, file), "utf8").replace(/^\uFEFF/, "");
 var joined = text.replace(/[\r\n\t]/g, "");
 return percentDecode(joined.replace(/^\s*javascript:/i, ""));
}

// ----------------------------------------------------------------------------------------------- //
// Measuring
// ----------------------------------------------------------------------------------------------- //

// The same fake origin test-bm.js serves, so a page's own links and its embedded frame resolve. A
// path that is missing, or that climbs out of the folder, is a 404 the page sees.
async function serveFixtures(page) {
 await page.route(origin + "/**", async function (route) {
  var asked = "";
  try {
   asked = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, "");
  } catch (err) {
   asked = "";
  }
  var file = path.resolve(pagesDir, asked || "index.html");
  if (file.indexOf(pagesDir + path.sep) !== 0
   || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
   await route.fulfill({ status: 404, contentType: "text/plain; charset=utf-8",
    body: "no fixture page: " + asked }).catch(function () { });
   return;
  }
  await route.fulfill({ status: 200,
   contentType: types[path.extname(file).toLowerCase()] || "application/octet-stream",
   body: fs.readFileSync(file) }).catch(function () { });
 });
}

// ---- collectors, each evaluated whole inside the page ----

function readHeadings() {
 var first = document.querySelector("h1");
 return {
  title: document.title,
  h1s: document.querySelectorAll("h1").length,
  h1: first ? (first.textContent || "").trim() : null
 };
}

function readOutline() {
 var heads = document.querySelectorAll("h1,h2,h3,h4,h5,h6");
 return Array.prototype.map.call(heads, function (h) {
  return { level: Number(h.tagName.slice(1)), text: (h.textContent || "").trim().slice(0, 50) };
 });
}

function readOverflow() {
 var d = document.documentElement;
 var culprits = [];
 if (d.scrollWidth > d.clientWidth + 1) {
  Array.prototype.forEach.call(document.querySelectorAll("*"), function (el) {
   var r = el.getBoundingClientRect();
   if (r.width > 0 && r.right > d.clientWidth + 1) {
    culprits.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "")
     + " right=" + Math.round(r.right));
   }
  });
 }
 return { scrollWidth: d.scrollWidth, clientWidth: d.clientWidth, culprits: culprits.slice(0, 6) };
}

// Every glyph run on the page against every element the page has taken out of the flow and left
// floating over it. Text inside such an element is the overlay's own and is skipped, as is text
// that is not rendered at all.
function readCoveredText() {
 var floating = Array.prototype.filter.call(document.querySelectorAll("body *"), function (el) {
  var s = getComputedStyle(el);
  return (s.position === "fixed" || s.position === "sticky")
   && s.visibility !== "hidden" && el.getClientRects().length > 0;
 });
 if (floating.length === 0) { return { overlays: 0, total: 0, hits: [] }; }

 var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
 var hits = [];
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var owner = node.parentElement;
  if (!owner) { continue; }
  var mine = floating.some(function (f) { return f === owner || f.contains(owner); });
  if (mine) { continue; }
  var style = getComputedStyle(owner);
  if (style.visibility === "hidden" || style.display === "none") { continue; }

  var range = document.createRange();
  range.selectNodeContents(node);
  var runs = range.getClientRects();
  for (var i = 0; i < runs.length; i++) {
   var t = runs[i];
   if (!(t.width > 0 && t.height > 0)) { continue; }
   for (var j = 0; j < floating.length; j++) {
    var over = floating[j];
    var r = over.getBoundingClientRect();
    var w = Math.min(r.right, t.right) - Math.max(r.left, t.left);
    var h = Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top);
    // A pixel of overlap is a rounding edge, not text a reader cannot read.
    if (w > 1 && h > 1) {
     hits.push({
      overlay: over.tagName.toLowerCase() + (over.id ? "#" + over.id : ""),
      text: node.nodeValue.trim().slice(0, 50),
      overlap: Math.round(w) + "x" + Math.round(h)
     });
    }
   }
  }
 }
 return { overlays: floating.length, total: hits.length, hits: hits.slice(0, 6) };
}

// Each scrolling table box: whether it has anything to scroll, whether it is a keyboard stop, how
// it is named, and where its caption text sits once the table has been scrolled to its end beneath
// it. The box is put back where it was, so the measurements after this one see the page at rest.
function readTableScroll() {
 return Array.prototype.map.call(document.querySelectorAll(".table_scroll"), function (box) {
  var resting = box.scrollLeft;
  box.scrollLeft = box.scrollWidth;
  var scrolled = box.scrollLeft;
  var span = box.querySelector("caption span");
  var outer = box.getBoundingClientRect();
  var title = span ? span.getBoundingClientRect() : null;
  box.scrollLeft = resting;
  return {
   overflows: box.scrollWidth > box.clientWidth,
   role: box.getAttribute("role"),
   tabindex: box.getAttribute("tabindex"),
   labelledBy: box.getAttribute("aria-labelledby"),
   label: box.getAttribute("aria-label"),
   scrolledTo: Math.round(scrolled),
   captionText: span ? (span.textContent || "").trim() : null,
   captionInside: title ? (title.left >= outer.left - 1 && title.right <= outer.right + 1) : false
  };
 });
}

// What a page with a fixed readout gives up to it at this width: the inset its three full-width
// bands take on the right, and the width the readout itself has been narrowed to. Null on the eight
// pages that carry no readout.
function readReadoutBand() {
 var readout = document.querySelector(".readout");
 var main = document.querySelector("main");
 if (!readout || !main) { return null; }
 function padRight(el) {
  return el ? Math.round(parseFloat(getComputedStyle(el).paddingRight)) : null;
 }
 return {
  inset: padRight(main),
  headerInset: padRight(document.querySelector("header.page")),
  footerInset: padRight(document.querySelector("footer.page")),
  readoutWidth: Math.round(readout.getBoundingClientRect().width)
 };
}

// What the keyboard reached, and whether the browser drew a ring on it. A stop a reader cannot see
// is a different defect from no stop at all, so the ring is read rather than assumed.
function readFocused() {
 var el = document.activeElement;
 if (!el || el === document.body) { return { tag: null, text: "", isBox: false, ring: false }; }
 var style = getComputedStyle(el);
 var visible = false;
 try { visible = el.matches(":focus-visible"); } catch (err) { visible = false; }
 return {
  tag: el.tagName.toLowerCase(),
  text: (el.textContent || "").trim().slice(0, 40),
  tabindex: el.getAttribute("tabindex"),
  isBox: el === document.querySelector(".table_scroll"),
  ring: visible && style.outlineStyle !== "none"
 };
}

function readTables() {
 return Array.prototype.map.call(document.querySelectorAll("table"), function (t) {
  var cap = t.querySelector("caption");
  return {
   caption: cap ? (cap.textContent || "").trim() : null,
   captionVisible: cap ? cap.getClientRects().length > 0 : false,
   headers: t.querySelectorAll("th").length,
   headerRow: !!t.querySelector("thead tr th")
  };
 });
}

function readControls() {
 var found = document.querySelectorAll("input,select,textarea");
 return Array.prototype.map.call(found, function (c) {
  var tied = c.id ? document.querySelector("label[for=" + JSON.stringify(c.id) + "]") : null;
  var label = tied || c.closest("label");
  return {
   tag: c.tagName.toLowerCase(),
   id: c.id || null,
   tiedByFor: !!tied,
   text: label ? (label.textContent || "").trim() : null,
   visible: label ? label.getClientRects().length > 0 : false
  };
 });
}

function readBackLink() {
 var link = Array.prototype.filter.call(document.querySelectorAll("a"), function (a) {
  return /all practice pages/i.test((a.textContent || "").trim());
 })[0];
 return link ? link.getAttribute("href") : null;
}

function readIndexLinks() {
 return Array.prototype.map.call(document.querySelectorAll("main ul li a"), function (a) {
  return { href: a.getAttribute("href"), text: (a.textContent || "").trim() };
 });
}

function readScrollRange() {
 var d = document.documentElement;
 return d.scrollHeight - d.clientHeight;
}

// ---- collectors for the overlays a bookmarklet adds ----

// Where each added copy button paints, and where every glyph run of the block it was added to
// paints. The button's own box is read from inside the seat's shadow root: the seat is a span with
// a line-height of 0 and no size of its own, so its box is not the button's.
function readAddedButtons(mark) {
 return Array.prototype.map.call(document.querySelectorAll("." + mark), function (seat) {
  var pre = seat.closest("pre");
  var btn = seat.shadowRoot ? seat.shadowRoot.querySelector("button") : null;
  var r = (btn || seat).getBoundingClientRect();
  var target = pre && pre.children.length === 1 && pre.firstElementChild.tagName === "CODE"
   ? pre.firstElementChild : pre;
  var runs = [];
  if (target) {
   var walk = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, null);
   var node = null;
   while ((node = walk.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
    var range = document.createRange();
    range.selectNodeContents(node);
    var rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) {
     if (!(rects[i].width > 1 && rects[i].height > 1)) { continue; }
     runs.push({ left: rects[i].left, right: rects[i].right,
      top: rects[i].top, bottom: rects[i].bottom });
    }
   }
  }
  return { block: pre ? pre.id : "(not in a block)", label: btn ? btn.textContent.trim() : null,
   button: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, runs: runs };
 });
}

// Select the first line of one block, the way a reader drags across it.
function selectFirstLine(blockId) {
 var pre = document.getElementById(blockId);
 var walk = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT, null);
 var node = walk.nextNode();
 while (node && !node.nodeValue.trim()) { node = walk.nextNode(); }
 if (!node) { return false; }
 var text = node.nodeValue;
 var from = 0;
 while (from < text.length && /\s/.test(text[from])) { from++; }
 var to = text.indexOf(String.fromCharCode(10), from);
 if (to < 0) { to = text.length; }
 var range = document.createRange();
 range.setStart(node, from);
 range.setEnd(node, to);
 var picked = window.getSelection();
 picked.removeAllRanges();
 picked.addRange(range);
 return true;
}

// Where the panel paints, what it says, and every on-screen rectangle of what is selected. A
// selection scrolled out of the window is none of them: what is off the screen is not something
// the panel can be sitting on.
function readPanelOverSelection(hostId) {
 var host = document.getElementById(hostId);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var picked = window.getSelection();
 var runs = [];
 if (picked && picked.rangeCount && !picked.isCollapsed) {
  var rects = picked.getRangeAt(0).getClientRects();
  for (var i = 0; i < rects.length; i++) {
   if (!(rects[i].width > 1 && rects[i].height > 1)) { continue; }
   if (rects[i].bottom <= 0 || rects[i].top >= window.innerHeight) { continue; }
   if (rects[i].right <= 0 || rects[i].left >= window.innerWidth) { continue; }
   runs.push({ left: rects[i].left, right: rects[i].right,
    top: rects[i].top, bottom: rects[i].bottom });
  }
 }
 if (!panel) { return { panel: null, says: null, runs: runs }; }
 var r = panel.getBoundingClientRect();
 return { panel: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
  says: panel.textContent.replace(/\s+/g, " ").trim(), runs: runs };
}

// Every block scrolled to the end of its own sideways overflow. A block whose lines are longer
// than its column is the one the button can hide code on, and the reading above is taken with
// every block at rest, which is the one scroll position the defect of 12.09.2026 did not show at
// its worst. How far each block went is returned so the reading can say it measured a block that
// scrolls rather than four that do not.
function scrollBlocksToEnd() {
 return Array.prototype.map.call(document.querySelectorAll("main pre"), function (pre) {
  pre.scrollLeft = pre.scrollWidth;
  return { id: pre.id, scrollLeft: Math.round(pre.scrollLeft),
   max: Math.round(pre.scrollWidth - pre.clientWidth) };
 });
}

// Each block as it is laid out and padded. The button is seated inside the block and the block is
// inset at the top to make room for it, so turning the bookmarklet off has a padding to put back
// as well as a button to take away, and nothing read that the block came back the size it was.
function readBlockBoxes() {
 return Array.prototype.map.call(document.querySelectorAll("main pre"), function (pre) {
  var r = pre.getBoundingClientRect();
  return { id: pre.id, width: Math.round(r.width), height: Math.round(r.height),
   padTop: window.getComputedStyle(pre).paddingTop,
   inlinePad: pre.style.getPropertyValue("padding-top"),
   inlinePosition: pre.style.getPropertyValue("position") };
 });
}

// ---- the pass that fills the report ----

// One browser, one pass, every page at every viewport. The launch is the slow part, so the
// assertions below share a single pass the way harness.test.js shares a single harness run.
async function measure() {
 var browser = await playwright.chromium.launch();
 var report = { pages: {}, backLinks: {}, indexLinks: [] };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveFixtures(page);

   for (var p = 0; p < PAGES.length; p++) {
    var name = PAGES[p];
    var resp = await page.goto(origin + "/" + name, { waitUntil: "load" });
    var found = {
     status: resp ? resp.status() : 0,
     heads: await page.evaluate(readHeadings),
     outline: await page.evaluate(readOutline),
     overflow: await page.evaluate(readOverflow),
     tables: await page.evaluate(readTables),
     tableScroll: await page.evaluate(readTableScroll),
     band: await page.evaluate(readReadoutBand),
     controls: await page.evaluate(readControls),
     covered: []
    };

    // The readout defect only showed once the page had moved, so the overlay check is taken at
    // rest and at offsets down the page rather than at the top alone.
    var range = await page.evaluate(readScrollRange);
    var stops = [0, 300, 900, 1500, range].filter(function (y, i, all) {
     return y >= 0 && y <= range && all.indexOf(y) === i;
    });
    for (var s = 0; s < stops.length; s++) {
     await page.evaluate(function (y) { window.scrollTo(0, y); }, stops[s]);
     var seen = await page.evaluate(readCoveredText);
     if (seen.total > 0) { found.covered.push({ at: stops[s], seen: seen }); }
    }

    report.pages[name + " @" + viewport.width + "px"] = found;
   }
   await ctx.close();
  }

  // Where a link goes is an answer about the pages, not about a viewport, so it is asked once.
  var linkCtx = await browser.newContext({ viewport: VIEWPORTS[0] });
  var linkPage = await linkCtx.newPage();
  await serveFixtures(linkPage);

  for (var b = 0; b < PAGES.length; b++) {
   if (PAGES[b] === "index.html") { continue; }
   await linkPage.goto(origin + "/" + PAGES[b], { waitUntil: "load" });
   var href = await linkPage.evaluate(readBackLink);
   var landed = null;
   if (href) {
    var backResp = await linkPage.goto(new URL(href, origin + "/" + PAGES[b]).href,
     { waitUntil: "load" });
    landed = {
     status: backResp ? backResp.status() : 0,
     h1: (await linkPage.evaluate(readHeadings)).h1
    };
   }
   report.backLinks[PAGES[b]] = { href: href, landed: landed };
  }

  await linkPage.goto(origin + "/index.html", { waitUntil: "load" });
  var listed = await linkPage.evaluate(readIndexLinks);
  for (var i = 0; i < listed.length; i++) {
   var hit = await linkPage.goto(new URL(listed[i].href, origin + "/").href, { waitUntil: "load" });
   report.indexLinks.push({
    href: listed[i].href,
    text: listed[i].text,
    status: hit ? hit.status() : 0,
    h1s: (await linkPage.evaluate(readHeadings)).h1s
   });
  }
  await linkCtx.close();
 } finally {
  await browser.close();
 }
 return report;
}

// ---- the pass that presses keys ----

// measure() reads every page at rest and shares one snapshot, which cannot answer what Tab reaches
// or what a resize changes: both need a page that is pressed and resized rather than read. This is
// the second and last pass, kept to one launch of its own for the reason measure() is kept to one.
async function exercise() {
 var browser = await playwright.chromium.launch();
 var out = { tabbed: {}, resize: [], afterResize: null };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/table.html", { waitUntil: "load" });
   await page.keyboard.press("Tab");
   out.tabbed[viewport.width + "px"] = await page.evaluate(readFocused);
   await ctx.close();
  }

  // The same page taken down to the phone width and back up, never reloaded, so what is read is
  // the resize listener's work rather than a fresh parse of the document.
  var liveCtx = await browser.newContext({ viewport: VIEWPORTS[0] });
  var live = await liveCtx.newPage();
  await serveFixtures(live);
  await live.goto(origin + "/table.html", { waitUntil: "load" });
  var widths = [VIEWPORTS[0].width, 400, VIEWPORTS[0].width, 400];
  for (var w = 0; w < widths.length; w++) {
   if (w > 0) {
    await live.setViewportSize({ width: widths[w], height: VIEWPORTS[0].height });
    // The listener runs on the resize event, so one frame is enough; the assertions below say so
    // loudly if it never ran at all.
    await live.waitForTimeout(150);
   }
   out.resize.push({ width: widths[w], boxes: await live.evaluate(readTableScroll) });
  }
  await live.keyboard.press("Tab");
  out.afterResize = await live.evaluate(readFocused);
  await liveCtx.close();
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that runs the two clipboard bookmarklets ----

// The third and last pass, kept to one launch of its own for the reason the other two are. Each
// bookmarklet is run from the code a bookmark would run, on the page its own README entry points a
// reader at, at the same three viewports.
async function overlaid() {
 var browser = await playwright.chromium.launch();
 var out = { buttons: [], scrolled: [], undone: [], panels: [] };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var at = OVERLAY_PAGE + " @" + viewport.width + "px";

   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/" + OVERLAY_PAGE, { waitUntil: "load" });
   var before = await page.evaluate(readBlockBoxes);
   await page.evaluate(pasteable(OVERLAYS[0].file));
   out.buttons.push({ at: at, seen: await page.evaluate(readAddedButtons, OVERLAYS[0].mark) });
   // The same reading again with every block run to the end of its own sideways scroll, and then
   // the page as the bookmarklet leaves it once it is turned off.
   var ran = await page.evaluate(scrollBlocksToEnd);
   out.scrolled.push({ at: at, ran: ran,
    seen: await page.evaluate(readAddedButtons, OVERLAYS[0].mark) });
   var inset = await page.evaluate(readBlockBoxes);
   await page.keyboard.press("Escape");
   await page.waitForTimeout(150);
   out.undone.push({ at: at, before: before, inset: inset,
    after: await page.evaluate(readBlockBoxes),
    seats: await page.evaluate(function (mark) {
     return document.querySelectorAll("." + mark).length;
    }, OVERLAYS[0].mark) });
   await ctx.close();

   // A context of its own, so the clipboard permission the quote bookmarklet asks for is granted
   // on the origin the fixtures are served from and nowhere else.
   var quoteCtx = await browser.newContext({ viewport: viewport });
   await quoteCtx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: origin });
   var quotePage = await quoteCtx.newPage();
   await serveFixtures(quotePage);
   await quotePage.goto(origin + "/" + OVERLAY_PAGE, { waitUntil: "load" });
   await quotePage.evaluate(pasteable(OVERLAYS[1].file));

   var ids = await quotePage.evaluate(function () {
    return Array.prototype.map.call(document.querySelectorAll("main pre"), function (pre) {
     return pre.id;
    });
   });
   for (var b = 0; b < ids.length; b++) {
    await quotePage.locator("#" + ids[b]).scrollIntoViewIfNeeded();
    await quotePage.evaluate(selectFirstLine, ids[b]);
    await quotePage.waitForTimeout(150);
    var picked = await quotePage.evaluate(readPanelOverSelection, OVERLAYS[1].host);
    // The key the panel's own words name, then the panel as it stands once it has reported: the
    // status line is a different length afterwards, so the panel is a different height.
    await quotePage.keyboard.press("c");
    await quotePage.waitForTimeout(250);
    var copied = await quotePage.evaluate(readPanelOverSelection, OVERLAYS[1].host);
    out.panels.push({ at: at, block: ids[b], picked: picked, copied: copied });
   }
   await quoteCtx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

var report = null;
var exercised = null;
var overlays = null;

function eachPage(run) {
 Object.keys(report.pages).forEach(function (at) { run(at, report.pages[at]); });
}

function onlyPage(name, run) {
 Object.keys(report.pages).filter(function (at) {
  return at.indexOf(name + " @") === 0;
 }).forEach(function (at) { run(at, report.pages[at]); });
}

test.before(async function () {
 report = await measure();
 exercised = await exercise();
 overlays = await overlaid();
}, { timeout: 420000 });

// ----------------------------------------------------------------------------------------------- //
// Every page, at both viewports
// ----------------------------------------------------------------------------------------------- //

test("every page is served, titled, and carries exactly one h1", function () {
 assert.strictEqual(Object.keys(report.pages).length, PAGES.length * VIEWPORTS.length);
 eachPage(function (at, found) {
  assert.strictEqual(found.status, 200, at + ": should be served, got " + found.status);
  assert.ok(found.heads.title, at + ": should have a title");
  assert.strictEqual(found.heads.h1s, 1,
   at + ": should have exactly one h1, found " + found.heads.h1s);
 });
});

test("no page skips a heading level going down its outline", function () {
 eachPage(function (at, found) {
  var prev = 0;
  found.outline.forEach(function (h) {
   if (prev > 0 && h.level > prev + 1) {
    assert.fail(at + ": outline skips h" + prev + " to h" + h.level + " at " + h.text);
   }
   prev = h.level;
  });
 });
});

test("no page scrolls the document sideways", function () {
 eachPage(function (at, found) {
  assert.ok(found.overflow.scrollWidth <= found.overflow.clientWidth + 1,
   at + ": scrollWidth " + found.overflow.scrollWidth + " over clientWidth "
   + found.overflow.clientWidth + ", widened by " + found.overflow.culprits.join(", "));
 });
});

test("nothing a page floats over itself covers the text underneath it", function () {
 eachPage(function (at, found) {
  if (found.covered.length === 0) { return; }
  var worst = found.covered[0];
  assert.fail(at + ": scrolled to " + worst.at + ", " + worst.seen.total
   + " text run(s) covered: " + JSON.stringify(worst.seen.hits));
 });
});

test("every table has a header row, and a caption where a reader reads it as content", function () {
 eachPage(function (at, found) {
  var name = at.split(" @")[0];
  found.tables.forEach(function (t, n) {
   var which = at + ": table " + (n + 1);
   assert.ok(t.headerRow, which + " should have a header row");
   assert.ok(t.headers > 0, which + " should have header cells");
   if (UNCAPTIONED.indexOf(name) >= 0) { return; }
   assert.ok(t.caption, which + " should have a caption");
   assert.ok(t.captionVisible, which + " should show its caption");
  });
 });
});

test("every form control has a visible label tied to it by for and id", function () {
 var counted = 0;
 eachPage(function (at, found) {
  found.controls.forEach(function (c) {
   counted++;
   var which = at + ": " + c.tag + "#" + (c.id || "(no id)");
   assert.ok(c.id, which + " should have an id for a label to point at");
   assert.ok(c.tiedByFor, which + " should have a label[for] naming it");
   assert.ok(c.text, which + " should have label text");
   assert.ok(c.visible, which + " should show its label");
  });
 });
 assert.ok(counted > 0, "the form page should have contributed controls to check");
});

// ----------------------------------------------------------------------------------------------- //
// The pages a reader moves between
// ----------------------------------------------------------------------------------------------- //

test("every page links back to the index, and the link reaches it", function () {
 var names = Object.keys(report.backLinks);
 assert.strictEqual(names.length, PAGES.length - 1);
 names.forEach(function (name) {
  var back = report.backLinks[name];
  assert.ok(back.href, name + ": should carry an All practice pages link");
  assert.ok(back.landed, name + ": the back link should have been followed");
  assert.strictEqual(back.landed.status, 200,
   name + ": the back link should answer 200, got " + back.landed.status);
  assert.strictEqual(back.landed.h1, "Practice pages",
   name + ": the back link should reach the index, it reached " + back.landed.h1);
 });
});

test("every page the index lists resolves", function () {
 assert.ok(report.indexLinks.length > 0, "the index should list pages");
 report.indexLinks.forEach(function (link) {
  assert.strictEqual(link.status, 200,
   "index link " + link.href + " should answer 200, got " + link.status);
  assert.strictEqual(link.h1s, 1,
   "index link " + link.href + " should reach a page with one h1");
 });
});

// ----------------------------------------------------------------------------------------------- //
// The three defects this file was written for, named so a regression reads as itself
// ----------------------------------------------------------------------------------------------- //

// The index tells a reader "Each page lists what to try on it", so a page it links without a box
// breaks that promise. This test used to return early on a page that had no box and then assert
// only that at least one page carried one, which stayed green with eight boxes or with one:
// snippet.html sat without a box from the day it was committed. The pages are read off the index
// rather than listed here, so the next page added without a box fails the same way.
test("every page the index lists carries a Try these on this page box, at h2", function () {
 var listed = report.indexLinks.map(function (link) {
  return link.href.split("#")[0].split("?")[0].replace("./", "");
 });
 assert.ok(listed.length > 0, "the index should list pages");
 var missing = [];
 listed.forEach(function (name) {
  VIEWPORTS.forEach(function (viewport) {
   var at = name + " @" + viewport.width + "px";
   var found = report.pages[at];
   assert.ok(found, at + ": the index lists it, so PAGES should hold it to be measured");
   var box = found.outline.filter(function (h) {
    return h.text === "Try these on this page";
   })[0];
   if (!box) { missing.push(at); return; }
   assert.strictEqual(box.level, 2, at + ": the try box should be an h2, it is an h" + box.level);
  });
 });
 assert.deepStrictEqual(missing, [], "the index promises every page it lists says what to try on"
  + " it, and these carry no box");
});

test("table.html keeps its wide table inside its own scrolling box", function () {
 onlyPage("table.html", function (at, found) {
  assert.ok(found.overflow.scrollWidth <= found.overflow.clientWidth + 1,
   at + ": the table should scroll in its box rather than widen the document");
  assert.strictEqual(found.tables.length, 3, at + ": should still hold three real tables");
 });
});

test("scroll.html keeps its readout clear of the log at every offset", function () {
 onlyPage("scroll.html", function (at, found) {
  assert.strictEqual(found.covered.length, 0,
   at + ": the readout covers text at " + JSON.stringify(found.covered.map(function (c) {
    return { at: c.at, hits: c.seen.hits };
   })));
 });
});

// ----------------------------------------------------------------------------------------------- //
// What the read-through of the pages found next, named the same way
// ----------------------------------------------------------------------------------------------- //

test("table.html holds each table's caption still while the table scrolls under it", function () {
 var seen = 0;
 onlyPage("table.html", function (at, found) {
  assert.strictEqual(found.tableScroll.length, 3, at
   + ": should hold three scrolling table boxes");
  found.tableScroll.forEach(function (box, n) {
   var which = at + ": table box " + (n + 1);
   seen++;
   assert.ok(box.captionText, which + ": should title itself with caption text");
   assert.ok(box.captionInside, which + ": scrolled to " + box.scrolledTo
    + ", its caption slid out of the box it titles");
   assert.ok(box.labelledBy, which + ": should name itself by its caption with aria-labelledby");
   assert.strictEqual(box.label, null,
    which + ": should not also carry the caption as an aria-label, which reads it twice");
  });
 });
 assert.ok(seen > 0, "table.html should have contributed scrolling table boxes to check");
});

test("a table box is a keyboard stop only where it has something to scroll", function () {
 var overflowing = 0;
 var fitting = 0;
 eachPage(function (at, found) {
  found.tableScroll.forEach(function (box, n) {
   var which = at + ": table box " + (n + 1);
   if (box.overflows) {
    overflowing++;
    assert.strictEqual(box.tabindex, "0", which + ": overflows, so Tab should reach it");
    assert.strictEqual(box.role, "region", which + ": overflows, so it should be a named region");
   } else {
    fitting++;
    assert.strictEqual(box.tabindex, null,
     which + ": has nothing to scroll, so Tab should pass it by");
    assert.strictEqual(box.role, null,
     which + ": has nothing to scroll, so it should not be announced as a region");
   }
  });
 });
 assert.ok(overflowing > 0, "some viewport should have a table box with something to scroll");
 assert.ok(fitting > 0, "some viewport should have a table box with nothing to scroll");
});

test("scroll.html insets its text only at the widths the narrowed readout cannot clear", function () {
 var bands = {};
 onlyPage("scroll.html", function (at, found) {
  assert.ok(found.band, at + ": should have measured what the readout costs the page");
  bands[at.split(" @")[1]] = found.band;
 });
 ["1280px", "880px", "400px"].forEach(function (width) {
  assert.ok(bands[width], "scroll.html should have been measured at " + width
   + ", which VIEWPORTS no longer lists");
 });

 // Above 909px the readout is its own size and lands in the gutter beside a 760px column.
 assert.strictEqual(bands["1280px"].inset, 32, "1280px: the page should not inset its text");
 assert.ok(bands["1280px"].readoutWidth > 124,
  "1280px: the readout should be at its full size, it is " + bands["1280px"].readoutWidth + "px");

 // The band between the breakpoints: narrowed, and clearing the text without being given room.
 assert.strictEqual(bands["880px"].readoutWidth, 124,
  "880px: the readout should be narrowed, it is " + bands["880px"].readoutWidth + "px");
 assert.strictEqual(bands["880px"].inset, 32,
  "880px: the narrowed readout clears the text here, so the column should keep its full width");
 assert.strictEqual(bands["880px"].headerInset, 32, "880px: the header should keep its full width");
 assert.strictEqual(bands["880px"].footerInset, 32, "880px: the footer should keep its full width");

 // Below 879px the header paragraph reaches the readout, so all three bands give it room.
 assert.strictEqual(bands["400px"].readoutWidth, 124, "400px: the readout should be narrowed");
 assert.strictEqual(bands["400px"].inset, 140, "400px: the page should inset its text");
 assert.strictEqual(bands["400px"].headerInset, 140, "400px: the header should inset its text");
 assert.strictEqual(bands["400px"].footerInset, 140, "400px: the footer should inset its text");
});

// ----------------------------------------------------------------------------------------------- //
// What a keyboard does with the table boxes, which a snapshot of a page at rest cannot say
// ----------------------------------------------------------------------------------------------- //

test("the first Tab on table.html reaches a table box only where the box scrolls", function () {
 VIEWPORTS.forEach(function (viewport) {
  var at = "table.html @" + viewport.width + "px";
  var scrolls = report.pages[at].tableScroll[0].overflows;
  var focused = exercised.tabbed[viewport.width + "px"];
  var landed = focused.tag + " \"" + focused.text + "\"";
  if (scrolls) {
   assert.ok(focused.isBox,
    at + ": the first box scrolls, so the first Tab should reach it, it reached " + landed);
   assert.strictEqual(focused.tabindex, "0", at + ": it should be the stop by tabindex 0");
   assert.ok(focused.ring, at + ": a box the keyboard stops on should be drawn with a focus ring");
  } else {
   assert.ok(!focused.isBox, at + ": the first box has nothing to scroll, so the first Tab should "
    + "pass it by rather than ring a box that cannot move");
   assert.strictEqual(focused.text, "Routes",
    at + ": the first Tab should reach the first link in the table, it reached " + landed);
  }
 });
});

test("table.html adds and drops the table stop on resize, with no reload", function () {
 assert.ok(exercised.resize.length >= 3, "the resize pass should have taken three readings or more");
 exercised.resize.forEach(function (step, n) {
  step.boxes.forEach(function (box, b) {
   var which = "reading " + (n + 1) + " at " + step.width + "px: box " + (b + 1);
   if (box.overflows) {
    assert.strictEqual(box.tabindex, "0",
     which + ": overflows at this width, so the stop should be there without a reload");
    assert.strictEqual(box.role, "region",
     which + ": overflows at this width, so it should be a named region without a reload");
   } else {
    assert.strictEqual(box.tabindex, null,
     which + ": fits at this width, so the stop should have been dropped");
    assert.strictEqual(box.role, null,
     which + ": fits at this width, so the region should have been dropped");
   }
  });
 });
 // The attributes are the mechanism. That the keyboard arrives is the thing being promised.
 assert.ok(exercised.afterResize.isBox, "narrowed to 400px without a reload: the first Tab should "
  + "reach the first table's box, it reached " + exercised.afterResize.tag
  + " \"" + exercised.afterResize.text + "\"");
});

// A try box tells a reader to run a named bookmarklet on this page, so a line naming one written
// for another site is a line the reader follows while nothing happens. table.html named
// "GitHub - resize repo table columns" that way until 11.20.2026: it reads location.host for
// github.com and returns before touching a table anywhere else. These pages exist for the
// bookmarklets that work on any page - the dom_, nav_, style_ and window_ files - so the site a
// siteSpecific_ file is named for is the word to look for. Read from the page source rather than
// the rendered page, because nothing about it changes with a viewport.
test("no try box names a bookmarklet written for another site", function () {
 var formatted = path.resolve(__dirname, "..", "JSFormatted");
 // siteSpecific_GitHub_ResizeRepoTableColumns.js gives "github", siteSpecific_Gmail_* "gmail".
 // Squashed to letters and digits, so neither the file's capitals nor a box's punctuation and
 // spacing decide whether the two meet: "GitHub - resize repo table columns" holds "github".
 var sites = {};
 fs.readdirSync(formatted).forEach(function (file) {
  var parts = file.replace(/\.js$/, "").split("_");
  if (!/\.js$/.test(file) || parts[0] !== "siteSpecific" || parts.length < 2) { return; }
  var site = parts[1].replace(/[^a-z0-9]+/gi, "").toLowerCase();
  if (site) { sites[site] = (sites[site] || []).concat(file); }
 });
 var named = Object.keys(sites);
 assert.ok(named.length > 0, "the siteSpecific_ bookmarklets should be found under JSFormatted, "
  + "none were, so this test would pass on any page at all");
 var found = [];
 PAGES.forEach(function (name) {
  var html = fs.readFileSync(path.resolve(pagesDir, name), "utf8");
  var box = /<div class="try">([\s\S]*?)<\/div>/.exec(html);
  if (!box) { return; }
  (box[1].match(/<strong>([\s\S]*?)<\/strong>/g) || []).forEach(function (run) {
   var says = run.replace(/<\/?strong>/g, "");
   var squashed = says.replace(/[^a-z0-9]+/gi, "").toLowerCase();
   named.forEach(function (site) {
    if (squashed.indexOf(site) >= 0) {
     found.push(name + ": \"" + says + "\" names " + site + " (" + sites[site].join(", ") + ")");
    }
   });
  });
 });
 assert.deepStrictEqual(found, [], "a practice page cannot exercise a bookmarklet written for "
  + "another site, which reads location.host and returns before doing anything here, so the reader "
  + "follows the line and nothing happens: " + JSON.stringify(found, null, 1));
});

// ----------------------------------------------------------------------------------------------- //
// What a bookmarklet of this repository's own paints over
// ----------------------------------------------------------------------------------------------- //

// A bookmarklet's panel and buttons are the only overlay on these pages that nothing had read. The
// pages are measured above as they are served, and a bookmarklet's elements exist only once one has
// been run, so an added button or panel could land anywhere and the suite stayed green. Both of the
// defects of 12.09.2026 were that shape, and neither was a bookmarklet that failed to do its job:
// each did exactly what its entry in test-bm.json says, on top of the code it had just acted on.
test("the copy button a code block is given never paints over that block's code", function () {
 assert.strictEqual(overlays.buttons.length, VIEWPORTS.length,
  "the copy button reading should cover every viewport, it covered " + overlays.buttons.length);
 var measured = 0;
 var found = [];
 overlays.buttons.forEach(function (round) {
  assert.ok(round.seen.length > 0, round.at + ": the bookmarklet added no button at all, so this "
   + "reading says nothing about where one paints");
  round.seen.forEach(function (added) {
   assert.strictEqual(added.label, "Copy",
    round.at + ": the button added to " + added.block + " reads " + JSON.stringify(added.label));
   assert.ok(added.runs.length > 0, round.at + ": no glyph run was read in " + added.block
    + ", so nothing was compared against the button added to it");
   added.runs.forEach(function (run) {
    measured++;
    var hit = overlap(added.button, run);
    if (hit) {
     found.push(round.at + ": the button on " + added.block + " paints over its code, "
      + hit.w + "x" + hit.h + " of it; button " + box(added.button) + ", the code " + box(run));
    }
   });
  });
 });
 assert.ok(measured > 0, "no button was ever compared with any code, so this reading is vacuous");
 assert.deepStrictEqual(found, [], "a block whose lines are longer than its column runs its first "
  + "line under anything seated beside it, and the seat travels with the block's own scrolling, so "
  + "no scroll position shows a reader the characters it covers: "
  + JSON.stringify(found, null, 1));
});

// The panel the quote bookmarklet shows sits in one corner, and at the phone width it is most of
// the width and a fifth of the height, so the corner a reader selects in is the corner it covers.
// Read twice for each block: once with the line selected and the panel offering to quote it, and
// once after the key the panel's own words name, when the status line it has rewritten has made the
// panel a different height.
test("the quote panel stays off the text it is quoting, before and after the copy", function () {
 assert.ok(overlays.panels.length >= VIEWPORTS.length,
  "the quote panel reading should cover every viewport, it covered " + overlays.panels.length);
 var measured = 0;
 var found = [];
 overlays.panels.forEach(function (round) {
  [["with the line selected", round.picked], ["after the copy", round.copied]].forEach(function (pair) {
   var when = pair[0];
   var seen = pair[1];
   assert.ok(seen.panel, round.at + ", " + round.block + ", " + when + ": the panel is not there");
   assert.ok(seen.says, round.at + ", " + round.block + ", " + when + ": the panel says nothing");
   seen.runs.forEach(function (run) {
    measured++;
    var hit = overlap(seen.panel, run);
    if (hit) {
     found.push(round.at + ": " + when + ", the panel covers " + hit.w + "x" + hit.h + " of the "
      + "line of " + round.block + " it is quoting; panel " + box(seen.panel)
      + ", the line " + box(run) + ", the panel reading " + JSON.stringify(seen.says));
    }
   });
  });
  assert.ok(round.picked.runs.length > 0, round.at + ", " + round.block + ": the line selected on "
   + "it was never on the screen, so nothing was compared against the panel");
  // Whether the clipboard took the quote is test-bm.json's reading, not this one. What this needs
  // is that the key reached the bookmarklet, or the second reading is the first one over again.
  assert.ok(/Copied|Could not copy/.test(round.copied.says), round.at + ", " + round.block
   + ": the key the panel's own words name never reached it, so the reading after the copy is the "
   + "one before it. The panel reads " + JSON.stringify(round.copied.says));
 });
 assert.ok(measured > 0, "no panel was ever compared with any selection, so this reading is vacuous");
 assert.deepStrictEqual(found, [], "at the end of a page there is no scroll position that puts a "
  + "selection and a fixed panel apart, so the panel has to move off what it is quoting: "
  + JSON.stringify(found, null, 1));
});

// The reading above is taken with every block at rest, and the block the defect showed on is the
// one whose lines are longer than its column. Its seat travels with the block's own scrolling
// overflow, so the button is over a different part of that line at every scroll position, and the
// end of the scroll is the position a reader reaches by dragging the block to read the rest of the
// line. A right padding, or a button moved rather than a block inset, would pass the reading above
// and fail this one.
test("the copy button still clears the code with each block scrolled to the end of its own overflow",
 function () {
  assert.strictEqual(overlays.scrolled.length, VIEWPORTS.length,
   "the scrolled reading should cover every viewport, it covered " + overlays.scrolled.length);
  var measured = 0;
  var found = [];
  overlays.scrolled.forEach(function (round) {
   var scrolls = round.ran.filter(function (b) { return b.max > 0 && b.scrollLeft >= b.max - 1; });
   assert.ok(scrolls.length > 0, round.at + ": no block on the page scrolls sideways at all, so "
    + "this reading says nothing about a line longer than its column. The blocks read "
    + JSON.stringify(round.ran));
   round.seen.forEach(function (added) {
    added.runs.forEach(function (run) {
     measured++;
     var hit = overlap(added.button, run);
     if (hit) {
      found.push(round.at + ": with " + added.block + " scrolled to the end of its own overflow "
       + "the button paints over its code, " + hit.w + "x" + hit.h + " of it; button "
       + box(added.button) + ", the code " + box(run));
     }
    });
   });
  });
  assert.ok(measured > 0, "no button was ever compared with any code, so this reading is vacuous");
  assert.deepStrictEqual(found, [], "the block is inset at the top for its button, so the code "
   + "starts below it and the two scroll together: no sideways scroll puts a character behind it: "
   + JSON.stringify(found, null, 1));
 });

// The band the block is inset by is a style the bookmarklet set on the page's own element, so
// turning it off has that to put back as well as a button to take away. Nothing read that a block
// came back the size it was, and a bookmarklet of this repository leaves the page as it found it.
test("Escape gives every code block back the padding its button's band was added to", function () {
 assert.strictEqual(overlays.undone.length, VIEWPORTS.length,
  "the Escape reading should cover every viewport, it covered " + overlays.undone.length);
 overlays.undone.forEach(function (round) {
  // The inset has to have happened, or Escape putting it back proves nothing.
  var changed = round.inset.filter(function (b, i) { return b.padTop !== round.before[i].padTop; });
  assert.ok(changed.length > 0, round.at + ": no block was inset for a button, so this reading "
   + "says nothing about the padding coming back. The blocks read "
   + JSON.stringify(round.inset.map(function (b) { return b.id + " " + b.padTop; })));
  assert.strictEqual(round.seats, 0, round.at + ": Escape left " + round.seats + " buttons on the "
   + "page");
  assert.deepStrictEqual(round.after, round.before, round.at + ": Escape left the blocks laid out "
   + "differently from the way the page served them. " + changed.length + " of them had been "
   + "inset for a button");
 });
});
