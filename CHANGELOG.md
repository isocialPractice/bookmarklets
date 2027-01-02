# Changelog

All notable changes to the bookmarklets in this repository are documented in
this file.

> Release mode: dated - this project does not publish versions, tags, or
> releases. Entries are keyed by the date the work was applied.

## [01.02.2027]

### Added

- `JSFormatted/dom_Clutter_ClearThenCopyAsMarkdown.js`: the two halves of clearing a page and
  copying it, in one bookmarklet. It picks and hides elements the way
  `dom_Clutter_ClickToHide.js` does - the glass, the outline, the wider and narrower steps,
  undo, the fixed-bar sweep and the scroll unlock - and marks each element it hides with
  `data-hidden-clutter=1` as it goes. `Ready to Copy`, in place of that bookmarklet's
  `Done`, stands the picking down, drops every marked subtree from a clone of the page, and
  converts what is left to GitHub flavored Markdown with the same integrity-pinned
  `turndown` and `turndown-plugin-gfm` `dom_Clipboard_ConvertPageToMarkdown.js` loads, then
  writes it to the clipboard. Hiding and marking are one step, so undo takes the mark off
  with the style and a restored element is copied again.
- `JSFormatted/window_PageOffset_ScrollToPercent.js`: a prompt for a percentage of the page
  and a jump to that offset, the companion to `window_PageOffset_CustomPageDown.js`. It
  reads a bare number or one written with a percent sign, treats anything over a hundred as
  the bottom, and leaves the page exactly where it was when the prompt is cancelled.
- `JSFormatted/window_Timer_FocusTimer.js`: a countdown overlay for timed work, started from
  a prompt for the minutes. It says `A reload clears this timer` in the panel from the
  moment it opens rather than vanishing unannounced, counts off a clock reading instead of
  its own ticks so a slow page cannot make it drift, pauses and resumes, and ends on
  `Time is up`. A second run closes it, as Esc and `Done` do.
- `test/fixtures/pages/demo-notice.html`: a page written for the clear then copy short. It is
  a library card page of cliche data with one promotional notice in the middle of it, which
  is the thing a reader clears before copying, so the Markdown the short shows reads
  differently from the page it was taken from. It carries no `Try these on this page` block,
  as the other demo pages do not.
- `test-bm.json` entries for the three bookmarklets, and
  `.videos/support/record-clear-then-copy-as-markdown.json`, the recording config for the
  short. The clear then copy entry hides one element on `snippet.html` and pins the whole
  Markdown the clipboard then holds, which is that page's converted output with the hidden
  paragraph and its separator gone. The scroll to percent entry answers its prompt three
  times - 100, 50 and cancelled - and reads the page's own offset readout after each. The
  focus timer entry runs a three second countdown to `Time is up`.
- README entries for the three, each linking its gist, and a video block linking the clear
  then copy short in place of that entry's `<!-- PASTE VIDEO HERE -->` comment.
  `install.html` is regenerated for all three.

## [01.01.2027]

### Fixed

- The three window URI panels, which all took a click a reader aimed at a link of the page
  under them: `JSFormatted/window_URI_CleanTrackingParams.js`,
  `JSFormatted/window_URI_CopyMarkdownLink.js` and `JSFormatted/window_URI_ShowQrCode.js` each
  gave the panel's own box `pointer-events: auto` and `text-align: left`, so the box answered
  for every point it painted and its two buttons started at the panel's left content edge,
  where a page keeps its column. Each now carries the pair `dom_Text_WordCount.js` has had
  since 12.25.2026: `pointer-events: none` on the box with the `auto` each button already
  asks for, and `text-align: right` on the panel with every line of words asking the left
  alignment back through a line helper of its own.
- `JSFormatted/window_URI_ShowQrCode.js`: the drawn code is capped at the panel's own 330px
  content face, which is 165 modules at the two whole pixels a module a camera needs off a
  screen. Above that the scale floored to 2 and the canvas painted past the panel and, from
  version 38 up, outside the window, where a fixed box adds nothing to the page's scroll
  width and the strip is simply cut - the right quiet zone first, which is the side a camera
  reads the code's size off. An address needing a larger version now gets the sentence an
  address no version holds gets, and the canvas is cleared whenever there is no code, so
  `Draw again` on a new address can no longer leave the code of the address before it under a
  sentence saying there is none.
- `JSFormatted/window_URI_CleanTrackingParams.js`: the line that stripped a bare question mark
  is gone, with the comment that described it. `URLSearchParams.delete()` sets an address's
  query to null once its serialization is empty, so no question mark is ever left; what the
  line did reach was the fragment, whose own trailing question mark it took out of an address
  it then copied and wrote to the address bar.

### Added

- `test/pages.test.js`: a row for each of the three panels in `SEATED_PANELS`, on
  `article.html`, the clean one carrying its entry's own query so the panel reaches the face
  the reading was taken at. Nothing in the file read these three before, which is how all
  three passed `node test-bm.js` and `npm test` while taking that click. A row can now name a
  `query`, which the two passes that open a row's page append. And a pass of its own for the
  QR panel's drawn surface, which no row can read: at five address lengths and the three
  widths, the canvas inside the panel's face and inside the window, its quiet zone white on
  all four sides, its three corner squares whole, and nothing painted at all for an address
  the cap refuses.
- `test/fixtures/pages/demo-feed.html`: a page written for the parsed height short. It appends
  three more updates every time a reader reaches its foot and says in a fixed bar how many it
  has appended and how tall it has grown, both read off the document, so a page held at the
  height it had can be told from one that is not. It carries no `Try these on this page`
  block, as the other demo pages do not.

### Changed

- `README.md`: the video block for `dom_Parse_DomStopPageParsedHeight.js` in place of its
  entry's comment. `install.html` is regenerated for the three changed files and the new
  short.
- `docs/testing.md`: the fixture folder now holds three demo pages rather than two, and the
  entry for the new one says why a bookmarklet that holds a page's height needs a page that
  reports its own.

## [12.31.2026]

### Added

- `JSFormatted/window_URI_CleanTrackingParams.js`: takes the campaign and click identifiers
  out of the address bar and copies what is left. The names it removes are one configurable
  comma list, where a trailing star matches a family, so the `utm_` family is one entry
  beside `fbclid`, `gclid` and the rest; the comparison ignores case, as a query string's own
  names often do. What is left is written back with `history.replaceState`, so the page is
  not loaded again and nothing a reader has typed or scrolled to is lost, and a query that
  held nothing but trackers loses its question mark with them. The fragment is left exactly
  as it is: a site reads one with its own router rather than as a query. Its readout names
  every parameter it removed, and a second run closes it.
- `JSFormatted/window_URI_CopyMarkdownLink.js`: copies the current page as
  `[Page title](address)`. The title is the page's own, with its white space collapsed,
  falling back to the first `h1` and then to the host, because a link with nothing between
  its brackets is not one a reader can use. A bracket or a backslash in the title is escaped
  and an address holding a bracket, a space or an angle bracket is wrapped in angle brackets,
  which is the form Markdown has for it rather than percent-encoding that a reader would not
  recognise.
- `JSFormatted/window_URI_ShowQrCode.js`: draws a QR code of the current address in a panel,
  so the page opens on a phone. The whole encoder is in the file - byte mode at error
  correction level M, every version from 1 to 40, its own field arithmetic, its own Reed
  Solomon remainders, the block interleave, all eight masks scored by the usual rules, and
  the format and version bit patterns - because a service that returned the picture would be
  handed the address of every page the bookmarklet is used on. The code is drawn on a canvas
  in whole modules with the four module quiet zone a camera needs, and the panel says which
  version it drew and how many bytes the address took. An address too long for version 40
  gets that sentence rather than a half-drawn code.
- `test-bm.json`: an entry for each of the three. The clean one opens its practice page with
  a query of three trackers and one ordinary parameter, and reads the parameters it named,
  the address bar afterwards and the clipboard; the Markdown one reads the exact link off the
  clipboard; the code one reads the canvas, the version and the module count the panel
  reports for its page's own address. Each runs a second time and reads its readout gone.

### Changed

- `README.md`: entries for the three new bookmarklets under `# Window Bookmarklets`, each
  linking its new gist, and the video block for `dom_Parse_DomStopPageParsing.js` in place of
  its entry's comment. `install.html` is regenerated for the three files and the new short.

## [12.30.2026]

### Changed

- `test-bm.json`: the entries for `window_Style_BoldSelectedText`,
  `window_Style_ItalicSelectedText` and `window_Style_UnderlineSelectedText` each press the
  combo a second time, with the styled run itself selected, and read the mark gone and the
  paragraph's own words back whole. Until now only the styling half of each was read, and the
  code review of 12.29.2026 reported the removal half as unreachable: the family cuts the tag
  name out of its own open tag at the first space, and `strong`, `em` and `u` carry none. The
  guard that leaves a tag with no space alone has been in all three files since
  `remove only selected style - Fixes #9`, so the branch does fire, and these six steps are
  what says so rather than a reading of the source. Each was checked against a copy of the
  file with that guard disabled, where the new step fails.
- `JSFormatted/window_Style_ClearSelectedTextStyle.js`: its instruction alert and the comment
  on `isStyleMark_clearStyleText` say what the file does. Both promised that the page's own
  styling is left alone, which holds for a `span` - one is taken only when it carries a
  background of its own - and not for the other four marks, which the family writes as bare
  tags it shares with the page, so a `strong` or an `em` the page itself wrote inside the
  selection comes off with them. `README.md` and this file were corrected on 12.29.2026; this
  is the file's own copy of the claim.
- `README.md`: the `window_Style_` bold, italic and underline entries say that the combo
  pressed again, with some of the styled text selected, takes the style back off, as the
  strikethrough entry already did. The video block for `dom_Inspect_CopyElementSelector.js`
  takes the place of its entry's comment, and `install.html` is regenerated for the new short.

## [12.29.2026]

### Added

- `JSFormatted/window_Style_StrikethroughSelectedText.js`: the fifth of the
  `window_Style_` family, beside bold, italic, underline and highlight. It reads the same
  key combo in the same way the other four do - `Control + Shift + s`, one key at a time -
  and wraps the selection in an `s` element, which is the one mark of the five that needs
  no style of its own. One thing is new here: a second run of the file finds the first
  through a key on the window and takes that run's key listener off rather than adding a
  second, so the combo is read once however many times the bookmarklet is clicked.
- `JSFormatted/window_Style_ClearSelectedTextStyle.js`: the other end of that family.
  `Control + Shift + x` with styled text selected takes out every mark the family wrote
  that the selection touches - `strong`, `em`, `u`, `s`, and a `span` carrying a
  background of its own - and touches no stylesheet of the page's. The span is the one of
  the five it can tell from the page's own element of the same name, because the family
  writes the other four as bare tags: a `strong` or an `em` the page itself wrote inside
  the selection comes off with them, and a `span` of the page's that carries no background
  stays as it is. It walks from the
  document element and asks `Range.intersectsNode`, so a mark above the selection is
  found as readily as one inside it, which is what a reader who selects half a bolded
  sentence has. Each mark is unwrapped rather than flattened, so a link inside one
  survives; the parents are normalized afterwards, so the words come back as one text
  node; and the `bm_window_style` id the family leaves on the parent of a selection is
  taken off with them.
- `JSFormatted/dom_Note_PersistentHighlights.js`: highlights saved per page and laid back
  on the next run. A highlight is written down as the words themselves and how many times
  those same words start earlier in the page, so the second "the library" of a page comes
  back on the second one; a highlight whose words have gone is counted and kept rather
  than thrown away. The mark it writes is the same shape the family above writes and
  removes - a span carrying a background - built with `createElement` and
  `style.setProperty`, so it draws on a site whose content security policy refuses an
  inline style. A selection reaching across two paragraphs is marked and saved as one
  piece per text node, because a range over an element boundary cannot be wrapped without
  moving the page's own markup. H highlights the selection, a click takes one highlight
  off, X forgets the page, and Esc puts the page back with the list kept. Each mark carries
  the count of its own words that the list is keyed on, and a click reads it back, so a
  reader who highlighted the same words in two places and clicks one of them takes that one
  off and keeps the other: by the words alone both are the same highlight, and clicking
  either took both out of the list. Its panel's own
  box takes no pointer events and each of its buttons asks for them back, so the page
  keeps every click the panel is not using: a reader goes on following the page's links
  while their highlights sit over it, which is the whole point of a highlight. The marked
  words are drawn in a colour worked out from the background rather than inherited from
  the page: a highlight that keeps the page's own colour is white on yellow the moment the
  page is a dark one, which is a highlight nobody can read, and it is the defect
  `## Existing Bookmarklets` in `TODO.md` already carries an item about for another file.
  The configured background may be any colour a page's CSS accepts, so it is resolved by
  setting it on a probe, reading it back as rgb and taking its relative luminance, once per
  run. The entry pins that the mark carries a colour of its own rather than inheriting.
- `test-bm.json`: an entry for each of the three. The strikethrough one styles the
  practice article's sentence, runs once more, and presses the combo again, so the
  `count: 1` after it is what says the second run took the first run's listener off
  rather than adding a second beside it. The clear one runs the bold bookmarklet
  first, clears what it wrote, reads the paragraph's own words back whole, then runs the
  highlight bookmarklet on the same paragraph and clears that too - the second half only
  works because the first half normalized the text node, which is the step a selection
  needs to be readable again. The highlights one makes a highlight, reads the one new
  storage key, turns the bookmarklet off and reads the mark gone, runs it again and finds
  the highlight laid back, then forgets the page and reads the key gone with it.
- `test/pages.test.js`: a sixth row in `SEATED_PANELS`, for the panel
  `dom_Note_PersistentHighlights` draws, added with the bookmarklet rather than after a
  review found something. It is the first panel in that list seated in the top right
  rather than a bottom corner, so neither of the two stops the list already takes - the
  page at rest and the page at its end - puts one of the page's own controls under it at
  any of the three widths, and the row asks for the third stop, which scrolls a control's
  centre into the panel's band. That reading is what found the panel taking the click
  aimed at the practice article's "stop table" link, at 880px and twice at 400px, while
  `test-bm.json` and the rest of `npm test` passed.

### Changed

- `README.md`: entries for the three new bookmarklets, each linking its gist and its raw
  file, with the two `window_Style_` ones carrying the family's own "Works with" line as
  the four already here do. The video block for `dom_Edit_ToggleDesignMode.js` takes the
  place of its entry's comment. `install.html` is regenerated for all four, so its tables
  carry the three new bookmarklets and the new short.

## [12.28.2026]

### Added

- `JSFormatted/dom_Parse_PrettyPrintJson.js`: a page served as raw JSON read as a
  collapsible, searchable tree. It takes the response off the page - a browser handed
  `application/json` draws it as one `pre` of text - parses it with `JSON.parse` and
  nothing else, and draws a row per key under the branch it belongs to, each one built
  with `createElement` and `textContent`, so a string in the response that reads as
  markup stays the characters it is. Two levels stand open on the first run; Expand all
  and Collapse all take every branch at once, a click on a branch's own line takes that
  one, and the readout counts the rows on screen against the rows there are. The search
  box hides every row that does not match and keeps the branch down to each one that
  does, opening the way to a match in a folded part of the response and putting the open
  state back when the box is cleared - a fold the reader makes while the box holds
  something, by either button or by a click, is their own and is what the cleared box
  puts back, rather than being thrown away with the search. Copy puts the formatted
  JSON on the clipboard and says how many characters it wrote, Esc puts the tree away,
  and the page itself is never touched: the tree is a sheet over it, so there is
  nothing to put back.
- `test/fixtures/pages/api.json`: the first fixture here an entry opens as a response
  rather than as a page. A made-up parts listing for Acme Corp with eight top level keys,
  three records nested two deep, an empty array and a null, and two strings that read as
  markup - a `b` element and an `img` - which are what the tree's `textContent` is proved
  against: the entry counts both tags inside the panel at zero rather than taking the row
  text as proof on its own.
- `test-bm.json`: the entry for `dom_Parse_PrettyPrintJson`, 50 steps on that response,
  reading the raw `pre` before the run and then the whole of the tree - the row counts at
  each of the three fold states, a branch opened and closed by a click on its own line,
  two searches with the rows they match and the rows they leave on screen, the clipboard,
  Escape, and the second run that puts the tree away.

### Changed

- `docs/testing.md`: a fixture url names a file rather than a page. Each is served under
  the media type its extension gives, so `fixture:api.json` arrives as
  `application/json` and the browser draws it as one `pre` of raw text, which is the page
  a bookmarklet written for a response meets. The folder's listing names that file and
  what it holds.
- `README.md`: the entry for `dom_Parse_PrettyPrintJson.js`, and the video block for
  `dom_Clutter_RemoveStickyElements.js` in place of its entry's comment. `install.html`
  is regenerated for both, so its table carries the new bookmarklet and the new short
  beside that entry's gist and raw file.

## [12.27.2026]

### Added

- `test/pages.test.js`: the find and replace panel's cost to the page under it,
  stated as an exception and measured rather than argued. "No seated panel takes a
  click aimed at a control of the page under it" was written for panels whose whole
  surface but a button band is passive, and a panel holding fields a reader types
  into cannot meet it: a field has to answer at every point of itself or nothing can
  be typed into it. Two readings take its place. "The find and replace panel answers
  only for the page controls its own controls are painted over" reads every control
  of both pages at every width and in both schemes, allows a control to be lost only
  where one of the panel's own controls is painted over its centre, and pins the
  three that are: the "stop table" link to the Count button at 880px on
  `article.html`, the page's own email field to the Replace with field at 880px on
  `form.html`, and its name field to the Replace all button at 400px there. A control
  lost anywhere else is a failure, and so is one of the three coming free. "The find
  and replace panel's fields and buttons take no more of its face than they measured"
  reads the geometry that costs them - each field exact at 314px of the 330px face,
  the buttons band a ceiling at 236px starting 88px past the content edge - so a band
  or a field that grows back is caught by its own figure. The suite takes eleven
  readings of this panel rather than nine.
- `docs/testing.md`: the pass that reads the find and replace panel, which nothing
  in the testing guide covered, and the exception it states - what the panel owes
  instead of the seated-panel rule, the three controls it answers for, and the
  geometry that costs them.
- `README.md`: the video block for `dom_Clutter_ClickToHide.js`, in place of its
  entry's comment, and `install.html` regenerated for it, whose More column now
  carries that short beside the gist and the raw file.

### Changed

- `test/pages.test.js`: `readFindPanel` names each of the panel's own controls by
  kind and label rather than keeping bare rectangles, reads the buttons band as one
  box off the four buttons, and reads the page's own controls under the panel the way
  the seated panels are read, with the part of the panel that answered for each.

## [12.26.2026]

### Added

- `JSFormatted/dom_Search_FindAndReplaceText.js`: find and replace the page's own
  words for a mock-up or a screenshot. It walks the page's text nodes and nothing
  else, so markup is never touched and a replacement holding `<` or `&` stays the
  words that were typed rather than becoming an element on the page's own origin.
  Two boxes and two options - Regular expression and Match case - and four buttons:
  Count says how many matches there are without changing anything, Replace all
  rewrites them, Undo puts the last replace back and Done closes the panel. The
  undo is a stack of batches, each keeping every text node it rewrote word for
  word, so an undo writes the page's own words back rather than a guess at them,
  and it lives on the window, so a later run still puts back what an earlier one
  replaced. With the regular expression option off the find text is taken
  literally and a `$` in the replacement is the character it looks like; with it on
  a back reference such as `$1` is the reader's own. A pattern this browser cannot
  read, and one that matches the empty string, are both refused with the reason in
  the panel rather than applied, and a find matching more than 5000 times says so
  and changes nothing.
- `test-bm.json`: an entry for it on `article.html`, 63 steps. It reads the page
  before and after, so the replace and the undo are read on the page's own words
  rather than only in the panel's figures: a plain find counted without changing
  anything, a replace and its undo on the first heading, an undo with nothing left
  to undo, the Match case option counted both ways, the regular expression option
  counted both ways, the two patterns that are refused, and a back reference
  replacing four matches in three places and put back again.
- `test/fixtures/pages/demo-links.html`: a second demo page, made up for the short
  of `dom_Clipboard_MakeMdLinkList`. Three lists of links under their own headings,
  with no menu, sidebar or footer whose links a link list has to leave out, so the
  copied result shows the headings and the grouping rather than the `Section N`
  fallback a page's lone links give. Like `demo-recipe.html` it carries no `Try
  these on this page` block, so it is not one of the pages a reader is shown.
- `.videos/support/record-make-md-link-list.json`: the recording config for that
  short, so it can be shot again. The bookmarklet changes nothing on the page and
  reports through an `alert`, so the config carries a `show` step that pastes the
  clipboard into a drawn note and renders it as Markdown.

### Changed

- `README.md`: an entry for `dom_Search_FindAndReplaceText.js` with its gist, and
  the entry for `dom_Clipboard_MakeMdLinkList` links its short in place of its
  `<!-- PASTE VIDEO HERE -->` comment.
- `docs/testing.md` and `test/pages.test.js`: both named `demo-recipe.html` as the
  one page in the fixtures folder that is recorded on rather than practised on;
  both now name the two.

## [12.25.2026]

### Fixed

- `JSFormatted/dom_Text_WordCount.js`: the panel's three buttons no longer take a
  click a reader aimed at a link of the page under them. The panel's box takes no
  pointer events so the page stays clickable through it, and each button asks for
  them back; the three of them are the panel's last line, so they are the band a
  click meets along its bottom, and they started at the panel's left edge, which
  is where a page lays its prose. The panel now aligns that line to the right edge
  it is seated against, and each line of words asks the left alignment back, so a
  control the panel covers is clicked through the panel's own box. Measured on
  `article.html` at 1280, 880 and 400 pixels wide in both colour schemes, at rest
  and at the end of the page: before, a real click at the centre of `main
  a[href='table.html']` at 880px and of `footer.page a[href='index.html']` at
  400px left the address where it was; after, both follow their links, and the
  panel's own lines, buttons, seat and figures are unchanged.
  `dom_Edit_ToggleDesignMode.js` seats its one button in the corner its badge sits
  in for the same reason.

### Added

- `test/pages.test.js`: a `SEATED_PANELS` row for the word count panel, which nothing
  in the file read. The panel's own entry in `test-bm.json` reads its figures, its
  clipboard line and its scope as text, and the five panels the file measured did not
  include it, so the swallowed click above passed both
  `node test-bm.js dom_Text_WordCount` and `npm test`. The row reads the panel at
  every width: its lines and buttons against its own border box, its three buttons
  answering at their own centres and in order, and the click it hands back to a
  control it covers. It needs no `bring` - the two stops the list already takes put
  a control under the panel at 880px at rest and at 400px at the end of the page.
- `test/pages.test.js`: a fourth reading every seated panel takes, which asks where
  inside the panel's box a line starts its words rather than only that the line fits
  the box. A line's box is the whole of the panel's face whichever way the words in
  it are aligned, so a panel that aligns its last line to the edge it is seated
  against would read its figures down that edge, with the hit test, the box reading
  and the button centres all still passing, if one line stopped asking the left
  alignment back. `readSeatedPanel` now carries each line's computed alignment, its
  first glyph run and the panel's own content edges, and all four rows are held to
  starting their words at the left one.
- `docs/testing.md`: that fourth reading, and `dom_Text_WordCount` as the fourth
  seated panel, in the passage that said three things were checked.

### Changed

- `README.md`: the entry for `dom_Clipboard_ConvertPageToMarkdown` links its short
  in place of its `<!-- PASTE VIDEO HERE -->` comment.

## [12.24.2026]

### Added

- `test-bm.js`: a `show` step, which draws into a `--short` recording what a recording
  cannot film. It pastes the clipboard into a drawn note and renders it as Markdown, or
  draws the last native dialog the page opened. What it draws is the value read when the
  step runs, and in a run that records no short it does nothing. The drawing is in
  `short-stand-in.js`.
- `test/fixtures/pages/demo-recipe.html`: a short made-up recipe with no menu, sidebar or
  footer, for the short of `dom_Clipboard_ConvertPageToMarkdown`.
- `JSFormatted/dom_Text_WordCount.js`: count the words, characters and reading
  time of whatever is selected, and of the page's own main content when nothing
  is. The main content is found the way `dom_Clutter_ReaderView` finds its
  article - step into the child holding most of the text that is not the labels
  of its links, for as long as a child holds nearly all of it - so no knowledge
  of what a site calls its parts is needed, and the figures then count every word
  that block holds, link labels included, because a page's word count that left a
  link's words out would not be the page's word count.
  - The panel follows the selection live rather than waiting for a button, and
    letting go of one counts the main content again. A selection made inside the
    panel is not the reader's reading and is passed over.
  - Characters are counted with the runs of whitespace a page's markup leaves in
    its text collapsed to one space, so the figure is the text a reader sees
    rather than the indenting of the file it came in. Copy puts the three figures
    on the clipboard as one line, and nothing of the page's own text leaves the
    page.
  - Nothing on the page is changed to count it, so there is nothing to put back:
    Escape, Done or a second run takes the panel away and the page is as it was.
- `test-bm.json`: an entry for the new bookmarklet, which reads the figures for
  `article.html`'s `main` and for a paragraph selected in it, the pair the Copy
  button writes, and the return to the main content when a click on the page
  clears the selection.
- `test/pages.test.js`: a reader and a pass of its own for the two panels of
  `dom_Create_TermDefinitionFlashCards`, which the seated-panel readings beside
  them cannot hold. The picker lays a transparent glass over the whole window, so
  its shadow root opens with the glass rather than with the panel, and every
  control of the page answers as the host - which for a seated panel is the defect
  that reading exists to find. What separates a modal layer from a panel that
  swallows a click is a pair of clicks at one point: the glossary page's footer
  link takes no click at any of the three widths while the picker is up, and the
  same click at the same point reaches `/index.html` once Escape has removed the
  host. Five readings in all - both panels inside their own box and the window
  with each seat and cap pinned, the glass by that pair of clicks, the deck for
  covering no control and for leaving that link clickable beside it, and the
  colours of both panels and the pick label in each scheme.
- `test/install.test.js`: the install page's pair read at 1680 as well as at
  1760, through one set of assertions rather than two, and at 1679 beside the
  1280 already read below the threshold. 1680 is the narrower of the two paired
  states and so the tighter reading of every figure the band answers for - the
  narrowed box is 977 pixels there against 1057 at 1760 - and 1679 is the only
  reading in the file that holds the stylesheet to the number the constant names
  rather than to the two constants being in order.

### Changed

- `JSFormatted/dom_Clipboard_ConvertPageToMarkdown.js`: a readout in the corner of the
  page in place of the `alert()`. It says how many characters were copied, or why the
  page could not be converted, lets clicks through to the page, and closes on Escape or
  a second run. The conversion and its two pinned libraries are as they were.
- `test-bm.json`: that bookmarklet's entry reads the readout beside the clipboard, and
  the second run that closes it.
- `JSFormatted/siteSpecific_YouTube_ShowShortReleaseDate.js`: the date chip sets
  its own background and text colour together, so it reads the same whichever
  theme the reader's YouTube is on. It carried a 9.5% black wash and no colour at
  all, which reads as a grey chip on the light theme and adds nothing a reader can
  see on the dark one, where the page behind it is already near black and the text
  is whatever the page gives it. The pair the narrow window branch already set is
  now set in the main styling block, and that branch sets nothing but the top it
  lifts the date by. Nothing branches on `prefers-color-scheme`: YouTube's theme
  is a setting of the account rather than of the browser, and a signed out browser
  is served the light shell under either scheme, so the scheme says nothing about
  what the reader is looking at.
- `test-bm.json`: the chip's entry reads its own two colours back, after the first
  placement and again after a second run replaces the chip, so the chip is no
  longer taking either from the page. The `dom_Clipboard_ConvertPageToMarkdown`
  entry waits twelve seconds rather than four before reading the clipboard: it
  loads two pinned libraries over the network and then waits half a second of its
  own, and four seconds lost that race once on 12.24.2026 and won it on the next
  run. Nothing it asserts changed.
- `README.md`: an entry for the new bookmarklet.
- `install.html`: written again for the new bookmarklet.
- `docs/testing.md`: the flash card pass and the install page's pair, which was
  not documented here at all, and the practice page count, which `glossary.html`
  made fifteen.

### Notes

- The recording for the short of `dom_Clipboard_ConvertPageToMarkdown`, which could not
  be made earlier in the day, is made: 8.4 seconds, with no still past a second and a
  half. It is not rendered or posted yet. The bookmarklet's gist is revised.
- The owed short was `dom_Clipboard_ConvertPageToMarkdown`, and it could not be
  recorded. That bookmarklet changes nothing on the page and reports only through
  `alert()`, which is neither drawn into a recording nor left standing by the
  harness: a `--short` run from a masked scratch config wrote 1.5 seconds with the
  stills cut from 1.5 to 14.926 seconds. Nothing was rendered and nothing posted.
  The cause is queued under `## Existing Bookmarklets` in `TODO.md` as a readout
  to put in the alert's place, which is what makes that short possible at all.

