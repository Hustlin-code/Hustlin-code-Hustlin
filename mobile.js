/* mobile.js - phone experience, on every page with the shared footer (2026-12-26).
   The footer loads it. The bottom bar itself is plain HTML in footer.template.html,
   and its slide-up menus are in nav.template.html, so both work without this file. This file:
     1. lights up the tab for the page you are on
     2. shows a number pad on number boxes
     3. lets people put Hustlin' on their home screen
     4. loads holiday.js, the 48-hour holiday look (its own comment has the rules)
     5. keeps a copy of the Get Help page on the phone, for when there is no signal (sw.js)
   Nothing about the reader is stored or sent. */
(function () {
  'use strict';
  var me = document.querySelector('script[src*="mobile.js"]'), base = me ? me.src.replace(/mobile\.js.*$/, '') : '/';
  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  function on(tab) { var a = document.querySelector('.hfy-tabs [data-tab="' + tab + '"]'); if (a) { a.classList.add('is-on'); if (a.pathname.replace(/\.html$/, '').split('/').pop() === page) a.setAttribute('aria-current', 'page'); } }
  if (/^(need-help-today|letters-and-scripts|addiction-help|unwanted-house-guest|car-repair-help|deadline-finder|handouts|money-calendar|what-changed|ayuda-hoy)$/.test(page)) on('help');
  else if (page === 'free-stuff-and-deals') on('deals');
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

  /* Holiday look: holiday.js decides by date and page. Most days it does nothing. */
  var hol = document.createElement('script'); hol.async = true; hol.src = base + 'holiday.js' + (me && me.src.indexOf('?') > 0 ? me.src.slice(me.src.indexOf('?')) : '');
  document.body.appendChild(hol);

  /* No signal: sw.js shows the saved Get Help page. Skipped when the reader has asked the phone to save data. */
  var saver = navigator.connection && navigator.connection.saveData;
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !saver) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
})();
