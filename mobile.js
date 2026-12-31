/* mobile.js - phone experience, on every page with the shared footer (2026-12-26).
   The footer loads it. The bottom bar itself is plain HTML in footer.template.html,
   and its slide-up menus are in nav.template.html, so both work without this file. This file:
     1. lights up the tab for the page you are on
     2. shows a number pad on number boxes
     3. lets people put Hustlin' on their home screen
     4. loads holiday.js, the 48-hour holiday look (its own comment has the rules)
     5. keeps a copy of the Get Help page on the phone, for when there is no signal (sw.js)
     6. opens search over the page you are on, instead of going to search.html
   Nothing about the reader is stored or sent. */
(function () {
  'use strict';
  var me = document.querySelector('script[src*="mobile.js"]'), base = me ? me.src.replace(/mobile\.js.*$/, '') : '/';
  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  function on(tab) { var a = document.querySelector('.hfy-tabs [data-tab="' + tab + '"]'); if (a) { a.classList.add('is-on'); if (a.pathname.replace(/\.html$/, '').split('/').pop() === page) a.setAttribute('aria-current', 'page'); } }
  if (/^(need-help-today|letters-and-scripts|addiction-help|veterans|money-and-mental-health|unwanted-house-guest|car-repair-help|deadline-finder|handouts|money-calendar|what-changed|ayuda-hoy)$/.test(page)) on('help');
  else if (page === 'free-stuff-and-deals' || page === 'deals-calendar') on('deals');
  else if (/calculator$|^calculate-your-hustle$/.test(page)) on('tools');
  else if (page === 'my-plan') on('tools');
  else if (page === 'search') on('search');
  else if (/^stage-\d|^learn$|^(financial-literacy|economics|fundamental-analysis|technical-analysis|trading-psychology|blog|learn-the-lingo|show|library)$/.test(page) || /\/(blog|learn-the-lingo|economics|fundamental-analysis|technical-analysis|trading-psychology)\//.test(location.pathname)) on('learn');

  /* A number pad with a decimal point. Boxes that can go below zero keep the full keyboard, because the pad has no minus sign. */
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t.matches && t.matches('input[type="number"]:not([inputmode])') && t.min !== '' && Number(t.min) >= 0) t.setAttribute('inputmode', 'decimal');
  });

  /* Home screen */
  function link(rel, href) { if (document.querySelector('link[rel="' + rel + '"]')) return; var l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l); }
  link('manifest', base + 'assets/site.webmanifest');
  link('apple-touch-icon', base + 'assets/apple-touch-icon.png');
  var box = document.querySelector('.hfy-ft-brand'), ask = null;
  var installed = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  function add(text, act) {
    if (!box || installed || box.querySelector('.hfy-add')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hfy-add'; b.textContent = 'Add Hustlin\u2019 to your home screen';
    var p = document.createElement('p'); p.className = 'hfy-add-how'; p.hidden = true; p.textContent = text; p.setAttribute('role', 'status');
    b.addEventListener('click', function () { act(p); });
    box.appendChild(b); box.appendChild(p);
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); ask = e;
    add('', function () { if (ask) { ask.prompt(); ask = null; } });
  });
  if (/iPhone|iPod/.test(navigator.userAgent)) add('Tap the Share button in your browser, then \u201CAdd to Home Screen.\u201D', function (p) { p.hidden = !p.hidden; });

  /* Footer on phones (2026-12-29): "Courses and Tools" and "Get Help" are closed until tapped, because the bottom bar
     has the same links. Company stays open: it holds the Privacy Policy and Terms. Without this script all show. */
  document.querySelectorAll('.hfy-ft-top > div').forEach(function (d) {
    var t = d.querySelector('.hfy-ft-col-title'), l = d.querySelector('.hfy-ft-links');
    if (!t || !l || !/^(Courses and Tools|Get Help)$/.test(t.textContent.trim())) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hfy-ft-tog'; b.textContent = t.textContent.trim();
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(d.classList.toggle('is-open'))); });
    d.classList.add('hfy-ft-fold'); d.insertBefore(b, l);
  });

  /* Search opens over the page (Adam, 2026-12-29). Every link to search.html does this; with no script, an old browser, or
     ctrl-click, the link still goes to the page. The word list is big, so it loads on the first open, not with the page.
     Back, Escape, Close and a tap outside all shut it. */
  var ver = me && me.src.indexOf('?') > 0 ? me.src.slice(me.src.indexOf('?')) : '', win = null;
  function js(src, then) { var s = document.createElement('script'); s.src = base + src + ver; s.onload = then || null; s.onerror = function () { location.href = base + 'search.html'; }; document.body.appendChild(s); }
  function build() {
    win = document.createElement('dialog'); win.className = 'sfw'; win.setAttribute('aria-label', 'Search the site');
    win.innerHTML = '<div class="sfw-in"><form class="sfw-form" id="sr-form" role="search">' +
      '<input id="sr-q" type="search" aria-label="Search the site" placeholder="Try: behind on rent" autocomplete="off" enterkeyhint="search">' +
      '<button type="button" class="sfw-x">Close</button></form>' +
      '<div class="sfw-body"><p class="sfw-try"><button type="button">behind on rent</button><button type="button">open a bank account</button><button type="button">fix my credit</button><button type="button">need a lawyer</button></p>' +
      '<p id="sr-status" role="status" aria-live="polite"></p><ul class="sfw-list" id="sr-list"></ul>' +
      '<p class="sfw-all" hidden><a href="' + base + 'search.html">See every result</a></p></div></div>';
    win.querySelector('form').setAttribute('data-base', base);
    document.body.appendChild(win);
    var q = win.querySelector('#sr-q'), all = win.querySelector('.sfw-all');
    function sync() { win.querySelector('.sfw-try').hidden = !!q.value.trim(); all.hidden = !q.value.trim(); all.firstChild.href = base + 'search.html#q=' + encodeURIComponent(q.value.trim()); }
    q.addEventListener('input', sync);
    win.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
    win.addEventListener('click', function (e) {
      var t = e.target, a = t.closest('a');
      if (t === win || t.closest('.sfw-x')) return shut();
      if (t.closest('.sfw-try button')) { q.value = t.textContent; q.dispatchEvent(new Event('input')); q.focus(); return; }
      if (!a || a.protocol === 'tel:' || e.ctrlKey || e.metaKey || e.shiftKey) return;
      /* The open window is one step in the browser's history. Trade that step for the page picked, so Back returns here. */
      e.preventDefault(); win.close();
      if (a.pathname === location.pathname && a.hash) { location.replace(a.hash); } else location.replace(a.href);
    });
    /* A search box eats the first Escape to clear itself. Here Escape always closes. */
    win.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); shut(); } });
    win.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
    js('search-index.js', function () { js('search.js'); });
  }
  function shut() { if (history.state && history.state.sfw) history.back(); else win.close(); }
  window.addEventListener('popstate', function () { if (win && win.open) win.close(); });
  if (page !== 'search' && window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.hash || a.href.replace(/\?.*$/, '') !== base + 'search.html') return;
    e.preventDefault();
    if (!win) build();
    win.showModal(); var q = win.querySelector('#sr-q'); q.focus(); q.select();
    try { history.pushState({ sfw: 1 }, ''); } catch (err) {}
  });

  /* Holiday look: holiday.js decides by date and page. Most days it does nothing. */
  var hol = document.createElement('script'); hol.async = true; hol.src = base + 'holiday.js' + (me && me.src.indexOf('?') > 0 ? me.src.slice(me.src.indexOf('?')) : '');
  document.body.appendChild(hol);

  /* No signal: sw.js shows the saved Get Help page. Skipped when the reader has asked the phone to save data. */
  var saver = navigator.connection && navigator.connection.saveData;
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !saver) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
})();
