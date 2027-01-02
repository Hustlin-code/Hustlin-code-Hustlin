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
  if (/^(need-help-today|letters-and-scripts|addiction-help|veterans|military|money-and-mental-health|unwanted-house-guest|car-repair-help|deadline-finder|handouts|money-calendar|what-changed|ayuda-hoy|my-plan|program-kit|work-with-us|for-schools)$|-help$|^for-schools-/.test(page)) on('help');
  else if (page === 'free-stuff-and-deals' || page === 'deals-calendar') on('deals');
  else if (/calculator$|^calculate-your-hustle$/.test(page)) on('tools');
  else if (page === 'search') on('search');
  else if (/^stage-\d|^learn$|^(financial-literacy|economics|fundamental-analysis|technical-analysis|trading-psychology|blog|learn-the-lingo|show|library|after-financial-collapse|death-of-a-spouse|disability-wealth-guide|how-to-use-ai|recovering-from-divorce|retirement-withdrawal|start-a-business|starting-late|starting-over-after-prison|bitcoin-and-crypto|how-bitcoin-works)$/.test(page) || /\/(blog|learn-the-lingo|economics|fundamental-analysis|technical-analysis|trading-psychology)\//.test(location.pathname)) on('learn');

  /* ON THIS PAGE (2027-01-01). Long pages get a list of their own parts: money words (up to 1040px wide; wider
     screens have it at the side), blog posts, and help pages whose parts are all open. Built from the headings,
     so nothing has to be kept in step. Never on a page that already has a list of tiles. */
  var es = /^es/.test(document.documentElement.lang);
  function links(rows) {
    var ul = document.createElement('ul');
    rows.forEach(function (r) { var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + r[0]; a.textContent = r[1]; li.appendChild(a); ul.appendChild(li); });
    return ul;
  }
  function fold(rows, title, cls) {
    var d = document.createElement('details'), s = document.createElement('summary');
    d.className = 'hfy-toc ' + cls; d.setAttribute('data-no-listen', ''); s.textContent = title;
    var ul = links(rows); d.appendChild(s); d.appendChild(ul);
    ul.addEventListener('click', function () { d.open = false; });
    return d;
  }
  function words(e) { return e.textContent.replace(/\s+/g, ' ').trim(); }
  function each(sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); }
  function toc() {
    var rail = document.querySelector('.gls-rail .gls-toc'), key = document.querySelector('.gls-body .gls-key') || document.querySelector('.gls-body .gls-def'), rows, post, main, cards;
    var src = document.querySelector('.gls-src > ol');
    if (src && !src.closest('details') && window.matchMedia && window.matchMedia('(max-width:720px)').matches) {
      var sd = document.createElement('details'), ss = document.createElement('summary');
      sd.className = 'hfy-src-fold'; ss.textContent = 'Show the ' + src.children.length + ' sources'; src.parentNode.insertBefore(sd, src); sd.appendChild(ss); sd.appendChild(src);
    }
    /* The calculator that goes with a money word sits in the side list, which only computers show. Phones and tablets get a copy under the key points. */
    var tool = key && document.querySelector('.gls-rail .gls-tool');
    if (tool && !document.querySelector('.hfy-tool-m')) { tool = tool.cloneNode(true); tool.className += ' hfy-tool-m'; tool.setAttribute('data-no-listen', ''); key.parentNode.insertBefore(tool, key.nextSibling); }
    if (rail && key) {
      rows = each('a[href^="#"]', rail).map(function (a) { return [a.getAttribute('href').slice(1), words(a)]; });
      if (rows.length > 3) key.parentNode.insertBefore(fold(rows, 'On this page: ' + rows.length + ' parts', 'hfy-toc-gls'), key.nextSibling);
      return;
    }
    post = /\/blog\//.test(location.pathname) && document.querySelector('.pw .pmeta');
    if (post) {
      rows = each('h2', post.parentNode).filter(function (h) { return h.parentNode === post.parentNode; }).map(function (h, i) {
        if (!h.id) h.id = 'part-' + (i + 1);
        h.setAttribute('data-toc', ''); return [h.id, words(h)];
      });
      if (rows.length > 3) post.parentNode.insertBefore(fold(rows, 'In this post: ' + rows.length + ' parts', 'hfy-toc-post'), post.nextSibling);
      return;
    }
    main = document.querySelector('main.nh-body');
    if (!main || main.matches('.nh-pick,.nh-split') || main.querySelector('.nh-tiles')) return;
    cards = each('.nh-card[id]', main).filter(function (c) { return c.querySelector('h2') && c.offsetParent; });
    if (cards.length > 5) {
      var box = document.createElement('div'), h = document.createElement('h2'), ul = links(cards.map(function (c) { return [c.id, words(c.querySelector('h2'))]; }));
      box.id = 'on-page'; box.setAttribute('data-toc', ''); box.setAttribute('data-no-listen', ''); box.className = 'nh-noprint';
      h.className = 'nh-h2'; h.textContent = es ? 'En esta p\u00e1gina' : 'On this page';
      ul.className = 'nh-tiles'; each('a', ul).forEach(function (a) { a.className = 'nh-tile'; });
      box.appendChild(h); box.appendChild(ul);
      each('p > strong:first-child', main).forEach(function (b) { if (/^On this page:?$/.test(words(b))) b.parentNode.className += ' hfy-dup-toc'; });
      /* A card with the numbers to call stays first. */
      var first = cards[0]; first.parentNode.insertBefore(box, first.id === 'call' ? first.nextSibling : first);
      cards.forEach(function (c) {
        c.setAttribute('data-toc', '');
        if (c === first || c.querySelector('.nh-up')) return;
        var p = document.createElement('p'), a = document.createElement('a'); p.className = 'nh-up nh-noprint'; p.setAttribute('data-no-listen', '');
        a.href = '#on-page'; a.textContent = es ? 'Volver a la lista' : 'Back to the list'; p.appendChild(a); c.appendChild(p);
      });
    }
  }

  /* No emoji as icons (STYLE-JOB). Lessons, guides and posts put one in front of some labels and source links. The
     words are not touched: the emoji is wrapped and hidden, so the recordings and the videos still match the text. */
  var EMO = /^\s*(?:(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u231a-\u23ff\u2600-\u27bf\u2b00-\u2bff])[\ufe0f\u200d\u20e3]*)+\s*/;
  function calm() {
    each('.res-link,.tip-lbl,.warn-lbl,.example-lbl,.drill-lbl,.next-mod-done,.pt,.dp-lbl').forEach(function (e) {
      var t = e.firstChild, m = t && t.nodeType === 3 && EMO.exec(t.nodeValue);
      if (!m || m[0].length === t.nodeValue.length && e.childNodes.length === 1) return;
      var s = document.createElement('span'); s.className = 'hfy-emo'; s.setAttribute('aria-hidden', 'true'); s.textContent = m[0];
      t.nodeValue = t.nodeValue.slice(m[0].length); e.insertBefore(s, t);
    });
  }
  /* MONEY WORDS ON PHONES (Adam's yes, 2027-01-01 night): the short version and key points stay open, and each part
     after them is closed until tapped, so a page is about 5 to 8 screens in place of 20 to 40. Nothing is removed. A link
     to a part opens it, the Listen button and Print open them all, and so does "Open every part". */
  function parts() {
    var body = document.querySelector('.gls-body');
    if (!body || body.querySelector('.hfy-part') || !window.matchMedia || !window.matchMedia('(max-width:720px)').matches) return;
    var heads = each('h2', body).filter(function (h) { return h.parentNode === body; });
    if (heads.length < 3) return;
    var faq = body.querySelector('section.gls-faq > h2');
    if (faq) heads.push(faq);
    heads.forEach(function (h) {
      var d = document.createElement('details'), s = document.createElement('summary'), n = h.nextSibling, next;
      d.className = 'hfy-part'; h.parentNode.insertBefore(d, h); s.appendChild(h); d.appendChild(s);
      while (n && !(n.nodeType === 1 && (n.tagName === 'H2' || n.tagName === 'SECTION'))) { next = n.nextSibling; d.appendChild(n); n = next; }
    });
    function all() { each('details.hfy-part', body).forEach(function (d) { d.open = true; }); }
    function show() {
      var t, d; try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
      d = t && t.closest('details.hfy-part'); if (!d) return;
      d.open = true; if (!t.closest('summary')) t.scrollIntoView();
    }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hfy-part-all'; b.setAttribute('data-no-listen', ''); b.textContent = 'Open every part';
    b.addEventListener('click', function () { all(); b.hidden = true; });
    body.insertBefore(b, body.querySelector('details.hfy-part'));
    show(); window.addEventListener('hashchange', show); window.addEventListener('beforeprint', all);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.ls-bar')) all(); }, true);
  }
  function dress() { try { toc(); calm(); parts(); } catch (e) { /* the page reads fine without them */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dress); else dress();
  /* The signed-in viewer and the end-of-module lines arrive later. */
  window.addEventListener('load', function () { setTimeout(function () {
    calm();
    /* The Listen button comes first, then the list, whichever script got there first. */
    var d = document.querySelector('.hfy-toc-post'), n = d && d.nextElementSibling;
    if (n && n.classList.contains('ls-bar')) n.parentNode.insertBefore(n, d);
  }, 400); });
  if (page === 'learn' && window.MutationObserver) { var wait; new MutationObserver(function () { clearTimeout(wait); wait = setTimeout(calm, 200); }).observe(document.body, { childList: true, subtree: true }); }

  /* Screen readers (2027-01-01). (1) One "main" region on every page: where a page has none, everything
     between the menu and the footer is put inside one that takes up no room, so nothing moves (the
     account pages, which do not load this file, carry role="main" in their own markup).
     (2) An empty corner cell in a table heading is a plain cell. (3) A small heading that opens a card
     before any larger one is read as the larger kind. Nothing here changes what a page looks like. */
  (function () {
    if (!document.querySelector('main,[role="main"]')) {
      var st = document.getElementById('hfy-content'), ft = document.querySelector('footer.hfy-footer');
      if (st && ft && st.parentNode === ft.parentNode) {
        var mn = document.createElement('main'); mn.id = 'hfy-main'; mn.style.display = 'contents';
        st.parentNode.insertBefore(mn, st.nextSibling);
        while (mn.nextSibling && mn.nextSibling !== ft) mn.appendChild(mn.nextSibling);
      }
    }
    each('th').forEach(function (t) { if (!t.children.length && !t.textContent.trim()) t.setAttribute('role', 'cell'); });
    each('.nh-first > h3').forEach(function (h) { h.setAttribute('aria-level', '2'); });
  })();

  /* A wide table in a lesson, guide or post slides sideways on phones. Say so, but only when it is really too wide. */
  if (window.IntersectionObserver) {
    var wide = new IntersectionObserver(function (seen) {
      seen.forEach(function (x) {
        var t = x.target, box = t.scrollWidth > t.clientWidth + 8 ? t : t.parentElement;
        if (!x.isIntersecting || t.getAttribute('data-slide') || !(box.scrollWidth > box.clientWidth + 8) || !/auto|scroll/.test(getComputedStyle(box).overflowX)) return;
        var p = document.createElement('p'); p.className = 'hfy-slide'; p.setAttribute('data-no-listen', ''); p.textContent = 'Slide the table sideways to see it all';
        t.setAttribute('data-slide', '1'); box.tabIndex = 0; box.parentNode.insertBefore(p, box);
      });
    }, { rootMargin: '500px 0px' });
    window.addEventListener('load', function () { each('.mod-body table,.pw table').forEach(function (t) { wide.observe(t); }); });
  }

  /* Search page: the suggestions fill the box and go away once something is typed. */
  var tr = document.getElementById('sr-try'), sq = document.getElementById('sr-q');
  if (tr && sq) {
    var see = function () { tr.hidden = !!sq.value.trim(); };
    tr.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sq.value = b.textContent; sq.dispatchEvent(new Event('input', { bubbles: true })); sq.focus(); });
    sq.addEventListener('input', see); setTimeout(see, 300);
  }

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
