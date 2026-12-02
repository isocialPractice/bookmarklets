# Which bookmarklets are worth porting to a browser extension

Every bookmarklet in this repository runs because a reader clicked a bookmark
on the page in front of them. That is the whole of what a bookmarklet is given:
one run, on one page, with no permission asked and nothing installed. A browser
extension is given more - it can run on every load of a page it names, keep its
own storage that the site cannot read, register a keyboard shortcut with the
browser rather than with the page, and inject a style sheet that a strict
content security policy would refuse a bookmarklet - and it asks the reader to
grant that at install time.

This document decides which of the bookmarklets here would be worth that trade,
alone or as a set, and which would gain nothing. **Nothing is built here.** No
port in the tables below exists; what the tables say is what one would be, what
it would ask for, and what would stop it.

- [What a port means](#what-a-port-means)
- [The rules a port keeps](#the-rules-a-port-keeps)
- [How to read the tables](#how-to-read-the-tables)
- [Worth an extension](#worth-an-extension)
- [A userscript is the lighter route](#a-userscript-is-the-lighter-route)
- [Stays a bookmarklet](#stays-a-bookmarklet)
- [Never ported](#never-ported)
- [What to build first](#what-to-build-first)

## What a port means

A port means a **WebExtension**: Manifest V3 for Chrome and Edge, and Firefox's
WebExtensions, which read the same manifest with a few differences. Browser
plugins in the older sense - NPAPI, ActiveX - are gone from every current
browser, so there is no third option.

The parts of a manifest that matter to anything below:

| Manifest key | What it buys | What it costs |
| --- | --- | --- |
| `activeTab` | The one tab the reader acted on, from the moment they click the extension's button or press its shortcut, until that tab navigates | Nothing at install time: the reader grants it by acting, and the browser shows no warning |
| `host_permissions` | Every page matching a pattern, on every load, with no gesture | A warning at install naming the sites, and the reader deciding whether to trust it |
| `scripting` | Running a file or a function in a tab the extension already has access to | Nothing on its own; it is how `activeTab` is spent |
| `storage` | The extension's own storage, which the page's own scripts cannot read | Nothing at install |
| `commands` | A keyboard shortcut the browser registers, resolves conflicts for, and lets the reader rebind | Nothing at install |
| `downloads` | Writing a file the reader did not pick in a dialog | A warning at install |
| `content_scripts` with `run_at: document_start` | Code that runs before the page's own scripts do | The `host_permissions` for the pages it matches |

**`activeTab` wherever it can.** A port that only has to act when the reader
asks for it takes `activeTab` and `scripting` and asks for nothing at install.
A port that has to act on every page load cannot, and that is the line almost
every row below is decided on: the question is never "is an extension more
powerful" but "does this bookmarklet need to run when nobody clicked".

## The rules a port keeps

A port is held to the same rule the bookmarklets are, which `test-bm.js`
enforces here and `AGENTS.md` states in full. An extension is given the means
to break every clause of it, which is exactly why the rule is restated rather
than assumed:

- **No reading or writing cookies**, and no reading storage the port did not
  write itself. An extension with a host permission can read a site's tokens;
  none of these ports has a reason to.
- **Nothing sent from the page to another host.** The three GitHub ports call
  GitHub's own API about a repository the reader is already looking at, and
  that is the only traffic any row below describes.
- **No code loaded at run time.** Manifest V3 forbids remote code anyway, which
  turns the one bookmarklet here that fetches a library into a port that bundles
  it instead - see the markdown row.
- **No permission it does not use.** A port that asks for
  `host_permissions: ["<all_urls>"]` to save a reader one click has failed this
  document, whatever it does with them.
- **Its own notes are its own.** The reason several rows are worth porting at
  all is that `localStorage` and `sessionStorage` belong to the site: a note a
  bookmarklet leaves there is readable by every script the site runs. The
  extension's `storage` is not, and moving notes into it is a gain in itself.

## How to read the tables

| Column | What it holds |
| --- | --- |
| **Set** | One bookmarklet, or the bookmarklets that would be one port |
| **What a port gains** | What the extension could do that the bookmarklet cannot. An empty gain is the reason a row is in a later table |
| **Permissions** | What the manifest would ask for, at the least |
| **What would block it** | The work or the obstacle between the decision and a working port |
| **Userscript?** | Whether a userscript - one `@match`ed file in Violentmonkey, Tampermonkey or Firefox's own support - would do the same thing for less |

## Worth an extension

Five sets, each because the bookmarklet is asked to do something a single
click-scoped run cannot.

| Set | What a port gains | Permissions | What would block it | Userscript? |
| --- | --- | --- | --- | --- |
| **Selection marks** - `window_style_boldSelectedText`, `window_style_italicSelectedText`, `window_style_underlineSelectedText`, `window_style_highlightSelectedText` | The four shortcuts (`Control+b`, `Control+i`, `Control+Shift+u`, `Control+Shift+h`) registered with the browser instead of listened for on the page. The browser resolves the conflict with its own bindings, the reader can rebind any of them, and the four stop being four bookmarks that each have to be clicked before they listen | `activeTab`, `scripting`, and a `commands` block with four entries | Nothing in the code. The four files are near-identical and rewrite the selection's parent through `innerHTML`, so the port is one module with a tag pair per command rather than four ports | No. A userscript can listen for a key; it cannot ask the browser to register one, and that is the whole gain |
| **Page and video notes** - `dom_Note_TakePageNotes`, `dom_Video_DomTakeVideoNotes`, `siteSpecific_YouTube_TakeVideoNotes`, `siteSpecific_YouTube_AddTimeMarks`, `siteSpecific_YouTube_SavePageNotesToLocalStorage`, `siteSpecific_YouTube_SavedPageNotesToNotebox`, `siteSpecific_YouTube_takeNotesAndAddRemovableTimeMarks` | Notes get somewhere to live. `dom_Note_TakePageNotes` keeps nothing, so its notes go when the page reloads; the rest keep theirs in the site's own `localStorage` or `sessionStorage`, which every script the site runs can read and the tab closing can take. The port's storage is neither: the notes survive a reload, are the same notes whichever page they were taken on, and can be exported as a file | `activeTab`, `scripting`, `storage`. `commands` for the note and time-mark keys. A host permission only if the notes must be on screen before the reader asks for them | The seven overlap: three take notes, two place time marks, two move notes between storage and a notebox. A port is one feature with those as its parts, so the work is deciding what that feature is before writing any of it. Notes already saved under the site's keys would need reading once and moving | No. `GM_setValue` is the nearest thing and it ties the notes to whichever userscript manager wrote them |
| **GitHub repository table** - `siteSpecific_GitHub_AlternateRowColor`, `siteSpecific_GitHub_ResizeRepoTableColumns`, `siteSpecific_GitHub_ShowFileSize`, `siteSpecific_GitHub_CommitDateTimestamp` | The table is readable on arrival rather than after four clicks. `siteSpecific_GitHub_ShowFileSize` is the one of the four that calls `api.github.com`, and the client it would sit behind is the client the two commit bookmarklets named below this table would share, so one request serves what three made separately and a reader who wants a higher rate limit has one place to put a token - the port's own storage, not the page's | `activeTab` and `scripting` for a click-driven port. `host_permissions` for `https://github.com/*` and `https://api.github.com/*` for one that runs on load | The listing is not a fixed table. GitHub replaces it header row and all as a reader walks into a directory, so a pass that lands while the header row is gone has nowhere to put its heading, and a row holding a cell that spans the table has to be widened by one and marked so a second pass does not widen it twice - both of which `siteSpecific_GitHub_ShowFileSize` already carries. `api.github.com` refuses an unauthenticated caller that asks too often, and a port running on every load would reach that sooner than a bookmarklet clicked now and then, so it needs a cache and a quiet failure | For the three that read the page only, yes. Not for `siteSpecific_GitHub_ShowFileSize`: a token belongs in the port's storage, which a userscript has no equivalent of |
| **AI answer bookmarks** - `siteSpecific_ChatGPT_BookmarkResponse`, `siteSpecific_ChatGPT_PasteReadyBookmarkResponse`, `siteSpecific_ChatGPT_NavigateAnswers`, `siteSpecific_ChatGPT_SearchChatHistory`, `siteSpecific_Google_PasteReadyBookmarkAIResponse` | The saved answer gets a file. `siteSpecific_ChatGPT_BookmarkResponse` writes its page over the tab it was run in, and the two paste-ready ones hand the reader a whole bookmarklet through the clipboard; a port writes the page out instead, and the reader keeps it. The answer-to-answer navigation takes a shortcut registered with the browser rather than listened for on the page; the history search, which builds its own search box on the page, could be opened from the browser's own button instead | `activeTab`, `scripting`, `downloads`, and `commands` for the navigation keys | The pages are signed in, so none of the five is read on a page a plain run can open: `test-bm.json` gives two of them a committed fixture with a `signedInRun` beside it, and the other three `"drive": "everyday"`, which runs them in a reader's own browser - see [`docs/testing.md`](testing.md). A port is tested the same way the bookmarklet is - by a person, on their own session - so the port does not reduce that work | For the navigation and the search, yes. Not for the save: writing a file wants `downloads` |
| **Markdown of a page** - `dom_Clipboard_ConvertPageToMarkdown`, `dom_Clipboard_MakeMdLinkList` | The converter is the one bookmarklet here that fetches anything at run time: it loads Turndown and its GFM plugin from a CDN, each pinned by an integrity hash. A port bundles both, so the feature makes no request at all and the pinning stops being something to keep correct | `activeTab`, `scripting` | Manifest V3 forbids remote code, so bundling is not a choice - it is the only way the port can exist, and the licence and attribution of the bundled library come with it | Yes for the link list, which needs nothing but the page. No for the converter: a userscript's `@require` fetches the library at run time again |

## A userscript is the lighter route

These want to run on every load of one site, and want nothing else. A
userscript is one `@match`ed file with no manifest, no store listing and no
install warning, and it is the right shape for all of them. An extension would
ask the reader for a host permission to do the same work.

| Set | What a port gains | Permissions | What would block it | Userscript? |
| --- | --- | --- | --- | --- |
| **Sidebar behaviour** - `nav_Sidebar_FixAndScrollSideMenu`, `nav_Sidebar_HighlightCurrentPage`, `nav_Sidebar_UnderlineAnchorLink`, `siteSpecific_w3Schools_hideSideBar` | Nothing an extension adds. The gain is only that it happens without a click | `host_permissions` for the pages it would run on, which is the cost it is not worth | The three `nav_` ones are written for a shape of sidebar rather than for a site, so a userscript would need an `@match` per site a reader wants them on | Yes. `@match` and `@run-at document-idle` is the whole of it |
| **Shorts in a YouTube listing** - `siteSpecific_YouTube_ShortHoverTitle`, `siteSpecific_YouTube_ShowShortReleaseDate`, `siteSpecific_YouTube_HideShortHistory` | Nothing. A listing is read as it loads, so a click that comes after it is already late | `host_permissions` for `https://www.youtube.com/*` | The site renders listings as the reader scrolls, so any route needs an observer rather than one pass. That is true of the bookmarklet too | Yes, and the three are one userscript |
| **Page clean-ups** - `siteSpecific_Amazon_HideVideoPauseIcon`, `siteSpecific_YouTube_DarkenBottomControls`, `siteSpecific_YouTube_StackUserPlaylistFeed`, `siteSpecific_w3Schools_exampleLineNumbers`, `siteSpecific_Gmail_StyleSponsoredEmail` | Nothing. Each is a style and a small edit, wanted every time the page is opened | `host_permissions` per site | The mailbox ones are on a signed-in page, so they are the reader's own to test either way | Yes |
| **Stack Overflow answer anchors** - `siteSpecific_Stackoverflow_Add_Answer_Anchor_Links`, `siteSpecific_Stackoverflow_Copy_Answer_Anchor_Links` | Nothing worth a manifest. The anchors are wanted on arrival; the copy is wanted on a gesture, which is what the clipboard needs anyway | `host_permissions` for the site | Nothing | Yes, as one script: add the anchors on load, copy on a click |

## Stays a bookmarklet

The largest group, and the point of the document. Each of these is wanted
**once, on the page the reader is looking at, on whatever site that is**. That
is `activeTab`'s exact shape - and it is also a bookmarklet's, for free, with
nothing installed and no site named in advance. An extension here would ask for
every site in order to do what one click already does.

| Set | What a port gains | Permissions | What would block it | Userscript? |
| --- | --- | --- | --- | --- |
| **Video player controls** - `media_Video_FrameStep`, `media_Video_PlaybackSpeed`, `media_Video_LoopSection`, `media_Video_ForcePictureInPicture`, `media_Video_GrabFrame`, `media_Audio_SimpleProfanityFilter`, `siteSpecific_YouTube_SyncAudio` | A registered shortcut rather than a page listener, for `media_Video_FrameStep` and `media_Video_PlaybackSpeed`, which are the two that take keys. Nothing else | `activeTab`, `scripting`, `commands` | These work on any `<video>` on any page, so a port that ran on load would need every site. One that waited for the reader's shortcut is a bookmarklet with an install step | No. A userscript needs a site named too |
| **Media inventory and capture** - `media_Audio_ListMediaSources`, `media_Image_CopyImageList`, `media_Image_ImageGallery`, `media_Svg_ExportSvgs`, `media_Capture_ElementBounds`, `media_Capture_RecordingFrame` | A file written instead of a clipboard filled, for the four that copy. `downloads` is the whole of the gain | `activeTab`, `scripting`, `downloads` | Nothing blocks it; there is just little to gain. Each is run deliberately, on a page chosen for it, and ends by cleaning up after itself | No |
| **Page parsing** - `dom_Parse_DomStopPageParsing`, `dom_Parse_DomStopPageParsedHeight` | Nothing, as written: both read the parsed DOM and take the lazy loaders out of it, so they need the page to have got that far. A content script at `document_start` could stop a loader before it starts, but that is a different bookmarklet rather than a port of these two | `host_permissions` and `run_at: document_start`, for the different one | The loader class names are a configurable list of five patterns, which is a reader's setting rather than a site's rule, so a port would want a settings page for a list the file currently holds in a comment | No |
| **One-off page edits** - `dom_Clutter_ClickToHide`, `style_Favicon_ChangeOrAddFavicon`, `window_PageOffset_CustomPageDown`, `window_URI_AnchorHighlightedText`, `dom_search_page`, `siteSpecific_YouTube_WatchRandomVideo`, `siteSpecific_YouTube_TopSubscriptionToggleBtn`, `siteSpecific_YouTube_dynamicHistorySearch`, `siteSpecific_GoogleMaps_CustomMearsureDistance`, `siteSpecific_GitHub_ListOldNewestCommits`, `siteSpecific_GitHub_NavigateCommitsSequentially` | Nothing. Each answers a question the reader just asked, on the page they asked it about | `activeTab`, `scripting` | Nothing | No |

`siteSpecific_GitHub_ListOldNewestCommits` and
`siteSpecific_GitHub_NavigateCommitsSequentially` call `api.github.com`, so they
would join the repository-table port if that one is ever built and gains a
shared client - but neither is worth a port on its own, because both are run on
a commit history a reader opened to look at.

## Never ported

| Bookmarklet | Why |
| --- | --- |
| `siteSpecific_ChatGPT_ResizePrompt` | Deprecated: the site has its own expand control for the prompt box now |
| `siteSpecific_OctoPrint_ChangeGraphImage` | Deprecated in favour of a plugin that does it properly, linked from its entry in `test-bm.json` |
| `siteSpecific_Gmail_ResizeSideBar`, `siteSpecific_Gmail_StyleSponsoredEmail`, `siteSpecific_gmail_ExpandLabelFolderMouseMoveEmail` | Never an extension. All three work on a signed-in mailbox, which is why `test-bm.json` marks them tested by hand, and an extension would hold a permission over that mailbox on every load - a far larger thing to install than a bookmark to click, for a sidebar width, a style on one kind of message, and a folder that expands under the pointer. A userscript, which is what the page clean-ups row says for `siteSpecific_Gmail_StyleSponsoredEmail`, is the ceiling for all three |

## What to build first

In order, and each is a decision rather than a plan:

1. **The selection marks.** The smallest port with a gain nothing else can
   give: four browser-registered shortcuts, `activeTab` and `scripting`, no
   install warning, and four near-identical files collapsing into one module.
2. **The notes.** The largest gain - notes out of the site's storage and into
   the port's - and the largest piece of work, because seven bookmarklets have
   to become one feature before any of it is written.
3. **The markdown converter**, whenever the run-time fetch is worth removing.
   It is the one bookmarklet here that loads anything at all, and Manifest V3's
   refusal of remote code means a port has to bundle Turndown and its GFM
   plugin - so the port is the fetch going away, and nothing else.
4. **The GitHub repository table**, if and only if the shared API client and
   the reader's own token are wanted. Without those it is four clicks saved for
   a host permission on two domains, which is the wrong trade.

Everything else on this page is either a userscript or already in its right
shape. A row moves between tables when the bookmarklet's own reason changes,
not when an extension gets a new capability.
