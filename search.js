/* search.js — search.html. Runs entirely in the browser over
   search-index.js (built by tools/build-search-index.mjs). The words typed
   are kept after the # in the address, which browsers never send to a server.
   Results are written as text, never as markup. */
(function () {
  'use strict';
  var DOCS = window.HFY_SEARCH || [];
  var box = document.getElementById('sr-q'), list = document.getElementById('sr-list'), status = document.getElementById('sr-status');
  var ALIAS = {
    evicted: 'eviction', evict: 'eviction', fired: 'job unemployment', 'laid off': 'job unemployment', 'food stamps': 'snap',
    'food stamp': 'snap', ebt: 'snap', shutoff: 'utility', 'shut off': 'utility', electric: 'utility', 'power bill': 'utility',
    'light bill': 'utility', lights: 'utility', chex: 'chexsystems', felony: 'record prison', felon: 'record prison',
    parole: 'prison', probation: 'prison', widow: 'spouse', widower: 'spouse', 'section 8': 'voucher', 'garnished': 'garnishment',
    disabled: 'disability', stocks: 'stock', homeless: 'housing shelter', shelter: 'housing', broke: 'budget',
    hungry: 'food', groceries: 'food', retire: 'retirement', repo: 'repossession', repossessed: 'repossession'
  };
  var URGENT = /\b(rent|evict\w*|shut ?off|disconnect\w*|hungry|food|homeless|shelter|laid off|fired|lost (my )?job|unemploy\w*|garnish\w*|frozen|collector\w*|payday|help|emergency)\b/i;
  var CRISIS = /\b(suicid\w*|kill myself|end my life|self.?harm|want to die)\b/i;
  var STOP = { the: 1, and: 1, for: 1, how: 1, what: 1, can: 1, you: 1, with: 1, does: 1, are: 1, 'is': 1, my: 1, to: 1, a: 1, i: 1, 'do': 1, of: 1, on: 1, 'in': 1, me: 1, get: 1 };

  function words(q) {
    q = q.toLowerCase();
    var groups = [];
    Object.keys(ALIAS).forEach(function (k) {
      if (k.indexOf(' ') !== -1 && q.indexOf(k) !== -1) { groups.push([k].concat(ALIAS[k].split(' '))); q = q.replace(k, ' '); }
    });
    (q.match(/[a-z0-9$()]+/g) || []).forEach(function (w) {
      w = w.replace(/[$()]/g, '');
      if (w.length < 2 || STOP[w]) return;
      var alts = [w];
      if (ALIAS[w]) alts = alts.concat(ALIAS[w].split(' '));
      if (w.length > 4 && w.slice(-1) === 's') alts.push(w.slice(0, -1));
      groups.push(alts);
    });
    return groups;
  }
  /* Short words must match whole, or "snap" finds "snapshot". */
  function hit(text, w) {
    return new RegExp('[^a-z0-9]' + w + (w.length > 4 ? '' : 's?(?![a-z0-9])')).test(' ' + text);
  }
  function score(d, groups) {
    var total = 0;
    for (var i = 0; i < groups.length; i++) {
      var best = 0;
      groups[i].forEach(function (w, n) {
        var s = 0;
        if (hit(d._t, w)) s = d._t.indexOf(w) === 0 ? 16 : 12; else if (hit(d._h, w)) s = 5; else if (hit(d._d, w)) s = 4; else if (hit(d.w, w)) s = 1;
        if (n) s *= 0.8;
        if (s > best) best = s;
      });
      if (!best) return 0;          // every word has to match somewhere
      total += best;
    }
    return total + (d.b || 0);
  }
  DOCS.forEach(function (d) { d._t = d.t.toLowerCase().replace(/[()]/g, ''); d._h = (d.h || '').toLowerCase().replace(/[()]/g, ''); d._d = (d.d || '').toLowerCase().replace(/[()]/g, ''); });

  function item(kind, title, href, text, cls) {
    var li = document.createElement('li'); if (cls) li.className = cls;
    var k = document.createElement('span'); k.className = 'sr-kind'; k.textContent = kind;
    var a = document.createElement('a'); a.href = href; a.textContent = title;
    li.appendChild(k); li.appendChild(a);
    if (text) { var p = document.createElement('p'); p.textContent = text; li.appendChild(p); }
    return li;
  }
  function run() {
    var q = box.value.trim();
    list.textContent = '';
    try { history.replaceState(null, '', q ? '#q=' + encodeURIComponent(q) : location.pathname); } catch (e) {}
    if (!q) { status.textContent = ''; return; }
    if (CRISIS.test(q)) list.appendChild(item('Free, any time', 'Call or text 988', 'tel:988', 'The 988 Suicide & Crisis Lifeline. You can call or text, day or night. If you are in danger right now, call 911.', 'sr-help'));
    else if (URGENT.test(q)) list.appendChild(item('Need it today?', 'Need Help Today', 'need-help-today.html', 'Who to call, what to say and what to have ready, by problem.', 'sr-help'));
    var g = words(q), pinned = list.children.length > 0;
    var res = g.length ? DOCS.map(function (d) { return [score(d, g), d]; }).filter(function (r) { return r[0] > 0 && !(pinned && r[1].u === 'need-help-today.html'); })
      .sort(function (a, b) { return b[0] - a[0]; }) : [];
    var shown = res.slice(0, 20);
    shown.forEach(function (r) { list.appendChild(item(r[1].k, r[1].t, r[1].u, r[1].d)); });
    status.textContent = res.length ? (res.length > 20 ? 'Top 20 of ' + res.length + ' results' : res.length + (res.length === 1 ? ' result' : ' results'))
      : pinned ? '' : 'Nothing matched. Try one or two plain words, like "credit" or "bank account".';
  }
  var timer;
  box.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 160); });
  document.getElementById('sr-form').addEventListener('submit', function (e) { e.preventDefault(); run(); box.blur(); });
  function fromHash() {
    var m = /#q=([^&]*)/.exec(location.hash);
    if (m) { try { box.value = decodeURIComponent(m[1]); } catch (e) {} run(); }
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
  if (window.matchMedia && matchMedia('(min-width:900px)').matches) box.focus();
})();
