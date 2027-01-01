/* help.js — copy and print buttons, and the fill-in fields on
   letters-and-scripts.html. Nothing typed here is stored or sent. */
(function () {
  'use strict';
  /* data-until="YYYY-MM-DD": the last day a dated box or line shows. The day after, on the reader's
     own clock, it is gone. Facts Watch still deletes it from the page (RECHECK-LIST). */
  var now = new Date(), day = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  document.querySelectorAll('[data-until]').forEach(function (n) {
    if (day > n.getAttribute('data-until')) n.remove();
  });
  function say(btn, text) {
    var old = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', old);
    btn.textContent = text;
    setTimeout(function () { btn.textContent = old; }, 1800);
  }
  function copyText(text, btn) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); say(btn, ok ? 'Copied' : 'Press and hold to copy');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { say(btn, btn.getAttribute('data-done') || 'Copied'); }, fallback);
    } else fallback();
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var src = document.getElementById(c.getAttribute('data-copy'));
      if (src) copyText(src.innerText.trim(), c);
      return;
    }
    var p = e.target.closest('[data-print]');
    if (p) {
      var box = document.getElementById(p.getAttribute('data-print'));
      if (!box) { window.print(); return; }
      document.body.classList.add('print-one'); box.classList.add('is-printing');
      window.print();
    }
  });
  /* Leave this page fast: blank the screen, then swap in a weather site so Back does not reopen the part.
     Escape twice does the same, only while the part is on screen. History is not erased, and the page says so. */
  var exit = document.querySelector('[data-exit]'), esc = 0;
  function leave() { document.documentElement.style.display = 'none'; location.replace(exit.href); }
  if (exit) {
    exit.addEventListener('click', function (e) { e.preventDefault(); leave(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { esc = 0; return; }
      var r = exit.closest('.nh-card').getBoundingClientRect(), t = Date.now();
      if (!r.height || r.bottom < 0 || r.top > window.innerHeight) return;
      if (t - esc < 1000) leave(); else esc = t;
    });
  }
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('print-one');
    document.querySelectorAll('.is-printing').forEach(function (n) { n.classList.remove('is-printing'); });
  });
  document.querySelectorAll('[data-fill]').forEach(function (input) {
    var key = input.getAttribute('data-fill');
    input.addEventListener('input', function () {
      document.querySelectorAll('[data-slot="' + key + '"]').forEach(function (s) {
        var v = input.value.trim();
        s.textContent = v || s.getAttribute('data-empty');
        s.classList.toggle('lt-blank', !v);
      });
    });
  });
  /* Map buttons (.nh-near): "near me" comes up empty when location is off, so a typed ZIP can take its
     place. One box per card, all kept the same. Nothing typed is saved or sent to us. */
  var zips = [], says = [];
  function el(tag, cls, text) { var n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; }
  function nearZip(v, warn) {
    v = v.trim();
    var ok = /^[0-9]{5}$/.test(v);
    document.querySelectorAll('.nh-pin[data-near]').forEach(function (a) {
      var u = a.getAttribute('data-near');
      a.setAttribute('href', ok ? u.replace('+near+me', '+near+' + v) : u);
      a.querySelector('.nh-where').textContent = ok ? ' near ' + v : ' near me';
    });
    says.forEach(function (p) {
      p.classList.toggle('is-bad', !!warn);
      p.textContent = warn ? 'A ZIP code has 5 numbers. Finish it, or clear the box.' : 'Or leave it blank to use your phone\u2019s location.';
    });
  }
  document.querySelectorAll('.nh-near').forEach(function (box, i) {
    var pins = box.querySelectorAll('.nh-pin[href*="+near+me"]'), row = box.querySelector('.nh-row');
    if (!pins.length) return;
    var label = el('label', 'nh-step', '1. Type your ZIP code'), z = el('input', 'nh-in nh-zip'), p = el('p', 'nh-zip-say');
    z.type = 'text'; z.inputMode = 'numeric'; z.maxLength = 5; z.autocomplete = 'postal-code'; z.placeholder = 'ZIP code';
    z.id = 'nh-zip-' + i; label.htmlFor = z.id; p.id = z.id + '-say'; p.setAttribute('aria-live', 'polite'); z.setAttribute('aria-describedby', p.id);
    pins.forEach(function (a) {
      a.setAttribute('data-near', a.getAttribute('href'));
      a.appendChild(el('span', 'nh-where'));
      a.addEventListener('click', function (e) {
        var v = z.value.trim();
        if (v && !/^[0-9]{5}$/.test(v)) { e.preventDefault(); nearZip(v, true); z.focus(); }
      });
    });
    ['input', 'change'].forEach(function (ev) {
      z.addEventListener(ev, function () { zips.forEach(function (o) { if (o !== z) o.value = z.value; }); nearZip(z.value); });
    });
    z.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (/^[0-9]{5}$/.test(z.value.trim())) pins[0].focus(); else nearZip(z.value, !!z.value.trim()); } });
    zips.push(z); says.push(p);
    [label, z, p, el('p', 'nh-step', '2. Tap what you need')].forEach(function (n) { box.insertBefore(n, row); });
  });
  if (zips.length) nearZip('');
  window.addEventListener('pageshow', function () { if (zips.length) { zips.forEach(function (o) { o.value = zips[0].value; }); nearZip(zips[0].value); } });
  /* Deals page: which of two items costs less for the same amount. Runs on the phone; nothing is kept. */
  var dc = document.getElementById('dc');
  if (dc) (function () {
    var out = document.getElementById('dc-out'), start = out.innerHTML, sameUnit = true;
    /* what it measures, how many base units (ounce, fluid ounce, one) are in it */
    var U = { oz: ['w', 1], lb: ['w', 16], g: ['w', 1 / 28.349523], floz: ['v', 1], qt: ['v', 32], gal: ['v', 128], ml: ['v', 1 / 29.573530], l: ['v', 1000 / 29.573530], ct: ['c', 1] };
    var NAME = { w: 'an ounce', v: 'a fluid ounce', c: 'each' };
    function f(k, n) { return dc.querySelector('[data-dc="' + k + '"] [data-f="' + n + '"]'); }
    function num(e) { var v = e.value.replace(/[$,\s]/g, ''); return v === '' ? null : /^\d*\.?\d+$|^\d+\.$/.test(v) ? parseFloat(v) : NaN; }
    function money(n) { return '$' + n.toFixed(2); }
    function per(n) { return n >= 1 ? money(n) : (Math.round(n * 1000) / 10) + ' cents'; }
    function read(k) {
      var r = { price: num(f(k, 'price')), off: num(f(k, 'off')) || 0, qty: num(f(k, 'qty')), size: num(f(k, 'size')), u: U[f(k, 'unit').value] };
      if (f(k, 'off').value.trim() && isNaN(num(f(k, 'off')))) r.off = NaN;
      if (r.qty === null) r.qty = 1;
      r.bad = [r.price, r.off, r.qty, r.size].some(function (v) { return v !== null && isNaN(v); }) || r.qty === 0 || r.size === 0;
      r.ready = r.price !== null && r.size !== null;
      if (r.ready && !r.bad) { r.pay = Math.max(0, r.price - r.off); r.each = r.pay / (r.qty * r.size * r.u[1]); }
      return r;
    }
    function show(lines) {
      out.textContent = '';
      lines.forEach(function (x, i) { var p = document.createElement('p'); if (i === 0 && lines.length > 1) p.className = 'dc-big'; p.textContent = x; out.appendChild(p); });
    }
    function win(k) { dc.querySelectorAll('[data-dc]').forEach(function (b) { b.classList.toggle('is-win', b.getAttribute('data-dc') === k); }); }
    function run() {
      var a = read('a'), b = read('b'); win('');
      if (a.bad || b.bad) { show(['One of those is not a number we can use. Use plain numbers above zero, like 3.60.']); return; }
      if (!a.ready || !b.ready) { out.innerHTML = start; return; }
      if (a.u[0] !== b.u[0]) { show(['These two can\u2019t be compared. Use weight for both, liquid for both, or a count for both.']); return; }
      var n = NAME[a.u[0]], line = 'A costs ' + per(a.each) + ' ' + n + '. B costs ' + per(b.each) + ' ' + n + '.';
      var hi = Math.max(a.each, b.each), lo = Math.min(a.each, b.each), pct = hi ? Math.round((hi - lo) / hi * 100) : 0;
      if (hi - lo <= hi * 0.005) { show(['They cost the same.', line, 'Get the smaller one, unless you will use it all.']); return; }
      var k = a.each === lo ? 'a' : 'b', w = k === 'a' ? a : b, o = k === 'a' ? b : a;
      var lines = ['Item ' + k.toUpperCase() + ' is the better deal' + (pct ? ', by ' + pct + '%.' : '.'), line];
      if (w.pay - o.pay >= 0.005) lines.push('But it takes ' + money(w.pay - o.pay) + ' more out of your pocket today. It is only a deal if you will use it all and the bills are covered.');
      win(k); show(lines);
    }
    dc.addEventListener('input', function (e) {
      if (e.target === f('b', 'unit')) sameUnit = false;
      if (e.target === f('a', 'unit') && sameUnit) f('b', 'unit').value = e.target.value;
      run();
    });
    document.getElementById('dc-clear').addEventListener('click', function () {
      dc.querySelectorAll('input').forEach(function (i) { i.value = i.getAttribute('data-f') === 'qty' ? '1' : ''; });
      dc.querySelectorAll('select').forEach(function (s) { s.value = 'oz'; });
      sameUnit = true; run(); f('a', 'price').focus();
    });
    run();
  })();
  /* Get Help and Deals: mark the part that is open in the list beside it. */
  var picks = document.querySelectorAll('.nh-list .nh-tile[href^="#"]');
  function markPick() {
    picks.forEach(function (a) {
      if (location.hash && a.getAttribute('href') === location.hash) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if (picks.length) { markPick(); window.addEventListener('hashchange', markPick); }
  /* Short videos on the Get Help pages. module-video.js adds a button only where one is public. */
  if (/\/(need-help-today|addiction-help|unwanted-house-guest|veterans|car-repair-help)(\.html)?$/.test(location.pathname)) {
    var me = document.querySelector('script[src*="help.js"]'), v = document.createElement('script');
    v.src = '/module-video.js' + ((me && me.src.match(/\?v=[\w-]+/)) || [''])[0];
    document.head.appendChild(v);
  }
  /* The copy sw.js keeps on the phone, shown when there is no signal. */
  if (/\/need-help-today(\.html)?$/.test(location.pathname) && navigator.onLine === false) {
    var top = document.querySelector('.nh-in-wrap'), note = document.createElement('div'), says = document.createElement('p');
    note.className = 'nh-danger'; note.appendChild(says);
    says.textContent = 'You have no internet right now. This is the copy saved on your phone. You can still call these numbers if you have phone service.';
    if (top) top.insertBefore(note, top.firstChild);
  }
  var d = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  document.querySelectorAll('[data-today]').forEach(function (s) { s.textContent = d; s.classList.remove('lt-blank'); });
})();
