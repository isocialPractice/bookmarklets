// *********************************************************************************************** //
// make-install-page                                                                               //
// Write install.html: one row per bookmarklet, with a link to drag onto the bookmarks bar.        //
// *********************************************************************************************** //
// Run with node make-install-page.js, which npm run install-page does. --check writes nothing and
// exits 1 when install.html is not what this run would write, which is how a stale page is caught
// without a browser.
//
// A site can render <a href="javascript:...">, which a README cannot: GitHub strips a javascript:
// href out of rendered markdown, so the README can only ever tell a reader to open the raw file and
// copy it. This page is the one place in the repository a reader installs a bookmarklet by dragging
// it.
//
// GitHub Pages runs no build here, so the page is generated and the result committed. Regenerate it
// whenever a bookmarklet is added or repaired - test/install.test.js fails when the committed page is
// not what this writes, so a forgotten run shows up in npm test rather than on the site.
//
// What goes in each href is the join test-bm.js checks: every line of the file concatenated with
// nothing between them, the way a URL field joins what is pasted into it. That join is then
// percent-encoded whole, so the browser hands the bookmarklet back exactly as the file holds it -
// including a per cent sign, which is the one character a raw paste changes (the %16 in i%16 decodes
// to a control character on a real bookmarks bar). So what installs from this page is the code
// test-bm.js ran, character for character, and a file whose join does not parse gets no link at all.
//
// Everything a row says other than the code comes out of README.md, which is where it is already
// maintained: the navigation list gives each bookmarklet's status, and the entry gives the title,
// the one-line description, the raw file link that names the file, the gist, and the short if it has
// one. Nothing here reads .gists/, which is the maintainer's own.
//
// The page is about 1.2 MB, nearly all of it encoded code. It is repetitive text, so it gzips to
// about 215 KB, which is what Pages serves, and nothing on it is fetched after the page itself. Both
// figures grow with every bookmarklet added, so re-measure them rather than trusting them.

"use strict";

var fs = require("node:fs");
var path = require("node:path");
var vm = require("node:vm");

var root = __dirname;
var jsDir = path.join(root, "JSFormatted");
var readmeFile = path.join(root, "README.md");
var outFile = path.join(root, "install.html");

var REPO = "isocialPractice/bookmarklets";
var RAW = "https://raw.githubusercontent.com/" + REPO + "/main/JSFormatted/";
var README_URL = "https://github.com/" + REPO;

// ----------------------------------------------------------------------------------------------- //
// Reading README.md
// ----------------------------------------------------------------------------------------------- //

// GitHub's own anchor for a heading: lower case, the spaces hyphens, and nothing kept but word
// characters and hyphens. The navigation list is written by hand and its anchors do not always match
// the title beside them, so an entry's anchor is derived from the entry's own heading instead.
function anchorOf(title) {
 return String(title).toLowerCase().replace(/[^\w\- ]+/g, "").replace(/ /g, "-");
}

