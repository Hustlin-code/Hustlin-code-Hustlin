/* =============================================================================
   listen.js: the Listen button, on every page that is meant to be read.
   Loaded by footer.template.html, so a new lesson, guide, post, glossary term
   or help page gets it by itself. Nothing has to be generated or turned on.

   - It uses the voice built into the reader's own device, so it always reads the
     words that are on the page right now.
   - Pages in REC also have a recording (assets/listen/). It plays only for a block
     whose words are exactly the ones recorded; a changed block, a missing file or no
     signal gets the device voice. On for everyone since 2026-12-31 (Adam's yes). The
     Privacy Policy describes both voices, so change both together. REC_ALL = false
     turns the recordings off, except on a page opened with ?bella=1.
   - Course stages, guides and learn.html show one module at a time: each module
     gets its own button (under the video, when module-video.js adds one).
   - need-help-today gets one button per problem, because nobody in trouble
     should have to sit through the other eight.
   - No button on tools, forms, letters to fill in, lists of links, legal or
     sign-in pages. To leave a page out, add it to NO_LISTEN. To leave out part
     of a page, put data-no-listen on it.
   - Each first press on a page or module adds 1 to that page's count for the day
     (supabase/listen-counts.sql). Nothing about the reader is sent or kept.
     To stop counting, set COUNT = false.
   - To turn it off everywhere, set ON = false.
   ========================================================================== */
