// *********************************************************************************************** //
// test-bm                                                                                         //
// Run a bookmarklet in a real browser and say whether it still works.                             //
// *********************************************************************************************** //
// Needs Playwright: npm install, then npx playwright install chromium. A run in Firefox also needs
// npx playwright install firefox, once, on the machine that runs it.
//
//   node test-bm.js <name> [--browser <engine>] [--headed] [--slow-mo <ms>] [--capture] [--short]
//   node test-bm.js --all [--browser <engine>] [--headed] [--slow-mo <ms>] [--capture] [--short]
//   node test-bm.js --scheduled [--browser <engine>]
//   node test-bm.js --list
//   node test-bm.js --sign-in <site>
//
// <name>       A bookmarklet in JSFormatted, as "name", "name.js", or "JSFormatted/name.js".
// --all        Every file in JSFormatted, configured or not.
// --scheduled  Only the test-bm.json entries marked "scheduled": true, which is all a cron job or
//              a Windows scheduled task has to call. Nothing on this path waits for input.
// --list       What a run would do with each bookmarklet, without opening a browser.
// --sign-in    Ask the sign-in launcher to open <site> for signing in, then exit.
// --browser    The engine every entry runs in: chromium, the default, or firefox. Without it, an
//              entry runs in chromium and in any other engine its "browsers" names.
// --headed     Watch the run in a browser window.
// --slow-mo    Milliseconds between actions, for the same reason. Neither is ever needed.
// --capture    Capture every entry the run reaches, as an entry's "capture": true does for itself.
// --short      Record every entry the run reaches as a short: the bookmarklet's own recording, a
//              GIF in the square frame the video pipeline wants.
//
// Before any browser starts, the file is joined onto one line both ways a browser could join it -
// every line break replaced by a space, the way bookmarklet.js copy does it, and both characters
// of the break dropped with nothing in their place, the way a URL field does it - and parsed both
// ways. A file that parses one way and not the other has a line that only works by accident. The
// joined code is then percent-decoded, because a URL field decodes it: a modulo written as i%16
// turns into a control character on a real bookmarks bar, and that surfaces here.
//
// What the bookmarklet adds to the page still answers to the page's content security policy, so an
// injected <style> is refused on a strict site exactly as it would be for a reader.
//
// An entry's url may be "fixture:<file>.html", which is a page in test/fixtures/pages served from
// https://fixtures.test/ without a network. A real origin is what makes localStorage, the clipboard
// and location behave as they do on a site; file:// gives an opaque origin and refuses all three.
// Its files answer byte ranges as a web server's do, which is what lets a page's video seek.
//
// A state only the site's own server can put the page in is reachable without waiting for the site
// to produce it. An "answer" step answers every request to a host from the entry itself, with a
// status, a content type and a body, until a later step hands the host back with "pass": true -
// which is how a bookmarklet is met with the 403 an API gives past its hourly limit. The answer
// carries access-control-allow-origin, as a site's own API does, so it reaches the bookmarklet's own
// code rather than being refused by the browser before the bookmarklet sees it. A host answered this
// way is still named in "network" with the reason, and still counted and judged like any other: a
// run that answers a host the entry does not name is a configuration error before any browser
// starts, so nothing here is a way around what a bookmarklet may reach. The answer is the network's
// for as long as it stands, so the page's own requests to that host are answered too, and a site
// that calls its own API says so in the console; what is counted is still only what the bookmarklet
// sent.
//
// A "detach" step takes the elements a selector matches off the page and keeps them, and "attach"
// puts them back where they came from, which is how a listing a site replaces for a moment is held
// in that state long enough for an entry to assert against it. Neither reaches the page's own scope:
// the nodes are held in a handle rather than anywhere on the page, so the bookmarklet meets a page
// that lost something, which is exactly what it meets on a site. "as" names what was taken, for an
// entry that detaches more than one thing; without it the selector is the name.
//
// expect { "requests": "<host>", "count": n } is how many requests the bookmarklet made to that
// host since the last expect that counted them, or since the page opened, and "atMost" bounds that
// count rather than fixing it, for a span a site's own re-render can legitimately add one to. It is
// what says a directory change costs one request rather than seven, which is a thing no selector on
// the page can show.
//
// expect { "selector": "<sel>", "clear": true } is the one expectation that reads geometry: the
// element's painted text stays inside its own border box, and where it runs past, nothing under the
// overflow paints text of its own. Every other expectation here is satisfied by an element that
// paints its text straight over the element beside it, which is how a heading held to one line in a
// cell too narrow for it passed while covering the heading next to it. Text is measured as glyph
// runs, through Range.getClientRects, rather than as element boxes, and what the overflow lands on
// is read with elementFromPoint: a cell served at font-size 0 paints nothing and is clear, and the
// same overflow onto a cell that paints its own text is not. A run of a pixel or less is a rounding
// edge rather than text a reader cannot read.
//
// It may instead name an environment variable, as "$OCTOPRINT_URL", for a page whose address does not
// belong in the repository. The name is upper case and may open with an underscore, as "$_MY_PAGE_URL".
// The address is read when the entry runs and never written down: every reason, report.json and
// summary.txt names the variable in its place, and the address, and the parts of it that identify the
// page, are taken back out of anything the page itself said. An unset variable is a skip, not a failure.
//
// A run step may set variables first: { "run": { "set": { "img": "pic.png" } } } runs the bookmarklet
// with the one var img = "..." its file declares holding "pic.png" instead, which is the edit a reader
// makes to a bookmarklet that asks to be changed before it is saved. The value goes in as a string
// literal, so a quote or a backslash in it stays inside the string, and the file so changed is checked
// again the way the file itself was: both joins, the URL field's decoding, and nothing that could pass
// for malicious. A name the file does not declare exactly once as var <name> = "<string>", a value
// that is not a string, set anywhere but inside run, or a value that fails that check is a
// configuration error before any browser starts. The report names each variable set and its value,
// and a line an error is read back to is a line of the file with the value in. { "run": true } runs
// the file as it is, and nothing is ever written back to it.
//
// A viewport step sizes the page for the steps after it: { "viewport": { "width": 1024, "height": 720 } }
// lays the page out at 1024x720 from there on, and the entry's own size - 1280x720, or 648x648 for a
// short - comes back when the entry ends. It is how an expectation that reads geometry, as clear does,
// is asked at a width a reader's window has and the default does not: a heading that fits its column
// at 1280 can cover the one beside it at 1024. Width and height are whole pixels from 100 to 4000.
//
// A show step draws what a recording cannot film, for a short and for nothing else. A recording is
// of the page, so a native dialog, which is the browser's own window, and a clipboard, which is
// nowhere until it is pasted, both film as a page nothing happens to. { "show": { "what":
// "clipboard" } } pastes what the clipboard holds into a drawn note and then shows it rendered as
// Markdown; "as": "text" leaves it as pasted, and "title" names the note, notes.md without one.
// { "show": { "what": "dialog" } } draws the last dialog the page opened, its own type and message,
// and answers it. { "what": "nothing" } takes a note away again. What is drawn is always the value
// read when the step runs, never words from the entry, so a short cannot show a result the
// bookmarklet did not give; a clipboard holding nothing, or no dialog, fails the step. In a run
// that records no short the step does nothing at all, so it never touches a verdict, and an entry
// with auth or drive has none, because its clipboard and its dialogs can hold the account's words.
// The drawing is in short-stand-in.js.
//
// A bookmarklet step, { "bookmarklet": "<name>" }, runs another bookmarklet from JSFormatted first, in
// the same page, the way a reader runs one bookmarklet to set up what the next one reads. Its file is
// checked as the entry's own is before anything opens, its errors fail the entry as the entry's own
// do, and the requests its code sends are judged the same way. An entry with one names its own run
// with a run step. A hover step moves the pointer over the first match. A drag step,
// { "drag": "<selector>", "by": { "dx": n, "dy": n } }, presses the left button on the first match,
// moves the pointer by "by" in ten even steps, and lets go; "by" is whole CSS pixels from -4000 to
// 4000, and the end is held inside the viewport, so a drag far past the window stops at its edge. A
// click, a hover or a drag may take "withText", the element's own text matched whole, to pick one
// match of several; "at", { "dx": n, "dy": n } in CSS pixels from the element's centre, to aim
// somewhere other than its middle, as a map is clicked; and a click "button", left, right or middle.
//
// expect { "storage": "local", "newKeys": n, "valueIncludes": "<text>" } compares the page's storage,
// local or session, with the keys it held before the first bookmarklet ran: how many keys are new,
// and whether each new key's value holds the text. The new keys are then removed, unless "remove" is
// false, so a run leaves nothing behind. Their names and values stay in the page, and a failure
// gives counts. expect { "clipboard": { "selector": "<sel>", "attr": "href" } } is the clipboard
// holding that element's own value, its property of that name or else the attribute, and { "clipboard":
// { "startsWith": "<text>", "singleLine": true, "nonEmpty": true } } its shape, for a value no entry
// could write down in full. Neither form says what the clipboard held.
//
// expect { "download": "<text>", "png": "320x180" } waits, up to the entry's timeout or ten seconds, for
// a file the page saves whose name holds the text, and fails on one that holds nothing; with png,
// the file is a PNG whose header gives that width and height. A failure counts the files saved
// under other names and never says what they were, and a signed-in page's file names are not
// written down.
//
// --browser firefox runs the same checks in Firefox, the second most likely place a reader pastes a
// bookmarklet, and bookmarklets are handled differently there. Chromium stays the default, and the
// only engine --scheduled uses unless an entry asks for more with "browsers": ["chromium", "firefox"].
// Firefox keeps the sourceURL tag, so the bookmarklet's errors are told apart from the page's as they
// are in Chromium. It does not say which code started a request, so there every request to another
// host after the bookmarklet first ran is judged as the bookmarklet's: a page that keeps reaching other
// hosts on its own can fail in Firefox and pass in Chromium, and never the other way round. For the
// same reason an entry that counts requests is a skip in Firefox, and so is an entry with auth, whose
// launcher gives a Chromium browser. Firefox has no clipboard-read or clipboard-write permission to
// grant, because its clipboard is already open to the page; the entry's other permissions are granted
// as asked. A short is recorded in Chromium only.
//
// --capture, and an entry's "capture": true, write a screenshot of the page either side of the
// bookmarklet and a video of the whole entry, into test-results/test-bm/<run>/capture/<name>/. Each
// artifact's path, and the offset into the video at which every step started, go in the report, so a
// clip can be cut to the moment the bookmarklet ran without anyone scrubbing through it. The after
// shot waits for the entry's steps to have run rather than for the injection call to return: a
// bookmarklet that fetches, or waits, or needs a frame to paint has changed nothing by the time the
// call returns, and a shot taken there is the before shot again under another name.
//
// Two captures of an unchanged bookmarklet are meant to match, so everything this harness decides is
// fixed: the viewport, the steps and their order, and what reaches the page, which is the bookmarklet
// and nothing else - no clock, no random value, no mark of its own. A capturing run also starts the
// browser with hinting, subpixel antialiasing and the colour profile settled, and takes each
// screenshot with animations stopped and no caret drawn. On a page that holds still that is
// byte-for-byte: two captures of example.com are the same file. What is left over is Chromium
// rasterizing the page itself - a handful of pixels either side of a glyph or a rounded border, a
// channel out by one - and no setting here reaches it.
//
// --short records what --capture records and turns it into the recording a short is made from: the
// viewport is 648x648, so the page itself lays out square rather than a wide page being squeezed
// into the frame afterwards, and the clip is cut to a little before the bookmarklet ran through to
// its result being on screen, at 10 fps and up to thirty seconds. The GIF goes to the folder
// TEST_BM_SHORTS_DIR names, test-results/shorts/ without one, as <name>.gif.
//
// A clip that runs over fifteen seconds is written twice. <name>_Full.gif is the whole clip, and
// <name>.gif is its 15 second cut: only the moments that show the bookmarklet's use, which are each
// time it runs and each click, fill, press or select a reader would make, every one from a little
// before it to an even share of fifteen seconds after it (two seconds at least), and the share
// before the clip's end, which is its result on screen. Parts that overlap are joined, and the
// waits, checks and set-up steps between them are dropped. A cut still over fifteen seconds is
// time-stretched to fifteen when the short is rendered. The report names both files, their
// lengths, and the parts of the whole clip the cut keeps.
//
// A short never holds still for two seconds, in the middle or at its end on the result: a frame
// that does not move for that long reads as a stalled video. Where nothing on the page moves for
// longer than a second and a half, the clip keeps that second and a half and cuts the rest. That
// happens before the fifteen second cut is chosen, and in both GIFs of a long clip. Moving means a
// change ffmpeg's mpdecimate sees between frames, so a dot or a line drawn on the page is one and
// a blinking caret is not. The report names the parts cut as stills, in seconds of the whole clip.
// This is the short's rule only: a demo ends on fifteen still seconds for YouTube's countdown to
// the next video, and is not made here.
//
// A recording already at <name>.gif is kept and the entry is not recorded again for it, because the
// maintainer's own recordings come first. Only an entry that passed gets one: a recording of a
// bookmarklet that did not work is not the bookmarklet's recording. ffmpeg on the PATH is what
// writes the GIF, and a machine without it leaves every short owed rather than failing the run.
//
// An entry with auth records its short through the sign-in launcher, which is handed recordVideo
// with the same { dir, size } a context takes; a launcher that ignores it records nothing, and the
// short is left to be made by hand. That recording stays on this machine for the maintainer to
// review, and nothing about the page goes into the report with it: its cut is reported as the
// parts it keeps, in seconds, and never as the steps they came from.
//
// A failure keeps failure.png, the page as it stood when it failed, whether or not the entry was
// captured - except in an entry with auth, which captures nothing at all, because a signed-in page
// shows the account and what it holds.
//
// A run that failed also writes failure.md beside report.json: one section per failing bookmarklet,
// holding what an agent needs to act on it without running anything again. For a page the server
// would not serve that is the status, the host that answered and the server's own words, and nothing
// off the page: the status of the page an entry opened is read before anything on it, so an entry
// whose site answered 404 or 429 fails with "site answered <status>" rather than with "site changed",
// and is worth running again later rather than triaging. An entry with auth whose page was refused
// is a skip naming the status instead, because a page the site would not serve to the run is the
// sign-in refused. For a missing "requires"
// selector that is the selector, the lines of the formatted file that use it, and an ARIA snapshot
// and trimmed markup of the part of the page it was expected in. For a bookmarklet that threw it is
// the message and the lines of the formatted file its stack came from. An entry with auth gives the
// selector or the message and the bookmarklet's own lines, and nothing the page said: no snapshot,
// no markup, no frames from the page, no screenshot.
//
// TEST_BM_JS_DIR and TEST_BM_CONFIG move the bookmarklet folder and the configuration file, which is
// how test/harness.test.js runs this harness against its own fixtures. Nothing else sets them.
//
// An entry with "auth": "<site>" needs a signed-in browser, and this harness never signs in or
// starts one itself. It loads the module TEST_BM_AUTH_LAUNCHER names, an absolute path outside the
// repository, and asks it for a Playwright BrowserContext with launch({ chromium, site, recordVideo })
// - recordVideo being set only for a short, and a launcher free to ignore it. Without a
// launcher, or with one that has no sign-in for the site, the entry is a skip. The entry also names
// "signedIn", a selector only a signed-in page has, and a page without it, or one that lands on
// another origin, is a skip reading "signed out of <site>". It runs read-only: a click, drag, fill or
// press aimed at a form, a text area, an editable region or a submit control is refused before it
// acts. Nothing the page shows is written down. When the run ends, the launcher's
// signInState(states) hears which sites were found signed in. An entry with auth is never scheduled.
//
// An entry with "drive": "everyday" runs in the maintainer's everyday browser rather than in one this
// harness starts: for a site that answers an automated browser with a bot check, or a page only the
// maintainer's own profile shows. The harness never reaches that browser itself. It loads the module
// _TEST_BM_EVERYDAY_DRIVER names, an absolute path outside the repository, and hands its run(job) the
// entry as { name, file, code, url, requires, steps, dialogs, timeout, settle, personal, signedIn,
// bookmarklets }: file is the formatted file, code the one line the harness checked, and bookmarklets
// the { file, code } of each bookmarklet a step runs first. The driver answers { verdict, reason,
// inputs, realRuns }: pass, fail or skip; a sentence of its own, never anything a page said; which
// input each entry step sent, as [{ "step": n, "via": "cdp" }], cdp inside the tab or desktop by the
// computer's own mouse and keyboard; and how many real runs it made. Nothing else it returns is kept,
// so nothing a page showed reaches the report through it. Without a driver the entry is a skip. An
// everyday entry is never scheduled, takes no auth, captures nothing, grants no permissions, opens a
// site's own https page, named in url or held by a variable it names, answers no prompt, and presses
// only keys that submit nothing: Tab, Escape, the arrows, Home, End, PageUp, PageDown, Backspace and
// Delete. A variable that holds anything but an https address fails the entry, and the driver's own
// reason is cleaned of the address before it is written down. It names no network either: the
// everyday browser does not watch the requests a bookmarklet sends, so the check of the source before
// the run is all that holds a bookmarklet to its page there, and one that sends any is tested in the
// harness's own browser. "signedIn" names a selector only the signed-in page has, which the driver
// looks for first: a page without it is a skip reading "sign-in wall", since nothing here signs in.
// "personal": true marks a page that shows what the account holds, and keeps the entry
// to selectors, counts and states: no withText, no desktop input, and no expect on text, the
// clipboard, a stored value, matches or a check. "via" on a click, hover, drag, fill or press says
// how the driver sends it, and expect { "check": "<name>" } names a check the driver holds, for what no
// selector can say, such as a distance read within a tolerance. Both go only in an everyday entry.
//
// An entry may hold one "signedInRun": a second run of the same bookmarklet, on a signed-in page, for a
// bookmarklet whose entry is a check on a fixture page. It is checked as an entry of its own, under
// "<name> (signed in)": it has auth, or drive everyday, with signedIn and a url, takes no scheduled, and
// holds no signedInRun of its own. The entry stays what it is, so a fixture entry keeps its schedule, and
// --scheduled runs the entry only. A run by name and --all run the entry and then the signed-in run, as
// two results, <name> and <name> (signed in), each counted on the summary line. A signed-in run that
// skips - signed out, a sign-in wall, a variable that is not set, no launcher or no driver - never
// changes the entry's own verdict, and records no short. A deprecated or by-hand entry takes none, and
// an entry with skip runs neither.
//
// An entry can keep its bookmarklet out of every run. "deprecated": { "why": "<reason>" }, or
// { "see": "<the https address of what replaces it>" }, is a bookmarklet its site or a better tool
// has overtaken: kept in JSFormatted as it is, and the entry holds nothing else, so nothing in it
// reads as still tested. "byHand": "<reason>" is a bookmarklet whose page is unsafe to automate:
// still maintained, by a person, and the entry keeps its page and steps as the record of how a
// person checks it, with no skip, no schedule and no capture. Neither is ever run, by a name, --all,
// --scheduled, --short or the everyday driver: the file is not checked, no browser starts for it,
// and neither the launcher nor the driver is loaded for it. Each is reported under its own verdict,
// deprecated or by-hand, with its reason, and counted on the summary line.
//
// No bookmarklet may do anything that could pass for malicious. Before any browser starts, a file
// that touches document.cookie, runs a string as code (eval, new Function, a string handed to
// setTimeout or setInterval, import()), or loads a <script> by its src without an integrity hash
// fails. During the run, every request started from the bookmarklet's code is noted, and one to a
// host other than the page's own fails the entry unless the entry names that host in "network"
// with the reason. A bookmarklet's own notes and settings in localStorage are
// its business, and nothing here judges them.
//
// No sign-in goes in test-bm.json. A url that carries one, as https://name:secret@example.com/, is a
// configuration error, and a fill aimed at a password field fails the entry before it types. Neither
// message repeats the value, and nothing is ever written back to the file.
//
// Exit 0 nothing failed, 1 something failed, 2 usage or configuration error. A skip, a deprecated
// entry and a by-hand entry never fail a run. --all and --scheduled write test-results/test-bm/<YYYY-MM-DD_HHMMSS>/report.json and
// summary.txt. A run that starts in a second another run already has takes <YYYY-MM-DD_HHMMSS>-2,
// then -3 and so on.

var fs = require("fs");
var path = require("path");
var nodeUrl = require("url");
var vm = require("vm");
var child = require("child_process");
var standIn = require("./short-stand-in.js");

// Repo layout. The two folders a run reads can be moved, which is how the self-test points this
// harness at test/fixtures and checks the harness itself rather than a copy of it.
var rootDir = __dirname;
var jsDir = fromEnv("TEST_BM_JS_DIR", path.join(rootDir, "JSFormatted"));
var configFile = fromEnv("TEST_BM_CONFIG", path.join(rootDir, "test-bm.json"));
var resultsRoot = path.join(rootDir, "test-results", "test-bm");
// Where a short run leaves its recordings. It is not under the run folder: a recording is the one
// thing a run makes that outlives the run, and the pipeline that makes a short reads it by name.
var shortsDir = fromEnv("TEST_BM_SHORTS_DIR", path.join(rootDir, "test-results", "shorts"));

// Local pages, served from an origin of their own rather than opened as file:// - an opaque origin
// refuses localStorage, the clipboard and a same-document navigation, so a bookmarklet that uses one
// of those would fail on the fixture and work on a site. Nothing here reaches the network, and the
// pages never change.
var fixtureOrigin = "https://fixtures.test";
var fixturePagesDir = path.join(rootDir, "test", "fixtures", "pages");
var fixtureTypes = {
 ".html": "text/html; charset=utf-8",
 ".css": "text/css; charset=utf-8",
 ".js": "text/javascript; charset=utf-8",
 ".json": "application/json; charset=utf-8",
 ".txt": "text/plain; charset=utf-8",
 ".svg": "image/svg+xml",
 ".png": "image/png",
 ".gif": "image/gif",
 ".jpg": "image/jpeg",
 ".jpeg": "image/jpeg",
 ".ico": "image/x-icon",
 ".webm": "video/webm",
 ".mp4": "video/mp4"
};

// What an entry gets when it does not say otherwise. example.com is reserved for documentation, so
// a default run has nothing to break.
var defaultUrl = "https://example.com/";
var defaultTimeout = 30000;
var defaultSettle = 500;
var requiresTimeout = 10000;
var viewport = { width: 1280, height: 720 };
var consoleLimit = 20;

// Exit codes.
var exitOk = 0;
var exitFailed = 1;
var exitConfig = 2;

// Entry and step shapes, which is also what validateConfig refuses anything outside of.
var entryKeys = ["url", "scheduled", "requires", "steps", "dialogs", "permissions", "skip",
 "timeout", "settle", "auth", "signedIn", "network", "capture", "browsers", "drive", "personal",
 "deprecated", "byHand", "signedInRun"];
// What the name of an entry's second run, on a signed-in page, is followed by wherever it is reported.
var signedInSuffix = " (signed in)";
// A host a network entry names: an exact host, or "*." and a domain for any of its subdomains, as
// a media server picked per request is.
var hostPattern = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(:\d+)?$/;
var stepActions = ["run", "bookmarklet", "click", "hover", "drag", "fill", "press", "select", "wait", "answer",
 "detach", "attach", "viewport", "show", "expect"];
// What a show step can draw, how it can read a clipboard, and the id its drawing carries on the page.
var showKeys = ["what", "as", "title"];
var showWhats = ["clipboard", "dialog", "nothing"];
var showReadings = ["markdown", "text"];
var showId = "testBmShortStandIn--__-unlikely_-_name-__--testBmShortStandIn";
// The most of a clipboard a short draws, in characters. Past this nobody reads it in thirty seconds.
var showLimit = 6000;
// The sizes a viewport step may ask for, in whole pixels. Narrower than a phone or wider than a 4K
// screen is a typing slip rather than a reader's window.
var viewportLimits = { least: 100, most: 4000 };
var stepExtras = ["value", "text", "selector", "as", "button", "withText", "at", "by", "via"];
var expectKeys = ["selector", "visible", "hidden", "clear", "count", "matches", "text", "clipboard",
 "location", "popup", "download", "png", "requests", "atMost", "storage", "newKeys", "valueIncludes", "remove",
 "check"];
var answerKeys = ["host", "status", "contentType", "body", "pass"];
// What a click, a hover or a drag may say about where it lands, and the mouse buttons a click may
// press. An offset further than this from an element's centre, or a drag further than this, is a
// typing slip rather than a point on a page.
var pointerSteps = ["click", "hover", "drag"];
var buttons = ["left", "right", "middle"];
var offsetLimit = 4000;
// The shapes a clipboard expect takes when it is not the whole value: the value of an element, or how
// the value reads.
var clipboardKeys = ["selector", "attr", "startsWith", "singleLine", "nonEmpty"];
var storageAreas = ["local", "session"];

// A url that names an environment variable holding the address, rather than holding it itself. The
// name may open with an underscore.
var urlVariablePattern = /^\$[A-Z_][A-Z0-9_]*$/;
// How long a part of a hidden address has to be before it is taken out on its own: a word such as
// "inbox" is in any sentence, and an id is not.
var hiddenPartLength = 12;

// A site name is all an entry with auth hands the sign-in launcher, so it is held to a shape that
// cannot carry anything else.
var siteNamePattern = /^[a-z0-9][a-z0-9-]{0,39}$/;
var launcherVariable = "TEST_BM_AUTH_LAUNCHER";
var withheldText = "(not recorded on a signed-in page)";

// The everyday browser is the maintainer's own, reached only through the driver module this variable
// names, the way an entry with auth reaches its sign-in through the launcher. Nothing in the
// repository knows how the driver gets there.
var driverVariable = "_TEST_BM_EVERYDAY_DRIVER";
var drives = ["everyday"];
// The inputs a driver can send a step with: events inside the tab, or the computer's own mouse and
// keyboard. Only these five steps send input.
var inputs = ["cdp", "desktop"];
var inputSteps = ["click", "hover", "drag", "fill", "press"];
// The keys an everyday entry may press: none of them submits, sends or ticks anything, which Enter
// and Space each do somewhere.
var everydayKeys = ["Tab", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End",
 "PageUp", "PageDown", "Backspace", "Delete"];
// What the harness's own browser does and the everyday browser does not, by the step or the expect
// that asks for it.
var everydayRefusedSteps = {
 select: "a selection is set in the page, which is the harness's own reach",
 answer: "answering a host is the harness's own network",
 detach: "taking elements off the page is the harness's own reach",
 attach: "putting elements back is the harness's own reach",
 viewport: "the everyday browser keeps the maintainer's own window size",
 show: "nothing is recorded in the everyday browser, and its clipboard is the maintainer's own"
};
var everydayRefusedExpects = {
 clear: "it reads geometry in the harness's own browser",
 location: "a page's address could carry what the account holds",
 popup: "a new tab's address could carry what the account holds",
 download: "a file the page saves could hold what the account holds",
 requests: "the everyday browser does not watch the requests a bookmarklet sends"
};
// A check the driver holds is named the way a site is, so the name carries nothing else.
var checkNamePattern = /^[a-z0-9][a-z0-9-]{0,39}$/;
// The longest reason a driver's verdict keeps, on one line. A route's reasons are fixed sentences
// well inside this.
var reasonLimit = 300;
// How long the harness waits for a driver's verdict: its dry run and its real run, each up to the
// entry's own timeout, with room for a person at the machine making a desktop step wait.
function everydayLimit(timeout) { return 3 * timeout + 120000; }

