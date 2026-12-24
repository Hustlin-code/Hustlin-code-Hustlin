/* feedback.js — the "Was this helpful?" box above the footer.
   Loaded by footer.template.html on every page; it shows itself only on pages
   someone reads or uses, never on sign-in, legal or index pages.

   OFF until the database side exists. To turn it on: run
   supabase/page-feedback.sql once in the Supabase SQL editor, then set
   ON = true here and ship. While it is off nothing appears and nothing is sent.

   What is sent: the page path, yes or no, and an optional note. No name, email
   or device id. Answers land in public.page_feedback. */
(function () {
  'use strict';
  var ON = false;
  var URL_ = 'https://zddtobudaxyrndjgvhfd.supabase.co/rest/v1/rpc/submit_page_feedback';
  // Public anon key, the same one supabase-config.js ships.
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkZHRvYnVkYXh5cm5kamd2aGZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTkxNTAsImV4cCI6MjEwMDI5NTE1MH0.anaXZp2dikH5mnIJVLOkRgWMpkss3YlyKQy9Ma22lL4';
  var path = location.pathname.replace(/\/$/, '/index.html');
  var SKIP = /\/(index|404|learn|library|login|signup|search|symbol-check|auth-callback|(forgot|reset|change)-password|privacy-policy|terms-of-service|dmca|contact|about|blog|work-with-us)\.html$/;
  var foot = document.querySelector('.hfy-footer');
  if (!ON || !foot || SKIP.test(path)) return;
  var seen = 'hfy_fb_' + path;
  try { if (sessionStorage.getItem(seen)) return; } catch (e) {}

  function send(yes, note) {
    return fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ p_page: path.toLowerCase(), p_helpful: yes, p_note: note || null })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  var es = document.documentElement.lang === 'es';
  var W = es
    ? { q: '¿Le ayudó esta página?', y: 'Sí', n: 'No', a: '¿Qué estaba buscando? (opcional)', t: 'No escriba su nombre, teléfono ni números de cuenta.', s: 'Enviar', k: 'Gracias.', f: 'No se pudo enviar. Escríbanos a info@hustlin.org.' }
    : { q: 'Was this helpful?', y: 'Yes', n: 'No', a: 'What were you looking for? (optional)', t: 'Please leave out your name, phone and account numbers.', s: 'Send', k: 'Thank you.', f: 'That did not send. You can email info@hustlin.org instead.' };
  function el(t, s, c) { var n = document.createElement(t); if (s) n.textContent = s; if (c) n.className = c; return n; }
  var box = el('section', '', 'hfy-fb'), q = el('p', W.q, 'hfy-fb-q'), row = el('div', '', 'hfy-fb-row');
  box.setAttribute('aria-label', W.q); q.setAttribute('aria-live', 'polite');
  box.appendChild(q); box.appendChild(row);
  function done(p) {
    row.textContent = '';
    p.then(function () { q.textContent = W.k; try { sessionStorage.setItem(seen, '1'); } catch (e) {} }, function () { q.textContent = W.f; });
  }
  function ask() {
    q.textContent = W.a; row.textContent = '';
    var form = el('form', '', 'hfy-fb-form'), i = el('textarea'), h = el('p', W.t, 'hfy-fb-t'), b = el('button', W.s, 'hfy-fb-b');
    i.maxLength = 500; i.rows = 2; i.setAttribute('aria-label', W.a); b.type = 'submit';
    form.appendChild(i); form.appendChild(h); form.appendChild(b); row.appendChild(form); i.focus();
    form.addEventListener('submit', function (e) { e.preventDefault(); done(send(false, i.value.trim())); });
  }
  [[W.y, function () { done(send(true)); }], [W.n, ask]].forEach(function (x) {
    var b = el('button', x[0], 'hfy-fb-b'); b.type = 'button'; b.addEventListener('click', x[1]); row.appendChild(b);
  });
  foot.parentNode.insertBefore(box, foot);
})();
