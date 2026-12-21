// *********************************************************************************************** //
// check-commit                                                                                    //
// Answer, in one call, for the two things a commit of a bookmarklet can leave behind.             //
// *********************************************************************************************** //
// Run with node check-commit.js, which hooks/pre-commit does on every commit once npm run hooks has
// pointed core.hooksPath at that folder. Exit 0 when there is nothing to answer for or both answers
// are yes, 1 otherwise. --worktree asks the same two questions of the files on disk rather than of
// what is staged, which is what a run that is not committing wants.
//
// Two things in this repository go out of step with a bookmarklet file the moment it changes, and
// both of them are the copy a reader gets rather than the copy in the tree:
//
//   - install.html, which carries the code a reader drags onto the bookmarks bar. It is generated
//     and committed, because GitHub Pages runs no build here, so nothing rewrites it when a file
//     under JSFormatted/ changes.
//   - the bookmarklet's gist, which gitHubTask uploads from the working copy as it commits, and
//     which it reports as uploaded whether or not the upload worked.
//
// npm test already reads the first: test/install.test.js fails while the committed page is not what
// make-install-page.js writes. What it cannot do is read it in time. The suite runs before the work
// is finished and the page is written at the end of it, so the reading that matters lands on the
// next full run, which is after the commit and after the push. On 12.09.2026 the last commit of a
// run changed media_Audio_SimpleProfanityFilter.js by a line and the page was not written again; the
// drag link offered the older file until the following day, and anyone who dragged it in between
// installed code the repository had already replaced. The suite said so on 12.10.2026, which is
// exactly one day too late to be the check.
//
// So this is the same reading taken where it cannot be too late: at the commit itself. It is not a
// second opinion about the page - it builds the page with the same make-install-page.js the suite
// does - it is that reading moved to the one moment a stale page can still be stopped.
//
// What each answer costs is why they are not the same kind of answer:
//
//   - The page is local and deterministic. It is built here and compared, and a mismatch stops the
//     commit with the command that fixes it.
//   - The gist is neither. ._bookmarklet.js is the maintainer's own helper and is not in a clone,
//     and the check it runs needs __BF__ and the network. So it is asked for its verdict line and
//     believed when it gives one: a gist it reports as DIFF, MISSING or DUPLICATE stops the commit.
//     A check that could not run at all - no helper, no __BF__, no network - is said plainly and
//     stops nothing. A hook that blocked every commit made offline would be taken back off.
//
// The judging is split from the reading on purpose. judgePage and judgeGists are given what was read
// and return a verdict, so test/install.test.js can put a stale page in front of them without an
// index to stage it in, and so the two readings cannot quietly pass by never having been taken.

"use strict";

var fs = require("node:fs");
var path = require("node:path");
var child = require("node:child_process");

var maker = require("./make-install-page.js");

var root = __dirname;
var PAGE = "install.html";
var README = "README.md";
var JS_DIR = "JSFormatted";
// The generator itself is one of the files the page is written from, and the only one of them that
// can change every row at once. A commit that edits its sheet or its markup and does not run it
// leaves the same stale page a changed bookmarklet does, with nothing under JSFormatted/ touched for
// anything else to notice.
var MAKER = "make-install-page.js";
// The verdict line ._bookmarklet.js gists --check prints last. Its presence is what says the check
// ran: without it the call stopped before it compared anything, which is a different answer from a
// gist that differs and is not one to stop a commit over.
var GIST_VERDICT = /^gists:\s*(\d+)\s+OK,\s*(\d+)\s+DIFF,\s*(\d+)\s+MISSING,\s*(\d+)\s+DUPLICATE/m;

// ----------------------------------------------------------------------------------------------- //
// Reading what git holds
// ----------------------------------------------------------------------------------------------- //

function git(args) {
 var ran = child.spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
 return { ok: !ran.error && ran.status === 0, out: ran.stdout == null ? "" : ran.stdout,
  err: ran.stderr == null ? "" : ran.stderr, status: ran.status };
}

// Everything the commit is about to carry: added, copied, modified or renamed. A deletion is left
// out because a bookmarklet taken out of the tree is a page the generator writes shorter, which the
// comparison below reads anyway.
function stagedPaths() {
 var ran = git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"]);
 if (!ran.ok) { return null; }
 return ran.out.split(/\r?\n/).map(function (line) { return line.trim(); })
  .filter(function (line) { return line.length > 0; });
}

// A file as the index holds it, which is what is about to be committed, or null when the index has
// no such file.
function stagedText(file) {
 var ran = git(["show", ":" + file]);
 return ran.ok ? ran.out : null;
}

