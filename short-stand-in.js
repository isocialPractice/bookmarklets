// What a recording cannot film, drawn on the page for a short: the clipboard a bookmarklet wrote,
// pasted into a note, and the native dialog a bookmarklet opened.
//
// A recording is of the page alone. A native dialog is the browser's own window, and what is on the
// clipboard is nowhere until it is pasted, so a bookmarklet whose whole result is one of those films
// as a page nothing happens to. test-bm.js's "show" step draws the result instead, from the value
// itself: the text it reads off the clipboard, or the dialog's own type and message. Nothing drawn
// here is written by hand, so a short can only show what the bookmarklet really did.
//
//   readMarkdown(text)   The blocks a Markdown text holds, as plain data: headings, paragraphs,
//                        lists, tables, quotes, code and rules, with their inline parts.
//   drawStandIn(asked)   Runs in the page, through page.evaluate, and resolves once what it drew
//                        has finished moving. It is handed text and data and never markup: every
//                        word goes in as textContent, so nothing off a clipboard can run.
//
// The reader covers what a converter writes, GitHub's tables and strikethrough included, and is not
// a full CommonMark parser: a construct it does not know is shown as the text it is.

// ----------------------------------------------------------------------------------------------- //
// Reading Markdown
// ----------------------------------------------------------------------------------------------- //

var fence = /^ {0,3}(`{3,}|~{3,})\s*([^`]*)$/;
var heading = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/;
var rule = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
var item = /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+)(.*)$/;
var tableRule = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;