## [12.23.2026]

### Added

- `JSFormatted/dom_Create_TermDefinitionFlashCards.js`: pick term and definition
  pairs off a page and copy out a second bookmarklet that studies them as flash
  cards. Pick mode outlines the shape under the pointer the way
  `dom_Clutter_ClickToHide` outlines an element, and reads three of them: a list
  item that opens with a bold term, a card holding one heading over its text, and
  a two column table, whose whole body is taken in a single pick. The panel
  counts what has been taken, drops the last pick whole, and carries the term
  side setting. Done puts the deck on the clipboard as a bookmarklet of its own
  and opens that deck on the page, so what was copied is on screen the moment it
  is copied.
  - The copied bookmarklet is the pairs as a data literal followed by the study
    view, which is this file's own viewer function written out with `String()`
    rather than a second copy of it: one function serves the deck shown here and
    the deck the clipboard carries, and nothing is run from a string at either
    end. Every character outside plain ASCII is written as a unicode escape, and
    so is the percent sign, which a bookmarks bar would otherwise decode out of
    the line it is pasted into.
  - Closing the deck takes its keyboard handler with it. That handler stops the
    keys it uses from reaching the page, and a second run of either bookmarklet
    takes the deck off by id, from code that cannot reach the handler's own
    closure, so it stands down and unbinds itself once its host is gone. Closing
    the deck that way otherwise left the page without its space bar, its Enter
    and its arrow keys until it was reloaded.
  - The term side setting turns each pick the right way round as it is taken
    rather than at the end, so one deck can hold a list, a card and a table whose
    terms are in the right column, and every card in it still opens on its term.
    A single setting applied to the finished deck could only have read one of
    those orientations correctly.
- `test/fixtures/pages/glossary.html`: a practice page holding the three shapes
  in one page - a list of six bold terms, four cards, and two two column tables,
  the second with its terms in the right column. It carries the same keyboard
  stop guard `table.html` does, so a table box that scrolls is reachable by Tab
  and one that fits is not. `test/fixtures/pages/index.html` and the gallery on
  `index.html` both list it.
- `test-bm.json`: an entry for the new bookmarklet. It picks each of the three
  shapes, flips the term side and picks the reversed table, then reads back the
  whole data literal the copy opens with and the deck that copy builds on the
  page, card by card.

### Changed

- `README.md`: an entry for the new bookmarklet, and the video block for
  `dom_Clipboard_CopyTableAsMarkdown` in place of its paste-video comment. Its
  short was recorded on 12.20.2026 and could not be rendered on 12.20 or 12.21,
  when After Effects answered neither probe; it rendered this run from the kept
  recording and is posted.
- `install.html`: written again for the new bookmarklet and the new short link.
- `test/pages.test.js` and `test/gallery.test.js`: both hold the practice pages
  by name, so both name the new page.

## [12.22.2026]

### Changed

- `install.html`: the width the opening paragraphs and the first bookmarklet
  table pair up at is 1680px rather than 1360px. 1360 was the sum of the intro's
  measure and the 656px the first table needs for its file name column, and the
  name column was the only cell it was measured for. What the sum left out is
  what the narrowed box costs the cells a reader acts on: at 1440px the More
  column is 97px and the raw file link in all 18 rows is painted on two lines,
  the longest description runs to 9 lines against 3 unwrapped, and the table
  stands 3221px tall against 1691px, so below the intro's own bottom the reader
  scrolls through the difference with the intro's column empty beside it. At
  1680px the box is 977px, the longest description is 5 lines and the table is
  2171px. The 656px floor and the unwrap latch are unchanged; the floor is now a
  guard under the threshold rather than what it is derived from.
- `install.html`: a link in a row's More column is held whole rather than broken
  across lines. The column is four links and three separators packed as one
  inline run, and the browser broke that run inside a label as readily as
  between two of them, so "raw file" was painted as "raw" over "file" - the
  control the row exists to offer, read as two. Which widths it happened at was
  not monotonic in the column's width, so the threshold above could not answer
  for it: swept a pixel at a time with the pair entered at 1360px, 17 of the 18
  rows split from 1379px to 1604px and all 18 of them from 1408px to 1444px,
  none from 1605px to 1850px, the one row carrying a short link split again
  from 1851px to 1871px, and the unwrapped table at the page's own full width
  split 17 of them at 1760px and at 1920px. The labels are now unbreakable and
  the run is still free to break between them, which is where a break belongs.

### Fixed

- `TODO.md`: the `## Test Harness` section counted `test/install.test.js` at 23
  readings. It has 27, and had 27 before this entry.

## [12.21.2026]

### Added

- `install.html`: at a wide width the opening paragraphs and the first
  bookmarklet table sit side by side, so the band to the right of the intro
  carries the table instead of being empty for the whole height of it. The
  threshold is 1360px, which is the sum of what the two need to both still read:
  the body's padding, the intro's margins and its 70ch cap, the table box's
  margins, and 656px for the table itself - the narrowest width at which no file
  name in it is painted on three lines. Below the threshold, and after the
  unwrap, the page is laid out exactly as it was.
- `install.html`: the pair unwraps for good the first time the intro is scrolled
  out of the viewport, and scrolling back to the top does not put it back. A
  reader who has gone past the intro is reading the tables, and a table narrowed
  to leave room for paragraphs that are no longer on screen is paying for
  nothing. It is the one thing this page scripts, and the whole of it is a class
  name; a browser with no script keeps the pair, which is a layout rather than a
  failure.
- `check-commit.js` and `hooks/pre-commit`: a check the commit itself runs,
  answering in one call for the two copies of a bookmarklet that go out of step
  with its file - `install.html`, which carries the link a reader drags onto the
  bookmarks bar, and the gist, which is uploaded from the working copy as the
  commit is made and reported as uploaded either way. The page half is local and
  deterministic and stops the commit, naming the command that fixes it, as does a
  bookmarklet the generator objects to - one with no README entry, or one whose
  join does not parse, either of which gets a row the page cannot offer properly.
  It reads the page whenever the commit carries one of the files the page is
  written from - `README.md`, a file under `JSFormatted/`, the page itself, or
  `make-install-page.js`, which writes every row and so can leave the page stale
  with nothing else in the commit for anything to catch it by.
  The gist half reads the verdict line of `._bookmarklet.js gists --check` rather
  than its exit code, so a gist that differs stops the commit and a check that
  could not run at all is said plainly and stops nothing. `npm run hooks`
  installs it, `npm run check-commit` asks the same questions of the files on
  disk, and `docs/testing.md` covers it under "Before a commit".
- `test/install.test.js`: four readings. The intro's box and the first table's
  box in the three states the pair has - at the top of a wide page, scrolled
  past the intro, and scrolled back to the top - with the narrowed table held to
  its 656px floor and to putting no name on three lines; that nothing pairs at
  any of the three states below the threshold; that the commit check refuses a
  stale page, a page right on disk and stale in the commit, and a bookmarklet
  committed with no page, while letting a gist check that reached no verdict
  pass; and that the hook and the two npm scripts that run it are in the tree.

### Changed

- `test/install.test.js`: the sweep's own page is unwrapped before any of its
  readings, so every figure it takes is of a table at the page's full width. The
  sweep runs from 761px to 1280px, all of it below the pair's threshold, so
  nothing there moves; the two readings either side of 1713px are above it, and
  with the pair standing the first table box is 1010px at that width. Those
  readings are about the first column's share and the break within a table, and
  the page's full width is the state they describe.

## [12.20.2026]

### Added

- `test/pages.test.js`: a row for `dom_Clutter_ReaderView` in `SEATED_PANELS`,
  so the suite now reads where the reader view's panel paints and what it takes.
  Until now its entry counted what the bookmarklet did to `sidebar.html` and
  read the panel's own words, and nothing asked where the panel sat: its five
  lines and three buttons are now held to the panel's own border box, each
  button to answering at its own centre through the shadow root, every control
  the box covers to still being the element the page answers at that control's
  centre, a drag across its heading to taking nothing of the panel, and four
  runs to leaving the page with no panel on it.
- `test/pages.test.js`: a third stop a seated row can ask for, and the reading
  that holds it to its job. The two stops the pass already took - at rest, and
  at the end of the page - put a control under the other two panels because
  both of their pages keep a link at the end of the document, and the reader
  view hides everything beside the article it found: on `sidebar.html` it leaves
  no link at all, and on `article.html` the four prose links it keeps are in the
  column, so at every one of the three widths both stops cover nothing. The new
  stop scrolls a control of the page until its own centre is inside the panel's
  band, and where a control could be brought it is read as covered; where none
  could, the panel is held to covering none at any stop, which is a fact about
  the page under the panel rather than a stop nobody took. A document scroll
  moves nothing sideways, and at 1280 pixels the 680 pixel column the reader
  view leaves stops at 980 against a panel starting at 916, so that width is the
  one with nothing to bring; the stop brings a link at 880 and one of four at
  400.
- `test/pages.test.js`: a reading of the practice form's pair of fields either
  side of its own breakpoint, at 560 and 559 pixels wide, one context each. Both
  the computed grid tracks and where the two cells paint are read, because a
  rule that still says two columns can still stack them.

### Fixed

- `test/fixtures/pages/fixture.css`: the practice form's pair of fields
  collapsed to one column a pixel early. `.field_row` held its one-column rule
  in `@media (max-width: 560px)`, and a `max-width` query matches the width it
  names, so 560 pixels was already the collapsed state while the rule's own
  comment said one column again *below* 560. Neither side of the line reads
  badly - at 560 the two cells would be 240 pixels each and the longest value
  either holds, an email address at 16 pixels, measures about 170 - so the query
  was what disagreed with the comment and with the layout both widths can carry.
  The rule now reads `@media (max-width: 559px)`.

## [12.19.2026]

### Added

- `JSFormatted/dom_Clutter_ReaderView.js`: a new DOM bookmarklet that keeps
  only the page's own article and lays it out as a readable column. The article
  is found by what the page computes rather than by what the site calls its
  parts: each block is scored by how much of its text is prose rather than the
  labels of its links, and the walk starts at the body and steps into the child
  holding most of that prose for as long as a child still holds three quarters
  of it, so a wrapper is passed over for what it wraps and a navigation column,
  which is nearly all link text, scores near nothing however long it is. The
  article's siblings are hidden level by level up to the body, the ancestors
  between the two are given the page's width back so a layout column cannot
  hold the article where the site put it, and the column itself is capped at
  680 pixels and centred. The panel counts what is hidden, read off the undo
  steps still standing rather than kept as a running total, so Undo lowers it
  and a second read does not add to a number the first read's hiding no longer
  holds. It names what is being read, and carries Undo, which puts every
  property back at the value and the priority the page had it at, and Wider,
  which adds 80 pixels to the column a press. A second run puts the panel away
  and leaves the column to read.
- `test-bm.json`: an entry for `dom_Clutter_ReaderView` on `sidebar.html`,
  which is the practice page that has furniture on three sides of its article.
  It reads the navigation, the header and the footer hidden, the column at its
  width, the panel's three lines, Wider stepping the column to 760 pixels, both
  undo steps putting the page back and the count down to nothing with it,
  Escape taking the panel away, the run after it hiding the same three rather
  than reporting six, and the run after that toggling the panel off.
- `test/pages.test.js`: a third reading of the draft panel's four corners. The
  suite already read that the panel takes the first corner clear of every field
  and that it stays put when none of them is; it now also reads that a corner
  after the first is the one taken somewhere, which is what says the order the
  panel offers them in is an order rather than a list whose first entry is
  always the answer. A panel that tried its corners in any other order, or in
  none, passed the two readings that were there before.

### Changed

- The X post announcing `media_Video_FrameStep.js` went out, which closes the
  pair for that bookmarklet.
- The short for `media_Svg_ExportSvgs.js` is posted, and its README entry links
  it in place of the `<!-- PASTE VIDEO HERE -->` comment. It runs 6.5 seconds,
  so it is one video, and its GIF is on Giphy with the short as its source and
  in the `Bookmarklets` collection.
- `test/fixtures/pages/form.html` lays its name and email fields side by side
  in a `.field_row`, and neither of the two carries the 360 pixel cap every
  other field on the page does, so each fills its half of the column and the
  email reaches its right edge. Every field on that page was capped at the left
  of a 760 pixel column, so no corner on the right of the window could ever
  hold one and `dom_Form_SaveFormDraft` took its first corner in all
  twenty-four readings the suite makes: the three corners it offers after that,
  and the `auto` it writes into the two sides a corner does not hold, were
  reached by nothing in the repository. The row collapses to one column below
  560 pixels, where two cells would be narrower than the text they hold. No
  field was added or removed and no value changed, so every entry and reading
  that counts this page's fields or quotes its sentences reads what it read
  before.
- `README.md` carries the entry for `dom_Clutter_ReaderView.js`, linking its
  gist, and `install.html` is rebuilt from it: 76 bookmarklets rather than 75.
- `docs/testing.md` says what the practice form's side by side pair is for, and
  which reading could not be taken until it was there.

## [12.18.2026]

### Fixed

- `media_Capture_ElementBounds.js`: the note that says what was copied is
  seated clear of the element it names. The note took the top right corner
  whatever element the pick had just read, so on the practice page the
  bookmarklet's own test entry uses it covered 54 per cent of the heading it
  was naming, read at the 648 by 648 pixels a short is recorded in: a viewer
  read the first four words of the heading and the rest was behind the sentence
  about it. The top right corner is still the seat, and the note leaves it only
  when that seat would meet the box of the element just picked, taking the
  bottom right corner at the same 12 pixel inset. An element that fills the
  window meets both corners, so the note stays where it started rather than
  chasing a seat the window does not hold, and a cancelled pick, which names no
  element, never moves at all.

### Added

- `test/pages.test.js`: a second reading of the element bounds note, on an
  element at the bottom of the practice page, beside the reading of the heading
  at the top. The two together say which seat the note takes and when: the
  heading at the top moves it to the bottom right corner, the footer at the
  bottom leaves it at the top right, and each row also holds the note's box
  against the box of the element it names. A note that simply moved for every
  pick rather than for the picks that need it fails both of the second row's
  readings, which is what a single reading of one element could not tell apart.
- `test/pages.test.js`: a reading of the seat the element bounds label keeps
  for an element that is clear of the bookmarklet's own hint. The label has
  three seats - 24 pixels above the element, below the element, and below the
  hint - and the reading added on 12.17.2026 exercised the one element whose
  seat moves, so a change that put every label below its element, or dropped
  them all beneath the hint, would have passed it while moving the label for
  every other element on every page. Two more elements are now hovered before
  the click the row already makes, and each is asserted to carry its label
  exactly 24 pixels above itself.

### Changed

- `install.html` is rebuilt, so its drag link for
  `media_Capture_ElementBounds.js` holds the bookmarklet as it now stands.

## [12.17.2026]

### Fixed

- `media_Capture_ElementBounds.js`: the label naming the hovered element's size
  is seated clear of the bookmarklet's own hint as well as of the top of the
  window. The hint is fixed in the top left and added to the page after the
  label, so it paints over whatever of the label is underneath, and the label
  dodged only the top of the window: any element whose top was between 24 and
  about 67 pixels and whose left edge was under about 330 lost part of its
  figure to it, including the `h1` of the practice page the bookmarklet's own
  test entry hovers. The label now drops below the element whenever its seat
  would meet the hint, the way it already dropped below an element at the very
  top of the window, and below the hint when below the element is still under
  it. An element seated clear of the hint keeps the seat it had.

### Added

- `test/pages.test.js`: seven readings of the six `media_` readouts that answer
  somewhere other than `footage.html`, taken at the same 648 by 648 pixels the
  six on that page are read at. Element bounds on `article.html`, the recording
  frame on `scroll.html`, the gallery, the copied image list and the SVG export
  panel on `images.html`, and the profanity filter badge on `captions.html`,
  each brought up the way its own `test-bm.json` entry brings it up. Six of the
  seven are the four readings the first six already take - the seat, the cap
  read through the page's own `box-sizing`, every glyph run inside the
  readout's own content edge, and no sideways scroll added - with two things
  the first six never needed: the seat is read from each row rather than fixed
  at the top right, since three of these sit 12 pixels from the bottom right
  and the gallery is a dialog inset to all four edges at once, and a row may
  name a glyph meant to paint outside, which is the profanity filter's fold
  button and nothing else. A row also says whether its readout holds more than
  it shows, which the gallery alone does, so the two tiles standing below the
  fold of a 648 pixel frame with no scrollbar to say so are read rather than
  passed over. The seventh holds the element bounds label's glyph runs against
  the hint's box, which is the defect above; `document.elementFromPoint` cannot
  see either, the whole pick being `pointer-events: none`, so the runs come
  from `Range.getClientRects`. `docs/testing.md` carries the whole of it under
  `test:pages`.

### Changed

- `README.md`: the `Capture - Recording Frame` entry links its short in place of
  its `<!-- PASTE VIDEO HERE -->` comment, and `install.html` was regenerated,
  which also carries the element bounds fix above into that page's drag link.
- `TODO.md`: two items taken from this repository's feedback inbox, both about
  `siteSpecific_Google_PasteReadyBookmarkAIResponse.js` - text inside a
  highlighted passage painting white on yellow on the saved page in a dark
  colour scheme, and no answer being reachable at all in Google's AI Mode -
  queued under `## Existing Bookmarklets`.

## [12.16.2026]

### Added

- `test/pages.test.js`: five readings of the six `media_` bookmarklets
  `footage.html` is the practice page for - playback speed, force
  picture-in-picture, loop section, frame step, grab frame and list media
  sources - taken at 648 by 648 pixels, the viewport `--short` records a short
  at. That is where most of those readouts are ever seen and it was the one
  size nothing here measured: `test-bm.json` pins each readout's words, its
  `data-` attributes and its count, and `test/harness.test.js` pins that
  `--short` records at 648x648, and nothing put the two together, so a cap
  raised, an inset dropped or a longer sentence would have been found in a
  posted video rather than in a test. The reel is played and paused through the
  page's own button first, as those entries' own steps do, and each readout is
  then read for four things: it is `position: fixed`, 12 pixels from the top
  and 12 pixels from the right with its whole box inside the frame; it paints
  inside the cap its own file asks for, with the cap's figure pinned so a cap
  raised is read as raised and what that cap allows computed from the page's
  own `box-sizing` rather than from the figure, since `footage.html` sets
  `border-box` and a page that leaves `content-box` paints the same note 20
  pixels wider while behaving; every glyph run of its text ends inside the
  readout's own content edge; and the page is no wider after the run than
  before it. Each readout's own sentence is pinned too. Three of the six ask
  for no cap at all and are sized by their longest line; the other three are
  held to 340, 320 and `calc(100vw - 24px)`. `docs/testing.md` carries the
  whole of it under `test:pages`.

### Changed

- `README.md`: the `Capture - Element Bounds` entry links its short in place of
  its `<!-- PASTE VIDEO HERE -->` comment, and `install.html` was regenerated
  with `npm run install-page` so that row's `More` column carries the link too.

## [12.15.2026]

### Added

- `test/pages.test.js`: ten readings that press a real mouse, which is the one
  thing the pass added the day before cannot do. `document.elementFromPoint`
  names `article.html`'s footer link whether a click there puts the caret in
  the link or in the page's heading, so the hit test cannot tell a click a
  panel handed back from one it took - and that separation is the whole of
  what the `pointer-events` fix did. The new pass clicks at the same points,
  at 1280 and 400 pixels wide, and reads what the page did: the caret lands
  inside the covered footer link and inside the prose under the badge, four
  typed keys read back as `Edits: 4` with the status line naming the element
  typed into, `Done` and `Esc` each leave `designMode` `off` with no
  `spellcheck` attribute and the typed word kept, `sticky.html`'s cookie
  notice is dismissed by its own button under the panel, that panel's `Undo`,
  `Again` and `Done` each answer with the footer bar reading `fixed` then
  `static`, the bar's own link reaches the index, a drag across either panel's
  heading takes none of the panel's words, and four runs of each leave
  `[1, 0, 1, 0]` panels. Two baselines are what make the caret a reading
  rather than an assumption: the same click on the page as it is served
  follows the link, and the same click with design mode switched on by hand
  and no panel anywhere on the page does not. The cover is asserted wherever a
  reading rests on one - at both widths for the footer link and for the prose
  under the badge, and at the one width the panel covers the notice's button -
  so a fixture edited until no panel covers those fails here rather than
  passing while clicking at nothing. The footer bar's link asserts no cover,
  because the sweep un-pins that bar into the end of the document, where the
  panel is beside the link rather than over it at either width: what that
  click reads is that the sweep left the link working. A button inside a panel
  is found through the shadow root. The pass is in `test/pages.test.js` rather
  than in `test-bm.json`, because an entry there runs its bookmarklet by
  definition and neither baseline has one running. It costs the stage a sixth
  browser launch, 24.1 seconds to 38.8.
- A short for `media_Video_GrabFrame.js`, posted to the `Bookmarklet Shorts`
  playlist and linked from its README entry in place of the entry's
  placeholder comment, with its GIF posted to Giphy and added to the
  `Bookmarklets` collection. It was recorded this run on this repository's own
  footage fixture, with the page's list of other bookmarklets and its figure
  captions detached before the run and checked gone after it, and it shows the
  reel played and paused three times with the frame saved at each stop, the
  note naming the file, `320 x 180` and the time of the frame, and the
  player's own line under it reading the same time each time.

### Changed

- `install.html` links the new short beside the README, gist and raw file for
  `media_Video_GrabFrame.js`. The page is generated from `README.md`, so an
  entry that gained a video block leaves the committed page a link short until
  `npm run install-page` is run, and `test/install.test.js` is what says so.

## [12.14.2026]

### Fixed

- `dom_Edit_ToggleDesignMode.js`: the badge no longer takes a click aimed at
  something under it. Its box sets `pointer-events: none` and its `Done` button
  asks for them back, so every click, selection and link beneath the badge
  reaches the page again. The badge is 322 pixels wide - its 300px `max-width`
  plus the padding and border a content-box leaves outside that figure - so on
  a 400 pixel window no corner it could take is clear of the text column, and
  the corner it does take covered all of `article.html`'s one footer link at
  every width read: the badge, not the link, was what answered at the link's
  own centre, and a click there put the caret in the page's heading rather
  than in the link. The click reaches the link again, though its navigation
  does not come back with it: an editable document places a caret rather than
  following a link, so the seat was taking the click and design mode was
  always taking the navigation. Nothing is lost by the change, since the
  badge carries no other control and its words were already not text a reader
  selects.
- `dom_Clutter_RemoveStickyElements.js`: the same fix, for the same defect,
  found by the reading added below rather than by the review that queued it.
  Its panel is 352 pixels wide, so at a 400 pixel window it covers most of the
  screen, and at the end of `sticky.html` it covered 91x44 of the cookie
  notice's own `Not now` button and answered at that button's centre. The panel
  box now takes no pointer events and its three buttons ask for them back.

### Added

- `test/pages.test.js`: a pass that reads a panel against the page's controls
  rather than against its text. For each of the two bookmarklets above, on the
  page it is run on, at 1280, 880 and 400 pixels wide, at rest and again at the
  end of the page, it asserts that every control the panel covers is still the
  element `elementFromPoint` answers at its own centre, that every line and
  button of the panel fits the panel's own border box, and that each of the
  panel's buttons answers at its own centre. Three details decide whether such
  a reading says anything. The hit tests walk the shadow roots, because
  `document.elementFromPoint` retargets to the host and so can never name an
  element inside a panel. A control is read at the centre of each rectangle it
  paints rather than of its bounding box, since a link wrapped over two lines
  has a box as wide as its paragraph whose centre is the whitespace between
  them. And the count of controls each panel actually covers is asserted, so a
  fixture edited until no panel covers anything fails here instead of passing
  while reading nothing.
- A short for `media_Video_FrameStep.js`, posted to the `Bookmarklet Shorts`
  playlist and linked from its README entry in place of the entry's placeholder
  comment, with its GIF posted to Giphy and added to the `Bookmarklets`
  collection. It was recorded this run on this repository's own footage
  fixture, with the page's list of other bookmarklets and its figure captions
  detached before the run and checked gone after it, and it shows the reel
  playing, the badge reading the frame rate off the video, eight frames forward
  and five back on the comma and full stop keys, and three more on the badge's
  own buttons, with the player's clock and the frame number changing on each.

### Changed

- `install.html` carries the two bookmarklets' revised code. The page embeds
  each file as the `javascript:` href a reader drags to their bookmarks bar, so
  a bookmarklet edited without the page being generated again leaves the page
  handing out the version before the fix. `test/install.test.js` is what says
  so, and it failed on this run's two files until `npm run install-page` was
  run.

## [12.13.2026]

### Added

- `dom_Edit_ToggleDesignMode.js`: a new bookmarklet. It switches
  `document.designMode` on, so every word on the page becomes text a reader can
  click into and type over, and puts a badge in a corner of its own while it is
  on. The badge is the part that makes the switch readable: it counts the edits
  the page takes and names the element the last one landed in, and it reads that
  element off the caret rather than off the `input` event, whose target in an
  editable document is the editing host - the body - and so would name the same
  thing whatever a reader typed into. The badge is in a shadow root and marked
  `contenteditable="false"`, since an editable document would otherwise hand a
  reader the badge's own words to retype, and the browser's spelling underlines
  are turned off for the page while the mode is on, which is a setting the page
  gets back along with `designMode` itself. Esc, or a second run, gives both
  back; what was typed stays, because taking that out again is the one thing
  nobody asked for.
- `dom_Clutter_RemoveStickyElements.js`: a new bookmarklet, the bulk companion
  to `dom_Clutter_ClickToHide.js`. One click reads every element the page is
  holding in place - computed `position` of `fixed` or `sticky`, painting
  something, and not already inside another one found, since un-fixing the outer
  one carries its children with it - and makes each of them part of the page
  again with `position: static`, so a header, a section row, a footer bar, a
  chat bubble and a cookie notice scroll away with everything else rather than
  being hidden. A page a pop-up stopped scrolling gets its scrolling back in the
  same click. A sticky table heading is left pinned, because that one is a
  feature rather than clutter, and only the vertical axis of a locked page is
  given back, as the companion bookmarklet gives it back and because
  `overflow-x: visible` beside a scrolling `overflow-y` is not a pair CSS
  allows - it computes back to a scrolling axis and reads as a value nobody
  wrote. The panel names what went, Undo writes every property back at the
  priority the page had it at, and Again sweeps whatever the page has pinned
  since, for a site that pins its header on the first scroll. Esc, or a second
  run, puts the panel away and leaves the page readable; the undo steps stay on
  the window, so a later run can still put the bars back.
- `test/fixtures/pages/sticky.html`: a practice page pinned at every edge, which
  is the page the un-fix bookmarklet is read on. A fixed header, a section row
  that sticks under it, a fixed footer bar, a chat bubble and a cookie notice
  whose own script locks the document's scrolling until something gives it back,
  all set in the stylesheet rather than inline, so a bookmarklet has to read the
  computed value to find any of them. It is the first page here whose own
  furniture is meant to cover its text, so `test/pages.test.js` names it in
  `COVERS_ITSELF` and reads it the other way round: the rule that nothing a page
  floats over itself may cover its text still holds for the other thirteen
  pages, and this one is held to covering something at every viewport, so a page
  that stopped covering anything fails as loudly as a page that started.
- A short for `media_Video_LoopSection.js`, posted to the `Bookmarklet Shorts`
  playlist and linked from its README entry in place of the entry's placeholder
  comment, with its GIF posted to Giphy and added to the `Bookmarklets`
  collection. It was recorded this run on this repository's own footage fixture,
  with the page's list of other bookmarklets and its figure captions detached
  before the run and checked gone after it, and it shows the reel playing, A and
  B set a second apart, and the player's own clock jumping back to A three times
  while the badge counts the loops.