function textOf(markdown) {
 return String(markdown)
  .replace(/<br\s*\/?>/gi, " ")
  .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
  .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
  .replace(/<[^>]+>/g, "")
  .replace(/[*`_]/g, "")
  .replace(/\s+/g, " ")
  .trim();
}

// The status the navigation list gives each bookmarklet: "ready to use", "requires 1 change(s)",
// "deprecated", "tested by hand". It is keyed by the anchor, since that is the one part of a
// navigation line that is certainly the entry's.
function statusByAnchor(lines) {
 var found = {};
 lines.forEach(function (line) {
  var m = /^\s*-\s*\[([^\]]+)\]\(#([^)]+)\)\s*-\s*(.+?)\s*$/.exec(line);
  if (m) { found["#" + m[2]] = textOf(m[3]); }
 });
 return found;
}

// Each entry is a title line followed by a line of dashes - a setext heading - and runs to the next
// one or to the end of the file. The level 1 headings above them name the type.
function entriesOf(lines) {
 var found = [];
 var type = null;
 var open = null;
 lines.forEach(function (line, i) {
  var heading = /^#\s+(.*?)\s*:?\s*$/.exec(line);
  if (heading) {
   var named = heading[1].replace(/!\[[^\]]*\]\([^)]*\)/g, "").trim();
   if (/\bBookmarklets$/i.test(named) && !/^Browser\b/i.test(named)) {
    type = named.replace(/\s*Bookmarklets$/i, "").trim();
   }
   return;
  }
  if (i === 0 || !/^-{3,}\s*$/.test(line)) { return; }
  var title = lines[i - 1].replace(/\s*:\s*$/, "").trim();
  if (!title || /^[<\-#]/.test(title)) { return; }
  if (open) { open.to = i - 1; }
  open = { title: title, type: type, from: i + 1, to: lines.length };
  found.push(open);
 });
 return found.map(function (entry) {
  // The comments go, and they have to: an entry without a short keeps the line for one commented
  // out, placeholder address and all, so a row was built linking
  // https://www.youtube.com/shorts/<id> - a broken link, on a public page, for the one bookmarklet
  // that is deprecated. A comment can span lines, so this is done on the joined body.
  entry.body = lines.slice(entry.from, entry.to).join("\n").replace(/<!--[\s\S]*?-->/g, "");
  return entry;
 });
}

// How long a one-line description may run. The README's own descriptions go from 35 characters to
// 693, and a cell in a column of five has no room for the longest of them, so it is cut at the
// sentence that would take it past this. The row links the entry, which holds the whole of it.
var ONE_LINE = 180;

// A trailing label, such as the "Works with:" that introduces a list of companion bookmarklets. It
// is recognized by its shape rather than by its words - a short run with no sentence end before the
// colon - so a label nobody thought of here is dropped too.
function dropLabel(words) {
 // The space before the label is optional: one entry reads "columns.Works with:" with none.
 var cut = words.replace(/(^|[.!?])\s*[^.!?]{0,30}:\s*$/, "$1").trim();
 // A description that is itself one run ending in a colon has no label to drop, only the colon.
 return (cut || words).replace(/\s*:\s*$/, "").trim();
}

// The entry's first words, kept to a line: whole sentences, and as many of them as fit.
function oneLine(words) {
 var said = dropLabel(words);
 var sentences = said.match(/[^.!?]+(?:[.!?]+|$)/g) || [said];
 var out = "";
 for (var i = 0; i < sentences.length; i++) {
  if (out && (out + sentences[i]).trim().length > ONE_LINE) { break; }
  out += sentences[i];
 }
 out = dropLabel(out.trim());
 // One sentence longer than the line is the case the loop above cannot help: cut it at a word.
 if (out.length > ONE_LINE) { out = out.slice(0, ONE_LINE).replace(/\s+\S*$/, "") + " ..."; }
 return out;
}

// The description: the entry's own first words, which sit above its USE line.
function describe(body) {
 var said = [];
 var lines = body.split("\n");
 for (var i = 0; i < lines.length; i++) {
  var line = lines[i];
  if (/<strong>\s*USE/i.test(line) || /^#{2,}\s/.test(line)) { break; }
  if (/^\s*(?:[-*+]|\d+\.)\s/.test(line) && said.length) { break; }
  var words = textOf(line);
  if (!words) { if (said.length) { break; } continue; }
  said.push(words);
  if (/<br\s*\/?>\s*<br\s*\/?>\s*$/i.test(line.trim())) { break; }
 }
 return oneLine(said.join(" ").replace(/\s+/g, " ").trim());
}

function firstMatch(body, pattern) {
 var m = pattern.exec(body);
 return m ? m[1] : null;
}

// The tool that replaced a withdrawn bookmarklet, read off the entry's own deprecation line:
// "<strong>DEPRECATED</strong> - use the <a href="...">name</a> plugin instead". That line is where
// the replacement is already written for a reader of the README, and reading it here is what keeps
// the two from being written twice: test-bm.json carries the same address under
// "deprecated": { "see": ... }, and the page is built from the README, as everything else a row
// says is. A deprecation line naming no link has no replacement to offer, and the row keeps the
// wording it had.
function replacementOf(body) {
 var line = null;
 body.split(/\r?\n/).forEach(function (text) {
  if (line === null && /<strong>\s*DEPRECATED\s*<\/strong>/i.test(text)) { line = text; }
 });
 if (!line) { return null; }
 var html = /<a\s[^>]*href\s*=\s*"(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(line);
 if (html) { return { href: html[1], name: textOf(html[2]) }; }
 var md = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/.exec(line);
 if (md) { return { href: md[2], name: textOf(md[1]) }; }
 return null;
}

function readReadme() {
 var lines = fs.readFileSync(readmeFile, "utf8").split(/\r?\n/);
 var status = statusByAnchor(lines);
 var rawPattern = new RegExp(RAW.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([A-Za-z0-9_]+)\\.js");
 var byName = {};
 entriesOf(lines).forEach(function (entry) {
  var file = firstMatch(entry.body, rawPattern);
  if (!file || byName[file]) { return; }
  var anchor = "#" + anchorOf(entry.title);
  byName[file] = {
   name: file,
   title: entry.title,
   type: entry.type || "Other",
   anchor: anchor,
   status: status[anchor] || "",
   description: describe(entry.body),
   gist: firstMatch(entry.body, /\((https:\/\/gist\.github\.com\/[^)\s]+)\)/),
   short: firstMatch(entry.body, /\((https:\/\/www\.youtube\.com\/shorts\/[^)\s]+)\)/),
   replacement: replacementOf(entry.body)
  };
 });
 return byName;
}

// ----------------------------------------------------------------------------------------------- //
// Reading the bookmarklets
// ----------------------------------------------------------------------------------------------- //

// The file as a URL field joins it, and the address a bookmark holding it would carry. A join that
// does not parse gets no address: test-bm.js is what says a file is installable, and a page that
// handed out a broken one would be installing something nothing ever ran.
function addressOf(source) {
 var joined = source.split(/\r?\n/).join("");
 var code = joined.replace(/^\s*javascript:/i, "");
 if (code === joined) { return { error: "the file does not open with javascript:" }; }
 try {
  new vm.Script(code);
 } catch (err) {
  return { error: "the file joined onto one line does not parse: " + err.message };
 }
 return { href: "javascript:" + encodeURIComponent(code), length: code.length };
}

// ----------------------------------------------------------------------------------------------- //
// Writing the page
// ----------------------------------------------------------------------------------------------- //

function escapeHtml(text) {
 return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");
}

// "requires 1 change(s)" and "requires 1 change" are the same thing said two ways in the README, and
// what a reader of this page is being told is whether to edit the file before saving it.
function statusWords(status) {
 var changes = /requires\s+(\d+)\s+change/i.exec(status || "");
 if (changes) {
  return { kind: "changes",
   words: "requires " + changes[1] + " change" + (changes[1] === "1" ? "" : "s") };
 }
 if (/deprecated/i.test(status)) { return { kind: "deprecated", words: "deprecated" }; }
 if (/by hand/i.test(status)) { return { kind: "byHand", words: "tested by hand" }; }
 if (/ready to use/i.test(status)) { return { kind: "ready", words: "ready to use" }; }
 return { kind: "unknown", words: status || "not stated in the README" };
}

// The README's own sections, in its order. A section missing here would put its rows under Other.
var TYPES = ["DOM", "Navigation", "Style", "Site Specific", "Window", "Media", "Accessibility", "Other"];

function rowOf(entry) {
 var state = statusWords(entry.status);
 var cells = [];
 cells.push('<th scope="row" data-label="Bookmarklet">' + escapeHtml(entry.title)
  + '<code class="file">' + escapeHtml(entry.name) + '.js</code></th>');
 cells.push('<td data-label="What it does">'
  + escapeHtml(entry.description || "No description in the README.") + '</td>');
 cells.push('<td data-label="Status"><span class="state ' + state.kind + '">'
  + escapeHtml(state.words) + '</span></td>');

 // A deprecated bookmarklet is kept in the repository as it is, because its site now does the job
 // itself or a better tool does. Handing a reader a link to install one would be offering a tool
 // that has been withdrawn, so the row says so in the link's place - and names the tool that took
 // the job over, where the entry's deprecation line links one. A reader who came to the page
 // wanting that job done was left at a dead end until 12.07.2026: the cell said the bookmarklet
 // was gone and nothing about what to use instead, while the README entry and test-bm.json both
 // held the address. The row stays off the install path either way: no drag link, and the pill
 // keeps its dashed grey.
 if (state.kind === "deprecated") {
  cells.push('<td data-label="Drag to install"><span class="noDrag">withdrawn'
   + (entry.replacement
    ? ' - use <a href="' + escapeHtml(entry.replacement.href) + '">'
      + escapeHtml(entry.replacement.name) + '</a> instead'
    : ', nothing to install')
   + '</span></td>');
 } else if (entry.address.error) {
  cells.push('<td data-label="Drag to install"><span class="noDrag">no link: '
   + escapeHtml(entry.address.error) + '</span></td>');
 } else {
  cells.push('<td data-label="Drag to install"><a class="drag" draggable="true"'
   + ' data-bookmarklet="' + escapeHtml(entry.name) + '.js" href="'
   + escapeHtml(entry.address.href) + '" title="Drag this onto the bookmarks bar">'
   + escapeHtml(entry.title) + '</a></td>');
 }

 var links = ['<a href="' + escapeHtml(README_URL + "/" + entry.anchor) + '">README</a>'];
 if (entry.gist) { links.push('<a href="' + escapeHtml(entry.gist) + '">gist</a>'); }
 if (entry.short) { links.push('<a href="' + escapeHtml(entry.short) + '">short</a>'); }
 links.push('<a href="' + escapeHtml(RAW + entry.name + ".js") + '">raw file</a>');
 cells.push('<td data-label="More">' + links.join(' <span aria-hidden="true">|</span> ')
  + '</td>');

 return " <tr>\n  " + cells.join("\n  ") + "\n </tr>";
}

function tableOf(type, rows) {
 var many = rows.length === 1 ? "" : "s";
 return '<h2 id="' + escapeHtml(anchorOf(type)) + '">' + escapeHtml(type) + ' bookmarklets</h2>\n'
  + '<div class="rows">\n'
  + '<table>\n'
  + ' <caption>' + rows.length + ' ' + escapeHtml(type.toLowerCase()) + ' bookmarklet' + many
  + ', each with the link to drag onto the bookmarks bar.</caption>\n'
  + ' <thead>\n'
  + '  <tr><th scope="col">Bookmarklet</th><th scope="col">What it does</th>'
  + '<th scope="col">Status</th><th scope="col">Drag to install</th>'
  + '<th scope="col">More</th></tr>\n'
  + ' </thead>\n'
  + ' <tbody>\n' + rows.join("\n") + '\n </tbody>\n'
  + '</table>\n</div>';
}

var STYLE = [
 "* {",
 " font-family: sans-serif, system-ui, helvetica;",
 " box-sizing: border-box;",
 "}",
 "body {",
 " margin: 0;",
 " padding: 0 20px 40px;",
 "}",
 "h1 {",
 " margin-left: 10px;",
 "}",
 "h2 {",
 " margin: 30px 10px 10px;",
 "}",
 "a:focus-visible {",
 " outline: 3px solid #0969da;",
 " outline-offset: 2px;",
 "}",
 ".intro {",
 " max-width: 70ch;",
 " margin: 0 10px 30px;",
 "}",
 ".intro p,",
 ".intro li {",
 " line-height: 1.5;",
 "}",
 "/* The intro is capped at 70ch and the table below it is a full width block, so above roughly a",
 "   thousand pixels the band to the right of the opening paragraphs was empty for the whole height",
 "   of the intro while the first table waited underneath it. From 1680px up the two sit side by",
 "   side instead and the table fills that band.",
 "   1680px is what the narrowed table's own cells need, and it is a wider figure than the sum of",
 "   what the two boxes need to sit beside each other at all. That sum is 1359px: the body's own",
 "   20px of padding each side, the intro's 10px margins and its 70ch cap - 623px at this page's",
 "   own font, where 1ch is 8.90625px - the first table box's 10px margins, and 656px for the table",
 "   itself. 656px is the narrowest that box reads at by the first column alone: it stops holding a",
 "   column out of view at 571px, but a file name is painted on three lines until 656px, and a name",
 "   in three pieces is the first column crushed, which is the state its share exists to end. The",
 "   threshold was that sum rounded up, 1360px, from 12.21.2026 until 12.22.2026, and the first",
 "   column was the only cell it was measured for.",
 "   What that sum leaves out is what the band costs the cells a reader acts on, which is the whole",
 "   of what the first table is for. At 1360px the box is 657px, clearing the floor by a pixel: no",
 "   name is painted on three lines, but all 18 are broken in two, the longest description runs to",
 "   12 lines against 3 unwrapped, and the table stands 4217px tall against 1697px - so below the",
 "   intro's own bottom the reader scrolls through 3665px of table with the intro's column empty",
 "   beside it, which is six times the area of the 657x552px band the pair filled. At 1680px the",
 "   box is 977px, the longest description is 5 lines, six of the 18 names are still painted on two",
 "   and none on three, and the table is 2171px. 1920px is the width at which the narrowed table",
 "   reads as the full width one does - no name broken at all, and descriptions at a mean of 2.50",
 "   lines against the 2.33 of the unwrapped table at 1440px - if a stricter reading is ever wanted.",
 "   Both the floor and the name figures are about the dom table's own longest name,",
 "   dom_Clipboard_QuoteSelectionWithSource.js at 41 characters, so re-measure the threshold when a",
 "   longer dom_ name is added. The page's longest name overall is in the Site Specific table,",
 "   which is never the one beside the intro.",
 "   min-width holds the table at its 656px and the intro takes what is left, so a reader whose font",
 "   makes 1ch wider than this page measured pays for it in the intro's measure, which is a cap and",
 "   not a floor, rather than in the column the threshold was written for. The floor is no longer",
 "   what sets the threshold, and it stays as the guard it always was: at 1680px the box has 321px",
 "   over it.",
 "   The pair is for a reader at the top of the page. Once the intro has been scrolled out of the",
 "   viewport the script at the foot of the page unwraps them, and nothing puts them back: a reader",
 "   who has gone past the intro is reading the tables, and a table narrowed to leave room for",
 "   paragraphs that are no longer on screen is paying for nothing. Without that script the pair",
 "   simply stays, which reads as it does at the top. test/install.test.js reads both boxes in the",
 "   three states that describes, at a viewport above the threshold and at 1280px below it. */",
 "@media (min-width: 1680px) {",
 " .top {",
 "  display: flex;",
 "  align-items: flex-start;",
 " }",
 " .top > .intro {",
 "  flex: 0 1 auto;",
 " }",
 " .top > .topRows {",
 "  flex: 1 1 656px;",
 "  min-width: 656px;",
 " }",
 " .top.unwrapped {",
 "  display: block;",
 " }",
 "}",
 "/* Under 760px the rows are laid out as blocks, each cell labelled from the column it came from,",
 "   which is what makes a five column table readable on a phone. Above it the table fits at every",
 "   width from 761px up, so nothing here scrolls and nothing here is a keyboard stop: a box with",
 "   nothing to scroll that Tab lands on is a stop with nothing to do on it, which is the defect",
 "   test/gallery.test.js reads for on the saved pages. overflow-x is the safety net alone - a cell",
 "   that ever did overflow would scroll its own box rather than the page, and the keyboard would",
 "   then want the tabindex those pages add at run time. test/install.test.js asserts that no box",
 "   has anything to scroll, so the day one does is the day that is read again. */",
 ".rows {",
 " overflow-x: auto;",
 " margin: 0 10px 20px;",
 "}",
 "table {",
 " width: 100%;",
 " border-collapse: collapse;",
 "}",
 "caption {",
 " margin-bottom: 8px;",
 " color: #021;",
 " text-align: left;",
 "}",
 "th, td {",
 " padding: 10px;",
 " border-bottom: 1px solid #d1d9e0;",
 " text-align: left;",
 " vertical-align: top;",
 " line-height: 1.5;",
 "}",
 "thead th {",
 " background: #021;",
 " color: white;",
 "}",
 "/* The More column is four links and three separators packed as one inline run, and the browser",
 "   may break that run inside a label as readily as between two of them. \"raw file\" painted as",
 "   \"raw\" over \"file\" is the control the row exists to offer, read as two, and it is not the",
 "   price of anything: unlike a file name, no label here is too long for any column this page gives",
 "   it. Which widths it happened at was not monotonic in the column's width either, so no threshold",
 "   could answer for it - swept a pixel at a time on 12.22.2026, with the pair entered at 1360px,",
 "   17 of the 18 rows split from 1379px to 1604px and all 18 of them from 1408px to 1444px, none",
 "   from 1605px to 1850px, the one row carrying a short link split again from 1851px to 1871px,",
 "   and the unwrapped table at the page's own full width split 17 of them at 1760px and at 1920px.",
 "   nowrap holds each label whole and leaves the run free to break between labels, which is where a",
 "   break belongs. test/install.test.js reads that no label in the narrowed first table is on more",
 "   than one line. */",
 "td[data-label=\"More\"] a {",
 " white-space: nowrap;",
 "}",
 "/* A file name is one unbreakable word and the longest is 57 characters, so left whole it is the",
 "   table's own minimum width: at 400px that made the table 448px and scrolled the page sideways,",
 "   and from 761px to 1712px it either holds a column out of view or sets the first column so wide",
 "   that the description column beside it is read as a list of single words. So the break is on at",
 "   every width, and what stops it crushing the name column is the share below rather than a floor",
 "   in characters. anywhere is the only value that lowers the minimum width a box reports -",
 "   break-word leaves it where it was - so it is what holds a 57 character name inside a narrow",
 "   viewport, and it costs a name broken mid-word wherever the column is narrower than the name.",
 "   Read off this page on 12.01.2026 with overflow-wrap put back to normal: a table box holds 270px",
 "   out of view at 761px and 97px at 400px, which is what the break is for, and which",
 "   test/install.test.js reads back off a control copy of the page. */",
 "code.file {",
 " display: block;",
 " margin-top: 4px;",
 " overflow-wrap: anywhere;",
 " font-family: ui-monospace, SFMono-Regular, Consolas, monospace;",
 " font-size: 85%;",
 " font-weight: normal;",
 "}",
 "/* The first column's share of the table, which is what a floor in characters used to be. A floor",
 "   set in ch is a step: it holds one value until a media query changes it, and at the width it",
 "   changes the first column jumps and the description column beside it falls by as much. This page",
 "   carried two such steps until 12.01.2026 and a reader met each as a cliff. Stepping every width",
 "   from 761px to 1280px one pixel at a time and reading the narrowest description column on the",
 "   page: it climbed from 149px at 761px to 269px at 959px, dropped to 135px at 960px where the",
 "   42ch floor turned on, climbed to 183px at 1030px, dropped to 134px at 1031px where the break",
 "   turned off and the whole 57 character name set the column, then climbed to 313px at 1280px.",
 "   The tallest description went from 6 lines to 14 at 960px and from 9 to 14 at 1031px, and the",
 "   page grew 4030px taller for one pixel of extra width at 960px and 1044px at 1031px.",
 "   A share has no step in it: the first column grows with the table, so no width is worse than a",
 "   narrower one, which is what test/install.test.js reads across that range now.",
 "   27% is the narrowest share that keeps what the 42ch band was added for. Walked a point at a",
 "   time, the width above which no name is painted on three lines is 1090px at 23%, 1047px at 24%,",
 "   1008px at 25%, 971px at 26%, 938px at 27% and 906px at 28% - and the band guaranteed none from",
 "   960px up, so 26% would be a regression at 960px to 970px and 27% is the first value that is",
 "   not. Every point above it costs the description column: at 1031px it reads 266px at 27%",
 "   against 259px at 28% and 252px at 29%, and the whole point of the share is that the",
 "   description column stops paying. At 27% it keeps 0.1861 of its own table and 0.690 of the",
 "   first column's width at the worst width in the range, and the share reaches the longest name's",
 "   own 446px at 1713px, where every name is whole and the break goes idle on its own with no",
 "   bound to set. Every figure here is about this list's own longest name and longest description,",
 "   so re-measure them when either grows. */",
 "@media (min-width: 761px) {",
 " tbody th {",
 "  width: 27%;",
 " }",
 "}",
 ".state {",
 " display: inline-block;",
 " padding: 3px 8px;",
 " border: 1px solid #021;",
 " border-radius: 10px;",
 " font-size: 90%;",
 " white-space: nowrap;",
 "}",
 ".state.ready {",
 " border-color: #1a7f37;",
 " color: #1a7f37;",
 "}",
 ".state.changes {",
 " border-color: #9a6700;",
 " color: #9a6700;",
 "}",
 ".state.deprecated,",
 ".state.byHand,",
 ".state.unknown {",
 " border-color: #59636e;",
 " color: #59636e;",
 "}",
 "/* deprecated and tested by hand are the two grey states a reader meets, and they mean opposite",
 "   things: one is withdrawn and not offered to install, the other is maintained and tested by a",
 "   person. Painted alike they were the same pill at a CIE76 dE of 0, with nothing but the words",
 "   between them. A third colour would weaken the three-way reading the other pills carry - ready",
 "   #1a7f37 at 5.08:1, requires N changes #9a6700 at 4.87:1 and these two at 6.11:1, all clear of",
 "   AA on the white row - so the break is the border's style and not its colour, which a reader",
 "   who sees no colour at all still reads. */",
 ".state.deprecated {",
 " border-style: dashed;",
 "}",
 ".drag {",
 " display: inline-block;",
 " padding: 8px 14px;",
 " border: 1px solid #021;",
 " border-radius: 5px;",
 " background: white;",
 " color: #021;",
 " text-decoration: none;",
 " cursor: grab;",
 "}",
 ".noDrag {",
 " color: #59636e;",
 "}",
 "@media (max-width: 760px) {",
 " .rows {",
 "  overflow-x: visible;",
 " }",
 " /* The table box itself stops being a table too. A display: table box is sized from the widest",
 "    thing in it whatever its width says, so rows laid out as blocks inside one still sit in a box",
 "    as wide as its widest cell ever wanted to be. */",
 " table,",
 " caption,",
 " tbody {",
 "  display: block;",
 " }",
 " thead {",
 "  position: absolute;",
 "  width: 1px;",
 "  height: 1px;",
 "  overflow: hidden;",
 "  clip-path: inset(50%);",
 " }",
 " tbody tr {",
 "  display: block;",
 "  margin-bottom: 20px;",
 "  border: 1px solid #d1d9e0;",
 "  border-radius: 5px;",
 " }",
 " tbody th,",
 " tbody td {",
 "  display: block;",
 "  border-bottom: 0;",
 " }",
 " tbody td::before {",
 '  content: attr(data-label) ": ";',
 "  display: block;",
 "  color: #59636e;",
 "  font-size: 90%;",
 " }",
 "}",
 "/* The reader's own scheme. Until 12.03.2026 this page declared none and put no background on",
 "   its body, so the browser painted it light whatever the reader asked for, the way index.html",
 "   did beside it. The meta in the head hands the canvas and the prose to the browser; what",
 "   follows is the surfaces this page paints itself, every one of them a light face, a light edge",
 "   or a near-black value chosen for a white row. The dark values are the ones the examples and",
 "   the bookmarklet already use: #3d444d for a subtle edge, #6e7681 for an edge a reader has to",
 "   make out, #262c36 for a surface raised off the canvas, and GitHub's own dark pill colours for",
 "   the three states, each read against the near-black canvas rather than the white row they were",
 "   measured on - #3fb950 at 7.37:1, #d29922 at 7.42:1 and #9198a1 at 6.43:1, all clear of AA as",
 "   their light values are. code.file paints no wash of its own, so the file names are the",
 "   browser's own prose in either scheme and there is nothing there to flip. */",
 "@media (prefers-color-scheme: dark) {",
 " caption {",
 "  color: #f0f6fc;",
 " }",
 " th, td {",
 "  border-bottom-color: #3d444d;",
 " }",
 " thead th {",
 "  background: #262c36;",
 " }",
 " .state {",
 "  border-color: #6e7681;",
 " }",
 " .state.ready {",
 "  border-color: #3fb950;",
 "  color: #3fb950;",
 " }",
 " .state.changes {",
 "  border-color: #d29922;",
 "  color: #d29922;",
 " }",
 " .state.deprecated,",
 " .state.byHand,",
 " .state.unknown {",
 "  border-color: #9198a1;",
 "  color: #9198a1;",
 " }",
 " .drag {",
 "  border-color: #6e7681;",
 "  background: #262c36;",
 "  color: #f0f6fc;",
 " }",
 " .noDrag {",
 "  color: #9198a1;",
 " }",
 " /* The two the narrow layout paints, which are inert at the widths the table is a table: a",
 "    border-color on a border of no width draws nothing. */",
 " tbody tr {",
 "  border-color: #3d444d;",
 " }",
 " tbody td::before {",
 "  color: #9198a1;",
 " }",
 "}"
];

function page(entries) {
 var byType = {};
 entries.forEach(function (entry) {
  var type = TYPES.indexOf(entry.type) < 0 ? "Other" : entry.type;
  (byType[type] = byType[type] || []).push(entry);
 });
 var tables = TYPES.filter(function (type) { return byType[type]; }).map(function (type) {
  return tableOf(type, byType[type].map(rowOf));
 });
 var ready = entries.filter(function (e) { return statusWords(e.status).kind === "ready"; }).length;

 return [
  "<!doctype html>",
  '<html lang="en">',
  "<head>",
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="color-scheme" content="light dark">',
  "<title>Install a Bookmarklet</title>",
  '<meta name="description" content="Every bookmarklet in the repository, each with a link to drag '
   + 'onto the bookmarks bar, its status, and links to its entry, gist and short.">',
  '<link rel="icon" href="favicon.png">',
  "<!-- Written by make-install-page.js. Edit that, not this: npm run install-page rewrites the",
  "     whole of this file, and test/install.test.js fails while the two disagree. -->",
  "<style>",
  STYLE.join("\n"),
  "</style>",
  "</head>",
  "",
  "<body>",
  "",
  "<h1>Install a Bookmarklet</h1>",
  "<hr>",
  "",
  "<!-- The intro and the first table are wrapped together so the sheet can sit them side by side at",
  "     a wide width. Everything in here is a plain block below the threshold and after the unwrap,",
  "     which is how the page read before the pair was added. -->",
  '<div class="top">',
  "",
  '<section class="intro">',
  " <p>Drag a link in the <strong>Drag to install</strong> column onto the bookmarks bar, and that",
  "  bookmarklet is installed under the name on the link. It holds the same code the",
  '  <a href="' + README_URL + '">repository README</a> gives as a raw file to copy, joined onto one',
  "  line the way a bookmark's address field joins it, so a bookmarklet installed from here and one",
  "  pasted by hand are the same bookmarklet.</p>",
  " <p>No bookmarks bar to drag onto? Right click the link, copy its address, then make a new",
  "  bookmark and paste that as the URL. Or open the raw file, select all, copy, and paste that",
  "  instead, line breaks and all, which is what the files are written for.</p>",
  " <p>What the statuses mean:</p>",
  " <ul>",
  "  <li><strong>ready to use</strong> - install it and use it as it is. " + ready + " of the "
   + entries.length + " are.</li>",
  "  <li><strong>requires N changes</strong> - the file says near the top what to change, so open",
  "   the raw file, change those lines, and paste the result rather than dragging the link. The link",
  "   installs the file unchanged, which does less than the file can.</li>",
  "  <li><strong>tested by hand</strong> - still maintained, but its page is one no automated run",
  "   opens, so a person tests it.</li>",
  "  <li><strong>deprecated</strong> - kept in the repository as a record and not offered to",
  "   install: its site now does the job itself, or a better tool does. Its README entry says",
  "   which.</li>",
  " </ul>",
  ' <p>The <a href="./">example gallery</a> shows what some of them do, and lists practice pages to',
  "  try the ones that work on any page on.</p>",
  "</section>",
  "",
  '<div class="topRows">',
  tables.length ? tables[0] : "",
  "</div>",
  "",
  "</div>",
  "",
  tables.slice(1).join("\n\n"),
  "",
  "<script>",
  "/* The one thing this page scripts, and the whole of it is a class name: the widths are the",
  "   sheet's. The observer fires once with the intro on screen, which is the state the pair is for,",
  "   and the first time the intro is off screen it adds the class and disconnects - so a reader who",
  "   scrolls back to the top is not put back into a layout they have already read past. Below the",
  "   sheet's threshold the class changes nothing, and a browser with no IntersectionObserver, or no",
  "   script at all, keeps the pair, which is a layout and not a failure. */",
  "(function () {",
  ' var pair = document.querySelector(".top");',
  ' var intro = pair && pair.querySelector(".intro");',
  " if (!pair || !intro || !window.IntersectionObserver) { return; }",
  " var watch = new IntersectionObserver(function (seen) {",
  "  if (seen.some(function (one) { return one.isIntersecting; })) { return; }",
  '  pair.classList.add("unwrapped");',
  "  watch.disconnect();",
  " });",
  " watch.observe(intro);",
  "}());",
  "</script>",
  "",
  "</body>",
  "</html>",
  ""
 ].join("\n");
}

// ----------------------------------------------------------------------------------------------- //
// Running it
// ----------------------------------------------------------------------------------------------- //

function build() {
 var described = readReadme();
 var names = fs.readdirSync(jsDir).filter(function (f) { return /\.js$/i.test(f); })
  .map(function (f) { return f.replace(/\.js$/i, ""); }).sort();
 var problems = [];
 var entries = names.map(function (name) {
  var entry = described[name];
  if (!entry) {
   problems.push(name + ": no README entry links its raw file");
   entry = { name: name, title: name, type: "Other", anchor: "#" + anchorOf(name),
    status: "", description: "" };
  }
  entry.address = addressOf(fs.readFileSync(path.join(jsDir, name + ".js"), "utf8"));
  if (entry.address.error) { problems.push(name + ": " + entry.address.error); }
  return entry;
 });
 return { text: page(entries), entries: entries, problems: problems };
}

function main(argv) {
 var check = argv.indexOf("--check") >= 0;
 var built = build();
 built.problems.forEach(function (said) { console.log("make-install-page: " + said); });

 if (check) {
  var held = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : null;
  if (held === built.text) {
   console.log("make-install-page: install.html is what this run would write, "
    + built.entries.length + " bookmarklets");
   return 0;
  }
  console.log("make-install-page: install.html is "
   + (held === null ? "not there" : "not what this run would write")
   + ", run npm run install-page");
  return 1;
 }

 fs.writeFileSync(outFile, built.text, "utf8");
 console.log("make-install-page: install.html written, " + built.entries.length
  + " bookmarklets, " + built.text.length + " characters");
 return built.problems.length ? 1 : 0;
}

if (require.main === module) { process.exit(main(process.argv.slice(2))); }

module.exports = { build: build, addressOf: addressOf, anchorOf: anchorOf, outFile: outFile,
 types: TYPES };
