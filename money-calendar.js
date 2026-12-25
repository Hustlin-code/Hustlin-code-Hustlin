/* money-calendar.js - money-calendar.html. Filters the dates already printed in
   the page and lists the next few. Nothing picked is saved or sent. */
(function () {
  'use strict';
  var box = document.getElementById('mc-pick'), next = document.getElementById('mc-next'); if (!box) return;
  var n = new Date(), p = function (x) { return (x > 9 ? '' : '0') + x; }, today = n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
  var groups = [].slice.call(document.querySelectorAll('.mc-group'));
  document.querySelectorAll('.mc-dates li').forEach(function (li) { if (li.getAttribute('data-d') < today) li.classList.add('is-past'); });
  function el(t, s, c) { var e = document.createElement(t); if (s) e.textContent = s; if (c) e.className = c; return e; }
  function show() {
    var on = [].slice.call(box.querySelectorAll('input:checked')).map(function (i) { return i.value; }), rows = [];
    groups.forEach(function (g) {
      var mine = on.indexOf(g.getAttribute('data-g')) !== -1; g.hidden = on.length > 0 && !mine;
      if (mine) g.querySelectorAll('.mc-dates li').forEach(function (li) {
        if (li.getAttribute('data-d') >= today) rows.push([li.getAttribute('data-d'), g.querySelector('h2').textContent, li.querySelector('time').textContent, li.querySelector('p').textContent]);
      });
    });
    next.textContent = ''; if (!on.length) return;
    rows.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    next.appendChild(el('h3', rows.length ? 'Coming up next' : 'No more dates on this list yet'));
    var ul = el('ul', '', 'mc-dates');
    rows.slice(0, 5).forEach(function (r) { var li = el('li'), q = el('p'); q.appendChild(el('strong', r[1] + '. ')); q.appendChild(document.createTextNode(r[3])); li.appendChild(el('time', r[2])); li.appendChild(q); ul.appendChild(li); });
    next.appendChild(ul);
  }
  box.hidden = false; box.addEventListener('change', show); show();
})();