### Changed

- `test/fixtures/pages/article.html` lists the new design mode bookmarklet in
  its own box of what to try, the practice page index lists the new page, and
  the deployed site's practice section lists both new bookmarklets and the page
  the un-fix one is read on.
- `media_Video_LoopSection.js`'s gist was announced on X, which is the whole of
  that item.

## [12.12.2026]

### Added

- `dom_Form_SaveFormDraft.js`: a new bookmarklet. It writes every field on the
  page into that page's own `localStorage`, under one key named for itself and
  for the path and query of the page it holds a draft of, and puts the answers
  back on the next click, so a long form survives a crash or a session that
  expired while it was being filled in. A click on a page with no draft saves
  one; a click on a page that has one restores it, which is the click a reader
  makes after a reload. Five kinds of field are counted and named rather than
  saved: a password, a hidden field, a field whose `autocomplete` names a `cc-*`
  and one whose `autocomplete` names a `one-time-code`, because a draft sits
  where the site's own scripts can read it, and a file input, because script
  cannot set one back. That value is read as the words it is made of and the
  field name is taken as the last of them, which is how a `billing cc-number`
  is left out as surely as a `cc-number`: the autofill spec lets a field name
  carry a scope in front of it, and a test on the whole string would have
  written down the card number of every page that named one. A field is found
  again by its own id, then by its name and the count of the fields before it
  sharing that name, which is what tells one radio of a group from the next.
  Each restored field is given an `input` and a `change` event, so a character
  count, or a button a page enables once a field is answered, hears the draft
  arrive. The panel carries that caution in words, and `S`, `R` and `X` save,
  restore and forget while the keyboard is not in a field, which its own
  buttons do while it is. The panel takes the first of the four corners clear
  of every field on screen, reading them again whenever a status line changes
  its height and on a scroll or a resize, since a form is what it reports on;
  a form fills the middle of a page, so on a wide window a corner is usually
  clear and at a phone width often none is, where it stays put rather than
  moving onto another field. Esc, or a second run, takes the panel off and
  leaves the page its fields and its draft.
- `dom_Form_AllowPaste.js`: a new bookmarklet. It gives back paste, copy, cut,
  drag and the context menu on a page that refuses them. Each of the nine events
  a page blocks is heard on `window` in the capture phase, which is before the
  page's own listeners and before an inline handler on an element, and stopped
  there with `stopImmediatePropagation`: nothing after it hears the event, so the
  page's refusal never runs, and the browser goes on to paste or to open its menu
  because nobody called `preventDefault`. The matching inline attributes are
  cleared as the second half of the same job, on the document, the root, the body
  and every element carrying one, and the panel's count of them is a count of
  what the page was actually doing. Text a page refuses to let a reader select is
  freed too, since there is nothing to copy without it: every element whose own
  computed `user-select` is `none` is given `text` through the CSSOM, up to a cap
  of four thousand elements so the run stays a click. The status line says how
  many blocked events have been let through and which. Esc, or a second run,
  gives the page back every handler, attribute and style that was taken off it.
- A short for `media_Video_ForcePictureInPicture.js`, posted to the
  `Bookmarklet Shorts` playlist and linked from its README entry in place of the
  entry's placeholder comment, with its GIF posted to Giphy and added to the
  `Bookmarklets` collection. It was rendered from the recording taken on
  12.09.2026 on this repository's own footage fixture, once the video project
  was saved in the newer After Effects that had stopped the two runs before.

### Changed

- `test/fixtures/pages/form.html`: the practice form grew the fields the two new
  bookmarklets are read on. A checkbox, a pair of radios and a hidden field at
  the top where a site puts one; a password, a card number and a one-time code,
  all three empty, as the four kinds of field a draft has to leave out;
  `#comment_count`, a character count under the note, which is how an entry sees
  that a value came back and that whatever put it back told the page it had; and
  `#locked_box`, a page refusing - an inline `oncontextmenu`, an inline `oncopy`,
  listeners of its own for five events and a paragraph it will not let a reader
  select - with every refusal counted in `#blocked_log`. Those listeners are on
  the box rather than on the document, so the rest of the page stays one a reader
  and every other bookmarklet can work on: a notebox a bookmarklet adds is still
  one anything can be pasted into.
- `test/pages.test.js`: the label reading leaves a hidden input out. A hidden
  input paints nothing, so there is no control for a `label[for]` to point at and
  nothing for a reader to be told the name of, and the reading failed on
  `form.html` the moment that page carried the one a site's form carries.
- `media_Video_ForcePictureInPicture.js`'s gist was announced on X, which is the
  whole of that item.

## [12.10.2026]

### Fixed

- `dom_Clipboard_CopyCodeBlocks.js`: the copy button it adds no longer paints
  over the block it belongs to. The button is seated inside the block, out of
  the flow and pinned to the corner, which is empty on a block whose lines are
  shorter than the column and is the first line itself on a block whose lines
  are longer: on the practice page's one-line block it hid seven characters at
  1280px and another seven at 400px, and the seat travels with the block's own
  sideways scrolling, so there was no scroll position at which a reader could
  read the characters under it. The block is now inset for the button rather
  than the button moved: the button's height is measured once it is seated and
  that much padding, plus the gap either side, goes on the top of the block,
  through the CSSOM as every other style here does, and only where the block is
  not already padded that far. The code then starts below the button at every
  scroll position, because the two scroll together. The padding is recorded and
  put back the way the block's `position` already was, so a second run still
  leaves every block laid out exactly as it was.
- `dom_Clipboard_QuoteSelectionWithSource.js`: the panel moves out of the way of
  the text it is quoting. It sat in one fixed corner, which at a phone width is
  most of the width and a fifth of the height, so at the end of a page it
  reported a quote while sitting on the line it had just quoted and the page
  could not be scrolled far enough to separate them. It now reads every
  on-screen rectangle of the selection and takes the first of the four corners
  that is clear of all of them, starting from the one it has always used and
  going back to it the moment nothing is behind it; with a selection in the way
  of all four it stays where it is, since moving it would only put it on
  something else. The reading runs as the selection is made, again once the copy
  has rewritten the status line and changed the panel's height, and on a scroll
  or a resize, which is the other way a selection ends up behind it. The scroll
  listener captures, so a block of code scrolling in its own box is read as well
  as the page, and both new listeners come off when the bookmarklet does.
- The practice pages' index said the code blocks page holds four blocks. It
  holds five, which is what the page's own try box and the gallery already said,
  so a reader who followed the link counted a different number than the line
  promised.

### Added

- `test/pages.test.js` reads where a bookmarklet's own overlay paints, at the
  three viewports it already uses. Everything else in that file measures the
  pages as they are served, and a panel or a button exists only once a reader
  has run something, so the two defects above passed every check in the
  repository: `test-bm.json` counts what a bookmarklet added and reads the
  clipboard it wrote, and neither it nor the overlay reading already there ever
  looked at a bookmarklet's own elements. A third pass now runs the two
  clipboard bookmarklets on the code blocks page from the code a bookmark would
  run, compares each added button with every glyph run of the block it was given
  to, and compares the quote panel with every on-screen rectangle of the
  selection, once with a line selected and again after the key that copies it.
  Each reading asserts it measured something, so neither can pass by finding
  nothing.
- `"maskLine"`, a fourth value for `captionsAudioSimpleProfanityFilter` in
  `media_Audio_SimpleProfanityFilter.js`. The captions stay off the screen as
  `"hide"` keeps them, and come back while the filter has the video muted, every
  filtered word in them masked, so what was said under the mute can still be
  read; they go off again when the mute ends, at its time or once no filtered
  word is left on screen. Drawn captions come back by switching the filter's own
  stylesheets off, which still beats a player that writes its caption layer's
  style with every line, and a track the filter hides is shown by its mode, its
  cues masked before they show. A mute the reader undoes takes the captions off
  with it. Off puts a track back to the mode it had even when it ends during a
  mute. The scheduled entry has a `"maskLine"` pass: the clean first line off the
  screen, the muted lines on it with `****`, the track `showing` then `hidden`,
  the clean last line off again, and both put back by Off.

### Changed

- `install.html` was regenerated, so its drag links carry the two fixed
  bookmarklets rather than the code that was there before. Three links moved
  rather than two: `media_Audio_SimpleProfanityFilter.js` was improved the day
  before and the page was not written again, so its link had been offering the
  older file. `test:install` is what said so, and it says so whenever a
  bookmarklet changes without the page being rewritten.

## [12.09.2026]

### Added

- `dom_Clipboard_CopyCodeBlocks.js`: puts a copy button on every code block the
  page did not already give one, and copies the block with one click. Each
  button lives in a shadow root inside its own `pre`, so the page's rules never
  reach it and the block's own text is still the code and nothing else; the
  block is read through a copy of itself with the bookmarklet's elements taken
  out. A block written as a `pre` holding one `code` is read from that element,
  and one written as a span a line, the way a highlighter writes it, is read
  whole. Whether a block already has a button is answered from the block itself
  and up to two wrappers above it, stopping at a wrapper that holds a second
  block, so a copy button somewhere else on the page is never mistaken for this
  block's; only a control counts, and it is read by its own words, its label,
  its tooltip and the names a stylesheet uses, so a site that draws its button
  as an icon is found and the word "copy" inside the code is not. `T` leaves in
  the blank lines a renderer puts at a block's edges.
- `dom_Clipboard_QuoteSelectionWithSource.js`: copies the selection as a
  Markdown blockquote with a link back to the exact words on the page. Every
  line of the quote is marked, the blank ones between paragraphs included, so
  two paragraphs come back as one quote rather than a quote and a stray
  paragraph; under it sits `[Page title](url)` with a `#:~:text=` directive on
  the end, so the link opens the page scrolled to the quote and highlights it.
  A selection over three hundred characters gives the directive its first and
  last words rather than the whole passage, each cut back to a space so it
  never names half a word, and `F` makes the link the page's plain address
  instead. The directive is encoded with `encodeURIComponent`, which escapes
  the comma that separates a directive's parts and the ampersand that ends it,
  and the hyphen that marks a part as a prefix or a suffix is escaped on top of
  that: a quote holding a comma would otherwise be read by the browser as a
  start and an end. The last selection is kept as it is made, because clicking
  the panel's own button collapses the page's selection before the click is
  heard.
- A practice page of code blocks, `test/fixtures/pages/code.html`, which the
  deployed site links beside the others: a bare `pre`, a `pre` holding a
  `code`, one in a figure with a blank line either side of the code, one with
  lines longer than the column, and one the page already gave a copy button in
  a toolbar row of its own. It is the first fixture here holding a `pre` at
  all, and the stylesheet gained the rule that keeps a long line inside the
  block's own scrolling box rather than taking the whole document sideways.
- A `drag` step for `test-bm.js`:
  `{ "drag": "<selector>", "by": { "dx": n, "dy": n } }` presses the left
  button on the first match, moves the pointer by `by` in ten even steps, and
  lets go, which is what a test of something a reader drags needs and no click
  or hover could give. `by` is whole CSS pixels from -4000 to 4000, and the end
  is held inside the viewport, so a drag far past the window stops at its edge
  as a reader's pointer does. It takes `withText` and `at` as a click does, and
  `via` in an everyday entry; on a signed-in page a drag aimed at a form or a
  submit control is refused before it presses, as a click is. A drag with no
  `by`, a `by` that is not whole pixels, or a `by` beside any other step is a
  configuration error before any browser starts. `test/harness.test.js` proves
  it on a new self-test page, `test/fixtures/pages/self-test-drag.html`, whose
  own script moves a box by pointer events: a drag by a known amount, a drag
  past each edge, a drag in a window a `viewport` step narrowed, the signed-in
  refusal and the configuration errors.

### Changed

- The X post announcing `media_Video_PlaybackSpeed.js` went out, which closes
  the pair for that bookmarklet: its short went up the day before and its post
  the day after.
- `docs/testing.md` counts the practice pages as thirteen rather than twelve,
  and names the new one among them.
- `media_Audio_SimpleProfanityFilter.js`: the badge can be dragged anywhere on
  the page, so it no longer has to sit over a player's own controls in the
  bottom right corner. A press anywhere on it but its buttons that moves more
  than four pixels drags it, with the pointer captured so the badge follows it
  off the badge and over the page; a press that moves less is still a click.
  Where it is dropped is held inside the window in whole pixels, again on every
  resize, and kept for that site in `localStorage` under a key named for the
  filter, so the next run starts it there; storage that throws leaves it in its
  corner. No press on the badge reaches the page, so a player listening on the
  document never takes one for a press on the video. The badge keeps its own
  width wherever it sits, rather than narrowing against the window's right
  edge, and every listener it adds is taken away by Off and by a second run.
  Each filtered word now mutes for three seconds rather than a second and a
  half, the maintainer's own change to the setting at the top, and the file's
  opening comment says so. `captions.html` gained `#lastPress`, which says what
  the last press on the page reached, and the entry gained the steps that drag
  the badge, drag it past the corner, find no press reached the page, and find
  it in the same place on the next run.
- `media_Audio_SimpleProfanityFilter.js`: the badge folds down to a small round
  button and opens again. The button sits half outside the badge's top right
  corner, a minus in a 2px white ring on the badge's own dark fill; folded, the
  badge is that button alone, a plus, and the button's top right corner stays
  on the same pixel. It carries `aria-expanded`, and its label says what it does
  and the count, as "Open the profanity filter, muted 2 times", so folded the
  filter goes on counting and the label follows. The folded state is kept with
  the badge's place, as `{ "left": n, "top": n, "collapsed": true }` under the
  same key, so the next run starts it folded or open the way it was left. The
  folded button can be dragged like the rest of the badge: a press on it that
  moves is a drag, and one that does not is its click, read when the press ends
  because the pointer the badge captured sends the browser's click to the badge
  rather than the button; Enter and Space still work through the button's own
  click. The badge is now held inside the window with its fold button, so at
  the top of the window its own top is 10px down and the button above it stays
  whole, and the entry's two steps that find it at the corner read `top: 10px`
  for that reason rather than `top: 0px`. The entry gained the steps that fold
  and open it, count two mutes while it is folded, drag it folded and find it
  still folded, and find it folded on the next run.
- `media_Audio_SimpleProfanityFilter.js`: `"hide"` keeps the captions hidden on
  a player that redraws them. It used to write `display: none` into the caption
  layer's own style and count it as done, so a player that writes that style
  afresh with every line put the captions back, and the filter never hid them
  again. Hiding is now a mark on the element and a rule in a stylesheet the
  filter builds through the CSSOM and adopts into each root holding a caption
  layer, the document or a shadow root, and takes back out on Off; an adopted
  sheet is not an injected `<style>`, so a strict content security policy
  allows it, and its rule beats the page's own inline `display`. `"hideLine"`
  uses the same mark. A caption layer whose names give nothing away is now
  found by what captions do: while the video plays, the part of the player
  beside it whose text turns over to a new line three times, counting only text
  that holds a letter, reads differently once its digits are taken out, sits
  under no control and overlaps the video, so a clock or a menu never counts.
  The first selector that held at all three changes (an id, then the class
  tokens, the title, an aria and a data attribute) is what `"hide"` hides, and
  one that would match the video or anything outside the player is passed
  over. `captions.html` gained `#restyle`, `#plainNames` and `#shown` for it,
  and the entry the steps that hide the captions while the page rewrites their
  style and while their layer's names say nothing, with `"hide"` and
  `"hideLine"`. The entry's `timeout` went from 45 to 60 seconds for the
  playback those steps add.
- `media_Audio_SimpleProfanityFilter.js`: the filter goes on muting after a
  streaming site moves on to the next episode. Such a site puts a new video in
  the same player, and the old video's watch, still seeing that player's
  captions, masked them and muted the old video, off the page by then, while
  the new video's watch met text already masked and skipped it as the filter's
  own edit, so the captions read **** and the sound stayed on. A video that
  leaves the page now takes its watch with it, its observer, listeners, mute
  and track modes let go as Off lets them go, and no watch mutes a video that
  is no longer on the page; a line one watch masked still counts for every
  watch whose player holds it. When the address moves on to another video, the
  filter also starts again by itself once the address has held still for a
  second, as a second and a third run would, with its count back at 0 and the
  badge where it was left. Another video is a changed path, or a query value of
  digits alone, such as an episode or track number, or one under `v`, `id`,
  `video`, `episode` or `ep`, that changed, came or went; the hash and a time
  (`t`, `time`, `start`) are the same video. The address is read on the page,
  through the Navigation API's `currententrychange` and `popstate`, or once a
  second where a browser has no Navigation API: a Web Worker cannot see the
  page's address, and one made from the bookmarklet's code would be code loaded
  at run time. Off takes it all away. `captions.html` gained `#nextEpisode` and
  `#keepAddress`, and the entry the steps that play a next episode with and
  without an address change, find the new video muted at each filtered line,
  the count started again only when the address changed, one badge, and no
  badge once it is off. The entry's `timeout` went from 60 to 90 seconds.
- The README entry for `media_Audio_SimpleProfanityFilter.js` gained a line
  under its settings: the badge can be dragged and folded, and stays as it was
  left on that site, and the filter starts again when the page moves on to
  another video. Its four fixes moved to `## Complete` in `TODO.md`, and
  `test-bm.schema.json` words the `drag` step's description more plainly.

## [12.08.2026]

### Added

- `dom_Clipboard_CopyTableAsMarkdown.js`: click any table on the page to copy
  it as a GitHub-flavored Markdown pipe table, with the table's caption above it
  as a bold line, and press `C` to leave the caption out. It is the companion to
  the CSV one of the day before and reads a table through the same grid, so a
  cell that covers more than one place repeats its value in each of them: a pipe
  table has no spanned cells either, and a column of blanks is no more use in a
  document than in a spreadsheet. Two readings are the Markdown one's own. A
  header of more than one row comes back as the single heading row the format
  allows, each column taking the words above it once, so a heading spanning two
  columns above a pair of its own reads as `Morning Trips` and `Morning Buses`
  rather than twice as `Morning`. And a cell whose whole content is one link
  keeps the link, with the address resolved, which is the thing a pipe table can
  carry and a spreadsheet cannot; a link to code rather than a page is written as
  text instead. A pipe inside a value is escaped, and the per cent signs the link
  encoder needs are built at run time rather than written out, because a
  `javascript:` URL is unescaped on its way into a bookmark and an escape written
  in the file would arrive decoded and encode nothing.
- `dom_Inspect_CopyElementSelector.js`: click any element on the page to copy a
  CSS selector that matches only it, which is how the `requires` selectors in
  `test-bm.json` get written without reading the markup by hand. The chain grows
  upward from the element, trying every way of naming each step against the chain
  below it, and stops at the first ancestor that names only itself; where the
  markup alone cannot tell the element from its neighbours it says where each
  step sits, deepest first, because a row's number tells two cells apart sooner
  than the section's does; and a trimming pass then drops every step the selector
  turns out not to need. The body names only itself on every page, so the walk
  always ends somewhere. A class holding a run of three digits, or longer than
  twenty-four characters, is passed over as a build step's rather than the
  markup's, since a selector leaning on a generated name stops matching the next
  time the site is built. `P` copies the whole way down from the body instead,
  which is longer and leans on nothing a site can rename. Counts are read with
  the bookmarklet's own panel left out, so the selector copied is the one a test
  or a console will see rather than one narrowed by the panel being there, and
  the panel says what a click would copy and how many elements it matches.
- A short for `media_Video_PlaybackSpeed.js`, posted to the `Bookmarklet Shorts`
  playlist and linked from its README entry in place of the entry's placeholder
  comment, with its GIF posted to Giphy and added to the `Bookmarklets`
  collection. It was recorded on this repository's own footage fixture with that
  page's try box and figure captions taken off, since between them they name
  six of the other bookmarklets, and with the reel playing so no frame is held.

### Changed

- `docs/testing.md` now says how to get a `requires` selector written by clicking
  the element, naming the new selector bookmarklet where it first explains the
  field, with the warning that a selector matching one element is narrower than
  `requires` usually wants and should be widened to the thing the bookmarklet
  actually reads. Its note on the `table.html` fixture also records that the
  captions and the first table's links are read by an entry now, not only
  present.
- The `table.html` practice page's try box names the Markdown table bookmarklet
  beside the two it already named, so a reader on that page is told about every
  bookmarklet it is there to exercise.
- `media_Image_CopyImageList.js`'s gist was announced on X, which is the whole of
  that item.

## [12.07.2026]

### Added

- `dom_Clipboard_CopyTableAsCsv.js`: click any table on the page to copy it to
  the clipboard as CSV, ready to save as a `.csv` file, or press `T` for tabs so
  the table pastes straight into a spreadsheet. The table under the pointer is
  outlined, so a reader sees which one a click would take, and a panel names the
  format and says how many rows and columns were copied. One rule covers cells
  that cover more than one place: the value is repeated in each of them, across
  the row for `colspan` and down the rows for `rowspan`. A spreadsheet has no
  spanned cells, so the choice is the value in every place or a run of blanks,
  and a column of blanks cannot be sorted, filtered or summed. Every row comes
  out as wide as the widest, so a value sits under the column a reader reads it
  under. CSV quotes a field holding a comma, a quote or a line break and doubles
  its own quotes; TSV has no quoting at all, so a tab or a break inside a value
  becomes a space rather than ending the field or the row. A second run turns it
  off and the page keeps nothing but the clipboard.
- A third table on the `table.html` practice page, the only one in the fixtures
  carrying spanned cells: a two-row header whose `Loop` column spans both rows,
  two headings spanning a pair of columns each, and a footer row spanning three
  columns and then two, whose text holds a comma, which is the value a CSV read
  would have to quote. It is what says in a test what a bookmarklet reading a
  table does with a span. `test/pages.test.js` reads three tables and three
  scrolling boxes on that page where it read two.
- A short for `media_Image_CopyImageList.js`, posted to the `Bookmarklet Shorts`
  playlist and linked from its README entry in place of the entry's placeholder
  comment, with its GIF posted to Giphy and added to the `Bookmarklets`
  collection. The same collection call cleared the two adds owed from the two
  runs before it.

### Changed

- The install page's row for a withdrawn bookmarklet now names the tool that
  replaced it and links it, where the entry's deprecation line in `README.md`
  names one. A reader who came to the page for the job that bookmarklet used to
  do was left at a dead end: the cell said there was nothing to install and
  nothing about what to use instead, while the README entry and `test-bm.json`
  both held the address. The generator reads the link out of the README, which
  is where everything else a row says already comes from, so the two cannot
  drift apart. A deprecation line naming no replacement - the site itself having
  taken the job over - keeps the wording it had. The row stays off the install
  path either way: no drag link, and the dashed grey `deprecated` pill
  unchanged.
- `media_Image_ImageGallery.js`'s gist was announced on X, which is the whole of
  that item.

## [12.06.2026]

### Added

- A bookmarklet's own request that a host refused now leads the verdict and
  `failure.md`, ahead of the selector that never appeared. A bookmarklet whose
  API call is refused draws nothing, so the entry fails on a missing element,
  which reads as a site redesign and sends the next run looking for a selector
  that never moved. The harness watches what each request it already judges to be
  the bookmarklet's is answered with, counts the refusals per host and status, and
  writes them in front of the entry's own reason: `api.github.com answered 403
  Forbidden to 3 requests the bookmarklet made, and then ...`. `failure.md` opens
  with the same reading, and a passing entry carries it in `report.json` too,
  since the run that passed is the one holding the evidence that the bookmarklet
  is not what changed. Read on the full run of 12.06.2026,
  `siteSpecific_GitHub_ShowFileSize` passed carrying three 403s from
  `api.github.com`.
- A batch run spreads the entries that name the same host evenly through its
  queue, so no one of them spends the others' budget. The three entries naming
  `api.github.com` ran one after another, and on 12.04.2026 the last of them was
  refused three times and failed on the element it had no data to draw, while
  passing on its own minutes later. An entry's runs stay together and in order -
  its second engine and its signed-in run belong beside it - and the room between
  two entries naming one host is the queue divided by how many name it. On the
  full run of 12.06.2026 the three ran at 1, 23 and 47 of 68 rather than back to
  back.
- Both pages of the deployed site read their own painted surfaces at a phone
  width as well as at a desktop one, in both colour schemes. `install.html` lays
  itself out two ways, and two rules belong to the narrow layout alone - the card
  border on `tbody tr` and the label on `tbody td::before` - which at 1280px are
  inert: a border-colour on a border of no width draws nothing, and a label a
  pseudo-element paints is not painted while the heading row is. Read at the one
  width they would have passed meaninglessly, `rgb(0,0,0)` on white at 255 apart
  and 21:1. Each is now read only at the width that paints it, the label through
  `getComputedStyle`'s second argument since it carries no text node, and held to
  being drawn at all before its colour is read. The row rule goes the other way,
  read at 1280px alone because `tbody th` loses its bottom border below the
  breakpoint, and the clipped heading row with it. `index.html` reads its eight
  surfaces at 390px as well, below the 761px the grid drops to one column at.
- The gallery asserts that a navigation link reached by clicking it is given no
  ring, which is the half of `:focus-visible` nothing read. `:focus-visible` is
  the browser's own state and matches after a Tab whatever the sheet spells, so a
  rule written `:focus` passes every assertion the Tab walk makes and still draws
  a ring round every link a reader clicks. Proved by spelling it `:focus` on
  12.06.2026: the walk stayed green and the new reading failed, naming the solid
  3px `rgb(9,105,218)` outline the click drew.
- `Short - Image - Image Gallery`, 6.4 seconds, public and in the
  `Bookmarklet Shorts` playlist, with its GIF posted to Giphy. The README entry
  links it in place of its comment, and `install.html` was regenerated to carry
  the link in its More column. It is recorded on this repository's own
  `images.html` fixture with that page's own list of bookmarklets taken off
  first, so no frame names another bookmarklet.

### Changed

- The gist for `media_Audio_SimpleProfanityFilter.js` is announced on X. The
  draft that failed on 12.05.2026, when the click on the compose box timed out
  against an open typeahead list, went out unchanged once the caret was placed by
  focus instead.

## [12.05.2026]

### Changed

- Fourteen bookmarklet and template files are named the way `AGENTS.md` and the
  README state the rule, `<type>_<Focus>_<WhatItDoes>`, with no change to any
  file's content. `dom_search_page.js` is `dom_Search_SearchPage.js`, after its
  entry heading; the two Stack Overflow files drop the underscores inside their
  descriptions; and nine files that opened a focus, a site or a description in
  lower case now open it in upper case, among them the four selected-text
  bookmarklets, which read `window_Style_` rather than `window_style_`. GitHub
  lists a folder by character code, every upper-case letter ahead of any
  lower-case one, so the lower-case focuses sorted away from the files they
  belong beside. `templates/window_style_TEMPLATE.js` and
  `templates/siteSpecific_GitHub_TEMPLATE.js` read `Template` with them, so the
  two templates that name all three parts keep one spelling. What names the
  files followed: the keys in `test-bm.json`, the raw link and the gist link's
  text in each README entry, the names in `docs/extensions.md`, the planned
  names in the roadmap, the names `make-install-page.js` writes into
  `install.html`, and the file name inside each of the twelve posted gists. A
  case-only rename on this file system went through a temporary name, so git
  records each as a rename rather than as a delete and an add.

### Added

- The status of the page an entry opened is read before anything on it. The
  harness threw away the response `page.goto` returns, so an entry whose site
  answered with an error page went on to the `requires` check, found none of its
  selectors there, and reported `site changed: <selector> not found`. On
  11.28.2026 a full run's one failure was a GitHub entry on a `Too many
  requests` page, 429 after the suite's other GitHub entries had been through
  the same host; the bookmarklet and the selector were both fine and the verdict
  named a redesign. A status outside the 2xx range now fails the entry with
  `site answered <status>`, and `failure.md` leads with the status, the host that
  answered and the server's own words rather than with a snapshot of an error
  page. A rate limit and a 404 are reasons to run the entry again later; a
  redesign is work, and a verdict that cannot tell them apart costs a triage
  cycle each time. The `requires` check stays the judge of a page that was
  served, and an entry opened through an address held in a variable keeps that
  address out of the report.
- An entry with `auth` whose page was refused reports the status as its skip
  instead: `signed out of <site>: the site answered 403`. A page a site will not
  serve to a run it does not recognise is the sign-in refused and not the
  bookmarklet broken, and a missing sign-in is a skip here and never a failure.
  The two signed-in ChatGPT runs meet the site's bot check, and their skip now
  names the 403 where it used to name the selector the sign-in check waited for,
  which said nothing about why the page had no such selector.
- Two readings in `test/harness.test.js` for that verdict: a page the fixture
  server answers 404 for reports the status, the host and the server's words and
  names no selector, and the same page behind an entry with `auth` is a skip
  whose reason is the status, with the run still exiting 0.
- `# Accessibility Bookmarklets` in the README, with the group for it in the
  document navigation, and `templates/accessibility_TEMPLATE.js` to start one
  from. The section and the group are empty until the first `accessibility_`
  bookmarklet lands. `Accessibility` is named in `make-install-page.js` so the
  section has a table of its own on the install page rather than its rows
  landing under Other. The template reads a page and says what it found, in
  words beside the outline rather than in colour alone, and never repairs the
  page: a reader who cannot tell a fixed page from a broken one cannot report
  the fault.