function readMarkdown(text) {
 return readBlocks(String(text).replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"));
}

function startsBlock(line) {
 return fence.test(line) || heading.test(line) || rule.test(line) || item.test(line) || /^ {0,3}>/.test(line);
}

function isTable(lines, i) {
 return lines[i].indexOf("|") >= 0 && i + 1 < lines.length && lines[i + 1].indexOf("|") >= 0
  && tableRule.test(lines[i + 1]);
}

function readBlocks(lines) {
 var blocks = [];
 var i = 0;
 while (i < lines.length) {
  var line = lines[i];
  if (!line.trim()) { i++; continue; }
  var found = fence.exec(line);
  if (found) {
   var closing = new RegExp("^ {0,3}" + (found[1][0] == "`" ? "`" : "~") + "{" + found[1].length + ",}\\s*$");
   var code = [];
   i++;
   while (i < lines.length && !closing.test(lines[i])) { code.push(lines[i++]); }
   i++;
   blocks.push({ type: "code", text: code.join("\n") });
   continue;
  }
  found = heading.exec(line);
  if (found) {
   blocks.push({ type: "heading", level: found[1].length, inline: readInline(found[2]) });
   i++;
   continue;
  }
  if (rule.test(line)) { blocks.push({ type: "rule" }); i++; continue; }
  if (/^ {0,3}>/.test(line)) {
   var quoted = [];
   while (i < lines.length && /^ {0,3}>/.test(lines[i])) { quoted.push(lines[i++].replace(/^ {0,3}> ?/, "")); }
   blocks.push({ type: "quote", blocks: readBlocks(quoted) });
   continue;
  }
  if (item.test(line)) {
   var list = readList(lines, i);
   blocks.push(list.block);
   i = list.next;
   continue;
  }
  if (isTable(lines, i)) {
   var table = { type: "table", head: readRow(lines[i]), rows: [] };
   i += 2;
   while (i < lines.length && lines[i].trim() && lines[i].indexOf("|") >= 0) { table.rows.push(readRow(lines[i++])); }
   blocks.push(table);
   continue;
  }
  var words = [line.replace(/^ +/, "")];
  i++;
  while (i < lines.length && lines[i].trim() && !startsBlock(lines[i]) && !isTable(lines, i)) {
   words.push(lines[i++].replace(/^ +/, ""));
  }
  blocks.push({ type: "paragraph", inline: readInline(words.join("\n")) });
 }
 return blocks;
}

// One list, whose items hold every line set in as far as their own text, blank lines included.
function readList(lines, i) {
 var first = item.exec(lines[i]);
 var ordered = /\d/.test(first[2]);
 var block = { type: "list", ordered: ordered, start: ordered ? parseInt(first[2], 10) : 1, items: [] };
 while (i < lines.length) {
  var found = rule.test(lines[i]) ? null : item.exec(lines[i]);
  if (!found || /\d/.test(found[2]) != ordered) { break; }
  var inset = found[1].length + found[2].length + found[3].length;
  var held = [found[4]];
  i++;
  while (i < lines.length) {
   if (!lines[i].trim()) {
    var after = i;
    while (after < lines.length && !lines[after].trim()) { after++; }
    if (after >= lines.length || !(insetOf(lines[after]) >= inset || item.test(lines[after]))) { break; }
    held.push("");
    i++;
    continue;
   }
   if (insetOf(lines[i]) < inset && startsBlock(lines[i])) { break; }
   if (insetOf(lines[i]) < inset && !held[held.length - 1].trim()) { break; }
   held.push(lines[i].slice(Math.min(insetOf(lines[i]), inset)));
   i++;
  }
  block.items.push(readBlocks(held));
 }
 return { block: block, next: i };
}

function insetOf(line) { return /^ */.exec(line)[0].length; }

function readRow(line) {
 var cells = [];
 var cell = "";
 var text = line.trim().replace(/^\|/, "");
 for (var i = 0; i < text.length; i++) {
  if (text[i] == "\\" && text[i + 1] == "|") { cell += "|"; i++; continue; }
  if (text[i] == "|") { cells.push(cell); cell = ""; continue; }
  cell += text[i];
 }
 if (cell.trim()) { cells.push(cell); }
 return cells.map(function (c) { return readInline(c.trim()); });
}

// The inline parts of a line of text, each matched where it starts.
var inlineParts = [
 { at: /^\\([!-/:-@[-`{-~])/, make: function (m) { return { type: "text", text: m[1] }; } },
 { at: /^(`+)([\s\S]*?[^`])\1(?!`)/, make: function (m) { return { type: "code", text: m[2].replace(/^ (.+) $/, "$1") }; } },
 { at: /^!\[([^\]]*)\]\([^()\s]*(?:\([^()]*\)[^()\s]*)*(?:\s+"[^"]*")?\)/, make: function (m) { return { type: "image", text: m[1] }; } },
 { at: /^\[((?:\\.|!\[[^\]]*\]\([^)]*\)|[^\]\\])*)\]\([^()\s]*(?:\([^()]*\)[^()\s]*)*(?:\s+"[^"]*")?\)/,
   make: function (m) { return { type: "link", inline: readInline(m[1]) }; } },
 { at: /^(\*\*|__)(?=\S)([\s\S]*?\S)\1/, make: function (m) { return { type: "strong", inline: readInline(m[2]) }; } },
 { at: /^(~~?)(?=\S)([\s\S]*?\S)\1/, make: function (m) { return { type: "struck", inline: readInline(m[2]) }; } },
 { at: /^([*_])(?=\S)([\s\S]*?\S)\1(?![A-Za-z0-9])/, make: function (m) { return { type: "em", inline: readInline(m[2]) }; } },
 { at: /^(?: {2,}|\\)\n/, make: function () { return { type: "break" }; } },
 { at: /^ ?\n/, make: function () { return { type: "text", text: " " }; } }
];

function readInline(text) {
 var parts = [];
 var plain = function (words) {
  var last = parts[parts.length - 1];
  if (last && last.type == "text") { last.text += words; } else { parts.push({ type: "text", text: words }); }
 };
 for (var i = 0; i < text.length;) {
  var rest = text.slice(i);
  var took = 0;
  for (var p = 0; p < inlineParts.length && !took; p++) {
   // An underscore inside a word, as in a file name, is the word's own.
   if (rest[0] == "_" && i > 0 && /[A-Za-z0-9]/.test(text[i - 1])) { break; }
   var found = inlineParts[p].at.exec(rest);
   if (!found) { continue; }
   var part = inlineParts[p].make(found);
   if (part.type == "text") { plain(part.text); } else { parts.push(part); }
   took = found[0].length;
  }
  if (!took) { plain(rest[0]); took = 1; }
  i += took;
 }
 return parts;
}

// ----------------------------------------------------------------------------------------------- //
// Drawing on the page
// ----------------------------------------------------------------------------------------------- //

// asked is { id, what: "nothing" }, { id, what: "dialog", type, message } or { id, what: "clipboard",
// title, text, blocks }, where blocks is null for text that is pasted and never rendered. This is
// handed to page.evaluate as it is, so it uses nothing outside itself.
//
// No beat holds still longer than a second and a half, which is the most a short keeps of a still.
function drawStandIn(asked) {
 var beat = 1400;
 var old = document.getElementById(asked.id);
 if (old) { old.remove(); }
 if (asked.what == "nothing") { return Promise.resolve(); }

 function make(tag, css, text) {
  var el = document.createElement(tag);
  Object.keys(css || {}).forEach(function (k) { el.style.setProperty(k, css[k], "important"); });
  if (text !== undefined) { el.textContent = text; }
  return el;
 }
 function rest(ms) { return new Promise(function (go) { setTimeout(go, ms); }); }

 var sans = "-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 var mono = "Consolas,Menlo,monospace";
 var host = make("div", { all: "initial", display: "block", position: "fixed", top: "0", left: "0",
  // A note lies one layer under a readout, so the bookmarklet's own report stays readable over it.
  width: "0", height: "0", "z-index": asked.what == "dialog" ? "2147483647" : "2147483646" });
 host.id = asked.id;
 var root = host.attachShadow({ mode: "open" });
 document.documentElement.appendChild(host);

 if (asked.what == "dialog") {
  var box = make("div", { position: "fixed", top: "16px", left: "50%", transform: "translateX(-50%)",
   width: "min(420px, calc(100vw - 48px))", "box-sizing": "border-box", padding: "18px 20px 16px",
   background: "#fff", color: "#1f2328", "border-radius": "12px", border: "1px solid #d0d7de",
   "box-shadow": "0 12px 40px rgba(0,0,0,.35)", font: "15px/1.5 " + sans });
  box.appendChild(make("div", { "font-weight": "600", "margin-bottom": "8px" }, "This page says"));
  box.appendChild(make("div", { "white-space": "pre-wrap", "overflow-wrap": "anywhere",
   "max-height": "50vh", overflow: "hidden" }, asked.message));
  var row = make("div", { display: "flex", "justify-content": "flex-end", gap: "8px", "margin-top": "16px" });
  var press = null;
  (asked.type == "alert" ? ["OK"] : ["OK", "Cancel"]).forEach(function (label) {
   var button = make("div", { padding: "5px 20px", "border-radius": "16px", border: "1px solid #0b57d0",
    background: label == "OK" ? "#0b57d0" : "#fff", color: label == "OK" ? "#fff" : "#0b57d0" }, label);
   if (label == (asked.accepted || asked.type == "alert" ? "OK" : "Cancel")) { press = button; }
   row.appendChild(button);
  });
  box.appendChild(row);
  root.appendChild(box);
  return rest(beat).then(function () {
   press.style.setProperty("box-shadow", "0 0 0 4px rgba(11,87,208,.35)", "important");
   return rest(300);
  }).then(function () {
   host.remove();
   return rest(300);
  });
 }

 root.appendChild(make("div", { position: "fixed", top: "0", right: "0", bottom: "0", left: "0",
  background: "rgba(31,35,40,.55)" }));
 // The note leaves the foot of the window clear, which is where these bookmarklets seat a readout.
 var note = make("div", { position: "fixed", top: "20px", left: "24px", right: "24px", bottom: "104px",
  display: "flex", "flex-direction": "column", overflow: "hidden", background: "#fff", color: "#1f2328",
  border: "1px solid #afb8c1", "border-radius": "10px", "box-shadow": "0 12px 40px rgba(0,0,0,.35)",
  font: "17px/1.5 " + sans });
 var bar = make("div", { display: "flex", "align-items": "center", gap: "6px", flex: "none",
  padding: "8px 12px", background: "#eaeef2", "border-bottom": "1px solid #d0d7de", "font-size": "14px" });
 bar.appendChild(make("div", { "font-weight": "600", "margin-right": "auto" }, asked.title));
 function tab(label) {
  var el = make("div", { padding: "2px 12px", "border-radius": "12px", color: "#57606a" }, label);
  bar.appendChild(el);
  return el;
 }
 function light(el, on) {
  el.style.setProperty("background", on ? "#0969da" : "transparent", "important");
  el.style.setProperty("color", on ? "#fff" : "#57606a", "important");
 }
 var pasted = tab("Pasted");
 var rendered = asked.blocks ? tab("Rendered") : null;
 light(pasted, true);
 var sheet = make("div", { flex: "1", "min-height": "0", overflow: "hidden", padding: "12px 18px" });
 note.appendChild(bar);
 note.appendChild(sheet);
 root.appendChild(note);

 function inline(into, parts) {
  parts.forEach(function (part) {
   if (part.type == "text") { into.appendChild(document.createTextNode(part.text)); return; }
   if (part.type == "break") { into.appendChild(make("br")); return; }
   var el = part.type == "strong" ? make("strong", { "font-weight": "700" })
    : part.type == "em" ? make("em", { "font-style": "italic" })
    : part.type == "struck" ? make("s")
    : part.type == "link" ? make("span", { color: "#0969da", "text-decoration": "underline" })
    : part.type == "code" ? make("code", { font: "15px/1.5 " + mono, background: "#eff1f3", padding: "1px 4px", "border-radius": "4px" }, part.text)
    // A picture is named and never fetched, so drawing one reaches no host.
    : make("span", { border: "1px dashed #afb8c1", "border-radius": "4px", padding: "0 6px", color: "#57606a" }, part.text || "image");
   if (part.inline) { inline(el, part.inline); }
   into.appendChild(el);
  });
  return into;
 }
 function drawBlock(block) {
  var gap = { margin: "0 0 8px" };
  if (block.type == "heading") {
   var size = [29, 22, 19, 17, 17, 17][block.level - 1] + "px";
   return inline(make("div", { font: "600 " + size + "/1.3 " + sans, margin: "0 0 8px",
    "padding-bottom": block.level < 3 ? "4px" : "0",
    "border-bottom": block.level < 3 ? "1px solid #d8dee4" : "0" }), block.inline);
  }
  if (block.type == "paragraph") { return inline(make("div", gap), block.inline); }
  if (block.type == "rule") { return make("div", { margin: "12px 0", "border-top": "2px solid #d8dee4" }); }
  if (block.type == "code") {
   return make("pre", { margin: "0 0 8px", padding: "8px 12px", background: "#eff1f3", "border-radius": "6px",
    font: "15px/1.5 " + mono, "white-space": "pre-wrap", "overflow-wrap": "anywhere" }, block.text);
  }
  if (block.type == "quote") {
   var quote = make("div", { margin: "0 0 8px", padding: "2px 0 0 14px", "border-left": "4px solid #d0d7de", color: "#57606a" });
   block.blocks.forEach(function (b) { quote.appendChild(drawBlock(b)); });
   return quote;
  }
  if (block.type == "list") {
   var list = make(block.ordered ? "ol" : "ul", { margin: "0 0 8px", padding: "0 0 0 26px" });
   if (block.ordered) { list.start = block.start; }
   block.items.forEach(function (held) {
    var li = make("li");
    held.forEach(function (b) {
     var el = drawBlock(b);
     if (b.type == "paragraph" || b.type == "list") { el.style.setProperty("margin", "0", "important"); }
     li.appendChild(el);
    });
    list.appendChild(li);
   });
   return list;
  }
  var table = make("table", { "border-collapse": "collapse", margin: "0 0 10px", font: "17px/1.5 " + sans });
  [block.head].concat(block.rows).forEach(function (cells, i) {
   var tr = make("tr");
   cells.forEach(function (cell) {
    tr.appendChild(inline(make(i ? "td" : "th", { border: "1px solid #d0d7de", padding: "3px 14px",
     "text-align": "left", "font-weight": i ? "400" : "600", background: i ? "#fff" : "#f6f8fa" }), cell));
   });
   table.appendChild(tr);
  });
  return table;
 }

 // The pieces one after another, the newest kept in view, the lot inside most milliseconds.
 function reveal(pieces, each, most) {
  var wait = Math.min(each, most / Math.max(1, pieces.length));
  return pieces.reduce(function (before, piece) {
   return before.then(function () {
    sheet.appendChild(piece);
    sheet.scrollTop = sheet.scrollHeight;
    return rest(wait);
   });
  }, Promise.resolve());
 }

 var lines = asked.text.replace(/\r\n?/g, "\n").split("\n").map(function (line) {
  return make("div", { font: "15px/1.5 " + mono, "min-height": "1.5em", "white-space": "pre-wrap",
   "overflow-wrap": "anywhere" }, line);
 });
 return reveal(lines, 60, 1600).then(function () { return rest(beat); }).then(function () {
  if (!asked.blocks) { return undefined; }
  sheet.textContent = "";
  light(pasted, false);
  light(rendered, true);
  return reveal(asked.blocks.map(drawBlock), 300, 5000).then(function () { return rest(beat); });
 });
}

module.exports = { readMarkdown: readMarkdown, drawStandIn: drawStandIn };
