/* Leem Lab: print preview for the document pages (proposals and learning curve).
   Lays the article out on US Legal pages with Paged.js (vendored at /leemlab/lab/paged.min.js):
   10 pt Times New Roman, line spacing at least 12 pt, 3 pt after paragraphs, no indent, justified,
   headings 12 pt bold, subheadings 11 pt bold, 0.5 in margins. Figures that would leave a large
   gap at the bottom of a page are first shrunk a little, and if that is not enough the next
   paragraph is moved up ahead of them, so the page fills with text. Plain JavaScript. */
(function () {
  if (window.__lmPrint) return; window.__lmPrint = 1;
  var src = document.querySelector('article.doc .doc-inner');
  if (!src) return;

  var FONT = '"Times New Roman", Tinos, Times, serif';
  function rules(p) {
    return [
      p + '{font-family:' + FONT + ';font-size:10pt;line-height:1.2;color:#000;max-width:none;}',
      p + ' *{font-family:' + FONT + ';color:#000 !important;background:none !important;box-shadow:none !important;text-shadow:none !important;}',
      p + ' p,' + p + ' li{font-size:10pt !important;line-height:1.2 !important;margin:0 0 3pt !important;text-indent:0 !important;text-align:justify !important;hyphens:auto;-webkit-hyphens:auto;orphans:2;widows:2;}',
      p + ' ul,' + p + ' ol{margin:0 0 3pt !important;padding-left:15pt !important;}',
      p + ' li > ul,' + p + ' li > ol{margin:1pt 0 0 !important;}',
      p + ' .titleblock{margin:0 0 8pt !important;padding:0 !important;border:0 !important;}',
      p + ' .kicker{font-size:8pt !important;letter-spacing:.08em;text-transform:uppercase;margin:0 0 3pt !important;text-align:left !important;}',
      p + ' h1{font-size:14pt !important;font-weight:700 !important;line-height:1.15 !important;margin:0 0 4pt !important;letter-spacing:0 !important;}',
      p + ' .subtitle{font-size:10pt !important;font-style:italic;margin:0 0 4pt !important;text-align:left !important;}',
      p + ' .byline{font-size:9pt !important;line-height:1.2 !important;text-align:left !important;margin:0 !important;}',
      p + ' h2{font-size:12pt !important;font-weight:700 !important;line-height:1.2 !important;margin:9pt 0 3pt !important;padding:0 !important;border:0 !important;break-after:avoid;page-break-after:avoid;}',
      p + ' h3{font-size:11pt !important;font-weight:700 !important;line-height:1.2 !important;margin:6pt 0 3pt !important;break-after:avoid;page-break-after:avoid;}',
      p + ' h4,' + p + ' h5{font-size:10pt !important;font-weight:700 !important;margin:4pt 0 2pt !important;break-after:avoid;}',
      p + ' h2 .n,' + p + ' h3 .n{color:#000 !important;margin-right:.35em;}',
      p + ' a{text-decoration:none !important;border:0 !important;}',
      p + ' sub,' + p + ' sup{font-size:70%;line-height:0;}',
      p + ' figure{margin:4pt 0 6pt !important;padding:0 !important;break-inside:avoid;page-break-inside:avoid;text-align:center;}',
      p + ' figure .fig-btn{display:block;width:100%;border:0 !important;border-radius:0 !important;padding:0 !important;margin:0 !important;cursor:default;}',
      p + ' figure img{display:block;width:auto !important;max-width:100% !important;height:auto;max-height:4.2in;margin:0 auto;object-fit:contain;filter:none !important;}',
      p + ' figcaption{font-size:9pt !important;line-height:1.15 !important;text-align:justify !important;margin:3pt 0 0 !important;}',
      p + ' figcaption *{font-size:inherit !important;}',
      p + ' .tbl-wrap{overflow:visible !important;margin:3pt 0 6pt !important;border:0 !important;}',
      p + ' table{width:100% !important;border-collapse:collapse !important;font-size:9pt !important;line-height:1.15 !important;}',
      p + ' th,' + p + ' td{border:.5pt solid #666 !important;padding:2pt 4pt !important;vertical-align:top;text-align:left !important;font-size:9pt !important;}',
      p + ' th{font-weight:700 !important;}',
      p + ' thead{display:table-header-group;}',
      p + ' tr{break-inside:avoid;page-break-inside:avoid;}',
      p + ' .eq{font-style:italic;white-space:nowrap;}',
      p + ' #references ~ ol li,' + p + ' #references ~ ul li{font-size:9pt !important;line-height:1.15 !important;margin:0 0 2pt !important;text-align:left !important;}',
      p + ' .rlinks,' + p + ' .refnote,' + p + ' .chip,' + p + ' .lg-unlock,' + p + ' .lg-lock-note{display:none !important;}',
      p + ' .credit{font-style:italic;}'
    ].join('\n');
  }
  var PAGE = '@page{size:8.5in 14in;margin:0.5in 0.5in 0.55in 0.5in;' +
    '@bottom-center{content:counter(page) " / " counter(pages);font-family:' + FONT + ';font-size:8pt;color:#444;}}';

  /* plain Ctrl+P / browser print without the preview: same typography, same page */
  var base = document.createElement('style');
  base.textContent =
    '@media print{@page{size:8.5in 14in;margin:0.5in;}' +
    'html:not(.pp-open) body{background:#fff !important;}' +
    'html:not(.pp-open) .topbar,html:not(.pp-open) .toc,html:not(.pp-open) .panel,html:not(.pp-open) .lightbox,html:not(.pp-open) [class*="lg-fab"],html:not(.pp-open) .t-fab{display:none !important;}' +
    'html:not(.pp-open) .reader{display:block !important;padding:0 !important;margin:0 !important;max-width:none !important;box-shadow:none !important;backdrop-filter:none !important;}' +
    'html:not(.pp-open) .doc{border:0 !important;box-shadow:none !important;padding:0 !important;background:#fff !important;backdrop-filter:none !important;}' +
    rules('html:not(.pp-open) .doc-inner') + '}' +
    /* the preview screen */
    'html.pp-open body > *:not(#pp-overlay){display:none !important;}' +
    'html.pp-open,html.pp-open body{background:#d9dbe1 !important;overflow-x:auto;}' +
    'html.pp-open body::before,html.pp-open body::after{display:none !important;}' +
    '#pp-overlay{min-height:100vh;}' +
    '@media (max-width:560px){.tb-actions .pp-btn{display:none !important;}}' +
    '#pp-bar{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;padding:10px 14px;background:rgba(250,250,252,.96);border-bottom:1px solid #c9ccd4;font:500 13px/1.3 Inter,system-ui,sans-serif;color:#1d2433;}' +
    '#pp-bar .pp-info{color:#5b6475;}' +
    '#pp-bar button{font:600 13px Inter,system-ui,sans-serif;padding:7px 14px;border-radius:8px;border:1px solid #b9bfcc;background:#fff;color:#1d2433;cursor:pointer;}' +
    '#pp-bar button.pp-go{background:#1f4fa3;border-color:#1f4fa3;color:#fff;}' +
    '#pp-bar button:disabled{opacity:.5;cursor:wait;}' +
    '#pp-pages{padding:16px 0 40px;zoom:var(--ppz,1);}' +
    '#pp-pages .pagedjs_page{background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.22);margin:0 auto 18px !important;}' +
    '#pp-msg{text-align:center;padding:60px 20px;font:500 14px Inter,system-ui,sans-serif;color:#3d4556;}' +
    '@media print{#pp-bar,#pp-msg{display:none !important;}html.pp-open,html.pp-open body{background:#fff !important;overflow:visible !important;height:auto !important;min-height:0 !important;margin:0 !important;padding:0 !important;}#pp-overlay{min-height:0 !important;}' +
    '#pp-pages{padding:0 !important;zoom:1 !important;}#pp-pages .pagedjs_page{box-shadow:none !important;margin:0 !important;}}';
  document.head.appendChild(base);

  /* the button: take over the existing Print button, or add one */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>';
  var btn = document.querySelector('.tb-actions button[onclick*="print"]');
  if (btn) btn.removeAttribute('onclick');
  else {
    var bar = document.querySelector('.tb-actions');
    if (!bar) return;
    btn = document.createElement('button'); btn.className = 'btn'; btn.type = 'button';
    bar.insertBefore(btn, document.getElementById('aa') || null);
  }
  btn.classList.add('pp-btn');
  btn.innerHTML = ICON + '<span class="lbl">Print preview</span>';
  btn.title = 'Print preview: US Legal, 10 pt Times New Roman';
  btn.addEventListener('click', open);

  function load(u) {
    return new Promise(function (ok, bad) {
      if (window.Paged || window.PagedModule) return ok();
      var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
    });
  }
  function imgReady(img) {
    return new Promise(function (ok) {
      if (img.complete && img.naturalWidth) return ok();
      img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true });
      setTimeout(ok, 8000);
    });
  }
  function clearPaged() {
    document.querySelectorAll('style[data-pagedjs-inserted-styles]').forEach(function (s) { s.remove(); });
  }


  /* Paged.js reads every stylesheet's rules; a cross-origin sheet (Google Fonts) blocks that unless
     it was fetched with CORS, so such links are reloaded with crossorigin="anonymous" */
  function corsSheets() {
    var jobs = [];
    [].slice.call(document.styleSheets).forEach(function (sh) {
      try { void sh.cssRules; } catch (e) {
        var old = sh.ownerNode; if (!old || old.tagName !== 'LINK') return;
        jobs.push(new Promise(function (ok) {
          var n = old.cloneNode(); n.crossOrigin = 'anonymous';
          n.onload = function () { old.remove(); ok(); };
          n.onerror = function () { n.remove(); old.remove(); ok(); };
          old.parentNode.insertBefore(n, old.nextSibling);
          setTimeout(function () { if (old.parentNode) { n.remove(); old.remove(); } ok(); }, 6000);
        }));
      }
    });
    return Promise.all(jobs);
  }

  var overlay = null, scrollY0 = 0;
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null; clearPaged();
    document.documentElement.classList.remove('pp-open');
    window.scrollTo(0, scrollY0);
  }
  function fitZoom() {
    var pages = document.getElementById('pp-pages'); if (!pages) return;
    var w = 8.5 * 96 + 32;
    pages.style.setProperty('--ppz', Math.min(1, window.innerWidth / w).toFixed(3));
  }
  window.addEventListener('resize', fitZoom);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay) close(); });

  async function open() {
    if (overlay) return;
    scrollY0 = window.scrollY;
    overlay = document.createElement('div'); overlay.id = 'pp-overlay';
    overlay.innerHTML = '<div id="pp-bar"><button type="button" class="pp-go" disabled>Print</button>' +
      '<button type="button" class="pp-close">Close preview</button>' +
      '<span class="pp-info">US Legal 8.5 &times; 14 in &middot; 10 pt Times New Roman &middot; <span class="pp-n">laying out pages&hellip;</span></span></div>' +
      '<div id="pp-msg">Laying out pages&hellip;</div><div id="pp-pages"></div>';
    document.body.appendChild(overlay);
    document.documentElement.classList.add('pp-open');
    window.scrollTo(0, 0);
    document.getElementById('pp-pages').style.setProperty('--ppz', '1');
    var go = overlay.querySelector('.pp-go');
    overlay.querySelector('.pp-close').addEventListener('click', close);
    go.addEventListener('click', function () { window.print(); });
    try {
      await Promise.all([load('/leemlab/lab/paged.min.js'), corsSheets()]);
      var blocks = prepare();
      await Promise.all(blocks.reduce(function (a, b) { return a.concat([].slice.call(b.querySelectorAll('img')).map(imgReady)); }, []));
      var n = await layout(blocks);
      if (!overlay) return;
      overlay.querySelector('#pp-msg').remove();
      overlay.querySelector('.pp-n').textContent = n + (n === 1 ? ' page' : ' pages');
      go.disabled = false; fitZoom();
    } catch (err) {
      if (overlay) overlay.querySelector('#pp-msg').textContent = 'The preview could not be built (' + (err && err.message || err) + '). Close it and use the browser print instead.';
    }
  }

  /* a clean copy of the article, one entry per top-level block */
  function prepare() {
    var c = src.cloneNode(true);
    c.querySelectorAll('script, .lightbox, .pop, button:not(.fig-btn)').forEach(function (e) { e.remove(); });
    c.querySelectorAll('img').forEach(function (i) { i.removeAttribute('loading'); i.removeAttribute('srcset'); i.style.maxHeight = ''; });
    c.querySelectorAll('[id]').forEach(function (e) { e.setAttribute('data-pp-id', e.id); });
    return [].slice.call(c.children).map(function (e, i) { e.setAttribute('data-pp', i); return e; });
  }

  function isFloat(e) { return e && (e.tagName === 'FIGURE' || (e.classList && e.classList.contains('tbl-wrap'))); }
  function isText(e) { return e && /^(P|UL|OL|BLOCKQUOTE|DL)$/.test(e.tagName); }

  async function render(order) {
    var pages = document.getElementById('pp-pages');
    pages.innerHTML = ''; clearPaged();
    var wrap = document.createElement('div'); wrap.className = 'pp-doc';
    order.forEach(function (e) { wrap.appendChild(e.cloneNode(true)); });
    var frag = document.createDocumentFragment(); frag.appendChild(wrap);
    var css = {}; css[location.origin + '/leemlab/lab/print-preview.css'] = PAGE + '\n' + rules('.pp-doc');
    var flow = await new (window.Paged || window.PagedModule).Previewer().preview(frag, [css], pages);
    return pages.querySelectorAll('.pagedjs_page');
  }

  /* find a page that ends early because the next block is a figure or table that did not fit */
  function gapFix(pages, order, tried) {
    for (var i = 1; i < pages.length; i++) {
      var area = pages[i - 1].querySelector('.pagedjs_page_content');
      var prevTop = [].slice.call(area.querySelectorAll('[data-pp]')).filter(function (e) { return !e.parentElement.closest('[data-pp]'); });
      var nextTop = [].slice.call(pages[i].querySelectorAll('.pagedjs_page_content [data-pp]')).filter(function (e) { return !e.parentElement.closest('[data-pp]'); });
      if (!prevTop.length || !nextTop.length) continue;
      var first = nextTop[0];
      if (!isFloat(first) || first.hasAttribute('data-split-from')) continue;
      var H = area.getBoundingClientRect().height;
      var gap = area.getBoundingClientRect().bottom - prevTop[prevTop.length - 1].getBoundingClientRect().bottom;
      if (gap < 0.15 * H) continue;
      var k = +first.getAttribute('data-pp'), idx = order.findIndex(function (e) { return +e.getAttribute('data-pp') === k; });
      if (idx < 0 || tried[k] > 3) continue;
      tried[k] = (tried[k] || 0) + 1;
      var fh = first.getBoundingClientRect().height, img = order[idx].querySelector('img');
      // a figure up to 35% taller than the gap: shrink its image to fit on the page above
      if (img && first.tagName === 'FIGURE' && fh > 0 && fh <= gap * 1.35 && !order[idx].hasAttribute('data-pp-shrunk')) {
        var rimg = first.querySelector('img'), ih = rimg ? rimg.getBoundingClientRect().height : 0;
        var target = ih - (fh - gap) - 8;
        if (ih > 0 && target > ih * 0.6) {
          img.style.maxHeight = (target / 96).toFixed(2) + 'in';
          order[idx].setAttribute('data-pp-shrunk', '1');
          return true;
        }
      }
      // otherwise let the following paragraph come first, keeping the figure in its section
      if (isText(order[idx + 1])) {
        var t = order[idx]; order[idx] = order[idx + 1]; order[idx + 1] = t;
        return true;
      }
    }
    return false;
  }

  async function layout(blocks) {
    var order = blocks.slice(), tried = {}, pages;
    for (var pass = 0; pass < 8; pass++) {
      pages = await render(order);
      if (!overlay) return 0;
      if (!gapFix(pages, order, tried)) break;
    }
    return pages.length;
  }
})();
