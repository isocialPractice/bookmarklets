javascript:(function(){
 /* Declare global variables. */
 var hostURIShowQrCode, panelURIShowQrCode, canvasURIShowQrCode, sizeLineURIShowQrCode,
     lineURIShowQrCode, statusURIShowQrCode; /* added elements */

 /* Define global variables. */
 var hostIDURIShowQrCode = "uriShowQrCode--__-unlikely_-_name-__--uriShowQrCode";
 var stateKeyURIShowQrCode = "uriShowQrCodeState--__-unlikely_-_name-__--uriShowQrCodeState";
 var fontURIShowQrCode = "12px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
 /* How wide the drawn code may be, and the four module quiet zone a reader of the code needs
    around it. A phone camera finds the three corner squares by the light border around them, so
    the quiet zone is part of the code rather than padding.                                    */
 var widthURIShowQrCode = 240;
 var quietURIShowQrCode = 4;
 /* The widest the drawn code may be, which is the panel's own content cap, and the fewest whole
    pixels a module may be drawn at. A canvas is a fixed box inside a fixed panel, so a canvas wider
    than the cap adds nothing to the page's scroll width and is simply cut: the right quiet zone
    goes first, which is the side a camera reads the code's size off. Two pixels a module is the
    least a camera reads off a screen, and 330px holds a span of 165 at that scale, which is the
    code of version 35 with its quiet zone. An address needing a larger version than that gets the
    sentence an address no version holds gets, rather than a code with its edge cut off. Widening
    the cap is the other answer and costs the narrow width: 330px is already most of a 400px window,
    and the panel is seated there beside the page's own column.                                   */
 var capURIShowQrCode = 330;
 var leastURIShowQrCode = 2;
 /* How much of the address is written under the code, which is there to say what the code holds
    rather than to be read instead of it.                                                      */
 var mostURIShowQrCode = 120;

 /* Error correction level M, which is the level the tables below are for. The code is read off a
    screen rather than off a printed label, so the middle level is enough and leaves the most room
    for a long address.                                                                         */
 var eccURIShowQrCode = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26,
  26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
 var blocksURIShowQrCode = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16,
  17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

 /* The readout's exit, so a second run closes the one the first run drew. */
 var stateURIShowQrCode = window[stateKeyURIShowQrCode] || (window[stateKeyURIShowQrCode] = { exit: null });

 /************************************* SUPPORT FUNCTIONS *************************************/
 /** Called in main function. *****************************************************************/

 /* Style through CSSOM, which strict content security policies still allow. */
 const styleURIShowQrCode = (el, css) => {
  Object.keys(css).forEach(function(k) { el.style.setProperty(k, css[k], "important"); });
  return el;
 };
 const makeURIShowQrCode = (tag, css, text) => {
  let el = document.createElement(tag);
  styleURIShowQrCode(el, css);
  if (text) { el.textContent = text; }
  return el;
 };
 /* One line of the readout. The panel aligns its own last line - the buttons - to the right edge it
    is seated against, so every line of words asks the left alignment back.                        */
 const rowURIShowQrCode = (css, text) => {
  css["text-align"] = "left";
  return makeURIShowQrCode("div", css, text);
 };

 /*********************** The code itself, worked out here on the page ************************/
 /* Nothing is sent anywhere to draw it. A service that returned the picture would be handed the
    address of every page the bookmarklet is used on, which is the one thing a reader who wants a
    page on their phone has not asked for.                                                     */

 /* How many modules of the grid a version holds before the three fixed corner squares, the two
    timing lines and the alignment squares are taken out of it. The figure the spec tabulates is
    this expression, and the last few bits of it are the remainder bits a version carries.     */
 const rawModulesURIShowQrCode = (ver) => {
  let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
   let aligns = Math.floor(ver / 7) + 2;
   result -= (25 * aligns - 10) * aligns - 55;
   if (ver >= 7) { result -= 36; }
  }
  return result;
 };
 const totalWordsURIShowQrCode = (ver) => { return Math.floor(rawModulesURIShowQrCode(ver) / 8); };
 const dataWordsURIShowQrCode = (ver) => {
  return totalWordsURIShowQrCode(ver) - eccURIShowQrCode[ver - 1] * blocksURIShowQrCode[ver - 1];
 };

 /* Multiply in the field the error correction is worked in, which is the bytes 0 to 255 under a
    carry free multiplication taken modulo the polynomial the spec names.                      */
 const mulURIShowQrCode = (x, y) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
   z = (z << 1) ^ ((z >>> 7) * 0x11D);
   z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xFF;
 };

 /* The divisor polynomial for a block of this many check bytes. */
 const divisorURIShowQrCode = (degree) => {
  let result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
   for (let j = 0; j < degree; j++) {
    result[j] = mulURIShowQrCode(result[j], root);
    if (j + 1 < degree) { result[j] ^= result[j + 1]; }
   }
   root = mulURIShowQrCode(root, 0x02);
  }
  return result;
 };

 /* The check bytes for one block: the remainder of its data divided by the polynomial above. */
 const remainderURIShowQrCode = (data, div) => {
  let result = new Array(div.length).fill(0);
  data.forEach(function(b) {
   let factor = b ^ result.shift();
   result.push(0);
   for (let i = 0; i < div.length; i++) { result[i] ^= mulURIShowQrCode(div[i], factor); }
  });
  return result;
 };

 /* The address as the bytes the code carries. Byte mode holds whatever UTF-8 holds, so an address
    with a letter outside ASCII in it is encoded rather than refused.                            */
 const bytesOfURIShowQrCode = (text) => {
  if (window.TextEncoder) { return Array.prototype.slice.call(new TextEncoder().encode(text)); }
  let out = [], raw = unescape(encodeURIComponent(text));
  for (let i = 0; i < raw.length; i++) { out.push(raw.charCodeAt(i) & 0xFF); }
  return out;
 };

 /* The smallest version this many bytes fit in, and 0 for an address too long for any of them. */
 const versionForURIShowQrCode = (len) => {
  for (let v = 1; v <= 40; v++) {
   let countBits = v < 10 ? 8 : 16;
   if (4 + countBits + len * 8 <= dataWordsURIShowQrCode(v) * 8) { return v; }
  }
  return 0;
 };

 /* The data bytes of the code: the mode, how many bytes follow, the bytes, and then the padding
    the spec names, which is the two bytes 236 and 17 in turn until the version is full.        */
 const wordsOfURIShowQrCode = (bytes, ver) => {
  let bits = [];
  let push = function(value, len) { for (let i = len - 1; i >= 0; i--) { bits.push((value >>> i) & 1); } };
  push(4, 4);
  push(bytes.length, ver < 10 ? 8 : 16);
  bytes.forEach(function(b) { push(b, 8); });
  let cap = dataWordsURIShowQrCode(ver) * 8;
  push(0, Math.min(4, cap - bits.length));
  push(0, (8 - bits.length % 8) % 8);
  let words = [];
  for (let i = 0; i < bits.length; i += 8) {
   let w = 0;
   for (let j = 0; j < 8; j++) { w = (w << 1) | bits[i + j]; }
   words.push(w);
  }
  for (let pad = 0xEC; words.length < dataWordsURIShowQrCode(ver); pad ^= 0xEC ^ 0x11) { words.push(pad); }
  return words;
 };

 /* The data split into its blocks, each given its own check bytes, and the blocks then read across
    rather than down. A scratch on the picture then falls across every block a little instead of
    taking one of them out whole.                                                               */
 const interleaveURIShowQrCode = (data, ver) => {
  let blocks = blocksURIShowQrCode[ver - 1], eccLen = eccURIShowQrCode[ver - 1];
  let raw = totalWordsURIShowQrCode(ver);
  let shorts = blocks - raw % blocks, shortLen = Math.floor(raw / blocks);
  let div = divisorURIShowQrCode(eccLen);
  let parts = [], k = 0;
  for (let i = 0; i < blocks; i++) {
   let dat = data.slice(k, k + shortLen - eccLen + (i < shorts ? 0 : 1));
   k += dat.length;
   let block = dat.slice();
   /* The short blocks carry a place holder here, so every block is read across at the same
      length, and the place holder itself is left out of the reading below.                 */
   if (i < shorts) { block.push(0); }
   parts.push(block.concat(remainderURIShowQrCode(dat, div)));
  }
  let out = [];
  for (let i = 0; i < parts[0].length; i++) {
   for (let j = 0; j < parts.length; j++) {
    if (i != shortLen - eccLen || j >= shorts) { out.push(parts[j][i]); }
   }
  }
  return out;
 };

 /* Where the alignment squares sit in this version, which the spec tabulates and this works out,
    version 32 being the one row of the table the spacing rule does not give.                  */
 const alignmentsURIShowQrCode = (ver) => {
  if (ver == 1) { return []; }
  let aligns = Math.floor(ver / 7) + 2, size = ver * 4 + 17;
  let step = ver == 32 ? 26 : Math.ceil((ver * 4 + 4) / (aligns * 2 - 2)) * 2;
  let result = [6];
  for (let pos = size - 7; result.length < aligns; pos -= step) { result.splice(1, 0, pos); }
  return result;
 };

 /* One of the eight patterns the data is flipped by, so a code does not come out as a block of
    one colour that a reader cannot find the edges of.                                        */
 const maskAtURIShowQrCode = (m, x, y) => {
  if (m == 0) { return (x + y) % 2 == 0; }
  if (m == 1) { return y % 2 == 0; }
  if (m == 2) { return x % 3 == 0; }
  if (m == 3) { return (x + y) % 3 == 0; }
  if (m == 4) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0; }
  if (m == 5) { return x * y % 2 + x * y % 3 == 0; }
  if (m == 6) { return (x * y % 2 + x * y % 3) % 2 == 0; }
  return ((x + y) % 2 + x * y % 3) % 2 == 0;
 };

 /* The whole grid for an address, or null when no version holds it. */
 const codeOfURIShowQrCode = (text) => {
  let bytes = bytesOfURIShowQrCode(text);
  let ver = versionForURIShowQrCode(bytes.length);
  if (!ver) { return null; }
  let size = ver * 4 + 17;
  let grid = [], fixed = [];
  for (let y = 0; y < size; y++) {
   grid.push(new Array(size).fill(false));
   fixed.push(new Array(size).fill(false));
  }
  let setFn = function(x, y, dark) {
   if (x < 0 || y < 0 || x >= size || y >= size) { return; }
   grid[y][x] = dark;
   fixed[y][x] = true;
  };
  /* The two timing lines first and the three corner squares over them: a corner square's own ring
     holds the cells of row six and column six that fall inside it.                             */
  for (let i = 0; i < size; i++) {
   setFn(6, i, i % 2 == 0);
   setFn(i, 6, i % 2 == 0);
  }
  let corner = function(cx, cy) {
   for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
     let d = Math.max(Math.abs(dx), Math.abs(dy));
     setFn(cx + dx, cy + dy, d != 2 && d != 4);
    }
   }
  };
  corner(3, 3);
  corner(size - 4, 3);
  corner(3, size - 4);
  let spots = alignmentsURIShowQrCode(ver);
  for (let i = 0; i < spots.length; i++) {
   for (let j = 0; j < spots.length; j++) {
    let atCorner = (i == 0 && j == 0) || (i == 0 && j == spots.length - 1) || (i == spots.length - 1 && j == 0);
    if (atCorner) { continue; }
    for (let dy = -2; dy <= 2; dy++) {
     for (let dx = -2; dx <= 2; dx++) {
      setFn(spots[i] + dx, spots[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1);
     }
    }
   }
  }
  /* The fifteen bits that say which level and which mask, written twice so a reader that cannot
     see one copy reads the other. Level M is the two zero bits this takes for granted.        */
  let writeFormat = function(mask) {
   let data = mask, rem = data;
   for (let i = 0; i < 10; i++) { rem = (rem << 1) ^ ((rem >>> 9) * 0x537); }
   let bits = ((data << 10) | rem) ^ 0x5412;
   let bit = function(i) { return ((bits >>> i) & 1) != 0; };
   for (let i = 0; i <= 5; i++) { setFn(8, i, bit(i)); }
   setFn(8, 7, bit(6));
   setFn(8, 8, bit(7));
   setFn(7, 8, bit(8));
   for (let i = 9; i < 15; i++) { setFn(14 - i, 8, bit(i)); }
   for (let i = 0; i < 8; i++) { setFn(size - 1 - i, 8, bit(i)); }
   for (let i = 8; i < 15; i++) { setFn(8, size - 15 + i, bit(i)); }
   setFn(8, size - 8, true);
  };
  writeFormat(0);
  /* From version seven a code also says its own version, twice, beside two of the corners. */
  if (ver >= 7) {
   let rem = ver;
   for (let i = 0; i < 12; i++) { rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); }
   let bits = (ver << 12) | rem;
   for (let i = 0; i < 18; i++) {
    let dark = ((bits >>> i) & 1) != 0;
    let a = size - 11 + i % 3, b = Math.floor(i / 3);
    setFn(a, b, dark);
    setFn(b, a, dark);
   }
  }
  /* The bytes themselves, up the right hand pair of columns and down the next, skipping the
     column of the vertical timing line and every cell the patterns above already hold.      */
  let all = interleaveURIShowQrCode(wordsOfURIShowQrCode(bytes, ver), ver);
  let at = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
   if (right == 6) { right = 5; }
   for (let vert = 0; vert < size; vert++) {
    for (let j = 0; j < 2; j++) {
     let x = right - j;
     let upward = ((right + 1) & 2) == 0;
     let y = upward ? size - 1 - vert : vert;
     if (!fixed[y][x] && at < all.length * 8) {
      grid[y][x] = ((all[at >>> 3] >>> (7 - (at & 7))) & 1) != 0;
      at++;
     }
    }
   }
  }
  /* Each mask in turn, scored by the four rules the spec gives, and the best of the eight kept. */
  let flip = function(m) {
   for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
     if (!fixed[y][x] && maskAtURIShowQrCode(m, x, y)) { grid[y][x] = !grid[y][x]; }
    }
   }
  };
  let runsOf = function(read) {
   let p = 0, run = 0, last = null;
   for (let i = 0; i < size; i++) {
    if (read(i) === last) {
     run++;
     if (run == 5) { p += 3; } else if (run > 5) { p++; }
    } else {
     last = read(i);
     run = 1;
    }
   }
   return p;
  };
  let cornerish = [true, false, true, true, true, false, true];
  let looksLikeCorner = function(read) {
   let hits = 0;
   for (let s = 0; s + 7 <= size; s++) {
    let ok = true;
    for (let k = 0; k < 7; k++) { if (read(s + k) !== cornerish[k]) { ok = false; break; } }
    if (!ok) { continue; }
    let before = true, after = true;
    for (let k = 1; k <= 4; k++) { if (s - k < 0 || read(s - k)) { before = false; break; } }
    for (let k = 0; k < 4; k++) { if (s + 7 + k >= size || read(s + 7 + k)) { after = false; break; } }
    if (before || after) { hits++; }
   }
   return hits;
  };
  let penalty = function() {
   let p = 0;
   for (let y = 0; y < size; y++) {
    p += runsOf(function(x) { return grid[y][x]; });
    p += 40 * looksLikeCorner(function(x) { return grid[y][x]; });
   }
   for (let x = 0; x < size; x++) {
    p += runsOf(function(y) { return grid[y][x]; });
    p += 40 * looksLikeCorner(function(y) { return grid[y][x]; });
   }
   for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
     let a = grid[y][x];
     if (a === grid[y][x + 1] && a === grid[y + 1][x] && a === grid[y + 1][x + 1]) { p += 3; }
    }
   }
   let dark = 0;
   for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { if (grid[y][x]) { dark++; } }
   }
   let total = size * size;
   p += 10 * (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1);
   return p;
  };
  let best = 0, bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
   flip(m);
   writeFormat(m);
   let score = penalty();
   if (score < bestScore) { bestScore = score; best = m; }
   flip(m);
  }
  flip(best);
  writeFormat(best);
  return { grid: grid, size: size, version: ver, bytes: bytes.length };
 };

 /************************************ THE READOUT ********************************************/

 /* Draw the grid, black on white, with the quiet zone around it. The canvas is sized in whole
    modules, so every module is the same number of pixels and none of them is drawn half on a
    pixel, which is what a camera needs. How many pixels a module gets is worked out first, because
    whether the code can be drawn at all is the same question: 0 is a code the cap cannot hold.  */
 const scaleForURIShowQrCode = (size) => {
  let span = size + quietURIShowQrCode * 2;
  let scale = Math.max(leastURIShowQrCode, Math.floor(widthURIShowQrCode / span));
  return span * scale > capURIShowQrCode ? 0 : scale;
 };

 /* Take the code off the canvas, so a sentence saying there is none is not read against the code of
    the address before this one: a reader pointing a phone at that one is sent to a page they left. */
 const clearURIShowQrCode = () => {
  if (!canvasURIShowQrCode) { return; }
  canvasURIShowQrCode.width = 0;
  canvasURIShowQrCode.height = 0;
  styleURIShowQrCode(canvasURIShowQrCode, { width: "0", height: "0", display: "block" });
 };

 const drawURIShowQrCode = (code, scale) => {
  let span = code.size + quietURIShowQrCode * 2;
  canvasURIShowQrCode.width = span * scale;
  canvasURIShowQrCode.height = span * scale;
  styleURIShowQrCode(canvasURIShowQrCode, { width: span * scale + "px", height: span * scale + "px", display: "block" });
  let ctx = canvasURIShowQrCode.getContext("2d");
  if (!ctx) { return false; }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, span * scale, span * scale);
  ctx.fillStyle = "#000000";
  for (let y = 0; y < code.size; y++) {
   for (let x = 0; x < code.size; x++) {
    if (code.grid[y][x]) {
     ctx.fillRect((x + quietURIShowQrCode) * scale, (y + quietURIShowQrCode) * scale, scale, scale);
    }
   }
  }
  return true;
 };

 /* What the code holds and what it is. */
 const reportURIShowQrCode = (url, code, message) => {
  if (lineURIShowQrCode) {
   lineURIShowQrCode.textContent = url.length > mostURIShowQrCode
    ? url.slice(0, mostURIShowQrCode - 1) + "\u2026" : url;
  }
  if (sizeLineURIShowQrCode) {
   sizeLineURIShowQrCode.textContent = code
    ? "Version " + code.version + ", " + code.size + " \u00d7 " + code.size + " modules, "
      + code.bytes + " byte(s)" : "";
  }
  if (message != null && statusURIShowQrCode) { statusURIShowQrCode.textContent = message; }
 };

 /* Escape closes the readout, and nothing else is read: the page keeps every other key. */
 const onKeyURIShowQrCode = (e) => {
  if (e.key != "Escape") { return; }
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  stateURIShowQrCode.exit();
  e.preventDefault();
  e.stopImmediatePropagation();
 };

 /* One readout button. Each asks pointer events back for itself, because the panel's own box takes
    none: the readout is something to read, so every point of it but a button hands the click to the
    page behind it. They are the readout's last line and so the band a reader's click meets along
    its bottom, which is why the panel aligns that line to the right edge it is seated against - two
    buttons starting at the panel's left edge, under the drawn code, took the click a reader aimed at
    a link beneath them at 880px.                                                                  */
 const makeButtonURIShowQrCode = (label, run) => {
  let b = makeURIShowQrCode("button", {
   font: fontURIShowQrCode, color: "#f6f8fa", background: "#30363d", border: "1px solid #484f58",
   "border-radius": "6px", padding: "2px 8px", margin: "6px 6px 0 0", cursor: "pointer",
   "pointer-events": "auto"
  }, label);
  b.type = "button";
  b.addEventListener("click", function(e) {
   e.preventDefault();
   e.stopPropagation();
   run();
  });
  return b;
 };

 /* The readout, in a shadow root so the page's own rules never reach it. */
 const buildURIShowQrCode = () => {
  hostURIShowQrCode = makeURIShowQrCode("div", {
   all: "initial", display: "block", position: "fixed", top: "0", left: "0", width: "0", height: "0",
   "z-index": "2147483647", transform: "none", filter: "none"
  });
  hostURIShowQrCode.id = hostIDURIShowQrCode;
  let root = hostURIShowQrCode.attachShadow({ mode: "open" });
  panelURIShowQrCode = makeURIShowQrCode("div", {
   position: "fixed", right: "12px", bottom: "12px", "max-width": capURIShowQrCode + "px", font: fontURIShowQrCode,
   color: "#f6f8fa", background: "#161b22", border: "1px solid #30363d", "border-radius": "8px",
   padding: "8px 10px", "box-shadow": "0 4px 16px rgba(0,0,0,.4)", "pointer-events": "none",
   cursor: "default", "user-select": "none", "text-align": "right"
  });
  panelURIShowQrCode.appendChild(rowURIShowQrCode({ "font-weight": "600", "margin-bottom": "4px" }, "URI - Show QR Code"));
  canvasURIShowQrCode = makeURIShowQrCode("canvas", {
   display: "block", background: "#ffffff", "border-radius": "4px", margin: "0 0 6px 0"
  });
  sizeLineURIShowQrCode = rowURIShowQrCode({ "font-weight": "600" }, "");
  lineURIShowQrCode = rowURIShowQrCode({
   "font-family": "ui-monospace,SFMono-Regular,Consolas,monospace", "font-size": "11px",
   "word-break": "break-all", "margin-bottom": "2px"
  }, "");
  statusURIShowQrCode = rowURIShowQrCode({ opacity: ".8", "min-height": "17px" }, "");
  panelURIShowQrCode.appendChild(canvasURIShowQrCode);
  panelURIShowQrCode.appendChild(sizeLineURIShowQrCode);
  panelURIShowQrCode.appendChild(lineURIShowQrCode);
  panelURIShowQrCode.appendChild(statusURIShowQrCode);
  panelURIShowQrCode.appendChild(makeButtonURIShowQrCode("Draw again", function() { showNowURIShowQrCode(); }));
  panelURIShowQrCode.appendChild(makeButtonURIShowQrCode("Done", function() { stateURIShowQrCode.exit(); }));
  root.appendChild(panelURIShowQrCode);
 };

 /* Work the code out for the address the page holds now and draw it. The address is read here
    rather than when the readout was drawn, so a page that moved while the readout was open is
    coded as it stands now.                                                                   */
 const showNowURIShowQrCode = () => {
  let url = String(location.href);
  let code = codeOfURIShowQrCode(url);
  let scale = code ? scaleForURIShowQrCode(code.size) : 0;
  if (!scale) {
   clearURIShowQrCode();
   reportURIShowQrCode(url, null, "This address is too long for a QR code");
   return;
  }
  reportURIShowQrCode(url, code, drawURIShowQrCode(code, scale)
   ? "Point a phone camera at it to open this page"
   : "This page refused the canvas, so nothing could be drawn");
 };

 /* Turn off: the readout goes and the page is left exactly as it was found. */
 const exitURIShowQrCode = () => {
  window.removeEventListener("keydown", onKeyURIShowQrCode, true);
  if (hostURIShowQrCode && hostURIShowQrCode.parentNode) { hostURIShowQrCode.parentNode.removeChild(hostURIShowQrCode); }
  hostURIShowQrCode = null;
  panelURIShowQrCode = null;
  canvasURIShowQrCode = null;
  sizeLineURIShowQrCode = null;
  lineURIShowQrCode = null;
  statusURIShowQrCode = null;
  stateURIShowQrCode.exit = null;
  console.log("Bookmarklet stopped:");
 };

 /*********************************************************************************************
                                          MAIN FUNCTION
 *********************************************************************************************/
 function URIShowQrCode() {
  /* running already: the second click closes the readout the first one drew */
  if (stateURIShowQrCode.exit) {
   stateURIShowQrCode.exit();
   return;
  }
  if (!document.body) {
   console.log("Bookmarklet did not run:");
   return;
  }
  buildURIShowQrCode();
  document.documentElement.appendChild(hostURIShowQrCode);
  window.addEventListener("keydown", onKeyURIShowQrCode, true);
  stateURIShowQrCode.exit = exitURIShowQrCode;
  showNowURIShowQrCode();
  console.log("Bookmarklet running:");
 }
 URIShowQrCode();
})();