// The engines a run can use. Chromium is the default and the only one an entry gets without asking;
// it is also the only one the sign-in launcher, a short and the request watcher's initiators belong
// to.
var engines = ["chromium", "firefox"];
var defaultEngine = "chromium";
// The permissions Chromium grants and Firefox has no name for, because Firefox's clipboard is open
// to the page already. Any other permission an entry asks for is handed to the engine as it is.
var openInFirefox = ["clipboard-read", "clipboard-write"];

// How the code gets into the page, worked out once per engine by chooseInjector.
var injectors = {};

// What a browser is started with when the run is going to capture something. Chromium's own text
// rasterizing is what moves between two runs of an unchanged bookmarklet - a handful of antialiased
// pixels either side of a glyph - and these three settle it: no hinting, no subpixel antialiasing,
// one colour profile. A run that captures nothing is started without them, so an ordinary test still
// meets the browser a reader has.
var captureArgs = ["--font-render-hinting=none", "--disable-lcd-text", "--force-color-profile=srgb"];

// A short's frame, and what is cut out of the recording to fill it. The viewport is the frame, so
// the page lays out square and nothing is scaled afterwards. The lead is how long before the
// bookmarklet ran the clip starts, which is what shows a reader the page it ran on; the length is
// up to thirty seconds with that lead counted, the longest a short may run.
var shortViewport = { width: 648, height: 648 };
var shortFps = 10;
var shortSeconds = 30;
var shortLead = 400;
// A clip over this many seconds also gets its 15 second cut, the short that is posted with its GIF,
// since a GIF runs fifteen seconds at most where it is posted. The whole clip is <name>_Full.gif.
var shortCutSeconds = 15;
var shortFullSuffix = "_Full";
// The least a moment the cut keeps runs on after it, in milliseconds: enough to see what it did.
var shortHold = 2000;
// The longest a short holds still, in milliseconds. A short may never stand still for two seconds,
// and a second and a half leaves room for a frame either side of a still. What is cut is a wait's
// or the end's, never a moment of use: a still is where nothing happens.
var shortStillKeep = 1500;
// The steps a reader makes by hand, and show, which is the reader's own paste or the dialog they
// meet. With each run of the bookmarklet they are the moments the cut keeps; a wait, a check or a
// step that sets the page up is the harness's, and the cut drops it.
var shortUseActions = ["click", "hover", "drag", "fill", "press", "select", "show"];
// The mark the clip runs to: the entry's steps done and the page settled, which is the moment the
// bookmarklet's result is on screen.
var shortEndMark = "the result is on screen";
// A palette built from the clip rather than the colours a GIF defaults to, which is what keeps the
// page's text readable at ten frames a second. It is the filter the video pipeline on this machine
// already uses, so a recording made here matches one made by hand. A cut keeps only its parts of
// the clip, each from its start up to and not including its end, so the parts add up to the cut's
// length frame for frame, and each kept frame is placed straight after the one before it.
function gifFilter(keep) {
 var picked = "";
 if (keep) {
  picked = ",select='" + keep.map(function (part) {
   return "gte(t," + part[0].toFixed(3) + ")*lt(t," + part[1].toFixed(3) + ")";
  }).join("+") + "',setpts=N/(" + shortFps + "*TB)";
 }
 return "fps=" + shortFps + picked + ",split[s0][s1];[s0]palettegen=stats_mode=diff[p];"
  + "[s1][p]paletteuse=dither=bayer:bayer_scale=4";
}

// How much of a failing page goes into failure.md. Enough to recognize what replaced a selector,
// and not so much that the file stops being something an agent reads in one go.
var usesLimit = 6;
var ariaLimit = 4000;
var htmlLimit = 4000;
// A server's own words about why it would not serve the page. A rate limit or a 404 says it in a
// line or two, and an error page dressed as a site says it in the first screenful or not at all.
var servedSaidLimit = 1200;
// What a host answered to a request the bookmarklet made, where the answer was a refusal. One line
// per host and status, so three 403s from one host read as one refusal counted three times rather
// than as three findings; the cap is on the kinds of refusal, not on how many were counted. A
// request is watched only until it answers, so the second figure bounds how many are held at once
// on a page that asks in a loop.
var refusedLimit = 12;
var refusedWatched = 400;

// One folder per run, holding its report and whatever any entry captured. It is made the first time
// something is written into it, so a run that captures nothing and writes no report leaves none.
var runStarted = null;
var runFolder = "";

// What was read off a failing page while it was still open, by the name of the bookmarklet it
// belongs to. It is kept here rather than on the result because failure.md is where it is written:
// report.json stays the run's verdicts, and a snapshot of a page is not one.
var diagnoses = {};

// A folder named by the environment, read from the repository root when it is relative.
function fromEnv(name, fallback) {
 var value = process.env[name];
 if (!value || !String(value).trim()) { return fallback; }
 return path.resolve(rootDir, String(value).trim());
}

function runDir() {
 if (!runFolder) { runFolder = claimRunFolder(stamp(runStarted || new Date())); }
 return runFolder;
}

// A run's folder is named for the second it started, and two runs can start in the same second: the
// harness's own suite starts one run after another, often well inside a second. mkdir without
// recursive refuses a folder that is already there, so the run that makes the name first keeps it,
// and a later one takes -2, then -3 and so on, rather than writing into a folder another run owns.
function claimRunFolder(name) {
 fs.mkdirSync(resultsRoot, { recursive: true });
 for (var n = 1; ; n++) {
  var folder = path.join(resultsRoot, n == 1 ? name : name + "-" + n);
  try {
   fs.mkdirSync(folder);
   return folder;
  } catch (err) {
   if (!err || err.code != "EEXIST") { throw err; }
  }
 }
}

function configError(message) {
 console.error("test-bm: " + message);
 process.exit(exitConfig);
}

