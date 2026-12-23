/* Leem Lab: graphite top bar with the section menu. Each menu item shows its description on hover or
   focus; on narrow screens the menu folds into a button that opens the full list. Loaded on every
   page of the section (by typeset.js, and directly by the hub). Plain JavaScript. */
(function () {
  if (window.__lmNav) return; window.__lmNav = 1;
  var ITEMS = [
    ["/leemlab/proposals/", "Proposals", "Documents", "Research ideas written up with the gap, the method and the expected outputs, in an adjustable reader with linked references."],
    ["/leemlab/learning-curve/", "Learning curve", "Documents", "Literature summaries with the papers and their figures attached: how other groups built their devices, calibrated them and measured the results."],
    ["/leemlab/maria/", "Samples", "Records", "Maria and her samples: MoS\u2082 sample records, Raman measurements and microscope images, organized by experiment date and spectrum number."],
    ["/Mos2/", "Raman tool", "Tool", "Calibrate Raman spectra to the Si peak and measure MoS\u2082 E\u2082g, A\u2081g and their difference, in the browser."],
    ["/leemlab/#equipment", "Equipment", "Facilities", "The lab's two CVD furnaces, the hydrogen generator and the Raman microscope, with models and specifications."],
    ["/tubeshift/", "TubeShift", "Tool", "Growth prediction from the 161 APCVD runs and the move to another tube: boat and S positions, scaled masses and flow, heating programs and a run sheet. Has its own password."]
  ];
  var bar = document.querySelector('.topbar-inner');
  if (!bar) return;
  var path = location.pathname;
  var HEX = '<svg class="lmn-hex" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,1 22,7 22,17 12,23 2,17 2,7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  var css = document.createElement('style');
  css.textContent = [
    'html .topbar{background:#1A1D1F !important;border-bottom:1px solid rgba(242,241,236,.14) !important;box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;color:#F2F1EC !important;}',
    'html .topbar-inner{display:flex !important;align-items:center !important;gap:18px !important;height:48px;min-height:48px;}',
    'html .topbar .crumbs{display:flex !important;align-items:center;gap:10px;flex:0 0 auto;min-width:0;font-family:Inter,system-ui,sans-serif !important;}',
    'html .topbar .crumbs a,html .topbar .crumbs span{color:#F2F1EC !important;text-decoration:none !important;}',
    '.lmn-me img{width:22px;height:22px;border-radius:50%;display:block;opacity:.92;}',
    '.lmn-brand{display:flex;align-items:center;gap:8px;font:700 13px/1 Inter,system-ui,sans-serif !important;letter-spacing:.04em;}',
    '.lmn-hex{width:12px;height:12px;color:#B5652F;}',
    '.lmn-here{font:500 11px/1 "IBM Plex Mono",ui-monospace,monospace !important;letter-spacing:.06em;color:rgba(242,241,236,.6) !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:22ch;}',
    '.lmn-sep{color:rgba(242,241,236,.3) !important;}',
    '.lmn-menu{display:flex;align-items:stretch;gap:2px;list-style:none;margin:0 auto 0 8px;padding:0;height:48px;}',
    '.lmn-menu > li{position:relative;display:flex;}',
    '.lmn-menu > li > a{display:flex;align-items:center;padding:0 10px;font:500 12.5px/1 Inter,system-ui,sans-serif;color:#F2F1EC !important;text-decoration:none !important;opacity:.78;border-bottom:2px solid transparent;transition:opacity .15s,border-color .15s;}',
    '.lmn-menu > li > a:hover,.lmn-menu > li > a:focus-visible,.lmn-menu > li.on > a{opacity:1;}',
    '.lmn-menu > li.on > a{border-bottom-color:#B5652F;}',
    '.lmn-tip{position:absolute;top:100%;left:50%;transform:translate(-50%,6px);width:270px;padding:11px 13px 12px;background:#22262A;border:1px solid rgba(242,241,236,.14);border-radius:4px;box-shadow:0 14px 34px rgba(0,0,0,.35);opacity:0;visibility:hidden;transition:opacity .15s,transform .15s,visibility .15s;z-index:60;pointer-events:none;}',
    '.lmn-menu > li:hover .lmn-tip,.lmn-menu > li:focus-within .lmn-tip{opacity:1;visibility:visible;transform:translate(-50%,0);}',
    '.lmn-menu > li:first-child .lmn-tip{left:0;transform:translate(0,6px);}',
    '.lmn-menu > li:first-child:hover .lmn-tip,.lmn-menu > li:first-child:focus-within .lmn-tip{transform:translate(0,0);}',
    '.lmn-menu > li:last-child .lmn-tip{left:auto;right:0;transform:translate(0,6px);}',
    '.lmn-menu > li:last-child:hover .lmn-tip,.lmn-menu > li:last-child:focus-within .lmn-tip{transform:translate(0,0);}',
    '.lmn-tag{display:flex;align-items:center;gap:8px;font:500 10px/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#3D8B84;margin-bottom:6px;}',
    '.lmn-tag::before{content:"";width:14px;height:1px;background:#3D8B84;}',
    '.lmn-desc{font:400 12px/1.5 Inter,system-ui,sans-serif;color:rgba(242,241,236,.82);margin:0;text-align:left;}',
    'html .topbar .tb-actions{margin-left:auto;display:flex;gap:6px;flex:0 0 auto;}',
    'html body .topbar .tb-actions .btn,html body .topbar .btn{background:transparent !important;color:#F2F1EC !important;border:1px solid rgba(242,241,236,.2) !important;box-shadow:none !important;border-radius:4px !important;}',
    'html body .topbar .tb-actions .btn{font-size:12px !important;padding:5px 9px !important;}',
    'html body .topbar .tb-actions .btn:hover,html body .topbar .btn:hover{background:rgba(242,241,236,.08) !important;}',
    'html .topbar .progress{background:#B5652F !important;}',
    '.lmn-toggle{display:none;margin-left:auto;align-items:center;gap:6px;background:transparent;color:#F2F1EC;border:1px solid rgba(242,241,236,.2);border-radius:4px;padding:6px 10px;font:600 12px/1 Inter,system-ui,sans-serif;cursor:pointer;}',
    '.lmn-toggle + .tb-actions{margin-left:0 !important;}',
    '.lmn-drawer{position:absolute;left:0;right:0;top:48px;background:#1A1D1F;border-bottom:1px solid rgba(242,241,236,.14);box-shadow:0 18px 40px rgba(0,0,0,.35);z-index:70;padding:6px 0 10px;}',
    '.lmn-drawer a{display:block;padding:12px 20px;text-decoration:none !important;border-top:1px solid rgba(242,241,236,.08);}',
    '.lmn-drawer a:first-child{border-top:0;}',
    '.lmn-drawer b{display:block;font:600 13.5px/1.3 Inter,system-ui,sans-serif;color:#F2F1EC;margin-bottom:4px;}',
    '.lmn-drawer a.on b{color:#E09A63;}',
    '.lmn-drawer .lmn-tag{margin-bottom:6px;}',
    'html .topbar{position:sticky;top:0;z-index:50;}',
    '@media (max-width:980px){.lmn-menu{display:none;}.lmn-toggle{display:inline-flex;}.lmn-here{max-width:14ch;}}',
    '@media (min-width:981px){.lmn-drawer{display:none !important;}}',
    '@media (max-width:560px){.lmn-here,.lmn-sep{display:none;}}',
    '@media print{.lmn-menu,.lmn-toggle,.lmn-drawer{display:none !important;}}'
  ].join('\n');
  document.head.appendChild(css);
  if (!document.querySelector('link[href*="IBM+Plex+Mono"]')) {
    var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.crossOrigin = 'anonymous';
    fl.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap';
    document.head.appendChild(fl);
  }

  /* left side: avatar to the personal site, the Leem Lab mark, and where you are */
  var crumbs = bar.querySelector('.crumbs');
  if (!crumbs) { crumbs = document.createElement('nav'); crumbs.className = 'crumbs'; bar.insertBefore(crumbs, bar.firstChild); }
  var here = crumbs.querySelector('.here'), hereTxt = here ? here.textContent.trim() : '';
  var depth = crumbs.querySelectorAll('.sep').length;
  crumbs.setAttribute('aria-label', 'Breadcrumb');
  crumbs.innerHTML = '<a class="lmn-me" href="/" title="Musa Ibne Mannan"><img src="/img/avatar.jpg" alt="Musa Ibne Mannan" width="24" height="24"></a>' +
    '<a class="lmn-brand" href="/leemlab/">' + HEX + 'LEEM LAB</a>' +
    (hereTxt && depth > 2 ? '<span class="lmn-sep">/</span><span class="lmn-here">' + esc(hereTxt) + '</span>' : '');

  /* the menu */
  var ul = document.createElement('ul'); ul.className = 'lmn-menu';
  var drawer = document.createElement('div'); drawer.className = 'lmn-drawer'; drawer.hidden = true; drawer.id = 'lmn-drawer';
  ITEMS.forEach(function (it) {
    var on = it[0].indexOf('#') < 0 && path.indexOf(it[0]) === 0;
    var li = document.createElement('li'); if (on) li.className = 'on';
    li.innerHTML = '<a href="' + it[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(it[1]) + '</a>' +
      '<div class="lmn-tip" role="tooltip"><div class="lmn-tag">' + esc(it[2]) + '</div><p class="lmn-desc">' + esc(it[3]) + '</p></div>';
    ul.appendChild(li);
    var a = document.createElement('a'); a.href = it[0]; if (on) a.className = 'on';
    a.innerHTML = '<div class="lmn-tag">' + esc(it[2]) + '</div><b>' + esc(it[1]) + '</b><p class="lmn-desc">' + esc(it[3]) + '</p>';
    drawer.appendChild(a);
  });
  var tog = document.createElement('button'); tog.type = 'button'; tog.className = 'lmn-toggle';
  tog.setAttribute('aria-expanded', 'false'); tog.setAttribute('aria-controls', 'lmn-drawer');
  tog.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu';
  var actions = bar.querySelector('.tb-actions');
  bar.insertBefore(ul, actions || null);
  bar.insertBefore(tog, actions || null);
  (bar.closest('.topbar') || bar).appendChild(drawer);
  (bar.closest('.topbar') || bar).style.position = 'sticky';
  tog.addEventListener('click', function (e) {
    e.stopPropagation(); drawer.hidden = !drawer.hidden; tog.setAttribute('aria-expanded', String(!drawer.hidden));
  });
  document.addEventListener('click', function (e) { if (!drawer.hidden && !drawer.contains(e.target)) { drawer.hidden = true; tog.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { drawer.hidden = true; tog.setAttribute('aria-expanded', 'false'); } });

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
})();
