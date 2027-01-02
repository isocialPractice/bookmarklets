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
 // api.json is not a page a reader practises on; it is the response the sheet below is read on, and
 // a browser only draws a body as one pre of raw JSON when it is served as JSON.
 ".json": "application/json; charset=utf-8",
 ".svg": "image/svg+xml",
 ".png": "image/png",
 ".webm": "video/webm"
};

// The fourteen pages a reader is shown. Four more sit in the same folder and are not among them, for a
// test to read rather than for anyone to practise on: self-test-noisy.html logs a console error and
// throws on purpose, self-test-overflow.html paints a heading out of its own cell on purpose, over a
// heading that paints its words in one table and over one served at font-size 0 in the next,
// self-test-drag.html moves a box by pointer events and says where it landed, for the harness's drag
// step, and self-test-answer.html holds an answer with backslash sequences in it, for the entry of
// the bookmarklet that copies one. demo-recipe.html, demo-links.html, demo-feed.html and
// demo-notice.html are not
// among them either: each is a page a short is recorded on, so none of them carries a box naming
// bookmarklets. demo-feed.html is the third, added 01.01.2027 for the parsed height short: it
// appends three more updates every time a reader reaches its foot and says in a fixed bar how many
// it has appended and how tall it has grown, which is how a page held at the height it had reads
// apart from one that is not. demo-notice.html is the fourth, added 01.02.2027 for the clear then
// copy short: a library card page carrying one promotional notice, so hiding it changes what a copy
// of the page holds, which is the whole of what that bookmarklet does.
var PAGES = ["index.html", "article.html", "table.html", "form.html", "sidebar.html",
 "video.html", "footage.html", "captions.html", "images.html", "lazy.html", "scroll.html",
 "snippet.html", "code.html", "sticky.html", "glossary.html"];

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

// The one page whose own furniture is meant to cover its text. Every other page here is read for
// that as a defect - a readout laid over the log it reports on, a banner over a paragraph - and
// sticky.html is the page where it is the subject: a fixed header, a sticky section row, a fixed
// footer bar, a chat bubble and a notice that locks scrolling, all over the words a reader came
// for, which is what dom_Clutter_RemoveStickyElements is run on. Naming it here rather than
// dropping the reading keeps the rule meaningful for the thirteen pages that must not do it, and
// the test below holds this page to doing it, so a page that stopped covering anything fails too.
var COVERS_ITSELF = ["sticky.html"];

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

// The practice form, and the two bookmarklets written for it. Their panels are the second thing
// here to be measured against the page they paint on, after the two clipboard overlays above, and
// they are the first whose own placement is the thing being read: dom_Form_SaveFormDraft offers
// itself four corners and takes the first clear of every field on the screen, and
// dom_Form_AllowPaste is seated in one corner and never moves. Neither claim was readable from
// test-bm.json, which counts what each bookmarklet did to the page and never asks where it sat.
var FORM_PAGE = "form.html";
var FORM_PANELS = {
 draft: { file: "dom_Form_SaveFormDraft.js",
   host: "formSaveFormDraft--__-unlikely_-_name-__--formSaveFormDraft" },
 paste: { file: "dom_Form_AllowPaste.js",
   host: "formAllowPaste--__-unlikely_-_name-__--formAllowPaste" }
};

// The sentence the paste panel's count line reads on this page: two inline handlers, the box's own
// oncontextmenu and the note field's oncopy, and the one paragraph held unselectable by the
// stylesheet. test-bm.json pins the same sentence, so a fixture edited to carry another handler
// fails there as well as here.
var PASTE_CLEARED = "Cleared 2 inline handler(s), freed 1 element(s) to select";

// The pair of fields at the top of the practice form, and the two widths that say where it stops
// being a pair. fixture.css lays .field_row out in two columns and gives it one below its own
// breakpoint, and a max-width query matches the width it names, so the width in the query is
// already the collapsed state: the only reading that separates "collapses at 560px" from
// "collapses below 560px" is a pair of widths a pixel apart. The three widths everything else here
// is read at are 1280px, 880px and 400px, and none of them is near the line, which is how the rule
// stood a pixel from what its own comment said for as long as it has been in the file.
var FIELD_ROW = ".field_row";
var FIELD_ROW_WIDTHS = [
 { width: 560, height: 720, cells: 2 },
 { width: 559, height: 720, cells: 1 }
];
// The room a cell has to leave over once its longest value is laid in. The value that decides it
// is the email address, which measures about 170px at 16px against the 222px a 240px cell gives
// its field, so the pair clears this by a wide margin and a redesign that narrowed the column or
// grew the text would be read here rather than in a reader's clipped address.
var FIELD_ROW_SPARE = 20;

// The contrast the panels' own words owe the face they are painted on (WCAG 1.4.3 at this size),
// and the contrast the one-pixel border that is the whole of a panel's outline owes the page
// behind it (1.4.11). Both figures are the ones test/gallery.test.js and test/install.test.js
// carry. Both panels fix their colours and read no scheme, so both are read in each scheme a
// reader can ask for: a value chosen once is still shown to a reader who asked for the other.
var PANEL_TEXT_CONTRAST = 4.5;
var PANEL_EDGE_CONTRAST = 3;
var PANEL_SCHEMES = ["light", "dark"];

// The panels of 12.13.2026, the reader view added to them on 12.20.2026, and the word count panel
// added on 12.25.2026, with the page each is
// run on. Everything above measures a panel
// against the page's own furniture and its text; these are measured against the page's
// controls, which nothing here asked about. That is how a badge seated on the one link
// article.html carries passed test-bm.json, npm test and the panel readings above together while
// taking the click a reader aimed at that link. The buttons are named because a panel's own
// controls have to answer at their own centres once its box has stopped answering at all.
//
// `bring` is the third stop a row can ask for, and the reader view is why it exists. The two stops
// below - at rest, and at the end of the page - put a control under the other two panels because
// both of their pages keep a link at the end of the document. dom_Clutter_ReaderView hides
// everything beside the article it found, so on sidebar.html it leaves no link at all, and on
// article.html the four prose links it keeps sit in the column rather than at the end of the page:
// at every one of the three widths both stops cover nothing, which would leave the reading below
// asserting that nothing threw. A row asking for `bring` gets a stop that scrolls a control's own
// centre into the panel's band, and that is where this panel's covered readings come from.
var SEATED_PANELS = [
 { file: "dom_Edit_ToggleDesignMode.js", page: "article.html",
   host: "editToggleDesignMode--__-unlikely_-_name-__--editToggleDesignMode",
   buttons: ["Done"] },
 { file: "dom_Clutter_RemoveStickyElements.js", page: "sticky.html",
   host: "clutterRemoveStickyElements--__-unlikely_-_name-__--clutterRemoveStickyElements",
   buttons: ["Undo", "Again", "Done"] },
 { file: "dom_Clutter_ReaderView.js", page: "article.html",
   host: "clutterReaderView--__-unlikely_-_name-__--clutterReaderView",
   buttons: ["Undo", "Wider", "Done"], bring: "a[href]" },
 // The fourth row, and the one the list was written for: nothing here read this panel, and it took
 // the click a reader aimed at a link at two of the three widths while test-bm.json and npm test
 // both passed. Its three buttons are the panel's last line and so its bottom band, and they
 // started at the panel's left edge, where article.html keeps its prose column and its footer link.
 // It needs no `bring`: the two stops above put a control under it at 880px at rest, where the
 // column's "stop table" link runs into the panel's band, and at 400px at the end of the page,
 // where the footer link does. The panel carries no drag of its own and no undo, so the readings
 // that ask about those read it as they read the design mode badge. Its cap is 330px on the content
 // box, which paints a 352px border box once the 10px padding and the 1px edge are laid on either
 // side, and every figure here is measured off the box rather than off the cap.
 { file: "dom_Text_WordCount.js", page: "article.html",
   host: "textWordCount--__-unlikely_-_name-__--textWordCount",
   buttons: ["Recount", "Copy", "Done"] },
 // The sixth row, added with the bookmarklet on 12.29.2026 rather than after a review found
 // something. It is the first panel here seated in the top right rather than a bottom corner,
 // which is the one thing about it the readings below have not been asked before: the stops
 // that put a control under a bottom-seated panel are a prose link at 880px and the footer link
 // at 400px, and neither is near the top of the page. So neither of those two stops puts one of
 // the page's own controls under this panel at any of the three widths, and the row asks for
 // `bring` as the reader view above it does: the third stop scrolls a control's own centre into
 // the panel's band, and that is where this panel's covered readings come from. Its cap is 320px
 // on the content box, 342px painted once the 10px padding and the 1px edge are laid on either
 // side.
 { file: "dom_Note_PersistentHighlights.js", page: "article.html",
   host: "notePersistentHighlights--__-unlikely_-_name-__--notePersistentHighlights",
   buttons: ["Highlight", "Forget page", "Done"], bring: "a[href]" },
 // The seventh, eighth and ninth rows: the three window URI panels, added on 12.31.2026 after the
 // review that found all three taking the click the fourth row was written for. Each carried
 // pointer-events: auto on its own box and text-align: left, which is the shape the word count
 // panel had before 12.25.2026, and each passed its test-bm.json entry and npm test while doing it
 // - because every entry of the three reads its content, its clipboard and the address bar, and
 // none of them reads where the panel paints or what it covers. That is the gap these rows close,
 // and it is the same gap for all three, so they are read by the rule rather than row by row.
 //
 // None asks for a stop: the two above put a control under each of them at 880px at rest, where
 // article.html's prose column keeps its "stop table" link, which is the stop the word count row
 // uses. The markdown link panel is covered at 400px at the end of the page as well, because its
 // readout line is a monospace break-all run of the whole link and the box reaches its full 352px
 // painted face at every width rather than shrinking to its content.
 //
 // The clean panel carries its entry's own query, which is the one row here that needs a `query` at
 // all. Its readout is the address it cleaned, so the address the page is opened at is what the
 // panel's width is measured from: opened bare, the panel reads a 34 character address and is
 // narrower than the page's own column at every width, which is a row that covers nothing and
 // therefore reads nothing. With the query the run strips, the readout is the cleaned
 // /article.html?id=42 and the panel reaches the face the review's reading was taken at.
 { file: "window_URI_CleanTrackingParams.js", page: "article.html",
   query: "?utm_source=newsletter&utm_medium=email&fbclid=AbCdEf123&id=42",
   host: "uriCleanTrackingParams--__-unlikely_-_name-__--uriCleanTrackingParams",
   buttons: ["Copy again", "Done"] },
 { file: "window_URI_CopyMarkdownLink.js", page: "article.html",
   host: "uriCopyMarkdownLink--__-unlikely_-_name-__--uriCopyMarkdownLink",
   buttons: ["Copy again", "Done"] },
 { file: "window_URI_ShowQrCode.js", page: "article.html",
   host: "uriShowQrCode--__-unlikely_-_name-__--uriShowQrCode",
   buttons: ["Draw again", "Done"] }
];

// Each page's own controls, as a reader meets them: the links in the prose, the one link in the
// footer, and the practice notice's button. A page carrying none of them would make the reading
// below vacuous, which is why the count is asserted rather than assumed.
var SEATED_CONTROLS = "a[href], button, input, select, textarea, summary";

// dom_Create_TermDefinitionFlashCards, which SEATED_PANELS above cannot hold and which nothing in
// this file read until 12.24.2026. Its two panels are both seated, and neither is a seated panel in
// the sense that list means: the picker lays a transparent glass over the whole window and the deck
// is a layer centred at the top of it, so a row here would have been read by readSeatedPanel - which
// takes the shadow root's first child for the panel, and gets the glass - and then judged by "no
// seated panel takes a click aimed at a control of the page under it", which the glass fails by
// design. A modal layer that gives every click back on Escape is not a panel that swallows one, and
// the difference is the pair of clicks below rather than a hit test.
//
// The figures are from the sweep of 12.23.2026 on glossary.html, confirmed at the three widths
// above: the picker is content-sized to 287px under its own 330px cap at every width and seated
// CARDS_INSET from the bottom right; the deck is 420px at the two wide widths and 360px at 400px,
// under its 90vw cap, fixed CARDS_DECK_TOP from the top and centred. Both fix #f6f8fa on #161b22
// with a #30363d edge, and the pick label is #fff on #1f6feb.
var CARDS_FILE = "dom_Create_TermDefinitionFlashCards.js";
var CARDS_PAGE = "glossary.html";
var CARDS_HOST = "createTermDefinitionFlashCards--__-unlikely_-_name-__--createTermDefinitionFlashCards";
var CARDS_DECK = "createTermDefinitionFlashCardsDeck--__-unlikely_-_name-__--createTermDefinitionFlashCardsDeck";
// The picker's own parts inside its shadow root. The panel is named by the attribute the file
// writes on it, because it is the fourth child of a root whose first three are the glass, the
// outline it draws on what the pointer is over, and that outline's label.
var CARDS_PANEL = "[data-term-definition-flash-cards='panel']";
var CARDS_GLASS = "div:first-child";
var CARDS_LABEL = "div:nth-child(3)";
// One pick of each shape the file reads, as its test-bm.json entry takes them, which is what builds
// a deck to read. The entry's own expectations pin what each pick takes; here they are the three
// clicks that make the second panel exist.
var CARDS_PICKS = [".glossary_list li:first-child", ".concept_card:first-child",
 "#table + p + .table_scroll table tbody tr:first-child td:first-child"];
var CARDS_TAKEN = "Taken: 8 pair(s)";
var CARDS_LINK = "footer.page a[href='index.html']";
var CARDS_PICKER_BUTTONS = ["Term: first side", "Drop last", "Done"];
var CARDS_DECK_BUTTONS = ["Show answer", "Back", "Next", "Turn the deck over", "Close"];
var CARDS_PICKER_CAP = 330;
var CARDS_DECK_WIDTH = 420;
var CARDS_DECK_VW = 0.9;
var CARDS_INSET = 12;
var CARDS_DECK_TOP = 40;
// What the pair of clicks reads. The page the picker is run on, and the page its footer link goes
// to: while the glass is up the click reaches neither the link nor the page, so the address does not
// move; once Escape has taken the host away the same click at the same point follows the link.
var CARDS_STAYS = "/" + CARDS_PAGE;
var CARDS_GOES = "/index.html";

// dom_Search_FindAndReplaceText, the fifth panel seated in a corner here and the first one holding
// parts a reader types into and ticks. SEATED_PANELS above cannot hold it, for the reason the flash
// cards cannot: readSeatedPanel sorts a panel's children into buttons and lines of words, and this
// panel's two text fields carry no text node at all - so they read as lines with no words, and the
// reading passes them over - while each option row carries its words inside a label that opens with
// a checkbox, which puts the words 19px into the row rather than at the panel's content edge. "every
// line of words in a seated panel starts at the panel's own content edge" would report a row laid
// out the way a ticked box is laid out everywhere else.
//
// So the parts are named by kind and read by kind, and what each kind owes is its own: a line of
// words starts at the content edge, a field's border box starts there with its words one padding in,
// and an option row's label starts there with its words past the box the label holds. The figures
// are from the sweep of 12.26.2026 on article.html and form.html, at the three widths in both
// schemes, where the panel is the same box at all twelve - 352px painted under a 330px content-box
// cap, seated 12px from the bottom right, 14 parts, every one inside the content edge.
//
// One reading a seated row would take is not taken here, and this is the exception, stated the way
// the flash card glass states its own a few blocks up. "No seated panel takes a click aimed at a
// control of the page under it" was written for panels whose whole surface but a button band is
// passive, and a panel holding fields a reader types into cannot meet it: a field has to answer at
// every point of itself or nothing can be typed into it, so the rows those fields paint on belong to
// the panel for as long as it is up. What this panel owes instead is the bounded form of the same
// rule - every point it paints no control on answers the page, and a control of the page is lost
// only where one of the panel's own controls is painted over its centre - and that is the reading
// below, with the cost of it pinned rather than argued.
//
// The cost, swept on 12.26.2026 and read again every run: three controls in all, one at each of
// three page-and-width pairs. Each pair is read in both schemes and at two scroll positions, so
// that is six of the twenty-four rounds FIND_TAKEN is keyed by, every one of them at rest. At 880px
// on article.html the prose column's "stop table" link (610,680 to 681,701, centre 645,691) is
// answered by the Count button; at 880px on form.html the page's own #email field (388,505 to
// 728,544, centre 558,525) is answered by the Replace with field; at 400px on form.html the page's
// own #name field (32,658 to 368,698, centre 200,678) is answered by the Replace all button, which
// is the sharp one of the three - a click a reader aimed
// at a form field runs a replace across the page, undone by the one Undo click the panel's own
// "Undo steps: 1" then offers. At 1280px the panel covers no control of either page, and scrolled
// to the end of the page none of the three is under it. Each was clicked for real on 12.26.2026,
// once on the page as served and once with the panel up, and behaved as the hit test said.
//
// Why the geometry cannot simply be moved, which is what makes this an exception rather than a
// defect to fix: the panel already seats its band the way dom_Text_WordCount was changed to on
// 12.25.2026 - text-align right on the panel, every line of words asking left back - and its four
// buttons still come to 236px of a 330px face (Count 50, Replace all 74, Undo 47, Done 47, 6px
// apart), reaching 88px short of the content edge, which at 880px leaves the panel clear only from
// 516 to 615 while "stop table" has its centre at 645. Shortening "Replace all" to "Replace" saves
// about 19px of the 30px that would be needed. The two fields are 314px of border box on that same
// 330px face, so no alignment or ordering moves those two rows off whatever the page keeps there.
// And choosing a clear corner, which the form panels do, is ruled out at 400px, where the panel is
// 352px of a 400px window. So the band's width is read below as a ceiling and the three controls as
// a pinned set: a band or a field that grows takes a fourth control and fails, and one that shrinks
// frees one of the three and fails, which is the pair of readings this paragraph is answerable to.
var FIND_FILE = "dom_Search_FindAndReplaceText.js";
var FIND_HOST = "searchFindAndReplaceText--__-unlikely_-_name-__--searchFindAndReplaceText";
// article.html is the page its test-bm.json entry runs on. form.html is the second because it keeps
// the page's own fields in the corner the panel is seated in, which is the one place a panel with
// fields of its own could take what a reader typed.
var FIND_PAGES = ["article.html", "form.html"];
var FIND_CAP = 330;
var FIND_INSET = 12;
var FIND_PARTS = 14;
var FIND_LINES = ["Search - Find And Replace Text",
 "Rewrites the page's words for a mock-up. Nothing is saved, so a reload brings the page back. "
  + "Esc: done",
 "Matches: 0 in 0 place(s)", "Replaced: 0", "Undo steps: 0",
 "Type what to find, then Replace all"];
var FIND_FIELDS = ["Find", "Replace with"];
var FIND_OPTIONS = ["Regular expression", "Match case"];
var FIND_BUTTONS = ["Count", "Replace all", "Undo", "Done"];
// The geometry the exception above is the cost of, read two ways because it goes wrong two ways.
//
// A field's border box is exact: 300px of room, a 6px padding and a 1px edge on either side, which
// is 314px on the 330px face and the one figure in this panel a browser cannot move. The buttons
// band is a ceiling instead, because the four labels are measured in whatever font the browser has
// and 236px is what they came to here - and growth is the direction that costs a reader a control,
// so the reading that matters is that the band is no wider than it was measured at and starts no
// further left. The pair of them is what pins the band's left edge at 88px past the content edge:
// four buttons of that width, 6px apart, aligned to the right of a 330px face, can start nowhere
// else.
var FIND_FIELD_BOX = 314;
var FIND_BAND_MOST = 236;
var FIND_BAND_FROM = 88;
// And the three controls that costs, as the block above sets them out. The key is the round - the
// page, the width, the scheme and whether the page is scrolled - and the value every control of
// that page whose own centre the panel answers for. The twenty-four rounds name six here, the same
// three controls once per scheme, and a round not named loses nothing. Each entry reads as the
// assertion below builds it, so a band that grew would add a second line to one of these, and one
// that shrank would empty it.
var FIND_TAKEN = {
 "article.html @880px, light, at rest": ["a \"stop table\" at 645,691 -> the \"Count\" button"],
 "article.html @880px, dark, at rest": ["a \"stop table\" at 645,691 -> the \"Count\" button"],
 "form.html @880px, light, at rest": ["input#email at 558,525 -> the \"Replace with\" field"],
 "form.html @880px, dark, at rest": ["input#email at 558,525 -> the \"Replace with\" field"],
 "form.html @400px, light, at rest": ["input#name at 200,678 -> the \"Replace all\" button"],
 "form.html @400px, dark, at rest": ["input#name at 200,678 -> the \"Replace all\" button"]
};
// The longest sentence the status line can read, which is what the panel's cap is answerable to: a
// line that pushed the box past the cap, or that painted past the content edge, is what a reader
// meets the one time the panel has something awkward to say.
var FIND_LONG = "That pattern matches an empty string, so it would land between every character";
// What the four buttons do, read on article.html, whose h1 carries the one word below once.
var FIND_WORD = "Springfield";
var FIND_INTO = "Shelbyville";
var FIND_H1 = "Field notes on the " + FIND_WORD + " bus network";
var FIND_H1_REPLACED = "Field notes on the " + FIND_INTO + " bus network";
// A word of form.html's own, typed into the panel's Find box, and the two values of the page's own
// fields it must leave alone.
var FIND_TYPED = "shelter";
var FIND_FORM_KEPT = { name: "Jane Doe",
 comment: "The stop outside the library needs a light." };
// The one width the pair of clicks below is made at. The panel covers nothing of article.html's
// footer link at 1280px, so the only width where the link's own centre is under the panel's box is
// the narrow one, and a pair made where nothing is covered reads that nothing threw.
var FIND_CLICK_WIDTH = 400;

// dom_Parse_PrettyPrintJson, and the first panel here that is not seated in a corner at all. It is
// a full-viewport sheet over the page with a scroller of its own, so every reading above says
// nothing about it: there is no seat to take, no band for a control of the page to fall under, and
// no corner to measure an inset from. What a sheet owes instead is that it covers what it claims to
// cover and that the response is readable inside it, which is the set of readings below.
//
// It is read on api.json, served as JSON so the browser draws the body as one pre of raw text,
// which is the page a reader runs it on. The three widths and the two schemes are the file's own.
// The sheet fixes its colours and reads no scheme, as both form panels do, so the second scheme is
// there to prove a reader who asked for light is still shown the colours the file chose.
var SHEET_FILE = "dom_Parse_PrettyPrintJson.js";
var SHEET_PAGE = "api.json";
var SHEET_HOST = "parsePrettyPrintJson--__-unlikely_-_name-__--parsePrettyPrintJson";
var SHEET_FIELD = "Search keys and values";
var SHEET_BUTTONS = ["Expand all", "Collapse all", "Copy", "Done"];
// Typed into the search box at each width, to read whether a 220px box still shows the whole of a
// word a reader went looking for. It is a value api.json holds, so the search answers it.
var SHEET_TYPED = "Springfield";
// The share of the sheet the toolbar may take. It is a ceiling rather than a figure: the toolbar
// holds a fixed search box and four buttons measured in whatever font the browser has, so it grows
// as the window narrows, and growth is the direction that costs the tree its room. 127.95px of 720
// at the two wide widths and 153.34px at 400px is what it came to in the sweep of 12.28.2026.
var SHEET_BAR_SHARE = 50;
// The step a row is nested by, and the depth api.json reaches: root, parts, an item, its supplier.
var SHEET_STEP = 16;
var SHEET_DEEPEST = 64;
// Two rows the readings below name. The first is the longest value in the response and the one that
// wraps, at 400px and at no wider width. The second is four levels in, which is as deep as this
// response goes. Both are matched by the whole of the line they read, markers apart.
var SHEET_LONG_ROW = "notes: \"<b>Discontinued</b> - order AC-1002 instead\"";
var SHEET_DEEP_ROW = "phone: \"(555) 123-4567\"";
// The colour the file names for each kind, by what each draws. A value's colour is the whole of how
// its kind is told apart without reading it, so a colour that moved is a reading lost rather than a
// style changed.
var SHEET_TINTS = { face: "#0d1117", key: "#7ee787", string: "#a5d6ff", number: "#79c0ff",
 boolean: "#ffa657", "null": "#8b949e" };
// The marker's box. A branch carries one and a leaf carries an empty span of the same width, so the
// keys of both line up and only the branch has a glyph in front of its own.
var SHEET_MARK = 12;

// ---- the marks dom_Note_PersistentHighlights writes into the page's own text ----
//
// Every panel above is a box of the bookmarklet's own, seated in a corner and measured against the
// page it sits over. This one is the first thing here that a bookmarklet writes *inside* the page's
// sentences, and the two things it owes there are ones no entry in test-bm.json can state: a
// selector counts marks and reads their text, and says nothing about the colour the words come out
// in or about the line the mark paints on.
//
// Both are decisions the file makes rather than accidents of the page. It works its own text colour
// out from the background's relative luminance, because a mark that inherits the page's colour is
// white on yellow the moment the page is a dark one; and it wraps a range inside one text node,
// because the background of an inline box paints over the font's own height rather than the line
// box, which is what keeps a mark off the line above and below it. Change the colour at the top of
// the file to a dark one, or wrap the mark in a block, and both stop being true with every other
// reading in the repository still green.
//
// Read in both schemes for the reason the sheet is: the file fixes its colours and reads no scheme,
// so a reader who asked for the other one is still shown what it chose.
var MARK_FILE = "dom_Note_PersistentHighlights.js";
var MARK_PAGE = "article.html";
var MARK_HOST = "notePersistentHighlights--__-unlikely_-_name-__--notePersistentHighlights";
var MARK_ATTR = "data-dom-note-persistent-highlights";
// The paragraph the phrase below is marked in. It is the one on this page that wraps at every one
// of the three widths, which is what gives the mark a line above it and a line below it to be read
// against; p.try-styling, which the entry in test-bm.json uses, is a single line at 1280px.
var MARK_PARA = "main > p:nth-of-type(2)";
// A phrase inside that paragraph, found by its own words rather than by an offset, so a reworded
// fixture fails here by name instead of marking whatever now sits at a character count.
var MARK_PHRASE = "headway from six in the mo";
// The contrast the marked words owe the colour laid under them. It is PANEL_TEXT_CONTRAST, the
// figure every other reading in this file uses for body-sized text, and black on this file's yellow
// comes to 19.56:1 against it.
var MARK_CONTRAST = PANEL_TEXT_CONTRAST;
// The file's highlight colour is a variable at the top of it, meant to be changed, and yellow only
// ever asks the light half of the choice the file makes under it. These are run with that one line
// rewritten, the way test-bm.js's own `set` step runs an entry with a variable set, so that both
// halves of the crossover are read: a dark background should flip the words to white, a pale one
// should leave them black, and either way they should still clear the figure above. Without this
// the file could return "#000" unconditionally and every other reading here would stay green.
var MARK_INKS = [
 { colour: "#1b3a5c", says: "a dark navy", ink: [255, 255, 255] },
 { colour: "rgb(45,45,45)", says: "near black", ink: [255, 255, 255] },
 { colour: "#cfe8ff", says: "a pale blue", ink: [0, 0, 0] }
];
// The line the substitution rewrites, matched on the name rather than on the value, so a file that
// renamed the variable fails here instead of being read with the colour it shipped with.
var MARK_COLOUR_LINE = /var colourNotePersistentHighlights = "[^"]*";/;

// The two widths the real clicks below are made at. The hit test reads all three, because one
// more rectangle costs nothing once a page is up; a real click costs a context of its own and a
// round of interactions, and the two ends of the range are where the two panels answer
// differently. At 1280px the design badge covers the whole of article.html's one footer link
// while the clutter panel covers none of sticky.html's notice button; at 400px both panels are
// wider than the column and cover most of what is under them.
var CLICK_VIEWPORTS = [VIEWPORTS[0], VIEWPORTS[VIEWPORTS.length - 1]];

// The words each panel writes, as the real clicks read them back. A panel that stopped saying
// what it did would leave the clicks below asserting only that nothing threw.
var CLICK_SAYS = {
 edits: /^Edits: /,
 edited: /^Edited |^Nothing edited/,
 undone: /Put back \d+ change\(s\)/,
 swept: /Un-fixed \d+ pinned element\(s\)/
};

// The six media bookmarklets footage.html is the practice page for, and the readout each one
// answers with. Everything above measures a panel against the page it paints on; this reads one
// against the frame a viewer of a short sees, which is where these readouts are mostly read and
// the one place nothing measured them. test-bm.json pins each readout's words, its data-
// attributes and its count, and test/harness.test.js pins that --short records at 648x648. Nothing
// put the two together, so a cap raised, an inset dropped or a longer sentence would have been
// found in a posted video rather than in a test: a note at its own cap in a 648px window leaves
// 296px of the frame, and the readings above stop at 1280px, 880px and 400px on four other pages.
//
// Each file names its element for what it says - a note, a badge, a panel - and all six seat it
// the same way, 12px from the top and 12px from the right of the window. The cap is each one's
// own: 340px for grab frame, 320px for picture-in-picture, calc(100vw - 24px) for the media list,
// and none at all for the three that let their own longest line size them. Both halves of it are
// read, because a cap goes wrong two ways. The figure is pinned here, so a cap raised is read as
// raised - a note capped at 600px would still paint inside its cap and leave 36px of a 648px
// frame. And what the cap allows the box to paint is computed from the page rather than from the
// figure, so a note at its cap on a page that lays it out content-box is read as behaving.
var SHORT_PAGE = "footage.html";
var SHORT_VIEWPORT = { width: 648, height: 648 };
var SHORT_INSET = 12;

// What each readout says on this page once the reel has been played and paused, which is the
// sentence a short shows. Two of them read differently here than in test-bm.json, for reasons that
// belong to the bookmarklet rather than to this reading: frame step reports the rate it assumes
// until it has seen the video play, because it is run on a paused player here and its entry runs it
// on a playing one, and picture-in-picture says the site refused the window it opened anyway.
var SHORT_NOTES = [
 { file: "media_Video_PlaybackSpeed.js", id: "badge--__-unlikely_-_name-__--VideoPlaybackSpeed",
   cap: null, says: /^Speed 1x/ },
 { file: "media_Video_ForcePictureInPicture.js",
   id: "note--__-unlikely_-_name-__--VideoForcePictureInPicture", cap: 320,
   says: /^Picture-in-picture / },
 { file: "media_Video_LoopSection.js", id: "badge--__-unlikely_-_name-__--VideoLoopSection",
   cap: null, says: /^Loop sectionA not set, B not set/ },
 // The badge's lines run together in textContent, so the frame number and the rate meet with no
 // space between them: "frame 17" and "30 fps" read as "frame 1730 fps". 30 is the rate the file
 // assumes before it has seen the video play, which is what it is run on here.
 { file: "media_Video_FrameStep.js", id: "badge--__-unlikely_-_name-__--VideoFrameStep",
   cap: null, says: /^Frame step[\d.]+ s, frame \d+30 fps assumed until the video plays/ },
 { file: "media_Video_GrabFrame.js", id: "note--__-unlikely_-_name-__--VideoGrabFrame",
   cap: 340, says: /^Saved .+\.png, 320 \u00d7 180, the frame at [\d.]+ s\.$/ },
 // calc(100vw - 24px), which is 624 in the 648px frame every reading here is taken in.
 { file: "media_Audio_ListMediaSources.js",
   id: "panel--__-unlikely_-_name-__--AudioListMediaSources", cap: 624,
   says: /^3 players on this page/ }
];

// SHORT_NOTES above is footage.html's six. Six more media readouts answer on article.html,
// scroll.html, images.html and captions.html, and nothing read any of them at a short's size until
// 12.17.2026. A row carries what the reading cannot work out for itself: the page the readout's own
// test-bm.json entry opens, the steps that entry takes to bring it up, the seat it asks for, and
// the cap its file asks for. The seat is read from the row rather than fixed at the top right,
// because three of these seat themselves from the bottom and one is a dialog inset to all four
// edges at once, so a single seat for all of them would read nothing about any of them. Seven rows
// read the six: the element bounds note takes two seats depending on where the element it names
// sits, and a row holds one seat, so it has a row for each and a `picks` naming the element.
var PICK_HOST = "#pick--__-unlikely_-_name-__--CaptureElementBounds";
var PICK_NOTE = "note--__-unlikely_-_name-__--CaptureElementBounds";
var PICK_SEATS = ["main h2", "footer.page a[href='index.html']"];

// The element bounds pick is the one row here read twice, because the note it leaves has two
// answers and a row holds one seat. bring() hovers whatever seats it is given and hands their
// readings back, then hovers and clicks the element the row is for, so the label before the click
// and the note after it come out of one visit.
function bringElementBounds(pick, seats) {
 return async function (page) {
  await page.waitForSelector(PICK_HOST + " [data-role='hint']", { timeout: 10000 });
  var read = [];
  for (var i = 0; i < seats.length; i++) {
   await page.hover(seats[i]);
   // The label is seated on the mousemove, so one frame after the hover is enough; the readings
   // below say so loudly if one was taken before the label was drawn at all.
   await page.waitForTimeout(200);
   read.push(await page.evaluate(readPickSeat, { host: PICK_HOST, at: seats[i] }));
  }
  await page.hover(pick);
  await page.waitForTimeout(200);
  var picked = await page.evaluate(readPickLabel, PICK_HOST);
  var subject = await page.evaluate(readPickSeat, { host: PICK_HOST, at: pick });
  await page.click(pick);
  await page.waitForSelector("#" + PICK_NOTE + "[data-result='copied']", { timeout: 10000 });
  return { pick: picked, subject: subject.element, seats: read };
 };
}

var SHORT_ELSEWHERE = [
 // The pick is read before the click as well as the note after it. The hint this bookmarklet draws
 // in the top left painted over the label naming the hovered element's size until 12.17.2026, and
 // that figure is the whole subject of a short of it, so bring() hands the pick back and the last
 // readings in this file hold the label's glyphs against the hint's box and the label's seat
 // against two more elements. The note takes the bottom right for this pick: the heading it names
 // is at the top of the page, and the top right corner it starts in covers 54% of that heading.
 { file: "media_Capture_ElementBounds.js", page: "article.html", picks: "header.page h1",
   id: PICK_NOTE, cap: 360,
   seat: { bottom: SHORT_INSET, right: SHORT_INSET },
   says: /^Copied the bounds of h1, 584 \u00d7 44\.8 at 32, 24 on the page, device pixel ratio 1\.$/,
   bring: bringElementBounds("header.page h1", PICK_SEATS) },
 // The same note for an element at the bottom of the page, which is the reading a note that moved
 // for every pick rather than for the picks that need it fails twice over: the footer runs 0,592.84
 // to 648,648.23 once the page has scrolled to it, so the bottom right corner at 276,582.31 to
 // 636,636 stands over 43px of it, and the seat read above is the top right one it keeps. The
 // scroll is the browser's, so the sentence's page y stays unpinned; the element and its size,
 // which are what the sentence is about, are pinned.
 { file: "media_Capture_ElementBounds.js", page: "article.html",
   picks: "footer.page",
   id: PICK_NOTE, cap: 360,
   seat: { top: SHORT_INSET, right: SHORT_INSET },
   says: /^Copied the bounds of footer\.page, 648 \u00d7 55\.39 at 0, [\d.]+ on the page, device pixel ratio 1\.$/,
   bring: bringElementBounds("footer.page", []) },
 // 1080 x 1920 is the one size on the panel that cannot fit a 648px frame, so the sentence is the
 // one a viewer of a short would read: the shape kept and the window asked for.
 { file: "media_Capture_RecordingFrame.js", page: "scroll.html",
   id: "panel--__-unlikely_-_name-__--CaptureRecordingFrame", cap: 300,
   seat: { bottom: SHORT_INSET, right: SHORT_INSET },
   says: /^Recording frame1080 \u00d7 1920 is bigger than this window, so the box is the same shape/,
   bring: async function (page) {
    await page.waitForSelector("#panel--__-unlikely_-_name-__--CaptureRecordingFrame",
     { timeout: 10000 });
    await page.click(
     "#panel--__-unlikely_-_name-__--CaptureRecordingFrame button:has-text('1080 \u00d7 1920')");
    // The frame host holds the dimmed masks and the dashed edge and has no box of its own, so it
    // is waited for as attached rather than as visible.
    await page.waitForSelector(
     "#frame--__-unlikely_-_name-__--CaptureRecordingFrame[data-size='1080x1920']",
     { timeout: 10000, state: "attached" });
    return null;
   } },
 // A dialog inset to all four edges rather than a note in a corner: at 648x648 it is the whole
 // frame with nothing of the page beside it, and its six tiles stand taller than the frame holds.
 { file: "media_Image_ImageGallery.js", page: "images.html",
   id: "gallery--__-unlikely_-_name-__--ImageImageGallery", cap: null, scrolls: true,
   seat: { top: 0, right: 0, bottom: 0, left: 0 },
   says: /^Image gallery: 6 images/,
   bring: async function (page) {
    await page.waitForSelector("#gallery--__-unlikely_-_name-__--ImageImageGallery figure",
     { timeout: 10000 });
    await page.waitForSelector("#gallery--__-unlikely_-_name-__--ImageImageGallery"
     + " figure[data-url$='/badge.svg'][data-natural='48x48']", { timeout: 10000 });
    return null;
   } },
 { file: "media_Image_CopyImageList.js", page: "images.html",
   id: "panel--__-unlikely_-_name-__--ImageCopyImageList", cap: 624,
   seat: { bottom: SHORT_INSET, right: SHORT_INSET },
   says: /^Copied 6 image addresses as a plain list\./,
   bring: async function (page) {
    await page.waitForSelector(
     "#panel--__-unlikely_-_name-__--ImageCopyImageList[data-copied='yes']", { timeout: 10000 });
    return null;
   } },
 { file: "media_Svg_ExportSvgs.js", page: "images.html",
   id: "panel--__-unlikely_-_name-__--SvgExportSvgs", cap: 624,
   seat: { top: SHORT_INSET, right: SHORT_INSET },
   says: /^3 SVG drawings on this page/,
   bring: async function (page) {
    await page.waitForSelector("#panel--__-unlikely_-_name-__--SvgExportSvgs"
     + " li[data-name='A map pin'][data-preview='loaded']", { timeout: 10000 });
    return null;
   } },
 // The badge's fold button sits half outside its own top right corner by design, a minus in a
 // white ring, so that glyph is the one run here allowed past the content edge. The sentence is
 // read after the reel has muted twice, which is the count a short of it shows.
 { file: "media_Audio_SimpleProfanityFilter.js", page: "captions.html",
   id: "badge--__-unlikely_-_name-__--AudioSimpleProfanityFilter", cap: 300, outside: ["-"],
   seat: { bottom: SHORT_INSET, right: SHORT_INSET },
   says: /Profanity filter onMuted 2 times/,
   bring: async function (page) {
    await page.waitForSelector("#badge--__-unlikely_-_name-__--AudioSimpleProfanityFilter",
     { timeout: 10000 });
    await page.click("#play");
    await page.waitForSelector("#sound[data-sound='muted']", { timeout: 30000 });
    // The third caption line is where the second mute has been counted. It is waited for as
    // attached rather than as visible, because this bookmarklet's whole job is to take the drawn
    // line off the screen while it mutes, so the line a short shows the count for has no box.
    await page.waitForSelector("#captionLine[data-line='3']",
     { timeout: 30000, state: "attached" });
    await page.waitForTimeout(400);
    return null;
   } }
];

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

