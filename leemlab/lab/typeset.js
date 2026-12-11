/* Leem Lab reading settings: font, size, line spacing, paragraph spacing,
   alignment and glass shade. Works like Word's Font and Paragraph dialogs.
   Defaults: Tahoma, 10 pt, line spacing exactly 12 pt, 0 pt before, 6 pt after,
   no space between paragraphs of the same style, justified.
   Settings are kept in this browser (localStorage) and shared by every lab page. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "leemlab-type-v1";
  var D = { font: "Tahoma", size: 10, ls: "exactly", lsv: 12, before: 0, after: 6, same: true, align: "justify", glass: "light" };
  var S = Object.assign({}, D);
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved) S = Object.assign(S, saved); } catch (e) {}

  var THEMES = [["light", "Color glass", "Frosted glass over moving color", "sw-aurora"],
                ["dark", "Color glass, dark", "Smoked glass over deep color", "sw-dark"],
                ["amoled", "AMOLED black glass", "Black glass on true black", "sw-amoled"],
                ["white", "White glass", "Clear glass on soft white", "sw-white"]];
  var LS = {
    single:   { label: "Single", unit: "", def: null },
    onehalf:  { label: "1.5 lines", unit: "", def: null },
    double:   { label: "Double", unit: "", def: null },
    atleast:  { label: "At least", unit: "pt", def: 12 },
    exactly:  { label: "Exactly", unit: "pt", def: 12 },
    multiple: { label: "Multiple", unit: "x", def: 1.15 }
  };
  function lineHeight() {
    switch (S.ls) {
      case "single": return "1.2";
      case "onehalf": return "1.8";
      case "double": return "2.4";
      case "atleast": return "max(" + S.lsv + "pt, 1.2em)";
      case "exactly": return S.lsv + "pt";
      case "multiple": return String(+(S.lsv * 1.2).toFixed(3));
    }
    return "1.2";
  }
  function q(name) { return /^[\w-]+$/.test(name) && !/^\d/.test(name) ? name : '"' + name.replace(/["\\]/g, "") + '"'; }
  function apply() {
    root.style.setProperty("--t-font", q(S.font) + ", Tahoma, Verdana, sans-serif");
    root.style.setProperty("--t-size", S.size + "pt");
    root.style.setProperty("--t-lh", lineHeight());
    root.style.setProperty("--t-before", S.before + "pt");
    root.style.setProperty("--t-after", S.after + "pt");
    root.style.setProperty("--t-align", S.align);
    root.setAttribute("data-t-same", S.same ? "1" : "0");
    if (THEMES.some(function (t) { return t[0] === S.glass; }) && S.glass !== "light") root.setAttribute("data-glass", S.glass); else root.removeAttribute("data-glass");
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  apply();

  /* ---------- which fonts this computer has ---------- */
  var CANDIDATES = ("Tahoma,Arial,Arial Black,Arial Narrow,Bahnschrift,Calibri,Calibri Light,Cambria,Cambria Math,Candara,Cascadia Code,Cascadia Mono,Century Gothic," +
    "Comic Sans MS,Consolas,Constantia,Corbel,Courier New,Ebrima,Franklin Gothic Medium,Gabriola,Gadugi,Garamond,Georgia,Impact,Ink Free,Javanese Text," +
    "Leelawadee UI,Lucida Console,Lucida Sans Unicode,Lucida Bright,Lucida Sans,Malgun Gothic,Microsoft Himalaya,Microsoft JhengHei,Microsoft New Tai Lue," +
    "Microsoft PhagsPa,Microsoft Sans Serif,Microsoft Tai Le,Microsoft YaHei,Microsoft Yi Baiti,MingLiU-ExtB,Mongolian Baiti,MS Gothic,MS Mincho,MS PGothic," +
    "MS UI Gothic,MV Boli,Myanmar Text,Nirmala UI,Palatino Linotype,Segoe Print,Segoe Script,Segoe UI,Segoe UI Light,Segoe UI Semibold,Segoe UI Variable," +
    "Segoe UI Historic,Segoe UI Emoji,Segoe UI Symbol,SimSun,Sitka Text,Sitka Small,Sylfaen,Symbol,Times New Roman,Trebuchet MS,Verdana,Webdings,Wingdings," +
    "Yu Gothic,Aptos,Aptos Display,Aptos Narrow,Aptos Serif,Grandview,Seaford,Skeena,Tenorite,Bookman Old Style,Book Antiqua,Century,Century Schoolbook," +
    "Baskerville Old Face,Bodoni MT,Bell MT,Bernard MT Condensed,Berlin Sans FB,Britannic Bold,Brush Script MT,Californian FB,Castellar,Centaur,Colonna MT," +
    "Copperplate Gothic Bold,Elephant,Engravers MT,Felix Titling,Footlight MT Light,Forte,Freestyle Script,French Script MT,Gigi,Gill Sans MT,Gloucester MT Extra Condensed," +
    "Goudy Old Style,Haettenschweiler,Harrington,High Tower Text,Imprint MT Shadow,Informal Roman,Jokerman,Juice ITC,Kristen ITC,Kunstler Script,Lucida Calligraphy," +
    "Lucida Fax,Lucida Handwriting,Magneto,Maiandra GD,Matura MT Script Capitals,Mistral,Modern No. 20,Monotype Corsiva,Niagara Solid,OCR A Extended,Old English Text MT," +
    "Onyx,Palace Script MT,Papyrus,Perpetua,Playbill,Poor Richard,Pristina,Rage Italic,Ravie,Rockwell,Script MT Bold,Showcard Gothic,Snap ITC,Stencil,Tempus Sans ITC," +
    "Tw Cen MT,Viner Hand ITC,Vivaldi,Vladimir Script,Wide Latin,Agency FB,Algerian,Blackadder ITC,Bradley Hand ITC,Chiller,Curlz MT,Edwardian Script ITC," +
    "Helvetica,Helvetica Neue,Avenir,Avenir Next,Futura,Gill Sans,Optima,Didot,Hoefler Text,American Typewriter,Baskerville,Big Caslon,Charter,Cochin," +
    "Copperplate,Geneva,Lucida Grande,Menlo,Monaco,Palatino,SF Pro Text,SF Pro Display,SF Mono,New York,Iowan Old Style,Athelas,Seravek,Superclarendon," +
    "Marker Felt,Noteworthy,Chalkboard,Chalkboard SE,Skia,Trattatello,Rockwell,Kohinoor Bangla,Bangla Sangam MN,Bangla MN,Vrinda,Shonar Bangla," +
    "Noto Sans,Noto Serif,Noto Sans Bengali,Noto Serif Bengali,Noto Sans Mono,DejaVu Sans,DejaVu Serif,DejaVu Sans Mono,Liberation Sans,Liberation Serif," +
    "Liberation Mono,Ubuntu,Ubuntu Mono,Cantarell,Open Sans,Roboto,Roboto Slab,Roboto Mono,Lato,Source Sans Pro,Source Serif Pro,Source Code Pro,Fira Sans," +
    "Fira Code,Inter,Montserrat,Merriweather,PT Sans,PT Serif,Droid Sans,Droid Serif,Nirmala Text,Kalpurush,SolaimanLipi,Siyam Rupali,Tinos,Arimo,Cousine," +
    "Carlito,Caladea,Gelasio,EB Garamond,Crimson Text,Libre Baskerville,IBM Plex Sans,IBM Plex Serif,IBM Plex Mono,JetBrains Mono,STIX Two Text,Charis SIL").split(",");
  function detect(list) {
    var c = document.createElement("canvas").getContext("2d"), txt = "mmmmmmmmmlliWWw 0123 আমার MoS2", base = ["monospace", "serif", "sans-serif"], w0 = {};
    base.forEach(function (b) { c.font = "72px " + b; w0[b] = c.measureText(txt).width; });
    var seen = {};
    return list.filter(function (f) {
      f = f.trim(); if (!f || seen[f]) return false; seen[f] = 1;
      return base.some(function (b) { c.font = '72px "' + f + '", ' + b; return c.measureText(txt).width !== w0[b]; });
    });
  }
  var fonts = null;
  function fontList() { if (!fonts) fonts = detect(CANDIDATES).sort(function (a, b) { return a.localeCompare(b); }); return fonts; }

  /* ---------- panel ---------- */
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "lg-fab"; fab.title = "Reading settings"; fab.setAttribute("aria-label", "Reading settings");
  fab.setAttribute("aria-expanded", "false"); fab.textContent = "Aa";
  var panel = document.createElement("div");
  panel.className = "lg-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Reading settings");
  var ALIGN = [["left", "Left", "M4 6h16M4 10h10M4 14h16M4 18h10"], ["center", "Center", "M4 6h16M7 10h10M4 14h16M7 18h10"],
               ["right", "Right", "M4 6h16M10 10h10M4 14h16M10 18h10"], ["justify", "Justify", "M4 6h16M4 10h16M4 14h16M4 18h16"]];
  panel.innerHTML =
    '<h3>Reading settings</h3>' +
    '<fieldset><legend>Font</legend>' +
      '<div class="lg-row"><span>Font</span><select id="lg-font"></select></div>' +
      '<p class="lg-note" id="lg-fnote"></p>' +
      '<div class="lg-row"><span>Size (pt)</span><input id="lg-size" type="number" min="6" max="36" step="0.5"></div>' +
    '</fieldset>' +
    '<fieldset><legend>Paragraph</legend>' +
      '<div class="lg-row"><span>Alignment</span><span class="lg-seg" id="lg-align">' + ALIGN.map(function (a) {
        return '<button type="button" data-v="' + a[0] + '" title="' + a[1] + '" aria-label="' + a[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="' + a[2] + '"/></svg></button>';
      }).join("") + '</span></div>' +
      '<div class="lg-row"><span>Spacing before (pt)</span><input id="lg-before" type="number" min="0" max="72" step="1"></div>' +
      '<div class="lg-row"><span>Spacing after (pt)</span><input id="lg-after" type="number" min="0" max="72" step="1"></div>' +
      '<label class="lg-check"><input id="lg-same" type="checkbox"> <span>Don\'t add space between paragraphs of the same style</span></label>' +
      '<div class="lg-row"><span>Line spacing</span><select id="lg-ls">' + Object.keys(LS).map(function (k) { return '<option value="' + k + '">' + LS[k].label + '</option>'; }).join("") + '</select></div>' +
      '<div class="lg-row" id="lg-atrow"><span>At</span><span><input id="lg-lsv" type="number" min="0.5" max="72" step="0.5"> <span id="lg-unit"></span></span></div>' +
    '</fieldset>' +
    '<div class="lg-foot"><button type="button" id="lg-reset">Reset to defaults</button><button type="button" id="lg-close">Close</button></div>';
  document.body.appendChild(panel); document.body.appendChild(fab);
  var $ = function (id) { return panel.querySelector("#" + id); };

  function fillFonts(list, note) {
    var sel = $("lg-font"); sel.innerHTML = "";
    var all = list.slice(); if (all.indexOf(S.font) < 0) all.unshift(S.font);
    all.forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = f; o.style.fontFamily = q(f); sel.appendChild(o); });
    sel.value = S.font;
    $("lg-fnote").innerHTML = note;
  }
  function moreLink() {
    return "queryLocalFonts" in window ? ' <button type="button" class="lg-link" id="lg-all">Show every font on this computer</button>' : "";
  }
  function sync() {
    $("lg-size").value = S.size; $("lg-before").value = S.before; $("lg-after").value = S.after; $("lg-same").checked = !!S.same;
    $("lg-ls").value = S.ls; var u = LS[S.ls].unit;
    $("lg-atrow").style.display = u ? "" : "none"; $("lg-lsv").value = S.lsv; $("lg-unit").textContent = u === "x" ? "times" : u;
    $("lg-lsv").step = u === "x" ? "0.05" : "0.5";
    panel.querySelectorAll("#lg-align button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.align)); });
  }
  function open() {
    closeTheme();
    if (!$("lg-font").options.length) {
      var l = fontList();
      fillFonts(l, l.length + " fonts found on this computer." + moreLink());
      bindAll();
    }
    sync(); panel.hidden = false; fab.setAttribute("aria-expanded", "true");
  }
  function close() { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); }
  function bindAll() {
    var b = $("lg-all"); if (!b) return;
    b.addEventListener("click", function () {
      window.queryLocalFonts().then(function (list) {
        var fams = []; list.forEach(function (f) { if (fams.indexOf(f.family) < 0) fams.push(f.family); });
        fams.sort(function (a, c) { return a.localeCompare(c); });
        fonts = fams; fillFonts(fams, fams.length + " font families on this computer.");
      }).catch(function () { $("lg-fnote").textContent = "The browser did not allow the full font list; showing the fonts it could detect."; });
    });
  }
  fab.addEventListener("click", function (e) { e.stopPropagation(); panel.hidden ? open() : close(); });
  document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== fab) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  function num(id, k, lo, hi) {
    $(id).addEventListener("input", function () { var v = parseFloat(this.value); if (!isNaN(v)) { S[k] = Math.min(hi, Math.max(lo, v)); apply(); } });
  }
  num("lg-size", "size", 6, 36); num("lg-before", "before", 0, 72); num("lg-after", "after", 0, 72); num("lg-lsv", "lsv", 0.5, 72);
  $("lg-font").addEventListener("change", function () { S.font = this.value; apply(); });
  $("lg-same").addEventListener("change", function () { S.same = this.checked; apply(); });
  $("lg-ls").addEventListener("change", function () { S.ls = this.value; if (LS[S.ls].def !== null && (LS[S.ls].unit === "x") !== (S.lsv < 5)) S.lsv = LS[S.ls].def; apply(); sync(); });
  panel.querySelectorAll("#lg-align button").forEach(function (b) { b.addEventListener("click", function () { S.align = b.getAttribute("data-v"); apply(); sync(); }); });
  $("lg-reset").addEventListener("click", function () { var g = S.glass; S = Object.assign({}, D, { glass: g }); apply(); sync(); $("lg-font").value = S.font; });
  $("lg-close").addEventListener("click", close);
  /* ---------- theme button ---------- */
  var tfab = document.createElement("button");
  tfab.type = "button"; tfab.className = "lg-fab lg-theme"; tfab.title = "Glass theme"; tfab.setAttribute("aria-label", "Glass theme"); tfab.setAttribute("aria-expanded", "false");
  tfab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.4-9-7.4z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/></svg>';
  var tpanel = document.createElement("div");
  tpanel.className = "lg-panel"; tpanel.hidden = true; tpanel.setAttribute("role", "dialog"); tpanel.setAttribute("aria-label", "Glass theme");
  tpanel.innerHTML = '<h3>Glass theme</h3><div class="lg-themes">' + THEMES.map(function (t) {
    return '<button type="button" data-v="' + t[0] + '"><span class="sw ' + t[3] + '"></span><b>' + t[1] + '</b><small>' + t[2] + '</small></button>';
  }).join("") + '</div><div class="lg-foot"><span class="lg-note">Kept for every lab page in this browser.</span><button type="button" id="lg-tclose">Close</button></div>';
  document.body.appendChild(tpanel); document.body.appendChild(tfab);
  function tsync() { tpanel.querySelectorAll(".lg-themes button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.glass)); }); }
  function openTheme() { close(); tsync(); tpanel.hidden = false; tfab.setAttribute("aria-expanded", "true"); }
  function closeTheme() { tpanel.hidden = true; tfab.setAttribute("aria-expanded", "false"); }
  tfab.addEventListener("click", function (e) { e.stopPropagation(); tpanel.hidden ? openTheme() : closeTheme(); });
  tpanel.querySelectorAll(".lg-themes button").forEach(function (b) { b.addEventListener("click", function () { S.glass = b.getAttribute("data-v"); apply(); tsync(); }); });
  tpanel.querySelector("#lg-tclose").addEventListener("click", closeTheme);
  document.addEventListener("click", function (e) { if (!tpanel.hidden && !tpanel.contains(e.target) && !tfab.contains(e.target)) closeTheme(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeTheme(); });
})();