(function () {
  'use strict';
  var ON = true, COUNT = true;
  var REC_ALL = true, REC = { 'need-help-today': 'get-help', 'stage-1-survive': 'survive' };
  var NO_LISTEN = /\/(index|404|library|links|email|login|signup|search|symbol-check|auth-callback|(forgot|reset|change)-password|privacy-policy|terms-of-service|dmca|contact|blog|work-with-us|learn-the-lingo|calculate-your-hustle|letters-and-scripts|handouts|hojas-para-imprimir|program-kit|money-calendar|deadline-finder|my-plan|sinking-fund-calculator)(\.html)?$/;
  var synth = window.speechSynthesis;
  var path = location.pathname.replace(/\/$/, '/index.html');
  if (!ON || window.HFY_LISTEN || !synth || !window.SpeechSynthesisUtterance || NO_LISTEN.test(path)) return;

  var es = /^es/i.test(document.documentElement.lang);
  var W = es
    ? { go: 'Escuchar', page: 'Escuchar esta página', stop: 'Pausa', more: 'Seguir escuchando', rate: 'Velocidad de lectura', close: 'Dejar de escuchar', none: 'Este navegador no puede leer en voz alta. Abra la página en Chrome o Safari.' }
    : { go: 'Listen', page: 'Listen to this page', lesson: 'Listen to this lesson', section: 'Listen to this section', article: 'Listen to this article', explain: 'Listen to this explanation', stop: 'Pause', more: 'Keep listening', rate: 'Reading speed', close: 'Stop listening', none: 'This browser can\'t read aloud. Open the page in Chrome or Safari.' };

  var CSS_TEXT =
    '.ls-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:18px 0 22px}' +
    '.mv + .ls-bar{margin-top:-12px}' +
    '.ls-bar.on{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:900;margin:0;padding:10px;background:#060606;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.35);flex-wrap:nowrap}' +
    '.ls-btn{min-height:44px;padding:9px 18px;border:2px solid #060606;border-radius:10px;background:#F0C030;color:#060606;font-family:inherit;font-size:1rem;line-height:1.2;white-space:nowrap;cursor:pointer}' +
    '.ls-btn.alt{background:#fff;min-width:64px}' +
    '.ls-btn.x{display:none;background:#060606;color:#fff;border-color:#5A5A5A;min-width:44px;padding:9px 12px}' +
    '.ls-bar.on .ls-btn.x{display:block}' +
    '.ls-btn:focus-visible{outline:3px solid #1F4FA3;outline-offset:2px}' +
    '.ls-msg{flex-basis:100%;margin:0;font-size:.95rem;color:#251F13}' +
    '.ls-now{background:#FFF3C4 !important;box-shadow:0 0 0 6px #FFF3C4;border-radius:3px;color:#251F13 !important}' +
    '.ls-now *{color:inherit !important}' +
    '::highlight(ls-word){background-color:#F0C030;color:#060606}' +
    '@media print{.ls-bar{display:none}}';
  function css() {
    if (document.getElementById('ls-css')) return;
    var s = document.createElement('style'); s.id = 'ls-css'; s.textContent = CSS_TEXT;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------- what gets read */
  var SKIP = 'script,style,svg,iframe,ins,nav,form,button,input,select,textarea,label,footer,[contenteditable="true"],[aria-hidden="true"],[data-no-listen],' +
    '.ls-bar,.mv,.next-mod-wrap,.res-links,.vid-section,.tool-card,.chk-dot,.ms-box,.tr-chart,.example-chart,.data-pull,.cyh-xlink,.mod-xref,.disc-top,' +
    '.pmeta,.pnext,.btn-a,.btn-b,.hfy-share-btn,.gls-rev,.gls-rel,.gls-next,.gls-src,.gls-toc,.cyh-link,.nh-tiles,.nh-row,.nh-noprint,.lt-fields,.lt-page,#hfyShareMount,.sh-back,.hfy-fb';
  function shownNow(e) {
    if (e.closest('details:not([open])') && !e.closest('summary')) return false;
    return e.checkVisibility ? e.checkVisibility() : e.offsetParent !== null;
  }
  function inline(e) { return /^(inline|contents|ruby)/.test(getComputedStyle(e).display); }
  /* The smallest blocks that hold words: a paragraph, a list item, a cell, a
     plain div with text in it. Read by layout, not by a list of class names,
     so a new kind of box on a page is read without a change here. */
  function blocks(root) {
    var out = [];
    (function walk(e) {
      if (e !== root && e.matches(SKIP)) return;
      if (!shownNow(e)) return;
      var kids = Array.prototype.filter.call(e.children, function (c) { return c.tagName !== 'BR' && !inline(c); });
      var own = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && /[a-z0-9]/i.test(n.data); });
      if (!kids.length || own) { if (/[a-z0-9\u00c0-\u024f]/i.test(e.textContent)) out.push(e); return; }
      Array.prototype.forEach.call(e.children, walk);
    })(root);
    return out;
  }
  /* What the voice says. Same length as the text on the page, so the word
     being spoken can still be found and highlighted. */
  function spoken(t) {
    return t.replace(/[\s\u00a0_]/g, ' ')
      .replace(/[\u2190-\u21ff\u00b7\u2022|]/g, ',')
      .replace(/[\u2300-\u27bf\u25a0-\u25ff\u2b00-\u2bff\ufe0f]/g, ' ')
      .replace(/[\ud83c-\ud83e][\udc00-\udfff]/g, '  ');
  }
  /* Sentences keep their offset in the block, for word highlighting. A period
     ends one only when a space follows, so $3,938.58 and HealthCare.gov stay
     whole. Long ones are cut at a comma, because Chrome goes silent on them. */
  var ABBR = /(?:^|[\s("\u201c])(?:St|a|p|m|EE|UU|Ud|Dr|Mr|Mrs|Ms|vs|No|Inc|Co|Corp|Jr|Sr|e\.g|i\.e|etc|approx|(?:[A-Z]\.)*[A-Z])\.$/;
  function sentences(el) {
    var t = spoken(el.textContent), out = [], from = 0, r = /[.!?]+["'\u201d\u2019)]*(?=\s)|$/g, m;
    while ((m = r.exec(t))) {
      var end = m.index + m[0].length, s = t.slice(from, end);
      if (m[0] && ABBR.test(s) && /^\s+\S/.test(t.slice(end))) continue;
      while (s.length > 240) {
        var cut = s.slice(0, 240).search(/[,;:\u2014][^,;:\u2014]*$/);
        if (cut < 60) cut = s.lastIndexOf(' ', 240);
        if (cut < 1) break;
        out.push({ s: s.slice(0, cut + 1), o: from }); from += cut + 1; s = s.slice(cut + 1);
      }
      out.push({ s: s, o: from }); from = end;
      if (!m[0]) break;
    }
    return out.filter(function (x) { return /[a-z0-9\u00c0-\u024f]/i.test(x.s); });
  }
  function voice() {
    var v = synth.getVoices().filter(function (x) { return (es ? /^es[-_](US|MX)/i : /^en[-_]US/i).test(x.lang); });
    if (es) return v[0] || null;
    var want = [/Aria.*Natural/i, /Jenny.*Natural/i, /Samantha/i, /Ava/i, /Google US English/i, /Zira/i, /female/i];
    for (var i = 0; i !== want.length; i++) {
      var hit = v.filter(function (x) { return want[i].test(x.name); })[0];
      if (hit) return hit;
    }
    return v[0] || null;
  }

  /* ------------------------------------------------------- recorded voice */
  /* list.json: { v, s: { card or module id: [[start, end, words], ...] } }, words as key() makes them. */
  var recDir = '', recList = null;
  function key(t) {
    t = t.trim().replace(/\s+/g, ' ');
    for (var h = 5381, i = 0; i !== t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return h.toString(36) + '.' + t.length;
  }
  function loadRec() {
    var d = REC[path.replace(/^.*\//, '').replace(/\.html$/, '')];
    if (!d || !window.fetch || !(REC_ALL || /[?&]bella=1(&|$)/.test(location.search))) return;
    recDir = '/assets/listen/' + d + '/';
    fetch(recDir + 'list.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { recList = j; }).catch(function () {});
  }
  /* Plays the recording of one block. False: there is none, so the device voice reads it. */
  function clip(x, el) {
    var rows = recList && x.id && recList.s[x.id], k, c = null, i;
    if (!rows || x.noRec || x.s) return false;
    for (k = key(el.textContent), i = 0; i !== rows.length; i++) if (rows[i][2] === k) { c = rows[i]; break; }
    if (!c) { if (x.a) x.a.pause(); return false; }
    var a = x.a, mine = ++x.run, last = -1, still = Date.now();
    if (!a) { a = x.a = new Audio(recDir + x.id + '.mp3?v=' + recList.v); a.preload = 'auto'; }
    clearTimeout(x.t); clearInterval(x.w); hush(); x.mid = true; label(x);
    /* A plain name on the lock screen, never the name of the problem. */
    if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: "Hustlin'" });
    function here() { return a.currentTime > c[0] - 0.6 && a.currentTime < c[1] - 0.1; }
    function seek() { if (!here()) a.currentTime = c[0]; }
    function off() { a.onerror = null; a.pause(); x.noRec = true; if (x.on && mine === x.run) speak(x); }
    a.onerror = function () { if (mine === x.run) off(); };
    a.playbackRate = rates[rate];
    if (a.readyState) seek(); else a.onloadedmetadata = function () { a.playbackRate = rates[rate]; if (mine === x.run) seek(); };
    if (a.paused) { var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (mine === x.run && e.name !== 'AbortError') off(); }); }
    x.w = setInterval(function () {
      if (!x.on || mine !== x.run) return;
      var t = a.currentTime;
      if (t !== last) { last = t; still = Date.now(); if (t > c[0] + 0.1 && !x.heard) heard(x); }
      if (a.ended || (t >= c[1] - 0.25 && t < c[1] + 3)) { x.run++; clearInterval(x.w); x.b++; x.s = 0; x.ss = null; speak(x); if (!x.on) a.pause(); }
      else if (!document.hidden && Date.now() - still > 8000) off();
    }, 100);
    return true;
  }

  /* --------------------------------------------------------------- reading */
  /* L is the bar that is reading, or was last. Only one reads at a time. */
  var L = null, bars = [], rates = [1, 1.25, 1.5], rate = 0, wake = null;
  /* works: a voice has really spoken on this page, so never say the browser can't. */
  var works = false, hushed = 0, plain = 0;
  /* Phones can drop a line that starts right after a cancel, so speak() leaves a short gap. */
  function hush() { if (synth.speaking || synth.pending) hushed = Date.now(); synth.cancel(); }
  function mark(el, from, len) {
    if (!(window.CSS && CSS.highlights && window.Highlight)) return;
    if (!el) { CSS.highlights.delete('ls-word'); return; }
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, at = 0, r = document.createRange(), open = false;
    while ((n = w.nextNode())) {
      var end = at + n.data.length;
      if (!open && end > from) { r.setStart(n, from - at); open = true; }
      if (open && end >= from + len) { r.setEnd(n, from + len - at); CSS.highlights.set('ls-word', new Highlight(r)); return; }
      at = end;
    }
  }
  function label(x) {
    x.btn.textContent = x.on ? W.stop : (x.b || x.s || x.mid ? W.more : x.text);
    /* Paused partway: the bar stays within reach instead of jumping back up the page. */
    x.bar.classList.toggle('on', !!(x.on || x.b || x.s || x.mid));
  }
  function clearNow(x) { if (x.now) { x.now.classList.remove('ls-now'); x.now = null; } mark(null); }
  /* A phone that goes dark stops talking, so the screen stays on while reading. */
  function awake(on) {
    if (!on) { if (wake) { wake.release().catch(function () {}); wake = null; } return; }
    if (wake || !navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (k) {
      if (L && L.on) { wake = k; k.addEventListener('release', function () { if (wake === k) wake = null; }); } else k.release();
    }).catch(function () {});
  }
  function stop(x) { x.on = false; x.run++; clearTimeout(x.t); clearInterval(x.w); if (x.a) x.a.pause(); hush(); awake(false); label(x); }
  function speak(x) {
    if (!x.on) return;
    var el = x.list[x.b];
    if (!el) { reset(x); return; }
    if (!x.ss) x.ss = sentences(el);
    var s = x.ss[x.s];
    if (!s) { x.b++; x.s = 0; x.ss = null; return speak(x); }
    if (x.now !== el) {
      clearNow(x); x.now = el; el.classList.add('ls-now');
      var r = el.getBoundingClientRect();
      if (r.top < 110 || r.bottom > innerHeight - 130) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (clip(x, el)) return;
    /* A voice that fails is dropped: second try uses the phone's own default voice, third leaves the language out too. */
    var u = new SpeechSynthesisUtterance(s.s), mine = ++x.run, v = plain ? null : voice(), t0 = 0, begun = false, seen = false, idle = 0;
    if (v) u.voice = v;
    if (plain < 2) u.lang = (v ? v.lang : (es ? 'es-US' : 'en-US')).replace('_', '-');
    u.rate = rates[rate];
    function next() { x.run++; clearInterval(x.w); x.tries = 0; x.s++; x.t = setTimeout(function () { speak(x); }, 30); }
    u.onstart = function () { if (mine === x.run) { begun = true; heard(x); } };
    u.onboundary = function (e) {
      if (mine !== x.run) return;
      begun = true; if (!x.heard) heard(x);
      if (e.name && e.name !== 'word') return;
      var w = /^\S+/.exec(s.s.slice(e.charIndex)); if (w) mark(el, s.o + e.charIndex, w[0].length);
    };
    u.onend = function () {
      if (!x.on || mine !== x.run) return;
      /* Some voices are listed but don't work: the line "ends" at once and never started. */
      if (!begun && Date.now() - t0 < s.s.length * 20) { fail(x); return; }
      if (!x.heard) heard(x);
      next();
    };
    u.onerror = function (e) {
      if (!x.on || mine !== x.run) return;
      if (e.error === 'not-allowed' && !works) noVoice(x); else fail(x);
    };
    x.u = u; clearTimeout(x.t); clearInterval(x.w);
    /* Phones don't always say that a line started or finished, so look twice a second and move on by ourselves. */
    function look() {
      if (!x.on || mine !== x.run) { if (mine === x.run) clearInterval(x.w); return; }
      if (document.hidden) return;
      var gone = Date.now() - t0, most = s.s.length * 130 / rates[rate] + 6000;
      if (synth.speaking || synth.pending) {
        idle = 0; seen = true;
        if (gone > (begun ? most : Math.max(most, 30000))) { if (begun || works) { synth.cancel(); hushed = Date.now(); next(); } else noVoice(x); }
        return;
      }
      idle++;
      if (begun || seen) { if (idle > 2 && (seen || gone > s.s.length * 95 / rates[rate] + 1500)) { if (begun || gone > s.s.length * 40) { if (!x.heard) heard(x); next(); } else fail(x); } }
      else if (idle > 5) fail(x);
    }
    var go = function () {
      if (!x.on || mine !== x.run) return;
      t0 = Date.now(); synth.speak(u); x.w = setInterval(look, 500);
    }, gap = 200 - (Date.now() - hushed);
    /* No timer when there is nothing to wait for: iPhones want the first line inside the tap. */
    if (gap > 0) x.t = setTimeout(go, gap); else go();
  }
  /* The line was dropped: try it twice more, then stop on that line, or say there is no voice. */
  function fail(x) {
    if (x.tries++ < 2) { plain = Math.max(plain, x.tries); synth.cancel(); hushed = Date.now(); speak(x); }
    else { x.tries = 0; if (works) stop(x); else noVoice(x); }
  }
  function heard(x) {
    var m = x.bar.querySelector('.ls-msg'); if (m) m.remove();
    if (!x.heard) tally();
    x.heard = works = true;
  }
  /* Adds 1 to this page's count, once a voice has really started. */
  var URL_ = 'https://zddtobudaxyrndjgvhfd.supabase.co/rest/v1/rpc/count_listen';
  // Public anon key, the same one supabase-config.js ships.
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkZHRvYnVkYXh5cm5kamd2aGZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTkxNTAsImV4cCI6MjEwMDI5NTE1MH0.anaXZp2dikH5mnIJVLOkRgWMpkss3YlyKQy9Ma22lL4';
  function tally() {
    if (!COUNT || location.hostname !== 'hustlin.org') return;
    var q = new URLSearchParams(location.search), mod = document.querySelector('.course-main .module.cs-visible');
    var p = path.replace(/\.html$/, '') + (q.get('course') ? '/' + q.get('course') + '-' + q.get('stage') : '');
    try {
      fetch(URL_, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
        body: JSON.stringify({ p_page: p.toLowerCase() + (mod ? '#' + mod.id : '') }) }).catch(function () {});
    } catch (e) {}
  }
  /* Some browsers inside other apps have the feature but no voice to use. */
  function noVoice(x) {
    reset(x);
    if (x.bar.querySelector('.ls-msg')) return;
    var p = document.createElement('p'); p.className = 'ls-msg'; p.setAttribute('role', 'status'); p.textContent = W.none; x.bar.appendChild(p);
  }
  /* Android treats pause() as cancel(), so pausing stops and remembers the sentence. */
  function play(x) {
    if (L && L !== x) reset(L);
    L = x;
    var own = document.querySelector('.mv-frame video');
    if (own) own.pause();
    var video = document.querySelector('.mv-frame iframe');
    if (video && video.contentWindow) video.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":[]}', '*');
    hush();
    if (!x.b && !x.s) x.list = x.get();
    x.on = true; x.tries = 0; label(x); awake(true); speak(x);
  }
  function reset(x) { stop(x); clearNow(x); x.b = x.s = 0; x.ss = null; x.mid = x.noRec = false; if (x.a && x.a.readyState) x.a.currentTime = 0; label(x); }
  function add(put, get, text) {
    css();
    var bar = document.createElement('div'); bar.className = 'ls-bar';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ls-btn';
    var sp = document.createElement('button'); sp.type = 'button'; sp.className = 'ls-btn alt'; sp.setAttribute('aria-label', W.rate);
    var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'ls-btn x'; cl.textContent = '\u00d7'; cl.setAttribute('aria-label', W.close);
    bar.appendChild(b); bar.appendChild(sp); bar.appendChild(cl);
    var x = { bar: bar, btn: b, sp: sp, get: get, text: text, list: [], ss: null, b: 0, s: 0, on: false, run: 0, tries: 0, now: null, heard: false, id: '', a: null, mid: false, noRec: false };
    sp.textContent = rates[rate] + 'x'; label(x); put(bar); bars.push(x);
    b.onclick = function () { if (x.on) stop(x); else play(x); };
    cl.onclick = function () { reset(x); b.focus({ preventScroll: true }); };
    sp.onclick = function () {
      rate = (rate + 1) % rates.length;
      bars.forEach(function (y) { y.sp.textContent = rates[rate] + 'x'; });
      if (x.on) { x.run++; hush(); speak(x); }
    };
    return x;
  }
  function removeAll() {
    bars.forEach(function (x) { if (x.on) stop(x); clearNow(x); x.bar.remove(); });
    bars = []; L = null;
  }

  /* ------------------------------------------------------ where it appears */
  /* Course stages, guides and learn.html: follows the module that is open. */
  var shown = null;
  function sync() {
    var mod = document.querySelector('.course-main .module.cs-visible');
    if (mod === shown && (!mod || mod.querySelector('.ls-bar'))) return;
    var body = mod && mod.querySelector('.mod-body');
    removeAll(); shown = mod;
    if (!body) return;
    var lesson = /\/stage-\d-|\/learn(\.html)?$/.test(path) || !!document.getElementById('guideCircle');
    add(function (bar) {
      var v = body.querySelector('.mv'); body.insertBefore(bar, v ? v.nextSibling : body.firstChild);
    }, function () { return blocks(body); }, lesson ? W.lesson : W.section).id = mod.id;
  }
  function page() {
    var q = function (s) { return document.querySelector(s); }, box;
    if (/\/need-help-today(\.html)?$|\/ayuda-hoy(\.html)?$/.test(path)) {
      loadRec();
      Array.prototype.forEach.call(document.querySelectorAll('.nh-card'), function (c) {
        var h = c.querySelector('h2'); if (!h || !c.querySelector('p')) return;
        add(function (bar) { h.parentNode.insertBefore(bar, h.nextSibling); }, function () { return blocks(c); }, W.go).id = c.id;
      });
    } else if ((box = q('.pw .pmeta'))) {
      add(function (bar) { box.parentNode.insertBefore(bar, box.nextSibling); }, function () { return blocks(box.parentNode); }, W.article);
    } else if ((box = q('article.gls-body') || q('article.cyh-art') || q('.nh-body .nh-in-wrap') || q('.ab-wrap'))) {
      add(function (bar) {
        var first = box.firstElementChild;
        /* Emergency numbers stay first on the page. */
        if (first && first.matches('.nh-danger')) first = first.nextElementSibling;
        else if (first && first.tagName === 'H2' && box.matches('.cyh-art')) first = first.nextElementSibling;
        box.insertBefore(bar, first);
      }, function () { return blocks(box); }, box.matches('.cyh-art') ? W.explain : W.page);
    }
  }
  function start() {
    if (synth.getVoices) synth.getVoices();
    window.addEventListener('pagehide', function () { if (L && L.on) stop(L); });
    if (document.querySelector('.course-main,#hfy-lesson')) {
      loadRec();
      new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      sync();
    } else {
      page();
      /* Get Help shows one part at a time: leaving a part stops its voice, so it never talks over the next one. */
      window.addEventListener('hashchange', function () { if (L && !L.bar.parentNode.getClientRects().length) reset(L); });
    }
  }
  window.HFY_LISTEN = { blocks: blocks, sentences: sentences, bars: function () { return bars; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