// The sRGB relative luminance and contrast formulae, as test/gallery.test.js states them: the
// panels' colours all come out of the CSSOM here, since each paints an opaque face of its own and
// the page behind it is a flat colour this stylesheet names.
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

// What a browser hands back as rgb(), written the way a bookmarklet names it, so a colour that
// moved is reported as the hex a reader would search the file for.
function hexOf(text) {
 var c = rgbOf(text);
 return c === null ? null : "#" + c.map(function (v) {
  return ("0" + v.toString(16)).slice(-2);
 }).join("");
}

// Whether a seat is clear of every field, to the half pixel placeFormSaveFormDraft itself allows.
// The panel's choice of corner is only readable against the corners it passed over, and reading
// them with a different tolerance than its own would make a defect of a rounding edge.
function clearOfFields(seat, fields) {
 return !fields.some(function (run) {
  return seat.left < run.right - 0.5 && seat.right > run.left + 0.5
   && seat.top < run.bottom - 0.5 && seat.bottom > run.top + 0.5;
 });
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
 // A hidden input is left out: it paints nothing, so there is no control for a label to point at
 // and nothing for a reader to be told the name of. form.html carries one because a site's form
 // does, and because it is one of the five kinds of field a saved draft has to leave out.
 var found = document.querySelectorAll("input:not([type=hidden]),select,textarea");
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

// Where a form panel paints, and everything on the practice form it could be painting on. The
// panel is in a shadow root, so the walker over the document never reaches its own words, and the
// host carries none of its own.
//
// Three things are read that the clipboard readings above had no use for. The four corners are
// computed as the panel computes them, because the corner it took says nothing on its own: most of
// the page's fields are capped at 360px at the left of the column and no corner on the right can
// hold one of those, and at a phone width the panel is wider than the window less its two margins,
// so every corner overlaps the column the fields are in and a clear corner is a matter of height
// alone. The pair at the top of the form is what makes the choice readable at all: those two sit
// side by side and the second is not capped, so it reaches the right edge of the column, and at
// 880px it is under the corner the panel starts in while the form's first fields are at the top of
// the window. The labels are measured as glyph runs beside the field boxes, since the question a
// field answers is read while the field is being answered. And the panel's own lines are measured
// one by one, because a panel inside the window can still be a panel whose last line is not.
function readFormPanel(hostId) {
 // The tolerance readCoveredText uses, and for its reason: a pixel of overlap is a rounding edge
 // rather than a line a reader cannot read.
 var TOUCHES = 1;

 function nameOf(el) {
  var at = el;
  while (at && at !== document.body && !at.id) { at = at.parentElement; }
  var named = at && at.id ? " in #" + at.id : "";
  return el.tagName.toLowerCase() + (el.id ? "#" + el.id : named);
 }
 function onScreen(r) {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight
   && r.right > 0 && r.left < window.innerWidth;
 }
 // The flat colour painted at a point, found by walking out of whatever is there until something
 // names an opaque background. The practice pages paint no gradients and no images behind these
 // corners, so the CSSOM answers this and no screenshot is needed.
 function surfaceAt(x, y) {
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) { return null; }
  var at = document.elementFromPoint(x, y);
  while (at) {
   var c = getComputedStyle(at).backgroundColor;
   var m = /^rgba?\(\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+(?:[\s,/]+([\d.]+))?/.exec(c || "");
   if (m && (m[1] === undefined || Number(m[1]) > 0.95)) { return c; }
   at = at.parentElement;
  }
  return getComputedStyle(document.documentElement).backgroundColor;
 }

 var host = document.getElementById(hostId);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var out = { panel: null, sides: null, corner: null, corners: null, says: null, colour: null,
  lines: [], buttons: [], fields: [], labels: [],
  viewport: { width: window.innerWidth, height: window.innerHeight },
  scrollY: Math.round(window.scrollY) };

 Array.prototype.forEach.call(document.querySelectorAll("input, select, textarea, button"),
  function (el) {
   var r = el.getBoundingClientRect();
   if (!onScreen(r)) { return; }
   out.fields.push({ where: nameOf(el), left: r.left, right: r.right,
    top: r.top, bottom: r.bottom });
  });

 Array.prototype.forEach.call(document.querySelectorAll("label"), function (el) {
  var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  var node = null;
  while ((node = walk.nextNode())) {
   if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
   var range = document.createRange();
   range.selectNodeContents(node);
   var rects = range.getClientRects();
   for (var i = 0; i < rects.length; i++) {
    if (!onScreen(rects[i])) { continue; }
    out.labels.push({ where: "the label for " + (el.getAttribute("for") || "its own field"),
     text: node.nodeValue.trim().slice(0, 50), left: rects[i].left, right: rects[i].right,
     top: rects[i].top, bottom: rects[i].bottom });
   }
  }
 });

 if (!panel) { return out; }

 var pr = panel.getBoundingClientRect();
 out.panel = { left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom,
  width: Math.round(pr.width), height: Math.round(pr.height) };
 var held = {};
 ["top", "right", "bottom", "left"].forEach(function (side) {
  // The inline value alone: a panel holding itself by two sides computes a pixel value for the
  // other two, and reading those would answer left for a panel seated on the right.
  held[side] = panel.style.getPropertyValue(side) || "(unset)";
 });
 out.sides = held;
 out.corner = (held.top !== "auto" && held.top !== "(unset)" ? "top" : "bottom")
  + " " + (held.left !== "auto" && held.left !== "(unset)" ? "left" : "right");
 // The margin and the order of the corners are dom_Form_SaveFormDraft's own.
 out.corners = [["top right"], ["bottom right"], ["top left"], ["bottom left"]].map(function (pair) {
  var name = pair[0];
  var gap = 12;
  var left = name.indexOf("left") >= 0 ? gap : window.innerWidth - gap - pr.width;
  var top = name.indexOf("top") >= 0 ? gap : window.innerHeight - gap - pr.height;
  return { corner: name, left: left, top: top, right: left + pr.width, bottom: top + pr.height };
 });
 out.says = panel.textContent.replace(/\s+/g, " ").trim();
 var ps = getComputedStyle(panel);
 out.colour = { color: ps.color, background: ps.backgroundColor, border: ps.borderTopColor,
  behind: { above: surfaceAt(Math.round((pr.left + pr.right) / 2), Math.round(pr.top) - 4),
   below: surfaceAt(Math.round((pr.left + pr.right) / 2), Math.round(pr.bottom) + 4),
   beside: surfaceAt(Math.round(pr.left) - 4, Math.round((pr.top + pr.bottom) / 2)) } };
 Array.prototype.forEach.call(panel.children, function (kid) {
  var kr = kid.getBoundingClientRect();
  var ks = getComputedStyle(kid);
  var entry = { text: kid.textContent.replace(/\s+/g, " ").trim(),
   left: kr.left, right: kr.right, top: kr.top, bottom: kr.bottom,
   width: Math.round(kr.width), height: Math.round(kr.height),
   color: ks.color, background: ks.backgroundColor,
   inside: kr.left >= -TOUCHES && kr.top >= -TOUCHES
    && kr.right <= window.innerWidth + TOUCHES && kr.bottom <= window.innerHeight + TOUCHES };
  if (kid.tagName.toLowerCase() === "button") { out.buttons.push(entry); } else { out.lines.push(entry); }
 });
 return out;
}

// Where a seated panel paints, and what a reader can still reach underneath it. The readings above
// ask where a panel sits and what it says; this one asks what it takes, which is a different
// question and the one the 12.13.2026 review had to answer by hand.
//
// Two things make a reading of this honest. A control is read at the centre of each rectangle it
// paints, clipped to the window, rather than at the centre of its bounding box, because a link
// wrapped over two lines has a box as wide as its paragraph whose centre is the whitespace
// between the lines, and because the centre of a control half off the screen is not a point
// anyone clicks. And every hit test walks the shadow roots: document.elementFromPoint retargets
// to the host, so a point inside a panel's own shadow root is answered as the host, and a panel's
// own button is never the thing the document names.
function readSeatedPanel(asked) {
 // The tolerance readCoveredText and readFormPanel both use, for its reason: a pixel of overlap is
 // a rounding edge rather than something a reader cannot reach.
 var TOUCHES = 1;

 function nameOf(el) {
  if (!el) { return "(nothing)"; }
  var at = el;
  while (at && at !== document.body && !at.id) { at = at.parentElement; }
  var named = at && at.id ? " in #" + at.id : "";
  return el.tagName.toLowerCase() + (el.id ? "#" + el.id : named);
 }
 function onScreen(r) {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight
   && r.right > 0 && r.left < window.innerWidth;
 }
 function rectOf(r) {
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom,
   width: Math.round(r.width), height: Math.round(r.height) };
 }
 function hits(a, b) {
  var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return (w > TOUCHES && h > TOUCHES) ? { w: Math.round(w), h: Math.round(h) } : null;
 }
 function deepestAt(x, y) {
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) { return null; }
  var at = document.elementFromPoint(x, y);
  var guard = 0;
  while (at && at.shadowRoot && guard++ < 10) {
   var inner = at.shadowRoot.elementFromPoint(x, y);
   if (!inner || inner === at) { break; }
   at = inner;
  }
  return at;
 }

 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var out = { panel: null, says: null, lines: [], buttons: [], controls: [],
  viewport: { width: window.innerWidth, height: window.innerHeight },
  scrollY: Math.round(window.scrollY) };
 if (!panel) { return out; }

 var pr = panel.getBoundingClientRect();
 out.panel = rectOf(pr);
 out.says = panel.textContent.replace(/\s+/g, " ").trim();
 // The face the panel actually lays its words on: its border box less its own edge and padding. A
 // line is read against this rather than against the border box, because a panel that aligned its
 // words to the other side of itself paints them inside the box either way.
 var ps = getComputedStyle(panel);
 out.panel.contentLeft = pr.left + parseFloat(ps.borderLeftWidth) + parseFloat(ps.paddingLeft);
 out.panel.contentRight = pr.right - parseFloat(ps.borderRightWidth) - parseFloat(ps.paddingRight);

 Array.prototype.forEach.call(panel.children, function (kid) {
  var kr = kid.getBoundingClientRect();
  var entry = rectOf(kr);
  entry.text = kid.textContent.replace(/\s+/g, " ").trim();
  // The panel's own border box, not the window: a panel inside the window can still paint a line
  // past its own edge, where the face a line is meant to read on stops short of it.
  entry.inPanel = kr.left >= pr.left - TOUCHES && kr.top >= pr.top - TOUCHES
   && kr.right <= pr.right + TOUCHES && kr.bottom <= pr.bottom + TOUCHES;
  entry.inWindow = kr.left >= -TOUCHES && kr.top >= -TOUCHES
   && kr.right <= window.innerWidth + TOUCHES && kr.bottom <= window.innerHeight + TOUCHES;
  if (kid.tagName.toLowerCase() === "button") {
   var found = deepestAt(Math.round((kr.left + kr.right) / 2),
    Math.round((kr.top + kr.bottom) / 2));
   entry.at = nameOf(found);
   entry.atIsSelf = found === kid || (!!found && kid.contains(found));
   out.buttons.push(entry);
  } else {
   // Where the line's words start, read as the first glyph run rather than as the box holding
   // them, for the reason everything else here is read that way: a line's box spans the whole face
   // whichever way the words inside it are aligned, so a line that drifted to the other side of
   // the panel has the box of one that did not. A line carrying no words yet - a status line
   // before anything has been reported - has no run to read, and says so.
   entry.align = getComputedStyle(kid).textAlign;
   entry.wordsAt = null;
   var walk = document.createTreeWalker(kid, NodeFilter.SHOW_TEXT, null);
   var node = null;
   while ((node = walk.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
    var range = document.createRange();
    range.selectNodeContents(node);
    var rects = range.getClientRects();
    if (rects.length) { entry.wordsAt = rects[0].left; break; }
   }
   out.lines.push(entry);
  }
 });

 // One entry per rectangle a control paints, not one per control, for the reason this file
 // measures text as glyph runs: a link wrapped over two lines has a bounding box as wide as the
 // paragraph, and the centre of that box is the whitespace between its two lines rather than
 // anything a reader clicks. Each line box's own centre is on the control.
 Array.prototype.forEach.call(document.querySelectorAll(asked.controls),
  function (el) {
   if (host && host.contains(el)) { return; }
   var rects = el.getClientRects();
   for (var i = 0; i < rects.length; i++) {
    if (!onScreen(rects[i])) { continue; }
    var x = Math.round((Math.max(rects[i].left, 0)
     + Math.min(rects[i].right, window.innerWidth)) / 2);
    var y = Math.round((Math.max(rects[i].top, 0)
     + Math.min(rects[i].bottom, window.innerHeight)) / 2);
    var found = deepestAt(x, y);
    var entry = rectOf(rects[i]);
    entry.where = nameOf(el) + (rects.length > 1 ? " line " + (i + 1) + " of " + rects.length : "");
    entry.text = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
    entry.centre = { x: x, y: y };
    entry.covered = hits(out.panel, entry);
    entry.at = nameOf(found);
    entry.atIsSelf = found === el || (!!found && el.contains(found));
    entry.atIsPanel = !!found && (found === host || panel.contains(found) || host.contains(found));
    out.controls.push(entry);
   }
  });
 return out;
}

// The third stop a SEATED_PANELS row can ask for: scroll the page until a control of its own
// paints with its centre inside the panel's band. The panel is fixed, so scrolling moves the page
// under it and leaves the panel where it is, and a control is brought by the scroll that puts its
// centre on the panel's own centre line. Only a control whose centre already overlaps the panel
// sideways can be brought, because a document scroll moves nothing sideways, and only a scroll the
// document can actually reach counts - a target clamped at either end is reported rather than
// claimed, so a page that grew or shrank reads as a stop that found nothing instead of passing
// quietly.
function scrollControlUnderPanel(asked) {
 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 if (!panel) { return { brought: null, why: "the panel is not there" }; }
 var pr = panel.getBoundingClientRect();
 var middle = (pr.top + pr.bottom) / 2;
 var most = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
 var best = null;
 Array.prototype.forEach.call(document.querySelectorAll(asked.bring), function (el) {
  if (host && host.contains(el)) { return; }
  var rects = el.getClientRects();
  for (var i = 0; i < rects.length; i++) {
   var r = rects[i];
   if (r.width <= 0 || r.height <= 0) { continue; }
   var cx = (r.left + r.right) / 2;
   if (cx <= pr.left + 1 || cx >= pr.right - 1) { continue; }
   var to = Math.round(window.scrollY + (r.top + r.bottom) / 2 - middle);
   if (to < 0 || to > most) { continue; }
   if (!best || Math.abs(to - window.scrollY) < Math.abs(best.to - window.scrollY)) {
    best = { to: to, what: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
     text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
   }
  }
 });
 if (!best) {
  return { brought: null,
   why: "no " + asked.bring + " of the page overlaps the panel's " + Math.round(pr.left) + ".."
    + Math.round(pr.right) + " sideways at a scroll this document can reach" };
 }
 window.scrollTo(0, best.to);
 return { brought: best, why: null };
}

// The find and replace panel, read by the kind of each part rather than by whether it is a button.
// Everything readSeatedPanel reads is read here too - the box, the content edge, each part against
// both - and three things it has no way to read are added.
//
// A field has no text node, so where its words start is placed rather than measured: the alignment
// the field computed, the font it computed, and the width the shown text needs in that font. The
// alignment is the half that matters. The panel sets text-align right for its own last line, and a
// field inherits text-align like any other element, so a field that did not reset it would paint
// what a reader types against its right edge while every word above it reads from the left.
//
// An option row's words sit inside a label that opens with a checkbox, so the row owes the content
// edge through its label's own left edge, and its words through the label's first glyph run - two
// figures rather than one, because a row whose label drifted and a row whose box grew are different
// changes and only the pair tells them apart.
//
// And the panel's box is read by the points it does not paint a control on. pointer-events: none on
// the box with auto on each control is the whole of how this panel leaves the page clickable, so the
// reading is the hit test at every point of the box that is not one of its own controls, walked
// through the shadow root because the document answers the host for a point inside one.
function readFindPanel(asked) {
 // The tolerance readCoveredText, readFormPanel and readSeatedPanel all use, for its reason: a
 // pixel of overlap is a rounding edge rather than something a reader cannot reach.
 var TOUCHES = 1;
 // The step the box is sampled at. Fine enough that no control-sized gap is stepped over, coarse
 // enough that a reading of a 352x285 box is a few hundred hit tests rather than a hundred thousand.
 var STEP = 8;

 function nameOf(el) {
  if (!el) { return "(nothing)"; }
  var at = el;
  while (at && at !== document.body && !at.id) { at = at.parentElement; }
  var named = at && at.id ? " in #" + at.id : "";
  return el.tagName.toLowerCase() + (el.id ? "#" + el.id : named);
 }
 function rectOf(r) {
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom,
   width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 };
 }
 function deepestAt(x, y) {
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) { return null; }
  var at = document.elementFromPoint(x, y);
  var guard = 0;
  while (at && at.shadowRoot && guard++ < 10) {
   var inner = at.shadowRoot.elementFromPoint(x, y);
   if (!inner || inner === at) { break; }
   at = inner;
  }
  return at;
 }
 function wordsOf(el) {
  var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  var node = null;
  while ((node = walk.nextNode())) {
   if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
   var range = document.createRange();
   range.selectNodeContents(node);
   var rects = range.getClientRects();
   if (rects.length) { return { left: rects[0].left, runs: rects.length }; }
  }
  return null;
 }

 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var out = { panel: null, says: null, lines: [], fields: [], options: [], buttons: [],
  box: null, band: null, controls: null,
  viewport: { width: window.innerWidth, height: window.innerHeight },
  scheme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  scrollY: Math.round(window.scrollY),
  hosts: document.querySelectorAll("#" + asked.host).length };
 if (!panel) { return out; }

 var pr = panel.getBoundingClientRect();
 var ps = getComputedStyle(panel);
 out.panel = rectOf(pr);
 out.panel.boxSizing = ps.boxSizing;
 out.panel.maxWidth = ps.maxWidth;
 out.panel.pointerEvents = ps.pointerEvents;
 out.panel.textAlign = ps.textAlign;
 out.panel.contentLeft = pr.left + parseFloat(ps.borderLeftWidth) + parseFloat(ps.paddingLeft);
 out.panel.contentRight = pr.right - parseFloat(ps.borderRightWidth) - parseFloat(ps.paddingRight);
 out.panel.contentWidth = Math.round((out.panel.contentRight - out.panel.contentLeft) * 100) / 100;
 out.panel.inWindow = pr.left >= -TOUCHES && pr.top >= -TOUCHES
  && pr.right <= window.innerWidth + TOUCHES && pr.bottom <= window.innerHeight + TOUCHES;
 out.panel.insetRight = Math.round((window.innerWidth - pr.right) * 100) / 100;
 out.panel.insetBottom = Math.round((window.innerHeight - pr.bottom) * 100) / 100;
 out.says = panel.textContent.replace(/\s+/g, " ").trim();

 function against(entry, r) {
  entry.inPanel = r.left >= pr.left - TOUCHES && r.top >= pr.top - TOUCHES
   && r.right <= pr.right + TOUCHES && r.bottom <= pr.bottom + TOUCHES;
  entry.inContent = r.left >= out.panel.contentLeft - TOUCHES
   && r.right <= out.panel.contentRight + TOUCHES;
  entry.pastContentRight = Math.round((r.right - out.panel.contentRight) * 100) / 100;
  entry.inWindow = r.left >= -TOUCHES && r.top >= -TOUCHES
   && r.right <= window.innerWidth + TOUCHES && r.bottom <= window.innerHeight + TOUCHES;
  return entry;
 }
 function hitAt(el, r) {
  var x = Math.round((r.left + r.right) / 2);
  var y = Math.round((r.top + r.bottom) / 2);
  var found = deepestAt(x, y);
  return { centre: { x: x, y: y }, at: nameOf(found),
   atIsSelf: found === el || (!!found && el.contains(found)) };
 }

 // Each control of the panel's own, named by kind and label, so the box can be sampled everywhere
 // else and so a control of the page the panel answers for can say which part of the panel answered.
 var mine = [];
 var ruler = document.createElement("canvas").getContext("2d");

 Array.prototype.forEach.call(panel.children, function (kid, i) {
  var kr = kid.getBoundingClientRect();
  var tag = kid.tagName.toLowerCase();
  var css = getComputedStyle(kid);
  var entry = against({ index: i, tag: tag, rect: rectOf(kr), align: css.textAlign,
   pointerEvents: css.pointerEvents,
   text: (kid.textContent || "").replace(/\s+/g, " ").trim() }, kr);

  if (tag === "button") {
   mine.push({ r: kr, kind: "button", text: entry.text });
   entry.hit = hitAt(kid, kr);
   out.buttons.push(entry);
   return;
  }

  if (tag === "input") {
   mine.push({ r: kr, kind: "field", text: kid.placeholder || entry.text });
   var shown = kid.value || kid.placeholder || "";
   ruler.font = css.fontStyle + " " + css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
   var needs = ruler.measureText(shown).width;
   var inLeft = kr.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft);
   var inRight = kr.right - parseFloat(css.borderRightWidth) - parseFloat(css.paddingRight);
   var start = inLeft;
   if (css.textAlign === "right" || css.textAlign === "end") { start = inRight - needs; }
   if (css.textAlign === "center") { start = inLeft + (inRight - inLeft - needs) / 2; }
   entry.placeholder = kid.placeholder;
   entry.value = kid.value;
   entry.shown = shown;
   entry.direction = css.direction;
   entry.room = Math.round((inRight - inLeft) * 100) / 100;
   entry.needs = Math.round(needs * 100) / 100;
   entry.clipped = kid.scrollWidth > kid.clientWidth + TOUCHES;
   entry.wordsAt = start;
   entry.hit = hitAt(kid, kr);
   out.fields.push(entry);
   return;
  }

  var label = kid.querySelector("label");
  if (label) {
   var lr = label.getBoundingClientRect();
   var ls = getComputedStyle(label);
   var tick = label.querySelector("input");
   var tr = tick ? tick.getBoundingClientRect() : null;
   mine.push({ r: lr, kind: "option row",
    text: (label.textContent || "").replace(/\s+/g, " ").trim() });
   var said = wordsOf(label);
   entry.option = { label: (label.textContent || "").trim(),
    labelRect: rectOf(lr), labelAlign: ls.textAlign, labelPointerEvents: ls.pointerEvents,
    labelAt: Math.round(lr.left * 100) / 100, labelHit: hitAt(label, lr),
    tickRect: tr ? rectOf(tr) : null, tickChecked: tick ? tick.checked : null,
    tickPointerEvents: tick ? getComputedStyle(tick).pointerEvents : null,
    tickHit: tick && tr ? hitAt(tick, tr) : null };
   against(entry.option, lr);
   entry.wordsAt = said ? said.left : null;
   out.options.push(entry);
   return;
  }

  var words = wordsOf(kid);
  entry.wordsAt = words ? words.left : null;
  entry.runs = words ? words.runs : 0;
  out.lines.push(entry);
 });

 var box = { tested: 0, toPage: 0, toPanel: 0, taken: [] };
 for (var y = Math.ceil(pr.top) + 2; y < pr.bottom - 2; y += STEP) {
  for (var x = Math.ceil(pr.left) + 2; x < pr.right - 2; x += STEP) {
   var onMine = mine.some(function (one) {
    return x >= one.r.left - 2 && x <= one.r.right + 2
     && y >= one.r.top - 2 && y <= one.r.bottom + 2;
   });
   if (onMine) { continue; }
   var found = deepestAt(x, y);
   box.tested++;
   if (!!found && (found === host || panel.contains(found) || host.contains(found))) {
    box.toPanel++;
    if (box.taken.length < 6) { box.taken.push({ x: x, y: y, at: nameOf(found) }); }
   } else {
    box.toPage++;
   }
  }
 }
 var cx = Math.round((pr.left + pr.right) / 2);
 var cy = Math.round((pr.top + pr.bottom) / 2);
 var atCentre = deepestAt(cx, cy);
 box.centre = { x: cx, y: cy, at: nameOf(atCentre),
  isPanel: !!atCentre && (atCentre === host || panel.contains(atCentre)
   || host.contains(atCentre)),
  onOwnControl: mine.some(function (one) {
   return cx >= one.r.left && cx <= one.r.right && cy >= one.r.top && cy <= one.r.bottom;
  }) };
 out.box = box;

 // The buttons band, as one rectangle: the four buttons are the panel's last line, so the band is
 // what a page control sitting along the bottom of the window meets. Read off the buttons rather
 // than written down, because its left edge is where four measured labels end up and not a figure
 // the file sets.
 var band = mine.filter(function (one) { return one.kind === "button"; });
 if (band.length) {
  out.band = { left: Math.min.apply(null, band.map(function (one) { return one.r.left; })),
   right: Math.max.apply(null, band.map(function (one) { return one.r.right; })),
   buttons: band.length };
  out.band.width = Math.round((out.band.right - out.band.left) * 100) / 100;
  out.band.fromContentLeft = Math.round((out.band.left - out.panel.contentLeft) * 100) / 100;
 }

 // And the page's own controls under it, read the way readSeatedPanel reads them - one entry per
 // rectangle a control paints, clipped to the window, because the centre of a link wrapped over two
 // lines is the whitespace between them. What is added here is which part of the panel answered: a
 // control lost at a point the panel paints a control on is this panel's stated cost, and a control
 // lost anywhere else contradicts the box reading above.
 if (asked.controls) {
  out.controls = [];
  Array.prototype.forEach.call(document.querySelectorAll(asked.controls), function (el) {
   if (host && host.contains(el)) { return; }
   var rects = el.getClientRects();
   for (var i = 0; i < rects.length; i++) {
    var r = rects[i];
    if (r.width <= 0 || r.height <= 0) { continue; }
    if (r.bottom <= 0 || r.top >= window.innerHeight) { continue; }
    if (r.right <= 0 || r.left >= window.innerWidth) { continue; }
    var x = Math.round((Math.max(r.left, 0) + Math.min(r.right, window.innerWidth)) / 2);
    var y = Math.round((Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2);
    var found = deepestAt(x, y);
    var on = mine.filter(function (one) {
     return x >= one.r.left - TOUCHES && x <= one.r.right + TOUCHES
      && y >= one.r.top - TOUCHES && y <= one.r.bottom + TOUCHES;
    })[0];
    out.controls.push({ where: nameOf(el) + (rects.length > 1 ? " line " + (i + 1) + " of "
      + rects.length : ""),
     text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40),
     rect: rectOf(r), centre: { x: x, y: y }, at: nameOf(found),
     atIsSelf: found === el || (!!found && el.contains(found)),
     atIsPanel: !!found && (found === host || panel.contains(found) || host.contains(found)),
     onMine: on ? { kind: on.kind, text: on.text } : null });
   }
  });
 }
 return out;
}

// The point to put a mouse on, for one of the find and replace panel's own controls. The panel is
// in a shadow root, so a Playwright locator never reaches it, and every press below is a mouse
// click at a point this answers.
function findFindControl(asked) {
 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 if (!panel) { return null; }
 var all = panel.querySelectorAll(asked.placeholder ? "input[type=text]"
  : (asked.button ? "button" : "label"));
 for (var i = 0; i < all.length; i++) {
  var is = asked.placeholder ? all[i].placeholder
   : (all[i].textContent || "").replace(/\s+/g, " ").trim();
  if (is !== (asked.placeholder || asked.button || asked.label)) { continue; }
  var r = all[i].getBoundingClientRect();
  return { x: Math.round((r.left + r.right) / 2), y: Math.round((r.top + r.bottom) / 2),
   width: Math.round(r.width), height: Math.round(r.height) };
 }
 return null;
}

// What the panel says and holds, after a press. The fields are read by value and the boxes by
// checked state, because a label that answered a click and toggled nothing is the failure this
// separates from one that was never reached.
function readFindSays(asked) {
 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var out = { hosts: document.querySelectorAll("#" + asked.host).length, says: null, lines: [],
  fields: [], ticks: [], focus: null };
 var active = document.activeElement;
 var guard = 0;
 while (active && active.shadowRoot && active.shadowRoot.activeElement && guard++ < 10) {
  active = active.shadowRoot.activeElement;
 }
 out.focus = active ? (active.placeholder || active.tagName.toLowerCase()) : null;
 if (!panel) { return out; }
 out.says = panel.textContent.replace(/\s+/g, " ").trim();
 out.lines = Array.prototype.map.call(panel.children, function (kid) {
  return (kid.textContent || "").replace(/\s+/g, " ").trim();
 }).filter(function (text) { return text; });
 Array.prototype.forEach.call(panel.querySelectorAll("input[type=text]"), function (field) {
  out.fields.push({ placeholder: field.placeholder, value: field.value });
 });
 Array.prototype.forEach.call(panel.querySelectorAll("label"), function (label) {
  var tick = label.querySelector("input");
  out.ticks.push({ label: (label.textContent || "").trim(),
   checked: tick ? tick.checked : null });
 });
 return out;
}

