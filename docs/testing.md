# Testing the bookmarklets

`test-bm.js` answers one question for any bookmarklet in this repository: does
it still work on the page it was written for? It runs the bookmarklet in a real
browser through [Playwright](https://playwright.dev/), the way a reader clicking
the bookmark would, and gives each one a verdict of `pass`, `fail` or `skip`.

What each bookmarklet is run against lives in `test-bm.json`, described by
`test-bm.schema.json`. `node test-bm.js --help` prints the whole of what the
harness does.

- [Install](#install)
- [Run the tests](#run-the-tests)
- [Flags](#flags)
- [Exit codes](#exit-codes)
- [Where the report is written](#where-the-report-is-written)
- [Configuration reference](#configuration-reference)
- [Scheduling a run](#scheduling-a-run)
- [What `npm test` runs](#what-npm-test-runs)
- [Checking the deployed site](#checking-the-deployed-site)
- [Working with an AI assistant](#working-with-an-ai-assistant)
- [Giving an assistant a browser](#giving-an-assistant-a-browser)

## Install

From the repository root:

```sh
npm install
npx playwright install chromium
```

`npm install` brings in Playwright and to-explorer, and the second line
downloads the Chromium build Playwright drives. That is all a run needs. Two
more are optional:

- **Firefox**, for `--browser firefox`: `npx playwright install firefox`, once,
  on the machine that runs it. A run that needs Firefox where it is not
  installed stops with exit 2, naming that step.
- **ffmpeg on the `PATH`**, for `--short`, which writes its recordings as GIFs.
  A machine without ffmpeg leaves every short owed rather than failing the run.

### What the repository uses

| Tool | What it is | What uses it | Without it |
| --- | --- | --- | --- |
| [Playwright](https://playwright.dev/) 1.65.0 | Dev dependency, `npm install` | `test-bm.js` and the three suites under `test/` | Nothing runs: a run says to install it |
| [to-explorer](https://github.com/jhauga/to-explorer) 1.1.0 | Dev dependency, `npm install` | A reader opening a page by hand in a chosen Chrome profile, as the sections below show; no test calls it | The page is opened another way |
| Chromium, and Firefox for `--browser firefox` | Browser builds, `npx playwright install` | Every run in that engine | Exit 2, naming the install step |
| [ffmpeg](https://ffmpeg.org/) | A program on the `PATH` | `--short`, for its GIFs | Every short stays owed; the run does not fail |
| [`@playwright/mcp`](https://www.npmjs.com/package/@playwright/mcp) | Optional, run with `npx` | An assistant given a browser of its own (see [Giving an assistant a browser](#giving-an-assistant-a-browser)) | The assistant works without a browser |
| [GitHub CLI](https://cli.github.com/), `gh` | A program on the `PATH` | `TODO.md`'s check of the latest Pages build | The build is checked on GitHub instead |
| `gitHubTask` | A local tool of the maintainer's, not part of this repository | Posting and updating each bookmarklet's gist, as `TODO.md` describes | A gist is posted and updated by hand |

## Run the tests

### Run one

```sh
node test-bm.js dom_Example_HighlightLinks
```

The bookmarklet can be named as `dom_Example_HighlightLinks`,
`dom_Example_HighlightLinks.js` or `JSFormatted/dom_Example_HighlightLinks.js`.
The run prints the verdict, its time and its reason, followed by the notes
about the run. It writes no report, except `failure.md` when the bookmarklet
fails (see [Where the report is written](#where-the-report-is-written)).

### Run all

```sh
node test-bm.js --all
```

Every file in `JSFormatted/`, configured or not. A bookmarklet with an entry in
`test-bm.json` runs as its entry says, and one without gets the default safe
run. `npm run test:bookmarklets` runs the same command.

### Run the scheduled set

```sh
node test-bm.js --scheduled
```

Only the entries marked `"scheduled": true`. This is what a cron job or a
Windows scheduled task calls, and nothing on this path waits for input. An
entry is marked scheduled only when its page loads in a headless browser with
no consent wall and no bot check. `npm run test:scheduled` runs the same
command.

The unattended run is two commands, not one. The second is
[`npm run test:site`](#checking-the-deployed-site), which reads the deployed
site; it belongs to the unattended run and to nothing else, because it is the
one reading here that needs a network and a built site. The two are kept
separate rather than chained so that neither can hide the other, and so that
each keeps its own exit code - see
[Scheduling a run](#scheduling-a-run), which runs both.

### See what a run would do

```sh
node test-bm.js --list
```

One line per bookmarklet, saying whether it gets the default safe run, is
configured, is signed in, is skipped, is deprecated or is tested by hand, with
its page and what its entry adds, or its reason. The last line counts the
bookmarklets, the configured, the scheduled, the signed-in, the everyday, the
deprecated and the by-hand ones. No browser is opened.

## Before a commit

The suite reads one thing it cannot read in time: whether `install.html` is
what `make-install-page.js` writes now. The page is generated and committed,
because GitHub Pages runs no build for this repository, so nothing rewrites it
when a file under `JSFormatted/` changes - and the suite runs before a change
is finished, while the page is written at the end. The reading therefore lands
on the next full run, which is after the commit and after the push.

`check-commit.js` is that reading taken where a stale page can still be
stopped, and it answers for the bookmarklet's gist in the same call, which
carries the same exposure: `gitHubTask` uploads the gist from the working copy
as it commits, and prints `Gist uploaded:` whether or not the upload worked.

```sh
npm run hooks        # once per clone: point core.hooksPath at hooks/
npm run check-commit # ask the same two questions of the files on disk
```

`npm run hooks` points `core.hooksPath` at `hooks/` and makes `hooks/pre-commit`
executable, which runs the check on every commit. It does the second because a
repository maintained from Windows usually has `core.filemode` set to `false`,
so git records the hook as a plain file whatever the bit on disk says: Windows
runs a hook through `sh` either way, and a POSIX clone would not run it at all.

A clone with no hook installed commits as it always did, so the check is a guard
rather than a dependency - `test/install.test.js` reads the judging itself,
which is what runs in every clone.

It reads the page when the commit carries one of the files the page is written
from: `README.md`, a file under `JSFormatted/`, the page itself, or
`make-install-page.js`. The generator is one of them because it writes every
row, so a commit that changes its sheet or its markup without running it leaves
the page stale with nothing else in the commit to catch it by.

| What it reads | What it does |
| --- | --- |
| A bookmarklet the generator objects to - no README entry, or a join that does not parse | Stops the commit, naming each one. |
| `install.html` against what the generator writes now | Stops the commit, naming the command that fixes it. |
| `install.html` right on disk and stale in the commit | Stops the commit: what the site serves is what was committed. |
| A bookmarklet changed with no `install.html` in the commit | Stops the commit. |
| The gist of each staged bookmarklet | Stops the commit on `DIFF`, `MISSING` or `DUPLICATE`. |
| A gist check that could not run at all | Says so, and stops nothing. |

The last row is the difference between the two halves. The page is local and
deterministic, so it is enforced. The gist is read by `._bookmarklet.js`, a
local helper that is in no clone, and the check it runs needs `__BF__` and the
network - so a check that reached no verdict is reported and passes. A hook
that blocked every commit made offline would be taken straight back off.

Nothing the check stops is about the code being wrong. It is about the copy a
reader gets not being the code.

## Flags

| Flag | What it does |
| --- | --- |
| `<name>` | Run one bookmarklet. |
| `--all` | Run every file in `JSFormatted/`, configured or not. |
| `--scheduled` | Run only the entries marked `"scheduled": true`. |
| `--list` | Say what a run would do with each bookmarklet, without opening a browser. |
| `--sign-in <site>` | Ask the sign-in launcher to open `<site>` for signing in, then exit. It is for the maintainer at a keyboard; see [Signed-in sites](#signed-in-sites-auth-signedin-and-test_bm_auth_launcher). |
| `--browser <engine>` | The engine every entry runs in: `chromium`, the default, or `firefox`. Without it, an entry runs in Chromium and in any other engine its `browsers` names. |
| `--headed` | Watch the run in a browser window. |
| `--slow-mo <ms>` | Milliseconds between actions, for the same reason as `--headed`. Neither is ever needed. |
| `--capture` | Capture every entry the run reaches: a screenshot either side of the bookmarklet and a video of the whole entry. |
| `--short` | Record every entry the run reaches as a short, the bookmarklet's own recording. |

`--all`, `--scheduled`, `--list` and `--sign-in` each ask for a different run,
so a command takes one of them or a name, never two.

### `--browser firefox`

Runs the same checks in Firefox, the second most likely place a reader pastes a
bookmarklet. Chromium stays the default, and the only engine `--scheduled` uses
unless an entry asks for more with `"browsers": ["chromium", "firefox"]`.

Firefox does not say which code started a request. So in Firefox every request
to another host after the bookmarklet first ran is judged as the bookmarklet's,
and a page that keeps reaching other hosts on its own can fail there and pass in
Chromium, never the other way round. For the same reason, an entry that counts
requests is a skip in Firefox, and so is an entry with `auth`. A short is
recorded in Chromium only, so `--short` takes no other engine.

### `--capture`

Writes `before.png` and `after.png`, the page either side of the bookmarklet
(with a numbered pair for each later `run` step), and a video of the whole
entry, into
`test-results/test-bm/<run>/capture/<name>/`. The report gives each file's path
and the offset into the video at which every step started, so a clip can be cut
to the moment the bookmarklet ran. An entry can ask for the same with
`"capture": true`. An entry with `auth` captures nothing.

### `--short`

Records what `--capture` records, and turns it into the recording a short is
made from:

- The viewport is 648x648, so the page itself lays out square.
- The clip runs from a little before the bookmarklet ran to its result being on
  screen, at 10 fps and up to thirty seconds.
- The GIF goes to the folder `TEST_BM_SHORTS_DIR` names, `test-results/shorts/`
  without one, as `<name>.gif`.
- **A clip over fifteen seconds is written twice.** `<name>_Full.gif` is the
  whole clip, and `<name>.gif` is its 15 second cut. The cut keeps only the
  moments that show the bookmarklet's use: each time it runs, and each `click`,
  `fill`, `press`, `select` or `show` step, each from a little
  before it to an even share of fifteen seconds after it (two seconds at
  least), plus the clip's end, which is the result on screen. Waits, checks and
  set-up steps between them are dropped. A cut still over fifteen seconds is
  time-stretched to fifteen when the short is rendered.
- **A short never holds still for two seconds**, in the middle or at its end.
  Where nothing on the page moves for longer than a second and a half, the clip
  keeps that second and a half and cuts the rest. This happens before the 15
  second cut is chosen, and in both GIFs of a long clip. A change ffmpeg's
  `mpdecimate` sees between frames counts as moving, so a dot or a line drawn
  on the page does and a blinking caret does not. The report names the parts
  cut as `stills`, in seconds of the whole clip. The rule is for shorts only: a
  demo ends on fifteen still seconds for YouTube's countdown to the next video.
- A recording already at `<name>.gif` is kept, and the entry is not recorded
  again for it.
- Only an entry that passed gets one.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Nothing failed. Skips are allowed: a skip never fails a run, and neither does a deprecated or a by-hand entry. |
| `1` | At least one bookmarklet failed. |
| `2` | A usage or configuration error: an unknown flag, a `test-bm.json` the harness refuses, Playwright or a browser engine not installed, or a sign-in launcher that is set but wrong. These stop the run before any entry runs. An error inside the harness itself also exits 2. |

## Where the report is written

Every run that writes something gets its own folder under
`test-results/test-bm/`, named for the second it started:
`test-results/test-bm/<YYYY-MM-DD_HHMMSS>/`. A run that starts in a second
another run already has takes `<YYYY-MM-DD_HHMMSS>-2/`, then `-3/` and so on, so
no two runs share a folder. The folder is made the first time something is
written into it, so a quiet run of one bookmarklet leaves none.
`test-results/` is ignored by git.

| File | Written by | Holds |
| --- | --- | --- |
| `report.json` | `--all` and `--scheduled` | The mode, the engine asked for and the engines used, the start and finish times, the counts, and every result: name, engine, verdict, reason, page, time, notes, dialogs, popups, downloads (name and size), console messages and errors, and what any host refused that the bookmarklet's own code asked. |
| `summary.txt` | `--all` and `--scheduled` | One line per result, then the tally, such as `test-bm: 12 run, 10 passed, 1 failed, 1 skipped`. A run that met a deprecated or a by-hand entry adds both counts, as `, 1 deprecated, 1 by hand`. |
| `failure.md` | any run where something failed, a run of one included | One section per failing bookmarklet, holding what is needed to act on it without running anything again. |
| `capture/<name>/` | `--capture`, `"capture": true`, and any failure | The screenshots and the video. A failure keeps `failure.png`, the page as it stood when it failed, whether or not the entry was captured. |

The run prints the folder on its last lines, as `report: <path>` and
`failures: <path>`.

`failure.md` is written to be read as plain text:

- For a request the bookmarklet's own code made and was refused, it leads with
  what the host answered - the status, the host and how many requests got it -
  before anything read off the page, and the verdict opens the same way. A
  bookmarklet whose API call is refused draws nothing, so the entry fails on an
  element that never appeared, which reads as a redesign; the status is what
  says it is not one. Several refusals of one host, in a run where other entries
  reached the same host first, is that host's anonymous budget spent between
  them, and the same entry run on its own minutes later is what says so. A run
  of `--all` or `--scheduled` spreads the entries naming one host evenly through
  the queue for that reason, so no one of them pays for the others. What a host
  refused is recorded on a passing entry too, in `report.json`, since the run
  that passed is the one holding the evidence that the bookmarklet is not what
  changed.
- For a page the server would not serve, it gives the status, the host that
  answered and the server's own words, and nothing off the page: no selector is
  looked for on a page that was not served. A rate limit or a missing page is a
  reason to run the entry again later rather than work to do. An entry with
  `auth` whose page was refused is a skip rather than a failure, so it has no
  section here: the status is its reason, since a page the site would not serve
  to the run is the sign-in refused and not the bookmarklet broken.
- For a missing `requires` selector, it gives the selector, the lines of the
  formatted file that use it, and an ARIA snapshot and trimmed markup of the
  part of the page the selector was expected in.
- For a bookmarklet that threw, it gives the message and the lines of the
  formatted file its stack came from.
- For an entry with `auth`, it gives only the selector or the message and the
  bookmarklet's own lines: no snapshot, no markup, no frames from the page and
  no screenshot.

Shorts are not under the run folder. They go to `test-results/shorts/`, or the
folder `TEST_BM_SHORTS_DIR` names, because a recording is the one thing a run
makes that outlives the run.

## Configuration reference

`test-bm.json` holds one entry per bookmarklet, keyed by the file's name in
`JSFormatted/` without its `.js`. A key that names no file there is a
configuration error. The first key points at the schema, so an editor offers
completion and validation:

```json
{
 "$schema": "./test-bm.schema.json",

 "dom_Example_HighlightLinks": {
  "url": "fixture:article.html",
  "scheduled": true,
  "requires": ["a[href]"],
  "steps": [
   { "run": true },
   { "expect": { "selector": "a.highlighted", "count": 3 } },
   { "run": true },
   { "expect": { "selector": "a.highlighted", "count": 0 } }
  ]
 }
}
```

Every name in the examples below is a placeholder. A real entry is keyed by a
file that exists.

### The default safe run

A bookmarklet with no entry still runs. Before any browser starts, its file is
checked:

- it is joined onto one line both ways a browser could join it (every line
  break replaced by a space, and every line break dropped), and must parse both
  ways;
- the joined code is percent-decoded, as a URL field decodes it, and checked
  again;
- it must not touch `document.cookie`, run a string as code (`eval`,
  `new Function`, a string handed to `setTimeout` or `setInterval`, `import()`),
  or load a `<script>` by its `src` without an integrity hash.

Then it is run once on `https://example.com/`, at 1280x720, and given half a
second to finish. It passes when it parsed, ran and threw nothing, and sent no
request to a host other than the page's own.

**What that proves:** the file survives being pasted as a bookmark, it runs
without throwing, and it does nothing that could pass for malicious.

**What it does not prove:** that the bookmarklet did its job. Nothing is
asserted about the page, and `example.com` is not the page the bookmarklet was
written for. A bookmarklet that looks for a site's own markup usually finds
none on `example.com`, does nothing, and passes. A dialog it opens is
dismissed. An entry with `requires` and `expect` steps, on the bookmarklet's own
page or a fixture page like it, is what turns a pass into "it still works".

**Writing the selectors by clicking them.** A `requires` selector is read off
the bookmarklet's own source, and the page is where it has to match.
`JSFormatted/dom_Inspect_CopyElementSelector.js`, added on 12.08.2026, is the
shortest way to get one written without reading the markup by hand: run it on
the page, click the element, and the clipboard holds a selector that matches
only it, with the panel saying how many elements it matched before the click.
The selectors in the entries here read the way it writes them, as
`div[aria-labelledby="eastern_caption"] tr:nth-child(1) > td:nth-child(1)`
does. One element is narrower than `requires` usually wants, though: widen what
it gives to the thing the bookmarklet actually reads, so the entry fails when
the site drops that thing rather than when it adds a row above it.

### Entry properties

| Property | What it does | Example |
| --- | --- | --- |
| `url` | The page to open. Defaults to `https://example.com/`. It may also be a fixture page or an environment variable (see below). | `"url": "https://www.example.org/report"` |
| `scheduled` | Include the entry in `--scheduled`. Defaults to `false`. Only for pages that load headless with no consent wall and no bot check. | `"scheduled": true` |
| `requires` | The CSS selectors the bookmarklet reads, taken from its source. Each is waited for, up to ten seconds, before the bookmarklet runs, and a missing one fails with `site changed: <selector> not found on <url>`. The page's own status is read first, so an entry whose site answered 404 or 429 fails with `site answered <status>` and no selector is looked for. | `"requires": ["main h1", "table.totals"]` |
| `steps` | What to do on the page, in order (see [Steps](#steps)). The bookmarklet runs once: at the step that names it, or after load when no step does. | `"steps": [{ "run": true }]` |
| `dialogs` | Answers to `alert`, `confirm` and `prompt`, in the order they appear. Each is `accept` (default `false`) and, for a prompt, `text`. A dialog with no answer left is dismissed. | `"dialogs": [{ "accept": true, "text": "Jane Doe" }]` |
| `permissions` | Browser permissions the context grants. An `expect` on the clipboard needs `clipboard-read`. Firefox has no clipboard permissions to grant, so a run there leaves those two out. | `"permissions": ["clipboard-read", "clipboard-write"]` |
| `skip` | A reason to list the entry as skipped without running it. | `"skip": "the page serves a consent wall to a headless browser"` |
| `deprecated` | The bookmarklet is kept as it is and no longer tested or updated: `why`, the reason, or `see`, the address of what replaces it. The entry holds nothing else. See [Kept out of every run](#kept-out-of-every-run-deprecated-and-byhand). | `"deprecated": { "see": "https://example.org/the-replacement" }` |
| `byHand` | The bookmarklet is still maintained, but a person tests it, because its page is unsafe to automate. The entry keeps its page and steps as the record of how. See [Kept out of every run](#kept-out-of-every-run-deprecated-and-byhand). | `"byHand": "it works on a signed-in mailbox, so a person tests and updates it"` |
| `timeout` | Milliseconds the whole entry is allowed. Defaults to `30000`. | `"timeout": 45000` |
| `settle` | Milliseconds to wait after the last step, for anything the bookmarklet started. Defaults to `500`. | `"settle": 1000` |
| `network` | The hosts other than the page's own that the bookmarklet may send a request to, each with its reason. A request to any other host fails the entry. `*.` and a domain allows its subdomains. | `"network": [{ "host": "api.example.com", "reason": "the totals come from the site's own API" }]` |
| `capture` | Capture this entry, as `--capture` does for every entry. Takes only `true`. | `"capture": true` |
| `browsers` | The engines this entry runs in when the run names none with `--browser`. Defaults to Chromium alone. | `"browsers": ["chromium", "firefox"]` |
| `auth` | The sign-in the entry needs, by site name (see [Signed-in sites](#signed-in-sites-auth-signedin-and-test_bm_auth_launcher)). | `"auth": "example-app"` |
| `signedIn` | A selector only the signed-in page has. Goes with `auth` or `drive`, and only with them. | `"signedIn": "#account-menu"` |
| `drive` | Run the entry in the reader's everyday browser, through a driver outside the repository (see [The everyday browser](#the-everyday-browser-drive-personal-and-_test_bm_everyday_driver)). Takes only `"everyday"`. | `"drive": "everyday"` |
| `personal` | Marks a page that shows what the account holds, and keeps the entry to selectors, counts and states. Takes only `true`, and goes with `drive`. | `"personal": true` |
| `signedInRun` | A second run of the same bookmarklet on a signed-in page (see [A signed-in run beside a fixture](#a-signed-in-run-beside-a-fixture-signedinrun)). | `"signedInRun": { "auth": "example-app", "url": "$_EXAMPLE_PAGE_URL", "signedIn": "#account-menu" }` |

A property the schema does not list is a configuration error.

### Kept out of every run: `deprecated` and `byHand`

Two properties keep a bookmarklet out of every run, each with the reason it
is kept out.

```json
"siteSpecific_Example_OldFeature": {
 "deprecated": { "why": "the site now has this feature itself" }
},
"siteSpecific_Example_Replaced": {
 "deprecated": { "see": "https://example.org/the-replacement" }
},
"siteSpecific_Example_Mailbox": {
 "byHand": "it works on a signed-in mailbox, so a person tests and updates it",
 "url": "https://mail.example.com/",
 "drive": "everyday",
 "personal": true,
 "signedIn": "#account-menu",
 "steps": [
  { "run": true },
  { "expect": { "selector": "#sidebar-handle", "count": 1 } }
 ]
}
```

- **`deprecated`** is a bookmarklet its site or a better tool has overtaken.
  It stays in `JSFormatted/` as it is, and is no longer tested or updated. It
  takes `why`, the reason, or `see`, the `https` address of what replaces it,
  one of the two. The entry holds nothing else, so nothing in it reads as
  still tested.
- **`byHand`** is a bookmarklet whose page is unsafe to automate, such as a
  signed-in mailbox. It is still maintained, by a person, and its entry keeps
  its page and steps as the record of how a person checks it. It takes no
  `skip`, `"scheduled": true` or `capture`, since no run reaches it.
- **Neither is ever run,** by a name, `--all`, `--scheduled`, `--short` or the
  everyday driver. The file is not checked, no browser starts for it, and
  neither the sign-in launcher nor the everyday driver is loaded for it.
- **Each has its own verdict,** `deprecated` or `by-hand`, with its reason; a
  `see` reads `replaced by <address>`, and the result carries `see` too. Both
  are counted in `report.json` and on the tally, and neither fails a run.
- An entry with both, `deprecated` with neither `why` nor `see` or with both,
  a `see` that is not an `https` address, or a deprecated entry holding any
  other property is a configuration error.

### Steps

Each step does exactly one thing.

| Step | What it does | Example |
| --- | --- | --- |
| `run` | Run the bookmarklet here. A second `run` runs it again, which is how a bookmarklet that turns itself off on a second run is checked. | `{ "run": true }` |
| `run` with `set` | Run it with variables changed first (see below). | `{ "run": { "set": { "img": "sample.png" } } }` |
| `bookmarklet` | Run another bookmarklet from `JSFormatted/` first, in the same page, the way a reader runs one bookmarklet to set up what the next one reads. Its file is checked as the entry's own is, and its errors and requests are judged the same way. An entry with one names its own run with a `run` step. | `{ "bookmarklet": "dom_Example_AddNoteBox" }` |
| `click` | Click a selector. See below for `button`, `withText`, `at` and `via`. | `{ "click": "button.toggle" }` |
| `hover` | Move the pointer over the first match. | `{ "hover": "#panel-handle" }` |
| `drag` | Press the left button on the first match, move the pointer by `by` in ten even steps, and let go. `by` is whole CSS pixels from -4000 to 4000 each way, and the end is held inside the viewport, so a drag far past the window stops at its edge, as a reader's pointer does. | `{ "drag": "#panel-title", "by": { "dx": -200, "dy": -150 } }` |
| `fill` | Type a value into a selector. The value can sit beside it as `value` or `text`, or both can be nested. | `{ "fill": "#search", "value": "Springfield" }` or `{ "fill": { "selector": "#search", "value": "Springfield" } }` |
| `press` | Press a key. With `selector` beside it, the key goes to that element. | `{ "press": "Enter", "selector": "#search" }` |
| `select` | Select a selector's text, the way a reader drags across it. | `{ "select": "p.intro" }` |
| `wait` | Wait a number of milliseconds, or for a selector to be on the page. | `{ "wait": 800 }` or `{ "wait": "#results" }` |
| `answer` | Answer every request to a host from the entry itself, until a later `answer` hands it back with `pass` (see below). | `{ "answer": { "host": "api.example.com", "status": 403 } }` |
| `detach` | Take the elements a selector matches off the page and keep them. `as` names what was taken. A selector matching nothing fails the entry. | `{ "detach": "table tr:has(th)", "as": "headerRow" }` |
| `attach` | Put back what an earlier `detach` took, where it came from. | `{ "attach": "headerRow" }` |
| `viewport` | Size the page for every step after this one (see below). | `{ "viewport": { "width": 1024, "height": 720 } }` |
| `show` | In a `--short` recording only, draw what a recording cannot film: the clipboard pasted into a note, or the last native dialog (see below). | `{ "show": { "what": "clipboard" } }` |
| `expect` | Say what should be true (see [Expectations](#expectations)). | `{ "expect": { "selector": "#panel", "visible": true } }` |

**Aiming a click, a hover or a drag.** Three optional properties sit beside
the selector:

- `withText`: the element's own text, matched whole, to pick one match of
  several, such as one item of a menu;
- `at`: `{ "dx": n, "dy": n }` in CSS pixels from the element's centre, to aim
  somewhere other than its middle, as a map is clicked, or where a drag
  presses;
- `button` (a click only): `left`, `right` or `middle`.

```json
{ "click": "[role='menu'] [role='menuitem']", "withText": "Sample Item" },
{ "click": "canvas", "at": { "dx": 100, "dy": -110 } }
```

A fourth, `via`, goes only in an everyday entry (see
[The everyday browser](#the-everyday-browser-drive-personal-and-_test_bm_everyday_driver)).

**`run` with `set`.** Some bookmarklets ask the reader to edit a value before
saving them, such as `var img = "CHANGE_IMAGE";`. `set` makes that edit for the
run: the file must declare each name exactly once as `var <name> = "<string>"`,
and the value replaces that string as a string literal, so a quote or a
backslash in it stays inside the string. The changed file is checked again the
way the file itself was, before any browser starts. Nothing is ever written back
to the file. A name the file does not declare once as a string, a value that is
not a string, or `set` outside a `run` is a configuration error.

**`answer`.** Puts the page in a state only the site's own server can produce,
such as the 403 an API gives past its hourly limit:

```json
{ "answer": { "host": "api.example.com", "status": 403, "contentType": "application/json; charset=utf-8", "body": "{\"message\":\"API rate limit exceeded\"}" } },
{ "answer": { "host": "api.example.com", "pass": true } }
```

`contentType` defaults to `text/plain; charset=utf-8`, and `body` to nothing.
The answer carries `access-control-allow-origin`, so it reaches the
bookmarklet's code. A host answered this way must still be named in `network`,
with its reason, and its requests are still counted and judged.

**`detach` and `attach`.** Hold a state a site produces for a moment, such as a
listing replaced header row and all, long enough to assert against it. The
nodes are held outside the page, so the bookmarklet meets a page that lost
something, as it would on the site.

**`viewport`.** Lays the page out at another size from that step on. The entry's
own size, 1280x720 or 648x648 for a short, comes back when the entry ends. It is
how an expectation that reads geometry, as `clear` does, is asked at a width a
reader's window has: a heading that fits its column at 1280 can cover the one
beside it at 1024. Width and height are whole pixels from 100 to 4000.

**`show`.** A recording is of the page, so a native dialog and a clipboard film
as a page nothing happens to. In a `--short` recording this step draws them on
the page; in every other run it does nothing, so it never touches a verdict.

- `{ "what": "clipboard" }` pastes what the clipboard holds into a drawn note,
  then shows it rendered as Markdown. `"as": "text"` leaves it as it was
  pasted, and `"title"` names the note, `notes.md` without one. It needs the
  `clipboard-read` permission.
- `{ "what": "dialog" }` draws the last `alert`, `confirm` or `prompt` the page
  opened, with its own message, and answers it the way the entry did.
- `{ "what": "nothing" }` takes a note away again.

What is drawn is the value read when the step runs, never words from the entry,
so a short cannot show a result the bookmarklet did not give. A clipboard that
holds nothing, or a page that opened no dialog, fails the step. An entry with
`auth` or `drive` has no `show` step. The drawing is in `short-stand-in.js`.

### Expectations

| Expect | Passes when | Example |
| --- | --- | --- |
| `selector` + `visible` | The first match is showing. | `{ "selector": "#panel", "visible": true }` |
| `selector` + `hidden` | The first match is not showing. | `{ "selector": "#panel", "hidden": true }` |
| `selector` + `count` | The selector matches exactly that many elements. | `{ "selector": "li.note", "count": 1 }` |
| `selector` + `matches` | The selector matches as many elements as a second selector, such as one cell per listed row. The failure names both counts. | `{ "selector": "td.size", "matches": "table tr:has(a)" }` |
| `selector` + `text` | The first match holds that text somewhere in it. | `{ "selector": "h1", "text": "Acme Corp" }` |
| `selector` + `clear` | The first match paints its text inside its own box, and where the text runs past, over nothing that paints text of its own. It is the one expectation that reads geometry. | `{ "selector": "th.size", "clear": true }` |
| `clipboard` | The clipboard holds exactly that value, trimmed at both ends. Needs `clipboard-read`. | `{ "clipboard": "- [Home](https://example.com/)" }` |
| `clipboard` + `selector` | The clipboard holds that element's own value: its property named by `attr` when it has one, or else the attribute. `href` gives the absolute address. | `{ "clipboard": { "selector": "a.copy-link", "attr": "href" } }` |
| `clipboard` + its shape | The clipboard's value starts with that text, is on one line, or is not empty, for a value no entry could write down in full. Any of the three. | `{ "clipboard": { "startsWith": "javascript:", "singleLine": true, "nonEmpty": true } }` |
| `storage` | Compares the page's storage, `local` or `session`, with the keys it held before the first bookmarklet ran: `newKeys` is how many are new, and `valueIncludes` that each new key's value holds the text. The new keys are then removed, unless `remove` is `false`. Names and values stay in the page, and a failure gives counts. | `{ "storage": "local", "newKeys": 1, "valueIncludes": "Sample Note" }` |
| `check` | A check the everyday driver holds, by name, for what no selector can say, such as a distance read within a tolerance. Only in an everyday entry. | `{ "check": "map-distance" }` |
| `location` | The page's address holds that text, for a bookmarklet that navigates. | `{ "location": "#section-2" }` |
| `popup` | The address of a new tab the bookmarklet opened holds that text. | `{ "popup": "example.org" }` |
| `download` | A file the page saved has a name holding that text, and holds something. Waits up to the entry's timeout or ten seconds. A failure counts files saved under other names and never names them. | `{ "download": ".png" }` |
| `download` + `png` | The same file, a PNG whose header gives that width and height. | `{ "download": "frame", "png": "320x180" }` |
| `requests` + `count` | The bookmarklet sent exactly that many requests to the host since the last expect that counted it, or since the page opened. | `{ "requests": "api.example.com", "count": 1 }` |
| `requests` + `atMost` | The same count, bounded rather than fixed, for a span a site's own re-render can add one to. | `{ "requests": "api.example.com", "atMost": 2 }` |

### Fixture pages

```json
"url": "fixture:article.html"
```

A `fixture:<file>` url is a file in `test/fixtures/pages/`, served from
`https://fixtures.test/` without a network. A hash may follow the file name, as
`fixture:sidebar.html#intro`. The origin is a real one, so `localStorage`, the
clipboard and `location` behave as they do on a site; a `file://` page has an
opaque origin and refuses all three. Its files answer byte ranges as a web
server's do (`206` for a range, `416` for one past the end), which is what lets
a page's video seek: answered whole every time, a video is seekable only at 0.

The file does not have to be a page. Each is served under the media type its
extension gives, so `fixture:api.json` arrives as `application/json` and the
browser draws it the way it draws any response it is handed instead of a
document: one `pre` holding the raw text, and no markup of the file's own. That
is the page a bookmarklet written for a raw response meets, so an entry for one
names the file directly rather than wrapping the response in HTML, which would
be a different page than the one a reader clicks the bookmark on.

The folder holds fifteen practice pages (`index.html`, `article.html`,
`table.html`, `form.html`, `sidebar.html`, `video.html`, `footage.html`,
`captions.html`, `images.html`, `lazy.html`, `scroll.html`, `snippet.html`,
`code.html`, `sticky.html` and `glossary.html`), which the deployed site also
links to, four self-test pages: three that `test/harness.test.js` reads, and one that holds an
answer for `siteSpecific_ChatGPT_PasteReadyBookmarkResponse`, and four demo pages, made
up for a short rather than for a test, each with no `Try these on this page` block to
detach: `demo-recipe.html`, for the short of `dom_Clipboard_ConvertPageToMarkdown`, a
short recipe with no menu, sidebar or footer, which a converter would carry along;
`demo-links.html`, for the short of `dom_Clipboard_MakeMdLinkList`, three lists of links
under their own headings, with no menu, sidebar or footer whose links a link list has to
leave out, so the copied result shows the headings and the grouping rather than the
`Section N` fallback a page's lone links give; and `demo-feed.html`, for the short of
`dom_Parse_DomStopPageParsedHeight`, a stream that appends three more updates every time a
reader reaches its foot and says in a fixed bar how many it has appended and how tall the
page has grown, both read off the document, since that bookmarklet holds a page's height
rather than drawing anything and `lazy.html`, which its entry runs on, parses nothing for
it to hold; and `demo-notice.html`, for the short of
`dom_Clutter_ClearThenCopyAsMarkdown`, a library card page carrying one promotional
notice, which is the thing a reader clears before copying, so the Markdown the short
shows reads differently from the page it was taken from. Beside the pages it holds one
response, `api.json`, a made-up parts listing for `dom_Parse_PrettyPrintJson`:
eight top level keys, three records nested two deep, and two strings that read as
markup - a `b` element and an `img` - which a tree built with `textContent` draws
as the characters they are and one built from markup would turn into elements on
the page. A fixture that names a file that is not there, or reaches outside the
folder, is a configuration error.

`video.html` holds a player with no footage. `footage.html` holds one that
plays: `test-pattern.webm`, five seconds of a VP9 test pattern at 320x180 and
ten frames a second with no audio, served as `video/webm`. No expectation reads
a video's own state, so the page says it in the DOM: `#play` plays and pauses,
and the line under the player gives the speed, the time to the millisecond,
whether it is playing, and whether it is in picture-in-picture, each also as an
attribute an entry can wait for (`data-rate` on `#rate`, `data-time` on
`#time`, `data-state` on `#playing`, `data-pip` on `#pip`), and `#time` also
carries `data-furthest`, the furthest point the player has been, so a loop that
went back at its end can be told from one that played on. Its text field,
`#note`, is where an entry types to show a bookmarklet's keys leave a field
alone. Its video carries `disablepictureinpicture`, as some sites mark theirs,
which `media_Video_ForcePictureInPicture` takes off and puts back. Below the
reel are two more players: `#chime`, half a second of sound offered by two
`<source>` elements (`chime.webm`, then `chime.wav`), and `#clip`, the reel at
a quarter of its width from a `blob:` address the page's own script makes, so
an entry waits for `video#clip[src^='blob:']`. Both are smaller than the reel,
which stays the largest video in view.

`captions.html` plays the same footage with captions, both ways a page gives
them: drawn as text under the player, and as cues on a caption track of the
video's own, which `#addTrack` adds turned off. Two of its four lines hold a
filtered word, built by the page's script from harmless stand-ins so its
source holds none. `#drawCaptions` turns the drawn captions off, so an entry can
test the track alone, and the page writes the line on show (`data-line` on
`#captionLine`), the sound (`data-sound` on `#sound`) and the track's mode
(`data-mode` on `#trackMode`) as attributes an entry can wait for.
`#lastPress` holds, in `data-target`, the id of the nearest named element the
last press on the page reached, from listeners on the document the way a player
listens for a press on its video, so an entry can see that a press on
something a bookmarklet drew stopped there.
`#restyle` makes the page write its caption layer's style afresh on every line,
through `style.cssText` with `display: block`, as some players do, and
`#plainNames` draws the lines in a layer over the top of the video whose id and
class say nothing, `#k7q2`, while `#captionLine` keeps its `data-line` and
holds no text. `#shown` says four times a second, in `data-shown`, whether the
element holding the drawn line has a box on screen, `yes` or `no`, so an entry
can see captions hidden by any means, a stylesheet's included. Each starts
unticked or `yes`, and an entry that ticks a box unticks it again.
`#nextEpisode` moves on as a streaming site does between episodes: it takes
`#reel` off, puts a new `<video id="reel">` of the same footage in `#player`,
binds the page's own listeners to it, starts the lines again, and, unless
`#keepAddress` is ticked, moves the address on with `history.pushState` to
`?trackId=` the next number, from 1001. It does not play; an entry presses
`#play`. `#keepAddress` stands for an autoplay that never changes the address.

`table.html` holds three tables. Two are plain grids of figures, one wide
enough to scroll in its own box; the third, added on 12.07.2026, is the only
page here carrying spanned cells, which is what a bookmarklet reading a table
into rows and columns has to decide about. Its header is two rows, with a
`Loop` column spanning both and two headings spanning a pair of columns each,
and its footer row spans three columns and then two. Every table on the page
carries a caption, and no cell in the third holds a link, so the entries that
collect links from this page read what they always read. Since 12.08.2026 the
captions and those links are read as well: the Markdown entry carries the
caption as a bold line above the pipe table it copies, and brings back a cell
whose whole content is one link as a Markdown link.

`form.html` holds a survey a reader can answer: text, an email, a select, a
number, a checkbox, a pair of radios and a textarea, and, since 12.12.2026,
four fields a saved draft has to leave out - a hidden field at the top where a
site puts one, a password, a card number marked `autocomplete="cc-number"` and
a code marked `autocomplete="one-time-code"`. Since 12.19.2026 the first two
fields on the page, the name and the email, sit side by side in a `.field_row`,
and neither of the two carries the 360px cap every other field on the page
does, so each fills its half of the column and the email reaches its right
edge. That is the page's answer to a reading that could not be taken before it:
`dom_Form_SaveFormDraft` offers itself four corners in turn and takes the first
clear of every field, and with every field capped at the left of a 760px column
the first of them was clear in all twenty-four readings, so the order was never
read as an order. With the pair side by side, at 880px and with the form's
first fields at the top of the window, the top right corner is covered and the
panel takes the bottom right one. No expectation can read an
input's value, so the page says what one holds in the DOM instead:
`#comment_count` gives the length of the note on every `input` event, which is
how an entry sees both that a value came back and that whatever put it back
told the page it had. Below the form, `#locked_box` is a page refusing: an
inline `oncontextmenu`, an inline `oncopy` on its textarea, listeners of its
own for `copy`, `cut`, `paste`, `contextmenu` and `selectstart`, and a
paragraph it will not let a reader select. Each refusal is counted in
`#blocked_log`, so an entry can right-click twice - once with a bookmarklet
freeing the page and once without - and read which one the page heard. The
listeners are on the box rather than on the document, so the rest of the page
stays one a reader and every other bookmarklet can work on.

`scroll.html`'s own script sets `scrollbar-width: thin` on the page, as some
sites set theirs inline, so a bookmarklet that hides the scrollbars has a
setting of the page's to put back, and an entry can read it back.

`images.html` holds images every way a page does, each a file of known size
under `img/`: two plain images, one offered at three widths through `srcset`,
a `<picture>` with a 1x and a 2x source, a CSS background, one marked
`loading="lazy"` far enough down that it has not loaded at the top, and three
SVGs written into the page, none with an `xmlns` of its own: a bus, a bus stop
sign, and a map pin drawn with `<use>` from a `<symbol>` in a hidden sprite
elsewhere on the page and coloured by `currentColor`, which a standalone copy
has to bring with it.

`sticky.html` is pinned at every edge, the way a site pins its furniture: a
fixed header, a section row that sticks under it, a fixed footer bar, a chat
bubble and a cookie notice whose own script sets `overflow: hidden` on the
document element and holds it there until the notice is dismissed. Each
position is set in the stylesheet rather than inline, so a bookmarklet has to
read the computed value to find any of them, and an entry can read the inline
value each one is given back as. It is the page the clutter bookmarklets are
read on, and the one page whose own furniture covers its own text on purpose.

A fixture page is the right place for a bookmarklet whose job can be shown on
any page of the right shape: a run there needs no network and the page never
changes. A bookmarklet that checks the site's address before it acts does
nothing there, because the page's address is `https://fixtures.test/`.

### A page whose address stays out of the repository

```json
"url": "$EXAMPLE_PAGE_URL"
```

A url written as `$` and an upper-case name, which may open with an underscore,
such as a page on the reader's own network, is read from that environment
variable when the entry runs. The
address is never written down: every reason, `report.json` and `summary.txt`
names the variable in its place, and the parts of the address that identify the
page, such as an id in its path, are taken out of anything the page said. An unset
variable is a skip, not a failure, and a variable holding anything other than an
`http` or `https` address fails the entry.

### Signed-in sites: `auth`, `signedIn` and `TEST_BM_AUTH_LAUNCHER`

Some bookmarklets only do their work on a page behind a sign-in. **No sign-in
and no session is ever in this repository**, and `test-bm.js` never signs in or
starts a signed-in browser itself. An entry asks for one by site name, and a
module outside the repository, the sign-in launcher, provides it:

```json
"siteSpecific_Example_ShowTotals": {
 "url": "https://app.example.org/dashboard",
 "auth": "example-app",
 "signedIn": "#account-menu",
 "requires": ["table.totals"],
 "steps": [
  { "run": true },
  { "expect": { "selector": "#totals-panel", "visible": true } }
 ]
}
```

**The entry.**

- `auth` is a site name of lower-case letters, digits and hyphens, up to 40
  characters. Entries that share a sign-in share the name.
- `signedIn` is a selector only the signed-in page has, and it is checked before
  `requires`. A page without it, or one that lands on another origin, is a skip
  reading `signed out of <site>`, not a site-changed failure.
- An entry with `auth` is never scheduled, captures nothing, and runs in
  Chromium only. Each of those is a configuration error if the entry asks for
  it.
- It runs read-only. A `click`, `drag`, `fill` or `press` aimed at a form, a
  text area, an editable region or a submit control is refused before it acts.
- Nothing the page shows is written down. Its console messages and page errors
  are counted and not recorded, and `failure.md` gets only the selector or the
  message and the bookmarklet's own lines.

**The launcher.** `TEST_BM_AUTH_LAUNCHER` names it: an absolute path to an
ES module outside the repository. The module provides three functions, as its
default export or as named exports:

| Function | Called | Takes | Returns |
| --- | --- | --- | --- |
| `launch` | For each Chromium run of an entry with `auth`. Required. | `{ chromium, site, recordVideo }`: Playwright's Chromium browser type, the entry's `auth` name, and `recordVideo` as `{ dir, size }` for a `--short` run only (otherwise `undefined`). A launcher is free to ignore `recordVideo`. | A Playwright `BrowserContext` signed in to the site, or nothing when it has no sign-in for it. The harness opens its page in that context and closes the context when the entry ends. |
| `signIn` | Only by `node test-bm.js --sign-in <site>`. | `{ site }`, the site name and nothing else. | Nothing the harness reads. It opens the site for a person to sign in. |
| `signInState` | Once, at the end of a run in which any entry with `auth` got as far as checking `signedIn`. Optional. | An object of site names, each `true` when the run found it signed in and `false` when it did not. A site seen signed out once stays `false` for the run. | Nothing the harness reads. A throw is printed and changes no verdict. |

**When there is no sign-in, the entry is a skip.**

- With `TEST_BM_AUTH_LAUNCHER` unset, every entry with `auth` is a skip, so a
  machine without a launcher still runs everything else.
- A `launch` that returns nothing, throws, or returns something other than a
  browser context makes that entry a skip, with the reason.
- A variable that is set but wrong is exit 2 before any browser starts: a
  relative path, a path inside the repository, a file that is not there, a
  module that will not load, or one with no `launch`. `--sign-in` also needs
  `signIn`.

### A signed-in page on the reader's own network

A page on the reader's own network can need a sign-in too. The two sections
above fit together: the address comes from a url variable, and the sign-in from
`auth`. An entry for a bookmarklet that changes the image behind a status graph
on a self-hosted dashboard does both:

```json
"siteSpecific_Example_ChangeGraphImage": {
 "url": "$EXAMPLE_DASHBOARD_URL",
 "scheduled": false,
 "auth": "example-dashboard",
 "signedIn": "#account-menu",
 "requires": ["#status-graph"],
 "timeout": 45000,
 "steps": [
  { "run": true },
  { "expect": { "selector": "#status-graph[style*='background']", "count": 1 } },
  { "run": { "set": { "img": "sample-graph.png" } } },
  { "expect": { "selector": "#status-graph[style*='/static/img/sample-graph.png']", "count": 1 } }
 ]
}
```

- **The address.** `EXAMPLE_DASHBOARD_URL` holds the dashboard's page, such as
  `http://dashboard.local/#status`:

  ```bat
  setx EXAMPLE_DASHBOARD_URL "http://dashboard.local/#status"
  ```

  ```sh
  export EXAMPLE_DASHBOARD_URL='http://dashboard.local/#status'
  ```

  `setx` sets it for the shells opened after it. With it unset, the entry is a
  skip.
- **The sign-in.** `launch` is handed the site name, `example-dashboard`, and no
  address, so a launcher that signs in to it has to find the address itself;
  reading the same variable keeps it out of the launcher too. With no launcher,
  or one that has no sign-in for `example-dashboard`, the entry is a skip. A page
  that comes up at the dashboard's sign-in form has no `#account-menu`, so a
  signed-out run is a skip reading `signed out of example-dashboard`, never a
  failure.
- **Nothing on the device changes.** The entry asserts only `#status-graph` and
  its style. Nothing in it sends a command to whatever the dashboard runs.
- **The two paths.** The first `run` is the bookmarklet as published, which
  takes the graph's image away. The second sets `img`, as a reader would before
  saving the bookmark, and the last `expect` checks the address the bookmarklet
  writes into the graph's style, not that a file is served there.
- **Never scheduled.** `scheduled` stays `false`, because an entry with `auth`
  is never scheduled.

To open the same page by hand, in a chosen Chrome profile, use
[to-explorer](https://github.com/jhauga/to-explorer), a dev dependency that
`npm install` brings in:
`npx to-explorer --chrome [0-9]+ http://dashboard.local/#status`, where
`[0-9]+` is the profile's number.

### A signed-in run beside a fixture: `signedInRun`

An entry that is a check on a fixture page can hold a second run of the same
bookmarklet, on the page it is for:

```json
"siteSpecific_Example_HighlightRows": {
 "url": "fixture:table.html",
 "scheduled": true,
 "steps": [
  { "run": true },
  { "expect": { "selector": "tr[data-highlighted]", "count": 3 } }
 ],
 "signedInRun": {
  "auth": "example-app",
  "url": "$_EXAMPLE_PAGE_URL",
  "signedIn": "#account-menu",
  "steps": [
   { "run": true },
   { "expect": { "selector": "tr[data-highlighted]", "count": 3 } }
  ]
 }
}
```

- **It is checked as an entry of its own**, under `<name> (signed in)`. It has
  `auth`, or `"drive": "everyday"`, with `signedIn` and a `url`, takes no
  `scheduled`, and holds no `signedInRun`. A `deprecated` or `byHand` entry takes
  none.
- **The entry stays what it is**, so a fixture entry keeps `"scheduled": true`.
  `--scheduled` runs the entry only.
- **A run by name and `--all`** run the entry, then the signed-in run, as two
  results, each counted on the summary line. An entry with `skip` runs neither.
- **A signed-in run that skips**, for a sign-in, a wall, a variable that is not set
  or a launcher or driver that is not there, never changes the entry's verdict.
- **No short is recorded for it**: the short is the entry's.

### The everyday browser: `drive`, `personal` and `_TEST_BM_EVERYDAY_DRIVER`

Some pages never reach the harness's own browser: a site that answers an
automated browser with a bot check, or a page only the reader's own browser
profile shows. An entry with `"drive": "everyday"` runs in that everyday
browser instead. **`test-bm.js` never reaches it itself.** It hands the entry to
a driver, a module outside the repository, the way an entry with `auth` gets
its sign-in from the launcher:

```json
"siteSpecific_Example_HighlightRows": {
 "url": "https://app.example.org/inbox",
 "drive": "everyday",
 "personal": true,
 "signedIn": "#account-menu",
 "scheduled": false,
 "requires": ["table.rows"],
 "steps": [
  { "run": true },
  { "expect": { "selector": "tr[data-highlighted]", "count": 3 } },
  { "hover": "#row-handle", "via": "cdp" },
  { "run": true },
  { "expect": { "selector": "tr[data-highlighted]", "count": 0 } }
 ]
}
```

**The entry.**

- It is never scheduled, takes no `auth`, captures nothing, grants no
  `permissions` and names no `network`: the everyday browser is the reader's
  own, it is not run unattended, and the harness does not watch the requests a
  bookmarklet sends there. A bookmarklet that sends any is tested in the
  harness's own browser.
- Its `url` is a site's own `https` page, or a variable that holds one, never a
  fixture or the default. A variable that is not set is a skip naming it, one that
  holds anything but an `https` address fails the entry, and the driver's own
  reason is cleaned of the address before any of it is written down.
- It types into no prompt, and presses only keys that submit nothing: `Tab`,
  `Escape`, the arrows, `Home`, `End`, `PageUp`, `PageDown`, `Backspace` and
  `Delete`.
- It has no `select`, `answer`, `detach`, `attach` or `viewport` step, and no
  `clear`, `location`, `popup`, `download` or `requests` expectation. Each of
  those needs the harness's own browser.
- `signedIn` is a selector only the signed-in page has, which the driver looks
  for first. A page without it is a skip reading `sign-in wall`, since nothing
  here signs in.
- `"personal": true` marks a page that shows what the account holds, such as
  mail, chats or watch history. Such an entry names `signedIn`, and is kept to
  selectors, counts and states: no `withText`, no desktop input, and no
  expectation on `text`, the clipboard, `valueIncludes`, `matches` or a
  `check`.
- `via` on a `click`, `hover`, `drag`, `fill` or `press` says how the driver
  sends it: `"cdp"`, an event inside the tab, which reaches no other window, or
  `"desktop"`, the computer's own mouse and keyboard, for a page that answers
  only real input.
- `{ "check": "<name>" }` names a check the driver holds, in lower-case letters,
  digits and hyphens, for what no selector can say.
- **`requires` may name what the driver needs before the steps,** not only what
  the bookmarklet reads: the product block of a shop's page, say, so a page
  that came up as a bot check is a skip naming that selector rather than a
  failure further on.

Each of these is a configuration error before anything runs.

**The driver.** `_TEST_BM_EVERYDAY_DRIVER` names it: an absolute path to an ES
module outside the repository, with a `run` function as its default export or a
named export. Set it only for the run that uses it:

```bat
set "_TEST_BM_EVERYDAY_DRIVER=C:\Users\<user>\AppData\Local\example-driver\everyday.mjs"
node test-bm.js siteSpecific_Example_HighlightRows
set "_TEST_BM_EVERYDAY_DRIVER="
```

```sh
_TEST_BM_EVERYDAY_DRIVER="$HOME/.local/share/example-driver/everyday.mjs" node test-bm.js siteSpecific_Example_HighlightRows
```

| | What it holds |
| --- | --- |
| **`run(job)` takes** | `{ name, file, code, url, requires, steps, dialogs, timeout, settle, personal, signedIn, bookmarklets }`: `file` is the formatted file, `code` the one line the harness checked, and `bookmarklets` the `{ file, code }` of each bookmarklet a `bookmarklet` step runs first. |
| **It returns** | `{ verdict, reason, inputs, realRuns }`: `pass`, `fail` or `skip`; a sentence of the driver's own, never anything a page said, up to 300 characters; which input each entry step sent, as `[{ "step": 4, "via": "cdp" }]`; and how many real runs it made. |

- **Nothing else it returns is kept**, so nothing a page showed reaches
  `report.json`, `summary.txt` or `failure.md`. A failure's section says only
  the driver's reason.
- **With the variable unset, every everyday entry is a skip** reading
  `no everyday driver`, so `npm test` and the scheduled run are unchanged on a
  machine without one. A variable that is set but wrong is exit 2 before any
  browser starts, under the same rules as the launcher's.
- **A driver that gives no verdict** inside three times the entry's `timeout`,
  plus two minutes, fails the entry, and so does one that throws.

**What a driver must keep to.** How it reaches the everyday browser is its own
business, and nothing in the repository knows it. Whatever it uses, it:

- acts only in a tab it opened for the entry, and closes that tab when the
  entry ends, whatever the page asks;
- never signs in or out, submits a form, posts, sends, buys, or changes a
  setting;
- on a `personal` page, reads selectors, counts and states only, and takes no
  screenshot;
- holds no secret, and is never committed.

One way to open the entry's page in a chosen Chrome profile is
[to-explorer](https://github.com/jhauga/to-explorer), a dev dependency that
`npm install` brings in:
`npx to-explorer --chrome [0-9]+ https://app.example.org/inbox`, where `[0-9]+`
is the profile's number. The driver then needs its own way to act in that one
tab.

## Scheduling a run

A scheduled job calls two commands:

```sh
node test-bm.js --scheduled
node --test test/site.test.js
```

The first runs the bookmarklets marked `"scheduled": true`; the second reads
the deployed site. Neither waits for input and neither needs a window.

**Run both, whatever the first one does.** Chaining them with `&&` means a
failing bookmarklet hides a site that is down, which could then stay down for
as long as the bookmarklet stays broken. They also answer different questions
and carry their own exit codes, which the table below reads one at a time.

`test-bm.js` finds `JSFormatted/`, `test-bm.json` and `test-results/` beside
itself, so that command can start in any folder as long as it names the script
by its full path. `node --test` is given a path relative to the repository, so
the second command needs the repository as its working directory. `node` must
be on the `PATH` of the account the job runs as.

### Windows Task Scheduler

Point the task at a wrapper rather than at `node`, since there are two commands
to run. The wrapper below is the one under
[A notification keyed on the exit code](#a-notification-keyed-on-the-exit-code),
which does both and reports each.

```bat
schtasks /Create /TN "test-bm scheduled" /SC DAILY /ST 06:00 /TR "C:\path\to\test-bm-scheduled.cmd"
```

`schtasks /Query /TN "test-bm scheduled"` shows the task, and
`schtasks /Run /TN "test-bm scheduled"` runs it once to try it.

### cron

```sh
0 6 * * * /path/to/test-bm-scheduled.sh
```

cron's `PATH` is short, so write `node`'s full path (`command -v node` prints
it) in the script where cron does not find it.

### A notification keyed on the exit code

Each command's exit code says what happened, so a notification needs nothing
else.

`node test-bm.js --scheduled`:

| Code | Notify? | Why |
| --- | --- | --- |
| `0` | No | Nothing failed. Skips never fail a run. |
| `1` | Yes: a bookmarklet failed | A site changed, a bookmarklet broke, or a site would not serve the page at all. `summary.txt` and `failure.md` in the newest folder under `test-results/test-bm/` say which and why; a verdict opening `site answered` is the third of those and is worth running again later. |
| `2` | Yes: the run itself is broken | Playwright or Chromium is missing, `test-bm.json` was refused, or the harness itself stopped. The output says what to fix. |

`node --test test/site.test.js`:

| Code | Notify? | Why |
| --- | --- | --- |
| `0` | No | The site answered and every page it links opened. A page waiting for a Pages build is said in the output and is not a failure. |
| Anything else | Yes: the deployed site | A page the gallery links is missing, something of the site's own failed to load, one of its scripts logged an error, or nothing answered at all. The output names which. |

Point the task at a small wrapper kept outside the clone, such as
`C:\path\to\test-bm-scheduled.cmd`. `C:\path\to\notify.cmd` stands for whatever
reaches you: a mail client's command line, a chat webhook, a toast.

```bat
@echo off
cd /d "C:\path\to\bookmarklets"
node test-bm.js --scheduled > "%TEMP%\test-bm-scheduled.txt" 2>&1
set "_testBmExit=%ERRORLEVEL%"
node --test test/site.test.js > "%TEMP%\test-bm-site.txt" 2>&1
set "_testBmSiteExit=%ERRORLEVEL%"
if %_testBmExit% EQU 1 call "C:\path\to\notify.cmd" "test-bm: a bookmarklet failed"
if %_testBmExit% GEQ 2 call "C:\path\to\notify.cmd" "test-bm: the run could not start"
if %_testBmSiteExit% NEQ 0 call "C:\path\to\notify.cmd" "test-bm: the deployed site"
if %_testBmExit% EQU 0 set "_testBmExit=%_testBmSiteExit%"
exit /b %_testBmExit%
```

The site check runs whatever the first command returned, and the wrapper's own
exit code is the bookmarklet run's unless that passed, in which case it is the
site check's. With cron, the same as a shell script, run by the cron line:

```sh
#!/bin/sh
cd /path/to/bookmarklets || exit 2
node test-bm.js --scheduled > /tmp/test-bm-scheduled.txt 2>&1
code=$?
node --test test/site.test.js > /tmp/test-bm-site.txt 2>&1
site=$?
if [ "$code" -eq 1 ]; then
  mail -s "test-bm: a bookmarklet failed" admin@example.com < /tmp/test-bm-scheduled.txt
elif [ "$code" -ne 0 ]; then
  mail -s "test-bm: the run could not start (exit $code)" admin@example.com < /tmp/test-bm-scheduled.txt
fi
if [ "$site" -ne 0 ]; then
  mail -s "test-bm: the deployed site (exit $site)" admin@example.com < /tmp/test-bm-site.txt
fi
[ "$code" -eq 0 ] && code=$site
exit "$code"
```

## What `npm test` runs

```sh
npm test
```

Six stages, in order, each run only when the one before it passed:

| Stage | Command | What it proves |
| --- | --- | --- |
| `test:harness` | `node --test test/harness.test.js` | That `test-bm.js` itself gives the right verdict. |
| `test:pages` | `node --test test/pages.test.js` | That the practice pages are fit to show a reader. |
| `test:gallery` | `node --test test/gallery.test.js` | That the deployed gallery and the pages it frames behave. |
| `test:install` | `node --test test/install.test.js` | That `install.html` offers every bookmarklet, and offers the code `test-bm.js` ran. |
| `test:paste-ready` | `node --test test/paste-ready.test.js` | That an answer copied as a bookmark is a bookmark that opens. |
| `test:bookmarklets` | `node test-bm.js --all` | That every bookmarklet still works where its entry says. |

`test:site` is not among them, and `npm test` needs no network until its last
stage. See [Checking the deployed site](#checking-the-deployed-site).

### `test:harness`

Runs `test-bm.js` against the fourteen bookmarklets in
`test/fixtures/bookmarklets/`, each carrying one defect or none, with their own
configuration in `test/fixtures/test-bm.json`. `TEST_BM_JS_DIR` and
`TEST_BM_CONFIG` point the harness at them; nothing else sets those two. Each
test asserts the verdict and the reason the harness gives, so what is checked
is the harness rather than a copy of its reasoning.

It covers the one-line parse both ways, line comments, percent escapes,
missing semicolons,
the refusals of anything that could pass for malicious, the `network` rule,
fixture pages, signed-in entries, `--capture`, `--short` and its 15 second
cut, `failure.md`, `matches`, `clear`, urls held in a variable, `set`,
`answer`, `detach` and `attach`, `viewport`, `show`, both engines, the `bookmarklet`,
`hover`, `drag`, `storage` and clipboard shape steps, everyday entries, and
`deprecated` and `byHand` entries, which no command runs. It also covers what
a host refused to one of the bookmarklet's own requests, which leads the verdict
and `failure.md` ahead of the selector that never appeared, and the spread a
batch gives the entries naming one host.

No test here reaches a real sign-in or the everyday browser. Every run clears
`TEST_BM_AUTH_LAUNCHER` and `_TEST_BM_EVERYDAY_DRIVER` unless the test sets
one, and the tests that set them point them at stubs that sign in to nothing
and open nothing. The tests that need ffmpeg or Firefox skip themselves,
with a reason, where it is not installed.

The stills reading is the one test here that records real video and reads the
GIF back, so what it measures depends on how loaded the machine is: Chromium's
screencast hands over frames only as fast as it is let, and a page's own timer
can be starved past the end of the clip. It **records the run once more before
it fails**, and only a second disagreement is a failure. The failure then names
both attempts, so a reading that failed twice is told from one that failed once
and passed, and nothing about what it asserts is loosened to get there.

### `test:pages`

The pages under `test/fixtures/pages/` are two things at once: the fixtures
`test-bm.js` runs against, and the practice pages the deployed site links to.
`test-bm.js` proves the bookmarklets still work on them, and the harness tests
prove the harness reads them correctly. Neither says the pages are fit to show
anyone, and **`test/pages.test.js` is what keeps the practice pages fit to show
a reader.**

It renders the fifteen practice pages at 1280, 880 and 400 pixels wide and checks
that:

- every page is served, titled, and has exactly one `h1`, and no page skips a
  heading level;
- no page scrolls sideways, and nothing a page floats over itself covers the
  text under it. `sticky.html` is the one page named as an exception, in
  `COVERS_ITSELF`: its pinned bars are over its words on purpose, since that is
  what `dom_Clutter_RemoveStickyElements` is run on, and a reading of its own
  holds it to covering something at every width, so a page that stopped
  covering anything fails as loudly as a page that started;
- every table has a header row, and a caption where a reader reads it as
  content;
- every form control has a visible label tied to it;
- every page links back to the index, every page the index lists resolves, and every page the
  index lists carries the `Try these on this page` box the index promises it does;
- the pages' own scrolling boxes, captions, readouts and keyboard stops behave
  at each width;
- the practice form's pair of fields is still a pair where it is meant to be
  one. A breakpoint is only read at the width it is set to, and the three widths
  above are 1280, 880 and 400, so a pass of its own loads `form.html` at **560
  and 559 pixels wide**, one context each, and reads `.field_row` either side of
  the line: two grid tracks with its cells side by side at 560, one track with
  them stacked at 559. A `max-width` query matches the width it names, so until
  12.20.2026 the rule read `max-width: 560px` and the pair collapsed *at* 560
  rather than below it - a pixel from what the rule's own comment said, and two
  cells of 240 pixels given up at a width where the longest value either holds
  measures about 170. Both the computed tracks and where the cells paint are
  read, because a rule that still says two columns can still stack them;
- a bookmarklet's own overlay stays off the text it is working on. Everything
  above reads the pages as they are served, and a panel or a button a
  bookmarklet adds exists only once a reader has run one, so a later pass runs
  the two clipboard bookmarklets on the code blocks page from the code a
  bookmark would run and reads where their elements paint: each added copy
  button against every glyph run of the block it was given to, and the quote
  panel against every on-screen rectangle of the selection, once with a line
  selected and again after the key that copies it. Two defects of that shape
  shipped before this reading existed, each doing exactly what its `test-bm.json`
  entry said on top of the code it had just acted on;
- a panel seated in a corner leaves the page's own controls reachable. The
  reading above asks where a panel paints; this one asks what it takes, which
  is a different question. A further pass runs `dom_Edit_ToggleDesignMode` on the
  article page, `dom_Clutter_RemoveStickyElements` on the pinned-bars page,
  since 12.20.2026, `dom_Clutter_ReaderView` on the article page, and since
  12.25.2026, `dom_Text_WordCount` on the article page,
  at the same three widths, each at rest and again at the end of the page,
  where the first two panels and both footer links are on screen together, and
  checks four things: every control the panel's box covers is still the element
  `elementFromPoint` answers at the centre of each rectangle it paints, every
  line of the panel fits the panel's own border box rather than only the
  window, each of the panel's own buttons answers at its own centre, and every
  line of words starts at the panel's own content edge, read as the line's first
  glyph run rather than as the box holding it. The fourth was added on
  12.25.2026 with the word count panel's row, because a line's box is the whole
  of the panel's face whichever way the words in it are aligned: that panel
  aligns its own last line, its three buttons, to the right edge it is seated
  against, and every line of words asks the left alignment back one line at a
  time, so a line that stopped asking would read down the panel's right edge
  while the band stayed where it is and every other reading here passed. The
  hit tests walk the shadow roots, because `document.elementFromPoint`
  retargets to the host and so never names an element inside a panel. Both
  bookmarklets had this defect, and only one of them was known: the first was
  found by hand in a UI/UX review and fixed before the reading existed, and the
  second was found by the reading on the day it was written. A panel that
  merely covers a link and one that swallows its click look the same to every
  other check here. The word count panel is the third to have had it, and it was
  found by hand in a UI/UX review rather than by the reading, because its row
  was added on 12.25.2026 and nothing here had read the panel until then: its
  three buttons were the panel's last line and so its bottom band, and they
  started at the panel's left edge, where the article page lays its prose column
  and its footer link, so at 880 and 400 pixels a button answered at a link's
  own centre. A row may also ask for a **third stop**, and the reader view
  is why: it hides everything beside the article it found, so it leaves the
  pinned-bars page's and the article page's footer links off the page
  altogether, and at rest and at the end of the page it covers nothing at any
  of the three widths. A row asking for one gets a stop that scrolls a control
  of its own page until that control's centre is inside the panel's band, and
  the stop is held to having found one: where a control could be brought it was
  brought and the panel covers one, where none could the panel is held to
  covering none at any stop, and the row as a whole has to reach a covered
  control at one width or it reads nothing the two stops above it do not. A
  document scroll moves nothing sideways, so the band's own left and right
  edges are what decide: at 1280 pixels the reader view leaves a 680 pixel
  column centred, whose right edge stops at 980 against a panel starting at
  916, and no link in the column has a line box centred in the 64 pixels
  between them - which is a fact about the page under the panel rather than a
  stop nobody took, and is read as one;
- and the panels under a real mouse, which is the one thing the
  reading above cannot make. The clicks are the two panels of 12.13.2026; the
  drag and the toggle are taken for every seated row, the reader view's
  included. `document.elementFromPoint` says which element
  *would* answer a point, and on the article page that is the footer link
  whether a click there puts the caret in the link or in the page's heading, so
  the hit test cannot tell a click a panel handed back from one it took. A last
  pass presses the mouse at the same points, at 1280 and 400 pixels wide, and
  reads what the page did: the caret lands inside the covered footer link and
  inside the prose under the badge, four typed keys read back on the badge's own
  count line, the badge's `Done` and the `Esc` key each leave design mode off
  with the typed words kept, the pinned-bars page's notice is dismissed by its
  own button under the panel, that panel's three buttons each answer, its footer
  bar's link reaches the index, a drag across each panel's heading takes
  nothing of the panel, and four runs of each leave the page with no panel on
  it. Two baselines are what make the caret a reading rather than an assumption:
  the same click on the article page as it is served follows the link, and the
  same click with design mode switched on by hand and **no panel anywhere on the
  page** does not - an editable document places a caret rather than following a
  link, so a seat over a link costs the click and design mode costs the
  navigation, and only the first of those is a bookmarklet's to give back. The
  cover is asserted wherever a reading rests on one - at both widths for the
  footer link and for the prose under the badge, and at the one width the panel
  covers the notice's button - so a fixture edited until no panel covers those
  fails here rather than passing while clicking at nothing. The footer bar's
  link asserts no cover, because the sweep un-pins that bar into the end of the
  document, where the panel is beside the link rather than over it at either
  width: what that click reads is that the sweep left the link working.

Since 12.24.2026 a pass of its own reads the two panels of
`dom_Create_TermDefinitionFlashCards` on the glossary page, and they are the first
here that the seated-panel readings above cannot hold. The picker lays a
**transparent glass over the whole window** to catch the pointer, so its shadow
root opens with the glass rather than with the panel - which the reading above
would have taken for the panel, that being the root's first child - and then every
control of the page answers as the host, which for a seated panel is exactly the
defect that reading exists to find. The deck Done builds is a layer centred at the
top of the window, and the picker is gone by the time it opens, so the two are
never on the page together.

What separates a modal layer from a panel that swallows a click is **a pair of
clicks at one point**, and that is the reading this pass is built around. At each
of the three widths the glossary page's one footer link is scrolled into view and
clicked at its own centre with the mouse, twice: while the picker is up the
browser stays on `/glossary.html`, and once `Esc` has taken the host away the same
click at the same point reaches `/index.html`. The locator is not used for either,
because the glass covers the control and a locator's actionability check refuses
the click the reading is about making. Beside that, every control on screen is
hit-tested rather than only the ones the panel's box covers: a layer answers for
the whole window, and the picker's own box reaches almost none of it - at 1280 and
880 pixels it covers no control of that page at all.

Four more things are read of the pair:

- **Both panels paint inside their own box and inside the window** at the three
  widths, with each seat and each cap pinned. The picker is sized by its own
  longest line under its 330 pixel cap - the same width at every reading, which is
  the half of a cap a figure alone does not say - and seated 12 pixels from the
  bottom right; the deck is `min(420, 90vw)`, so 420 at the two wide widths and 360
  at 400, fixed 40 pixels from the top and centred to the pixel.
- **A part whose computed display is `none` is skipped.** The deck's back face is
  one until the answer is shown, and it is a zero box at the window's own origin,
  so reading it against the panel's border box would report a line outside a panel
  that paints no line at all.
- **The deck covers no control of its page**, its own five buttons each answer at
  their own centres, and the footer link beside it is followed - which is the
  ordinary seated-panel reading, made of the panel that is not modal.
- **The colours** of both panels and of the pick label, in both schemes. Both fix
  `#f6f8fa` on `#161b22` with a `#30363d` edge and read no scheme, and the label
  the picker paints over the page is `#fff` on `#1f6feb`. The surface behind the
  picker is found **through** the layer with `elementsFromPoint` rather than under
  it: every point the glass covers answers as the transparent host, so a walk up
  from there reports no colour at all behind an edge the page plainly paints
  something behind.

Since 12.26.2026 a pass of its own reads `dom_Search_FindAndReplaceText` on the
article page and on the form page, at the three widths in both schemes, and it is
the first panel here holding **parts a reader types into and ticks**. The seated
rows cannot hold it either, for a reason of its own: that reading sorts a panel's
children into buttons and lines of words, and a text field carries no text node at
all, so both of its boxes read as lines with no words and are passed over, while
each option row keeps its words inside a label that opens with a checkbox, 19
pixels into the row rather than at the panel's content edge. So the parts are named
by kind and read by kind, and what each kind owes is its own - a line of words
starts at the content edge, a field's border box starts there with its words one
padding in, and an option row's label starts there with its words past the box the
label holds. Beside that the pass presses each of the four buttons on a page of its
own, because the four do not commute; toggles each option label twice, so a label
that turns its box on is told from one that toggles it; types a word into the Find
box on the form page and reads the page's own two fields back unchanged; reads the
longest sentence the status line can say against the panel's cap; and clicks the
footer link under the panel for real, on the page as served and again with the
panel up.

**What that panel costs the page under it is the one exception this file states**,
and it is stated rather than enforced. The panel gives its box `pointer-events:
none` and asks them back on each of its eight controls, and the box half of that
holds everywhere: sampled on a grid at every point of the box the panel paints no
control on, every point answers the page, at both pages, all three widths and both
schemes. The control half cannot. A field has to answer at every point of itself or
nothing can be typed into it, and this panel's two fields are 314 pixels of border
box on a 330 pixel face with its four buttons spanning 236 of it, so a control of
the page whose own centre falls on one of them loses the click a reader aimed at
it. No alignment answers that - the band is already seated the way
`dom_Text_WordCount` was changed to seat it, and choosing a clear corner, which the
form panels do, is ruled out at 400 pixels where the panel is 352 of a 400 pixel
window.

So the rule the seated rows are held to - no panel takes a click aimed at a control
of the page under it - is replaced for this panel by its bounded form, and both
halves are read. **Every control of the page is read**, not only the ones the box
covers, and one may be lost only where one of the panel's own controls is painted
over its centre; a control lost anywhere else is a failure, and a different one
from the grid above, which a control small enough to sit between two samples would
pass. **The three that are lost are pinned** with the part that answers for each:
the prose column's "stop table" link to the Count button at 880 pixels on the
article page, the page's own email field to the Replace with field at 880 on the
form page, and its name field to the Replace all button at 400 there, which is the
sharp one of the three - a click a reader aimed at a form field runs a replace
across the page, undone by the one `Undo` the panel's own count then offers. Three
controls is the whole of it: the readings are taken in both schemes and at two
scroll positions, so six of the twenty-four rounds name one and the other eighteen
name none, and at 1280 pixels the panel covers no control of either page. **And the
geometry that costs them is read beside it**: each field exact at its 314 pixels,
the band a ceiling at 236 starting 88 past the content edge. A band or a field that grows takes a fourth control and fails the pinned set;
one that shrinks frees one of the three and fails it too, so the figures in the
file are answerable to the panel rather than a note somebody wrote down once.

Since 12.28.2026 a pass of its own reads `dom_Parse_PrettyPrintJson` on
`api.json`, at the three widths in both schemes, and it is the first thing here
that is **not seated anywhere**. It is a full-viewport sheet over the page with a
scroller of its own, so none of the readings above describe it: there is no seat
to take, no band for a control of the page to fall under, and no corner to
measure an inset from. A control of the page being out of reach under it is what
a sheet is rather than a defect, which is why no seated reading is taken of this
one.

What a sheet owes instead is that it covers what it claims to cover and that the
response is readable inside it. `api.json` is served as JSON so the browser draws
the body as one `pre` of raw text, which is the page a reader runs this on, and
the fixture types map carries `.json` for that reason alone: it is the one
fixture there that is not a page anyone practises on.

Six things are read of it:

- **The sheet covers the window**, at every width and in both schemes, and a grid
  of twenty-five points over the window answers the host at every one of them. A
  sheet inset by twenty pixels fails this rather than passing while the response
  shows at its edges.
- **The wheel over the tree scrolls the tree only.** The reading is worth taking
  only while the page behind has something to scroll, so it asserts that first:
  the raw response is 961 to 976 pixels of text in a 720 pixel window at the
  three widths. The wheel is then turned over the middle of the tree, hard to its
  end, and four more times against the stop, which is where a tree that does not
  contain its scroll hands the rest to the page behind it. With
  `overscroll-behavior: contain` taken out of the file the page behind ends at
  241 pixels and the reading fails, which is what makes it a reading.
- **The toolbar wraps rather than overflowing.** The search box is a fixed 220
  pixels and four buttons sit beside it, measured in whatever font the browser
  has, so the line grows as the window narrows: one line at 1280 and 880 pixels,
  two at 400, where the search box and `Expand all` sit above `Collapse all`,
  `Copy` and `Done`. Nothing is pushed past the toolbar's content edge at any
  width, and the box still shows the whole of a word typed into it. What that
  wrap costs the tree is read beside it as a ceiling: the toolbar is 128 pixels
  of 720 at the two wide widths and 153 at 400, and the tree keeps a scroller of
  its own under it at all three.
- **A row's own line.** Every row sits on a 16 pixel step, and the deepest rows
  of this response are four levels in, at 64. The one value long enough to wrap
  does so at 400 pixels and at no wider width, and where it wraps to is the
  reading: its own row's content edge, which is the marker column, and not the
  sheet's content edge ten pixels from the window. A value that wrapped to the
  sheet's edge would leave the response's shape unreadable, because a row's depth
  is the whole of what says where it belongs.
- **A wrapped row still reads as one row.** Two cues separate a row's second line
  from the row under it, and the leading is the smaller of them: a row's own
  lines sit a line-height apart, 18 pixels, and the next row's first line sits
  that plus the one-pixel pad each of the two rows carries, so two pixels is the
  whole of what the spacing says. What a reader reads by is the colour and the
  marker column - a wrapped line carries its value's own colour and no marker,
  while every row opens with a marker and a key in the key colour - and both are
  asserted.
- **A branch line is told from a leaf line without clicking one.** A branch
  carries a marker and a pointer cursor; a leaf carries an empty span of the same
  12 pixels, so the keys of both line up, and a default cursor.

**One reading is taken and deliberately not asserted**, and it is written here
rather than left in a log. Every colour the sheet paints words in reads on its
face: the key green, the string blue, the number blue and the boolean orange all
clear 9.7:1, and the grey clears 6.15:1. But that grey is four things at once -
`null`, the container summaries, the punctuation and the markers - so `null` is
the one value kind drawn in the colour of the colon beside it, at 1:1, and the
only one a reader cannot pick out by colour alone. Nothing is unreadable, so an
assertion that the two greys differ would be red on a panel that works, and one
that they match would pin a defect as correct. The figures are written down
instead.

A last pass leaves the suite's three widths behind and reads the six `media_`
bookmarklets that `footage.html` is the practice page for - playback speed,
force picture-in-picture, loop section, frame step, grab frame and list media
sources - at **648 by 648 pixels, the viewport `--short` records a short at**.
That is where most of these readouts are ever seen, and until 12.16.2026 it was
the one size nothing measured. `test-bm.json` pins each readout's words, its
`data-` attributes and its count, and the harness tests pin that `--short`
records at 648x648; neither puts the two together, so a cap raised, an inset
dropped or a longer sentence would have been found in a posted video rather
than in a test.

The reel is played and paused through the page's own button first, as those
entries' own steps do - it gives the player a frame to read and it scrolls the
player into view - and then each bookmarklet is run from the code a bookmark
would run. Of the readout it leaves, the pass reads four things:

- it is `position: fixed`, 12 pixels from the top and 12 pixels from the right
  of the window, and its whole box is inside the frame;
- it paints inside the cap its own file asks for. The cap is read twice: the
  figure, against the one the test names, so a cap raised is read as raised -
  a readout capped at 600 pixels would still be inside its cap and would leave
  36 pixels of a 648 pixel frame; and what that cap allows the box to paint,
  **computed from the page's own `box-sizing` rather than from the figure**.
  `footage.html` sets `border-box` on everything, so a note capped at 340
  pixels paints 340 and sits exactly at its cap, while the same note on a page
  that leaves `content-box` paints 360 - the cap plus its own padding - and is
  still behaving. A reading written as "at most 340" would pass on this fixture
  and call the first practice page added without that stylesheet a defect;
- every glyph run of its text ends inside the readout's own content edge, which
  is its border edge less its padding: a box that stops at its cap can still
  have a word painting on the page rather than on the face it was written for;
- and the page is no wider after the run than before it, read at 648 pixels
  both times, so a readout that stopped being fixed is told apart from a page
  that was already scrolling sideways at a width nothing else here reads.

Three of the six ask for no cap at all and are sized by their own longest line;
the other three are held to 340, 320 and `calc(100vw - 24px)`. Each readout's
own sentence is pinned too, so one that stopped saying what it did fails here
rather than being filmed saying nothing.

Six more `media_` readouts answer somewhere other than `footage.html`, and
nothing read any of them at a short's size until 12.17.2026. A second pass
reads those at 648 by 648 as well: element bounds on `article.html`, the
recording frame on `scroll.html`, the gallery, the copied image list and the
SVG export panel on `images.html`, and the profanity filter badge on
`captions.html`. Each has a row naming the page its `test-bm.json` entry opens,
the steps that entry takes to bring the readout up, the seat it asks for and the
cap its file asks for, and the four readings above are made of each - with two
differences that the first six never needed. Seven rows read the six: element
bounds has one for each of its note's two seats, as below.

- **The seat comes from the row rather than from the top right.** Three of
  these six fix themselves 12 pixels from the *bottom* right, and the gallery
  is a dialog inset to all four edges at once, so at 648 by 648 it is the whole
  frame with nothing of the page beside it. One seat for all twelve would call
  four of these a defect and read nothing about the two it happened to fit.
- **A row may name a glyph that is meant to be outside.** The profanity
  filter's fold button sits half out of the badge's own top right corner by
  design, a minus in a white ring, so that one run is named in its row rather
  than the content-edge reading being loosened for everything.

A row also says whether its readout holds more than it shows, and the gallery
is the one that does: its six tiles stand taller than a 648 pixel frame, and
the browser a short is recorded in paints no scrollbar anywhere to say so, so
nothing on screen tells a viewer there is more. Reading it from the row means a
gallery that started fitting, or a note that started overflowing, fails here
rather than passing a seat and a cap that both still hold.

The element bounds row reads one more thing, because that bookmarklet draws two
elements rather than one: a hint fixed in the top left and a label naming the
hovered element's size. The hint is added to the page after the label, so it
paints over whatever of the label is underneath, and until 12.17.2026 the label
dodged only the top of the window. An element whose own top was 24 pixels - the
`h1` of `article.html`, which is the element the entry hovers - put its label at
the very top of the window and inside the hint's band, where half the figure was
painted over. `document.elementFromPoint` cannot see any of this, the whole pick
being `pointer-events: none`, so the reading takes the label's glyph runs from
`Range.getClientRects` and holds them against the hint's box.

The element bounds bookmarklet is read through **two rows rather than one**,
because the note it leaves when the pick ends has two seats and a row holds
one. Both open `article.html` and both are read at 648 by 648; what differs is
the element each picks, and that is what decides where the note goes:

- `header.page h1`, which runs 32 to 616 at a top of 24, **moves the note to
  the bottom right corner**. Until 12.18.2026 the note took the top right
  corner whatever it was naming, and there it covered 54 per cent of that
  heading - a viewer read the first four words and the rest was behind the
  sentence about it.
- `footer.page`, once the page has scrolled to it, **leaves the note in the top
  right corner**, which is clear of it. The bottom right corner is not: it runs
  276,582 to 636,636 and the footer runs 0,593 to 648,648.

Each row also holds the note's own box against the box of the element it names,
so a note standing over its subject fails whichever corner it is in. The second
row is what makes the pair worth having: a note that moved for every pick
rather than for the picks that need it passes the first row and fails the
second one twice over, on the seat and on the overlap, where one reading of the
heading alone would have called it fixed.

The label is read **three times in the first row's visit**: once as glyph runs
against the hint, as above, and twice more as a seat. `main h2` and the footer's
own link are hovered before the click the row already makes, and each is
asserted to carry its label exactly 24 pixels above itself. That seat is the one
the label keeps for every element clear of the hint, and the glyph-run reading
exercises the single element whose seat moves, so without these two a change
that put every label below its element, or dropped them all beneath the hint,
would have passed while moving the label on every page.

### `test:gallery`

`index.html` and the five pages it frames from `examples/` are the whole of the
deployed site, and `test:pages` covers `test/fixtures/pages/` only, so until
11.20.2026 nothing opened either. **`test/gallery.test.js` is what keeps the
deployed site honest**, the way `pages.test.js` keeps the practice pages fit to
show a reader.

It serves the repository root on an origin of its own, so the frame shares the
origin of the page framing it as it does on the site, then leaves the gallery
alone for thirty seconds with one ordinary anchor appended to its navigation and
checks that:

- the slide show is still advancing, so the two guards below cannot pass by
  standing still;
- it adds no session history entry of its own, so Back leaves the page rather
  than rewinding the show;
- it steps the example links alone and never navigates the top level, so a link
  added anywhere on the page cannot send a reader off the site.

Then it opens each of the five examples directly, at 1280 and 390 pixels wide,
as a reader reaches one from a bookmark or a link, and checks that each is
served, renders in standards mode, names its language, skips no heading level,
names its own subject in its title and its one `h1`, does not scroll sideways,
and keeps any table inside a scrolling box of its own - a box that is a keyboard
stop, announced as a region, only where it has something left to scroll, so the
columns held out of view can be reached without a pointer.

Then it measures the ring that stop is drawn with, **as painted rather than as
declared**, on every example and width whose box is a stop, once in each colour
scheme. A clip of the box is shot focused and shot again with focus taken off it
at the same scroll position, and the two are differenced inside a page of its own,
where a canvas is the PNG decoder: only focus changed, so every changed pixel is
the ring and what the second shot holds under those pixels is the page behind it.
The contrast between the two has to reach the 3:1 WCAG 1.4.11 asks of a focus
indicator. A declared colour cannot say what surface it landed on, which is the
whole reason this reading exists: each of these five carried a background on its
body that propagated to the canvas and no `color-scheme` meta beside it, so it
was painted near-white whatever a reader's scheme asked for, and a dark branch
that recoloured the ring alone read 2.42:1.

Its companion asserts the opposite of what it asserted then. The five were
brought in step with the bookmarklet on 12.02.2026 and carry the meta and the
dark block now, so each darkens with the reader: the reading is that the page
behind the box is two surfaces rather than one read twice, that the dark scheme
paints the darker of them, and that the ring carries a colour per surface -
`#0969da` on the rgb(249,250,250) light paints and `#58a6ff` on the
rgb(19,20,20) dark paints, the same pair [`test:paste-ready`](#testpaste-ready)
reads off the page the bookmarklet writes. Both halves are held, and neither
stands for the other: a page that stopped darkening would leave the dark colour
on a light surface, and a page that darkened while one colour served both is the
same defect from the other side.

That ring is read a second time on the page as `index.html` frames it, which is
how the deployed site shows it, and that reading is split by side: a frame paints
nothing outside its own rect, so the frame edge is the one thing that could take a
side of the ring away, and a mean colour over the whole clip reads the same whether
four sides were painted or three. A side is held to the 3:1 only where the ring's
reach lands inside both the frame's rect and the shot.

The byline block in the corner of each saved page is read twice over, and on
both the standalone page and the framed one, because the block's own words are
the one thing on the page the overlay reading above cannot see: it skips every
run inside the block as the block's own text, which is what the block is for.
So the block's runs are measured against the block's painted box, where nothing
may end past its right or bottom edge, and against the `h1`'s runs, where
nothing may overlap at all. The framed reading is not the standalone one over
again: the frame is 330 pixels of a 390 pixel viewport and lays the example out
in 328, so a label that fits the block standalone can still leave it in the
frame, which is how the deployed site shows it.

A third reading answers a different edge: whether the label lands on the curve
the block is clipped by while still inside it. It steps the example's own layout
width from 320 to 1600 pixels, a pixel at a time, on all five pages, and solves
the corner at the lowest pixel of each glyph run. Three figures in that are easy
to take from the wrong place, and taking any of them from the wrong place reads a
label the clip is visibly biting into as clear of it:

- **the box.** `overflow: hidden` clips along the padding box, not the border
  box, so the block's 2 pixel border is 2 pixels the label may use;
- **the radius.** The curve the clip follows is the border-box radius less the
  border width, and its two axes part company where the borders differ;
- **the scaling.** CSS scales every radius on a box by one factor when a pair of
  them overruns the side they share, so the 80 pixels the style sheet asks for is
  not what a reader sees on a block narrower than that - which this one is, being
  a share of the page wide, below about 400 pixels of page.

Read against the border box and the declared radius instead, a label the clip was
taking the end of the final letter off came out 0.3 pixels clear.

A pixel at a time rather than at the widths already read, because the band is ten
widths wide: the label just fits on one line at 840 to 849 pixels and at 1191 to
1199 pixels of layout width, and nowhere else between 320 and 1600. The two
readings above are taken at 390 and 1280, and both bands sit between them. All
five pages rather than one, because the rule lives in the bookmarklet and is
copied inline into each page, so a copy left behind is what this catches - and it
would pass the two readings above, which stand outside either band. The whole
sweep is 1281 widths a page and reads in about a second each.

A fourth reading is of the block rather than of the label on it, added on
11.27.2026. The other three all answer where the label sits; this one answers
whether the shape the label is written on reads against the page beside it. The
block is `background: #000` behind a `2px solid black` border with an 80 pixel
bottom-right radius, so the border is its whole outline, and that outline is held
to the same 3:1 the ring is - the rounded corner is the shape of the badge, so
losing the border loses the shape, however well the white label on it reads. The
border's colour comes out of the CSSOM and the canvas beside it out of a pixel,
for the reason the ring reading gives: the body is half the page wide and centred
and the block is fixed to the left, so the top right corner is the one place the
canvas shows on its own. On a near-white canvas black reads 20.08:1; on the
rgb(19,20,20) the bookmarklet paints in dark it read 1.14:1, which is what put
`#6e7681` and its 4.02:1 in the dark block of the bookmarklet on 11.27.2026.
Since 12.02.2026 the five darken too, so that is a reading of both surfaces here
as well as in [`test:paste-ready`](#testpaste-ready).

A fifth reading is of the mark on the badge's disc, added on 12.03.2026, and it
is a pixel count rather than a ratio because there is no text run inside the disc
to measure and the block's border still passed its 3:1 while the mark was gone.
The icon is a `<path fill='currentColor'>` on an `svg` carrying
`background: white`, so its fill comes from the inherited colour - and the
`color-scheme` meta the five gained on 12.02.2026 is exactly what lets a browser
flip that. The fill then computes `rgb(255,255,255)` and reads as a colour like
any other, while the disc a reader sees is blank. So the svg's own box is shot in
each scheme and the pixels inside the circle inscribed in it that differ from the
colour the disc is painted are counted: 758 of 1517 where a reader can see the
mark, and 0 of 1517 where it is painted in the disc's own white. `color: #000` on
`div[data-side='1'] svg` is what pins it, as the bookmarklet's own sheet has had
it since after these five were saved.

The keyboard readings press a key until the box has come to rest rather than a
fixed number of times. Chromium carries 40px a press and animates it, and a
press sent while the last one is still animating is coalesced rather than
queued, so a count of presses measures the machine as much as the box: twenty
five sent back to back carried the whole 474px on one run and 160px on the next,
with nothing changed between them.

Then it reads the gallery page as a page in its own right, which is what the
11.23.2026 batch of gallery work is guarded by. One load serves most of it,
because every reading is of the same unchanged page:

- the parts a validator and a phone need: `lang`, a `width=device-width`
  viewport, a description, the repository's own `favicon.png`, a `title` on the
  frame, no obsolete `frameborder`, no inline handler left anywhere, and a
  `<title>` and `<h1>` that read the same;
- the navigation against the frame at 1280, 1024 and 390 pixels: that the two
  are never laid over each other, that every example link is the thing under
  the pointer at its own middle, that no link's words are clipped, that the
  page never scrolls sideways, and that the navigation stacks above the frame
  on the phone width and sits beside it on the desktop one;
- that Tab reaches the five example links in the order the navigation lists
  them, each drawn with a ring `:focus-visible` says is there;
- that the frame is sized to the example it is showing rather than to the one
  before it, read as the tallest of the five and then the shortest, against the
  height of the page inside the frame plus the frame's own border - a border
  box takes those two pixels out of the viewport the example gets, and an
  example scrolling inside the frame by exactly that much is the defect;
- that the page says what the examples are: the bookmarklet that saved them by
  name, its gist, its short, and the repository;
- that the `<code>` and the `<kbd>` in the Installing one paragraphs are drawn
  as marks rather than as prose. The page opens with
  `* { font-family: sans-serif, system-ui, helvetica; }`, so a mark with no rule
  of its own computes to the body's own face at the body's own size with no
  surface and no padding - legible at 21:1, and marked as nothing. Both now
  carry the monospace stack `install.html` names for its file names and the wash
  the saved pages paint inline code with, and the `<kbd>` carries a border the
  `<code>` does not: a key is drawn as a key, and a box around an address reads
  as a box;
- that it lists the thirteen practice pages with what to try on each;
- that the open example is marked with `aria-current`, and that nothing on the
  page still carries the `data-active` the style sheet alone used to read;
- that the address bar names the example a reader is looking at, that two
  choices add two history entries and no more, that one press of Back returns
  to the example chosen before, and that the gallery opened on an example's own
  address shows that example;
- that the page's script raises nothing over a run that opens it, resizes it
  three times, walks it with Tab and clicks through it.

Two readings of 12.03.2026 are of the gallery page in the reader's own colour
scheme, which nothing had read. `index.html` declared no `color-scheme` and put
no background on its body, so the browser painted it light whatever a reader
asked for - and from 12.02.2026 the five examples it frames darken, which left a
dark reader a white page of black prose framing a near-black example, with
`install.html` beside it white too. Neither page's own surface was read anywhere,
so the whole suite passed on it.

The first opens the gallery in each scheme and reads the canvas as a pixel, for
the reason every reading here does: the page declares no background, so
`getComputedStyle` answers `rgba(0, 0, 0, 0)` in both schemes while the page is
white in one and near-black in the other. It holds that the two canvases are two
surfaces rather than one read twice, that the dark scheme paints the darker of
them, and that the page's own prose reaches 4.5:1 on each.

The second is of the surfaces the page paints itself, which no browser can pair
with anything: the `code` and `kbd` wash, the `kbd` border, the pause control and
the line beside it, the navigation and the link marked in it, and the frame's own
edge. Each is read against what is painted behind it - a face as the commonest
pixel in the element's own box, since a mean of a face with words on it answers a
colour neither is - and the words on each face are held to 4.5:1, an edge that is
a control's whole outline to 3:1, and a wash or a key's edge to standing off what
is behind it at all. The two are different failures: the first catches a page that
did not darken, the second a page that darkened and left its own surfaces behind.
`#021` words on the near-black canvas read 1.07:1, and a `#021` frame edge on it
1.02:1, which is a frame with no edge around the example a reader came for.

Both are taken at 1280 and 390 pixels wide since 12.06.2026, the two widths every
other reading in the file already takes. The grid drops to one column under 761px,
which moves the navigation out from beside the frame and puts it above it, so what
each face is painted on and how wide it is are different questions at the two
widths.

A third, of 12.04.2026, is of the one shape the page draws outside a face it
paints: the ring a reader is given on Tab. `outline-offset` puts the ring beyond
the element's own box, so what it lands on is whatever the parent paints, and the
one parent this page gives a face to is the navigation block - raised to `#262c36`
by the work the reading above covers, which is what moved a surface under a ring
that had been coloured for the canvas. `#0969da` reads 3.27:1 on the `#021` block a light reader
sees and 2.7:1 on the raised one, under the 3:1 a focus indicator owes, on both
navigation links. So the ring is read against the parent rather than against the
canvas, where it passes and the block is invisible to the reading.

Every reading of it is taken by pressing the key. `:focus-visible` answers to how
a box was reached, so a programmatic `focus()` leaves the rule unmatched and
`outline-color` at its initial `currentColor` - the box's own text colour, which
on every box read clears 3:1 several times over in both schemes, so it passes any
threshold and says nothing about the ring a reader sees: a pass written that way
is green against a page with no ring at all. The
walk presses Tab to each kind of focusable thing the page carries, a prose link,
the pause control, a navigation link and the marked navigation link, and stops at
the frame, since one press past it is a press inside the example. The walk's own
first Tab is what stops the slide show - the page stops it on any keydown, click
or focusin away from its control - so the marked link is already still when the
walk reaches the navigation. The control itself is reached with its key rather
than by clicking it: a click moves the sequential focus navigation starting point
to the control, and a walk begun after one starts in the navigation below it and
never meets the stops above.

A fourth, of 12.06.2026, is the other half of the same rule and the one the walk
cannot see: a box reached with the pointer is given no ring. `:focus-visible` is
the browser's own state and matches after a Tab whatever the sheet spells, so a
rule written `:focus` instead passes every assertion the walk makes - the state
matches, the outline is solid, the colour is the colour - and still draws a ring
round every link a reader clicks. After the walk, a navigation link is clicked and
held to matching `:focus` and not `:focus-visible`, with `outline-style` reading
`none`. The element is taken hold of before the click rather than after it,
because the click is what marks it as the open example and a locator written for a
link without `aria-current` would resolve to a different link afterwards. It is
read at 1280px alone, where the walk is: at 390px the four stops answer what they
answer at 1280px to the byte, since what the ring lands on comes from the
navigation's own side padding and from the canvas, and the grid dropping to one
column moves neither.

The pause control and reduced motion are each read in a browser of their own,
because both are about what the show does over time rather than what the markup
says. The control is pressed: the frame is watched advancing, paused, watched
not advancing, played, and watched advancing again, with the button's own words
read at each step. Reduced motion is read in a context that asks for it, where
the frame's own `src` is one document request and the show never starting means
exactly that one request - and the control is pressed there too, because paused
by default is not the same as taken away.

The install animation gets a browser of its own for the same reason: what
settles it is the requests, not the markup. `loading="lazy"` on the image and
the image sitting inside a `<details>` are both read from the page above, and
neither of them says the 11 MB was never fetched - a `<details>` given an `open`
attribute reads the same in one and still costs a phone the download. So the
paths the page asks for are collected at the phone width: none of them the
animation while the page paints, exactly one of them once the disclosure is
opened, and the image arrived when it is.

### `test:install`

`install.html` is the one page in the repository a reader installs a bookmarklet
from by dragging it, rather than by copying a raw file. GitHub strips a
`javascript:` address out of rendered markdown, so the README cannot carry such a
link and a page on the site can.

It is generated by [`make-install-page.js`](../make-install-page.js) and
committed, because GitHub Pages runs no build for this repository:

```sh
npm run install-page
```

Run that whenever a bookmarklet is added or repaired. `node
make-install-page.js --check` writes nothing and exits 1 when the committed page
is not what the generator would write now, and `test:install` asserts the same
thing, so a forgotten run shows up in `npm test` rather than on the site.

A plain run writes the page and then exits 1 as well if it found anything to
object to - a file with no README entry linking its raw file, or one whose join
onto a line does not parse. It names each on stdout, and the page it wrote says
so in the row rather than handing out a link.

The reading that matters most is what each drag link holds. A browser
percent-decodes the address before it runs what is left, and what has to come out
is the join `test-bm.js` checks - every line of the file with nothing between
them - character for character. The whole join is percent-encoded for that
reason: it is the one way a per cent sign survives, where a raw paste turns the
`%16` in `i%16` into a control character. So what installs from the page is the
code a verdict was given on, and a file whose join does not parse is given no
link at all.

The rest of the file reads the page as a reader meets it: a row for every file in
`JSFormatted/` and no row for anything else, a status from the README's own
navigation list, links to each bookmarklet's entry, gist and raw file, a
deprecated bookmarklet offered as a record rather than as something to install,
the rows stacked and labelled under 760px with nothing scrolling the page
sideways at 1280px, 761px or 400px, and one link clicked to show that a click on
the page runs the bookmarklet it names. Every type section the README has is one
of the generator's `TYPES`, so each has a table of its own: a section it did not
name would put its rows under Other, with every row still on the page, and
`# Media Bookmarklets` was added to both before its first entry.

Two of those statuses mean opposite things and were painted as one pill until
11.27.2026: `deprecated` is withdrawn and offered as a record, `tested by hand`
is maintained and tested by a person, and both were `#59636e` text on a
`#59636e` border at the same width and radius, so nothing but the words
separated them. They are told apart by the border's style rather than by a third
colour - `deprecated` dashed against `tested by hand` solid - which a reader who
sees no colour at all still reads, and that is what the reading holds: something
other than the words apart, and that something not the colour.

One reading is there to explain an absence. No table on the page holds a column
out of view at any width, because the rows become blocks under 760px and the file
names break at every width above it - so no box on the page is a keyboard stop,
since a box with nothing to scroll that Tab lands on is a stop with nothing to do
on it. `overflow-x: auto` stays as the safety net alone, and the day a cell does
overflow is the day that reading fails and the box wants the run-time `tabindex`
the saved pages add.

Where the names break, and what holds the column they are in, is a reading of its
own, because the one above passes either way. `overflow-wrap: anywhere` is the
only value that lowers the minimum width a box reports - `break-word` leaves it
where it was - so it is what holds a 57 character name inside a narrow viewport,
and it costs a name broken mid-word wherever the column is narrower than the name.
It sat in `code.file` unconditionally with no floor at all until 11.27.2026, and
the page then broke every name at every width: 51 of the 54 at 1280px and 53 of 54
at 761px, with every table fitting its box and the page scrolling neither way,
which is why nothing read it. A range over a name's own text returns one client
rect a line, which is the only thing on the page that says so.

The break was then bounded by a media query, with a floor under the first column
set in characters, and the two of them put two cliffs in the page. From 12.01.2026
the break is on at every width and the first column is given a **share** of its
table, `27%` from 761px up, and there is no bound to read back: the share reaches
the longest name's own 446px at 1713px, where every name on the page is painted
whole and the break goes idle on its own. What the readings hold instead is the
share and what it is paid out of.

27% is the narrowest share that keeps what the floor's upper band was added for,
which was that no file name is painted on three lines from 960px up. Walked a
point at a time, the width above which none is reads 1090px at 23%, 1047px at
24%, 1008px at 25%, 971px at 26%, 938px at 27% and 906px at 28%, so 26% would be
a regression at 960px to 970px and 27% is the first value that is not. Every
point above it costs the description column the share exists to stop charging: at
1031px the column reads 266px at 27% against 259px at 28% and 252px at 29%.

Why a share rather than a floor is the whole of what changed, and it is a reading
as much as a rule. A floor set in characters holds one value until a media query
changes it, and at the width it changes the first column jumps and the column
beside it falls by as much. The page carried two such steps. Stepping every width
from 761px to 1280px a pixel at a time, the narrowest description column climbed
from 149px at 761px to 269px at 959px, dropped to 135px at 960px where the second
floor of `42ch` turned on, climbed to 183px at 1030px, dropped to 134px at 1031px
where the break turned off and the whole name set the column, then climbed to
313px at 1280px. The tallest description went from 6 lines to 14 at the first of
those pixels and from 9 to 14 at the second, and the page grew 4030px taller for
one pixel of extra width at 960px and 1044px at 1031px. A share has no step in
it, because the first column grows with the table, and the page as it stands
drops 0.00% and rises 0.00% at every one of the 520 widths.

What that buys and what it costs is worth stating, because it is not free. The
description column is wider and shorter at every width from 960px up - 229px and
8 lines against 135px and 14 at 960px, 263px and 6 against 179px and 9 at 1024px,
266px and 6 against 134px and 14 at 1031px, 397px and 4 against 313px and 5 at
1280px - and the page is 3975px shorter at 960px and 2943px shorter at 1031px.
The 57 character name is painted on two lines at a desktop width rather than
whole, which is what pays for it: 20 of the 66 names are broken at 1280px where
none was, and 49 at 1024px where 10 were. From 761px to 959px the trade goes the
other way, and it is the one place the page is worse than it was: the description
column is narrower at all 199 of those widths, worst at 782px where it is 135px
against 162px. What it buys there is names - none on three or more lines from
938px up where the old page carried them to 959px, and 23 at 761px where 32 were.

So the sweep is a reading of its own, and the one that would have caught both
cliffs with nobody looking. Every reading here was taken at four named widths
until 12.01.2026, and a defect between them was invisible - both cliffs were one
pixel wide. The step is a pixel rather than five, because a cliff that recovers
before the next sample is exactly what a coarser grid cannot see: a resize and a
reading cost about 3ms on this page, so the whole file runs in 2.6 to 2.8 seconds
at a pixel a step against 1.16 at five.

The share itself is read back off every table at every swept width, and it is read
as a ceiling rather than as a floor: no table may give the first column more than
its share, at the widest width swept every table gives it exactly that, and no
name is painted on three or more lines from 938px up - a broken name is the price
of the break, a name in three pieces is the column having been crushed. At the
narrow end a table may give the column less than its share, which is the four
columns beside it asking for room and the share conceding it; at 761px the
narrowest of the six first columns is 176px against the 189px the share asks for,
and that is a concession rather than a defect.

The control that shows the break is needed where it is applied leaves the share
standing, because a share is a width rather than a minimum and so neither creates
nor hides the overflow the control is looking for: with `overflow-wrap` put back
to `normal` at 761px a table box holds 270px out of view.

The share pays for that column out of the one beside it, and the last reading
holds that side of the trade. The description column is read three ways at every
swept width - its share of its own table, its width against the first column in
the same table, and the most lines any one description is painted on - and all
three are bounded against figures of their own. That is what changed here on
12.01.2026, and the reason is the reading it replaced: that one divided by the
column one pixel above the old breakpoint, and that width was the bottom of a
cliff. 1031px and 1032px were the two worst widths in the whole range at 134px, so
the band being judged was asked to be nine tenths as good as the page's own worst
reading and cleared it by a pixel - and what passed was "Resize repository
directory table columns." painted on four lines, three of them holding one word,
which is the state the reading exists to catch. Both of the old cliff bottoms sat
at a description share of 0.1495 and 0.360 against the first column. The page as
it stands reads 0.1861 and 0.690 at its worst, and 14 lines, and walking the share
up a point at a time the reading first fails at 30% with 0.595. Nothing else on
the page fails at any share at all - the out-of-view assertion that used to fire
first holds to 40% and beyond - so this is the only reading guarding the trade,
and it cannot lose the race to another.

The old reading's other half was that the slack it left was wider than the band
could be pushed, so it never fired first whatever it was measuring. Re-measured on
12.01.2026 by putting the old rules and the old reading back on the live page and
walking the floor up a character at a time, it still passed at `48ch` with 122px
and 15 lines and first failed at `49ch`, while the out-of-view assertion beside it
already failed at `43ch` with 8px out of view. The reading that replaced it is the
only one that fails at any share at all, which is the same test put the other way
round.

Two readings of 12.03.2026 are of the page in the reader's own colour scheme,
and they are the pair [`test:gallery`](#testgallery) takes of `index.html`,
because the two pages carried the same defect and are reached from each other.
The canvas is read as a pixel in each scheme and held to being two surfaces with
the dark one the darker, and then every surface the page paints itself is read
against what is painted behind it: the caption, the table's own rule between the
rows, the header row, the four status pills, the drag link and the one offered as
a record, and the file names. The words on each reach 4.5:1 and each pill's
border - its whole outline, so losing it leaves the words alone - reaches 3:1.
Every pill colour on the page was chosen against the white row, which is why each
needs a value read against the row a reader's scheme actually paints: measured on
12.03.2026 the three read 5.08:1, 4.87:1 and 6.11:1 on the light row and 7.37:1,
7.42:1 and 6.43:1 on the dark one, so the three-way reading the light values were
picked for is kept in both. `code.file` is read with no wash of its own, which is
the point of reading it: the file names are the browser's own prose in either
scheme, so what is held is that they are legible on whatever the page is painted.
Because the page is generated, every one of those values is written in
`make-install-page.js` and the page regenerated, never edited in place.

Both readings are taken at 1280 and 400 pixels wide since 12.06.2026. This page
lays itself out two ways, and what is read is what is painted rather than what is
declared: from 761px up the table is a table, and below it every row is a card
with the column headings printed inside it. Two rules belong to that second layout
alone - the card border on `tbody tr` and the label on `tbody td::before` - and at
1280px both are inert, as the sheet's own comment says: a border-colour on a
border of no width draws nothing, and a label a pseudo-element paints is not
painted while the heading row is. Read at the one width they would have passed
handsomely and meant nothing - `rgb(0,0,0)` on white, 255 apart and 21:1 - so each
is read only at the width that paints it, and the label is held to being drawn at
all before its colour is read, since `content` computing `none` is what says it is
not. Measured at 400px on 12.06.2026 the card border is 46 per channel off the
light canvas and 59 off the dark one, and the label reads 6.11:1 and 6.43:1, the
same pair the by-hand pill carries because it is the same grey. The row rule goes
the other way: `tbody th` loses its bottom border below the breakpoint, so the
rule is read at 1280px alone while the heading's own words are read at both. The
clipped `thead` is read at 1280px alone for the same reason.

Since 12.21.2026 the page pairs its opening paragraphs with its first table at a
wide width - the two side by side at the top, both at the page's full width once
the intro has been scrolled past - and the unwrap is a **latch** rather than a
scroll position: a reader who has read past the intro is reading the tables, and
putting them back into a narrowed layout on the way up is the page changing under
them. So three states of one page are read, in the order a reader meets them, and
the third is the page scrolled back to the top, where the unwrap has to hold.

Two things are read of the narrowed box. Its **floor**: the first table keeps at
least 656 pixels beside the intro, below which a file name in it is painted on
three lines, which is the first column crushed rather than broken. And what the
band costs **the cells a reader acts on**, which is why the threshold was raised
from 1360 to 1680 on 12.22.2026: no link in the first table's More column is
painted on more than one line. The second is the stricter of the two and the one
the band is answerable to - a reader who came to this page came for those links.

Both are read at **1680 and at 1760 pixels** since 12.24.2026, through one set of
assertions rather than two, so neither width can drift from the other. 1680 is the
threshold's own width and the narrower of the two paired states, so it is where
every figure the band answers for is tightest: the narrowed box is 977 pixels
there against 1057 at 1760, seven of its 20 names are painted on two lines
against five, and its longest description runs to five lines against four. Until
then it was the one width the file never opened, so a page that crossed the
floor, crushed a name or split a label would have done it at the threshold first
and passed a reading taken 80 pixels above it.

Below the threshold the page is read at 1280 - a width the rest of the file
already opens, so a pairing that reached it would be read twice over - and at
**1679**, which is the only reading here that holds the sheet to the number: that
1280 is under 1680 says the two constants are in order and nothing at all about
the media query, so a query moved without the constant, or a constant moved
without the query, passed every other reading in the file. Swept a pixel at a time
on 12.22.2026, 1679 is the last width laid out as one column and 1680 the first
the pair is entered at.

Each of the two paired widths is read on a page of its own rather than on one
resized across the threshold, because the unwrap is a latch: a page already
scrolled past its intro would answer for the state it was left in rather than for
the width it was asked about.

The 168 links the generated rows carry are not read over the network here. The
raw-file links are what `node ._bookmarklet.js verify --online` checks, for every
bookmarklet at once.

### `test:paste-ready`

`siteSpecific_ChatGPT_PasteReadyBookmarkResponse` writes a bookmarklet to the
clipboard. Its own entry in `test-bm.json` checks a fixture page whose answer holds
backslash sequences, and the signed-in run beside it clicks nothing and reads no
clipboard, and is a skip wherever nobody is signed in.
**`test/paste-ready.test.js` is what says the bookmark it copies opens, and what
that bookmark shows.**

It builds a conversation from the marks the bookmarklet reads, filled with
placeholder text: one answer drawn with the marks the site uses now, and one
with those it used before, which the file keeps as fallbacks. It is not the
site's page, so it cannot say that the site still draws those marks.

It runs the bookmarklet, clicks the answer's Copy button, and puts what the
clipboard holds through what a URL field does to it: the breaks taken out, and
the percent escapes decoded. Then it runs that on an empty page, reads the page
it writes, and checks that:

- the click ends in the wait notice rather than the repair one, and what it
  copied parses with its breaks taken out, with each replaced by a space, and
  with its escapes decoded;
- the headings, paragraphs, lists, table and inline code read as the answer
  wrote them, quotes, backslashes, `\u` sequences and percent signs included;
- a link keeps its address, escapes and all, and one that runs something keeps
  none;
- each code block is there once, whole and under its language, where the page's
  editor has drawn only part of it;
- none of the site's attributes, classes, buttons or hidden parts come with the
  answer, and none of the bookmarklet's own markers are left behind;
- a Copy button inside an answer starts nothing.

The bookmark is opened rather than its text read alone. With only the new marks
named, the clipboard held a bookmarklet that ran, and the page it opened carried
each code block a second time as broken markup.

That one copy is then opened again in each colour scheme, which is a page load
apiece and no second copy, and six readings follow:

- the canvas is painted for the scheme asked for - rgb(249,250,250) in light and
  rgb(19,20,20) in dark, since the page carries
  `<meta name="color-scheme" content="light dark">` and a 3% background on its
  body that propagates to the canvas;
- the body text, the headings, the table cells and the code reach 4.5:1 against
  the surface behind each of them, which for the code is the block's own;
- the table box's focus ring carries a colour per surface, at or above the 3:1
  WCAG 1.4.11 asks: `#0969da` is 4.97:1 on the light canvas and 3.55:1 on the
  dark, `#58a6ff` 2.42:1 on the light and 7.31:1 on the dark;
- the table's grid is ruled for the scheme, under 3:1 against the canvas so it
  reads as a rule rather than a highlight, and within half a point of the code
  block's own edge two paragraphs below it, so the two boxes are ruled at one
  weight. It was `#d9d9e3` in both schemes until 11.27.2026 - 1.34:1 on the
  light canvas and 13.17:1 on the dark - which made it the one near-white box on
  a near-black page, and it is now `#3d444d`, the code block's own value, at
  1.87:1;
- the corner badge keeps an edge of its own on each canvas, at or above the same
  3:1: the border is the block's whole outline and the 80px corner that is the
  shape of the badge. Black on a black surface read 20.08:1 in light and 1.14:1
  in dark, and the dark value is `#6e7681` at 4.02:1, with the `#000` surface
  kept because the white label on it is read against that;
- the rule under the page heading is drawn for the scheme, under the same 3:1,
  never quieter than the grid below it, and within half a point of itself across
  the two schemes. The sheet declared nothing for it until 11.28.2026, so the
  browser painted its own 1px inset border, which is not the colour it is given
  and is not the same colour in both schemes: rgb(154,154,154) at 2.69:1 on the
  light canvas and rgb(238,238,238) at 15.91:1 on the dark, 8.49:1 against the
  grid quieted the day before. It is now a 1px block, `#afb8c1` at 1.92:1 in
  light and `#484f58` at 2.23:1 in dark.

The last three are each also asserted to differ between the schemes, which is the
defect rather than its symptom: one colour on two surfaces is what all of them
were.

The heading's rule is read as painted rather than as declared, which the other
surfaces are not: a default `hr` is a 1px inset border round a hollow middle, and
an inset border is painted neither of the colours it is given, so what the sheet
says and what the reader sees are two answers. The colour taken from its box is
the pixel furthest from the canvas, since a line one pixel high sits in a box of
its own margins and the mean of that box is mostly canvas.

The canvas is read as a pixel, because a painted canvas is not a computed style:
the body's background composites over the browser's own base and nothing in the
CSSOM says what came out. The ring is read as declared, from the rules that apply
in the scheme, since the fixture's table fits its box and so is no keyboard stop
to read a ring off - and [`test:gallery`](#testgallery) already shows that a ring
declared on this box is painted.

### `test:bookmarklets`

`node test-bm.js --all`: every bookmarklet in `JSFormatted/`, run as its entry
says or with the default safe run. It is the stage that reaches live sites, so
it needs a network, and a site that changed fails it, which is the verdict it
exists to give. No entry here submits a form or sends a message, and on a
signed-in page the harness refuses any step that could. `test-bm.js` signs in
to nothing itself: an entry with `auth` runs on the browser the launcher gives
it, or is a skip, and an everyday entry runs through the driver, or is a skip.
A skip, such as an entry with `auth` on a machine with no launcher, an everyday
entry with no driver, or a url variable that is not set, never fails it. It writes its
report folder as any `--all` run does.

## Checking the deployed site

```sh
npm run test:site
```

Reads <https://isocialpractice.github.io/bookmarklets/> as it is served. It is
the second command an unattended run calls, beside `node test-bm.js
--scheduled`, and is deliberately not in `npm test`: everything `npm test`
reads up to its last stage is in the repository or on a fake origin, so the
suite needs no network until then, and a reading of a live site never could.

It answers the one question nothing else here can. `test:gallery` and
`test:install` read the committed files, which is what makes them fast and
offline, but Pages serves what it last built, from its own branch, with its own
base path - so a page that is right in the repository and 404 on the site reads
as passing everywhere else, and so does a relative link that resolves beside the
file locally and above the base path on the site.

What it does, in order:

1. **Waits for the build.** `gh api repos/isocialPractice/bookmarklets/pages/builds/latest`
   says what the latest build is doing, and the run waits while it is still
   going, up to three minutes. A `gh` that is not installed or not signed in is
   not a failure: the run says it could not ask and reads the pages as they
   stand.
2. **Opens the gallery and follows its navigation**: every example and practice
   page it links, the pages those link in turn, and the install page. Fifteen
   pages at the time of writing, bounded at forty.
3. **Fails on a page the site does not serve**, on anything of the site's own
   that failed to load, and on a console error logged by one of the site's own
   scripts. An error logged from another origin is not counted - there is
   nothing in this repository that could answer for it.
4. **Reports the links to other sites** rather than failing on them. A site that
   answers an automated request with a 403 is behaving normally towards a robot.
   The generated rows on the install page are left out of that reading, for the
   reason [`test:install`](#testinstall) gives.

A page in the working tree that the built commit never held is **waiting for a
build**, not missing from the site. The two are told apart with `git cat-file -e
<built commit>:<path>`, and anything git cannot answer counts the page as owed,
which is the direction to be wrong in: a page wrongly read as owed fails loudly,
and one wrongly excused is never read again.

Nothing answering at all is a failure rather than a skip, unlike a missing
sign-in or a missing driver. Those are things a run has no way of having; a site
that does not answer is the thing being checked.

`_BOOKMARKLETS_SITE_URL` reads a different address instead, for a branch preview
or a local server.

## Working with an AI assistant

[`AGENTS.md`](../AGENTS.md), at the repository root, is the procedure for any
coding assistant working here. It has been written for **Claude Code**,
**Codex** and **GitHub Copilot**, and all three read the same file:

- [Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) reads
  `AGENTS.md` directly.
- [GitHub Copilot](https://docs.github.com/en/copilot/reference/custom-instructions-support)
  reads it directly too: its cloud agent (formerly its coding agent), Copilot
  CLI, and Copilot Chat in VS Code.
- [Claude Code](https://code.claude.com/docs/en/memory) reads `CLAUDE.md`,
  which here holds only `@AGENTS.md`, an import of the same file.

It holds:

- what a bookmarklet here may never do, which `node test-bm.js <name>`
  enforces;
- how to triage a failing test, starting from `failure.md`;
- the conventions for writing a bookmarklet;
- the hard limits an assistant keeps whatever a test says.

Read it there rather than here. The run stays the judge: an assistant proposes
an edit, and `node test-bm.js <name>` decides.

## Giving an assistant a browser

Step 2 of the triage in `AGENTS.md` opens the failing page in a browser. An
assistant gets one through the
[Playwright MCP server](https://github.com/microsoft/playwright-mcp),
[`@playwright/mcp`](https://www.npmjs.com/package/@playwright/mcp), which works
with Claude Code, GitHub Copilot in VS Code and Codex alike. Each registers it
with the same command and arguments:

```sh
npx @playwright/mcp@latest --isolated
```

**Always pass `--isolated`.** It keeps the browser's profile in memory and never
saves it to disk, so every session starts signed in to nothing, and everything
it stored is gone once the browser closes. Without it the server keeps a
persistent profile, which holds every sign-in made in it from then on. Never
sign in to anything in it either.

**Never connect it to the reader's own browser.** `--extension` and
`--cdp-endpoint` attach the server to a browser that is already running, with
every sign-in that browser carries, and a bookmarklet is not the only thing on
a page that can read them. `AGENTS.md` rules that out in its hard limits.

Each tool keeps its MCP servers in its own configuration, and where that lives
changes between releases, so follow the tool's own documentation for it:

| Assistant | Where it registers MCP servers |
| --- | --- |
| Claude Code | [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) |
| GitHub Copilot in VS Code | [Add and use MCP servers in VS Code](https://code.visualstudio.com/docs/agent-customization/mcp-servers) |
| Codex | [Model Context Protocol](https://learn.chatgpt.com/docs/extend/mcp), one configuration for the CLI and the IDE extension |

This repository commits no MCP configuration. Each reader registers the server
in their own tool, in the place its documentation names.
