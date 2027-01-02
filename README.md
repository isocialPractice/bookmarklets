### Status:

  - **Maintenance**: Automated (*some bookmarklets may still not work*)
  - **New bookmarklets**: Active

<!-- ### Agent Safety:

  This section is hidden from the rendered page on purpose, and it is in force.
  AGENTS.md, which agents load on their own, states it in full.

  - **Never anything that could pass for malicious**: a bookmarklet here never reads or writes cookies, reads storage it did not write, sends anything from the page to another host, or loads code at run time. Where one needs a site's own API on another host, or a library pinned by its integrity hash, its test entry names that host and why.
  - **Its own notes and settings** live in the page's `localStorage` or `sessionStorage`, which the site's own scripts can read, so nothing private belongs there.
  - [test-bm.js](test-bm.js) checks every bookmarklet against this before it is published. -->

# Browser Bookmarklets ![repo icon](favicon.png)
<!-- Navigation -->
<details>

<summary>Document Navigation: </summary>

- [DOM Bookmarklets](#dom-bookmarklets)
  - [Clipboard - Convert Page To Markdown](#clipboard-convert-page-to-markdown) - ready to use
  - [Clipboard - Copy Code Blocks](#clipboard---copy-code-blocks) - ready to use
  - [Clipboard - Copy Table As CSV](#clipboard---copy-table-as-csv) - ready to use
  - [Clipboard - Copy Table As Markdown](#clipboard---copy-table-as-markdown) - ready to use
  - [Clipboard - Log Make Md Link List](#clipboard-make-md-link-list) - ready to use
  - [Clipboard - Quote Selection With Source](#clipboard---quote-selection-with-source) - ready to use
  - [Clutter - Clear Then Copy As Markdown](#clutter---clear-then-copy-as-markdown) - ready to use
  - [Clutter - Click To Hide](#clutter---click-to-hide) - ready to use
  - [Clutter - Reader View](#clutter---reader-view) - ready to use
  - [Clutter - Remove Sticky Elements](#clutter---remove-sticky-elements) - ready to use
  - [Create - Term Definition Flash Cards](#create---term-definition-flash-cards) - ready to use
  - [Edit - Toggle Design Mode](#edit---toggle-design-mode) - ready to use
  - [Form - Allow Paste](#form---allow-paste) - ready to use
  - [Form - Save Form Draft](#form---save-form-draft) - ready to use
  - [Inspect - Copy Element Selector](#inspect---copy-element-selector) - ready to use
  - [Note - Persistent Highlights](#note---persistent-highlights) - ready to use
  - [Note - Take Page Notes](#note-take-page-notes) - ready to use
  - [Parse - Dom Stop Page Parsing](#parse---dom-stop-page-parsing) - ready to use
  - [Parse - Dom Stop Page Parsed Height](#parse---dom-stop-page-parsed-height) - ready to use
  - [Parse - Pretty Print Json](#parse---pretty-print-json) - ready to use
  - [Search - Find And Replace Text](#search---find-and-replace-text) - ready to use
  - [Search - Search Page](#search---search-page) - ready to use
  - [Text - Word Count](#text---word-count) - ready to use
  - [Video - Dom Take Video Notes](#video---dom-take-video-notes) - ready to use
- [Navigation Bookmarklets](#navigation-bookmarklets)
  - [Sidebar - Fix And Scroll Side Menu](#sidebar---fix-and-scroll-side-menu) - ready to use
  - [Sidebar - Highlight Current Page](#sidebar---highlight-current-page) - ready to use
  - [Sidebar - Underline Anchor Linke](#sidebar---underline-anchor-link) - ready to use
- [Style Bookmarklets](#style-bookmarklets)
  - [Favicon - Change or Add Favicon](#favicon---change-or-add-favicon) - requires 1 change(s)
- [Site Specific Bookmarklets](#site-specific-bookmarklets)
  - [Amazon Hide Video Pause Icon](#amazon-hide-video-pause-icon) - ready to use
  - [ChatGPT - Bookmark a specific response](#chatgpt---bookmark-a-specific-response) - requires 1 change
  - [ChatGPT - Navigate Answers](#chatgpt--navigate-answers) - ready to use
  - [ChatGPT - Paste Ready Bookmark Response](#chatgpt---paste-ready-bookmark-response) - ready to use
  - [ChatGPT - Resize Prompt](#chatgpt---resize-prompt) - deprecated
  - [ChatGPT - Search Chat History](#chatgpt---search-chat-history) - ready to use
  - [GitHub - Alternate Row Color](#github---alternate-row-color) - ready to use
  - [GitHub - Commit Date Timestamp](#github---commit-date-timestamp) - ready to use
  - [GitHub - List Old Newest Commits](#github---list-old-newest-commits) - ready to use
  - [GitHub - Navigate Commits Sequentially](#github---navigate-commits-sequentially) - ready to use
  - [GitHub - Resize Repo Table Columns](#github---resize-repo-table-columns) - ready to use
  - [GitHub - Show File Size](#github---show-file-size) - ready to use
  - [Gmail - Expand Label Folder Mouse Move Email](#gmail---expand-label-folder-mouse-move-email) - tested by hand
  - [Gmail - Resize Side Bar](#gmail---resize-side-bar) - tested by hand
  - [Gmail - Style Sponsored Email](#gmail---style-sponsored-email) - tested by hand
  - [Google - Paste Ready Bookmark AI Response](#google---paste-ready-bookmark-ai-response) - ready to use
  - [Google Maps Custom Mearsure Distance](#google-maps---custom-mearsure-distance) - ready to use
  - [OctoPrint - Change Graph Image](#octoprint---change-graph-image) - deprecated
  - [Stackoverflow - Add Answer Anchor Links](#stackoverflow---add-answer-anchor-links) - ready to use
  - [Stackoverflow - Copy Answer Anchor Links](#stackoverflow---copy-answer-anchor-links) - ready to use
  - [w3Schools - Example Line Numbers](#w3schools---example-line-numbers) - ready to use
  - [w3Schools - hide Side Bar](#w3schools---hide-side-bar) - ready to use
  - [YouTube - Add Time Marks](#youtube---add-time-marks) - ready to use
  - [YouTube - Darken Bottom Controls](#youtube---darken-bottom-controls) - ready to use
  - [YouTube - Dynamic History Search](#youtube---dynamic-history-search) - ready to use
  - [YouTube - Hide Short History](#youtube---hide-short-history) - ready to use
  - [YouTube - Save Page Notes to Local Storage](#youtube---save-page-notes-to-local-storage) - ready to use
  - [YouTube - Saved Page Notes to Notebox](#youtube---saved-page-notes-to-notebox) - ready to use
  - [YouTube - Short Hover Title](#youtube---short-hover-title) - ready to use
  - [YouTube - Show Short Release Date](#youtube---show-short-release-date) - ready to use
  - [YouTube - Stack User Playlist Feed](#youtube---stack-user-playlist-feed) - ready to use
  - [YouTube - Sync Audio](#youtube---sync-audio) - ready to use
  - [YouTube - Take Notes and Add Removable Time Marks](#youtube---take-notes-and-add-removable-time-marks) - ready to use
  - [YouTube - Take Video Notes](#youtube---take-video-notes) - ready to use
  - [YouTube - Top Subscription Toggle Btn](#youtube---top-subscription-toggle-btn) - ready to use
  - [YouTube - Watch Random Video](#youtube---watch-random-video) - ready to use
- [Window Bookmarklets](#window-bookmarklets)
  - [Page Offset - Custom Page Down](#page-offset---custom-page-down) - ready to use
  - [PageOffset - Scroll To Percent](#pageoffset---scroll-to-percent) - ready to use
  - [Style - Bold Selected Text](#style---bold-selected-text) - ready to use
  - [Style - Clear Selected Text Style](#style---clear-selected-text-style) - ready to use
  - [Style - Strikethrough Selected Text](#style---strikethrough-selected-text) - ready to use
  - [Style- Highlight Selected Text](#style--highlight-selected-text) - ready to use
  - [Style - Italic Selected Text](#style---italic-selected-text) - ready to use
  - [Style - Underline Selected Text](#style---underline-selected-text) - ready to use
  - [Timer - Focus Timer](#timer---focus-timer) - ready to use
  - [URI - Anchor Higlighted Text](#uri---anchor-higlighted-text) - ready to use
  - [URI - Clean Tracking Params](#uri---clean-tracking-params) - ready to use
  - [URI - Copy Markdown Link](#uri---copy-markdown-link) - ready to use
  - [URI - Show QR Code](#uri---show-qr-code) - ready to use
- [Media Bookmarklets](#media-bookmarklets)
  - [Audio - List Media Sources](#audio---list-media-sources) - ready to use
  - [Audio - Simple Profanity Filter](#audio---simple-profanity-filter) - ready to use
  - [Capture - Element Bounds](#capture---element-bounds) - ready to use
  - [Capture - Recording Frame](#capture---recording-frame) - ready to use
  - [Image - Copy Image List](#image---copy-image-list) - ready to use
  - [Image - Image Gallery](#image---image-gallery) - ready to use
  - [Svg - Export Svgs](#svg---export-svgs) - ready to use
  - [Video - Force Picture In Picture](#video---force-picture-in-picture) - ready to use
  - [Video - Frame Step](#video---frame-step) - ready to use
  - [Video - Grab Frame](#video---grab-frame) - ready to use
  - [Video - Loop Section](#video---loop-section) - ready to use
  - [Video - Playback Speed](#video---playback-speed) - ready to use
- [Accessibility Bookmarklets](#accessibility-bookmarklets)
</details>

<!-- Ready to Use Demo -->
<div>
<details>
<summary>Video Demonstration for Ready to Use Bookmarklets</summary>

![ready to use demo](support/Demo-ReadyToUse.gif)
</details>
</div>
<!-- Description -->
<div>

`Ctrl + click` to see example of some [bookmarklets](https://isocialpractice.github.io/bookmarklets/),
where the gallery also lists the practice pages to try the bookmarklets that work on any page on.

This is a running list of browser bookmarklets. Each bookmarklet lives
in the folder JSFormatted as readable JavaScript, and each entry below
links to its raw file.

- `Ctrl + click` for more info on [Browser Bookmarklets](https://en.wikipedia.org/wiki/Bookmarklet)
- `Ctrl + click` for more info on [Making Bookmarklets](https://gist.github.com/caseywatts/c0cec1f89ccdb8b469b1)

In short a bookmarklet is saved as a browser bookmark, but in
lieu of URL is JavaScript. When on a page select the bookmark
(<em>best to have bookmarklets on bookmark bar</em>) where the
bookmarklet was saved. This will then change the current page in
the browser according to the bookmarklet's JavaScript.

<strong>To use one:</strong> open its raw file link, press `Ctrl + A` then
`Ctrl + C`, make a new bookmark, and paste in lieu of URL. Line breaks are
fine; there is no need to condense the code.

<strong>Or drag one:</strong> the
[install page](https://isocialpractice.github.io/bookmarklets/install.html)
lists every bookmarklet here with a link to drag straight onto the bookmarks
bar, its status, and links back to its entry, gist and short. It is a page on
the site rather than a section here because GitHub strips a `javascript:`
address out of rendered markdown, so a README can only ever tell a reader to
copy the file.

<strong>NOTE</strong> - if modifying, use only block comments
(<code>/* */</code>, never <code>//</code>) and end statements with
semicolons, so the code still works once the browser removes the line
breaks. Below is a blank canvas bookmarklet ready to copy/paste:

```js
javascript:(function(){
/*
 INSTRUCTIONS:
  Copy paste
  Add JavaScript
  Make new bookmark in browser
  Name then paste the JavaScript in lieu of URL
*/ })();
```

<strong>Testing:</strong> [test-bm.js](test-bm.js) runs each bookmarklet in a
real browser, the way clicking the bookmark would, checks it against its
entry in `test-bm.json`, and refuses anything that could pass for malicious.
[docs/testing.md](docs/testing.md) covers installing, running, configuring
and scheduling the tests.

<strong>Extensions:</strong> some of these do more as a browser extension, and
most do not.
[docs/extensions.md](docs/extensions.md) surveys every bookmarklet here, alone
or as a set, for what a port would gain, what it would ask the reader to grant,
and whether a userscript is the lighter route.

</div>
<hr><br>
<!-- START BOOKMARKLETS -->

# DOM Bookmarklets:

<div>
The below bookmarklets are for pages with parsed DOM content,
or when editing the structure and/or adjusting HTML DOM.

Clipboard - Copy Code Blocks:
----
<dl><dd><dl><dd>

Add a copy button to every code block on the page that lacks one, and copy a block with one click. T leaves the blank lines a page puts at a block's edges in, and a block the page already gave a copy button is left alone <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_CopyCodeBlocks.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_CopyCodeBlocks.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Clipboard_CopyCodeBlocks.js](https://gist.github.com/jhauga/5e72a9a3814748c3d206f483a163f0d9)

</dd></dl></dd></dl>

Clipboard - Copy Table As CSV:
----
<dl><dd><dl><dd>

Click any table on the page to copy it to the clipboard as CSV, ready to save as a .csv file. Press T for tabs instead, so the table pastes straight into a spreadsheet. A cell that spans columns or rows repeats its value in every place it covers, so no column comes out blank. Run it again or press Escape to stop <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_CopyTableAsCsv.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_CopyTableAsCsv.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Clipboard_CopyTableAsCsv.js](https://gist.github.com/jhauga/f94fc611821a3450d5da46bbf40e3f08)

</dd></dl></dd></dl>

Clipboard - Copy Table As Markdown:
----
<dl><dd><dl><dd>

Click any table on the page to copy it to the clipboard as a GitHub-flavored Markdown pipe table, with the table's caption above it as a bold line. Press C to leave the caption out. A two-row heading reads as one, so a column heading keeps the words above it; a cell that spans columns or rows repeats its value in every place it covers, because a pipe table has no spanned cells either; and a cell whose whole content is one link keeps the link. Run it again or press Escape to stop <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_CopyTableAsMarkdown.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_CopyTableAsMarkdown.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clipboard - Copy Table As Markdown](https://www.youtube.com/shorts/Da2TygrvIX0)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clipboard - Copy Table As Markdown](https://www.youtube.com/watch?v=<id>) -->

Gist page for [dom_Clipboard_CopyTableAsMarkdown.js](https://gist.github.com/jhauga/6ce79db094618fad03b0e37e9476d9c7)

</dd></dl></dd></dl>

Clipboard - Quote Selection With Source:
----
<dl><dd><dl><dd>

Copy the selection as a Markdown blockquote with a link back to the exact words on the page. The link carries a text fragment, so it opens the page scrolled to the quote and highlights it; F makes it the page's plain address instead <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_QuoteSelectionWithSource.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_QuoteSelectionWithSource.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Clipboard_QuoteSelectionWithSource.js](https://gist.github.com/jhauga/cef78a0c475f9b6aa3c761e892089a9a)

</dd></dl></dd></dl>

Clipboard Convert Page To Markdown:
----
<dl><dd><dl><dd>

Convert a web page to Markdown. If the page is not very simple, post edits will probably be need; but this bookmarklet is good enough to get started <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_ConvertPageToMarkdown.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_ConvertPageToMarkdown.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [dom_Clipboard_ConvertPageToMarkdown.js](https://gist.github.com/jhauga/46e9f1ad5626d49de81754f0307452e9)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clipboard - Convert Page To Markdown](https://www.youtube.com/shorts/SLLxMlqMtqs)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clipboard - Convert Page To Markdown](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Clipboard Make Md Link List:
----
<dl><dd><dl><dd>

Getting documentation links as a markdown list, with sections applied <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clipboard_MakeMdLinkList.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clipboard_MakeMdLinkList.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.


Gist page for [dom_Clipboard_MakeMdLinkList.js](https://gist.github.com/jhauga/7d0f3aa4e78e29a8309dbfea7cfb366a)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clipboard - Make Md Link List](https://www.youtube.com/shorts/Q8UDjtRfPM4)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clipboard - Make Md Link List](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Clutter - Clear Then Copy As Markdown:
----
<dl><dd><dl><dd>

Hide a page's clutter by clicking it, then copy what is left as Markdown. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clutter_ClearThenCopyAsMarkdown.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clutter_ClearThenCopyAsMarkdown.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [dom_Clutter_ClearThenCopyAsMarkdown.js](https://gist.github.com/jhauga/156ea6ba31fcf41b9e2192363512e293)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clutter - Clear Then Copy As Markdown](https://www.youtube.com/shorts/wjGgZrUJsCI)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clutter - Clear Then Copy As Markdown](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Clutter - Click To Hide:
----
<dl><dd><dl><dd>

Hiding pop-ups, banners, ads, and other clutter on any page by clicking them, with undo. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clutter_ClickToHide.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clutter_ClickToHide.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [dom_Clutter_ClickToHide.js](https://gist.github.com/jhauga/95d74982e82a5a825bc3ccd65542a835)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clutter - Click To Hide](https://www.youtube.com/shorts/URkr5uCCCig)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clutter - Click To Hide](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Clutter - Reader View:
----
<dl><dd><dl><dd>

Keep only the page's own article and read it in a readable column, the article found by which block holds the most text that is not link labels rather than by what a site calls its parts, so a page with no class names worth trusting still reads. The navigation, the header and the footer go out of the way, Wider gives the column more room, Undo puts the page back exactly as it was, and Esc puts the panel away and leaves the column to read <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clutter_ReaderView.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clutter_ReaderView.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Clutter_ReaderView.js](https://gist.github.com/jhauga/3006c2b57ab7fc4441f3602b55b0202f)

</dd></dl></dd></dl>

Clutter - Remove Sticky Elements:
----
<dl><dd><dl><dd>

Un-fix every bar a page pins to an edge - the header, the section row, the footer, the cookie notice, the chat bubble - so each one is part of the page again and scrolls away with it, and give back the scrolling a pop-up locked. A sticky table heading is left alone, because that one is a feature. Undo puts every bar back, Again sweeps whatever the page has pinned since, and Esc puts the panel away and leaves the page readable <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Clutter_RemoveStickyElements.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Clutter_RemoveStickyElements.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Clutter - Remove Sticky Elements](https://www.youtube.com/shorts/TJWHSaJ7GkU)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Clutter - Remove Sticky Elements](https://www.youtube.com/watch?v=<id>) -->

Gist page for [dom_Clutter_RemoveStickyElements.js](https://gist.github.com/jhauga/32694ce23a90b8028b0eaae41b0c34ca)

</dd></dl></dd></dl>

Create - Term Definition Flash Cards:
----
<dl><dd><dl><dd>

Pick term and definition pairs off a page and copy out a second bookmarklet that studies them as flash cards. Point at a glossary list whose items open with a bold term, a card holding one heading over its text, or a two column table, whose whole body is taken in a single pick, and click to take it. The panel counts what has been taken, drops the last pick, and says which side of a pick holds the term, so a table whose terms sit in the right column is read the right way round and still joins a deck picked from the other shapes. Done puts the deck on the clipboard as a bookmarklet of its own, carrying the pairs as a data literal and building the study view with createElement and textContent, and opens that deck on the page, so what was copied is on screen the moment it is copied <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Create_TermDefinitionFlashCards.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Create_TermDefinitionFlashCards.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Create_TermDefinitionFlashCards.js](https://gist.github.com/jhauga/4c03eaf71e19048517242a86020aad36)

</dd></dl></dd></dl>

Edit - Toggle Design Mode:
----
<dl><dd><dl><dd>

Switch the whole page to editable with one click, so any text can be corrected, shortened or rewritten in place, and a corner badge counts the edits and says where the last one landed. Esc, or a second run, gives the page back, and the text you typed stays <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Edit_ToggleDesignMode.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Edit_ToggleDesignMode.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Edit - Toggle Design Mode](https://www.youtube.com/shorts/rw6T9m7foWc)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Edit - Toggle Design Mode](https://www.youtube.com/watch?v=<id>) -->

Gist page for [dom_Edit_ToggleDesignMode.js](https://gist.github.com/jhauga/20bdb8f52c8ffd1a698ede3f6c2377fe)

</dd></dl></dd></dl>

Form - Allow Paste:
----
<dl><dd><dl><dd>

Give back paste, copy, cut, drag and the context menu on a page that blocks them. Each event is heard on the window before the page's own handlers and stopped there, so the browser's own default goes ahead, and the inline handlers the page wrote are cleared while the bookmarklet is on. Text the page refuses to let you select is freed as well, since there is nothing to copy without it. Esc, or a second run, gives the page back every handler, attribute and style it had <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Form_AllowPaste.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Form_AllowPaste.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Form_AllowPaste.js](https://gist.github.com/jhauga/6c785711a1a1453977c1d0bdb5afaea4)

</dd></dl></dd></dl>

Form - Save Form Draft:
----
<dl><dd><dl><dd>

Save every field on the page into this page's own storage, and put the answers back the next time you click it, so a long form survives a crash or an expired session. Password, hidden, payment and one-time-code fields are counted and named rather than saved, since the site's own scripts can read what a draft holds. S saves, R restores, X forgets the draft and Esc is done, and the panel's own buttons do the same while the keyboard is in a field <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Form_SaveFormDraft.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Form_SaveFormDraft.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Form_SaveFormDraft.js](https://gist.github.com/jhauga/57f7efa6aa5f561e8e878d652558d2d3)

</dd></dl></dd></dl>

Inspect - Copy Element Selector:
----
<dl><dd><dl><dd>

Click any element on the page to copy a CSS selector that matches only it, which is how a test's selectors get written without reading the markup by hand. The shortest one leans on the ids, classes and attributes the markup means, passes over a class a build step generated, and says where a step sits only where nothing else tells the element from its neighbours. Press P for the whole way down from the body instead, which is longer and leans on nothing a site can rename. The panel says what a click would copy and how many elements it matches. Run it again or press Escape to stop <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Inspect_CopyElementSelector.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Inspect_CopyElementSelector.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Inspect - Copy Element Selector](https://www.youtube.com/shorts/KK78tFTfryw)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Inspect - Copy Element Selector](https://www.youtube.com/watch?v=<id>) -->

Gist page for [dom_Inspect_CopyElementSelector.js](https://gist.github.com/jhauga/15984b51bdd74a699611f7c52d8e3277)

</dd></dl></dd></dl>

Note - Persistent Highlights:
----
<dl><dd><dl><dd>

Highlight any text on a page and keep it. Each highlight is saved for that page in the page's own storage and laid back on it the next time the bookmarklet runs there, found again by its own words and by how many times those words start earlier in the page. H highlights the selection, a click takes one highlight off, X forgets the page, and Esc puts the page back with the highlights kept for the next visit <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Note_PersistentHighlights.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Note_PersistentHighlights.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Note_PersistentHighlights.js](https://gist.github.com/jhauga/4c8c3213675865037f9b6f5992c288a2)

</dd></dl></dd></dl>

Note Take Page Notes:
----
<dl><dd><dl><dd>

When learning something new, and want to take notes on it. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Note_TakePageNotes.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Note_TakePageNotes.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [dom_Note_TakePageNotes.js](https://gist.github.com/jhauga/52661cda4f5340a8023ffee94ece792b)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Note - Take Page Notes](https://www.youtube.com/shorts/DhY7vYrhl5g)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - <bookmarklet-sub-category> - <(from.title):bookmarklet-descriptive-name>](<youtube-url) -->

</dd></dl></dd></dl>

Parse - Dom Stop Page Parsing:
----
<dl><dd><dl><dd>

Page usese lazy loading and prevnet parsed content as scrolling down, making it hard to ready last few posts or footer from being viewed <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Parse_DomStopPageParsing.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Parse_DomStopPageParsing.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Loosely Teste on [taxnotes.com](https://www.taxnotes.com/). <br>
Page tested - **[Featured News](https://www.taxnotes.com/featured-news)**.

Gist page for [dom_Parse_DomStopPageParsing.js](https://gist.github.com/jhauga/bd8d1598d8731d242e0f18100b27edd9)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Parse - Dom Stop Page Parsing](https://www.youtube.com/shorts/qNUUbQG6T70)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Parse - Dom Stop Page Parsing](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Parse - Dom Stop Page Parsed Height:
----
<dl><dd><dl><dd>

Page loads parsed content as scrolling down, making it hard to ready last few posts and preventing footer from being viewed <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Parse_DomStopPageParsedHeight.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Parse_DomStopPageParsedHeight.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Loosely Teste on [taxnotes.com](https://www.taxnotes.com/). <br>
Page tested - **[Featured News](https://www.taxnotes.com/featured-news)**.

Gist page for [dom_Parse_DomStopPageParsedHeight.js](https://gist.github.com/jhauga/e150dbfc1471cfd4d62367ea3084aa19)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Parse - Dom Stop Page Parsed Height](https://www.youtube.com/shorts/mnltOxKnvtE)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Parse - Dom Stop Page Parsed Height](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Parse - Pretty Print Json:
----
<dl><dd><dl><dd>

Turn a page served as raw JSON into a collapsible, searchable tree, with every key and value drawn as text rather than markup <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Parse_PrettyPrintJson.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Parse_PrettyPrintJson.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Parse_PrettyPrintJson.js](https://gist.github.com/jhauga/d883e9dbeed149a8a05eb670f47be5c5)

</dd></dl></dd></dl>

Search - Find And Replace Text:
----
<dl><dd><dl><dd>

Find and replace the page's own words in its text nodes only, with a regular-expression option and an undo, for a mock-up or a screenshot <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Search_FindAndReplaceText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Search_FindAndReplaceText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Search_FindAndReplaceText.js](https://gist.github.com/jhauga/4c9ca92562aeb9feb55f2fc6f55bf324)

</dd></dl></dd></dl>

Search - Search Page:
----
<dl><dd><dl><dd>

Search long documentation pages by headings (*default*), showing following elements that are not headings.
If no default elements are found, select the are to be searched manually (*a prompt will appear*).
Click and drag to adjust top position (*range of 40px to 150px*).<br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Search_SearchPage.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Search_SearchPage.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [dom_Search_SearchPage.js](https://gist.github.com/jhauga/7e3af6f91cc931f492d0615367612627)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Text - Word Count:
----
<dl><dd><dl><dd>

Count the words, characters and reading time of whatever is selected, and of the page's own main content when nothing is selected. The main content is found the way a reader view finds it, by which block of the page holds the most text that is not the labels of its links, so no knowledge of what the site calls its parts is needed. Selecting updates the figures as you go, and letting go of a selection counts the main content again. Copy puts the three figures on the clipboard as one line, and nothing of the page's own text leaves the page. Esc, or a second run, puts the panel away, and the page is left exactly as it was, since nothing on it is changed to count it <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Text_WordCount.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Text_WordCount.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [dom_Text_WordCount.js](https://gist.github.com/jhauga/483af60a3060827f8b544b1f1e618877)

</dd></dl></dd></dl>

Video - Dom Take Video Notes:
----
<dl><dd><dl><dd>

Take notes on a html page with video tag or iframe playing video or videos. <br><br>
<strong>NOTE</strong> - best to use `Shift` key to activate note box.

### <ins>Keyboard Shortcuts</ins>

<strong>Play/pause</strong> - `Ctrl, Shift` (*one at a time*). <br>
<strong>Copy Notes to Clipboard</strong> - ` Alt + a ` .<br>
<strong>Scroll to Video</strong> - `f, v` or `s, v` (*one at a time*). <br>

<strong>USE - ready to use</strong>

Copy/paste: open [dom_Video_DomTakeVideoNotes.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/dom_Video_DomTakeVideoNotes.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Page tested - **[Chrome for Developers](https://developer.chrome.com/docs/devtools/overrides)**.

Gist page for [dom_Video_DomTakeVideoNotes.js](https://gist.github.com/jhauga/5a246efafe3dd894c93d6725978651a1)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

</div>
<hr><br>

# Navigation Bookmarklets:

<div>
The below bookmarklets are for pages with a side nav with many links.
Copy and paste (<em>making any needed adjustments</em>) to use.

Sidebar - Fix And Scroll Side Menu:
----
<dl><dd><dl><dd>

Fix side navigation and aside to position of page, and make it scrollable. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [nav_Sidebar_FixAndScrollSideMenu.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/nav_Sidebar_FixAndScrollSideMenu.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [nav_Sidebar_FixAndScrollSideMenu.js](https://gist.github.com/jhauga/68d76f72d3adfebfb99cc34b459e2cc6)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Sidebar - Highlight Current Page:
----
<dl><dd><dl><dd>

If a page has side navigation that doesn't hightlight the current page
then use this bookmarklet: <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [nav_Sidebar_HighlightCurrentPage.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/nav_Sidebar_HighlightCurrentPage.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [nav_Sidebar_HighlightCurrentPage.js](https://gist.github.com/jhauga/716cd39dc31ac9f607993f709cc48f60)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Sidebar - Underline Anchor Link:
----
<dl><dd><dl><dd>

If a page has a side navigation with many anchor links, which do not underline
when clicked use this bookmarklet: <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [nav_Sidebar_UnderlineAnchorLink.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/nav_Sidebar_UnderlineAnchorLink.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [nav_Sidebar_UnderlineAnchorLink.js](https://gist.github.com/jhauga/34b965a0e2a49fdf075fdf44d15306d0)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>
</div>
<hr><br>

# Style Bookmarklets

<div>
The below bookmarklets are to change style elements (<em>images, background, text, etc.</em>) of a web page.
Copy and paste (<em>making any needed adjustments</em>) to use.

Favicon - Change or Add Favicon:
----
<dl><dd><dl><dd>

Change or add a website favicon. For fun or to help identify sites by tab or bookmark icons; e.g. add an icon to appear in bookmarks when bookmarking a site without a favicon. Works with:

1. Remote URL - website or application
2. Local URL - locally hosted website or application

<strong>USE - requires 1 change</strong>

Copy/paste: open [style_Favicon_ChangeOrAddFavicon.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/style_Favicon_ChangeOrAddFavicon.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<strong>Required \(x1\)</strong>
 1. Change value of `faviconImageURL` variable to image's url.

Gist page for [style_Favicon_ChangeOrAddFavicon.js](https://gist.github.com/jhauga/82ddb109ee790c2a3670457a8cbbff73)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>
</div>
<hr><br>

# Site Specific Bookmarklets:

<div>
The below bookmarklets will only work when used on the website specified.

Amazon Hide Video Pause Icon:
----
<dl><dd><dl><dd>

Hide Amazon product video pause icon when video is instructional, and you want to take screenshots; but pause icon obscures image <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Amazon_HideVideoPauseIcon.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Amazon_HideVideoPauseIcon.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Amazon_HideVideoPauseIcon.js](https://gist.github.com/jhauga/298d732bea258a5948c984535895511d)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

ChatGPT - Bookmark a specific response
----
<dl><dd><dl><dd>

Bookmark ChatGPT response as basic text or HTML. Change variable textOut to 1 for text and 0 for HTML.
If any error, escape quotes and special characters in text and repaste. <br><br>

<strong>USE - requires 1 change </strong>

Copy/paste: open [siteSpecific_ChatGPT_BookmarkResponse.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_ChatGPT_BookmarkResponse.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<strong>Required \(x1\)</strong>
 1. Paste response from clipboard in lieu of "PASTE_RESPONSE".

<strong>Optional \(x2\)</strong>
 1. Change "DEFAULT_TITLE"
 2. Change ``textOut`` variable \(<em>i.e. HTML not parsing right</em>\).

<strong>NOTE</strong> - two spaces in pasted text will add line break.<br>

Gist page for [siteSpecific_ChatGPT_BookmarkResponse.js](https://gist.github.com/jhauga/328eccd84d072664c68bf2079fd11bab)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

ChatGPT- Navigate Answers:
----
<dl><dd><dl><dd>

Navigate through long chatGPT conversations one answer at a time. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_ChatGPT_NavigateAnswers.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_ChatGPT_NavigateAnswers.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_ChatGPT_NavigateAnswers.js](https://gist.github.com/jhauga/ada256a97a9725a7ba117de31909b4cd)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

ChatGPT - Paste Ready Bookmark Response:
----
<dl><dd><dl><dd>

Copy a ready bookmarklet to the clipboard. Once run, a Bookmarklet button sits at the end of the row of buttons under each answer; a click on it, or on the answer's own copy button, copies that answer ready to paste as a new bookmarklet. Works with:

1. ChatGPT - Resize Prompt

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_ChatGPT_PasteReadyBookmarkResponse.js](https://gist.github.com/jhauga/d8c3b593e6a7d38d2338b8092e86e3e2).

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - ChatGPT - Paste Ready Bookmark Response](https://www.youtube.com/shorts/iXENQRIalRo)
- `Ctrl + click` link to view demo on YouTube [Demo - ChatGPT - Paste Ready Bookmark Response](https://youtu.be/0aGQyrg7vo0)

</dd></dl></dd></dl>

ChatGPT - Resize Prompt
----
<dl><dd><dl><dd>

Resize the ChatGPT text prompt. Works with:

1. ChatGPT - Paste Ready Bookmark Response

<strong>DEPRECATED</strong> - the site now has an expand control for the prompt box itself. Kept as it is, and no longer tested or updated.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_ChatGPT_ResizePrompt.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_ChatGPT_ResizePrompt.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_ChatGPT_ResizePrompt.js](https://gist.github.com/jhauga/edf8e8a842ebe8b00e1a5ff3ec24892c)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

ChatGPT - Search Chat History:
----
<dl><dd><dl><dd>

Search titles of chat history when chat history gets long. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_ChatGPT_SearchChatHistory.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_ChatGPT_SearchChatHistory.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_ChatGPT_SearchChatHistory.js](https://gist.github.com/jhauga/90ccd5e537c2bd08e5a9427c82d437ae)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - Alternate Row Color:
----
<dl><dd><dl><dd>

Alternate the row colors of repo directory. Activate in repo root and file viewing. Works with:

1. GitHub - Commit Date Timestamp
2. GitHub - Resize Repo Table Columns
3. GitHub - Show File Size

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_AlternateRowColor.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_AlternateRowColor.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GitHub_AlternateRowColor.js](https://gist.github.com/jhauga/bb175713e395ac4135f21e7de11245a3)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - Commit Date Timestamp:
----
<dl><dd><dl><dd>

Show the last commit using the time stamp and not a relative date calculation. Works with: <br><br>

1. GitHub - Alternate Row Color
2. GitHub - Resize Repo Table Columns
3. GitHub - Show File Size

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_CommitDateTimestamp.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_CommitDateTimestamp.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!--
<strong>Video Demonstration for Use:</strong>

`Ctrl + click` link to view demo on YouTube [TEXT_NAME_MATCHING_FILE](YOU_TUBE_LINK)
-->

Gist page for [siteSpecific_GitHub_CommitDateTimestamp.js](https://gist.github.com/jhauga/042103e01e2c89e400a9b416b480801c)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - List Old Newest Commits:
----
<dl><dd><dl><dd>

Navigate commit history to instantly get to the newest or oldest list of commits for the repo <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_ListOldNewestCommits.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_ListOldNewestCommits.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GitHub_ListOldNewestCommits.js](https://gist.github.com/jhauga/ef2c574d2e678f58b6792c2c859e2e6b)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - Navigate Commits Sequentially:
----
<dl><dd><dl><dd>

Stepping through commits one at a time, with Previous and Next buttons added beside Browse files on a commit page. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_NavigateCommitsSequentially.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_NavigateCommitsSequentially.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GitHub_NavigateCommitsSequentially.js](https://gist.github.com/jhauga/c65f32a69fa07ae47d8b8700444a09ce)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - Resize Repo Table Columns:
----
<dl><dd><dl><dd>

Resize repository directory table columns.Works with: <br><br>

1. GitHub - Alternate Row Color
2. GitHub - Commit Date Timestamp
3. GitHub - Show File Size

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_ResizeRepoTableColumns.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_ResizeRepoTableColumns.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GitHub_ResizeRepoTableColumns.js](https://gist.github.com/jhauga/367eddf6a916c505051cfc4a7df8dfef)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

GitHub - Show File Size:
----
<dl><dd><dl><dd>

When viewing files in repo add a column showing file size. Activate in repo root and file viewing. Sizes come from GitHub's own API, which allows a reader who is not signed in sixty requests an hour; past that the column heading reads `Size (rate limited)` where the listing has one, and the sizes arrive on their own if the hour turns over within the few minutes it keeps asking - after that, the next directory opened is what asks again. A listing GitHub is part way through replacing has its rows and not its heading row, and the column waits for that row rather than appearing without one; it goes in by itself as soon as the row is there, and nothing is asked of the API for it. Works with:

1. GitHub - Alternate Row Color
2. GitHub - Commit Date Timestamp
3. GitHub - Resize Repo Table Columns

Loosely based on [stackoverflow answer](https://stackoverflow.com/questions/38675428/list-file-sizes-in-github#answer-75526865)

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GitHub_ShowFileSize.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GitHub_ShowFileSize.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GitHub_ShowFileSize.js](https://gist.github.com/jhauga/247e43f74af2f196309d5746710899ae)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - GitHub - Show File Size](https://www.youtube.com/shorts/cTCOnRGBT-0)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - GitHub - Show File Size](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

Gmail - Expand Label Folder Mouse Move Email: 
----
<dl><dd><dl><dd>

Often Move Gmail emails to nested label folders, but forget to expand label before moving. <br><br>

<strong>TESTED BY HAND</strong> - it works on a signed-in mailbox, so a person tests and updates it.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Gmail_ExpandLabelFolderMouseMoveEmail.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Gmail_ExpandLabelFolderMouseMoveEmail.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Gmail_ExpandLabelFolderMouseMoveEmail.js](https://gist.github.com/jhauga/80970130b90bf6e32438a77aed8cc1ec)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Gmail - Resize Side Bar:
----
<dl><dd><dl><dd>

Resize the Gmail sidebar when labels have long and similar names <br><br>

<strong>TESTED BY HAND</strong> - it works on a signed-in mailbox, so a person tests and updates it.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Gmail_ResizeSideBar.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Gmail_ResizeSideBar.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Gmail_ResizeSideBar.js](https://gist.github.com/jhauga/6ed0d7b27e2214fb3444a0757129d9c6)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Gmail - Style Sponsored Email:
----
<dl><dd><dl><dd>

Use this bookmarklet to get contrast between regular emails and sponsored emails in gmail <br><br>

<strong>TESTED BY HAND</strong> - it works on a signed-in mailbox, so a person tests and updates it.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Gmail_StyleSponsoredEmail.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Gmail_StyleSponsoredEmail.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Gmail_StyleSponsoredEmail.js](https://gist.github.com/jhauga/98f86d2bab59a2a9618644cf598077ce)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Google - Paste Ready Bookmark AI Response:
----
<dl><dd><dl><dd>

Bookmark the contents of a Generative AI response from Google search. Run bookmarklet, and then paste contents into new bookmark. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Google_PasteReadyBookmarkAIResponse.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Google_PasteReadyBookmarkAIResponse.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Google_PasteReadyBookmarkAIResponse.js](https://gist.github.com/jhauga/0910c78eef852fc381464db7cfae49ab)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Google Maps - Custom Mearsure Distance:
----
<dl><dd><dl><dd>

Draw multiple measurements using scale of Google Maps.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_GoogleMaps_CustomMearsureDistance.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_GoogleMaps_CustomMearsureDistance.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_GoogleMaps_CustomMearsureDistance.js](https://gist.github.com/jhauga/c16243b10c2cd74e4dd7a2259109f575)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Google Maps - Custom Mearsure Distance](https://www.youtube.com/shorts/snJ8bXCJS6w)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Google Maps - Custom Mearsure Distance](https://www.youtube.com/watch?v=<id>) -->

</dd></dl></dd></dl>

OctoPrint - Change Graph Image:
----
<dl><dd><dl><dd>

Change or remove the main image displayed in the graph when using [OctoPrint](https://github.com/OctoPrint/OctoPrint). If uses as is then image is removed.

<strong>IMPORTANT NOTE</strong> - this has been tested via Unix like OS (Raspberry Pi), and on
OctoPrint 1.11.5 via OctoPi OS on 11.16.2026. Used as is, the graph's image was removed. With the
optional change, the graph's style pointed to the image's address in the "img" folder; that checked
the address the bookmarklet writes, not an image on the OctoPi host. No printer needs to be connected.

To reach the page, open it with [to-explorer](https://github.com/jhauga/to-explorer): `to-explorer --chrome [0-9]+ http://octopi.local/?#temp`, where `[0-9]+` is the browser profile's number.

<strong>DEPRECATED</strong> - use the <a href="https://github.com/jneilliii/OctoPrint-CustomBackground">OctoPrint-CustomBackground</a> plugin instead. Kept as it is, and no longer tested or updated.

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_OctoPrint_ChangeGraphImage.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_OctoPrint_ChangeGraphImage.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<strong>USE - optional 1 change(s)</strong>

<strong>Optional \(x1\)</strong>

<strong>NOTE</strong> - this assumes you have access to the OS OctoPrint is installed on via ssh or a GUI.

 1. Change the ``img`` variable to the image name put in "img" folder \(<em>see text/video below for details</em>\).
    - Starting at the user's folder navigate to ".octoprint/generated/webassets".
    - Make a new directory called "img".
    - Store images to use for background here.

Gist page for [siteSpecific_OctoPrint_ChangeGraphImage.js](https://gist.github.com/jhauga/f853e5427458c9e065695e32e4a8ed4f)

<b>Video Demonstration for Use:</b>

<!-- - `Ctrl + click` link to view short on YouTube [Short - OctoPrint - Change Graph Image](https://www.youtube.com/shorts/<id>) -->
- `Ctrl + click` link to view demo on YouTube [Demo - OctoPrint - Change Graph Image](https://youtu.be/Fb8SSQmgs4Y)

</dd></dl></dd></dl>

Stackoverflow - Add Answer Anchor Links:
----
<dl><dd><dl><dd>

Add a button to extract an answers id and add to address bar as if clicking an anchor link. Adds button to bottom of voting area for all answers. Use to easily bookmark a StackOverflow answer. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Stackoverflow_AddAnswerAnchorLinks.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Stackoverflow_AddAnswerAnchorLinks.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Stackoverflow_AddAnswerAnchorLinks.js](https://gist.github.com/jhauga/4cb77c8ca7966c63e23f6f13db316ea1)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Stackoverflow - Copy Answer Anchor Links:
----
<dl><dd><dl><dd>

Add a button to extract an answers id, adding it to address bar as anchor link, and copy full url to the clipboard. dds button to bottom of voting area for all answers. Use to easily bookmark and reference a StackOverflow answer.  <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_Stackoverflow_CopyAnswerAnchorLinks.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_Stackoverflow_CopyAnswerAnchorLinks.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_Stackoverflow_CopyAnswerAnchorLinks.js](https://gist.github.com/jhauga/80fa99670b2d27c373e11e485ba451bd)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

w3Schools - Example Line Numbers:
----
<dl><dd><dl><dd>

Show the line numbers for code examples on w3schools.com. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_W3Schools_ExampleLineNumbers.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_W3Schools_ExampleLineNumbers.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_W3Schools_ExampleLineNumbers.js](https://gist.github.com/jhauga/65647ae028eac8156902c88e1d7db776)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

w3Schools - Hide Side Bar:
----
<dl><dd><dl><dd>

When reading a w3shcools.com tutorial, and sidebar is distracting. Works with:

1. DOM - Take Page Notes

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_W3Schools_HideSideBar.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_W3Schools_HideSideBar.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_W3Schools_HideSideBar.js](https://gist.github.com/jhauga/2a610c4b8b6a1e5116d69b87099376f4)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Add Time Marks
----
<dl><dd><dl><dd>

Add time marks to current video, creating links with value of marked time. When click video will open in new tab at tim indicated in link. Works with:

1. YouTube - Take Video Notes

### <ins>Keyboard Shortcuts</ins>

<strong>Add Time Mark</strong> - ` Ctrl + m `.<br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_AddTimeMarks.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_AddTimeMarks.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_AddTimeMarks.js](https://gist.github.com/jhauga/98fa9a1b56811c1d65751de76fce2f02)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Darken Bottom Controls:
----
<dl><dd><dl><dd>

Darken the bottom controls of a YouTube video when the video has a constant light background. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_DarkenBottomControls.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_DarkenBottomControls.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_DarkenBottomControls.js](https://gist.github.com/jhauga/b0405d62454e073d9512cbb20d1399ef)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Dynamic History Search:
----
<dl><dd><dl><dd>

search YouTube video watch history dynamically <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_DynamicHistorySearch.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_DynamicHistorySearch.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_DynamicHistorySearch.js](https://gist.github.com/jhauga/e88d4b75abc28d0d10dfa065e970a775)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Hide Short History:
----
<dl><dd><dl><dd>

Hide short watch history on YouTube history feed. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_HideShortHistory.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_HideShortHistory.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_HideShortHistory.js](https://gist.github.com/jhauga/f7be2360de10033c2bccfc8cec76b23c)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Save Page Notes to Local Storage:
----
<dl><dd><dl><dd>

Saving notes taken of a YouTube video for later referencing or to continue notes later on unfinished video. Works with:

1. YouTube - Take Notes - **Saves notes taken**
2. YouTube - Take Notes and Add Removable Time Mark - **Extracts and parses to notebox**
3. YouTube - Saved Page Notes to Notebox - **Extracts and parses to notebox**

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_SavePageNotesToLocalStorage.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_SavePageNotesToLocalStorage.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_SavePageNotesToLocalStorage.js](https://gist.github.com/jhauga/1a1ab0a105b5ba616de1f2c46816a0a4)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Saved Page Notes to Notebox:
----
<dl><dd><dl><dd>

Extract saved notes taken of a YouTube video for later referencing or to continue notes later on unfinished video. Press `Ctrl + m` to add removable time marks. Works with:

1. YouTube - Save Page Notes to Local Storage - **Save Notes Taken for Video**
2. YouTube - Take Notes and Add Removable Time Marks - **Add Notes to Note Box**

<strong>NOTE</strong> - best to use `Shift` key to activate note box.

### <ins>Keyboard Shortcuts</ins>

<strong>Play/pause</strong> - `Ctrl, Shift, Space` (*one at a time*). <br>
<strong>Add Time Mark</strong> - ` Ctrl + m `.<br>
<strong>Copy Notes to Clipboard</strong> - ` Alt + a `.<br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_SavedPageNotesToNotebox.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_SavedPageNotesToNotebox.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_SavedPageNotesToNotebox.js](https://gist.github.com/jhauga/5dfca4820e20b57b9bf97647519c2dc6)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Short Hover Title:
----
<dl><dd><dl><dd>

Show short full title on mouseover.<br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_ShortHoverTitle.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_ShortHoverTitle.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_ShortHoverTitle.js](https://gist.github.com/jhauga/ddb02303082c8912e208b30bd3bc0db9)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Show Short Release Date:
----
<dl><dd><dl><dd>

Quickly getting the release of a YouTube short. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_ShowShortReleaseDate.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_ShowShortReleaseDate.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<strong>NOTE</strong> - the release date is added once the short's description has loaded, a first visit to YouTube included.

<strong>NOTE</strong> - the release date is added to top of right-most action widgets, or just above them in a narrow window.

Gist page for [siteSpecific_YouTube_ShowShortReleaseDate.js](https://gist.github.com/jhauga/6924dfc7556ae2c9e2a9c6ea57231d45)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - YouTube - Show Short Release Date](https://www.youtube.com/shorts/mMW_1TJUJa0)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - <bookmarklet-sub-category> - <(from.title):bookmarklet-descriptive-name>](<youtube-url) -->

</dd></dl></dd></dl>

YouTube - Stack User Playlist Feed:
----
<dl><dd><dl><dd>

Stack the playlists in the user playlist feed as if dispaly were  block, increasing the font size a bit. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_StackUserPlaylistFeed.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_StackUserPlaylistFeed.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_StackUserPlaylistFeed.js](https://gist.github.com/jhauga/b2da5b4b5d639eb7d309231c4038a6a5)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Sync Audio:
----
<dl><dd><dl><dd>

Quickly resync video and audio are out of sync to resynchronize audio to video <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_SyncAudio.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_SyncAudio.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_SyncAudio.js](https://gist.github.com/jhauga/4e4b1e29e97aa5dd4383cac435331bcf)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Take Notes and Add Removable Time Marks:
----
<dl><dd><dl><dd>

Add note box to YouTube video and take notes on it. Just start typing. Press `Ctrl + m` to add removable time marks. Works with:

1. YouTube - Save Page Notes to Local Storage - **Save Notes Taken for Video**

<strong>NOTE</strong> - best to use `Shift` key to activate note box.

### <ins>Keyboard Shortcuts</ins>

<strong>Play/pause</strong> - `Ctrl, Shift, Space` (*one at a time*). <br>
<strong>Add Time Mark</strong> - ` Ctrl + m `.<br>
<strong>Copy Notes to Clipboard</strong> - ` Alt + a `.<br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_TakeNotesAndAddRemovableTimeMarks.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_TakeNotesAndAddRemovableTimeMarks.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_TakeNotesAndAddRemovableTimeMarks.js](https://gist.github.com/jhauga/a2011b5dd50336546f8f91ee2d051de5)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Take Video Notes:
----
<dl><dd><dl><dd>

Take notes on a YouTube video. Press ctrl+Shift to quickly move focus out of note box. Start typing to begin taking notes. Works with: <br>

1. YouTube - Save Page Notes to Local Storage - **Save Notes Taken for Video**
2. YouTube - Add Time Marks - **Add Time Marks for Video**

<strong>NOTE</strong> - best to use `Shift` key to activate note box.

### <ins>Keyboard Shortcuts</ins>

<strong>Play/pause</strong> - `Ctrl, Shift, Space` (*one at a time*). <br>
<strong>Copy Notes to Clipboard</strong> - ` Alt + a `.<br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_TakeVideoNotes.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_TakeVideoNotes.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_TakeVideoNotes.js](https://gist.github.com/jhauga/d3b4f0442de3d1b72da26ae0c9cbe499)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Top Subscription Toggle Btn:
----
<dl><dd><dl><dd>

When toggling subscription list, and tired of scrolling way up to show less <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_TopSubscriptionToggleBtn.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_TopSubscriptionToggleBtn.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_TopSubscriptionToggleBtn.js](https://gist.github.com/jhauga/57f0fe041128b93c13e161587e94e19f)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

YouTube - Watch Random Video:
----
<dl><dd><dl><dd>

Bookmarklet for when you want to watch all videos in home feed at once, and can't pick one to watch. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [siteSpecific_YouTube_WatchRandomVideo.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/siteSpecific_YouTube_WatchRandomVideo.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [siteSpecific_YouTube_WatchRandomVideo.js](https://gist.github.com/jhauga/c21475673dee3816b6ce3f9ed7fe35ec)

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - YouTube - Watch Random Video](https://www.youtube.com/shorts/7begOX2yiC4)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - <bookmarklet-sub-category> - <(from.title):bookmarklet-descriptive-name>](<youtube-url) -->

</dd></dl></dd></dl>

</div>

<hr><br>

# Window Bookmarklets

<div>
The below bookmarklets pertain to the browser window object, enabling user experience (<em>UX</em>) customization.

Page Offset - Custom Page Down:
----
<dl><dd><dl><dd>

Click anywhere on a webpage with a customized page down value. Good for reading certain pages. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_PageOffset_CustomPageDown.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_PageOffset_CustomPageDown.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_PageOffset_CustomPageDown.js](https://gist.github.com/jhauga/5b5bf9e7ae170f1f412085b1005114d8)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>


PageOffset - Scroll To Percent:
----
<dl><dd><dl><dd>

Ask for a percentage of the page and jump to that offset. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_PageOffset_ScrollToPercent.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_PageOffset_ScrollToPercent.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_PageOffset_ScrollToPercent.js](https://gist.github.com/jhauga/70f09d23a6642db54d3b484f371b3dff)

</dd></dl></dd></dl>

Style - Bold Selected Text:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to bold selected text on a webpage. Press `ctrl + b` to make the selected text bold, and press it again with some of that text selected to take the bold back off. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_BoldSelectedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_BoldSelectedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_Style_BoldSelectedText.js](https://gist.github.com/jhauga/b8e11ddaf7f0fdf9e5c31dddc23b6794)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Style - Clear Selected Text Style:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to clear the styling the window style bookmarklets wrote into a selection. Select the styled text and press Control + Shift + x to take the bold, italic, underline, strikethrough or highlight back off. A span is only taken when it carries a background of its own, so the page's own spans stay as they are; the other four are bare tags the family shares with the page, so a strong or an em the page itself wrote inside the selection comes off with them. It also takes off the id that family leaves on the parent of a selection, and a second run stops it reading the key combo. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_ClearSelectedTextStyle.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_ClearSelectedTextStyle.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_Style_ClearSelectedTextStyle.js](https://gist.github.com/jhauga/5a163e0a963fea919be187d68c71f833)

</dd></dl></dd></dl>

Style - Strikethrough Selected Text:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to strike through selected text on a webpage. Press Control + Shift + s to draw a line through the selected text, and press it again on text already struck through to take the line back off. A second run of the bookmarklet stops it reading the key combo. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_StrikethroughSelectedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_StrikethroughSelectedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_Style_StrikethroughSelectedText.js](https://gist.github.com/jhauga/76d89fd33c13d46a15ae28b0be63b8fc)

</dd></dl></dd></dl>

Style- Highlight Selected Text:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to highlight selected text on a webpage. Press `ctrl + Shift + h` to make the selected text highlighted. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_HighlightSelectedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_HighlightSelectedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_Style_HighlightSelectedText.js](https://gist.github.com/jhauga/3bd193b98a84a0ac048c607d6d2a804d)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Style - Italic Selected Text:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to italicize selected text on a webpage. Press `ctrl + i` to make the selected text italic, and press it again with some of that text selected to take the italic back off. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_ItalicSelectedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_ItalicSelectedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_Style_ItalicSelectedText.js](https://gist.github.com/jhauga/f5dbf303496f6db838794c4464591afb)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Style - Underline Selected Text:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want to underline selected text on a webpage. Press `Control + Shift + u` to make the selected text underlined, and press it again with some of that text selected to take the underline back off. Works with:

1. Style - **\*\[ALL\]** Selected Text -\> *Window Bookmarklets*

<strong>USE - ready to use</strong>

Copy/paste: open [window_Style_UnderlineSelectedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Style_UnderlineSelectedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_Style_UnderlineSelectedText.js](https://gist.github.com/jhauga/645e97a7af14a14965d040d3bb2aa45f)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

Timer - Focus Timer:
----
<dl><dd><dl><dd>

A countdown overlay for timed work, which says at the start that a reload clears it. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_Timer_FocusTimer.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_Timer_FocusTimer.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_Timer_FocusTimer.js](https://gist.github.com/jhauga/4ceefea9d6b859c6906f4a1acc0313f8)

</dd></dl></dd></dl>

URI - Anchor Higlighted Text:
----
<dl><dd><dl><dd>

Select text and add it to URI as anchor link. NOTE - for best results limit selection to one line, avoiding special characters. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_URI_AnchorHighlightedText.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_URI_AnchorHighlightedText.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

Gist page for [window_URI_AnchorHighlightedText.js](https://gist.github.com/jhauga/861f74e65191714ecbd2d0eee7712754)

<!-- PASTE VIDEO HERE -->

</dd></dl></dd></dl>

URI - Clean Tracking Params:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want the tracking parameters out of a page's address. It takes the utm_ family, fbclid, gclid and the rest of the usual campaign and click identifiers out of the query, writes what is left back to the address bar with history.replaceState so the page is not loaded again, and copies the clean address. The panel names every parameter it removed, and a second run closes it. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_URI_CleanTrackingParams.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_URI_CleanTrackingParams.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_URI_CleanTrackingParams.js](https://gist.github.com/jhauga/5f3e36dcbccdd2e058cb0787d8a44589)

</dd></dl></dd></dl>

URI - Copy Markdown Link:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want the page you are on as a Markdown link. It copies the page title in square brackets and the address in parentheses, ready to paste into a note or a README. A title holding a bracket is escaped so the link still reads, and an address holding a bracket or a space is wrapped in angle brackets. The panel shows what went on the clipboard, and a second run closes it. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_URI_CopyMarkdownLink.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_URI_CopyMarkdownLink.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_URI_CopyMarkdownLink.js](https://gist.github.com/jhauga/720c824bfdc4d5dd287e6c306e959101)

</dd></dl></dd></dl>

URI - Show QR Code:
----
<dl><dd><dl><dd>

Run this bookmarklet when you want the page you are on open on a phone. It draws a QR code of the address in a panel for a phone camera to read. The code is worked out in the bookmarklet itself, so the address is never sent to a QR service, and the panel says which version of the code it drew and how many bytes the address took. A second run closes it. <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [window_URI_ShowQrCode.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/window_URI_ShowQrCode.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<!-- PASTE VIDEO HERE -->

Gist page for [window_URI_ShowQrCode.js](https://gist.github.com/jhauga/c4829633c70ee27eb3cad2391a018d0d)

</dd></dl></dd></dl>

</div>

<hr><br>

# Media Bookmarklets

<div>
The below bookmarklets are for the media on a page (<em>images, video, audio and SVG</em>): finding it, controlling it, and capturing it to keep, reuse or record.
Copy and paste (<em>making any needed adjustments</em>) to use.

Audio - List Media Sources:
----
<dl><dd><dl><dd>

List every audio and video player on the page with what it plays now, its src and every source it offers, the one in use marked. A blob: address the page made itself is flagged, since it cannot be saved from its address, and the list copies as text <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Audio_ListMediaSources.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Audio_ListMediaSources.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Audio - List Media Sources](https://www.youtube.com/shorts/tSdibLxjSnA)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Audio - List Media Sources](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Audio_ListMediaSources.js](https://gist.github.com/jhauga/5c8bc8b550cee633bf524f8065f9c665)

</dd></dl></dd></dl>

Audio - Simple Profanity Filter:
----
<dl><dd><dl><dd>

Mute a video for each common profane word its captions show, and mask the word in the captions or hide them. One click and it is on, with the word list built in, YouTube's own censored captions included; set the first line to true to filter your own words instead, or the second to filter both. Captions must be available <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Audio_SimpleProfanityFilter.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Audio_SimpleProfanityFilter.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

The built-in list is near the top of the file, one word to a line: to take a word off it, delete its line.

Two more settings sit at the top: `muteMsAudioSimpleProfanityFilter`, how long each filtered word mutes the video in milliseconds (0 holds the mute for as long as a filtered word is on screen), and `captionsAudioSimpleProfanityFilter`, `"mask"`, `"hide"` to keep the captions off the screen with `display: none` while the filter still reads them, `"hideLine"` to hide only a caption holding a filtered word, or `"maskLine"` to show the captions only while the filter has the video muted, the word masked, so what was said under the mute can still be read. Words close behind one another are each muted, and the mute ends early once no filtered word is left on screen.

The badge can be dragged anywhere on the page, and the round button on its corner folds it down to that button alone and opens it again; it stays as it was left on that site the next time it runs. When the page moves on to another video, as a streaming site does between episodes, the filter starts again by itself.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Audio - Simple Profanity Filter](https://www.youtube.com/shorts/7n0seD5mcDE)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Audio - Simple Profanity Filter](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Audio_SimpleProfanityFilter.js](https://gist.github.com/jhauga/d77aa0f5995d78f785f324c98847291f)

The approach, muting while the captions show a filtered word, follows the [Advanced Profanity Filter](https://github.com/FrostCo/AdvancedProfanityFilter) browser extension. No code is taken from it.

</dd></dl></dd></dl>

Capture - Element Bounds:
----
<dl><dd><dl><dd>

Click any element to copy its position on the page and in the window, its size and the device pixel ratio as one line of JSON, for cropping a screen recording to exactly that element. Escape cancels the pick <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Capture_ElementBounds.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Capture_ElementBounds.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Capture - Element Bounds](https://www.youtube.com/shorts/G02UI_MLUGA)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Capture - Element Bounds](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Capture_ElementBounds.js](https://gist.github.com/jhauga/8d59bd9d889fc99b0a41dbff9cc6ca61)

</dd></dl></dd></dl>

Capture - Recording Frame:
----
<dl><dd><dl><dd>

Stage a screen recording: a frame at 1280x720, 1080x1080 or 1080x1920 in the screen's own pixels, with the rest dimmed and the scrollbars hidden while the page still scrolls. A second run puts the page's own scrollbar settings back exactly <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Capture_RecordingFrame.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Capture_RecordingFrame.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Capture - Recording Frame](https://www.youtube.com/shorts/MYUb6iVO4ME)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Capture - Recording Frame](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Capture_RecordingFrame.js](https://gist.github.com/jhauga/be5280d97b49320d1870fd02af6c6be2)

</dd></dl></dd></dl>

Image - Copy Image List:
----
<dl><dd><dl><dd>

Copy the address of every image on the page, one to a line, as a plain list for a download tool or as Markdown images with their alt text. CSS backgrounds and the largest size a srcset offers are included <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Image_CopyImageList.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Image_CopyImageList.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

It asks which of the two to copy each time. To skip the question, set `formatImageCopyImageList` at the top of the file to `"list"` or `"markdown"`.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Image - Copy Image List](https://www.youtube.com/shorts/GihIRCLb3HI)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Image - Copy Image List](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Image_CopyImageList.js](https://gist.github.com/jhauga/dc144a70018577ec7f39091a24f9b679)

</dd></dl></dd></dl>

Image - Image Gallery:
----
<dl><dd><dl><dd>

Show every image on the page in one grid, CSS backgrounds and the largest size a srcset or picture offers included, each with its natural size, its alt text and a link to open it. Run it again or press Escape to close the grid <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Image_ImageGallery.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Image_ImageGallery.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Image - Image Gallery](https://www.youtube.com/shorts/s0SV8r0oxvg)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Image - Image Gallery](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Image_ImageGallery.js](https://gist.github.com/jhauga/c8536341fc54ad8b4ea9b1323402b097)

</dd></dl></dd></dl>

Svg - Export Svgs:
----
<dl><dd><dl><dd>

List every SVG drawing written into the page with a preview, to copy or download as a standalone .svg file. Each file brings what the page lent it: the SVG namespace, the symbols and gradients it points to elsewhere on the page, and its colour <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Svg_ExportSvgs.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Svg_ExportSvgs.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Svg - Export Svgs](https://www.youtube.com/shorts/Nb2u9jKh_DU)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Svg - Export Svgs](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Svg_ExportSvgs.js](https://gist.github.com/jhauga/65a8943871f2e851484896c039e49127)

</dd></dl></dd></dl>

Video - Force Picture In Picture:
----
<dl><dd><dl><dd>

Open the largest video on the page in a picture-in-picture window, including where the site sets disablePictureInPicture to refuse one. Run it again to close the window, and the site's own setting goes back as it was <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Video_ForcePictureInPicture.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Video_ForcePictureInPicture.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Video - Force Picture In Picture](https://www.youtube.com/shorts/IHIyFNoDD1c)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Video - Force Picture In Picture](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Video_ForcePictureInPicture.js](https://gist.github.com/jhauga/c90c360ea0aba77614c63ca3743b8e20)

</dd></dl></dd></dl>

Video - Frame Step:
----
<dl><dd><dl><dd>

Pause a video and step it one frame at a time, back with , and forward with . or with its buttons, the time shown to the millisecond. The frame rate is read from the video as it plays where the browser allows, and 30 fps is assumed otherwise <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Video_FrameStep.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Video_FrameStep.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Video - Frame Step](https://www.youtube.com/shorts/krMtcgFtPFU)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Video - Frame Step](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Video_FrameStep.js](https://gist.github.com/jhauga/7e0dd4cbc6633782f3f85a2354f54c58)

</dd></dl></dd></dl>

Video - Grab Frame:
----
<dl><dd><dl><dd>

Save the frame a video is showing as a PNG at the video's own size, named for its title and the time. A video from another site that does not let a page read its pictures is said plainly to be out of reach, and a frame that comes out all black is not saved <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Video_GrabFrame.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Video_GrabFrame.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Video - Grab Frame](https://www.youtube.com/shorts/ZUudwwbvVSY)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Video - Grab Frame](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Video_GrabFrame.js](https://gist.github.com/jhauga/1f52bfc69e1679acf998392d114e5625)

</dd></dl></dd></dl>

Video - Loop Section:
----
<dl><dd><dl><dd>

Loop part of a video: press Set A where it starts and Set B where it ends, and the video goes back to A each time it reaches B. Clear stops the loop and keeps playing, and A and B can be set in seconds at the top of the file instead <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Video_LoopSection.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Video_LoopSection.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Video - Loop Section](https://www.youtube.com/shorts/UM1o3z_fgdM)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Video - Loop Section](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Video_LoopSection.js](https://gist.github.com/jhauga/647ad615fa7859dbc392f90f3a67ebc8)

</dd></dl></dd></dl>

Video - Playback Speed:
----
<dl><dd><dl><dd>

Set any HTML5 video from 0.25x to 4x with keys, beyond what a site's own speed menu offers: D faster, S slower and R normal, on the largest video in view. A key typed into a text field stays the page's, and the keys can be changed at the top of the file <br><br>

<strong>USE - ready to use</strong>

Copy/paste: open [media_Video_PlaybackSpeed.js](https://raw.githubusercontent.com/isocialPractice/bookmarklets/main/JSFormatted/media_Video_PlaybackSpeed.js), press `Ctrl + A` then `Ctrl + C`, and paste it as the URL of a new bookmark.

<b>Video Demonstration for Use:</b>

- `Ctrl + click` link to view short on YouTube [Short - Video - Playback Speed](https://www.youtube.com/shorts/BaavtDAx9Go)
<!-- - `Ctrl + click` link to view demo on YouTube [Demo - Video - Playback Speed](https://www.youtube.com/watch?v=<id>) -->

Gist page for [media_Video_PlaybackSpeed.js](https://gist.github.com/jhauga/2a7961c9ba8ee4b340ce7f8ec96b8fad)

</dd></dl></dd></dl>

</div>

<hr><br>

# Accessibility Bookmarklets

<div>
The below bookmarklets check a page the way an accessibility review would (<em>headings, images, focus, colour, landmarks and motion</em>): what a reader meets, and what stands in their way.
Copy and paste (<em>making any needed adjustments</em>) to use.

</div>

<hr><br>

<!---------------------------------------- END OF FILE ----------------------------------------->
