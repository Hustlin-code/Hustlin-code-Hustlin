/* help.js — copy and print buttons, and the fill-in fields on
   letters-and-scripts.html. Nothing typed here is stored or sent. */
(function () {
  'use strict';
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
  /* Short videos on the Get Help pages. module-video.js adds a button only where one is public. */
  if (/\/(need-help-today|addiction-help|unwanted-house-guest)(\.html)?$/.test(location.pathname)) {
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