## [12.04.2026]

### Fixed

- The focus ring on the gallery's navigation reads against the block the dark
  scheme raises behind it. `a:focus-visible` on `index.html` draws a 3px
  `#0969da` ring at a 2px offset, and the offset puts it outside the link's own
  box and on whatever the parent paints. On 12.03.2026 the navigation block was
  raised from `#021` to `#262c36` in dark so the marked link had something to be
  marked against, which moved a surface under the one shape the scheme work did
  not repaint: the ring read 2.7:1 there, under the 3:1 WCAG 1.4.11 asks of a
  shape a reader has to make out, on both navigation links. The dark block now
  carries `outline-color: #58a6ff` for `a`, `button` and `iframe`, which reads
  5.56:1 on that block and 7.42:1 on the canvas, and is the value the two saved
  examples that draw a ring of their own already give it in dark - the two that
  hold a table, which is the only box on a saved page a reader can Tab to. The
  light scheme is untouched at 3.27:1.

### Added

- A reading in `test/gallery.test.js` for the ring itself, beside the surface
  readings. It presses Tab to each kind of focusable thing the gallery carries -
  a prose link, the pause control, a navigation link and the marked navigation
  link - in both schemes, and holds the outline to 3:1 against the surface
  painted behind it rather than against the canvas, which is the only place the
  navigation's own block is visible to a reading at all.
- The ring is reached by pressing the key and never by `focus()`.
  `:focus-visible` answers to how a box was reached, so a programmatic focus
  leaves the rule unmatched and `outline-color` at its initial `currentColor` -
  the box's own text colour, which on every box read clears 3:1 several times
  over in both schemes, so it passes any threshold and says nothing about the
  ring a reader sees. The walk's own first Tab is what
  stops the slide show, since `index.html` stops it on any keydown, click or
  focusin away from its control, so the marked link is already still when the
  walk reaches the navigation; the control is then reached with its key rather
  than with a click, because a click moves the sequential focus navigation
  starting point and a walk begun after one starts in the navigation and never
  meets the stops above it. With the rule taken back off, the navigation link
  fails at 2.7:1 and the prose link and the pause control pass.

## [12.03.2026]

### Changed

- `index.html` and `install.html` follow the reader's colour scheme. Neither
  declared a `color-scheme` nor put a background on its body, so the browser
  painted both light whatever the reader asked for - and since the five saved
  examples were brought in step with the bookmarklet on 12.02.2026, a dark
  reader met a white gallery of black prose framing a near-black example, with
  the install page beside it white too. Both now carry
  `<meta name="color-scheme" content="light dark">`, which hands the canvas and
  the prose to the browser, and a `@media (prefers-color-scheme: dark)` block
  for the surfaces each paints itself, which no browser can pair with anything.
- On the gallery that is the `code` and `kbd` wash, the `kbd` border, the pause
  control and the line beside it, the navigation block and the link marked in
  it, the frame's own edge and the install animation's. The two that were
  contrast breaks rather than a light face left on a dark page are the control's
  words and that line: `#021` on the near-black canvas reads 1.07:1.
- On the install page that is the caption, the rule between the rows, the header
  row, the four status pills, the drag link and the one offered as a record.
  Every pill colour was chosen against the white row, so each carries a dark
  value read against the dark one: `#3fb950` at 7.37:1, `#d29922` at 7.42:1 and
  `#9198a1` at 6.43:1, keeping the three-way reading the light values were
  picked for. The page is generated, so the rules are in
  `make-install-page.js` and the page was regenerated with `npm run install-page`.
- The corner badge's mark stays black on its disc in dark mode, on all five
  saved examples. The icon is a `<path fill='currentColor'>` on an `svg`
  carrying `background: white`, and `div[data-side='1'] svg` in these five
  sheets set no colour of its own, so the fill came from the inherited colour -
  which is what the `color-scheme` meta added on 12.02.2026 let the browser
  flip. In dark the fill computed `rgb(255,255,255)` and the badge opened on a
  blank white disc, the brightest thing on a near-black page. `color: #000;` is
  added to that rule in each of the five, as the bookmarklet's own sheet has
  had it since after the five were saved; nothing else in the sheets changed.

### Added

- Five readings, and nothing in the suite read either deployed page's own
  surface before them. In `test/gallery.test.js`: that the gallery darkens with
  the reader's scheme, the canvas read as a pixel in each scheme because the
  page declares no background and `getComputedStyle` answers
  `rgba(0, 0, 0, 0)` in both; that every surface the gallery paints itself is
  read on what is painted behind it, a face taken as the commonest pixel in the
  element's own box, words held to 4.5:1, a control's whole outline to 3:1, and
  a wash or a key's edge to standing off what is behind it at all; and that the
  badge's own mark is painted on its disc in both schemes, counted as the pixels
  inside the circle inscribed in the svg's box that differ from the colour the
  disc is painted - 758 of 1517 where a reader can see the mark and 0 of 1517
  where it is painted in the disc's white. In `test/install.test.js`: the same
  pair of canvas and surface readings for the install page.
- The two scheme readings are different failures and neither stands for the
  other: the canvas catches a page that did not darken, the surface sweep
  catches one that darkened and left its own surfaces behind. With the meta
  stripped back out, the dark canvas reads `rgb(255,255,255)`, nothing apart
  from the light one, while the dark block still fires on the reader's scheme
  and paints near-white words on it - so each reading fails from its own side.

## [12.02.2026]

### Added

- Four readings in `test/gallery.test.js` for the corner badge's own label. The
  sweep added on 11.25.2026 steps each example's layout width from 320px to
  1600px and measures how far the label's last glyph run is from the curve the
  block is clipped by, which is a distance: it cannot say what the label says,
  so four ways of being wrong sat inside its shape and passed it. A word the
  wrap cut in half, a line that stopped starting where the icon above it
  starts, a wrap that came and went twice as the page widened, and five inline
  copies of the rule that had drifted apart. `readBadgeLabel` reads the label a
  character at a time, because a text node's client rects say where the lines
  are and not which words landed on them, and the characters grouped by their
  own rect's top are that line's words. It is evaluated in the sweep's own
  width loop, so the four readings cost one more evaluate a width rather than a
  second pass over the five pages.
- What the four assert: that each line is one or more of the label's own whole
  words broken at its spaces, so `"Chat GPT Boo kma rk"` against
  `"ChatGPT Bookmark"` is a failure with the width and both strings in it; that
  every line starts at one left edge, and at the icon's own while the label
  sits under it; that the badge takes its three shapes - the label stacked
  under the icon, on one line under it, on one line beside it - once each and
  in that order, run length encoded so an oscillating wrap reads as more runs
  than there are shapes; and that the five pages read alike at every one of the
  1281 widths, compared against the first of them with the first three
  differences named. The shapes change at 884px and at 1231px, identically on
  all five. The words come from the label's own text rather than from a
  constant, so renaming the badge in the bookmarklet does not have to be
  mirrored in the test.
- `docs/extensions.md`, linked from the README beside the testing paragraph:
  which bookmarklets here, alone or as a set, are worth porting to a browser
  extension. All 66 are covered in 16 rows across four verdicts - five sets
  worth an extension, four lighter as a userscript, four that stay bookmarklets,
  and three rows that are never ported - each row carrying what a port would
  gain, the manifest keys it would ask for, what would block it, and whether a
  userscript does the same for less. The document opens with what `activeTab`
  buys against `host_permissions`, because that is the line nearly every
  verdict turns on: the question is never whether an extension is more powerful
  but whether the bookmarklet needs to run when nobody clicked. Nothing is
  built; the document decides what would be, and names its build order as the
  selection marks, the page and video notes, the markdown converter, then the
  GitHub repository table only if a shared API client and the reader's own token
  are wanted.
- `useBothListsAudioSimpleProfanityFilter` in `media_Audio_SimpleProfanityFilter.js`, the line
  under `useRawArrayAudioSimpleProfanityFilter`: `true` filters the built-in list and the words
  typed into `customWordListAudioSimpleProfanityFilter` together. It wins over the line above it,
  and a custom list that holds no word leaves the built-in list in use, which the badge says.

### Changed

- The five committed example pages follow the reader's colour scheme. All five
  were saved before the `<meta name='color-scheme' content='light dark'>` the
  bookmarklet added on 11.25.2026, so the `rgb(47 79 79 / 3%)` on their body
  composited over a canvas that never darkened and each was painted
  rgb(249,250,250) whatever the reader asked for - while the gallery showed a
  reader in dark mode five pages that did not behave like the bookmarklet's own
  output. Each head now carries the meta, and each sheet the `hr` rule it never
  declared plus a `@media (prefers-color-scheme: dark)` block holding the
  overrides for the rules that page carries. It is an edit to the five files
  rather than a re-save, because re-running the bookmarklet wants the original
  answers on a signed-in site and no run reaches one; each page's own title and
  heading, set on 11.20.2026, are kept.
- Read as painted afterwards, all five give rgb(249,250,250) in light and
  rgb(19,20,20) in dark, which are the two canvases
  `test/paste-ready.test.js` reads on the page the bookmarklet writes. The
  focus ring is #0969da then #58a6ff; the badge's 2px border 20.08:1 against
  the light canvas then #6e7681 at 4.02:1 against the dark, where black had
  read 1.14:1 and taken the block's outline and rounded corner with it; the
  heading's rule #afb8c1 at 1.92:1 then #484f58 at 2.23:1, where the browser's
  own inset border had been the one near-white rule on a near-black page; and
  the table's grid 1.34:1 then #3d444d at 1.87:1, where #d9d9e3 had read
  13.17:1. The code block keeps its black surface and gains a 1px edge, black
  in light where the block is black and #3d444d in dark, so both schemes lay
  the box out alike and the block still reads as a block on a canvas it is only
  1.14:1 from.
- The reading in `test/gallery.test.js` that asserted these five are painted
  alike in both schemes is now the one that asserts they are not. It was right
  while it held, and its own message said what to put in its place: the
  surfaces must differ by more than `SCHEMES_APART`, the dark one must be the
  darker, and the ring must carry a colour per scheme. `shootRing` records the
  `outline-color` the scheme declares, as the framed reading already did, so
  the third of those is read off the page rather than inferred from the pixels.
- A new bookmarklet's short is the last step of that bookmarklet's own item.
  `TODO.md`'s opening paragraph now runs file, `test-bm.json` entry, passing
  `node test-bm.js <name>`, gist, README entry, short posted, video block in
  place of the entry's `<!-- PASTE VIDEO HERE -->` comment, with a bullet for
  the short that points at `## Create and Post Short` in the repository's
  constants for when one is owed and at the social media skill for how it is
  made. One case is named for a short a run genuinely could not make - a site
  that blocks a headless recording, a YouTube check that is not usable, a GIF
  that would be older than its MP4 - where the bookmarklet's item finishes at
  its README entry and the short becomes an item of its own with the reason.
  `## Short Videos` says it is the backlog of what was published before that
  rule, so it stops growing with every new bookmarklet.
- The test counts recorded under `## Test Harness` in `TODO.md` match what the
  suites run: `test/harness.test.js` 140, `test/gallery.test.js` 41 and
  `test/install.test.js` 18, against the 138, 37 and 17 recorded there.

### Fixed

- `media_Audio_SimpleProfanityFilter.js` muted only the first of several filtered words close
  together. The mute was held from the first word until no filtered word was left on screen, so
  on YouTube, whose automatic captions keep a line up for several seconds, a word that arrived
  while an earlier one still showed was masked but never muted, and once the cap ended the first
  mute nothing muted again until the screen was clear. Each word is now keyed by its caption line
  up to and including the word, what is on screen is compared with the last reading, and every
  word new on screen mutes: it pushes the end of the mute to `muteMsAudioSimpleProfanityFilter`
  past when the word is due, never earlier, and the mute still ends once no filtered word is
  left. A line drawn again, or one that grows a word at a time, keeps its keys, so it is not
  muted twice. When a caption shows its whole line at once, a word further along it keeps the
  mute on until about when it is said, guessed at 12 characters a second from where the newly
  shown text begins. A change of volume during a mute no longer leaves the video muted after it.
  The scheduled entry's badge counts move from 1 and 2 to 2 and 4: each of the fixture's two
  filtered lines now mutes on its own, and the old count was the second word going unmuted.
- `"hide"` took YouTube's whole player off the screen rather than its captions. The player's own
  element carries the class `ytp-modern-caption`, which the caption-layer test matched, so the
  outermost caption layer was `#movie_player`. The climb from a caption's text now stops at any
  element that holds the video, and `"hide"` takes `#ytp-caption-window-container` off alone, with
  `display: none` through the CSSOM, while the filter goes on reading and muting. The README
  entry names the new setting and says how the mute works.

## [12.01.2026]

### Changed

- The install page gives its first column a share of the table instead of a floor set in
  characters, and the file-name break is on at every width instead of under a media query. Those
  two rules put two cliffs in the page, and a cliff is what a floor is: it holds one value until a
  media query changes it, and at the width it changes the first column jumps and the description
  column beside it falls by as much. Stepping every width from 761px to 1280px a pixel at a time,
  the narrowest description column climbed from 149px at 761px to 269px at 959px, dropped to 135px
  at 960px where the second floor of `42ch` turned on, climbed to 183px at 1030px, dropped to
  134px at 1031px where the break turned off and the whole 57 character name set the column, then
  climbed to 313px at 1280px. So widening the window made the page worse at exactly two pixels in
  the range, by 49.8% and 26.8%, while the tallest description rose by 133.3% and 55.6% at those
  same two, and the page grew 4030px taller for one pixel of extra width at 960px and 1044px at
  1031px.
  `tbody th { width: 27% }` from 761px up has no step in it, because the first column grows with
  the table, and `overflow-wrap: anywhere` on `code.file` with no media query around it needs no
  bound: the share reaches the longest name's own 446px at 1713px, where every name is painted
  whole and the break goes idle on its own. Read off the page a pixel at a time afterwards, the
  description column drops 0.00% and the tallest description rises 0.00% at every one of the 520
  widths.
- 27% is the narrowest share that keeps what the `42ch` band was added for, which was that no file
  name is painted on three lines from 960px up. Walked a point at a time, the width above which
  none is reads 1090px at 23%, 1047px at 24%, 1008px at 25%, 971px at 26%, 938px at 27% and 906px
  at 28%, so 26% would be a regression at 960px to 970px and 27% is the first value that is not.
  Every point above it costs the description column the share exists to stop charging: at 1031px
  the column reads 266px at 27% against 259px at 28% and 252px at 29%.
- What a reader of the install page meets, measured before and after at the widths worth naming.
  The description column is wider and shorter at every width from 960px up - 229px and 8 lines
  against 135px and 14 at 960px, 263px and 6 against 179px and 9 at 1024px, 266px and 6 against
  134px and 14 at 1031px, 397px and 4 against 313px and 5 at 1280px - and the page is 3975px
  shorter at 960px and 2943px shorter at 1031px. The 57 character name is painted on two lines at
  a desktop width rather than whole, which is what buys that: 20 of the 66 names are broken at
  1280px where none was, and 49 at 1024px where 10 were. From 761px to 959px the trade goes the
  other way, and it is the one place the page is worse than it was: the description column is
  narrower at all 199 of those widths, worst at 782px where it is 135px against 162px, and a line
  or two taller. What it buys there is names: no name is painted on three or more lines from 938px
  up where the old page carried them to 959px, and 23 are at 761px where 32 were.
- `test/install.test.js` reads the two columns across the whole range rather than at four named
  widths. Every reading there was taken at 761px, 960px, 1030px, 1031px and 1280px, so a defect
  between them was invisible, and both of the page's cliffs were defects between them, each one
  pixel wide. The sweep steps 761px to 1280px a pixel at a time and asserts that the narrowest
  description column never falls, and the tallest description never rises, by more than a
  twentieth from one width to the next. A resize and a reading cost about 3ms on this page, so the
  file runs in 2.6 to 2.8 seconds at a pixel a step against 1.16 at five, and a pixel is what
  reads a cliff that recovers before the next sample. Three readings were rewritten with it: the
  name-on-one-line reading moved from 1280px to the 1713px the share reaches the longest name at,
  with the width below it read back to say the figure is not set too high; the floor-band reading
  became the share read as a ceiling, that no table gives the first column more than its share at
  any swept width, that every table gives it exactly that at the widest, and that no name is on
  three lines from 938px up; and the control that says the break is needed where it is applied
  moved to 761px, where a table box holds 270px out of view with `overflow-wrap` put back to
  `normal`.

### Fixed

- The description column's reading in `test/install.test.js` is bounded against figures of its own
  rather than against the column one pixel above the old breakpoint. That width was the bottom of
  a cliff: 1031px and 1032px were the two worst widths in the range at 134px, 14 lines and 1.25
  words a line, so the reading asked whether the band was nine tenths as good as the page's own
  worst figure and the band cleared it by a pixel. What passed was "Resize repository directory
  table columns." painted on four lines at 960px, three of them holding one word, which is the
  state the reading was written to catch. The slack it left was also wider than the band could be
  pushed: re-measured on 12.01.2026 by putting the old rules and the old reading back on the live
  page and walking the floor up a character at a time, it still passed at 48ch with 122px and 15
  lines and first failed at 49ch, while the out-of-view assertion beside it already failed at 43ch
  with 8px out of view - so it never fired first. It now reads the description column three ways
  at every swept width, each against a figure of its own: its share of its own table at `0.17`,
  its width against the first column in the same table at `0.6`, and the most lines any one
  description is painted on at `15`. The page reads 0.1861, 0.690 and 14 lines at its worst, where
  the old cliff bottoms read 0.1495 and 0.360, and walking the share up a point at a time the
  reading first fails at 30% with 0.595. Nothing else on the page fails at any share at all,
  because a share is a width and has no minimum to overflow, so this is the only reading guarding
  the trade and it cannot lose the race to another. A comparison width is still printed in every
  message, since the comparison is worth having; it is the widest width swept rather than the
  width above a breakpoint that no longer exists, and it is not what the assertions divide by.
- `docs/testing.md` describes the share, the sweep and the new bound in place of the break band
  and the floor set in characters.

## [11.30.2026]

### Fixed

- `media_Audio_SimpleProfanityFilter.js` takes four changes after a run on YouTube. A word-list
  entry that adds nothing (`add: ""`) is no longer read as one that swaps letters, which threw
  before a video was ever found. YouTube's own censored captions, written with a run of
  underscores in brackets or parentheses or alone, are caught by a pattern entry joined in as it
  is written, and a file name with one underscore in it is left alone. Each mute now lasts a
  second and a half at most, or until the word leaves if that is sooner, since a caption line can
  hold the screen for several seconds; the hold stays until the word leaves, so one line is not
  muted twice, and `muteMsAudioSimpleProfanityFilter` at the top sets the length, 0 holding the
  mute as before. `captionsAudioSimpleProfanityFilter` chooses what the captions on screen do:
  `mask` as before, `hide` to keep them off the screen while the filter still reads them, or
  `hideLine` to hide only a caption holding a filtered word, by `display` through the CSSOM for
  drawn captions and by `mode` for a track the browser draws, each put back by Off or a second
  run. The scheduled entry is unchanged and passes: its mute check lands inside the cap, and its
  unmute check waits for the clean line, by which time the cap has already ended the mute. The
  README entry describes the cap and the two settings.

### Added

- The `media_` type, for finding, controlling and capturing the media on any page. The README has
  a `# Media Bookmarklets` section, introduced the way the other sections are, with its group in
  the navigation list and no entries yet, and `templates/media_TEMPLATE.js` is where a `media_`
  file starts: the settings at the top, a helper that finds the page's `video`, `audio` or `img`
  elements in open shadow roots and same-site frames as well as the document, the state key with
  the unlikely-name infix, a CSSOM style helper, a badge with an Off button, and a second run that
  undoes every change the first made.
- `test/fixtures/pages/footage.html`, the first practice page with footage that plays:
  `test-pattern.webm`, five seconds of a VP9 test pattern at 320x180 and ten frames a second, 31 KB
  with no audio. No expectation in the harness reads a video's own state, so the page says it in
  the DOM - a `#play` button, and a line under the player giving the speed, the time to the
  millisecond, whether it is playing and whether it is in picture-in-picture - which is what an
  entry for a speed, a loop, a frame step or a picture-in-picture bookmarklet asserts against. It
  joins the fixture index, the gallery's practice list and `test/pages.test.js`, whose own fixture
  server now serves `.webm` as `video/webm`, as `test-bm.js` already did.
- `## X Posts` in `TODO.md`, a roadmap section for one post to X per new bookmarklet, announcing
  its gist. Each is posted through the `cross-os-social` tool, whose recipe and posting rules are
  kept with the repository's local constants, and published unattended once a run reaches its
  item; an item is done when X returns the post's link. The section starts empty, and each new
  `media_` bookmarklet queues its item as it is built.
- `media_Audio_SimpleProfanityFilter.js`, the first media bookmarklet: one click and a playing
  video is muted for as long as its captions show common profanity, the word masked as `****` in
  the captions, and a second run or its Off button puts back everything it changed. It hears the
  words through the captions only - the video's own caption track, turned on hidden where none is
  on, and the captions a player draws as page elements, watched in the player around the video -
  and a video the page adds later is filtered too. It unmutes only a video it muted, and leaves one
  the reader muted or unmuted while it held it as the reader set it. The built-in list keeps
  harmless stand-in words that become the filtered words when it runs, so neither the file nor its
  gist spells one out, and a reader who wants their own words sets one line at the top to `true`.
  The approach follows the Advanced Profanity Filter browser extension, credited in the README, and
  no code is taken from it.
- `test/fixtures/pages/captions.html`, its practice page: the shared footage with four caption
  lines, two of them with a filtered word built by the page's own script from the same kind of
  stand-ins, drawn under the player and, from a button, carried on a caption track of the video's
  own that is added turned off. Turning the drawn captions off leaves the track as the only way in,
  so its scheduled entry tests each way alone: muted while a filtered line shows, unmuted after
  the clean one, the drawn word masked, the badge counting each mute, and a second run taking the
  badge off and turning the track back off. It joins the fixture index, the gallery's practice
  list and `test/pages.test.js`.
- `media_Image_ImageGallery.js`: every image on the page in one grid, one tile per address, each
  with its natural size once its thumbnail loads, its alt text, what kind of image it is and a link
  to open it. It finds plain images, the largest candidate a `srcset` or a `<picture>` offers rather
  than the one the browser picked, CSS backgrounds on elements and their `::before` and `::after`,
  video posters, and images that load only when scrolled to, in open shadow roots and frames from
  the same site too. Thumbnails and links carry no referrer. A second run, Close or Escape takes
  the grid away.
- `test/fixtures/pages/images.html`, a practice page with images every way a page holds them, each
  a file of known size under `img/`: two plain images, one at three widths through `srcset`, a
  `<picture>` with a 1x and a 2x source, a CSS background, a lazy image far enough down not to have
  loaded, and two SVGs written into the page. The gallery's scheduled entry reads six tiles, the
  640-wide candidate and the 2x source and not the smaller ones, every natural size, the alt text,
  a link that sends no referrer, and the grid gone on a second run and on Escape.
- `media_Image_CopyImageList.js`: the address of every image on the page, once each and one to a
  line, copied as a plain list for a download tool or as Markdown images with their alt text. It
  finds what the image gallery finds and leaves out inline images, which have no address, saying
  how many. It asks which of the two each time, unless `formatImageCopyImageList` at the top of
  the file says `list` or `markdown`, and a small panel shows what was copied, so a copy the
  browser refuses can be made by hand. Its scheduled entry on `images.html` reads both formats
  off the clipboard, one per answer to the question, the setting skipping the question, and the
  panel gone on a second run and on Escape.
- `media_Video_PlaybackSpeed.js`: any HTML5 video from 0.25x to 4x with keys, D faster, S slower
  and R normal by default and changeable at the top of the file, in steps of a quarter. Each press
  acts on the largest video in view, and a small badge shows its speed, following the site's own
  speed menu too. A key typed into a text field, a select or an editable region, or pressed with
  Ctrl, Alt or the Windows or Command key, is left to the page. A second run or Off takes the keys
  back off, leaving each video at the speed it was set to. Its scheduled entry on `footage.html`
  steps up past 4x and down past 0.25x and finds both held, resets to 1x, types a key into a text
  field and finds the speed unchanged, and finds a key pressed after the second run doing nothing.
- `footage.html`'s line under the player carries each part as an attribute an entry can wait for
  as well as text, and the page gains a text field, `#note`.
- The profanity filter's entry waits for the first filtered line before the mute in its second
  part, where the caption track alone mutes. The track's cue starts on the moment and the page
  writes which line is on show at its next time update, up to a quarter second later, so the
  mute could land first and the check that a filtered line was showing read the clean one before
  it. It failed once that way in five runs; the first part, where the drawn captions mute, cannot,
  since the line is written before the text that mutes it.
- `media_Video_ForcePictureInPicture.js`: the largest video on the page opens in a
  picture-in-picture window, including where the site sets `disablePictureInPicture` to refuse
  one. The refusal is taken off and the window asked for at once, while the click that ran it
  still counts as one, and a second run closes the window; when it closes, however it closes, the
  site's own setting is put back. A short note says what happened, and says plainly when the
  video has not loaded yet or the browser has no picture-in-picture a page can ask for, as in
  Firefox. Headless Chromium opens the window, so its scheduled entry on `footage.html`, whose
  video now carries `disablepictureinpicture`, reads the page's own line saying the video went
  in and out of picture-in-picture, the attribute gone while it was and back after.
- `media_Video_LoopSection.js`: part of a video looped, from A to B. Set A and Set B take the
  video's time where it is, Clear stops the loop and lets it play on, and a second run or Off
  takes it all away. It goes back to A on every frame while the tab is shown and on each time
  update while it is not, and counts its loops in its badge. A and B can be set in seconds at the
  top of the file, which is how its scheduled entry on `footage.html` loops from 1 to 2: it
  finds two loops with the video never past three seconds, Set A taking the time at the press, a
  third loop after it, and the video playing on to its end after Clear.
- `media_Video_FrameStep.js`: the largest video in view paused and stepped one frame at a time,
  back with `,` and forward with `.` or with its buttons, the time shown to the millisecond with
  the frame's number. A frame is one over the frame rate, read where the browser says when each
  frame is shown, from the gap between frames shown one after another: a video already playing
  is read for a few frames and then paused on the start of the frame on screen, and one paused
  is read as soon as it plays. Elsewhere 30 frames a second is assumed, and the badge says which
  it is using. A step lands a microsecond past its frame's start, so a start a hair short in
  floating point cannot show the frame before it, and a key typed into a text field is left to
  the page. Its scheduled entry on `footage.html` reads 10 fps from the footage, steps back past
  the first frame and finds it held at 0.000, steps forward to 0.300 and frame 3, steps back by
  the button, and finds a key in the text field and a key after the second run moving nothing.
- `media_Video_GrabFrame.js`: the frame the largest video in view is showing, saved as a PNG at
  the video's own size and named for its title and the frame's time, by a download link on a blob
  address it makes and takes back once the click is done. A video from another site that does
  not let a page read its pictures taints the copy, and the browser's refusal becomes a plain
  note with nothing saved; a frame that comes out all black, as a video protected against copying
  draws, is not saved either. A second run saves another frame and replaces the note. Its
  scheduled entry on `footage.html` reads the saved file as a 320x180 PNG. The second host the
  tainted case needs is not one the harness serves, so that case is checked by reading, and was
  seen once in a scratch run serving the footage from a second origin: tainted and nothing saved
  without CORS, saved with it.