function usage() {
 var lines = fs.readFileSync(__filename, "utf8").split(/\r?\n/);
 var out = [];
 for (var i = 4; i < lines.length && /^\/\//.test(lines[i]); i++) { out.push(lines[i].replace(/^\/\/ ?/, "")); }
 return out.join("\n");
}

function pad(text, width) {
 var s = String(text);
 while (s.length < width) { s += " "; }
 return s;
}

function cut(text) {
 var s = String(text).replace(/\s+/g, " ").trim();
 return s.length > 90 ? s.slice(0, 87) + "..." : s;
}

function escapeRegExp(text) { return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// Every match of a global pattern, handed over one at a time. A zero-width match would otherwise
// sit on the same index forever, so the index is moved past it.
function eachMatch(text, pattern, take) {
 var m;
 pattern.lastIndex = 0;
 while ((m = pattern.exec(String(text))) !== null) {
  take(m);
  if (m.index === pattern.lastIndex) { pattern.lastIndex++; }
 }
}

// A block of text held to a length, saying how much was left out rather than ending mid-word with
// nothing to say it did.
function cutText(text, limit) {
 var s = String(text === undefined || text === null ? "" : text);
 if (s.length <= limit) { return s; }
 return s.slice(0, limit) + "\n... " + (s.length - limit) + " more characters";
}

// A host an entry names, read against a host a request went to: an exact name, or "*." and a domain
// for any of its subdomains. The entry's network, an answer step and the request watcher all ask
// this one question, so a wildcard means the same thing in all three.
function hostNamed(named, host) {
 if (named === host) { return true; }
 return named.indexOf("*.") === 0 && host.slice(-(named.length - 1)) === named.slice(1);
}

// A failure the run reports as it stands, rather than wrapping it again.
function failure(message) {
 var err = new Error(message);
 err.expected = true;
 return err;
}

// Playwright puts its own call in front of a page error. The bookmarklet's message is what matters.
function firstLine(err) {
 var text = String((err && err.message) || err || "");
 return text.replace(/^[a-z]+\.[a-zA-Z]+: /, "").split("\n")[0].trim();
}

// ----------------------------------------------------------------------------------------------- //
// The files
// ----------------------------------------------------------------------------------------------- //

// "name", "name.js", or "JSFormatted/name.js" -> name, the way bookmarklet.js copy resolves it.
function bookmarkletName(arg) {
 return path.basename(String(arg).trim()).replace(/\.js$/i, "");
}

function bookmarkletFile(name) { return path.join(jsDir, name + ".js"); }

// How a path reads in a message, which is from the repository root and with forward slashes.
function shownPath(full) { return path.relative(rootDir, full).replace(/\\/g, "/"); }

// "fixture:sidebar.html#intro" -> { page: "sidebar.html", rest: "#intro" }, and null for any other
// url. The page and what follows it are kept apart, because one names a file and one does not.
function fixtureName(url) {
 var m = /^fixture:([^?#]+)([?#].*)?$/.exec(String(url).trim());
 if (!m) { return null; }
 return { page: m[1].replace(/^\/+/, ""), rest: m[2] || "" };
}

// The url a run opens: a fixture name becomes an address on the fixture origin.
function resolveUrl(url) {
 var named = fixtureName(url);
 return named === null ? String(url) : fixtureOrigin + "/" + named.page + named.rest;
}

// "$OCTOPRINT_URL" -> "$OCTOPRINT_URL", and "" for a url that holds its own address. A page on the
// maintainer's own network has an address that does not belong in the repository, so the entry names
// the variable instead and the run reads it.
function urlVariable(url) {
 var text = String(url).trim();
 return urlVariablePattern.test(text) ? text : "";
}

// Whether a url holds a user name or a password, as "https://name:secret@host/" does. The part before
// the host is read by hand as well as by URL, so an address that URL cannot parse is refused too,
// and URL catches the forms a browser repairs, such as a backslash for a slash.
function carriesSignIn(url) {
 var text = String(url).trim();
 if (/^[a-z][a-z0-9+.-]*:\/\/[^\/?#]*@/i.test(text)) { return true; }
 try {
  var parsed = new nodeUrl.URL(text);
  return !!(parsed.username || parsed.password);
 } catch (err) {
  return false;
 }
}

// Anything written down about an entry whose url came from a variable, with the address the variable
// held taken out and the variable's name put in its place. A page can say its own address - in a
// console message, an error, a dialog - so taking it out afterwards is what keeps the guarantee.
function scrubbed(ctx, text) {
 var out = String(text);
 if (!ctx || !ctx.hidden) { return out; }
 if (ctx.forms === undefined) { ctx.forms = hiddenForms(ctx); }
 return ctx.forms ? out.replace(ctx.forms, function () { return ctx.shown; }) : out;
}

// Every way a hidden address could be written back, as one expression: the address as it was given
// and as a browser writes it, with and without its scheme and closing slash; the host; and the parts
// of it that name the page rather than the site, such as the id in a chat's path. Longest first, in
// one pass, so a short part never cuts a longer one and a name put in is never read again.
function hiddenForms(ctx) {
 var forms = [];
 function add(text) {
  text = String(text || "");
  if (text.length > 1 && forms.indexOf(text) < 0) { forms.push(text); }
 }
 function addBoth(text) { add(text); add(String(text || "").replace(/\/+$/, "")); }
 addBoth(ctx.url);
 add(ctx.host);
 try {
  var read = new nodeUrl.URL(ctx.url);
  var tail = read.pathname + read.search + read.hash;
  addBoth(read.href);
  addBoth(read.host + tail);
  add(read.host);
  if (read.hostname.indexOf(".") > 0) { add(read.hostname); }
  if (tail.length >= hiddenPartLength) { addBoth(tail); }
  (read.pathname + "/" + read.search.replace(/^\?/, "").replace(/[&=]/g, "/") + "/" + read.hash.replace(/^#/, ""))
   .split("/").forEach(function (part) {
    if (part.length < hiddenPartLength) { return; }
    add(part);
    try { add(decodeURIComponent(part)); } catch (err) { add(part); }
   });
 } catch (err) { /* an address URL cannot read is held by the forms above */ }
 if (!forms.length) { return null; }
 forms.sort(function (a, b) { return b.length - a.length; });
 return new RegExp(forms.map(function (f) { return f.replace(/[.*+?^${}()|[\]\\\/-]/g, "\\$&"); }).join("|"), "gi");
}

// The file a fixture name is served from, or "" when it climbs out of the fixture folder.
function fixtureFile(name) {
 var full = path.resolve(fixturePagesDir, name);
 return full.indexOf(fixturePagesDir + path.sep) === 0 ? full : "";
}

function allNames() {
 if (!fs.existsSync(jsDir)) { configError("there is no " + shownPath(jsDir) + " to read bookmarklets from"); }
 return fs.readdirSync(jsDir)
  .filter(function (f) { return /\.js$/i.test(f); })
  .map(function (f) { return f.replace(/\.js$/i, ""); })
  .sort();
}

// The code a browser runs, which is the bookmarklet without its javascript: scheme, and how many
// characters the scheme took with it.
function stripScheme(line) {
 var m = /^\s*javascript:/i.exec(line);
 return m ? { code: line.slice(m[0].length), offset: m[0].length } : { code: line, offset: 0 };
}

function parseError(code, label) {
 try {
  new vm.Script(code, { filename: label });
  return null;
 } catch (err) {
  return err;
 }
}

// Where each file line starts in the lines joined with nothing between them.
function startsOf(lines) {
 var at = 0, starts = [];
 for (var i = 0; i < lines.length; i++) { starts.push(at); at += lines[i].length; }
 return starts;
}

// Percent escapes decoded the way a browser decodes a javascript: URL: a valid escape becomes the
// character it names, and anything that is not one is left as it stands, so a "100%" in a style
// string survives while the %16 in i%16 does not.
function percentDecode(text) {
 return String(text).replace(/(?:%[0-9A-Fa-f]{2})+/g, function (run) {
  try {
   return decodeURIComponent(run);
  } catch (err) {
   var out = "";
   for (var i = 0; i < run.length; i += 3) { out += String.fromCharCode(parseInt(run.substr(i + 1, 2), 16)); }
   return out;
  }
 });
}

// The file line whose end runs into the line below it once the breaks are gone. Putting one space
// back at a time finds it; where no single space is enough, every junction that merges two words is
// named instead.
function junctionNote(lines) {
 var i;
 for (i = 0; i < lines.length - 1; i++) {
  var probe = lines.slice(0, i + 1).join("") + " " + lines.slice(i + 1).join("");
  if (!parseError(stripScheme(probe).code, "junction")) { return "line " + (i + 1) + " runs into the line below it"; }
 }
 var merged = [];
 for (i = 0; i < lines.length - 1; i++) {
  if (/[A-Za-z0-9_$]$/.test(lines[i]) && /^[A-Za-z0-9_$]/.test(lines[i + 1])) { merged.push(i + 1); }
 }
 if (merged.length) { return "lines " + merged.join(", ") + " run into the lines below them"; }
 return "no single line break accounts for it";
}

// Lines holding something a URL field reads as a percent escape.
function percentNote(lines) {
 var found = [];
 for (var i = 0; i < lines.length; i++) {
  if (/%[0-9A-Fa-f]{2}/.test(lines[i])) { found.push(i + 1); }
 }
 if (!found.length) { return "somewhere in the file"; }
 return (found.length == 1 ? "line " : "lines ") + found.slice(0, 6).join(", ")
  + (found.length > 6 ? " and " + (found.length - 6) + " more" : "");
}

// A line comment swallows the rest of a bookmarklet once the breaks are gone, so it is worth
// naming when nothing parses.
function commentNote(lines) {
 var found = [];
 for (var i = 0; i < lines.length; i++) {
  if (/^\s*\/\//.test(lines[i])) { found.push(i + 1); }
 }
 if (!found.length) { return ""; }
 return " (" + (found.length == 1
  ? "line " + found[0] + " starts"
  : "lines " + found.slice(0, 6).join(", ") + " start")
  + " with a line comment, which swallows everything after it on one line)";
}

// What in the code could pass for malicious, read off the source with its block comments taken
// out so a comment that names a thing is not taken for the thing. The empty string when nothing.
function unsafeNote(code) {
 var bare = String(code).replace(/\/\*[\s\S]*?\*\//g, " ");
 if (/\bdocument\s*(\.\s*cookie\b|\[\s*["'`]cookie["'`]\s*\])/.test(bare)) {
  return "it touches document.cookie, and a bookmarklet never reads or writes cookies";
 }
 if (/\beval\s*\(/.test(bare)) { return "it runs a string as code with eval()"; }
 if (/\bnew\s+Function\s*\(|(^|[^.\w$])Function\s*\(/.test(bare)) { return "it runs a string as code with the Function constructor"; }
 if (/\bset(Timeout|Interval)\s*\(\s*["'`]/.test(bare)) { return "it runs a string as code by handing one to setTimeout or setInterval"; }
 if (/(^|[^.\w$])import\s*\(/.test(bare)) { return "it loads code at run time with import()"; }
 var makesScript = /createElement\s*\(\s*["'`]script["'`]\s*\)/i.test(bare);
 var setsSrc = /\.src\s*=|setAttribute\s*\(\s*["'`]src["'`]/.test(bare);
 var pinsIt = /\.integrity\s*=|setAttribute\s*\(\s*["'`]integrity["'`]/.test(bare);
 if (makesScript && setsSrc && !pinsIt) {
  return "it loads a <script> by its src with no integrity hash, so the file that runs is not"
   + " pinned to the file that was reviewed";
 }
 return "";
}

// Everything knowable about a bookmarklet without a browser.
function checkFile(file, name) {
 return checkText(fs.readFileSync(file, "utf8").replace(/^﻿/, ""), name);
}

function checkText(text, name) {
 var lines = text.split(/\r?\n/);

 var spaced = stripScheme(text.replace(/\s*\r?\n\s*/g, " ").trim());
 var strict = stripScheme(lines.join(""));

 var spacedErr = parseError(spaced.code, name + ".js");
 var strictErr = parseError(strict.code, name + ".js");

 if (spacedErr && strictErr) {
  return { ok: false, reason: "does not parse on one line: " + spacedErr.message + commentNote(lines) };
 }
 if (strictErr) {
  return { ok: false, reason: junctionNote(lines) + " once the line break is taken out with nothing in"
   + " its place, which is what a bookmarks bar does: " + strictErr.message };
 }
 if (spacedErr) {
  return { ok: false, reason: "parses with its line breaks taken out, but not with each one replaced"
   + " by a space, which is how bookmarklet.js copy joins it: " + spacedErr.message };
 }

 var decoded = percentDecode(strict.code);
 var changed = decoded !== strict.code;
 if (changed) {
  var decodedErr = parseError(decoded, name + ".js");
  if (decodedErr) {
   return { ok: false, reason: "a percent escape on " + percentNote(lines) + " decodes into the code"
    + " when the URL field reads it, the way the %16 in i%16 becomes a control character: "
    + decodedErr.message };
  }
 }

 var unsafe = unsafeNote(decoded);
 if (unsafe) { return { ok: false, reason: "unsafe: " + unsafe }; }

 return {
  ok: true,
  code: decoded,
  decodeChanged: changed,
  // The file as it reads, which is what a failure report quotes: the browser ran one line, and
  // nobody debugging a bookmarklet reads that line.
  lines: lines,
  starts: startsOf(lines),
  offset: strict.offset,
  spacedLength: spaced.code.length,
  strictLength: strict.code.length
 };
}

// The line in the formatted file a column of the one line came from.
function lineOfColumn(check, column) {
 var at = column - 1 + check.offset;
 var line = 0;
 for (var i = 0; i < check.starts.length; i++) {
  if (check.starts[i] <= at) { line = i + 1; } else { break; }
 }
 return line;
}

// A run step that sets variables first, { "run": { "set": { "img": "pic.png" } } }, runs the file with
// the one string it declares as var img = "..." holding the entry's value instead, which is the edit
// a reader makes before saving a bookmarklet that asks to be changed. The value goes in as a string
// literal, so a quote or a backslash in it stays inside the string, and the file so changed is checked
// again from the top. Nothing is ever written back to the file.
var setNamePattern = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
var stringLiteralSource = /"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'/.source;

// The variables a run step sets, or null for a plain { "run": true }.
function setOf(step) {
 var run = step && step.run;
 return run && typeof run == "object" && run.set && typeof run.set == "object" ? run.set : null;
}

// How a set reads in a note or a reason: img set to "pic.png".
function setText(set) {
 return Object.keys(set).map(function (n) { return n + " set to " + JSON.stringify(set[n]); }).join(", ");
}

// Where a file declares a name, read with its block comments blanked rather than removed, so a comment
// that shows a declaration is not taken for one and every offset still points into the file. Every
// var, let and const of the name is counted; the string a set replaces is the one declared as
// var <name> = "<string>", with nothing after the string but the end of the declaration.
function declarationsOf(text, name) {
 var bare = String(text).replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\r\n]/g, " "); });
 var word = escapeRegExp(name);
 var all = 0;
 var strings = [];
 eachMatch(bare, new RegExp("(^|[^\\w$.])(var|let|const)\\s+" + word + "(?![\\w$])", "g"), function () { all++; });
 var declared = new RegExp("(^|[^\\w$.])var\\s+" + word + "\\s*=\\s*(" + stringLiteralSource + ")(?=\\s*[;,])", "g");
 eachMatch(bare, declared, function (m) {
  var end = m.index + m[0].length;
  strings.push({ start: end - m[2].length, end: end });
 });
 return { all: all, strings: strings };
}

// The file's text with each variable a set names holding the entry's value, or the reason it cannot.
function textWithSet(text, set) {
 var out = text;
 var names = Object.keys(set);
 for (var i = 0; i < names.length; i++) {
  var name = names[i];
  var found = declarationsOf(out, name);
  if (!found.all) { return { reason: "set names " + name + ", which the bookmarklet never declares" }; }
  if (found.all > 1) {
   return { reason: "set names " + name + ", which the bookmarklet declares " + found.all + " times, and set"
    + " changes the one declaration a reader would edit" };
  }
  if (found.strings.length != 1) {
   return { reason: "set names " + name + ", which the bookmarklet does not declare as var " + name
    + " = \"a string\"" };
  }
  var at = found.strings[0];
  out = out.slice(0, at.start) + JSON.stringify(String(set[name])) + out.slice(at.end);
 }
 return { text: out };
}

// What a run step that sets variables runs: the file with the values in, checked again exactly as the
// file itself was - both joins, the URL field's decoding, and nothing that could pass for malicious.
// The lines and where they start come from the changed file, so a line an error is read back to is
// still the line it came from, however much longer the value made the line it went into.
function checkWithSet(file, name, set) {
 var changed = textWithSet(fs.readFileSync(file, "utf8").replace(/^﻿/, ""), set);
 if (changed.reason) { return { ok: false, reason: changed.reason }; }
 var check = checkText(changed.text, name);
 if (!check.ok) { return { ok: false, reason: "with " + setText(set) + ", " + check.reason }; }
 check.set = set;
 return check;
}

// Why a run step's set is refused before any browser starts, or "" when it is not. A file that fails
// its own check is left to the run, which says what is wrong with the file itself.
function setRefusal(name, set) {
 var file = bookmarkletFile(name);
 if (!checkFile(file, name).ok) { return ""; }
 var check = checkWithSet(file, name, set);
 return check.ok ? "" : check.reason;
}

// ----------------------------------------------------------------------------------------------- //
// test-bm.json
// ----------------------------------------------------------------------------------------------- //

function readConfig() {
 if (!fs.existsSync(configFile)) { return {}; }
 var raw;
 try {
  raw = JSON.parse(fs.readFileSync(configFile, "utf8").replace(/^﻿/, ""));
 } catch (err) {
  configError(shownPath(configFile) + " does not parse: " + err.message);
 }
 if (!raw || typeof raw != "object" || Array.isArray(raw)) { configError(shownPath(configFile) + " is not an object"); }
 var out = {};
 Object.keys(raw).forEach(function (key) {
  if (key != "$schema") { out[key] = raw[key]; }
 });
 return out;
}

function isStringList(value) {
 return Array.isArray(value) && value.every(function (v) { return typeof v == "string" && v.length; });
}

// A run step that is not { "run": true }: an object holding set, and set holding variable names, each
// with a string. Whether the bookmarklet declares them is read from its file by validateConfig.
function validateRunSet(run, where, problems) {
 if (!run || typeof run != "object" || Array.isArray(run)) {
  problems.push(where + ": run takes true, or { \"set\": { \"<name>\": \"<value>\" } } to run it with variables set");
  return;
 }
 Object.keys(run).forEach(function (k) {
  if (k != "set") { problems.push(where + ": run has no " + k + " - it takes set, or true"); }
 });
 var set = run.set;
 if (!set || typeof set != "object" || Array.isArray(set) || !Object.keys(set).length) {
  problems.push(where + ": set takes the variables to set and their values, such as { \"img\": \"pic.png\" }");
  return;
 }
 Object.keys(set).forEach(function (n) {
  if (!setNamePattern.test(n)) {
   problems.push(where + ": set takes variable names, and " + JSON.stringify(n) + " is not one");
  }
  if (typeof set[n] != "string") {
   problems.push(where + ": set takes a string for " + n + ", the text a reader would type between its quotes");
  }
 });
}

// A viewport step's size: a width and a height, each a whole number of pixels a window could have.
function validateViewport(size, where, problems) {
 var shape = "viewport takes { \"width\": <pixels>, \"height\": <pixels> }, such as { \"width\": 1024, \"height\": 720 }";
 if (!size || typeof size != "object" || Array.isArray(size)) {
  problems.push(where + ": " + shape);
  return;
 }
 Object.keys(size).forEach(function (k) {
  if (k != "width" && k != "height") { problems.push(where + ": viewport has no " + k + " - it takes width and height"); }
 });
 ["width", "height"].forEach(function (k) {
  var n = size[k];
  if (typeof n != "number" || !Number.isInteger(n) || n < viewportLimits.least || n > viewportLimits.most) {
   problems.push(where + ": viewport takes a " + k + " of whole pixels from " + viewportLimits.least
    + " to " + viewportLimits.most);
  }
 });
}

// The engines an entry runs in when the run names none: a list of known engines, each once.
function validateBrowsers(entry, name, problems) {
 if (entry.browsers === undefined) { return; }
 var list = entry.browsers;
 if (!Array.isArray(list) || !list.length) {
  problems.push(name + ": browsers takes a list of engines, such as [\"chromium\", \"firefox\"]");
  return;
 }
 list.forEach(function (b, i) {
  if (engines.indexOf(b) < 0) {
   problems.push(name + ": browsers has no engine " + JSON.stringify(b) + " - it takes " + engines.join(" or "));
  } else if (list.indexOf(b) !== i) {
   problems.push(name + ": browsers names " + b + " twice");
  }
 });
 if (entry.auth !== undefined && list.some(function (b) { return b != defaultEngine; })) {
  problems.push(name + ": an entry with auth runs in " + defaultEngine + " only - the sign-in launcher gives a "
   + defaultEngine + " browser");
 }
 if (entry.drive !== undefined && list.some(function (b) { return b != defaultEngine; })) {
  problems.push(name + ": an everyday entry runs in the everyday browser, which is Chrome, so browsers names "
   + defaultEngine + " only");
 }
}

// Where a click, a hover or a drag lands when it is not the element's centre: an offset from that
// centre, in CSS pixels, each way.
function validateAt(at, where, problems) {
 var shape = "at takes { \"dx\": <pixels>, \"dy\": <pixels> }, an offset from the element's centre";
 if (!at || typeof at != "object" || Array.isArray(at)) {
  problems.push(where + ": " + shape);
  return;
 }
 Object.keys(at).forEach(function (k) {
  if (k != "dx" && k != "dy") { problems.push(where + ": at has no " + k + " - it takes dx and dy"); }
 });
 ["dx", "dy"].forEach(function (k) {
  var n = at[k];
  if (typeof n != "number" || !isFinite(n) || Math.abs(n) > offsetLimit) {
   problems.push(where + ": at takes a " + k + " of CSS pixels, at most " + offsetLimit + " either way");
  }
 });
}

// How far a drag moves the pointer from where it pressed: whole CSS pixels either way, as a reader's
// pointer moves, and no further than an offset may reach.
function validateBy(by, where, problems) {
 var shape = "drag takes by: { \"dx\": <pixels>, \"dy\": <pixels> }, how far to move the pointer before it lets go";
 if (!by || typeof by != "object" || Array.isArray(by)) {
  problems.push(where + ": " + shape);
  return;
 }
 Object.keys(by).forEach(function (k) {
  if (k != "dx" && k != "dy") { problems.push(where + ": by has no " + k + " - it takes dx and dy"); }
 });
 ["dx", "dy"].forEach(function (k) {
  var n = by[k];
  if (typeof n != "number" || !Number.isInteger(n) || Math.abs(n) > offsetLimit) {
   problems.push(where + ": by takes a " + k + " of whole CSS pixels from -" + offsetLimit + " to " + offsetLimit);
  }
 });
}

// A clipboard expect that is not the whole value: an element's own value, or how the value reads.
function validateClipboard(said, where, problems) {
 if (typeof said == "string") { return; }
 var shape = "clipboard takes the whole value, or { selector, attr } for an element's own value, or"
  + " startsWith, singleLine and nonEmpty for how it reads";
 if (!said || typeof said != "object" || Array.isArray(said) || !Object.keys(said).length) {
  problems.push(where + ": " + shape);
  return;
 }
 Object.keys(said).forEach(function (k) {
  if (clipboardKeys.indexOf(k) < 0) { problems.push(where + ": clipboard has no " + k); }
 });
 if ((said.selector === undefined) !== (said.attr === undefined)) {
  problems.push(where + ": clipboard takes a selector and an attr together, the element and the value of it the"
   + " clipboard holds");
 }
 if (said.selector !== undefined && (typeof said.selector != "string" || !said.selector.length)) {
  problems.push(where + ": clipboard's selector takes a selector");
 }
 if (said.attr !== undefined && (typeof said.attr != "string" || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(said.attr))) {
  problems.push(where + ": clipboard's attr takes the name of a property or an attribute, such as href");
 }
 if (said.startsWith !== undefined && (typeof said.startsWith != "string" || !said.startsWith.length)) {
  problems.push(where + ": clipboard's startsWith takes the text the value opens with");
 }
 if (said.singleLine !== undefined && said.singleLine !== true) { problems.push(where + ": singleLine takes true"); }
 if (said.nonEmpty !== undefined && said.nonEmpty !== true) { problems.push(where + ": nonEmpty takes true"); }
}

function validateShow(show, where, problems) {
 if (!show || typeof show != "object" || Array.isArray(show)) {
  problems.push(where + ": show takes { \"what\": \"clipboard\" }, { \"what\": \"dialog\" } or { \"what\": \"nothing\" }");
  return;
 }
 Object.keys(show).forEach(function (k) {
  if (showKeys.indexOf(k) < 0) { problems.push(where + ": show has no " + k + " - it takes what, as and title"); }
 });
 if (showWhats.indexOf(show.what) < 0) { problems.push(where + ": show what takes " + showWhats.join(", ")); }
 if (show.what != "clipboard" && (show.as !== undefined || show.title !== undefined)) {
  problems.push(where + ": as and title say how a clipboard is shown, and go with what clipboard");
 }
 if (show.as !== undefined && showReadings.indexOf(show.as) < 0) {
  problems.push(where + ": show as takes " + showReadings.join(" or "));
 }
 if (show.title !== undefined && (typeof show.title != "string" || !show.title.trim())) {
  problems.push(where + ": show title takes the name of the note");
 }
}

function validateStep(step, where, problems) {
 if (!step || typeof step != "object" || Array.isArray(step)) {
  problems.push(where + " is not an object");
  return;
 }
 var actions = Object.keys(step).filter(function (k) { return stepActions.indexOf(k) >= 0; });
 if (step.set !== undefined) {
  problems.push(where + ": set goes inside a run step, as { \"run\": { \"set\": { \"<name>\": \"<value>\" } } }");
 }
 Object.keys(step).forEach(function (k) {
  if (k != "set" && stepActions.indexOf(k) < 0 && stepExtras.indexOf(k) < 0) { problems.push(where + ": unknown property " + k); }
 });
 if (actions.length != 1) {
  problems.push(where + " needs exactly one of " + stepActions.join(", ") + ", and carries " + actions.length);
  return;
 }
 var action = actions[0];
 if (action == "run" && step.run !== true) { validateRunSet(step.run, where, problems); }
 if (action == "bookmarklet" && (typeof step.bookmarklet != "string" || !step.bookmarklet.length)) {
  problems.push(where + ": bookmarklet takes the name of another bookmarklet in JSFormatted, to run first");
 }
 if (action == "hover" && (typeof step.hover != "string" || !step.hover.length)) {
  problems.push(where + ": hover takes a selector");
 }
 if (action == "drag") {
  if (typeof step.drag != "string" || !step.drag.length) { problems.push(where + ": drag takes a selector"); }
  validateBy(step.by, where, problems);
 } else if (step.by !== undefined) {
  problems.push(where + ": by goes with a drag");
 }
 if (step.button !== undefined) {
  if (action != "click") {
   problems.push(where + ": button goes with a click");
  } else if (buttons.indexOf(step.button) < 0) {
   problems.push(where + ": button takes " + buttons.join(", "));
  }
 }
 if (step.withText !== undefined) {
  if (pointerSteps.indexOf(action) < 0) {
   problems.push(where + ": withText goes with a click, a hover or a drag");
  } else if (typeof step.withText != "string" || !step.withText.trim()) {
   problems.push(where + ": withText takes the element's own text");
  }
 }
 if (step.at !== undefined) {
  if (pointerSteps.indexOf(action) < 0) {
   problems.push(where + ": at goes with a click, a hover or a drag");
  } else {
   validateAt(step.at, where, problems);
  }
 }
 if (step.via !== undefined) {
  if (inputSteps.indexOf(action) < 0) {
   problems.push(where + ": via goes with a click, a hover, a drag, a fill or a press, the steps that send input");
  } else if (inputs.indexOf(step.via) < 0) {
   problems.push(where + ": via takes cdp, input inside the tab, or desktop, the computer's own mouse and keyboard");
  }
 }
 if (action == "click" && typeof step.click != "string") { problems.push(where + ": click takes a selector"); }
 if (action == "press" && typeof step.press != "string") { problems.push(where + ": press takes a key"); }
 if (action == "select" && typeof step.select != "string") { problems.push(where + ": select takes a selector"); }
 if (action == "wait" && typeof step.wait != "number" && typeof step.wait != "string") {
  problems.push(where + ": wait takes milliseconds or a selector");
 }
 if (action == "detach" && (typeof step.detach != "string" || !step.detach.length)) {
  problems.push(where + ": detach takes a selector");
 }
 if (action == "attach" && (typeof step.attach != "string" || !step.attach.length)) {
  problems.push(where + ": attach takes the name a detach step gave what it took off the page");
 }
 if (action == "viewport") { validateViewport(step.viewport, where, problems); }
 if (action == "show") { validateShow(step.show, where, problems); }
 if (step.as !== undefined) {
  if (step.detach === undefined) { problems.push(where + ": as names what a detach step took, and goes with one"); }
  if (typeof step.as != "string" || !step.as.length) { problems.push(where + ": as takes a name"); }
 }
 if (action == "answer") {
  var said = step.answer;
  if (!said || typeof said != "object" || Array.isArray(said)) {
   problems.push(where + ": answer takes { host, status } or { host, pass: true }");
  } else {
   Object.keys(said).forEach(function (k) {
    if (answerKeys.indexOf(k) < 0) { problems.push(where + ": answer has no " + k); }
   });
   if (typeof said.host != "string" || !hostPattern.test(said.host)) {
    problems.push(where + ": answer takes a host name such as api.example.com, or *.example.com for its subdomains");
   }
   if (said.pass !== undefined && said.pass !== true) { problems.push(where + ": pass takes true"); }
   if (said.pass === true && (said.status !== undefined || said.body !== undefined || said.contentType !== undefined)) {
    problems.push(where + ": answer either hands the host back to the network or answers it, never both");
   }
   if (said.pass === undefined) {
    if (typeof said.status != "number" || said.status < 100 || said.status > 599) {
     problems.push(where + ": answer takes the status to answer with, from 100 to 599, or pass: true to hand the host back to the network");
    }
    if (said.body !== undefined && typeof said.body != "string") {
     problems.push(where + ": body takes the text to answer with");
    }
    if (said.contentType !== undefined && (typeof said.contentType != "string" || !said.contentType.trim())) {
     problems.push(where + ": contentType takes a media type such as application/json");
    }
   }
  }
 }
 if (action == "fill") {
  var selector = typeof step.fill == "string" ? step.fill : (step.fill && step.fill.selector);
  var value = typeof step.fill == "string"
   ? (step.value !== undefined ? step.value : step.text)
   : (step.fill && step.fill.value);
  if (typeof selector != "string") { problems.push(where + ": fill takes a selector"); }
  if (value === undefined) { problems.push(where + ": fill takes a value"); }
 }
 if (action == "expect") {
  var want = step.expect;
  if (!want || typeof want != "object" || Array.isArray(want)) {
   problems.push(where + ": expect takes an object");
   return;
  }
  Object.keys(want).forEach(function (k) {
   if (expectKeys.indexOf(k) < 0) { problems.push(where + ": expect has no " + k); }
  });
  var valueOnly = want.clipboard !== undefined || want.location !== undefined || want.popup !== undefined
   || want.download !== undefined || want.requests !== undefined || want.storage !== undefined
   || want.check !== undefined;
  if (!valueOnly && typeof want.selector != "string") {
   problems.push(where + ": expect takes a selector, a clipboard value, a location, a popup, a download, a count"
    + " of requests, storage, or a check");
  }
  if (want.clipboard !== undefined) { validateClipboard(want.clipboard, where, problems); }
  if (want.storage !== undefined) {
   if (storageAreas.indexOf(want.storage) < 0) { problems.push(where + ": storage takes local or session"); }
   if (want.selector !== undefined) { problems.push(where + ": storage compares the page's stored keys, and takes no selector"); }
   if (want.newKeys === undefined && want.valueIncludes === undefined) {
    problems.push(where + ": storage takes newKeys, how many keys are new, or valueIncludes, text each new key's"
     + " value holds");
   }
  }
  if (want.newKeys !== undefined && (typeof want.newKeys != "number" || !Number.isInteger(want.newKeys) || want.newKeys < 0)) {
   problems.push(where + ": newKeys takes a whole number");
  }
  if (want.valueIncludes !== undefined && (typeof want.valueIncludes != "string" || !want.valueIncludes.length)) {
   problems.push(where + ": valueIncludes takes the text a new key's value holds");
  }
  if (want.remove !== undefined && typeof want.remove != "boolean") { problems.push(where + ": remove takes true or false"); }
  ["newKeys", "valueIncludes", "remove"].forEach(function (k) {
   if (want[k] !== undefined && want.storage === undefined) { problems.push(where + ": " + k + " goes with storage"); }
  });
  if (want.check !== undefined) {
   if (typeof want.check != "string" || !checkNamePattern.test(want.check)) {
    problems.push(where + ": check takes the name of a check the everyday driver holds, in lower-case letters,"
     + " digits and hyphens");
   }
   if (want.selector !== undefined) { problems.push(where + ": check names a check the driver holds, and takes no selector"); }
  }
  if (want.requests !== undefined) {
   if (typeof want.requests != "string" || !hostPattern.test(want.requests)) {
    problems.push(where + ": requests takes a host name such as api.example.com");
   }
   if (want.selector !== undefined) {
    problems.push(where + ": requests counts what the bookmarklet sent, and takes no selector");
   }
   if ((want.count === undefined) === (want.atMost === undefined)) {
    problems.push(where + ": requests takes count, the number of requests to that host, or atMost, a bound on it");
   }
  }
  if (want.atMost !== undefined && typeof want.atMost != "number") { problems.push(where + ": atMost takes a number"); }
  if (want.atMost !== undefined && want.requests === undefined) {
   problems.push(where + ": atMost bounds a count of requests, and goes with requests");
  }
  if (want.location !== undefined && typeof want.location != "string") { problems.push(where + ": location takes a string"); }
  if (want.popup !== undefined && (typeof want.popup != "string" || !want.popup.length)) {
   problems.push(where + ": popup takes the text the new tab's address holds");
  }
  if (want.download !== undefined) {
   if (typeof want.download != "string" || !want.download.length) {
    problems.push(where + ": download takes the text the saved file's name holds");
   }
   if (want.selector !== undefined) { problems.push(where + ": download reads a file the page saved, and takes no selector"); }
  }
  if (want.png !== undefined) {
   if (typeof want.png != "string" || !/^[1-9]\d*x[1-9]\d*$/.test(want.png)) {
    problems.push(where + ": png takes the image's size, as 320x180");
   }
   if (want.download === undefined) { problems.push(where + ": png is the size of a saved image, and goes with download"); }
  }
  if (!valueOnly && want.visible === undefined && want.hidden === undefined && want.clear === undefined
   && want.count === undefined && want.matches === undefined && want.text === undefined) {
   problems.push(where + ": expect takes visible, hidden, clear, count, matches, text, clipboard, location, popup or requests");
  }
  if (want.count !== undefined && typeof want.count != "number") { problems.push(where + ": count takes a number"); }
  if (want.matches !== undefined && (typeof want.matches != "string" || !want.matches.length)) {
   problems.push(where + ": matches takes the selector to count against");
  }
  if (want.visible !== undefined && want.visible !== true) { problems.push(where + ": visible takes true - for the other way round, ask for hidden"); }
  if (want.hidden !== undefined && want.hidden !== true) { problems.push(where + ": hidden takes true - for the other way round, ask for visible"); }
  if (want.clear !== undefined && want.clear !== true) {
   problems.push(where + ": clear takes true - text that runs over its neighbour is a defect, and there is nothing to assert in it");
  }
  if (want.clear !== undefined && want.hidden !== undefined) {
   problems.push(where + ": clear reads where an element's text is painted, and a hidden element paints none");
  }
 }
}

function validateConfig(config, names) {
 var problems = [];
 // One entry, as test-bm.json writes it or as the signedInRun inside one. name is how a message names
 // it, and bookmarklet the file it is for: the two are one, except in a signedInRun.
 function checkEntry(name, bookmarklet, entry, inner) {
  if (!entry || typeof entry != "object" || Array.isArray(entry)) {
   problems.push(name + ": the entry is not an object");
   return;
  }
  Object.keys(entry).forEach(function (key) {
   if (entryKeys.indexOf(key) < 0) { problems.push(name + ": unknown property " + key); }
  });
  if (inner) { validateSignedInRun(entry, name, problems); }
  if (entry.url !== undefined && typeof entry.url != "string") { problems.push(name + ": url takes a string"); }
  // A sign-in in the address is a credential in this file. The message never repeats the address.
  if (typeof entry.url == "string" && carriesSignIn(entry.url)) { problems.push(name + ": url carries a sign-in"); }
  if (typeof entry.url == "string" && /^\$/.test(entry.url.trim()) && !urlVariable(entry.url)) {
   problems.push(name + ": a url naming an environment variable is written as $NAME, in upper case");
  }
  if (typeof entry.url == "string" && !urlVariable(entry.url)) {
   var fixture = fixtureName(entry.url);
   if (fixture !== null) {
    var page = fixtureFile(fixture.page);
    if (!page) {
     problems.push(name + ": " + entry.url + " reaches outside " + shownPath(fixturePagesDir));
    } else if (!fs.existsSync(page)) {
     problems.push(name + ": there is no " + shownPath(page));
    }
   }
  }
  if (entry.scheduled !== undefined && typeof entry.scheduled != "boolean") { problems.push(name + ": scheduled takes true or false"); }
  if (entry.skip !== undefined && (typeof entry.skip != "string" || !entry.skip.length)) { problems.push(name + ": skip takes a reason"); }
  if (entry.deprecated !== undefined) { validateDeprecated(entry, name, problems); }
  if (entry.byHand !== undefined) { validateByHand(entry, name, problems); }
  if (entry.timeout !== undefined && typeof entry.timeout != "number") { problems.push(name + ": timeout takes milliseconds"); }
  if (entry.settle !== undefined && typeof entry.settle != "number") { problems.push(name + ": settle takes milliseconds"); }
  if (entry.auth !== undefined && (typeof entry.auth != "string" || !siteNamePattern.test(entry.auth))) {
   problems.push(name + ": auth takes a site name of lower-case letters, digits and hyphens, such as chatgpt");
  }
  if (entry.auth !== undefined && (typeof entry.signedIn != "string" || !entry.signedIn.length)) {
   problems.push(name + ": an entry with auth names signedIn, a selector only a signed-in page has");
  }
  if (entry.drive !== undefined && drives.indexOf(entry.drive) < 0) {
   problems.push(name + ": drive takes \"everyday\", the maintainer's everyday browser through the everyday driver");
  }
  var everyday = entry.drive === "everyday";
  if (entry.personal !== undefined && entry.personal !== true) { problems.push(name + ": personal takes true"); }
  if (entry.personal !== undefined && !everyday) { problems.push(name + ": personal goes with drive everyday"); }
  if (entry.signedIn !== undefined && entry.auth === undefined && !everyday) {
   problems.push(name + ": signedIn goes with auth, or with drive everyday");
  }
  if (everyday && entry.signedIn !== undefined && (typeof entry.signedIn != "string" || !entry.signedIn.length)) {
   problems.push(name + ": signedIn takes a selector only a signed-in page has");
  }
  if (everyday) { validateEveryday(entry, name, problems); }
  if (entry.auth !== undefined && entry.scheduled === true) {
   problems.push(name + ": an entry with auth is never scheduled - an unattended run has no one to sign in");
  }
  validateBrowsers(entry, name, problems);
  if (entry.capture !== undefined && entry.capture !== true) { problems.push(name + ": capture takes true"); }
  if (entry.capture === true && entry.auth !== undefined) {
   problems.push(name + ": an entry with auth captures nothing - a signed-in page shows the account and what it holds");
  }
  if (entry.network !== undefined) {
   if (!Array.isArray(entry.network)) {
    problems.push(name + ": network takes a list of { host, reason }");
   } else {
    entry.network.forEach(function (n, i) {
     if (!n || typeof n != "object" || Array.isArray(n)) {
      problems.push(name + ": network " + (i + 1) + " is not an object");
      return;
     }
     Object.keys(n).forEach(function (k) {
      if (k != "host" && k != "reason") { problems.push(name + ": network " + (i + 1) + " has no " + k); }
     });
     if (typeof n.host != "string" || !hostPattern.test(n.host)) {
      problems.push(name + ": network " + (i + 1) + ": host takes a host name such as api.example.com, or *.example.com for its subdomains");
     }
     if (typeof n.reason != "string" || !n.reason.trim()) {
      problems.push(name + ": network " + (i + 1) + ": a host is named only with the reason it is needed");
     }
    });
   }
  }
  if (entry.requires !== undefined && !isStringList(entry.requires)) { problems.push(name + ": requires takes a list of selectors"); }
  if (entry.permissions !== undefined && !isStringList(entry.permissions)) { problems.push(name + ": permissions takes a list of names"); }
  if (entry.dialogs !== undefined) {
   if (!Array.isArray(entry.dialogs)) {
    problems.push(name + ": dialogs takes a list of answers");
   } else {
    entry.dialogs.forEach(function (answer, i) {
     if (!answer || typeof answer != "object" || Array.isArray(answer)) {
      problems.push(name + ": dialog " + (i + 1) + " is not an object");
      return;
     }
     Object.keys(answer).forEach(function (k) {
      if (k != "accept" && k != "text") { problems.push(name + ": dialog " + (i + 1) + " has no " + k); }
     });
     if (answer.accept !== undefined && typeof answer.accept != "boolean") {
      problems.push(name + ": dialog " + (i + 1) + ": accept takes true or false");
     }
    });
   }
  }
  if (entry.steps !== undefined) {
   if (!Array.isArray(entry.steps)) {
    problems.push(name + ": steps takes a list");
   } else {
    // Each step on its own, then the three things only the whole list can say: that an attach has
    // something to put back, that a host handed to the network was being answered, and that a host
    // the entry answers is a host the entry owns up to reaching.
    var detached = [];
    var answering = [];
    var named = ((entry.network || []).map(function (n) { return n && n.host; }))
     .filter(function (h) { return typeof h == "string"; });
    entry.steps.forEach(function (step, i) {
     var where = name + " step " + (i + 1);
     var before = problems.length;
     validateStep(step, where, problems);
     if (!step || typeof step != "object") { return; }
     // A set that is well formed is read against the file it changes, so a name the bookmarklet does
     // not declare, or a value that would break it, stops the run here rather than in a browser.
     if (problems.length == before && setOf(step)) {
      var refused = setRefusal(bookmarklet, setOf(step));
      if (refused) { problems.push(where + ": " + refused); }
     }
     if (typeof step.bookmarklet == "string" && step.bookmarklet.length) {
      if (step.bookmarklet == bookmarklet) {
       problems.push(where + ": bookmarklet runs another bookmarklet first, and a run step runs this one");
      } else if (names.indexOf(step.bookmarklet) < 0) {
       problems.push(where + ": there is no " + shownPath(bookmarkletFile(step.bookmarklet)) + " to run first");
      }
     }
     if (entry.auth !== undefined && step.show !== undefined) {
      problems.push(where + ": show draws the clipboard or a dialog into a recording, and a signed-in page's"
       + " can hold what the account does, so an entry with auth has none");
     }
     if (!everyday && step.via !== undefined) {
      problems.push(where + ": via says how the everyday driver sends a step's input, and goes in an entry with"
       + " drive everyday");
     }
     if (!everyday && step.expect && typeof step.expect == "object" && step.expect.check !== undefined) {
      problems.push(where + ": check names a check the everyday driver holds, and goes in an entry with drive"
       + " everyday");
     }
     if (typeof step.detach == "string" && step.detach.length) {
      var slot = typeof step.as == "string" && step.as.length ? step.as : step.detach;
      if (detached.indexOf(slot) < 0) { detached.push(slot); }
     }
     if (typeof step.attach == "string" && step.attach.length) {
      var held = detached.indexOf(step.attach);
      if (held < 0) {
       problems.push(where + ": nothing earlier in this entry detached " + step.attach);
      } else {
       detached.splice(held, 1);
      }
     }
     if (!step.answer || typeof step.answer != "object" || typeof step.answer.host != "string") { return; }
     if (step.answer.pass === true) {
      var answered = answering.indexOf(step.answer.host);
      if (answered < 0) {
       problems.push(where + ": nothing earlier in this entry answers " + step.answer.host);
      } else {
       answering.splice(answered, 1);
      }
     } else if (answering.indexOf(step.answer.host) < 0) {
      answering.push(step.answer.host);
     }
     if (!named.some(function (h) { return hostNamed(h, step.answer.host); })) {
      problems.push(where + ": " + step.answer.host + " is answered by this entry and not named in its"
       + " network - a host the bookmarklet reaches is named with the reason whoever answers it");
     }
    });
    // A bookmarklet run first is set-up, and the bookmarklet would otherwise run after load, before
    // the set-up it needs, so an entry with one says where its own bookmarklet runs.
    var stepOf = function (k) { return function (s) { return s && typeof s == "object" && s[k] !== undefined; }; };
    if (entry.steps.some(stepOf("bookmarklet")) && !entry.steps.some(stepOf("run"))) {
     problems.push(name + ": a bookmarklet step runs another bookmarklet first, so the entry names its own run"
      + " with a run step");
    }
   }
  }
  if (!inner && entry.signedInRun !== undefined) {
   checkEntry(name + signedInSuffix, bookmarklet, entry.signedInRun, true);
  }
 }
 Object.keys(config).forEach(function (name) {
  if (names.indexOf(name) < 0) {
   problems.push(name + ": there is no " + shownPath(bookmarkletFile(name)));
   return;
  }
  checkEntry(name, name, config[name], false);
 });
 if (problems.length) { configError(shownPath(configFile) + ":\n  " + problems.join("\n  ")); }
}

// A deprecated entry is the bookmarklet kept as it is: one reason, or the address of what replaces
// it, and nothing else, since nothing runs it and a step or a page left in the entry would read as
// still tested.
function validateDeprecated(entry, name, problems) {
 var said = entry.deprecated;
 if (!said || typeof said != "object" || Array.isArray(said)) {
  problems.push(name + ": deprecated takes { \"why\": <the reason> } or { \"see\": <the address of what replaces it> }");
  return;
 }
 Object.keys(said).forEach(function (k) {
  if (k != "why" && k != "see") { problems.push(name + ": deprecated has no " + k + " - it takes why or see"); }
 });
 var why = said.why !== undefined;
 var see = said.see !== undefined;
 if (why && see) { problems.push(name + ": deprecated takes why or see, not both"); }
 if (!why && !see) { problems.push(name + ": deprecated takes why, the reason, or see, the address of what replaces it"); }
 if (why && (typeof said.why != "string" || !said.why.trim())) { problems.push(name + ": deprecated why takes the reason"); }
 if (see && (typeof said.see != "string" || !/^https:\/\/\S+$/.test(said.see))) {
  problems.push(name + ": deprecated see takes the https address of what replaces it");
 }
 if (entry.byHand !== undefined) { problems.push(name + ": deprecated and byHand - an entry is one or the other"); }
 var others = Object.keys(entry).filter(function (k) { return k != "deprecated" && k != "byHand"; });
 if (others.length) {
  problems.push(name + ": a deprecated entry holds nothing else, since nothing runs it - " + others.join(", "));
 }
}

// A by-hand entry keeps its page and steps as the record of how a person checks it, and nothing only
// a run would use: a skip, a schedule or a capture would each say a run still reaches it.
function validateByHand(entry, name, problems) {
 if (typeof entry.byHand != "string" || !entry.byHand.trim()) {
  problems.push(name + ": byHand takes the reason a person tests it rather than a run");
 }
 if (entry.skip !== undefined) { problems.push(name + ": a by-hand entry is never run, so it takes no skip"); }
 if (entry.scheduled === true) { problems.push(name + ": a by-hand entry is never run, so it is never scheduled"); }
 if (entry.capture === true) { problems.push(name + ": a by-hand entry is never run, so it captures nothing"); }
 if (entry.signedInRun !== undefined) { problems.push(name + ": a by-hand entry is never run, so it takes no signedInRun"); }
}

// What a signedInRun has to be, on top of everything any entry is held to: a run on a page that needs
// a sign-in, named by its own address and by what only the signed-in page has. It is run only beside
// an entry that is run by name or by --all, so it takes no schedule, and it holds no run of its own.
function validateSignedInRun(entry, name, problems) {
 var is = name + ": a signedInRun ";
 if (entry.auth === undefined && entry.drive !== "everyday") {
  problems.push(is + "has auth, or drive everyday - it is the run on a page that needs a sign-in");
 }
 if (entry.auth === undefined && (typeof entry.signedIn != "string" || !entry.signedIn.length)) {
  problems.push(is + "names signedIn, a selector only a signed-in page has");
 }
 if (typeof entry.url != "string" || !entry.url.trim()) { problems.push(is + "names the url it opens"); }
 if (entry.scheduled !== undefined) { problems.push(is + "takes no scheduled - it runs by name and by --all only"); }
 if (entry.signedInRun !== undefined) { problems.push(is + "holds no signedInRun of its own"); }
 if (entry.deprecated !== undefined) { problems.push(is + "is run, so it takes no deprecated"); }
 if (entry.byHand !== undefined) { problems.push(is + "is run, so it takes no byHand"); }
}

// An entry that keeps its bookmarklet out of every run, and the verdict it is reported under. Nothing
// on the way to a browser is done for one: its file is not checked, and no engine, launcher or driver
// is started or loaded for it.
function keptOut(entry) {
 return !!(entry && typeof entry == "object" && (entry.deprecated !== undefined || entry.byHand !== undefined));
}

function keptOutVerdict(entry) {
 if (entry.deprecated !== undefined) {
  var said = entry.deprecated;
  return said.see !== undefined
   ? { verdict: "deprecated", reason: "replaced by " + said.see, see: said.see }
   : { verdict: "deprecated", reason: said.why };
 }
 return { verdict: "by-hand", reason: entry.byHand };
}

// A result that says nothing about any engine, because nothing was run for it.
function ranNothing(result) {
 return result.verdict == "skip" || result.verdict == "deprecated" || result.verdict == "by-hand";
}

// What an entry with drive everyday cannot ask for, because the everyday browser is the maintainer's
// own and the harness reaches it only through the driver. Each rule is something that browser either
// cannot do or must never do: be run unattended, sign in, record, be granted a permission, reach a
// fixture, answer a prompt, or press a key that submits. A personal page is held to selectors, counts
// and states on top of that, which is how nothing it shows can be read into a verdict.
function validateEveryday(entry, name, problems) {
 var is = name + ": an everyday entry ";
 if (entry.scheduled === true) {
  problems.push(is + "is never scheduled - the scheduled run has no desktop and no everyday browser");
 }
 if (entry.auth !== undefined) {
  problems.push(is + "takes no auth - the everyday browser is the maintainer's own, and nothing here signs in to it");
 }
 if (entry.capture !== undefined) { problems.push(is + "captures nothing - the harness records nothing in the everyday browser"); }
 if (entry.permissions !== undefined) {
  problems.push(is + "grants no permissions - the everyday browser's permissions are the maintainer's to give");
 }
 if (entry.network !== undefined) {
  problems.push(is + "names no network - the everyday browser does not watch the requests a bookmarklet sends, so"
   + " a bookmarklet that sends any is tested in the harness's own browser");
 }
 if (typeof entry.url != "string" || !(urlVariable(entry.url) || /^https:\/\/[^\/\s?#]+/i.test(entry.url.trim()))) {
  problems.push(is + "opens a site's own https page, named in url or held by a variable url names - never a fixture"
   + " or the default");
 }
 if (entry.personal === true && entry.signedIn === undefined) {
  problems.push(name + ": a personal everyday entry names signedIn, a selector only the signed-in page has");
 }
 if (Array.isArray(entry.dialogs)) {
  entry.dialogs.forEach(function (answer, i) {
   if (answer && typeof answer == "object" && answer.text !== undefined) {
    problems.push(name + ": dialog " + (i + 1) + ": an everyday entry types into no prompt");
   }
  });
 }
 if (!Array.isArray(entry.steps)) { return; }
 entry.steps.forEach(function (step, i) {
  if (!step || typeof step != "object" || Array.isArray(step)) { return; }
  var where = name + " step " + (i + 1) + ": an everyday entry ";
  Object.keys(everydayRefusedSteps).forEach(function (k) {
   if (step[k] !== undefined) { problems.push(where + "has no " + k + " step - " + everydayRefusedSteps[k]); }
  });
  if (setOf(step)) { problems.push(where + "runs the file as it is - a run that sets variables is the harness's own"); }
  if (step.press !== undefined) {
   if (everydayKeys.indexOf(step.press) < 0) {
    problems.push(where + "presses only " + everydayKeys.join(", ") + " - the rest can submit, send or tick something");
   }
   if (step.selector !== undefined) { problems.push(where + "presses a key where the focus is, so press takes no selector"); }
  }
  var want = step.expect && typeof step.expect == "object" ? step.expect : null;
  if (want) {
   Object.keys(everydayRefusedExpects).forEach(function (k) {
    if (want[k] !== undefined) { problems.push(where + "has no expect on " + k + " - " + everydayRefusedExpects[k]); }
   });
  }
  if (entry.personal !== true) { return; }
  var personal = name + " step " + (i + 1) + ": a personal page is kept to selectors, counts and states, so it takes no ";
  if (step.withText !== undefined) { problems.push(personal + "withText"); }
  if (step.via === "desktop") { problems.push(personal + "desktop input"); }
  if (want && want.text !== undefined) { problems.push(personal + "expect on text"); }
  if (want && want.clipboard !== undefined) { problems.push(personal + "expect on the clipboard"); }
  if (want && want.valueIncludes !== undefined) { problems.push(personal + "valueIncludes"); }
  if (want && want.matches !== undefined) { problems.push(personal + "matches, which needs a check that reads the page"); }
  if (want && want.check !== undefined) { problems.push(personal + "check"); }
 });
}

// ----------------------------------------------------------------------------------------------- //
// The sign-in launcher
// ----------------------------------------------------------------------------------------------- //

// True for the repository root and anything inside it.
function insideRepository(full) {
 var rel = path.relative(fs.realpathSync(rootDir), full);
 return rel === "" || (rel.split(path.sep)[0] != ".." && !path.isAbsolute(rel));
}

// The module an entry with auth gets its browser from. The launcher is the maintainer's own and is
// kept outside the repository, so nothing here knows how it signs in. An unset variable is a reason
// to skip rather than an error, so a machine without a launcher still runs everything else; a
// variable that is set but wrong is a configuration error.
async function loadLauncher() {
 return loadOutside(launcherVariable, "the sign-in launcher", "launch", "no sign-in launcher");
}

// The module an everyday entry is run by, held to the same rules as the launcher and for the same
// reason: it is the maintainer's own, and how it reaches the everyday browser is nothing the
// repository knows.
async function loadDriver() {
 return loadOutside(driverVariable, "the everyday driver", "run", "no everyday driver");
}

// A module the maintainer keeps outside the repository, named by an environment variable as an
// absolute path, and holding the one function the harness calls. Unset is a reason to skip; set and
// wrong is a configuration error, so a run never goes ahead on a module nobody meant.
async function loadOutside(variable, label, needs, unset) {
 var named = String(process.env[variable] || "").trim();
 if (!named) { return { api: null, why: unset + ": " + variable + " is not set" }; }
 if (!path.isAbsolute(named)) { configError(variable + " must be an absolute path"); }
 var full = path.resolve(named);
 if (!fs.existsSync(full) || !fs.statSync(full).isFile()) { configError(variable + " names no file: " + full); }
 full = fs.realpathSync(full);
 if (insideRepository(full)) { configError(variable + " must name a file outside the repository"); }
 var loaded = null;
 try {
  loaded = await import(nodeUrl.pathToFileURL(full).href);
 } catch (err) {
  configError(label + " would not load: " + firstLine(err));
 }
 var api = loaded && loaded.default && typeof loaded.default[needs] == "function" ? loaded.default : loaded;
 if (!api || typeof api[needs] != "function") { configError(label + " has no " + needs + " function"); }
 return { api: api, why: "" };
}

// A signed-in context for one site, or the reason there is none. recordVideo is the { dir, size } a
// context takes, handed over only for a short the maintainer asked for; a launcher that ignores it
// returns a context that records nothing, and the short is left to be made by hand.
async function openSignedIn(session, site, recordVideo) {
 if (!session.launcher.api) { return { context: null, why: session.launcher.why }; }
 var context = null;
 try {
  context = await session.launcher.api.launch({
   chromium: session.chromium,
   site: site,
   recordVideo: recordVideo || undefined
  });
 } catch (err) {
  return { context: null, why: "the sign-in launcher could not open " + site + ": " + firstLine(err) };
 }
 if (!context) { return { context: null, why: "the sign-in launcher has no sign-in for " + site }; }
 if (typeof context.newPage != "function" || typeof context.close != "function") {
  return { context: null, why: "the sign-in launcher returned something other than a browser context for " + site };
 }
 return { context: context, why: "" };
}

function originOf(address) {
 try {
  return new URL(address).origin;
 } catch (err) {
  return "nowhere";
 }
}

// A signed-out page is the absence of a sign-in, not a fault in the bookmarklet, so it is a skip.
function signedOut(ctx, why) {
 var err = failure("signed out of " + ctx.auth + ": " + why);
 err.skip = true;
 ctx.signedInFound = false;
 return err;
}

async function checkSignedIn(page, ctx) {
 var wanted = originOf(ctx.url);
 if (originOf(page.url()) !== wanted) { throw signedOut(ctx, "the page went to " + originOf(page.url())); }
 try {
  await page.waitForSelector(ctx.signedIn, { state: "attached", timeout: Math.min(ctx.timeout, requiresTimeout) });
 } catch (err) {
  if (originOf(page.url()) !== wanted) { throw signedOut(ctx, "the page went to " + originOf(page.url())); }
  throw signedOut(ctx, ctx.signedIn + " is not on the page");
 }
 ctx.signedInFound = true;
}

// What a step on a signed-in page must never touch: everywhere a site sends a message or saves a
// change. It runs in the page against the live element, because a selector alone cannot say, and it
// is written to be sent there as source, so it uses nothing from this file.
function classifyTarget(el) {
 if (!el || el === document.body || el === document.documentElement) { return ""; }
 var tag = String(el.tagName || "").toLowerCase();
 var type = String((el.getAttribute && el.getAttribute("type")) || "").toLowerCase();
 if (tag == "iframe" || tag == "frame") { return "a frame"; }
 if (el.isContentEditable) { return "an editable region"; }
 if (tag == "textarea") { return "a text area"; }
 if ((tag == "input" && (type == "submit" || type == "image"))
  || (tag == "button" && el.form && (type == "" || type == "submit"))) { return "a submit control"; }
 if (el.form || (el.closest && el.closest("form"))) { return "a form"; }
 return "";
}

// Whether a fill would type into a password field, on any page: a value an entry types there is a
// credential written in test-bm.json. A fill aimed at a label types into the control the label is
// for, so that control is the one read. Sent to the page as source, like classifyTarget.
function isPasswordField(el) {
 if (!el) { return false; }
 var tag = String(el.tagName || "").toLowerCase();
 if (tag != "input" && tag != "textarea" && !el.isContentEditable) {
  var label = el.closest ? el.closest("label") : null;
  if (label && label.control) { el = label.control; }
 }
 var type = String((el.getAttribute && el.getAttribute("type")) || "").toLowerCase();
 var tokens = String((el.getAttribute && el.getAttribute("autocomplete")) || "").toLowerCase().split(/\s+/);
 return type == "password" || tokens.indexOf("current-password") >= 0 || tokens.indexOf("new-password") >= 0;
}

async function writesTo(page, selector) {
 if (selector) {
  await page.waitForSelector(selector, { state: "attached" });
  return page.locator(selector).first().evaluate(classifyTarget);
 }
 return page.evaluate("(" + classifyTarget.toString() + ")(document.activeElement)");
}

// ----------------------------------------------------------------------------------------------- //
// The browser
// ----------------------------------------------------------------------------------------------- //

function requirePlaywright() {
 try {
  return require("playwright");
 } catch (err) {
  configError("playwright is not installed - run npm install, then npx playwright install chromium");
 }
}

// One engine, started the way the run asks. The capture settings are Chromium's own switches, so
// another engine starts without them. An engine Playwright has no build of on this machine is the
// one install step the run needs, and it is named as that rather than as Playwright's own message.
async function launchEngine(playwright, engine, options, capturing) {
 try {
  return await playwright[engine].launch({
   headless: !options.headed,
   slowMo: options.slowMo,
   args: capturing && engine == defaultEngine ? captureArgs : []
  });
 } catch (err) {
  if (/Executable doesn't exist|playwright install/i.test(String(err && err.message))) {
   var missing = new Error(engine + " is not installed for Playwright - run npx playwright install " + engine);
   missing.missingEngine = true;
   throw missing;
  }
  throw err;
 }
}

function sourceUrl(name) { return "bookmarklet/" + name + ".js"; }

// ----------------------------------------------------------------------------------------------- //
// Capturing an entry
// ----------------------------------------------------------------------------------------------- //

// Where this entry's screenshots and video go, made the first time one is written. An entry with
// auth never gets one: ctx.captures is false for it, and every call here answers to that.
function captureDir(ctx) {
 if (!ctx.captureFolder) {
  // An entry run in two engines captures twice, so the second engine's folder carries its name.
  ctx.captureFolder = path.join(runDir(), "capture",
   ctx.name + (ctx.engine && ctx.engine != defaultEngine ? "-" + ctx.engine : ""));
  fs.mkdirSync(ctx.captureFolder, { recursive: true });
 }
 return ctx.captureFolder;
}

// Where in the entry something happened, as milliseconds from the moment the page was opened, which
// is where the video starts too. It is what lets a clip be cut to the moment the bookmarklet ran
// rather than to a guess at it.
// A short is cut by these offsets as well, so an entry being recorded keeps a timeline even where it
// captures nothing else. Where the entry has auth the timeline stays in memory: close() hands it to
// the report only alongside an artifact, and an entry with auth has none.
function mark(ctx, what) {
 if (!ctx.captures && !ctx.short) { return; }
 ctx.timeline.push({ at: Date.now() - ctx.clock, what: scrubbed(ctx, what) });
}

function sizeText(size) { return (size && size.width) + "x" + (size && size.height); }

// What a step is, for the timeline: its action, and what it aims at where that is a selector or a key.
function stepName(step) {
 for (var i = 0; i < stepActions.length; i++) {
  var action = stepActions[i];
  if (step[action] === undefined) { continue; }
  if (action == "run" && setOf(step)) { return "run with " + cut(setText(setOf(step))); }
  if (action == "run" || action == "expect") { return action; }
  if (action == "viewport") { return "viewport " + sizeText(step.viewport); }
  if (action == "show") { return "show " + cut(step.show && step.show.what); }
  var aimed = step[action];
  if (action == "answer") {
   return "answer " + cut(aimed && aimed.host) + (aimed && aimed.pass === true ? " from the network" : " " + (aimed && aimed.status));
  }
  if (aimed && typeof aimed == "object") { aimed = aimed.selector; }
  return action + " " + cut(aimed);
 }
 return "step";
}

// The page as it stands, taken the same way every time so two captures of an unchanged bookmarklet
// match: the fixed viewport, no animation caught mid-frame, and no caret drawn. A screenshot that
// cannot be taken - a page already gone, a context already closed - is left out rather than fatal,
// because it is a record of the run and never the verdict.
async function shot(page, ctx, what) {
 if (!ctx.captures) { return; }
 var file = path.join(captureDir(ctx), what + ".png");
 try {
  await page.screenshot({ path: file, animations: "disabled", caret: "hide" });
 } catch (err) {
  return;
 }
 ctx.shots.push({ what: what, file: shownPath(file), at: Date.now() - ctx.clock });
}

// The webm a context left in the folder it was told to record into, whatever Playwright named it.
// A launcher's persistent context opens a blank page of its own before the harness opens the
// entry's, and records that one too. Where the page's own name is not to be had, the largest file
// is taken: the entry's page is the one that changed, and a blank page records almost nothing.
function foundRecording(dir) {
 var found = [];
 try {
  found = fs.readdirSync(dir).filter(function (f) { return /\.webm$/i.test(f); }).map(function (f) {
   return { file: path.join(dir, f), size: fs.statSync(path.join(dir, f)).size };
  });
 } catch (err) {
  return "";
 }
 found.sort(function (a, b) { return b.size - a.size; });
 return found.length ? found[0].file : "";
}

// Where Playwright wrote this page's own video, which is the entry's whichever other pages the
// context recorded, or the empty string when it cannot say.
async function recordedPath(video) {
 try {
  var named = await video.path();
  return named && fs.existsSync(named) ? named : "";
 } catch (err) {
  return "";
 }
}

// The video the context recorded, under a name of this run's choosing. Playwright names the file
// itself and finishes writing it only once the context has closed, so this runs after that. An
// entry recorded only for its short keeps the video out of the capture folder and out of the
// report: it is working material, and makeShort takes it away once the GIF is written.
//
// saveAs is the way to pick the file up, and it asks the browser for it - which a launcher's
// persistent context cannot answer, because closing that context closes the browser with it. So the
// file is then taken by the name Playwright gave the page's video, or failing that from the folder
// it recorded into, which reaches the same file by another route.
async function saveVideo(page, ctx) {
 if (!ctx.capture && !ctx.short) { return ""; }
 var dir = ctx.capture ? captureDir(ctx) : shortWork(ctx);
 var file = path.join(dir, "entry.webm");
 var video = page.video();
 var lost = "";
 if (video) {
  try {
   await video.saveAs(file);
   await video.delete();
  } catch (err) {
   lost = firstLine(err);
  }
 }
 if (!fs.existsSync(file)) {
  var recorded = (video && await recordedPath(video)) || foundRecording(dir);
  if (recorded) {
   try {
    fs.renameSync(recorded, file);
   } catch (err) {
    file = recorded;
   }
  }
 }
 if (!fs.existsSync(file)) {
  if (!video) { return ctx.capture ? "the browser recorded no video for this entry" : ""; }
  return "the video could not be saved" + (lost ? ": " + lost : "");
 }
 ctx.videoFile = file;
 if (ctx.capture) { ctx.video = shownPath(file); }
 return "";
}

// ----------------------------------------------------------------------------------------------- //
// Recording a short
// ----------------------------------------------------------------------------------------------- //

// Where this entry's raw recording is kept while it is being turned into a GIF, inside the run
// folder rather than beside the finished recordings.
function shortWork(ctx) {
 if (!ctx.shortFolder) {
  ctx.shortFolder = path.join(runDir(), "shorts", ctx.name);
  fs.mkdirSync(ctx.shortFolder, { recursive: true });
 }
 return ctx.shortFolder;
}

// The one file a short run leaves for this bookmarklet, which is what the pipeline that makes the
// short reads.
function shortFile(name) { return path.join(shortsDir, name + ".gif"); }

// Where in the recording the clip starts and how long it runs, in seconds: a little before the
// bookmarklet ran, through to its result being on screen, and never longer than thirty seconds.
// The offsets are the timeline's, which starts where the video starts.
function shortClip(ctx) {
 var ran = 0;
 var found = false;
 var done = 0;
 for (var i = 0; i < ctx.timeline.length; i++) {
  if (!found && ctx.timeline[i].what == "the bookmarklet runs") {
   ran = ctx.timeline[i].at;
   found = true;
  }
  if (ctx.timeline[i].what == shortEndMark) { done = ctx.timeline[i].at; }
 }
 var from = Math.max(0, ran - shortLead);
 var span = done > from ? done - from : shortLead;
 return { from: from / 1000, span: Math.min(span, shortSeconds * 1000) / 1000 };
}

// The 15 second cut of a clip that runs longer, as the parts of the clip it keeps, in seconds from
// the clip's start. The moments it keeps are each time the bookmarklet runs and each step a reader
// makes by hand. Each keeps the lead before it and an even share of the fifteen seconds after it,
// never less than shortHold, and the clip's end keeps the same share before it, because that is
// the result on screen. Parts that overlap, or that are a frame or less apart, are joined;
// everything else is the waits, the checks and the set-up, and is dropped. The sum can still be
// over fifteen seconds where there are many moments, and then it is the render that stretches it.
function shortCut(ctx, clip) {
 var fromMs = clip.from * 1000;
 var endMs = clip.span * 1000;
 var byHand = new RegExp("^step \\d+: (" + shortUseActions.join("|") + ")( |$)");
 var moments = ctx.timeline.map(function (t) {
  return { at: t.at - fromMs, what: t.what };
 }).filter(function (t) {
  return t.at >= 0 && t.at <= endMs && (t.what == "the bookmarklet runs" || byHand.test(t.what));
 });
 var hold = Math.max(shortHold, (shortCutSeconds * 1000 - moments.length * shortLead) / (moments.length + 1));
 var parts = moments.map(function (m) {
  return [Math.max(0, m.at - shortLead), Math.min(endMs, m.at + hold)];
 });
 parts.push([Math.max(0, endMs - hold), endMs]);
 parts.sort(function (a, b) { return a[0] - b[0]; });
 var joined = [];
 parts.forEach(function (part) {
  var last = joined[joined.length - 1];
  if (last && part[0] <= last[1] + 1000 / shortFps) {
   last[1] = Math.max(last[1], part[1]);
  } else {
   joined.push([part[0], part[1]]);
  }
 });
 var keep = joined.map(function (part) {
  return [Number((part[0] / 1000).toFixed(3)), Number((part[1] / 1000).toFixed(3))];
 });
 return {
  keep: keep,
  seconds: keep.reduce(function (sum, part) { return sum + part[1] - part[0]; }, 0),
  moments: moments.map(function (m) { return { at: Number((m.at / 1000).toFixed(2)), what: m.what }; })
 };
}

// The parts of a clip to cut because the page holds still there, in seconds from the clip's start,
// or null when ffmpeg could not say. mpdecimate keeps only the frames that differ, block by block,
// from the last frame it kept, so the times of the frames it keeps are the times the page moved,
// and the gaps between them are the stills. It reads the clip at the GIF's own rate, so its times
// are the GIF's frames.
function shortStills(source, clip) {
 var answer = child.spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-loglevel", "info",
  "-ss", clip.from.toFixed(3), "-t", clip.span.toFixed(3), "-i", source,
  "-vf", "fps=" + shortFps + ",mpdecimate=max=0,showinfo", "-f", "null", "-"],
  { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
 if (answer.error || answer.status !== 0) { return null; }
 var moved = [];
 String(answer.stderr || "").replace(/pts_time:\s*(\d+(?:\.\d+)?)/g, function (all, at) {
  moved.push(Number(at));
  return all;
 });
 return moved.length ? stillParts(moved, clip.span) : null;
}

// From the times the page moved, the stills to cut: each gap from one move to the next, or from
// the last move to the clip's end, that runs past shortStillKeep loses everything after it.
function stillParts(moved, span) {
 var keep = shortStillKeep / 1000;
 var cuts = [];
 moved.forEach(function (at, i) {
  var next = i + 1 < moved.length ? moved[i + 1] : span;
  if (next - at > keep + 0.001) { cuts.push([Number((at + keep).toFixed(3)), Number(next.toFixed(3))]); }
 });
 return cuts;
}

// What is left of the stretch 0..span once the cuts are taken out, as the parts kept.
function keptBetween(cuts, span) {
 var keep = [];
 var at = 0;
 cuts.forEach(function (part) {
  if (part[0] > at) { keep.push([at, part[0]]); }
  at = Math.max(at, part[1]);
 });
 if (span > at) { keep.push([at, Number(span.toFixed(3))]); }
 return keep;
}

// Where two lists of parts overlap, in order, which is a cut's parts with the stills taken out.
function bothKeep(a, b) {
 var out = [];
 a.forEach(function (p) {
  b.forEach(function (q) {
   var from = Math.max(p[0], q[0]);
   var to = Math.min(p[1], q[1]);
   if (to - from > 0.001) { out.push([from, to]); }
  });
 });
 return out.sort(function (x, y) { return x[0] - y[0]; });
}

function partsSeconds(parts) {
 return parts.reduce(function (sum, part) { return sum + part[1] - part[0]; }, 0);
}

// The recording as a GIF, cut to the moment the bookmarklet ran, or to the parts of that clip a
// cut keeps. ffmpeg is what writes it, as the video pipeline on this machine already does, and -n
// is how an unattended run refuses to overwrite a recording rather than stopping at a prompt about
// it. The empty string when it worked, and the reason it did not otherwise.
//
// A GIF ffmpeg did not write is taken away again, because the next run reads whatever is at this
// name as the recording that is already there and records nothing for it. ffmpeg opens the output
// before it encodes and leaves the file behind when the encode fails - a clip starting past the end
// of the recording exits 0 and writes no bytes at all - so an attempt left where it fell would be
// read as the finished recording by every run after it, and the short would be owed for good.
function writeShortGif(source, dest, clip, keep) {
 if (fs.existsSync(dest)) { return "a recording is already there, and it is kept: " + shownPath(dest); }
 fs.mkdirSync(path.dirname(dest), { recursive: true });
 var answer = child.spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-loglevel", "error", "-n",
  "-ss", clip.from.toFixed(3), "-t", clip.span.toFixed(3), "-i", source,
  "-vf", gifFilter(keep), "-loop", "0", dest], { encoding: "utf8" });
 // ffmpeg names the files it was given the way they were given, as absolute paths. A note reads
 // the way the rest of the report does, so they are put back the way this file shows a path.
 var said = String((answer && answer.stderr) || "").trim().split("\n")[0]
  .split(dest).join(shownPath(dest))
  .split(source).join(shownPath(source));
 if (answer.error) { return dropShortGif(dest, "ffmpeg could not be run: " + firstLine(answer.error)); }
 if (answer.status !== 0) {
  return dropShortGif(dest, "ffmpeg would not write the GIF: "
   + (said || "it exited " + answer.status));
 }
 if (!fs.existsSync(dest) || !fs.statSync(dest).size) {
  return dropShortGif(dest, "ffmpeg wrote no GIF" + (said ? ": " + said : ""));
 }
 return "";
}

// The output of an attempt that did not work, taken away so the name is free for the next run, and
// the reason handed back whether or not there was anything to take away.
function dropShortGif(dest, why) {
 try {
  if (fs.existsSync(dest)) { fs.unlinkSync(dest); }
 } catch (err) {
  return why + ", and what it did write is still at " + shownPath(dest);
 }
 return why;
}

// The short for an entry that passed. A failing entry never gets one, which is why this is called
// where the verdict is known and nowhere else.
function makeShort(ctx, result) {
 if (!ctx.short) { return; }
 if (!ctx.videoFile) {
  result.notes.push("no short: " + (ctx.private
   ? "the sign-in launcher opened a browser that records no video, so this short is made by hand"
   : "the browser recorded nothing for this entry"));
  return;
 }
 var clip = shortClip(ctx);
 // A short never holds still for two seconds, so the stills come out of the whole clip first, and
 // every length after this is the length of what moves. Where ffmpeg cannot say where the page
 // held still, the clip is written as it is, and the note says to check it before it is posted.
 var stills = shortStills(ctx.videoFile, clip);
 var moving = stills && stills.length ? keptBetween(stills, clip.span) : null;
 var movingSeconds = moving ? partsSeconds(moving) : clip.span;
 // A clip over fifteen seconds is the whole one under <name>_Full.gif, and its cut is <name>.gif,
 // which is the short that is posted with its GIF. The cut is only ever written beside the whole
 // clip it came from: a cut that could not be written takes the whole clip away with it, so the
 // next run records both rather than finding one and keeping it.
 var cut = movingSeconds > shortCutSeconds ? shortCut(ctx, clip) : null;
 var keep = cut ? (moving ? bothKeep(cut.keep, moving) : cut.keep) : moving;
 var full = shortFile(ctx.name + shortFullSuffix);
 var lost = cut ? writeShortGif(ctx.videoFile, full, clip, moving) : "";
 var wroteFull = !!cut && !lost;
 if (!lost) { lost = writeShortGif(ctx.videoFile, shortFile(ctx.name), clip, keep); }
 if (lost && wroteFull) { lost = dropShortGif(full, lost + "; the whole clip was taken away with it"); }
 if (lost) {
  result.notes.push("no short: " + lost);
  return;
 }
 result.short = {
  file: shownPath(shortFile(ctx.name)),
  seconds: Number((keep ? partsSeconds(keep) : clip.span).toFixed(2)),
  fps: shortFps
 };
 if (moving) { result.short.stills = stills; }
 if (!stills) {
  result.notes.push("the clip's stills could not be read, so none was cut: check it for a still of"
   + " two seconds before it is posted");
 }
 if (cut) {
  result.short.full = { file: shownPath(full), seconds: Number(movingSeconds.toFixed(2)) };
  result.short.keep = keep;
  // A signed-in entry's steps stay in memory, as its timeline does; the parts are only seconds.
  if (!ctx.private) { result.short.moments = cut.moments; }
 }
 // The recording is in the GIF now, so the working copy goes - unless the entry was captured too,
 // where the same file is an artifact the report points at.
 if (!ctx.capture) {
  try {
   fs.unlinkSync(ctx.videoFile);
  } catch (err) {
   result.notes.push("the recording this short was cut from is still at " + shownPath(ctx.videoFile));
  }
 }
 if (ctx.private) {
  result.short.review = true;
  result.notes.push("this short was recorded on a signed-in page: it stays on this machine until it"
   + " has been reviewed, and nothing the page showed is written down");
 }
}

// page.evaluate runs the code in the page's own global scope and leaves the page's content security
// policy to apply to whatever the bookmarklet then adds, which is what a bookmarklet meets. The
// sourceURL tag has to survive the trip, because the stack it leaves in an error is how the
// bookmarklet's errors are told apart from the page's own. Where it does not survive, Chromium's
// CDP Runtime.evaluate is the way in. Firefox has no CDP, so an engine other than Chromium that
// loses the tag has no way in at all, and says so rather than running code whose errors would all
// read as the page's.
async function chooseInjector(page, engine) {
 if (injectors[engine]) { return injectors[engine]; }
 var probe = "(function(){ try { null.x; } catch (e) { return String((e && e.stack) || \"\"); } })();"
  + "\n//# sourceURL=" + sourceUrl("__probe__");
 var survives = false;
 try {
  survives = /__probe__\.js/.test(String(await page.evaluate(probe)));
 } catch (err) {
  survives = false;
 }
 injectors[engine] = survives ? "evaluate" : engine == defaultEngine ? "cdp" : "none";
 return injectors[engine];
}

async function inject(page, code, name, engine) {
 // The guard keeps a bookmarklet that returns a DOM node from failing on the way back.
 var text = code + "\n;undefined;\n//# sourceURL=" + sourceUrl(name);
 var how = await chooseInjector(page, engine || defaultEngine);
 if (how == "evaluate") {
  await page.evaluate(text);
  return;
 }
 if (how == "none") {
  throw new Error(engine + " dropped the sourceURL tag, so the bookmarklet's errors could not be told"
   + " from the page's");
 }
 var cdp = await page.context().newCDPSession(page);
 try {
  var answer = await cdp.send("Runtime.evaluate", { expression: text, awaitPromise: true, returnByValue: true });
  if (answer.exceptionDetails) {
   var details = answer.exceptionDetails;
   var described = (details.exception && details.exception.description) || details.text || "the bookmarklet threw";
   var err = new Error(String(described).split("\n")[0]);
   err.stack = String(described);
   throw err;
  }
 } finally {
  await cdp.detach().catch(function () { });
 }
}

// True when the bookmarklet's own code is anywhere in the synchronous stack that started a request,
// looking past an async boundary that left a level empty.
function startedBy(stack, url) {
 while (stack && !(stack.callFrames && stack.callFrames.length)) { stack = stack.parent; }
 return !!stack && stack.callFrames.some(function (f) { return f.url === url; });
}

// Requests started from the bookmarklet's code, told apart from the page's by the stack that started
// them, the way its errors are told apart. The whole synchronous stack is read rather than its
// innermost frame, because a site that wraps fetch, as GitHub does, puts its own frame on top of the
// bookmarklet's call. The price is that a page's own request, set off by a click the bookmarklet
// makes, counts too; it fails where it can be seen, and the entry can name the host with that
// reason. Moving the page itself is not counted: that is the reader going somewhere. Chromium's
// protocol is what carries the initiator, so this reads it directly.
async function watchRequests(page, ctx) {
 if (ctx.engine && ctx.engine != defaultEngine) { return watchRequestEvents(page, ctx); }
 var session = await page.context().newCDPSession(page);
 var mainFrame = "";
 try {
  mainFrame = (await session.send("Page.getFrameTree")).frameTree.frame.id;
 } catch (err) {
  mainFrame = "";
 }
 // A bookmarklet a step runs first is held to the same rule as the entry's own.
 var urls = [sourceUrl(ctx.name)].concat(ctx.firstNames.map(sourceUrl));
 function judge(address, home, initiator) {
  if (!urls.some(function (u) { return startedBy(initiator && initiator.stack, u); })) { return false; }
  return judgeRequest(ctx, address, home);
 }
 // The address of each request held to be the bookmarklet's, by the id its answer comes back under.
 // A request is forgotten the moment it answers, so what is held is only what is still in flight.
 var waiting = Object.create(null);
 var held = 0;
 session.on("Network.requestWillBeSent", function (event) {
  if (event.type == "Document" && event.frameId == mainFrame) { return; }
  if (!judge(event.request.url, hostOf(event.documentURL), event.initiator)) { return; }
  if (held >= refusedWatched) { return; }
  waiting[event.requestId] = event.request.url;
  held += 1;
 });
 session.on("Network.responseReceived", function (event) {
  if (!Object.prototype.hasOwnProperty.call(waiting, event.requestId)) { return; }
  delete waiting[event.requestId];
  held -= 1;
  if (event.response && event.response.status >= 400) {
   noteRefusal(ctx, event.response.url || "", event.response.status, event.response.statusText, "");
  }
 });
 session.on("Network.loadingFailed", function (event) {
  if (!Object.prototype.hasOwnProperty.call(waiting, event.requestId)) { return; }
  var address = waiting[event.requestId];
  delete waiting[event.requestId];
  held -= 1;
  // A request the browser cancelled is the page moving on rather than a host refusing, so only the
  // ones that failed on their own way out are read as refusals.
  if (event.canceled) { return; }
  noteRefusal(ctx, address, 0, "", event.errorText);
 });
 session.on("Network.webSocketCreated", function (event) {
  judge(event.url, hostOf(page.url()), event.initiator);
 });
 await session.send("Network.enable");
 return session;
}

function hostOf(address) {
 try { return new URL(address).host; } catch (err) { return ""; }
}

// The hosts an entry names past its own page, which are the ones a run can spend a shared budget on.
function networkHostsOf(entry) {
 return ((entry && entry.network) || []).map(function (n) { return String((n && n.host) || ""); })
  .filter(function (host) { return !!host; });
}

// The queue with the entries that name the same host spread evenly through it. An entry's jobs stay
// together and in the order they were queued - its second engine, and its signedInRun, are the same
// entry's other runs and belong beside it - so what moves is whole entries and never a run out of
// its pair.
//
// The room between two of them is the queue divided by how many name a host, which is the widest
// gap that fits them all: three of sixty-six entries name api.github.com, so each runs twenty-two
// entries after the last. They are laid down on that stride and the rest of the queue fills in
// between, in its own order, which is what makes the gap the same at the end of the queue as at the
// start. Choosing the next one by which host went longest ago is what keeps two hosts from being
// laid on the same stride; with one shared host it is the queue order.
//
// Where more than half the queue names a host there is no room to give, and the stride is one: the
// entries naming a shared host are laid down one after another and the rest follow them. Nothing is
// spaced, because there is no room to space it in, which is the answer rather than a failure.
function spacedJobs(jobs) {
 var units = [];
 var byName = Object.create(null);
 jobs.forEach(function (job) {
  if (!Object.prototype.hasOwnProperty.call(byName, job.name)) {
   byName[job.name] = { hosts: [], jobs: [] };
   units.push(byName[job.name]);
  }
  var unit = byName[job.name];
  networkHostsOf(job.entry).forEach(function (host) {
   if (unit.hosts.indexOf(host) < 0) { unit.hosts.push(host); }
  });
  unit.jobs.push(job);
 });
 var naming = Object.create(null);
 units.forEach(function (unit) {
  unit.hosts.forEach(function (host) { naming[host] = (naming[host] || 0) + 1; });
 });
 function sharedHostsOf(unit) {
  return unit.hosts.filter(function (host) { return naming[host] > 1; });
 }
 var spread = units.filter(function (unit) { return sharedHostsOf(unit).length > 0; });
 if (!spread.length) { return jobs; }
 var rest = units.filter(function (unit) { return sharedHostsOf(unit).length === 0; });
 var stride = Math.max(1, Math.floor(units.length / spread.length));
 var placed = [];
 var placedAt = Object.create(null);
 while (spread.length || rest.length) {
  if (!spread.length || (rest.length && placed.length % stride !== 0)) {
   placed.push(rest.shift());
   continue;
  }
  var takeAt = 0;
  var longest = -1;
  for (var i = 0; i < spread.length; i++) {
   var since = Infinity;
   sharedHostsOf(spread[i]).forEach(function (host) {
    var ago = Object.prototype.hasOwnProperty.call(placedAt, host)
     ? placed.length - placedAt[host]
     : Infinity;
    if (ago < since) { since = ago; }
   });
   if (since > longest) {
    longest = since;
    takeAt = i;
   }
  }
  var next = spread.splice(takeAt, 1)[0];
  sharedHostsOf(next).forEach(function (host) { placedAt[host] = placed.length; });
  placed.push(next);
 }
 return placed.reduce(function (all, unit) { return all.concat(unit.jobs); }, []);
}

// A request held to be the bookmarklet's, counted and judged against the page's own host and the
// hosts the entry names. True once it has been counted, which is what says the answer to it is worth
// watching for.
function judgeRequest(ctx, address, home) {
 var target;
 try { target = new URL(address); } catch (err) { return false; }
 if (!/^(https?|wss?):$/.test(target.protocol)) { return false; }
 // Counted before it is judged, and whoever answers it: an entry answering a host itself still
 // wants to know how many times the bookmarklet asked, which is the whole of what a backing-off
 // retry can be seen by.
 ctx.requestCounts[target.host] = (ctx.requestCounts[target.host] || 0) + 1;
 if (target.host === home || ctx.network.some(function (n) { return hostNamed(n.host, target.host); })) { return true; }
 if (ctx.offHosts.indexOf(target.host) < 0) { ctx.offHosts.push(target.host); }
 return true;
}

// What a host answered to one of those requests, where the answer was a refusal: a status of 400 and
// up, or a request that never answered at all. It is held per host and status with the first of what
// the host said, because the count is what tells the two shapes of refusal apart - three 403s from
// api.github.com is one anonymous budget spent between the entries that share it, and a single 404
// is a path that moved.
//
// This is the layer under the one checkServed reads. That one is the status of the page the harness
// opened; this one is the status of a request the bookmarklet's own code made, which the page then
// renders nothing for. Both end in an element that never appeared, and only this says why.
function noteRefusal(ctx, address, status, statusText, errorText) {
 var host = scrubbed(ctx, hostOf(address));
 if (!host) { return; }
 var said = cut(scrubbed(ctx, String(statusText || errorText || "")));
 for (var i = 0; i < ctx.refused.length; i++) {
  if (ctx.refused[i].host === host && ctx.refused[i].status === status) {
   ctx.refused[i].count += 1;
   return;
  }
 }
 if (ctx.refused.length >= refusedLimit) { return; }
 ctx.refused.push({ host: host, status: status, said: said, count: 1 });
}

// The refusals as one line, led by the host and the status. It goes in front of the verdict an entry
// failed with, because the selector that never appeared is the second half of the answer once the
// first half is that the data it was waiting for never came back.
function refusedReason(ctx) {
 if (!ctx || !ctx.refused || !ctx.refused.length) { return ""; }
 return ctx.refused.map(function (r) {
  var answered = r.status
   ? r.status + (r.said ? " " + r.said : "")
   : (r.said || "nothing at all");
  return r.host + " answered " + answered + " to " + r.count + " "
   + (r.count == 1 ? "request" : "requests") + " the bookmarklet made";
 }).join("; ");
}

// A verdict with the refusals in front of it, where there were any. The entry's own message is kept
// whole after them: what the page showed is still what says whether the host's refusal is the whole
// story.
function refusedLed(ctx, message) {
 if (ctx && ctx.diagnosis && ctx.diagnosis.kind == "served") { return message; }
 var said = refusedReason(ctx);
 return said ? said + ", and then " + message : message;
}

// Firefox says nothing about which code started a request, so nothing here can tell the
// bookmarklet's from the page's. Every request made once the bookmarklet has first run is held to be
// its own, which judges more than Chromium does and never less: a host the page reaches by itself
// after that fails the entry here, and a host the bookmarklet reaches can never pass for the page's.
// The page's own load, before the bookmarklet ran, is left alone, and moving the page is the reader
// going somewhere, as it is in Chromium.
function watchRequestEvents(page, ctx) {
 // Each request held to be the bookmarklet's, until it answers. Playwright hands the same request
 // object to every event it raises about it, so the request itself is the key.
 var waiting = new Map();
 page.on("request", function (request) {
  if (!ctx.ran && !ctx.firstRan) { return; }
  var frame = null;
  try { frame = request.frame(); } catch (err) { frame = null; }
  if (request.isNavigationRequest() && frame === page.mainFrame()) { return; }
  if (!judgeRequest(ctx, request.url(), hostOf(frame ? frame.url() : page.url()))) { return; }
  if (waiting.size < refusedWatched) { waiting.set(request, request.url()); }
 });
 page.on("response", function (response) {
  var request = response.request();
  if (!waiting.has(request)) { return; }
  waiting.delete(request);
  if (response.status() >= 400) {
   noteRefusal(ctx, response.url(), response.status(), response.statusText(), "");
  }
 });
 page.on("requestfailed", function (request) {
  if (!waiting.has(request)) { return; }
  var address = waiting.get(request);
  waiting.delete(request);
  var why = "";
  try { why = (request.failure() && request.failure().errorText) || ""; } catch (err) { why = ""; }
  if (/aborted|canceled|cancelled/i.test(why)) { return; }
  noteRefusal(ctx, address, 0, "", why);
 });
 page.on("websocket", function (socket) {
  if (ctx.ran || ctx.firstRan) { judgeRequest(ctx, socket.url(), hostOf(page.url())); }
 });
}

function offHostReason(ctx) {
 if (!ctx.offHosts.length) { return ""; }
 return "sends a request to " + ctx.offHosts.join(", ") + ", " + (ctx.offHosts.length == 1 ? "a host" : "hosts")
  + " other than the page's own - a bookmarklet sends nothing to another host unless its entry names"
  + " the host in network with the reason";
}

// Every request to the fixture origin is answered from test/fixtures/pages, so a fixture entry needs
// no network and cannot be changed by anyone but this repository. A path that is missing, or that
// climbs out of the folder, is a 404 the page sees rather than a crash the run reports. The route
// is the context's rather than the page's, because a tab the bookmarklet opens makes its first
// request before any route of its own could be added.
async function serveFixtures(page) {
 await page.context().route(fixtureOrigin + "/**", async function (route) {
  var asked = "";
  try {
   asked = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, "");
  } catch (err) {
   asked = "";
  }
  var file = fixtureFile(asked || "index.html");
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
   await route.fulfill({ status: 404, contentType: "text/plain; charset=utf-8",
    body: "no fixture page: " + (asked || "index.html") }).catch(function () { });
   return;
  }
  var type = fixtureTypes[path.extname(file).toLowerCase()] || "application/octet-stream";
  var body = fs.readFileSync(file);
  var range = byteRange(route.request().headers()["range"], body.length);
  if (range === false) {
   await route.fulfill({ status: 416, contentType: "text/plain; charset=utf-8",
    headers: { "accept-ranges": "bytes", "content-range": "bytes */" + body.length },
    body: "no such range in " + asked }).catch(function () { });
   return;
  }
  if (range) {
   await route.fulfill({ status: 206, contentType: type,
    headers: { "accept-ranges": "bytes", "content-range": "bytes " + range.start + "-" + range.end + "/" + body.length },
    body: body.subarray(range.start, range.end + 1) }).catch(function () { });
   return;
  }
  await route.fulfill({ status: 200, contentType: type, headers: { "accept-ranges": "bytes" }, body: body })
   .catch(function () { });
 });
}

// The bytes a Range header asks for, as a web server answers it: { start, end } for one range,
// false for a range past the end of the file, and null for no header, or one this server answers
// whole - several ranges at once, or another unit. A media element seeks only in a resource that
// answers ranges: given a plain 200 every time, Chromium holds the footage seekable from 0 to 0,
// and a seek to 2.5 seconds lands back at 0, which is how a loop's jump back to its start became a
// jump back to the start of the video.
function byteRange(header, size) {
 var m = /^bytes=(\d*)-(\d*)$/.exec(String(header || "").trim());
 if (!m || (m[1] === "" && m[2] === "")) { return null; }
 var start, end;
 if (m[1] === "") {
  start = Math.max(0, size - Number(m[2]));
  end = size - 1;
 } else {
  start = Number(m[1]);
  end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
 }
 if (start >= size || end < start) { return false; }
 return { start: start, end: end };
}

// A host answered by the entry rather than by the network, so a state only the site's own server
// produces - the 403 an API gives past its hourly limit, say - is one a run can put the page in. The
// route is the context's, as the fixture pages' is, because a tab the bookmarklet opens makes its
// first request before any route of its own could be added. The answer carries
// access-control-allow-origin, as a site's own API does: without it the browser refuses the answer
// before the bookmarklet's own code sees it, and every status would read to the bookmarklet as a
// request that never arrived. Answering a host changes nothing about how its requests are judged.
async function answerHost(page, ctx, said) {
 await passHost(page, ctx, said.host);
 var predicate = function (url) { return hostNamed(said.host, url.host); };
 var handler = async function (route) {
  await route.fulfill({
   status: said.status,
   contentType: said.contentType || "text/plain; charset=utf-8",
   headers: { "access-control-allow-origin": "*" },
   body: said.body === undefined ? "" : said.body
  }).catch(function () { });
 };
 await page.context().route(predicate, handler);
 ctx.answers[said.host] = { predicate: predicate, handler: handler };
}

// The host handed back to the network, which is the other half of a state: refusing, then answering
// again, without the entry having to carry a copy of what the site would have said.
async function passHost(page, ctx, host) {
 var held = ctx.answers[host];
 if (!held) { return; }
 delete ctx.answers[host];
 await page.context().unroute(held.predicate, held.handler).catch(function () { });
}

// A piece of the page taken off it and kept, so a state a site produces for a moment - a listing
// replaced header row and all - lasts long enough for an entry to assert against it. The nodes are
// held in a handle rather than anywhere on the page, so nothing the harness does reaches the page's
// own scope: the bookmarklet meets a page that lost something, which is what it meets on a site.
// Each is remembered with the parent it hung from and the node it sat before, which is what attach
// puts it back by.
async function detachFrom(page, ctx, selector, slot) {
 var handle = await page.evaluateHandle(function (sel) {
  var held = [];
  var found = Array.prototype.slice.call(document.querySelectorAll(sel));
  for (var i = 0; i < found.length; i++) {
   if (!found[i].parentNode) { continue; }
   held.push({ node: found[i], parent: found[i].parentNode, next: found[i].nextSibling });
   found[i].parentNode.removeChild(found[i]);
  }
  return held;
 }, selector);
 var took = await handle.evaluate(function (held) { return held.length; });
 if (!took) {
  await handle.dispose().catch(function () { });
  throw failure("nothing to detach: " + selector + " matches nothing on the page");
 }
 if (ctx.detached[slot]) { await ctx.detached[slot].dispose().catch(function () { }); }
 ctx.detached[slot] = handle;
}

// What a detach took off, put back where it came from. A place that is itself gone - the whole table
// replaced since, say - is nowhere to put anything back, and that fails rather than passing quietly:
// an entry asserting what a page does once something is back wants to know the something is back.
async function attachTo(page, ctx, slot) {
 var handle = ctx.detached[slot];
 if (!handle) { throw failure("nothing is detached as " + slot); }
 var back = await handle.evaluate(function (held) {
  var put = 0;
  for (var i = held.length - 1; i >= 0; i--) {
   var parent = held[i].parent, next = held[i].next;
   if (!parent || !parent.isConnected) { continue; }
   if (next && next.parentNode === parent) { parent.insertBefore(held[i].node, next); }
   else { parent.appendChild(held[i].node); }
   put++;
  }
  return put;
 });
 delete ctx.detached[slot];
 await handle.dispose().catch(function () { });
 if (!back) { throw failure("nothing went back: where " + slot + " came from is no longer on the page"); }
}

// The whole entry inside its own time limit, so a page that never settles cannot hold up a
// scheduled run.
function withTimeout(promise, ms, message) {
 var timer = null;
 promise.catch(function () { });
 return Promise.race([
  promise,
  new Promise(function (resolve, reject) { timer = setTimeout(function () { reject(failure(message)); }, ms); })
 ]).then(function (value) {
  clearTimeout(timer);
  return value;
 }, function (err) {
  clearTimeout(timer);
  throw err;
 });
}

function attachListeners(page, result, ctx) {
 var answers = ctx.dialogs;
 var answered = 0;

 // On a signed-in page the page's own words are counted, never kept: its console, its errors, its
 // dialogs and the addresses its popups open can all carry the account and what it holds.
 page.on("console", function (msg) {
  var type = msg.type();
  if (type != "error" && type != "warning") { return; }
  if (ctx.private) {
   result.withheld.console++;
   return;
  }
  if (result.console.length >= consoleLimit) { return; }
  result.console.push({ type: type, text: cut(scrubbed(ctx, msg.text())) });
 });

 // Only the bookmarklet's errors fail the entry, and those of a bookmarklet a step runs first. The
 // page's own are recorded and left alone.
 page.on("pageerror", function (err) {
  var stack = String((err && err.stack) || (err && err.message) || err || "");
  var from = stack.indexOf(sourceUrl(ctx.name)) >= 0 ? "bookmarklet"
   : ctx.firstNames.some(function (n) { return stack.indexOf(sourceUrl(n)) >= 0; }) ? "first" : "page";
  if (ctx.private && from == "page") {
   result.withheld.pageErrors++;
   return;
  }
  // The whole stack stays in memory for the failure report to map back to lines of the file. What
  // is written down is the four frames below, which is what a reader of the report wants.
  if (from == "bookmarklet") { ctx.thrownStacks.push(stack); }
  result.errors.push({
   from: from,
   message: scrubbed(ctx, firstLine(err)),
   at: ctx.private ? "" : scrubbed(ctx, stack.split("\n").slice(0, 4).join(" | "))
  });
 });

 page.on("dialog", function (dialog) {
  var answer = answers[answered++];
  var accept = !!(answer && answer.accept);
  // The whole message, for a show step to draw. An entry with auth has no such step.
  if (!ctx.private) { ctx.lastDialog = { type: dialog.type(), message: scrubbed(ctx, dialog.message()), accepted: accept }; }
  result.dialogs.push({
   type: dialog.type(),
   message: ctx.private ? null : cut(scrubbed(ctx, dialog.message())),
   answered: accept ? "accepted" : "dismissed",
   text: answer && answer.text !== undefined ? String(answer.text) : ""
  });
  var done = accept
   ? dialog.accept(answer.text === undefined ? undefined : String(answer.text))
   : dialog.dismiss();
  done.catch(function () { });
 });

 // A popup's address is kept in memory for an expect on it, and written down only off a signed-in
 // page. Playwright raises the event once the popup's first response has started, so the address
 // is the one the bookmarklet opened.
 page.on("popup", function (popup) {
  ctx.popupUrls.push(popup.url());
  result.popups.push({ url: ctx.private ? null : scrubbed(ctx, popup.url()) });
  popup.close().catch(function () { });
 });

 // A file the page saves is kept in memory for an expect on it, and its name is written down only
 // off a signed-in page. Playwright holds the file until the context closes; what is read here is
 // its bytes, for its size and, for a PNG, the width and height its header gives.
 page.on("download", function (download) {
  var named = String(download.suggestedFilename() || "");
  var noted = { name: ctx.private ? null : scrubbed(ctx, named), bytes: null };
  var held = { name: named, bytes: null, done: null };
  result.downloads.push(noted);
  held.done = download.path().then(function (file) {
   held.bytes = file ? fs.readFileSync(file) : null;
   noted.bytes = held.bytes ? held.bytes.length : null;
  }).catch(function () { held.bytes = null; });
  ctx.downloads.push(held);
 });
}

// The width and height a PNG's header gives, or null for a file that is not a PNG: the eight bytes
// every PNG opens with, then the IHDR chunk that holds its size.
function pngSize(bytes) {
 var signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
 if (!bytes || bytes.length < 24) { return null; }
 for (var i = 0; i < signature.length; i++) {
  if (bytes[i] !== signature[i]) { return null; }
 }
 if (bytes.toString("latin1", 12, 16) !== "IHDR") { return null; }
 return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// The after shot a run of the bookmarklet has asked for, taken at the next moment that ends its
// work: the entry's steps having run, or another run of the bookmarklet starting. A bookmarklet that
// works asynchronously has done nothing at the instant the injection call returns, so a shot taken
// there shows the page the before shot already showed. An entry that fails takes failure.png at that
// same moment under a name that says what it is, and drops whatever was pending rather than writing
// the same picture twice.
async function takePendingShot(page, ctx) {
 if (!ctx.pendingShot) { return; }
 var what = ctx.pendingShot;
 ctx.pendingShot = "";
 await shot(page, ctx, what);
}

async function runBookmarklet(page, ctx, index) {
 ctx.ran = true;
 ctx.runs++;
 // The code this run injects: the file as it is, or the file with a step's variables set. Whatever
 // ran last is what a stack is read against, because a value moves every column after it.
 ctx.check = (index && ctx.setChecks[index]) || ctx.baseCheck;
 if (ctx.check.set) { ctx.notes.push("step " + index + " ran it with " + setText(ctx.check.set)); }
 // A bookmarklet an entry runs twice, to check that the second run undoes the first, gets a numbered
 // pair for each run rather than one pair overwritten by the next.
 var which = ctx.runs > 1 ? "-" + ctx.runs : "";
 // Whatever the run before this one was waiting to show, this is the end of it.
 await takePendingShot(page, ctx);
 await takeStorageBefore(page, ctx);
 mark(ctx, "the bookmarklet runs");
 if (ctx.capture) { await shot(page, ctx, "before" + which); }
 try {
  await inject(page, ctx.check.code, ctx.name, ctx.engine);
 } catch (err) {
  if (ctx.capture) { await shot(page, ctx, "after" + which); }
  var stack = String((err && err.stack) || (err && err.message) || err || "");
  if (stack.indexOf(sourceUrl(ctx.name)) >= 0) {
   ctx.diagnosis = threwDiagnosis(ctx, firstLine(err), stack);
   throw failure("the bookmarklet threw: " + firstLine(err) + atLine(ctx, stack));
  }
  ctx.diagnosis = threwDiagnosis(ctx, firstLine(err), "");
  throw failure("the bookmarklet could not be run: " + firstLine(err));
 }
 if (ctx.capture) { ctx.pendingShot = "after" + which; }
}

// Another bookmarklet, run first in the same page, as a reader runs one bookmarklet to set up what
// the next one reads: a note-taking box, say, that a second bookmarklet saves. It was checked before
// the browser started, as the entry's own file was.
async function runFirst(page, ctx, index) {
 var other = ctx.steps[index - 1].bookmarklet;
 await takeStorageBefore(page, ctx);
 ctx.firstRan = true;
 try {
  await inject(page, ctx.firsts[other].code, other, ctx.engine);
 } catch (err) {
  throw failure("step " + index + ": " + other + ", run first, threw: " + firstLine(err));
 }
}

// The keys the page's storage held before any bookmarklet ran, which is what an expect on storage
// counts new keys against. Only an entry that asks about storage reads them, so every other entry's
// page meets the bookmarklet and nothing else. They stay in memory, and are never written down.
async function takeStorageBefore(page, ctx) {
 if (!ctx.wantsStorage || ctx.storageBefore) { return; }
 try {
  ctx.storageBefore = await page.evaluate(function () {
   function keysOf(store) {
    var out = [];
    for (var i = 0; i < store.length; i++) { out.push(store.key(i)); }
    return out;
   }
   return { local: keysOf(window.localStorage), session: keysOf(window.sessionStorage) };
  });
 } catch (err) {
  ctx.storageBefore = { local: [], session: [], unreadable: firstLine(err) };
 }
}

// The line in the formatted file an error came from, read out of the one line the browser ran.
function atLine(ctx, stack) {
 if (ctx.check.decodeChanged) { return ""; }
 var m = new RegExp(escapeRegExp(sourceUrl(ctx.name)) + ":1:(\\d+)").exec(stack);
 if (!m) { return ""; }
 var line = lineOfColumn(ctx.check, Number(m[1]));
 return line ? " (line " + line + ")" : "";
}

// ----------------------------------------------------------------------------------------------- //
// Reading a failure
// ----------------------------------------------------------------------------------------------- //

// Every frame of a stack that lands in the bookmarklet, as lines of the formatted file. The browser
// ran the whole bookmarklet as one line, so a frame's column is what says where in the file it was.
// A file holding a percent escape has no such mapping - the URL field changed the code before it ran
// - and that is the one case this answers with nothing.
function linesOfStack(ctx, stack) {
 var out = [];
 if (ctx.check.decodeChanged) { return out; }
 var pattern = new RegExp(escapeRegExp(sourceUrl(ctx.name)) + ":1:(\\d+)", "g");
 eachMatch(stack, pattern, function (m) {
  var line = lineOfColumn(ctx.check, Number(m[1]));
  if (!line) { return; }
  if (out.some(function (f) { return f.line === line; })) { return; }
  out.push({ line: line, text: String(ctx.check.lines[line - 1] || "").trim() });
 });
 return out;
}

// The names inside a selector that a line of the bookmarklet would hold: ids, classes, attribute
// names and values, and tag names. The punctuation goes, because a bookmarklet rarely writes a
// selector the way an entry does - it builds it, or reads one part of it at a time.
//
// A tag name is only read where the selector names nothing else, because it is a word any file is
// full of: "div.listing" would otherwise point at every createElement("div") in the bookmarklet and
// say nothing about the listing.
function selectorParts(selector) {
 var text = String(selector);
 var named = {};
 var tags = {};
 function add(into, name) {
  var word = String(name || "").trim();
  if (word.length > 1) { into[word] = true; }
 }
 eachMatch(text, /#([A-Za-z][\w-]*)/g, function (m) { add(named, m[1]); });
 eachMatch(text, /\.([A-Za-z][\w-]*)/g, function (m) { add(named, m[1]); });
 eachMatch(text, /\[\s*([A-Za-z][\w-]*)(?:[^=\]]*=\s*["']?([^"'\]]*))?/g, function (m) {
  add(named, m[1]);
  add(named, m[2]);
 });
 eachMatch(text, /(?:^|[\s>+~(,])([A-Za-z][a-zA-Z0-9-]*)/g, function (m) { add(tags, m[1]); });
 var strong = Object.keys(named);
 return strong.length ? strong : Object.keys(tags);
}

// Where in the formatted file a selector is used. The whole selector first, because a bookmarklet
// usually holds it as one string; failing that, the lines that name most of its parts. It is a
// reader's answer rather than a parser's, and its job is to put an agent on the right lines without
// it having to open the file.
function linesUsing(check, selector) {
 var lines = (check && check.lines) || [];
 var whole = String(selector).trim();
 var out = [];
 var i;
 for (i = 0; i < lines.length; i++) {
  if (whole && lines[i].indexOf(whole) >= 0) { out.push({ line: i + 1, text: lines[i].trim() }); }
 }
 if (out.length) { return out.slice(0, usesLimit); }

 var parts = selectorParts(whole);
 if (!parts.length) { return []; }
 var scored = [];
 for (i = 0; i < lines.length; i++) {
  var line = lines[i];
  var named = parts.filter(function (part) { return line.indexOf(part) >= 0; });
  if (named.length) { scored.push({ line: i + 1, text: line.trim(), named: named }); }
 }
 scored.sort(function (a, b) { return b.named.length - a.named.length || a.line - b.line; });
 return scored.slice(0, usesLimit)
  .sort(function (a, b) { return a.line - b.line; })
  .map(function (s) { return { line: s.line, text: s.text, named: s.named.join(" ") }; });
}

// A selector split into its steps, at the whitespace and the combinators outside any bracket, quote
// or parenthesis. Each step carries the characters that join it to the one before, so the steps put
// back together are the selector again: an attribute value holding a space, or a :has() holding a
// combinator, is why this is read rather than split on a pattern.
function selectorSteps(selector) {
 var text = String(selector);
 var out = [];
 var piece = "";
 var join = "";
 var depth = 0;
 var quote = "";
 for (var i = 0; i < text.length; i++) {
  var ch = text[i];
  if (quote) {
   piece += ch;
   if (ch === quote && text[i - 1] !== "\\") { quote = ""; }
   continue;
  }
  if (ch === "\"" || ch === "'") { quote = ch; piece += ch; continue; }
  if (ch === "[" || ch === "(") { depth++; piece += ch; continue; }
  if (ch === "]" || ch === ")") { depth = Math.max(0, depth - 1); piece += ch; continue; }
  if (depth > 0) { piece += ch; continue; }
  if (/\s/.test(ch) || ch === ">" || ch === "+" || ch === "~") {
   if (piece) { out.push({ join: join, sel: piece }); piece = ""; join = ""; }
   join += ch;
   continue;
  }
  piece += ch;
 }
 if (piece) { out.push({ join: join, sel: piece }); }
 return out;
}

// The part of a missing selector that is still on the page, which is where the thing it names was
// expected: "div.listing table.files" with no table left answers "div.listing". A selector whose
// first step is gone too answers the body, because the page is the region then.
async function nearestRegion(page, selector) {
 var steps = selectorSteps(selector);
 for (var i = steps.length - 1; i > 0; i--) {
  var prefix = "";
  for (var j = 0; j < i; j++) { prefix += steps[j].join + steps[j].sel; }
  var count = 0;
  try {
   count = await page.locator(prefix).count();
  } catch (err) {
   count = 0;
  }
  if (count) { return { selector: prefix, why: "the longest part of the selector still on the page" }; }
 }
 return { selector: "body", why: "no part of the selector is on the page" };
}

// The region's markup, cut down to something a reader takes in at once: four levels deep, six
// children a level, and a line of any text or attribute value. It runs in the page against the live
// element, and it is written to be sent there as source, so it uses nothing from this file.
function readTrimmedHtml(el) {
 var maxDepth = 4;
 var maxChildren = 6;
 var maxText = 80;

 function shorten(text) {
  var s = String(text === undefined || text === null ? "" : text);
  return s.length > maxText ? s.slice(0, maxText) + "..." : s;
 }

 function copy(node, depth) {
  if (node.nodeType === 3) { return document.createTextNode(shorten(node.nodeValue)); }
  if (node.nodeType !== 1) { return null; }
  var made;
  try {
   made = document.createElement(String(node.tagName || "span").toLowerCase());
  } catch (err) {
   return null;
  }
  var attrs = node.attributes || [];
  for (var a = 0; a < attrs.length; a++) {
   try {
    made.setAttribute(attrs[a].name, shorten(attrs[a].value));
   } catch (err) {
    /* an attribute name the copy will not take says nothing a reader needs */
   }
  }
  var kids = node.childNodes || [];
  if (depth >= maxDepth) {
   if (kids.length) { made.appendChild(document.createComment(" " + kids.length + " nodes deeper ")); }
   return made;
  }
  var kept = 0;
  for (var k = 0; k < kids.length; k++) {
   if (kids[k].nodeType === 3 && !String(kids[k].nodeValue || "").trim()) { continue; }
   if (kept >= maxChildren) {
    made.appendChild(document.createComment(" and more "));
    break;
   }
   var child = copy(kids[k], depth + 1);
   if (child) {
    made.appendChild(child);
    kept++;
   }
  }
  return made;
 }

 var copied = copy(el, 0);
 return copied ? copied.outerHTML : "";
}

// What an agent needs about a selector that is not on the page any more, read while the page is
// still open. A signed-in page gives the selector and the bookmarklet's own lines and nothing else:
// a snapshot and the markup are the account's content as much as the page's.
async function diagnoseMissing(page, ctx, selector) {
 var found = { kind: "requires", selector: selector, uses: linesUsing(ctx.check, selector) };
 if (ctx.private) { return found; }
 var region = await nearestRegion(page, selector);
 found.region = { selector: region.selector, why: region.why, aria: "", html: "" };
 try {
  found.region.aria = cutText(await page.locator(region.selector).first().ariaSnapshot(), ariaLimit);
 } catch (err) {
  found.region.aria = "";
 }
 try {
  found.region.html = cutText(await page.locator(region.selector).first().evaluate(readTrimmedHtml), htmlLimit);
 } catch (err) {
  found.region.html = "";
 }
 return found;
}

// What an agent needs about a bookmarklet that threw: the message, and the lines of the formatted
// file the stack came from. Only the frames that land in the bookmarklet are kept, which is both
// what is worth reading and all a signed-in page may give.
function threwDiagnosis(ctx, message, stack) {
 return {
  kind: "threw",
  message: scrubbed(ctx, message),
  frames: linesOfStack(ctx, stack),
  mapped: !ctx.check.decodeChanged
 };
}

// What an agent needs about a page that was not served: the status the server answered with, and
// the first of what it said. A page that answered 429 or 404 is not a page that changed, so the
// status is read before anything on the page is, and the body is the server's own words rather than
// the markup a selector was looked for in. A signed-in page gives the status alone: its error page
// can name the account as readily as its content can.
async function servedDiagnosis(page, ctx, answer, status) {
 var found = {
  kind: "served",
  status: status,
  statusText: String(answer.statusText() || ""),
  host: scrubbed(ctx, hostOf(ctx.url)),
  said: ""
 };
 if (ctx.private) { return found; }
 try {
  found.said = cutText(scrubbed(ctx, String(await answer.text() || "")).trim(), servedSaidLimit);
 } catch (err) {
  found.said = "";
 }
 return found;
}

// The status the page an entry opened was served with, read before the entry reads anything on it.
// A navigation Playwright answers with no response at all - a data: url, or a page the browser
// served without asking a server - says nothing about a server, so only a status it gives is read.
//
// On an entry that signs in, a refused page is the sign-in refused and not the bookmarklet broken,
// so it is the skip checkSignedIn would give rather than a failure - a site answering 403 to a run
// it does not recognise is the commonest shape of that, and a missing sign-in is never a failure
// here. The status is the reason, which says more than the selector the sign-in check would name.
async function checkServed(page, ctx, answer) {
 if (!answer) { return; }
 var status = answer.status();
 if (status >= 200 && status < 300) { return; }
 var text = String(answer.statusText() || "").trim();
 var said = "the site answered " + status + (text ? " " + text : "");
 if (ctx.private) { throw signedOut(ctx, said); }
 ctx.diagnosis = await servedDiagnosis(page, ctx, answer, status);
 throw failure("site answered " + status + (text ? " " + text : "") + ": " + ctx.shown);
}

async function checkRequires(page, ctx) {
 for (var i = 0; i < ctx.requires.length; i++) {
  var selector = ctx.requires[i];
  try {
   await page.waitForSelector(selector, { state: "attached", timeout: Math.min(ctx.timeout, requiresTimeout) });
  } catch (err) {
   ctx.diagnosis = await diagnoseMissing(page, ctx, selector);
   throw failure("site changed: " + selector + " not found on " + ctx.shown);
  }
 }
}

// Where an element's painted text lands, and what it lands on. Runs in the page, for a "clear"
// expectation.
//
// The text is measured as glyph runs, through Range.getClientRects, rather than as the element's
// box: a cell wider than its words is not a collision and a box reads as one. Where a run leaves the
// element's own border box, elementFromPoint says what sits under the overflow, and that element's
// own glyph runs are measured against this one's. Reading the overflow alone would be wrong in both
// directions at once on the page this was written for: at a repository root GitHub serves the header
// row at font-size 0, so the overflow covers nothing a reader can see, and on a folder page the same
// row paints its three headings and the same overflow covers one of them.
//
// A pixel of run, or of overlap, is a rounding edge rather than text a reader cannot read, which is
// the measure test/pages.test.js already uses for the overlays a page floats over itself.
//
// It is handed the element rather than the selector, because an entry's selector is Playwright's
// and not always the page's: "a:visible" is a selector the harness resolves and document
// .querySelector throws on.
function readPaintedClear(el) {
 var edge = 1;

 // Every glyph run inside a node, with the text they carry, leaving out anything not rendered.
 function paintedRuns(node) {
  var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
  var runs = [], words = [], at = null;
  while ((at = walker.nextNode())) {
   if (!at.nodeValue || !at.nodeValue.trim()) { continue; }
   var owner = at.parentElement;
   if (owner) {
    var style = getComputedStyle(owner);
    if (style.visibility === "hidden" || style.display === "none") { continue; }
   }
   var range = document.createRange();
   range.selectNodeContents(at);
   var rects = range.getClientRects();
   var painted = false;
   for (var i = 0; i < rects.length; i++) {
    if (!(rects[i].width > edge && rects[i].height > edge)) { continue; }
    runs.push({ left: rects[i].left, right: rects[i].right, top: rects[i].top, bottom: rects[i].bottom });
    painted = true;
   }
   if (painted) { words.push(at.nodeValue.trim()); }
  }
  return { runs: runs, text: words.join(" ").slice(0, 120) };
 }

 var mine = paintedRuns(el);
 var box = el.getBoundingClientRect();
 var measured = {
  runs: mine.runs.length, text: mine.text, past: 0, over: null,
  scrollWidth: Math.round(el.scrollWidth), clientWidth: Math.round(el.clientWidth)
 };
 if (!mine.runs.length) { return measured; }

 // The points inside a run that fall outside the element's own box, plus each run's two tails,
 // which are the furthest its text reaches.
 var points = [], past = 0, step = 2;
 for (var r = 0; r < mine.runs.length; r++) {
  var run = mine.runs[r];
  var sides = [run.right - box.right, box.left - run.left, run.bottom - box.bottom, box.top - run.top];
  for (var s = 0; s < sides.length; s++) { if (sides[s] > past) { past = sides[s]; } }
  if (Math.max(sides[0], sides[1], sides[2], sides[3]) <= edge) { continue; }
  var middle = (run.top + run.bottom) / 2;
  points.push([run.right - 0.5, middle]);
  points.push([run.left + 0.5, middle]);
  for (var y = run.top + 1; y < run.bottom; y += step) {
   for (var x = run.left + 0.5; x < run.right; x += step) {
    var inside = x > box.left + edge && x < box.right - edge && y > box.top + edge && y < box.bottom - edge;
    if (!inside) { points.push([x, y]); }
   }
  }
 }
 measured.past = Math.round(past * 100) / 100;
 if (!points.length) { return measured; }
 if (points.length > 600) { points = points.slice(0, 600); }

 var hits = [], seen = [];
 for (var p = 0; p < points.length; p++) {
  var under = document.elementFromPoint(points[p][0], points[p][1]);
  // The element itself, anything inside it and anything holding it are all its own text.
  if (!under || under === el || el.contains(under) || under.contains(el)) { continue; }
  if (seen.indexOf(under) > -1) { continue; }
  seen.push(under);
  var theirs = paintedRuns(under);
  var worst = null;
  for (var t = 0; t < theirs.runs.length; t++) {
   for (var m = 0; m < mine.runs.length; m++) {
    var w = Math.min(theirs.runs[t].right, mine.runs[m].right) - Math.max(theirs.runs[t].left, mine.runs[m].left);
    var h = Math.min(theirs.runs[t].bottom, mine.runs[m].bottom) - Math.max(theirs.runs[t].top, mine.runs[m].top);
    if (w > edge && h > edge && (!worst || w > worst.w)) { worst = { w: w, h: h }; }
   }
  }
  if (!worst) { continue; }
  hits.push({
   element: under.tagName.toLowerCase() + (under.id ? "#" + under.id : ""),
   overlap: Math.round(worst.w) + "x" + Math.round(worst.h),
   text: theirs.text
  });
 }
 if (hits.length) { measured.over = hits.slice(0, 3); }
 return measured;
}

async function doExpect(page, ctx, want, where) {
 // What the bookmarklet sent, which is the one thing about a pass that is nowhere on the page. The
 // span is since the last count of the same host, so a step list reads as a request per directory
 // rather than as a running total nobody can work out by hand. The counts are kept under the host
 // each request went to, so a name standing for several - "*." and a domain, as the entry's network
 // and an answer step both read it - is the sum of the hosts it stands for rather than a host of
 // its own that nothing ever reaches.
 if (want.requests !== undefined) {
  var counted = 0;
  Object.keys(ctx.requestCounts).forEach(function (h) {
   if (hostNamed(want.requests, h)) { counted += ctx.requestCounts[h]; }
  });
  var asked = Object.prototype.hasOwnProperty.call(ctx.requestMarks, want.requests);
  var made = counted - (asked ? ctx.requestMarks[want.requests] : 0);
  ctx.requestMarks[want.requests] = counted;
  var bounded = want.atMost !== undefined;
  if (bounded ? made > want.atMost : made !== want.count) {
   throw failure(where + ": the bookmarklet made " + made + " request" + (made == 1 ? "" : "s")
    + " to " + want.requests + " since " + (asked ? "the last count" : "the page opened") + ", "
    + (bounded ? "more than the " + want.atMost + " this allows" : "not " + want.count));
  }
  return;
 }
 if (want.popup !== undefined) {
  var holds = function (u) { return String(u).indexOf(String(want.popup)) >= 0; };
  var until = Date.now() + Math.min(ctx.timeout, requiresTimeout);
  while (!ctx.popupUrls.some(holds) && Date.now() < until) { await page.waitForTimeout(100); }
  if (!ctx.popupUrls.some(holds)) {
   throw failure(where + ": no new tab opened an address holding " + JSON.stringify(cut(want.popup))
    + (ctx.popupUrls.length ? " (" + ctx.popupUrls.length + " opened elsewhere)" : ""));
  }
  return;
 }
 // A file the page saved, waited for the way a new tab is: its name, that it holds something, and
 // for a PNG its size. A failure says how many files were saved under other names, never what.
 if (want.download !== undefined) {
  var savedAs = function (d) { return d.name.indexOf(String(want.download)) >= 0; };
  var by = Date.now() + Math.min(ctx.timeout, requiresTimeout);
  while (!ctx.downloads.some(savedAs) && Date.now() < by) { await page.waitForTimeout(100); }
  var saved = ctx.downloads.filter(savedAs)[0];
  var asked = ctx.private ? withheldText : JSON.stringify(cut(want.download));
  if (!saved) {
   throw failure(where + ": no download saved a file whose name holds " + asked
    + (ctx.downloads.length ? " (" + ctx.downloads.length + " saved under other names)" : ""));
  }
  await saved.done;
  if (!saved.bytes || !saved.bytes.length) {
   throw failure(where + ": the download whose name holds " + asked + " saved nothing");
  }
  if (want.png !== undefined) {
   var size = pngSize(saved.bytes);
   if (!size) { throw failure(where + ": the download whose name holds " + asked + " is not a PNG"); }
   if (size.width + "x" + size.height !== want.png) {
    throw failure(where + ": the download whose name holds " + asked + " is a " + size.width + "x"
     + size.height + " PNG, not " + want.png);
   }
  }
  return;
 }
 if (want.location !== undefined) {
  var at = page.url();
  if (at.indexOf(String(want.location)) < 0) {
   throw failure(where + ": the page is at "
    + (ctx.private ? withheldText : JSON.stringify(cut(scrubbed(ctx, at))))
    + ", which does not hold " + JSON.stringify(cut(want.location)));
  }
  return;
 }
 if (want.storage !== undefined) { return expectStorage(page, ctx, want, where); }
 if (want.clipboard !== undefined) {
  var held = await readClipboard(page, where);
  if (typeof want.clipboard == "object") { return expectClipboardShape(page, String(held), want.clipboard, where); }
  if (String(held).trim() !== String(want.clipboard).trim()) {
   throw failure(where + ": the clipboard holds " + (ctx.private ? withheldText : JSON.stringify(cut(held)))
    + ", not " + JSON.stringify(cut(want.clipboard)));
  }
  return;
 }
 var locator = page.locator(want.selector);
 if (want.hidden) {
  try {
   await locator.first().waitFor({ state: "hidden" });
  } catch (err) {
   throw failure(where + ": " + want.selector + " is still showing");
  }
  return;
 }
 if (want.visible) {
  try {
   await locator.first().waitFor({ state: "visible" });
  } catch (err) {
   throw failure(where + ": " + want.selector + " is not showing");
  }
  return;
 }
 // Geometry, which no other expectation here reads: the element's painted text inside its own
 // border box, and where it runs past, over nothing that paints text of its own.
 if (want.clear) {
  try {
   await locator.first().waitFor({ state: "attached" });
  } catch (err) {
   throw failure(where + ": " + want.selector + " is not on the page to measure");
  }
  var painted = await locator.first().evaluate(readPaintedClear);
  if (!painted.runs) {
   throw failure(where + ": " + want.selector + " paints no text, so where its text lands is not a"
    + " question the page answers - ask for visible instead");
  }
  if (painted.over) {
   var covered = painted.over.map(function (hit) {
    return hit.element + " by " + hit.overlap
     + (ctx.private || !hit.text ? "" : " (" + JSON.stringify(cut(hit.text)) + ")");
   }).join(", ");
   throw failure(where + ": " + want.selector + " paints " + painted.past
    + "px of text past its own box, over " + covered
    + " (the box holds " + painted.clientWidth + "px of the " + painted.scrollWidth + "px it needs)");
  }
  return;
 }
 if (want.count !== undefined) {
  var found = await locator.count();
  if (found !== want.count) {
   throw failure(where + ": " + want.selector + " matches " + found + ", not " + want.count);
  }
  return;
 }
 // Two selectors counted against each other, for one thing per row of something the page lists. The
 // count a page of its own would give changes whenever the page does, and the relation does not.
 if (want.matches !== undefined) {
  var mine = await locator.count();
  var theirs = await page.locator(want.matches).count();
  if (mine !== theirs) {
   throw failure(where + ": " + want.selector + " matches " + mine + ", and " + want.matches
    + " matches " + theirs);
  }
  return;
 }
 var reads = "";
 try {
  reads = await locator.first().innerText();
 } catch (err) {
  throw failure(where + ": " + want.selector + " has no text to read (" + firstLine(err) + ")");
 }
 if (reads.indexOf(String(want.text)) < 0) {
  throw failure(where + ": " + want.selector + " reads " + (ctx.private ? withheldText : JSON.stringify(cut(reads)))
   + ", which does not hold " + JSON.stringify(cut(want.text)));
 }
}

// The page's storage against what it held before the first bookmarklet ran: how many keys are new,
// and whether each new one's value holds the text. The comparison runs in the page, and only counts
// and a yes or no come back, so a key's name and value never leave it. The new keys are removed
// before anything is judged, unless the entry says otherwise, so a run that fails leaves nothing
// behind either.
async function expectStorage(page, ctx, want, where) {
 if (!ctx.storageBefore) { throw failure(where + ": no bookmarklet had run yet, so there is no storage to compare with"); }
 if (ctx.storageBefore.unreadable) {
  throw failure(where + ": the page's storage could not be read before the bookmarklet ran: " + ctx.storageBefore.unreadable);
 }
 var area = want.storage;
 var seen = await page.evaluate(function (asked) {
  var store = asked.area == "session" ? window.sessionStorage : window.localStorage;
  var fresh = [];
  for (var i = 0; i < store.length; i++) {
   if (asked.before.indexOf(store.key(i)) < 0) { fresh.push(store.key(i)); }
  }
  var holds = asked.text !== null && fresh.length > 0 && fresh.every(function (k) {
   return String(store.getItem(k)).indexOf(asked.text) >= 0;
  });
  if (asked.remove) { fresh.forEach(function (k) { store.removeItem(k); }); }
  return { fresh: fresh.length, holds: holds };
 }, {
  area: area,
  before: ctx.storageBefore[area] || [],
  text: want.valueIncludes === undefined ? null : String(want.valueIncludes),
  remove: want.remove !== false
 });
 var store = area + "Storage";
 if (want.newKeys !== undefined && seen.fresh !== want.newKeys) {
  throw failure(where + ": " + store + " has " + seen.fresh + " new key" + (seen.fresh == 1 ? "" : "s")
   + " since the first bookmarklet ran, not " + want.newKeys);
 }
 if (want.valueIncludes !== undefined && !seen.holds) {
  throw failure(where + ": " + (seen.fresh ? "a new " + store + " key does not hold " : "no new " + store + " key holds ")
   + JSON.stringify(cut(want.valueIncludes)));
 }
}

// The clipboard against an element's own value, or against how it reads, for a value no entry could
// write down: an address the page builds, or a bookmarklet the page's answer was turned into. No
// failure here says what the clipboard held.
async function expectClipboardShape(page, held, said, where) {
 var text = held.trim();
 if (said.selector !== undefined) {
  var own;
  try {
   own = await page.locator(said.selector).first().evaluate(function (el, name) {
    var value = el[name];
    if (value !== undefined && value !== null && typeof value != "object" && typeof value != "function") { return String(value); }
    return el.getAttribute(name);
   }, said.attr);
  } catch (err) {
   throw failure(where + ": " + said.selector + " is not on the page to compare the clipboard with");
  }
  if (own === null || text !== String(own).trim()) {
   throw failure(where + ": the clipboard does not hold the " + said.attr + " of " + said.selector);
  }
 }
 if (said.startsWith !== undefined && text.indexOf(said.startsWith) !== 0) {
  throw failure(where + ": the clipboard does not start with " + JSON.stringify(cut(said.startsWith)));
 }
 if (said.singleLine === true && /[\r\n]/.test(text)) { throw failure(where + ": the clipboard holds more than one line"); }
 if (said.nonEmpty === true && !text.length) { throw failure(where + ": the clipboard is empty"); }
}

// What a click, a hover or a drag aims at: the first match, or the first whose own text is withText.
function aimedAt(page, selector, step) {
 var target = page.locator(selector);
 if (typeof step.withText == "string") {
  var words = step.withText.replace(/\s+/g, " ").trim().split(" ").map(escapeRegExp).join("\\s+");
  target = target.filter({ hasText: new RegExp("^\\s*" + words + "\\s*$") });
 }
 return target.first();
}

// The point a step aims at on its target: the centre, or an offset from it. An offset is a point on
// the page rather than on the element, which is how a map is clicked somewhere other than its middle.
async function pointOn(target, selector, step) {
 await target.scrollIntoViewIfNeeded();
 var box = await target.boundingBox();
 if (!box) { throw new Error(selector + " is not on the page to aim at"); }
 var at = step.at || { dx: 0, dy: 0 };
 return { x: box.x + box.width / 2 + at.dx, y: box.y + box.height / 2 + at.dy };
}

// A click or a hover: on the first match, or on the first whose own text is withText, and at its
// centre or at an offset from it.
async function pointAt(page, step) {
 var hovering = step.hover !== undefined;
 var selector = hovering ? step.hover : step.click;
 var target = aimedAt(page, selector, step);
 var button = step.button || "left";
 if (!step.at) {
  if (hovering) { return target.hover(); }
  return target.click({ button: button });
 }
 var point = await pointOn(target, selector, step);
 await page.mouse.move(point.x, point.y);
 if (!hovering) { await page.mouse.click(point.x, point.y, { button: button }); }
}

// How many moves a drag makes between the press and the release. One jump from the press to the
// release is not how a hand moves, and a page that follows the pointer only while it moves, as a
// dialog dragged by its title does, would see the drag start and end with nothing between.
var dragMoves = 10;

// A drag: the left button pressed where a click would land, the pointer moved by "by" in even steps,
// and the button let go. The end is held inside the viewport, so a drag far past the window stops at
// its edge, as a reader's pointer does at the edge of the screen.
async function dragBy(page, ctx, step) {
 var point = await pointOn(aimedAt(page, step.drag, step), step.drag, step);
 var size = page.viewportSize() || ctx.viewportNow || ctx.viewport || viewport;
 var end = {
  x: Math.min(Math.max(point.x + step.by.dx, 0), size.width - 1),
  y: Math.min(Math.max(point.y + step.by.dy, 0), size.height - 1)
 };
 await page.mouse.move(point.x, point.y);
 await page.mouse.down({ button: "left" });
 await page.mouse.move(end.x, end.y, { steps: dragMoves });
 await page.mouse.up({ button: "left" });
}

// A selection, which is what the bookmarklets that style selected text read. Dragging the mouse
// across the text selects whatever happens to lie under the pointer, so the range is set in the page
// instead. Nothing is focused afterwards, so the keys a bookmarklet listens for still reach the body.
async function selectText(page, selector) {
 await page.waitForSelector(selector, { state: "attached" });
 var held = await page.evaluate(function (sel) {
  var el = document.querySelector(sel);
  if (!el) { return ""; }
  var range = document.createRange();
  // A drag across a paragraph leaves the range inside the text node, and a bookmarklet that asks
  // for the selection parent reads that node. selectNodeContents would hand it the element
  // instead, which is a shape no reader can produce and which several of these refuse.
  var first = el.firstChild, last = el.lastChild;
  if (first && first.nodeType === 3 && first === last) {
   range.setStart(first, 0);
   range.setEnd(last, String(last.nodeValue).length);
  } else {
   range.selectNodeContents(el);
  }
  var selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  return String(selection);
 }, selector);
 if (!held.trim()) { throw failure("there is no text to select in " + selector); }
}

async function doStep(page, ctx, step, index) {
 var where = "step " + index;
 if (ctx.private && (step.click !== undefined || step.drag !== undefined || step.fill !== undefined
  || step.press !== undefined)) {
  var aimed = step.click !== undefined ? step.click
   : step.drag !== undefined ? step.drag
   : step.fill !== undefined ? (typeof step.fill == "string" ? step.fill : step.fill.selector)
   : (typeof step.selector == "string" ? step.selector : "");
  var verb = step.click !== undefined ? "click" : step.drag !== undefined ? "drag"
   : step.fill !== undefined ? "type into" : "press a key in";
  var hit = await writesTo(page, aimed);
  if (hit) { throw failure("refused: " + where + " would " + verb + " " + hit + " on a signed-in page"); }
 }
 if (step.run) { return runBookmarklet(page, ctx, index); }
 if (step.bookmarklet !== undefined) { return runFirst(page, ctx, index); }
 if (step.click !== undefined || step.hover !== undefined) { return pointAt(page, step); }
 if (step.drag !== undefined) { return dragBy(page, ctx, step); }
 if (step.fill !== undefined) {
  var selector = typeof step.fill == "string" ? step.fill : step.fill.selector;
  var value = typeof step.fill == "string"
   ? (step.value !== undefined ? step.value : step.text)
   : step.fill.value;
  await page.waitForSelector(selector, { state: "attached" });
  if (await page.locator(selector).first().evaluate(isPasswordField)) {
   throw failure(where + " fills a password field");
  }
  return page.fill(selector, String(value));
 }
 if (step.press !== undefined) {
  if (typeof step.selector == "string") { return page.press(step.selector, step.press); }
  return page.keyboard.press(step.press);
 }
 if (step.select !== undefined) { return selectText(page, step.select); }
 if (step.wait !== undefined) {
  if (typeof step.wait == "number") { return page.waitForTimeout(step.wait); }
  return page.waitForSelector(step.wait, { state: "attached" });
 }
 if (step.answer !== undefined) {
  if (step.answer.pass === true) { return passHost(page, ctx, step.answer.host); }
  return answerHost(page, ctx, step.answer);
 }
 if (step.detach !== undefined) {
  return detachFrom(page, ctx, step.detach,
   typeof step.as == "string" && step.as.length ? step.as : step.detach);
 }
 if (step.attach !== undefined) { return attachTo(page, ctx, step.attach); }
 if (step.viewport !== undefined) { return setViewport(page, ctx, step.viewport); }
 if (step.show !== undefined) { return showResult(page, ctx, step.show, where); }
 return doExpect(page, ctx, step.expect, where);
}

// What the recording cannot film, drawn on the page from the value itself. Only a short has a
// recording to draw it into, so every other run leaves the page alone.
async function showResult(page, ctx, show, where) {
 if (!ctx.short) { return; }
 var asked = { id: showId, what: show.what };
 if (show.what == "dialog") {
  if (!ctx.lastDialog) { throw failure(where + ": the page has opened no dialog to show"); }
  asked.type = ctx.lastDialog.type;
  asked.message = ctx.lastDialog.message;
  asked.accepted = ctx.lastDialog.accepted;
 }
 if (show.what == "clipboard") {
  var held = scrubbed(ctx, await readClipboard(page, where)).trim().slice(0, showLimit);
  if (!held) { throw failure(where + ": the clipboard holds nothing to show"); }
  asked.title = show.title || "notes.md";
  asked.text = held;
  asked.blocks = show.as == "text" ? null : standIn.readMarkdown(held);
 }
 await page.evaluate(standIn.drawStandIn, asked);
}

// The text on the clipboard, read in the page, which is why the entry needs the permission.
async function readClipboard(page, where) {
 try {
  return String(await page.evaluate("navigator.clipboard.readText()"));
 } catch (err) {
  throw failure(where + ": the clipboard could not be read - the entry needs \"permissions\":"
   + " [\"clipboard-read\"] (" + firstLine(err) + ")");
 }
}

// The size every step after this one meets, until another viewport step or the end of the entry.
async function setViewport(page, ctx, size) {
 ctx.viewportNow = { width: size.width, height: size.height };
 await page.setViewportSize(ctx.viewportNow);
}

// The entry's own size again, once its steps are done, so nothing a step asked for outlasts the
// entry that asked for it.
async function restoreViewport(page, ctx) {
 if (!ctx.viewportNow) { return; }
 ctx.viewportNow = null;
 mark(ctx, "the viewport goes back to " + sizeText(ctx.viewport));
 await page.setViewportSize(ctx.viewport);
}

async function playEntry(page, ctx) {
 mark(ctx, "open " + ctx.shown);
 var answer = null;
 try {
  answer = await page.goto(ctx.url, { waitUntil: "load" });
 } catch (err) {
  throw failure("could not open " + ctx.shown + ": " + scrubbed(ctx, firstLine(err)));
 }
 await checkServed(page, ctx, answer);
 if (ctx.private) { await checkSignedIn(page, ctx); }
 await checkRequires(page, ctx);
 // The bookmarklet runs after load when no step names it. A step that names it twice runs it
 // twice, which is how a bookmarklet that turns itself off on the second run is checked. A run that
 // sets variables names it too.
 if (!ctx.steps.some(function (step) { return step.run !== undefined; })) { await runBookmarklet(page, ctx); }
 for (var i = 0; i < ctx.steps.length; i++) {
  mark(ctx, "step " + (i + 1) + ": " + stepName(ctx.steps[i]));
  try {
   await doStep(page, ctx, ctx.steps[i], i + 1);
  } catch (err) {
   if (err && err.expected) { throw err; }
   throw failure("step " + (i + 1) + " could not be done: " + firstLine(err));
  }
 }
 await page.waitForTimeout(ctx.settle);
 // Where the entry's work ended, which is where a short's clip is cut to.
 mark(ctx, shortEndMark);
 // The page with everything the entry asked for done, which is what the after shot is of.
 await takePendingShot(page, ctx);
 await restoreViewport(page, ctx);
}

// Whether an entry counts the requests the bookmarklet sent, which only Chromium can tell apart from
// the page's own.
function countsRequests(entry) {
 return !!(entry && Array.isArray(entry.steps) && entry.steps.some(function (step) {
  return step && step.expect && step.expect.requests !== undefined;
 }));
}

// Why an entry cannot be judged in an engine other than Chromium, or "" where it can.
function engineSkip(entry, engine) {
 if (engine == defaultEngine || !entry) { return ""; }
 if (entry.drive) { return "an everyday entry runs in the everyday browser, which is Chrome, and has no " + engine + " run"; }
 if (entry.auth) {
  return "an entry with auth runs in " + defaultEngine + " only - the sign-in launcher gives a "
   + defaultEngine + " browser";
 }
 if (countsRequests(entry)) {
  return "it counts the requests the bookmarklet sent, and only " + defaultEngine + " says which code sent"
   + " a request - " + engine + " would count the page's own as well";
 }
 return "";
}

// The permissions an engine is handed for an entry. Firefox has no clipboard permission, its
// clipboard being open to the page already, so asking for one there is a note rather than an error.
function permissionsFor(engine, asked, notes) {
 var list = asked || [];
 if (engine == defaultEngine) { return list; }
 var open = list.filter(function (p) { return openInFirefox.indexOf(p) >= 0; });
 if (open.length) {
  notes.push(engine + " has no " + open.join(" or ") + " permission to grant: its clipboard is open to the page");
 }
 return list.filter(function (p) { return openInFirefox.indexOf(p) < 0; });
}

// How a result is named where an engine other than Chromium ran it, so two runs of one entry in one
// report read apart.
function labelOf(result) {
 return result.name + (result.browser && result.browser != defaultEngine ? " [" + result.browser + "]" : "");
}

// A bookmarklet's second run, on a signed-in page, is reported under a name of its own. It is the same
// bookmarklet, so its file and what it is recorded under are still the first run's.
async function runOne(browser, name, entry, session, options, engine, signedInRun) {
 var started = Date.now();
 engine = engine || defaultEngine;
 var result = {
  name: name + (signedInRun ? signedInSuffix : ""),
  browser: engine,
  verdict: "pass",
  reason: "",
  url: "",
  configured: !!entry,
  scheduled: !!(entry && entry.scheduled),
  durationMs: 0,
  notes: [],
  dialogs: [],
  popups: [],
  downloads: [],
  console: [],
  errors: []
 };

 if (signedInRun) { result.bookmarklet = name; }

 function close(verdict, reason) {
  result.verdict = verdict;
  result.reason = scrubbed(ctx, reason || "");
  result.durationMs = Date.now() - started;
  if (result.withheld && (result.withheld.console || result.withheld.pageErrors)) {
   result.notes.push("a signed-in page: " + result.withheld.console + " console messages and "
    + result.withheld.pageErrors + " page errors were counted and not recorded");
  }
  // The timeline rides with the artifacts rather than going into every result: an entry that was
  // captured, and a failing one, have something to point at, and a quiet pass has nothing to cut.
  if (ctx && (ctx.shots.length || ctx.video)) {
   result.capture = { video: ctx.video, screenshots: ctx.shots, timeline: ctx.timeline };
  }
  // What was read off the page while it was still open goes to failure.md rather than into the
  // report, so it is held by name until the run writes that file.
  if (ctx && ctx.diagnosis && verdict == "fail") { diagnoses[labelOf(result)] = ctx.diagnosis; }
  // What a host refused rides with the result whichever way the entry went. A pass that collected
  // refusals is the same entry the next run may fail on, and the run that passed is the one holding
  // the evidence that the bookmarklet is not what changed.
  if (ctx && ctx.refused && ctx.refused.length) { result.refused = ctx.refused.slice(); }
  return result;
 }

 var file = bookmarkletFile(name);
 if (!fs.existsSync(file)) {
  return close("fail", "not found: " + shownPath(file));
 }
 if (keptOut(entry)) {
  var kept = keptOutVerdict(entry);
  if (kept.see) { result.see = kept.see; }
  if (options.short) {
   result.notes.push(kept.verdict == "deprecated"
    ? "no short: a deprecated bookmarklet is not recorded"
    : "no short: a bookmarklet tested by hand is recorded by a person, never by a run");
  }
  return close(kept.verdict, kept.reason);
 }
 if (entry && entry.skip) { return close("skip", entry.skip); }

 var check = checkFile(file, name);
 if (!check.ok) { return close("fail", check.reason); }
 if (check.decodeChanged) {
  result.notes.push("a percent escape in the file decodes on the way into the URL field, and the"
   + " decoded code is what ran");
 }
 result.notes.push("one line: " + check.strictLength + " characters with the breaks taken out, "
  + check.spacedLength + " with each break replaced by a space");

 // Each run step that sets variables runs the file with the values in, checked here as the
 // configuration check already did before the browser started, and held by the step's number.
 var setChecks = {};
 var listed = (entry && entry.steps) || [];
 for (var s = 0; s < listed.length; s++) {
  var set = setOf(listed[s]);
  if (!set) { continue; }
  var variant = checkWithSet(file, name, set);
  if (!variant.ok) { return close("fail", "step " + (s + 1) + ": " + variant.reason); }
  setChecks[s + 1] = variant;
 }

 // Each bookmarklet a step runs first, checked as this one was: what it runs is code in the page too.
 var firsts = {};
 for (var f = 0; f < listed.length; f++) {
  var other = listed[f] && listed[f].bookmarklet;
  if (typeof other != "string" || firsts[other]) { continue; }
  var otherCheck = checkFile(bookmarkletFile(other), other);
  if (!otherCheck.ok) { return close("fail", "step " + (f + 1) + ": " + other + ", run first, " + otherCheck.reason); }
  firsts[other] = otherCheck;
 }

 // What this engine cannot judge, said before any page opens. The file's own check above holds in
 // every engine, so a broken file still fails here rather than skipping.
 var cannot = engineSkip(entry, engine);
 if (cannot) { return close("skip", cannot); }

 var everyday = !!(entry && entry.drive == "everyday");
 if (everyday) {
  result.drive = entry.drive;
  result.personal = entry.personal === true;
 }

 // The address the entry asks for. A variable that names it is read here and nowhere else, so the
 // address reaches the browser, or the everyday driver, and nothing that is written down. The
 // everyday browser opens a site's own https page and nothing less.
 var asked = (entry && entry.url) || defaultUrl;
 var named = urlVariable(asked);
 if (named) {
  result.url = named;
  var held = String(process.env[named.slice(1)] || "").trim();
  if (!held) { return close("skip", "the page comes from " + named + ", which is not set"); }
  if (!(everyday ? /^https:\/\//i : /^https?:\/\//i).test(held)) {
   return close("fail", named + " holds something other than an " + (everyday ? "https" : "http") + " address");
  }
  asked = held;
 }

 if (everyday) {
  return runEveryday(name, entry, session, options, check, firsts, result, close, asked, named);
 }

 var ctx = {
  name: name,
  engine: engine,
  check: check,
  baseCheck: check,
  setChecks: setChecks,
  notes: result.notes,
  url: resolveUrl(asked),
  timeout: (entry && typeof entry.timeout == "number") ? entry.timeout : defaultTimeout,
  settle: (entry && typeof entry.settle == "number") ? entry.settle : defaultSettle,
  requires: (entry && entry.requires) || [],
  steps: (entry && entry.steps) || [],
  dialogs: (entry && entry.dialogs) || [],
  ran: false,
  runs: 0,
  popupUrls: [],
  downloads: [],
  network: (entry && entry.network) || [],
  offHosts: [],
  requestCounts: {},
  refused: [],
  requestMarks: {},
  answers: {},
  detached: {},
  private: !!(entry && entry.auth),
  auth: (entry && entry.auth) || "",
  signedIn: (entry && entry.signedIn) || "",
  signedInFound: undefined,
  hidden: !!named,
  shown: named || resolveUrl(asked),
  host: "",
  clock: started,
  viewport: (options && options.short) ? shortViewport : viewport,
  viewportNow: null,
  captures: false,
  capture: false,
  captureFolder: "",
  pendingShot: "",
  shots: [],
  timeline: [],
  video: "",
  short: false,
  shortFolder: "",
  videoFile: "",
  thrownStacks: [],
  diagnosis: null,
  firsts: firsts,
  firstNames: Object.keys(firsts),
  firstRan: false,
  wantsStorage: ((entry && entry.steps) || []).some(function (step) {
   return step && step.expect && step.expect.storage !== undefined;
  }),
  storageBefore: null
 };
 ctx.host = named ? originOf(ctx.url).replace(/^https?:\/\//, "") : "";
 // An entry with auth is never captured, and nothing else about it is written down either, so the
 // whole of capturing answers to this one flag. Everything else may keep a failure's screenshot.
 ctx.captures = !ctx.private;
 ctx.capture = ctx.captures && !!((options && options.capture) || (entry && entry.capture === true));
 // A short is the entry's own recording, and it is the one artifact an entry with auth does make:
 // the maintainer asked for it, reviews it, and it never leaves this machine. A recording already
 // on disk is kept as it is, so the entry is not recorded again for one.
 ctx.short = !!(options && options.short);
 if (ctx.short && engine != defaultEngine) {
  ctx.short = false;
  result.notes.push("no short: a short is recorded in " + defaultEngine + ", and this run is " + engine + "'s");
 }
 if (ctx.short && signedInRun) {
  ctx.short = false;
  result.notes.push("no short: the short is a recording of the entry this run is beside");
 }
 if (ctx.short && fs.existsSync(shortFile(name))) {
  ctx.short = false;
  result.notes.push("no short: a recording is already there, and it is kept: "
   + shownPath(shortFile(name)));
 }
 result.url = ctx.shown;
 if (ctx.private) {
  result.auth = ctx.auth;
  result.withheld = { console: 0, pageErrors: 0 };
  if (options && options.capture) {
   result.notes.push("nothing was captured: an entry with auth shows the account and what it holds");
  }
 }

 var context, page;
 try {
  if (ctx.private) {
   var opened = await openSignedIn(session, ctx.auth,
    ctx.short ? { dir: shortWork(ctx), size: ctx.viewport } : undefined);
   if (!opened.context) { return close("skip", opened.why); }
   context = opened.context;
   if (entry.permissions && entry.permissions.length) { await context.grantPermissions(entry.permissions); }
   page = await context.newPage();
   await page.setViewportSize(ctx.viewport);
  } else {
   context = await browser.newContext({
    viewport: ctx.viewport,
    permissions: permissionsFor(engine, entry && entry.permissions, result.notes),
    recordVideo: (ctx.capture || ctx.short)
     ? { dir: ctx.capture ? captureDir(ctx) : shortWork(ctx), size: ctx.viewport }
     : undefined
   });
   page = await context.newPage();
  }
 } catch (err) {
  if (context) { await context.close().catch(function () { }); }
  return close("fail", "the browser would not open a page for this entry: " + scrubbed(ctx, firstLine(err)));
 }
 // Time zero for the timeline, and where the video starts: the page exists and nothing has happened
 // on it yet.
 ctx.clock = Date.now();
 page.setDefaultTimeout(Math.min(ctx.timeout, requiresTimeout));
 attachListeners(page, result, ctx);
 try {
  await watchRequests(page, ctx);
 } catch (err) {
  await context.close().catch(function () { });
  return close("fail", "the requests the bookmarklet makes could not be watched: " + firstLine(err));
 }

 if (ctx.url.indexOf(fixtureOrigin + "/") === 0) {
  try {
   await serveFixtures(page);
  } catch (err) {
   await context.close().catch(function () { });
   return close("fail", "the fixture pages could not be served: " + firstLine(err));
  }
 }

 try {
  await withTimeout(playEntry(page, ctx), ctx.timeout + ctx.settle,
   "nothing finished inside the " + ctx.timeout + "ms this entry allows");
 } catch (err) {
  // The page as it stood when the entry failed, kept whether or not the entry was being captured:
  // it is the one thing nobody can go back for once the browser has closed.
  ctx.pendingShot = "";
  if (!(err && err.skip)) { await shot(page, ctx, "failure"); }
  await context.close().catch(function () { });
  var lost = await saveVideo(page, ctx);
  if (lost) { result.notes.push(lost); }
  if (ctx.short) {
   result.notes.push(err && err.skip
    ? "no short: the entry was skipped, so the bookmarklet never ran"
    : "no short: the entry did not pass, and a recording of a bookmarklet that did not work is"
    + " not the bookmarklet's recording");
  }
  if (typeof ctx.signedInFound == "boolean") { result.signedIn = ctx.signedInFound; }
  if (err && err.skip) { return close("skip", err.message); }
  if (offHostReason(ctx)) { return close("fail", offHostReason(ctx)); }
  // A step or an expectation that did not hold is named after what the hosts answered, not instead
  // of it. An element that never appeared because the data behind it was refused reads as a redesign
  // otherwise, and the next run goes looking for a selector that never moved.
  return close("fail", err && err.expected ? refusedLed(ctx, err.message)
   : "the run stopped: " + scrubbed(ctx, firstLine(err)));
 }
 await context.close().catch(function () { });
 var unsaved = await saveVideo(page, ctx);
 if (unsaved) { result.notes.push(unsaved); }
 if (typeof ctx.signedInFound == "boolean") { result.signedIn = ctx.signedInFound; }

 if (!ctx.ran) { return close("fail", "the bookmarklet never ran - no step named it and the entry had none"); }
 if (offHostReason(ctx)) { return close("fail", offHostReason(ctx)); }

 var thrown = result.errors.filter(function (e) { return e.from == "bookmarklet"; });
 if (thrown.length) {
  ctx.diagnosis = threwDiagnosis(ctx, thrown[0].message, ctx.thrownStacks[0] || "");
  return close("fail", "the bookmarklet threw after it returned: " + thrown[0].message);
 }
 var firstThrown = result.errors.filter(function (e) { return e.from == "first"; });
 if (firstThrown.length) {
  return close("fail", "a bookmarklet run first threw after it returned: " + firstThrown[0].message);
 }
 makeShort(ctx, result);
 return close("pass", "");
}

// ----------------------------------------------------------------------------------------------- //
// The everyday browser
// ----------------------------------------------------------------------------------------------- //

// An entry with drive everyday, handed whole to the driver, which runs it in the maintainer's own
// browser. What comes back is cut down to the verdict, the driver's own reason, which input each step
// sent and how many real runs it made: anything else a driver returns is dropped here rather than
// trusted, so nothing a page showed can reach the report through it. An address that came from a
// variable is the driver's to open and the report's to name by the variable: what the driver says is
// cleaned of it before anything is cut short, so no part of it is left at the cut.
async function runEveryday(name, entry, session, options, check, firsts, result, close, address, named) {
 var cover = named
  ? { hidden: true, url: address, host: originOf(address).replace(/^https?:\/\//, ""), shown: named }
  : null;
 result.url = named || entry.url;
 result.notes.push("run by the everyday driver, which does not watch the requests the bookmarklet sends:"
  + " the check of its source before the run is what holds it to its page");
 if (options && options.capture) { result.notes.push("nothing was captured: the harness records nothing in the everyday browser"); }
 if (options && options.short) {
  result.notes.push("no short: the harness records nothing in the everyday browser, so this one's short is made by hand");
 }
 if (!session.driver || !session.driver.api) { return close("skip", (session.driver && session.driver.why) || "no everyday driver"); }
 var job = {
  name: name,
  file: path.resolve(bookmarkletFile(name)),
  code: check.code,
  url: String(address).trim(),
  requires: (entry.requires || []).slice(),
  steps: JSON.parse(JSON.stringify(entry.steps || [])),
  dialogs: JSON.parse(JSON.stringify(entry.dialogs || [])),
  timeout: typeof entry.timeout == "number" ? entry.timeout : defaultTimeout,
  settle: typeof entry.settle == "number" ? entry.settle : defaultSettle,
  personal: entry.personal === true,
  signedIn: entry.signedIn || "",
  bookmarklets: {}
 };
 Object.keys(firsts).forEach(function (other) {
  job.bookmarklets[other] = { file: path.resolve(bookmarkletFile(other)), code: firsts[other].code };
 });
 var said;
 try {
  said = await withTimeout(Promise.resolve().then(function () { return session.driver.api.run(job); }),
   everydayLimit(job.timeout), "the everyday driver gave no verdict inside " + everydayLimit(job.timeout) + "ms");
 } catch (err) {
  return close("fail", err && err.expected ? err.message
   : "the everyday driver failed: " + oneSentence(scrubbed(cover, firstLine(err))));
 }
 if (cover && said && typeof said == "object" && typeof said.reason == "string") {
  said = Object.assign({}, said, { reason: scrubbed(cover, said.reason) });
 }
 var kept = keptVerdict(said, job.steps.length);
 if (kept.inputs.length) { result.inputs = kept.inputs; }
 if (kept.realRuns !== undefined) { result.realRuns = kept.realRuns; }
 return close(kept.verdict, kept.reason);
}

// The part of a driver's answer the report keeps. A verdict it does not know is a failure rather
// than a guess, an input it names is kept only when it is one of the entry's own steps and one of
// the two inputs there are, and the reason is held to one line.
function keptVerdict(said, stepCount) {
 var out = { verdict: "fail", reason: "the everyday driver gave no verdict", inputs: [] };
 if (!said || typeof said != "object" || ["pass", "fail", "skip"].indexOf(said.verdict) < 0) { return out; }
 out.verdict = said.verdict;
 out.reason = said.verdict == "pass" ? "" : (oneSentence(said.reason) || "the everyday driver gave no reason");
 if (Array.isArray(said.inputs)) {
  said.inputs.forEach(function (sent) {
   if (sent && Number.isInteger(sent.step) && sent.step >= 1 && sent.step <= stepCount && inputs.indexOf(sent.via) >= 0) {
    out.inputs.push({ step: sent.step, via: sent.via });
   }
  });
 }
 if (Number.isInteger(said.realRuns) && said.realRuns >= 0 && said.realRuns <= 20) { out.realRuns = said.realRuns; }
 return out;
}

// A reason held to one line and a length a summary can show.
function oneSentence(text) {
 if (typeof text != "string") { return ""; }
 var s = text.replace(/\s+/g, " ").trim();
 return s.length > reasonLimit ? s.slice(0, reasonLimit - 3) + "..." : s;
}

// ----------------------------------------------------------------------------------------------- //
// Reporting
// ----------------------------------------------------------------------------------------------- //

function countOf(results) {
 return {
  run: results.length,
  passed: results.filter(function (r) { return r.verdict == "pass"; }).length,
  failed: results.filter(function (r) { return r.verdict == "fail"; }).length,
  skipped: results.filter(function (r) { return r.verdict == "skip"; }).length,
  deprecated: results.filter(function (r) { return r.verdict == "deprecated"; }).length,
  byHand: results.filter(function (r) { return r.verdict == "by-hand"; }).length
 };
}

// The two counts of entries kept out of every run join the line only when there are any, so a run
// of none of them reads as it always has.
function tally(counts) {
 return "test-bm: " + counts.run + " run, " + counts.passed + " passed, " + counts.failed
  + " failed, " + counts.skipped + " skipped"
  + (counts.deprecated || counts.byHand
   ? ", " + counts.deprecated + " deprecated, " + counts.byHand + " by hand" : "");
}

function seconds(ms) { return (ms / 1000).toFixed(1) + "s"; }

function summaryLine(result, width) {
 return pad(labelOf(result), width) + "  " + pad(result.verdict, 4) + "  " + pad(seconds(result.durationMs), 6)
  + (result.reason ? "  " + result.reason : "");
}

function stamp(when) {
 function two(n) { return (n < 10 ? "0" : "") + n; }
 return when.getFullYear() + "-" + two(when.getMonth() + 1) + "-" + two(when.getDate()) + "_"
  + two(when.getHours()) + two(when.getMinutes()) + two(when.getSeconds());
}

// browser is the engine the run was asked for, and browsers every engine an entry ran in, in the
// order they first ran; each result names its own. injected is how the asked-for engine took the code.
function writeReport(results, mode, started, finished, engine) {
 var counts = countOf(results);
 var dir = runDir();
 var asked = engine || defaultEngine;
 var ran = [];
 results.forEach(function (r) { if (!ranNothing(r) && ran.indexOf(r.browser) < 0) { ran.push(r.browser); } });

 fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify({
  tool: "test-bm",
  mode: mode,
  browser: asked,
  browsers: ran,
  injected: injectors[asked] || "none",
  started: started.toISOString(),
  finished: finished.toISOString(),
  counts: counts,
  results: results
 }, null, 1) + "\n");

 var width = 0;
 results.forEach(function (r) { if (labelOf(r).length > width) { width = labelOf(r).length; } });
 var lines = results.map(function (r) { return summaryLine(r, width); });
 lines.push(tally(counts));
 fs.writeFileSync(path.join(dir, "summary.txt"), lines.join("\n") + "\n");
 return dir;
}

// ----------------------------------------------------------------------------------------------- //
// failure.md
// ----------------------------------------------------------------------------------------------- //

// A fenced block whose fence is longer than anything inside it, so a snapshot or a line of markup
// holding three backticks cannot end the block early.
function fence(language, text) {
 var body = String(text === undefined || text === null ? "" : text).replace(/\s+$/, "");
 var wall = "```";
 while (body.indexOf(wall) >= 0) { wall += "`"; }
 return [wall + language, body, wall, ""];
}

// Lines of a formatted file as they read in the report, each with its own number, which is what an
// agent needs to find them again.
function quotedLines(uses) {
 return uses.map(function (use) {
  return (use.line < 10 ? "  " : use.line < 100 ? " " : "") + use.line + "  " + use.text;
 }).join("\n");
}

// The screenshot of the page as it stood when the entry failed, where there is one. An entry with
// auth never has one.
function failureShot(result) {
 if (!result.capture || !result.capture.screenshots) { return ""; }
 var found = result.capture.screenshots.filter(function (s) { return s.what == "failure"; });
 return found.length ? found[0].file : "";
}

// One failing bookmarklet, as much of it as is knowable without running anything again.
function failureSection(result, diagnosis) {
 var out = ["## " + labelOf(result), ""];
 out.push("- **Verdict**: " + (result.reason || "fail"));
 out.push("- **Page**: " + (result.url || defaultUrl));
 out.push("- **File**: `" + shownPath(bookmarkletFile(result.bookmarklet || result.name)) + "`");
 if (result.browser && result.browser != defaultEngine) {
  out.push("- **Browser**: " + result.browser + " - run it again with `--browser " + result.browser + "`");
 }
 if (result.auth) {
  out.push("- **Signed in**: " + result.auth + " - nothing this page showed is in this report");
 }
 if (result.drive) {
  out.push("- **Everyday browser**: run by the everyday driver - nothing the page showed is in this report");
 }
 out.push("");

 // What the hosts the bookmarklet asked answered, ahead of everything the page was read for. It
 // leads because it is the half of the answer that decides what to do with the other half: a status
 // a rate limit answers with is a reason to run this entry on its own later, and a status that is
 // the host's own refusal of the path is work. Without it the sections below name a selector, and
 // AGENTS.md sends the next run looking for a redesign behind a selector that never moved.
 if (result.refused && result.refused.length) {
  out.push("### What the hosts the bookmarklet asked answered", "");
  out = out.concat(fence("", result.refused.map(function (r) {
   return (r.status || "no answer") + (r.said ? " " + r.said : "") + "   from " + r.host
    + "   x" + r.count;
  }).join("\n")));
  out.push("A request this bookmarklet's own code made was refused, so what the entry read next is the"
   + " page without the data it asked for. Count the requests before reading the selector below:"
   + " several refusals of one host, in a run where other entries reached the same host first, is"
   + " that host's anonymous budget spent between them, and the same entry run on its own minutes"
   + " later is what says so. One refusal, or a run of one entry, is the host refusing the path.", "");
 }

 if (result.drive) {
  out.push("### What the everyday driver said", "");
  out = out.concat(fence("", result.reason || "fail"));
  out.push("The driver ran this entry in the everyday browser, and nothing it read off the page comes back"
   + " to the harness, so the reason above is all there is. It names the step that did not hold, or the"
   + " rule that refused the run.", "");
 } else if (diagnosis && diagnosis.kind == "served") {
  out.push("### What the server answered", "");
  out = out.concat(fence("", diagnosis.status + (diagnosis.statusText ? " " + diagnosis.statusText : "")
   + (diagnosis.host ? "   from " + diagnosis.host : "")));
  out.push("The page the entry opened was not served, so nothing on it was read and no selector was"
   + " looked for. This is not a site that changed: a rate limit or a missing page is a reason to run"
   + " the entry again later, on its own or further from the run's other entries on the same host,"
   + " and the bookmarklet and the entry's `requires` are untouched by it.", "");
  if (diagnosis.said) {
   out.push("What it said:", "");
   out = out.concat(fence("", diagnosis.said));
  } else {
   out.push("It said nothing a reader could use, or the body had gone by the time it was read.", "");
  }
 } else if (diagnosis && diagnosis.kind == "requires") {
  out.push("### The selector that is gone", "");
  out = out.concat(fence("", diagnosis.selector));
  out.push("### Where the bookmarklet uses it", "");
  if (diagnosis.uses.length) {
   out = out.concat(fence("javascript", quotedLines(diagnosis.uses)));
   if (diagnosis.uses[0].named) {
    out.push("Those lines name parts of the selector rather than the whole of it, so read them as"
     + " where it is built rather than as where it is written.", "");
   }
  } else {
   out.push("No line of the file holds the selector or any part of it, so the entry asks for"
    + " something the bookmarklet does not name. Read the entry's `requires` before the file.", "");
  }
  if (diagnosis.region) {
   out.push("### The region it was expected in", "");
   out.push("`" + diagnosis.region.selector + "` - " + diagnosis.region.why + ".", "");
   if (diagnosis.region.aria) {
    out.push("What a reader of that region hears:", "");
    out = out.concat(fence("yaml", diagnosis.region.aria));
   }
   if (diagnosis.region.html) {
    out.push("What it is made of, trimmed:", "");
    out = out.concat(fence("html", diagnosis.region.html));
   }
   if (!diagnosis.region.aria && !diagnosis.region.html) {
    out.push("The page would not say: it had gone by the time the region was read.", "");
   }
  }
 } else if (diagnosis && diagnosis.kind == "threw") {
  out.push("### What it threw", "");
  out = out.concat(fence("", diagnosis.message));
  out.push("### Where it threw, in the formatted file", "");
  if (diagnosis.frames.length) {
   out = out.concat(fence("javascript", quotedLines(diagnosis.frames)));
   out.push("Innermost frame first.", "");
  } else if (!diagnosis.mapped) {
   out.push("A percent escape in this file decodes on the way into the URL field, so the one line"
    + " the browser ran is not the file's lines and the stack cannot be mapped onto them.", "");
  } else {
   out.push("The stack named no line of this file, so the throw came from the page's own code"
    + " reached through the bookmarklet.", "");
  }
 } else {
  out.push("### What the run said", "");
  out = out.concat(fence("", result.reason || "fail"));
  out.push("Nothing was read off the page for this one: the entry got past what it `requires` and"
   + " the bookmarklet did not throw, so what failed is one of the entry's own expectations or"
   + " steps. The reason above names it.", "");
 }

 var shot = failureShot(result);
 if (shot) {
  out.push("### The page when it failed", "");
  out.push("`" + shot + "`", "");
 }
 result.errors.filter(function (e) { return e.from == "page"; }).slice(0, 3).forEach(function (e, i) {
  if (!i) { out.push("### What the page itself logged", ""); }
  out.push("- " + e.message);
  if (i == 2) { out.push(""); }
 });
 if (out[out.length - 1] !== "") { out.push(""); }
 return out;
}

// Everything that failed, in one file beside the report, written as text so any assistant reads it
// without a tool. It is written for a run of one bookmarklet as readily as for a run of all of
// them, because a run of one is how an agent checks the fix it just made.
function writeFailureReport(results, mode, finished) {
 var failed = results.filter(function (r) { return r.verdict == "fail"; });
 var out = [
  "# test-bm failures",
  "",
  failed.length + " of " + results.length + " "
   + (results.length == 1 ? "entry" : "entries") + " failed in the "
   + (mode ? "--" + mode : "single") + " run that finished " + finished.toISOString() + ".",
  "",
  "Everything needed to act on them is in this file, so nothing here needs the run again. Read"
   + " `AGENTS.md` at the repository root for what to do with it: the short of it is to find what"
   + " replaced what is missing, make the smallest edit to the bookmarklet, and run"
   + " `node test-bm.js <name>` for the verdict. Never loosen an expectation in `test-bm.json` to"
   + " make a test pass.",
  ""
 ];
 failed.forEach(function (result) {
  out = out.concat(failureSection(result, diagnoses[labelOf(result)] || null));
 });
 var file = path.join(runDir(), "failure.md");
 fs.writeFileSync(file, out.join("\n").replace(/\n+$/, "") + "\n");
 return file;
}

function printList(names, config) {
 var width = 0;
 names.forEach(function (n) { if (n.length > width) { width = n.length; } });
 names.forEach(function (name) {
  var entry = config[name];
  var what = "default safe run";
  var extra = defaultUrl;
  if (keptOut(entry)) {
   var kept = keptOutVerdict(entry);
   what = kept.verdict;
   extra = kept.reason;
  } else if (entry && entry.skip) {
   what = "skip";
   extra = entry.skip;
  } else if (entry) {
   what = entry.auth ? "signed in" : entry.drive ? "everyday" : "configured";
   extra = (entry.url || defaultUrl)
    + (entry.auth ? "  auth " + entry.auth : "")
    + (entry.drive ? "  drive " + entry.drive : "")
    + (entry.personal ? "  personal" : "")
    + (entry.scheduled ? "  scheduled" : "")
    + (entry.capture ? "  capture" : "")
    + (entry.browsers ? "  browsers " + entry.browsers.join(", ") : "")
    + (entry.requires && entry.requires.length ? "  requires " + entry.requires.length : "")
    + (entry.steps && entry.steps.length ? "  " + entry.steps.length + " steps" : "");
   if (entry.signedInRun) {
    extra += "  signed-in run " + (entry.signedInRun.auth ? "auth " + entry.signedInRun.auth : "drive " + entry.signedInRun.drive);
   }
  }
  console.log(pad(name, width) + "  " + pad(what, 16) + "  " + extra);
 });
 // An entry kept out of every run is counted under its own word and under none of the ways a run
 // reaches a page.
 var reached = function (n) { return config[n] && !keptOut(config[n]); };
 var configured = names.filter(function (n) { return config[n]; }).length;
 var scheduled = names.filter(function (n) { return reached(n) && config[n].scheduled; }).length;
 // A bookmarklet with a second run on a signed-in page is counted where that run is, as well as where
 // its own entry is.
 var uses = function (n, key) {
  var entry = config[n];
  return reached(n) && !!(entry[key] || (entry.signedInRun && entry.signedInRun[key]));
 };
 var signedIn = names.filter(function (n) { return uses(n, "auth"); }).length;
 var everyday = names.filter(function (n) { return uses(n, "drive"); }).length;
 var deprecated = names.filter(function (n) { return config[n] && config[n].deprecated !== undefined; }).length;
 var byHand = names.filter(function (n) { return config[n] && config[n].byHand !== undefined; }).length;
 console.log("");
 console.log("test-bm: " + names.length + " bookmarklets, " + configured + " configured, "
  + scheduled + " scheduled, " + signedIn + " signed in, " + everyday + " everyday, "
  + deprecated + " deprecated, " + byHand + " by hand");
}

function printDetail(result) {
 result.notes.forEach(function (note) { console.log("  note: " + note); });
 if (result.inputs) {
  console.log("  inputs: " + result.inputs.map(function (i) { return "step " + i.step + " " + i.via; }).join(", "));
 }
 if (result.realRuns !== undefined) { console.log("  real runs: " + result.realRuns); }
 if (result.capture) {
  result.capture.screenshots.forEach(function (s) { console.log("  " + s.what + ": " + s.file); });
  if (result.capture.video) { console.log("  video: " + result.capture.video); }
  result.capture.timeline.forEach(function (t) { console.log("  +" + t.at + "ms  " + t.what); });
 }
 if (result.short) {
  console.log("  short: " + result.short.file + "  " + result.short.seconds + "s at "
   + result.short.fps + " fps" + (result.short.review ? "  waiting to be reviewed" : ""));
  if (result.short.full) {
   console.log("  full: " + result.short.full.file + "  " + result.short.full.seconds + "s, cut to "
    + result.short.keep.map(function (part) { return part[0] + "-" + part[1] + "s"; }).join(", "));
  }
  if (result.short.stills) {
   console.log("  stills cut: "
    + result.short.stills.map(function (part) { return part[0] + "-" + part[1] + "s"; }).join(", "));
  }
  (result.short.moments || []).forEach(function (m) { console.log("  kept +" + m.at + "s  " + m.what); });
 }
 result.dialogs.forEach(function (d) {
  console.log("  dialog: " + d.type + " " + (d.message === null ? withheldText : JSON.stringify(d.message)) + " " + d.answered);
 });
 result.popups.forEach(function (p) { console.log("  popup closed: " + (p.url === null ? withheldText : p.url)); });
 result.console.forEach(function (c) { console.log("  console " + c.type + ": " + c.text); });
 result.errors.forEach(function (e) { console.log("  " + e.from + " error: " + e.message); });
}

// ----------------------------------------------------------------------------------------------- //
// Main
// ----------------------------------------------------------------------------------------------- //

function readOptions(args) {
 var options = { mode: "", name: "", site: "", headed: false, slowMo: 0, capture: false, short: false,
  browser: "" };
 for (var i = 0; i < args.length; i++) {
  var arg = args[i];
  if (arg == "--all" || arg == "--scheduled" || arg == "--list" || arg == "--sign-in") {
   if (options.mode) { configError("--all, --scheduled, --list and --sign-in ask for different runs - pick one"); }
   options.mode = arg.slice(2);
   if (arg == "--sign-in") {
    options.site = String(args[++i] || "");
    if (!siteNamePattern.test(options.site)) {
     configError("--sign-in takes a site name of lower-case letters, digits and hyphens, such as chatgpt");
    }
   }
  } else if (arg == "--headed") {
   options.headed = true;
  } else if (arg == "--capture") {
   options.capture = true;
  } else if (arg == "--short") {
   options.short = true;
  } else if (arg == "--browser") {
   if (options.browser) { configError("--browser takes one engine for the whole run"); }
   options.browser = String(args[++i] || "");
   if (engines.indexOf(options.browser) < 0) { configError("--browser takes " + engines.join(" or ")); }
  } else if (arg == "--slow-mo") {
   var ms = Number(args[++i]);
   if (!isFinite(ms) || ms < 0) { configError("--slow-mo takes a number of milliseconds"); }
   options.slowMo = ms;
  } else if (/^-/.test(arg)) {
   configError("unknown option " + arg);
  } else if (options.name) {
   configError("one bookmarklet at a time - " + options.name + " and " + bookmarkletName(arg));
  } else {
   options.name = bookmarkletName(arg);
  }
 }
 if (options.mode == "sign-in" && options.name) { configError("--sign-in takes a site, not a bookmarklet"); }
 if (options.mode == "sign-in" && options.browser) {
  configError("--sign-in opens the sign-in launcher's own browser, and takes no --browser");
 }
 if (options.short && options.browser && options.browser != defaultEngine) {
  configError("--short records in " + defaultEngine + ", the browser the shorts are made in, and takes no --browser "
   + options.browser);
 }
 if (options.mode && options.name) { configError("--" + options.mode + " takes the whole set, so it takes no name"); }
 if (!options.mode && !options.name) { configError("name a bookmarklet, or use --all, --scheduled, --list or --sign-in"); }
 return options;
}

// Opening a site for signing in is the launcher's whole job; the harness only names the site.
async function signIn(site) {
 var loaded = await loadLauncher();
 if (!loaded.api) { configError(loaded.why); }
 if (typeof loaded.api.signIn != "function") { configError("the sign-in launcher has no signIn function"); }
 try {
  await loaded.api.signIn({ site: site });
 } catch (err) {
  configError("the sign-in launcher could not open " + site + ": " + firstLine(err));
 }
 console.log("test-bm: the sign-in launcher opened " + site);
}

// Which sites the run found signed in. A site seen signed out once stays signed out for the run.
function signInStates(results) {
 var states = {};
 results.forEach(function (r) {
  if (r.auth && typeof r.signedIn == "boolean") { states[r.auth] = states[r.auth] === false ? false : r.signedIn; }
 });
 return states;
}

async function reportSignIns(session, results) {
 var states = signInStates(results);
 if (!Object.keys(states).length || !session.launcher.api) { return; }
 if (typeof session.launcher.api.signInState != "function") { return; }
 try {
  await session.launcher.api.signInState(states);
 } catch (err) {
  console.error("test-bm: the sign-in launcher's signInState failed: " + firstLine(err));
 }
}

async function main() {
 var args = process.argv.slice(2);
 if (!args.length || args[0] == "--help" || args[0] == "-h" || args[0] == "/?") {
  console.log(usage());
  process.exit(args.length ? exitOk : exitConfig);
 }

 var options = readOptions(args);
 if (options.mode == "sign-in") {
  await signIn(options.site);
  process.exit(exitOk);
 }
 var names = allNames();
 var config = readConfig();
 validateConfig(config, names);

 if (options.mode == "list") {
  printList(names, config);
  process.exit(exitOk);
 }

 var queue;
 if (options.mode == "all") {
  queue = names;
 } else if (options.mode == "scheduled") {
  queue = names.filter(function (n) { return config[n] && config[n].scheduled === true; });
 } else {
  if (!fs.existsSync(bookmarkletFile(options.name))) {
   configError("not found: " + shownPath(bookmarkletFile(options.name)));
  }
  queue = [options.name];
 }

 var batch = options.mode == "all" || options.mode == "scheduled";
 var started = new Date();
 runStarted = started;
 var results = [];

 // Each bookmarklet in each engine it runs in: the one --browser names for every entry, or else
 // Chromium and whatever else the entry's own browsers asks for. An entry kept out of every run is
 // one job whatever it names, since no engine runs it. An entry's signedInRun is a job of its own,
 // after the entry's, by name and in --all: nobody is there to sign in when --scheduled runs, and an
 // entry that skips itself keeps its second run out too.
 var jobs = [];
 queue.forEach(function (n) {
  var entry = config[n] || null;
  function add(from, signedInRun) {
   var wanted = keptOut(from) ? [options.browser || defaultEngine]
    : options.browser ? [options.browser] : ((from && from.browsers) || [defaultEngine]);
   wanted.forEach(function (engine) { jobs.push({ name: n, engine: engine, entry: from, signedInRun: signedInRun }); });
  }
  add(entry, false);
  if (entry && entry.signedInRun && options.mode != "scheduled" && !keptOut(entry) && !entry.skip) {
   add(entry.signedInRun, true);
  }
 });

 // In a batch, the entries that reach the same host are spread through the queue instead of running
 // back to back. The three entries naming api.github.com ran one after another until 12.06.2026 and
 // spent one anonymous budget between them, so the last of them was answered 403 three times and
 // failed on the element it had no data to draw - while passing on its own minutes later. Spacing
 // them is the cheaper half of that fix; the refusal the verdict now leads with is the other.
 if (batch) { jobs = spacedJobs(jobs); }

 if (jobs.length) {
  // An everyday entry runs in the maintainer's own browser, and an entry kept out of every run in
  // none, so a queue of nothing else starts no browser.
  var everydayJob = function (j) { return !!(j.entry && j.entry.drive); };
  var runsJob = function (j) { return !keptOut(j.entry); };
  var playwright = jobs.some(function (j) { return runsJob(j) && !everydayJob(j); }) ? requirePlaywright() : null;
  // The launcher and the driver are each loaded only when an entry needs one, and before any
  // browser starts, so one that is set but wrong stops the run at once. Only Chromium's runs of an
  // entry use either.
  var needsLauncher = jobs.some(function (j) {
   return j.engine == defaultEngine && runsJob(j) && j.entry && j.entry.auth && !j.entry.skip;
  });
  var needsDriver = jobs.some(function (j) {
   return j.engine == defaultEngine && runsJob(j) && everydayJob(j) && !j.entry.skip;
  });
  var session = {
   chromium: playwright ? playwright.chromium : null,
   launcher: needsLauncher ? await loadLauncher() : { api: null, why: "" },
   driver: needsDriver ? await loadDriver() : { api: null, why: "" }
  };
  // Whether anything in this queue is going to be captured decides how the browser is started, so it
  // is worked out before the launch rather than per entry.
  var capturing = options.capture || options.short || queue.some(function (n) {
   return config[n] && config[n].capture === true && !config[n].auth && !keptOut(config[n]);
  });
  var browsers = {};
  var width = 0;
  jobs.forEach(function (j) {
   var shown = labelOf({ name: j.name + (j.signedInRun ? signedInSuffix : ""), browser: j.engine });
   if (shown.length > width) { width = shown.length; }
  });
  try {
   // Every engine the run needs is started before any entry runs, so an engine that is not installed
   // stops the run at once rather than after an hour of the other one.
   for (var e = 0; e < engines.length; e++) {
    var engine = engines[e];
    if (!jobs.some(function (j) { return j.engine == engine && runsJob(j) && !everydayJob(j); })) { continue; }
    try {
     browsers[engine] = await launchEngine(playwright, engine, options, capturing);
    } catch (err) {
     for (var launched in browsers) { await browsers[launched].close().catch(function () { }); }
     browsers = {};
     if (err && err.missingEngine) { configError(err.message); }
     throw err;
    }
   }
   for (var i = 0; i < jobs.length; i++) {
    var job = jobs[i];
    var result = await runOne(browsers[job.engine], job.name, job.entry, session, options, job.engine, job.signedInRun);
    results.push(result);
    console.log(summaryLine(result, width));
    if (!batch) { printDetail(result); }
   }
  } finally {
   for (var open in browsers) { await browsers[open].close().catch(function () { }); }
  }
  await reportSignIns(session, results);
 }

 var counts = countOf(results);
 if (batch) {
  var dir = writeReport(results, options.mode, started, new Date(), options.browser);
  console.log(tally(counts));
  console.log("report: " + shownPath(dir));
 }
 // A run of one bookmarklet writes this too: a run of one is how an agent checks the fix it has
 // just made, and it is the run that most needs somewhere to read the answer.
 if (counts.failed) {
  console.log("failures: " + shownPath(writeFailureReport(results, options.mode, new Date())));
 }
 process.exit(counts.failed ? exitFailed : exitOk);
}

main().catch(function (err) {
 console.error("test-bm: " + ((err && err.stack) || err));
 process.exit(exitConfig);
});
