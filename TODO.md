# Bookmarklets TODO

Planned work for this repository. `## Current` holds the next items to
complete, in order. The level 2 sections below it are the roadmap those items
are drawn from, and each item pulled into `## Current` keeps a nested `From:`
line naming its section. Versions here are dated, as `CHANGELOG.md` declares:
nothing is bumped, tagged or released, so a section states its intent and names
no version update.

The testing sections come first on purpose. Once `test-bm.js` exists, every
bookmarklet a later section adds lands with a `test-bm.json` entry and a
passing run, rather than being tested after the fact.

A new bookmarklet is one item from its file to its short: its file in
`JSFormatted/`, its entry in `test-bm.json`, a passing `node test-bm.js <name>`,
its gist, its README entry linking that gist, and its short posted with the
video block in place of that entry's `<!-- PASTE VIDEO HERE -->` comment. The
short is the last step of the item rather than a thing to come back for, which
is what keeps `## Short Videos` a backlog of the bookmarklets published before
this rule rather than a backlog that grows with every new one. Runs post and
update gists with `gitHubTask`, a local tool on the maintainer's `PATH` and not
part of this repository:

- **New bookmarklet**: post its gist with
  `gitHubTask /gr "JSFormatted\<name>.js" "<description>"`, add the README
  entry with the new gist's id, then commit with
  `gitHubTask /rg -m "new bookmarklet: <name>.js"`.
- **Repaired bookmarklet**: commit the fix with
  `gitHubTask /rg -m "update: <what changed>"`, which updates the posted gist
  from the working copy before it commits. Leave the file unstaged until then,
  because the gist step reads only unstaged changes.
- **Its short**: record, render and post it as `## Short Videos` below
  describes, then put that section's video block in place of the entry's
  `<!-- PASTE VIDEO HERE -->` comment. `## Create and Post Short` in
  `.claude/constants.md` says when a short is owed - always for a new
  bookmarklet, and again for a repaired one that has no short link yet - and
  `.claude/skills/bookmarklets-social-media-manager/SKILL.md` holds how one is
  made and posted. Only a masked video goes up: a recording showing a login
  screen or real data is shot again rather than posted, and the entry keeps its
  comment until a short that meets `## Video Masking` is up.

**When the short cannot be made in the same run** - a site that blocks a
headless recording, a `gitHubTask /V --check` that is not `usable`, a GIF that
would be older than its MP4 - the bookmarklet's own item is finished at its
README entry and the short is carried as its own item under `## Short Videos`,
naming the file and the reason the run could not post it. That is the one way a
new bookmarklet reaches that section, and the reason is what makes it different
from an item nobody got to.

## Current

- [ ] `nav_Toc_FloatingTableOfContents.js` - a floating table of contents
  built from the page's headings, highlighting the section in view
  - From: New Bookmarklets - Navigation
- [ ] `nav_Anchor_ShowHeadingLinks.js` - a `#` link beside every heading that
  has an `id`; clicking it copies the deep link
  - From: New Bookmarklets - Navigation
- [ ] `nav_Pagination_NextPrevKeys.js` - find the page's next and previous
  links (`rel="next"`, then link text such as "Next" or "Older") and bind them
  to the `[` and `]` keys
  - From: New Bookmarklets - Navigation
- [ ] `nav_Scroll_AutoScroll.js` - teleprompter-style scrolling with speed
  keys and space to pause
  - From: New Bookmarklets - Navigation
- [ ] `nav_Scroll_RememberPosition.js` - save the scroll position for this URL
  on one click and restore it on the next
  - From: New Bookmarklets - Navigation
- [ ] `nav_Links_ListPageLinks.js` - a filterable panel of every link on the
  page, external links marked, click to jump to where each one sits
  - Link text goes in with `textContent`, and a `javascript:` link is listed
    and marked, never followed.
  - From: New Bookmarklets - Navigation

### UI/UX Override - the clutter panel's copy step

#### Resolve Issues

- [ ] Copy Hands Back 1: the copy gives the page its clicks back and keeps its
  keys, so the first thing a reader types into a page field afterwards comes
  out mangled
  - **Issue**: `JSFormatted/dom_Clutter_ClearThenCopyAsMarkdown.js` takes
    `pointer-events` off the glass when `Ready to Copy` is pressed, which is
    what lets the page be clicked again, and leaves
    `onKeyClutterClearThenCopyAsMarkdown` on `window` in the capture phase with
    no check on where the key landed. The crosshair going is the one thing on
    screen that says the page is the reader's again, and it says it of the
    mouse only. Measured on `form.html` served from the suite's own origin, the
    bookmarklet run from the code a bookmark would run, at 1280 by 720: after
    the copy a click focused `#comment`, and of ten keys pressed into it only
    `x` arrived. `c` re-ran the whole conversion and overwrote the clipboard
    ("Converting what is left..." then "Copied 3496 characters as Markdown"),
    `s` answered "Scrolling was not locked", `f` answered "No fixed or sticky
    elements found", `u` answered "Nothing to undo", and `n`, `w`, Space,
    Backspace and Enter were taken with nothing shown at all. Typing
    " cast a shadow" into that box left "atahado" in it. Backspace is the one a
    reader cannot work around: a typo cannot be corrected, and nothing on the
    panel says why. `dom_Clutter_ClickToHide.js` carries the same handler and
    is not reached this way, because its glass keeps `pointer-events: auto` for
    as long as it is on, so no page field can be focused under it.
  - **Goal**: guard the handler with the one this repository already uses -
    `typingVideoPlaybackSpeed` in `JSFormatted/media_Video_PlaybackSpeed.js`,
    also in `media_Video_FrameStep.js`, `dom_Form_SaveFormDraft.js` and
    `dom_Note_PersistentHighlights.js` - which reads
    `event.composedPath()[0]`, so it sees past the panel's shadow root, and
    answers true for an editable region, a `TEXTAREA`, a `SELECT` and a text
    `INPUT`. Return early on it, before `Escape` is read, so a reader in a
    field keeps every key including `Escape` and `Backspace`, and the panel's
    letters go on working everywhere else. Then pin it in the entry's steps:
    after the existing `Ready to Copy` step, a `click` on a page field, a
    `press` of `c`, and an `expect` that the field holds the character and the
    status line still reads `Copied 525 characters as Markdown`. That needs a
    fixture with a field the copy also reaches, which `form.html` is.
  - From: New Bookmarklets - DOM

### Create and Deploy GitHub Pages Override

- No site

## Test Harness

A script that answers one question for any bookmarklet: does it still work on
the page it was written for? Playwright drives a real Chromium, which is the
nearest thing to a user clicking the bookmark: real layout, real content
security policies, real dialogs and clipboard. It records video when asked, and
it can reuse a signed-in session without the session ever entering the
repository. Puppeteer covers Chromium only, and Selenium needs a driver per
browser for the same result.

Every item that built this section is finished and archived in `## Complete`,
the last of them on 11.23.2026. What they built is `test-bm.js` with its
`test-bm.json` schema, `docs/testing.md`, and the first three of the five
`node --test` files `npm test` runs ahead of the bookmarklets:
`test/harness.test.js` (151), `test/pages.test.js` (66),
`test/gallery.test.js` (46), `test/install.test.js` (27) and
`test/paste-ready.test.js` (14). `test/site.test.js` (6) reads the deployed site
and is the unattended run's second command rather than an `npm test` stage,
since it is the one reading here that needs a network and a build. New harness work is queued here when there is
some; the section stays as the record of what the harness is and why it is
Playwright. The badge label reading in the corner sweep was queued into
`## Current` on 11.26.2026 and finished on 12.02.2026, which is the four
readings `test/gallery.test.js` grew by. The section's other item - say what
the server answered when the page an entry opened is not that page - was queued
into `## Current` on 12.02.2026 and finished on 12.05.2026. The three items
this section still held were queued into `## Current` on 12.05.2026 and
finished on 12.06.2026, which leaves it with none again: the two pages' own
surfaces at a phone width, the status of a request a bookmarklet's own code
made, and the half of `:focus-visible` that is a box reached by clicking rather
than by the key. The first is the two readings each page takes at a second
width, the third is the reading `test/gallery.test.js` grew by, and the second
is two of the readings `test/harness.test.js` grew by. The counts above were
read from `npm test` on 12.10.2026, which also moved `test/harness.test.js`
from the 144 recorded here to the 151 later runs had grown it to.
`test/pages.test.js` is at 30 because of the two UI/UX readings of where a
bookmarklet's own overlay paints, which are the first thing here to measure a
bookmarklet's added elements against the text they sit on. The override of
12.10.2026 gave it four, for the two clipboard bookmarklets on `code.html`, and
the verification of 12.12.2026 gave it eight, for the two `Form` panels on
`form.html`. The second eight are the first to read where a bookmarklet decided
to sit rather than only what it covers: the four corners
`dom_Form_SaveFormDraft.js` offers itself are computed as it computes them, so
the corner it took is read against the corners it passed over, and
`dom_Form_AllowPaste.js` is pinned to the one corner it is seated in. That
reading also left the section the item below, which is the half of the choice
`form.html` cannot ask about, so the section holds one item again. The thirtieth
reading is 12.13.2026's, and it is the only one here that holds a page to a
fault rather than against one: `sticky.html` joined the pages a reader is shown,
as the page `dom_Clutter_RemoveStickyElements.js` is run on, and it is the first
whose own bars are meant to cover its text. Naming it in `COVERS_ITSELF` keeps
the covering reading meaningful for the thirteen pages that must not do it, and
the new reading holds this one to doing it at every viewport, so a page that
stopped covering anything fails as loudly as a page that started. The item that
reading left - a practice form whose fields reach the top right corner, so the
three corners the draft panel never takes are read - was queued into
`## Current` on 12.13.2026, which leaves the section with none again. The
thirty-first, second and third are 12.14.2026's, from the UI/UX verification of
the day before, and they are the first here to read a panel against the page's
controls rather than against its text: every control a panel covers is still
what `elementFromPoint` answers at its own centre, every line of a panel fits
the panel's own border box rather than only the window, and each of a panel's
buttons answers at its own centre. Both bookmarklets they were written for
failed the first of the three, one of them found by the reading itself, and the
count of controls each panel actually covers is asserted so a fixture edited
until no panel covers anything fails here rather than passing while reading
nothing. The thirty-fourth to the forty-third are 12.15.2026's, and they are
the first here to press a mouse: `document.elementFromPoint` names the same
element at `article.html`'s footer link whether a click there puts the caret in
the link or in the page's heading, so the three readings above cannot tell a
click a panel handed back from one it took. These ten click at the same points
at 1280 and 400 pixels wide and read what the page did - the caret, the typed
keys and the badge's own count of them, each panel's buttons, the notice
dismissed by its own button, the footer bar's link followed, a drag that takes
nothing of either panel, and four runs leaving no panel - with two baselines
that make the caret a reading rather than an assumption: the same click on the
page as it is served follows the link, and the same click with design mode
switched on by hand and no panel anywhere on the page does not. They cost the
stage a sixth browser launch, 24.1 seconds to 38.8. The forty-fourth to the
forty-eighth are 12.16.2026's, from the UI/UX override of the day before, and
they are the first here to leave the three desktop widths: the six `media_`
bookmarklets `footage.html` is the practice page for are read at 648x648, the
viewport `--short` records a short at, which is where most of those readouts
are ever seen and the one size nothing here measured. Each is read for its
seat (`fixed`, 12px from the top and right, the whole box in the frame), its
width against the cap its own file asks for, every glyph run of its text
against the readout's own content edge, and a page no wider after the run than
before it. The cap is read twice over, which is what the item's goal was
amended on 12.15.2026 to ask for: the figure is pinned, so a cap raised reads
as raised rather than as a readout still inside a cap nobody looked at, and
what that cap allows the box to paint is computed through the page's own
`box-sizing`, so the same readout painting 340 here and 360 on a page that
leaves `content-box` is behaving in both places. They cost the stage a seventh
browser launch and six contexts, 38.8 seconds to 43.4. The forty-ninth to the
fifty-fifth are 12.17.2026's, from the UI/UX override of the day before, and
they are the first here to read a `media_` readout on a page that is not
`footage.html`: element bounds on `article.html`, the recording frame on
`scroll.html`, the gallery, the copied image list and the SVG export panel on
`images.html`, and the profanity filter badge on `captions.html`, each at
648x648 and each brought up the way its own `test-bm.json` entry brings it up.
Six of the seven are the four readings the first six already take, with two
things the first six never needed: the seat comes from the row rather than
being fixed at the top right, since three of these sit 12px from the bottom
right and the gallery is a dialog inset to all four edges at once, and a row
may name a glyph meant to paint outside, which is the profanity filter's fold
button and nothing else. A row also says whether its readout holds more than it
shows, which the gallery alone does, so the two tiles below the fold of a 648px
frame are a reading rather than something nobody looked at. The seventh is the
defect that override was opened for: the label the element bounds pick draws was
painted over by the same bookmarklet's own hint whenever the hovered element's
top was between 24 and about 67 and its left edge under about 318, which is
`header.page h1` on the page that entry opens. The label now drops below the
element when its seat would meet the hint, the way it already dropped below one
at the very top of the window, and the reading takes its glyph runs from
`Range.getClientRects` and holds them against the hint's box, because the whole
pick is `pointer-events: none` and `elementFromPoint` cannot see it. They cost
the stage an eighth browser launch and six contexts, 43.4 seconds to 48.4. The
fifty-sixth and fifty-seventh are 12.18.2026's, both of the element bounds
note: the seat it takes for an element at the bottom of the page beside the one
at the top, and the 24 pixels its label keeps above an element clear of the
hint. The item this section held for the draft panel's three unreached corners
was finished on 12.19.2026, and it added no reading of its own. The practice
form's name and email fields now sit side by side with the second uncapped, so
at 880 pixels the panel's first corner is covered and its second is taken, and
the reading that already computed the four corners asserts for the first time
that a corner after the first is the one taken somewhere. Until then that
assertion could not have been written: the panel took its first corner in all
twenty-four readings, so a panel that tried its corners in any other order, or
in none, passed everything here. The item this section held for the pair's own
width - that every reading the install page's pair answers for is taken at
`PAIR_WIDE` and none at `PAIR_AT`, the narrower and tighter of its two states -
went into `## Current` on 12.23.2026, with the reading of both flash card panels
the feedback of that day proposed, and both were finished on 12.24.2026. The pair
is now read at `PAIR_AT` and at `PAIR_WIDE` through one set of assertions rather
than two, and at `PAIR_AT - 1` beside `PAIR_UNDER`, which is the first reading in
that file to hold the sheet to the number the constant names rather than to the
constants being in order. The fifty-eighth to the sixty-second readings of
`test/pages.test.js` are the flash card ones, and they are the first here to read
a panel that is a modal layer: `readSeatedPanel` takes the shadow root's first
child for the panel and the picker's root opens with a transparent glass over the
whole window, so a `SEATED_PANELS` row would have read the glass and then failed
the covering reading by design. The reader written for them names the panel
instead, hit-tests every control on screen rather than the ones a box covers, and
finds the surface behind the panel through the layer with `elementsFromPoint`
rather than under it, where every point answers the transparent host. What
separates a modal layer from a panel that swallows a click is a pair of clicks at
one point, with the layer up and with it gone, and that is the reading those five
are built around. The section holds no open item again, except the one below, which
the UI/UX verification of 01.01.2027 proposed after reading by hand what nothing in the
repository reads at all.

- [ ] What the clean bookmarklet leaves where a query and a fragment were
  - **Issue**: `window_URI_CleanTrackingParams.js` was changed on 01.01.2027 to
    drop the line that stripped a bare question mark, because
    `URLSearchParams.delete()` already leaves none and what the line reached was
    the fragment's own trailing question mark. Neither half of that is read
    anywhere. The `test-bm.json` entry opens
    `article.html?utm_source=...&id=42`, which keeps `id=42`, so the query it
    cleans never empties and the address it asserts never had a fragment, and the
    `SEATED_PANELS` row added for the panel on 01.01.2027 carries that same query.
    So no address any test opens ever reaches the line that was dropped.
  - **Goal**: A pass in `test/pages.test.js`, beside the QR panel's drawn surface,
    that runs the bookmarklet on `article.html` opened at each of four addresses
    and reads the address bar and the clipboard after each, which is where the
    bookmarklet writes what it cleaned: `?utm_source=x` leaves
    `/article.html` with no question mark, `?utm_source=x#/view?` leaves
    `#/view?` exactly as the reader arrived with it, `?utm_source=x#` leaves the
    bare fragment mark, and `?utm_source=x&id=42` leaves `?id=42`. The four were
    read by hand on 01.01.2027 and all four held; the pass is what keeps them held.
  - **Done when**: `npm run test:pages` passes with the four readings in it, and
    the fragment one fails when the stripping line is put back, which is the half
    of it a reader pays for. The other three pin what `delete()` leaves, which the
    line never reached: it only ran on an address whose query was already empty,
    and such an address carries no question mark for it to find unless the
    fragment ends in one.

## Test Configurations

Entries in `test-bm.json` for the bookmarklets already published. The default
safe run covers anything without an entry; these entries add the assertions
that show a bookmarklet did its job, rather than merely not crashing.

## User - Resolve Test Procedures

Tests the automated runs could not finish. Each item is the maintainer's to
resolve; a run never works one.

- [ ] **User todo**: `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` breaks on an answer
  holding a `\u` sequence
  - **Issue**: An answer containing `\u` is written out without the backslash
    being doubled, so the pasted bookmarklet carries a broken escape.
  - **Goal**: Escape the sequence where the answer is encoded. The file already
    turns a backslash into `&#x5c;` when it encodes a code block, so decide
    whether that path is the one missing the case, or whether the plain text
    path needs its own. The entry for this bookmarklet needs an answer holding
    `\u` to paste. Close the issue with `Fixes #4`.
  - <https://github.com/isocialPractice/bookmarklets/issues/4>
  - Tested on 11.16.2026 on a fixture page only, built from the markup the file reads (its turn, answer area, code block and copy button selectors) rather than read from the site, with a placeholder answer holding `\u` in plain text, in inline code and in a code block. The file as it stands passes: the bookmarklet it puts on the clipboard parses with its line breaks dropped and with each one replaced by a space, and shows every `\u` as written. A copy of the file without its first `RUNNING_FIX` item fails the same check with "Invalid Unicode escape sequence", the error this issue reports. So the backslash escapes added since the issue was filed (`&#92;` in plain text, `&#x5c;` in a code block) cover the case on that markup. The fixture page and its entry are not in the repository, because `test-bm.json` holds one entry per file and this file's entry is the signed-in run.
  - Not tested: the same answer on the site's own markup, and the signed-in entry.
  - Why: on 11.16.2026 the site was signed out for the automated run, which never signs in, and a guest run met the site's bot check before any page loaded. The automated run never answers a bot check, so no answer of the site's own was read, and no prompt was sent.
  - On 11.18.2026 the maintainer's everyday browser was signed in to the site, and this bookmarklet was not run there. Its live check needs an answer holding `\u`, which only a prompt would give, and no run sends a prompt; and its result is on the clipboard, which a run on a page that shows what the account holds never reads. The issue stays open.
  - Tested on 11.25.2026 on a fixture page, which is now this bookmarklet's entry: a page built from the selectors the file reads, with a placeholder answer holding `\u` in plain text, in inline code and in a code block, and it passes. A copy of the file without its first `RUNNING_FIX` item fails with "Invalid Unicode escape sequence". The signed-in run beside it is a skip, `signed out of chatgpt: #history is not on the page`, so the issue stays open.
  - Ways an AI-safe automated procedure could resolve it:
    - a dedicated test account whose login lives in the OS credential vault and is read only at sign-in, with a saved conversation that already holds such an answer, so the signed-in run copies it and no prompt is ever sent;
    - a recorded page state of such an answer, saved once with its text replaced by placeholders and replayed offline, so the fixture check runs on the site's own markup.
  - Done when an entry with an answer holding `\u` passes in both places, the signed-in entry still passes, and the issue is closed with `Fixes #4`.
- [ ] **User todo**: `siteSpecific_YouTube_ShowShortReleaseDate.js` breaks on a short behind a
  viewer discretion notice
  - **Issue**: A short that opens with an approval request has a different DOM,
    and the bookmarklet breaks on it rather than skipping it.
  - **Goal**: Read the DOM of a short behind the notice, and leave that short
    alone instead of breaking. Close the issue with `Fixes #11`.
  - <https://github.com/isocialPractice/bookmarklets/issues/11>
  - Not tested: the bookmarklet on a short behind a viewer discretion notice. One signed-out search on 11.16.2026 found no such short to read, so no fixture page holds the notice's structure.
  - Why: no short behind the notice could be reached signed out, and the automated run never signs in.
  - Since the first visit fix of 11.16.2026 the bookmarklet waits up to ten seconds for the short's description and action bar, and leaves the short alone when they never come rather than throwing. Whether that is enough behind the notice is what this test would show.
  - Ways an AI-safe automated procedure could resolve it:
    - a local fixture page that reproduces a notice short's structure, the description and action bar markup the bookmarklet reads, filled with placeholder text and graphics;
    - a recorded page state of a short behind the notice, saved once and replayed offline, with its content replaced by placeholders.
  - Done when an entry for the notice's structure passes and the issue is closed with `Fixes #11`.

## Existing Bookmarklets

Fixes and changes to bookmarklets already published. The first full test run
files its failures here. A fix is finished when its posted gist carries it too.
Three of the four items here are not queued into `## Current`, and none of the
three will be until something changes: each names a bookmarklet whose
`test-bm.json` entry carries `"drive": "everyday"` -
`siteSpecific_ChatGPT_NavigateAnswers` for the first and
`siteSpecific_Google_PasteReadyBookmarkAIResponse` for the two taken from the
feedback inbox on 12.17.2026 - so an unattended run skips the entry rather than
judging it, and a fix written here could be neither proved nor disproved by the
run that wrote it. They are the maintainer's to take, or they wait for a fixture
each bookmarklet can be driven on signed out. The saved page the Google one
writes is its own document rather than a site's, so a fixture for the colour
item is the nearer of the two.

The fourth, the chip colour item taken from the inbox on 12.22.2026, was an
ordinary queued item: it went into `## Current` on 12.23.2026 and was finished on
12.24.2026. `siteSpecific_YouTube_ShowShortReleaseDate` is driven by the harness
on a short of its own, signed out, so a run could both write the fix and judge it.
What a signed out run cannot see is the theme the item was about - YouTube serves
the light shell under either colour scheme to a browser that is signed out, read on
12.22.2026 - which is why the fix sets the chip's own two colours rather than
branching on a theme nothing anonymous can report.

The item added on 12.24.2026 is the first here a run found for itself rather than
taking from a test, an issue or the inbox: `dom_Clipboard_ConvertPageToMarkdown`
reports only through `alert()`, which a recording cannot show, so the short that
run owed could not be made at all. It is an ordinary queued item like the chip
colour one - the bookmarklet runs on a fixture page of this repository's own - and
`## Short Videos` holds the attempt that found it. It went into `## Current` the
same run it was found, and first of the three queued there, because the next run's
owed short is that same bookmarklet and it stays unrecordable until the readout
exists.

- [ ] Add an `s, s` key sequence to `siteSpecific_ChatGPT_NavigateAnswers.js`
  that returns the page to normal
- [ ] `siteSpecific_Google_PasteReadyBookmarkAIResponse-mind-text-color`: text inside a highlighted passage is unreadable on the saved page in dark mode
  - **Issue**: The page the copied bookmarklet writes carries `pageScript` from
    `JSFormatted/siteSpecific_Google_PasteReadyBookmarkAIResponse.js`, which
    waits 500ms and, when `window.matchMedia('(prefers-color-scheme: dark)')`
    matches, appends `color: white` for `p, h1, h2, h3, h4, h6, h7, ul *, ol *,
    table td, table th, div, span` to the first `<style>` in the document. The
    rule takes no account of what an element sits on. A Google answer that
    carries a highlighted passage keeps that passage's yellow background
    through the copy, so every run of text inside it that takes its colour from
    the rule paints white on yellow and cannot be read. In the recording the
    passage's own `[Highlight start]` and `[Highlight end]` labels are blank
    yellow until the reader drags a selection across them, at which point the
    browser's own selection colours make them legible again.
  - **Goal**: Keep the saved page readable in both colour modes when the answer
    holds a highlight. The dark rule in `pageScript` is what decides the colour,
    so it is where the fix belongs: leave an element that carries its own
    non-transparent background out of the white rule, or give the highlighted
    passage a text colour chosen against the background it actually sits on,
    rather than against the page. Light mode already reads correctly and must
    keep doing so, since the script changes nothing there.
  - **Repro**: Run the bookmarklet on a Google answer that contains a
    highlighted passage, paste the copied bookmarklet into a bookmark, open it
    in a browser set to a dark theme, and read the highlighted passage.
  - **Done when**: The saved page is opened in a dark colour scheme with a
    highlighted answer and every run of text inside the highlight is a colour
    that reads against the highlight's own background, with the light colour
    scheme unchanged.
  - **Evidence**: `.user-feedback/gif/siteSpecific_Google_PasteReadyBookmarkAIResponse-mind-text-color.gif` (local only; the saved page in a dark theme, the highlighted passage's marker labels blank until a selection is dragged over them)
- [ ] `siteSpecific_Google_PasteReadyBookmarkAIResponse-mind-ai-mode-and-add-paste-ready-btn-adjacent-to-copy-btn`: no answer can be bookmarked in Google's AI Mode
  - **Issue**: `JSFormatted/siteSpecific_Google_PasteReadyBookmarkAIResponse.js`
    reads the answer from `document.querySelectorAll(".UxeQfc, .mZJni.Dn7Fzd")`
    and takes `answerDiv[0].innerHTML`, which are the containers the AI overview
    on a results page uses. AI Mode is a different surface: the answers sit in a
    running conversation, each with its own row of actions under it holding a
    copy control, a share control and the rest. Neither selector matches there,
    so the bookmarklet reads `innerHTML` of an undefined element and stops
    before it writes anything to the clipboard. The one selector the file calls
    out as hot glue is also the only place the answer is chosen, so there is no
    second path to fall back to, and no way to say which of a conversation's
    answers is wanted: the file always takes the first match.
  - **Goal**: Bookmark an answer from AI Mode as well as from a results page,
    chosen by the reader rather than by position. Follow the pattern
    `JSFormatted/siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` already
    uses on its own site: find each answer's copy control, walk up to the row it
    sits in, and append a button beside it drawn like the page's own controls,
    marked with an attribute so a second run reuses the buttons rather than
    adding a second set. Clicking that button builds the bookmarklet from the
    answer that row belongs to, through the same page style, cleanup and
    clipboard write the file already has. Keep the results page working as it
    does now, give the AI Mode selectors the same hot glue comments the existing
    ones carry, and suffix every new top-level name with the file's focus and
    action as the repository's other bookmarklets do.
  - **Repro**: Ask a question in Google's AI Mode, wait for the answer, and run
    the bookmarklet. Nothing reaches the clipboard, and no button is offered
    beside the answer's copy control.
  - **Done when**: On an AI Mode answer the bookmarklet adds a button beside
    that answer's copy control, clicking it writes a bookmarklet to the
    clipboard, and pasting that bookmarklet into a bookmark opens a page holding
    that answer. A results page with an AI overview still bookmarks as it does
    now.
  - **Evidence**: `.user-feedback/gif/siteSpecific_Google_PasteReadyBookmarkAIResponse-mind-ai-mode-and-add-paste-ready-btn-adjacent-to-copy-btn.gif` (local only; an AI Mode conversation, the row of actions under each answer, and the copy control putting plain text into a text editor)
### From the Open Issues

The repository's open GitHub issues, each needing the live site to confirm.
`test-bm.js` reaches every one of these pages, so an entry under
`## Test Configurations` is what turns each into something a run can judge
rather than something a person has to reproduce by hand. The `\u` item (#4)
and the viewer discretion item (#11) moved to
`## User - Resolve Test Procedures` on 11.16.2026.

## AI-Assisted Verification

A failing test says that something changed. Finding what changed on a
redesigned site, and the smallest edit that fixes the bookmarklet, is work an
agent with a browser does well. The deterministic run stays the judge: an agent
proposes, and `test-bm.js` decides.

Everything here is tool-neutral. The procedure is written once, in a tracked
file every assistant reads, rather than once per assistant.

## Testing Documentation

How to install, run, configure and schedule `test-bm.js`, written in
`docs/testing.md` and linked from the README. Documentation only: items pulled
from here carry `From: version.control = null`.

## Improve GitHub Pages Site

The site at `https://isocialpractice.github.io/bookmarklets/` stays the
repository's one site. It is `index.html`, a gallery that shows the pages in
`examples/` in a frame, and `install.html`, which lists every bookmarklet with
a link to drag onto the bookmarks bar and is generated by
`make-install-page.js`; both are served by a legacy GitHub Pages build from
`main` at `/`, and the README's intro links to each. The README is past the
automation's documentation-site thresholds, so `- No site` under
`### Create and Deploy GitHub Pages Override` stays. Every item here improves
the deployed site's own files; none changes the Pages source or build type or
adds a second site. Pages publishes what is committed to `main`, so a page
committed here is a page on the site, and `npm run test:site` is what reads the
site as it is served. `install-deprecated-link` was queued into `## Current`
on 12.06.2026; the two example items stay here, since each needs an answer saved
from a signed-in site and no run signs in. The two items that do not need one -
`wrap-install-table`, which the feedback inbox brought in on 12.10.2026, and the
check that keeps the generated page in step with the files it offers - were
queued into `## Current` on 12.19.2026, both at once because both are about the
same generated page and the second is best written once the first has changed
what the generator writes. Both were finished on 12.21.2026, so what is left
here is the two example items, which stay until the maintainer saves an answer
from each signed-in site.

- [ ] Add examples from the other two bookmarklets that save an answer as a
  bookmark: `ChatGPT - Bookmark a specific response` and
  `Google - Paste Ready Bookmark AI Response`
  - Two or three each, made by running the bookmarklet on a real answer and
    saving the page the bookmark opens, in the same form as the existing five.
  - Name each after its site, bookmarklet and topic, extending the
    `chatGPT_Bookmark_<Topic>.html` pattern so the two ChatGPT bookmarklets'
    files stay apart.
  - Group the side navigation by bookmarklet, one heading each, as the `<h3>`
    above the existing five does now.
- [ ] Add more `ChatGPT - Paste Ready Bookmark Response` examples, including
  one answer with several code blocks and one with a table, the content a
  saved bookmark has to keep intact
  - Topics stay ordinary subjects, as the existing ones are (a schedule, a
    musical, marketing, computer science). No personal details or private
    conversations go into an example.
  - Set the bookmarklet's `pageTitle` and `pageHead` to the example's own
    subject before saving it, as its lines 8 and 9 invite. The five existing
    pages all shared one title and one heading until 11.20.2026, so they could
    not be told apart in a tab, in history or in a bookmark; a new example set
    this way arrives named.
  - Escape the closing tag of the written page's own script (`<\/script>`)
    when the clipboard's contents are wrapped in a `<script>` element to make
    the file. The five existing pages predate that script and needed no
    escaping; a page saved from the bookmarklet as it stands does, or the
    wrapper closes early and the page writes nothing.

## Short Videos

One short per bookmarklet: its essential use in up to thirty seconds, with a 15
second cut when it runs longer, framed with the repository's stamp border,
posted to YouTube and linked from its README entry. Shorts are made in the
maintainer's After Effects project on this machine. The project, its folders
and the accounts posted to are local, and the skill
`.claude/skills/bookmarklets-social-media-manager/SKILL.md` keeps them, with
how a short is made and posted.

The items here are the bookmarklets published before the opening paragraph of
this file made a short the last step of a new bookmarklet's own item. A
bookmarklet added now is posted, linked and finished in one item and never
reaches this section, unless its short is one a run could not make, which that
paragraph covers.

Since 12.04.2026 every run makes one of these on its own, outside `## Current`:
the first open `media_*.js` item, then the rest in the order listed, one
bookmarklet a run. The signed-in group and `update-short-chatgpt-paste-ready`
stay the maintainer's. A short a run could not make keeps its item open with a
dated line saying why, and the same step failing two runs in a row adds a
`- Waiting on the maintainer:` line, which stops the attempts until the
maintainer removes it. `## Create and Post Short` in `.claude/constants.md` is
the rule.

Each README entry links its videos from a block that takes the place of its
`<!-- PASTE VIDEO HERE -->` comment, below the gist paragraph:

```html
<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - <Focus> - <What It Does>](https://www.youtube.com/shorts/<id>)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - <Focus> - <What It Does>](https://www.youtube.com/watch?v=<id>) -->
```

The block carries no `<details>` and no `<summary>`. The README entry splitter
reads a `<summary>` as the name of the file an entry is for, so a block holding
one reported the entry as naming a missing file and the file as having no entry
at all, two `verify` errors per entry carrying a video. `._bookmarklet.js` took
the `<details>` wrapper out of every entry in an earlier migration and still
rejects one left behind, so the block reads inline, as the gist paragraph above
it does.

`<Focus>` and `<What It Does>` are the second and third parts of the file name,
spelled the way the entry's heading spells them: `dom_Note_TakePageNotes` links
as `Short - Note - Take Page Notes`. The demo line stays commented out until
the bookmarklet has a demo.

- [ ] Make and post the shorts for the bookmarklets that work on any page:
  `dom_`, `nav_`, `style_` and `window_`
  - For each: the recording, the short script, the posts the run's constants
    describe, then the video block in place of the entry's comment.
  - 12.20.2026: this run's owed short was
    `dom_Clipboard_CopyTableAsMarkdown`, the first of this item's bookmarklets
    without a short in the README's order and without an item of its own below,
    and the render could not run. The recording is made and kept:
    `node test-bm.js dom_Clipboard_CopyTableAsMarkdown --short` from a masked
    scratch config, 9.62s at 10 fps, the `Try these on this page` block detached
    before the run and read back as gone after it, `check-still.mjs` reading
    `STILL=none longest=1.5`, and an eight frame contact sheet showing the panel
    and nothing naming another bookmarklet. It is at
    `.videos/support/source-gifs/dom_Clipboard_CopyTableAsMarkdown.gif`, so the
    next run reuses it rather than recording again.
    - **The step that could not run**: After Effects answered neither probe.
      `AfterFX.exe` started from the project and stood in `tasklist` ten seconds
      later as session `Services`, which is a session with no desktop; the
      `-s` probe that writes `app.project.file` wrote nothing in three minutes,
      and the `-s` quit that follows it wrote nothing in thirty seconds. It is
      still running and was not killed, as the skill says. Nothing was rendered
      and nothing was posted: no MP4, no GIF, no upload, and the README entry
      keeps its `<!-- PASTE VIDEO HERE -->` comment. The project file's hash is
      the one it had before the run, `4d10b9ae`, and the dated backup of it is
      in `.videos/support/backups/`.
    - The YouTube sign-in was checked first and was not the cause:
      `cross-os-social video check` read `usable`.
  - 12.21.2026: this run's owed short was the same one, the recording reused
    rather than shot again, and the render could not run for the same reason.
    The YouTube sign-in was checked first and read `usable` again, so it is not
    the cause. The instance yesterday's run started was still in `tasklist` as
    session `Services`, a session with no desktop, having run since 12.20.2026
    08:12; this run sent the `-s` probe that writes `app.project.file` to that
    instance and nothing was written in three minutes. This run has no
    `SESSIONNAME` either, which is a scheduled task with no interactive desktop.
    Nothing was rendered and nothing was posted: no MP4, no GIF, no upload, and
    the README entry keeps its `<!-- PASTE VIDEO HERE -->` comment. The project
    file is untouched - MD5 head `4d10b9ae`, the figure the line above records,
    last written 12.19.2026 - and the 12-20 backup of it is in
    `.videos/support/backups/`. The instance is still running and was not
    killed, as the skill says.
  - 12.22.2026: the run counted the 12.20 and 12.21 failures as two runs in a
    row, added a waiting line and made no attempt. Both failures came before
    the maintainer fixed After Effects at the desk and removed the 12.21 line
    (`83aea4f`, 12.21.2026 15:07), so neither counted any more, and the line
    was removed the same day. `node .videos/support/ae-session.mjs check` read
    `ready`. The recording the 12.20.2026 run made is kept, and the next run
    renders it:
    `.videos/support/source-gifs/dom_Clipboard_CopyTableAsMarkdown.gif`.
  - `dom_Clipboard_CopyTableAsMarkdown` is posted, 12.23.2026:
    [Short - Clipboard - Copy Table As Markdown](https://www.youtube.com/shorts/Da2TygrvIX0),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the recording the 12.20.2026 run made and kept, rendered this run
    rather than shot again: After Effects answered its probe this time
    (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the 9.6 second recording
    into a 15 second comp and rendered the MP4 at status 3019, and `check-still.mjs` read
    `STILL=none` for the recording (longest 1.5), the MP4 and the GIF (longest 1.4). The
    eight frame contact sheet of the render shows the panel and its counts on the practice
    stop table with the `Try these on this page` block detached, and names no other
    bookmarklet. Its GIF is posted to Giphy, 12.23.2026, with the short as its source, and
    is in the `Bookmarklets` collection, 12.23.2026.
  - 12.24.2026: this run's owed short was `dom_Clipboard_ConvertPageToMarkdown`, the
    next of this item's bookmarklets without a short in the README's order and without
    an item of its own below, and the recording could not be made.
    - **The step that could not run**: the recording. The bookmarklet reports only
      through `alert()`, and a native dialog is neither drawn into a recording nor left
      standing by the harness, which dismisses it. `node test-bm.js
      dom_Clipboard_ConvertPageToMarkdown --short` from a masked scratch config - the
      `Try these on this page` block detached before the run and read back as gone
      after it - passed and wrote a clip of **1.5 seconds**, `stills cut: 1.5-14.926s`:
      nothing on the page moved after the first second and a half, because nothing on
      the page is what the bookmarklet changes. Nothing was rendered and nothing was
      posted: no MP4, no GIF, no upload, and the README entry keeps its
      `<!-- PASTE VIDEO HERE -->` comment. The clip was left in `.tmp\short\shots\`
      rather than copied into `source-gifs`, since a second and a half of a still page
      is not a recording a later run should reuse.
    - After Effects was not the cause and was not reached:
      `node .videos/support/ae-session.mjs check` read `AE_STATE=ready` before the
      recording was attempted, so no waiting line is owed for it.
    - The cause is the bookmarklet's own, and it is queued under
      `## Existing Bookmarklets` rather than left here: a readout in place of the
      alert is what makes this short, and every later one of this bookmarklet's,
      possible at all.
  - 12.24.2026, by hand after that run: **the recording is made, and the step that failed
    is fixed**, so that failure is not the first of two. `dom_Clipboard_ConvertPageToMarkdown`
    is still the owed short, and only the render and the posts are left.
    - `.videos/support/source-gifs/dom_Clipboard_ConvertPageToMarkdown.gif` is the one to
      use: 8.4 seconds, `check-still.mjs` read `STILL=none` (longest 1.5), and its eight
      frames were read. Do not record it again. It shows a made-up recipe
      (`demo-recipe.html`), the bookmarklet's new readout, and the clipboard pasted into a
      drawn note and then rendered, by the harness's new `show` step.
    - Go on from the render: `ae-session.mjs start`, `make-short.jsx`, YouTube, Giphy, the
      README entry. After Effects was not started and nothing was posted.
    - Its gist holds the new code, synced and checked 12.24.2026.
    - To shoot it again: `TEST_BM_CONFIG=.videos/support/record-convert-page-to-markdown.json
      node test-bm.js dom_Clipboard_ConvertPageToMarkdown --short`.
  - `dom_Clipboard_ConvertPageToMarkdown` is posted, 12.25.2026:
    [Short - Clipboard - Convert Page To Markdown](https://www.youtube.com/shorts/SLLxMlqMtqs),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the recording made by hand after the 12.24.2026 run, rendered this run
    rather than shot again: After Effects answered its probe (`AE_STATE=answered`, closed
    `clean`), `make-short.jsx` built the 8.4 second recording into a 15 second comp and
    rendered the MP4 at status 3019, and `check-still.mjs` read `STILL=none` for the
    recording, the MP4 and the GIF (longest 1.5 for each). The eight frame contact sheet of
    the render shows the made-up recipe page, the bookmarklet's own readout counting the
    characters it copied, and the clipboard pasted and then rendered as Markdown, and it
    names no other bookmarklet. Its GIF is posted to Giphy, 12.25.2026, with the short as its
    source, and is in the `Bookmarklets` collection, 12.25.2026.
  - `dom_Clipboard_MakeMdLinkList` is posted, 12.26.2026:
    [Short - Clipboard - Make Md Link List](https://www.youtube.com/shorts/Q8UDjtRfPM4),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below. Its result is what lands on the clipboard and
    nothing on the page changes, so the recording is made with a `show` step, as
    `dom_Clipboard_ConvertPageToMarkdown`'s was, from
    `.videos/support/record-make-md-link-list.json` on a demo page made for it,
    `test/fixtures/pages/demo-links.html`: three lists of links under their own headings, with
    no menu, sidebar or footer whose links a link list has to leave out, so the pasted result
    shows the headings and the grouping rather than the `Section N` fallback a table's lone
    links give. After Effects answered its probe (`AE_STATE=answered`, closed `clean`),
    `make-short.jsx` built the 6.8 second recording into a 15 second comp and rendered the MP4
    at status 3019, and `check-still.mjs` read `STILL=none` for the recording, the MP4 and the
    GIF (longest 1.5 for each). The eight frame contact sheet of the render shows the reading
    list page, the pasted Markdown and the same list rendered, and it names no other
    bookmarklet. Its GIF is 68 frames, posted to Giphy, 12.26.2026, with the short as its
    source, and is in the `Bookmarklets` collection, 12.26.2026.
  - `dom_Clutter_ClickToHide` is posted, 12.27.2026:
    [Short - Clutter - Click To Hide](https://www.youtube.com/shorts/URkr5uCCCig),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below. It is recorded on
    `test/fixtures/pages/sticky.html`, this repository's own and the one page here whose
    furniture is meant to cover its text, from
    `.videos/support/record-click-to-hide.json`: that page's `Try these on this page` block
    names this bookmarklet and the sticky one beside it, so the config detaches it before the
    run and reads it back as gone after. The recording shows the bookmarklet's own
    interaction rather than a bare click, because a click takes the topmost element and that
    is a span of the header rather than the header: point at the pinned bar, press the up
    arrow to widen the pick to `div#top_bar`, press Enter to hide it, the same for the cookie
    notice, then `F` for the three bars that are left, which unlocks the page's scrolling with
    them. The panel's own status line is read back at each step, so a recording of a
    bookmarklet that did nothing fails rather than films. After Effects answered its probe
    (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the 9.9 second recording into
    a 15 second comp and rendered the MP4 at status 3019, and `check-still.mjs` read
    `STILL=none` for the recording, the MP4 and the GIF (longest 1.5 for each). The eight frame
    contact sheet of the render shows the pinned practice page, the widened outline naming the
    bar it is about to take, each bar going, and the cleared page beside the panel's own count,
    and it names no other bookmarklet. Its GIF is 99 frames, posted to Giphy, 12.27.2026, with
    the short as its source, and is in the `Bookmarklets` collection, 12.27.2026.
  - `dom_Clutter_RemoveStickyElements` is posted, 12.28.2026:
    [Short - Clutter - Remove Sticky Elements](https://www.youtube.com/shorts/TJWHSaJ7GkU),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of the
    comment. It is the next of this item's bookmarklets without a short in the README's order and
    without an item of its own below, and it is recorded on `test/fixtures/pages/sticky.html`
    from `.videos/support/record-remove-sticky-elements.json`, the same page and the same
    detached `Try these on this page` block as the short before it. What this one had to show is
    not the sweep but what the sweep buys: a pinned bar and an un-fixed one look the same at the
    top of a page, so the recording presses End and Home after the run, and the proof is the
    header, the section row, the footer and the notice travelling with the text on a page that
    could not scroll at all a second earlier. It ends on the bookmarklet's own result rather than
    on Undo's: run, scroll down and back, Undo to show the bars pinned again and the page locked,
    then Again, then one more scroll, so the last frames are the freed page at `Un-fixed: 10`.
    The panel's own status line is read back at each beat, and as a sentence rather than a count,
    since a `--short` run can add a fixed element of its own. After Effects answered its probe
    (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the 7.7 second recording into a
    15 second comp and rendered the MP4 at status 3019, and `check-still.mjs` read `STILL=none`
    for the recording (longest 1.4), the MP4 and the GIF (longest 1.3). The eight frame contact
    sheet of the render shows the pinned practice page, the panel naming the five elements it
    un-fixed, the page scrolled to its own footer, the restore and the second sweep, and it names
    no other bookmarklet. Its GIF is 77 frames, posted to Giphy, 12.28.2026, with the short as
    its source, and is in the `Bookmarklets` collection, 12.28.2026.
  - `dom_Edit_ToggleDesignMode` is posted, 12.29.2026:
    [Short - Edit - Toggle Design Mode](https://www.youtube.com/shorts/rw6T9m7foWc),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below, and it is recorded on
    `test/fixtures/pages/article.html`, this repository's own, from
    `.videos/support/record-toggle-design-mode.json`, which detaches that page's `Try these
    on this page` block - it names seven bookmarklets, this one among them - and reads it
    back as gone. What this short has to show is that the page itself has become the text
    box, so the recording edits in three places rather than one: the heading is selected and
    typed over, then the `Routes` heading below it, then the end of the paragraph between
    them, and the badge's own count and its line saying where the last edit landed are read
    back at each beat (`Edited h1`, `Edited h2#routes`, `Edited p.try-styling`). It ends on
    Escape, so the last frames are the edited page with the badge gone, which is the
    bookmarklet's own promise that the text a reader typed stays. A first recording of two
    edits ran 5.2 seconds; the third edit took it to 6.3, which is the length of the shorts
    beside it. After Effects answered its probe (`AE_STATE=answered`, closed `clean`),
    `make-short.jsx` built the 6.3 second recording into a 15 second comp and rendered the
    MP4 at status 3019, and `check-still.mjs` read `STILL=none` for the recording, the MP4
    and the GIF (longest 1.2 for each). The eight frame contact sheets of the recording and
    of the render show the practice article, the badge naming this bookmarklet, each of the
    three edits as it lands, and the page handed back, and they name no other bookmarklet.
    Its GIF is 63 frames, posted to Giphy, 12.29.2026, with the short as its source, and is
    in the `Bookmarklets` collection, 12.29.2026.
  - `dom_Inspect_CopyElementSelector` is posted, 12.30.2026:
    [Short - Inspect - Copy Element Selector](https://www.youtube.com/shorts/KK78tFTfryw),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below, and it is recorded on
    `test/fixtures/pages/table.html`, this repository's own, from
    `.videos/support/record-copy-element-selector.json`, which detaches that page's `Try
    these on this page` block - it names four other bookmarklets - and reads it back as gone.
    What this short has to show is the selector a click would copy, which the panel writes
    out as the pointer moves, so the recording points at a stop table's cell, copies it,
    points at a heading, presses P for the whole way down from the body, copies that, and
    then pastes the clipboard into a drawn note with the harness's `show` step. The panel's
    own status line is read back at each beat, and both clipboard values are read as well,
    the shortest by what it opens with and the path by `body > `. Two things about the paste
    decided where it goes and how it is shot, and both are new: the stamp border sits across
    the top of the frame for the first four and a half seconds and covered the pasted line
    when the note was drawn earlier in the clip, so the paste is the last beat rather than
    the middle one; and a note drawn under the pointer is an element like any other, so the
    panel named the harness's own stand-in until the pointer was parked on the bookmarklet's
    panel first, where a mouseover is retargeted to the host and the readout is left as it
    was. After Effects answered its probe (`AE_STATE=answered`, closed `clean`),
    `make-short.jsx` built the 7.5 second recording into a 15 second comp and rendered the
    MP4 at status 3019, and `check-still.mjs` read `STILL=none` for the recording, the MP4
    and the GIF (longest 1.5 for each). The eight frame contact sheets of the recording and
    of the render show the practice stop table, the outlined cell and heading, the panel
    naming each and counting the elements it matches, and the pasted selector, and they name
    no other bookmarklet. Its GIF is 75 frames, posted to Giphy, 12.30.2026, with the short
    as its source, and is in the `Bookmarklets` collection, 12.30.2026.
  - `dom_Parse_DomStopPageParsing` is posted, 12.31.2026:
    [Short - Parse - Dom Stop Page Parsing](https://www.youtube.com/shorts/qNUUbQG6T70),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below, and it is recorded on
    `test/fixtures/pages/lazy.html`, this repository's own, from
    `.videos/support/record-dom-stop-page-parsing.json`, which detaches that page's `Try
    these on this page` block - it names this bookmarklet and the parsed height one beside
    it - and reads it back as gone. What this short had to show is a loader that never
    finishes and then is not there, and that is the shortest result any of these has had:
    `--short` keeps four tenths of a second before the run and cuts everything earlier, so
    the tour of the page a first recording put in front of the run never reached the clip at
    all, and the one that was kept spends that lead with the loader already in frame
    instead. The recording scrolls to the foot of the list before the run for that reason,
    and everything after it is the page a reader is left with, ending at the foot of the
    list where the loader stood rather than back at the top. After Effects answered its
    probe (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the 6.7 second
    recording into a 15 second comp with no stretch and rendered the MP4 at status 3019, and
    `check-still.mjs` read `STILL=none` for the recording (longest 1.5), the MP4 and the GIF
    (longest 1.4 for each). The eight frame contact sheets of the recording and of the
    render show the practice list page, the loader at the foot of it, and the notes running
    straight into the section below once it is gone, and they name no other bookmarklet. Its
    GIF is 67 frames, posted to Giphy, 12.31.2026, with the short as its source, and is in
    the `Bookmarklets` collection, 12.31.2026.
  - `dom_Parse_DomStopPageParsedHeight` is posted, 01.01.2027:
    [Short - Parse - Dom Stop Page Parsed Height](https://www.youtube.com/shorts/mnltOxKnvtE),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below, and it is the first here recorded on a page
    written for it rather than on the fixture its test entry runs on. Its entry runs on
    `lazy.html`, which is the page yesterday's short was recorded on and is also the page that
    cannot show this one's own work: the bookmarklet holds a feed's height while a page keeps
    parsing more of itself into it, and `lazy.html` parses nothing, so everything it could show
    there is the loader going - the same frames, on the same page, as the short beside it. So
    `test/fixtures/pages/demo-feed.html` was made for it, this repository's own and carrying no
    `Try these on this page` block to detach: a stream that appends three more updates every
    time a reader reaches its foot, and a fixed bar saying how many it has appended and how
    tall the page has grown. Those two figures are the short, because the bookmarklet draws
    nothing of its own: the recording scrolls, and the bar reads 14 updates at 1735px, then 17
    at 1905px, then 20 at 2155px, and from there 23, 26 and 29 updates with the height standing
    at 2155px. The page reads both off the document every time either could have changed, so
    neither figure is written down anywhere. Its config is kept as
    `.videos/support/record-dom-stop-page-parsed-height.json`, which reads the inline cap the
    bookmarklet writes (`#stream[style*='max-height']`) back as absent before the run and there
    after it, so a recording of a bookmarklet that marked nothing fails rather than films. After
    Effects answered its probe (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the
    6.5 second recording into a 15 second comp and rendered the MP4 at status 3019, and
    `check-still.mjs` read `STILL=none longest=0.9` for the recording, the MP4 and the GIF. The
    eight frame contact sheets of the recording and of the render show the stream, the bar
    climbing and then holding, and they name no other bookmarklet. Its GIF is 65 frames, posted
    to Giphy, 01.01.2027, with the short as its source, and is in the `Bookmarklets` collection,
    01.01.2027.
  - `dom_Clutter_ClearThenCopyAsMarkdown` is posted, 01.02.2027:
    [Short - Clutter - Clear Then Copy As Markdown](https://www.youtube.com/shorts/wjGgZrUJsCI),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place of
    the comment. It is the next of this item's bookmarklets without a short in the README's
    order and without an item of its own below, and it is the first of them built in the same
    run as its short: its own `## Current` item finished at the README entry, and this section
    reached it from the top on the same run. What it has to show is a copy reading differently
    from the page it was taken from, which needs a page with something on it worth clearing, so
    `test/fixtures/pages/demo-notice.html` was made for it, this repository's own and carrying
    no `Try these on this page` block to detach: a library card page of cliche data with one
    promotional notice in the middle of it. The recording points at the notice's second line,
    presses the up arrow to widen the pick to `div#promo`, presses Enter to hide it, and then
    clicks `Ready to Copy`; the harness's `show` step pastes the clipboard into a drawn note
    and renders it, so what the last beats hold is the Markdown itself, with the notice's two
    lines missing from it and everything else there. The widened pick is hidden with a key
    rather than a click for the reason `dom_Clutter_ClickToHide`'s short is: a mouse move
    re-picks and throws the widening away. Its config is kept as
    `.videos/support/record-clear-then-copy-as-markdown.json`, which reads the panel's own
    status line back after each beat (`Hid div#promo`, then `characters as Markdown`) and the
    mark the bookmarklet writes (`#promo[data-hidden-clutter]`), so a recording of a
    bookmarklet that hid nothing or copied nothing fails rather than films. After Effects
    answered its probe (`AE_STATE=answered`, closed `clean`), `make-short.jsx` built the 11.8
    second recording into a 15 second comp with no stretch and rendered the MP4 at status 3019,
    and `check-still.mjs` read `STILL=none longest=1.5` for the recording, the MP4 and the GIF.
    The eight frame contact sheets of the recording and of the render show the notice outlined,
    then gone, then the pasted Markdown without it, and they name no other bookmarklet. Its GIF
    is 118 frames, posted to Giphy, 01.02.2027, with the short as its source, and is in the
    `Bookmarklets` collection, 01.02.2027.
- [ ] Make and post the shorts for the public site-specific bookmarklets
  - The same steps. A site that blocks a headless recording is listed for a
    hand recording rather than skipped without a word.
    `siteSpecific_OctoPrint_ChangeGraphImage` is deprecated (11.23.2026) and
    gets no short.
  - `siteSpecific_GitHub_ShowFileSize` is posted, 11.15.2026:
    [Short - GitHub - Show File Size](https://www.youtube.com/shorts/cTCOnRGBT-0),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links
    it in place of the comment. `.videos/support/record-show-file-size.mjs`
    dresses the page per `## Video Masking` (since 11.14.2026) and shot the
    recording again on 11.15.2026; `make-short.jsx` then built and rendered
    the MP4 from it, replacing the undressed 11.12.2026 render, and every beat
    was checked against the masking table before the upload. Its GIF is
    posted to Giphy, 11.15.2026, with the short as its source, and is in the
    `Bookmarklets` collection, 11.15.2026.
  - `siteSpecific_YouTube_ShowShortReleaseDate` is posted, remade 11.16.2026:
    [Short - YouTube - Show Short Release Date](https://www.youtube.com/shorts/mMW_1TJUJa0),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links
    it. It replaces the first short of the same day, `wSBBxlRVyKs`, which was
    recorded on a page showing another bookmarklet's short, so its frames
    named and showed that bookmarklet and only the date belonged to this one.
    Every short matches the bookmarklet it is named for, so it was remade.
    - The remake is recorded by `.videos/support/record-show-short-release-date.mjs`
      on the same page, signed out, dressed before the page draws: the
      playing video is under a placeholder graphic, the title and channel
      read `Sample Short` and `Sample Channel`, the avatars are plain, and
      the sign-in button is not drawn. Its guard refuses a recording it could
      not dress.
    - It runs 9.4 seconds, so it is one video, with the date on screen for 67
      of its 94 frames. Every frame of the recording, the MP4 and the GIF was
      checked against the masking table, for a login screen and for another
      bookmarklet's name before the upload.
    - Its GIF is a new post for the new short, so the rule against posting a
      GIF twice does not apply. It is posted to Giphy, 11.16.2026, with the
      new short as its source, and is in the `Bookmarklets` collection,
      11.16.2026.
    - The first short and its GIF stay up until the maintainer deletes them
      by hand, which also takes the old GIF out of the collection.
  - `siteSpecific_GoogleMaps_CustomMearsureDistance` is posted, remade
    11.19.2026:
    [Short - Google Maps - Custom Mearsure Distance](https://www.youtube.com/shorts/snJ8bXCJS6w),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links
    it. It replaces the first short, `hDZ6-BE33no` (11.18.2026), which drew
    one line and then held its last frame for over three seconds.
    - The remake is the maintainer's: the Grand Canyon in the map's satellite
      view, the canyon measured rim to rim at its widest, then a triangle
      area with each side measured, then a path down the river, seven lines
      in all.
    - It is recorded by `test-bm.js --short` in the harness's own browser,
      signed in to nothing. The site's sign-in button, its area card and its
      search chips are taken off the page before the recording, and checked
      absent after it.
    - It runs 14.5 seconds, so it is one video. Something new is drawn every
      second and a half, and it ends on a second and a half of the finished
      map, with no still of two seconds anywhere. Every frame of the
      recording, the MP4 and the GIF was checked for a login screen and for
      another bookmarklet's name before the upload.
    - Its GIF is a new post for the new short, posted to Giphy, 11.19.2026,
      with the new short as its source, and is in the `Bookmarklets`
      collection, 11.19.2026.
    - The first short and its GIF stay up until the maintainer deletes them
      by hand, which also takes the old GIF out of the collection.
- [ ] Make and post the shorts for the signed-in site-specific bookmarklets:
  ChatGPT and Gmail
  - From the launcher's sign-in where it has one, otherwise from the
    maintainer's hand recordings. List the ones still without a recording.
  - A run renders these and stops before posting. The maintainer checks each
    for an account name, address, avatar, conversation or message in view,
    and posts it.
  - `siteSpecific_ChatGPT_NavigateAnswers.js` was rewritten on 11.23.2026,
    so record it as it is now. `siteSpecific_ChatGPT_ResizePrompt.js` is
    deprecated (11.23.2026) and gets no short.
  - The three Gmail bookmarklets are tested by hand (11.23.2026): no run
    opens their page, so each short is the maintainer's own recording.
- [ ] `update-short-chatgpt-paste-ready`: Remake and repost the
  `ChatGPT - Paste Ready Bookmark Response` short, so it shows the inserted
  Bookmarklet button rather than the page's own copy button
  - **Issue**: The short the README entry links, and the GIF posted from it,
    show the bookmarklet being driven from ChatGPT's own copy button on the
    answer toolbar. `JSFormatted/siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js`
    no longer works that way: it inserts its own button into
    `.turn-action-buttons`, labelled by `buttonTextChatGPTPasteReadyBookmark`
    and carrying `data-paste-ready-bookmark` and the title
    `Copy as bookmarklet`, and it skips the page's copy buttons through
    `skipCopySelector`. The entry in `test-bm.json` drives the bookmarklet by
    clicking `[data-paste-ready-bookmark]`, so the posted video now shows a
    step the bookmarklet does not take, and a viewer following it would click
    the one control the bookmarklet deliberately passes over.
  - **Goal**: Record the bookmarklet as it behaves now, with the inserted
    Bookmarklet button as the control that is clicked, render the MP4 and make
    the GIF from it, and post both: the short to the `Bookmarklet Shorts`
    playlist and the GIF to Giphy with the new short as its source and an add
    to the `Bookmarklets` collection, the way the remade Google Maps and
    YouTube shorts in this section were. Then put the new short's link in the
    README entry's video block in place of the one it carries, leaving the
    commented demo line as it is. The recording and the render follow
    `## Video Masking` and `## Create and Post Short` in the repository's
    constants: no login screen in any frame, no account name, avatar or real
    conversation, no still of two seconds, and the GIF newer than the MP4 it
    is made from. The bookmarklet's own `test-bm.json` entry runs on the
    `self-test-answer` fixture rather than a signed-in page, so a recording
    can be dressed before it is shot rather than masked afterwards. The short
    this replaces stays up until the maintainer deletes it, which also takes
    its GIF out of the collection.
  - **Done when**: The README entry's short line links the new upload, the new
    MP4 and GIF are the newest renders for this bookmarklet with the GIF newer
    than the MP4, the GIF is in the `Bookmarklets` collection, and every frame
    of the recording, the MP4 and the GIF has been checked against the masking
    table before either upload.
  - **Evidence**: `.user-feedback/img/update-short-chatgpt-paste-ready.png` (local only; the answer
    toolbar with the page's copy button struck through and the inserted
    Bookmarklet button marked as the one to use)
- [ ] `dom_Clipboard_CopyTableAsCsv.js`: make and post its short, `Short - Clipboard - Copy Table As CSV`, and its GIF, then put the video block in place of its README entry's comment
  - 12.07.2026: the bookmarklet was built, gisted and documented in its own
    item this run, and its short could not be made in the same run because
    `## Create and Post Short` in the constants allows one short a run and this
    run's was the first open Media item above. It is the one way a bookmarklet
    added now reaches this section, which the opening paragraph of this file
    covers. Its page is `test/fixtures/pages/table.html`, this repository's
    own, so nothing real is on screen and the recording needs no mask beyond
    the `Try these on this page` block, which names two other bookmarklets.
- [ ] `dom_Clipboard_CopyCodeBlocks.js`: make and post its short, `Short - Clipboard - Copy Code Blocks`, and its GIF, then put the video block in place of its README entry's comment
  - 12.09.2026: the bookmarklet was built, gisted and documented in its own item
    this run, and its short could not be made in the same run because
    `## Create and Post Short` in the constants allows one short a run and this
    run's was the first open Media item above. Its page is
    `test/fixtures/pages/code.html`, this repository's own, so nothing real is
    on screen and the recording needs no mask beyond the `Try these on this
    page` block, which names two other bookmarklets.
- [ ] `dom_Clipboard_QuoteSelectionWithSource.js`: make and post its short, `Short - Clipboard - Quote Selection With Source`, and its GIF, then put the video block in place of its README entry's comment
  - 12.09.2026: queued for the same reason as the item above it. Its page is
    `test/fixtures/pages/article.html`, this repository's own, and the
    recording needs no mask beyond that page's `Try these on this page` block,
    which names six other bookmarklets.
- [ ] `dom_Form_SaveFormDraft.js`: make and post its short, `Short - Form - Save Form Draft`, and its GIF, then put the video block in place of its README entry's comment
  - 12.12.2026: the bookmarklet was built, gisted and documented in its own item
    this run, and its short could not be made in the same run because the
    `media_Video_ForcePictureInPicture.js` item above carries a
    `Waiting on the maintainer:` line, which stops every short until the
    maintainer removes it, as `## Create and Post Short` in the constants says.
    Its page is `test/fixtures/pages/form.html`, this repository's own, so
    nothing real is on screen and the recording needs no mask beyond the
    `Try these on this page` block, which names four bookmarklets.
- [ ] `dom_Form_AllowPaste.js`: make and post its short, `Short - Form - Allow Paste`, and its GIF, then put the video block in place of its README entry's comment
  - 12.12.2026: queued for the same reason as the item above it. Its page is
    `test/fixtures/pages/form.html`, whose `#locked_box` is the page refusing
    the clipboard and the right click, which is what the short has to show, and
    the recording needs no mask beyond that page's `Try these on this page`
    block.
- [ ] `dom_Clutter_ReaderView.js`: make and post its short, `Short - Clutter - Reader View`, and its GIF, then put the video block in place of its README entry's comment
  - 12.19.2026: the bookmarklet was built, gisted and documented in its own item
    this run, and its short could not be made in the same run because
    `## Create and Post Short` in the constants allows one short a run and this
    run's was the first open Media item above. Its page is
    `test/fixtures/pages/sidebar.html`, this repository's own, so nothing real
    is on screen. Its `Try these on this page` block names three other
    bookmarklets and sits inside the article the bookmarklet keeps, so unlike
    the pages above it the block is still on screen in the column once the
    bookmarklet has run, and is what the recording has to mask.

- [ ] `dom_Create_TermDefinitionFlashCards.js`: make and post its short, `Short - Create - Term Definition Flash Cards`, and its GIF, then put the video block in place of its README entry's comment
  - 12.23.2026: the bookmarklet was built, gisted and documented in its own item this run, and
    its short could not be made in the same run because `## Create and Post Short` in the
    constants allows one short a run and this run's was the first open item of this section.
    Its page is `test/fixtures/pages/glossary.html`, this repository's own, so nothing real is
    on screen, and the recording needs no mask beyond that page's `Try these on this page`
    block, which names four other bookmarklets.
- [ ] `dom_Text_WordCount.js`: make and post its short, `Short - Text - Word Count`, and its GIF, then put the video block in place of its README entry's comment
  - 12.24.2026: the bookmarklet was built, gisted and documented in its own item this
    run, and its short could not be made in the same run because
    `## Create and Post Short` in the constants allows one short a run and this run's
    was the owed one from the top of this section. Its page is
    `test/fixtures/pages/article.html`, this repository's own, so nothing real is on
    screen, and the recording needs no mask beyond that page's `Try these on this
    page` block, which names seven other bookmarklets. The figures the panel shows are
    the page's own, so the block being detached changes them, and a recording config
    reads them back rather than the tracked entry's.
- [ ] `dom_Search_FindAndReplaceText.js`: make and post its short, `Short - Search - Find And Replace Text`, and its GIF, then put the video block in place of its README entry's comment
  - 12.26.2026: the bookmarklet was built, gisted and documented in its own item this run,
    and its short could not be made in the same run because `## Create and Post Short` in
    the constants allows one short a run and this run's was the owed one from the top of
    this section. Its page is `test/fixtures/pages/article.html`, this repository's own, so
    nothing real is on screen, and the recording needs no mask beyond that page's `Try these
    on this page` block, which names seven other bookmarklets. The words the short replaces
    are the page's own, so the block being detached changes what a count reads, and a
    recording config types its own find and replace rather than reusing the entry's.
- [ ] `dom_Parse_PrettyPrintJson.js`: make and post its short, `Short - Parse - Pretty Print Json`, and its GIF, then put the video block in place of its README entry's comment
  - 12.28.2026: the bookmarklet was built, gisted and documented in its own item this run,
    and its short could not be made in the same run because `## Create and Post Short` in
    the constants allows one short a run and this run's was the owed one from the top of
    this section. Its page is `test/fixtures/pages/api.json`, this repository's own and the
    first fixture here served as a response rather than as a page, so nothing real is on
    screen and there is no `Try these on this page` block to detach: a raw response carries
    no markup of its own. What the short has to show is the response as the browser serves
    it and then the tree over it, so the recording opens on the raw text before the first
    run.
- [ ] `window_Style_StrikethroughSelectedText.js`: make and post its short, `Short - Style - Strikethrough Selected Text`, and its GIF, then put the video block in place of its README entry's comment
  - 12.29.2026: the bookmarklet was built, gisted and documented in its own item this run,
    and its short could not be made in the same run because `## Create and Post Short` in
    the constants allows one short a run and this run's was the owed one from the top of
    this section. Its page is `test/fixtures/pages/article.html`, this repository's own, so
    nothing real is on screen, and the recording needs no mask beyond that page's `Try these
    on this page` block, which names seven other bookmarklets and this family among them.
    What the short has to show is a key combo rather than a click, so the recording presses
    the three keys one at a time with the sentence selected, as the entry does.
- [ ] `window_Style_ClearSelectedTextStyle.js`: make and post its short, `Short - Style - Clear Selected Text Style`, and its GIF, then put the video block in place of its README entry's comment
  - 12.29.2026: queued for the same reason as the item above it, and the harder of the two
    to record: a bookmarklet that takes styling off has nothing to show until something has
    put styling on. Its entry already runs the bold and highlight bookmarklets first, so the
    recording can do the same - but both are named in that page's `Try these on this page`
    block, which is detached, and neither may be named anywhere else in frame, so what the
    recording shows is the styled text appearing and then going rather than the bookmarklets
    that wrote it.
- [ ] `dom_Note_PersistentHighlights.js`: make and post its short, `Short - Note - Persistent Highlights`, and its GIF, then put the video block in place of its README entry's comment
  - 12.29.2026: queued for the same reason as the two items above it. Its page is
    `test/fixtures/pages/article.html`, this repository's own, and the recording needs no
    mask beyond that page's `Try these on this page` block. What the short has to show is
    the round trip rather than the highlight: a highlight made, the bookmarklet turned off
    so the mark comes off with it, and the bookmarklet run again so the highlight is laid
    back on a page that had lost it. A `--short` run cannot reload a page, so the second run
    is what stands in for the next visit, and the panel's own line - "Laid 1 of 1 saved
    highlight(s) back" - is what says the storage was read rather than the mark never
    having gone.
- [ ] `window_URI_CleanTrackingParams.js`: make and post its short, `Short - URI - Clean Tracking Params`, and its GIF, then put the video block in place of its README entry's comment
  - 12.31.2026: the bookmarklet was built, gisted and documented in its own item this run,
    and its short could not be made in the same run because `## Create and Post Short` in
    the constants allows one short a run and this run's was the owed one from the top of
    this section. Its page is this repository's own, so nothing real is on screen, and what
    the short has to show is the address bar rather than the page: a practice page opened
    with a query of tracking parameters, the run, and the same page afterwards with the
    parameters gone. A `--short` run reads the address off the entry, so the recording opens
    on a url carrying them, and the panel's own line naming each parameter it removed is what
    says the address bar changed rather than only the panel.
- [ ] `window_URI_CopyMarkdownLink.js`: make and post its short, `Short - URI - Copy Markdown Link`, and its GIF, then put the video block in place of its README entry's comment
  - 12.31.2026: queued for the same reason as the item above it. Its result is what lands on
    the clipboard and nothing on the page changes, so the recording is made with a `show`
    step, as `dom_Clipboard_ConvertPageToMarkdown`'s and
    `dom_Clipboard_MakeMdLinkList`'s were: the run, then the clipboard pasted into a drawn
    note, so the frames hold the link as a reader would paste it rather than only the panel
    saying it was copied.
- [ ] `window_URI_ShowQrCode.js`: make and post its short, `Short - URI - Show QR Code`, and its GIF, then put the video block in place of its README entry's comment
  - 12.31.2026: queued for the same reason as the two items above it, and the one of the
    three whose result is a picture rather than a line of text. What the short has to show is
    the code itself, large enough in frame to read, so the recording ends on the panel rather
    than on the page, and the panel's own line naming the version and the module count is what
    says the code was worked out for this address rather than drawn as an ornament. The code
    carries the practice page's own fixture address, which is this repository's, so nothing
    real is in it.
- [ ] `window_PageOffset_ScrollToPercent.js`: make and post its short, `Short - PageOffset - Scroll To Percent`, and its GIF, then put the video block in place of its README entry's comment
  - 01.02.2027: the bookmarklet was built, gisted and documented in its own item this run,
    and its short could not be made in the same run because `## Create and Post Short` in the
    constants allows one short a run and this run's was the owed one from the top of this
    section. Its page is this repository's own, so nothing real is on screen. What the short
    has to show is the page moving to a place the reader named, and the prompt it names it in
    is a native dialog, which films as a page nothing happens to: the recording needs a
    `show` step for the dialog and a page whose own scroll readout says where it landed, which
    `scroll.html` has - and that page closes with a line naming the page-down bookmarklet in
    all but its heading's words, so that line is detached with the `Try these on this page`
    block before anything is recorded.
- [ ] `window_Timer_FocusTimer.js`: make and post its short, `Short - Timer - Focus Timer`, and its GIF, then put the video block in place of its README entry's comment
  - 01.02.2027: queued for the same reason as the item above it. Its result is a countdown
    that moves on its own, so it is the rare one with nothing still in it to cut, and a short
    length typed into the prompt is what makes the whole run - the panel, the count, the pause
    and `Time is up` - fit inside fifteen seconds. The prompt is a native dialog, so the
    recording needs a `show` step for it as the item above does.

## X Posts

One post to X per new bookmarklet, announcing its gist. Each is posted through
the `cross-os-social` tool, with the recipe and the rules for posting kept
under `## Social Media Posting` in the repository's constants, and published
unattended once a run reaches its item. An item is done when X returns the
post's link; one that could not be posted stays open with the reason.
`.social/config.json` caps publishing at one post a run, so one item at a time
is queued into `## Current` and the rest wait their turn here. The
`media_Image_ImageGallery.js` item was queued on 12.06.2026 and posted on
12.07.2026, and the `media_Image_CopyImageList.js` item was queued on
12.07.2026 and posted on 12.08.2026. The `media_Video_PlaybackSpeed.js` item
was queued into `## Current` on 12.08.2026, the same run its short went up, so
the pair for that bookmarklet closed together, and it was posted on 12.09.2026.
The `media_Video_ForcePictureInPicture.js` item was queued into `## Current` on
12.09.2026 and posted on 12.12.2026, and the `media_Video_LoopSection.js` item
was queued on 12.12.2026 and posted on 12.13.2026, the same run its short went
up, so the pair for that bookmarklet closed together. The
`media_Video_FrameStep.js` item was queued on 12.13.2026 and posted on
12.19.2026, and the `media_Video_GrabFrame.js` item was queued that same run,
which is the one this section can give at a time, and posted on 12.21.2026. The
`media_Capture_ElementBounds.js` item was queued into `## Current` that same
run, which is again the one this section can give at a time, and posted on
12.23.2026. The `media_Capture_RecordingFrame.js` item was queued into
`## Current` that same run, which is again the one this section can give at a
time, and posted on 12.24.2026. No item was added beside it that run, because
the new bookmarklet it finished is a `dom_` one and the recipe's watch is
`JSFormatted/media_*.js`: a post here announces a media bookmarklet's gist, and
nothing drafted one for a file the watch does not match. The
`media_Audio_ListMediaSources.js` item was queued into `## Current` on
12.24.2026, which is again the one this section can give at a time, and was posted
on 12.26.2026, the run after the two that worked no item of this section. The
`media_Svg_ExportSvgs.js` item was queued into `## Current` that same run, which is
again the one this section can give at a time, and was the last this section held,
so it has no items again. It was posted on 12.28.2026, and no item was added beside
it that run: the new bookmarklet that run finished is a `dom_` one, and the recipe's
watch is `JSFormatted/media_*.js`, so `cross-os-social run` drafted nothing and
handled none. On 01.02.2027 this section held no item again and gained none: the three bookmarklets
that run finished are a `dom_` one and two `window_` ones, and the recipe's watch is
`JSFormatted/media_*.js`, which matches twelve files in the working tree and drafted
nothing (`handled: 0`), so the quiet run was the ordinary kind rather than a stale
watch. A new `media_` bookmarklet puts one back here; nothing else does.

## Demo Videos - paused

A full walkthrough per bookmarklet, made in After Effects through an MCP server
built for the job. This repository is where the server is proven: every demo is
made through it, and any step that still needs a hand in After Effects becomes
a change to the server.

- [ ] Build an After Effects MCP server, in a repository of its own, with a
  tool for every step the short script takes
  - Open and save a project; create a composition; import footage into a
    project folder; add a layer from footage or a composition; set its anchor
    point, scale and alignment; set the work area or time-stretch a layer;
    reorder layers; queue renders in Media Encoder and report when they finish.
  - Its first test is the short script: a short made through the server
    matches one made by the script.
- [ ] Settle the demo format before the first demo: length, frame size, how
  installing the bookmarklet is shown, and the opening and closing cards
- [ ] Remake the bookmarklet demos already on the channel through the server
  - List the channel's bookmarklet uploads first. The shorts made in the
    current format stay; every other bookmarklet upload is remade.
  - Each new demo replaces the old link in the README.
    `ChatGPT - Paste Ready Bookmark Response` links an old demo today.
    `OctoPrint - Change Graph Image` does too, and keeps it: it is
    deprecated (11.23.2026), so its demo is not remade.
- [ ] Make and post demos for the bookmarklets without one, a type at a time
  - Public, in the demos playlist, titled with the entry's heading. The
    description starts from the entry's and is rewritten for someone watching:
    what the bookmarklet is for, how to install it, and what to look for.
  - Uncomment the demo line in the entry's video block, with the new link.

## New Bookmarklets - DOM

Bookmarklets for working with a page's content and structure, filed under
`# DOM Bookmarklets` in the README. `dom_Clipboard_CopyTableAsCsv.js` was
queued into `## Current` on 12.06.2026 and finished on 12.07.2026; its
companion `dom_Clipboard_CopyTableAsMarkdown.js` and
`dom_Inspect_CopyElementSelector.js` were queued on 12.07.2026 and finished on
12.08.2026. The Markdown one went next to the CSV one because it reads a table
into the same grid of rows and columns, and the fixture table carrying spanned
cells was added for that reading; the selector one is now what writes the
`requires` selectors the entries here need, and `docs/testing.md` says so where
it explains them. The section's last two `Clipboard` items,
`dom_Clipboard_CopyCodeBlocks.js` and
`dom_Clipboard_QuoteSelectionWithSource.js`, were queued into `## Current` on
12.08.2026, both at once so that focus closes in one run rather than leaving
one item of it for a later batch to pick up out of order, and both were
finished on 12.09.2026. The first of them brought the practice pages a page of
code blocks, `test/fixtures/pages/code.html`, which is the first fixture here
holding a `pre` at all; the second reads a selection, so it runs on
`article.html` beside the bookmarklets that style one. The two `Form` items,
`dom_Form_SaveFormDraft.js` and `dom_Form_AllowPaste.js`, were queued into
`## Current` on 12.09.2026, both at once because both are read on a form and
`form.html` is the fixture either would be tried on. Both were finished on
12.12.2026, and that page grew what each is read on: the checkbox, the radios
and the four fields a draft has to leave out for the first, and `#locked_box`,
a page refusing the clipboard and the right click, for the second. The
`Clipboard` and `Form` runs are over, so `dom_Edit_ToggleDesignMode.js` and
`dom_Clutter_RemoveStickyElements.js` were queued into `## Current` on
12.12.2026: the first because it is what the section lists next and needs no
fixture of its own, the second because it is the bulk companion to the
`dom_Clutter_ClickToHide.js` already here and wants a page with a fixed header
to work on. `dom_Clutter_ReaderView.js` stayed here so the two larger clutter
items were not in one run. Both were finished on 12.13.2026: the first is read
on `article.html` as planned, and the second brought the practice pages
`sticky.html`, pinned at every edge, which is the first page here whose own bars
are meant to cover its text and the first a reading holds to doing it. The
clutter run being half over is what freed `dom_Clutter_ReaderView.js`, queued
into `## Current` on 12.13.2026 as this section's one item that turn: it reads a
page the way the un-fix one does, by what the page computes rather than by what
a site calls its parts, so the pair is worked while that reading is the recent
one. It was finished on 12.19.2026, and its page is `sidebar.html` rather than
`article.html`: the article there has furniture on three sides of it, so a
reading of what the bookmarklet hides is a reading of a navigation column as
well as of a header and a footer, and the navigation is what the scoring is
written for, being nearly all link text and therefore nearly no prose. The
short that would have closed the item is the one thing it did not do, and it is
queued under `## Short Videos` with the reason, as the opening paragraph of this
file covers. This section's remaining five items were the four listed below plus
the flash card item the feedback inbox brought in on 12.19.2026, and that flash
card item was queued into `## Current` on 12.21.2026 as this section's one item
that turn. It went first of the five because it is the only one that arrives
with the page shapes it has to read already settled and a done-when already
written, and because the picker it asks for brings a practice page of its own
rather than sharing one with an item beside it, so nothing is gained by holding
it for a pair. It was finished on 12.23.2026, with its own practice page,
`glossary.html`, holding the three shapes it reads. `dom_Text_WordCount.js` went
into `## Current` on 12.23.2026 as this section's one item that turn: finding
the main content when nothing is selected is the same reading
`dom_Clutter_ReaderView.js` settled here on 12.19.2026, by which block holds the
most text that is not link labels, so it was worked while that reading was the
recent one, and `article.html` was already the page for it. It was finished on
12.24.2026, and it reuses that reading rather than repeating it: the same walk
picks the block, and the figures then count every word the block holds, link
labels included, because a word count that left a link's words out would not be
the page's word count. Its short is the one thing the item did not do, and it is
queued under `## Short Videos` with the reason, as the opening paragraph of this
file covers. `dom_Search_FindAndReplaceText.js` went into `## Current` on
12.24.2026 as this section's one item that turn: its undo is the one thing it
wants that is not here yet, and `dom_Clutter_ReaderView.js` already holds the
shape of one - a stack of changes, each remembering the value and the priority the
page held, so an undo writes the page's own value back rather than removing a
property - so it is worked while that reading is the recent one, and
`article.html` is already the page for it. It was finished on 12.26.2026, and the
undo it took from there is the same stack with the page's own text in it rather
than the page's own style: each replace keeps every text node it rewrote, word for
word, so an undo writes the page's words back rather than a guess at them. Its
short is the one thing the item did not do, and it is queued under
`## Short Videos` with the reason, as the opening paragraph of this file covers.
`dom_Parse_PrettyPrintJson.js` went into `## Current` on 12.26.2026 as this
section's one item that turn: it is the next the section lists, and the one thing
it wants that is not here yet - a page served as JSON rather than as HTML - is
already something the fixture server can do, since it serves a `.json` file as
`application/json` and an entry can name a `contentType` of its own, so nothing
has to be built before it is worked. It was finished on 12.28.2026, and that is
exactly what its page turned out to be: `test/fixtures/pages/api.json`, the first
fixture here an entry opens as a response rather than as a page, which the browser
draws as one `pre` of raw text and which the entry names in `requires` as the shape
the bookmarklet reads. The tree is drawn with `textContent` and nothing else, so
the two strings the fixture holds that look like markup - a `b` element and an
`img` - are read back as the characters they are, and the entry counts both tags
inside the panel at zero rather than taking the row text as proof on its own.
`dom_Note_PersistentHighlights.js` was this section's last item, and it went into
`## Current` on 12.28.2026 with the two `window_Style_` items it is read beside,
which is the pair it had been waiting for: it wants a storage round trip, and what
it saves and lays back is the mark one of those bookmarklets writes into a
selection. It was finished on 12.29.2026, and the mark is the one those two settled:
a `span` carrying a background of its own, built through the CSSOM. Its own new
ground turned out to be not the storage but how a highlight is found again - by its
own words and by how many times those same words start earlier in the page, read off
a walk of the page's text nodes, which is the same `NodeFilter.SHOW_TEXT` walk
`dom_Search_FindAndReplaceText` settled here on 12.26.2026 - and what it refuses to
do, which is wrap a selection reaching over an element boundary: that is marked and
saved as one piece per text node, because a range across a boundary cannot be wrapped
without moving the page's own markup. Its panel got a row in `SEATED_PANELS` in
`test/pages.test.js` the same run, which is the first time a panel here was read by that
list before a review asked for it rather than after, and the reading earned its place: it
found the panel taking the click aimed at the practice article's `stop table` link, which
`test-bm.json` and the rest of `npm test` had both passed over. So this section had no
items left, and what filled it again is the only thing that does: a new `dom_`
bookmarklet proposed from outside. `clear-then-copy-markdown` came in from
`.user-feedback/` on 12.31.2026 and was queued into `## Current` the same day, as the
one item in that queue a reader asked for and the one whose two halves - the clutter
bookmarklet that hides an element and the Markdown one that copies the page whole - are
both already here. So the section is empty again. It fills when the next `dom_`
bookmarklet is proposed; nothing else puts one back.

## New Bookmarklets - Navigation

Bookmarklets for moving around a page or between pages, filed under
`# Navigation Bookmarklets` in the README. All six of its items were queued into
`## Current` on 01.02.2027, which emptied the section; it fills again when another
navigation bookmarklet is proposed.

## New Bookmarklets - Style

Bookmarklets that change how a page looks, filed under `# Style Bookmarklets`
in the README.

- [ ] `style_Theme_ForceDarkMode.js` - invert the page and re-invert images and
  video, toggled, remembered per host in `localStorage`
- [ ] `style_Font_ReadableText.js` - cap the line length near 70 characters,
  raise the line height and font size; toggled
- [ ] `style_Debug_OutlineElements.js` - outline every element, colored by
  depth, to see the box structure of a layout
- [ ] `style_Font_IdentifyFont.js` - hover any text for the font actually
  rendered, plus size, weight, line height and color
- [ ] `style_Color_PagePalette.js` - every color the page uses, as swatches
  sorted by how often each appears; click to copy the hex value
- [ ] `style_Grid_LayoutGridOverlay.js` - an 8px baseline and 12-column grid
  over the page, with the column count adjustable

## New Bookmarklets - Site Specific

Bookmarklets for one site each, filed under `# Site Specific Bookmarklets` in
the README. A site's markup is the part most likely to change, so every item
here lists its selectors in `requires`.

- [ ] `siteSpecific_ChatGPT_ResizeSidebar.js` - drag to resize the chat
  history sidebar, with the width remembered
- [ ] `siteSpecific_ChatGPT_AnswerAnchorLinks.js` - add an anchor link to each
  answer and show them, following the pattern of the two Stack Overflow anchor
  link bookmarklets
- [ ] `siteSpecific_ChatGPT_PinAnswerToSide.js` - pin an answer to a side panel
  that stays put while the conversation scrolls, with the pinned answers
  bookmarkable in the format `siteSpecific_ChatGPT_BookmarkResponse.js` uses
- [ ] `siteSpecific_ChatGPT_BookmarkMultipleResponses.js` - collect several
  copied responses in `sessionStorage`, then build one bookmark from all of them
  with an inserted button
- [ ] `siteSpecific_GitHub_SortRepoTableColumns.js` - click a column header in
  a repository's file table to sort by it; a companion to
  `siteSpecific_GitHub_ResizeRepoTableColumns.js`
- [ ] `siteSpecific_GitHub_AddApiColumns.js` - add columns to the file table
  from the REST API, as `siteSpecific_GitHub_ShowFileSize.js` does for size
  - Signed-out requests are limited to 60 an hour; show the remaining count
    rather than failing silently at the limit. It never asks for or stores a
    token to raise that limit.
- [ ] `siteSpecific_GitHub_MarkdownLivePreview.js` - a live preview beside the
  editor when editing a `.md` file on GitHub
- [ ] `siteSpecific_GitHub_ExpandAllConversation.js` - keep clicking "Load
  more" and the hidden-items buttons on a long issue or pull request until the
  whole conversation is on the page
- [ ] `siteSpecific_Gmail_SaveSettingsButtonAtTop.js` - copy the Save Changes
  button to the top of Gmail's settings pages
- [ ] `siteSpecific_OctoPrint_FileManagerTable.js` - a sortable, file manager
  style table of uploaded files; the maintainer's local
  `_BASE - OctoPrint Add File Manager Like Table.txt` is the starting point
- [ ] `siteSpecific_YouTube_CopyTimestampLink.js` - copy a link to the video at
  the current playback time, with its title, as Markdown
- [ ] `siteSpecific_YouTube_TranscriptToMarkdown.js` - open the transcript
  panel and copy it as Markdown, each line linked to its timestamp
- [ ] `siteSpecific_YouTube_AddTimeMarkAnchors.js` - similar to
  [`siteSpecific_YouTube_AddTimeMarks.js`](JSFormatted/siteSpecific_YouTube_AddTimeMarks.js)
  but instead of `href` links for each time mark; use **as if** anchors links, where
  if clicked video goes to where the time mark label points without refreshing
  the page
- [ ] `siteSpecific_Stackoverflow_CopyAnswerAsMarkdown.js` - copy one answer as
  Markdown with its code blocks intact, plus the author, a link and the CC BY-SA
  attribution the license requires
- [ ] `siteSpecific_GoogleMaps_CopyCoordinates.js` - copy the map center from
  the URL's `@lat,lng,zoom` as decimal degrees and as degrees, minutes and
  seconds
- [ ] `siteSpecific_Wikipedia_CopyCitation.js` - copy a citation for the
  article in Markdown and APA, linked to the permanent revision (`oldid`)
  rather than the live page

## New Bookmarklets - Window

Bookmarklets for the window, the URL and the selection, filed under
`# Window Bookmarklets` in the README. The two `window_Style_` items,
`window_Style_StrikethroughSelectedText.js` and
`window_Style_ClearSelectedTextStyle.js`, went into `## Current` on 12.28.2026,
both at once and out of the order listed here, because the second is written
against the first: it has to find and take out whatever the family wrote inside a
selection, and the family is only complete once the strikethrough one exists, so
building it against four of the five would mean coming back to it. The DOM
section's last item went with them for the same reading: what a highlight saved
per URL lays back on a later visit is the mark one of these bookmarklets writes,
so the shape of that mark is settled once and serves all three. All three were
finished on 12.29.2026, and the mark they settled on is a `span` carrying a
background of its own, built with `createElement` and `style.setProperty` rather
than written as a style string: the shape is the one the highlight bookmarklet here
has always put on the page, so the clear one has a single rule to find, and building
it through the CSSOM is what lets the new one draw it on a site whose content
security policy refuses an inline style. The strikethrough one is the one mark of
the five that needs no style at all, which is why it went first and why it is the
smallest file of the three. The three `window_URI_` items that finish the family
`window_URI_AnchorHighlightedText.js` opened - `window_URI_CleanTrackingParams.js`,
`window_URI_CopyMarkdownLink.js` and `window_URI_ShowQrCode.js` - went into
`## Current` on 12.29.2026, all three at once because they turn on one reading:
what the address bar holds, and what a reader does with it. All three were finished on
12.31.2026, and the reading they settled is that the address is `location.href` and not
`document.baseURI`: a page carrying a `base` element answers the second with somewhere
else, which is right for resolving a link on the page and wrong for saying where the page
itself is, so the clean one, the Markdown one and the code all read the first. The QR one
is the largest file in this section and the only one here that works something out rather
than reading something off the page: the whole encoder is in it, for every version of the
code and the error correction level the code is read at, because a service that returned
the picture would be handed the address of every page the bookmarklet is used on. It was
checked against a second copy of the encoder written beside it, module for module over
every version, and each code it drew was read back the way a camera reads one: the
corner squares, the timing lines, the format and version bits by their own check digits,
and the bytes de-interleaved out of the grid with all their error correction remainders
zero and the address itself decoded back out of them. The two left here,
`window_PageOffset_ScrollToPercent.js` and `window_Timer_FocusTimer.js`, went into
`## Current` on 12.31.2026, both at once because between them they are the whole of what
this section had left rather than because they are read beside each other: the first is
the companion to `window_PageOffset_CustomPageDown.js` and reads the page the same way,
and the second draws a countdown overlay and has to say a reload clears it rather than
vanish unannounced. Neither is a `window_URI_` item, which is why they stayed while that
family was being settled. So this section has no items left; it fills again when a new
`window_` bookmarklet is proposed.

## New Category - Accessibility

A new `accessibility_` type for checking a page the way an accessibility
review would. Bookmarklets are an established tool in that field because they
run on any page, signed in or not, without installing anything.

The type is spelled out on purpose. The maintainer's README tooling finds a
type's section by turning the prefix into words, so `accessibility_` lands in
`# Accessibility Bookmarklets` with no change to that tooling, where `a11y_`
would land in `# A11y Bookmarklets`.

- [ ] `accessibility_Headings_ShowOutline.js` - the page's heading outline in a
  panel, with skipped levels and missing or multiple `h1`s flagged
- [ ] `accessibility_Images_ShowAltText.js` - label every image with its alt
  text, flagging missing alt, empty alt on an image that carries content, and
  alt text that is only a file name
- [ ] `accessibility_Focus_ShowTabOrder.js` - number every focusable element in
  tab order and flag positive `tabindex` values
- [ ] `accessibility_Text_TestTextSpacing.js` - apply the WCAG 1.4.12 text
  spacing (line height 1.5, paragraph spacing 2x, letter spacing 0.12em, word
  spacing 0.16em) and outline anything that clips or overlaps
- [ ] `accessibility_Color_CheckContrast.js` - click text to get its contrast
  ratio against its effective background, with AA and AAA results for its size
- [ ] `accessibility_Color_SimulateColorBlindness.js` - cycle protanopia,
  deuteranopia, tritanopia and achromatopsia with SVG color-matrix filters
- [ ] `accessibility_Landmarks_ShowLandmarks.js` - outline and label every
  landmark (`header`, `nav`, `main`, `aside`, `footer` and their `role`
  equivalents)
- [ ] `accessibility_Forms_ShowLabels.js` - show each form control's
  accessible name and flag the ones that have none
- [ ] `accessibility_Motion_StopAnimations.js` - stop CSS animations and
  transitions, freeze animated GIFs on their current frame, and pause
  autoplaying video
- [ ] `accessibility_Links_FlagVagueLinkText.js` - flag links whose text is
  "click here", "read more" and the like, and identical link text that points
  to different places

## New Category - Media

A new `media_` type for finding, controlling and capturing the media on any
page. The README's `# DOM Bookmarklets` section is about a page's content and
structure; these are about its images, video and audio as things to keep,
reuse or record, which makes them a category of their own.

Every item here was done on 11.30.2026 and moved to `## Complete`: the type,
with its README section and template, and its twelve bookmarklets, each built
with a scheduled test and posted as a gist. Their shorts wait in
`## Short Videos` and their posts to X in `## X Posts`. Four later fixes to
`media_Audio_SimpleProfanityFilter.js`, taken in from the maintainer's
feedback, were done on 12.09.2026 and moved there too.

## Browser Extensions

Some bookmarklets do more as a browser extension: an extension can run on
every page load rather than on a click, keep settings in its own storage
rather than the site's, take keyboard shortcuts the browser registers, and
inject styles a strict content security policy refuses a bookmarklet.
Browser plugins in the old sense (NPAPI) are gone from every current browser,
so a port means a WebExtension: Manifest V3 for Chrome and Edge, and
Firefox's WebExtensions.

Its one item, the `docs/extensions.md` survey, was queued into `## Current` on
11.26.2026 and finished on 12.02.2026. That document covers all 66 bookmarklets
in 17 rows and four verdicts, and names three ports worth making in order - the
selection marks, the page and video notes, the markdown converter - with the
GitHub repository table a fourth only if a shared API client and the reader's
own token are wanted. A port becomes an item here when the maintainer decides
to build one; the survey decides what would be built, not that anything is.

## User Use Only

Work the maintainer does by hand. Runs never work, check or queue anything in
this section.

## Complete

Finished items, archived from `## Current` with the `From:` line recording the
roadmap section each one came from.

<details>
<summary>Show Details</summary>

- [x] Put every README entry's `<!-- PASTE VIDEO HERE -->` comment below its
  gist paragraph, adding one where an entry had none
  - From: Short Videos
- [x] Add a `package.json` with Playwright as its one dependency, and ignore
  rules that a clone inherits
  - `"private": true`, and `playwright` (the library, not `@playwright/test`)
    under `devDependencies`, pinned to an exact version. Lockfiles are excluded
    by a global ignore rule on the maintainer's machine, so the pin in
    `package.json` is the only one a clone gets.
  - Scripts: `"test": "node test-bm.js --all"` and
    `"test:scheduled": "node test-bm.js --scheduled"`. The browser installs
    with `npx playwright install chromium`; nothing downloads one implicitly.
  - Ignore `node_modules/` and `test-results/`. The repository's `.gitignore`
    is not tracked today, because a global `.*` rule hides it. A `!.gitignore`
    line inside the file un-ignores it (measured: `git status` then lists it as
    `??`, so the ordinary commit picks it up and no `git add -f` is needed).
    Review the lines already in it first: they name local working files, and
    tracking the file publishes those names.
  - From: Test Harness
- [x] Write `test-bm.js`, so `node test-bm.js <name>` runs one bookmarklet in a
  real browser and reports pass or fail
  - Resolve `<name>` the way `bookmarklet.js copy` does: `name`, `name.js` or
    `JSFormatted/name.js`.
  - Check the file before any browser starts. Join it two ways: the space join
    `bookmarklet.js` uses (`/\s*\r?\n\s*/g` to one space), and a strict join
    that drops CR and LF with nothing in their place, which is what newline
    stripping in a URL field does. Parse both with `vm.Script` once the
    `javascript:` prefix is removed. A file that parses one way and not the
    other has a line that only works by accident; fail it and give the line
    number in the formatted file.
  - Percent-decode the joined code before running it, the way a `javascript:`
    URL is decoded. A modulo such as `i%16` decodes to a control character on a
    real bookmarks bar, and this is where that should surface.
  - Run it the way a browser runs a bookmarklet. The page's content security
    policy does not block the bookmarklet itself but does apply to what it
    adds, and `page.evaluate` matches that. Leave `bypassCSP` off, so a refused
    inline style or script is reported exactly as a user on that site would
    meet it.
  - Name the injected source with a `//# sourceURL=bookmarklet/<name>.js` tag,
    so an error's stack says whether it came from the bookmarklet or from the
    page. Only the bookmarklet's errors fail the test; the page's own console
    errors are recorded, not judged. Confirm the tag survives however the code
    ends up injected, with CDP `Runtime.evaluate` as the Chromium fallback.
  - Fresh browser context with no profile, a fixed 1280x720 viewport, dialogs
    dismissed unless configured, and popups closed and recorded.
  - Default safe run, for any bookmarklet with no `test-bm.json` entry: open
    `https://example.com/` (reserved for documentation, so there is nothing to
    break), run the bookmarklet once, wait a settle period, and pass when it
    parsed, ran and threw nothing.
  - Exit codes: `0` pass, `1` fail, `2` usage or configuration error. `--headed`
    and `--slow-mo <ms>` are for watching a run; neither is ever needed.
  - From: Test Harness
- [x] Add `test-bm.json`, the per-bookmarklet test configuration, with a JSON
  schema beside it
  - Keyed by bookmarklet name (the file name without `.js`). A
    `"$schema": "./test-bm.schema.json"` line gives editors completion and
    validation.
  - Properties: `url` (default `https://example.com/`); `scheduled` (boolean,
    default `false`); `requires`, the CSS selectors the bookmarklet depends on,
    checked before it runs; `steps`; `dialogs`, the answers to `alert`,
    `confirm` and `prompt` in the order they appear; `permissions`, such as
    `["clipboard-read", "clipboard-write"]`; `skip`, a reason string that lists
    the entry as skipped without running it; and `timeout` and `settle` in
    milliseconds.
  - `steps` run in order: `{ "run": true }` runs the bookmarklet (once, after
    load, when no step names it), plus `click`, `fill`, `press`, `wait` (ms or
    a selector) and `expect` (a selector that is `visible`, `hidden`, has a
    `count` or `text`, or a `clipboard` value).
  - A missing `requires` selector fails with
    `site changed: <selector> not found on <url>`. That message is what this
    whole harness exists to produce when a site redesigns underneath a
    bookmarklet.
  - Illustrative shape; the real entries are written under
    `## Test Configurations`:

    ```json
    {
      "$schema": "./test-bm.schema.json",
      "dom_Clutter_ClickToHide": {
        "url": "https://example.com/",
        "scheduled": true,
        "steps": [
          { "run": true },
          { "click": "h1" },
          { "expect": { "selector": "h1", "hidden": true } }
        ]
      },
      "siteSpecific_Example_DoSomething": {
        "url": "https://example.org/page",
        "requires": ["#selector-the-bookmarklet-reads"],
        "dialogs": [{ "accept": true, "text": "42" }],
        "scheduled": false
      }
    }
    ```

  - From: Test Harness
- [x] Add `--all`, `--scheduled` and `--list`, with a report a scheduled task
  can act on
  - `--all` runs every file in `JSFormatted/`, configured or not.
    `--scheduled` runs only entries with `"scheduled": true`, which is all a
    cron job or Windows scheduled task has to call: `node test-bm.js
    --scheduled`. `--list` prints each bookmarklet and what a run would do with
    it (configured, default safe run, skip) without opening a browser.
  - One browser for the batch and a fresh context per bookmarklet, run one at a
    time.
  - Write `test-results/test-bm/<YYYY-MM-DD_HHMMSS>/report.json` and
    `summary.txt`, one line per bookmarklet with verdict, reason and duration.
    The last line sums the run up for anyone reading a log:
    `test-bm: 54 run, 51 passed, 2 failed, 1 skipped`.
  - Exit `0` when nothing failed (skips never fail a run), `1` when anything
    failed, `2` on a configuration error. Nothing in the scheduled path prompts
    or waits for input.
  - From: Test Harness
- [x] Decide the short's frame. YouTube files an upload as a Short only when it
  is square or taller than it is wide.
  - Square, 648x648. Both existing shorts were re-rendered at that size and
    posted again as Shorts on 2026-11-06.
  - From: User Use Only
- [x] Self-test the harness with fixture bookmarklets in `test/fixtures/`,
  run by `node --test`
  - One that passes; one that throws; one with a `//` comment; one with an
    `i%16` modulo; one with a missing semicolon between two lines; one whose
    page logs its own console error while the bookmarklet succeeds. Each
    asserts the verdict and the reason `test-bm.js` gives.
  - `npm test` runs these before the bookmarklets themselves.
  - From: Test Harness
- [x] **Practice Page Presentation**: Serve local fixture pages from a fake
  origin instead of `file://`
  - `page.route("https://fixtures.test/**", ...)` fulfilled from
    `test/fixtures/pages/` gives each fixture a real origin, so
    `localStorage`, the clipboard and `location` behave as they do on a site.
    It also needs no network and never changes.
  - `url` accepts `fixture:<file>.html` as shorthand for that origin.
  - The same pages are the deployed site's practice pages
    (`## Improve GitHub Pages Site`), so they stay presentable to a reader.
  - From: Test Harness
- [x] Write entries for the bookmarklets that work on any page: `dom_`, `nav_`,
  `style_` and `window_`
  - Use `fixture:` pages where `https://example.com/` lacks what the
    bookmarklet needs, such as tables, headings, a sidebar, a video or a form.
    It no longer serves an `h1` either, so a heading is one of them.
  - Assert the effect: an element hidden, text wrapped in `<b>`, a panel added,
    a clipboard value written. Mark each `"scheduled": true`; these never
    depend on a third-party site.
  - From: Test Configurations
- [x] Write entries for the public site-specific bookmarklets: GitHub, Stack
  Overflow, w3Schools, YouTube, Google and Google Maps
  - Each lists in `requires` every selector the bookmarklet reads, taken from
    its source rather than from memory.
  - Pick pages that load signed out and are unlikely to move, such as this
    repository's own GitHub page.
  - Mark `"scheduled": true` only where the page loads headless without a
    consent wall or bot check from this machine. YouTube and Google serve
    consent pages in some regions; an entry that cannot get past one is
    `scheduled: false` with the reason in `skip`.
  - From: Test Configurations
- [x] Run `node test-bm.js --all` once and file every failure as its own item
  under `## Existing Bookmarklets`, with `**Issue**` and `**Goal**` nested
  - The README's status line already says some existing bookmarklets may not
    work. This run is what turns that into a list of which ones.
  - Worked last of this batch on purpose. The run on 11.07.2026 failed 13 of
    54, and every one was a site-specific bookmarklet meeting a bare page
    rather than a defect, so the entries above come first and this run reports
    what is left.
  - From: Test Configurations
- [x] Practice Page Presentation 1
  - Three things a reader meets on the practice pages before they meet a
    bookmarklet: a heading level skipped on six of the nine, a table that
    scrolls the document sideways on a phone, and a readout that sits on top
    of the text it is reporting on.
  - **Issue**: Measured headlessly on 11.08.2026 at 1280x720 and 400x720, from
    `https://fixtures.test`. (1) The "Try these on this page" box is an `<h3>`
    above the page's first `<h2>`, so the outline runs h1 then h3 then h2 on
    `article.html`, `table.html`, `form.html`, `video.html`, `lazy.html` and
    `scroll.html`; `sidebar.html` escapes it only because `nav.side` carries
    its own `<h2>Contents</h2>` earlier. (2) `table.html` at 400px reports
    `scrollWidth` 446 against `clientWidth` 400, giving the document a
    horizontal scrollbar and clipping the Notes column mid-word. (3)
    `scroll.html` at 400px, scrolled to 900, has the opaque fixed `.readout`
    covering "Week 7: 1859 boardings, a market week." and "Week 8: 1996
    boardings, an ordinary week." outright; at 1280px `main` is narrow enough
    to clear it, so it is the narrow viewport only.
  - **Goal**: Resolve to [practice-page-presentation.prompt.md](.claude/prompts/practice-page-presentation.prompt.md)
  - From: Test Harness
- [x] No test pins the practice pages' presentation
  - **Issue**: `node test-bm.js --scheduled` proves the bookmarklets still work
    on these pages, and `test/harness.test.js` proves the harness reads them
    correctly, but nothing asserts the pages are fit to show a reader. All
    three defects above were present the moment the pages were committed and
    the suite stayed green. They are also the pages the deployed site will link
    to once `## Improve GitHub Pages Site` adds the gallery, so a regression
    here is public.
  - **Goal**: Add `test/pages.test.js` in the `node --test` style
    `test/harness.test.js` already uses, driving `playwright` directly and
    serving `test/fixtures/pages/` from `https://fixtures.test` the way
    `serveFixtures` in `test-bm.js` does. Load all nine pages at 1280x720 and
    400x720 and assert: one `h1` per page; the heading outline never skips a
    level going down; `documentElement.scrollWidth <= clientWidth`; the "All
    practice pages" link returns 200 and reaches the index; every link the
    index lists resolves; every form control has a visible label tied by
    `for`/`id`; each table has a caption and a header row; and no text run
    intersects a fixed overlay, measured with `Range.getClientRects()` per text
    node rather than element boxes. Add it to the `test` script in
    `package.json` beside `test:harness`, since `node --test` is pointed at one
    named file on purpose. The verification run's throwaway script did exactly
    this and its assertions are listed in
    `test-results/ui-ux-tester.agent/ui-ux-tester.log`; it was not promoted
    because it fails until the item above is fixed.
  - From: UI/UX Override - practice pages
- [x] `table.html`'s caption scrolls away with the table it titles
  - **Issue**: The `<caption>` sits inside the `<table>`, which sits inside the
    `.table_scroll` wrapper, so it is as wide as the table and scrolls with it.
    At 400x720, scrolling the eastern loop wrapper to its end leaves the title
    reading "y stop, an ordinary Tuesday" - it slides out of its own box exactly
    when a reader does the thing the wrapper exists to allow. The same string is
    also the wrapper's `aria-label`, so a screen reader announces it twice, once
    entering the region and once for the table.
  - **Goal**: Give the title one home. Either lift it out of the table into the
    wrapper and drop the `<caption>`, or keep the `<caption>`, drop the
    duplicate `aria-label` for `aria-labelledby` naming it, and hold it still
    with `position: sticky; left: 0` so it stays readable as the table scrolls
    under it.
  - From: UI/UX Override - practice pages read-through
- [x] The table wrapper is a keyboard stop at widths where nothing scrolls
  - **Issue**: `.table_scroll` carries `tabindex="0"` on every viewport. At
    1280x720 both wrappers measure `scrollWidth === clientWidth` at 696px, so
    the first Tab on `table.html` lands on a region that cannot scroll and rings
    the whole table before any link is reached. The ring itself is correct at
    both widths - 1px `outline-style: auto` hugging the box, not clipped by the
    wrapper's own overflow - so this is the stop existing, not how it looks.
  - **Goal**: Make the wrapper focusable only when it overflows, which is what
    the scrollable-region pattern asks for: set `tabindex` from
    `scrollWidth > clientWidth` on load and on resize, and drop `role="region"`
    with it so an unscrollable box is not announced as a landmark either.
  - From: UI/UX Override - practice pages read-through
- [x] The readout's 140px inset is applied far wider than it does any work
  - **Issue**: The `@media (max-width: 909px)` block does two things - narrows
    the readout to 124px and 13px, and insets `header.page`, `main` and
    `footer.page` 140px on the right. Sweeping `scroll.html` at offset 1234 from
    909px down to 380px in 10px steps, with the inset dropped and the narrowed
    readout kept, the first width at which any text run meets the readout is
    509px. From 519px to 909px the inset prevents nothing and costs the text
    column 108px, 696px becoming 588px in one 1px step at the breakpoint. The
    narrowing itself is placed correctly: at 910px the unnarrowed readout's left
    edge is 728px, exactly the text column's box edge.
  - **Goal**: Split the query. Keep the readout narrowing at 909px, where it is
    measured to belong, and move the 140px inset to its own `max-width` near
    520px, where the sweep shows it starts doing work. Re-run the sweep after,
    and confirm the first covered width sits below the new breakpoint.
  - From: UI/UX Override - practice pages read-through
- [x] No test measures the band the readout breakpoint was moved for
  - **Issue**: `test/pages.test.js` measures 1280x720 and 400x720 only, so
    nothing exercises 820-909px - the band the breakpoint was moved to cover,
    and the band the item's own prompt would have left broken. A change to the
    breakpoint, to the readout's width, or to its text would not be caught.
  - **Goal**: Add a third viewport to `VIEWPORTS` in `test/pages.test.js`, a
    tablet width inside the band such as 880x720, and update the comment above
    it that currently names a desktop width and a phone width. Every existing
    test then runs across the band, the covered-text check at its scroll stops
    included. Do this after the item above, so the width pinned is the one the
    split query settles on.
  - From: UI/UX Override - practice pages read-through
- [x] Support bookmarklets for signed-in sites without keeping any sign-in in
  the repository
  - `"auth": "<site>"` names the sign-in an entry needs, such as `"chatgpt"`.
    Entries that share a sign-in share the name.
  - `test-bm.js` never signs in and never starts a signed-in browser itself.
    It loads the launcher module named by `TEST_BM_AUTH_LAUNCHER`, which must
    be an absolute path outside the repository, and asks it for a Playwright
    `BrowserContext` with `launch({ chromium, site })`. From there the entry
    runs as any entry does: the 1280x720 viewport, `fixture:` routes,
    `requires`, `steps`, the same injection and the same verdicts, and the
    harness closes the context when the entry ends.
  - The launcher, and whatever it signs in to, stays on the maintainer's
    machine: out of the repository and out of its documentation.
  - `node test-bm.js --sign-in <site>` calls the launcher's `signIn({ site })`
    and exits.
  - After a run, the harness calls the launcher's `signInState(states)` once,
    with `true` for each site whose entry reached its page signed in and
    `false` for each that was sent to sign in, so the launcher can say which
    sign-ins are missing. The harness itself sends no message about it.
  - `TEST_BM_AUTH_LAUNCHER` unset, or a launcher with no sign-in for the site,
    makes the entry a skip with the reason, never a failure, so a scheduled
    run on a machine without one stays green.
  - An entry with `auth` also gives `signedIn`, a selector only a signed-in
    page has, because a site such as ChatGPT serves a signed-out page on its
    own origin rather than redirecting. A page without it, or one that lands
    off the entry's origin as a sign-in page does, is a skip reading
    `signed out of <site>`, never a `site changed` failure.
  - An entry with `auth` runs read-only. Before a `click`, `fill` or `press`
    acts, the harness checks its live target, or the focused element for a
    `press` with no selector, and refuses the entry if that is a submit
    control, a `textarea`, a `contenteditable` element or anything inside a
    `<form>`: the places a site sends a message or saves a change. A control
    the bookmarklet adds outside them, such as its own search box, stays
    usable.
  - An entry with `auth` writes down nothing the page shows. Its report holds
    the verdict, the reason, selectors and counts, never page text, HTML, an
    ARIA snapshot, a screenshot, video, the page's console messages or what
    the clipboard holds, and an `expect` on `text` or `clipboard` fails
    without quoting what it found.
  - Its `url` names no conversation, message, order or account: a site's
    landing page, or an address from an environment variable once `url` reads
    one.
  - Done when `test/harness.test.js` holds a fixture with `auth` that skips
    with `TEST_BM_AUTH_LAUNCHER` unset, passes through a stub launcher, is
    refused for a `fill` inside a `<form>`, is a `signed out` skip when its
    `signedIn` selector is missing, and hands the stub the right
    `signInState`.
  - **Goal**: Resolve the maintainer's own launcher to
    [signed-in-sites.prompt.md](.claude/prompts/signed-in-sites.prompt.md).
  - From: Test Harness
- [x] `siteSpecific_YouTube_WatchRandomVideo.js` finds no videos on the home
  feed, so it opens nothing
  - **Issue**: It reads the home feed through
    `.yt-lockup-view-model__content-image`, which YouTube no longer serves. The
    entry fails with `site changed: .yt-lockup-view-model__content-image not
    found on https://www.youtube.com/`, and the class carries a `HOT-GLUE - may
    change` comment in the source saying this was expected.
  - **Goal**: Read what the signed-out home feed serves now, take the link from
    that, and keep the entry's `requires` naming whatever replaces it so the next
    redesign is reported the same way rather than as a silent no-op.
  - **Short**: once the entry passes, make the bookmarklet's short and post it
    as `## Short Videos` describes, built with the
    `adobe-after-effects-scripting` skill from the After Effects project the
    run's constants name.
  - In its recording, every thumbnail on the home feed is swapped for a
    generic cover graphic, a plain card with a placeholder title such as
    `Sample Video 3`, before the bookmarklet runs, and the video it opens plays
    with the sound off, so the short shows no one else's thumbnails and plays
    no one else's audio.
  - From: Existing Bookmarklets
- [x] Write two general-use After Effects skills at user level, outside this
  repository: `adobe-after-effects-scripting` and
  `adobe-after-effects-integrations`
  - `adobe-after-effects-scripting` is for automating After Effects and
    writing or editing its scripts: ExtendScript (`.jsx`, `.jsxbin`) and its
    ES3 limits, the `app` object model from projects and folders down to
    layers, properties and keyframes, undo groups, the render queue and
    `queueInAME`, running a script from outside (`AfterFX.exe -s` and `-r`),
    `aerender`, and expressions.
  - `adobe-after-effects-integrations` is for what runs beside or inside After
    Effects: CEP panels, and UXP where the installed version has it; C++
    effect and AEGP plugins built on the After Effects SDK; and MCP servers or
    other bridges that let an outside program drive it.
  - Each description says where the other begins, so a request loads one of
    them: code After Effects runs is scripting, and a component that loads
    into After Effects or drives it from outside is integrations. An MCP
    server's tools are integrations; the ExtendScript they send is scripting.
  - General use means nothing from this repository or the maintainer's
    project in either skill: no frame sizes, folders, compositions, paths or
    accounts. The short script below and `## Social Media Posting` keep those,
    and the examples use placeholder names.
  - Written before the short script below, the scripting skill's first use.
    The After Effects MCP server under `## Demo Videos - paused` is the
    integrations skill's.
  - Done when each loads in a session opened outside this repository, is
    chosen for a request in its own area and not for one in the other's, and
    states nothing about After Effects that the scripting guide or the SDK
    documentation does not.
  - From: Short Videos
- [x] Write the short script: an ExtendScript (`.jsx`) file kept beside the
  After Effects project, outside version control, that builds one
  bookmarklet's short and queues its renders
  - It takes the bookmarklet's name. `AfterFX.exe -s` runs a script string, so
    a run can set the name and then `$.evalFile` the script.
  - A new composition named after the bookmarklet: 648x648, 10 fps, duration
    `0:00:10:00`. A square frame is what makes YouTube file the upload as a
    Short.
  - Import the recording into the project's folder for source GIFs.
  - Add the project's stamp border composition as a layer: anchor point
    centered, uniform scale 25%, aligned to the composition's top right.
  - Add the recording as a layer: anchor point centered, aligned to the
    composition's center both ways, and moved to the bottom of the layer
    stack, below the stamp border.
  - The length follows the recording. One shorter than ten seconds sets the
    work area to the recording layer, so the render ends with it. A longer one
    is time-stretched (`layer.stretch`) to end at `0:00:10:00`.
  - Render an H.264 MP4 through After Effects' own output module, at its
    highest-bitrate H.264 template, then make the animated GIF from that MP4
    outside After Effects; both are named after the bookmarklet. Save the
    project. `queueInAME` was the first plan, but Media Encoder gives every
    item it queues its most recently used preset, so one call cannot make
    both formats.
  - The script reports what it did as JSON, which needs After Effects'
    **Allow Scripts To Write Files And Access Network** preference.
  - Running it again for the same bookmarklet replaces that composition rather
    than adding a second one.
  - Check it against the two shorts already made: `dom_Note_TakePageNotes`, a
    9.7-second recording kept at its length, and
    `siteSpecific_chatGPT_PasteReadyBookmarkResponse`, 26.5 seconds played in
    10. The script's renders match them in size, frame rate and length.
  - Post a short with its `https://www.youtube.com/shorts/<id>` link, and
    confirm that link opens as a Short rather than redirecting to the watch
    page.
  - From: Short Videos
- [x] **Important**: never ship a bookmarklet that does anything that could
  pass for malicious, and make the harness refuse one that tries
  - The rule, stated in the README and in `AGENTS.md`: a bookmarklet never
    reads or writes cookies, never reads storage it did not write itself,
    never sends anything from the page to another host, and never loads code
    from anywhere at run time.
  - Keeping its own data in the page's `localStorage` or `sessionStorage`
    (notes, settings, column widths) is fine, and 14 bookmarklets do it
    today. The README says once that the site's own scripts can read that
    storage, so nothing private belongs in it.
  - `test-bm.js` fails a bookmarklet that touches `document.cookie`, calls
    `eval` or `new Function`, adds a `<script>` with a `src`, or makes a
    request to a host other than the page's own, unless its entry names that
    host in a new `network` list with the reason. The three GitHub
    bookmarklets that call `api.github.com` declare it. The source is checked
    before any browser starts, and the run records every request whose stack
    passes through the bookmarklet's `sourceURL`, the way its errors are told
    apart from the page's.
  - `dom_Clipboard_ConvertPageToMarkdown.js` loads `turndown` and its GFM
    plugin from unpkg each time it runs. Bundle them into the bookmarklet, or
    pin them with Subresource Integrity hashes, so what runs is what was
    reviewed.
  - From: Test Harness
- [x] Add `--capture` and a `capture` property: a screenshot before and after
  the bookmarklet runs, and a video of the whole entry
  - Fixed viewport, fixed steps, and no clock or random value rendered into the
    page by the harness, so two captures of an unchanged bookmarklet match.
  - The report lists each artifact path and the time offset at which every step
    started, so a clip can be cut to the moment the bookmarklet ran without
    anyone scrubbing through it.
  - A failure always keeps its after screenshot, captured or not, except in an
    entry with `auth`, which captures nothing: a signed-in page shows the
    account and what it holds.
  - These captures are also the footage for `## Short Videos`.
  - From: Test Harness
- [x] **Size Column Drop**: `siteSpecific_GitHub_ShowFileSize.js` writes only
  part of the file sizes the first time a directory loads
  - **Issue**: File size data is sometimes partially written into the updated
    table, on the first load of a directory. The cause was never found.
  - **Goal**: Write a `test-bm.json` entry that loads a directory page cold and
    counts the size cells against the rows, so the partial write is a verdict
    rather than a sighting. Fix what the entry then shows, and close the issue
    with `Fixes #1`.
  - Measured on 11.08.2026, signed out and headless, on this repository's own
    root: the size column header is added and ten of the twelve rows get a size
    cell, so the partial write reproduces without a signed-in session.
  - <https://github.com/isocialPractice/bookmarklets/issues/1>
  - From: Existing Bookmarklets `->` From the Open Issues
- [x] `siteSpecific_GitHub_ShowFileSize.js` writes no file sizes when the repo
  root is reached from the navigation path
  - **Issue**: Viewing the repo root from the tree view and then clicking the
    repo root link in the navigation path above the table leaves the sizes
    unloaded. It appears to happen only on the first navigation to the root.
  - **Goal**: Give the entry a step that clicks the navigation path's root link
    from a tree view, then expects a size in every row. Fix what it shows, and
    close the issue with `Fixes #2`.
  - <https://github.com/isocialPractice/bookmarklets/issues/2>
  - From: Existing Bookmarklets `->` From the Open Issues
- [x] Write entries for the ChatGPT and Gmail bookmarklets, each with `auth`,
  `signedIn` and `"scheduled": false`, and for the Amazon one as a guest
  - Three of the five failures the 11.08.2026 `--all` run reported are the
    ChatGPT and Gmail bookmarklets meeting `https://example.com/`, which is
    the absence of an entry rather than a fault.
  - `siteSpecific_Amazon_HideVideoPauseIcon.js` hides the
    `vjs-big-play-button` a guest meets on any product page with a video, so
    its entry has no `auth`, lists that class in `requires`, and is scheduled
    by the rule the other public site-specific entries follow.
  - For each signed-in site, record whether the run's browser stays signed
    in; it reports `navigator.webdriver` true. A site that challenges or signs
    it out is a skip with that reason, not a failure, and the missing sign-in
    reaches the maintainer through `signInState` alone.
  - **Goal**: Resolve the sign-ins through
    [signed-in-sites.prompt.md](.claude/prompts/signed-in-sites.prompt.md).
  - From: Test Configurations
- [x] Let `url` read an environment variable, as in `"url": "$OCTOPRINT_URL"`,
  and write the OctoPrint entry with it
  - OctoPrint runs on a printer on the maintainer's own network, so its address
    does not belong in the repository. An unset variable is a skip.
  - The address a variable holds never appears in a reason, `report.json`,
    `summary.txt` or `failure.md`; each names `$OCTOPRINT_URL` in its place,
    so a pasted log or an assistant reading the report never learns it.
  - From: Test Configurations
- [x] Size Column Drop 1
  - **Issue**: On one walk in five, clicking into `JSFormatted` from the
    repository root left the tree listing with no `Size` header, no
    `[data-file-size]` cell in any of its 54 file rows, and the
    `parent directory ..` row still at `colspan="3"` with no
    `data-file-size-widened` marker. It stayed that way for the thirty seconds
    the page was watched, and the address never changed again, so nothing was
    going to write the column. The other four walks of the same three states
    were correct in every respect, and the poll does put the column back when
    the listing is replaced under it, so this is the narrower case where the
    pass that was meant to write it found the listing mid-replacement.
  - **Goal**: Resolve to
    [size-column-drop.prompt.md](.claude/prompts/size-column-drop.prompt.md)
  - From: Existing Bookmarklets `->` From the Open Issues
- [x] `siteSpecific_GitHub_ShowFileSize.js` writes an empty Size column once
  GitHub's API refuses, and keeps it
  - **Issue**: The API allows a signed-out reader sixty requests an hour and
    this bookmarklet spends two per directory. Past the limit it answers 403
    with a JSON object, which `getAPIJSON` parses happily, so `addSizeCol`
    writes the header and a cell in every row with nothing in any of them.
    `columnWasDropped` then reads the header's presence as a column that is
    fine, so the sizes never arrive even after the limit resets. Measured
    against a faked 403: header present, 54 cells, 0 of 54 filled, unchanged
    once the API answered again.
  - **Goal**: Resolve to
    [size-column-blank-when-api-refuses.prompt.md](.claude/prompts/size-column-blank-when-api-refuses.prompt.md)
  - From: UI/UX Override - ShowFileSize size column
- [x] `siteSpecific_GitHub_ShowFileSize.js` leaves a second poll running when
  it is pasted twice
  - **Issue**: Each paste ends with its own `checkForChangeDir()` and nothing
    stops the one before it. Measured: a directory change costs two requests
    to `api.github.com` after one paste and three after two. The column itself
    stays single, which is what this run checked, but the repository's rule is
    that a second run reuses what the first added rather than stacking a copy,
    and the extra request brings the hourly limit nearer.
  - **Goal**: Mark the running poll with a `window` key carrying the file's
    `--__-unlikely_-_name-__--` infix, the way the other files here mark what
    they have put on a page, and have a later paste leave it alone. Stated as
    the last point of
    [size-column-blank-when-api-refuses.prompt.md](.claude/prompts/size-column-blank-when-api-refuses.prompt.md).
  - From: UI/UX Override - ShowFileSize size column
- [x] `--capture` writes an "after" screenshot taken before the bookmarklet has
  done anything
  - **Issue**: `runBookmarklet` in `test-bm.js` takes the after shot the
    instant the injection call returns. A bookmarklet that works
    asynchronously has changed nothing by then. For
    `siteSpecific_GitHub_ShowFileSize`, which waits a second and then fetches,
    `before.png` and `after.png` are the same file byte for byte, and neither
    shows the size column. The video of the entry does show it.
  - **Goal**: Take the after shot once the entry's steps have run rather than
    when the injection returns, so the pair is worth the bytes it costs. The
    shots are also what `## Short Videos` draws on, so the one that shows the
    result is the one worth keeping.
  - From: UI/UX Override - ShowFileSize size column
- [x] A table listing with no header row gets size cells and no heading
  - **Issue**: `addSizeCol` gives every listing row a size cell whether or not
    the rows it was handed include a header row, so a table listing whose
    header row is missing ends up with a column and nothing naming it. With
    `api.github.com` answered 403, `refused()` writes 54 empty cells and no
    heading - measured `{"headings":0,"cells":54,"filled":0}`, unchanged over
    44 seconds - which is the unexplained blank column the `Size (rate limited)`
    heading was added to remove, back in the one state with no heading to put it
    in. With the API answering, the sizes are written and
    `columnNeedsWriting()` keeps reading the missing heading as a listing that
    needs fetching again: 7 requests to `api.github.com` in 92 seconds for a
    directory already on the page and already written into it. `writeWaits`
    then runs out and `nextTryAt` becomes `Infinity`, so putting the header row
    back never brings the heading back - measured 0 headings for a further 60
    seconds, until the address changed. Put the header row back inside those 92
    seconds and the column does return on its own, which is the case this run's
    repair was raised about and which passes.
  - **Goal**: Resolve to [size-column-headerless-listing.prompt.md](.claude/prompts/size-column-headerless-listing.prompt.md)
  - From: UI/UX Override - ShowFileSize headerless listing
- [x] Let an entry answer a host with a chosen status and body, and edit the
  page mid-run, so these states stop needing a person
  - **Issue**: none of what this run verified is reachable by
    `node test-bm.js`. The harness cannot make `api.github.com` refuse and
    cannot replace a listing while an entry runs, so the refusal heading, the
    wait schedule, the replaced listing and the double paste were all checked
    with a scratch Playwright driver that no suite runs. The entry passes
    either side of the defect above.
  - **Goal**: the mechanism is already in the tree - `page.route` fulfilled
    from local files serves the `fixture:` pages under `## Test Harness`. Aim it
    at a named host from a step that takes the status, the content type and the
    body, and add a step that evaluates a page edit so a listing can be
    replaced. The host stays named in the entry's `network` with its reason, as
    now. With both, the entry asserts: the heading reads `Size (rate limited)`
    while the answer is 403 and `Size` once it is good again, with the sizes
    filling in and no further paste; the column returns within two seconds of a
    listing replaced without it; no size cells are written into a listing with
    no header row; and a directory change costs one request to `api.github.com`
    whether the bookmarklet was pasted once or twice.
  - From: UI/UX Override - ShowFileSize headerless listing
- [x] **Size Heading Type**: The `Size` heading renders at zero height, so the
  rate limit reason reaches no one looking at the page
  - **Issue**: The heading the bookmarklet inserts carries its text in the DOM
    and in the accessibility tree, but it is 90x0 on screen: GitHub's header
    row sets `font-size: 0` and `line-height: 0`, and the inserted `th`
    inherits both, as GitHub's own `Name`, `Last commit message` and
    `Last commit date` headings do at 271x0, 405x0 and 136x0. With the API
    refusing and the header row present, a reader meets 18 empty cells in an
    unnamed gutter between the file name and the commit message and no reason
    anywhere on the page, which is the unexplained blank column the heading was
    written to remove. Measured signed out at 1280x720; the committed copy and
    the working copy measure identically, so it is not new with the headerless
    repair. Everything else about the column is right: 90px, 10% of the table,
    directly after the name cell, its band `304..394` over the centre of all 18
    cells, inside the viewport.
  - **Goal**: Resolve to
    [size-heading-never-shows.prompt.md](.claude/prompts/size-heading-never-shows.prompt.md)
  - From: UI/UX Override - ShowFileSize heading visibility
- [x] Let `gitHubTask` (on `PATH`, outside this repository) post a short
  without prompts
  - **Done 11.13.2026, in `gitHubTask` itself.** Called with all five
    arguments, `gitHubTask /V "<path>" "<title>" "<description>" "<tags>"
    "public"` uploads with no prompt, from any path however deep, and a video
    without `_Demo` in its name goes to the `Bookmarklet Shorts` playlist,
    found on the channel by its title. It prints `Video:` and `Short:` links
    and writes `VIDEO_ID`, `URL`, `SHORT` and `PLAYLIST` lines to
    `.tmp/youtube-last-upload.txt` in this folder, which is where the README's
    video block takes its link from. A failed upload prints `YouTube upload
    FAILED`, writes no file and copies nothing - `gitHubTask` still exits 0
    either way, so read the words and the file, not the exit code.
  - **One sign-in, by the maintainer, at a desktop:** `gitHubTask /V
    --sign-in`. Without it an upload stops at once with `YouTube sign-in
    needed` rather than waiting on a browser; that is the correct end of a run,
    and the short stays owed.
  - `gitHubTask /v` uploads unattended when it is given the title,
    description, tags and privacy, but its only playlist is the demo playlist,
    picked by a `_Demo` file-name prefix. Give it the shorts playlist.
  - Passing its tags argument through to the upload is already planned on the
    `gitHubTask` side.
  - Leave each new video's URL where a run can read it, for the README.
  - Found posting the first short on 11.10.2026, each worked around for that
    run only:
    - The upload takes the video's path with everything up to its first
      backslash removed, so only a path one folder deep reaches the upload
      script; a deeper one fails with "Please specify a valid file".
    - The upload script's error handler is written in Python 2 form, so an
      API error surfaces as a `NameError` and its real message is lost.
    - The Python it runs had none of its libraries (`httplib2`,
      `google-api-python-client`, `oauth2client`), and its saved sign-in had
      expired. Google ends a refresh token for an app in testing status after
      seven days, so publishing the app in its Google Cloud project is what
      keeps the sign-in alive.
    - A failed upload still reports that the run completed and copies a
      snippet with an empty link to the clipboard.
  - From: Short Videos
- [x] `node ._bookmarklet.js verify` fails on every entry that has a video
  block, and each short posted adds two more failures
  - **Issue**: The video block `## Short Videos` prescribes opens with
    `<details>` and `<summary>Show Details</summary>`, and the README entry
    splitter reads that summary as the start of an entry. The three entries
    that carry one today - `dom_Note_TakePageNotes`,
    `siteSpecific_YouTube_WatchRandomVideo` and
    `siteSpecific_chatGPT_PasteReadyBookmarkResponse` - each report both
    `has 0 entries, expected 1` and `entry names a missing file: Show
    Details`, so `verify` ends `54 entries, 6 error(s)`. `._bookmarklet.js`
    also carries a `drop-details` command and errors on `<details> left in
    the entry`, so the element the block reintroduces is the one an earlier
    migration was written to take out. Found by running `verify` on an
    unchanged `README.md`; it is not new with any one run, and it grows by
    two errors per short posted.
  - **Goal**: Settle which of the two is wrong and change that one. Either
    give the video block a shape that carries no `<details>`, updating the
    template in `## Short Videos` and the three entries already using it, or
    teach the entry splitter and `drop-details` to pass over a video block
    while still rejecting a stray `<details>`. `verify` ending with no errors
    on an unchanged README is what finishes it.
  - From: Found Issue - the README video block breaks `verify`
- [x] Size Heading Type 1: the heading is now set `nowrap`, and on a folder
  page it runs out of its cell and over GitHub's own `Last commit message`
  - **Issue**: The four properties the heading sets are right for the
    repository root, where GitHub serves the header row at `font-size: 0` and
    nothing in it is drawn. A folder page is served at `font-size: 12px;
    line-height: 18px`, its three headings paint real text, and the heading was
    already visible there before this change. `white-space: nowrap` stops it
    wrapping inside its own cell, so on
    `/tree/main/JSFormatted` with the API refusing, `Size (rate limited)`
    paints 99.98px of text in a 92.5px cell and covers the first 7.48px of
    `Last commit message` at 1280 wide, 20.30px at 1152 and 33.09px at 1024;
    `elementFromPoint` at the tail of the heading returns GitHub's own `span`.
    It comes clear at 1366 and wider. The committed copy wrapped inside its own
    cell at every width below 1600 - three lines at 1024, two from 1152 to
    1440 - and covered nothing at any width. The root
    is unaffected and keeps what it gained - 90.19x0 to 90.19x32, hidden to
    visible, one line, nothing else moved - and the comment in the file and the
    `## [11.14.2026]` changelog entry both state the never-visible premise as
    though it held everywhere, which is why the folder page went unconsidered.
    Measured signed out at 1280x720 and five other widths, committed copy and
    working copy on the same page.
  - **Goal**: Resolve to
    [size-heading-covers-commit-heading.prompt.md](.claude/prompts/size-heading-covers-commit-heading.prompt.md)
  - From: UI/UX Override - ShowFileSize heading visibility
- [x] An entry cannot assert that an element's text stays inside its own box,
  so nothing in the suite can pin the collision above
  - **Issue**: `expect` takes `selector`, `visible`, `hidden`, `count`,
    `matches`, `text`, `clipboard`, `location`, `popup`, `requests` and
    `atMost`. Every one of them is satisfied by a heading that paints its text
    straight over the heading beside it, which is how the
    `siteSpecific_GitHub_ShowFileSize` entry passes at 1280 today with the two
    `visible` assertions in place. The same gap let the zero-height heading
    pass for as long as it did: `visible` was the answer that time, and there
    is no equivalent answer for overflow.
  - **Goal**: Give `expect` a geometry answer - an element's painted text
    staying within its own border box. `scrollWidth` against `clientWidth` is
    enough to see it, and reports 26px of overflow at the root and 23px on the
    folder page; a `Range` over the text nodes is the stronger form, because it
    also says whether the cell the text runs into paints anything, which is the
    difference between the root and a folder page. Then add a step to the
    `siteSpecific_GitHub_ShowFileSize` entry that reaches
    `/tree/main/JSFormatted` with the API refusing and asserts it, at the 1280
    viewport the harness already runs.
  - From: UI/UX Override - ShowFileSize heading on folder pages
- [x] Post each short's GIF to Giphy, as `## Social Media Posting` in the
  constants describes, after its YouTube upload
  - Split from the `gitHubTask` item above, which no longer waits on it. The
    key is read from the local note at run time and never written into a
    script, a log or a commit.
  - Done 11.15.2026. The poster is `.videos/support/post-giphy.mjs`, local
    and never committed: it reads the key itself, posts the GIF with the
    short's URL as its source, and confirms it on Giphy. The ShowFileSize
    short's GIF is posted with it, and the run's constants now make a Giphy
    post part of every short, right after its YouTube upload. Adding each GIF
    to the `Bookmarklets` collection stays with the maintainer, since the
    upload API cannot.
  - **User Note**: Adding each GIF to the `Bookmarklets` collection has been
    marked to handle autonomously, and no longer handled by the maintainer.
- [x] Add `--short` to `test-bm.js`: run an entry's steps at a 648x648 viewport
  and save a 10 fps GIF of under ten seconds as the bookmarklet's recording
  - Builds on `--capture` under `## Test Harness`. Start just before the
    bookmarklet runs and stop once its result is on screen.
  - Write to the folder named by a `TEST_BM_SHORTS_DIR` environment variable,
    defaulting to `test-results/shorts/`.
  - Never overwrite a recording that is already there. The maintainer's hand
    recordings come first.
  - An entry with `auth` records through its launcher, as its test runs, and
    its recording stays on the machine until the maintainer has reviewed it.
  - From: Short Videos
- [x] Make a failure report an agent can act on without re-running anything
  - For a `requires` failure: the missing selector, the lines of the
    bookmarklet that use it, and an ARIA snapshot (`locator.ariaSnapshot()`)
    plus trimmed outer HTML of the region where it was expected.
  - For a thrown error: the message, the stack mapped back to lines in the
    formatted file, and the after screenshot.
  - Write it as `failure.md` beside `report.json`, so any assistant reads it as
    plain text.
  - For an entry with `auth`, only the selector or the message and the
    bookmarklet's own lines: no ARIA snapshot, HTML, stack frames from the page
    or screenshot, because those would hand a signed-in page's content to an
    assistant.
  - From: AI-Assisted Verification
- [x] Write the triage procedure in a tracked `AGENTS.md` at the repository
  root
  - Codex and GitHub Copilot's coding agent read `AGENTS.md` directly. Claude
    Code reads `CLAUDE.md`, so add one whose only content is `@AGENTS.md`.
    `.github/` and `.claude/` are hidden by the ignore rules here, so neither
    is a place for anything another contributor's assistant needs.
  - The procedure: read `failure.md`; open the page with the browser tool the
    assistant has; find what replaced the missing selector; make the smallest
    edit to the bookmarklet; run `node test-bm.js <name>` and report its
    verdict.
  - Restate the authoring conventions in the file as well: block comments
    only, a semicolon after every statement, top-level names suffixed with the
    file's focus and action, and styling through the CSSOM. The automation's
    copy of them is in an untracked file, so a contributor's assistant would
    otherwise never see them.
  - Hard limits, stated in the file: never sign in, never run
    `node test-bm.js --sign-in`, never attach a browser tool to a browser that
    is signed in to anything, never submit a form or send a message, and never
    loosen a `test-bm.json` expectation to make a test pass unless the
    bookmarklet's intended behaviour changed, saying so when it did.
  - From: AI-Assisted Verification
- [x] Move `OctoPrint - Change Graph Image`'s older demo link, which sits above
  its gist paragraph, into a video block's demo line in place of its comment,
  with the short line commented out until its short exists
  - The README keeps its CRLF line endings.
  - From: Short Videos
- [x] Write `docs/testing.md`: install (`npm install`, then
  `npx playwright install chromium`), run one, run all, run the scheduled set,
  the flags, the exit codes, and where the report is written
  - From: Testing Documentation
- [x] Add a configuration reference to `docs/testing.md`: every property with
  an example, what the default safe run does and does not prove, fixture
  pages, and `auth`
  - Describe `auth`, `signedIn` and `TEST_BM_AUTH_LAUNCHER` by contract alone:
    what a launcher's three functions take and return, that an entry without
    one is a skip, and that no sign-in or session is ever in the repository.
    No launcher, browser profile or account is described.
  - Examples use `example.com`, `example.org` and placeholder bookmarklet
    names only.
  - From: Testing Documentation
- [x] Add a scheduling section to `docs/testing.md`: a Windows Task Scheduler
  example (`schtasks /Create ... /TR "node test-bm.js --scheduled"` with a
  placeholder path), a cron line for the same, and how to key a notification on
  the exit code
  - From: Testing Documentation
- [x] Document the three stages `npm test` runs in `docs/testing.md`:
  `test:harness`, `test:pages` and `test:bookmarklets`, what each one proves,
  and that `test/pages.test.js` is what keeps the practice pages fit to show
  a reader
  - From: Testing Documentation
- [x] Add an AI-assisted section to `docs/testing.md` that points at
  `AGENTS.md`, and name Claude Code, Codex and GitHub Copilot as the
  assistants it has been written for
  - From: Testing Documentation
- [x] Add `--browser firefox` as a second engine
  - Bookmarklet handling differs between engines, and Firefox is the second
    most likely place a reader pastes one. Chromium stays the default and the
    only engine `--scheduled` uses unless an entry asks for more.
  - Done 11.16.2026: `--browser firefox` runs every entry in Firefox, and an
    entry's `"browsers": ["chromium", "firefox"]` asks for both when the run
    names no engine. No entry asks for Firefox yet, so `--scheduled` still runs
    Chromium alone.
  - Firefox does not say which code started a request, so there every request
    to another host after the bookmarklet first ran is judged as its own, and
    an entry that counts requests, or has `auth`, is a skip.
  - Firefox is a local install step, `npx playwright install firefox`, which
    the scheduled set never runs. The harness names it when Firefox is
    missing, and `--help` says so; the install section of `docs/testing.md`
    is where it belongs once that page exists.
  - From: Test Harness
- [x] Add a `viewport` step to `test-bm.json`, so an entry can assert at a
  width other than the 1280x720 every run uses
  - `clear` is the one expectation that reads geometry, and the defect it was
    written for was width-dependent. Measured on 11.15.2026 against the copy
    of `siteSpecific_GitHub_ShowFileSize` this run replaced, `clear` fails it
    on the folder page at 1024, 1152 and 1280 and passes it at 1366, 1440 and
    1600. The default width does catch it, but by a 7x16px overlap, the
    narrowest of the three: one notch wider and the entry would have passed a
    heading that covered GitHub's own `Last commit message` for every reader
    at a smaller window.
  - `{ "viewport": { "width": 1024, "height": 720 } }` as a step, holding for
    the steps after it, with the default restored when the entry ends.
  - `siteSpecific_GitHub_ShowFileSize` then asserts `clear` at 1024 as well as
    at the default, on the folder page with the API refusing, which is the
    state and the width the collision lived at.
  - Done 11.16.2026: the step holds for the steps after it, and the entry's
    own size comes back when it ends. `siteSpecific_GitHub_ShowFileSize`
    passes `clear` at 1024 on that page in that state, and the copy from
    before the 11.15.2026 fix fails the same check, its heading painting past
    its box over `Last commit message`.
  - From: UI/UX verification, 11.15.2026
- [x] Run `siteSpecific_OctoPrint_ChangeGraphImage`'s entry against a live OctoPrint, signed in through `auth`, on both paths: as published, which removes the graph's image, and with `img` set to a file served from `webassets/img`
  - No printer needs to be connected: the entry asserts the graph element and its style only.
  - The published path passes as of 11.16.2026: signed in through `"auth": "octoprint"`, with `"signedIn": "#tabs"`, the graph's image is removed.
  - The path with `img` set passes as of 11.16.2026, through a second `run` step with `"set": { "img": "test-bm-graph.png" }`: the graph's style holds `/static/webassets/img/test-bm-graph.png`. That proves the address the bookmarklet writes, not that the file is on the host.
  - Whether a file placed in `webassets/img` is served and shown moved to `## User - Resolve Test Procedures`.
  - From: Test Configurations
- [x] `siteSpecific_YouTube_ShowShortReleaseDate.js` renders nothing on the
  first visit to YouTube
  - **Issue**: Running it on a first visit to the site renders no data, because
    the markup it reads is not the markup a first visit serves.
  - **Goal**: Wait for, or read, whatever the first visit does serve. An entry
    with a fresh context is a first visit every time, so this one is testable
    without any sign-in. Close the issue with `Fixes #14`.
  - <https://github.com/isocialPractice/bookmarklets/issues/14>
  - Done 11.16.2026: a first visit does serve the short's description, a
    moment after the page. The first run no longer alerts that it is not
    initialized and reloads the page; it waits for the description and the
    action bar, checking every half second for up to ten seconds, and leaves
    the short alone if they never come. In a narrow window, where the action
    bar sits on the video, the date is lifted above the bar instead of being
    drawn under its first button. The entry runs on one of the maintainer's
    own shorts and passes; on the unchanged file it failed, the page reloading
    before any date was drawn.
  - From: Existing Bookmarklets `->` From the Open Issues
- [x] Document how each assistant gets a browser
  - The Playwright MCP server (`@playwright/mcp`) works with Claude Code,
    GitHub Copilot in VS Code, and Codex. Each tool registers MCP servers in its
    own config file, and those locations change between releases, so link each
    tool's documentation rather than restating a path.
  - Run it with an isolated profile (`--isolated`), never in a mode that
    connects it to the reader's own browser, which carries their sign-ins.
  - Config files such as `.mcp.json` start with a dot and are hidden by the
    ignore rules here, so this is documentation, not a committed config.
  - Done 11.16.2026: `docs/testing.md` `## Giving an assistant a browser`,
    beside the AI-assisted section, gives the server's command with
    `--isolated`, rules out `--extension` and `--cdp-endpoint`, and links each
    tool's own MCP documentation. The AI-assisted section now says which
    Copilot surfaces read `AGENTS.md`, with each tool's documentation linked.
  - From: AI-Assisted Verification
- [x] Add a short Testing paragraph to the README intro linking
  `docs/testing.md`
  - Done 11.16.2026: the paragraph closes the README's intro, after the blank
    canvas bookmarklet. The README keeps its CRLF line endings.
  - From: Testing Documentation
- [x] Stop the gallery's slideshow adding a session history entry every three
  seconds, so Back can leave the page
  - **Issue**: each slideshow tick calls `.click()` on a link whose `target` is
    the frame, and a frame navigation is a session history entry. Measured
    signed out in Chromium: `history.length` is 2 on load and **10 after 26
    seconds** of nobody touching the page, growing without bound. Back
    therefore rewinds the slideshow instead of leaving the gallery - after half
    a minute a reader needs eight presses to get off the page, after five
    minutes a hundred. The three queued slideshow and address items do not name
    this: "Let a reader control the slideshow" scopes which anchors are
    clicked, and "Give each example its own address" asks that "Back returns to
    the previous one", which is the deliberate choice, not the automatic tick.
  - **Goal**: an automatic advance replaces the current history entry rather
    than adding one - `history.replaceState` with the example's hash, or a
    frame navigation made with `location.replace` - and only a reader's own
    click or key press pushes an entry. Check it by reading `history.length`
    after 30 seconds of leaving the page alone: it should not have moved.
  - From: UI/UX Override - the deployed gallery, its examples and the practice pages
- [x] Land "Let a reader control the slideshow" before "Explain the page above
  the gallery", or the gallery throws readers off the site
  - **Issue**: the slideshow clicks every `<a>` on the page, and an anchor
    without `target="examples"` navigates the top level rather than the frame.
    Proved by appending one ordinary link to the side navigation and leaving
    the page alone: within one cycle the address bar had left the gallery for
    the appended link's own page. Today nothing triggers it, because the five
    example links are the only anchors on the page - but "Explain the page
    above the gallery" adds links to the README entry, the raw file, the gist,
    the short and the README. Shipped in that order, with the slideshow still
    cycling every anchor, the gallery sends a reader off the site on its own
    within fifteen seconds of their arriving.
  - **Goal**: work the slideshow item first, or work the two together. Either
    way the slideshow steps a named list of the example links, never
    `document.getElementsByTagName("a")`. A regression guard is cheap: append
    an anchor to the navigation, wait a cycle, and assert the top-level
    document has not navigated.
  - From: UI/UX Override - the deployed gallery, its examples and the practice pages
- [x] Repair the five `examples/` pages, and the bookmarklet that writes them
  - **Issue**: the deployed site is `index.html` and the pages it frames, and
    every queued item names `index.html` or the gallery, so the five framed
    pages have no item and no test. Measured: `chatGPT_Bookmark_Schedule.html`
    pushes the document to **766px in a 390px viewport** on its one table, the
    same defect `test/pages.test.js` exists to catch on the practice pages;
    three of the five render in quirks mode on a bare `<!DOCTYPE>`; none of the
    five carries `lang`; every one of them skips h1 to h3; and all five share
    one `<title>` ("ChatGPT Bookmark") and one `<h1>` ("ChatGPT Response"), so
    the five examples cannot be told apart in a tab, in history or in a
    bookmark. The table style, the missing `lang` and the skipped level are
    written by
    `JSFormatted/siteSpecific_chatGPT_PasteReadyBookmarkResponse.js`, so the
    queued "Add more examples" item would reproduce them.
  - **Goal**: Resolve to [example-pages-markup.prompt.md](.claude/prompts/example-pages-markup.prompt.md)
  - From: UI/UX Override - the deployed gallery, its examples and the practice pages
- [x] Give `snippet.html` a `Try these on this page` box, or stop the practice
  index promising one
  - **Issue**: `test/fixtures/pages/index.html` tells a reader "Each page lists
    what to try on it", and `snippet.html` carries no such box. It is the one
    page of the eight the index links that does not. `test/pages.test.js`
    cannot catch it: its "the Try these on this page box does not skip a
    level" test returns early on a page without a box (`if (!box) { return; }`)
    and then asserts only that at least one page carries one, so the suite is
    green with eight boxes or with one.
  - **Goal**: give `snippet.html` a box naming the converter bookmarklets it
    exists for - `Clipboard - convert page to markdown` is the one it was built
    as a fixture for - and change that `pages.test.js` test to require a box on
    every page the index links, so the next page added without one fails.
  - From: UI/UX Override - the deployed gallery, its examples and the practice pages
- [x] Take `GitHub - resize repo table columns` out of `table.html`'s try box,
  or say it needs GitHub
  - **Issue**: `table.html` names it among the three bookmarklets to try, and
    it does nothing there. Run on `table.html`, signed out, it added 0 resize
    handles, 0 fixed-layout tables, 0 style tags and 0 flagged tables, and
    threw nothing - `setGlobals` tests `location.host` for `github.com` and
    returns before touching a table anywhere else. Both of the page's tables do
    carry the `Name` header the bookmarklet's own fallback looks for, so the
    host gate is the only thing stopping it. A reader follows the instruction,
    sees nothing happen, and gets no message saying why. No test disagrees: the
    bookmarklet's `test-bm.json` entry runs it against
    `https://github.com/isocialPractice/bookmarklets`, never against a practice
    page.
  - **Goal**: drop the line from `table.html`'s box, since the page cannot
    exercise it. If it is kept, word it as `scroll.html` words its own
    unexercised entry ("nothing to fix here, which is also worth seeing") so
    the reader is told nothing will happen and why.
  - From: UI/UX Override - the deployed gallery, its examples and the practice pages
- [x] **Table Box Ring**: The examples' scrolling table box cannot be reached
  without a mouse
  - **Issue**: the box
    `JSFormatted/siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` started
    wrapping each table in on 11.20.2026, `div.tableScrollPasteReady`, scrolls
    on `overflow-x: auto` but carries no `tabindex` and no `role`. Measured
    signed out, each example opened directly rather than inside the gallery's
    frame: at 390px `chatGPT_Bookmark_Schedule.html` holds **474px of its table
    out of view** and `chatGPT_Bookmark_SocialMediaMarketing.html` 55px, and at
    1280px `Schedule` holds 29px; on all of them `tabIndex` is `-1` and `role`
    is absent, so Tab never lands on the box and the hidden columns cannot be
    reached without a pointer. The repository already settled this the other
    way on the practice pages: `test/fixtures/pages/table.html` sets
    `role="region"` and `tabindex="0"` while `scrollWidth > clientWidth`, drops
    both when the table fits, re-reads on resize, and `test/pages.test.js`
    asserts it in three tests. The completed "Repair the five `examples/`
    pages" item is not reopened by this: its goal was the document not dragging
    sideways at 390px, which it reached, and `test/gallery.test.js` guards it.
    The box it added to get there is what no item covers.
  - **Goal**: Resolve to [example-table-box-keyboard.prompt.md](.claude/prompts/example-table-box-keyboard.prompt.md)
  - Applied 11.21.2026. The page the bookmarklet writes marks each
    `div.tableScrollPasteReady` `role="region"` with `tabindex="0"` while
    `scrollWidth` is over `clientWidth`, drops both when the table fits, names the
    region from the nearest heading above it, and re-reads on resize; the box takes
    a `:focus-visible` outline from `bookmarkPageStyle` in both colour schemes. The
    prompt's step 3 was wrong about the five `examples/` pages: none of them carries
    the `pageScript` at all, and only `chatGPT_Bookmark_Schedule.html` and
    `chatGPT_Bookmark_SocialMediaMarketing.html` hold a table, so the marking and the
    outline went into those two and the other three were left as they are. The guard
    keys on the box's own measure, `scrollWidth` over `clientWidth`, rather than the
    table against the box: the two can differ by a pixel, and the box decides its own
    marking from the first.
  - From: UI/UX Override - the examples' new table box
- [x] Table Box Ring 1: the dark colour scheme draws the ring in the colour
  meant for a dark page, on a page that stays light
  - **Issue**: the stop itself works. Signed out, Chromium, each example opened
    directly and again inside `index.html`'s frame, at 1280x800 and 390x844:
    Tab lands on the box (first press opened directly, sixth inside the frame,
    after the five navigation links), `:focus-visible` matches, a 3px ring is
    painted on every side the viewport holds, the frame's edge clips none of
    it, the arrow keys carry all 474px, 519px, 163px, 100px, 55px and 29px held
    out of view into view and back out, and the region is named
    "A Monthly Schedule" and "How It Works" from the heading above it.
    `SocialMediaMarketing` at 1280 holds 0px out of view and is correctly no
    stop at all: twenty presses of Tab pass it by. The ring's **colour** is
    what fails. Read as painted pixels - the focused box shot, focus taken off
    it at the same scroll position, the two differenced, so every changed pixel
    is the ring and what it covered is the page behind it - the light scheme
    gives `rgb(9,105,218)` over `rgb(249,250,250)` at **4.97:1**, and the dark
    scheme gives `rgb(88,166,255)` over `rgb(249,250,250)` at **2.42:1**, under
    the 3:1 WCAG 1.4.11 asks of a focus indicator. All six dark readings fail,
    2.42:1 opened directly and 2.39:1 inside the frame. The cause is that the
    page never darkens: `body` carries `background: rgb(47 79 79 / 3%)`, which
    propagates to the canvas, so the pixels behind the box measure the same
    near-white in both schemes to within a point per channel, while the
    `@media (prefers-color-scheme: dark)` block changes the ring alone. The
    dark branch makes the ring harder to see, not easier.
  - **Goal**: Resolve to [example-table-box-dark-ring.prompt.md](.claude/prompts/example-table-box-dark-ring.prompt.md)
  - From: UI/UX Override - the examples' new table box
- [x] `test:harness` fails intermittently on the short that holds still
  - **Issue**: "a short never holds still for two seconds" failed once and
    passed on an immediate re-run, nothing changed between them. It reported
    `the wait between the blocks and the end on the result each held still:
    [[1.5,8.532]]` - one still spanning eight and a half seconds where the test
    asks for two, so the recorder saw the fixture's second block as part of the
    same motionless run. The test records real video and reads the GIF back
    through ffmpeg, so it is timing sensitive, and a busy machine is enough to
    move it. Nothing in this run's diff touches `test-bm.js` or
    `test/harness.test.js`.
  - **Goal**: make the reading survive a slow recorder rather than loosening
    what it asserts - drive the fixture's second block from something the
    recorder cannot miss, or record the run again once before failing, and say
    in the failure which of the two it was. A suite that goes red on a loaded
    machine costs the next run a false alarm and teaches it to ignore the
    harness.
  - From: UI/UX Override - the table box's focus ring in the dark scheme
- [x] The gallery's keyboard readings count presses, which measures the machine
  as much as the box
  - **Issue**: "the arrow keys bring the hidden columns into view, and take them
    back out" went red on this run's first pass and green on the next, with
    nothing changed between them: 25 presses of ArrowRight carried the whole 474px
    on one run and 160px on the other, and on a third a single ArrowLeft after them
    moved nothing at all. Chromium carries 40px a press and animates it, and a
    press sent while the last one is still animating is coalesced rather than
    queued, so a fixed count of presses carries a distance that depends on how
    loaded the machine is. The same defect as the item above, read from the other
    side, and found while adding the ring reading for the item above that.
  - **Goal**: take the reading from where the box comes to rest rather than from a
    count of presses - press until it has got there, on a budget past the widest
    run either example hides, so what is asserted is still that the arrow keys
    reach the end of what is out of view and bring it back.
  - From: UI/UX Override - the table box's focus ring in the dark scheme
- [x] Make `index.html` work on a phone and pass the W3C validator
  - Add `lang="en"`, `<meta name="viewport">`, a description, and the
    repository's `favicon.png`. Give the frame a `title`.
  - Replace the absolutely positioned 15% side navigation and the floated 80%
    frame with a grid that stacks the navigation above the frame on narrow
    screens.
  - Style the frame's border with CSS in place of the deprecated
    `frameborder` attribute, which also lacks a space before it today.
  - Make the `<title>` and the `<h1>` agree. They read "Bookmarklet Examples"
    and "Bookmarklets Examples" today.
  - Checked on 11.23.2026 against the W3C Nu validator, which reported nothing
    at all: no error, no warning, no informational message. The page before it
    reported two errors - no space between attributes, where
    `src="..."frameborder="0"` parsed as one, and a heading level skipped from
    `h1` to `h3` - and two warnings, the obsolete `frameborder` and the missing
    `lang`. `test/gallery.test.js` reads each of those from the rendered page,
    so they are guarded without the service.
  - From: Improve GitHub Pages Site
- [x] Give each example its own address
  - Choosing an example sets `#<example-file-name>` in the address bar,
    opening the page with that hash shows that example, and Back returns to
    the previous one. The README can then link straight to an example.
  - Mark the open example's link with `aria-current="page"` in place of
    `data-active`, with a visible focus style.
  - Size the frame from the example's `load` event and a `ResizeObserver` on
    its body. The examples share the site's origin, so this replaces the
    polling loop that runs every 100 ms and stops after 300.
  - From: Improve GitHub Pages Site
- [x] Let a reader control the slideshow
  - It advances every three seconds until something is clicked, and treats a
    hover as a click. Give it a visible pause and play button.
  - Stop it on any click, focus or key press, and never start it when the
    reader's system asks for reduced motion (`prefers-reduced-motion`).
    Content that moves on its own needs a way to pause it (WCAG 2.2.2).
  - Two parts of this landed on 11.20.2026 with the UI/UX override's found
    issues, because the gallery was sending readers off the site without them:
    it now steps the five example links rather than every `<a>` on the page,
    and an automatic advance replaces the frame's location rather than clicking
    a link, so it adds no session history entry. `test/gallery.test.js` guards
    both. The control and `prefers-reduced-motion` are what is left.
  - From: Improve GitHub Pages Site
- [x] Explain the page above the gallery
  - Say what the examples are: pages that
    `ChatGPT - Paste Ready Bookmark Response` saved as bookmarks, each shown
    as a reader would see it on opening the bookmark. Link the bookmarklet's
    README entry, raw file, gist and short.
  - Add a short how-to-install with `support/Demo-ReadyToUse.gif`, and a link
    to the README for the full list.
  - From: Improve GitHub Pages Site
- [x] Add practice pages, where a reader can try the bookmarklets that work on
  any page (`dom_`, `nav_`, `style_` and `window_`): an article with headings
  and long text, a table, a form, a page with a sidebar, and one with a video
  - Link them from the gallery under their own heading, each listing the
    bookmarklets to try on it.
  - Make them the same pages as the test fixtures under `## Test Harness`, so
    one set serves both the site and the tests. They are in
    `test/fixtures/pages/` as of 11.08.2026 - an article, a table, a form, a
    sidebar, a video, a page whose loader never finishes, a long page, a small
    page holding one of each thing a converter handles, and an index listing
    them. Pages already serves them; this item is the gallery link.
  - From: Improve GitHub Pages Site
- [x] Promote a `test/gallery.test.js` that opens `index.html` and the five
  `examples/` pages, the parts of the deployed site no test opens
  - `test/pages.test.js` covers `test/fixtures/pages/` only, so the gallery's
    script has never been read by a test: not the sizing interval that runs
    every 100 ms and is cleared after 300, not the slideshow that clicks every
    `<a>` every three seconds, and not `data-active`. A working driver is in
    `.tmp/ui-ux-gallery/` (ignored): `gallery.test.js`, 34 assertions, and
    `read.test.js`, 49 across the examples and the practice pages. Both follow
    `pages.test.js`: `node --test`, `playwright.chromium.launch()`, the files
    served by `page.route` on an origin of its own so the framed pages are
    same-origin, collectors evaluated whole inside the page, and one measuring
    pass shared by many small assertions.
  - It asserts what the `## Current` gallery batch is for, so it is that
    batch's regression guard and should land with it: the slideshow stops and
    can be paused, it steps only the example links, it adds no history entry on
    its own, it does not run under `prefers-reduced-motion`, the navigation and
    the frame do not overlap at 1280, 1024 and 390, no nav link is covered or
    clipped, the frame is sized to the example it is showing rather than the one
    before it, Tab reaches the five links in order and each is visibly marked,
    the `<title>` and the `<h1>` agree, and the page says what the examples are.
  - 17 of the gallery driver's 34 assertions fail against the page as it
    stands, by design - that is the batch's work list. Wire it into
    `package.json` as its own `test:gallery` script once it is green, so
    `npm test` is not red in the meantime.
  - `test/gallery.test.js` and `test:gallery` landed on 11.20.2026 with the
    UI/UX override's found issues, in the same shape the driver uses, and held
    15 green tests by 11.22.2026: the three that guard the slide show's history
    entries and the links it steps, and twelve that read the five examples at
    1280 and 390, their table box's stop and the ring it is drawn with.
  - Finished on 11.23.2026, with the `## Current` gallery batch it is the
    regression guard for, as this item said it should be. Sixteen readings
    were added for the rest of the list above, taking the file to 31 green
    tests: the markup a validator and a phone need, the navigation against the
    frame at 1280, 1024 and 390, Tab order through the five links with a ring
    on each, the frame's height against the page inside it, the page saying
    what the examples are, the practice list, `aria-current` in place of
    `data-active`, the address bar and Back through it, the pause control
    pressed, reduced motion, and that the page's script raises nothing over a
    run that opens it, resizes it three times, walks it with Tab and clicks
    through it. The sizing interval is gone rather than guarded: the frame is
    sized from a `load` event and a `ResizeObserver`, and the frame-height
    reading is what holds that. `docs/testing.md` describes each one.
  - From: Test Harness
- [x] The saved page's corner badge paints its own label off the badge at a
  phone width
  - **Issue**: In the gallery frame at 390px, the `ChatGPT Bookmark` label in
    `div[data-side='1']` is painted outside the black shape it is written on -
    white text on a near-white page - and what is left of it lands on the `h1`
    beside it, by 8x17px and 18x5px. The block is `width: 20%`, which is 70px
    in the 328px the frame lays the example out in, and the label needs about
    100px; `overflow` is `visible`, so the rest is painted rather than clipped.
    It shows on the example opened on its own too, smaller (2x5px over the
    `h1`), and not at all at 1280px. The rule is written by
    `siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` and copied inline into
    all five `examples/chatGPT_Bookmark_*.html` pages, so both need the change.
    `test/gallery.test.js` passes here: its byline reading skips runs inside the
    block as the block's own text, so a label that leaves the block is invisible
    to it.
  - **Goal**: Resolve to [byline-label-narrow.prompt.md](.claude/prompts/byline-label-narrow.prompt.md)
  - From: UI/UX Override - gallery at a phone width
- [x] **User todo**: Confirm that `siteSpecific_OctoPrint_ChangeGraphImage`, with `img` set, shows an image placed in OctoPrint's `webassets/img` folder as the graph's background
  - Closed 11.23.2026: the bookmarklet is deprecated, at the maintainer's ruling, because the
    [OctoPrint-CustomBackground](https://github.com/jneilliii/OctoPrint-CustomBackground) plugin
    does the same job from OctoPrint itself. It is kept as it is and no longer tested or
    updated, so this check is no longer needed.
  - Not tested: whether the file is served and shown. The automated run checked only that the bookmarklet writes `/static/webassets/img/<img>` into the graph's style, and the test image's address answers 404 because no file is there.
  - Why: placing the file needs a shell on the OctoPrint host, which the automated run does not have.
  - On 11.18.2026 an automated shell session on the host typed the commands that place the test image, then stopped when one read-back of its output timed out, before the copy was checked. The test image's address still answered 404 signed out, so whether the file was written is not known, and this check waits for a later attempt.
  - Ways an AI-safe automated procedure could resolve it:
    - key-based SSH with a key restricted to one command and one folder (`authorized_keys` `restrict,command=`), which copies only the test image into `webassets/img`, so no password is ever handled;
    - a local fixture page with OctoPrint's `#temperature-graph` and a test image served at `/static/webassets/img/`, so the image path is checked end to end without the host.
  - Done when the test image's address answers 200 signed out, and the entry asserts the image is shown.
  - From: User - Resolve Test Procedures
- [x] **User todo**: Confirm that `siteSpecific_chatGPT_NavigateAnswers.js` still works on the site
  - Resolved 11.23.2026, at the maintainer's request, by the first way below: the bookmarklet was
    rewritten for the conversation as it is now, worked out from selector counts alone, and its
    entry passes signed in, in the maintainer's everyday browser, on the most recent conversation.
    It finds each question by the block that keeps its line breaks and each answer where the two
    divide, so it no longer depends on `article` or `#main`. Its gist carries the fix; its short
    is owed under `## Short Videos`.
  - Fixed again later on 11.23.2026, after the maintainer's check by hand: the rewrite marked
    the user's screen-reader heading as each answer, read only the turns the page had drawn,
    and lost its hiding when the page drew a turn again. It now reads the page's own turn,
    question and answer attributes, hides through a stylesheet of its own keyed on them,
    scrolls to reach the turns the page has not drawn yet, and holds the answer in view while
    the page settles. Its entry checks that each marked answer is a reply, that no heading is
    marked, and that every other turn's reply stays hidden after moving both ways, and passes
    in the maintainer's everyday browser. Its gist carries the fix; its short stays owed.
  - Not tested: the entry's run, which checks that the bookmarklet adds its toggle button to the conversation (`#main .normal-chat`).
  - Why: on 11.16.2026 the site was signed out for the automated run, which never signs in, and a guest run met the site's bot check before any page loaded. The automated run never answers a bot check.
  - On 11.18.2026, in the maintainer's everyday browser, signed in: the chat page has no `#main`, where the bookmarklet adds its button, and a conversation opened from the sidebar showed no `article` within ten seconds. The run read nothing else from the page, so whether the conversation's markup changed or the click did not open it is not known. Its entry keeps a skip with that reason.
  - Later on 11.18.2026, three probes in the everyday browser counted candidate selectors only, reading no text: the click does open the most recent conversation, whose page has a `main` element without the id `main`, and no `article`. Its turns carry no `article`, `data-testid` or `data-turn` marker, only class names, some nested inside others, and counts could not tie them to one element per turn, which the bookmarklet needs to show one answer at a time. So the bookmarklet stays as it is.
  - Ways an AI-safe automated procedure could resolve it:
    - a fix to the bookmarklet that reads the conversation as it is now, worked out from the site's markup with placeholder content, with the push, gist update and short a bookmarklet change brings; its entry already opens the most recent conversation by selector in the maintainer's everyday browser, opened by [to-explorer](https://github.com/jhauga/to-explorer), and reads nothing from it;
    - a dedicated test account whose login lives in the OS credential vault and is read only at sign-in, so the entry's signed-in run goes ahead;
    - a local fixture page with the conversation markup the page has now (its `main`, and the elements that hold each turn), filled with placeholder text, so the fix can be built and checked on it.
  - Done when the entry passes signed in, or on a fixture page with that markup.
  - From: User - Resolve Test Procedures
- [x] **User todo**: Confirm that `siteSpecific_chatGPT_ResizePrompt.js` still works on the site
  - Resolved 11.23.2026, at the maintainer's request, by the first way below: the bookmarklet was
    rewritten to find the editable element in the prompt form and the box it scrolls in, and to
    make that box resizable from its corner, up to 600px. Its entry passes signed in, in the
    maintainer's everyday browser, on the chat page. The look was checked by numbers rather than a
    picture: set to 400px, the box and the whole prompt grow with it and stay on screen. Its gist
    carries the fix; its short is owed under `## Short Videos`.
  - Deprecated later on 11.23.2026: the site now has an expand control for the prompt box
    itself. By hand the grip showed but did not drag, because the page cancels the press at the
    grip. The bookmarklet is kept as it is and no longer tested or updated, and its short is no
    longer owed.
  - Not tested: the entry's run, which checks that the bookmarklet makes the prompt box resizable (its style element first in the body), on a page with the prompt `form` and `#prompt-textarea`.
  - Why: on 11.16.2026 the site was signed out for the automated run, which never signs in, and a guest run met the site's bot check before any page loaded. The automated run never answers a bot check.
  - On 11.18.2026, in the maintainer's everyday browser, signed in: the chat page has a `form` but no `#prompt-textarea`, the prompt box the bookmarklet reads by its id, so the run went no further. Nothing was typed into the prompt box. Its entry keeps a skip with that reason.
  - Later on 11.18.2026, two probes in the everyday browser counted candidate selectors only, reading no text and typing nothing: the prompt box is now an editable element with no id, more than ten levels inside the prompt `form`, and the page has no `textarea`. The form's first two children, which the bookmarklet reads by position, are a hidden element and an empty one, so its fixed chain of parents and child positions no longer fits, and a reworked layout could not be checked to look right on a page that is checked by selectors and counts alone. So the bookmarklet stays as it is.
  - Ways an AI-safe automated procedure could resolve it:
    - a fix to the bookmarklet that finds the prompt box as it is now, with the push, gist update and short a bookmarklet change brings, then its entry run again in the maintainer's everyday browser, opened by [to-explorer](https://github.com/jhauga/to-explorer);
    - a dedicated test account whose login lives in the OS credential vault and is read only at sign-in, so the entry's signed-in run goes ahead;
    - a local fixture page with the prompt form markup the page has now (the `form`, its editable prompt box and the parents the bookmarklet styles), with an empty prompt, so the fix can be built and checked on it.
  - Done when the entry passes signed in, or on a fixture page with that markup.
  - From: User - Resolve Test Procedures
- [x] **User todo**: Confirm that `siteSpecific_Gmail_StyleSponsoredEmail.js` still works on the site
  - Closed 11.23.2026: the Gmail bookmarklets are tested by hand. Automating a signed-in mailbox
    could get the account flagged, and nothing shows it cannot, so no run opens the page again and
    its entry carries `byHand` in place of its skip. A person tests and updates it, as its README
    entry says. Its one run for that decision, the same day, again marked no row within ten
    seconds; whether the inbox held a sponsored row then is not known, so that is for the
    maintainer's own check.
  - Not tested: the bookmarklet on an inbox listing (`table` and `tr`), where it marks and styles the sponsored rows. Its entry runs only the default safe run, with no assertion of its own.
  - Why: on 11.16.2026 the site was signed out for the automated run, which never signs in, and the site has no guest mode.
  - On 11.18.2026, in the maintainer's everyday browser, signed in: the run held its mail tab and closed it, but no row was marked within ten seconds of the bookmarklet's run. The run reads no mail, so whether the inbox showed a sponsored row at that moment is not known, and its entry keeps a skip with that reason. Its entry there waits for one row the bookmarklet marks, then checks that every marked row is also styled. A run opens only the inbox, and never clicks to another tab of it.
  - Ways an AI-safe automated procedure could resolve it:
    - the same run in the maintainer's everyday browser, opened by [to-explorer](https://github.com/jhauga/to-explorer), at a time the inbox shows a sponsored row;
    - a dedicated test account whose login lives in the OS credential vault and is read only at sign-in;
    - a local fixture page with an inbox table of placeholder rows, one of them sponsored, so an entry can assert the row is marked.
  - Done when the entry passes signed in with an assertion that a sponsored row is marked, or on a fixture page with that markup.
  - From: User - Resolve Test Procedures
- [x] The badge's rounded corner shaves the end of its label at the widths
  where the label just fits on one line
  - **Issue**: The corner badge keeps its label inside itself at 390px and at
    1280px, framed and standalone, on all five examples, and at almost every
    width between them. Two narrow bands are the exception: the smaller
    margins `min(20px, 2vw)` let `ChatGPT Bookmark` fit on one line a few
    pixels before the block is wide enough for it, so the line's tail meets
    the `border-bottom-right-radius` and `overflow: hidden` takes the end of
    the final `k` off. Read by shooting the badge with the clip and again with
    it released and differencing the two, the curve removes about one square
    pixel at 840px to 842px and a quarter of one at 843px to 847px, and about
    two square pixels at 1191px and 1192px and a quarter of one at 1193px to
    1197px, each width being the example's own layout width. Both words still
    read at both bands, so this is a look rather than a break. The gallery
    reaches the same bands through its frame: a viewport of 1137px to 1146px
    lays an example out at 840px to 847px, and 1576px to 1584px at 1191px to
    1197px. Before the change the label wrapped at those widths and sat 30px
    clear of the curve, so the bands came in with it. The rule is written by
    `JSFormatted/siteSpecific_chatGPT_PasteReadyBookmarkResponse.js` and
    copied inline into all five `examples/chatGPT_Bookmark_*.html` pages, so
    both need the change. `test/gallery.test.js` passes here: its two byline
    readings are taken at 390px and at 1280px, and neither is in either band.
  - **Goal**: Give the label room at the badge's right edge, so a line that
    only just fits cannot land on the curve - a `padding-right` on the block,
    or a `margin-left` that keeps the line wrapping as it did. Add the reading
    that found this beside the two byline readings in `test/gallery.test.js`:
    step the example's own width across the range and assert at each step that
    no label run crosses the block's rounded corner, the corner taken as the
    used radius scaled the way CSS scales one that overruns its box. The
    driver that read it is in `.tmp/ui-ux-badge/`.
  - From: UI/UX Override - the badge label between the two widths
- [x] Resolve user-feedback
  - From: version.control = null
- [x] `chatgpt-file-names`: Name the five ChatGPT bookmarklets
  `siteSpecific_ChatGPT_<WhatItDoes>`, so GitHub lists them in alphabetical order
  - **Issue**: The five `JSFormatted/siteSpecific_chatGPT_*.js` files open the
    site's part of the name with a lower-case letter. GitHub lists a folder by
    character code, every upper-case letter ahead of any lower-case one, so they
    come after `siteSpecific_YouTube_*` rather than between
    `siteSpecific_Amazon_*` and `siteSpecific_GitHub_*`.
  - **Goal**: All five files open `siteSpecific_ChatGPT_`, the deprecated one with
    the rest, and no file's content changes for it. What names them follows: the
    keys in `test-bm.json`, the raw link and the gist link's text in each README
    entry, the raw link in `index.html`, the planned ChatGPT names in this roadmap,
    and the file name inside each of the five gists. The `CHANGELOG.md` entries and
    the items under `## Complete` keep the name they were written with, and so do
    the pages under `examples/`, which are not named after a bookmarklet file.
  - **Done when**: `git ls-files JSFormatted` lists no `siteSpecific_chatGPT_`,
    `npm test` passes, the README check reports no error, and the gist check passes
    for the five.
  - Done 11.25.2026, with all four of those holding. The maintainer's local gist
    list still holds the five old names, and no tool rewrites a name in it, so
    `gitHubTask /rg` passes over these five until it is corrected. The issue #4
    item under `## User - Resolve Test Procedures` is the maintainer's, and keeps
    the old name too.
  - From: Existing Bookmarklets
- [x] `siteSpecific_chatGPT_PasteReadyBookmarkResponse`: Copy a paste ready
  bookmark from ChatGPT's conversation page as it is drawn now
  - **Issue**: ChatGPT redrew its conversation, and nothing on the page matches
    `turnSelector` or `answerAreaSelector` in the bookmarklet any more. A turn is
    now `[data-virtualized-turn]` and the answer in it is `[data-response-body]`.
    `findAnswerAreaChatGPTPasteReadyBookmark` falls through to its climb past the
    button's siblings, finds no answer there, and the click ends in the "REPAIR
    NEEDED" alert with nothing on the clipboard. Naming the two new marks is not
    enough by itself: each code block now sits in an element whose
    `data-chatgpt-copy-code` attribute repeats the whole code, and the clean up in
    `pasteReadyBookmarkResponse` turns the quotes inside that attribute into loose
    attributes, so the code is in the pasted bookmark a second time as broken markup.
  - **Goal**: Find the turn and the answer by the marks the page has now, with the
    older ones kept as fallbacks, and write the answer without the site's own
    attributes. Clicking Copy under an answer puts a bookmarklet on the clipboard
    that parses as a URL field leaves it, and the page it opens shows the answer:
    its headings, paragraphs, lists, tables and links, and each code block once, as
    plain text under its language.
  - **Repro**: Open a ChatGPT conversation, run the bookmarklet, and click the Copy
    button under an answer.
  - **Done when**: A test runs the file on a fixture page with that markup and
    placeholder text, clicks Copy, opens what the clipboard holds and reads the
    answer on the page it writes; and `node test-bm.js` on the file still gives the
    verdict its signed-in entry gives.
  - **Evidence**: `.user-feedback/html/siteSpecific_chatGPT_PasteReadyBookmarkResponse.htm` (local only;
    one turn as the site draws it now: the prompt, an answer with headings, rules
    and seven code blocks, and the row of buttons under the answer)
  - Done 11.25.2026, in `test/paste-ready.test.js` and on the saved turn, where the
    bookmark opens with all seven code blocks. Not tested on the site: the signed-in
    entry is the skip it was, `signed out of chatgpt`.
  - The deprecation check, asked before the fix, answered `by-hand`. It is not
    applied: the ask was for the fix, a run cannot take that status back, and the
    entry's signed-in run is the maintainer's to stop or keep.
  - From: Existing Bookmarklets
- [x] Check the deployed site in the scheduled run
  - Open the live site, open every example and practice page from its
    navigation, and fail on a broken link, a missing page, or a console error
    from the site's own script.
  - After a push that changes the site, wait for the Pages build to finish
    (`gh api repos/isocialPractice/bookmarklets/pages/builds/latest`) before
    checking.
  - From: Improve GitHub Pages Site
- [x] Give the page `siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` writes a
  real dark colour scheme, or take its dark rules out
  - Its `@media (prefers-color-scheme: dark)` block still darkens the code blocks
    on a page that never darkens. `body` carries `background: rgb(47 79 79 / 3%)`,
    which propagates to the canvas, so the saved page is painted near-white in both
    schemes. A dark code block on it is readable on its own terms, so this is a look
    rather than a break - but it is the same shape of problem the focus ring had,
    fixed on 11.22.2026 by dropping its dark branch. Either darken the canvas, the
    table, the headings and the body text together and keep the dark rules, giving
    the ring its `#58a6ff` back with them, or drop them. The reading in
    `test/gallery.test.js` that says the page is painted alike in both schemes is
    the one to change if the page is given a real dark mode, and it says so.
  - From: Existing Bookmarklets
- [x] **Install Page Names**: Add an install page with a drag-to-install link for each bookmarklet
  - A site can render `<a href="javascript:...">` for a reader to drag onto
    the bookmarks bar, which a GitHub README cannot. Build each `href` from the
    same join `test-bm.js` checks, percent-encoded, so what installs is what
    was tested.
  - One row per bookmarklet: name, one-line description, status ("ready to
    use" or "requires N changes"), the link to drag, and links to its README
    entry, gist and short.
  - Pages runs no build here, so a script generates the page and the result is
    committed. Regenerate it whenever a bookmarklet is added or repaired.
  - From: Improve GitHub Pages Site
- [x] Install Page Names 1: every file name on the install page is broken
  mid-word, at both widths the page lays the rows out as a table
  - **Issue**: `code.file` carries `overflow-wrap: anywhere` in its
    unconditional rule as well as inside `@media (max-width: 760px)`, so the
    break the media query reserves for the narrow layout applies at every
    width. Read off the committed page: 51 of the 54 names are painted on more
    than one line at 1280px and 53 of 54 at 761px, and they break mid-word -
    `dom_Clipboard_ConvertPageT` / `oMarkdown.js` at 1280px, and
    `dom_Clipboard_Conv` / `ertPageToMarkdown.` / `js` across three lines at
    761px, where the first column also sits at its `17ch` floor of 151px and
    the drag link beside it wraps onto five. The media query's own comment in
    `make-install-page.js` says `anywhere` is applied "here and not above the
    breakpoint" because "lowering it where the table lays out columns lets the
    browser crush the first one and break every name across two lines for no
    reason" - which is what the duplicate declaration above it does. The
    400px layout, where the break is wanted, reads correctly.
  - **Goal**: take `overflow-wrap: anywhere` out of the base `code.file` rule
    in `STYLE` and leave the copy in the media query, then `npm run
    install-page` and `node --test test/install.test.js`. Confirm at 761px
    that the first column still holds the longest name with the page not
    scrolling sideways and no column out of view; if an unbroken name pushes
    one out, the answer is a different `min-width` floor or `anywhere`
    returned at a width above 760px, not at every width.
  - **Also**: `test/install.test.js` reads that no table has anything to
    scroll and that the rows stack under 760px, and passes throughout, because
    nothing there counts the line boxes a name is painted on. Add that
    reading with the fix: a range over each `code.file` returns one client
    rect a line, so asserting one rect per name above the breakpoint pins
    this where a person would otherwise have to look.
  - From: Improve GitHub Pages Site
- [x] The saved page's table keeps its light-mode grid when the reader asks
  for dark
  - **Issue**: in `siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` the
    `@media (prefers-color-scheme: dark)` block overrides
    `div.codeBlockPasteReady`, `div.codeLangPasteReady` and
    `pre.codePasteReady`, but nothing overrides `table,th,td { border: 1px
    solid #d9d9e3; }`. Measured on the page the bookmarklet writes, with a
    nine column table in the answer: that grid reads 1.34:1 against the light
    canvas and 13.17:1 against the dark one, so the one value that is a quiet
    rule in light is a near-white grid on a near-black page, while the code
    block's border two paragraphs below it is `#3d444d` at 1.87:1. The table
    is the only part of the saved page that still reads as a light-mode
    element in dark.
  - **Goal**: add the table's dark rules beside the code block's, with a grid
    near `#3d444d` so both boxes are drawn at the same weight, and keep it
    under about 3:1 against rgb(19,20,20) so it reads as a rule and not a
    highlight. The header wash already follows the scheme - `rgba(236,236,241,
    .2)` paints `#f6f7f8` in light and `#3e3f40` in dark - so it needs
    nothing. The figure belongs in `test/paste-ready.test.js` beside the ring
    reading added this turn.
  - From: UI/UX Override - install page and saved page
- [x] `deprecated` and `tested by hand` are painted as the same pill
  - **Issue**: `.state.deprecated`, `.state.byHand` and `.state.unknown` share
    one rule in `make-install-page.js`, so the two statuses that appear are
    the same `#59636e` text on the same 1px border of the same colour, at the
    same 10px radius and 400 weight. CIE76 dE between them is 0: nothing but
    the words separates them, and they mean opposite things - one is withdrawn
    and not offered to install, the other is maintained and tested by a
    person. Contrast is not the problem; every pill clears AA on the white row
    (`ready to use` `#1a7f37` 5.08:1, `requires N changes` `#9a6700` 4.87:1,
    both greys 6.11:1), and ready against requires N changes is dE 62.5,
    falling to 14.5 as a reader with protanopia sees it, which still reads.
  - **Goal**: separate the two greys by something that is not colour, since a
    third colour would weaken the three-way reading that works. A dashed
    border on `.state.deprecated` against the solid one on `.state.byHand` is
    the smallest change and needs no new colour. The deprecated row already
    says "withdrawn, nothing to install" where its link would be, so the pill
    only has to stop claiming to be the same thing.
  - From: UI/UX Override - install page and saved page
- [x] The saved page's byline block loses its own shape on the dark canvas
  - **Issue**: the fixed block in the top left corner is `background: #000`
    behind a `2px solid black` border, with the 80px bottom-right radius that
    is the shape of the badge. Measured against the page beside it, its
    surface reads 20.08:1 in light and 1.14:1 in dark, where the canvas is
    rgb(19,20,20) - so in dark the block's own outline is all but gone and the
    rounded corner with it, though the white label on it still reads at 21:1.
    `test/gallery.test.js` holds four readings of this block, all of where the
    label sits inside it, and none of whether the block reads against what is
    behind it.
  - **Goal**: the border is already 2px and is the cheapest thing to colour:
    give it a dark-scheme value that clears 3:1 against rgb(19,20,20) and
    leave the `#000` surface, so the badge keeps its weight in light and gains
    an edge in dark. Add the reading to `test/gallery.test.js` beside the four
    it has, as the contrast of the block against the canvas in each scheme.
  - From: UI/UX Override - install page and saved page
- [x] `<code>` and `<kbd>` on `index.html` are drawn in the body's own face
  - **Issue**: `index.html` opens with `* { font-family: sans-serif,
    system-ui, helvetica; }` and carries no `code` or `kbd` rule, so the
    `<code>javascript:</code>` in the new Installing one paragraph computes to
    the body's own sans-serif at the body's own 16px with no background, no
    border and no weight of its own. It is legible - `#000` on white at 21:1 -
    but legible as prose: nothing marks it as the text of an address. The
    `<kbd>Ctrl</kbd>` and `<kbd>A</kbd>` in the paragraph below are not drawn
    as keys for the same reason. `install.html` does not have this: its
    `code.file` names `ui-monospace, SFMono-Regular, Consolas, monospace` and
    is painted in it.
  - **Goal**: one `code, kbd` rule in `index.html`'s style giving both the
    monospace stack `install.html` uses and a faint background, with a border
    and a little padding on `kbd` alone. The two places to check are the
    `javascript:` in the first Installing one paragraph and the `Ctrl` + `A`
    line in the second.
  - From: UI/UX Override - install page and saved page
- [x] The install page's first column gives up 101px at the top of the break
  band to recover one pixel
  - **Issue**: the breakpoint itself is right to the pixel - read with
    `overflow-wrap` forced back to `normal`, 1030px is the widest viewport at
    which a table really does hold a column out of view, and 1031px overflows
    nowhere - but `tbody th { min-width: 17ch }` beneath it is tuned for the
    narrow end of the band. At 1030px the break recovers one pixel in one table
    of five and the first column falls from 282px to 181px for it, breaking 53
    of the 54 names mid-word with 11 on three lines, beside roughly 340px of
    empty row. `dom_Clutter_ClickToHide.js` is split to `dom_Clutter_ClickToHid`
    / `e.js` at a width where it fitted whole one pixel earlier. A 1024px laptop
    is a common width and meets the worst of it. Walking the floor up at each
    width, 44ch still fits every table at 1030px and holds the column at 392px
    with 8 names broken and none on three lines; 42ch fits at 960px, 35ch at
    900px, and by 761px the present 17ch is within two characters of the most
    that fits, which is why the floor reads as correct when it is checked at the
    narrow end alone.
  - **Goal**: Resolve to [install-page-column-floor.prompt.md](.claude/prompts/install-page-column-floor.prompt.md)
  - From: UI/UX Override - the install page's column floor, and the saved page's heading rule
- [x] The `<hr>` under the heading on the saved page is painted the same in both
  schemes, and is now the loudest thing on the dark page
  - **Issue**: the bookmarklet declares nothing for the `<hr>` it writes after
    the page heading, so the browser paints it, and what the browser paints does
    not follow the colour scheme: rgb(238,238,238) in both. That reads 2.69:1
    against the light canvas and **15.91:1** against the dark one - 8.49:1
    against the table grid the same turn quieted to 1.87:1, and brighter than
    the 13.17:1 the grid itself was found at. It is the one near-white rule left
    on a near-black page, and now the first thing the eye meets there, which is
    the fault the grid and the badge edge were just fixed for, one element over.
  - **Goal**: give the `<hr>` a declared colour in the bookmarklet's sheet
    beside the rules for the table and the code block, quiet in light and
    quiet in dark, so the page carries one rule weight per scheme. The dark
    block already names `#3d444d` for both boxes; a heading divider may sit a
    step above a grid rather than matching it exactly, so pick the figure and
    say what it is against each canvas. Add the reading to
    `test/paste-ready.test.js` beside the grid and badge readings it already
    makes, measuring the rule as painted over the whole of its box - a default
    `hr` is a 1px inset border round a hollow middle, so a strip through its
    centre reads the canvas and not the rule.
  - From: UI/UX Override - the install page's column floor, and the saved page's heading rule
- [x] **Description Bound**: Read the description column in the install page's
  floor band, the half of the trade nothing asserts
  - **Issue**: the band added on 11.28.2026 holds the first column at 42ch from
    960px to 1030px, and every character it gains the description column gives
    up. `test/install.test.js` reads the first column's width, the names driven
    onto a third line and what goes out of view, and reads a description's text
    elsewhere; nothing in the suite reads how the description column is laid
    out at any width. A floor raised further would keep the band reading green
    with the descriptions crushed to a list of single words.
  - **Goal**: read `td[data-label='What it does']` in `readFit`, at the four
    widths `fit` already visits, so it costs no page visit of its own: the
    narrowest column, the most lines any description takes, and the fewest
    words a line any of them averages. Bound it against `BREAK_AT + 1` rather
    than an absolute figure. At 960px the column is 135px and its worst
    description is 5 words on 4 lines, 1.25 words a line; at 1031px with the
    break off that same description reads 134px and 1.25. So the band is no
    worse than the width above the breakpoint, and has one line of its own
    spare. An absolute "never one word a line" is a one-line margin that a
    single long description trips at both widths at once, blaming the band for
    a wrap it had no part in, and a plain `>=` against 1031px lands on exact
    equality and would flake. Pick the bound with both readings in hand, a
    ratio of the two widths with a stated tolerance being the likely shape, and
    say in the test's comment which numbers it was measured from, as the band
    reading above it does.
  - From: UI/UX Override - the install page's break band and the saved page's heading rule
- [x] Add the `# Media Bookmarklets` section to the README, worded like the
  other sections' introductions, with an empty group in the navigation list,
  and add `templates/media_TEMPLATE.js`
  - The heading must read exactly `# Media Bookmarklets`.
  - From: New Category - Media
- [x] `media_Image_ImageGallery.js` - every image on the page, including CSS
  backgrounds and the largest `srcset` candidate, in a grid with natural size,
  alt text and an open link
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Image_CopyImageList.js` - copy every image URL on the page as a
  plain list or Markdown, ready for a download tool
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Video_PlaybackSpeed.js` - set any HTML5 video from 0.25x to 4x
  with keys, beyond what a site's own menu offers
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Video_ForcePictureInPicture.js` - open the largest video on the
  page in picture-in-picture, including where the site sets
  `disablePictureInPicture`
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Video_LoopSection.js` - set A and B points on a video and loop
  between them
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Video_FrameStep.js` - pause and step one frame at a time, with the
  current time shown to the millisecond
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Video_GrabFrame.js` - save the current video frame as a PNG
  - A cross-origin video taints the canvas; say so plainly rather than
    downloading a blank image.
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Capture_ElementBounds.js` - click an element to copy its page
  position, size and device pixel ratio as JSON, for cropping a screen
  recording to exactly that element
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Capture_RecordingFrame.js` - overlay a frame at a social video
  size (1280x720, 1080x1080 or 1080x1920) and hide the scrollbars, to stage a
  screen recording
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Audio_ListMediaSources.js` - list every audio and video element's
  current source and `<source>` list, flagging `blob:` streams that cannot be
  saved directly
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Audio_SimpleProfanityFilter.js` - mute a playing video for as
  long as its captions show a profane word, and mask the word in the
  captions, with one click and nothing to set up
  - It hears the words through the captions, the way the
    [Advanced Profanity Filter](https://github.com/FrostCo/AdvancedProfanityFilter)
    extension's audio muting does: the video's own caption track, turned on
    hidden where it has one, and the captions a player draws on the page.
    No code is taken from that project, which is GPL-3.0.
  - The word list is built in. The file keeps harmless stand-in words that
    become the filtered words at run time, so the file, its gist and its
    README entry never spell one out. A reader who wants their own list sets
    `useRawArrayAudioSimpleProfanityFilter` to `true` and types the words
    into `customWordListAudioSimpleProfanityFilter`, at the top of the file.
  - Captions have to be available. Until it has read one, its badge asks
    the reader to turn them on, and a player in a frame from another site is
    named as out of its reach.
  - Built 11.30.2026
  - From: New Category - Media
- [x] `media_Svg_ExportSvgs.js` - list every inline SVG with a preview, to copy
  or download as a standalone file
  - Built 11.30.2026
  - From: New Category - Media
- [x] Description Bound 1: the reading is bounded against the worst width on
  the page, and an assertion already in the file fails before it does
  - **Issue**: `BREAK_AT + 1` is not a neutral baseline, it is the floor of
    the whole range. Stepping every width from 761px to 1280px and reading the
    narrowest `td[data-label='What it does']` on the page at each, 1031px and
    1032px are the two worst widths in the range at 134px, with 960px and
    961px next at 135px. All four sit at 14 lines and 1.25 words a line, which
    are also the worst figures in the range. So the test asks whether the band
    is at least nine tenths as good as the page's own worst reading, and the
    band clears it by a pixel.
  - **Issue**: the slack that leaves is wider than the band can be pushed.
    Walking the floor up a character at a time with the rule added to the live
    page, the new reading still passes at 43ch, 44ch, 45ch, 46ch, 47ch and
    48ch, and first fails at 49ch with 115px and 16 lines. But
    `the first column is held at the top of the break band, and holds nothing
    out of view` asserts `strictEqual(outOfView, 0)`, and that fails at 43ch
    with 8px out of view. For the failure the new test's own comment names -
    the floor at `50ch`, 112px and 17 lines - the out-of-view assertion has
    already failed seven characters earlier. The new reading never fires
    first, so it does not guard the change it says it guards.
  - **Issue**: what passes the bound is the state the item was written to
    catch. At 960px `siteSpecific_GitHub_ResizeRepoTableColumns.js` carries
    "Resize repository directory table columns." painted on four lines -
    `Resize` / `repository` / `directory table` / `columns.` - three of the
    four holding one word. The item asked for a reading that fails when
    descriptions are "crushed to a list of single words"; that is a list of
    single words, and it is green.
  - **Goal**: bound the band against a width that is not itself a cliff
    bottom. 1280px reads 313px, 5 lines and 2.50 words a line, and 1030px -
    the band at its best - reads 183px, 9 lines and 1.67, so either gives a
    bound with somewhere to fall. Keep `BREAK_AT + 1` as a reported figure in
    the message, since the comparison to the width above the breakpoint is
    worth printing, but do not make it the thing the assertion divides by.
    Re-measure the floor walk afterwards and state the character at which the
    new bound fails, so it can be checked against the 43ch the out-of-view
    assertion fails at - a bound that still fails later than 43ch is a bound
    that still never fires.
  - **Note**: the three readings are a page-wide minimum, maximum and minimum,
    and at every width from 960px up all three come from the Site Specific
    table, which carries 36 of the 54 rows. That is correct for a guard and
    worth saying in the comment, because the other four tables never reach the
    bound and the reading says nothing about them.
  - From: UI/UX Override - the install page's break band and the saved page's heading rule
- [x] The band's narrow edge at 960px costs the reader more than it buys
  - **Issue**: one pixel decides it. At 959px the first column sits at its
    17ch floor of 175px with 53 of 54 names broken and 13 on three lines,
    and the description column is 269px with the tallest description on 6
    lines and 2.50 words a line, the page 8102px tall. At 960px the 42ch
    floor turns on: the first column goes to 374px and the names recover -
    10 of 54 broken, none on three lines - but the description column halves
    to 135px, the tallest description goes to 14 lines, the worst averages
    1.25 words a line, and the page grows to 11297px, 3195px and 39% taller
    for a pixel of extra width. The narrowest tail left on a broken name is
    7px at both widths, so the floor does not improve the worst break, only
    the count of them.
  - **Goal**: decide whether the band should start higher than 960px. It
    reads as worth making from about 1000px up, where the description column
    is 162px and 10 lines and climbing, and clearly worth it at 1024px and
    1030px, 179px and 183px at 9 lines. At 960px it is not: the names are
    bought with descriptions a reader meets as a stack. The figures in
    `make-install-page.js` say 44ch fits from 1000px up and 41ch at 950px,
    which is what put the edge at 960px - the edge was chosen by what fits,
    not by what reads. Walking the band's `min-width` up to 1000px and the
    floor to 44ch is the shape to measure first.
  - **Decided** 12.01.2026: the band does not start higher, it goes. Walking
    its edge up relocates the cliff rather than removing it - at 1000px a 44ch
    floor is still 40% of the table, so the first column still jumps and the
    description column still falls by as much, at whatever pixel the edge sits
    at. The floor is replaced by a share, `tbody th { width: 27% }` from 761px
    up, which grows with the table and has no edge. The 960px reading goes
    from 135px, 14 lines and 1.25 words a line to 229px, 8 lines and 2.50, and
    959px to 960px is no longer a step at all. 27% is the narrowest share that
    keeps what the band was added for - no name on three lines from 960px up -
    which 26% loses at 960px to 970px, and every point above it costs the
    description column 7px at 1031px.
  - From: UI/UX Override - the install page's description column
- [x] One 57-character file name sets the Site Specific first column from
  1031px to 1280px, and the description column pays for it
  - **Issue**: above the breakpoint no break applies, so the longest name is
    an unbreakable word and the column is as wide as it.
    `siteSpecific_YouTube_takeNotesAndAddRemovableTimeMarks.js` is 57
    characters and holds the Site Specific first column at 446px from 1031px
    all the way to 1280px, while the other four tables sit at 282px to 306px.
    The description column in that table is 134px at 1031px against the
    279px to 296px the other four have at the same width. Crossing out of the
    band upward is therefore a regression a reader sees: at 1030px the page
    is 8999px tall with descriptions at 183px and 9 lines, and at 1031px it is
    10319px with the same descriptions at 134px and 14 lines. The page gets
    1320px taller when the window is widened by one pixel.
  - **Goal**: let the name break above the breakpoint too, rather than only
    below it. `overflow-wrap: anywhere` on `code.file` with the first column's
    floor holding it open would keep the 1031px column near the 374px the band
    gives it instead of 446px, and the readings to check afterwards are the
    ones already in `test/install.test.js`: no name on three or more lines,
    nothing out of view, and the page not scrolling sideways. The alternative
    is shortening that one file name, which is a rename across the gallery,
    the README and `test-bm.json`, and buys the same pixels only until the
    next long name.
  - From: UI/UX Override - the install page's description column
- [x] Propose a reading that no width is worse than a narrower one, which is
  what would have caught both cliffs without anybody looking
  - **Issue**: every reading in `test/install.test.js` is taken at four named
    widths, so a defect between them is invisible, and both of the page's
    cliffs are defects between them. The sweep that found them stepped 761px
    to 1280px one pixel at a time, 520 readings, and the shape it drew is a
    sawtooth: the description column climbs from 149px at 761px to 269px at
    959px, drops to 135px at 960px, climbs to 183px at 1030px, drops to 134px
    at 1031px, then climbs to 313px at 1280px. Widening the window makes the
    page worse at exactly two pixels in the range, and nothing in the suite
    can see either.
  - **Goal**: step the range and assert the narrowest description column never
    falls, and the tallest description never rises, by more than a stated
    fraction from one width to the next. It fails on the page as it stands,
    at 960px and at 1031px, so it is the reading to write after the two found
    issues above are resolved rather than before. A pixel step over 520 widths
    in one browser took about 90 seconds here; a 5px step reads both cliffs
    just as clearly and costs a fifth of that, since each cliff is a drop of
    about 50px and 5 lines rather than a rounding.
  - **Done** 12.01.2026: written rather than only proposed, at a pixel a step
    rather than five. A resize and a reading cost about 3ms on this page, so
    the whole of `test/install.test.js` runs in 2.6 to 2.8 seconds at a pixel
    against 1.16 at five, and a pixel is what reads a cliff that recovers
    before the next sample - which neither of these two did, but is the same
    class of defect. It fails on the old rules put back on the live page, at
    960px and 1031px on the width and the lines at once, and the page as it
    stands drops 0.00% and rises 0.00% at every one of the 520 widths.
  - From: UI/UX Override - the install page's description column
- [x] Read the badge's label itself in the corner sweep, not only its distance
  from the corner
  - The sweep added on 11.25.2026 steps each example's own layout width from
    320px to 1600px on all five pages and asserts that no glyph run of the
    label crosses the rounded corner the block is clipped by. It cannot see
    the label. A word broken across two lines, a label that stops lining up
    with the icon above it, a wrap that comes and goes twice as the page
    widens, and five inline copies that have drifted apart are all inside the
    shape, and all pass it.
  - Read the label's own words at the steps that sweep already takes, so the
    pass costs one more evaluate a width rather than a second sweep of its
    own. Assert at every width that the label reads `ChatGPT Bookmark` on one
    line, or `ChatGPT` and `Bookmark` one whole word to a line, and never a
    word broken across two; that its lines start at one left edge, and at the
    icon's left edge while they sit under it; that the badge takes its three
    shapes - the label stacked under the icon, the label on one line under it,
    the label on one line beside it - once each and in that order as the page
    widens; and that the five pages lay the label out alike at every width.
  - The reading that verified the reserve is in `.tmp/ui-ux-badge-wrap/`, as a
    `node --test` file with those collectors. `_BADGE_WRAP_BARE=1` takes the
    label's `padding-right` back off, which is the control: run that way it
    fails at 840px and at 1191px, standalone and framed, and passes the rest.
  - Done 12.02.2026: `readBadgeLabel` reads the label a character at a time, so
    each line box is named by its own words, and it is evaluated in the corner
    sweep's own width loop - one more evaluate a width, no second pass over the
    five pages. Four readings in `test/gallery.test.js`: the lines are the
    label's whole words broken at its spaces, they share one left edge and the
    icon's while they sit under it, the three shapes come once each and in the
    order `BADGE_SHAPES` names, and the five pages read alike at every width.
    The shapes change at 884px and 1231px on all five. The file is 41 readings,
    all passing.
  - From: Test Harness
- [x] **Badge Icon Fill**: Bring the five committed examples in step with the
  page the bookmarklet writes now, so they follow the reader's colour scheme
  - All five predate the `<meta name='color-scheme' content='light dark'>` the
    bookmarklet added on 11.25.2026, and carry neither it nor the dark rules on
    the code blocks and the focus ring. So each is painted near-white in both
    schemes, where a page saved today is rgb(249,250,250) in light and
    rgb(19,20,20) in dark, and the gallery shows a reader in dark mode five
    pages that do not behave like the bookmarklet's own output.
  - It is an edit to the five files, not a re-save: re-running the bookmarklet
    needs the original answers on a signed-in site, which no run reaches. Add
    the meta to each head and the two `@media (prefers-color-scheme: dark)`
    blocks to each style, copied from the bookmarklet, the way the badge and
    ring work of 11.22.2026 and 11.25.2026 edited these same pages.
  - The reading in `test/gallery.test.js` that each committed example is
    painted alike in both schemes is the one to change when they are: its
    message says what to put in its place, which is the ring measured at
    `#0969da` against the light canvas and `#58a6ff` against the dark, as
    `test/paste-ready.test.js` measures them on the page the bookmarklet
    writes.
  - Each example's own title and heading, set on 11.20.2026, are kept. Found on
    11.26.2026, working the dark colour scheme item.
  - Done 12.02.2026: each head carries the meta, and each sheet the `hr` rule it
    never had plus a dark block holding the overrides for the rules that page
    declares. Measured as painted, all five now give rgb(249,250,250) in light
    and rgb(19,20,20) in dark, the figures the bookmarklet's own page gives: the
    ring #0969da then #58a6ff, the badge's border 20.08:1 then #6e7681 at
    4.02:1, the heading's rule #afb8c1 at 1.92:1 then #484f58 at 2.23:1, the
    table's grid 1.34:1 then #3d444d at 1.87:1. The code block keeps its black
    surface and gains a 1px edge, black in light where the block is black and
    #3d444d in dark, so the two schemes lay out alike and the block still reads
    as a block on a near-black canvas. The reading that asserted one surface is
    now the one that asserts two, with the ring's two colours beside it.
  - From: Improve GitHub Pages Site
- [x] Document which bookmarklets, alone or as a set, are worth porting to a
  browser extension, in `docs/extensions.md` linked from the README
  - One row per bookmarklet or set: what the port would gain, the permissions
    it would ask for (`activeTab` rather than broad host permissions wherever
    it can), what would block it, and whether a userscript is the lighter
    route.
  - Sets that belong together, such as the `window_style_` family, the
    YouTube notes and time-mark bookmarklets, the GitHub repository-table
    bookmarklets, and the ChatGPT answer bookmarklets.
  - A port keeps the safety rule under `## Test Harness`, and asks for no
    permission it does not use.
  - Nothing is built here; the document decides what would be.
  - Done 12.02.2026: `docs/extensions.md`, linked from the README beside the
    testing paragraph. All 66 bookmarklets are covered, in 17 rows across four
    verdicts: five sets worth an extension, five lighter as a userscript, four
    that stay bookmarklets, and three rows that are never ported. Each row
    carries the gain, the manifest keys, the obstacle and the userscript
    answer, and the document opens with what `activeTab` buys against
    `host_permissions`, which is the line nearly every verdict turns on. The
    build order is the selection marks, the notes, the markdown converter, then
    the GitHub table only if a shared API client and the reader's own token are
    wanted.
  - From: Browser Extensions
- [x] Make a short part of every new bookmarklet: extend the paragraph at the
  top of this file so a new bookmarklet's item ends with its short posted and
  its video block in the README
  - Done 12.02.2026: the opening paragraph runs file, test entry, passing test,
    gist, README entry, short posted, video block in place of the comment, with
    a third bullet for the short and a paragraph for the one case a run cannot
    make one. `## Short Videos` says it is the backlog of what was published
    before the rule, and the social media skill records the same under "The
    work in TODO.md" and in its `## Changes`.
  - From: Short Videos
- [x] **Nav Focus Ring**: `index.html` and `install.html` do not follow the
  reader's colour scheme, so a dark reader meets two light pages and five dark
  ones
  - **Issue**: the five examples were brought in step with the bookmarklet's
    own output on 12.02.2026, so each paints rgb(19,20,20) when the reader asks
    for dark. Neither `index.html` nor `install.html` declares a
    `color-scheme`, and neither puts a background on its body, so the browser
    paints both light whatever the reader asked for. In dark mode the gallery
    is now a white page with black prose framing a near-black example, and the
    install page beside it is white too. Nothing in the suite reads either
    page's own surface, so every reading in `test/gallery.test.js` and
    `test/install.test.js` passes on it.
  - **Goal**: give both pages the two schemes the saved pages have - the
    `<meta name='color-scheme' content='light dark'>` in the head and a
    `@media (prefers-color-scheme: dark)` block for the surfaces each paints
    itself. On `index.html` that is the `code` and `kbd` wash, the `kbd`
    border, the frame's own edge, the marked navigation link and the pause
    control; on `install.html` the table, its header row, the status pills and
    the `code.file` wash. `install.html` is generated by
    `make-install-page.js`, so its rules are edited there and the page
    regenerated with `npm run install-page`, never by hand. Read both as
    painted in each scheme, the way `test/gallery.test.js` reads the examples,
    rather than asserting declared values.
  - From: Found Issue - the gallery stays light while the examples it frames darken
- [x] Badge Icon Fill 1: the corner badge's ChatGPT mark is painted white on
  its own white disc in dark mode, so the badge opens on a blank disc
  - **Issue**: the canvases, the rules and the ring are right, and the page
    reads as one design in both schemes. The badge's mark does not. The icon is
    `<path fill='currentColor'>` on an `svg` carrying `background: white`, and
    `div[data-side='1'] svg` in these five sheets sets no colour of its own, so
    the fill comes from the inherited `color` - which is exactly what the
    `color-scheme` meta added on 12.02.2026 lets the browser flip. Signed out,
    Chromium, all five examples opened directly at 1280x900 and again inside
    `index.html`'s frame, read from the pixels inside the disc's own box: in
    light the fill computes `rgb(0,0,0)` and 714 of the 1436 pixels in the disc
    are the mark; in dark the fill computes `rgb(255,255,255)` and **0 of 1436**
    are. Ten of ten dark readings, every page, both views. The block's outline,
    its 80px corner and the white label are all unaffected, so the shape still
    reads as a badge and only its mark is gone - and because the disc is the
    brightest thing on a near-black page, it is the first thing a reader's eye
    lands on. No contrast reading can catch it: there is no text run in the
    disc, and the block's border still passes 1.4.11 at 4.02:1.
  - The bookmarklet does not share the defect. `div[data-side='1'] svg` in
    `JSFormatted/siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js` carries
    `color: #000;`, added after these five were saved. The 12.02.2026 edit
    copied the meta, the `hr` rule and the dark block across from that sheet
    and left this one declaration behind, and it is the only declaration in
    either sheet the scheme flip can strand: `background: white` appears once
    per example, on this svg, and every other colour in these sheets is pinned.
  - **Goal**: add `color: #000;` to the `div[data-side='1'] svg` rule in each
    of the five `examples/chatGPT_Bookmark_*.html` sheets, so the mark stays
    black on its white disc in both schemes, as the bookmarklet's own sheet
    already has it. Nothing else in the sheets changes.
  - **Done when**: a reading in `test/gallery.test.js` beside the badge's other
    four asserts the mark is painted in both schemes - the svg's own box shot
    in each scheme and the pixels inside the disc that differ from it counted,
    which is hundreds on a mark a reader can see and none on a mark painted in
    the disc's own white - and it passes on all five pages. It belongs with the
    badge readings rather than with the surface readings: the question is not
    what ratio the mark makes against the disc but whether anything was drawn
    on it at all. `npm test` passes.
  - From: Improve GitHub Pages Site
- [x] Nav Focus Ring 1: the ring a reader is given on Tab in the gallery's
  navigation is drawn on the face the dark block raised, where it reads 2.7:1
  - **Issue**: both pages follow the reader's scheme, and everything the item
    set out to repaint reads well in both. The one thing the dark block moved
    out from under is the focus ring. `a:focus-visible` on `index.html` draws a
    3px `#0969da` ring at a 2px offset, which the offset puts outside the link's
    own box and on whatever the parent paints - and `.sideNav` paints `#021` in
    light and the new `#262c36` in dark. Signed out, Chromium, 1280x900,
    reached by Tab so `:focus-visible` matches, and read against the surface as
    painted: on the committed page the block is `rgb(0,34,17)` in **both**
    schemes, because it declared no `color-scheme`, and the ring reads 3.27:1
    either way. On the working copy it reads 3.27:1 in light and **2.7:1 in
    dark**, under the 3:1 WCAG 1.4.11 asks of a shape a reader has to make out.
    Both navigation links fail it, the plain one and the one marked
    `aria-current`, since the ring sits on the block in both cases.
  - Nothing else on either page lost its ring. `#showToggle` and the prose
    links read 3.61:1 in dark and 5.19:1 in light, and `install.html`'s drag
    links 3.61:1, all on the canvas rather than on a raised face. The
    navigation is the one face this run put behind a ring.
  - **Goal**: give the dark block an `outline-color` for the ring the way the
    five examples' own sheets already do, where
    `div.tableScrollPasteReady:focus-visible` carries `outline-color: #58a6ff`
    in dark. One `outline-color: #58a6ff;` on
    `a:focus-visible, button:focus-visible, iframe:focus-visible` inside that
    block reads **5.56:1** on the navigation block, measured the same way, and
    leaves light at 3.27:1 untouched - and it keeps the three pages a
    reader moves between drawing the same thing the same way, which is what the
    `code` and `kbd` wash was matched for. `install.html` needs no such rule at
    its own 3.61:1, but its ring is generated by `make-install-page.js`, so if
    one is given to it there it is edited there and the page regenerated with
    `npm run install-page`, never by hand.
  - **Done when**: a reading beside the gallery's surface readings in
    `test/gallery.test.js` Tabs to each kind of focusable thing `index.html`
    carries - a navigation link, the marked navigation link, the pause control
    and a prose link - in both schemes, and asserts the outline against the
    surface painted behind it rather than against the canvas, failing under
    3:1. Tab rather than `focus()`, because `:focus-visible` answers to how the
    element was reached and a programmatic focus leaves `outline-color` at
    `currentColor`, which reads 16.98:1 and passes anything. The control is the
    rule taken back off: read that way the two navigation links fail at 2.7:1
    and the rest pass. `npm test` passes.
  - From: Found Issue - the gallery stays light while the examples it frames darken
- [x] Say what the server answered when the page an entry opened is not that page
  - `playEntry` throws away the response `page.goto` returns, so an entry whose
    site answered with an error page still goes on to `checkRequires`, finds
    none of its selectors there, and reports `site changed: <selector> not found
    on <url>`. On 11.28.2026 the full run's one failure was
    `siteSpecific_GitHub_ListOldNewestCommits` on a `Too many requests` page,
    429 after the suite's other GitHub entries had been through the same host.
    The bookmarklet and the selector were both fine and the verdict named a
    redesign. `failure.md` carries the page's own words, so a reader who opens
    it meets the rate limit in the ARIA snapshot, but the verdict line, the
    summary and the exit code all say the site changed, and `AGENTS.md` then
    sends the next run looking for what replaced a selector that never went
    anywhere.
  - Keep the response and read its status. A status outside the 2xx range fails
    the entry with what the server answered rather than with `site changed`, and
    `failure.md` leads with that instead of with a snapshot of an error page. A
    rate limit and a 404 are reasons to run again later; a redesign is work, and
    a verdict that cannot tell them apart costs a triage cycle each time.
  - The `requires` check stays the judge for a page that was served. This is
    about a page that was not.
  - Done 12.05.2026. `playEntry` keeps the response and `checkServed` reads its
    status before the sign-in check and before `requires`. A status outside the
    2xx range fails the entry with `site answered <status>`, and `failure.md`
    leads with the status, the host that answered and the server's own words -
    scrubbed, so an address held in a variable stays out of the report. One case
    turned out to be a skip rather than a failure, and the full run found it: an
    entry with `auth` whose page is refused is the sign-in refused, so it reports
    `signed out of <site>: the site answered 403` and the run still exits 0. The
    two signed-in ChatGPT runs meet the site's bot check and are that case; their
    skip used to name the selector the sign-in check waited for. Two readings in
    `test/harness.test.js` hold both halves, and `npm test` passes with 51 of 68
    entries passing and none failing.
  - From: Test Harness
- [x] `bookmarklet-file-names`: Name every remaining bookmarklet file
  `type_Focus_ShortDescription`, so the folder sorts and reads alike throughout
  - **Issue**: Twelve files in `JSFormatted/` and one file in `templates/`
    break the naming rule `AGENTS.md` and the README state as
    `<type>_<Focus>_<WhatItDoes>`, where the type opens lower case, the focus
    and the description each open upper case, and each part is one camelCase
    run with no underscore inside it. `dom_search_page.js` opens both of its
    later parts lower case. `siteSpecific_gmail_ExpandLabelFolderMouseMoveEmail.js`,
    `siteSpecific_w3Schools_exampleLineNumbers.js` and
    `siteSpecific_w3Schools_hideSideBar.js` open the site's part lower case,
    the last two opening the description lower case as well.
    `siteSpecific_YouTube_dynamicHistorySearch.js`,
    `siteSpecific_YouTube_takeNotesAndAddRemovableTimeMarks.js` and the four
    `window_style_*SelectedText.js` files open the description lower case, the
    four also opening the focus lower case.
    `siteSpecific_Stackoverflow_Add_Answer_Anchor_Links.js` and
    `siteSpecific_Stackoverflow_Copy_Answer_Anchor_Links.js` split the
    description across four underscored words. GitHub lists a folder by
    character code, every upper-case letter ahead of any lower-case one, so
    the lower-case focuses sort away from the sites they belong beside,
    exactly as the five ChatGPT files did before `chatgpt-file-names`.
  - **Goal**: Rename the thirteen files, with no change to any file's content:
    `dom_search_page.js` to `dom_Search_SearchPage.js`, after the entry heading
    `Search - Search Page`; the two Stack Overflow files to
    `siteSpecific_Stackoverflow_AddAnswerAnchorLinks.js` and
    `siteSpecific_Stackoverflow_CopyAnswerAnchorLinks.js`;
    `siteSpecific_YouTube_dynamicHistorySearch.js` to
    `siteSpecific_YouTube_DynamicHistorySearch.js`;
    `siteSpecific_YouTube_takeNotesAndAddRemovableTimeMarks.js` to
    `siteSpecific_YouTube_TakeNotesAndAddRemovableTimeMarks.js`;
    `siteSpecific_gmail_ExpandLabelFolderMouseMoveEmail.js` to
    `siteSpecific_Gmail_ExpandLabelFolderMouseMoveEmail.js`;
    `siteSpecific_w3Schools_exampleLineNumbers.js` and
    `siteSpecific_w3Schools_hideSideBar.js` to
    `siteSpecific_W3Schools_ExampleLineNumbers.js` and
    `siteSpecific_W3Schools_HideSideBar.js`; the four
    `window_style_<x>SelectedText.js` to `window_Style_<X>SelectedText.js`; and
    `templates/window_style_TEMPLATE.js` to `templates/window_Style_Template.js`,
    renaming `templates/siteSpecific_GitHub_TEMPLATE.js` to
    `templates/siteSpecific_GitHub_Template.js` with it so the two templates
    keep one spelling. What names them follows, as it did for
    `chatgpt-file-names`: the keys in `test-bm.json`, the raw link and the gist
    link's text in each README entry and that entry's anchor in the contents
    list, the raw links in `index.html`, the names `make-install-page.js`
    writes into `install.html`, the names in `docs/` and `test/`, the planned
    names in this roadmap, and the file name inside each posted gist.
    `CHANGELOG.md` and the items under `## Complete` keep the names they were
    written with, and so do the pages under `examples/`, which are not named
    after a bookmarklet file. A case-only rename on this file system needs
    `git mv -f` through a temporary name, and the maintainer's local gist list
    holds the old names afterwards until the maintainer corrects it, the way
    it did for the five ChatGPT files.
  - **Done when**: `git ls-files JSFormatted templates` lists no name failing
    the pattern, `npm test` passes, the README check reports no error, and
    `node ._bookmarklet.js gists --check <name>` passes for every renamed file.
  - Done 12.05.2026. Fourteen files moved, the thirteen named above and
    `templates/siteSpecific_GitHub_TEMPLATE.js` with them; git records each as a
    rename, the case-only ones through a temporary name. The twelve gists carry
    the new file name and `gists --check` reads 12 OK, 0 DIFF, 0 MISSING, 0
    DUPLICATE. `verify` reports 66 entries and 0 errors, and `make-install-page.js
    --check` exits 0 against the regenerated page. The two template names left are
    `media_TEMPLATE.js` and `newType_TheFocus_WhatItDoes-JSFormatted.js`, which
    this item does not name and which `.claude/constants.md` and `AGENTS.md` name
    as the files to start from; a run never edits a constants file, so renaming
    either would leave those instructions pointing at nothing. The maintainer's
    local gist list holds the twelve old names, as it has held the five ChatGPT
    ones since 11.25.2026, so `verify` warns once per renamed file until it is
    corrected and `gitHubTask /rg` passes over them.
  - From: Existing Bookmarklets
- [x] Add the `# Accessibility Bookmarklets` section to the README, worded like
  the other sections' introductions, with an empty group in the navigation
  list, and add `templates/accessibility_TEMPLATE.js`
  - The heading must read exactly `# Accessibility Bookmarklets`.
  - Done 12.05.2026. The section sits after `# Media Bookmarklets`, where that
    one was added, and its group in the document navigation carries no items
    until the first `accessibility_` bookmarklet lands. `Accessibility` is named
    in `make-install-page.js`'s `TYPES`, which `test/install.test.js` asserts for
    every README type section: a section the generator does not name puts its
    rows under Other. The template follows `media_TEMPLATE.js`, down to the
    `TheFocusWhatItDoes` suffix a reader replaces, and adds what an
    accessibility check needs: the accessible name of an element, an outline and
    a label in words beside it rather than colour alone, a count of what failed,
    and a note of any frame from another site that was not read. It never
    repairs the page.
  - From: New Category - Accessibility
- [x] `media_Audio_SimpleProfanityFilter.js`: make and post its short, `Short - Audio - Simple Profanity Filter`, and its GIF, then put the video block in place of its README entry's comment
  - No frame shows an unmasked word: record on the captions fixture with the
    filter on before the first filtered line, so the captions read **** and the
    badge counts each mute.
  - Posted 12.05.2026:
    [Short - Audio - Simple Profanity Filter](https://www.youtube.com/shorts/7n0seD5mcDE),
    public (`STATUS=uploaded PRIVACY=public`), in the `Bookmarklet Shorts`
    playlist, and its README entry links it in place of the comment.
    - Recorded by `test-bm.js --short` from a scratch config under `.tmp\`,
      which is the tracked entry with the bookmarklet run before the video is
      played rather than after it. The filter is therefore on before any caption
      is drawn at all, so a frame holding an unmasked word cannot exist rather
      than merely not happening to: the tracked entry clicks play first and
      relies on the run landing inside the clean opening line. The tracked entry
      is unchanged.
    - It runs 4.4 seconds, 44 frames at 10 fps, and the arc is whole: the badge
      reads `Muted 0 times` over the clean opening line, `****` with the player
      muted over each of the two filtered lines, and `Muted 2 times` with the
      sound back on over the closing clean line, which is the line holding a
      filtered word's letters inside ordinary words that the filter leaves
      alone. `check-still.mjs` reads `STILL=none longest=0.2`.
    - Every frame of the recording and of the MP4 was read against the masking
      table, as a strip of each frame's caption line: all 44 of each, every
      filtered line `****`. The page is this repository's own `captions.html`
      fixture, whose own source spells no filtered word, so there is no real
      name, picture or data on screen and no sign-in control anywhere on it.
    - Its GIF is posted to Giphy, 12.05.2026, with the short as its source, and
      is newer than the MP4 it was made from.
    - **The `Bookmarklets` collection add is owed.** The call answered
      `GIPHY_COLLECTION FAILED: the Add to Collection picker has no Bookmarklets
      tile`, so the add is left for the next run, which makes it before anything
      else. The GIF is never posted again for it.
  - From: Short Videos
- [x] `media_Audio_SimpleProfanityFilter.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - 12.05.2026: the draft is filled and `check` reads `ready` with no violations -
    its title is the entry's README heading and its gist id the entry's. The
    publish on the everyday route failed: the compose box resolved on the page and
    the click on it timed out after 30 seconds, waiting for the element to be
    visible, enabled and stable, with a typeahead list open over it. The receipt
    for x carries no link, so nothing was posted and the item is not done. X is
    signed in and `doctor x` lists `everyday` among its drive modes, so this is
    not the sign-in gate: the next run that reaches the item publishes the same
    draft again with `--force`, which revisits only the site that failed.
  - 12.06.2026: published. The same draft went out on the everyday route with
    `--force`, the caret going into the compose box by focus rather than by a
    click, which is the change `cross-os-automation-mcp` carried since the
    failure above. The draft reads `status: published`, its receipt for x
    carries the post's link (status 2129330170171367849), and the ledger's
    `lastPostAt` has an `x` key. Nothing about the recipe had drifted from the
    constants, and `doctor x` listed `everyday` among its drive modes.
  - From: X Posts
- [x] Read the two pages' own surfaces at a phone width, not at a desktop width
  alone
  - The surface readings added on 12.03.2026 open `index.html` at 1280px and
    `install.html` at 1280px, one width each, and the scheme they are read in
    is the only thing that varies. Both pages lay themselves out differently
    below their breakpoints: the gallery's grid drops to one column under
    761px, and the install page's table stops being a table there and becomes a
    stack of labelled blocks, which paints two rules nothing reads - the card
    border on `tbody tr` and the label on `tbody td::before`, both of them
    inert while the table is a table, as the dark block's own comment says. A
    dark value wrong in either would pass the suite.
  - Read the surfaces each page paints itself at a phone width as well as at a
    desktop one, in both schemes, which is the width the existing readings
    already take for the examples. `INSTALL_SURFACES` gains the two the stack
    paints, read where they are painted: the pseudo-element label is content on
    `::before` and carries no text node, so `getComputedStyle(el, "::before")`
    is what answers for it. Measured on 12.03.2026 the label reads 6.11:1 in
    light and 6.43:1 in dark and the card border is drawn 43 per channel off
    the canvas, so the reading passes as it stands and is a guard rather than a
    repair.
  - The driver that took those readings is in `.tmp/ui-ux-scheme/`. It also
    sweeps every run of words and every border on both pages against the
    surface each is painted on - 85 runs and 32 edges on the gallery, 730 and
    884 on the install page, all of them clear at both widths and in both
    schemes - which is the net that catches a surface left painted for the
    other scheme without a selector having to be named in advance.
  - From: Test Harness
- [x] Say what the API answered when a bookmarklet's own request was refused,
  not what its element did not become
  - A bookmarklet that calls a site's API reports a refused request as a
    missing element, because the element is the only thing the entry reads. On
    12.04.2026 the `--all` run failed
    `siteSpecific_GitHub_ShowFileSize` with
    `step 42: #sizeCol--__-unlikely_-_name-__--sizeCol matches 0, not 1`, and
    `failure.md` added that the entry got past what it `requires` and the
    bookmarklet did not throw, so what failed was the entry's own step. What
    had actually happened is in the console lines: three
    `403 (Forbidden)` from `api.github.com`, the anonymous rate limit, reached
    after the run's five other GitHub entries had been through the same host.
    Run on its own minutes later the same entry passed in 41.9s, with the same
    403s logged and enough budget left to finish.
  - This is the companion to the item queued on 12.02.2026 about the page an
    entry opened, one layer down: that one is the status of the navigation the
    harness made, this one the status of a request the bookmarklet made. Both
    end in a verdict naming a selector, which `AGENTS.md` then sends the next
    run looking for a redesign behind.
  - Collect the failed requests the page made while the entry ran, and where an
    entry fails with a step or an expectation after one, lead the verdict and
    `failure.md` with what the server answered - the host, the status and how
    many - rather than with the selector. A rate limit is a reason to run again
    later; a redesign is work.
  - The ordering is the other half, and is the cheaper half: the six GitHub
    entries run back to back against one anonymous budget, so the last of them
    is the one that pays. Spacing them, or running them against a budget the
    suite does not share, stops a healthy bookmarklet reading as broken in
    `--all` while passing alone.
  - From: Test Harness
- [x] Assert the ring is not drawn when a box is reached by clicking it, which
  is the half of `:focus-visible` nothing reads
  - The ring reading added on 12.04.2026 presses Tab and asserts what the ring
    is painted on, which is the half a keyboard reader needs. The other half of
    `:focus-visible` is that a box reached with a pointer is given no ring, and
    nothing in the suite says so. `:focus-visible` is the browser's own state
    and matches after a Tab whatever the sheet spells, so a rule written
    `:focus` instead would pass every assertion the ring pass makes - the state
    matches, the outline is solid, the colour is the colour - and still draw a
    ring around every link a reader clicks. The pass cannot tell the two
    spellings apart.
  - Click a navigation link after the Tab walk, then assert `:focus-visible`
    does not match it and `outline-style` reads `none`. Read on 12.04.2026 at
    1280px and at 390px, in both schemes, it matches none and reads `none` in
    all four, so the reading passes as it stands and is a guard rather than a
    repair. It costs one click and one evaluate on a context `readGalleryRings`
    already has open, and it belongs after the walk rather than before it: a
    click moves the sequential focus navigation starting point, which is the
    reason that pass stops the show with the key and not with the pointer.
  - The second width is not worth adding to the ring pass itself. Read at 390px
    the four stops answer what they answer at 1280px to the byte - the ring
    `rgb(88,166,255)` on the `rgb(38,44,54)` block at 5.56:1 for both
    navigation links, and on the `rgb(18,18,18)` canvas at 7.42:1 for the pause
    control and the prose links. What the ring lands on comes from `.sideNav`'s
    own 5px side padding and from the canvas, and the grid dropping to one
    column under 761px moves neither; the only thing the narrow width changes
    is that the prose link wraps into two fragments, and the ring reads the
    same on each. So the phone width the surfaces item above asks for is worth
    taking for the faces and not for the ring.
  - From: Test Harness
- [x] `media_Image_ImageGallery.js`: make and post its short, `Short - Image - Image Gallery`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.06.2026: [Short - Image - Image Gallery](https://www.youtube.com/shorts/s0SV8r0oxvg),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 6.4 seconds, so it is one video.
    - Recorded by `test-bm.js --short` from a scratch config under `.tmp\`, on
      this repository's own `images.html` fixture. The page's
      `Try these on this page` block names two other bookmarklets, so it is
      detached before the run and checked gone after it; the tracked entry is
      unchanged. Timed `wait` steps hold each state on screen, because the entry
      itself runs in under a second and the first recording of it came out at
      0.63 seconds.
    - The gallery is opened, closed by a second run, opened again and closed with
      Escape, which is the use the README entry describes. `check-still.mjs`
      reads `STILL=none` for the recording, the render and the GIF, and the
      contact sheets of both were read frame by frame against the masking table,
      for a login screen and for another bookmarklet's name.
    - Its GIF is posted to Giphy, 12.06.2026, with the short as its source. The
      add to the `Bookmarklets` collection is owed: the collector answered
      `the Add to Collection picker has no Bookmarklets tile` for this GIF and
      for the one before it, which is the maintainer's to look at in that
      profile. The GIF is up and is never posted again.
  - From: Short Videos
- [x] `media_Image_ImageGallery.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - 12.07.2026: published. Nothing about the recipe had drifted from the
    constants, `run` drafted nothing new because this draft was already made,
    and the two open slots were filled from the entry itself - its README
    heading as the title and its gist id from `.gists/gistList.json`. `check`
    read `ready` with no violations, and the publish went out on the everyday
    route at the first attempt, with no `--force` needed. The draft reads
    `status: published`, its receipt for x carries the post's link (status
    2129948508715356230), and the ledger's `lastPostAt` has an `x` key.
  - From: X Posts
- [x] `install-deprecated-link`: Point the install page's deprecated row at the tool that replaced it
  - **Issue**: On `install.html` a deprecated bookmarklet's "Drag to install" cell reads
    `withdrawn, nothing to install` and nothing else, so a reader who wants that job done is left
    with no way on from the page. `rowOf` in `make-install-page.js` writes that span for every row
    whose `statusWords` kind is `deprecated`, which today is
    `siteSpecific_OctoPrint_ChangeGraphImage` alone. The tool that replaced it is already recorded
    twice: the entry's deprecation line in `README.md` links it, and `test-bm.json` carries it as
    `"deprecated": { "see": ... }`. Neither reaches the page.
  - **Goal**: The cell names the replacement and links it, while the row stays off the install
    path: no drag link, and the dashed grey `deprecated` pill unchanged. `make-install-page.js`
    reads the link out of the entry's deprecation line in `README.md`, which is where everything
    else a row says already comes from, and keeps the present wording for a deprecated entry whose
    line names no replacement. The page is regenerated with `npm run install-page`, never edited by
    hand.
  - **Done when**: `node make-install-page.js --check` exits 0 against the committed page, a
    reading in `test/install.test.js` asserts the deprecated row's cell carries a link to the
    replacement the README names and still offers no `a.drag`, and `npm test` passes.
  - 12.07.2026: `rowOf` reads the replacement out of the entry's own deprecation
    line in `README.md`, through a new `replacementOf`, and the cell reads
    `withdrawn - use <the tool> instead` with the tool's own name as the link's
    text. Two entries are deprecated rather than the one the issue names:
    `siteSpecific_OctoPrint_ChangeGraphImage`, whose line links the plugin that
    replaced it, and `siteSpecific_ChatGPT_ResizePrompt`, whose line names no
    replacement because the site itself took the job over. The second keeps
    `withdrawn, nothing to install`, which is the branch for a line naming no
    link, so both paths are read. The row stays off the install path either
    way: no `a.drag`, and the dashed grey pill untouched. `install.html` was
    regenerated with `npm run install-page`, `--check` exits 0, and
    `test/install.test.js` gained one reading, which takes the link out of the
    README itself rather than out of the generator, so what is asserted is that
    the page says what the README says. Proved by taking the replacement branch
    back out of the generator: the reading failed, then both were restored.
  - From: Improve GitHub Pages Site
- [x] `dom_Clipboard_CopyTableAsCsv.js` - click any table to copy it as CSV,
  or as TSV for pasting straight into a spreadsheet; `colspan` cells repeat
  their value
  - Built 12.07.2026. One rule covers both axes: a cell repeats its value in
    every place it covers, across the row for `colspan` and down the rows for
    `rowspan`. A spreadsheet has no spanned cells, so the choice is the value in
    each place or a run of blanks, and a column of blanks cannot be sorted,
    filtered or summed. Every row comes out as wide as the widest, so a value
    sits under the column a reader reads it under. CSV quotes a field holding a
    comma, a quote or a break and doubles its own quotes; TSV has no quoting, so
    a tab or a break inside a value becomes a space.
  - Its gist is posted and `gists --check` reads `1 OK, 0 DIFF, 0 MISSING,
    0 DUPLICATE`, its README entry links it, `node test-bm.js
    dom_Clipboard_CopyTableAsCsv` passes, and `install.html` was regenerated for
    the new entry's row.
  - `test/fixtures/pages/table.html` gained a third table for it, the only one
    in the fixtures carrying spanned cells: a two-row header whose `Loop` column
    spans both rows, two headings spanning a pair of columns each, and a footer
    row spanning three columns and then two, whose text holds a comma, the value
    a CSV read would have to quote. The entry reads that table as TSV, where no
    field is quoted, so the quoting rule itself still has no reading of its own.
    `test/pages.test.js` reads three tables and three scrolling boxes on that
    page where it read two.
  - Its short is owed and is carried as its own item under `## Short Videos`:
    `## Create and Post Short` in the constants allows one short a run, and this
    run's was the first open Media item, so nothing half-made was posted here.
  - From: New Bookmarklets - DOM
- [x] `media_Image_CopyImageList.js`: make and post its short, `Short - Image - Copy Image List`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.07.2026: [Short - Image - Copy Image List](https://www.youtube.com/shorts/GihIRCLb3HI),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it
    in place of the comment. It runs 6.3 seconds, so it is one video.
    - Recorded by `test-bm.js --short` from a scratch config under `.tmp\`, on
      this repository's own `images.html` fixture, as the Image Gallery short
      before it was. The page's `Try these on this page` block names two other
      bookmarklets, so it is detached before the run and checked gone after it;
      the tracked entry is unchanged. Timed `wait` steps hold each state on
      screen, because the entry itself runs in under a second and the first
      recording of it came out at 0.63 seconds.
    - The addresses are copied as a plain list, the panel is closed by a second
      run, they are copied again as Markdown, and that panel is closed with
      Escape, which is the use the README entry describes. `check-still.mjs`
      reads `STILL=none` for the recording, the render and the GIF, and the
      contact sheets of the recording and the render were read frame by frame
      against the masking table, for a login screen and for another
      bookmarklet's name.
    - Its GIF is posted to Giphy, 12.07.2026, with the short as its source, and
      is in the `Bookmarklets` collection, 12.07.2026. The same call added the
      two adds that were owed from 12.05.2026 and 12.06.2026: the collector
      answered `added` for all three, so the picker the earlier runs could not
      find is reachable again and no `Waiting on the maintainer:` line is owed.
  - From: Short Videos
- [x] `media_Image_CopyImageList.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - Posted 12.08.2026 through the everyday route, from the draft
    `cross-os-social` had already made for `JSFormatted/media_Image_CopyImageList.js`:
    its two slots were filled with the entry's README heading and its gist id,
    `check` read `ready`, and the receipt for x carries the post's link. The
    recipe's own check reported `drift.differs: false` before the draft was
    touched, so the copy in `.social/` still says what the constants say.
  - From: X Posts
- [x] `dom_Clipboard_CopyTableAsMarkdown.js` - the same pick, copied as a
  GitHub-flavored Markdown table; a companion to
  `dom_Clipboard_ConvertPageToMarkdown.js`
  - Built 12.08.2026 beside the CSV one, reading the table through the same
    grid: a cell that spans columns or rows repeats its value in every place it
    covers, because a pipe table has no spanned cells either. Two readings are
    its own. A thead of more than one row reads as the one heading row GFM
    allows, each column taking the words above it once, so the fixture's
    `Morning` and `Trips` come back as `Morning Trips`. A cell whose whole
    content is one link keeps the link, resolved, which is what a pipe table can
    carry and a spreadsheet cannot. `C` leaves the caption out.
  - Its entry runs on `test/fixtures/pages/table.html`, clicking the first body
    cell with the caption on and the spanned-cell table's footer with it off, and
    `node test-bm.js dom_Clipboard_CopyTableAsMarkdown` passes. The clipboard's
    own line endings are what the entry records: the bookmarklet joins its rows
    with a line feed, as Markdown has it, and Chromium's clipboard hands them
    back on Windows as CRLF, which is why `dom_Clipboard_ConvertPageToMarkdown`'s
    entry reads the same way.
  - Gist posted 12.08.2026 and `gists --check` passes; the README entry links it,
    and the try box on the fixture page names it beside the other two.
  - No per cent escape is written out in the file. A `javascript:` URL is
    unescaped on its way into the bookmark, so `%28` in the source would have
    reached the bookmark as `(` and the link encoder would have encoded nothing;
    the sign is built with `String.fromCharCode(37)` and joined to its digits.
    `test-bm.js` said so in its note before the entry passed.
  - From: New Bookmarklets - DOM
- [x] `dom_Inspect_CopyElementSelector.js` - click an element to copy the
  shortest CSS selector that matches only it; this is how `requires` entries in
  `test-bm.json` get written
  - Built 12.08.2026. The chain grows upward from the element, trying every way
    of naming each step against the chain below it, and stops at the first
    ancestor that names only itself. Where the markup alone cannot tell the
    element from its neighbours the chain says where each step sits, deepest
    first, and a trimming pass then drops every step the selector does not need.
    The body names only itself on every page, so the walk always ends somewhere.
    A class holding a run of three digits, or longer than 24 characters, is
    passed over as a build step's rather than the markup's.
  - It reads the page as it stands without the bookmarklet on it: the panel's own
    host is left out of every count, so the selector copied is the one a test or a
    console will see.
  - `P` copies the whole way down from the body instead, which is longer and leans
    on nothing a site can rename.
  - Its entry runs on `test/fixtures/pages/table.html` and
    `node test-bm.js dom_Inspect_CopyElementSelector` passes. The first body cell
    of the first table comes back as
    `div[aria-labelledby="eastern_caption"] tr:nth-child(1) > td:nth-child(1)`,
    which is how the selectors already in `test-bm.json` read, and the spanned
    table's footer heading as `th[scope="row"]`.
  - Gist posted 12.08.2026 and `gists --check` passes; the README entry links it,
    and `docs/testing.md` names it where it explains `requires`, with the warning
    that one element is narrower than a `requires` selector usually wants.
  - From: New Bookmarklets - DOM
- [x] `media_Video_PlaybackSpeed.js`: make and post its short, `Short - Video - Playback Speed`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.08.2026: [Short - Video - Playback Speed](https://www.youtube.com/shorts/BaavtDAx9Go),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 8.8 seconds, so it is one video.
    - Recorded by `test-bm.js --short` from a scratch config under `.tmp\`, on
      this repository's own `footage.html` fixture, so nothing real is on screen.
      Two things on that page are detached before the run and checked gone after
      it: the `Try these on this page` block, which names six other bookmarklets by
      their README headings, and the figures' captions, whose sentence about
      picture-in-picture reads as another bookmarklet's subject. The tracked entry
      is unchanged.
    - The status line's own `#pip` span stays, reading `not in picture-in-picture`:
      the page's script writes to it on every player event, so taking it off made
      the page throw on each one and the first attempt was abandoned. What is left
      is the HTML feature's ordinary name in a state the player reports, not a
      bookmarklet's heading, and every frame's own subject is the speed badge.
    - The reel is played before the run and again before the slow half, so the
      pattern is moving throughout rather than held on its last frame. Timed `wait`
      steps hold each speed on screen, and `expect` steps on the badge at 1x, 4x
      and 0.25x mean a recording where the keys did nothing would fail rather than
      be filmed.
    - `check-still.mjs` reads `STILL=none` for the recording, the render and the
      GIF, and the contact sheets of the recording and the render were read frame
      by frame against the masking table, for a login screen and for another
      bookmarklet's name. The render's only added text is the repository's own
      stamp border.
    - Its GIF is posted to Giphy, 12.08.2026, with the short as its source, and is
      in the `Bookmarklets` collection, 12.08.2026: the collector answered
      `GIPHY_COLLECTION=added`, with nothing else owed, so no
      `Waiting on the maintainer:` line is owed either.
  - From: Short Videos
- [x] `media_Video_PlaybackSpeed.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - Posted 12.09.2026 through the everyday route, from the draft
    `cross-os-social` had already made for `JSFormatted/media_Video_PlaybackSpeed.js`:
    its two slots were filled with the entry's README heading and its gist id,
    `check` read `ready` with no violations, and the receipt for x carries the
    post's link. The recipe's own check reported `drift.differs: false` before
    the draft was touched, so the copy in `.social/` still says what the
    constants say, and `doctor x` listed `everyday` among its drive modes.
  - From: X Posts
- [x] **Code Block Copy Button**: `dom_Clipboard_CopyCodeBlocks.js` - add a copy button to every `<pre>`
  block that lacks one
  - Built 12.09.2026. Every `pre` holding text gets a button of its own, in a
    shadow root inside the block, so the page's rules never reach it and the
    block's own `textContent` is still the code and nothing else. The block is
    read through a copy of itself with the bookmarklet's elements taken out, and
    a `pre` whose whole content is one `code` element is read from that element,
    while one written as a span a line is read whole.
  - A block that already has a copy button is left alone. The reading is the
    block itself and up to two wrappers above it, and it stops at a wrapper
    holding a second block, so a copy button elsewhere on the page is never read
    as this block's. Only a control counts - a button, a link, or anything the
    page marked as one - and it is read by its own words, its `aria-label`, its
    tooltip and the names a stylesheet uses, so a site drawing its button as an
    icon is still found and the word "copy" inside the code is not.
  - `T` leaves the blank lines a page puts at a block's edges in, which is what
    the fixture's figure block has.
  - Its entry runs on `test/fixtures/pages/code.html`, a new practice page of
    five blocks: a bare `pre`, a `pre` holding a `code`, one in a figure with a
    blank line either side of the code, one with long lines, and one the page
    already gave a copy button in a toolbar row. Four get a button and the
    fifth does not, which the entry counts; the trim is read off the panel's
    own character count, 49 with it on and 51 with it off, because the harness
    compares a clipboard trimmed at both ends and the two would otherwise read
    alike. `node test-bm.js dom_Clipboard_CopyCodeBlocks` passes.
  - The page is registered where every practice page is: the fixtures' own
    index, the deployed site's practice list, `test/pages.test.js`,
    `test/gallery.test.js` and the counts in `docs/testing.md`. Its long-line
    block scrolls inside its own box, the way `.table_scroll` holds a wide
    table, so the page does not take the document sideways at 400px.
  - Gist posted 12.09.2026 and `gists --check` passes; the README entry links
    it, and `install.html` was regenerated with `npm run install-page`.
  - From: New Bookmarklets - DOM
- [x] **Quote Selection Panel**: `dom_Clipboard_QuoteSelectionWithSource.js` - copy the selection as a
  Markdown blockquote followed by `[Page title](url)`, linked with the same
  `#:~:text=` fragment `window_URI_AnchorHighlightedText.js` builds
  - Built 12.09.2026. The selection comes back as a blockquote, every line
    marked including the blank ones between paragraphs, then a blank line, then
    `[Page title](url)` with the text directive on the end. A selection longer
    than 300 characters gives the directive its first and last words as
    `textStart,textEnd` rather than the whole passage, each cut back to a space
    so it never names half a word. `F` makes the link the page's plain address.
  - It builds the same `#:~:text=` directive `window_URI_AnchorHighlightedText`
    builds, and encodes it with `encodeURIComponent` rather than `encodeURI`,
    which is the one place the two part. The comma that separates a directive's
    parts and the ampersand that ends it are escaped by the first and not by the
    second, so a selection holding a comma is read there as a start and an end;
    the hyphen that marks a part as a prefix or a suffix neither escapes, so
    this file escapes it itself.
  - The last selection is held as it is made, because clicking the panel's own
    button collapses the page's selection before the click is heard, so the
    button copies what was selected rather than nothing.
  - No per cent escape is written out in the file, for the reason
    `dom_Clipboard_CopyTableAsMarkdown` records: a `javascript:` URL is
    unescaped on its way into the bookmark, so the sign is built with
    `String.fromCharCode(37)` and joined to its digits.
  - Its entry runs on `test/fixtures/pages/article.html`, copying a sentence
    with the directive on and a heading with it off, and
    `node test-bm.js dom_Clipboard_QuoteSelectionWithSource` passes.
  - Gist posted 12.09.2026 and `gists --check` passes; the README entry links
    it, and `install.html` was regenerated with `npm run install-page`.
  - From: New Bookmarklets - DOM
- [x] `media_Audio_SimpleProfanityFilter-drag-n-drop`: Let the profanity filter's badge be dragged anywhere on the page
  - **Issue**: The badge `makeBadgeAudioSimpleProfanityFilter` draws in `JSFormatted/media_Audio_SimpleProfanityFilter.js`
    is fixed 12px from the bottom right corner, where a streaming player keeps its own controls, so it
    covers them and cannot be moved.
  - **Goal**: A press and drag anywhere on the badge but its buttons moves it, held inside the window, and
    it stays where it was dropped on that site for later runs, under a `localStorage` key named for the
    bookmarklet. A press that does not move is still a click, and no press on the badge reaches the page.
    `test-bm.js` gains a `drag` step for the test.
  - **Done when**: `node test-bm.js media_Audio_SimpleProfanityFilter` passes with steps that drag the
    badge, drag it past the corner and find it held at the edge, and find it in the same place on the
    next run.
  - **Evidence**: `.user-feedback/gif/media_Audio_SimpleProfanityFilter-drag-n-drop.gif` (local only; the
    badge grabbed off a streaming player's control bar and dropped mid-screen, then low on the left)
  - Built 12.09.2026
  - From: New Category - Media
- [x] `media_Audio_SimpleProfanityFilter-expand-collapse`: Let the profanity filter's badge fold down to a small round button
  - **Issue**: The badge shows its whole box for as long as the filter is on, with no way to make it
    smaller over a video.
  - **Goal**: A round button on the badge's top right corner, a minus while open and a plus while
    folded, folds the badge to that button alone, in the same place on screen, and opens it again.
    Folded, it still counts, and the button's label says how many times it has muted. The folded state
    is kept with the badge's position, and the folded button can be dragged too.
  - **Done when**: `node test-bm.js media_Audio_SimpleProfanityFilter` passes with steps that fold and
    open the badge, count a mute while it is folded, and find it folded on the next run.
  - **Evidence**: `.user-feedback/gif/media_Audio_SimpleProfanityFilter-expand-collapse.gif` (local only;
    the minus button at the badge's corner folding it to a plus, and back)
  - Built 12.09.2026
  - From: New Category - Media
- [x] `media_Audio_SimpleProfanityFilter-hide-caption`: Keep the captions hidden on a player that redraws them, and find caption layers no name gives away
  - **Issue**: With `captionsAudioSimpleProfanityFilter` set to "hide", a streaming player's captions
    still show. `hideAudioSimpleProfanityFilter` writes `display: none` into the caption layer's own
    style and records it as done, so a player that rewrites that style on every line undoes it, and the
    filter never writes it again. A caption layer whose names hold none of caption, subtitle, timedtext,
    text-track or cue is never found by `captionLayersAudioSimpleProfanityFilter` at all.
  - **Goal**: Hiding is a rule in a stylesheet the bookmarklet builds through the CSSOM and the page
    adopts, so the page's own writes to the element's style cannot undo it. A caption layer with no
    telling name is found by what captions do: the branch beside the video whose text changes three
    times while it plays, and a selector that held across all three changes (id, then class, title, aria
    and data attributes) is what the rule hides.
  - **Repro**: On `captions.html` with the page rewriting its caption layer's style on every line, set
    "hide", run it and press Play: the captions show.
  - **Done when**: `node test-bm.js media_Audio_SimpleProfanityFilter` passes with steps that hide the
    captions while the page rewrites their style, and while their layer's names say nothing.
  - **Evidence**: `.user-feedback/img/media_Audio_SimpleProfanityFilter-hide-caption.png` (local only; a
    streaming player's captions on screen beside the badge saying they are hidden) and
    `.user-feedback/html/media_Audio_SimpleProfanityFilter-hide-caption.htm` (local only; that player's
    markup, its caption layer beside the video)
  - Built 12.09.2026
  - From: New Category - Media
- [x] `media_Audio_SimpleProfanityFilter-start-fresh-on-new-video`: Keep muting after a streaming site moves on to the next episode
  - **Issue**: After the next episode starts, its captions are still masked but the sound is never muted,
    until the filter is run off and on. The site puts a new video in the same player. The old video's
    watch, set up by `watchVideoAudioSimpleProfanityFilter`, still sees the player's captions, masks
    them and mutes the old video, which has left the page; the new video's watch meets text already
    masked, which `checkTextAudioSimpleProfanityFilter` skips as its own edit, and never mutes.
  - **Goal**: A watch whose video left the page is dropped, and a masked line still counts for every
    watch whose player holds it. When the address changes to another video (its path, a query value of
    digits such as an episode number, or a video id), the filter starts again fresh, as a second and a
    third run would, with the badge where it was. The address is read on the page, through the
    Navigation API where the browser has it, else once a second; a Web Worker cannot see the page's
    address, and one built from the bookmarklet's code is code loaded at run time.
  - **Repro**: On `captions.html`, run it, play the next episode the page offers and press Play: the
    filtered lines read **** and the sound stays on.
  - **Done when**: `node test-bm.js media_Audio_SimpleProfanityFilter` passes with steps that play a next
    episode, with and without an address change, and find the new video muted at each filtered line,
    the count started again only when the address changed, and one badge.
  - Built 12.09.2026
  - From: New Category - Media
- [x] Code Block Copy Button 1 - the button it adds paints over the code on a
  block whose lines are longer than the column
  - **Issue**: On `test/fixtures/pages/code.html`, `#wide_block` is a single
    line longer than its column. The added button is seated inside the block at
    `top: 6px; right: 6px`, so it lands on that line rather than beside it: at
    1280px it hides `rowser ` and the line reads `... --capture --b` and then
    the button; at 400px it hides `CodeBlo` and the line reads `node test-bm.js
    dom_Clipboard_Copy` and then the button. The seat is in the block's own
    scrolling overflow, so it travels with the content - dragging the block to
    its end moves the button from x676-721 to x603-648 and it is still over the
    line - and no scroll position shows a reader the characters it covers. The
    other three blocks that get a button are clear at both widths, and Escape
    still takes all four away and leaves every block laid out as it was.
  - **Goal**: Resolve to [code-block-copy-button-placement.prompt.md](.claude/prompts/code-block-copy-button-placement.prompt.md)
  - 12.10.2026: the block is inset for the button, which is the prompt's first
    option, on the vertical axis rather than the horizontal one it names. The
    right padding that option asks for does not answer this: a line longer than
    its column overflows the content box and paints straight across the padding,
    so the first line still runs under a button seated at `right: 6px`. A top
    padding does answer it at every scroll position, because the first line then
    begins below the button and the two scroll together, which is the guarantee
    the other two options buy with a wrapper. `addButtonClipboardCopyCodeBlocks`
    measures the button once it is seated and sets `padding-top` to its height
    plus the inset either side, through the CSSOM as before, only where the
    block is not already padded that far; `padding-top` is recorded and restored
    beside `position`, and a shared `restoreClipboardCopyCodeBlocks` puts each
    back, so Escape still leaves every block laid out exactly as it was. The
    panel's `4 block(s) got a button, 1 already had one` is untouched.
  - From: New Bookmarklets - DOM
- [x] Quote Selection Panel 1 - at a phone width the panel sits on the line it
  has just quoted, with no scroll position that separates them
  - **Issue**: The panel is fixed at `right: 12px; bottom: 12px` with a
    `max-width` of 330px, which at 400px is 352px of the width and 142px tall.
    On `test/fixtures/pages/code.html` at 400px by 800px, scrolled to the end of
    the page at `scrollY` 1424, the last block paints y616-665 and the panel
    paints x36-388 y646-788, covering 19 of the block's 48 painted pixels.
    Selecting a line there and pressing `C` leaves the panel reading `Copied`
    while sitting on the line it quoted, and the page scrolls no further. The
    same happens on the figure block the moment it is scrolled just into view.
    Everything else reads correctly at both widths on all five blocks: the panel
    names itself, reports `N character(s) selected, ready to quote`, and turns
    that into `Copied` on `C`.
  - **Goal**: Resolve to [quote-selection-panel-placement.prompt.md](.claude/prompts/quote-selection-panel-placement.prompt.md)
  - 12.10.2026: the prompt's second option, the four corners rather than the
    flip to the top alone, because a selection near the top of the window is
    the case the flip cannot answer and it costs one list to read instead of
    one. `placeClipboardQuoteSelectionWithSource` reads every on-screen
    rectangle of the selection through `getClientRects`, offers the panel the
    corners in turn from the bottom right it starts in, and takes the first
    clear of all of them; with none clear it leaves the panel where it is,
    since moving it would only put it on something else. It runs where the
    status line is written, again once the copy has rewritten that line and
    changed the panel's height, and on a scroll or a resize, which is the other
    way a selection ends up behind it; the scroll listener captures, so a block
    of code scrolling in its own box is read too. Both listeners come off in
    `exitClipboardQuoteSelectionWithSource` with the two already there. The
    panel's corner is no longer written into its own declaration, so nothing in
    the sibling `dom_Clipboard_CopyCodeBlocks.js` changed: it has no selection
    to cover, and the placement is not written as something shared.
  - From: New Bookmarklets - DOM
- [x] The practice index miscounts the code blocks page
  - **Issue**: `test/fixtures/pages/index.html` lists the new page as `Code
    blocks - four blocks, one of them with a copy button the page gave it`. The
    page holds five blocks, and the one with the page's own copy button is the
    fifth rather than one of four. The page's own `Try these on this page` box
    reads `five blocks, one of which already has a copy button of its own, so
    four get one`, and the archived item calls it `a new practice page of five
    blocks`, so the index line is the only place that says four. A reader who
    follows the gallery's link to the index and then opens the page counts a
    different number than the line promised.
  - **Goal**: Make the index line say five, keeping the shape of the eleven
    entries beside it - one clause naming what the page holds. The counts in
    `docs/testing.md` and the gallery's `all twelve` were both checked this run
    and are right, so nothing else moves with it.
  - 12.10.2026: the one word, `four` to `five`, and nothing else on the line.
  - From: UI/UX Override - what the two clipboard panels paint over
- [x] Nothing asserts where a bookmarklet's own overlay paints
  - **Issue**: Both defects above are the same shape, an added overlay over the
    content it acts on, and both passed every check the repository runs.
    `test-bm.json` counts what a bookmarklet added and reads the clipboard it
    wrote; `test/pages.test.js` measures glyph runs against overlays but only
    against the pages' own furniture, never against anything a bookmarklet adds.
    So a panel or a button may land anywhere and the suite stays green.
  - **Goal**: Give the suite one reading that a bookmarklet's added overlay does
    not intersect the text it is working on, at the three viewports
    `test/pages.test.js` already uses. The temporary file
    `.tmp/ui-ux/reader-surfaces.test.js` holds a working version of both
    readings: the button geometry is read from inside the seat's shadow root,
    and the panel's is read against `Range.getClientRects` of the live
    selection. Promote it with whichever fix lands first rather than writing it
    twice.
  - 12.10.2026: both readings are in `test/pages.test.js`, as a third pass
    beside `measure` and `exercise` and kept to one browser launch the way they
    are. It runs each bookmarklet from the code a bookmark would run, built the
    way `test/paste-ready.test.js` builds one, on `code.html` at the three
    viewports that file already uses. The button reading compares the button's
    box, read from inside the seat's shadow root, with every glyph run of the
    block it was added to rather than the first line alone; the panel reading
    selects each block's first line in turn and compares the panel's box with
    every on-screen rectangle of the selection, once with the line selected and
    again after the key the panel's own words name. Each asserts it measured
    something, so neither can pass by finding nothing. Held against the two
    files as they stood before this run, the first reads the defect at all
    three viewports and the second at 880px as well as 400px, which is a width
    the review never reported.
  - From: UI/UX Override - what the two clipboard panels paint over
- [x] `media_Video_ForcePictureInPicture.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - From: X Posts
- [x] `dom_Form_SaveFormDraft.js` - save every field on the page to
  `localStorage` for this URL and restore it on the next click, so a long form
  survives a crash or an expired session
  - Never stores password, hidden, payment (`autocomplete="cc-*"`) or
    one-time-code fields, and says on first use that the site's own scripts
    can read what it saves.
  - From: New Bookmarklets - DOM
- [x] `dom_Form_AllowPaste.js` - restore paste, copy and the context menu on
  pages that block them, using capture-phase listeners that stop the page's
  handlers
  - From: New Bookmarklets - DOM
- [x] `media_Video_LoopSection.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - Posted 12.13.2026 through the everyday route, the draft's receipt for x
    reading `status: published` with its link. The recipe had not drifted from
    the constants, and the draft was the one whose `source` is
    `JSFormatted/media_Video_LoopSection.js`.
  - From: X Posts
- [x] **Design Mode Badge**: `dom_Edit_ToggleDesignMode.js` - toggle
  `document.designMode` so any text on the page can be edited in place, with a
  corner badge while it is on
  - Built 12.13.2026 on `article.html`, which needed no fixture of its own. The
    badge sits in a corner the config names, counts the edits the page takes
    and says which element the last one landed in, read from the caret rather
    than from the input event, whose target in an editable document is the body.
    Escape or a second run puts design mode and the page's own spellcheck
    setting back, and the text that was typed stays.
  - `node test-bm.js dom_Edit_ToggleDesignMode` passes: the entry types into a
    paragraph and reads the count and the element name off the badge, which is
    what says the page is really taking the keystrokes rather than only that
    design mode was switched on.
  - From: New Bookmarklets - DOM
- [x] `dom_Clutter_RemoveStickyElements.js` - un-fix every fixed and sticky
  header, footer and banner in one click, with undo; the bulk companion to
  `dom_Clutter_ClickToHide.js`
  - Built 12.13.2026 with a practice page of its own,
    `test/fixtures/pages/sticky.html`: a fixed header, a sticky section row, a
    fixed footer bar, a chat bubble and a notice that locks scrolling, which is
    the page the un-fix is read on. It is the fourteenth page a reader is shown
    and the first whose own furniture is meant to cover its text, so
    `test/pages.test.js` names it in `COVERS_ITSELF` and holds it to covering
    something at every viewport rather than dropping the reading.
  - A sticky table heading is left pinned by default, as the companion
    bookmarklet leaves one: that one is a feature rather than clutter. Only the
    vertical axis of a locked page is given back, for the same reason and
    because `overflow-x: visible` beside a scrolling `overflow-y` computes back
    to a scrolling axis.
  - `node test-bm.js dom_Clutter_RemoveStickyElements` passes: five bars un-fixed
    and the scroll lock lifted in one click, Again sweeping a page with nothing
    left pinned, Undo putting all six changes back, and a second run toggling the
    panel away.
  - From: New Bookmarklets - DOM
- [x] `media_Video_ForcePictureInPicture.js`: make and post its short, `Short - Video - Force Picture In Picture`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.12.2026: [Short - Video - Force Picture In Picture](https://www.youtube.com/shorts/IHIyFNoDD1c),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 4.2 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The maintainer opened the project once at a desktop in After Effects 2027,
      saved it there, and removed the `Waiting on the maintainer:` line. The
      probe then answered in about 24 seconds, and the render, from the
      12.09.2026 recording in `source-gifs`, finished on the first try. The
      bookmarklet has not changed since that recording.
    - `check-still.mjs` reads `STILL=none` for the recording, the render and the
      GIF (42 frames), and the contact sheets of the recording and the render
      were read frame by frame: the result in view, no other bookmarklet's name,
      no login screen. The page is the `footage.html` fixture the playback speed
      short also shows, the shared page for the video bookmarklets; what each
      short shows on it is its own bookmarklet's result.
  - 12.09.2026: not made. The recording was taken and is kept at
    `.videos/support/source-gifs/media_Video_ForcePictureInPicture.gif`, 4.16
    seconds, `check-still.mjs` reading `STILL=none longest=0.3`, and its contact
    sheet shows the reel playing, the note reading `Picture-in-picture opened,
    although the site refuses it`, the player's own line turning to
    `in picture-in-picture` and back, and no other bookmarklet's name: the
    `Try these on this page` block and the three figure captions were detached
    before the run from a scratch config under `.tmp\`, and checked gone after
    it, so the tracked entry is unchanged.
  - The render is what stopped. After Effects started and kept running, and
    answered no `-s` probe at all: four probes over nine minutes, the last two
    with the project open for six and eight minutes, each left
    `.tmp\shorte-probe.json` unwritten. A sign-in or licence prompt on a
    session with no desktop is the usual cause. Nothing half-made was posted,
    the README entry keeps its `<!-- PASTE VIDEO HERE -->` comment, and the
    project file's hash is the same before and after. The instance this run
    opened would not take the quit script either and is still running, for the
    maintainer to close; it was never killed.
  - The next run renders the recording already in `source-gifs` rather than
    shooting it again. This is the first run this step has failed; a second in
    a row adds the `Waiting on the maintainer:` line.
  - 12.10.2026: not made, the same step and the second run in a row. The render
    was tried from the recording already in `support/source-gifs`, which is
    unchanged, so nothing was shot again. After Effects 2026 is no longer on
    this machine: 2027 was installed on 12.09.2026 after that run, and the
    `Support Files` path the skill named is now 2027's. The project opened
    under it and the instance ran and kept responding, with no window title and
    no answer to either `-s` probe, one sent each way the skill gives, bounded
    at three and at two and a half minutes. A project last saved by an older
    version is asked about in a modal, and a session with no desktop has
    nothing that can answer one, which is the likeliest cause and is the line
    the skill gained today. Nothing half-made was posted, the README entry
    keeps its `<!-- PASTE VIDEO HERE -->` comment, and the project file's hash
    is the same before and after. The instance would not take the quit script
    either and is still running, for the maintainer to close; it was never
    killed.
  - From: Short Videos
- [x] `media_Video_LoopSection.js`: make and post its short, `Short - Video - Loop Section`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.13.2026: [Short - Video - Loop Section](https://www.youtube.com/shorts/UM1o3z_fgdM),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 5.3 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block and the three
      figure captions before the run and checks both gone after it, so the
      tracked entry is unchanged. It shows the reel playing, the badge, Set A at
      1.664 s, Set B at 2.710 s, and the player's own time jumping back to A
      three times while the badge counts the loops.
    - `check-still.mjs` reads `STILL=none longest=0.2` for the recording, the
      render and the GIF (53 frames), and the contact sheets of both were read
      frame by frame: the result in view and readable, no login screen, no other
      bookmarklet's name. The player's own readout line reads `speed 1x` and
      `not in picture-in-picture` throughout, which is the page describing its
      own player and names no bookmarklet; `footage.html` is this repository's
      shared fixture for the video bookmarklets, as the picture-in-picture item
      above records, and what each short shows on it is its own bookmarklet's
      result.
    - After Effects 2027 answered the probe in about 20 seconds and rendered on
      the first try, from the recording shot this run. No `Waiting on the
      maintainer:` line stood on any item in this section, so the attempts were
      not stopped.
  - From: Short Videos
- [x] Design Mode Badge 1 - the badge takes the click a reader aims at
  `article.html`'s footer link
  - **Issue**: Read at 1280x720 and 400x720. The badge holds itself `bottom
    left` and measures 322x144, so its box (left 12, right 334, top 564,
    bottom 708) covers all 109x19 of `footer.page a` (left 32, right 141, top
    683, bottom 702) at both widths. The badge, not the link, is what
    `elementFromPoint` answers at the link's own centre, and a real click
    proves the consequence: with no badge that click leaves the reader at
    `/index.html`, and with the badge up it leaves them on `/article.html`.
    Walking the page every 20px, the link is on screen at 2 stops and clear of
    the badge at none of them at 1280px, and at one 27px band at 400px, so no
    scroll position a reader finds separates them. The same seat covers 6
    glyph runs of the article's prose at 1280px and 8 at 400px, among them the
    paragraph being edited. Everything else read was sound: the corner is the
    one the config names, all four lines fit the badge's own box, `Done` is
    the element at its own centre, the count and status lines change without
    growing the badge by a pixel, the caret stays where the click put it, and
    Escape restores `designMode`, the `spellcheck` attribute and the typed
    text.
  - **Goal**: Resolve to [design-mode-badge-footer-link-12-13-26.prompt.md](.claude/prompts/design-mode-badge-footer-link-12-13-26.prompt.md)
  - From: New Bookmarklets - DOM
- [x] `test/pages.test.js` reads no panel for a link it covers, which is the
  reading that would have caught the badge above
  - **Issue**: The file measures where a panel paints - `OVERLAYS` on
    `code.html`, `FORM_PANELS` on `form.html` - and reads its lines, its
    buttons and the prose under it, but never asks whether an interactive
    element of the page that a panel covers is still the element
    `elementFromPoint` answers at its own centre. That is the one reading that
    separates a panel which merely sits over a link from one which takes its
    click, and it is why `Design Mode Badge 1` passed `test-bm.json`,
    `npm test` and the 12.12.2026 panel readings together. Neither of this
    run's two bookmarklets is read by the file at all.
  - **Goal**: Add a pass for `dom_Edit_ToggleDesignMode` on `article.html` and
    `dom_Clutter_RemoveStickyElements` on `sticky.html`, at the viewports the
    file already walks, asserting three things per panel: every interactive
    element of the page under the panel's box is still the element at its own
    centre, every line of the panel fits the panel's own border box rather
    than only the window, and each of the panel's buttons is the element at
    its own centre. Add it with the fix above, so the suite is green when it
    lands. `dom_Clutter_RemoveStickyElements` passes all three today - its
    panel is seated `bottom right` and `sticky.html`'s footer link is still
    the element at its own centre after the sweep - so for that one the pass
    is a guard rather than a fix.
  - 12.14.2026: added as `SEATED_PANELS`, `readSeatedPanel` and `seatedPanels()`
    in `test/pages.test.js`, with the three readings asserted at 1280, 880 and
    400 pixels, each panel read at rest and again at the end of its page -
    both seat themselves in a bottom corner, and both pages keep their one
    footer link at the end of the document, so a reading taken at the top meets
    neither. Every hit test walks the shadow roots, since
    `document.elementFromPoint` answers the host for a point inside one, and a
    control is read at the centre of each rectangle it paints rather than of
    its bounding box: a link wrapped over two lines has a box as wide as its
    paragraph, whose centre is the whitespace between the lines.
  - The guard was not a guard. `dom_Clutter_RemoveStickyElements` passes the
    reading at 1280 and 880 pixels, and failed it at 400: its panel is 352px
    wide there, so at the end of `sticky.html` it covers 91x44 of the cookie
    notice's own `Not now` button and is what answers at that button's centre.
    That is the same defect as the badge above and took the same fix, so both
    files now set `pointer-events: none` on the panel box and `auto` on their
    buttons. The reading the item was written to add is what found it.
  - From: UI/UX Override - the two new panels and the page pinned at every edge
- [x] `media_Video_FrameStep.js`: make and post its short, `Short - Video - Frame Step`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.14.2026: [Short - Video - Frame Step](https://www.youtube.com/shorts/krMtcgFtPFU),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 9.7 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block and the three
      figure captions before the run and checks both gone after it, so the
      tracked entry is unchanged. The first take, from the tracked entry, ran
      2.52 seconds and ended on the page scrolled to that block, which names six
      other bookmarklets, so it was not used. The take that was shows the reel
      playing, the badge reading `10 fps, read from the video`, eight steps
      forward and five back on the keys, and three more on the badge's own
      buttons, with the player's time and the frame number changing on each.
    - `check-still.mjs` reads `STILL=none longest=1.5` for the recording, the
      render and the GIF, and the contact sheets of both were read frame by
      frame: the result in view and readable, no login screen, no other
      bookmarklet's name. The player's own readout line reads `speed 1x` and
      `not in picture-in-picture` throughout, which is the page describing its
      own player and names no bookmarklet, as the loop section item above
      records.
    - After Effects 2027 answered the probe in about 25 seconds and rendered on
      the first try, from the recording shot this run; the work area was set to
      the recording's own 9.7 seconds with no stretch. No `Waiting on the
      maintainer:` line stood on any item in this section, so the attempts were
      not stopped.
  - From: Short Videos
- [x] No reading in the suite presses a mouse, and the hit test cannot see
  what design mode does to a link
  - **Issue**: The `pointer-events` fix works. A real click at
    `article.html`'s footer link, under a badge covering all 109x19 of it,
    now puts the caret inside that link at both 1280x720 and 400x720; with
    the badge's old `pointer-events: auto` the same click put the caret in
    `h1`, so it never reached the link at all. What the fix did not do, and
    what `pointer-events` cannot do, is give the link its navigation back:
    with design mode on and **no badge anywhere on the page**, that click
    still leaves the browser on `/article.html`, because an editable document
    places a caret rather than following a link. The completed item's
    `**Issue**` and the `CHANGELOG.md` entry both read as though the badge
    was what cost the reader the navigation, and design mode was. Two
    readings miss this. `elementFromPoint` answers `a` at that point whether
    the caret lands in the link or in the heading, so the new `SEATED_PANELS`
    pass cannot separate them, and nothing anywhere in the repository makes a
    real click. Everything else verified green: the prose under the badge
    takes a caret and four keys, `Done` and Escape each leave `designMode`
    `off` with no `spellcheck` attribute and the typed text kept, the cookie
    notice's `Not now` under 91x44 of panel dismisses it at 400px,
    `Undo`/`Again`/`Done` all answer, `sticky.html`'s footer bar link reaches
    `/index.html` at both widths, neither panel's words are selectable, and
    four runs of each leave `[1, 0, 1, 0]` panels.
  - **Goal**: Resolve to [real-click-reading-12-14-26.prompt.md](.claude/prompts/real-click-reading-12-14-26.prompt.md)
  - From: UI/UX Override - the two panels' real clicks, 12.14.2026
- [x] `media_Video_GrabFrame.js`: make and post its short, `Short - Video - Grab Frame`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.15.2026: [Short - Video - Grab Frame](https://www.youtube.com/shorts/ZUudwwbvVSY),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 9.2 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block and the three
      figure captions before the run and checks both gone after it, so the
      tracked entry is unchanged. Its page is this repository's own
      `test/fixtures/pages/footage.html`, so nothing real is on screen. It
      shows the reel played and paused three times and the frame saved at each
      stop, with the note naming the file, `320 × 180` and the time of the
      frame - 1.166 s, 3.032 s and 4.895 s - and the player's own line under it
      reading the same time each time.
  - From: Short Videos
- [x] Read where a `media_` note paints at the size a short is recorded at
  - **Issue**: Every `media_` bookmarklet answers with a fixed note seated
    `12px` from the top and right of the window, capped at `340px`, and that
    note is most of what a viewer of a short sees. Nothing in the repository
    reads where it paints. `test-bm.json` pins the note's text, its
    `data-result` and its count, and `test/harness.test.js` pins that `--short`
    records at 648x648, but no reading puts the two together: a note at its own
    cap in a 648px window leaves 296px of the frame, and a cap raised, an inset
    dropped or a longer sentence would be found in a recorded short rather than
    in a test. `test/pages.test.js` reads panel geometry only at 1280px, 880px
    and 400px, and only on `code.html`, `form.html`, `article.html` and
    `sticky.html`; `footage.html` is read by no geometry at all.
  - **Goal**: A reading in `test/pages.test.js` that runs each `media_`
    bookmarklet whose note answers on `footage.html`, at the 648x648 viewport
    `--short` records at, and asserts of the note: `position` `fixed`, `12px`
    from the top and `12px` from the right of the window, its whole box inside
    the window, no sideways scroll added to the page, and its text painting on
    glyph runs that all end inside the note's own right edge. The width is read
    against the cap through the page's own `box-sizing`, not against `340`
    flat: `footage.html` sets `border-box`, so the note paints 340 there and
    sits exactly at its cap, but the same note on a page that leaves
    `content-box` paints 360 - the cap plus its own `8px 10px` padding - as the
    seated panels of 12.13.2026 did at 330 reading 352. A reading that asserts
    `<= 340` passes on this fixture and would fail the first practice page
    added without that sheet, for a note that is behaving. The reel is played and paused through `#play`
    first, as the bookmarklets' own `test-bm.json` entries do, since that is
    also what scrolls the player into view. Verified by hand on 12.15.2026 for
    `media_Video_GrabFrame.js`, which reads 340x54 at 296,12 with its sentence
    on two lines, both well inside the note; the item is to make that a reading
    the suite takes on every change rather than one a person took once.
  - From: UI/UX Override - the two seated panels at 880px, and the grab frame short
- [x] `media_Capture_ElementBounds.js`: make and post its short, `Short - Capture - Element Bounds`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.16.2026: [Short - Capture - Element Bounds](https://www.youtube.com/shorts/G02UI_MLUGA),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 12.2 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block before the run and
      checks it gone after it, so the tracked entry is unchanged. Its page is this
      repository's own `test/fixtures/pages/article.html`, so nothing real is on
      screen: the prose is invented and the names in it are the usual placeholders.
      It shows the pick started twice, the red outline and its size label following
      the pointer from the heading to `h2#routes`, and the note naming what was
      copied each time - `h2#routes, 584 × 40.19 at 32, 171.39` and `h1, 584 × 44.8
      at 32, 24`, both with the device pixel ratio.
  - From: Short Videos
- [x] `media_Capture_ElementBounds.js` paints its hint over half of its own
  size label
  - **Issue**: Read on `article.html` at 648x648, the frame `test-bm.js
    --short` records in, and again at 880x720 and 1280x720. The pick draws two
    things at once: a hint fixed at 12,12, 317.81 by 30.84, and the red label
    naming the hovered element's size, seated at `r.top - 24` whenever the
    element's own top is 24 or more. `header.page h1` has a top of exactly 24,
    so its label lands at top 0, 22.84 tall, its glyphs painting 2 to 19 -
    inside the hint's own band of 12 to 42.84. The hint is appended after the
    label, so it paints over it: the label reads `h1  584 × 44.8` and only the
    upper half of the figure is visible. Hiding the hint and taking the same
    frame again shows the whole of it, which is how this was told apart from a
    label clipped by the top of the frame; `elementFromPoint` cannot see it at
    all, because the whole pick is `pointer-events: none`. The seat already
    dodges the top of the window, dropping the label below the element when
    `r.top` is under 24, so the one thing it does not dodge is the
    bookmarklet's own hint. Every element whose top is between 24 and about 67
    and whose left edge is under about 318 loses part of its label the same
    way, and `header.page h1` is both the element the page's own `Try these on
    this page` box names and the one the entry in `test-bm.json` hovers and
    clicks. All three viewports read the same, so a short's size does not
    cause this - it is where it costs most, the figure being the whole subject
    of the frame.
  - **Goal**: Seat the label clear of the hint as well as of the window edge.
    The hint's rect is known where the label is placed, so the cheapest fix is
    to drop the label below the element whenever its seat would meet the hint,
    the way `r.top < 24` already does, rather than moving the hint. Pin it in
    `test/pages.test.js` with the reading that found it: hover
    `header.page h1`, take the label's glyph run from `Range.getClientRects`,
    and assert it does not fall inside the hint's box.
  - From: UI/UX Override - the notes the short reading never opened
- [x] No media note is read at a short's size on any page but `footage.html`
  - **Issue**: `shortNotes()` reads the six `media_` readouts `footage.html`
    is the practice page for, at 648x648. Six more answer on `article.html`,
    `scroll.html`, `images.html` and `captions.html`, and nothing reads them
    at that size. All six were read by hand this run, at that size, with the
    same collector: five were sound, and the sixth is the label above, which
    no test in the repository would have caught. Two of the five also sit
    outside what the present pass asserts, so a second table alone will not
    carry them. `media_Image_ImageGallery.js` is a dialog inset 0 on all four
    sides, 648 by 648 with nothing of the page beside it, whose content stands
    912 tall in a 648 box, so two of its six tiles are below the fold and the
    browser a short is recorded in paints no scrollbar anywhere to say so -
    the 12px seat and the `inWindow` reading both mean something different for
    it. `media_Capture_RecordingFrame.js` and
    `media_Audio_SimpleProfanityFilter.js` seat themselves 12px from the
    bottom right, not the top right, and the filter's fold button sits half
    outside the badge's own corner by design, 2.33px past its right edge, so
    the `fromTop` reading and the content-edge reading both have to allow for
    them.
  - **Goal**: A second table beside `SHORT_NOTES`, one row per readout, naming
    its page, its id, its cap and the seat it takes, with the steps its own
    `test-bm.json` entry uses to bring it up - a hover and a click for element
    bounds, a size button for the recording frame, the reel played for the
    filter. Assert of each what the six already assert, with the seat read
    from the row rather than fixed at top right, the cap read through the
    page's own `box-sizing`, every glyph run inside the readout's own content
    edge, and no sideways scroll added. `.tmp/ui-ux-648/read-notes.js` holds
    the working collector these readings were taken with, including the
    overlay-scrollbar and below-the-fold measurements, so it is a port rather
    than a rewrite. Leave the element bounds row out, or expect it to fail,
    until the item above lands.
  - From: UI/UX Override - the notes the short reading never opened
- [x] `media_Capture_RecordingFrame.js`: make and post its short, `Short - Capture - Recording Frame`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.17.2026: [Short - Capture - Recording Frame](https://www.youtube.com/shorts/MYUb6iVO4ME),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in place
    of the comment. It runs 8.7 seconds, so it is one video. Its GIF is posted to Giphy
    with the short as its source, and is in the `Bookmarklets` collection.
    - The recording is `node test-bm.js --short` from a scratch config under `.tmp\`,
      which detaches the `Try these on this page` block and the closing line before the
      run and checks both gone after it, so the tracked entry is unchanged. The closing
      line is detached because it names another bookmarklet of this repository by what it
      does. Its page is this repository's own `test/fixtures/pages/scroll.html`, so
      nothing real is on screen: the log is invented figures. It shows the panel asking
      for a size, the 1280 x 720 frame drawn at 648 x 365 with everything outside it
      dimmed, the page paged down twice with no scrollbar anywhere while it still
      scrolls, the 1080 x 1920 frame drawn at 365 x 648, and Hide panel leaving the frame
      alone, which is what a recording would be made in.
  - From: Short Videos
- [x] `media_Capture_ElementBounds.js` lands its note on the heading it names
  - **Issue**: Read on `article.html` at 648x648, the frame `test-bm.js
    --short` records in, after a hover and a click on `header.page h1`. The
    note takes the seat it asks for - 12px from the top, 12px from the right,
    360 wide and 53.69 tall - its sentence is whole at contrast 15.8, and it
    reads `Copied the bounds of h1, 584 x 44.8 at 32, 24 on the page, device
    pixel ratio 1.` The heading that sentence names runs 32 to 616 at top 24,
    and the note covers 54% of it. A viewer of a short reads `Field notes on
    the` and the rest of the heading is behind the note at the one moment the
    note is naming it. The same reading covers 39% at 880x720 and 26% at
    1280x720, so the short's own width is where it costs most. Nothing here is
    the label fix of this date, which holds at all three widths: the label is
    gone by the time the note is drawn. What no reading holds is the note
    against the element it reports on. The second table in `test/pages.test.js`
    asserts the seat, the cap, the sentence and the right edge, and none of
    those four moves when the note sits on its own subject.
  - **Goal**: Seat the note the way the label now seats itself - keep the top
    right corner, and move only when that seat would meet the box of the
    element just picked, which the bookmarklet already holds. The bottom right
    corner at the same 12px inset is the first answer, as it is clear of an
    element at the top of the page; a note whose subject fills the window is
    the case to leave at the top right rather than chase. Read it with a row
    beside the existing one in `SHORT_ELSEWHERE`, asserting the picked
    element's box and the note's box do not meet at 648x648, and a second
    reading on an element at the bottom of the page so a note that simply moved
    its seat for every pick fails too.
  - From: UI/UX Override - the note over the heading it names
- [x] Nothing pins the seat the element bounds label keeps for every element
  that does not meet the hint
  - **Issue**: `seatLabelCaptureElementBounds` of this date has three answers -
    24px above the element, below the element, and below the hint - and the
    reading that came with it, `the element bounds label never paints under the
    bookmarklet's own hint`, exercises one of them: `header.page h1` at
    648x648, which is the element that takes the second. A change that moved
    every label below its element, or that dropped them all beneath the hint,
    passes that reading while changing where the label sits for every other
    element on every page. Measured on `article.html` at 648x648, 880x720 and
    1280x720, the two seats the fix had to leave alone are identical at all
    three widths: `main h2` at top 167.39 takes a label at 143.39, and
    `footer.page a[href='index.html']` at top 610.84 (648x648) or 682.88 (the
    two 720-tall widths) takes a label at 586.84 or 658.88 - each exactly 24
    above its element, with the hint's box ending at 42.84.
  - **Goal**: Hover two more elements in the `media_Capture_ElementBounds.js`
    row's `bring()`, before the click it already makes, and hand their readings
    back beside the pick it already returns: `main h2` and `footer.page
    a[href='index.html']`. Assert of each that the label's top is its element's
    top less 24, within the 1px `TOUCH` the file already allows, so the seat a
    label keeps is pinned as firmly as the seat the one label that moves takes.
    Both hovers land in the context the row already opens, so the pass gains no
    page load and no viewport.
  - From: UI/UX Override - the note over the heading it names
- [x] `media_Audio_ListMediaSources.js`: make and post its short, `Short - Audio - List Media Sources`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.18.2026: [Short - Audio - List Media Sources](https://www.youtube.com/shorts/tSdibLxjSnA),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 5.8 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block and the three
      figure captions before the run and checks both gone after it, so the
      tracked entry is unchanged. Its page is this repository's own
      `test/fixtures/pages/footage.html`, so nothing real is on screen. It
      shows the reel playing, the panel naming `3 players on this page`, each
      player's own line - the reel's `src`, the chime's two `<source>` files
      with the one in use marked, and the small clip's `blob:` address with the
      red line saying it cannot be saved from its address - and the list copied
      with `Copied.` under the heading.
    - The contact sheets of the recording and the render were read frame by
      frame: the panel is the subject of every frame, nothing in view names
      another bookmarklet, and no login screen appears.
      `check-still.mjs` prints `STILL=none` for the recording, the render and
      the GIF, and the GIF is 58 frames at 10 fps.
  - From: Short Videos
- [x] `media_Video_FrameStep.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - From: X Posts
- [x] `dom_Clutter_ReaderView.js` - keep only the main content in a readable
  column, chosen by text density rather than a site's class names
  - From: New Bookmarklets - DOM
- [x] **Field Row Breakpoint**: Give the practice pages a form whose fields reach the top right corner,
  so the three corners `dom_Form_SaveFormDraft.js` never takes are read
  - **Issue**: The panel offers itself four corners in order - top right,
    bottom right, top left, bottom left - and takes the first clear of every
    field on the screen. On `form.html` it takes the top right one in all
    twenty-four readings of 12.12.2026, at 1280px, 880px and 400px, at rest,
    after each of its three controls, and at four offsets down the page. The
    page cannot do otherwise: its fields are capped at 360px at the left of a
    760px column, so no corner on the right can hold one at the desktop
    widths, and at 400px the panel is wider than the column, so the four
    corners are clear of the fields together or blocked together. The three
    later corners, and `seatFormSaveFormDraft` writing `auto` into the two
    sides a corner does not hold, are reached by no test in the repository.
  - **Goal**: A form on a practice page whose layout puts a field under the
    top right corner at a width the suite already reads - a second column, or
    a field that is not capped at 360px - so the panel has to pass over its
    first corner and take a later one. The reading in `test/pages.test.js`
    then asserts what it already computes: that the corner taken is the first
    of the four clear of every field, with a later corner actually taken in at
    least one reading. Whether that is a new fixture page or a wide field
    added to `form.html` is the open question, and the second is cheaper only
    if it leaves every `test-bm.json` entry on that page reading what it reads
    now: `dom_Form_SaveFormDraft`, `dom_Form_AllowPaste` and the pages' own
    readings of the form all pin sentences that a new field changes.
  - From: Test Harness
- [x] `media_Svg_ExportSvgs.js`: make and post its short, `Short - Svg - Export Svgs`, and its GIF, then put the video block in place of its README entry's comment
  - Posted 12.19.2026: [Short - Svg - Export Svgs](https://www.youtube.com/shorts/Nb2u9jKh_DU),
    public, in the `Bookmarklet Shorts` playlist, and its README entry links it in
    place of the comment. It runs 6.5 seconds, so it is one video. Its GIF is
    posted to Giphy with the short as its source, and is in the `Bookmarklets`
    collection.
    - The recording is `node test-bm.js --short` from a scratch config under
      `.tmp\`, which detaches the `Try these on this page` block before the run
      and checks it gone after it, so the tracked entry is unchanged. That block
      is the only text on the page naming another bookmarklet; the rest of its
      prose says what the page holds and names none. Its page is this
      repository's own `test/fixtures/pages/images.html`, so nothing real is on
      screen. Timed `wait` steps hold each state, because the entry itself runs
      in a second and a half.
    - It shows the panel listing `3 SVG drawings on this page`, each with its
      preview, its size and its character count, the bus copied with `Copied.`
      under it, the map pin copied with the note that one part was brought from
      elsewhere on the page, the pin saved as `a-map-pin.svg`, and Escape
      putting the panel away.
    - The contact sheets of the recording and the render were read frame by
      frame: the panel is the subject of every frame, nothing in view names
      another bookmarklet, and no login screen appears. The stamp border passes
      over the panel's first row for part of the clip, as it does on the list
      media sources short posted the day before, and the heading, the three
      names and every control stay readable under it. `check-still.mjs` prints
      `STILL=none` for the recording, the render and the GIF, and the GIF is 65
      frames at 10 fps.
    - After Effects 2027 answered the probe on the first try and rendered the
      work area at the recording's own 6.5 seconds with no stretch. No
      `Waiting on the maintainer:` line stood on any item in this section, so
      the attempts were not stopped.
  - From: Short Videos
- [x] Field Row Breakpoint 1 - the pair of fields collapses at 560px, where it
  is meant to be two columns still
  - **Issue**: `.field_row` in `test/fixtures/pages/fixture.css` holds its one
    column rule in `@media (max-width: 560px)`, and `max-width` matches the
    width it names, so 560px is already the collapsed state. Read at 1280px,
    880px, 560px, 559px and 400px in both colour schemes: `grid-template-columns`
    is `340px 340px` at 1280px and 880px and a single `496px` at 560px, so the
    two cells stack one pixel before they should. The rule's own comment says
    "One column again below 560px", which is the same reading as the one this
    run was asked to verify - two columns at 560px, one at 559px - so the query
    is what disagrees with both, and neither side of the line reads badly: at
    560px two cells would be 240px each and the longest value on either, an
    email address at 16px, measures about 150px.
  - **Goal**: Collapse below 560px rather than at it, `@media (max-width: 559px)`
    or `@media (width < 560px)`, and leave the rule's comment as it reads. Then
    pin the boundary where it was read: `test/pages.test.js` already walks
    `form.html` at three widths, and 560px and 559px either side of the line is
    the pair that says the breakpoint has not moved.
  - Done 12.20.2026: `.field_row`'s query in `test/fixtures/pages/fixture.css`
    reads `@media (max-width: 559px)`, and the rule's comment is as it was.
    `test/pages.test.js` carries a pass of its own for it, one context per
    width, reading the computed `grid-template-columns` and where the two cells
    paint at 560px and at 559px: two tracks side by side at 560px, one track
    stacked at 559px. `npm run test:pages`, the four other `node --test` stages
    and `node test-bm.js` for both `form.html` entries pass.
  - From: Test Harness
- [x] Nothing in the suite reads where the reader view's panel paints
  - **Issue**: the `dom_Clutter_ReaderView` entry in `test-bm.json` counts what
    the bookmarklet did to `sidebar.html` and reads the panel's own words, and
    nothing asks where the panel sits or what it covers. Every reading this run
    took passed, at 1280x720, 880x720, 400x720 and 648x648 on `sidebar.html` and
    `article.html`, so what is missing is the regression rather than a fix: all
    five lines and all three buttons inside the panel's own 352x164 border box,
    including a third line at its 44 character cap; each button answering at its
    own centre through the shadow root; a point inside the box over the column
    answering as the page's own element rather than the panel; a real click
    through the box following the link under it; the column at `24px 20px`,
    18px and 1.65 with no glyph run off the window and no sideways scroll; Undo
    leaving no inline property behind; and a second run taking the panel away
    and leaving the column.
  - **Goal**: A row for it in `SEATED_PANELS` in `test/pages.test.js`, which is
    where the same readings are already taken for two other panels. It does not
    go in as it stands: that pass asserts each panel covers at least one control
    of its page in some reading, and this read hides the footer link the other
    two are read against - `sidebar.html` is left with no link at all, and on
    `article.html` neither of the pass's two stops puts one of the four prose
    links under the panel. The row needs a stop of its own that scrolls a link's
    centre into the panel's band, which is how this run reached one at 400px and
    at 648px on `article.html`.
  - Done 12.20.2026: the row is in `SEATED_PANELS`, with
    `buttons: ["Undo", "Wider", "Done"]` and a `bring` of `a[href]`, and
    `seatedPanels()` takes a third stop for a row that asks for one, scrolling a
    control of the page until its own centre is inside the panel's band. The
    stop is read rather than assumed, by a test of its own: where a control
    could be brought the panel is held to covering one, where none could the
    panel is held to covering none at any stop, and the row as a whole has to
    reach a covered control at one width. It was needed as the Goal said - at
    rest and at the end of the page the panel covers nothing at any of the three
    widths, so the row would have failed the pass's own
    `covered no control of its page in any reading` guard. The stop brings
    `patronage log` at 880px and `network handbook` at 400px; at 1280px the
    680px column stops at 980 against a panel starting at 916 and nothing can be
    brought, which the reading states instead of passing over. `npm run
    test:pages` reads 59 tests, 59 passing, and the four other `node --test`
    stages and `node test-bm.js dom_Clutter_ReaderView` pass with it.
  - From: UI/UX Override - the reader view's panel and the form's pair of fields
- [x] `media_Video_GrabFrame.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - 12.21.2026: posted on the `everyday` route, and the draft's receipt for x
    carries the link, which is what the item is done on rather than the exit
    code. The recipe was checked against the constants first and `drift.differs`
    read `false`, so nothing was copied over; the draft's two slots were filled
    with the README heading of its entry and its gist id from
    `.gists/gistList.json`, and `check` read `ready` with no violations before
    the publish.
  - From: X Posts
- [x] `wrap-install-table`: Let the first table sit beside the install page's opening paragraphs, and leave both at full width once the reader has scrolled past them
  - **Issue**: On `install.html` the `.intro` section is capped at `max-width: 70ch` and the first `.rows` box that follows it is a full width block, so above roughly 1000px the band to the right of the opening paragraphs, the status list and the gallery link is empty for the whole height of the intro while the DOM bookmarklets table waits below it. Both rules are written by `make-install-page.js`, `.intro` at its line 334 and `.rows` at its line 350, and the page is generated, so the committed `install.html` and the generator have to say the same thing: `test/install.test.js` reads that the committed page is what the generator writes now.
  - **Goal**: At a width wide enough to hold both, the first `.rows` box wraps up beside the intro and fills that band, and the two sit side by side only while the reader is at the top of the page. Once the intro has been scrolled out of the viewport the intro and that table each go to the page's full width, and they stay at full width for the rest of the visit: returning to the top does not put them back side by side. Every other `.rows` box on the page is unchanged, the under 760px block layout is unchanged, and the side by side state is never entered below the width at which both the intro's measure and the table's five columns still read. The generator is what changes; `install.html` is regenerated from it in the same run.
  - **Repro**: Open `install.html` at 1280px and look at the band to the right of the opening paragraphs, then scroll past the DOM bookmarklets heading and back to the top.
  - **Done when**: `test/install.test.js` reads the intro's box and the first table's box at a wide viewport in three states, at the top of the page, scrolled past the intro, and scrolled back to the top, and `npm test` passes with the committed page matching what `make-install-page.js` writes.
  - **Evidence**: `.user-feedback/img/wrap-install-table.png` (local only; the install page at a wide width, the opening paragraphs and status list in the left measure with the band beside them empty down to the DOM bookmarklets heading), and `.user-feedback/gif/wrap-install-table.gif` (local only; 180 frames headed GOAL, showing the wanted layout rather than the one there now: the DOM bookmarklets table narrowed into the band beside the opening paragraphs, with every later section full width, and then the same page after the intro has been scrolled past, both of them full width)
  - 12.21.2026: `make-install-page.js` wraps the intro and the first table in one
    `.top` box with the table in a `.topRows` box inside it, and from 1360px up
    the sheet lays the two out side by side. 1360px is the sum of what both need
    to still read: the body's 20px of padding each side, the intro's 10px margins
    and its 70ch cap - 623px at this page's font - the table box's 10px margins,
    and 656px for the table. 656px is the narrowest the dom table reads at,
    measured on this page: it stops holding a column out of view at 571px, but a
    file name is painted on three lines until 656px. `min-width` holds the table
    at that floor and the intro takes what is left, so a wider `ch` is paid for
    out of a cap rather than out of the column. The unwrap is a latch: an
    `IntersectionObserver` on the intro adds a class the first time the intro is
    off screen and disconnects, so scrolling back to the top does not put the
    pair back. In the unwrapped state the page's geometry is identical to the
    page before this change, read at 1440px, 1280px, 761px and 400px.
    `test/install.test.js` reads the three states at 1440px and reads that
    nothing pairs at 1280px; the readings taken either side of 1713px are taken
    unwrapped, since those are about the share and the break within a table at
    the page's own full width.
  - From: Improve GitHub Pages Site
- [x] Keep `install.html` in step with the bookmarklet files it offers, so a
  stale drag link cannot reach the site
  - **Issue**: The page is generated, and nothing regenerates it when a file
    under `JSFormatted/` changes. On 12.09.2026 the last commit of the run,
    `ac984ee`, changed `media_Audio_SimpleProfanityFilter.js` by a line and the
    page was not written again, so its drag link offered the older file until
    12.10.2026 and anyone who dragged it in between installed code the repository
    had already replaced. `test:install` says so, and it did: it is the stage
    that failed on 12.10.2026 and the reason the page was rewritten. But it
    only says so on the next full suite run, which is after the commit and
    after the push, and the commit a review agent makes at the end of a turn is
    exactly where this falls through.
  - **Goal**: Make it impossible to commit a bookmarklet without the page that
    offers it. The cheapest shape is a check the commit itself runs - the page
    rewritten and compared, failing when it differs - rather than a step a
    person or an agent has to remember; the gist carries the same exposure and
    `._bookmarklet.js gists --check` already answers for it, so whatever is
    written should answer for both in one call. Nothing about
    `make-install-page.js` or the page's own layout changes.
  - 12.21.2026: `check-commit.js` answers for both in one call, and
    `hooks/pre-commit` runs it on every commit once `npm run hooks` has pointed
    `core.hooksPath` at the folder. It builds the page with the same
    `make-install-page.js` the suite uses and compares it with the copy the
    commit is carrying, so three states are told apart: a page that is not what
    the generator writes, a page that is right on disk and stale in the commit,
    and a bookmarklet changed with no page in the commit at all. Each stops the
    commit with the command that fixes it. The gist half asks
    `._bookmarklet.js gists --check` about every staged bookmarklet and reads
    its verdict line rather than its exit code, because that line is what tells a
    check that compared something from one that stopped before it did: `DIFF`,
    `MISSING` or `DUPLICATE` stops the commit, and a check that reached no
    verdict - no helper in the clone, no `__BF__`, no network - is said plainly
    and stops nothing, since a hook that blocked every commit made offline would
    be taken straight back off. The judging is split from the reading so
    `test/install.test.js` reads it in every clone, where no hook is installed;
    `npm run check-commit` asks the same two questions of the files on disk, and
    `docs/testing.md` has it under "Before a commit". Nothing in
    `make-install-page.js` changed for it beyond this run's own layout work.
  - From: Improve GitHub Pages Site
- [x] The install page pairs the intro and the first table at a width where the narrowed table pays more than the band it fills is worth
  - **Issue**: The pair itself works and is the layout `wrap-install-table`
    asked for. Read at 1440px: the first table sits beside the intro in a 737px
    box and fills the band, all five columns are there, no file name is painted
    on three lines, nothing is held out of view and the page never scrolls
    sideways; scrolling past the intro takes both to the page's own 1380px, and
    scrolling back to the top leaves them there. What the narrowed box costs
    falls on the cells a reader acts on rather than on the prose. At 1440px the
    More cell breaks the `raw file` link across two lines in all 18 rows, the
    drag link's label wraps to four or five lines inside its box, and the
    description column runs 4 to 9 lines against 1 to 3 at full width. At the
    1360px threshold itself the box is 657px, which clears the 656px floor: no
    name is on three lines, but all 18 are broken in two, a description reaches
    12 lines, and the first table stands 4217px tall against 1691px unwrapped.
    The band the pair fills is 737x552px, and below the intro's own bottom the
    table then runs on for another 2669px with the intro's 623px column empty
    beside it - four times the area of the band the change was made to fill,
    and the reader scrolls through it rather than past it. Swept at the top of
    the page, no More cell is split from a 1680px viewport up (a 977px box, 6
    of 18 names still broken), and the narrowed table first reads as the full
    width one does at 1920px (a 1217px box: no name broken, no cell split,
    descriptions at a mean of 2.5 lines against 2.33). One more consequence of
    the same gap: the paired table being 3221px tall and the unwrapped one
    1691px, the unwrap sets the reader back about two rows - scrolling from
    600px to 700px at 1440px moves the row at the top of the viewport from the
    third to the first.
  - **Goal**: Raise the 1360px threshold in `make-install-page.js` to 1680px,
    the lowest width at which no link in the narrowed table is broken across
    lines, so the pair is entered only where the five columns still read, which
    is the condition `wrap-install-table` set for it. 1920px is the width at
    which the narrowed table reads as the full width one does, if the stricter
    reading is wanted. Keep the pair, the floor and the latch exactly as they
    are - the threshold is the only number that moves - and re-state the
    arithmetic in the comment above the media query, which derives 1360 from
    the 656px floor and will no longer be what the sheet says. Then add to
    `test/install.test.js`, beside the pair's three states, a reading that the
    narrowed first table costs the acted-on cells nothing: at the paired width,
    no link in the More cell is painted on more than one line. A file name on
    two lines is not the bar, since six of them still are at 1680px; a link
    broken across lines is. That assertion fails at 1360px and passes at
    1680px, which is what makes it worth having.
  - From: UI/UX Override - the install page's paired intro and first table
- [x] `media_Capture_ElementBounds.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - From: X Posts
- [x] `dom_Create_TermDefinitionFlashCards`: Pick term and definition pairs off a page and copy out a flash card bookmarklet built from them
  - **Issue**: Nothing in `JSFormatted/` reads a page for term and definition
    pairs. `dom_Clipboard_CopyTableAsCsv.js` and
    `dom_Clipboard_CopyTableAsMarkdown.js` copy a whole table as it stands,
    `dom_Inspect_CopyElementSelector.js` copies one selector, and
    `dom_Clutter_ClickToHide.js` is the only hover and click picker here, which
    hides what it picks rather than reading it. A reader studying a glossary, a
    definition list or a page of concept cards has to retype the pairs
    somewhere else before anything can quiz them on it.
  - **Goal**: A new `JSFormatted/dom_Create_TermDefinitionFlashCards.js`,
    started from `templates/newType_TheFocus_WhatItDoes-JSFormatted.js`, that
    turns on a pick mode with a panel of its own, outlining a candidate under
    the pointer the way `dom_Clutter_ClickToHide.js` does, and collects term
    and definition pairs three ways: a list whose items open with a bold term
    and carry the definition after it, one item per pick; a card element
    holding a heading over its text, one card per pick; and a two column table,
    whose whole body becomes the set in a single pick. The panel counts what
    has been taken, lets the last pick be dropped, and carries a done control.
    Done writes to the clipboard, through the `navigator.clipboard.writeText`
    and `document.execCommand("copy")` fallback pair the `dom_Clipboard_*`
    files already share, a second bookmarklet whose source carries the pairs as
    a data literal and builds a study view from them with
    `document.createElement` and `textContent`, styled through the CSSOM: no
    `eval`, no `new Function` and nothing fetched, so what it writes keeps the
    same rule as the file that wrote it. Which side of a pick is the term and
    which is the definition is a setting on the panel, so a table whose terms
    sit in the right column still reads correctly, and that setting rides into
    the generated bookmarklet so its cards open the way they were picked.
  - **Done when**: `node test-bm.js dom_Create_TermDefinitionFlashCards`
    passes against a `test-bm.json` entry that picks each of the three shapes
    on a practice page and reads back what was copied, with the copied text
    opening as a bookmarklet that shows the pairs it was built from.
  - **Evidence**: three screenshots of the page shapes a pick has to read.
    - `.user-feedback/img/dom_Create_TermDefinitionFlashCards.png` (local only; a list whose items each open with a bold term, then a hyphen and a sentence of definition, which is the one item per pick list shape)
    - `.user-feedback/img/dom_Create_TermDefinitionFlashCards-select-html-cards.png` (local only; four bordered cards, each a heading over a sentence and an example line, which is the one card per pick shape)
    - `.user-feedback/img/dom_Create_TermDefinitionFlashCards-select-table.png` (local only; a two column table headed Concept and Description, which is the whole table in one pick shape)
  - 12.23.2026: built, gisted and documented this run. Its practice page is the new
    `test/fixtures/pages/glossary.html`, holding the three shapes in one page: a list whose
    items open with a bold term, four cards each holding one heading over its text, and two
    two column tables, the second with its terms in the right column. The term side setting
    turns each pick the right way round as it is taken, so one deck holds all four picks and
    every card in it opens on its term. `node test-bm.js dom_Create_TermDefinitionFlashCards`
    passes: it picks each shape, reads back the whole data literal the copy opens with, and
    reads the deck that copy builds on the page.
  - From: New Bookmarklets - DOM
- [x] `media_Capture_RecordingFrame.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - Posted 12.24.2026: <https://x.com/isocialpractice/status/2136101036058132682>,
    on the everyday route from the maintainer's own Chrome. `recipes --from
    .claude/constants.md --heading "X Posts"` read `drift.differs: false`, so nothing
    was copied over; `run` drafted nothing new, the draft having been made on 12.02.2026;
    `edit` filled its two slots from the README heading and `.gists/gistList.json`, and
    `check` read `ready` with no violations. The draft's own receipt for x carries the
    link and its status is `published`, which is what the item is read against rather
    than the exit code.
  - From: X Posts
- [x] **Word Count Click**: `dom_Text_WordCount.js` - words, characters and reading
  time for the selection, or for the main content when nothing is selected
  - Done 12.24.2026. The panel carries the three figures, what was counted, and
    Recount, Copy and Done; Escape or a second run puts it away, and the page is left
    exactly as it was, since nothing on it is changed to count it. The main content is
    found the way `dom_Clutter_ReaderView` finds its article - step into the child
    holding most of the text that is not link labels, for as long as a child holds
    nearly all of it - and the figures then count every word that block holds, link
    labels included. Selecting follows the selection live through `selectionchange`,
    and letting go of one counts the main content again.
  - The characters are counted with the runs of whitespace a page's own markup leaves
    in its text collapsed to one space, so the figure is the text a reader sees rather
    than the indenting of the file it came in. `article.html` reads 442 words, 2491
    characters and 2050 without spaces at `main`, and 18 words and 98 characters for
    `p.try-styling` selected; its entry pins both, the pair the Copy button writes, and
    the return to the main content when a click on the page clears the selection.
  - `node test-bm.js dom_Text_WordCount` passes. Its gist is posted
    (`483af60a3060827f8b544b1f1e618877`), `gists --check` passes, and the README entry
    links it. Its short is queued under `## Short Videos`: this run's one short was the
    owed one from that section, as `## Create and Post Short` in the constants allows.
  - From: New Bookmarklets - DOM
- [x] Read the pair in `test/install.test.js` at the threshold's own width, not
  only above it
  - **Issue**: `PAIR_AT` is 1680 and `PAIR_WIDE` is 1760, and every reading
    the pair is answerable to - that the first table box clears `PAIR_FLOOR`,
    that no file name is painted on three lines, and that no link in the More
    column is painted on more than one - is taken at `PAIR_WIDE` alone. 1680px
    is the narrower of the two states, so each of those readings is tightest at
    the one width the file never opens: the first table box is 977px there
    against 1057px at 1760px, six of its 18 names are painted on two lines
    against four, and its longest description runs to five lines against four.
    `PAIR_AT` itself is read only as `PAIR_UNDER < PAIR_AT`, which says the
    two constants are in order and nothing about the sheet, so a media query
    that moved without the constant, or a constant that moved without the
    sheet, passes every test in the file.
  - **Goal**: `readPairStates(browser, PAIR_AT)` beside the reading at
    `PAIR_WIDE`, with the same assertions on the state at the top - beside the
    intro, at or above `PAIR_FLOOR`, `three` of 0 and `split` of none - and
    one reading at `PAIR_AT - 1` that the page is laid out as one column
    there, which is what pins the sheet's own number rather than the constant's
    order. Both pass on the page as it stands: swept a pixel at a time on
    12.22.2026, 1679px is the last width laid out as one column and 1680px the
    first the pair is entered at, and from 1680px to 1960px no More label is
    painted on more than one line and the page never scrolls sideways.
  - Done 12.24.2026. `readPairStates(browser, PAIR_AT)` is read beside the reading at
    `PAIR_WIDE`, and both go through one set of assertions rather than two, so neither
    can drift from the other: the panel beside the intro, the box at or above
    `PAIR_FLOOR`, `three` of 0 and `split` of none, in each of the three states. And
    `readPairStates(browser, PAIR_AT - 1)` is read beside `PAIR_UNDER` in the test
    below it, which is what holds the sheet to the number the constant names rather
    than to the constants being in order.
  - `node --test test/install.test.js` passes, 27 of 27. The page was regenerated for
    the new bookmarklet in the same run (`npm run install-page`), which is what the
    first reading in that file asks of the committed copy.
  - From: Test Harness
- [x] `siteSpecific_YouTube_ShowShortReleaseDate-mind-browser-color-theme`: the date chip is lost against the page when the reader's YouTube is on its dark theme
  - **Issue**: `JSFormatted/siteSpecific_YouTube_ShowShortReleaseDate.js` styles
    the chip it inserts with `background = "rgba(0, 0, 0, .095)"` and sets no
    `color` at all, so the text is whatever the page gives it. That pair is
    written for the light theme, where a 9.5% black wash reads as a grey chip
    on white. On the dark theme the page behind it is already near black, so
    the wash adds nothing a reader can see: the chip has no edge, and the date
    sits in open page rather than on a control. The file already knows the
    answer in one place and not the other - the narrow window branch in
    `addRelDateYoutTubeShortRelease`, which lifts the date above the action
    bar, sets `background` to `rgba(255, 255, 255, .85)` and `color` to
    `#0f0f0f` as a pair, and that branch reads correctly in both themes.
  - **Goal**: The chip reads the same whichever theme the page is in. Set both
    `background` and `color` in the main styling block, as the narrow window
    branch sets them, so the chip carries its own contrast instead of
    inheriting the page's text colour, and drop the re-setting of the pair in
    that branch once the block does it. Do not branch on
    `prefers-color-scheme`: YouTube's own theme is a setting of the account
    rather than of the browser, and a signed out browser is served the light
    shell under either scheme, so the scheme says nothing about what the
    reader is looking at. An explicit pair is the whole fix and needs no
    signal at all.
  - **Repro**: Turn YouTube's dark theme on, open any short, and run the
    bookmarklet. The date appears at the top right with no chip behind it.
  - **Done when**: `node test-bm.js siteSpecific_YouTube_ShowShortReleaseDate`
    passes against an entry whose steps read the chip's computed
    `background-color` and `color` back as the pair the file sets, so the chip
    is no longer taking either from the page.
  - **Evidence**: `.user-feedback/gif/siteSpecific_YouTube_ShowShortReleaseDate-mind-browser-color-theme.gif` (local only; a short in a browser on the dark theme, the date chip's background indistinguishable from the page behind it)
  - Done 12.24.2026. The main styling block sets the pair the narrow window branch
    already set - `background` `rgba(255, 255, 255, .85)` and `color` `#0f0f0f` - so
    the chip carries its own contrast in either theme instead of taking its text
    colour from the page, and that branch now sets nothing but the `top` it lifts the
    date by. Nothing branches on `prefers-color-scheme`, for the reason the goal
    gives: YouTube's theme is a setting of the account, and a signed out browser is
    served the light shell under either scheme.
  - `node test-bm.js siteSpecific_YouTube_ShowShortReleaseDate` passes against an
    entry whose steps now read the chip's own pair back - `background: rgba(255, 255,
    255, 0.85)` and `color: rgb(15, 15, 15)` - after the first placement and again
    after the second run replaces the chip. Those are the strings a computed read of
    `background-color` and `color` answers with, measured in Chromium on 12.24.2026,
    and they are read off the chip's own style rather than off the page because the
    harness has no computed-style expectation; nothing in the page's sheet can
    override an inline declaration on it. The revised gist is uploaded and
    `gists --check` passes.
  - From: Existing Bookmarklets
- [x] Read where `dom_Create_TermDefinitionFlashCards` paints, which nothing in
  the suite asks of either of its two panels
  - **Issue**: `test/pages.test.js` reads three panels for seating, contrast
    and button centres (`SEATED_PANELS`), and this bookmarklet's picker and
    deck are in neither that list nor any other, so a panel that covered a
    control or clipped its own text would pass every test here. Its
    `test-bm.json` entry picks each of the three shapes, reads the whole data
    literal the copy opens with and walks the deck, and asks nothing about
    placement. Measured on 12.23.2026 at 1280px, 880px and 400px on
    `glossary.html`, both panels behave: the picker is content-sized to 287px
    under its own 330px cap at every width, seated 12px from the bottom right,
    every line and button inside its box and inside the window, and each of its
    three buttons answering at its own centre; the deck is 420px at the two wide
    widths and 360px at 400px under its 90vw cap, fixed 40px from the top and
    centred, with its five buttons wrapping to two rows at 400px and all of them
    still inside. A plain `SEATED_PANELS` row would not read this correctly,
    which is the part worth writing down: the picker lays a transparent glass
    over the whole window, so every control of the page answers as its host at
    every width, and the assertion at `no seated panel takes a click aimed at a
    control of the page under it` would report a defect where the design is a
    modal layer that gives every click back on Escape.
  - **Goal**: A reading of both panels in `test/pages.test.js`, with the glass
    named as what it is rather than worked around. Three parts, each with its
    figure from the sweep above: the panels' lines and buttons inside their own
    box and the window at the three widths; a glass row read by the pair of
    clicks that separates a modal layer from a panel that swallows one - the
    footer link takes no click at any of the three widths while the picker is up
    and navigates to `/index.html` at all three once Escape has removed the
    host - and the deck read for covering no control and for leaving the footer
    link clickable beside it, which it does at all three widths. The colours are
    the fourth and the cheapest: both panels fix `#f6f8fa` on `#161b22` and a
    `#30363d` edge, read as 16.25:1 for the words and 11.46:1 to 12.2:1 for the
    edge in both schemes, and the pick label is `#fff` on `#1f6feb` at 4.63:1,
    so all three clear `PANEL_TEXT_CONTRAST` and `PANEL_EDGE_CONTRAST` as they
    stand and the reading pins them rather than finding anything.
  - Done 12.24.2026. `test/pages.test.js` carries a reader and a pass of its own for
    the two panels, because `readSeatedPanel` takes the shadow root's first child for
    the panel and the picker's root opens with the glass. The reader names the panel
    instead, reads the glass as its own rectangle, hit-tests every control on screen
    rather than the ones a box covers, finds the surface behind the panel through the
    layer with `elementsFromPoint` rather than under it, and skips a part whose
    computed display is none - the deck's back face is one until the answer is shown.
  - Five readings: both panels' lines and buttons inside their own box and the window
    at the three widths, with the picker content-sized under its 330px cap and seated
    12px from the bottom right and the deck at `min(420, 90vw)` fixed 40px from the
    top and centred; the glass read by the pair of clicks, which is what separates a
    modal layer from a panel that swallows one - every control answers as the host
    while the picker is up, the footer link takes no click at any of the three widths,
    and the same click follows it to `/index.html` once Escape has removed the host;
    the deck read for covering no control, for its own five buttons answering at their
    own centres, and for leaving that link clickable beside it; and the colours of
    both panels and the pick label in both schemes, which clear `PANEL_TEXT_CONTRAST`
    and `PANEL_EDGE_CONTRAST` as they stand.
  - `node --test test/pages.test.js` passes, 66 of 66.
  - From: Test Harness
- [x] `dom_Clipboard_ConvertPageToMarkdown` reports only through `alert()`, so nothing it does can be filmed
  - **Issue**: `JSFormatted/dom_Clipboard_ConvertPageToMarkdown.js` changes nothing on
    the page. Its whole report is `alert("Markdown copied to clipboard (<n> chars).")`,
    and a native dialog is neither drawn into a recording nor left standing by the
    harness, which dismisses it. Measured on 12.24.2026: `node test-bm.js
    dom_Clipboard_ConvertPageToMarkdown --short`, from a masked scratch config, passed
    and wrote a clip of 1.5 seconds with `stills cut: 1.5-14.926s` - nothing on the
    page moved after the first second and a half. So this bookmarklet's owed short
    cannot be made at all, and `## Short Videos` carries the attempt. It is also the
    one bookmarklet here whose result a reader cannot see without opening a dialog:
    every other one that copies - the two table bookmarklets, the code block one, the
    quote one, the link list one - says what it did in a readout of its own.
  - **Goal**: A readout in place of the alert, built the way the other clipboard
    bookmarklets here build theirs: a panel in a shadow root, seated in a corner,
    styled through the CSSOM, saying how many characters reached the clipboard and
    going away on Escape or on a second run. Keep the alert path for the failure case
    or report that in the readout too, whichever reads better, and leave the
    conversion, the link resolving and the two pinned libraries exactly as they are.
    Give its `test-bm.json` entry the readout's own words beside the clipboard value it
    already pins, so a run reads the report rather than a dismissed dialog, and the
    short then follows in the ordinary way from `## Short Videos`.
  - **Repro**: Run the bookmarklet on any page and watch the page rather than the
    dialog. Nothing on it changes.
  - **Done when**: `node test-bm.js dom_Clipboard_ConvertPageToMarkdown` passes against
    an entry that reads the readout's own text, and a `--short` recording of it runs
    long enough to show the result rather than being cut to a second and a half of a
    still page.
  - Done 12.24.2026, by hand after that day's run: a panel in a shadow root, seated
    in the bottom right corner, says "Converting the page..." and then "Copied <n>
    characters as Markdown", or why it could not. It lets clicks through to the page
    and closes on Escape or a second run. The gist holds the new code.
  - From: Existing Bookmarklets
- [x] Word Count Click 1: the panel's three buttons span its bottom band, so a page
  link whose centre falls on one loses the click a reader aimed at it
  - **Issue**: `JSFormatted/dom_Text_WordCount.js` gives the panel's own box
    `pointer-events: none` so that "a click on the page behind it still reaches the
    page", and each of its three buttons asks for them back with `auto`. The buttons
    are the panel's last line, so they are its bottom band, and they run most of the
    way across it. Measured on `article.html` served from the suite's own origin, the
    bookmarklet run from the code a bookmark would run, at 1280, 880 and 400 pixels
    wide in both colour schemes: at 880px at rest the panel sits at 516,505 to 868,708
    and the `Done` button answers at 645,691, the centre of `main a[href='table.html']`
    ("stop table", 610,680 to 681,701); at 400px at the end of the page it sits at
    36,505 to 388,708 and the `Recount` button answers at 86,692, the centre of
    `footer.page a[href='index.html']` ("All practice pages", 32,683 to 141,702). A
    real click at each of those two points left the address at `/article.html` rather
    than following the link. At 1280px the panel covers no control and the same click
    follows the link. `dom_Edit_ToggleDesignMode.js` is the precedent and it passes:
    its badge covers the same footer link at 400px and hands the click back, because
    its one `Done` button sits at the badge's bottom left and the link's centre falls
    on the badge's box, which takes no pointer events. This is the reading
    `test/pages.test.js` states as "no seated panel takes a click aimed at a control
    of the page under it", and the panel is in no list in that file, so nothing ran it.
  - **Goal**: Resolve to
    [word-count-click-12-24-26.prompt.md](.claude/prompts/word-count-click-12-24-26.prompt.md)
  - From: New Bookmarklets - DOM
- [x] Nothing in `test/pages.test.js` reads the word count panel, which is why the
  click it takes reached a passing run
  - **Issue**: The panel's `test-bm.json` entry reads its figures, its clipboard line
    and its scope as text, and `test/pages.test.js` reads the three panels in
    `SEATED_PANELS` and the two flash card panels, none of which is this one. So
    `node test-bm.js dom_Text_WordCount` and `npm test` both passed while the panel
    swallowed a click at two of the three widths a reader meets. Every panel defect
    this repository has had was of that shape, and the file's own comments say so of
    the design mode badge and of the code block button before it.
  - **Goal**: Add the row to `SEATED_PANELS`, once the item above has been fixed and
    not before, since the suite would be red until it is:
    `{ file: "dom_Text_WordCount.js", page: "article.html", host:
    "textWordCount--__-unlikely_-_name-__--textWordCount", buttons: ["Recount",
    "Copy", "Done"] }`. The panel is shaped for that list - one shadow root whose
    first child is the panel, seated in a corner, named buttons - and the row then
    reads its seat, its lines against its own border box, its buttons at their own
    centres, what it covers, the click it hands back and its colours in both schemes.
    Read what each of that file's blocks asks of a new row before adding it: the panel
    carries no drag and no undo, and `max-width: 330px` sits on the content box, so
    its border box measures 352px and a reading written against the cap needs the
    10px padding and 1px border either side laid on first.
  - From: UI/UX Override - the word count panel's buttons take a click aimed at the page
- [x] `media_Audio_ListMediaSources.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - From: X Posts
- [x] `dom_Search_FindAndReplaceText.js` - find and replace in text nodes only,
  with a regular-expression option and undo; for mock-ups and screenshots
  - From: New Bookmarklets - DOM
- [x] A panel holding fields a reader types into cannot meet "no seated panel
  takes a click aimed at a control of the page under it"
  - **Issue**: `JSFormatted/dom_Search_FindAndReplaceText.js` passes every
    reading it was sent to be verified against - its box gives back every point
    it paints no control on, at both of its pages, all three widths and both
    schemes, and a real click at the footer link under it follows the link. What
    it does not pass is the invariant `test/pages.test.js` states for a seated
    panel, and the reason is structural rather than a band in the wrong place.
    Its two text fields are 314px of border box across a 330px face and its four
    buttons span 236px of that face, so a page control whose own centre falls on
    one of them loses the click. Swept and then clicked for real on 12.26.2026,
    once on the page as served and once with the panel up, from the same point:
    at 880px on `article.html` the centre of `main a[href='table.html']` ("stop
    table", 645,691) goes to `/table.html` as served and presses the panel's
    `Count` button with the panel up; at 880px on `form.html` the centre of
    `#email` (558,525) puts the caret in `#email` as served and in the panel's
    `Replace with` field with the panel up; at 400px on `form.html` the centre
    of `#name` (200,678) puts the caret in `#name` as served and presses
    `Replace all` with the panel up, which rewrites the page's words from a
    click a reader aimed at a form field. At 1280px the panel covers no control
    of either page. The band is already seated the way `Word Count Click` was
    fixed to seat it on 12.25.2026 - `text-align` right on the panel, `left`
    asked back line by line - and that is not enough here: shortening `Replace
    all` saves about 19px against the 30px that would be needed at 880px, the
    two field rows reach the whole face whatever is done to the buttons, and the
    form panels' corner-choosing is already ruled out at 400px, where the panel
    is 352px of a 400px window.
  - **Goal**: Resolve to
    [find-replace-click-12-26-26.prompt.md](.claude/prompts/find-replace-click-12-26-26.prompt.md)
  - **Repro**: Run the bookmarklet on `test/fixtures/pages/form.html` at 400px
    wide, type `Your` into Find and `A` into Replace with, then click the page's
    own Name field at its centre, 200,678. The caret never reaches the field and
    the panel reads `Replaced 2 match(es) in 2 place(s)` and `Undo steps: 1`.
  - **Done when**: The figures above are in the tree rather than in a report -
    either `test/pages.test.js` carries the exception with them, the way the
    flash card glass carries its own, or the panel changes and the reading that
    found this is added beside the nine readings of it the suite now takes.
  - Resolved 12.27.2026, the first of the prompt's three ways out: the exception is
    stated in `test/pages.test.js`, beside `FIND_TAKEN`, and its figures are in the tree
    rather than in a report. The rule as written cannot be met by any panel holding fields
    a reader types into - a field has to answer at every point of itself or nothing can be
    typed into it - so what the panel owes instead is the bounded form of it, and that is
    now a reading: "the find and replace panel answers only for the page controls its own
    controls are painted over" pins the three losses one reading at a time and fails a
    control lost anywhere else, which the grid-sampled box reading can step over. The
    geometry that costs them is read beside it, "the find and replace panel's fields and
    buttons take no more of its face than they measured": each field exact at 314px of the
    330px face, the buttons band a ceiling at 236px starting 88px past the content edge. A
    band or a field that grows takes a fourth control and fails the first reading; one that
    shrinks frees one of the three and fails it too. The suite now takes eleven readings of
    this panel rather than nine, and `node --test test/pages.test.js` (78 pass) and
    `node test-bm.js dom_Search_FindAndReplaceText` both pass.
  - From: UI/UX Override - the find and replace panel's controls answer where the page's are
- [x] `media_Svg_ExportSvgs.js`: post its new gist to X through `cross-os-social`, as `### X Posts` under `## Social Media Posting` in the repository's constants says
  - From: X Posts
- [x] `dom_Parse_PrettyPrintJson.js` - turn a raw JSON response page into a
  collapsible, searchable tree
  - Build the tree with `textContent` only, so a string in the JSON never runs
    as markup on the page's origin.
  - From: New Bookmarklets - DOM
- [x] `window_Style_StrikethroughSelectedText.js` - the fifth of the
  `window_Style_` family, beside bold, italic, underline and highlight
  - From: New Bookmarklets - Window
- [x] `window_Style_ClearSelectedTextStyle.js` - remove whatever the
  `window_Style_` bookmarklets added inside the selection
  - From: New Bookmarklets - Window
- [x] `dom_Note_PersistentHighlights.js` - highlights that are saved per URL
  and reapplied the next time the bookmarklet runs on that page
  - From: New Bookmarklets - DOM
- [x] The remove-again branch never fires in bold, italic and underline
  - **Issue**: all five `window_Style_` files read the tag name out of their
    open tag with
    `checkIfStyleApplied.substr(0, checkIfStyleApplied.indexOf(" "))`.
    `<strong>`, `<em>` and `<u>` carry no space, so `indexOf(" ")` is `-1` and
    `substr(0, -1)` is `""`, which never equals an element's `tagName`. The
    branch that takes the style back off is unreachable in
    `window_Style_BoldSelectedText.js`, `window_Style_ItalicSelectedText.js`
    and `window_Style_UnderlineSelectedText.js`: pressing the combo again on
    text already styled nests a second tag inside the first instead of
    removing it, while each file's own instruction alert says "To remove press
    '<combo>' some of previous styled text". The highlight one is unaffected,
    because `<span style='background:yellow'>` has a space.
  - **Goal**: guard the `substr` the way
    `window_Style_StrikethroughSelectedText.js` already does this run - only
    cut at the space when there is one - in the three files, then add a second
    press to each of their `test-bm.json` entries so the removal is read rather
    than assumed. Each file edited owes its gist revision
    (`## Gist Posting` in `.claude/constants.md`).
  - Done 12.30.2026, and the premise did not hold: the guard that only cuts at
    a space when there is one is already in all three files, and has been since
    `update: remove only selected style - Fixes #9` under their earlier names,
    so the removal branch does fire and no source edit was made. The six new
    `test-bm.json` steps are what reads the removal rather than a reading of
    the source, and they do discriminate - with the `substr` forced to run
    unconditionally, which is the behaviour this item described,
    `window_Style_BoldSelectedText` fails at the `count: 0` step. The entry
    for 12.30.2026 in `CHANGELOG.md` holds the whole of it.
  - From: Code Review Override - the window_Style_ family's own words and its remove branch
- [x] `window_Style_ClearSelectedTextStyle.js` says it leaves the page's own styling alone
  - **Issue**: its instruction alert ("and leaves the page's own styling
    alone") and the comment on `styleMark_clearStyleText` ("so a page's own
    spans are left alone") promise a discrimination the file makes for a span
    only. The family writes `strong`, `em`, `u` and `s` as bare tags, so a
    reader who selects a paragraph holding the page's own `<strong>` and
    presses `Control + Shift + x` loses it: on
    `test/fixtures/pages/article.html` the practice notice's list item goes
    from 7 of the page's own `<strong>` elements to 6.
  - **Goal**: say in both places what the file does - a span is taken only when
    it carries a background, and the other four are tags the family shares with
    the page, so one the page wrote inside the selection comes off with them.
    The `README.md` and `CHANGELOG.md` copies of the claim were corrected in
    the review of 12.29.2026; the file's own words were left, because editing
    it owes a gist revision a review does not publish.
  - From: Code Review Override - the window_Style_ family's own words and its remove branch
- [x] **Clean Params Band**: `window_URI_CleanTrackingParams.js` - remove
  `utm_*`, `fbclid`, `gclid` and similar parameters from the address bar with
  `history.replaceState`, and copy the clean URL
  - From: New Bookmarklets - Window
- [x] **Markdown Link Band**: `window_URI_CopyMarkdownLink.js` - copy
  `[Page title](url)` for the current page
  - From: New Bookmarklets - Window
- [x] **QR Code Panel**: `window_URI_ShowQrCode.js` - a QR code for the current
  URL, to open it on a phone
  - Encode it in the bookmarklet. Sending the URL to a QR service would hand
    every page it is used on to a third party.
  - From: New Bookmarklets - Window
- [x] Clean Params Band 1: the panel's buttons start at its left content edge and
  its whole box takes pointer events, so a page link whose centre falls on one
  loses the click a reader aimed at it
  - **Issue**: `JSFormatted/window_URI_CleanTrackingParams.js` gives the panel's
    own box `pointer-events: auto` and `text-align: left`, which is the shape
    `dom_Text_WordCount.js` carried before 12.25.2026. The two buttons are the
    panel's last line, so they are its bottom band, and the band starts at the
    content edge rather than at the edge the panel is seated against. Measured on
    `article.html` served from the suite's own origin at the entry's own address,
    the bookmarklet run from the code a bookmark would run, at 1280, 880 and 400
    pixels wide, at rest and at the end of the page: at 880px at rest the panel
    sits at 601,587 to 868,708 with its band at 612..751, and the `Copy again`
    button answers at 645,691, the centre of `main a[href='table.html']` ("stop
    table", 610,680 to 681,701). A real click at that point left the address at
    `/article.html` instead of following the link to `/table.html`, and ran the
    copy again. At 1280px and at 400px the panel covers no control's centre,
    because the cleaned address is shorter than the 330px cap and the panel is
    narrower than the page's own column there.
  - **Goal**: give the panel the pair `dom_Text_WordCount.js` carries -
    `pointer-events: none` on the panel's own box, with the `auto` each button
    already asks for, and `text-align: right` on the panel with every line of
    words asking `left` back through a line helper. With both applied to the live
    panel at the reading above, the same real click followed the link to
    `/table.html`.
  - From: New Bookmarklets - Window
- [x] Markdown Link Band 1: the same band, on the one panel of the three that
  reaches its full width at every width, which costs it a link at two of them
  - **Issue**: `JSFormatted/window_URI_CopyMarkdownLink.js` carries the same
    `pointer-events: auto` and `text-align: left` as the item above, and its
    readout line is a monospace `word-break: break-all` run of the whole Markdown
    link, so the panel reaches the full 352px painted box at every width rather
    than shrinking to its content. That puts its band over the page's column at
    two of the three widths. At 880px at rest the panel sits at 516,588 to
    868,708 with its band at 527..657, and the `Done` button answers at 645,691,
    the centre of `main a[href='table.html']`; at 400px at the end of the page it
    sits at 36,588 to 388,708 with its band at 47..177, and the `Copy again`
    button answers at 86,692, the centre of `footer.page a[href='index.html']`
    ("All practice pages", 32,683 to 141,702). A real click at each point left
    the address at `/article.html`, and the first of the two closed the panel, so
    a reader aiming at the link loses the link and the panel together.
  - **Goal**: the same pair as the item above. With both applied to the live
    panel, the two real clicks followed the links to `/table.html` and
    `/index.html`.
  - From: New Bookmarklets - Window
- [x] QR Code Panel 1: the same band, under the drawn code
  - **Issue**: `JSFormatted/window_URI_ShowQrCode.js` carries the same
    `pointer-events: auto` and `text-align: left`. At 880px at rest the panel
    sits at 610,359 to 868,708 with its band at 621..751, and the `Draw again`
    button answers at 645,691, the centre of `main a[href='table.html']`. A real
    click there left the address at `/article.html` and drew the code again. At
    1280px and 400px the short address paints a 222px canvas, so the panel is
    narrower than the cap and covers no control's centre.
  - **Goal**: the same pair as the two items above. With both applied to the live
    panel, the same real click followed the link to `/table.html`.
  - From: New Bookmarklets - Window
- [x] QR Code Panel 2: a long address paints the code past the panel and off the
  screen, and `Draw again` on an address no version holds leaves the code before
  it on the canvas
  - **Issue**: `drawURIShowQrCode` sizes the canvas
    `scale = Math.max(2, Math.floor(widthURIShowQrCode / span))` whole pixels a
    module over a span of the code's size plus its eight quiet modules, and sets
    that figure as the canvas's own width with no cap. From version 36 up the
    floor of 2 wins and `span * 2` passes the panel's 330px content cap. Measured
    on `article.html` with a query long enough to reach each version, at all
    three widths: a 1,927 byte address draws version 37 at 346px, 16px past the
    panel's content edge and over its own padding and edge; a 2,327 byte address
    draws version 40 at 370px, 40px past that edge and 17px outside the window at
    every width (its right edge lands at 1297, 897 and 417 against windows of
    1280, 880 and 400). A fixed box adds nothing to the document's scroll width,
    so that strip is simply cut: the whole 8px right quiet zone and about four
    module columns of the code, which is the side a camera reads the code's size
    off. The panel's own box stays inside the window and never grows off the
    bottom, because it is seated from the bottom. Separately, `showNowURIShowQrCode`
    reports "This address is too long for a QR code" and returns without touching
    the canvas, so pressing `Draw again` after the page moved to an address no
    version holds leaves the previous address's code drawn - read back as the
    same 431 dark modules and all three corner squares - under a sentence saying
    there is no code. A reader pointing a phone at it is sent to the address
    before the one they are on.
  - **Goal**: cap what is drawn so the canvas never paints past the panel's
    content edge or outside the window at any address length, and clear the
    canvas whenever no version holds the address so the sentence stands alone.
    The cap is a choice to make and to say in the file's comment: 185 modules in
    a 330px face is 1.78px a module, which is below what a camera reads, so
    either the panel's cap widens for the code - 330px of a 400px window is what
    the seat allows now, so the narrow width is what a wider cap costs - or an
    address past the version the present cap can draw gets the same sentence a
    too-long one gets.
  - From: New Bookmarklets - Window
- [x] Nothing in `test/pages.test.js` reads the three window URI panels, which is
  why the click they take reached a passing run
  - **Issue**: each panel's `test-bm.json` entry reads its content, its clipboard
    and the address bar, and none of them reads where it paints or what it covers,
    so all three passed `node test-bm.js` and `npm test` while taking the click
    the four items above measure. The file already states the reading as "no
    seated panel takes a click aimed at a control of the page under it", and the
    two stops its `SEATED_PANELS` comments name - the prose link at 880px at rest
    and the footer link at 400px at the end of the page - are the two that these
    panels take.
  - **Goal**: once the seat above is fixed, add a row for each of the three to
    `SEATED_PANELS` in `test/pages.test.js`, on `article.html`, with the host id
    each file writes and its two buttons, and `window_URI_CleanTrackingParams`
    carrying the entry's own query so the panel reaches the width that reading was
    taken at. The QR panel also owes a reading of its own for the drawn surface,
    which no row in that list covers: the canvas inside the panel and inside the
    window at an address long enough to reach version 40, its quiet zone clean on
    all four sides, and its three corner squares present.
  - From: UI/UX Override - the three window URI panels
- [x] The clean bookmarklet's bare question mark comment describes something
  `URLSearchParams` never leaves, and the line it sits on reaches into the fragment
  - **Issue**: `JSFormatted/window_URI_CleanTrackingParams.js` lines 79 to 82 say
    "A query that held nothing but trackers leaves a bare question mark behind"
    and strip it with `text.replace(/\?(?=#|$)/, "")`. `URLSearchParams.delete()`
    sets the URL's query to null when its serialization is empty, so no question
    mark is ever left: `new URL("https://example.com/a?utm_source=x")` with
    `utm_source` deleted reads back `https://example.com/a`, and with a fragment
    `https://example.com/a#frag`. The comment states the opposite of what the
    platform does, so a later reader is told the line guards a case the code
    cannot reach. What the line does reach is the fragment, which the comment four
    lines above it says is "left exactly as it is": on
    `https://example.com/page?utm_source=x#/view?` the question mark the regular
    expression takes out is the fragment's own, and the shortened address is both
    copied and written to the address bar by `history.replaceState`.
  - **Goal**: either drop line 82 and its comment, since the platform already does
    what they describe, or anchor the match to the query alone - split on the
    first `#` and run the replace on the part before it - and rewrite the comment
    to say which address it is actually for. Not an error under this repository's
    good-enough bar: an ordinary address's fragment does not end in a question
    mark, and the three entries pass as they stand.
  - From: UI/UX Override - the three window URI panels
- [x] **Copy Hands Back**: `clear-then-copy-markdown`: Hide a page's clutter, then copy what is left as Markdown
  - **Issue**: Clearing a page and copying it as Markdown takes two
    bookmarklets, and the pair does not compose.
    `dom_Clutter_ClickToHide.js` hides a picked element by setting
    `display: none` on it through the CSSOM, and
    `dom_Clipboard_ConvertPageToMarkdown.js` converts a clone of
    `rootSelectorConvertPageToMarkdown` whole, so everything the first
    bookmarklet hid is still in the Markdown the second copies.
  - **Goal**: A new `JSFormatted/dom_Clutter_ClearThenCopyAsMarkdown.js` that
    picks and hides elements the way `dom_Clutter_ClickToHide.js` does, marks
    each element it hides with a `data-hidden-clutter="1"` attribute as it
    goes, and carries a `Ready to Copy` button in place of that bookmarklet's
    `Done`. Clicking `Ready to Copy` walks the page, skipping any element
    carrying `data-hidden-clutter` together with its children and keeping the
    rest, converts what remains to GitHub flavored Markdown the way
    `dom_Clipboard_ConvertPageToMarkdown.js` does, with the same
    integrity-pinned `turndown` and `turndown-plugin-gfm`, and writes the
    result to the clipboard.
  - **Done when**: `node test-bm.js dom_Clutter_ClearThenCopyAsMarkdown`
    passes with an entry that hides one element on a practice page, clicks
    `Ready to Copy`, and reads the clipboard for Markdown holding the kept
    text and none of the hidden element's.
  - From: New Bookmarklets - DOM
- [x] `window_PageOffset_ScrollToPercent.js` - prompt for a percentage and jump
  there; a companion to `window_PageOffset_CustomPageDown.js`
  - From: New Bookmarklets - Window
- [x] `window_Timer_FocusTimer.js` - a countdown overlay for timed work
  - A reload clears it, so it should say so when started rather than vanish
    unannounced.
  - From: New Bookmarklets - Window

</details>