// The flash card panels, read the way readSeatedPanel reads a seated one, with three differences
// that are the whole reason this is a reader of its own.
//
// The panel is named rather than taken as the shadow root's first child, because the picker's root
// opens with the glass. The glass is read as its own rectangle, and every control of the page is
// hit-tested whether or not the panel covers it, because a modal layer's answer is that it takes
// every point in the window and not only the points over a box. And the surface behind the panel is
// found through the layer rather than under it: document.elementFromPoint answers the host for every
// point the glass covers, so a walk up from there finds nothing the page painted and reads the
// transparent host instead, which would report no colour behind an edge that plainly has one.
//
// A part whose computed display is none is skipped. The deck's back face is such a part until the
// answer is shown - a zero box at 0,0 - and reading it against the panel's own border box would
// report a line outside a panel that paints no line at all.
// Everything the sheet shows, measured from the rendered shadow tree. Text is measured as glyph
// runs through Range.getClientRects rather than as element boxes, as the readings above measure
// text, with one difference this panel forces: a marker is an inline-block whose rect is the whole
// line box while a word's rect is the glyph run inside it, so the two cannot be compared with each
// other. Where a line's place matters rather than its words, the line box is read off the row's own
// box instead, which is the one measure both sit in.
function readSheet(asked) {
 var host = document.getElementById(asked.host);
 var root = host && host.shadowRoot ? host.shadowRoot : null;
 var panel = root ? root.firstElementChild : null;
 if (!panel) { return { found: false }; }

 var rectOf = function (el) {
  var r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom,
   width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 };
 };

 // The lines of glyphs an element paints, grouped by the top each run sits on, so a wrapped line
 // is a second entry and an inline-block beside its own text is not.
 var linesOf = function (el) {
  var range = document.createRange();
  range.selectNodeContents(el);
  var rects = Array.prototype.filter.call(range.getClientRects(), function (r) {
   return r.width > 0.01 && r.height > 0.01;
  });
  var lines = [];
  rects.forEach(function (r) {
   var at = lines.filter(function (line) { return Math.abs(line.top - r.top) <= 1; })[0];
   if (!at) {
    lines.push({ top: r.top, left: r.left, right: r.right, bottom: r.bottom });
    return;
   }
   at.left = Math.min(at.left, r.left);
   at.right = Math.max(at.right, r.right);
   at.bottom = Math.max(at.bottom, r.bottom);
  });
  return lines.sort(function (a, b) { return a.top - b.top; }).map(function (line) {
   return { top: Math.round(line.top * 100) / 100, left: Math.round(line.left * 100) / 100,
    right: Math.round(line.right * 100) / 100, bottom: Math.round(line.bottom * 100) / 100 };
  });
 };

 var style = function (el, prop) { return getComputedStyle(el).getPropertyValue(prop); };

 var out = { found: true, window: { width: window.innerWidth, height: window.innerHeight } };

 // ---- the sheet over the page ----
 out.panel = rectOf(panel);
 out.panel.background = style(panel, "background-color");
 out.panel.position = style(panel, "position");
 out.covers = {
  left: out.panel.left <= 0, top: out.panel.top <= 0,
  right: out.panel.right >= window.innerWidth, bottom: out.panel.bottom >= window.innerHeight
 };
 // What a reader's pointer lands on, over a grid of the window. Every point inside the sheet should
 // answer the host; a point that answers the page behind is the page showing through.
 out.hits = [];
 for (var gx = 0; gx < 5; gx++) {
  for (var gy = 0; gy < 5; gy++) {
   var px = Math.min(window.innerWidth - 1, Math.round(gx * (window.innerWidth - 1) / 4));
   var py = Math.min(window.innerHeight - 1, Math.round(gy * (window.innerHeight - 1) / 4));
   var hit = document.elementFromPoint(px, py);
   out.hits.push({ x: px, y: py,
    what: hit === host ? "the sheet" : hit ? (hit.id || hit.tagName.toLowerCase()) : "nothing" });
  }
 }
 // Whether the page behind has anything to scroll, and where it stands.
 var doc = document.scrollingElement || document.documentElement;
 out.behind = { top: doc.scrollTop, height: doc.scrollHeight, seen: doc.clientHeight,
  scrollable: doc.scrollHeight - doc.clientHeight > 1 };

 // ---- the toolbar ----
 var bar = panel.children[0];
 out.bar = rectOf(bar);
 out.bar.padLeft = parseFloat(style(bar, "padding-left")) || 0;
 out.bar.padRight = parseFloat(style(bar, "padding-right")) || 0;
 out.bar.contentLeft = out.bar.left + out.bar.padLeft;
 out.bar.contentRight = out.bar.right - out.bar.padRight;

 var field = root.querySelector("input[placeholder=\"" + asked.field + "\"]");
 out.field = field ? rectOf(field) : null;
 if (field) {
  out.field.value = field.value;
  out.field.clipped = field.scrollWidth - field.clientWidth > 1;
  out.field.scrollWidth = field.scrollWidth;
  out.field.clientWidth = field.clientWidth;
  out.field.insideSheet = out.field.right <= out.panel.right + 0.5;
  out.field.insideBar = out.field.right <= out.bar.contentRight + 0.5;
 }

 out.controlRow = [];
 var controls = field ? field.parentElement : null;
 if (controls) {
  Array.prototype.forEach.call(controls.children, function (el) {
   var r = rectOf(el);
   r.what = el.tagName.toLowerCase() === "input" ? "the search box" : (el.textContent || "").trim();
   r.pushedOff = r.right > out.bar.contentRight + 0.5;
   r.offWindow = r.right > window.innerWidth + 0.5;
   out.controlRow.push(r);
  });
  // The rows the control line broke into, by the top each sits on.
  out.controlLines = [];
  out.controlRow.forEach(function (r) {
   var at = out.controlLines.filter(function (line) { return Math.abs(line.top - r.top) <= 2; })[0];
   if (at) { at.holds.push(r.what); return; }
   out.controlLines.push({ top: r.top, holds: [r.what] });
  });
  out.controlLines.sort(function (a, b) { return a.top - b.top; });
 }

 // ---- the readout lines under the toolbar ----
 var saysOf = function (text) {
  return Array.prototype.filter.call(bar.querySelectorAll("div"), function (d) {
   return (d.textContent || "").indexOf(text) === 0;
  })[0] || null;
 };
 out.says = {};
 ["Rows:", "Source:"].forEach(function (lead) {
  var line = saysOf(lead);
  out.says[lead] = line ? { rect: rectOf(line), lines: linesOf(line),
   text: (line.textContent || "").trim() } : null;
 });
 var statusLine = Array.prototype.filter.call(bar.querySelectorAll("div"), function (d) {
  return (d.textContent || "").indexOf("Read the response") === 0
   || (d.textContent || "").indexOf("Search") === 0
   || (d.textContent || "").indexOf("Opened") === 0;
 })[0] || null;
 out.says.status = statusLine ? { rect: rectOf(statusLine), lines: linesOf(statusLine),
  text: (statusLine.textContent || "").trim() } : null;

 // ---- the tree ----
 var tree = panel.children[1];
 out.tree = rectOf(tree);
 out.tree.scrollHeight = tree.scrollHeight;
 out.tree.clientHeight = tree.clientHeight;
 out.tree.scrollTop = tree.scrollTop;
 out.tree.scrolls = tree.scrollHeight - tree.clientHeight > 1;
 out.tree.overscroll = style(tree, "overscroll-behavior-y");
 out.tree.overflow = style(tree, "overflow-y");
 out.tree.padLeft = parseFloat(style(tree, "padding-left")) || 0;
 out.tree.contentLeft = out.tree.left + out.tree.padLeft;
 // The share of the sheet the toolbar took, and what is left for the tree.
 out.split = { bar: Math.round(out.bar.height), tree: Math.round(out.tree.height),
  share: Math.round((out.bar.height / out.panel.height) * 100) };

 // ---- a row's own line ----
 var heads = Array.prototype.map.call(tree.querySelectorAll("li"), function (li) {
  return { li: li, head: li.firstElementChild };
 }).filter(function (row) {
  return row.head && row.li.getClientRects().length > 0;
 });
 out.rowCount = heads.length;

 var describe = function (row) {
  var head = row.head;
  var mark = head.children[0];
  var keySpan = head.children[1];
  var colonSpan = head.children[2];
  var valueSpan = head.children[3];
  var lines = linesOf(head);
  var r = rectOf(head);
  var found = {
   text: (head.textContent || "").replace(/\s+/g, " ").trim(),
   rect: r,
   lines: lines,
   wrapped: lines.length > 1,
   branch: !!row.li.querySelector("ul"),
   cursor: style(head, "cursor"),
   whiteSpace: style(head, "white-space"),
   wordBreak: style(head, "word-break"),
   indent: Math.round((r.left - out.tree.contentLeft) * 100) / 100,
   markText: (mark.textContent || ""),
   markRect: rectOf(mark),
   markGlyph: linesOf(mark),
   markFontSize: style(mark, "font-size"),
   keyLeft: keySpan ? Math.round(rectOf(keySpan).left * 100) / 100 : null,
   colonColour: colonSpan ? style(colonSpan, "color") : null,
   keyColour: keySpan ? style(keySpan, "color") : null,
   valueColour: valueSpan ? style(valueSpan, "color") : null,
   valueLines: valueSpan ? linesOf(valueSpan) : []
  };
  // The line boxes the row holds, read off its own box rather than off the glyph runs: a marker is
  // an inline-block whose rect is the whole line box while a word's rect is the glyph run inside it,
  // so the two cannot be compared with each other. The line box is what both sit in.
  found.padTop = parseFloat(style(head, "padding-top")) || 0;
  found.lineHeight = parseFloat(style(head, "line-height")) || 0;
  found.lineCount = found.lineHeight
   ? Math.round((r.height - found.padTop * 2) / found.lineHeight) : 1;
  found.lineTops = [];
  for (var n = 0; n < found.lineCount; n++) {
   found.lineTops.push(Math.round((r.top + found.padTop + n * found.lineHeight) * 100) / 100);
  }
  found.wrapped = found.lineCount > 1;
  if (found.wrapped) {
   // Where the second line of a wrapped row starts, against the three edges it could line up on.
   var second = lines[1];
   found.wrapTo = {
    left: second.left,
    atHeadEdge: Math.abs(second.left - r.left) <= 1,
    atKey: found.keyLeft !== null && Math.abs(second.left - found.keyLeft) <= 1,
    atSheetEdge: Math.abs(second.left - out.tree.contentLeft) <= 1,
    outdent: Math.round(((found.keyLeft === null ? r.left : found.keyLeft) - second.left) * 100) / 100,
    insideSheet: second.right <= out.panel.right + 0.5
   };
   found.wrapStep = found.lineHeight;
  }
  return found;
 };

 out.rows = {};
 [asked.longRow, asked.deepRow].forEach(function (want) {
  var row = heads.filter(function (h) {
   return (h.head.textContent || "").replace(/\s+/g, " ").trim() === want;
  })[0];
  out.rows[want] = row ? describe(row) : null;
  if (row) {
   // The next row down, so the step inside a wrapped row is read against the step to the row after
   // it: a wrapped line no further from its own first line than the next row is reads as two rows.
   var at = heads.indexOf(row);
   var next = heads[at + 1] || null;
   var mine = out.rows[want];
   if (next) {
    var theirRect = next.head.getBoundingClientRect();
    var theirPad = parseFloat(style(next.head, "padding-top")) || 0;
    var theirFirst = theirRect.top + theirPad;
    var myLast = mine.lineTops[mine.lineTops.length - 1];
    out.rows[want].nextStep = Math.round((theirFirst - myLast) * 100) / 100;
    out.rows[want].nextLeft = Math.round(theirRect.left * 100) / 100;
    out.rows[want].nextMark = (next.head.children[0].textContent || "");
    out.rows[want].nextKeyColour = next.head.children[1]
     ? style(next.head.children[1], "color") : null;
    out.rows[want].nextText = (next.head.textContent || "").replace(/\s+/g, " ").trim();
   }
  }
 });

 // Every visible row, for the indent step and for telling a branch line from a leaf line.
 out.shape = heads.map(function (row) {
  var r = rectOf(row.head);
  return { text: (row.head.textContent || "").replace(/\s+/g, " ").trim().slice(0, 48),
   indent: Math.round((r.left - out.tree.contentLeft) * 100) / 100,
   branch: !!row.li.querySelector("ul"),
   mark: (row.head.children[0].textContent || ""),
   markWidth: Math.round(rectOf(row.head.children[0]).width * 100) / 100,
   cursor: style(row.head, "cursor"),
   wrapped: Math.round((r.height - 2 * (parseFloat(style(row.head, "padding-top")) || 0))
    / (parseFloat(style(row.head, "line-height")) || 1)) > 1 };
 });

 // ---- colour ----
 // Read off the drawn spans rather than off the file, so what is checked is what is painted.
 var colourOf = function (test) {
  var span = null;
  Array.prototype.forEach.call(tree.querySelectorAll("li > div"), function (head) {
   if (span) { return; }
   if (test((head.textContent || "").replace(/\s+/g, " ").trim())) { span = head.children[3]; }
  });
  return span ? style(span, "color") : null;
 };
 out.colour = {
  face: style(panel, "background-color"),
  key: (function () {
   var head = tree.querySelector("li > div");
   return head && head.children[1] ? style(head.children[1], "color") : null;
  })(),
  punctuation: (function () {
   var head = tree.querySelector("li > div");
   return head && head.children[2] ? style(head.children[2], "color") : null;
  })(),
  string: colourOf(function (t) { return /^service: "/.test(t); }),
  number: colourOf(function (t) { return /^perPage: 25$/.test(t); }),
  boolean: colourOf(function (t) { return /^ok: true$/.test(t); }),
  null: colourOf(function (t) { return /^nextPage: null$/.test(t); }),
  branch: colourOf(function (t) { return /^[▸▾]?parts: \[3 items\]$/.test(t); }),
  mark: (function () {
   var head = tree.querySelector("li > div");
   return head && head.children[0] ? style(head.children[0], "color") : null;
  })()
 };

 return out;
}

// Where the tree and the page behind it stand. overscroll-behavior: contain is what should keep the
// second still while the first moves, and the reading is only worth taking while the page behind
// has something to scroll.
function readSheetScroll(asked) {
 var host = document.getElementById(asked.host);
 var root = host && host.shadowRoot ? host.shadowRoot : null;
 var panel = root ? root.firstElementChild : null;
 var tree = panel ? panel.children[1] : null;
 var doc = document.scrollingElement || document.documentElement;
 return { page: doc.scrollTop, pageHeight: doc.scrollHeight, pageSeen: doc.clientHeight,
  tree: tree ? tree.scrollTop : null,
  treeHeight: tree ? tree.scrollHeight : null, treeSeen: tree ? tree.clientHeight : null };
}

function readCardsPanel(asked) {
 // The tolerance readCoveredText, readFormPanel and readSeatedPanel all use, for its reason: a
 // pixel of overlap is a rounding edge rather than something a reader cannot reach.
 var TOUCHES = 1;

 function nameOf(el) {
  if (!el) { return "(nothing)"; }
  var at = el;
  while (at && at !== document.body && !at.id) { at = at.parentElement; }
  var named = at && at.id ? " in #" + at.id : "";
  return el.tagName.toLowerCase() + (el.id ? "#" + el.id : named);
 }
 function onScreen(r) {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight
   && r.right > 0 && r.left < window.innerWidth;
 }
 function rectOf(r) {
  return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top),
   bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) };
 }
 function hits(a, b) {
  var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return (w > TOUCHES && h > TOUCHES) ? { w: Math.round(w), h: Math.round(h) } : null;
 }
 function shown(el) {
  var s = getComputedStyle(el);
  return s.display !== "none" && s.visibility !== "hidden";
 }

 var host = document.getElementById(asked.host);
 var root = host && host.shadowRoot ? host.shadowRoot : null;

 function deepestAt(x, y) {
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) { return null; }
  var at = document.elementFromPoint(x, y);
  var guard = 0;
  while (at && at.shadowRoot && guard++ < 10) {
   var inner = at.shadowRoot.elementFromPoint(x, y);
   if (!inner || inner === at) { break; }
   at = inner;
  }
  return at;
 }
 // The page's own surface at a point, with this bookmarklet's layer stepped over. elementsFromPoint
 // names everything under the point from the front back, so the first entry that is not the host is
 // what the page paints there.
 function surfaceAt(x, y) {
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) { return null; }
  var stack = document.elementsFromPoint(x, y);
  for (var i = 0; i < stack.length; i++) {
   var at = stack[i];
   if (host && (at === host || host.contains(at))) { continue; }
   while (at) {
    var c = getComputedStyle(at).backgroundColor;
    var m = /^rgba?\(\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+(?:[\s,/]+([\d.]+))?/.exec(c || "");
    if (m && (m[1] === undefined || Number(m[1]) > 0.95)) { return c; }
    at = at.parentElement;
   }
  }
  return getComputedStyle(document.documentElement).backgroundColor;
 }

 var panel = root ? (asked.panel ? root.querySelector(asked.panel) : root.firstElementChild) : null;
 var out = { there: !!host, panel: null, glass: null, says: null, colour: null, label: null,
  lines: [], buttons: [], controls: [],
  viewport: { width: window.innerWidth, height: window.innerHeight },
  scrollY: Math.round(window.scrollY) };
 if (!panel) { return out; }

 var pr = panel.getBoundingClientRect();
 out.panel = rectOf(pr);
 out.says = panel.textContent.replace(/\s+/g, " ").trim();
 var ps = getComputedStyle(panel);
 out.colour = { color: ps.color, background: ps.backgroundColor, border: ps.borderTopColor,
  behind: { above: surfaceAt(Math.round((pr.left + pr.right) / 2), Math.round(pr.top) - 4),
   below: surfaceAt(Math.round((pr.left + pr.right) / 2), Math.round(pr.bottom) + 4),
   beside: surfaceAt(Math.round(pr.left) - 4, Math.round((pr.top + pr.bottom) / 2)) } };

 if (asked.glass) {
  var glass = root.querySelector(asked.glass);
  if (glass) {
   var gr = glass.getBoundingClientRect();
   out.glass = rectOf(gr);
   // A layer over the whole window, which is what makes every point in it the layer's answer.
   out.glass.whole = gr.left <= TOUCHES && gr.top <= TOUCHES
    && gr.right >= window.innerWidth - TOUCHES && gr.bottom >= window.innerHeight - TOUCHES;
  }
 }
 if (asked.label) {
  var label = root.querySelector(asked.label);
  if (label) {
   var ls = getComputedStyle(label);
   out.label = { color: ls.color, background: ls.backgroundColor, display: ls.display };
  }
 }

 Array.prototype.forEach.call(panel.children, function (kid) {
  if (!shown(kid)) { return; }
  var kr = kid.getBoundingClientRect();
  var ks = getComputedStyle(kid);
  var entry = rectOf(kr);
  entry.text = kid.textContent.replace(/\s+/g, " ").trim();
  entry.color = ks.color;
  entry.background = ks.backgroundColor;
  entry.inPanel = kr.left >= pr.left - TOUCHES && kr.top >= pr.top - TOUCHES
   && kr.right <= pr.right + TOUCHES && kr.bottom <= pr.bottom + TOUCHES;
  entry.inWindow = kr.left >= -TOUCHES && kr.top >= -TOUCHES
   && kr.right <= window.innerWidth + TOUCHES && kr.bottom <= window.innerHeight + TOUCHES;
  if (kid.tagName.toLowerCase() === "button") {
   var found = deepestAt(Math.round((kr.left + kr.right) / 2),
    Math.round((kr.top + kr.bottom) / 2));
   entry.at = nameOf(found);
   entry.atIsSelf = found === kid || (!!found && kid.contains(found));
   out.buttons.push(entry);
  } else {
   out.lines.push(entry);
  }
 });

 // One entry per rectangle a control paints, as readSeatedPanel reads them and for the same
 // reasons. Every control on screen is read here, not only the ones the panel covers: what a glass
 // does is answer for the whole window, and a reading taken only where a box overlaps would say
 // nothing about the points beside it.
 Array.prototype.forEach.call(document.querySelectorAll(asked.controls), function (el) {
  if (host && host.contains(el)) { return; }
  var rects = el.getClientRects();
  for (var i = 0; i < rects.length; i++) {
   if (!onScreen(rects[i])) { continue; }
   var x = Math.round((Math.max(rects[i].left, 0)
    + Math.min(rects[i].right, window.innerWidth)) / 2);
   var y = Math.round((Math.max(rects[i].top, 0)
    + Math.min(rects[i].bottom, window.innerHeight)) / 2);
   var found = deepestAt(x, y);
   var entry = rectOf(rects[i]);
   entry.where = nameOf(el) + (rects.length > 1 ? " line " + (i + 1) + " of " + rects.length : "");
   entry.text = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
   entry.centre = { x: x, y: y };
   entry.covered = hits(out.panel, entry);
   entry.at = nameOf(found);
   entry.atIsSelf = found === el || (!!found && el.contains(found));
   entry.atIsLayer = !!found && (found === host || host.contains(found)
    || (root && root.contains(found)));
   out.controls.push(entry);
  }
 });
 return out;
}

// The point a control paints at, for a click made with the mouse rather than through a locator. The
// glass refuses a locator's actionability check by design, so every click below is made at a point
// the same way realClicks makes its own.
function readCardsPoint(selector) {
 var el = document.querySelector(selector);
 if (!el) { return null; }
 var rects = el.getClientRects();
 for (var i = 0; i < rects.length; i++) {
  var r = rects[i];
  if (r.width <= 0 || r.height <= 0) { continue; }
  if (r.bottom <= 0 || r.top >= window.innerHeight) { continue; }
  return { x: Math.round((Math.max(r.left, 0) + Math.min(r.right, window.innerWidth)) / 2),
   y: Math.round((Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2) };
 }
 return null;
}

// A panel's own border box, and the centre of each button inside its shadow root. readSeatedPanel
// above reads the same geometry and hit-tests it; this one is read because a click needs a point
// rather than a rectangle, and because a button inside a shadow root has to be found through that
// root - document.elementFromPoint retargets every point inside a host to the host itself.
function readPanelBox(hostId) {
 var host = document.getElementById(hostId);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 if (!panel) { return null; }
 var r = panel.getBoundingClientRect();
 var out = { left: r.left, top: r.top, right: r.right, bottom: r.bottom,
  width: Math.round(r.width), height: Math.round(r.height), buttons: {},
  says: Array.prototype.map.call(panel.children, function (kid) {
   return (kid.textContent || "").replace(/\s+/g, " ").trim();
  }) };
 Array.prototype.forEach.call(panel.querySelectorAll("button"), function (b) {
  var br = b.getBoundingClientRect();
  out.buttons[(b.textContent || "").trim()] = {
   x: Math.round((br.left + br.right) / 2), y: Math.round((br.top + br.bottom) / 2),
   width: Math.round(br.width), height: Math.round(br.height)
  };
 });
 return out;
}

// One control of the page, at the centre of the first rectangle it paints on screen, clipped to
// the window. The same point readSeatedPanel hit-tests, for the same reasons: a control is read
// at a rectangle it paints rather than at its bounding box, and the centre of a control half off
// the screen is not a point anyone clicks.
function readControlBox(selector) {
 var el = document.querySelector(selector);
 if (!el) { return null; }
 var rects = el.getClientRects();
 for (var i = 0; i < rects.length; i++) {
  var r = rects[i];
  if (r.width <= 0 || r.height <= 0) { continue; }
  if (r.bottom <= 0 || r.top >= window.innerHeight) { continue; }
  if (r.right <= 0 || r.left >= window.innerWidth) { continue; }
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom,
   width: Math.round(r.width), height: Math.round(r.height),
   x: Math.round((Math.max(r.left, 0) + Math.min(r.right, window.innerWidth)) / 2),
   y: Math.round((Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2),
   text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
 }
 return null;
}

// Where the caret sits after a click, and whether it is inside a named element of the page or
// inside the panel itself. The caret is what separates a click the panel handed back from one it
// took: elementFromPoint answers the link either way, as the pass below says.
function readCaret(asked) {
 var sel = window.getSelection();
 var node = sel ? sel.anchorNode : null;
 var el = node ? (node.nodeType === 1 ? node : node.parentElement) : null;
 var host = document.getElementById(asked.host);
 var want = asked.inside ? document.querySelector(asked.inside) : null;
 return {
  where: location.pathname,
  caretIn: el ? el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") : "(nothing)",
  caretInControl: !!(el && want && (el === want || want.contains(el))),
  caretInPanel: !!(el && host && host.contains(el))
 };
}

// The first paragraph of the page's own prose with a glyph run on the screen, for the readings
// that type into the page rather than at a named control. The page is scrolled to its end by the
// time these run, so the first paragraph in the document is not always one a click can reach.
function readTypingSpot() {
 var found = null;
 Array.prototype.forEach.call(document.querySelectorAll("main p"), function (p) {
  if (found) { return; }
  var range = document.createRange();
  range.selectNodeContents(p);
  var runs = range.getClientRects();
  for (var i = 0; i < runs.length; i++) {
   var r = runs[i];
   if (r.width < 8 || r.height < 6) { continue; }
   if (r.bottom <= 0 || r.top >= window.innerHeight) { continue; }
   if (r.right <= 0 || r.left >= window.innerWidth) { continue; }
   found = { tag: p.tagName.toLowerCase(),
    x: Math.round((Math.max(r.left, 0) + Math.min(r.right, window.innerWidth)) / 2),
    y: Math.round((Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2) };
   return;
  }
 });
 return found;
}

// A media bookmarklet's readout, at the size a short is recorded at: where it sits, what it says,
// the cap its own file asks for and what that cap allows once the page's box-sizing has had its
// say, and every glyph run of its text against the note's own content edge.
//
// The cap is read twice over on purpose. border-box counts the padding and the border inside the
// cap, so a note capped at 340px paints 340px; content-box adds both to it, so the same note paints
// 360px on a page whose stylesheet leaves the default. footage.html sets border-box on everything,
// which is why a reading written as "at most 340" would pass here and fail the first practice page
// added without that sheet, for a note that is behaving - the same 330-reading-352 the seated
// panels of 12.13.2026 showed.
//
// The text is measured as glyph runs, as everything else in this file is, and against the note's
// content edge rather than its border edge: the padding is the note's own margin for its words, so
// a word that reaches into it is a word painting on the face the note was not written for.
function readShortNote(asked) {
 // The tolerance the readings above use, for its reason: a pixel is a rounding edge rather than
 // something a reader can see.
 var TOUCHES = 1;
 var note = document.getElementById(asked.id);
 var d = document.documentElement;
 var out = { found: false, scrollWidth: d.scrollWidth, clientWidth: d.clientWidth,
  viewport: { width: window.innerWidth, height: window.innerHeight } };
 if (!note) { return out; }

 var s = getComputedStyle(note);
 var r = note.getBoundingClientRect();
 var padRight = parseFloat(s.paddingRight) + parseFloat(s.borderRightWidth);
 var padX = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)
  + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth);
 var cap = s.maxWidth === "none" ? null : parseFloat(s.maxWidth);
 function to2(n) { return Math.round(n * 100) / 100; }

 out.found = true;
 out.position = s.position;
 out.boxSizing = s.boxSizing;
 out.says = (note.textContent || "").replace(/\s+/g, " ").trim();
 out.box = { left: to2(r.left), top: to2(r.top), right: to2(r.right), bottom: to2(r.bottom),
  width: to2(r.width), height: to2(r.height) };
 out.fromTop = to2(r.top);
 out.fromRight = to2(window.innerWidth - r.right);
 // The two edges footage.html's six never seat themselves from, which three of the six elsewhere
 // do, and the fourth is a dialog inset to all four at once.
 out.fromBottom = to2(window.innerHeight - r.bottom);
 out.fromLeft = to2(r.left);
 // A readout holding more than it shows. The gallery's tiles stand taller than a 648px frame, and
 // the browser a short is recorded in paints no bar anywhere to say so, so nothing on screen does.
 out.scrollsDown = note.scrollHeight > note.clientHeight + TOUCHES;
 out.heldHeight = note.scrollHeight;
 out.inWindow = r.left >= -TOUCHES && r.top >= -TOUCHES
  && r.right <= window.innerWidth + TOUCHES && r.bottom <= window.innerHeight + TOUCHES;
 out.cap = cap === null || !isFinite(cap) ? null : to2(cap);
 out.padX = to2(padX);
 out.allowed = out.cap === null ? null
  : to2(out.cap + (s.boxSizing === "content-box" ? padX : 0));
 out.contentRight = to2(r.right - padRight);

 out.runs = [];
 var walker = document.createTreeWalker(note, NodeFilter.SHOW_TEXT, null);
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var range = document.createRange();
  range.selectNodeContents(node);
  var runs = range.getClientRects();
  for (var i = 0; i < runs.length; i++) {
   if (!(runs[i].width > 0 && runs[i].height > 0)) { continue; }
   out.runs.push({ text: node.nodeValue.trim().slice(0, 40), left: to2(runs[i].left),
    right: to2(runs[i].right), top: to2(runs[i].top), bottom: to2(runs[i].bottom) });
  }
 }
 return out;
}

// The element bounds pick, which is a second pair of added elements rather than one readout: a hint
// fixed in the top left and a label naming the hovered element's size. The label's glyph runs are
// read the way readShortNote reads a note's, because the hint is appended after the label and paints
// over whatever of it is underneath, and a figure half painted over is a figure a viewer of a short
// reads wrong rather than one they know is missing.
function readPickLabel(host) {
 function to2(n) { return Math.round(n * 100) / 100; }
 function boxOf(el) {
  var r = el.getBoundingClientRect();
  return { left: to2(r.left), top: to2(r.top), right: to2(r.right), bottom: to2(r.bottom),
   width: to2(r.width), height: to2(r.height) };
 }
 var hint = document.querySelector(host + " [data-role='hint']");
 var label = document.querySelector(host + " [data-role='label']");
 if (!hint || !label) { return { found: false, hint: !!hint, label: !!label }; }
 var h = boxOf(hint);
 var runs = [];
 var walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT, null);
 var node = null;
 while ((node = walker.nextNode())) {
  if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
  var range = document.createRange();
  range.selectNodeContents(node);
  var list = range.getClientRects();
  for (var i = 0; i < list.length; i++) {
   if (!(list[i].width > 0 && list[i].height > 0)) { continue; }
   runs.push({ text: node.nodeValue.trim(), left: to2(list[i].left), right: to2(list[i].right),
    top: to2(list[i].top), bottom: to2(list[i].bottom),
    underHint: list[i].left < h.right && list[i].right > h.left
     && list[i].top < h.bottom && list[i].bottom > h.top });
  }
 }
 var l = boxOf(label);
 return { found: true, hint: h, label: l, runs: runs,
  says: (label.textContent || "").replace(/\s+/g, " ").trim(),
  boxesOverlap: l.left < h.right && l.right > h.left && l.top < h.bottom && l.bottom > h.top,
  viewport: { width: window.innerWidth, height: window.innerHeight } };
}