- `media_Capture_ElementBounds.js`: click any element to copy where it is and how big as one line
  of JSON, for cropping a screen recording to exactly that element: its box on the page and in
  the window in CSS pixels, the device pixel ratio, and the same box in the screen's own pixels,
  edges rounded so the width and height add up. While it picks, the element under the pointer is
  outlined with its size and the page gets no press; the pick ends on the click, on Escape or on
  a second run, and takes every listener with it. Its scheduled entry on `article.html` copies
  the page's heading, whose box the page's own padding, width and line height fix whatever the
  font, and reads the JSON whole, then finds a later click on the page, and a pick cancelled with
  Escape, copying nothing. A scratch run at a device pixel ratio of 2, scrolled by 300 pixels,
  read the page box 300 pixels below the window's and the screen's pixels doubled.
- `media_Capture_RecordingFrame.js`: a screen recording staged in the window, a dashed frame at
  1280x720, 1080x1080 or 1080x1920 in the screen's own pixels with the rest dimmed, chosen in its
  panel or set at the top of the file. A size the window is too small for is drawn at the same
  shape as large as fits, and the panel says at what size. The scrollbars are hidden with
  `scrollbar-width`, so the page still scrolls, or with `overflow` where a browser has only that,
  and each inline value it changes is read first, with whether it was important, so a second run,
  Off or Escape puts the page's own back exactly. Its scheduled entry on `scroll.html`, whose own
  script now keeps a thin scrollbar of its own, finds 1280x720 drawn at full size, 1080x1080 at
  720x720 in the middle and 1080x1920 at 405x720, and the page's thin scrollbar back after the
  second run and after Escape.
- `media_Audio_ListMediaSources.js`: every audio and video player on the page listed with what it
  plays now, the address in its `src`, every `<source>` it offers with the one in use marked, and
  whether it is playing and for how long. A `blob:` address the page made itself is flagged, since
  it means nothing outside the page and cannot be saved from its address, and a live stream, an
  inline address and a player with nothing chosen yet are each named. Copy puts the list on the
  clipboard as text, and a second run, Close or Escape takes it away. Its scheduled entry on
  `footage.html` finds the three players, the chime's WebM source in use and its WAV one not, and
  the clip's `blob:` address flagged.
- `footage.html` gains two players below the reel: `#chime`, half a second of sound offered by two
  `<source>` elements, and `#clip`, the reel from a `blob:` address the page's own script makes.
  Both are smaller than the reel, and every entry that acts on the largest video still passes.
- `media_Svg_ExportSvgs.js`: every SVG drawing written into the page listed with a preview, to
  copy or download as a standalone `.svg` file. A drawing on a page leans on the page, and the
  file each one becomes brings what it leant on: the SVG namespace from the serializer, a copy of
  every element it points to by `#id` elsewhere on the page, as a `<use>` points to a symbol in a
  sprite, its colour where it draws in `currentColor`, and a width and height where it gave none.
  The preview is drawn from the file itself, so a file that would not open on its own shows as
  one. Drawings with no size on the page, as sprites are, are left out unless a setting at the top
  says otherwise. Its scheduled entry on `images.html` finds the three drawings and not the
  sprite, every preview drawn, the bus copied with its namespace, the map pin copied whole with
  its symbol and its colour, and the pin saved as `a-map-pin.svg`.
- `images.html` gains a hidden sprite holding a symbol and a third drawing, a map pin drawn from it
  in `currentColor`.

### Changed

- `make-install-page.js` names `Media` among its types, after `Window` as the README orders them,
  so a `media_` entry gets a table of its own rather than landing under Other, and
  `test/install.test.js` reads every type section in the README against those types: a section the
  generator did not name would have put its rows under Other with every row still on the page,
  which nothing read. `docs/testing.md` records the new page, the footage and that reading.
- `test/install.test.js` counts the install page's table boxes against the tables the page has,
  one a type, rather than against a fixed five, which the Media table made six.
- `## New Category - Media` in `TODO.md` is built: the type and its twelve bookmarklets, each with
  a scheduled test, a gist and a README entry, are in `## Complete`, and the section says that
  their shorts wait in `## Short Videos` and their posts to X in `## X Posts`, twelve of each.
- `test-bm.js` answers a byte range on the fixture origin as a web server does: `206` with the
  bytes asked for, `416` for a range past the end, and `Accept-Ranges` on every answer. A media
  element seeks only in a resource that answers ranges, and served a plain `200` every time,
  Chromium held the footage seekable from 0 to 0 and a seek to 2.5 seconds landed back at 0, so a
  loop's jump back to its start went to the start of the video. `test/harness.test.js` seeks the
  footage from a bookmarklet and reads where it landed, which fails without the change.
- `footage.html` keeps the furthest point its player has been as `data-furthest` on `#time`, so a
  loop that went back at its end can be told from one that played on.
- `test-bm.js` reads a file the page saves: `expect { "download": "<text>" }` waits for a download
  whose name holds the text, up to the entry's timeout or ten seconds, and fails on one that holds
  nothing, and `"png": "320x180"` with it reads the size the file's PNG header gives. A failure
  counts files saved under other names without naming them, a signed-in page's file names are not
  written down, and an everyday entry takes none. `report.json` lists each download's name and
  size. `test/harness.test.js` saves a four by two PNG from a bookmarklet and reads it right, at
  the wrong size and under the wrong name, and `png` without `download` is a configuration error.

## [11.29.2026]

### Changed

- `test/install.test.js` reads the description column in the install page's floor band, the half of
  the trade nothing asserted. The band added the day before holds the first column at `42ch` from
  960px to 1030px, and every character it gains the description column beside it gives up; the
  suite read the first column's width, the names driven onto a third line and what goes out of
  view, and read a description's text elsewhere, but nothing in it read how that column is laid out
  at any width, so a floor raised further was judged by the names and by what went out of view and
  never by what the descriptions became - at `50ch` the narrowest description column is 112px and
  the longest description runs to 17 lines, which no reading named. The column is now read three
  ways at the four widths `readFit` already visits, so it costs no page visit of its own: its
  narrowest width on the page, the most lines any one description is painted on, and the fewest
  words a line any of them averages, because a width alone does not say whether a description
  still reads as a sentence.
  Each is bounded against 1031px rather than against a figure of its own, with a tenth of slack. At
  960px the narrowest column is 135px, the longest description runs to 14 lines and the worst
  averages 1.25 words a line - 5 words on 4 lines, one line short of a word a line - which is a
  wash against the 134px, 14 lines and 1.25 at 1031px with the break off; at 1030px it reads 183px,
  9 lines and 1.67, a third better than the width above it. The slack is what that wash costs,
  since a plain comparison sits on exact equality on two of the three readings and would flake on a
  pixel, and a ratio is read rather than an absolute never one word a line, which a single long
  description would trip at both widths at once and blame the band for a wrap it had no part in.
- `docs/testing.md` records that reading under `test:install`, beside the four the file already
  describes.

## [11.28.2026]

### Fixed

- The install page's first column is held at the top of the break band. The floor that stops the
  column being crushed once a name is allowed to break was one value, `17ch`, for the whole band
  from 761px to 1030px, and it is the most that fits at the narrow end of it: at 761px it is within
  two characters of the widest that still leaves every table inside its box, which is why it read
  as correct whenever it was checked there. At the top of the band it gave up far more than the
  overflow it recovered. At 1030px the break turns on to recover one pixel in one table of five,
  and the column fell from 282px to 181px for it, 53 of the 54 names broken mid-word with 11 of
  them on three lines - `dom_Clutter_ClickToHid` / `e.js`, a name that fitted whole one pixel
  earlier - beside roughly 340px of empty row, and a 1024px laptop sits in the worst of it. The top
  of the band now carries a floor of its own, `42ch` from 960px up, which is the widest that still
  fits at that edge: `44ch` fits from 1000px up and only `41ch` at 950px, which is what puts the
  edge where it is. At 1030px the column holds at 374px with 10 names broken and none on three
  lines, and the description column is 183px against the 134px it has at 1031px with the names
  whole, so the band reads better than the width above the breakpoint on both columns at once. The
  breakpoint itself is unchanged: `max-width: 1030px` is right to the pixel.
- `siteSpecific_ChatGPT_PasteReadyBookmarkResponse` draws the rule under the saved page's heading
  for the reader's scheme. The sheet declared nothing for the `<hr>` it writes after the page
  heading, so the browser painted its own 1px inset border - which is neither of the colours it is
  given and is not the same colour in both schemes: rgb(154,154,154) at 2.69:1 against the light
  canvas and rgb(238,238,238) at 15.91:1 against the dark. That is 8.49:1 against the table grid
  quieted to 1.87:1 the day before, and brighter than the 13.17:1 that grid was found at, so it was
  the one near-white rule left on a near-black page and the first thing the eye met there. The rule
  is now a 1px block with a colour per scheme, `#afb8c1` at 1.92:1 on the light canvas and
  `#484f58` at 2.23:1 on the dark: a step above the grid in each, and under the 3:1 that keeps a
  line a rule rather than a highlight.

### Changed

- `test/install.test.js` gains the reading the crushed column got past. Nothing there measured the
  first column, so a floor tuned for one end of the band passed every reading at the other end: the
  tables fitted their boxes, the page scrolled neither way, and names at the bound were expected to
  break. The new reading is the shape of the band rather than its figures, which move with the
  longest name and the longest description - inside the band no name is on a third line, nothing is
  held out of view, and the column is no narrower than it is at 1031px with the break off - and one
  pixel below the band the base floor is back. The control that shows the break is needed at the
  width it is turned on at now puts the floor back to its base value along with `overflow-wrap`: a
  wider floor is itself a reason for a column to overflow, so a control that left it standing would
  report the break as needed whatever the names did.
- `test/paste-ready.test.js` gains the heading rule beside the grid, the ring and the badge it
  already reads. It is read as painted rather than as declared, which the others are not, because an
  inset border is painted neither of the colours it is given; the colour taken from its box is the
  pixel furthest from the canvas, since a line one pixel high sits in a box of its own margins and
  the mean of that box is mostly canvas. Three figures are held: under 3:1 against the canvas, never
  quieter than the grid below it, and within half a point of itself across the two schemes.
- `docs/testing.md` records both readings, under `test:install` and `test:paste-ready`.

## [11.27.2026]

### Fixed

- Every file name on the install page was painted on more than one line, broken mid-word, at both
  widths the page lays its rows out as a table: 51 of the 54 at 1280px and 53 of 54 at 761px, read
  off the committed page. `make-install-page.js` carried `overflow-wrap: anywhere` in the
  unconditional `code.file` rule as well as inside `@media (max-width: 760px)`, so the break the
  media query reserves for the narrow layout applied everywhere - which is the state the media
  query's own comment says not to put the page in, since `anywhere` is the one value that lowers
  the minimum width a box reports and lowering it where the table lays out columns lets the browser
  crush the first one. The break now lives in one place and is bounded at the width it stops being
  needed: `@media (max-width: 1030px)`, because from 1031px up every table fits its box with the
  longest name whole, and from 761px to 1030px a name left whole holds a column out of view. The
  400px layout, where the break was always wanted, is unchanged.
- `deprecated` and `tested by hand` were painted as the same pill on the install page. The two
  statuses mean opposite things - one is withdrawn and offered as a record, the other is maintained
  and tested by a person - and they shared one rule with `unknown`, so both were `#59636e` text on a
  `#59636e` border at the same width, radius and weight, a CIE76 dE of 0 apart with nothing but the
  words between them. `deprecated` is now drawn with a dashed border against the solid one every
  other pill carries. The break is deliberately not a colour: a third grey would weaken the
  three-way reading the others have - `ready to use` `#1a7f37` at 5.08:1, `requires N changes`
  `#9a6700` at 4.87:1 and the greys at 6.11:1 on the white row - and a border's style is read by
  someone who sees no colour at all.
- `siteSpecific_ChatGPT_PasteReadyBookmarkResponse` rules the saved page's table for the reader's
  scheme. Nothing overrode `table,th,td { border: 1px solid #d9d9e3; }` in the dark block, so the
  one value that is a quiet rule in light was a near-white grid on a near-black page: 1.34:1 against
  rgb(249,250,250) and 13.17:1 against rgb(19,20,20), while the code block's own edge two paragraphs
  below it read 1.87:1. The dark grid is now `#3d444d`, the code block's value, so both boxes are
  ruled at one weight. The header wash already followed the scheme and needed nothing.
- The same bookmarklet's corner badge keeps an edge of its own on the dark canvas. The fixed block
  in the top left corner is `background: #000` behind a `2px solid black` border with the 80px
  bottom-right radius that is the shape of the badge, so the border is its whole outline - and at
  1.14:1 against rgb(19,20,20) the outline and the corner were both gone, though the white label on
  it still read at 21:1. The dark border is `#6e7681`, 4.02:1 there, past the 3:1 WCAG 1.4.11 asks
  of a shape a reader has to make out; the `#000` surface is kept, since the label is read against
  it.
- The `<code>` and the `<kbd>` in `index.html`'s Installing one paragraphs are drawn as marks
  rather than as prose. The page opens with `* { font-family: sans-serif, system-ui, helvetica; }`
  and carried no rule for either, so the `javascript:` address and the `Ctrl` and `A` keys computed
  to the body's own face at the body's own size with no surface, no border and no padding: legible
  at 21:1, and marked as nothing. Both now carry the monospace stack `install.html` names for its
  file names and the wash the saved pages paint inline code with, and the `<kbd>` carries a border
  the `<code>` does not - a key is drawn as a key, and a box around an address reads as a box.

### Changed

- `test/install.test.js` gains the two readings the broken names got past. Nothing there counted
  the lines a name is painted on, so every name broke mid-word at every width while the table fitted
  its box and the page scrolled neither way. A range over a name's own text returns one client rect
  a line, which is the only thing on the page that says so: the first reading is every name whole at
  1280px, and the second is the bound read back, at 1030px and at 1031px, where a name has to break
  below it and be whole with nothing out of view above it. That second figure is about this list's
  longest name and the four columns beside it, so a longer name added later moves it and the failure
  names the width to raise the media query to. A third shows the bound is needed where it is turned
  on and not merely applied there, read off a copy of the page with `overflow-wrap` put back to
  `normal`: a broken name at the bound says the rule is on, never that it has a reason, and with the
  bound moved to 1280px the reading above it passes unchanged. A fourth holds the two grey pills
  apart by something other than the words, and that something not their colour.
- `test/paste-ready.test.js` reads the table's grid and the badge's border on the page the bookmark
  opens, in each scheme, beside the three readings of 11.26.2026. The grid is held under 3:1 against
  the canvas, so it reads as a rule rather than a highlight, and within half a point of the code
  block's edge, so the two boxes are ruled at one weight; the badge's border is held at or above
  3:1, with its surface still the dark one the label is read against. Both are also asserted to
  differ between the schemes, which is the defect rather than its symptom - one colour on two
  surfaces is what each of them was. Run against the file as it stood, the grid reading fails at
  13.17:1 and the badge reading at 1.14:1, both in dark, and everything else passes.
- `test/gallery.test.js` gains the fifth reading of the corner badge, and the first of the block
  rather than of the label on it: the border's colour out of the CSSOM against the canvas beside it
  out of a pixel, on all five examples in both schemes. The five committed pages are painted alike
  in whichever scheme is asked for, so it is one surface read twice there until they are brought in
  step with the bookmarklet; the live per-scheme reading is the one in `test/paste-ready.test.js`.
  A second reading is of `index.html`'s own marks, against the prose around them.
- `docs/testing.md` carries all of it: what the break costs and where it is bounded, the bound read
  back, the two greys told apart, the grid and the badge in the paste-ready readings, and the badge
  and the marks in the gallery ones.

## [11.26.2026]

### Added

- An install page on the deployed site, `install.html`, with a link to drag onto the bookmarks bar
  for each of the 54 bookmarklets, beside its one-line description, its status, and links to its
  README entry, its gist and its raw file. A README cannot carry such a link - GitHub strips a
  `javascript:` address out of rendered markdown - so the only place this can live is a page on the
  site. Each link holds the join `test-bm.js` checks, every line of the file with nothing between
  them, percent-encoded whole so a per cent sign survives: what installs from the page is the code
  a verdict was given on, and a file whose join does not parse is given no link. A deprecated
  bookmarklet is listed with its status and no link, since it is kept as a record rather than
  offered to install. The page is written by `make-install-page.js`, which takes everything but the
  code out of `README.md` - and takes the HTML comments out of an entry before it reads one, since
  an entry with no short keeps the line for one commented out and the first reading put
  `https://www.youtube.com/shorts/<id>` on the page as a link. `npm run install-page` regenerates
  it; Pages runs no build here, so the result is committed. `index.html` and the README intro link
  it. The page is 760 KB, nearly all of it encoded code, and gzips to about 136 KB, which is what
  Pages serves; nothing on it is fetched after the page itself.
- `test/install.test.js`, the fourth `node --test` file `npm test` runs, as `npm run test:install`.
  Eleven tests: the committed page is what the generator writes now, a row for every file in
  `JSFormatted/` and no row for anything else, each drag link decoding to its file's join character
  for character and parsing, a status the page recognizes on every row, a deprecated bookmarklet
  not offered to install, the three links beside each one, the headings and the table structure, the
  rows stacked and labelled under 760px with nothing scrolling the page sideways at 1280px, 761px or
  400px, no table holding anything out of view and so no box on the page being a keyboard stop, and
  one link clicked to show that a click on the page runs the bookmarklet it names. It runs in
  Chromium, as the other `node --test` files here do; the width sweep and the click were read in
  Firefox by hand on 11.26.2026 and agreed. Those last two readings are the page's own first. It
  scrolled the document 78px sideways at 400px, because a file name is one unbreakable word, the
  longest 57 characters, and a `display: table` box is sized from
  the widest thing in it whatever its width says - so the blocks were laid out inside a box the name
  had already widened. `overflow-wrap: anywhere` on the name is what lowers that minimum, since
  `break-word` leaves it where it was, and a `17ch` floor on the first cell is what stops the column
  being crushed once it can be; without the floor every table held a column out of view between
  761px and about 1030px. And each table had been given `role="region"` and a `tabindex` for columns
  it turns out never to hold at any width from 320px up, which is a stop with nothing to do on it,
  the defect `test/gallery.test.js` reads for on the saved pages. `overflow-x` stays as the safety
  net, and the reading that no box scrolls is what says the day a column overflows.
- `test/site.test.js`, the deployed site read as it is served, as `npm run test:site`. It is the
  second command an unattended run calls, beside `node test-bm.js --scheduled`, and is
  deliberately not in `npm test`, which needs no network until its last stage. The two are not
  chained: a failing bookmarklet would hide a site that is down, and each carries its own exit
  code, so `docs/testing.md` runs both from one wrapper and reads them one at a time. It asks `gh`
  what the latest Pages build is doing and waits while one is still running, opens the gallery and
  follows its own navigation - fifteen pages, bounded
  at forty - and fails on a page the site does not serve, on anything of the site's own that failed
  to load, and on a console error logged by one of the site's own scripts. A page the built commit
  never held is waiting for a build rather than missing, told apart with `git cat-file -e <built
  commit>:<path>`, and anything git cannot answer counts the page as owed. Links to other sites are
  reported and never failed on; the install page's generated rows are left out of that reading,
  since `node ._bookmarklet.js verify --online` checks every raw link at once.

### Changed

- `siteSpecific_ChatGPT_PasteReadyBookmarkResponse` gives the table box's focus ring a colour for
  each surface, `#0969da` in light and `#58a6ff` in dark, and keeps the dark rules on its code
  blocks. The reading they were questioned under had gone stale one commit earlier: the page carries
  `<meta name='color-scheme' content='light dark'>` since 11.25.2026, and with the 3% background on
  its body propagating to the canvas it is painted rgb(249,250,250) in light and rgb(19,20,20) in
  dark, with the headings, the body text, the table cells and the inline code taking their colour
  from the scheme. So the page does darken, the dark rules are its own, and one ring colour was
  being read on two surfaces: `#0969da` is 4.97:1 on the light canvas and 3.55:1 on the dark,
  `#58a6ff` 2.42:1 on the light and 7.31:1 on the dark, against the 3:1 WCAG 1.4.11 asks of a focus
  indicator. The file's own comment said the page never darkened, and now says what it does.
- `test/paste-ready.test.js` reads the page the bookmark opens in both colour schemes, in three
  tests: the canvas is painted for the scheme asked for, the words on it clear 4.5:1 against the
  surface behind them, and the ring carries a colour per surface at or above 3:1. The canvas is read
  as a pixel, because a painted canvas is not a computed style, and the ring from the rules that
  apply, since the fixture's table fits its box and is no keyboard stop. Without the dark ring rule
  the third test fails and the other two pass.
- `test/gallery.test.js` says what its own scheme reading is about. It reads the five pages
  committed in `examples/`, which were saved before that meta and carry neither it nor a dark rule,
  so they cannot darken and one ring colour is right for them - which is true of them and was being
  stated of the bookmarklet's output. The test is now named for the committed examples, and its
  comments point at `test/paste-ready.test.js` for the page the bookmarklet writes.

## [11.25.2026]

### Security

- `test-bm.js` keeps a sign-in out of `test-bm.json` by the two ways one could still be written
  there, beside the unknown keys it already refused. An entry whose `url` carries a user name or a
  password, as `https://name:secret@example.com/`, is a configuration error that exits 2 and reads
  `<entry>: url carries a sign-in`. A `fill` step aimed at a password field, one with
  `type="password"` or an `autocomplete` of `current-password` or `new-password`, or a label for
  one, fails the entry before it types and reads `step <n> fills a password field`. Neither
  message repeats the value, and the harness writes nothing back to the file. `--help` says so,
  and three tests in `test/harness.test.js` check both refusals, an address with an `@` only after
  its host still being let through, and the value appearing nowhere in the output or the run's
  folder.

### Changed

- The ChatGPT entries run on the test conversation when the site is signed in, and each stays a
  skip where it is not. The conversation's address is held in an environment variable and named by
  it in `test-bm.json`. `siteSpecific_ChatGPT_BookmarkResponse` and
  `siteSpecific_ChatGPT_PasteReadyBookmarkResponse` gain a `signedInRun` on it, and
  `siteSpecific_ChatGPT_NavigateAnswers` opens it rather than the most recent conversation in the
  list, so it clicks nothing to get there. `siteSpecific_ChatGPT_PasteReadyBookmarkResponse` is now
  a check on a fixture page, `test/fixtures/pages/self-test-answer.html`, whose placeholder answer
  holds `\u` in plain text, in inline code and in a code block. It is scheduled: it copies the
  answer, opens what was copied as a bookmark is opened, and reads every sequence back as it was
  written. Without the file's first `RUNNING_FIX` item it fails with "Invalid Unicode escape
  sequence".
- The five ChatGPT bookmarklets are named `siteSpecific_ChatGPT_<WhatItDoes>.js`, so GitHub lists
  them in alphabetical order. It lists a folder with every upper-case letter ahead of any
  lower-case one, so `siteSpecific_chatGPT_` came after `siteSpecific_YouTube_`. The keys in
  `test-bm.json`, the raw link and gist link in each README entry, the raw link in `index.html`
  and the file inside each gist carry the new name. No file's content changed for it, and a raw
  link to an old name no longer opens. Entries in this file from before the change, and the items
  under `## Complete` in `TODO.md`, keep the name they were written with.

### Fixed

- `siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` adds a Bookmarklet button at the end of the
  row of buttons under each answer. A click on it copies that answer as a bookmarklet at once and
  says so. The answer's own Copy button still starts one after the two-second wait, and the
  bookmarklet now hears that click in the capture phase, before the page's own handlers can stop
  it: a click on Copy did nothing while every mark the bookmarklet reads was still on the page.
  - A watcher adds the button to answers the page draws later, and to turns it draws again on
    scroll. A second run turns the bookmarklet back on and adds any missing button, rather than a
    second click handler.
  - A clipboard that refuses the bookmarklet is now named in an alert, where it failed silently.
  - More fallback marks for the copy button, the copy buttons it leaves alone, the turn, the answer
    and the button row.
- `siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` copies an answer from ChatGPT's conversation
  as it is drawn now. None of the marks it read were on the page any more, so a click on Copy ended
  in the repair notice with nothing on the clipboard. It finds the turn by `[data-virtualized-turn]`
  and the answer by `[data-response-body]`, with the marks it read before kept as fallbacks, and
  leaves a Copy button inside an answer alone.
  - The page keeps each block's code whole in an attribute, for its own Copy code button. The code
    is read from there, since the editor draws only the lines in view, and the attribute no longer
    comes with the answer, where its quotes turned the code into broken markup on the saved page.
  - The answer is written with none of the site's attributes, buttons, icons or hidden parts. Only
    a web or mail address, a picture's words, a text direction, a list's first number and a cell's
    span are kept, so a link on the saved page opens where it did on the site. A percent sign is
    written as an entity, because a URL field reads one as an escape.
- The corner badge on the page `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` writes keeps
  the end of its label off its own rounded corner. The 11.24.2026 change left two narrow bands
  where the label just fits on one line a few pixels before the block is wide enough for it, so
  the line's tail met the `border-bottom-right-radius` and the block's own clipping took the end
  of the final `k` off: at 840 to 847 pixels of the page's layout width, and at 1191 to 1197. Both
  words still read at both bands, so this was a look rather than a break. The label now reserves
  8 pixels at its right edge, which is the least reserve that is not the binding figure at any
  width from 320 pixels up, and it leaves 6 pixels between the label and the curve at the closest
  approach. Where the line no longer fits beside the reserve it wraps, as it did before
  11.24.2026. The five saved pages under `examples/` carry their own copy of the rule and each
  has the same change.

### Added

- A `test-bm.json` entry may hold one `signedInRun`: a second run of the same bookmarklet on a
  signed-in page, beside an entry that is a check on a fixture. It is checked as an entry of its
  own, under `<name> (signed in)`: it has `auth` or `"drive": "everyday"`, with `signedIn` and a
  `url`, takes no `scheduled`, and holds no `signedInRun`. A `deprecated` or `byHand` entry takes
  none. The entry stays what it is, so a fixture keeps its schedule and `--scheduled` runs it
  alone; a run by name and `--all` run both, as two results, each counted on the summary line. A
  signed-in run that skips, for a sign-in, a wall, an unset variable or no launcher or driver,
  leaves the entry's verdict alone, and an entry with `skip` runs neither. `--list` names the run,
  and `--short` records none for it.
- An everyday entry's `url` may name an environment variable, resolved where every other entry's
  is, so an unset one is a skip naming it and one that is not an `https` address fails. The driver
  gets the address; every reason, `report.json` and `summary.txt` names the variable, and the
  driver's own reason is cleaned of it before anything is cut short. A variable's name may open
  with an underscore.
- What a page or a driver says is cleaned of more than the whole address an entry's variable
  holds: the host, the address without its scheme, and the parts of it that identify the page,
  such as an id in its path. `test/harness.test.js` checks each, ten tests in all, and
  `docs/testing.md` and `test-bm.schema.json` describe them.
- `test/gallery.test.js` holds the reading that found it, beside the two byline readings: the
  example's own layout width is stepped from 320 to 1600 pixels, a pixel at a time, on all five
  pages, and no glyph run of the label may cross the corner the block is clipped by. The corner is
  taken where the clip actually runs, which is three figures the obvious reading gets wrong: the
  padding box rather than the border box, the radius less the border width rather than the radius
  the style sheet asks for, and that radius scaled the way CSS scales one wider than the box it
  sits in. Read the obvious way instead, a label the clip was biting into came out 0.3 pixels
  clear. A pixel at a time because each band is ten widths wide, and all five pages because the
  rule is copied into each of them, so a copy left behind is what this catches - the two readings
  beside it are taken at 390 and 1280 pixels, and both bands lie between them. It fails on each
  page as it stood and passes on each as it is. `docs/testing.md` describes it.
- `test/paste-ready.test.js`, which `npm test` runs as `test:paste-ready` ahead of the bookmarklets.
  It runs the Paste Ready bookmarklet on a conversation built from the marks it reads, with placeholder
  text, clicks Copy, puts what the clipboard holds through what a URL field does to it, opens it,
  and reads the page it writes. Run on the file as it was, seven of its eight tests fail, the first
  on the repair notice. Run on a copy with only the new marks named, six fail. `docs/testing.md`
  describes it.