// Every file whose copy on disk is not the copy in the index, in one call. A staged file that is
// also in here was staged as something other than what is on disk, which matters because the page
// below is built from what is on disk.
function alsoUnstaged() {
 var ran = git(["diff", "--name-only"]);
 if (!ran.ok) { return []; }
 return ran.out.split(/\r?\n/).map(function (line) { return line.trim(); })
  .filter(function (line) { return line.length > 0; });
}

function onDisk(file) {
 var at = path.join(root, file);
 return fs.existsSync(at) ? fs.readFileSync(at, "utf8") : null;
}

function nameOf(file) {
 return path.basename(file).replace(/\.js$/i, "");
}

// ----------------------------------------------------------------------------------------------- //
// The two judgments, each over what was read rather than over the repository
// ----------------------------------------------------------------------------------------------- //

// read: { touched, built, committing, worktree, partly, bookmarklets, problems }
//
//  touched       the staged paths the page is written from, which is what makes the page a question
//  built         what make-install-page.js writes now
//  committing    the page as it is about to be committed - the index's copy, or the file on disk
//                under --worktree - and null when there is none
//  worktree      the page on disk
//  partly        staged inputs whose staged content is not what is on disk
//  bookmarklets  how many rows the built page carries, for the line it prints when all is well
//  problems      what the generator objected to, which is a bookmarklet it could not offer properly
function judgePage(read) {
 var said = [];
 if (!read.touched.length) {
  said.push("page: nothing staged that install.html is written from");
  return { ok: true, said: said };
 }
 // The generator objecting is the same defect one step earlier: a bookmarklet with no README entry
 // gets a row with no title and no description, and one whose join does not parse gets no link at
 // all. test/install.test.js already holds the repository at none of these, so a commit that would
 // introduce one is stopped here rather than found by the suite a day later.
 if ((read.problems || []).length) {
  said.push("page: make-install-page.js objected to " + read.problems.length
   + " bookmarklet(s), so the page it writes cannot offer them properly:");
  read.problems.forEach(function (objection) { said.push("page:   " + objection); });
  return { ok: false, said: said };
 }
 var from = read.touched.length + " staged file(s) it is written from";
 if (read.committing === null) {
  said.push("page: " + PAGE + " is not in the commit at all, and " + from + " changes it. Run "
   + "npm run install-page and stage it: the committed page is what the site serves, and nothing "
   + "else regenerates it.");
  return { ok: false, said: said };
 }
 if (read.worktree !== read.built) {
  said.push("page: " + PAGE + " on disk is not what make-install-page.js writes - " + from + ". Run "
   + "npm run install-page, then stage it.");
  return { ok: false, said: said };
 }
 if (read.committing !== read.built) {
  said.push("page: " + PAGE + " is right on disk and the commit is carrying an older copy of it - "
   + from + ". Stage it: git add " + PAGE + ".");
  return { ok: false, said: said };
 }
 said.push("page: " + PAGE + " is what make-install-page.js writes, "
  + read.bookmarklets + " bookmarklets");
 // Not a verdict. The page was built from the files on disk, so a staged file that is not what is on
 // disk means the page answers for a tree that is not the one being committed. It is said rather
 // than enforced because a partial stage is the maintainer's to make.
 read.partly.forEach(function (file) {
  said.push("page: " + file + " is staged as something other than what is on disk, so the page "
   + "above was built from the working tree rather than from the commit");
 });
 return { ok: true, said: said };
}

// read: { names, ran, counts, output, why }
//
//  names   the staged bookmarklets the gists were asked about
//  ran     whether the check reached a verdict at all
//  counts  { OK, DIFF, MISSING, DUPLICATE } when it did, null when it did not
//  output  what it printed, for the lines that name which gist is wrong
//  why     what stopped it, when it reached no verdict
function judgeGists(read) {
 var said = [];
 if (!read.names.length) {
  said.push("gists: no bookmarklet staged, so no gist to read");
  return { ok: true, said: said };
 }
 if (!read.ran) {
  said.push("gists: not read for " + nameList(read.names) + " - " + read.why
   + ". The gist is still the maintainer's to check with"
   + " node ._bookmarklet.js gists --check <name>.");
  return { ok: true, said: said };
 }
 var wrong = read.counts.DIFF + read.counts.MISSING + read.counts.DUPLICATE;
 if (wrong > 0) {
  said.push("gists: " + read.counts.OK + " OK, " + read.counts.DIFF + " DIFF, "
   + read.counts.MISSING + " MISSING, " + read.counts.DUPLICATE + " DUPLICATE for "
   + read.names.join(", ") + ". gitHubTask prints \"Gist uploaded:\" whether or not the upload "
   + "worked; run node ._bookmarklet.js gists --sync <name> --yes and check again.");
  String(read.output || "").split(/\r?\n/).forEach(function (line) {
   if (/^(DIFF|MISSING|DUPLICATE)\b/.test(line.trim())) { said.push("gists:   " + line.trim()); }
  });
  return { ok: false, said: said };
 }
 said.push(read.names.length > 6
  ? "gists: all " + read.counts.OK + " read are OK"
  : "gists: " + read.counts.OK + " OK for " + read.names.join(", "));
 return { ok: true, said: said };
}