// One hovered element and the label drawn for it, boxed together. readPickLabel above reads the
// label's glyphs against the hint, which is the one element whose seat moves; this reads where the
// label sits beside the element it is naming, which is the seat every other element keeps - 24px
// above the element - and which nothing in this file held until 12.18.2026.
function readPickSeat(args) {
 function to2(n) { return Math.round(n * 100) / 100; }
 function boxOf(el) {
  var r = el.getBoundingClientRect();
  return { left: to2(r.left), top: to2(r.top), right: to2(r.right), bottom: to2(r.bottom),
   width: to2(r.width), height: to2(r.height) };
 }
 var label = document.querySelector(args.host + " [data-role='label']");
 var el = document.querySelector(args.at);
 if (!label || !el) {
  return { at: args.at, found: false, label: !!label, element: !!el };
 }
 return { at: args.at, found: true, label: boxOf(label), element: boxOf(el),
  says: (label.textContent || "").replace(/\s+/g, " ").trim(),
  viewport: { width: window.innerWidth, height: window.innerHeight } };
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

// ---- the pass that runs the two form bookmarklets ----

// The fourth and last pass, kept to one launch of its own for the reason the other three are. The
// offsets each panel is read at come from the form's own place on the page rather than from round
// numbers: the top of the document and the end of it both leave the window holding one field, and
// the band where the form's fields fill the window top to bottom is the one the four-corner choice
// was written for. The draft panel is read again after each of its three controls, because each
// writes a line of a different length and so makes the panel a different height, and a corner it
// was clear in at one height is not one at another.
async function formPanelStops(page) {
 return await page.evaluate(function () {
  var box = document.getElementById("survey").getBoundingClientRect();
  var top = Math.round(box.top + window.scrollY);
  var range = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return [
   { when: "the form's first fields at the top of the window", y: top - 40 },
   { when: "the form filling the window", y: top + Math.round(box.height / 3) },
   { when: "the form's last fields at the top of the window",
     y: top + box.height - window.innerHeight + 120 },
   { when: "scrolled to the end of the page", y: range }
  ].map(function (one) {
   return { when: one.when, y: Math.max(0, Math.min(range, Math.round(one.y))) };
  });
 });
}

async function formPanels() {
 var browser = await playwright.chromium.launch();
 var out = { draft: [], paste: [], schemes: [] };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var at = FORM_PAGE + " @" + viewport.width + "px";

   var ctx = await browser.newContext({ viewport: viewport });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/" + FORM_PAGE, { waitUntil: "load" });
   await page.evaluate(pasteable(FORM_PANELS.draft.file));
   await page.waitForTimeout(150);
   var rounds = [{ when: "the first run", seen: await page.evaluate(readFormPanel,
    FORM_PANELS.draft.host) }];

   // The keys are for a page whose focus is nowhere in a field, which is where a page that has
   // just been clicked on a bookmark leaves it.
   await page.keyboard.press("s");
   await page.waitForTimeout(150);
   rounds.push({ when: "after the S the panel's own words name",
    seen: await page.evaluate(readFormPanel, FORM_PANELS.draft.host) });

   var pressed = [["Restore", "after Restore"], ["Forget", "after Forget"]];
   for (var b = 0; b < pressed.length; b++) {
    await page.locator("#" + FORM_PANELS.draft.host + " button")
     .filter({ hasText: pressed[b][0] }).click();
    await page.waitForTimeout(150);
    rounds.push({ when: pressed[b][1],
     seen: await page.evaluate(readFormPanel, FORM_PANELS.draft.host) });
   }

   var stops = await formPanelStops(page);
   for (var d = 0; d < stops.length; d++) {
    await page.evaluate(function (y) { window.scrollTo(0, y); }, stops[d].y);
    await page.waitForTimeout(200);
    rounds.push({ when: stops[d].when + ", at " + stops[d].y,
     seen: await page.evaluate(readFormPanel, FORM_PANELS.draft.host) });
   }
   out.draft.push({ at: at, rounds: rounds });
   await ctx.close();

   var pasteCtx = await browser.newContext({ viewport: viewport });
   var pastePage = await pasteCtx.newPage();
   await serveFixtures(pastePage);
   await pastePage.goto(origin + "/" + FORM_PAGE, { waitUntil: "load" });
   await pastePage.evaluate(pasteable(FORM_PANELS.paste.file));
   await pastePage.waitForTimeout(150);
   var pasteRounds = [{ when: "the first run",
    seen: await pastePage.evaluate(readFormPanel, FORM_PANELS.paste.host) }];

   // The status line is empty until the bookmarklet has let something through, and the panel is a
   // line taller once it is not, so the right click the entry in test-bm.json makes is made here
   // too and the panel read again after it.
   await pastePage.locator("#locked_note_field").scrollIntoViewIfNeeded();
   await pastePage.locator("#locked_note_field").click({ button: "right" });
   await pastePage.waitForTimeout(200);
   pasteRounds.push({ when: "after the right click it let through",
    seen: await pastePage.evaluate(readFormPanel, FORM_PANELS.paste.host) });

   var pasteStops = await formPanelStops(pastePage);
   for (var q = 0; q < pasteStops.length; q++) {
    await pastePage.evaluate(function (y) { window.scrollTo(0, y); }, pasteStops[q].y);
    await pastePage.waitForTimeout(200);
    pasteRounds.push({ when: pasteStops[q].when + ", at " + pasteStops[q].y,
     seen: await pastePage.evaluate(readFormPanel, FORM_PANELS.paste.host) });
   }
   out.paste.push({ at: at, rounds: pasteRounds });
   await pasteCtx.close();
  }

  // Both panels in both schemes, at the desktop width: the colours are the answer here and they
  // are the same at every width, so the widths above are not walked again for them.
  for (var c = 0; c < PANEL_SCHEMES.length; c++) {
   var schemeCtx = await browser.newContext({ viewport: VIEWPORTS[0],
    colorScheme: PANEL_SCHEMES[c] });
   var schemePage = await schemeCtx.newPage();
   await serveFixtures(schemePage);
   await schemePage.goto(origin + "/" + FORM_PAGE, { waitUntil: "load" });
   await schemePage.evaluate(pasteable(FORM_PANELS.draft.file));
   await schemePage.waitForTimeout(150);
   var draftSeen = await schemePage.evaluate(readFormPanel, FORM_PANELS.draft.host);
   // Off again before the next one goes on, so each panel is read in the corner it chose rather
   // than in the corner it chose around the other one.
   await schemePage.keyboard.press("Escape");
   await schemePage.waitForTimeout(150);
   await schemePage.evaluate(pasteable(FORM_PANELS.paste.file));
   await schemePage.waitForTimeout(150);
   out.schemes.push({ scheme: PANEL_SCHEMES[c], draft: draftSeen,
    paste: await schemePage.evaluate(readFormPanel, FORM_PANELS.paste.host) });
   await schemeCtx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the practice form's pair of fields either side of its breakpoint ----

// One context per width rather than a resize of a live page: a media query is answered at layout,
// and a page resized after load is a second question nothing here is asking. The computed
// grid-template-columns is read as used pixels rather than as the 1fr the stylesheet asks for, so
// what is counted is the tracks, and where the two cells paint is read beside it - a rule that
// stopped applying and a grid that laid its cells out some other way are not the same answer.
async function fieldRow() {
 var browser = await playwright.chromium.launch();
 var out = { rows: [] };
 try {
  for (var i = 0; i < FIELD_ROW_WIDTHS.length; i++) {
   var want = FIELD_ROW_WIDTHS[i];
   var ctx = await browser.newContext({ viewport: { width: want.width, height: want.height } });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/" + FORM_PAGE, { waitUntil: "load" });
   out.rows.push({ at: FORM_PAGE + " @" + want.width + "px", width: want.width,
    cells: want.cells,
    seen: await page.evaluate(function (selector) {
     var el = document.querySelector(selector);
     if (!el) { return null; }
     var now = window.getComputedStyle(el);
     var columns = (now.gridTemplateColumns || "").trim();
     // What each label and value measures in its own font, beside the room its cell gives it. A
     // scrollWidth past a clientWidth says a value is clipped now; the room left over is what
     // answers whether two cells of 240px are too narrow after all, which is the reading the
     // column count above cannot take.
     var ruler = document.createElement("canvas").getContext("2d");
     function readText(kid) {
      if (!kid) { return null; }
      var css = window.getComputedStyle(kid);
      var text = (kid.value || kid.textContent || "").trim();
      ruler.font = css.fontStyle + " " + css.fontWeight + " " + css.fontSize + " "
       + css.fontFamily;
      return { text: text, needs: Math.ceil(ruler.measureText(text).width),
       room: kid.clientWidth, scrollWidth: kid.scrollWidth,
       height: Math.round(kid.getBoundingClientRect().height),
       line: Math.round(parseFloat(css.lineHeight) || parseFloat(css.fontSize) * 1.2) };
     }
     return { columns: columns,
      tracks: columns ? columns.split(/\s+/).filter(Boolean).length : 0,
      width: Math.round(el.getBoundingClientRect().width),
      kids: Array.prototype.map.call(el.children, function (kid) {
       var r = kid.getBoundingClientRect();
       return { top: Math.round(r.top), left: Math.round(r.left),
        width: Math.round(r.width), label: readText(kid.querySelector("label")),
        field: readText(kid.querySelector("input")) };
      }) };
    }, FIELD_ROW) });
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that runs the two seated panels ----

// The fifth pass, one launch of its own for the reason the other four are. Each panel is read
// twice at each width: at rest, and at the end of the page. The second stop is what makes the
// reading mean anything - both panels seat themselves in a bottom corner, and both pages keep
// their one footer link at the end of the document, so a reading taken at the top of the page
// never has the panel and the link on the screen together.
async function seatedPanels() {
 var browser = await playwright.chromium.launch();
 var out = { panels: [] };
 try {
  for (var p = 0; p < SEATED_PANELS.length; p++) {
   var one = SEATED_PANELS[p];
   for (var v = 0; v < VIEWPORTS.length; v++) {
    var viewport = VIEWPORTS[v];
    var asked = { host: one.host, controls: SEATED_CONTROLS };
    var ctx = await browser.newContext({ viewport: viewport });
    var page = await ctx.newPage();
    await serveFixtures(page);
    await page.goto(origin + "/" + one.page + (one.query || ""), { waitUntil: "load" });
    await page.evaluate(pasteable(one.file));
    await page.waitForTimeout(200);
    var rounds = [{ when: "at rest", seen: await page.evaluate(readSeatedPanel, asked) }];
    // sticky.html serves itself with the scroll locked, and the sweep is what gives it back, so
    // this is a scripted scroll of a page that is free by the time it is asked to move.
    await page.evaluate(function () {
     window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(200);
    rounds.push({ when: "scrolled to the end of the page",
     seen: await page.evaluate(readSeatedPanel, asked) });
    // And the stop a row asks for, for a panel whose own read leaves no control where the two
    // stops above look. What the scroll found is carried with the reading, so a stop that
    // brought nothing says what it could not find rather than reading as a stop nobody took.
    var brought = null;
    if (one.bring) {
     brought = await page.evaluate(scrollControlUnderPanel,
      { host: one.host, bring: one.bring });
     await page.waitForTimeout(200);
     rounds.push({ when: "scrolled until a " + one.bring + " sits in the panel's band",
      brought: brought, seen: await page.evaluate(readSeatedPanel, asked) });
    }
    out.panels.push({ at: one.page + " @" + viewport.width + "px", which: one.file,
     buttons: one.buttons, bring: one.bring || null, brought: brought, rounds: rounds });
    await ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that presses the reader view's own three buttons ----

// The readings above say the reader view's buttons answer at their own centres. None of them says
// what answering does: the behavioural reading of a panel's own controls exists for sticky.html's
// three and for the design mode badge's one, and the reader view was seated beside them on
// 12.20.2026 with its three read for geometry alone. So a Wider that stopped stepping, an Undo
// that left the page as the read made it, or a Done that took the column away with the panel would
// pass everything above.
//
// Each press is made on a page of its own, because the three do not commute - Undo after Wider
// takes back the step rather than the read - and the page's own values are read before the
// bookmarklet runs, so "puts the page back" is read against what the page actually held rather
// than against a figure written here. The column is found by the inline line-height the read
// writes, rather than by assuming which element this page's article is.
var READER_FILE = "dom_Clutter_ReaderView.js";
var READER_COLUMN = { maxWidth: "680px", fontSize: "18px", padding: "24px 20px 24px 20px" };
var READER_WIDER = "760px";

function readReadColumn(hostId) {
 var column = null;
 Array.prototype.forEach.call(document.querySelectorAll("body *"), function (el) {
  if (!column && el.style.getPropertyValue("line-height") === "1.65"
   && el.style.getPropertyValue("max-width")) { column = el; }
 });
 var now = window.getComputedStyle(column || document.querySelector("main") || document.body);
 return { is: column ? column.tagName.toLowerCase() : null,
  maxWidth: now.maxWidth, fontSize: now.fontSize,
  padding: now.paddingTop + " " + now.paddingRight + " " + now.paddingBottom + " "
   + now.paddingLeft,
  hidden: Array.prototype.filter.call(document.querySelectorAll("body *"), function (el) {
   return el.style.getPropertyValue("display") === "none";
  }).length,
  hosts: Array.prototype.filter.call(document.querySelectorAll("[id]"), function (el) {
   return el.id === hostId;
  }).length };
}

async function readerButtons() {
 var browser = await playwright.chromium.launch();
 var row = SEATED_PANELS.filter(function (one) { return one.file === READER_FILE; })[0];
 var out = { presses: [], buttons: row ? row.buttons : [] };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   for (var b = 0; b < out.buttons.length; b++) {
    var label = out.buttons[b];
    var ctx = await browser.newContext({ viewport: VIEWPORTS[v] });
    var page = await ctx.newPage();
    await serveFixtures(page);
    await page.goto(origin + "/" + row.page, { waitUntil: "load" });
    var itself = await page.evaluate(readReadColumn, row.host);
    await page.evaluate(pasteable(row.file));
    await page.waitForTimeout(150);
    var before = await page.evaluate(readReadColumn, row.host);
    var seat = await page.evaluate(readPanelBox, row.host);
    var at = seat ? seat.buttons[label] : null;
    if (at) {
     await page.mouse.click(at.x, at.y);
     await page.waitForTimeout(200);
    }
    var seated = await page.evaluate(readPanelBox, row.host);
    out.presses.push({ at: row.page + " @" + VIEWPORTS[v].width + "px", which: label,
     where: at || null, itself: itself, before: before,
     after: await page.evaluate(readReadColumn, row.host),
     says: seated ? seated.says : null });
    await ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the QR panel's drawn surface ----

// The one reading a SEATED_PANELS row cannot take: what the QR panel paints inside itself. A row
// reads the panel's children as boxes, and the canvas is a box with no words in it, so a code drawn
// past the panel's content edge, drawn outside the window, or left over from the address before
// this one all read as a panel with a canvas in it.
//
// Three things are read, at each of the five addresses below and at each of the three widths. Where
// a code is drawn: the canvas inside the panel's own content box and inside the window, its quiet
// zone white on all four sides, and its three corner squares as the spec draws them - a camera
// finds a code by those three and reads its size off the light border around them, so a canvas cut
// at the right edge is a code a phone will not see rather than a code that looks slightly wrong.
// Where no code is drawn: nothing painted and the sentence standing alone, which is the half of the
// 12.31.2026 finding that Draw again on a new address used to fail - the canvas kept the code of
// the address before it under a sentence saying there was none.
//
// The addresses are byte lengths rather than queries written out, because what they select is the
// version, and the version is what the cap is answerable to. The panel's content cap is 330px and a
// module has to be two whole pixels to be read off a screen, so 165 modules of span is what 330px
// holds: version 35 with its eight quiet modules, drawn at exactly the cap. Version 36 is the first
// the cap refuses, version 40 the largest any version holds - the one the review measured at 370px,
// 40px past the panel's content edge and 17px outside the window at every width - and 2332 bytes
// the first length no version holds at all. Each round asserts the length its address actually
// reached, and the two that draw assert the version the panel reports for it; the three that do not
// draw report no version at all, which is the point of them, and are pinned by the drawn round
// below them instead - the version a length needs never falls as the length grows, so a length
// above the one that reports 35 needs 36 or more.
var QR_FILE = "window_URI_ShowQrCode.js";
var QR_PAGE = "article.html";
var QR_HOST = "uriShowQrCode--__-unlikely_-_name-__--uriShowQrCode";
var QR_CAP = 330;
var QR_QUIET = 4;
var QR_LEAST = 2;
var QR_TOO_LONG = "This address is too long for a QR code";
// The whole address a round is opened at is what the code carries, so the padding is the target
// length less the address the page is served at with an empty query on it.
var QR_BASE = (origin + "/" + QR_PAGE + "?q=").length;
var QR_ROUNDS = [
 { what: "the address the page is served at", bytes: 0, version: 3, draws: true },
 { what: "the longest address the cap draws", bytes: 1800, version: 35, draws: true },
 { what: "the first address the cap refuses", bytes: 1810, version: 36, draws: false },
 { what: "the shortest address the largest version holds", bytes: 2214, version: 40, draws: false },
 { what: "an address no version holds", bytes: 2332, version: 0, draws: false }
];

// Read inside the page: the panel, the canvas, and the code on it. The code is read in module
// coordinates worked out from the version the panel reports rather than from a figure written here,
// so a canvas drawn at another scale is read at that scale and judged on what it paints.
function readDrawnCode(asked) {
 var host = document.getElementById(asked.host);
 var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
 var canvas = panel ? panel.querySelector("canvas") : null;
 var out = { panel: null, canvas: null, says: [], version: null, modules: null,
  viewport: { width: window.innerWidth, height: window.innerHeight } };
 if (!panel || !canvas) { return out; }
 var pr = panel.getBoundingClientRect();
 var ps = getComputedStyle(panel);
 var cr = canvas.getBoundingClientRect();
 out.panel = { left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom,
  contentLeft: pr.left + parseFloat(ps.borderLeftWidth) + parseFloat(ps.paddingLeft),
  contentRight: pr.right - parseFloat(ps.borderRightWidth) - parseFloat(ps.paddingRight) };
 out.canvas = { left: cr.left, right: cr.right, top: cr.top, bottom: cr.bottom,
  width: Math.round(cr.width), height: Math.round(cr.height), pixels: canvas.width };
 out.says = Array.prototype.map.call(panel.children, function (kid) {
  return kid.textContent.replace(/\s+/g, " ").trim();
 }).filter(Boolean);
 var said = out.says.join(" ").match(/Version (\d+), (\d+) /);
 out.version = said ? Number(said[1]) : 0;
 out.modules = said ? Number(said[2]) : 0;
 if (!said || !canvas.width) { return out; }
 var span = out.modules + asked.quiet * 2;
 var scale = canvas.width / span;
 out.scale = scale;
 var ctx = canvas.getContext("2d");
 if (!ctx) { return out; }
 var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
 function darkAt(x, y) {
  return data[(y * canvas.width + x) * 4] < 128;
 }
 // A module's own middle pixel, so a scale that is not a whole number is still read on the module
 // rather than on the seam between two of them.
 function dark(mx, my) {
  return darkAt(Math.floor((mx + asked.quiet) * scale + scale / 2),
   Math.floor((my + asked.quiet) * scale + scale / 2));
 }
 // The quiet zone, every pixel of all four bands rather than a sample: it is the border a camera
 // reads the code's size off, and a strip cut from one edge is the whole of what a cut canvas
 // loses.
 var band = Math.round(asked.quiet * scale);
 var dirty = 0;
 for (var y = 0; y < canvas.width; y++) {
  for (var x = 0; x < canvas.width; x++) {
   var inBand = x < band || y < band || x >= canvas.width - band || y >= canvas.width - band;
   if (inBand && darkAt(x, y)) { dirty++; }
  }
 }
 out.quiet = { band: band, dark: dirty };
 // The three corner squares, as the spec draws them: a 7 by 7 with a dark ring, a light ring and a
 // dark 3 by 3 middle. The fourth corner carries none, which is how a camera tells a code's
 // orientation, so three is the figure and not four.
 var face = [[1,1,1,1,1,1,1],[1,0,0,0,0,0,1],[1,0,1,1,1,0,1],[1,0,1,1,1,0,1],[1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1],[1,1,1,1,1,1,1]];
 out.corners = [{ what: "top left", x: 0, y: 0 },
  { what: "top right", x: out.modules - 7, y: 0 },
  { what: "bottom left", x: 0, y: out.modules - 7 }].map(function (one) {
   var wrong = 0;
   for (var dy = 0; dy < 7; dy++) {
    for (var dx = 0; dx < 7; dx++) {
     if (dark(one.x + dx, one.y + dy) !== (face[dy][dx] === 1)) { wrong++; }
    }
   }
   return { what: one.what, wrong: wrong };
  });
 return out;
}

async function drawnCode() {
 var browser = await playwright.chromium.launch();
 var out = { reads: [] };
 try {
  for (var r = 0; r < QR_ROUNDS.length; r++) {
   var round = QR_ROUNDS[r];
   var query = round.bytes ? "?q=" + new Array(round.bytes - QR_BASE + 1).join("a") : "";
   for (var v = 0; v < VIEWPORTS.length; v++) {
    var ctx = await browser.newContext({ viewport: VIEWPORTS[v] });
    var page = await ctx.newPage();
    await serveFixtures(page);
    await page.goto(origin + "/" + QR_PAGE + query, { waitUntil: "load" });
    await page.evaluate(pasteable(QR_FILE));
    await page.waitForTimeout(300);
    out.reads.push({ at: round.what + " @" + VIEWPORTS[v].width + "px", round: round,
     href: await page.evaluate(function () { return String(location.href).length; }),
     seen: await page.evaluate(readDrawnCode, { host: QR_HOST, quiet: QR_QUIET }) });
    await ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the find and replace panel ----

// The panel at the three widths on both of its pages in both schemes, then the five things only an
// interaction reads: the four buttons, the two option labels, a word typed into the Find box, the
// Escape that closes the panel from inside that box, and the longest sentence the status line can
// read, which is the one the cap is answerable to.
//
// Each press is made on a page of its own, because the four buttons do not commute - Undo after
// Replace all takes back the replace rather than reading its own refusal - and each press is a
// mouse click at a point rather than a locator click, because the panel is in a shadow root and the
// clicks are the reading.
//
// The pair of clicks at the end is the behavioural half of pointer-events: none. The hit test says
// the box gives its points back; the pair says a reader's click on the page actually lands. The
// same point is clicked on the page as it is served and again with the panel up, so the second
// reading has the first to be answerable to.
async function findPanel() {
 var browser = await playwright.chromium.launch();
 var out = { reads: [], presses: [], ticks: [], typed: [], long: [], through: [] };
 try {
  for (var p = 0; p < FIND_PAGES.length; p++) {
   for (var v = 0; v < VIEWPORTS.length; v++) {
    for (var c = 0; c < PANEL_SCHEMES.length; c++) {
     var ctx = await browser.newContext({ viewport: VIEWPORTS[v],
      colorScheme: PANEL_SCHEMES[c] });
     var page = await ctx.newPage();
     await serveFixtures(page);
     await page.goto(origin + "/" + FIND_PAGES[p], { waitUntil: "load" });
     await page.evaluate(pasteable(FIND_FILE));
     await page.waitForTimeout(200);
     var asking = { host: FIND_HOST, controls: SEATED_CONTROLS };
     var rounds = [{ when: "at rest", seen: await page.evaluate(readFindPanel, asking) }];
     await page.evaluate(function () {
      window.scrollTo(0, document.documentElement.scrollHeight);
     });
     await page.waitForTimeout(200);
     rounds.push({ when: "scrolled to the end of the page",
      seen: await page.evaluate(readFindPanel, asking) });
     out.reads.push({ at: FIND_PAGES[p] + " @" + VIEWPORTS[v].width + "px, " + PANEL_SCHEMES[c],
      page: FIND_PAGES[p], width: VIEWPORTS[v].width, scheme: PANEL_SCHEMES[c], rounds: rounds });
     await ctx.close();
    }
   }
  }

  for (var b = 0; b < FIND_BUTTONS.length; b++) {
   var bctx = await browser.newContext({ viewport: VIEWPORTS[0] });
   var bp = await bctx.newPage();
   await serveFixtures(bp);
   await bp.goto(origin + "/article.html", { waitUntil: "load" });
   await bp.evaluate(pasteable(FIND_FILE));
   await bp.waitForTimeout(150);
   // Typed rather than filled, so what each button is given is what a reader would have given it.
   var findBox = await bp.evaluate(findFindControl, { host: FIND_HOST, placeholder: FIND_FIELDS[0] });
   await bp.mouse.click(findBox.x, findBox.y);
   await bp.keyboard.type(FIND_WORD);
   var intoBox = await bp.evaluate(findFindControl, { host: FIND_HOST, placeholder: FIND_FIELDS[1] });
   await bp.mouse.click(intoBox.x, intoBox.y);
   await bp.keyboard.type(FIND_INTO);
   // Undo has nothing of its own to put back until a replace has been made.
   if (FIND_BUTTONS[b] === "Undo") {
    var first = await bp.evaluate(findFindControl, { host: FIND_HOST, button: "Replace all" });
    await bp.mouse.click(first.x, first.y);
    await bp.waitForTimeout(150);
   }
   var wasH1 = await bp.evaluate(function () {
    var h = document.querySelector("h1");
    return h ? h.textContent.trim() : null;
   });
   var wasSays = await bp.evaluate(readFindSays, { host: FIND_HOST });
   var spot = await bp.evaluate(findFindControl, { host: FIND_HOST, button: FIND_BUTTONS[b] });
   if (spot) { await bp.mouse.click(spot.x, spot.y); }
   await bp.waitForTimeout(200);
   out.presses.push({ which: FIND_BUTTONS[b], spot: spot, beforeH1: wasH1, before: wasSays,
    afterH1: await bp.evaluate(function () {
     var h = document.querySelector("h1");
     return h ? h.textContent.trim() : null;
    }),
    after: await bp.evaluate(readFindSays, { host: FIND_HOST }) });
   await bctx.close();
  }

  for (var o = 0; o < FIND_OPTIONS.length; o++) {
   var octx = await browser.newContext({ viewport: VIEWPORTS[0] });
   var op = await octx.newPage();
   await serveFixtures(op);
   await op.goto(origin + "/article.html", { waitUntil: "load" });
   await op.evaluate(pasteable(FIND_FILE));
   await op.waitForTimeout(150);
   var before = await op.evaluate(readFindSays, { host: FIND_HOST });
   var label = await op.evaluate(findFindControl, { host: FIND_HOST, label: FIND_OPTIONS[o] });
   if (label) { await op.mouse.click(label.x, label.y); }
   await op.waitForTimeout(150);
   var once = await op.evaluate(readFindSays, { host: FIND_HOST });
   // A second click, so a label that turns its box on is told from one that toggles it.
   if (label) { await op.mouse.click(label.x, label.y); }
   await op.waitForTimeout(150);
   out.ticks.push({ which: FIND_OPTIONS[o], spot: label, before: before.ticks,
    once: once.ticks, twice: (await op.evaluate(readFindSays, { host: FIND_HOST })).ticks });
   await octx.close();
  }

  // Typing, on the one page that has fields of its own for the panel to leave alone.
  for (var t = 0; t < VIEWPORTS.length; t++) {
   var tctx = await browser.newContext({ viewport: VIEWPORTS[t] });
   var tp = await tctx.newPage();
   await serveFixtures(tp);
   await tp.goto(origin + "/form.html", { waitUntil: "load" });
   await tp.evaluate(pasteable(FIND_FILE));
   await tp.waitForTimeout(150);
   var opened = await tp.evaluate(readFindSays, { host: FIND_HOST });
   var into = await tp.evaluate(findFindControl, { host: FIND_HOST, placeholder: FIND_FIELDS[0] });
   if (into) { await tp.mouse.click(into.x, into.y); }
   await tp.keyboard.type(FIND_TYPED);
   await tp.waitForTimeout(100);
   var landed = await tp.evaluate(readFindSays, { host: FIND_HOST });
   var kept = await tp.evaluate(function () {
    var name = document.querySelector("#name");
    var comment = document.querySelector("#comment");
    return { name: name ? name.value : null, comment: comment ? comment.value : null };
   });
   // Escape with the caret in the panel's own field, which is where the instruction line promises
   // it works from.
   await tp.keyboard.press("Escape");
   await tp.waitForTimeout(200);
   out.typed.push({ at: "form.html @" + VIEWPORTS[t].width + "px", width: VIEWPORTS[t].width,
    spot: into, focusOnRun: opened.focus, focusAfterClick: landed.focus, fields: landed.fields,
    kept: kept, afterEscape: await tp.evaluate(readFindSays, { host: FIND_HOST }) });
   await tctx.close();
  }

  // The longest sentence, which needs the regular expression box on: with it off the find text is
  // taken literally, so x* is the two characters rather than a pattern matching the empty string.
  for (var l = 0; l < VIEWPORTS.length; l++) {
   var lctx = await browser.newContext({ viewport: VIEWPORTS[l] });
   var lp = await lctx.newPage();
   await serveFixtures(lp);
   await lp.goto(origin + "/article.html", { waitUntil: "load" });
   await lp.evaluate(pasteable(FIND_FILE));
   await lp.waitForTimeout(150);
   var quiet = await lp.evaluate(readFindPanel, { host: FIND_HOST });
   var re = await lp.evaluate(findFindControl, { host: FIND_HOST, label: FIND_OPTIONS[0] });
   if (re) { await lp.mouse.click(re.x, re.y); }
   var where = await lp.evaluate(findFindControl, { host: FIND_HOST, placeholder: FIND_FIELDS[0] });
   if (where) { await lp.mouse.click(where.x, where.y); }
   await lp.keyboard.type("x*");
   var count = await lp.evaluate(findFindControl, { host: FIND_HOST, button: FIND_BUTTONS[0] });
   if (count) { await lp.mouse.click(count.x, count.y); }
   await lp.waitForTimeout(200);
   out.long.push({ at: "article.html @" + VIEWPORTS[l].width + "px", width: VIEWPORTS[l].width,
    quiet: quiet, seen: await lp.evaluate(readFindPanel, { host: FIND_HOST }),
    says: await lp.evaluate(readFindSays, { host: FIND_HOST }) });
   await lctx.close();
  }

  // And the pair of clicks, at the one width the footer link's own centre is under the panel.
  for (var g = 0; g < FIND_PAGES.length; g++) {
   var spotFound = null;
   var went = {};
   for (var run = 0; run < 2; run++) {
    var gctx = await browser.newContext({ viewport: { width: FIND_CLICK_WIDTH, height: 720 } });
    var gp = await gctx.newPage();
    await serveFixtures(gp);
    await gp.goto(origin + "/" + FIND_PAGES[g], { waitUntil: "load" });
    if (run === 1) { await gp.evaluate(pasteable(FIND_FILE)); }
    await gp.evaluate(function () {
     window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await gp.waitForTimeout(200);
    var point = await gp.evaluate(function () {
     var el = document.querySelector("footer.page a[href='index.html']");
     var r = el ? el.getClientRects()[0] : null;
     if (!r) { return null; }
     return { x: Math.round((r.left + r.right) / 2), y: Math.round((r.top + r.bottom) / 2),
      text: (el.textContent || "").trim() };
    });
    spotFound = point || spotFound;
    var seen = run === 1 ? await gp.evaluate(readFindPanel, { host: FIND_HOST }) : null;
    if (point) {
     await gp.mouse.click(point.x, point.y);
     await gp.waitForTimeout(400);
     went[run === 1 ? "withPanel" : "served"] = new URL(gp.url()).pathname;
    }
    if (run === 1) { went.panel = seen ? seen.panel : null; }
    await gctx.close();
   }
   out.through.push({ at: FIND_PAGES[g] + " @" + FIND_CLICK_WIDTH + "px", page: FIND_PAGES[g],
    point: spotFound, served: went.served || null, withPanel: went.withPanel || null,
    panel: went.panel || null });
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the flash card picker and the deck it builds ----

// The two panels of dom_Create_TermDefinitionFlashCards, at the three widths and in both schemes.
// Three pages per width rather than one, because the three readings are of three different states
// and the file leaves none of them reachable from another: the picker is on the page until Done,
// Done takes it off and opens the deck in its place, and the click that proves the page is still
// the reader's has to be made while the layer is up and again once it is gone, from the same point.
//
// The clicks are mouse clicks at a point, not locator clicks: the glass covers the control, so a
// locator's actionability check refuses the click this reading is about making.
async function flashCards() {
 var browser = await playwright.chromium.launch();
 var out = { picker: [], glass: [], deck: [], schemes: [] };

 async function open(viewport, scheme) {
  var ctx = await browser.newContext(scheme
   ? { viewport: viewport, colorScheme: scheme }
   : { viewport: viewport });
  var page = await ctx.newPage();
  await serveFixtures(page);
  await page.goto(origin + "/" + CARDS_PAGE, { waitUntil: "load" });
  await page.evaluate(pasteable(CARDS_FILE));
  await page.waitForTimeout(200);
  return { ctx: ctx, page: page };
 }

 // The three picks, each clicked at its own centre once it has been scrolled into view, which is
 // how the file's own entry takes them and what leaves a deck to read.
 async function takePairs(page) {
  for (var i = 0; i < CARDS_PICKS.length; i++) {
   var at = await page.evaluate(function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return null; }
    el.scrollIntoView({ block: "center" });
    var r = el.getBoundingClientRect();
    return { x: Math.round((r.left + r.right) / 2), y: Math.round((r.top + r.bottom) / 2) };
   }, CARDS_PICKS[i]);
   if (!at) { continue; }
   await page.waitForTimeout(150);
   await page.mouse.click(at.x, at.y);
   await page.waitForTimeout(150);
  }
  return page.evaluate(function (args) {
   var host = document.getElementById(args.host);
   var count = host && host.shadowRoot
    ? host.shadowRoot.querySelector("[data-term-definition-flash-cards='count']") : null;
   return count ? count.textContent.replace(/\s+/g, " ").trim() : null;
  }, { host: CARDS_HOST });
 }

 try {
  var askPicker = { host: CARDS_HOST, controls: SEATED_CONTROLS, panel: CARDS_PANEL,
   glass: CARDS_GLASS, label: CARDS_LABEL };
  var askDeck = { host: CARDS_DECK, controls: SEATED_CONTROLS };

  for (var v = 0; v < VIEWPORTS.length; v++) {
   var viewport = VIEWPORTS[v];
   var at = CARDS_PAGE + " @" + viewport.width + "px";

   // The picker, at rest and at the end of the page, where this page's one link is.
   var o = await open(viewport, null);
   try {
    var rounds = [{ when: "at rest", seen: await o.page.evaluate(readCardsPanel, askPicker) }];
    await o.page.evaluate(function () {
     window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await o.page.waitForTimeout(200);
    rounds.push({ when: "scrolled to the end of the page",
     seen: await o.page.evaluate(readCardsPanel, askPicker) });
    out.picker.push({ at: at, viewport: viewport, rounds: rounds });
   } finally {
    await o.ctx.close();
   }

   // The pair of clicks: the same point, once with the layer up and once with it gone.
   o = await open(viewport, null);
   try {
    await o.page.evaluate(function () {
     window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await o.page.waitForTimeout(200);
    var point = await o.page.evaluate(readCardsPoint, CARDS_LINK);
    var round = { at: at, point: point, up: null, upWent: null, gone: null, goneWent: null };
    if (point) {
     round.up = await o.page.evaluate(readCardsPanel, askPicker);
     await o.page.mouse.click(point.x, point.y);
     await o.page.waitForTimeout(300);
     round.upWent = new URL(o.page.url()).pathname;
     await o.page.keyboard.press("Escape");
     await o.page.waitForTimeout(200);
     round.gone = await o.page.evaluate(function (id) {
      return !document.getElementById(id);
     }, CARDS_HOST);
     await o.page.mouse.click(point.x, point.y);
     await o.page.waitForTimeout(600);
     round.goneWent = new URL(o.page.url()).pathname;
    }
    out.glass.push(round);
   } finally {
    await o.ctx.close();
   }

   // The deck Done builds, read where this page's one link is, and the same link clicked beside it.
   o = await open(viewport, null);
   try {
    var taken = await takePairs(o.page);
    await o.page.evaluate(function (id) {
     var host = document.getElementById(id);
     var done = Array.prototype.slice.call(host.shadowRoot.querySelectorAll("button"))
      .filter(function (b) { return (b.textContent || "").trim() === "Done"; })[0];
     if (done) { done.click(); }
    }, CARDS_HOST);
    await o.page.waitForTimeout(600);
    await o.page.evaluate(function () {
     window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await o.page.waitForTimeout(200);
    var seen = await o.page.evaluate(readCardsPanel, askDeck);
    var gone = await o.page.evaluate(function (id) {
     return !document.getElementById(id);
    }, CARDS_HOST);
    var deckPoint = await o.page.evaluate(readCardsPoint, CARDS_LINK);
    var went = null;
    if (deckPoint) {
     await o.page.mouse.click(deckPoint.x, deckPoint.y);
     await o.page.waitForTimeout(600);
     went = new URL(o.page.url()).pathname;
    }
    out.deck.push({ at: at, viewport: viewport, taken: taken, pickerGone: gone, seen: seen,
     point: deckPoint, went: went });
   } finally {
    await o.ctx.close();
   }
  }

  // Both panels in both schemes, at the desktop width. The colours are the answer here and they are
  // the same at every width, as the readings above say, so the widths are not walked again for them.
  for (var c = 0; c < PANEL_SCHEMES.length; c++) {
   var scheme = PANEL_SCHEMES[c];
   var s = await open(VIEWPORTS[0], scheme);
   try {
    var picker = await s.page.evaluate(readCardsPanel, askPicker);
    await takePairs(s.page);
    await s.page.evaluate(function (id) {
     var host = document.getElementById(id);
     var done = Array.prototype.slice.call(host.shadowRoot.querySelectorAll("button"))
      .filter(function (b) { return (b.textContent || "").trim() === "Done"; })[0];
     if (done) { done.click(); }
    }, CARDS_HOST);
    await s.page.waitForTimeout(600);
    out.schemes.push({ scheme: scheme, picker: picker,
     deck: await s.page.evaluate(readCardsPanel, askDeck) });
   } finally {
    await s.ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that presses a mouse ----

// Everything above asks document.elementFromPoint which element would answer a point. Nothing
// above presses one, and on article.html the two readings do not answer the same question. With
// design mode on, elementFromPoint names the footer link whether the caret lands in that link or
// in the page's heading, so the hit test cannot tell a click the badge handed back from one it
// took - and that separation is the whole of what the 12.13.2026 fix did. Four states were
// measured at that link's own centre: on the page as it is served the click reaches
// /index.html; with design mode switched on by hand and no badge anywhere, the same click puts a
// caret in the link and leaves the browser on /article.html; with the badge as it is now, the
// same; and with the badge's old pointer-events: auto, the caret landed in h1 instead. So the
// click's navigation was never the badge's to give back - an editable document places a caret
// rather than following a link - and the caret is the only reading that separates the last two.
//
// The clicks are asserted against the caret for that reason, and the two baselines are what say
// the point really is the link's rather than a point that was never on it. sticky.html is not
// editable, so its clicks are read by what the page did: a notice dismissed, a bar un-pinned, a
// link followed.
function seatedFor(file) {
 for (var i = 0; i < SEATED_PANELS.length; i++) {
  if (SEATED_PANELS[i].file === file) { return SEATED_PANELS[i]; }
 }
 return null;
}

var DESIGN_LINK = "footer.page a[href='index.html']";
var STICKY_OK = "#cookie_ok";
var STICKY_BAR = "#bottom_bar";
var STICKY_BAR_LINK = "#bottom_bar a[href='index.html']";

async function realClicks() {
 var design = seatedFor("dom_Edit_ToggleDesignMode.js");
 var clutter = seatedFor("dom_Clutter_RemoveStickyElements.js");
 var browser = await playwright.chromium.launch();
 var out = { link: [], baseline: {}, prose: [], done: [], escape: null,
  notice: [], controls: [], barLink: [], drags: [], toggles: [] };

 // One page, one run of one bookmarklet, scrolled where the reading needs it. Both panels seat
 // themselves in a bottom corner and both pages keep their one footer link at the end of the
 // document, which is why every reading but the toggle count is taken at the end of the page.
 async function open(pageName, file, viewport, toEnd) {
  var ctx = await browser.newContext({ viewport: viewport });
  var page = await ctx.newPage();
  await serveFixtures(page);
  await page.goto(origin + "/" + pageName, { waitUntil: "load" });
  if (file) {
   await page.evaluate(pasteable(file));
   await page.waitForTimeout(200);
  }
  if (toEnd) {
   await page.evaluate(function () {
    window.scrollTo(0, document.documentElement.scrollHeight);
   });
   await page.waitForTimeout(200);
  }
  return { ctx: ctx, page: page };
 }

 try {
  for (var v = 0; v < CLICK_VIEWPORTS.length; v++) {
   var viewport = CLICK_VIEWPORTS[v];
   var at = design.page + " @" + viewport.width + "px";

   // The defect itself: a click at the covered footer link's own centre.
   var o = await open(design.page, design.file, viewport, true);
   try {
    var badge = await o.page.evaluate(readPanelBox, design.host);
    var link = await o.page.evaluate(readControlBox, DESIGN_LINK);
    if (badge && link) {
     await o.page.mouse.click(link.x, link.y);
     await o.page.waitForTimeout(250);
    }
    out.link.push({ at: at, panel: badge, control: link,
     covers: badge && link ? overlap(badge, link) : null,
     after: badge && link
      ? await o.page.evaluate(readCaret, { host: design.host, inside: DESIGN_LINK })
      : null });
   } finally {
    await o.ctx.close();
   }

   // The prose under the badge, and the keys that follow the caret. The badge has to agree that
   // the page took them, or it is a readout that says the mode is on while the page is not
   // taking a thing.
   o = await open(design.page, design.file, viewport, true);
   try {
    var over = await o.page.evaluate(readPanelBox, design.host);
    // A point inside the badge's box that is also inside a glyph run of the page's own prose, so
    // the click is aimed through the badge rather than beside it.
    var spot = over ? await o.page.evaluate(function (face) {
     var found = null;
     Array.prototype.forEach.call(document.querySelectorAll("main p, main li"), function (p) {
      if (found) { return; }
      var range = document.createRange();
      range.selectNodeContents(p);
      var runs = range.getClientRects();
      for (var i = 0; i < runs.length; i++) {
       var r = runs[i];
       if (r.width < 8 || r.height < 6) { continue; }
       var x = Math.round((Math.max(r.left, face.left) + Math.min(r.right, face.right)) / 2);
       var y = Math.round((Math.max(r.top, face.top) + Math.min(r.bottom, face.bottom)) / 2);
       if (x <= Math.max(r.left, face.left) || x >= Math.min(r.right, face.right)) { continue; }
       if (y <= Math.max(r.top, face.top) || y >= Math.min(r.bottom, face.bottom)) { continue; }
       found = { x: x, y: y, tag: p.tagName.toLowerCase() };
       return;
      }
     });
     return found;
    }, { left: over.left, top: over.top, right: over.right, bottom: over.bottom }) : null;
    var typed = null;
    if (spot) {
     await o.page.mouse.click(spot.x, spot.y);
     await o.page.keyboard.type("Acme");
     await o.page.waitForTimeout(150);
     typed = await o.page.evaluate(readCaret, { host: design.host, inside: null });
     typed.panel = await o.page.evaluate(readPanelBox, design.host);
     typed.body = await o.page.evaluate(function () {
      return (document.body.textContent || "").replace(/\s+/g, " ");
     });
    }
    out.prose.push({ at: at, panel: over, spot: spot, after: typed });
   } finally {
    await o.ctx.close();
   }

   // The other half of the pointer-events answer: a box that takes no clicks hands them back to
   // its own button, or the badge is a readout nobody can turn off.
   o = await open(design.page, design.file, viewport, true);
   try {
    var was = await o.page.evaluate(function () {
     return { designMode: document.designMode,
      spellcheck: document.body.hasAttribute("spellcheck") };
    });
    var into = await o.page.evaluate(readTypingSpot);
    if (into) {
     await o.page.mouse.click(into.x, into.y);
     await o.page.keyboard.type("Northwind");
     await o.page.waitForTimeout(100);
    }
    var hasDone = await o.page.evaluate(readPanelBox, design.host);
    if (hasDone && hasDone.buttons.Done) {
     await o.page.mouse.click(hasDone.buttons.Done.x, hasDone.buttons.Done.y);
     await o.page.waitForTimeout(200);
    }
    out.done.push({ at: at, was: was, panel: hasDone, typedInto: into,
     after: await o.page.evaluate(function (hostId) {
      return { hosts: document.querySelectorAll("#" + hostId).length,
       designMode: document.designMode,
       spellcheck: document.body.hasAttribute("spellcheck"),
       kept: (document.body.textContent || "").indexOf("Northwind") >= 0 };
     }, design.host) });
   } finally {
    await o.ctx.close();
   }

   // sticky.html's notice, whose own button the panel covers at the narrow width and not at the
   // wide one. The dismissal is read at both; the cover is asserted where there is one.
   var stickyAt = clutter.page + " @" + viewport.width + "px";
   o = await open(clutter.page, clutter.file, viewport, true);
   try {
    var panel = await o.page.evaluate(readPanelBox, clutter.host);
    var ok = await o.page.evaluate(readControlBox, STICKY_OK);
    if (panel && ok) {
     await o.page.mouse.click(ok.x, ok.y);
     await o.page.waitForTimeout(200);
    }
    out.notice.push({ at: stickyAt, panel: panel, control: ok,
     covers: panel && ok ? overlap(panel, ok) : null,
     after: await o.page.evaluate(function () {
      return { wall: !document.getElementById("cookie_wall") };
     }) });
   } finally {
    await o.ctx.close();
   }

   // The panel's three buttons in turn, read by what the page's footer bar does rather than by
   // what the panel says it did - though the panel's own words are read too, since a sweep that
   // reports nothing is a sweep a reader cannot tell happened.
   o = await open(clutter.page, clutter.file, viewport, true);
   try {
    var rounds = { at: stickyAt, swept: null, names: [], undo: null, again: null, done: null };
    rounds.swept = await o.page.evaluate(function (sel) {
     return window.getComputedStyle(document.querySelector(sel)).position;
    }, STICKY_BAR);
    var three = await o.page.evaluate(readPanelBox, clutter.host);
    rounds.names = three ? Object.keys(three.buttons) : [];
    var steps = ["Undo", "Again", "Done"];
    for (var s = 0; s < steps.length; s++) {
     var now = await o.page.evaluate(readPanelBox, clutter.host);
     if (!now || !now.buttons[steps[s]]) { break; }
     await o.page.mouse.click(now.buttons[steps[s]].x, now.buttons[steps[s]].y);
     await o.page.waitForTimeout(200);
     var seen = await o.page.evaluate(function (asked) {
      var host = document.getElementById(asked.host);
      var panel = host && host.shadowRoot ? host.shadowRoot.firstElementChild : null;
      return { hosts: document.querySelectorAll("#" + asked.host).length,
       bar: window.getComputedStyle(document.querySelector(asked.bar)).position,
       says: panel ? Array.prototype.map.call(panel.children, function (kid) {
        return (kid.textContent || "").replace(/\s+/g, " ").trim();
       }).join(" | ") : "" };
     }, { host: clutter.host, bar: STICKY_BAR });
     seen.button = now.buttons[steps[s]];
     rounds[steps[s].toLowerCase()] = seen;
    }
    out.controls.push(rounds);
   } finally {
    await o.ctx.close();
   }

   // And the one link the footer bar carries, which the sweep un-pins into the end of the
   // document, where the panel is beside it rather than over it at either width: this click
   // reads that the sweep left the link working, not that a panel handed it back.
   // sticky.html is not editable, so this click does navigate.
   o = await open(clutter.page, clutter.file, viewport, true);
   try {
    var bar = await o.page.evaluate(readPanelBox, clutter.host);
    var barLink = await o.page.evaluate(readControlBox, STICKY_BAR_LINK);
    var went = null;
    if (bar && barLink) {
     await o.page.mouse.click(barLink.x, barLink.y);
     await o.page.waitForLoadState("load");
     await o.page.waitForTimeout(150);
     went = new URL(o.page.url()).pathname;
    }
    out.barLink.push({ at: stickyAt, panel: bar, control: barLink,
     covers: bar && barLink ? overlap(bar, barLink) : null, went: went });
   } finally {
    await o.ctx.close();
   }
  }

  // The baselines the caret readings above rest on, both at the wide width, where the badge
  // covers the whole of the link. Without the first, a caret in the link is consistent with a
  // point that was never on the link at all; without the second, the navigation the fix does not
  // give back reads as something the fix took.
  var plain = await open(design.page, null, VIEWPORTS[0], true);
  try {
   var served = await plain.page.evaluate(readControlBox, DESIGN_LINK);
   if (served) {
    await plain.page.mouse.click(served.x, served.y);
    await plain.page.waitForLoadState("load");
    await plain.page.waitForTimeout(150);
   }
   out.baseline.served = { control: served,
    went: served ? new URL(plain.page.url()).pathname : null };
  } finally {
   await plain.ctx.close();
  }

  var byHand = await open(design.page, null, VIEWPORTS[0], false);
  try {
   await byHand.page.evaluate(function () { document.designMode = "on"; });
   await byHand.page.evaluate(function () {
    window.scrollTo(0, document.documentElement.scrollHeight);
   });
   await byHand.page.waitForTimeout(200);
   var noBadge = await byHand.page.evaluate(readControlBox, DESIGN_LINK);
   if (noBadge) {
    await byHand.page.mouse.click(noBadge.x, noBadge.y);
    await byHand.page.waitForTimeout(400);
   }
   out.baseline.editable = { control: noBadge,
    hosts: await byHand.page.evaluate(function (hostId) {
     return document.querySelectorAll("#" + hostId).length;
    }, design.host),
    after: noBadge
     ? await byHand.page.evaluate(readCaret, { host: design.host, inside: DESIGN_LINK })
     : null };
  } finally {
   await byHand.ctx.close();
  }

  // Escape never went through the badge's box, so the change had no reason to touch it. It is
  // read because the two have to agree: a reader told "Esc, or a second run, gives it back" who
  // finds Esc and Done doing different things has been told something false.
  var esc = await open(design.page, design.file, VIEWPORTS[VIEWPORTS.length - 1], true);
  try {
   var at400 = await esc.page.evaluate(readTypingSpot);
   if (at400) {
    await esc.page.mouse.click(at400.x, at400.y);
    await esc.page.keyboard.type("Contoso");
    await esc.page.keyboard.press("Escape");
    await esc.page.waitForTimeout(200);
   }
   out.escape = await esc.page.evaluate(function (hostId) {
    return { hosts: document.querySelectorAll("#" + hostId).length,
     designMode: document.designMode,
     spellcheck: document.body.hasAttribute("spellcheck"),
     kept: (document.body.textContent || "").indexOf("Contoso") >= 0 };
   }, design.host);
  } finally {
   await esc.ctx.close();
  }

  // What pointer-events: none costs, read rather than assumed. No seated panel was draggable and
  // each already carried user-select: none, so a real drag across a panel's own heading should
  // leave the panel where it is with its words out of the selection, as it did before.
  for (var d = 0; d < SEATED_PANELS.length; d++) {
   var one = SEATED_PANELS[d];
   var drag = await open(one.page + (one.query || ""), one.file,
    VIEWPORTS[VIEWPORTS.length - 1], true);
   try {
    var face = await drag.page.evaluate(readPanelBox, one.host);
    if (face) {
     var y = Math.round(face.top + 8);
     await drag.page.mouse.move(Math.round(face.left + 4), y);
     await drag.page.mouse.down();
     await drag.page.mouse.move(Math.round(face.right - 4), y, { steps: 12 });
     await drag.page.mouse.up();
     await drag.page.waitForTimeout(150);
    }
    // ShadowRoot.getSelection is not a selection of its own in Chromium - it answers the
    // document's - so what the panel did or did not give up is read from the selected text and
    // from where its anchor sits rather than from asking the root.
    out.drags.push({ which: one.file, heading: face ? face.says[0] : null,
     picked: face ? await drag.page.evaluate(function (hostId) {
      var host = document.getElementById(hostId);
      var sel = window.getSelection();
      var node = sel ? sel.anchorNode : null;
      var el = node ? (node.nodeType === 1 ? node : node.parentElement) : null;
      return { text: String(sel || "").replace(/\s+/g, " ").trim(),
       anchorInPanel: !!(el && host && host.contains(el)), stillThere: !!host };
     }, one.host) : null });
   } finally {
    await drag.ctx.close();
   }

   // And a second run still toggles rather than stacking, which the change had every chance to
   // break: both exits run from a button inside a box that now takes no pointer events.
   var again = await open(one.page + (one.query || ""), one.file,
    VIEWPORTS[VIEWPORTS.length - 1], false);
   try {
    var counts = [await again.page.evaluate(function (id) {
     return document.querySelectorAll("#" + id).length;
    }, one.host)];
    for (var run = 0; run < 3; run++) {
     await again.page.evaluate(pasteable(one.file));
     await again.page.waitForTimeout(150);
     counts.push(await again.page.evaluate(function (id) {
      return document.querySelectorAll("#" + id).length;
     }, one.host));
    }
    out.toggles.push({ which: one.file, counts: counts });
   } finally {
    await again.ctx.close();
   }
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads each media note at the size a short is recorded at ----

// The seventh pass, one launch of its own for the reason the other six are, and one context per
// bookmarklet because each leaves the player where it left it. Every reading is taken at 648x648,
// the viewport test-bm.js lays a --short recording out at, so what is measured is the frame a
// viewer of a short is shown rather than a desktop page nobody posts.
//
// The reel is played and paused through the page's own button first, as these entries' own steps in
// test-bm.json do. Two things come of that and both are wanted: the player has a frame to read, so
// grab frame saves one and reports its size rather than asking for the video to be played, and the
// click scrolls the player into view, which is where a reader running one of these is looking. The
// page's own report line is waited for rather than a timeout, so a slow load is a slow pass instead
// of a note that was read before it was written.
async function shortNotes() {
 var browser = await playwright.chromium.launch();
 var out = { notes: [] };
 try {
  for (var n = 0; n < SHORT_NOTES.length; n++) {
   var one = SHORT_NOTES[n];
   // Grab frame saves its PNG through a download link, and a context that refuses downloads would
   // have it report a refusal rather than the sentence a short shows.
   var ctx = await browser.newContext({ viewport: SHORT_VIEWPORT, acceptDownloads: true });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/" + SHORT_PAGE, { waitUntil: "load" });
   await page.click("#play");
   await page.waitForSelector("#playing[data-state='playing']", { timeout: 15000 });
   await page.waitForTimeout(500);
   await page.click("#play");
   await page.waitForSelector("#playing[data-state='paused']", { timeout: 15000 });
   // The page as it is served, so a sideways scroll found after the run is the note's and not the
   // page's own at a width nothing else here reads.
   var before = await page.evaluate(readOverflow);
   await page.evaluate(pasteable(one.file));
   var appeared = true;
   try {
    await page.waitForSelector("#" + one.id, { timeout: 10000, state: "attached" });
   } catch (err) {
    appeared = false;
   }
   out.notes.push({ which: one.file, id: one.id, cap: one.cap, says: one.says,
    appeared: appeared, before: before,
    seen: await page.evaluate(readShortNote, { id: one.id }) });
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the media readouts away from footage.html ----

// shortNotes() above opens one page six times. This one opens four pages seven times, because each
// row names the page its own test-bm.json entry opens, and brings the readout up the way that entry
// does. One context per row, as above, so a bookmarklet that leaves state behind cannot be read
// through the next one's reading, and so the element bounds note's two rows cannot read each
// other's pick.
async function shortElsewhere() {
 var browser = await playwright.chromium.launch();
 var out = { notes: [] };
 try {
  for (var n = 0; n < SHORT_ELSEWHERE.length; n++) {
   var one = SHORT_ELSEWHERE[n];
   // Export SVGs offers a download and two of these copy, so the context allows both rather than
   // having a readout report a refusal instead of the sentence a short shows.
   var ctx = await browser.newContext({ viewport: SHORT_VIEWPORT, acceptDownloads: true,
    permissions: ["clipboard-read", "clipboard-write"] });
   var page = await ctx.newPage();
   await serveFixtures(page);
   await page.goto(origin + "/" + one.page, { waitUntil: "load" });
   // The page as it is served, so a sideways scroll found after the run is the readout's and not
   // the page's own at a width nothing else here reads.
   var before = await page.evaluate(readOverflow);
   await page.evaluate(pasteable(one.file));
   var brought = null;
   var appeared = true;
   var why = null;
   try {
    brought = await one.bring(page);
   } catch (err) {
    appeared = false;
    why = String(err && err.message || err).split("\n")[0];
   }
   try {
    await page.waitForSelector("#" + one.id, { timeout: 10000, state: "attached" });
   } catch (err) {
    appeared = false;
    why = why || String(err && err.message || err).split("\n")[0];
   }
   out.notes.push({ which: one.file + (one.picks ? " picking " + one.picks : ""),
    picks: one.picks || null,
    on: one.page, id: one.id, cap: one.cap, seat: one.seat,
    says: one.says, outside: one.outside || [], scrolls: one.scrolls === true,
    appeared: appeared, why: why, before: before, brought: brought,
    seen: await page.evaluate(readShortNote, { id: one.id }) });
   await ctx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

// The sheet, at the three widths in both schemes, and the wheel over it at each width. Each reading
// opens every branch first: the deepest rows stand folded on the first run, and a row nobody can see
// is a row no measure describes. The search box is typed into rather than filled, so what it is
// given is what a reader would have given it.
async function sheetOverPage() {
 var browser = await playwright.chromium.launch();
 var out = { reads: [], wheeled: [], raw: null };
 var asking = { host: SHEET_HOST, field: SHEET_FIELD,
  longRow: SHEET_LONG_ROW, deepRow: SHEET_DEEP_ROW };
 var openAll = function (args) {
  var root = document.getElementById(args.host).shadowRoot;
  Array.prototype.filter.call(root.querySelectorAll("button"), function (b) {
   return (b.textContent || "").trim() === "Expand all";
  })[0].click();
 };
 var open = async function (viewport, scheme) {
  var ctx = await browser.newContext({ viewport: viewport, colorScheme: scheme });
  var page = await ctx.newPage();
  await serveFixtures(page);
  await page.goto(origin + "/" + SHEET_PAGE, { waitUntil: "load" });
  await page.evaluate(pasteable(SHEET_FILE));
  await page.waitForTimeout(200);
  return { ctx: ctx, page: page };
 };
 try {
  // What the browser drew before the bookmarklet ran, so the page under the sheet is on the record:
  // every reading below is only worth taking if there is a response there to cover.
  var firstCtx = await browser.newContext({ viewport: VIEWPORTS[0] });
  var firstPage = await firstCtx.newPage();
  await serveFixtures(firstPage);
  var answer = await firstPage.goto(origin + "/" + SHEET_PAGE, { waitUntil: "load" });
  out.raw = { status: answer ? answer.status() : null,
   type: answer ? answer.headers()["content-type"] : null,
   pre: await firstPage.evaluate(function () {
    var pre = document.querySelector("pre");
    return pre ? (pre.textContent || "").trim().slice(0, 40) : null;
   }) };
  await firstCtx.close();

  for (var v = 0; v < VIEWPORTS.length; v++) {
   for (var c = 0; c < PANEL_SCHEMES.length; c++) {
    var up = await open(VIEWPORTS[v], PANEL_SCHEMES[c]);
    await up.page.evaluate(openAll, asking);
    await up.page.waitForTimeout(150);
    var seen = await up.page.evaluate(readSheet, asking);
    var spot = await up.page.evaluate(function (args) {
     var root = document.getElementById(args.host).shadowRoot;
     var r = root.querySelector("input[placeholder=\"" + args.field + "\"]").getBoundingClientRect();
     return { x: Math.round((r.left + r.right) / 2), y: Math.round((r.top + r.bottom) / 2) };
    }, asking);
    await up.page.mouse.click(spot.x, spot.y);
    await up.page.keyboard.type(SHEET_TYPED);
    await up.page.waitForTimeout(200);
    out.reads.push({ at: VIEWPORTS[v].width + "px, " + PANEL_SCHEMES[c],
     width: VIEWPORTS[v].width, scheme: PANEL_SCHEMES[c], seen: seen,
     typed: await up.page.evaluate(readSheet, asking) });
    await up.ctx.close();
   }
  }

  // The wheel, turned over the middle of the tree: once through it, hard to its end, and then four
  // more turns against the stop, which is where a tree that does not contain its scroll hands the
  // rest to the page behind it.
  for (var w = 0; w < VIEWPORTS.length; w++) {
   var turn = await open(VIEWPORTS[w], PANEL_SCHEMES[1]);
   await turn.page.evaluate(openAll, asking);
   await turn.page.waitForTimeout(150);
   var before = await turn.page.evaluate(readSheetScroll, asking);
   var mid = await turn.page.evaluate(function (args) {
    var panel = document.getElementById(args.host).shadowRoot.firstElementChild;
    var r = panel.children[1].getBoundingClientRect();
    return { x: Math.round((r.left + r.right) / 2), y: Math.round((r.top + r.bottom) / 2) };
   }, asking);
   await turn.page.mouse.move(mid.x, mid.y);
   await turn.page.mouse.wheel(0, 400);
   await turn.page.waitForTimeout(250);
   var once = await turn.page.evaluate(readSheetScroll, asking);
   for (var i = 0; i < 12; i++) {
    await turn.page.mouse.wheel(0, 600);
    await turn.page.waitForTimeout(60);
   }
   await turn.page.waitForTimeout(250);
   var ended = await turn.page.evaluate(readSheetScroll, asking);
   for (var j = 0; j < 4; j++) {
    await turn.page.mouse.wheel(0, 600);
    await turn.page.waitForTimeout(80);
   }
   await turn.page.waitForTimeout(300);
   out.wheeled.push({ at: VIEWPORTS[w].width + "px", width: VIEWPORTS[w].width, before: before,
    once: once, ended: ended, past: await turn.page.evaluate(readSheetScroll, asking) });
   await turn.ctx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

// ---- the pass that reads the marks written into the page's own text ----

// Mark a phrase of the page, the way a reader does it: the words selected inside their own text
// node, as a drag leaves them, and the file's own H pressed over them.
function selectPhrase(args) {
 var el = document.querySelector(args.para);
 if (!el) { return ""; }
 var node = null, walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
 var at = 0, start = null, end = null, want = -1;
 var whole = el.textContent || "";
 want = whole.indexOf(args.phrase);
 if (want < 0) { return ""; }
 while ((node = walker.nextNode())) {
  var len = String(node.nodeValue).length;
  if (start === null && at + len > want) { start = { node: node, offset: want - at }; }
  if (end === null && at + len >= want + args.phrase.length) {
   end = { node: node, offset: want + args.phrase.length - at };
  }
  at += len;
 }
 if (!start || !end) { return ""; }
 var range = document.createRange();
 range.setStart(start.node, start.offset);
 range.setEnd(end.node, end.offset);
 var selection = window.getSelection();
 selection.removeAllRanges();
 selection.addRange(range);
 return String(selection);
}

// What the mark came out as, and the lines of the paragraph it sits in. The lines are read as glyph
// runs through the range rather than as element boxes, as everything else in this file is: a line's
// element box is the whole paragraph's width, which would make every mark overlap every line.
function readMarks(args) {
 var mark = document.querySelector(args.para + " [" + args.attr + "]");
 var para = document.querySelector(args.para);
 var cs = mark ? window.getComputedStyle(mark) : null;
 var rectsOf = function (list) {
  return Array.prototype.map.call(list, function (r) {
   return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }).filter(function (r) { return r.right - r.left > 0.5 && r.bottom - r.top > 0.5; });
 };
 var range = document.createRange();
 range.selectNodeContents(para);
 var bands = [];
 rectsOf(range.getClientRects()).forEach(function (r) {
  var band = null;
  bands.forEach(function (b) { if (Math.abs(b.top - r.top) < 4) { band = b; } });
  if (!band) { bands.push({ top: r.top, bottom: r.bottom }); return; }
  band.top = Math.min(band.top, r.top);
  band.bottom = Math.max(band.bottom, r.bottom);
 });
 bands.sort(function (a, b) { return a.top - b.top; });
 return { found: !!mark, text: mark ? mark.textContent : null,
  colour: cs ? cs.color : null, under: cs ? cs.backgroundColor : null,
  inline: mark ? mark.style.color : null,
  rects: mark ? rectsOf(mark.getClientRects()) : [], bands: bands };
}

// The panel's box, and the mark's lines, in the same reading, so what overlaps what is one fact
// rather than two taken a moment apart.
function readMarkSeat(args) {
 var host = document.getElementById(args.host);
 var panel = host ? host.shadowRoot.querySelector("div") : null;
 var mark = document.querySelector(args.para + " [" + args.attr + "]");
 var pr = panel ? panel.getBoundingClientRect() : null;
 var best = null;
 if (pr && mark) {
  Array.prototype.forEach.call(mark.getClientRects(), function (r) {
   var w = Math.min(r.right, pr.right) - Math.max(r.left, pr.left);
   var h = Math.min(r.bottom, pr.bottom) - Math.max(r.top, pr.top);
   if (w > 1 && h > 1 && (!best || w * h > best.w * best.h)) {
    best = { w: w, h: h, x: Math.max(r.left, pr.left) + w / 2, y: Math.max(r.top, pr.top) + h / 2 };
   }
  });
 }
 var at = best ? document.elementFromPoint(best.x, best.y) : null;
 return { panel: pr ? { left: pr.left, top: pr.top, right: pr.right, bottom: pr.bottom } : null,
  marks: document.querySelectorAll("[" + args.attr + "]").length,
  covers: best ? { w: Math.round(best.w), h: Math.round(best.h) } : null,
  centre: best ? { x: Math.round(best.x), y: Math.round(best.y) } : null,
  atIsMark: !!(at && at.closest && at.closest("[" + args.attr + "]")),
  at: at ? (at.id === args.host ? "the panel's host" : at.tagName.toLowerCase()) : null,
  says: host ? (host.shadowRoot.querySelectorAll("div > div")[3].textContent || "") : null };
}

// The marks at every width in both schemes, and then the one thing only a real click reads: a mark
// scrolled into the panel's own band. The panel passes through every click it is not using, so a
// mark under it should still come off when it is clicked - which is the reading the seated panels
// above take of the page's controls, asked of what this bookmarklet itself put on the page.
async function markedWords() {
 var browser = await playwright.chromium.launch();
 var out = { reads: [], clicks: [], inks: [], rewrote: MARK_COLOUR_LINE.test(
  fs.readFileSync(path.join(jsDir, MARK_FILE), "utf8")) };
 var asking = { para: MARK_PARA, phrase: MARK_PHRASE, attr: MARK_ATTR, host: MARK_HOST };
 var open = async function (viewport, scheme, colour) {
  var ctx = await browser.newContext({ viewport: viewport, colorScheme: scheme });
  var page = await ctx.newPage();
  await serveFixtures(page);
  await page.goto(origin + "/" + MARK_PAGE, { waitUntil: "load" });
  var code = pasteable(MARK_FILE);
  if (colour) {
   code = code.replace(MARK_COLOUR_LINE,
    'var colourNotePersistentHighlights = "' + colour + '";');
  }
  await page.evaluate(code);
  await page.waitForTimeout(150);
  var picked = await page.evaluate(selectPhrase, asking);
  await page.keyboard.press("h");
  await page.waitForTimeout(150);
  return { ctx: ctx, page: page, picked: picked };
 };
 try {
  for (var v = 0; v < VIEWPORTS.length; v++) {
   for (var c = 0; c < PANEL_SCHEMES.length; c++) {
    var up = await open(VIEWPORTS[v], PANEL_SCHEMES[c]);
    out.reads.push({ at: VIEWPORTS[v].width + "px " + PANEL_SCHEMES[c], picked: up.picked,
     seen: await up.page.evaluate(readMarks, asking) });
    await up.ctx.close();
   }
   // The same page again, scrolled until the marked line meets the panel, and clicked there. A
   // width where the page's own column never reaches the panel's band leaves nothing covered, and
   // the assertion below asks only that some width did.
   var turn = await open(VIEWPORTS[v], PANEL_SCHEMES[0]);
   await turn.page.evaluate(function (args) {
    var mark = document.querySelector(args.para + " [" + args.attr + "]");
    var panel = document.getElementById(args.host).shadowRoot.querySelector("div");
    if (!mark || !panel) { return; }
    var pr = panel.getBoundingClientRect();
    var r = mark.getClientRects()[0];
    if (r) { window.scrollBy(0, r.top + r.height / 2 - (pr.top + pr.height / 2)); }
   }, asking);
   await turn.page.waitForTimeout(200);
   var seat = await turn.page.evaluate(readMarkSeat, asking);
   if (seat.centre) {
    await turn.page.mouse.click(seat.centre.x, seat.centre.y);
    await turn.page.waitForTimeout(250);
   }
   out.clicks.push({ at: VIEWPORTS[v].width + "px", seat: seat,
    after: await turn.page.evaluate(readMarkSeat, asking) });
   await turn.ctx.close();
  }
  // The same mark with the file's own colour line rewritten, at one width, which is all the
  // crossover needs: it reads a background and answers with a colour, and neither depends on how
  // wide the window is.
  for (var k = 0; k < MARK_INKS.length; k++) {
   var ink = await open(VIEWPORTS[0], PANEL_SCHEMES[0], MARK_INKS[k].colour);
   out.inks.push({ at: MARK_INKS[k].says + " (" + MARK_INKS[k].colour + ")",
    want: MARK_INKS[k].ink, seen: await ink.page.evaluate(readMarks, asking) });
   await ink.ctx.close();
  }
 } finally {
  await browser.close();
 }
 return out;
}

var report = null;
var exercised = null;
var overlays = null;
var panels = null;
var seated = null;
var clicked = null;
var shorts = null;
var elsewhere = null;
var fields = null;
var pressed = null;
var drawn = null;
var cards = null;
var finder = null;
var sheeted = null;
var marks = null;

function eachPage(run) {
 Object.keys(report.pages).forEach(function (at) { run(at, report.pages[at]); });
}

function eachSheet(run) {
 sheeted.reads.forEach(function (read) { run(SHEET_PAGE + " @" + read.at, read); });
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
 panels = await formPanels();
 seated = await seatedPanels();
 clicked = await realClicks();
 shorts = await shortNotes();
 elsewhere = await shortElsewhere();
 fields = await fieldRow();
 pressed = await readerButtons();
 drawn = await drawnCode();
 cards = await flashCards();
 finder = await findPanel();
 sheeted = await sheetOverPage();
 marks = await markedWords();
}, { timeout: 1200000 });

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
  if (COVERS_ITSELF.some(function (name) { return at.indexOf(name + " @") === 0; })) { return; }
  if (found.covered.length === 0) { return; }
  var worst = found.covered[0];
  assert.fail(at + ": scrolled to " + worst.at + ", " + worst.seen.total
   + " text run(s) covered: " + JSON.stringify(worst.seen.hits));
 });
});

test("sticky.html covers its own text, which is what the un-fix bookmarklet is read against",
 function () {
  COVERS_ITSELF.forEach(function (name) {
   var read = 0;
   onlyPage(name, function (at, found) {
    read++;
    assert.ok(found.covered.length > 0, at + ": this page's pinned bars should be over its text, "
     + "and nothing of it was covered at any offset");
   });
   assert.strictEqual(read, VIEWPORTS.length, name + ": should be read at every viewport, it was "
    + "read at " + read);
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

// ----------------------------------------------------------------------------------------------- //
// The two form panels, on the practice form
// ----------------------------------------------------------------------------------------------- //

// dom_Form_SaveFormDraft offers itself four corners and takes the first clear of every field on the
// screen, and where none is clear it stays where it is, since moving it would only put it on
// another field. Three things are read here, and all three have to happen or the reading says
// nothing. The panel has to take the first open corner; it has to stay put when none is open, which
// is every reading at the phone width, where it is wider than the whole column the fields are in;
// and a corner after the first has to be the one taken somewhere, which is what says the order is
// an order rather than a list whose first entry is always the answer. Until 12.19.2026 the third
// could not happen: every field was capped at 360px at the left of a 760px column, so the open
// corners on this page were all open or all shut and the first of them was the top right one in all
// twenty-four readings. The pair of fields at the top of the form now sits side by side with the
// second uncapped, so at 880px, with the form's first fields at the top of the window, the top
// right corner is covered and the bottom right one is taken.
test("the draft panel takes the first of its four corners that is clear of every field", function () {
 assert.strictEqual(panels.draft.length, VIEWPORTS.length,
  "the draft panel reading should cover every viewport, it covered " + panels.draft.length);
 var tookAnOpenOne = 0;
 var tookALaterOne = [];
 var stayed = 0;
 panels.draft.forEach(function (round) {
  round.rounds.forEach(function (one, n) {
   var seen = one.seen;
   assert.ok(seen.panel, round.at + ", " + one.when + ": the panel is not there");
   assert.ok(seen.fields.length > 0, round.at + ", " + one.when + ": no field was on the screen, "
    + "so nothing was compared with the corners");
   var open = seen.corners.filter(function (corner) {
    return clearOfFields(corner, seen.fields);
   });
   if (open.length) {
    assert.strictEqual(seen.corner, open[0].corner, round.at + ", " + one.when + ": the first "
     + "corner clear of every field is the " + open[0].corner + " one, the panel took the "
     + seen.corner + ". Clear: " + JSON.stringify(open.map(function (c) { return c.corner; })));
    tookAnOpenOne++;
    if (seen.corner !== seen.corners[0].corner) {
     tookALaterOne.push(round.at + ", " + one.when + ": " + seen.corner);
    }
   } else {
    var before = n > 0 ? round.rounds[n - 1].seen.corner : seen.corner;
    assert.strictEqual(seen.corner, before, round.at + ", " + one.when + ": a field is in the way "
     + "of all four corners, so the panel should be in the " + before + " corner the reading "
     + "before it left it in, and it is in the " + seen.corner + " one");
    stayed++;
   }
  });
 });
 assert.ok(tookAnOpenOne > 0, "no reading found a corner clear of the fields, so nothing here read "
  + "the choice the panel makes");
 assert.ok(stayed > 0, "every reading found a corner clear of the fields, so nothing here read the "
  + "panel staying where it is when none of them is");
 assert.ok(tookALaterOne.length > 0, "every reading that had an open corner took the first corner "
  + "the panel offers itself, so nothing here read the order being an order: a panel that tried "
  + "its four corners in any other order, or in none, would pass this test. A field has to be "
  + "under the " + panels.draft[0].rounds[0].seen.corners[0].corner + " corner in at least one "
  + "reading for the choice to be readable");
});

// The corners are what the panel has instead of a place of its own, so the thing to assert of them
// is the promise they are kept for: a reader answering a field is not answering it underneath the
// panel. Where no corner is clear the panel sits on a field by its own design, and that is the one
// case this cannot ask about, so it asks only of the readings that had somewhere to go.
test("the draft panel covers no field in any reading where one of its corners was clear", function () {
 var measured = 0;
 var found = [];
 panels.draft.forEach(function (round) {
  round.rounds.forEach(function (one) {
   var seen = one.seen;
   if (!seen.corners.some(function (corner) { return clearOfFields(corner, seen.fields); })) {
    return;
   }
   seen.fields.forEach(function (field) {
    measured++;
    var hit = overlap(seen.panel, field);
    if (hit) {
     found.push(round.at + ", " + one.when + ": the panel is in the " + seen.corner + " corner "
      + "and covers " + hit.w + "x" + hit.h + " of " + field.where + "; panel " + box(seen.panel)
      + ", the field " + box(field));
    }
   });
  });
 });
 assert.ok(measured > 0, "no panel was ever compared with any field, so this reading is vacuous");
 assert.deepStrictEqual(found, [], "a corner was clear of every field and the panel was not in it: "
  + JSON.stringify(found, null, 1));
});

// Each of the three controls writes a line of a different length, which is the whole reason
// reportFormSaveFormDraft places the panel again after writing one. Two readings are needed for
// that to mean anything: that the control reached the bookmarklet at all, and that the panel is a
// different height afterwards. A panel that never changed height would pass every reading above
// while saying nothing about the case they were written for.
test("each line the draft panel's controls write is that control's, and resizes the panel",
 function () {
  var want = [["the first run", /^Saved 9 field\(s\) for this page, and left 4 out: /],
   ["after the S the panel's own words name", /^Saved 9 field\(s\) for this page, and left 4 out: /],
   ["after Restore", /^Restored 9 field\(s\) from the draft saved /],
   ["after Forget", /^The draft of this page is forgotten$/]];
  panels.draft.forEach(function (round) {
   var heights = {};
   want.forEach(function (pair) {
    var one = round.rounds.filter(function (r) { return r.when === pair[0]; })[0];
    assert.ok(one, round.at + ": the reading " + JSON.stringify(pair[0]) + " is missing");
    var line = one.seen.lines[one.seen.lines.length - 1];
    assert.ok(line, round.at + ", " + pair[0] + ": the panel has no status line");
    assert.ok(pair[1].test(line.text), round.at + ", " + pair[0] + ": the control never reached "
     + "the bookmarklet, so this reading is the one before it. The line reads "
     + JSON.stringify(line.text));
    heights[one.seen.panel.height] = true;
   });
   assert.ok(Object.keys(heights).length > 1, round.at + ": the panel was "
    + Object.keys(heights)[0] + "px tall after all four of its lines, so nothing here read a "
    + "status line changing the height the corners are chosen against");
  });
 });

// dom_Form_AllowPaste takes the opposite decision: one corner, held by two sides, and no listener
// that would ever move it. Pinning it is what makes a later edit that gives it a placement of its
// own a change somebody chose rather than one nobody noticed.
test("the paste panel stays in the one corner it is seated in, at every width and offset", function () {
 assert.strictEqual(panels.paste.length, VIEWPORTS.length,
  "the paste panel reading should cover every viewport, it covered " + panels.paste.length);
 panels.paste.forEach(function (round) {
  var first = null;
  round.rounds.forEach(function (one) {
   var seen = one.seen;
   assert.ok(seen.panel, round.at + ", " + one.when + ": the panel is not there");
   assert.strictEqual(seen.corner, "top right",
    round.at + ", " + one.when + ": the panel is in the " + seen.corner + " corner");
   assert.deepStrictEqual({ top: seen.sides.top, right: seen.sides.right },
    { top: "12px", right: "12px" }, round.at + ", " + one.when + ": the panel holds itself by "
    + JSON.stringify(seen.sides));
   if (!first) {
    first = seen.panel;
    return;
   }
   assert.deepStrictEqual(
    { left: Math.round(seen.panel.left), top: Math.round(seen.panel.top) },
    { left: Math.round(first.left), top: Math.round(first.top) },
    round.at + ", " + one.when + ": the panel moved to " + box(seen.panel) + " from "
    + box(first));
  });
 });
});

// What the panel says it did, which is the sentence this page's two handlers and one unselectable
// paragraph add up to, and what it says it let through once the page has refused something.
test("the paste panel says what it cleared on this page, and what it let through", function () {
 panels.paste.forEach(function (round) {
  round.rounds.forEach(function (one) {
   assert.ok(one.seen.says.indexOf(PASTE_CLEARED) >= 0, round.at + ", " + one.when + ": the panel "
    + "reads " + JSON.stringify(one.seen.says));
   assert.strictEqual(one.seen.buttons.length, 1, round.at + ", " + one.when + ": the panel "
    + "carries " + one.seen.buttons.length + " button(s)");
   assert.strictEqual(one.seen.buttons[0].text, "Done", round.at + ", " + one.when + ": the "
    + "button reads " + JSON.stringify(one.seen.buttons[0].text));
  });
  var after = round.rounds.filter(function (one) {
   return one.when === "after the right click it let through";
  })[0];
  assert.ok(after, round.at + ": the reading after the right click is missing");
  assert.ok(/Let through 1 blocked event\(s\): contextmenu/.test(after.seen.says), round.at
   + ": the right click never reached the bookmarklet, so the panel is the one before it. It "
   + "reads " + JSON.stringify(after.seen.says));
 });
});

// A panel inside the window can still be a panel whose last line is not, and a line painted past
// the edge is a line nobody reads. Both panels cap their width at 330px, which is wider than the
// phone width's column, so this is the reading that says the cap still leaves the words somewhere.
test("both form panels keep every line and button of their own inside the window", function () {
 var out = [];
 [["draft", panels.draft], ["paste", panels.paste]].forEach(function (pair) {
  pair[1].forEach(function (round) {
   round.rounds.forEach(function (one) {
    var parts = one.seen.lines.concat(one.seen.buttons);
    assert.ok(parts.length > 1, round.at + ", " + one.when + ": the " + pair[0] + " panel holds "
     + parts.length + " part(s), so this reading is vacuous");
    parts.forEach(function (part) {
     if (part.inside) { return; }
     out.push(round.at + ", " + one.when + ", the " + pair[0] + " panel: "
      + JSON.stringify(part.text.slice(0, 40)) + " lands at " + box(part) + ", outside a "
      + one.seen.viewport.width + "x" + one.seen.viewport.height + " window");
    });
   });
  });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// Both panels fix their colours and read no scheme, so a reader who asked for the other one is
// shown the same face. That is allowed - the face is opaque and carries its own words - but it is
// only allowed while the face reads on what the page paints behind it, which is what this asks, in
// each scheme rather than in the one the values were chosen in.
test("both form panels' words read on their own face, and their edge on the page behind them",
 function () {
  assert.strictEqual(panels.schemes.length, PANEL_SCHEMES.length,
   "the scheme reading should cover every scheme, it covered " + panels.schemes.length);
  var thin = [];
  panels.schemes.forEach(function (round) {
   ["draft", "paste"].forEach(function (which) {
    var seen = round[which];
    assert.ok(seen.panel, round.scheme + ", the " + which + " panel is not there");
    var face = rgbOf(seen.colour.background);
    assert.ok(face, round.scheme + ", the " + which + " panel paints no opaque face: "
     + seen.colour.background);
    seen.lines.concat(seen.buttons).forEach(function (part) {
     var on = rgbOf(part.background) || face;
     var got = contrastOf(rgbOf(part.color), on);
     if (got < PANEL_TEXT_CONTRAST) {
      thin.push(round.scheme + ", the " + which + " panel: "
       + JSON.stringify(part.text.slice(0, 40)) + " is rgb(" + rgbOf(part.color) + ") on rgb("
       + on + "), a contrast of " + got + ":1, under the " + PANEL_TEXT_CONTRAST + " a run of "
       + "words owes the surface it is painted on");
     }
    });
    var edge = rgbOf(seen.colour.border);
    assert.ok(edge, round.scheme + ", the " + which + " panel has no edge colour");
    Object.keys(seen.colour.behind).forEach(function (side) {
     var behind = rgbOf(seen.colour.behind[side]);
     if (!behind) { return; }
     var got = contrastOf(edge, behind);
     if (got < PANEL_EDGE_CONTRAST) {
      thin.push(round.scheme + ", the " + which + " panel: the edge " + side + " it is rgb(" + edge
       + ") on the rgb(" + behind + ") the page paints, a contrast of " + got + ":1, under the "
       + PANEL_EDGE_CONTRAST + " an edge that is a panel's whole outline owes what is behind it");
     }
    });
   });
  });
  assert.deepStrictEqual(thin, [], JSON.stringify(thin, null, 1));
 });

// And that neither of them changed with the scheme, which is the premise the reading above rests
// on: a panel that did follow the scheme would need reading on both of its own faces instead.
test("neither form panel's colours change with the scheme, because neither reads it", function () {
 var light = panels.schemes.filter(function (r) { return r.scheme === "light"; })[0];
 var dark = panels.schemes.filter(function (r) { return r.scheme === "dark"; })[0];
 assert.ok(light && dark, "both schemes should have been read");
 ["draft", "paste"].forEach(function (which) {
  assert.deepStrictEqual(
   { color: dark[which].colour.color, background: dark[which].colour.background,
     border: dark[which].colour.border },
   { color: light[which].colour.color, background: light[which].colour.background,
     border: light[which].colour.border },
   "the " + which + " panel's own colours differ between the two schemes, which nothing in its "
   + "file reads");
 });
});

// ----------------------------------------------------------------------------------------------- //
// The practice form's pair of fields, either side of its own breakpoint
// ----------------------------------------------------------------------------------------------- //

// A breakpoint is only read where it is, and the three widths everything above is read at are
// nowhere near this one. The rule's own comment says one column again below 560px; a max-width
// query matches the width it names, so until 12.20.2026 the pair collapsed at 560px instead - two
// cells of 240px each given up at a width where the longest value either holds, an email address at
// 16px, measures about 170px. The pair of widths is the whole of the reading: 560px says the
// breakpoint has not come up, 559px says it has not gone down.
test("the practice form's pair of fields is two columns at 560px and one column below it",
 function () {
  assert.strictEqual(fields.rows.length, FIELD_ROW_WIDTHS.length,
   FIELD_ROW + " should be read at every width either side of its breakpoint, it was read at "
   + fields.rows.length);
  fields.rows.forEach(function (one) {
   var seen = one.seen;
   assert.ok(seen, one.at + ": " + FIELD_ROW + " is not on the page, so this reading is vacuous");
   assert.strictEqual(seen.kids.length, 2,
    one.at + ": " + FIELD_ROW + " holds " + seen.kids.length + " cell(s), so a column count reads "
    + "nothing about where its fields sit");
   assert.strictEqual(seen.tracks, one.cells,
    one.at + ": " + FIELD_ROW + " computes grid-template-columns as "
    + JSON.stringify(seen.columns) + ", which is " + seen.tracks + " column(s) rather than "
    + one.cells + ". The row paints " + seen.width + "px wide");
   // And where the cells land, because a rule that still says two columns can still stack them.
   if (one.cells === 2) {
    assert.strictEqual(seen.kids[0].top, seen.kids[1].top,
     one.at + ": the two cells are meant to sit side by side and their tops are "
     + seen.kids[0].top + " and " + seen.kids[1].top);
    assert.ok(seen.kids[1].left > seen.kids[0].left,
     one.at + ": the second cell starts at " + seen.kids[1].left + ", not to the right of the "
     + "first at " + seen.kids[0].left);
   } else {
    assert.ok(seen.kids[1].top > seen.kids[0].top,
     one.at + ": the two cells are meant to be stacked and their tops are " + seen.kids[0].top
     + " and " + seen.kids[1].top);
    assert.strictEqual(seen.kids[0].left, seen.kids[1].left,
     one.at + ": the stacked cells start at " + seen.kids[0].left + " and " + seen.kids[1].left);
   }
  });
 });

// The other half of the same question. The reading above says which width lays the pair out in two
// columns; this one says whether two columns is a width the pair's own text fits in, which is the
// reason the breakpoint is where it is. Both cells are read at both widths: a label or a value that
// needs more room than its cell gives it is clipped, a label that wrapped has gone to a second line
// the layout did not allow for, and a cell that fits its value with nothing to spare is the reading
// that would say 240px is too narrow after all.
test("neither field in the pair is clipped, and the 560px cells have room to spare", function () {
 var tight = [];
 fields.rows.forEach(function (one) {
  assert.ok(one.seen, one.at + ": " + FIELD_ROW + " is not on the page");
  one.seen.kids.forEach(function (kid, i) {
   var where = one.at + ", cell " + (i + 1);
   assert.ok(kid.label && kid.field, where + ": the cell holds no label or no field");
   [["label", kid.label], ["value", kid.field]].forEach(function (pair) {
    if (pair[1].scrollWidth > pair[1].room + 1) {
     tight.push(where + ": the " + pair[0] + " " + JSON.stringify(pair[1].text) + " needs "
      + pair[1].scrollWidth + "px of room and is given " + pair[1].room);
    }
   });
   if (kid.label.height > kid.label.line * 1.5) {
    tight.push(where + ": the label " + JSON.stringify(kid.label.text) + " is "
     + kid.label.height + "px tall against a line of " + kid.label.line + ", so it wrapped");
   }
   if (one.cells !== 2) { return; }
   var spare = kid.field.room - kid.field.needs;
   if (spare < FIELD_ROW_SPARE) {
    tight.push(where + ": " + JSON.stringify(kid.field.text) + " measures " + kid.field.needs
     + "px in a field given " + kid.field.room + "px, " + spare + "px to spare, and a cell is "
     + kid.width + "px wide");
   }
  });
 });
 assert.deepStrictEqual(tight, [], tight.join("\n"));
});

// ----------------------------------------------------------------------------------------------- //
// The panels seated in a corner, on the pages they are run on
// ----------------------------------------------------------------------------------------------- //

// The reading the 12.13.2026 review had to take by hand, and the one that separates a panel which
// merely sits over a link from one which takes its click. Both are true of a badge covering
// article.html's footer link; only the second is a defect, and nothing in this file could tell
// them apart, so dom_Edit_ToggleDesignMode passed test-bm.json, npm test and every panel reading
// above while swallowing the one click that page offers.
//
// It is asked of the readings where the panel covers something, because that is the only case it
// has anything to say about, and the count of those is asserted per bookmarklet: a fixture edited
// until no panel covers any control would leave this passing while reading nothing.
test("no seated panel takes a click aimed at a control of the page under it", function () {
 assert.strictEqual(seated.panels.length, SEATED_PANELS.length * VIEWPORTS.length,
  "the seated panel reading should cover every panel at every viewport, it covered "
  + seated.panels.length);
 var covered = {};
 var taken = [];
 seated.panels.forEach(function (round) {
  covered[round.which] = covered[round.which] || 0;
  round.rounds.forEach(function (one) {
   var seen = one.seen;
   assert.ok(seen.panel, round.at + ", " + one.when + ": the panel is not there");
   seen.controls.forEach(function (control) {
    if (!control.covered) { return; }
    covered[round.which]++;
    if (control.atIsSelf && !control.atIsPanel) { return; }
    taken.push(round.at + ", " + one.when + ": the panel covers " + control.covered.w + "x"
     + control.covered.h + " of " + control.where + " " + JSON.stringify(control.text)
     + ", and what answers at " + control.centre.x + "," + control.centre.y + " is "
     + (control.atIsPanel ? "the panel itself" : control.at) + ". Panel " + box(seen.panel)
     + ", the control " + box(control));
   });
  });
 });
 Object.keys(covered).forEach(function (which) {
  assert.ok(covered[which] > 0, which + " covered no control of its page in any reading, so "
   + "nothing here read whether it takes a click");
 });
 assert.deepStrictEqual(taken, [], JSON.stringify(taken, null, 1));
});

// The stop a row asks for, read rather than assumed. The reading above is asked of the readings
// where the panel covers something, so a row whose panel covers nothing anywhere would leave it
// asserting that nothing threw - and at rest and at the end of the page the reader view covers
// nothing at any of the three widths, which is the state this row was added to end.
//
// The band is the panel's own left and right edges, and a document scroll moves nothing sideways,
// so a width where nothing of the page overlaps that band is a width where no stop could ever help
// rather than a stop nobody took. article.html at 1280px is that width: the reader view leaves the
// article as a 680px column with margin: 0 auto, which puts its right edge at 980 while the panel
// starts at 916, and no link in the column has a line box whose centre is in the 64px between them.
// At 880px the same column reaches 780 against a panel starting at 516, and the stop brings a link
// there; at 400px the column is the width of the window and the stop brings one of four.
// So the two facts are read against each other - where a control could be brought it was brought
// and the panel covers one, and where none could the panel covers none at any of the stops - and
// the row as a whole has to reach a covered control at one width, or it reads what it replaced.
test("the stop each seated row asks for puts a control of its page in the panel's band",
 function () {
  var asking = SEATED_PANELS.filter(function (one) { return one.bring; });
  var took = seated.panels.filter(function (round) { return round.bring; });
  assert.strictEqual(took.length, asking.length * VIEWPORTS.length,
   "every row asking for a stop should take one at every viewport, " + took.length + " of "
   + (asking.length * VIEWPORTS.length) + " did");
  var reached = [];
  took.forEach(function (round) {
   var stop = round.rounds[round.rounds.length - 1];
   assert.ok(stop.seen.panel,
    round.at + ", " + round.which + ": the panel is not there after the stop");
   assert.ok(round.brought,
    round.at + ", " + round.which + ": no stop was taken");
   var brought = round.brought.brought;
   if (brought) {
    var covered = stop.seen.controls.filter(function (control) { return control.covered; });
    assert.ok(covered.length > 0, round.at + ", " + round.which + ": the stop scrolled "
     + JSON.stringify(brought.what) + " " + JSON.stringify(brought.text) + " to " + brought.to
     + " and the panel at " + box(stop.seen.panel) + " covers no control of the page, so this "
     + "row reads nothing the two stops above it do not");
    reached.push(round.at);
    return;
   }
   var anywhere = [];
   round.rounds.forEach(function (one) {
    one.seen.controls.forEach(function (control) {
     if (control.covered) { anywhere.push(one.when + ": " + control.where); }
    });
   });
   assert.deepStrictEqual(anywhere, [], round.at + ", " + round.which + ": the stop reports "
    + JSON.stringify(round.brought.why) + ", and the panel covers " + anywhere.join(", ")
    + " all the same, so one of the two readings is wrong");
  });
  assert.ok(reached.length > 0, "no width brought a control into any asking panel's band, so the "
   + "readings above are back where they were before the row was added");
 });

// A panel inside the window can still paint a line past its own edge, which is a line painted on
// the page rather than on the face it was written for. The form panels above are read against the
// window; these are read against the panel's own border box, which is the stricter of the two and
// the one a reader sees.
test("every line and button of every seated panel fits the panel's own box", function () {
 var out = [];
 seated.panels.forEach(function (round) {
  round.rounds.forEach(function (one) {
   var parts = one.seen.lines.concat(one.seen.buttons);
   assert.ok(parts.length > 1, round.at + ", " + one.when + ": the panel holds " + parts.length
    + " part(s), so this reading is vacuous");
   parts.forEach(function (part) {
    if (part.inPanel) { return; }
    out.push(round.at + ", " + one.when + ": " + JSON.stringify(part.text.slice(0, 40))
     + " lands at " + box(part) + ", outside the panel's own " + box(one.seen.panel));
   });
  });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// And where inside that box the words start, which the reading above cannot see: a line's box is the
// whole of the panel's face whichever way the words in it are aligned, so a panel that aligned its
// lines to its other side would paint every word somewhere else and pass everything here.
//
// The word count panel is why this is read. It aligns its own last line - its three buttons - to the
// right edge it is seated against, which is what put that band clear of the prose column underneath
// it, and every line of words asks the left alignment back one line at a time. Drop that and the
// figures read down the panel's right edge: the hit test above would still pass, since the band is
// where it was, and so would the box reading, since every line still sits inside the panel. All four
// panels lay their words against the left content edge, so the rule is read off the panels rather
// than written per row, and a panel that starts aligning its words some other way is a change to
// state here rather than one to find in a screenshot.
test("every line of words in a seated panel starts at the panel's own content edge", function () {
 var out = [];
 var read = 0;
 seated.panels.forEach(function (round) {
  round.rounds.forEach(function (one) {
   one.seen.lines.forEach(function (line) {
    if (line.wordsAt === null) { return; }
    read++;
    if (line.align !== "left") {
     out.push(round.at + ", " + one.when + ": " + JSON.stringify(line.text.slice(0, 40))
      + " is aligned " + line.align);
     return;
    }
    if (Math.abs(line.wordsAt - one.seen.panel.contentLeft) <= 1) { return; }
    out.push(round.at + ", " + one.when + ": " + JSON.stringify(line.text.slice(0, 40))
     + " starts its words at " + Math.round(line.wordsAt) + ", "
     + Math.round(line.wordsAt - one.seen.panel.contentLeft) + "px from the panel's content edge "
     + Math.round(one.seen.panel.contentLeft) + ", in the panel at " + box(one.seen.panel));
   });
  });
 });
 assert.ok(read >= SEATED_PANELS.length * VIEWPORTS.length, "every panel should have a line of "
  + "words to read at every viewport, " + read + " line(s) were read");
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// And the other half of the pointer-events answer: a box that takes no clicks has to hand them
// back to its own buttons, or the panel is a readout nobody can turn off. The names are pinned
// because a button added or renamed changes what a reader is offered, and the hit test is walked
// through the shadow root, since the document answers the host for every point inside one.
test("each seated panel's own buttons answer at their own centres", function () {
 seated.panels.forEach(function (round) {
  round.rounds.forEach(function (one) {
   assert.deepStrictEqual(one.seen.buttons.map(function (b) { return b.text; }), round.buttons,
    round.at + ", " + one.when + ": the panel carries "
    + JSON.stringify(one.seen.buttons.map(function (b) { return b.text; })));
   one.seen.buttons.forEach(function (button) {
    assert.ok(button.atIsSelf, round.at + ", " + one.when + ": " + JSON.stringify(button.text)
     + " is at " + box(button) + ", and what answers at its own centre is " + button.at);
   });
  });
 });
});

// And what answering does, for the three the reading above only hit-tests. Wider steps the column,
// Undo lowers the count and hands the page back the values it had, and Done takes the panel away
// and leaves the column a reader asked for - which is the one of the three that is a choice rather
// than a reversal, so a Done that cleaned up after itself would be the defect.
test("the reader view's Undo, Wider and Done each do their own job at their own centre",
 function () {
  assert.strictEqual(pressed.presses.length, pressed.buttons.length * VIEWPORTS.length,
   "every button should be pressed at every viewport, " + pressed.presses.length + " of "
   + (pressed.buttons.length * VIEWPORTS.length) + " were");
  pressed.presses.forEach(function (one) {
   var where = one.at + ", " + one.which;
   assert.ok(one.where, where + ": the button was never found to press");
   assert.ok(one.before.is, where + ": the run left no column of its own to read");
   assert.deepStrictEqual({ maxWidth: one.before.maxWidth, fontSize: one.before.fontSize,
    padding: one.before.padding }, READER_COLUMN,
    where + ": the read left the column at " + JSON.stringify(one.before.maxWidth) + "/"
    + one.before.fontSize + "/" + one.before.padding);
   assert.ok(one.before.hidden > 0, where + ": the read hid nothing, so no press reads anything");

   if (one.which === "Wider") {
    assert.strictEqual(one.after.maxWidth, READER_WIDER, where + ": the column is "
     + one.after.maxWidth + " rather than " + READER_WIDER);
    assert.ok(one.says && one.says.indexOf("The column is " + READER_WIDER + " wide") >= 0,
     where + ": the panel says " + JSON.stringify(one.says));
   } else if (one.which === "Undo") {
    assert.strictEqual(one.after.hidden, 0, where + ": " + one.after.hidden
     + " block(s) are still hidden");
    assert.strictEqual(one.after.is, null, where + ": the read's own column is still on the page");
    assert.deepStrictEqual({ maxWidth: one.after.maxWidth, fontSize: one.after.fontSize,
     padding: one.after.padding }, { maxWidth: one.itself.maxWidth,
      fontSize: one.itself.fontSize, padding: one.itself.padding },
     where + ": the article is at " + JSON.stringify(one.after.maxWidth) + "/"
     + one.after.fontSize + "/" + one.after.padding + " against the page's own "
     + one.itself.maxWidth + "/" + one.itself.fontSize + "/" + one.itself.padding);
    assert.ok(one.says && one.says.indexOf("Hidden: 0") >= 0, where + ": the panel says "
     + JSON.stringify(one.says));
    assert.strictEqual(one.after.hosts, 1, where + ": Undo took the panel away");
   } else {
    assert.strictEqual(one.after.hosts, 0, where + ": " + one.after.hosts
     + " panel host(s) are still on the page");
    assert.strictEqual(one.says, null, where + ": the panel is still painted");
    assert.ok(one.after.is, where + ": Done took the column away with the panel");
    assert.deepStrictEqual({ maxWidth: one.after.maxWidth, fontSize: one.after.fontSize,
     padding: one.after.padding }, READER_COLUMN,
     where + ": Done left the column at " + JSON.stringify(one.after.maxWidth) + "/"
     + one.after.fontSize + "/" + one.after.padding);
   }
  });
 });

// ----------------------------------------------------------------------------------------------- //
// The QR panel's drawn surface, which is the one part of a seated panel a row above cannot read
// ----------------------------------------------------------------------------------------------- //

// Where the code is painted. The canvas is a fixed box inside a fixed panel, so a canvas wider than
// the face it sits on adds nothing to the page's scroll width and is simply cut - there is no
// scrollbar, no overflow and nothing in a screenshot to see, which is why this passed every reading
// above while losing the right edge of the code. So the geometry is read of every round that
// painted anything rather than of the two meant to paint: an address the cap should have refused
// and drew anyway is read here as the canvas it painted, at the figure the review measured.
test("the QR panel's drawn code paints inside its own face and inside the window", function () {
 assert.strictEqual(drawn.reads.length, QR_ROUNDS.length * VIEWPORTS.length,
  "every address should be read at every viewport, " + drawn.reads.length + " of "
  + (QR_ROUNDS.length * VIEWPORTS.length) + " were");
 var out = [];
 drawn.reads.forEach(function (read) {
  var seen = read.seen;
  assert.ok(seen.panel, read.at + ": the panel is not there");
  assert.ok(seen.canvas, read.at + ": the panel carries no canvas");
  assert.strictEqual(read.href, read.round.bytes || QR_BASE - 3,
   read.at + ": the address is " + read.href + " byte(s) long");
  if (read.round.draws) {
   assert.strictEqual(seen.version, read.round.version, read.at + ": the panel says "
    + JSON.stringify(seen.says));
   assert.ok(seen.canvas.pixels > 0, read.at + ": nothing was drawn");
   assert.ok(seen.scale >= QR_LEAST, read.at + ": a module is " + seen.scale + "px");
  }
  // Every round that painted anything, not only the two meant to: a canvas the cap let through on
  // an address it should have refused is a canvas past the face, and this is the reading that says
  // so. The refusal reading below says the same thing from the other side, and the pair is what
  // makes each of them answerable on its own.
  if (!seen.canvas.width && !seen.canvas.height) { return; }
  if (seen.canvas.width > QR_CAP) {
   out.push(read.at + ": the canvas is " + seen.canvas.width + "px against the panel's "
    + QR_CAP + "px face");
  }
  if (seen.canvas.left < seen.panel.contentLeft - 1
   || seen.canvas.right > seen.panel.contentRight + 1) {
   out.push(read.at + ": the canvas runs " + Math.round(seen.canvas.left) + " to "
    + Math.round(seen.canvas.right) + " on a face of " + Math.round(seen.panel.contentLeft)
    + " to " + Math.round(seen.panel.contentRight));
  }
  if (seen.canvas.left < -1 || seen.canvas.top < -1
   || seen.canvas.right > seen.viewport.width + 1
   || seen.canvas.bottom > seen.viewport.height + 1) {
   out.push(read.at + ": the canvas runs " + Math.round(seen.canvas.left) + ","
    + Math.round(seen.canvas.top) + " to " + Math.round(seen.canvas.right) + ","
    + Math.round(seen.canvas.bottom) + " in a window of " + seen.viewport.width + "x"
    + seen.viewport.height);
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// And what is painted on it, which is the half that says the code can still be read. A cut canvas
// loses its right quiet zone first and a column or four of the code with it, so the border and the
// three squares a camera finds the code by are what this asks for rather than the picture as a
// whole.
test("every drawn code keeps its quiet zone clean and its three corner squares whole", function () {
 var out = [];
 var read = 0;
 drawn.reads.forEach(function (one) {
  if (!one.round.draws) { return; }
  read++;
  assert.ok(one.seen.quiet, one.at + ": the canvas could not be read");
  if (one.seen.quiet.dark) {
   out.push(one.at + ": " + one.seen.quiet.dark + " dark pixel(s) in the "
    + one.seen.quiet.band + "px quiet zone");
  }
  assert.strictEqual(one.seen.corners.length, 3,
   one.at + ": " + one.seen.corners.length + " corner(s) were read");
  one.seen.corners.forEach(function (corner) {
   if (corner.wrong) {
    out.push(one.at + ": the " + corner.what + " corner square has " + corner.wrong
     + " module(s) of 49 wrong");
   }
  });
 });
 assert.ok(read >= 2 * VIEWPORTS.length, "a drawn code should be read at every viewport for both "
  + "addresses that draw one, " + read + " were");
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// The other half of the 12.31.2026 finding, and the one a reader pays for: Draw again on an address
// the panel has nothing to draw for used to leave the code of the address before it on the canvas,
// under a sentence saying there was none. A phone pointed at that code opens the page its reader has
// already left. So an address the cap refuses paints nothing at all, and the sentence stands alone.
test("an address the cap cannot draw leaves the canvas empty and its sentence alone", function () {
 var out = [];
 var read = 0;
 drawn.reads.forEach(function (one) {
  if (one.round.draws) { return; }
  read++;
  var seen = one.seen;
  if (seen.canvas.pixels || seen.canvas.width || seen.canvas.height) {
   out.push(one.at + ": the canvas is " + seen.canvas.width + "x" + seen.canvas.height
    + " painted from " + seen.canvas.pixels + " pixel(s) of its own");
  }
  if (seen.version) {
   out.push(one.at + ": the panel still reports version " + seen.version);
  }
  if (seen.says.indexOf(QR_TOO_LONG) < 0) {
   out.push(one.at + ": the panel says " + JSON.stringify(seen.says));
  }
  if (seen.says.join(" ").indexOf("Point a phone camera") >= 0) {
   out.push(one.at + ": the panel still offers the code to a camera");
  }
 });
 assert.strictEqual(read, 3 * VIEWPORTS.length, "the three addresses the cap refuses should be "
  + "read at every viewport, " + read + " were");
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// ----------------------------------------------------------------------------------------------- //
// The find and replace panel, and the two kinds of part no panel here had before it
// ----------------------------------------------------------------------------------------------- //

// Every part of the panel inside its own box, and inside the face that box lays its words on. The
// cap is read from both sides a cap goes wrong on - the figure it allows, and what the box paints
// inside it - and the figure is read through the page's own box-sizing rather than asserted flat:
// these elements sit in a shadow root, so a 330px cap paints a 352px border box once the 10px
// padding and the 1px edge are laid on either side, whatever the page's own sheet says.
//
// The two fields are why the room is read as well as the box. They are 300px against a content face
// of 330px, which is 314px of border box in a 330px face and 16px to spare, and a field that grew by
// a padding would be the first part of this panel to paint on the page rather than on its own face.
test("every part of the find and replace panel paints inside its own box, at every width and in "
 + "both schemes", function () {
  assert.strictEqual(finder.reads.length, FIND_PAGES.length * VIEWPORTS.length
   * PANEL_SCHEMES.length, "the panel should be read on both pages at every viewport in both "
   + "schemes, it was read " + finder.reads.length + " time(s)");
  var out = [];
  var widths = [];
  finder.reads.forEach(function (round) {
   round.rounds.forEach(function (one) {
    var seen = one.seen;
    var where = round.at + ", " + one.when;
    assert.ok(seen.panel, where + ": the panel is not there");
    assert.strictEqual(seen.scheme, round.scheme, where + ": the page was served the "
     + seen.scheme + " scheme");
    assert.strictEqual(seen.panel.boxSizing, "content-box", where + ": the panel computes "
     + seen.panel.boxSizing + ", so the figures below are read against the wrong box");
    assert.strictEqual(seen.panel.contentWidth, FIND_CAP, where + ": the panel's face is "
     + seen.panel.contentWidth + "px against the " + FIND_CAP + "px its file caps it at");
    assert.ok(seen.panel.inWindow, where + ": the panel at " + box(seen.panel) + " is outside the "
     + seen.viewport.width + "x" + seen.viewport.height + " window");
    assert.strictEqual(seen.panel.insetRight, FIND_INSET, where + ": the panel's right edge is "
     + seen.panel.insetRight + "px from the window rather than the " + FIND_INSET + "px it seats "
     + "itself at");
    assert.strictEqual(seen.panel.insetBottom, FIND_INSET, where + ": the panel's bottom edge is "
     + seen.panel.insetBottom + "px from the window rather than the " + FIND_INSET + "px it seats "
     + "itself at");
    widths.push(seen.panel.width);

    var parts = seen.lines.concat(seen.fields, seen.options, seen.buttons);
    assert.strictEqual(parts.length, FIND_PARTS, where + ": the panel holds " + parts.length
     + " part(s) rather than " + FIND_PARTS + ", so the readings below are not of the panel they "
     + "were written for");
    assert.deepStrictEqual(seen.lines.map(function (line) { return line.text; }), FIND_LINES,
     where + ": the panel's lines read " + JSON.stringify(seen.lines.map(function (line) {
      return line.text;
     })));
    assert.deepStrictEqual(seen.fields.map(function (field) { return field.placeholder; }),
     FIND_FIELDS, where + ": the panel's fields are "
     + JSON.stringify(seen.fields.map(function (field) { return field.placeholder; })));
    assert.deepStrictEqual(seen.options.map(function (row) { return row.option.label; }),
     FIND_OPTIONS, where + ": the panel's options are "
     + JSON.stringify(seen.options.map(function (row) { return row.option.label; })));
    assert.deepStrictEqual(seen.buttons.map(function (one) { return one.text; }), FIND_BUTTONS,
     where + ": the panel's buttons are "
     + JSON.stringify(seen.buttons.map(function (one) { return one.text; })));

    parts.forEach(function (part) {
     if (part.inPanel && part.inContent) { return; }
     out.push(where + ": " + JSON.stringify((part.text || part.placeholder || "").slice(0, 40))
      + " lands at " + box(part.rect) + ", " + (part.inPanel ? "past the panel's content edge "
       + Math.round(seen.panel.contentRight) + " by " + part.pastContentRight + "px"
       : "outside the panel's own " + box(seen.panel)));
    });
    seen.fields.forEach(function (field) {
     if (!field.clipped) { return; }
     out.push(where + ": the " + JSON.stringify(field.placeholder) + " field clips what it shows, "
      + field.needs + "px of text in " + field.room + "px of room");
    });
   });
  });
  // One width at all of them, because the panel is at its cap at all of them: 400px less the two
  // insets is 376, which is wider than the box, so the cap rather than the window is what sizes it.
  assert.strictEqual(new Set(widths).size, 1, "the panel is " + Array.from(new Set(widths)).join(", ")
   + "px wide across the readings, and its cap is inside the narrowest window read, so one width "
   + "is expected at all of them");
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// Where inside that box each kind of part starts its words. The panel aligns its own last line - the
// buttons - to the right edge it is seated against, so every other line asks the left alignment
// back, and the two new kinds ask it in two new ways.
//
// A field's words are placed rather than measured, so the alignment it computed is the half that
// carries the reading: text-align inherits, the panel's own is right, and a field that did not reset
// it would paint what a reader types against the field's right edge while every word above it reads
// from the left. The 7px is the field's own 1px edge and 6px padding, which is the one place a word
// in this panel is meant to start short of the content edge.
//
// An option row owes the edge through its label, and its words past the box that label holds: 13px
// of checkbox and 6px of margin, read off the box rather than written down, so a browser that draws
// a checkbox at another size reads as a row that behaved.
test("every line, field and option row of the find and replace panel starts at its content edge",
 function () {
  var out = [];
  var read = 0;
  finder.reads.forEach(function (round) {
   round.rounds.forEach(function (one) {
    var seen = one.seen;
    var where = round.at + ", " + one.when;
    var edge = seen.panel.contentLeft;

    seen.lines.forEach(function (line) {
     if (line.wordsAt === null) {
      out.push(where + ": " + JSON.stringify(line.text.slice(0, 40)) + " has no words to read");
      return;
     }
     read++;
     if (line.align !== "left") {
      out.push(where + ": " + JSON.stringify(line.text.slice(0, 40)) + " is aligned " + line.align);
      return;
     }
     if (Math.abs(line.wordsAt - edge) <= TOUCH) { return; }
     out.push(where + ": " + JSON.stringify(line.text.slice(0, 40)) + " starts its words at "
      + Math.round(line.wordsAt) + ", " + Math.round(line.wordsAt - edge) + "px from the panel's "
      + "content edge " + Math.round(edge));
    });

    seen.fields.forEach(function (field) {
     read++;
     if (field.align === "right" || field.align === "end") {
      out.push(where + ": the " + JSON.stringify(field.placeholder) + " field is aligned "
       + field.align + ", so what a reader types reads from the panel's other side");
      return;
     }
     if (field.direction !== "ltr") {
      out.push(where + ": the " + JSON.stringify(field.placeholder) + " field reads "
       + field.direction);
      return;
     }
     if (Math.abs(field.rect.left - edge) > TOUCH) {
      out.push(where + ": the " + JSON.stringify(field.placeholder) + " field starts at "
       + Math.round(field.rect.left) + ", " + Math.round(field.rect.left - edge) + "px from the "
       + "panel's content edge " + Math.round(edge));
      return;
     }
     var inset = field.wordsAt - field.rect.left;
     if (inset >= 0 && inset <= 8) { return; }
     out.push(where + ": the " + JSON.stringify(field.placeholder) + " field starts its words "
      + Math.round(inset) + "px into a box whose own edge and padding come to 7px");
    });

    seen.options.forEach(function (row) {
     read++;
     if (row.align !== "left" || row.option.labelAlign !== "left") {
      out.push(where + ": the " + JSON.stringify(row.option.label) + " row is aligned "
       + row.align + " and its label " + row.option.labelAlign);
      return;
     }
     if (Math.abs(row.option.labelAt - edge) > TOUCH) {
      out.push(where + ": the " + JSON.stringify(row.option.label) + " row's label starts at "
       + Math.round(row.option.labelAt) + ", " + Math.round(row.option.labelAt - edge) + "px from "
       + "the panel's content edge " + Math.round(edge));
      return;
     }
     if (!row.option.tickRect) {
      out.push(where + ": the " + JSON.stringify(row.option.label) + " row holds no box");
      return;
     }
     if (row.wordsAt === null) {
      out.push(where + ": the " + JSON.stringify(row.option.label) + " row has no words to read");
      return;
     }
     var past = row.wordsAt - row.option.tickRect.right;
     if (Math.abs(past - 6) <= TOUCH) { return; }
     out.push(where + ": the " + JSON.stringify(row.option.label) + " row starts its words "
      + Math.round(past) + "px past its own box, rather than the 6px margin the box carries");
    });
   });
  });
  assert.ok(read >= FIND_PARTS - FIND_BUTTONS.length, "every part but the buttons should have been "
   + "read, " + read + " were");
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// The whole of how this panel leaves the page a reader's: pointer-events: none on the box, auto on
// each of its eight controls. The box is sampled everywhere it paints no control of its own, so a
// panel that took its pointer events back - or a part that grew into the gaps - reads as a point the
// page no longer answers at rather than as a screenshot nobody took. The panel's own geometric
// centre is named on its own, because it is the point a reader would call the middle of it.
test("the find and replace panel's box gives back every point it paints no control on", function () {
 var out = [];
 finder.reads.forEach(function (round) {
  round.rounds.forEach(function (one) {
   var seen = one.seen;
   var where = round.at + ", " + one.when;
   assert.strictEqual(seen.panel.pointerEvents, "none", where + ": the panel's box computes "
    + seen.panel.pointerEvents);
   assert.ok(seen.box.tested > 20, where + ": only " + seen.box.tested + " point(s) of the box are "
    + "clear of its own controls, so this reading is vacuous");
   if (seen.box.toPanel > 0) {
    out.push(where + ": " + seen.box.toPanel + " of " + seen.box.tested + " point(s) the panel "
     + "paints no control on answer as the panel, first at "
     + JSON.stringify(seen.box.taken.slice(0, 3)));
   }
   if (seen.box.centre.onOwnControl) { return; }
   if (seen.box.centre.isPanel) {
    out.push(where + ": the panel's own centre " + seen.box.centre.x + "," + seen.box.centre.y
     + " answers " + seen.box.centre.at + " rather than the page under it");
   }
  });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// The bounded form of "no seated panel takes a click aimed at a control of the page under it", and
// the one reading in this file that states an exception to a rule rather than enforcing it. The
// block beside FIND_TAKEN says why: a panel holding fields a reader types into has to answer at
// every point of those fields, so the rows they paint on are the panel's while it is up, and the
// rule as written cannot be met by any panel of this shape.
//
// What is still checkable, and is the whole of what this asserts, is where the loss is allowed to
// happen. A control of the page lost at a point the panel paints one of its own controls on is this
// panel's stated cost, named by the part that answered and pinned reading by reading. A control lost
// anywhere else is a defect, and a different one from the reading above - that one samples the box
// on a grid, and a control small enough to sit between two samples would pass it while failing here.
test("the find and replace panel answers only for the page controls its own controls are painted "
 + "over", function () {
  var out = [];
  var taken = {};
  var read = 0;
  // Per page and width rather than per reading, because article.html at 400px shows no control at
  // all in the first screenful - its prose column pushes the four prose links and the footer link
  // below the fold - and the round scrolled to the end of the page is where that page's controls
  // come from. A pair that saw none at either round is a page that stopped having controls, which
  // would leave this asserting that nothing threw.
  var sawAt = {};
  finder.reads.forEach(function (round) {
   var pair = round.page + " @" + round.width + "px";
   if (!sawAt[pair]) { sawAt[pair] = 0; }
   round.rounds.forEach(function (one) {
    var seen = one.seen;
    var where = round.at + ", " + one.when;
    assert.ok(Array.isArray(seen.controls), where + ": the page's own controls were not read, so "
     + "this reading is of nothing");
    read += seen.controls.length;
    sawAt[pair] += seen.controls.length;
    seen.controls.forEach(function (control) {
     if (control.atIsSelf) { return; }
     var says = control.where + (control.text ? " " + JSON.stringify(control.text) : "")
      + " at " + control.centre.x + "," + control.centre.y;
     if (!control.atIsPanel) {
      out.push(where + ": " + says + " answers " + control.at + ", which is neither itself nor the "
       + "panel");
      return;
     }
     if (!control.onMine) {
      out.push(where + ": " + says + " answers the panel at a point it paints no control on, so "
       + "its box has taken its pointer events back");
      return;
     }
     if (!taken[where]) { taken[where] = []; }
     taken[where].push(says + " -> the " + JSON.stringify(control.onMine.text) + " "
      + control.onMine.kind);
    });
   });
  });
  assert.deepStrictEqual(Object.keys(sawAt).filter(function (pair) { return !sawAt[pair]; }), [],
   "every page should show a control at one of its two rounds, these showed none at either: "
   + JSON.stringify(sawAt));
  assert.ok(read > 50, "the page's controls should be read at every reading, " + read
   + " rectangle(s) were read in all");
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
  // And the cost itself, pinned: the six rounds that lose a control - three controls, each read in
  // both schemes - and the eighteen that lose none. A band or a field that grew would add a line
  // here; one that shrank would take a line away, and either is the panel's geometry having moved
  // under the block above.
  assert.deepStrictEqual(taken, FIND_TAKEN, "the page controls this panel answers for read "
   + JSON.stringify(taken, null, 1));
 });

// The geometry the exception above is the cost of, so that a band or a field growing back is caught
// by its own figure rather than only by the control it swallows. The fields are exact and the band
// is a ceiling, for the reason the block beside FIND_FIELD_BOX gives: 314px is a padding and an edge
// on 300px of room, and 236px is what four measured labels came to.
test("the find and replace panel's fields and buttons take no more of its face than they measured",
 function () {
  var out = [];
  finder.reads.forEach(function (round) {
   round.rounds.forEach(function (one) {
    var seen = one.seen;
    var where = round.at + ", " + one.when;
    seen.fields.forEach(function (field) {
     if (Math.round(field.rect.width) === FIND_FIELD_BOX) { return; }
     out.push(where + ": the " + JSON.stringify(field.placeholder) + " field is "
      + field.rect.width + "px of border box on the panel's " + seen.panel.contentWidth
      + "px face rather than the " + FIND_FIELD_BOX + "px it was measured at");
    });
    assert.ok(seen.band, where + ": the buttons band was not read");
    assert.strictEqual(seen.band.buttons, FIND_BUTTONS.length, where + ": the band is "
     + seen.band.buttons + " button(s) rather than " + FIND_BUTTONS.length);
    if (seen.band.width > FIND_BAND_MOST) {
     out.push(where + ": the buttons band is " + seen.band.width + "px of the panel's "
      + seen.panel.contentWidth + "px face, past the " + FIND_BAND_MOST + "px it was measured at");
    }
    if (seen.band.fromContentLeft < FIND_BAND_FROM) {
     out.push(where + ": the buttons band starts " + seen.band.fromContentLeft + "px past the "
      + "panel's content edge rather than the " + FIND_BAND_FROM + "px it was measured at, so it "
      + "reaches further into the page's column than the block beside FIND_TAKEN reads");
    }
   });
  });
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// And the other half of that answer: a box that takes no clicks has to hand them to its own
// controls, or the panel is a readout nobody can type into or turn off. Eight of them here against
// the three a seated panel has had, and the two kinds added are the two that need saying - a
// checkbox inherits pointer-events from the label it sits in rather than asking for them itself, so
// the box and the label are hit-tested separately.
test("each of the find and replace panel's own controls answers at its own centre", function () {
 var out = [];
 finder.reads.forEach(function (round) {
  round.rounds.forEach(function (one) {
   var seen = one.seen;
   var where = round.at + ", " + one.when;
   seen.buttons.concat(seen.fields).forEach(function (part) {
    if (part.hit.atIsSelf) { return; }
    out.push(where + ": " + JSON.stringify(part.text || part.placeholder) + " is at "
     + box(part.rect) + ", and what answers at its own centre " + part.hit.centre.x + ","
     + part.hit.centre.y + " is " + part.hit.at);
   });
   seen.options.forEach(function (row) {
    if (!row.option.labelHit.atIsSelf) {
     out.push(where + ": the " + JSON.stringify(row.option.label) + " label is at "
      + box(row.option.labelRect) + ", and what answers at its own centre is "
      + row.option.labelHit.at);
    }
    if (!row.option.tickHit || !row.option.tickHit.atIsSelf) {
     out.push(where + ": the " + JSON.stringify(row.option.label) + " box answers "
      + (row.option.tickHit ? row.option.tickHit.at : "nothing") + " at its own centre");
    }
   });
  });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// What answering does, for the four the reading above only hit-tests. Count reads the page without
// changing it, Replace all changes it and says what it changed, Undo writes the page's own words
// back and takes the matches off the running count, and Done takes the panel away and leaves the
// page as the reader left it - which is the one of the four that is a choice rather than a
// reversal, so a Done that put the words back would be the defect.
test("the find and replace panel's four buttons each do their own job at their own centre",
 function () {
  assert.strictEqual(finder.presses.length, FIND_BUTTONS.length,
   "every button should be pressed, " + finder.presses.length + " of " + FIND_BUTTONS.length
   + " were");
  finder.presses.forEach(function (press) {
   var where = "article.html, " + press.which;
   assert.ok(press.spot, where + ": the button was never found to press");
   assert.deepStrictEqual(press.before.fields,
    [{ placeholder: FIND_FIELDS[0], value: FIND_WORD },
     { placeholder: FIND_FIELDS[1], value: FIND_INTO }],
    where + ": the fields held " + JSON.stringify(press.before.fields) + " when the button was "
    + "pressed, so this press is not the one the reading is written for");

   if (press.which === "Count") {
    assert.strictEqual(press.afterH1, FIND_H1, where + ": the page's h1 reads "
     + JSON.stringify(press.afterH1) + ", and counting changes nothing");
    assert.ok(press.after.lines.indexOf("Matches: 1 in 1 place(s)") >= 0, where
     + ": the panel says " + JSON.stringify(press.after.lines));
    assert.ok(press.after.lines.indexOf("Counted the matches, nothing changed") >= 0, where
     + ": the panel says " + JSON.stringify(press.after.lines));
    assert.ok(press.after.lines.indexOf("Replaced: 0") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    assert.strictEqual(press.after.hosts, 1, where + ": the panel went away");
   } else if (press.which === "Replace all") {
    assert.strictEqual(press.beforeH1, FIND_H1, where + ": the page's h1 read "
     + JSON.stringify(press.beforeH1) + " before the press");
    assert.strictEqual(press.afterH1, FIND_H1_REPLACED, where + ": the page's h1 reads "
     + JSON.stringify(press.afterH1));
    assert.ok(press.after.lines.indexOf("Replaced 1 match(es) in 1 place(s)") >= 0, where
     + ": the panel says " + JSON.stringify(press.after.lines));
    assert.ok(press.after.lines.indexOf("Replaced: 1") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    assert.ok(press.after.lines.indexOf("Undo steps: 1") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    assert.strictEqual(press.after.hosts, 1, where + ": the panel went away");
   } else if (press.which === "Undo") {
    assert.strictEqual(press.beforeH1, FIND_H1_REPLACED, where + ": the replace this press is "
     + "meant to take back left the h1 reading " + JSON.stringify(press.beforeH1));
    assert.strictEqual(press.afterH1, FIND_H1, where + ": the page's h1 reads "
     + JSON.stringify(press.afterH1) + " rather than the words the page was served with");
    assert.ok(press.after.lines.indexOf("Put back 1 place(s)") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    // Replaced: 1 beside Undo steps: 0 would be the panel saying two things that cannot both hold.
    assert.ok(press.after.lines.indexOf("Replaced: 0") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    assert.ok(press.after.lines.indexOf("Undo steps: 0") >= 0, where + ": the panel says "
     + JSON.stringify(press.after.lines));
    assert.strictEqual(press.after.hosts, 1, where + ": the panel went away");
   } else {
    assert.strictEqual(press.after.hosts, 0, where + ": " + press.after.hosts
     + " panel host(s) are still on the page");
    assert.strictEqual(press.after.says, null, where + ": the panel is still painted");
    assert.strictEqual(press.afterH1, FIND_H1, where + ": Done left the h1 reading "
     + JSON.stringify(press.afterH1));
   }
  });
 });

// The option labels, pressed rather than hit-tested. A box sits inside its own label so that the
// words beside it toggle it the way the page's own forms do, and only the label asks for the pointer
// events back, so a label that answered a click and toggled nothing is the failure the second press
// separates from one that was never reached.
test("each find and replace option label toggles the box it holds, and toggles it back",
 function () {
  assert.strictEqual(finder.ticks.length, FIND_OPTIONS.length,
   "both labels should be pressed, " + finder.ticks.length + " were");
  finder.ticks.forEach(function (round, which) {
   var where = "article.html, the " + JSON.stringify(round.which) + " label";
   assert.ok(round.spot, where + ": the label was never found to press");
   var start = FIND_OPTIONS.map(function (label) { return { label: label, checked: false }; });
   assert.deepStrictEqual(round.before, start, where + ": the panel opens with "
    + JSON.stringify(round.before) + ", so this press is not the one the reading is written for");
   var on = FIND_OPTIONS.map(function (label, i) {
    return { label: label, checked: i === which };
   });
   assert.deepStrictEqual(round.once, on, where + ": one press left the boxes "
    + JSON.stringify(round.once));
   assert.deepStrictEqual(round.twice, start, where + ": a second press left the boxes "
    + JSON.stringify(round.twice) + " rather than back where they started");
  });
 });

// A panel with fields of its own is the first one here that can take what a reader typed, so the
// typing is read twice over: that the characters land in the panel's own box, and that the page's
// own fields still hold what the page was served with. Escape is pressed from inside that box,
// because inside it is where the panel's own instruction line promises it works from and where a
// key handler bound to the window is least likely to be reached.
test("a word typed into the find and replace panel lands in its Find box, and Escape from there "
 + "closes the panel", function () {
  assert.strictEqual(finder.typed.length, VIEWPORTS.length,
   "the typing should be read at every viewport, it was read " + finder.typed.length + " time(s)");
  finder.typed.forEach(function (round) {
   assert.ok(round.spot, round.at + ": the Find box was never found to click into");
   assert.strictEqual(round.focusOnRun, FIND_FIELDS[0], round.at + ": the run left the caret in "
    + JSON.stringify(round.focusOnRun) + " rather than in the Find box");
   assert.strictEqual(round.focusAfterClick, FIND_FIELDS[0], round.at + ": after the click the "
    + "caret is in " + JSON.stringify(round.focusAfterClick));
   assert.deepStrictEqual(round.fields,
    [{ placeholder: FIND_FIELDS[0], value: FIND_TYPED },
     { placeholder: FIND_FIELDS[1], value: "" }],
    round.at + ": the panel's fields hold " + JSON.stringify(round.fields));
   assert.deepStrictEqual(round.kept, FIND_FORM_KEPT, round.at + ": the page's own fields hold "
    + JSON.stringify(round.kept) + " rather than the values the page was served with");
   assert.strictEqual(round.afterEscape.hosts, 0, round.at + ": Escape from inside the Find box "
    + "left " + round.afterEscape.hosts + " panel host(s) on the page");
  });
 });

// The longest sentence the panel can say, against the cap it has to say it inside. A status line is
// the one line here whose words are not the panel's own choosing - it reports what a reader's own
// pattern did - so it is the line a cap is answerable to, and the two ways it goes wrong are a line
// that paints past the face and a line that pushes the box wider than the cap.
test("the find and replace panel's longest status line wraps inside its own cap", function () {
 assert.strictEqual(finder.long.length, VIEWPORTS.length,
  "the long line should be read at every viewport, it was read " + finder.long.length + " time(s)");
 var out = [];
 finder.long.forEach(function (round) {
  assert.ok(round.quiet.panel && round.seen.panel, round.at + ": the panel is not there");
  var status = round.seen.lines[round.seen.lines.length - 1];
  assert.ok(status, round.at + ": the panel has no status line to read");
  assert.strictEqual(status.text, FIND_LONG, round.at + ": the status line reads "
   + JSON.stringify(status.text) + ", so the reading below is not of the sentence it was written "
   + "for");
  assert.strictEqual(round.seen.panel.contentWidth, FIND_CAP, round.at + ": the long line put the "
   + "panel's face at " + round.seen.panel.contentWidth + "px against its " + FIND_CAP + "px cap");
  assert.strictEqual(round.seen.panel.width, round.quiet.panel.width, round.at + ": the long line "
   + "took the panel from " + round.quiet.panel.width + "px to " + round.seen.panel.width + "px");
  assert.ok(round.seen.panel.height > round.quiet.panel.height, round.at + ": the panel is "
   + round.seen.panel.height + "px tall against " + round.quiet.panel.height + "px before the "
   + "line, so the line went somewhere other than down");
  assert.ok(status.runs > 1, round.at + ": the status line paints as " + status.runs + " run(s), "
   + "so it is not wrapping inside the panel");
  assert.ok(round.seen.panel.inWindow, round.at + ": the panel at " + box(round.seen.panel)
   + " is outside the " + round.seen.viewport.width + "x" + round.seen.viewport.height + " window");
  round.seen.lines.concat(round.seen.fields, round.seen.options, round.seen.buttons)
   .forEach(function (part) {
    if (part.inPanel && part.inContent) { return; }
    out.push(round.at + ": " + JSON.stringify((part.text || part.placeholder || "").slice(0, 40))
     + " lands at " + box(part.rect) + " once the long line is up, outside the panel's "
     + box(round.seen.panel));
   });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// And the behavioural half of the box's answer, which no hit test can give: the same point on the
// page clicked twice, once as the page is served and once with the panel over it. At 400px the
// footer link's own centre is inside the panel's box, so the click is made through the panel rather
// than beside it, and a panel that took its pointer events back would leave the browser where it was.
test("a real click at the footer link under the find and replace panel still follows the link",
 function () {
  assert.strictEqual(finder.through.length, FIND_PAGES.length,
   "the pair of clicks should be made on both pages, it was made on " + finder.through.length);
  finder.through.forEach(function (round) {
   assert.ok(round.point, round.at + ": the footer link paints nothing on screen at the end of the "
    + "page, so there was no point to click");
   assert.ok(round.panel, round.at + ": the panel is not there for the second click");
   assert.ok(round.point.x > round.panel.left && round.point.x < round.panel.right
    && round.point.y > round.panel.top && round.point.y < round.panel.bottom,
    round.at + ": the link's centre " + round.point.x + "," + round.point.y + " is outside the "
    + "panel at " + box(round.panel) + ", so the click below is made beside the panel rather than "
    + "through it");
   assert.strictEqual(round.served, CARDS_GOES, round.at + ": the click at " + round.point.x + ","
    + round.point.y + " on the page as it is served reached " + round.served);
   assert.strictEqual(round.withPanel, CARDS_GOES, round.at + ": the same click with the panel up "
    + "left the browser on " + round.withPanel + " rather than following the link to "
    + CARDS_GOES);
  });
 });

// ----------------------------------------------------------------------------------------------- //
// The flash card picker and the deck it builds
// ----------------------------------------------------------------------------------------------- //

// The first of the four readings: where each panel paints and whether all of it is inside its own
// box and inside the window. Both seats are pinned, because a seat is what the readings after this
// one are taken against - the picker 12px from the bottom right at every width, the deck fixed 40px
// from the top and centred - and so is each cap, from the two sides a cap goes wrong on: the figure
// it allows, and what the box actually paints inside it.
test("both flash card panels paint inside their own box and inside the window, at every width",
 function () {
  assert.strictEqual(cards.picker.length, VIEWPORTS.length,
   "the picker should be read at every viewport, it was read at " + cards.picker.length);
  assert.strictEqual(cards.deck.length, VIEWPORTS.length,
   "the deck should be read at every viewport, it was read at " + cards.deck.length);
  var out = [];
  var widths = [];

  cards.picker.forEach(function (round) {
   round.rounds.forEach(function (one) {
    var seen = one.seen;
    assert.ok(seen.panel, round.at + ", " + one.when + ": the picker's panel is not there");
    assert.ok(seen.glass && seen.glass.whole, round.at + ", " + one.when + ": the glass is "
     + (seen.glass ? box(seen.glass) : "not there") + " rather than the whole "
     + seen.viewport.width + "x" + seen.viewport.height + " window");
    var parts = seen.lines.concat(seen.buttons);
    assert.ok(parts.length > 1, round.at + ", " + one.when + ": the picker holds " + parts.length
     + " painted part(s), so this reading is vacuous");
    parts.forEach(function (part) {
     if (part.inPanel && part.inWindow) { return; }
     out.push(round.at + ", " + one.when + ", the picker: " + JSON.stringify(part.text.slice(0, 40))
      + " lands at " + box(part) + ", outside " + (part.inPanel ? "the window" : "the panel's own "
      + box(seen.panel)));
    });
    assert.ok(seen.panel.width <= CARDS_PICKER_CAP, round.at + ", " + one.when + ": the picker is "
     + seen.panel.width + "px wide, over the " + CARDS_PICKER_CAP + "px its file caps it at");
    assert.strictEqual(seen.viewport.width - seen.panel.right, CARDS_INSET, round.at + ", "
     + one.when + ": the picker's right edge is " + (seen.viewport.width - seen.panel.right)
     + "px from the window rather than the " + CARDS_INSET + "px it seats itself at");
    assert.strictEqual(seen.viewport.height - seen.panel.bottom, CARDS_INSET, round.at + ", "
     + one.when + ": the picker's bottom edge is " + (seen.viewport.height - seen.panel.bottom)
     + "px from the window rather than the " + CARDS_INSET + "px it seats itself at");
    widths.push(seen.panel.width);
   });
  });
  // Content-sized rather than window-sized, which is the other half of the cap: a panel that took
  // its width from the viewport would be inside the cap at every width and the same at none.
  assert.strictEqual(new Set(widths).size, 1, "the picker is " + widths.join(", ") + "px wide "
   + "across the readings, and it is sized by its own longest line rather than by the window, so "
   + "one width is expected at all of them");

  cards.deck.forEach(function (round) {
   var seen = round.seen;
   assert.ok(seen.panel, round.at + ": the deck is not there after Done");
   assert.strictEqual(round.taken, CARDS_TAKEN, round.at + ": the three picks took "
    + JSON.stringify(round.taken) + ", so the deck below is not the one this reading is written "
    + "for");
   assert.ok(round.pickerGone, round.at + ": Done left the picker on the page beside the deck");
   var parts = seen.lines.concat(seen.buttons);
   assert.ok(parts.length > 1, round.at + ": the deck holds " + parts.length + " painted part(s), "
    + "so this reading is vacuous");
   parts.forEach(function (part) {
    if (part.inPanel && part.inWindow) { return; }
    out.push(round.at + ", the deck: " + JSON.stringify(part.text.slice(0, 40)) + " lands at "
     + box(part) + ", outside " + (part.inPanel ? "the window" : "the panel's own "
     + box(seen.panel)));
   });
   var want = Math.min(CARDS_DECK_WIDTH, Math.round(CARDS_DECK_VW * seen.viewport.width));
   assert.strictEqual(seen.panel.width, want, round.at + ": the deck is " + seen.panel.width
    + "px wide against the " + want + "px its " + CARDS_DECK_WIDTH + "px width under a "
    + (CARDS_DECK_VW * 100) + "vw cap comes to in a " + seen.viewport.width + "px window");
   assert.strictEqual(seen.panel.top, CARDS_DECK_TOP, round.at + ": the deck is at "
    + seen.panel.top + "px from the top rather than the " + CARDS_DECK_TOP + "px it fixes itself "
    + "at");
   var off = Math.abs(seen.panel.left - (seen.viewport.width - seen.panel.width) / 2);
   assert.ok(off <= 1, round.at + ": the deck starts at " + seen.panel.left + "px in a "
    + seen.viewport.width + "px window, which is " + Math.round(off) + "px off centre");
  });

  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// The second: the glass, read as the modal layer it is rather than as a panel that swallows a click.
// "no seated panel takes a click aimed at a control of the page under it" would fail this panel by
// design and be right to - every control of the page answers as the host while the picker is up,
// which for a seated panel is the defect that reading exists to find. What separates the two is
// giving the click back, and only a pair of clicks reads that: the same point, with the layer up and
// with it gone.
//
// The hit test is asked of every control on screen rather than of the ones the panel covers, because
// a layer answers for the whole window and the panel's own box reaches almost none of it: at 1280px
// and 880px the picker covers no control of this page at all, and at 400px it covers the one link
// there is.
test("the flash card picker's glass takes every click in the window and gives them all back on "
 + "Escape", function () {
  assert.strictEqual(cards.glass.length, VIEWPORTS.length,
   "the pair of clicks should be made at every viewport, it was made at " + cards.glass.length);
  cards.glass.forEach(function (round) {
   assert.ok(round.point, round.at + ": " + CARDS_LINK + " paints nothing on screen at the end of "
    + "the page, so there was no point to click");
   assert.ok(round.up && round.up.panel, round.at + ": the picker is not there");
   assert.ok(round.up.glass && round.up.glass.whole, round.at + ": the glass is "
    + (round.up.glass ? box(round.up.glass) : "not there") + " rather than the whole window");
   assert.ok(round.up.controls.length > 0, round.at + ": no control of the page is on screen, so "
    + "the reading below is vacuous");
   var loose = round.up.controls.filter(function (control) { return !control.atIsLayer; });
   assert.deepStrictEqual(loose.map(function (control) {
    return control.where + " at " + control.centre.x + "," + control.centre.y + " answers "
     + control.at;
   }), [], round.at + ": the glass covers the whole window, so every control's own centre should "
    + "answer as the layer while it is up");
   assert.strictEqual(round.upWent, CARDS_STAYS, round.at + ": the click at "
    + round.point.x + "," + round.point.y + " while the picker was up left the browser on "
    + round.upWent + ". The glass stops the page seeing the click, so the link is not followed.");
   assert.ok(round.gone, round.at + ": Escape left the picker's host on the page");
   assert.strictEqual(round.goneWent, CARDS_GOES, round.at + ": the same click once the picker was "
    + "gone left the browser on " + round.goneWent + " rather than " + CARDS_GOES + ". A modal "
    + "layer that gives every click back is not a panel that swallows one, and this is the half of "
    + "that which says so.");
  });
 });

// The third: the deck, which is not modal. It takes its own clicks and leaves the rest of the page
// to the page, so it is read the way a seated panel is - it covers no control of this page at any
// width, each of its own buttons answers at its own centre, and the one link this page has is
// followed with the deck beside it.
test("the flash card deck covers no control of its page, and the page is still clickable beside it",
 function () {
  cards.deck.forEach(function (round) {
   var seen = round.seen;
   assert.ok(seen.panel, round.at + ": the deck is not there");
   assert.deepStrictEqual(seen.buttons.map(function (b) { return b.text; }), CARDS_DECK_BUTTONS,
    round.at + ": the deck carries " + JSON.stringify(seen.buttons.map(function (b) {
     return b.text;
    })));
   seen.buttons.forEach(function (button) {
    assert.ok(button.atIsSelf, round.at + ": the deck's " + JSON.stringify(button.text)
     + " is at " + box(button) + ", and what answers at its own centre is " + button.at);
   });
   assert.ok(seen.controls.length > 0, round.at + ": no control of the page is on screen, so the "
    + "reading below is vacuous");
   assert.deepStrictEqual(seen.controls.filter(function (control) {
    return control.covered;
   }).map(function (control) {
    return control.where + " by " + control.covered.w + "x" + control.covered.h;
   }), [], round.at + ": the deck is fixed " + CARDS_DECK_TOP + "px from the top and this page's "
    + "controls are not, so it is expected to cover none of them");
   assert.ok(round.point, round.at + ": " + CARDS_LINK + " paints nothing on screen, so there was "
    + "no point to click beside the deck");
   assert.strictEqual(round.went, CARDS_GOES, round.at + ": the click at " + round.point.x + ","
    + round.point.y + " beside the deck left the browser on " + round.went + " rather than "
    + CARDS_GOES);
  });
 });

// And the fourth, which is the cheapest of them. Both panels fix their colours and read no scheme,
// so a reader who asked for the other one is shown the same face - allowed while the face reads on
// what the page paints behind it, which is what this asks in each scheme rather than in the one the
// values were chosen in. The pick label is read with them: it is the one part of the picker that
// paints its own face, #fff on #1f6feb, and it is painted over the page rather than over the panel.
//
// The surface behind the picker is read through the glass rather than under it, for the reason
// readCardsPanel gives: every point the glass covers answers as the transparent host, which would
// report no colour at all behind an edge the page plainly paints something behind.
test("both flash card panels' words read on their own face, and their edge on the page behind them",
 function () {
  assert.strictEqual(cards.schemes.length, PANEL_SCHEMES.length,
   "the scheme reading should cover every scheme, it covered " + cards.schemes.length);
  var thin = [];
  cards.schemes.forEach(function (round) {
   ["picker", "deck"].forEach(function (which) {
    var seen = round[which];
    assert.ok(seen.panel, round.scheme + ", the " + which + " is not there");
    var face = rgbOf(seen.colour.background);
    assert.ok(face, round.scheme + ", the " + which + " paints no opaque face: "
     + seen.colour.background);
    seen.lines.concat(seen.buttons).forEach(function (part) {
     var on = rgbOf(part.background) || face;
     var got = contrastOf(rgbOf(part.color), on);
     if (got < PANEL_TEXT_CONTRAST) {
      thin.push(round.scheme + ", the " + which + ": " + JSON.stringify(part.text.slice(0, 40))
       + " is rgb(" + rgbOf(part.color) + ") on rgb(" + on + "), a contrast of " + got + ":1, "
       + "under the " + PANEL_TEXT_CONTRAST + " a run of words owes the surface it is painted on");
     }
    });
    var edge = rgbOf(seen.colour.border);
    assert.ok(edge, round.scheme + ", the " + which + " has no edge colour");
    Object.keys(seen.colour.behind).forEach(function (side) {
     var behind = rgbOf(seen.colour.behind[side]);
     if (!behind) { return; }
     var got = contrastOf(edge, behind);
     if (got < PANEL_EDGE_CONTRAST) {
      thin.push(round.scheme + ", the " + which + ": the edge " + side + " it is rgb(" + edge
       + ") on the rgb(" + behind + ") the page paints, a contrast of " + got + ":1, under the "
       + PANEL_EDGE_CONTRAST + " an edge that is a panel's whole outline owes what is behind it");
     }
    });
   });
   var label = round.picker.label;
   assert.ok(label, round.scheme + ": the pick label was not read");
   var got = contrastOf(rgbOf(label.color), rgbOf(label.background));
   if (got < PANEL_TEXT_CONTRAST) {
    thin.push(round.scheme + ", the pick label: rgb(" + rgbOf(label.color) + ") on rgb("
     + rgbOf(label.background) + "), a contrast of " + got + ":1, under the "
     + PANEL_TEXT_CONTRAST + " a run of words owes the surface it is painted on");
   }
  });
  assert.deepStrictEqual(thin, [], JSON.stringify(thin, null, 1));
 });

// And that neither panel changed with the scheme, which is the premise the reading above rests on: a
// panel that did follow the scheme would need reading on both of its own faces instead.
test("neither flash card panel's colours change with the scheme, because neither reads it",
 function () {
  var light = cards.schemes.filter(function (r) { return r.scheme === "light"; })[0];
  var dark = cards.schemes.filter(function (r) { return r.scheme === "dark"; })[0];
  assert.ok(light && dark, "both schemes should have been read");
  ["picker", "deck"].forEach(function (which) {
   assert.deepStrictEqual(
    { color: dark[which].colour.color, background: dark[which].colour.background,
      border: dark[which].colour.border },
    { color: light[which].colour.color, background: light[which].colour.background,
      border: light[which].colour.border },
    "the " + which + "'s own colours differ between the two schemes, which nothing in its file "
    + "reads");
  });
  assert.deepStrictEqual(
   { color: dark.picker.label.color, background: dark.picker.label.background },
   { color: light.picker.label.color, background: light.picker.label.background },
   "the pick label's colours differ between the two schemes, which nothing in its file reads");
 });

// ----------------------------------------------------------------------------------------------- //
// The seated panels, under a real mouse
// ----------------------------------------------------------------------------------------------- //

// The reading above asks which element would answer a point. These press the mouse at the same
// points and read what the page did with the click. The two are not the same question on
// article.html: elementFromPoint names the footer link whether the caret lands in the link or in
// the page's heading, so only a real click says whether the badge handed the click back.

test("a real click at article.html's covered footer link puts the caret in the link", function () {
 assert.strictEqual(clicked.link.length, CLICK_VIEWPORTS.length,
  "the footer link should be clicked at every width, it was clicked at " + clicked.link.length);
 clicked.link.forEach(function (one) {
  assert.ok(one.panel, one.at + ": the badge is not there");
  assert.ok(one.control, one.at + ": the footer link paints nothing on the screen");
  assert.ok(one.covers, one.at + ": the badge covers no part of the footer link, so this click "
   + "reads nothing. Badge " + one.panel.width + "x" + one.panel.height + " at "
   + box(one.panel) + ", the link " + one.control.width + "x" + one.control.height + " at "
   + box(one.control));
  assert.ok(one.covers.w >= one.control.width && one.covers.h >= one.control.height,
   one.at + ": the badge covers " + one.covers.w + "x" + one.covers.h + " of the link's "
   + one.control.width + "x" + one.control.height + ", so the click may be landing on a part of "
   + "it the badge never covered");
  assert.ok(!one.after.caretInPanel,
   one.at + ": the click landed inside the badge itself, at " + one.after.caretIn);
  assert.strictEqual(one.after.caretInControl, true,
   one.at + ": a real click at the footer link's own centre (" + one.control.x + ","
   + one.control.y + "), under a badge covering " + one.covers.w + "x" + one.covers.h
   + " of it, put the caret in " + one.after.caretIn + " rather than in the link");
 });
});

// What says the point really is the link's, and what says the navigation was never the badge's to
// give back. Both are read at the wide width, where the badge covers the whole of the link.
test("the same point follows the link on the page as it is served, and not once design mode is on",
 function () {
  var served = clicked.baseline.served;
  assert.ok(served && served.control,
   "the footer link paints nothing on article.html as it is served");
  assert.strictEqual(served.went, "/index.html",
   "a real click at " + served.control.x + "," + served.control.y + " on article.html with no "
   + "bookmarklet run left the browser at " + served.went + ", so that point is not the link's "
   + "and the readings above read nothing");
  var editable = clicked.baseline.editable;
  assert.ok(editable && editable.control, "the footer link paints nothing with design mode on");
  assert.strictEqual(editable.hosts, 0,
   "this baseline switches design mode on by hand, and it found " + editable.hosts
   + " badge(s) on the page");
  assert.strictEqual(editable.after.where, "/article.html",
   "with design mode on by hand and no badge anywhere on the page, a real click at "
   + editable.control.x + "," + editable.control.y + " left the browser at "
   + editable.after.where + ". The navigation the badge was blamed for is design mode's, and if "
   + "this click navigates then the caret readings above are reading the wrong thing");
  assert.strictEqual(editable.after.caretInControl, true,
   "with design mode on by hand the same click put the caret in " + editable.after.caretIn
   + " rather than in the link");
 });

// The other thing the badge was taking: a caret in the prose under it, and the keys that follow.
// The badge has to agree that the page took them, or it is a readout saying the mode is on while
// the page takes nothing.
test("a real click on prose the badge covers puts the caret there, and typing goes into the page",
 function () {
  assert.strictEqual(clicked.prose.length, CLICK_VIEWPORTS.length,
   "the prose under the badge should be clicked at every width, it was clicked at "
   + clicked.prose.length);
  clicked.prose.forEach(function (one) {
   assert.ok(one.panel, one.at + ": the badge is not there");
   assert.ok(one.spot, one.at + ": no glyph run of the page's own prose sits under the badge's "
    + box(one.panel) + ", so this reading has nothing to click through");
   assert.ok(!one.after.caretInPanel, one.at + ": the caret landed inside the badge itself");
   assert.strictEqual(one.after.caretIn.split("#")[0], one.spot.tag,
    one.at + ": a real click at " + one.spot.x + "," + one.spot.y + ", inside the badge and on a "
    + one.spot.tag + " of the page, put the caret in " + one.after.caretIn);
   assert.ok(one.after.body.indexOf("Acme") >= 0,
    one.at + ": what was typed after that click is not in the page's own text");
   var says = one.after.panel ? one.after.panel.says : [];
   var count = says.filter(function (line) { return CLICK_SAYS.edits.test(line); })[0] || "";
   var status = says.filter(function (line) { return CLICK_SAYS.edited.test(line); })[0] || "";
   assert.strictEqual(count, "Edits: 4",
    one.at + ": four keys were typed into the page and the badge reads " + JSON.stringify(count));
   assert.ok(status.indexOf("Edited ") === 0 && status.indexOf(one.spot.tag) >= 0,
    one.at + ": the badge's status line reads " + JSON.stringify(status) + ", which does not name "
    + "the " + one.spot.tag + " that was typed into");
  });
 });

// A box that takes no pointer events has to hand them back to its own button, or the badge is a
// readout nobody can turn off.
test("a real click on the badge's Done button gives the page back and keeps what was typed",
 function () {
  assert.strictEqual(clicked.done.length, CLICK_VIEWPORTS.length,
   "Done should be clicked at every width, it was clicked at " + clicked.done.length);
  clicked.done.forEach(function (one) {
   assert.strictEqual(one.was.designMode, "on", one.at + ": the run left design mode "
    + one.was.designMode + ", so there is nothing here for Done to give back");
   assert.strictEqual(one.was.spellcheck, true,
    one.at + ": the run did not set the spellcheck attribute it is meant to take back");
   assert.ok(one.panel && one.panel.buttons.Done, one.at + ": the badge carries no Done button");
   assert.ok(one.typedInto, one.at + ": no paragraph of the page was on the screen to type into");
   assert.deepStrictEqual(one.after,
    { hosts: 0, designMode: "off", spellcheck: false, kept: true },
    one.at + ": a real click on Done at " + one.panel.buttons.Done.x + ","
    + one.panel.buttons.Done.y + " left " + JSON.stringify(one.after)
    + ", rather than no badge, design mode off, no spellcheck attribute and the typed word kept");
  });
 });

// Escape never went through the badge's box, so the change had no reason to touch it. It is read
// because the two have to agree: a reader told "Esc, or a second run, gives it back" who finds Esc
// and Done doing different things has been told something false.
test("Escape leaves the page exactly as the Done button does", function () {
 assert.deepStrictEqual(clicked.escape,
  { hosts: 0, designMode: "off", spellcheck: false, kept: true },
  "at 400px, Escape left " + JSON.stringify(clicked.escape) + ", which is not what Done leaves");
});

// sticky.html is not editable, so its clicks are read by what the page did. The notice's own
// button is the control the panel covers at the narrow width, and the one a reader has to reach
// to get the page's scrolling back.
test("a real click on sticky.html's Not now button under the panel dismisses the notice",
 function () {
  assert.strictEqual(clicked.notice.length, CLICK_VIEWPORTS.length,
   "the notice's button should be clicked at every width, it was clicked at "
   + clicked.notice.length);
  var covered = 0;
  clicked.notice.forEach(function (one) {
   assert.ok(one.panel, one.at + ": the panel is not there");
   assert.ok(one.control, one.at + ": the notice's button paints nothing on the screen");
   if (one.covers) { covered++; }
   assert.strictEqual(one.after.wall, true,
    one.at + ": a real click at the Not now button's own centre (" + one.control.x + ","
    + one.control.y + "), with the panel covering "
    + (one.covers ? one.covers.w + "x" + one.covers.h : "none") + " of it, left the notice on "
    + "the page");
  });
  assert.ok(covered > 0, "the panel covered the notice's button at no width, so none of these "
   + "clicks read whether it takes one");
 });

// The panel's own three buttons, read by what the page's footer bar does and by what the panel
// says it did. A sweep that reports nothing is one a reader cannot tell happened.
test("real clicks on the panel's Undo, Again and Done each answer", function () {
 assert.strictEqual(clicked.controls.length, CLICK_VIEWPORTS.length,
  "the panel's buttons should be clicked at every width, they were clicked at "
  + clicked.controls.length);
 clicked.controls.forEach(function (one) {
  assert.strictEqual(one.swept, "static",
   one.at + ": the sweep left sticky.html's footer bar " + one.swept);
  assert.deepStrictEqual(one.names, ["Undo", "Again", "Done"],
   one.at + ": the panel carries " + JSON.stringify(one.names));
  assert.ok(one.undo, one.at + ": the Undo button was never reached");
  assert.strictEqual(one.undo.bar, "fixed",
   one.at + ": after a real click on Undo the footer bar is " + one.undo.bar
   + ", and the panel says " + JSON.stringify(one.undo.says));
  assert.ok(CLICK_SAYS.undone.test(one.undo.says),
   one.at + ": after Undo the panel says " + JSON.stringify(one.undo.says));
  assert.ok(one.again, one.at + ": the Again button was never reached");
  assert.strictEqual(one.again.bar, "static",
   one.at + ": after a real click on Again the footer bar is " + one.again.bar
   + ", and the panel says " + JSON.stringify(one.again.says));
  assert.ok(CLICK_SAYS.swept.test(one.again.says),
   one.at + ": after Again the panel says " + JSON.stringify(one.again.says));
  assert.ok(one.done, one.at + ": the Done button was never reached");
  assert.strictEqual(one.done.hosts, 0,
   one.at + ": the panel is still on the page after a real click on Done");
  assert.strictEqual(one.done.bar, "static",
   one.at + ": Done left the footer bar " + one.done.bar);
 });
});

test("a real click on sticky.html's footer bar link reaches the index at both widths", function () {
 assert.strictEqual(clicked.barLink.length, CLICK_VIEWPORTS.length,
  "the footer bar's link should be clicked at every width, it was clicked at "
  + clicked.barLink.length);
 clicked.barLink.forEach(function (one) {
  assert.ok(one.panel, one.at + ": the panel is not there");
  assert.ok(one.control, one.at + ": the footer bar's link paints nothing on the screen");
  assert.strictEqual(one.went, "/index.html",
   one.at + ": a real click at the footer bar link's own centre (" + one.control.x + ","
   + one.control.y + "), with the panel covering "
   + (one.covers ? one.covers.w + "x" + one.covers.h : "none") + " of it, left the browser at "
   + one.went);
 });
});

// What pointer-events: none costs, read rather than assumed. Every seated panel already carried
// user-select: none and none of them was ever draggable, so a real drag across a panel's heading
// takes nothing of the panel either way - which is what says the change took nothing away.
test("no seated panel's own words are taken by a real drag across its heading", function () {
 assert.strictEqual(clicked.drags.length, SEATED_PANELS.length,
  "every seated panel should be dragged across, " + clicked.drags.length + " were");
 clicked.drags.forEach(function (one) {
  assert.ok(one.picked, one.which + ": the panel is not there to drag across");
  assert.strictEqual(one.picked.stillThere, true, one.which + ": the drag removed the panel");
  assert.ok(one.heading, one.which + ": the panel's first line is empty, so a selection holding "
   + "nothing of it reads nothing");
  assert.ok(one.picked.text.indexOf(one.heading) < 0,
   one.which + ": the panel's own heading came out in the selection: "
   + JSON.stringify(one.picked.text.slice(0, 80)));
  assert.strictEqual(one.picked.anchorInPanel, false,
   one.which + ": the selection a drag across the panel left is anchored inside the panel");
 });
});

// A second run toggles rather than stacking, which the change had every chance to break: both
// exits now run from a button inside a box that takes no pointer events.
test("a second run of each seated bookmarklet still toggles what the first run added", function () {
 assert.strictEqual(clicked.toggles.length, SEATED_PANELS.length,
  "every seated panel should be run four times, " + clicked.toggles.length + " were");
 clicked.toggles.forEach(function (one) {
  assert.deepStrictEqual(one.counts, [1, 0, 1, 0],
   one.which + ": four runs left " + JSON.stringify(one.counts)
   + " panel(s) on the page, rather than toggling");
 });
});

// ----------------------------------------------------------------------------------------------- //
// The media notes, at the size a short is recorded at
// ----------------------------------------------------------------------------------------------- //

// Everything above reads a panel on a desktop page. These read the six readouts footage.html is the
// practice page for at 648x648, the viewport a --short recording is laid out at, because a short is
// where most of these are ever seen and nothing here read them at that size until 12.16.2026.

test("every media note answers on footage.html at the size a short is recorded at", function () {
 assert.strictEqual(shorts.notes.length, SHORT_NOTES.length,
  "every media bookmarklet on " + SHORT_PAGE + " should be read, " + shorts.notes.length
  + " were");
 shorts.notes.forEach(function (one) {
  assert.ok(one.appeared, one.which + ": #" + one.id + " never appeared on " + SHORT_PAGE
   + " at " + SHORT_VIEWPORT.width + "x" + SHORT_VIEWPORT.height);
  assert.ok(one.seen.found, one.which + ": #" + one.id + " is not on the page to read");
  assert.deepStrictEqual(one.seen.viewport, SHORT_VIEWPORT,
   one.which + ": read at " + JSON.stringify(one.seen.viewport));
  assert.match(one.seen.says, one.says,
   one.which + ": the note reads " + JSON.stringify(one.seen.says));
 });
});

// The seat itself. All six fix themselves 12px from the top and right of the window, which in a
// short is the top right of the frame, so an inset dropped or a readout that drifted off the frame
// is the first thing a viewer of a short would see and the last thing a test would catch.
test("every media note is fixed 12px from the top and right of the window, whole and on the frame",
 function () {
  var out = [];
  shorts.notes.forEach(function (one) {
   var seen = one.seen;
   if (!seen.found) { return; }
   if (seen.position !== "fixed") {
    out.push(one.which + ": the note is " + seen.position + ", not fixed");
   }
   if (Math.abs(seen.fromTop - SHORT_INSET) > TOUCH) {
    out.push(one.which + ": the note sits " + seen.fromTop + "px from the top of the window, not "
     + SHORT_INSET + "px. " + box(seen.box));
   }
   if (Math.abs(seen.fromRight - SHORT_INSET) > TOUCH) {
    out.push(one.which + ": the note sits " + seen.fromRight
     + "px from the right of the window, not " + SHORT_INSET + "px. " + box(seen.box));
   }
   if (!seen.inWindow) {
    out.push(one.which + ": the note lands at " + box(seen.box) + ", outside the "
     + seen.viewport.width + "x" + seen.viewport.height + " frame a short is recorded in");
   }
  });
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// The cap each file asks for, read twice: the figure, against the one pinned above, so a cap
// raised is read as raised rather than as a note still inside a cap nobody looked at; and what that
// cap allows the box to paint, computed from the page rather than from the figure. footage.html
// sets border-box on everything, so a note capped at 340px paints 340px here and sits exactly at
// its cap; the same note on a page that leaves content-box paints 360px, the cap plus its own
// 8px 10px padding, and is still behaving. A reading written as "at most 340" would pass here and
// call that page's note a defect. Three of the six ask for no cap at all and are sized by their own
// longest line, which the readings above and below hold instead.
test("every media note paints inside the cap its own file asks for", function () {
 var atCap = [];
 var out = [];
 shorts.notes.forEach(function (one) {
  var seen = one.seen;
  if (!seen.found) { return; }
  if (seen.cap !== one.cap) {
   out.push(one.which + ": the note caps itself at " + (seen.cap === null ? "nothing" : seen.cap)
    + ", and this reading was written for " + (one.cap === null ? "nothing" : one.cap)
    + ". A cap changed is a note framed differently in every short it is in");
   return;
  }
  if (seen.cap === null) { return; }
  if (seen.box.width > seen.allowed + TOUCH) {
   out.push(one.which + ": the note paints " + seen.box.width + "px wide, and its "
    + seen.cap + "px cap allows " + seen.allowed + "px on a page laying it out "
    + seen.boxSizing + " with " + seen.padX + "px of padding and border across it");
  }
  if (Math.abs(seen.box.width - seen.allowed) <= TOUCH) {
   atCap.push(one.which + " at " + seen.box.width + "px");
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 assert.ok(atCap.length > 0, "no note reached its own cap in any reading, so nothing here read "
  + "what a cap does: " + JSON.stringify(shorts.notes.map(function (one) {
   return one.which + " " + (one.seen.box ? one.seen.box.width : "nothing") + "px of "
    + one.seen.allowed + ", cap " + one.seen.cap + " asked for " + one.cap;
  }), null, 1));
});

// And the other half of a cap: a box that stops at its cap can still have a word painting past the
// face the words were written on. The note's padding is its own margin for its text, so each glyph
// run is read against the content edge rather than the border edge.
test("no media note's text paints past the note's own right edge", function () {
 var out = [];
 shorts.notes.forEach(function (one) {
  var seen = one.seen;
  if (!seen.found) { return; }
  assert.ok(seen.runs.length > 0,
   one.which + ": the note paints no text, so this reading is vacuous");
  seen.runs.forEach(function (run) {
   if (run.right <= seen.contentRight + TOUCH) { return; }
   out.push(one.which + ": " + JSON.stringify(run.text) + " ends at " + run.right
    + ", past the note's own content edge at " + seen.contentRight + ". The note is "
    + box(seen.box));
  });
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// A fixed note cannot widen the page it is on, but a note that stopped being fixed, or that was
// seated from the left instead, would push the document sideways - and at 648px there is 296px of
// frame left beside a note at its cap, so there is room to do it unnoticed. The page is read before
// the run as well, so an overflow of footage.html's own at a width nothing else here reads is told
// apart from one the note added.
test("no media note adds a sideways scroll to footage.html at a short's size", function () {
 var out = [];
 shorts.notes.forEach(function (one) {
  if (one.before.scrollWidth > one.before.clientWidth + TOUCH) {
   out.push(one.which + ": " + SHORT_PAGE + " already scrolled sideways before the run, "
    + one.before.scrollWidth + " wide in " + one.before.clientWidth
    + ", from " + JSON.stringify(one.before.culprits));
   return;
  }
  if (!one.seen.found) { return; }
  if (one.seen.scrollWidth > one.seen.clientWidth + TOUCH) {
   out.push(one.which + ": the note left the page " + one.seen.scrollWidth + " wide in "
    + one.seen.clientWidth + ", and the note itself is " + box(one.seen.box));
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// ----------------------------------------------------------------------------------------------- //
// The media readouts that answer away from footage.html, at the size a short is recorded at
// ----------------------------------------------------------------------------------------------- //

// The six above are footage.html's. These are the six that answer on article.html, scroll.html,
// images.html and captions.html, read at the same 648x648 and asserted the same four ways, with
// the seat taken from each row instead of fixed at the top right.

test("every media readout away from footage.html answers at the size a short is recorded at",
 function () {
  assert.strictEqual(elsewhere.notes.length, SHORT_ELSEWHERE.length,
   "every media readout away from " + SHORT_PAGE + " should be read, "
   + elsewhere.notes.length + " were");
  elsewhere.notes.forEach(function (one) {
   assert.ok(one.appeared, one.which + ": #" + one.id + " never came up on " + one.on + " at "
    + SHORT_VIEWPORT.width + "x" + SHORT_VIEWPORT.height
    + (one.why ? ", " + one.why : ""));
   assert.ok(one.seen.found, one.which + ": #" + one.id + " is not on " + one.on + " to read");
   assert.deepStrictEqual(one.seen.viewport, SHORT_VIEWPORT,
    one.which + ": read at " + JSON.stringify(one.seen.viewport));
   assert.match(one.seen.says, one.says,
    one.which + " on " + one.on + ": the readout reads " + JSON.stringify(one.seen.says));
  });
 });

// The seat, from the row. Three of these six seat themselves 12px from the bottom right rather
// than the top right, and the gallery is a dialog inset to all four edges, so the reading the six
// on footage.html share - 12px from the top and right - would call four of these a defect and read
// nothing about the two it fitted. Every edge the row names is held; an edge it does not name is
// the readout's own business.
test("every media readout away from footage.html takes the seat its own file asks for",
 function () {
  var out = [];
  var edges = { top: "fromTop", right: "fromRight", bottom: "fromBottom", left: "fromLeft" };
  elsewhere.notes.forEach(function (one) {
   var seen = one.seen;
   if (!seen.found) { return; }
   if (seen.position !== "fixed") {
    out.push(one.which + ": the readout is " + seen.position + ", not fixed");
   }
   Object.keys(edges).forEach(function (edge) {
    if (!(edge in one.seat)) { return; }
    var got = seen[edges[edge]];
    if (Math.abs(got - one.seat[edge]) > TOUCH) {
     out.push(one.which + " on " + one.on + ": the readout sits " + got + "px from the " + edge
      + " of the window, not " + one.seat[edge] + "px. " + box(seen.box));
    }
   });
   if (!seen.inWindow) {
    out.push(one.which + ": the readout lands at " + box(seen.box) + ", outside the "
     + seen.viewport.width + "x" + seen.viewport.height + " frame a short is recorded in");
   }
  });
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// The cap, read the way the six on footage.html are read: the figure, so a cap raised is read as
// raised, and what the figure allows the box to paint, computed through the page's own box-sizing
// rather than taken as the figure flat. Two of these four capped readouts sit on images.html and
// two elsewhere, so the box-sizing is read per page rather than assumed from footage.html's.
test("every media readout away from footage.html paints inside the cap its own file asks for",
 function () {
  var atCap = [];
  var out = [];
  elsewhere.notes.forEach(function (one) {
   var seen = one.seen;
   if (!seen.found) { return; }
   if (seen.cap !== one.cap) {
    out.push(one.which + ": the readout caps itself at "
     + (seen.cap === null ? "nothing" : seen.cap) + ", and this reading was written for "
     + (one.cap === null ? "nothing" : one.cap)
     + ". A cap changed is a readout framed differently in every short it is in");
    return;
   }
   if (seen.cap === null) { return; }
   if (seen.box.width > seen.allowed + TOUCH) {
    out.push(one.which + " on " + one.on + ": the readout paints " + seen.box.width
     + "px wide, and its " + seen.cap + "px cap allows " + seen.allowed
     + "px on a page laying it out " + seen.boxSizing + " with " + seen.padX
     + "px of padding and border across it");
   }
   if (Math.abs(seen.box.width - seen.allowed) <= TOUCH) {
    atCap.push(one.which + " at " + seen.box.width + "px");
   }
  });
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
  assert.ok(atCap.length > 0, "no readout away from " + SHORT_PAGE + " reached its own cap, so "
   + "nothing here read what a cap does: " + JSON.stringify(elsewhere.notes.map(function (one) {
    return one.which + " " + (one.seen.box ? one.seen.box.width : "nothing") + "px of "
     + one.seen.allowed + ", cap " + one.seen.cap + " asked for " + one.cap;
   }), null, 1));
 });

// And the other half of a cap, again as the six are read: a box that stops at its cap can still
// have a word painting past the face the words were written on. The profanity filter's fold button
// is the one glyph here that is meant to be outside, half out of the badge's own top right corner,
// so its row names it rather than the reading being loosened for all six.
test("no media readout away from footage.html paints its text past its own right edge",
 function () {
  var out = [];
  elsewhere.notes.forEach(function (one) {
   var seen = one.seen;
   if (!seen.found) { return; }
   assert.ok(seen.runs.length > 0,
    one.which + ": the readout paints no text, so this reading is vacuous");
   seen.runs.forEach(function (run) {
    if (run.right <= seen.contentRight + TOUCH) { return; }
    if (one.outside.indexOf(run.text) >= 0) { return; }
    out.push(one.which + " on " + one.on + ": " + JSON.stringify(run.text) + " ends at "
     + run.right + ", past the readout's own content edge at " + seen.contentRight
     + ". The readout is " + box(seen.box));
   });
  });
  assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
 });

// A fixed readout cannot widen the page it is on, but one that stopped being fixed, or that was
// seated from the left instead, would push the document sideways. Each page is read before the run
// as well, so an overflow of the page's own at a width nothing else here reads is told apart from
// one the readout added.
test("no media readout away from footage.html adds a sideways scroll to its page", function () {
 var out = [];
 elsewhere.notes.forEach(function (one) {
  if (one.before.scrollWidth > one.before.clientWidth + TOUCH) {
   out.push(one.which + ": " + one.on + " already scrolled sideways before the run, "
    + one.before.scrollWidth + " wide in " + one.before.clientWidth);
   return;
  }
  if (!one.seen.found) { return; }
  if (one.seen.scrollWidth > one.seen.clientWidth + TOUCH) {
   out.push(one.which + ": the readout left " + one.on + " " + one.seen.scrollWidth + " wide in "
    + one.seen.clientWidth + ", and the readout itself is " + box(one.seen.box));
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// The gallery holds more than it shows: inset to all four edges of a 648px frame, its six tiles
// stand taller than the frame, and the browser a short is recorded in paints no bar anywhere to
// say so. The row says which readouts do that, so a gallery that started fitting, or a note that
// started overflowing, is read rather than passed over by a seat and a cap that both still hold.
test("only the media readouts the table says hold more than they show do", function () {
 var out = [];
 elsewhere.notes.forEach(function (one) {
  if (!one.seen.found) { return; }
  if (one.seen.scrollsDown === one.scrolls) { return; }
  out.push(one.which + " on " + one.on + ": the readout "
   + (one.seen.scrollsDown ? "holds more than it shows" : "fits what it holds")
   + ", and this reading was written for the other. It is " + box(one.seen.box)
   + " holding content " + one.seen.heldHeight + "px tall");
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// The label the element bounds pick draws is the figure a short of that bookmarklet is about, and
// the hint the same bookmarklet fixes in the top left is appended after it, so it paints over
// whatever of the label is underneath. header.page h1 has a top of exactly 24, which was the one
// case the old seat read as clear of the window's top and therefore above the element, landing the
// label at top 0 with its glyphs inside the hint's own band. elementFromPoint cannot see any of
// this, the whole pick being pointer-events: none, so the glyph runs are read against the hint's
// box instead.
test("the element bounds label never paints under the bookmarklet's own hint", function () {
 var one = pickRows()[0];
 var pick = one.brought && one.brought.pick;
 assert.ok(pick && pick.found, "the pick's hint and label were not both on the page to read: "
  + JSON.stringify(pick));
 assert.match(pick.says, /584 . 44\.8/,
  "the label should name the hovered h1's size, it reads " + JSON.stringify(pick.says));
 assert.ok(pick.runs.length > 0, "the label paints no text, so this reading is vacuous");
 var under = pick.runs.filter(function (run) { return run.underHint; });
 assert.deepStrictEqual(under, [], "the label's text paints inside the hint's box, which is "
  + box(pick.hint) + ", and the label is " + box(pick.label) + ": "
  + JSON.stringify(under, null, 1));
});

// The two rows the element bounds note is read through, in the order the table lists them: the
// heading at the top of article.html first, then the footer link at the bottom.
function pickRows() {
 var rows = elsewhere.notes.filter(function (x) { return x.picks; });
 assert.strictEqual(rows.length, 2, "both element bounds picks should be read away from "
  + SHORT_PAGE + ", " + rows.length + " were: "
  + JSON.stringify(elsewhere.notes.map(function (x) { return x.which; })));
 return rows;
}

// The note the pick leaves names one element and its size, and until 12.18.2026 it took the top
// right corner whatever element that was. Read on article.html at 648x648, the frame test-bm.js
// --short records in, header.page h1 runs 32 to 616 at top 24 and the note covered 54% of it: a
// viewer of a short read "Field notes on the" and the rest of the heading was behind the sentence
// naming it. Both rows are read here, because a note that moved for every pick rather than for the
// picks that need it would stand over the footer instead, and a reading of the heading alone
// cannot tell the two apart.
test("the element bounds note never stands over the element it names", function () {
 var out = [];
 pickRows().forEach(function (one) {
  if (!one.seen.found) { return; }
  var subject = one.brought && one.brought.subject;
  if (!subject) {
   out.push(one.which + ": the element the note names was never measured, so there is nothing to "
    + "read the note against: " + JSON.stringify(one.brought));
   return;
  }
  var met = overlap(one.seen.box, subject);
  if (met) {
   out.push(one.which + ": the note is " + box(one.seen.box) + " and the element it names is "
    + box(subject) + ", so the note stands over " + met.w + " by " + met.h
    + " pixels of the one thing its sentence is about");
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// seatLabelCaptureElementBounds has three answers - 24px above the element, below the element, and
// below the hint - and the reading above exercises one of them, header.page h1, which is the
// element that takes the second. A change that moved every label below its element, or dropped them
// all beneath the hint, passes that reading while moving the label for every other element on every
// page. These are the two seats the hint fix had to leave alone, identical at 648x648, 880x720 and
// 1280x720: main h2 at top 167.39 takes a label at 143.39, and the footer link at 610.84 takes one
// at 586.84, each exactly 24 above its element.
test("the element bounds label keeps its seat 24px above an element clear of the hint", function () {
 var seats = pickRows()[0].brought.seats;
 assert.strictEqual(seats.length, PICK_SEATS.length, "both seats should be read, "
  + seats.length + " were: " + JSON.stringify(seats));
 var out = [];
 seats.forEach(function (seat) {
  if (!seat.found) {
   out.push(seat.at + ": the label and the element were not both on the page to read: "
    + JSON.stringify(seat));
   return;
  }
  if (!/\u00d7/.test(seat.says)) {
   out.push(seat.at + ": the label names no size, so this reading is vacuous. It reads "
    + JSON.stringify(seat.says));
  }
  var want = seat.element.top - 24;
  if (Math.abs(seat.label.top - want) > TOUCH) {
   out.push(seat.at + ": the label's top is " + seat.label.top + ", and the element's top less 24 "
    + "is " + want + ". The label is " + box(seat.label) + " and the element is "
    + box(seat.element));
  }
 });
 assert.deepStrictEqual(out, [], JSON.stringify(out, null, 1));
});

// ----------------------------------------------------------------------------------------------- //
// The sheet over the page, which is the one panel here that is not seated
// ----------------------------------------------------------------------------------------------- //

test("the response the sheet is read on is served as JSON and drawn as one pre of raw text",
 function () {
  assert.strictEqual(sheeted.raw.status, 200, SHEET_PAGE + " should be served");
  assert.match(String(sheeted.raw.type), /application\/json/,
   SHEET_PAGE + " should be served as JSON, so the browser draws it the way a response is drawn");
  assert.match(String(sheeted.raw.pre), /^\{/,
   SHEET_PAGE + " should be drawn as one pre of raw JSON, found " + sheeted.raw.pre);
 });

test("every control of the sheet's toolbar paints inside the sheet, at every width", function () {
 eachSheet(function (at, read) {
  assert.ok(read.seen.found, at + ": the sheet should be up");
  assert.ok(read.seen.controlRow.length, at + ": the toolbar should hold controls");
  read.seen.controlRow.forEach(function (c) {
   assert.ok(!c.offWindow, at + ": " + c.what + " is pushed off the window, its right edge at "
    + Math.round(c.right) + " of " + read.seen.window.width);
   assert.ok(!c.pushedOff, at + ": " + c.what + " is pushed past the toolbar's content edge, its"
    + " right edge at " + Math.round(c.right) + " of " + Math.round(read.seen.bar.contentRight));
  });
 });
});

// The line has nowhere to go at 400px, and what it does there is wrap: the search box and the first
// button on one line, the other three under them. Nothing is pushed off the right edge at any width,
// which is the reading above, and nothing is lost to the wrap, which is this one.
test("the sheet's toolbar holds the search box and four buttons, wrapping rather than overflowing",
 function () {
  eachSheet(function (at, read) {
   assert.deepStrictEqual(read.seen.controlRow.map(function (c) { return c.what; }),
    ["the search box"].concat(SHEET_BUTTONS),
    at + ": the toolbar should hold the search box and the four buttons, in that order");
   assert.ok(read.seen.controlLines.length >= 1,
    at + ": the controls should sit on at least one line");
   read.seen.controlLines.forEach(function (line) {
    assert.ok(line.holds.length, at + ": a control line should hold something");
   });
  });
 });

test("the sheet's search box shows the whole of what a reader typed into it, at every width",
 function () {
  eachSheet(function (at, read) {
   var box = read.typed.field;
   assert.ok(box, at + ": the search box should be there");
   assert.strictEqual(box.value, SHEET_TYPED, at + ": the box should hold what was typed");
   assert.ok(box.insideSheet, at + ": the search box should end inside the sheet, right edge "
    + Math.round(box.right) + " of " + Math.round(read.typed.panel.right));
   assert.ok(!box.clipped, at + ": the box clips " + SHEET_TYPED + ", " + box.scrollWidth
    + "px of text in a box of " + box.clientWidth + "px");
  });
 });

test("the sheet's toolbar never grows so tall that the tree has no room, at any width", function () {
 eachSheet(function (at, read) {
  assert.ok(read.seen.tree.height > 0, at + ": the tree should have a box of its own");
  assert.ok(read.seen.split.share < SHEET_BAR_SHARE, at + ": the toolbar took "
   + read.seen.split.share + "% of the sheet, leaving the tree " + read.seen.split.tree + "px");
 });
});

test("the sheet's tree scrolls on its own at every width, and sits below the toolbar", function () {
 eachSheet(function (at, read) {
  assert.strictEqual(read.seen.tree.overflow, "auto", at + ": the tree should scroll on its own");
  assert.ok(read.seen.tree.scrolls, at + ": the tree should have something to scroll, "
   + read.seen.tree.scrollHeight + "px of rows in " + read.seen.tree.clientHeight + "px");
  assert.ok(read.seen.tree.top >= read.seen.bar.bottom - TOUCH,
   at + ": the tree should start below the toolbar, not under it, " + read.seen.tree.top
   + " against " + read.seen.bar.bottom);
 });
});

test("each of the sheet's readout lines reads on one line of its own at every width", function () {
 eachSheet(function (at, read) {
  ["Rows:", "Source:"].forEach(function (lead) {
   var line = read.seen.says[lead];
   assert.ok(line, at + ": the " + lead + " line should be there");
   assert.strictEqual(line.lines.length, 1, at + ": the " + lead + " line wrapped onto "
    + line.lines.length + " lines: " + line.text);
  });
  assert.ok(read.seen.says.status, at + ": the status line should be there");
 });
});

test("a row of the sheet is a marker, a key, a colon and a value, nested 16px a level", function () {
 eachSheet(function (at, read) {
  var steps = {};
  read.seen.shape.forEach(function (row) { steps[row.indent] = true; });
  var indents = Object.keys(steps).map(Number).sort(function (a, b) { return a - b; });
  assert.strictEqual(indents[0], 0, at + ": the root row should sit at the tree's content edge");
  indents.forEach(function (n) {
   assert.strictEqual(n % SHEET_STEP, 0,
    at + ": every row should sit on a " + SHEET_STEP + "px step, found " + n);
  });
  assert.strictEqual(indents[indents.length - 1], SHEET_DEEPEST,
   at + ": the deepest rows of this response are four levels in, found "
   + indents[indents.length - 1] + "px");
 });
});

// The long value wraps at 400px and at no wider width. Where it wraps to is the reading: its own
// row's content edge, which is the marker column, and not the sheet's content edge ten pixels from
// the window. A value that wrapped to the sheet's edge would leave the response's shape unreadable,
// because a row's depth is the whole of what says where it belongs.
test("a long value in the sheet wraps under its own row rather than back to the sheet's left edge",
 function () {
  eachSheet(function (at, read) {
   var row = read.seen.rows[SHEET_LONG_ROW];
   assert.ok(row, at + ": the long row should be drawn");
   assert.strictEqual(row.whiteSpace, "pre-wrap", at + ": the row should wrap its own text");
   assert.strictEqual(row.wordBreak, "break-word", at + ": the row should break a long word");
   if (!row.wrapped) { return; }
   assert.ok(row.wrapTo.insideSheet, at + ": a wrapped line should stay inside the sheet");
   assert.ok(!row.wrapTo.atSheetEdge,
    at + ": the wrapped line went back to the sheet's left edge, " + row.wrapTo.left
    + ", with the row indented to " + row.rect.left);
   assert.ok(row.wrapTo.atHeadEdge,
    at + ": the wrapped line should start at its own row's content edge, found "
    + row.wrapTo.left + " against " + row.rect.left);
  });
 });

// Two cues separate a row's own second line from the row under it, and the reading below is both.
// The leading is the smaller of them: a row's own lines sit a line-height apart, and the next row's
// first line sits that plus the one-pixel pad each of the two rows carries, so two pixels is the
// whole of what the spacing says. What a reader actually reads by is the colour and the marker
// column - a wrapped line carries its value's own colour and no marker, while every row opens with
// a marker and a key in the key colour.
test("a wrapped row of the sheet still reads as one row rather than as two", function () {
 eachSheet(function (at, read) {
  var row = read.seen.rows[SHEET_LONG_ROW];
  if (!row || !row.wrapped) { return; }
  assert.ok(row.nextStep !== null, at + ": there should be a row under the wrapped one");
  assert.ok(row.nextStep > row.wrapStep, at + ": a wrapped line sits " + row.wrapStep
   + "px under its own first line while the next row sits " + row.nextStep + "px under it, so the"
   + " leading says nothing at all");
  assert.notStrictEqual(row.valueColour, row.nextKeyColour,
   at + ": a wrapped line should not be drawn in the colour a row's key is drawn in");
  assert.strictEqual(row.nextMark.length > 0, true,
   at + ": the row under a wrapped one should open with a marker, found " + JSON.stringify(row.nextMark));
 });
});

test("a wrapped line of the sheet stays in its own row's marker column", function () {
 eachSheet(function (at, read) {
  var row = read.seen.rows[SHEET_LONG_ROW];
  if (!row || !row.wrapped) { return; }
  assert.ok(row.wrapTo.outdent > 0, at + ": the wrapped line should sit left of its own key, in"
   + " the marker column, found " + row.wrapTo.outdent + "px");
  assert.strictEqual(row.wrapTo.left, row.nextLeft, at + ": the wrapped line starts at "
   + row.wrapTo.left + " and the row under it at " + row.nextLeft);
 });
});

// The sheet is the only panel here that claims the whole window, so what it owes is the whole
// window: a point of it that answers the page is the raw response showing through a sheet that said
// it covered it. A control of the page being out of reach under it is not a finding - that is what a
// sheet is - which is why no seated reading is taken of this one.
test("the sheet covers the window, and none of the raw response shows through it", function () {
 eachSheet(function (at, read) {
  assert.strictEqual(read.seen.panel.position, "fixed", at + ": the sheet should be fixed");
  assert.ok(read.seen.covers.left && read.seen.covers.top,
   at + ": the sheet should start at the window's top left, found "
   + Math.round(read.seen.panel.left) + "," + Math.round(read.seen.panel.top));
  assert.ok(read.seen.covers.right && read.seen.covers.bottom,
   at + ": the sheet should reach the window's bottom right, " + Math.round(read.seen.panel.right)
   + "x" + Math.round(read.seen.panel.bottom) + " of " + read.seen.window.width + "x"
   + read.seen.window.height);
  assert.deepStrictEqual(read.seen.hits.filter(function (h) { return h.what !== "the sheet"; }), [],
   at + ": every point of the window should answer the sheet");
 });
});

test("the wheel over the sheet's tree scrolls the tree only, and never the page behind it",
 function () {
  sheeted.wheeled.forEach(function (round) {
   var at = SHEET_PAGE + " @" + round.at;
   assert.ok(round.before.pageHeight > round.before.pageSeen,
    at + ": the raw response behind the sheet should have something to scroll, else this reading"
    + " says nothing");
   assert.strictEqual(round.before.page, 0, at + ": the page should start at the top");
   assert.ok(round.once.tree > round.before.tree, at + ": the wheel should scroll the tree, "
    + round.before.tree + " to " + round.once.tree);
   assert.strictEqual(round.once.page, 0, at + ": the page behind should not have moved");
   assert.ok(round.ended.tree >= round.ended.treeHeight - round.ended.treeSeen - TOUCH,
    at + ": the tree should have reached its end, " + round.ended.tree + " of "
    + (round.ended.treeHeight - round.ended.treeSeen));
   assert.strictEqual(round.past.page, 0, at + ": the page behind should still be at the top after"
    + " the tree reached its end, found " + round.past.page);
  });
 });

test("every colour the sheet draws is the one its file names, in both schemes", function () {
 eachSheet(function (at, read) {
  Object.keys(SHEET_TINTS).forEach(function (which) {
   var drawn = which === "face" ? read.seen.colour.face : read.seen.colour[which];
   assert.strictEqual(hexOf(drawn), SHEET_TINTS[which],
    at + ": " + which + " should be drawn " + SHEET_TINTS[which] + ", found " + hexOf(drawn));
  });
 });
});

// Every colour the sheet paints words in, against the face it paints them on. null, the container
// summaries, the punctuation and the markers are all one grey, which is a reading of its own taken
// on 12.28.2026 and left unasserted here: the grey reads on the face at 6.15:1, so nothing is
// unreadable, but null is the one value kind drawn in the colour of the punctuation beside it and so
// the only one a reader cannot pick out by colour alone. An assertion that the two greys differ
// would be red on a panel that works, and an assertion that they match would pin a defect as
// correct, so the reading is written here rather than taken.
test("every colour the sheet paints words in reads against the face it paints them on", function () {
 eachSheet(function (at, read) {
  var face = rgbOf(read.seen.colour.face);
  ["key", "string", "number", "boolean", "null", "punctuation", "branch", "mark"]
   .forEach(function (which) {
    var c = rgbOf(read.seen.colour[which]);
    assert.ok(c, at + ": " + which + " should have a colour");
    var ratio = contrastOf(c, face);
    assert.ok(ratio >= PANEL_TEXT_CONTRAST, at + ": " + which + " is drawn "
     + hexOf(read.seen.colour[which]) + " and reads at " + ratio + ":1 on the face, under the "
     + PANEL_TEXT_CONTRAST + ":1 this size owes");
   });
 });
});

test("a branch line of the sheet is told from a leaf line without clicking one", function () {
 eachSheet(function (at, read) {
  var branches = read.seen.shape.filter(function (r) { return r.branch; });
  var leaves = read.seen.shape.filter(function (r) { return !r.branch; });
  assert.ok(branches.length && leaves.length, at + ": there should be branches and leaves to tell"
   + " apart, found " + branches.length + " and " + leaves.length);
  branches.forEach(function (r) {
   assert.match(r.mark, /[\u25b8\u25be]/, at + ": a branch should carry a marker: " + r.text);
   assert.strictEqual(r.cursor, "pointer",
    at + ": a branch line should read as clickable: " + r.text);
  });
  leaves.forEach(function (r) {
   assert.strictEqual(r.mark, "", at + ": a leaf should carry no marker: " + r.text);
   assert.strictEqual(r.cursor, "default",
    at + ": a leaf line should not read as clickable: " + r.text);
  });
 });
});

test("every row of the sheet keeps the marker's box, so branch and leaf keys line up", function () {
 eachSheet(function (at, read) {
  read.seen.shape.forEach(function (r) {
   assert.ok(Math.abs(r.markWidth - SHEET_MARK) <= 0.5, at + ": the marker box should be "
    + SHEET_MARK + "px on every row, found " + r.markWidth + " on " + r.text);
  });
  assert.ok(read.seen.shape.filter(function (r) { return r.mark === "\u25be"; }).length,
   at + ": an open branch should show the open marker");
 });
});

// ----------------------------------------------------------------------------------------------- //
// The marks dom_Note_PersistentHighlights writes into the page's own sentences
// ----------------------------------------------------------------------------------------------- //

// The reading the file's own comment asks for: the colour of the marked words is worked out from
// the background laid under them rather than inherited from the page, so that a mark on a dark
// page is not white on yellow. What the words came out as is read from the CSSOM, and what they
// owe the colour under them is the figure the panels here already owe their own faces.
test("the words a highlight marks read against the colour it lays under them", function () {
 assert.strictEqual(marks.reads.length, VIEWPORTS.length * PANEL_SCHEMES.length,
  "the mark should be read at every width in both schemes, it was read "
  + marks.reads.length + " times");
 marks.reads.forEach(function (read) {
  assert.strictEqual(read.picked, MARK_PHRASE,
   read.at + ": the phrase selected should be " + JSON.stringify(MARK_PHRASE) + ", it was "
   + JSON.stringify(read.picked));
  assert.ok(read.seen.found, read.at + ": H should leave a mark on the phrase, it left none");
  assert.strictEqual(read.seen.text, MARK_PHRASE,
   read.at + ": the mark should hold the phrase and nothing else, it holds "
   + JSON.stringify(read.seen.text));
  var ink = rgbOf(read.seen.colour);
  var face = rgbOf(read.seen.under);
  assert.ok(ink && face, read.at + ": the mark should name a colour and a background, it names "
   + read.seen.colour + " on " + read.seen.under);
  assert.ok(read.seen.inline, read.at + ": the mark's colour should be set on the mark itself, so "
   + "that a page painting its text white cannot reach it; it is inherited");
  var ratio = contrastOf(ink, face);
  assert.ok(ratio >= MARK_CONTRAST, read.at + ": the marked words should read against what is laid "
   + "under them at " + MARK_CONTRAST + ":1, " + read.seen.colour + " on " + read.seen.under
   + " is " + ratio + ":1");
 });
});

// A mark is a span with a background, and an inline box paints its background over the font's own
// height rather than over the line box, so the mark stops short of the line above and below it.
// That is what keeps a highlighted sentence legible in a paragraph rather than a band of colour
// across three lines, and it is the first thing a mark wrapped in a block would lose.
test("a highlight paints on its own line and reaches into neither line beside it", function () {
 marks.reads.forEach(function (read) {
  var bands = read.seen.bands;
  assert.ok(bands.length >= 2, read.at + ": the paragraph read should wrap, so that there is a "
   + "line either side of the mark; it paints " + bands.length + " line(s)");
  assert.ok(read.seen.rects.length > 0, read.at + ": the mark should paint something");
  read.seen.rects.forEach(function (r) {
   var own = -1, most = 0;
   bands.forEach(function (b, i) {
    var over = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
    if (over > most) { most = over; own = i; }
   });
   assert.ok(own >= 0, read.at + ": the mark at " + box(r) + " sits on no line of the paragraph");
   bands.forEach(function (b, i) {
    if (i === own) { return; }
    var over = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
    assert.ok(over <= 0.5, read.at + ": the mark on line " + (own + 1) + ", " + box(r)
     + ", paints " + Math.round(over * 100) / 100 + "px into line " + (i + 1) + ", which runs "
     + Math.round(b.top) + " to " + Math.round(b.bottom));
   });
  });
 });
});

// The panel keeps nothing but its own buttons, so a mark that ends up under it still answers. It is
// the reading "no seated panel takes a click aimed at a control of the page under it" takes of the
// page's own links, asked of what this bookmarklet put on the page itself - and unlike a link, a
// mark can be put anywhere a reader can scroll to, so the stop is made rather than looked for.
test("a highlight scrolled under the panel still answers a click", function () {
 assert.strictEqual(marks.clicks.length, VIEWPORTS.length,
  "the stop should be made at every width, it was made " + marks.clicks.length + " times");
 var covered = 0;
 marks.clicks.forEach(function (one) {
  assert.ok(one.seat.panel, one.at + ": the panel is not there");
  assert.strictEqual(one.seat.marks, 1, one.at + ": there should be one mark on the page before "
   + "the click, there are " + one.seat.marks);
  if (!one.seat.covers) { return; }
  covered++;
  assert.ok(one.seat.atIsMark, one.at + ": the panel covers " + one.seat.covers.w + "x"
   + one.seat.covers.h + " of the mark, and what answers at its own centre (" + one.seat.centre.x
   + "," + one.seat.centre.y + ") is " + one.seat.at + " rather than the mark");
  assert.strictEqual(one.after.marks, 0, one.at + ": a real click on the mark under the panel "
   + "should take it off, " + one.after.marks + " mark(s) are still there and the panel says "
   + JSON.stringify(one.after.says));
  assert.match(one.after.says, /Took one highlight off/,
   one.at + ": the panel should say the highlight came off, it says "
   + JSON.stringify(one.after.says));
 });
 assert.ok(covered > 0, "no width put the mark under the panel, so none of these clicks read "
  + "whether it takes one");
});

// The other half of that choice. Yellow is a light background, so every reading above takes the
// branch that answers black; a file that had hard-coded black would pass all of them. These run
// the same bookmarklet with its one colour line rewritten, which is what its own comment says the
// variable is for, and read that a dark background answers white instead.
test("a highlight picks its words' colour from the background, dark or light", function () {
 assert.ok(marks.rewrote, "the colour line " + MARK_COLOUR_LINE + " should be in " + MARK_FILE
  + "; the readings below ran the file unchanged and so read nothing");
 assert.strictEqual(marks.inks.length, MARK_INKS.length,
  "every background should be read, " + marks.inks.length + " of " + MARK_INKS.length + " were");
 marks.inks.forEach(function (read) {
  assert.ok(read.seen.found, read.at + ": H should leave a mark, it left none");
  var ink = rgbOf(read.seen.colour);
  var face = rgbOf(read.seen.under);
  assert.ok(ink && face, read.at + ": the mark should name a colour and a background, it names "
   + read.seen.colour + " on " + read.seen.under);
  assert.deepStrictEqual(ink, read.want, read.at + ": the words should come out rgb("
   + read.want.join(", ") + ") against it, they come out " + read.seen.colour);
  var ratio = contrastOf(ink, face);
  assert.ok(ratio >= MARK_CONTRAST, read.at + ": the marked words should read against it at "
   + MARK_CONTRAST + ":1, " + read.seen.colour + " on " + read.seen.under + " is " + ratio + ":1");
 });
});