## [11.24.2026]

### Fixed

- The corner badge on the page `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` writes keeps
  its label inside itself at every width. The block is a share of the page wide and its label was
  a fixed 12pt, so the two parted company as the page narrowed: at a phone width the words
  `ChatGPT Bookmark` were painted outside the black shape they are written on, white on a page
  that is painted near-white, and what was left of them landed on the heading beside it - by 3x5
  pixels on the page opened on its own and by 8x17 and 18x5 in the gallery frame, which lays the
  example out in 328 pixels of a 390 pixel viewport. The label is now sized as a share of the
  page too, the block reserves the depth its rounded corner takes, and the block clips anything
  that still does not fit, so the words can no longer be painted on the page behind it. Read
  across widths from 320 to 1600 pixels the label left the badge's shape at fourteen of twenty
  three before and at none after. The five saved pages under `examples/` carry their own copy of
  the rule, written when they were saved, and each has the same change.

### Added

- `test/gallery.test.js` holds the two readings that would have caught it, over all five examples
  at both widths, on the page opened on its own and on the page as `index.html` frames it: the
  block's own text runs against the block's painted box, where nothing may end past its right or
  bottom edge, and the same runs against the `h1`'s runs, where nothing may overlap. The guard
  beside them, that the block covers none of the article's text, passes either way, because it
  skips every run inside the block as the block's own text. The two fail on the pages as they
  stood and pass on the pages as they are. `docs/testing.md` describes both.

## [11.23.2026]

### Added