// A commit names a handful of bookmarklets and --worktree names every one of them, so the passing
// line says which when there are few enough to read and how many when there are not. A line that
// has to stop the commit always names them all: there the names are the whole of the answer.
function nameList(names) {
 return names.length > 6 ? names.length + " bookmarklets" : names.join(", ");
}

// ----------------------------------------------------------------------------------------------- //
// Taking the readings
// ----------------------------------------------------------------------------------------------- //

function readPage(paths, worktreeOnly) {
 var built = maker.build();
 var touched = paths.filter(function (file) {
  return file === README || file === PAGE || file === MAKER
   || new RegExp("^" + JS_DIR + "/[^/]+\\.js$", "i").test(file);
 });
 var worktree = onDisk(PAGE);
 var behind = worktreeOnly ? [] : alsoUnstaged();
 var partly = touched.filter(function (file) {
  return file !== PAGE && behind.indexOf(file) >= 0;
 });
 return {
  touched: touched,
  built: built.text,
  committing: worktreeOnly ? worktree : stagedText(PAGE),
  worktree: worktree,
  partly: partly,
  bookmarklets: built.entries.length,
  problems: built.problems
 };
}

function readGists(paths) {
 var names = paths.filter(function (file) {
  return new RegExp("^" + JS_DIR + "/[^/]+\\.js$", "i").test(file);
 }).map(nameOf);
 if (!names.length) { return { names: names, ran: false, counts: null, output: "", why: "" }; }

 var helper = path.join(root, "._bookmarklet.js");
 if (!fs.existsSync(helper)) {
  return { names: names, ran: false, counts: null, output: "",
   why: "._bookmarklet.js is not in this clone" };
 }
 if (!process.env.__BF__) {
  return { names: names, ran: false, counts: null, output: "", why: "__BF__ is not set" };
 }
 var ran = child.spawnSync(process.execPath, [helper, "gists", "--check"].concat(names),
  { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
 var output = (ran.stdout == null ? "" : ran.stdout) + (ran.stderr == null ? "" : ran.stderr);
 if (ran.error) {
  return { names: names, ran: false, counts: null, output: output,
   why: "the helper could not be started: " + ran.error.message };
 }
 var verdict = GIST_VERDICT.exec(output);
 if (!verdict) {
  return { names: names, ran: false, counts: null, output: output,
   why: "the check printed no verdict line, so it stopped before it compared anything" };
 }
 return { names: names, ran: true, output: output, counts: {
  OK: +verdict[1], DIFF: +verdict[2], MISSING: +verdict[3], DUPLICATE: +verdict[4]
 } };
}

// ----------------------------------------------------------------------------------------------- //
// Running it
// ----------------------------------------------------------------------------------------------- //

function main(argv) {
 var worktreeOnly = argv.indexOf("--worktree") >= 0;
 var paths;
 if (worktreeOnly) {
  // Every file the two readings could be about, so --worktree answers the same two questions of
  // the tree as the hook answers of a commit.
  paths = [README, PAGE, MAKER].concat(fs.readdirSync(path.join(root, JS_DIR))
   .filter(function (file) { return /\.js$/i.test(file); })
   .map(function (file) { return JS_DIR + "/" + file; }));
 } else {
  paths = stagedPaths();
  if (paths === null) {
   console.log("check-commit: git could not say what is staged, so nothing was read");
   return 1;
  }
 }

 var page = judgePage(readPage(paths, worktreeOnly));
 var gists = judgeGists(readGists(paths));
 page.said.concat(gists.said).forEach(function (line) { console.log("check-commit: " + line); });
 if (!page.ok || !gists.ok) {
  console.log("check-commit: the commit was stopped. Nothing here is about the code being wrong - "
   + "it is about the copy a reader gets not being the code.");
  return 1;
 }
 return 0;
}

if (require.main === module) { process.exit(main(process.argv.slice(2))); }

module.exports = { judgePage: judgePage, judgeGists: judgeGists, readPage: readPage,
 readGists: readGists, page: PAGE, gistVerdict: GIST_VERDICT };