- [to-explorer](https://github.com/jhauga/to-explorer) is a dev dependency, pinned at 1.1.0 as
  Playwright is pinned, so `npm install` brings it in. `docs/testing.md` names it, as
  `npx to-explorer --chrome [0-9]+ <address>`, where it tells a reader to open a page in a chosen
  Chrome profile. No test calls it.
- `docs/testing.md` lists what the repository uses, under `## Install`: each dev dependency,
  browser build and program, what uses it, and what happens without it. `gitHubTask`, which
  posts and updates the gists, is named there and in `TODO.md` as a local tool of the
  maintainer's, not part of this repository.
- `test-bm.json` can keep a bookmarklet out of every run, in one of two ways.
  `"deprecated": { "why": ... }` or `{ "see": ... }` is a bookmarklet its site or a better tool
  has overtaken: kept in `JSFormatted/` as it is, no longer tested or updated, and its entry holds
  nothing else. `"byHand": "<reason>"` is one whose page is unsafe to automate: still maintained,
  by a person, with its entry's page and steps kept as the record of how a person checks it. No
  command runs either one, whether by a name, `--all`, `--scheduled`, `--short` or the everyday
  driver: the file is not checked, no browser starts for it, and neither the sign-in launcher nor
  the everyday driver is loaded for it. Each is reported under its own verdict, `deprecated` or
  `by-hand`, with its reason, counted in `report.json`, on the tally and on `--list`'s last line,
  and never fails a run. The schema takes both keys, and each way of writing one wrong is a
  configuration error. No entry uses either yet.
- `test/harness.test.js` holds four tests for them: neither kind is run by `--all`, a name,
  `--short` or `--scheduled`, against a launcher and a driver that are not there and a Playwright
  with no browser to start; `--list` names and counts them; and twelve ways of writing one wrong
  each give their own configuration error. `docs/testing.md` describes both keys beside `skip`,
  with placeholder entries.
- The gallery says what it is showing. Above the frame, `index.html` now names
  `ChatGPT - Paste Ready Bookmark Response` as the bookmarklet that saved every example as a
  bookmark, says that the frame shows what a reader sees on opening one of those bookmarks, and
  links the raw file to paste, the gist, the short and the repository README. Under it is a
  how-to-install: the three keystrokes, and `support/Demo-ReadyToUse.gif` showing them. The
  animation is 11 MB, which is a page nobody on a phone asked to download, so it sits behind a
  disclosure and carries `loading="lazy"`: it is fetched when a reader opens it and not before.
- The gallery lists the eight practice pages, each with the bookmarklets to try on it, and links
  their index. They are the same pages the harness runs against, so a page a reader can try is a
  page a test has already checked.
- Each example has an address of its own. Choosing one sets `#<example file name>`, opening the
  page on that address shows that example, and the link can be shared or bookmarked. A reader's
  own choice pushes one history entry, so Back returns to the example chosen before it; an
  automatic advance replaces the entry it is already on, so the slide show still adds none.
- A reader can stop the slide show. A pause and play button sits above the gallery, and any click,
  any key press and any focus elsewhere on the page stops the show as well, because each of them is
  a reader doing something the show would interrupt. A reader whose system asks for
  `prefers-reduced-motion: reduce` gets the show paused from the start, with the page saying why,
  and the button still starts it: content that moves on its own needs a way to pause it
  (WCAG 2.2.2), and paused by default is not the same as taken away.
- `test/gallery.test.js` holds seventeen more readings, which are what the work above is guarded by:
  the markup a validator and a phone need, the navigation against the frame at 1280, 1024 and 390
  pixels, Tab order through the five links with a ring on each, the frame's height against the page
  inside it, the page saying what the examples are, the practice list, `aria-current` in place of
  `data-active`, the address bar and Back through it, the pause control pressed, reduced motion, the
  install animation fetched only once a reader opens its disclosure, and that the page's own script
  raises nothing over a run that opens it, resizes it three times, walks it with Tab and clicks
  through it. The suite is 32 tests, all green. `docs/testing.md` describes each reading.

### Changed

- Two bookmarklets are deprecated and three are tested by hand. Each README entry says so on a
  line of its own above its `USE` line, the contents list carries the same word, and each
  `test-bm.json` entry holds the key, so no run reaches any of them.
  - `siteSpecific_OctoPrint_ChangeGraphImage` is deprecated: the
    [OctoPrint-CustomBackground](https://github.com/jneilliii/OctoPrint-CustomBackground) plugin
    does its job from OctoPrint itself. `docs/testing.md`'s worked example of a signed-in page on
    the reader's own network is now a placeholder entry of the same shape.
  - `siteSpecific_chatGPT_ResizePrompt` is deprecated: the site now has an expand control for the
    prompt box itself.
  - `siteSpecific_Gmail_ResizeSideBar`, `siteSpecific_Gmail_StyleSponsoredEmail` and
    `siteSpecific_gmail_ExpandLabelFolderMouseMoveEmail` are tested by hand: they work on a
    signed-in mailbox, so a person tests and updates them. Their entries keep their pages and
    steps as the record of how; Style Sponsored Email's skip is gone, as a by-hand entry takes
    none.
  - `TODO.md` closes the OctoPrint image check and the Style Sponsored Email check, takes the two
    deprecated bookmarklets out of the shorts and demo work, and leaves the Gmail shorts to the
    maintainer's own recordings.
- `index.html` is laid out with a grid, so the navigation and the frame can never be laid over each
  other. It was an absolutely positioned 15% navigation beside a floated 80% frame, which at 390
  pixels painted the frame over the right 29px of every 49px-wide navigation link and took any
  press aimed there. Below 760 pixels the navigation now stacks above the frame.
- The frame is sized from a `load` event and a `ResizeObserver` on the example's own root box, in
  place of an interval that ran every 100 ms and was cleared after 300 whether or not the example
  had arrived. The example's root box is content height and does not grow with the frame it sits
  in, which is what makes observing it safe: `documentElement.scrollHeight` does grow with the
  frame, so sizing from that and observing the result is a loop - 578px of content in a 1400px
  frame reports 1400. The height set includes the frame's own two pixels of border, since the frame
  is a border box and those two pixels otherwise come out of the viewport the example gets.
- The open example is marked with `aria-current="page"`, which a screen reader announces, in place
  of the `data-active` attribute that nothing but the style sheet ever read. Every link, and the
  pause button and the frame, draw a `:focus-visible` ring at 3:1 against both surfaces it can land
  on.
- The hover that the slide show read as a click is gone, with the inline handlers it lived in. A
  hover now does nothing, and the show is stopped by the things a reader actually does.

### Fixed

- `siteSpecific_chatGPT_NavigateAnswers.js` shows the reply. The rewrite below marked each turn's
  screen-reader heading, a one-pixel `h4` before the question, as its answer, so the page showed no
  answer at all; and it read only the turns the page had drawn and hid them with inline styles,
  which a turn the page draws again loses. It now reads the page's own marks for each turn, its
  question and its answer, with the structure reading kept as the fallback. It shows one answer
  through a stylesheet of its own keyed on those marks, so a turn drawn again is hidden or shown
  as before, and it never hides a turn's own element, which the page watches. It scrolls to reach
  the turns the page has not drawn yet, wraps at either end, holds the answer in view while the
  page settles, and follows a turn the page draws again under a new key by where it sits. The
  key it moves by no longer scrolls the conversation underneath. Its entry asserts that each
  answer is a reply, that no heading is marked, and that every other turn's reply stays hidden
  after a move each way; the waits after a key are three seconds, since a move now scrolls and
  waits for the page to draw. It passes in the maintainer's everyday browser.
- `siteSpecific_chatGPT_NavigateAnswers.js` works on ChatGPT's conversation as it is now. The page
  no longer has an `article` for each turn or an element with the id `main`, which is what the
  bookmarklet read, so it found nothing to show. It now finds each question by the block that keeps
  its line breaks, and its answer where the question's part of the conversation and the answer's
  part divide, whether the two share one element or sit side by side, and it reads the conversation
  again on every key press, so an answer that arrives later is included. One answer shows at a
  time, with its question hidden, as before; `PageDown`, `PageUp`, the toggle button and the
  instructions are unchanged. The button is styled through the CSSOM and sits at the top of the
  conversation, and a second run reuses the first run's button and key listener rather than adding
  another of each. Its entry opens the most recent conversation in the everyday browser and passes.
- `siteSpecific_chatGPT_ResizePrompt.js` works on the prompt box as it is now. The box has no id
  and sits more than ten levels inside the prompt form, so the fixed chain of parents and child
  positions the bookmarklet walked no longer reached it. It now finds the editable element in the
  prompt form, takes the nearest element around it that scrolls, and makes that box resizable from
  its corner, growing to 600px; a second run puts the box back exactly as it was. The flipped
  layout that put the drag handle on top is gone, because it also turned the scroll direction
  around, and so is the width resizing, because the prompt's width now follows its column. Checked
  in the everyday browser by setting the box to 400px: the box and the whole prompt grow with it and
  stay on screen. Its entry runs it on the chat page and passes.
- `index.html` carries the parts it was missing: `lang="en"`, a `width=device-width` viewport, a
  description, the repository's own `favicon.png`, and a `title` on the frame. The obsolete
  `frameborder` attribute is gone, which was also written with no space in front of it, so the
  parser read `src="..."frameborder="0"` as one attribute; the frame's border is CSS. The `<title>`
  and the `<h1>` read the same, "Bookmarklet Examples", where they read "Bookmarklet Examples" and
  "Bookmarklets Examples".

## [11.22.2026]

### Fixed

- The focus ring on the saved pages' table box is coloured for the surface it is actually drawn
  on. `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` carried a
  `@media (prefers-color-scheme: dark)` branch that recoloured the ring to `#58a6ff`, the blue
  meant for a dark page - but the page it writes never darkens: `body` carries
  `background: rgb(47 79 79 / 3%)`, which propagates to the canvas, so the pixels behind the box
  measure the same near-white in both schemes to within a point per channel. Read as painted
  pixels, the dark branch gave `rgb(88,166,255)` over `rgb(249,250,250)` at 2.42:1, under the 3:1
  WCAG 1.4.11 asks of a focus indicator, where the light reading gave `rgb(9,105,218)` at 4.97:1.
  The dark branch made the ring harder to see rather than easier, so it is gone and `#0969da`
  serves both schemes. A dark override belongs back only once the page itself darkens, so that the
  two move together, and the comment above the style says so.
- The same branch is out of the two `examples/` pages that carry the style,
  `chatGPT_Bookmark_Schedule.html` and `chatGPT_Bookmark_SocialMediaMarketing.html`. They hold
  their own copy of what the bookmarklet writes, so the repaired bookmarklet alone would have left
  the deployed site as it was. The other three hold no table and carry no box.
- `test:harness` no longer goes red on a loaded machine for the one test that records real video.
  "a short never holds still for two seconds" failed once and passed on an immediate re-run with
  nothing changed between them, reporting one still of 8.5 seconds where the fixture draws a second
  block five seconds in: Chromium's screencast hands over frames only as fast as it is let, and the
  page's own timer can be starved past the end of the clip, so the second block never reached the
  recording. The reading now **records the run once more before it fails**, unchanged, and only a
  second disagreement is a failure; the failure names both attempts, with the second one's own
  stack, so a reading that failed twice is told from one that failed once and passed. Nothing it
  asserts was loosened.
- The gallery's keyboard readings press a key until the box has come to rest rather than a fixed
  number of times. Chromium carries 40px a press and animates it, and a press sent while the last
  one is still animating is coalesced rather than queued: the same twenty five presses carried the
  whole 474px on one run and 160px on the next, and a single `ArrowLeft` after them moved nothing
  at all, with nothing changed between the runs. Found while adding the ring reading below, and the
  same defect as the one above read from the other side.

### Added

- Three tests in `test/gallery.test.js`, its tenth, eleventh and twelfth, which read the focus ring
  **as painted rather than as declared**: a clip of the box is shot focused and shot again with
  focus taken off it at the same scroll position, and the two are differenced inside a page of its
  own, where a canvas is the PNG decoder, so no image library joins the manifest. Only focus
  changed, so every changed pixel is the ring and what the second shot holds under those pixels is
  the page behind it, and the contrast between them has to reach 3:1. Both of the ring readings run
  on every example and width whose box is a stop, once in each colour scheme. The tenth opens the
  example on its own, with the scheme emulated on the one page, so a width costs one browser
  context however many schemes are read in it; the eleventh reads the same ring inside
  `index.html`'s frame, which is how the deployed site shows it, and splits its reading by side,
  because the frame edge is the one thing that could take a side of the ring away and a mean colour
  over the whole clip reads the same whether four sides were painted or three. Put the dark branch
  back and both fail with the measurement that found this: the ring is rgb(88,166,255) over
  rgb(249,250,250), 2.42:1. The twelfth asserts the page is painted alike in both schemes, which is
  why one `outline-color` serves both, and names itself as the reading to change if the saved page
  is ever given a real dark mode.

### Changed

- `docs/testing.md` says what each of those readings proves, and that each of the two timing-bound
  readings takes its answer from where the page comes to rest rather than from a count of presses
  or a single recording.

## [11.21.2026]

### Fixed

- The scrolling box each saved page puts a table in is a keyboard stop while it has something
  left to scroll. `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` began wrapping every
  table in `div.tableScrollPasteReady` on 11.20.2026, which stopped the article dragging
  sideways, but the box carried no `tabindex` and no `role`: Tab never landed on it, so the
  columns it held out of view could not be reached without a pointer, and nothing told a screen
  reader the box scrolls. Measured signed out, `chatGPT_Bookmark_Schedule.html` held 474px of
  its table out of view at 390px and 29px at 1280px, and
  `chatGPT_Bookmark_SocialMediaMarketing.html` 55px at 390px. The page the bookmarklet writes
  now marks each box `role="region"` with `tabindex="0"` while `scrollWidth` is over
  `clientWidth`, drops both when the table fits, names the region from the nearest heading above
  it, and re-reads on resize - the answer `test/fixtures/pages/table.html` already settled for
  the practice pages. The box takes a `:focus-visible` outline from the page's own stylesheet,
  3px of `#0969da`, which reads 4.97:1 against the page and shows the stop where Tab reaches
  it. The `prefers-color-scheme: dark` branch changes that colour alone and the page itself
  never darkens, so the dark reading is 2.42:1 - under the 3:1 WCAG 1.4.11 asks of a focus
  indicator. That branch is queued in `TODO.md`, not fixed here.
- The two `examples/` pages that hold a table, `chatGPT_Bookmark_Schedule.html` and
  `chatGPT_Bookmark_SocialMediaMarketing.html`, carry the same marking and the same focus
  outline. They hold their own copy of the style the bookmarklet writes, so the repaired
  bookmarklet alone would have left the deployed site as it was. The other three hold no table.

### Added

- Four tests in `test/gallery.test.js`, its ninth through its twelfth: a table box on an example
  is a keyboard stop only where it scrolls, Tab lands on one that scrolls and passes one whose
  table fits, the arrow keys carry the hidden columns into view and take them back out, and a
  box that scrolls is named from the nearest heading above it. The first reads the box's
  `tabIndex` and `role` from the rendered page in the pass that already measures each example
  at 1280 and 390, and asserts what `test/pages.test.js` asserts for the fixture; the other
  three press the keys, because the markup and the behaviour can part company - a box carrying
  both attributes that the page scrolls past, or that the arrow keys do not move, reads as
  repaired and is not. They fail on the page as it stood on 11.20.2026 - on `Schedule` at both
  widths and on `SocialMediaMarketing` at 390 - and pass on the repair:
  `node --test test/gallery.test.js` reads 12 of 12.

## [11.20.2026]

### Added

- `npm run test:gallery` (`test/gallery.test.js`), a fourth stage of `npm test`. `index.html` and
  the five pages it frames from `examples/` are the whole of the deployed site, and `test:pages`
  covers `test/fixtures/pages/` only, so nothing had opened either. It leaves the gallery alone
  for thirty seconds with one ordinary anchor appended to its navigation, then opens each example
  directly at 1280 and 390 pixels wide. `docs/testing.md` describes what it checks.
- A `Try these on this page` box on `test/fixtures/pages/snippet.html`, naming the two converter
  bookmarklets the page exists for. It was the one page the practice index links without a box,
  while the index tells a reader that each page it lists says what to try on it.

### Fixed

- The gallery's slide show adds no session history entry of its own. Each tick clicked a link
  whose target is the frame, and a frame navigation is an entry, so the page grew one every three
  seconds: left alone for thirty seconds it went from 2 entries to 7, and Back rewound the slide
  show instead of leaving the page. An automatic advance now replaces the frame's own location,
  and only a reader's own click pushes an entry.
- The slide show steps the five example links rather than every anchor on the page. An anchor
  without the frame as its target navigates the top level, so a link added anywhere on the page -
  a README link, a raw file link, a gist link, a short - sent a reader off the site within one
  cycle. Nothing triggered it yet, because those five links were the only anchors there.
- The five `examples/` pages each name their own subject in their title and their heading. All
  five read `ChatGPT Bookmark` and `ChatGPT Response`, so in a tab, in history and in a bookmark
  the examples could not be told apart.
- Three of the five opened on a bare `<!DOCTYPE>`, which has no name and is not a doctype, so
  they rendered in quirks mode and their box sizing was not the one their style was written
  against. All five now open on `<!DOCTYPE HTML>` and name their language.
- A table in a saved page scrolls in a box of its own instead of dragging the article sideways.
  `chatGPT_Bookmark_Schedule.html` pushed the document to 766px in a 390px viewport on its one
  table. The box is the shape `test/fixtures/pages/table.html` already uses.
- Every saved page's outline goes h1, h2, h3 with no level skipped. The sidebar byline that says
  which bookmarklet wrote the page was an `<h3>` directly below the `<h1>`.

### Changed

- `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` writes those repairs into every page it
  saves from now on: `lang` on the written `html` element, the byline as an `h2`, and each table in
  a scrolling box of its own. The box is what keeps a wide table out of the document's width; the
  `max-width: none !important` dropped from the `table` rule beside it was the property's own
  initial value restated, with nothing in that stylesheet setting a table's `max-width` for it to
  override, so it held a table at no width at all. Its gist carries the change.
- `test/fixtures/pages/table.html` no longer names `GitHub - resize repo table columns` among the
  bookmarklets to try. That one reads `location.host` for `github.com` and returns before touching
  a table anywhere else, so a reader followed the line, saw nothing happen, and was told nothing.
- `test/pages.test.js` requires the `Try these on this page` box on every page the index lists,
  read off the index rather than from a list of its own. It used to return early on a page with no
  box and then assert only that at least one page carried one, so it was green with eight boxes or
  with one.
- The pinned markdown in `test-bm.json` for `dom_Clipboard_ConvertPageToMarkdown` now holds
  `snippet.html` with its new box. The fixture changed; the expectation is as exact as it was.

### Notes

- `index.html` and the five `examples/` pages were written back with the LF line endings the
  repository holds them in. Each arrived CRLF in the working tree while its committed blob is LF,
  so keeping the working copy's endings would have reported all 164 lines of `index.html` as
  changed for the 30 that did.
- The two open issues, #4 and #11, were read against the code again and both still stand. Neither
  is touched by what changed here: #4 is about a `\u` sequence in a copied answer, and the paste
  ready bookmarklet's encoding of one did not change.
- `npm test` is green on its first three stages - harness 121 of 121, pages 17 of 17, gallery 8 of
  8 - and `test-bm.js --all` ran 54, passed 38, skipped 15 and failed 1. The failure is
  `siteSpecific_GitHub_NavigateCommitsSequentially`, and it is not a break: GitHub answers 503 for
  that entry's one commit page and serves its own error page in place of the commit, so the
  `relative-time[datetime]` the entry requires is not there to find. The repository's own page
  answers 200 at the same moment and the five other GitHub entries pass, so nothing is queued for
  it and nothing about the entry or the bookmarklet changed. It wants running again when that page
  answers.

## [11.19.2026]

### Changed

- `test-bm.js --short` never leaves a still of two seconds in a short. Where nothing on the page
  moves for longer than a second and a half, in a wait or on the result at the end, the clip
  keeps that second and a half and cuts the rest, before the 15 second cut is chosen and in both
  GIFs of a long clip. ffmpeg's `mpdecimate` tells a still from a change, so a dot or a line
  drawn on the page counts as moving and a blinking caret does not. The report names the parts
  cut as `stills`, and the printed result shows them. Demos are not made by the harness and keep
  their own ending. `docs/testing.md` and `--help` say so.

### Fixed

- A short recorded through a sign-in launcher is the entry's own page again. A launcher's
  persistent context opens a blank page of its own before the harness opens the entry's, and
  records both; the harness took whichever video file came first by name, so the short could be
  the blank page. It now takes the file Playwright named for the entry's page, and failing that
  the largest.

### Notes

- `siteSpecific_GoogleMaps_CustomMearsureDistance` has a new short, recorded on the Grand Canyon:
  the canyon measured rim to rim at its widest, a triangle area, and a path down the river. The
  README links it in place of the first short. The bookmarklet did not change.
- A second run the same day built nothing: the queue was empty but for the standing `- No site`
  directive, so it tested what exists and planned the next batch instead. `npm test` is green on
  all three stages - harness 121 of 121, pages 16 of 16, and `test-bm.js --all` 54 run, 39
  passed, 0 failed, 15 skipped, every skip a missing sign-in or the everyday driver rather than a
  fault. Gists are 54 OK with no drift, and `verify` reports 54 entries and 0 errors. The two
  open issues, #4 and #11, were read against the code again and both still stand. No bookmarklet,
  test or document changed; `## Current` now holds the five `index.html` gallery items from
  `## Improve GitHub Pages Site`.

## [11.18.2026]

### Fixed

- Two `test-bm.js` runs that start in the same second no longer share a results folder. A run's
  folder is named for the second it started, and two runs often start inside one second, as the
  harness's own suite does, so the second run wrote into the first one's folder and a passing run
  could be read as holding the other run's `failure.md`. The folder is now claimed when it is
  made: the first run keeps `<YYYY-MM-DD_HHMMSS>`, and a later run in that second takes `-2`,
  then `-3` and so on. `docs/testing.md` and `--help` say so.
- `siteSpecific_GoogleMaps_CustomMearsureDistance` finds the map's scale label again. The label
  is now a `label` with the class `U5ELMd` rather than an element with that id, so the
  bookmarklet reported no scale bar and added nothing. It now reads the label by its class when
  no element has the id. Its entry passes in the maintainer's everyday browser, on the map at
  `-34.397, 150.644`, zoom 8: a right-click, "Measure distance" and a second point by the
  computer's own mouse, then the bookmarklet's button, its own two points, and a line whose
  distance is within ten percent of the map's own. The entry's `requires` names the label by its
  class, as the bookmarklet now reads it, and its `skip` and its item in
  `## User - Resolve Test Procedures` are gone.

### Added

- `test-bm.js` runs an entry with `"drive": "everyday"` in the maintainer's everyday browser, for
  a site that answers an automated browser with a bot check or a page only the maintainer's own
  profile shows. The harness never reaches that browser itself: it hands the entry to the driver
  module `_TEST_BM_EVERYDAY_DRIVER` names, an absolute path outside the repository, the way an
  entry with `auth` reaches its sign-in through the launcher. Without a driver the entry is a
  skip, so `npm test` and the scheduled run are unchanged. The report keeps only the driver's
  verdict, its own reason, which input each step sent and how many real runs it made, so nothing
  a page showed reaches it. An everyday entry is never scheduled, takes no auth, captures nothing,
  grants no permissions, names no network, opens a site's own https page, answers no prompt, and
  presses no key that submits. `"personal": true` keeps a page that shows what the account holds
  to selectors, counts and states, and `signedIn` names what only the signed-in page has.
- Step kinds for any entry: a `bookmarklet` step runs another bookmarklet first in the same page,
  checked and judged as the entry's own; `hover`; a click's `button`, and `withText` and `at` on a
  click or a hover; an expect on `storage`, counting the keys a bookmarklet added, matching their
  values and removing them, without a key's name or value leaving the page; and a clipboard
  expect against an element's own value, or by how the value reads. `--help` and
  `test-bm.schema.json` say so.

### Testing

- Eight entries that skipped now pass, and their items left `## User - Resolve Test Procedures`.
  No bookmarklet changed.
  - `siteSpecific_YouTube_ShortHoverTitle` runs in the harness's own browser, on a public short's
    own page, which serves the shorts overlay signed out: a hover over the title shows the
    tooltip and empties the title's `title`, and moving away takes both back.
  - Seven run in the maintainer's everyday browser, `"drive": "everyday"`. The four that met a
    bot check in the automated browser: Amazon's video player gets every big play button hidden
    by the bookmarklet's own inline style, and a second run changes nothing, with a hover that
    scrolls the video into view as the only pointer step; both Stack Overflow anchor link
    bookmarklets give every answer one link and none two, and the Copy one puts the clicked
    link's own address on the clipboard; and the Google AI answer bookmarklet's alert is
    accepted, after which the clipboard holds a bookmarklet that starts `javascript:`. The three
    on signed-in YouTube pages are checked by selectors, counts and states only, never by what
    the page holds: the history's shorts shelves are hidden; the history search hides every row
    for a placeholder word typed into its box, never submitted, and hides none once the box is
    cleared; and the subscriptions toggle adds one button at the top of the guide's section,
    turns it on and off, and adds no second button on a second run.
- `siteSpecific_YouTube_SavePageNotesToLocalStorage` passes in the harness's own browser and is
  scheduled again, on the video YouTube's IFrame Player API documentation uses. A bookmarklet
  step runs `siteSpecific_YouTube_TakeVideoNotes` first, `Sample Note: a placeholder for the
  test` goes into its notebox, and this one saves it: its alert is accepted, one new
  `localStorage` key holds the note, and the key is removed again. Its item left
  `## User - Resolve Test Procedures`.
- `siteSpecific_GoogleMaps_CustomMearsureDistance` keeps its `skip` and its item, with the reason
  brought up to date. The map does show its scale bar, in the maintainer's everyday browser and
  in an automated one, but the scale label is now a `label` with the class `U5ELMd` rather than
  the element with that id the bookmarklet reads, so the bookmarklet reports no scale bar. The
  page does run its inline script. The entry already holds the whole everyday run for when the
  bookmarklet reads the class: the map at `-34.397, 150.644`, zoom 8, the right-click,
  "Measure distance" and a second point by the computer's own mouse, the bookmarklet's own two
  points, and its distance checked against the map's.
- `siteSpecific_chatGPT_SearchChatHistory` passes in the maintainer's everyday browser, on a page
  that shows what the account holds, checked by selectors, counts and states only: its search
  bar, box and clear button are added once, a placeholder word typed into its box, never
  submitted, hides every chat link, and clearing the box hides none. Its item left
  `## User - Resolve Test Procedures`.
- Five more ChatGPT and Gmail entries now name the everyday browser, and keep a `skip` and their
  items with the reason brought up to date. The chat page no longer has the `#main` and
  `#prompt-textarea` that `siteSpecific_chatGPT_NavigateAnswers` and
  `siteSpecific_chatGPT_ResizePrompt` read. `siteSpecific_Gmail_ResizeSideBar` held every check,
  but the everyday route could not close its mail tab afterwards, so the two other mail
  bookmarklets were not run after it. `siteSpecific_chatGPT_PasteReadyBookmarkResponse` keeps its
  signed-in entry: its result is on the clipboard, which a run on such a page never reads, and
  its check needs a prompt, which no run sends. No bookmarklet changed.
- The three Gmail entries keep their `skip` and their items, with the reason brought up to date.
  A second run of `siteSpecific_Gmail_ResizeSideBar` in the everyday browser stopped before any
  step: the mail tab it opened never reached the everyday route, which finds its tab by a mark at
  the end of the page's address, the part the mail page uses for its own views. Nothing was done
  in that tab, and the two other mail bookmarklets were not run after it. No bookmarklet changed.
- Two Gmail entries now pass in the maintainer's everyday browser, checked by selectors, counts
  and states only, and their `skip` and their items are gone. The everyday route held each mail
  tab it opened and closed it through the page. `siteSpecific_Gmail_ResizeSideBar` adds its
  resize handle to the label sidebar, the handle takes its hover colour under a hover, and a
  second run adds no second handle. `siteSpecific_gmail_ExpandLabelFolderMouseMoveEmail` turns on
  with its notice, and a second run turns it off without adding a second notice.
  `siteSpecific_Gmail_StyleSponsoredEmail` keeps its `skip` and its item: no row was marked
  within ten seconds of its run, and the run reads no mail, so whether the inbox showed a
  sponsored row then is not known. The OctoPrint item records that the test image's address still
  answers 404. No bookmarklet changed.
- `siteSpecific_chatGPT_NavigateAnswers` and `siteSpecific_chatGPT_ResizePrompt` keep their
  `skip` and their items, with the reason brought up to date from probes in the maintainer's
  everyday browser that counted candidate selectors only, read no text and typed nothing. A
  conversation's page has a `main` element without the id `main`, and its turns carry no
  `article` or other turn marker, only class names that counts could not tie to one element per
  turn. The prompt box is an editable element with no id, deep inside the prompt form, whose
  first two children, which `ResizePrompt` reads by position, are a hidden element and an empty
  one. Neither bookmarklet changed: a fix for either needs markup that selector counts alone do
  not pin down.
- Sixteen tests in `test/harness.test.js`, which now runs 120, for the everyday contract and the
  new step kinds, on a stub driver that opens nothing. Every run there clears
  `_TEST_BM_EVERYDAY_DRIVER`, as it does `TEST_BM_AUTH_LAUNCHER`.
- One test in `test/harness.test.js` for the results folder. Two runs start at once, one failing
  and one passing, with every second they could start in already holding a folder. Each writes a
  numbered folder of its own, holding only its own report; the passing run's holds no
  `failure.md`; and the folders that were there first are left as they were.

### Notes

- The ten bookmarklets whose entries skip moved to `## User - Resolve Test Procedures`, one item
  each, and no bookmarklet or entry changed. Four meet a bot check in the automated browser
  (Amazon, both Stack Overflow anchor link bookmarklets and the Google AI answer bookmarklet),
  four need a signed-in YouTube page (the history, the history search, the subscriptions toggle
  and the shorts hover title), one saves notes from a notebox another bookmarklet adds, and the
  Google Maps one measures against a scale bar the automated browser is not shown. Each item
  names the maintainer's everyday browser, opened by
  [to-explorer](https://github.com/jhauga/to-explorer), as the first way to resolve it, and each
  entry keeps its `skip` until it passes.

## [11.16.2026]

### Fixed

- `siteSpecific_YouTube_ShowShortReleaseDate.js` shows the release date on a first visit to
  YouTube (#14). Its first run alerted that it was not initialized and reloaded the page, so a
  first visit drew nothing until the bookmarklet was run again. A first visit does serve the
  short's description, a moment after the page, so the bookmarklet now waits for the description
  and the action bar, checking every half second for up to ten seconds, and leaves the short
  alone if they never come rather than throwing on a description that is not there. In a narrow
  window, where the action bar sits on the video, the date was drawn under the bar's first
  button; it is now lifted above the bar. A second run reuses the one interval that follows the
  shorts scrolled to rather than starting another, and turning the instructions alert off no
  longer turns the rest of the bookmarklet off with it. The README entry's notes say so, and it
  links the bookmarklet's first short.

### Added

- `test-bm.js --short` records every entry it reaches as the bookmarklet's own recording. The
  viewport is 648x648, so the page itself lays out square rather than a wide page being squeezed
  into the frame afterwards, and the clip is cut from a little before the bookmarklet ran through
  to its result being on screen, written as a 10 fps GIF of under ten seconds. It goes to the
  folder `TEST_BM_SHORTS_DIR` names, `test-results/shorts/` without one, as `<name>.gif`. A
  recording already there is kept and the entry is not recorded again for it, because the hand
  recordings come first. Only an entry that passed gets one: a recording of a bookmarklet that
  did not work is not the bookmarklet's recording, and the note on the result says so when that
  is why there is none. ffmpeg on the `PATH` writes the GIF, with the same palette filter the
  video work here already uses, so a recording made this way matches one made by hand; a machine
  without ffmpeg leaves every short owed rather than failing the run. A GIF ffmpeg did not write
  is taken away again, and the note carries ffmpeg's own reason: ffmpeg opens the output before it
  encodes, and a clip starting past the end of the recording writes no bytes at all without
  exiting on it, so an attempt left where it fell would be read by every run after it as the
  recording that is already there and the short would be owed for good.
- An entry with `auth` records its short through the sign-in launcher, which is handed
  `recordVideo` with the same `{ dir, size }` a context takes. A launcher is free to ignore it,
  and then it records nothing and the short is left to be made by hand. The recording stays on
  the machine until it has been reviewed, and nothing about the page goes into the report with
  it: the entry still captures nothing at all, and the timeline the clip is cut by stays in
  memory. Picking the file up needed a second route as well, because `video.saveAs` asks the
  browser for it and a launcher's persistent context closes its browser with itself, so the
  folder it recorded into is read when the ask comes back closed.
- A run that failed writes `failure.md` beside `report.json`, holding what an agent needs to act
  on each failure without running anything again. For a missing `requires` selector that is the
  selector, the lines of the formatted file that use it, and an ARIA snapshot and trimmed markup
  of the longest part of the selector still on the page, which is where the missing thing was
  expected. For a bookmarklet that threw it is the message and the lines of the formatted file
  its stack came from, innermost first, read back through the one line the browser ran. A file
  holding a percent escape says that instead, because the URL field changed the code before it
  ran and the columns no longer name lines. A run of a single bookmarklet writes the file too,
  since a run of one is how an agent checks the fix it has just made.
- An entry with `auth` gives that report the selector or the message and the bookmarklet's own
  lines, and nothing else: no ARIA snapshot, no markup, no frames from the page, no screenshot.
  Everything left out is the signed-in page's content, which is the one thing this harness never
  writes down.
- `AGENTS.md` carries the triage procedure for a failing test: read `failure.md`, open the page
  with whatever browser tool the assistant has and a browser signed in to nothing, find what
  replaced what is missing, make the smallest edit to the bookmarklet, and run
  `node test-bm.js <name>` for the verdict. It restates the authoring conventions, which until
  now were only in a file the ignore rules hide, and states the hard limits: never sign in, never
  run `--sign-in`, never attach a browser tool to a browser that is signed in to anything, never
  submit a form or send a message, and never loosen a `test-bm.json` expectation to make a test
  pass. Codex and GitHub Copilot's coding agent read `AGENTS.md` directly, and the new
  `CLAUDE.md`, whose only content is `@AGENTS.md`, points Claude Code at the same file.
- A `run` step can set variables first: `{ "run": { "set": { "img": "pic.png" } } }` runs the
  bookmarklet with the one `var img = "..."` its file declares holding the entry's value instead,
  which is the edit a reader makes to a bookmarklet that asks to be changed before it is saved.
  The value goes in as a string literal, written with `JSON.stringify`, so a quote or a backslash
  in it stays inside the string, and the file so changed is checked again the way the file itself
  is: both joins, the URL field's decoding, and nothing that could pass for malicious. A name the
  file does not declare exactly once as `var <name> = "<string>"`, a value that is not a string,
  `set` anywhere but inside `run`, or a value that fails that check is a configuration error
  before any browser starts. The report notes each variable set and its value, and a line an
  error is read back to is a line of the file with the value in, however much longer the value
  made its line. `{ "run": true }` still runs the file as it is, nothing is ever written back to
  the file, and `test-bm.schema.json` takes either form.
- `TODO.md` has a `## User - Resolve Test Procedures` section, after `## Test Configurations`, for
  tests the automated runs could not finish. Each item opens with `**User todo**:`, so no run
  works it, says in general terms what was not tested and why, and proposes one to three ways an
  automated procedure could resolve it without handling a password.
- A `viewport` step sizes the page for the steps after it:
  `{ "viewport": { "width": 1024, "height": 720 } }` lays the page out at 1024x720 from there on,
  until another viewport step, and the entry's own size, 1280x720 or 648x648 for a short, comes
  back when the entry ends, which the timeline records. It is how `clear`, the one expectation
  that reads geometry, is asked at a width a reader's window has and the default does not. Width
  and height are whole pixels from 100 to 4000, and anything else is a configuration error before
  any browser starts. `test-bm.schema.json` takes the step.
- `test-bm.js --browser firefox` runs the same checks in Firefox, the second most likely place a
  reader pastes a bookmarklet. Chromium stays the default, and the only engine `--scheduled`
  uses unless an entry asks for more with `"browsers": ["chromium", "firefox"]`; `--browser`
  names one engine for every entry, whatever an entry asks for. Firefox keeps the `sourceURL` tag,
  so the bookmarklet's errors are told apart from the page's and read back to their line as in
  Chromium. It does not say which code started a request, so there every request to another host
  after the bookmarklet first ran is judged as the bookmarklet's, which judges more than Chromium
  does and never less; an entry that counts requests is a skip in Firefox for the same reason, and
  so is an entry with `auth`, whose launcher gives a Chromium browser and is never loaded for a
  Firefox run. Firefox has no `clipboard-read` or `clipboard-write` permission, its clipboard
  being open to the page already, so those two are left out with a note and the rest are granted.
  A short is recorded in Chromium only, so `--short` takes no other engine. Firefox is a local
  install step, `npx playwright install firefox`, which the scheduled set never runs, and a run
  that needs it where it is missing stops with exit 2 naming that step.
- `docs/testing.md`, how to install, run, configure and schedule `test-bm.js`. It covers the
  install (`npm install`, then `npx playwright install chromium`, with Firefox and ffmpeg as the
  two optional steps), running one bookmarklet, all of them and the scheduled set, every flag,
  the exit codes, and where `report.json`, `summary.txt`, `failure.md`, captures and shorts are
  written. Its configuration reference gives every entry property, step and expectation with an
  example, what the default safe run does and does not prove, fixture pages, a url held in an
  environment variable, and `auth`, `signedIn` and `TEST_BM_AUTH_LAUNCHER` by contract alone:
  what a launcher's `launch`, `signIn` and `signInState` take and return, that an entry with no
  sign-in is a skip, and that no sign-in or session is ever in the repository. A scheduling
  section gives a Windows Task Scheduler command and a cron line for `--scheduled`, with a
  wrapper for each that sends a notification keyed on the exit code. It then says what each of
  the three stages `npm test` runs proves, including that `test/pages.test.js` is what keeps the
  practice pages fit to show a reader, and ends with a section pointing at `AGENTS.md` for
  Claude Code, Codex and GitHub Copilot. Every example uses placeholder names and `example.com`
  or `example.org`.
- `docs/testing.md` says how an assistant gets a browser, and the README links the file. Its
  new last section registers the Playwright MCP server (`@playwright/mcp`) with `--isolated`, so
  the browser an assistant opens keeps its profile in memory and starts signed in to nothing. It
  rules out the two modes that attach the server to a browser already running, and links Claude
  Code's, VS Code's and Codex's own documentation for where each registers MCP servers rather
  than restating a path that changes between releases. The configuration reference gains a
  signed-in page on the reader's own network, with the OctoPrint entry as its example: the
  address comes from `OCTOPRINT_URL`, the sign-in from `auth`, and no printer needs to be
  connected. The AI-assisted section now says which GitHub Copilot surfaces read `AGENTS.md`
  directly (its cloud agent, formerly its coding agent, Copilot CLI and Copilot Chat in VS
  Code), with each tool's documentation linked. The README's intro ends with a Testing
  paragraph linking `docs/testing.md`.

### Changed

- `test-bm.js --short` records up to thirty seconds rather than under ten, because a short may now
  run that long. A clip over fifteen seconds is written twice: `<name>_Full.gif`, the whole clip,
  and `<name>.gif`, its 15 second cut, which is the short posted with its GIF, since a GIF runs
  fifteen seconds at most where it is posted. The cut keeps only the moments that show the
  bookmarklet's use: each time it runs, and each `click`, `fill`, `press` or `select` step a
  reader would make. Each moment keeps the clip's lead before it and an even share of fifteen
  seconds after it, never less than two, and the clip's end keeps the same share before it,
  because that is the result on screen. Parts that overlap are joined, and the waits, checks and
  set-up steps between them are dropped; a cut still over fifteen seconds is left for the render
  to time-stretch. The result's `short` names both files and their lengths, the parts the cut
  keeps as `keep`, in seconds of the whole clip, and what each was kept for as `moments`, except
  for an entry with `auth`, whose steps stay in memory as its timeline does. A cut that could not
  be written takes the whole clip away with it, so the next run records both. A clip of fifteen
  seconds or less is one GIF, as before.
- `TODO.md` `## Short Videos` describes a short as its essential use in up to thirty seconds, with
  a 15 second cut when it runs longer, and points to the maintainer's local notes for how a short
  is made and posted.
- `OctoPrint - Change Graph Image` carries its demo in a video block, in place of the
  `<!-- PASTE VIDEO HERE -->` comment below its gist paragraph, rather than in a paragraph of its
  own above it. The link is the one that was already there. Its short line sits commented out
  until the short exists, which is how the entry waits for one.
- An entry's timeline ends with `the result is on screen`, the moment its steps are done and the
  page has settled. It is what a short's clip is cut to, and it is also the offset a capture was
  missing: the timeline said where every step started and nothing said where the entry's work
  ended.
- The `siteSpecific_OctoPrint_ChangeGraphImage` entry signs in through `"auth": "octoprint"`,
  with `"signedIn": "#tabs"`, the tab bar of OctoPrint's main page. OctoPrint with access control
  on sends a signed-out browser to its separate `/login/` page, which has no `#tabs`, so the
  selector tells the two apart without leaning on `#temperature-graph`, which stays the entry's
  `requires`. Run against a live OctoPrint at the address `OCTOPRINT_URL` names, the published
  path passes: the graph's image is removed and the `expect` on its style holds as it was. The
  entry stays `scheduled: false`, and no printer needs to be connected.
- The same entry runs the optional path as well: a second `run` sets `img` to
  `test-bm-graph.png`, and an `expect` finds `/static/webassets/img/test-bm-graph.png` in the
  graph's style. That proves the address the bookmarklet writes, and not that the image is on the
  host, where no file has been placed and its address answers 404. Whether a placed file is
  served and shown is the first item under `## User - Resolve Test Procedures`.
- The README's `OctoPrint - Change Graph Image` entry says it was tested on OctoPrint 1.11.5 via
  OctoPi OS, what each path showed, that no printer needs to be connected, and how to open the
  page, in place of saying it had not been tested on OctoPi OS.
- The `siteSpecific_GitHub_ShowFileSize` entry asserts `clear` at 1024 as well as at the default,
  on the folder page with the API refusing, which is the state and the width the heading
  collision of 11.15.2026 lived at. The bookmarklet passes it. The copy from before that day's
  fix fails the same check, its heading painting 49px of text past its own box over GitHub's
  `Last commit message`, so the check is one that would have caught it.
- Each result in `report.json` names the engine it ran in, `browser` is the engine the run was
  asked for, and `browsers` lists every engine an entry ran in. `summary.txt`, the printed lines
  and `failure.md` mark a result from an engine other than Chromium with the engine's name.
- The README's `YouTube - Show Short Release Date` entry links a new short. The first one was
  recorded on a page that showed another bookmarklet's short, so its frames named that
  bookmarklet and only the date belonged to this one. Every short now matches the bookmarklet it
  is named for: the new one is recorded on the same page dressed with placeholders, its title,
  channel and playing video included, so nothing in it names another bookmarklet, and the date is
  on screen for most of the clip. Its GIF is posted with the new short as its source.

### Testing

- Two tests in the `--short` section of `test/harness.test.js`, which now runs 103. An entry
  that runs past thirty seconds stops at thirty; its whole clip and its cut are both GIFs; the cut
  keeps the run, the click and the end and drops both waits; and ffmpeg's own count of each GIF's
  frames agrees with the length the report gives it. A signed-in entry's cut is reported as
  seconds only, with no moments. The test that checked a short under ten seconds checks thirty at
  most, and that a clip of fifteen seconds or less is one GIF and no cut.

- Twelve tests in two new sections of `test/harness.test.js`, which now runs 101. Four cover the
  `viewport` step, through a bookmarklet that writes the size of the window it ran in onto the
  page: a step holds for every step after it until another one changes it; the entry's own size
  comes back when it ends, and the next entry meets the default; a column sized by the window
  passes `clear` at 1280 and fails it after a step to 1024; and a size that is not a width and a
  height of whole pixels is refused. Eight cover the engines: `--browser` takes only `chromium`
  or `firefox`, and neither `--sign-in` nor `--short` takes another engine; `browsers` takes
  known engines once each, and only `chromium` for an entry with `auth`; an engine Playwright
  has no build of stops the run before any entry, naming the install step; and, where Firefox is
  installed, a run in Firefox passes, reads a throw back to its line and says so in every report,
  an entry asking for both engines runs in both while the rest run in Chromium alone, a request
  to a host the entry does not name fails while a named one passes and a count of requests is a
  skip, an entry with `auth` is a skip that never loads the launcher, and the clipboard works
  with its two permissions left out. The five that need Firefox skip themselves with a reason
  where it is not installed.

- Ten tests in a new section of `test/harness.test.js`, which now runs 89, cover a `run` that
  sets variables, each through a bookmarklet of its own that asks to be edited. A set value is
  what the run uses, and a plain run before and after it still runs the file as it is; a value
  holding quotes, a backslash and a comment's end stays one string; and a bookmarklet that throws
  with a long value set is read back to the line it threw at, which the columns of the file as
  it stands would place a line too low. Seven are refused before any browser starts: a name the
  file never declares, one it declares twice, one it declares as something other than a string,
  a value that is not a string, `set` outside a `run`, a `run` that is neither `true` nor an
  object holding `set`, and a value that would make the file unsafe.

- Eleven tests in `test/harness.test.js`, which now runs 79. Five cover `--short`: a passing entry
  writes a GIF at 648x648 and reports it under ten seconds at 10 fps, asserted against a
  bookmarklet that writes the viewport it ran in onto the page rather than against the flag's
  word for it; a recording already on disk comes back byte for byte unchanged; a failing entry
  writes nothing at all; an entry with `auth` records through the stub launcher, which passes
  `recordVideo` on as a real launcher would, and comes back marked as waiting to be reviewed; and
  a GIF ffmpeg did not write leaves the folder empty, run against a launcher that plants a one
  second recording the clip starts past the end of. The three that need a GIF skip themselves with
  a reason where ffmpeg is not on the `PATH`, because a tool the harness is right not to require
  should not fail a suite.
- Six cover `failure.md`: a failing run writes one section per failing bookmarklet; a thrown error
  is written up with its message and the line of the formatted file it threw at; a missing
  `requires` selector is written up with the line that uses it, the region it was expected in and
  that region's markup; an entry with `auth` gives the selector and its own lines and neither a
  region nor a screenshot; a run of one failing bookmarklet writes the file as well; and a run
  that fails nothing writes none.
- `siteSpecific_YouTube_ShowShortReleaseDate`'s entry runs on one of the maintainer's own shorts,
  rather than skipping on an ordinary video the shorts player sends to the watch page. A fresh
  browser is a first visit every time, so the entry is the first visit check: it requires the
  action bar and the description, runs the bookmarklet, waits for the date and expects it, then
  runs it again and expects one date, not two. It failed on the unchanged file, which reloaded
  the page, and passes on the fixed one.

### Notes

- The three open GitHub issues were read against the code again and all three still stand. The
  backslash is doubled on one encoding path only, and the short-date bookmarklet still has
  nothing that reads a viewer discretion notice. Each is filed under `### From the Open Issues`
  in `TODO.md` with its issue link, so none was closed.
- A line of the bookmarklet that merely names a tag from the selector is not reported as using
  it. `div.listing` would otherwise point at every `createElement("div")` in the file and say
  nothing about the listing, so a tag name is read only where the selector names nothing else.
- Two of the open issues moved to `## User - Resolve Test Procedures` in `TODO.md`, each with
  ways an automated run could resolve it, and neither was closed. No short behind a viewer
  discretion notice could be reached signed out (#11), and the `\u` case (#4) is confirmed by a
  signed-in run, which found the site signed out.
- Six more bookmarklets moved to `## User - Resolve Test Procedures`, one item each, and no
  bookmarklet or entry changed. Run without a sign-in, the ChatGPT entries met the site's bot
  check before any page loaded, and a guest has no chat history for
  `siteSpecific_chatGPT_SearchChatHistory` to search. The Gmail site has no guest mode. A fixture
  page built from the markup `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` reads, with
  placeholder answers holding `\u` in plain text, inline code and a code block, shows that the
  file as it stands escapes the backslash on both of its encoding paths. The bookmarklet it
  copies parses and shows each `\u` as written, and a copy of the file without its plain-text
  escape fails with the error #4 reports. #4 stays open until the site's own markup is checked.

## [11.15.2026]

### Fixed

- `siteSpecific_GitHub_ShowFileSize.js` types its `Size` heading only where GitHub left the
  header row untyped. The four properties the heading took on 11.14.2026 are right for the
  repository root, where the row is served at `font-size: 0` and nothing in it is drawn, and wrong
  everywhere else: a folder page is served at `font-size: 12px; line-height: 18px`, its own three
  headings paint real text, and the heading was already visible there. The `white-space: nowrap`
  stopped it wrapping inside its own cell, so with the API refusing `Size (rate limited)` ran out
  of a 92.50px cell and over `Last commit message` by 7.48px at 1280 wide, 20.30px at 1152 and
  33.09px at 1024, coming clear only at 1366 and wider. The heading now reads the computed
  `font-size` of the row it is going into and sets its own type when that reads `0px`, and not
  otherwise. The root keeps exactly what it gained; a folder page keeps the wrapped two-line
  heading it had before, which covered nothing at any width.
- The README's video blocks carry no `<details>` and no `<summary>`. The entry splitter reads a
  `<summary>` as the name of the file an entry is for, so each of the three entries with a video
  reported both `has 0 entries, expected 1` and `entry names a missing file: Show Details`, and
  `verify` ended `54 entries, 6 error(s)` on a README nobody had touched, with two more errors due
  for every short posted. The `<details>` wrapper was taken out of every entry in an earlier
  migration, which still rejects one left behind, so the block now reads inline the way the gist
  paragraph above it does. `verify` ends with no errors.

### Added

- An `expect` in `test-bm.json` takes `clear`, the first expectation here that reads geometry: the
  element's painted text stays inside its own border box, and where it runs past, nothing under
  the overflow paints text of its own. Every other expectation is satisfied by an element painting
  its text straight over the element beside it, which is how the heading above passed for a day
  while covering GitHub's own. Text is measured as glyph runs through `Range.getClientRects`
  rather than as element boxes, and what an overflow lands on is read with `elementFromPoint`,
  because the overflow alone cannot tell the two pages apart: the 26px at the repository root
  falls on a cell painting nothing and is no defect at all. A pixel of overlap is a rounding edge,
  as it already is for the overlays `test/pages.test.js` measures. The failure names what is
  covered, by how much, and how much of its width the box holds.

### Testing

- The `siteSpecific_GitHub_ShowFileSize` entry reaches a folder page with the API refusing and
  asserts the heading is `clear` there, at the 1280 viewport the harness runs. The assertion fails
  on the file as it stood - `paints 23.48px of text past its own box, over span by 7x16 ("Last
  commit message")` - and passes on the fix, checked both ways before it was kept. A second
  `clear` pins the repository root in the same state, where the heading runs past its own cell by
  more and covers nothing, which is the distinction the expectation exists to draw.
- `test/fixtures/pages/self-test-overflow.html` holds one heading per state `clear` has to tell
  apart: text that fits its cell, text that runs out of it over a heading painting its own words,
  the same overflow over a heading served at `font-size: 0`, and a heading with no text at all.
  The two overflowing cases are identical but for what they land on. It is a page for the harness
  rather than one a reader is shown, as `self-test-noisy.html` is, so the nine practice pages
  `test/pages.test.js` measures are unchanged.

### Notes

- The three open GitHub issues were read against the code again and all three still stand: the
  backslash is doubled on one encoding path only, and the short-date bookmarklet has nothing that
  reads the viewer discretion notice. Each is already filed under `### From the Open Issues` in
  `TODO.md` with its issue link, so none was closed.

## [11.14.2026]

### Fixed

- `siteSpecific_GitHub_ShowFileSize.js` puts its `Size` heading on screen at the repository
  root. The heading has carried its text in the DOM and in the accessibility tree since it was
  added, and at the root has never been visible to anyone looking at the page: the header row
  GitHub serves there sets `font-size: 0` and `line-height: 0`, and the inserted `th` inherited
  both, measuring 90x0 exactly as GitHub's own `Name`, `Last commit message` and `Last commit
  date` headings do on that page. GitHub keeps that row for assistive technology and draws the
  commit bar where a visible header would go, so nothing in it was ever drawn. The cost was the
  one state where the heading is the only explanation on the page: with the API refusing, a
  reader met empty cells in an unnamed gutter and no reason anywhere, which is the unexplained
  blank column the heading was written to remove, reached by a different road. The heading now
  sets its own `font-size`, `line-height` and `color` through the CSSOM, and holds to one line -
  `Size (rate limited)` is wider than the tenth of the table the column takes, and left to wrap
  it broke in two and read as two things. Held to one line it runs over the headings either side
  of it, which at the root are the blank ones GitHub draws nothing in. The row is as tall as its
  tallest cell, so the heading brings the row with it at the height GitHub's own listings use,
  and the cells beside it are untouched. A screen reader announced the column correctly
  throughout; only the visual side was missing.

### Testing

- The `siteSpecific_GitHub_ShowFileSize` entry asserts the heading is `visible`, in both of the
  header's text states at the repository root, rather than only that its text is right. `wait`
  and `expect ... text` both run against an attached node, and a zero-height node is attached,
  which is why the entry passed for as long as the heading was invisible. Playwright's visible
  state counts a zero-height box as hidden, so the new assertion fails on the file as it stood
  and passes on the fix - checked both ways before it was kept. The entry's later steps reach a
  folder page and the root again, and assert the heading is there without asserting it is
  visible; no expectation the harness has reads geometry, so nothing in the suite pins where the
  heading's text lands.

### Notes

- A folder page is not served the way the root is, and the entry above describes the root only.
  There GitHub draws its own header row at `font-size: 12px; line-height: 18px`, its three
  headings paint real text, and the heading was already visible before this change. The
  `white-space: nowrap` that holds the heading to one line stops it wrapping inside its own
  cell, so with the API refusing `Size (rate limited)` runs over `Last commit message` at every
  width under 1366px. Found by the same verification, with its measurements, and queued under
  `### UI/UX Override - ShowFileSize heading on folder pages` in `TODO.md`.

## [11.13.2026]

### Fixed

- `siteSpecific_GitHub_ShowFileSize.js` writes nothing into a table listing that has no header
  row. The column was decided by whether there was a listing to write into, and a listing with
  rows is not the same thing as a listing with somewhere to put the heading - GitHub serves the
  difference for a moment every time it replaces a listing after a soft navigation. With the API
  refusing, that wrote 54 empty cells under no heading at all, which is the unexplained blank
  column the `Size (rate limited)` heading was added to remove, back in the one state with no
  heading to put it in. With the API answering, the sizes went in and the heading did not, so the
  check that decides whether the column still wants writing kept returning yes and the whole
  backing-off budget was spent re-fetching a directory already on the page and already written
  into: seven requests in ninety-two seconds, out of the sixty an hour a reader who is not signed
  in has. Both now read the header row as well as the rows, and neither writes nor asks where
  there is nothing an answer could be written into.
- The heading comes back on its own when the header row returns, which it did not before. Running
  out of waits set the next attempt to never, so a header row put back after that left the sizes
  on the page under no heading until the address changed. The listing the API last gave is now
  kept until the address changes, and the poll writes the column from it the moment there is a
  header row to write into - ahead of asking for anything, so it is reached however long the waits
  have run on, and without a request, because the heading is the one thing no answer carries. A
  refusal puts its reason back the same way.

### Added

- `test-bm.js` takes an `answer` step, which answers every request to a host from the entry
  itself, with a status, a content type and a body, until a later step hands the host back with
  `pass`. A state only a site's own server produces - the 403 an API gives past its hourly limit -
  is now something a run can put a page in, rather than something a person has to wait for. The
  answer carries `access-control-allow-origin`, as a site's own API does, so it reaches the
  bookmarklet's own code instead of being refused by the browser first, which would leave every
  status reading to the bookmarklet as a request that never arrived.
- `test-bm.js` takes `detach` and `attach` steps, which take the elements a selector matches off
  the page and put them back where they came from, so a listing a site replaces for a moment is
  held in that state long enough to assert against. The nodes are held in a handle rather than
  anywhere on the page, so nothing the harness does reaches the page's own scope: the bookmarklet
  meets a page that lost something, which is what it meets on a site. `as` names what was taken,
  for an entry that detaches more than one thing.
- `test-bm.js` takes `expect` on `requests`, a count of what the bookmarklet sent to a host since
  the last count of the same host, with `atMost` for a bound rather than an exact number. A
  directory change costing one request rather than seven is a thing no selector on the page can
  show, and it was the half of the defect above that nothing could have failed on. A name standing
  for subdomains counts every host it stands for, as the entry's `network` and an `answer` step
  both read one.
- Nothing in any of that loosens what a bookmarklet may reach. A host an entry answers is still
  named in its `network` with the reason, and answering one the entry does not name is a
  configuration error before any browser starts. The requests are still watched, still counted and
  still judged by where they went.
- The entry for `siteSpecific_GitHub_ShowFileSize` asserts the four states the fix is about: no
  cells and no heading written into a listing with no header row; the heading reading
  `Size (rate limited)` once the header row is back, with no request for it; the sizes surviving a
  header row taken away while the API is answering, with no request while it is missing; and the
  column returning from the answer already in hand when the row comes back. It also pastes the
  bookmarklet twice, which is how one request rather than two polls' worth is held to.

## [11.12.2026]

### Fixed

- `siteSpecific_GitHub_ShowFileSize.js` tells GitHub's refusal apart from its
  answer. The API allows a reader who is not signed in sixty requests an hour,
  and past that it answers 403 with a JSON object carrying a message - valid
  JSON, which parsed as happily as the data did, so the column was written with
  its header in place and every one of its cells empty. The check that decided
  whether the column still needed writing read the header's presence as a
  column that was fine, so the sizes never arrived even after the limit reset.
  An answer now counts only when the request succeeded and the body is the
  array of entries the API documents, a refusal leaves the sizes already on the
  page exactly as they are, and the heading reads `Size (rate limited)` for as
  long as the refusal lasts - a reader could not otherwise tell a directory of
  empty files from a limit that had been reached. Asking again backs off, five
  seconds then fifteen, forty-five, a hundred and thirty-five and three hundred,
  and then stops until the address changes: the limit lasts until the hour turns
  over, and nothing about it is fixed by asking every second. A request that
  never arrived is now caught as well, where before it left a page that was
  never written to again. Only a page holding a listing is asked again, for the
  same reason: a GitHub page that is not a file listing - an issues page, say -
  derives an address the API has nothing at, and asking after a refusal there
  spent six of the reader's sixty an hour on an answer that writes nothing.
- `siteSpecific_GitHub_ShowFileSize.js` writes the column whatever state the
  listing was in when the data came back. The switch that let the recovery run
  was set from the DOM at the end of each pass, so a pass that wrote no header
  left it off and the second-by-second check never asked again for that page -
  which is how one walk in five reached a directory with no header, no size cell
  in any of its 54 rows, and nothing left that was going to write them. A pass
  can write no header: the rows of a table page came back as a live
  collection, and GitHub replaces the listing a moment after the address
  changes, so a loop reading that collection walked rows that were leaving the
  page. The recovery condition is now about the page rather than about the last
  pass - a listing whose rows hold no size cell wants the column, whether or not
  one was ever written, and so does a table that kept its cells and lost its
  header - each pass walks a static copy of the rows it decided to walk, skips
  any already taken off the page, and clears nothing until it has found a
  listing to write into, so a pass that arrives mid-replacement leaves the
  reader the column they already had. A page with no listing rows still wants
  nothing, and a write that leaves no column backs off the same way a refusal
  does rather than becoming a request a second.
- `siteSpecific_GitHub_ShowFileSize.js` leaves the running copy alone when it is
  pasted a second time. Each paste ended with its own check running and nothing
  stopped the one before it, so a directory change cost two requests to the API
  after one paste and three after two, bringing the hourly limit nearer for no
  gain. The copy that is running now marks the window with a key carrying the
  file's own `--__-unlikely_-_name-__--` infix, the way the other files here
  mark what they have put on a page, and a later paste finds it and leaves it
  to do the work for both.
- `--capture` takes the after screenshot once the entry's steps have run, rather
  than the instant the injection call returns. A bookmarklet that fetches, or
  waits, or needs a frame to paint has changed nothing by then: for
  `siteSpecific_GitHub_ShowFileSize`, which waits a second and then fetches,
  `before.png` and `after.png` were the same file byte for byte and neither
  showed the size column. The shot is named when the bookmarklet runs and taken
  at the next thing that ends its work - the entry's steps having run, or
  another run of the bookmarklet starting - so a bookmarklet an entry runs
  twice still gets a numbered pair for each run. An entry that fails keeps
  `failure.png` at that same moment under a name that says what it is, and
  drops the pending shot rather than writing the same picture twice.
- Measured against a faked 403 answered for `api.github.com`, so no real quota
  was spent: the heading reads `Size (rate limited)`, two requests go out in the
  twenty-two seconds the refusal lasts rather than one a second, and all 54
  sizes arrive on their own once the API answers again. Measured by replacing
  the listing with a copy that has neither size cells nor a header row, which is
  the state that used to latch the old switch off for good: the column returns
  as soon as the header row is back. Measured by pasting twice: a directory
  change costs one request, where it cost three. Measured against a 404 for a
  GitHub page holding no file listing: one request goes out, where three went
  out in the same thirty seconds and six over the whole back-off. The entry for
  this bookmarklet passes against the live site, and its gist goes up with the
  commit that carries the file.

### Changed

- `test/harness.test.js` can hand a run its own bookmarklet source rather than
  the passing fixture, which is how a test that needs a bookmarklet of a
  particular shape - one that works asynchronously, say - gets one without
  adding a fifteenth file to `test/fixtures/bookmarklets` for every other test
  to count. Two tests use it: the after shot differing from the before shot for
  a bookmarklet that paints late, and a failing entry of the same bookmarklet
  keeping `before` and `failure` and nothing else.

## [11.11.2026]

### Added

- `--capture`, and an entry's `"capture": true`, write a screenshot of the page
  either side of the bookmarklet and a video of the whole entry, into
  `test-results/test-bm/<run>/capture/<name>/`. The report lists every artifact
  path and the offset into the video at which each step started, so a clip can
  be cut to the moment the bookmarklet ran without anyone scrubbing through it;
  a single-name run prints the same lines. A bookmarklet an entry runs twice
  gets a numbered pair for the second run. Everything the harness decides is
  fixed so two captures of an unchanged bookmarklet match - the viewport, the
  steps and their order, and what reaches the page, which is the bookmarklet and
  nothing else - and a capturing run settles hinting, subpixel antialiasing and
  the colour profile, stops animations and hides the caret. On a page that holds
  still that is byte-for-byte; what is left over is Chromium rasterizing the
  page itself, a channel out by one either side of a glyph or a rounded border.
- A failure now keeps `failure.png`, the page as it stood when the entry failed,
  whether or not anything asked for a capture. An entry with `auth` captures
  nothing at all, refuses `"capture": true` as a configuration error, and says
  in its notes that nothing was captured, because a signed-in page shows the
  account and what it holds.
- `expect.matches` counts one selector's matches against another's, for one
  thing per row of something a page lists: the failure names both counts. It is
  what turns a partial write into a verdict, where the count a page would give
  changes whenever the page does and the relation does not.
- An entry's `url` may name an environment variable, as `"$OCTOPRINT_URL"`, for
  a page whose address does not belong in the repository. The address is read
  when the entry runs and reaches the browser only: every reason, `report.json`
  and `summary.txt` names the variable in its place, and the address is taken
  back out of anything the page itself said - its console, its errors, its
  dialogs, a popup address. An unset variable is a skip rather than a failure,
  and a `$name` that is not a variable's shape is a configuration error.
- Every bookmarklet in `JSFormatted` now has a `test-bm.json` entry. The five
  ChatGPT and three Gmail bookmarklets that read a signed-in page have one with
  `auth`, `signedIn` and `"scheduled": false`, so the three that used to fail
  against `https://example.com/` are a stated skip until a sign-in is there
  rather than a fault; `siteSpecific_chatGPT_BookmarkResponse` needs no sign-in,
  because it writes a bookmark page out of a response pasted into it, so its
  entry runs on a fixture page and checks what it wrote. The OctoPrint entry
  takes its address from the environment variable above.
- `test/harness.test.js` covers all three with thirteen more tests: the
  screenshots, the video, the step offsets, the numbered second pair, a failure
  keeping its screenshot with nothing asking for one, a quiet pass keeping
  nothing, a signed-in page capturing nothing, both sides of `matches`, and a
  url from the environment used without being written down.

### Fixed

- `siteSpecific_GitHub_ShowFileSize.js` sizes every file in a directory, and
  labels the column it adds, however the directory was reached. It read the
  listing by row number, so the second row was always treated as the row above
  the listing: on a tree page that row is the latest commit, but the repository
  root has no such row, so its first file was given no size cell and had its
  commit message widened into the size column instead. It also wrote a size
  into every folder row, because it looked for `(Directory)` in the row's text
  where GitHub now carries it in the name link's `aria-label`, and the API gives
  a folder a size of 0, so each folder read `0 B`. Rows are now told apart by
  what they hold rather than by their number, a folder is told from a file by
  the API's own `type`, and a row spanning the table has its `colspan` raised by
  one off its own value rather than set to a fixed four. The column header is
  written whenever it is missing, so a root reached by clicking the repository
  in the navigation path above the table gets one again - the listing holding
  the old header has been replaced by then - and the rows are counted again when
  the data comes back, because GitHub can finish rendering the table while the
  fetch is still out. A second paste clears the column it wrote before rather
  than leaving two side by side.
- `siteSpecific_GitHub_ShowFileSize.js` puts the column back when GitHub takes
  it away. The address changes first and the listing is replaced a moment later,
  so a column written in between is thrown out with the table that held it,
  which is why the second issue reported the sizes missing only on the first
  navigation to a directory. The second-by-second check that already watched the
  address now also notices a column that was written and is no longer there, and
  writes it again. A page with no listing to write one into is left alone, so
  nothing asks GitHub for the data every second on a page that was never going
  to carry a column.
- Measured on this repository's own root and on a directory in it: before the
  fix, 17 size cells against 13 file rows; after it, one size in every file row,
  folders blank, and the header present on a cold root, a cold directory, and
  the root reached from the navigation path. The entry walks all three, so the
  replacement showed up as one failing scheduled run out of several before the
  check above was added, and eight runs in a row pass after it. Its gist carries
  the fix. Fixes #1 and #2.

## [11.10.2026]

### Added

- `test-bm.js` runs bookmarklets for signed-in sites without holding any
  sign-in. An entry with `"auth": "<site>"` gets its browser from a launcher
  module named by `TEST_BM_AUTH_LAUNCHER`, which must sit outside the
  repository, and names a `signedIn` selector that tells a signed-in page from
  a signed-out one. Without a launcher the entry is a skip, and a signed-out
  page is a skip rather than a `site changed` failure. Such an entry is never
  scheduled, is refused before any click, fill or key press aimed at a form, a
  text area, an editable region or a submit control, and writes down nothing
  the page shows: the page's console and errors are counted, and dialog text,
  popup addresses and quoted page text are withheld. `--sign-in <site>` asks
  the launcher to open a site, and at the end of a run the launcher hears which
  sites were found signed in.
- `expect.popup` checks where a new tab the bookmarklet opened went. The
  fixture origin is now routed on the browser context, so a tab opened onto a
  fixture page is served too.
- `test/harness.test.js` covers both with eleven more tests, run against a
  stub launcher written into the temporary folder and a fixture bookmarklet
  that opens a new tab.
- `siteSpecific_Amazon_HideVideoPauseIcon` has an entry, as a skip: a headless
  browser is shown a bot check in place of the product page.
- No bookmarklet may do anything that could pass for malicious, and
  `test-bm.js` now refuses one that tries. Before any browser starts, a file
  that touches `document.cookie`, runs a string as code (`eval`,
  `new Function`, a string handed to a timer, `import()`), or loads a
  `<script>` by its `src` without an integrity hash fails. During the run,
  every request started from the bookmarklet's code is noted, and one to a
  host other than the page's own fails the entry unless the entry names that
  host, or `*.` and its domain, under the new `network` property with the
  reason. The whole synchronous stack is read, because a site that wraps
  `fetch` puts its own frame above the bookmarklet's call.
- The rule is stated in the README's new Safety block and in a new
  `AGENTS.md`. A bookmarklet's own notes and settings in `localStorage` stay
  fine; the README says the site's own scripts can read them.
- Seven harness tests cover it, with fixtures that read cookies, run `eval`
  and send to a `.invalid` host, so nothing leaves the machine.

### Security

- `dom_Clipboard_ConvertPageToMarkdown.js` loads `turndown` and its GFM plugin
  from unpkg pinned by Subresource Integrity hashes, so a changed file on the
  CDN is refused rather than run on the reader's page.
- The entries that reach another host say so and why: the three GitHub
  bookmarklets that read GitHub's own REST API, the Markdown converter's two
  pinned libraries, and YouTube's own video servers, which the player calls
  when `siteSpecific_YouTube_SyncAudio` changes the quality.

### Fixed

- `siteSpecific_YouTube_WatchRandomVideo.js` reads the lockup thumbnail class
  YouTube serves now, with the older class and the search results' thumbnail
  as fallbacks, and says with an alert when a page lists no videos rather than
  doing nothing. YouTube's signed-out home feed lists none at all, so its entry
  runs on a channel's video tab and expects a new tab at a watch address. Its
  gist carries the fix, and its README entry links its short.
- The scrolling table boxes on `test/fixtures/pages/table.html` answer three
  things a read-through of the practice pages raised.
  - A scrolling table's title stays readable while the table scrolls under it.
    The `<caption>` is as wide as the table it titles, so it used to slide out
    of its own box at the end of a scroll, leaving the title cut off at
    whatever letter the scroll had reached. A caption cannot be held still
    itself - a sticky box cannot shift past its own containing block, and here
    the two are the same width - so the caption's text is held instead, by a
    span inside it that is narrower than the box it sits in.
  - Each scrolling table box names itself with `aria-labelledby` pointing at
    its caption, rather than repeating the caption as an `aria-label`. The
    sentence was written out twice, so the title a reader saw and the name a
    screen reader read could drift apart; now there is one copy and they
    cannot. A box that fits is no longer a region at all, so it is not named
    twice there either. Where a box does scroll, the region and the table it
    holds still take their name from the same caption, and a screen reader
    reads it on entering the region and again for the table.
  - A scrolling table box is a keyboard stop only while it has something to
    scroll. `tabindex="0"` and `role="region"` were on the wrapper at every
    width, so at a desktop width the first Tab landed on a box that could not
    move and rang the whole table before reaching a link. Both attributes are
    now set from `scrollWidth > clientWidth`, on load and on resize, which is
    what the scrollable-region pattern asks for.
- The long page's two demands on the layout are two breakpoints rather than
  one. Narrowing the fixed readout still happens at 909px, which is where the
  text column stops reaching it. Insetting the page's three full-width bands by
  140px now happens at 879px, because that is where the inset starts doing
  work. Between those widths the page keeps the 108px the inset had been taking
  from a column that did not need it.

### Changed

- The README's status, and the repository's description, say maintenance is
  automated and some bookmarklets may still not work.
- `test/pages.test.js` measures a third viewport, a tablet width of 880x720,
  between the desktop and phone widths it already took. It sits in the band
  between the readout's two breakpoints and is the first width at which the
  inset is off, so a breakpoint moved by a pixel now reads as a failure.
- Five tests were added with it, each named for the defect it catches. Three
  read the pages at rest: the caption staying inside its box at the end of a
  scroll, a table box being a keyboard stop only where it can scroll, and the
  page insetting its text only at the widths the narrowed readout cannot clear
  on its own. Two more press keys and resize, which a snapshot of a page at
  rest cannot answer: that the first Tab reaches a table box only where the box
  scrolls, and that the stop is added and dropped on resize with no reload.
  Each was confirmed to fail with its fix removed.

### Notes

- The breakpoint for the inset is 879px rather than the ~520px the read-through
  proposed. The read-through swept the page at a single scroll offset, deep
  enough into the log that only the 760px text column was beside the readout.
  Swept at every width from 1280px to 380px and every 50px of scroll, the first
  width at which any text run meets the readout with the inset dropped is
  866px, and the text it meets is the header paragraph: the header spans the
  full width, so it reaches the readout long before the column does. 879px
  keeps a margin over that measurement and sits one pixel under the new 880px
  test viewport.

## [11.09.2026]

### Fixed

- The practice pages under `test/fixtures/pages/` now read properly at a phone
  width as well as a desktop one. All three defects were present from the day
  the pages were committed, and the suite stayed green through them.
  - The "Try these on this page" box is an `<h2>` rather than an `<h3>`. It
    sits above the page's first `<h2>`, so the outline ran h1 then h3 then h2
    on six of the nine pages. It is a sibling section of the page's other
    sections, not a subsection of anything. `fixture.css` gives the `h2` back
    the look the `h3` had, including suppressing the rule line the bare `h2`
    rule draws, so the rendered page is unchanged but for the 3px the h2's
    smaller default bottom margin tightens above the list.
  - Each table in `table.html` sits in a `.table_scroll` wrapper that scrolls
    on its own axis, so the table no longer pushes the document sideways. At
    400px the document reported a `scrollWidth` of 446 against a `clientWidth`
    of 400, which gave the whole page a horizontal scrollbar and clipped the
    Notes column mid-word. The wrapper is a keyboard-reachable
    `role="region"` named after each table's caption, and the table stays a
    real table, which is what the markdown converters need from the page.
  - The fixed readout on `scroll.html` keeps clear of the log it reports on.
    Below 910px the page insets its own text on the right and the readout
    narrows to fit the band reserved for it; above that width `main` stops at
    760px and the readout already lands in the gutter beside it. Measured at
    400px, the opaque readout had been covering two rows of the log outright
    once the page was scrolled.
  - The readout breakpoint is 910px rather than a rounder figure because that
    is where the text column stops reaching it: `main` is 760px wide with a
    32px right padding, and the readout needs the 182px to the right of that.
    A narrower breakpoint leaves a band of widths where the readout still sits
    on the text.

### Added

- `test/pages.test.js`, a `node --test` suite that pins how the practice pages
  read, so a presentation regression fails a run rather than reaching the
  deployed site.
  - It drives Playwright directly and serves the pages from
    `https://fixtures.test` the way `test-bm.js` does, so links, anchors and
    the embedded frame resolve as they would on a site.
  - All nine pages at 1280x720 and 400x720: one `h1` each, an outline that
    never skips a level going down, no horizontal overflow, a header row on
    every table and a caption on every table a reader reads as content, a
    visible label tied by `for` and `id` to every form control, an "All
    practice pages" link that answers 200 and reaches the index, and every
    link the index lists resolving.
  - Nothing the page floats over itself may cover its text. That is measured
    as glyph runs, by taking `getClientRects()` of a `Range` over every
    non-empty text node and intersecting each with the overlay's own rect: an
    element box is too coarse, because a wide list item whose words stop short
    of an overlay is not a defect. The check is taken at rest and at offsets
    down the page, since the readout only covered anything once the page had
    moved.
  - Three of the eleven checks name the defects above directly, so a
    regression reads as itself rather than as a general assertion failing.
  - One browser launch and one pass fill a report the assertions share, the
    way `harness.test.js` shares a single harness run, which is why eleven
    checks take about a second.
  - `npm test` runs it between the harness and the bookmarklets, as
    `npm run test:pages`.
- `snippet.html` is exempt from the table-caption check, named in the suite
  with the reason: it is a converter fixture holding one of each construct, and
  `dom_Clipboard_ConvertPageToMarkdown` pins its whole markdown output, which a
  caption would change.

## [11.08.2026]

### Added

- `test/harness.test.js`, a `node --test` suite that runs `test-bm.js` against
  nine fixture bookmarklets whose verdict is known before the run starts, so
  the harness is checked rather than trusted.
  - One fixture per thing the harness can say: a bookmarklet that works and
    turns itself off on a second run, one that throws, one carrying a `//`
    comment, one holding an `i%16` modulo, one missing the semicolon between
    two statements, one whose line runs into the line below it, one that works
    on a page raising errors of its own, one that needs a real origin, and one
    that reads a selection.
  - Each assertion is the verdict and the part of the reason `test-bm.js`
    writes, never the part V8 writes, so a Chromium that rewords a syntax
    error does not fail the suite.
  - The suite spends one browser launch on one `--all` run and reads the
    report, which is why thirteen checks take three seconds.
  - `npm test` runs it ahead of the bookmarklets themselves, as
    `npm run test:harness` and `npm run test:bookmarklets`.
- Fixture pages in `test/fixtures/pages/`, served from `https://fixtures.test/`
  by `page.route` rather than opened as `file://`.
  - An entry's `url` takes the form `fixture:<file>.html`, with a hash after
    the file name where one is wanted. A fixture naming a page that is not
    there, or one that climbs out of the folder, is a configuration error
    before any browser opens.
  - A real origin is the point of it: `file://` gives an opaque origin, which
    refuses local storage, the clipboard and a same-document navigation, so a
    bookmarklet using any of those would fail on the fixture and work on a
    site.
  - Nine pages, each self-contained: an article, a table, a form, a sidebar, a
    video, a page whose loader never finishes, a long page with a scroll
    offset readout, a small page holding one of each thing a converter has to
    handle, and an index listing them. Nothing on any of them reaches the
    network.
- A `select` step, which selects an element's text the way a reader drags
  across it. The range is set inside the element's text node, because that is
  the shape a drag leaves and the shape the bookmarklets that style selected
  text refuse to work without.
- An `expect` taking a `location`, for a bookmarklet that navigates.
- `TEST_BM_JS_DIR` and `TEST_BM_CONFIG`, which move the bookmarklet folder and
  the configuration file. Only the self-test sets them.
- `test-bm.json` entries for forty four bookmarklets, up from one.
  - Every bookmarklet that works on any page: the effect is asserted, not
    merely the absence of a crash. An element hidden, a panel added, a
    notebox that collapses when its button is clicked, text wrapped in
    `<strong>`, a clipboard holding the exact markdown produced, a page that
    moved five hundred pixels.
  - The public site-specific bookmarklets for GitHub, Stack Overflow,
    w3Schools, YouTube, Google and Google Maps. Each `requires` lists the
    selectors its bookmarklet reads, so a redesign is reported as
    `site changed: <selector> not found` rather than as a crash.
  - Thirty three are `scheduled: true`. Ten are skipped with the reason:
    Stack Overflow answers a headless load with a Cloudflare challenge,
    Google answers a headless search with its bot check, Google Maps renders
    no scale bar, and six YouTube bookmarklets need a signed-in session, a
    shorts shelf, or a notebox another bookmarklet adds.
  - The forty fourth, the markdown converter, runs and passes but is
    `scheduled: false` with no skip: it loads turndown and the GFM plugin from
    unpkg.com, so a scheduled run of it would depend on a third party.

### Changed

- A path in a `test-bm.js` message is now written from the repository root
  through one helper, so moving the bookmarklet folder or the configuration
  file does not leave `JSFormatted/` or `test-bm.json` in the text of an error
  about a different one.
- A missing bookmarklet folder is reported as a configuration error instead of
  a stack trace.

## [11.07.2026]

### Added

- `test-bm.js`, a Playwright harness that runs one bookmarklet, or every
  bookmarklet, in a real Chromium and says whether it still works.
  - `node test-bm.js <name>` resolves a name the way `bookmarklet.js copy`
    does, as `name`, `name.js` or `JSFormatted/name.js`.
  - Before any browser starts, the file is joined onto one line both ways a
    browser could join it - every line break replaced by a space, and both
    characters of the break dropped with nothing in their place - and parsed
    both ways. A file that parses one way and not the other is failed with the
    line in the formatted file whose end runs into the line below it.
  - The joined code is then percent-decoded, because a URL field decodes it. A
    modulo written as `i%16` becomes a control character, and the failure names
    the line it is on.
  - The code goes into the page in its own global scope under a
    `//# sourceURL=bookmarklet/<name>.js` tag, which is what tells the
    bookmarklet's errors apart from the page's own. Only the bookmarklet's
    errors fail an entry; the page's errors and console output are recorded.
    An error's column is mapped back to a line in the formatted file.
  - Content security policies are left in force, so a `<style>` tag the
    bookmarklet injects is refused on a strict site exactly as it is for a
    reader, while the CSSOM still works.
  - A fresh context per bookmarklet at a fixed 1280x720 viewport, dialogs
    dismissed unless an entry answers them, and popups closed and recorded.
  - Exit `0` nothing failed, `1` something failed, `2` usage or configuration
    error. A skip never fails a run. `--headed` and `--slow-mo <ms>` are for
    watching one.
- `--all`, `--scheduled` and `--list`.
  - `--all` runs every file in `JSFormatted/`, configured or not. `--scheduled`
    runs only the entries marked `"scheduled": true`, which is all a cron job
    or a scheduled task has to call. `--list` says what a run would do with
    each bookmarklet without opening a browser.
  - One browser for the batch, a fresh context per bookmarklet, one at a time.
  - A batch writes `test-results/test-bm/<YYYY-MM-DD_HHMMSS>/report.json` and
    `summary.txt`, one line per bookmarklet with its verdict, reason and
    duration, closing with a line that sums the run up.
  - An entry the browser will not open a context for fails on its own, so one
    bad entry costs its own verdict rather than the rest of the batch and the
    report that would have recorded it.
- `test-bm.json`, the per-bookmarklet test configuration, with
  `test-bm.schema.json` beside it for editor completion and validation.
  - `url`, `scheduled`, `requires`, `steps`, `dialogs`, `permissions`, `skip`,
    `timeout` and `settle`. A bookmarklet with no entry gets the default safe
    run: `https://example.com/`, one run, a settle period, and a pass when it
    parsed, ran and threw nothing.
  - `steps` run in order: `run`, `click`, `fill`, `press`, `wait` and `expect`.
    A second `run` step runs the bookmarklet again, which is how one that turns
    itself off on the second run is checked.
  - A missing `requires` selector fails with
    `site changed: <selector> not found on <url>`, which is the message the
    harness exists to produce when a site redesigns underneath a bookmarklet.
  - Shapes are checked before anything opens, so a typo in the configuration is
    a usage error rather than a confusing failure.
- `package.json`, holding Playwright as its one dependency at an exact version,
  with `npm test` and `npm run test:scheduled`.
- Ignore rules for `node_modules/` and `test-results/`, and a `!.gitignore`
  line so a clone inherits them.

### Fixed

- Nothing. The first full run reports 41 of 54 bookmarklets passing the default
  safe run; the 13 that fail are site-specific bookmarklets meeting a page they
  were not written for, which is what `## Test Configurations` in `TODO.md`
  exists to settle.
