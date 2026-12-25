/* =============================================================================
   module-video.js: the lesson video and the Listen button on course modules.
   Loaded by course-shell.js, so every stage page and learn.html gets it.

   - The block between VIDEOS:START and VIDEOS:END is written by
     Scripts/Video Pipeline/engine/track.py. Do not edit it by hand.
   - YouTube's own click-to-play player is used on purpose. Autoplayed or
     scripted plays do not count as views, so do not swap in a thumbnail that
     starts the video for the reader.
   - The course shell shows one module at a time. The player is added when a
     module opens and removed when it closes, so only one ever loads.
   - Listen uses the voice built into the reader's own device. There are no
     audio files to rebuild, so it always reads the current text.
   ========================================================================== */
(function () {
  'use strict';
  if (window.HFY_VIDEO) return;

  /* VIDEOS:START */
  var VIDEOS = {
    "fl-1-m1": {
      "id": "cyP4E-k3RQ4",
      "t": "Opening a Bank Account When You've Been Locked Out"
    },
    "fl-1-m30": {
      "id": "sHMJacM9hbQ",
      "t": "Why We Hustle"
    }
  };
  /* VIDEOS:END */

  /* Modules that show Listen. Put 'all' in the list to turn it on everywhere. */
  var LISTEN = ['fl-1-m30'];

  var DIRS = { 'technical-analysis': 'ta', 'economics': 'econ', 'fundamental-analysis': 'fund', 'trading-psychology': 'psych' };
  function stageKey() {
    var p = location.pathname, q = new URLSearchParams(location.search);
    if (q.get('course') && q.get('stage')) return q.get('course') + '-' + q.get('stage');
    var m = p.match(/(?:\/([a-z-]+))?\/stage-(\d)-[a-z0-9-]+(?:\.html)?$/);
    if (!m) return null;
    return (DIRS[m[1]] || 'fl') + '-' + m[2];
  }

  var CSS_TEXT =
    '.mv{margin:22px 0 24px}' +
    '.mv-frame{position:relative;width:100%;aspect-ratio:16/9;background:#060606;border-radius:12px;overflow:hidden}' +
    '.mv-frame iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}' +
    '.mv-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}' +
    '.mv-bar.on{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:900;margin:0;padding:10px;background:#060606;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.35);flex-wrap:nowrap}' +
    '@media(max-width:600px){.mv-frame{width:auto;margin:0 -20px;border-radius:8px}}' +
    '.mv-btn{min-height:44px;padding:9px 18px;border:2px solid #060606;border-radius:10px;background:#F0C030;color:#060606;font:700 1rem/1.2 inherit;font-family:inherit;cursor:pointer}' +
    '.mv-btn.alt{background:#fff;min-width:64px}' +
    '.mv-btn:focus-visible{outline:3px solid #1F4FA3;outline-offset:2px}' +
    '.mv-now{background:#FFF3C4;box-shadow:0 0 0 6px #FFF3C4;border-radius:3px;color:#251F13}' +
    '::highlight(mv-word){background-color:#F0C030;color:#060606}';
  function css() {
    if (document.getElementById('mv-css')) return;
    var s = document.createElement('style'); s.id = 'mv-css'; s.textContent = CSS_TEXT;
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- player */
  /* Readers who opted out of tracking get YouTube's privacy-enhanced host. */
  function playerHost(done) {
    var full = 'https://www.youtube.com', quiet = 'https://www.youtube-nocookie.com', sent = false;
    function go(h) { if (!sent) { sent = true; done(h); } }
    if (navigator.globalPrivacyControl) return go(quiet);
    if (typeof window.__tcfapi !== 'function') return go(full);
    try {
      window.__tcfapi('getTCData', 2, function (d, ok) {
        if (!ok || !d) return go(quiet);
        if (d.gdprApplies === false) return go(full);
        go(d.purpose && d.purpose.consents && d.purpose.consents[1] ? full : quiet);
      });
    } catch (e) { go(quiet); }
    setTimeout(function () { go(quiet); }, 1500);
  }
  function addPlayer(box, v) {
    var f = document.createElement('div'); f.className = 'mv-frame'; box.insertBefore(f, box.firstChild);
    playerHost(function (host) {
      if (!f.isConnected) return;
      var i = document.createElement('iframe');
      i.title = 'Video: ' + v.t;
      i.loading = 'lazy';
      i.allowFullscreen = true;
      i.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen');
      i.referrerPolicy = 'strict-origin-when-cross-origin';
      i.src = host + '/embed/' + encodeURIComponent(v.id) + '?rel=0&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
      f.appendChild(i);
    });
  }
  function pausePlayer() {
    var i = document.querySelector('.mv-frame iframe');
    if (i && i.contentWindow) i.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":[]}', '*');
  }

  /* ---------------------------------------------------------------- listen */
  var synth = window.speechSynthesis, L = null, rates = [1, 1.25, 1.5];
  var SKIP = '.mv,.next-mod-wrap,.res-links,.actions > div:first-child,script,style,[aria-hidden="true"]';
  var BLOCK = 'h3,h4,p,li,td,.tip-lbl,.tip-txt,.act-txt';
  function blocks(body) {
    return Array.prototype.filter.call(body.querySelectorAll(BLOCK), function (e) {
      return !e.closest(SKIP) && !e.querySelector(BLOCK) && e.offsetParent !== null && /[a-z0-9]/i.test(e.textContent);
    });
  }
  /* Sentences keep their offset in the block, for word highlighting. Short
     pieces also avoid Chrome's habit of going silent on long ones. */
  function sentences(el) {
    var t = el.textContent, r = /[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S)|$)+/g, out = [], buf = null, m;
    while ((m = r.exec(t))) {
      if (buf && /[.!?]\S*$/.test(buf.s) === false) { buf.s += m[0]; }
      else { buf = { s: m[0], o: m.index }; out.push(buf); }
    }
    return out.filter(function (x) { return /[a-z0-9]/i.test(x.s); });
  }
  function voice() {
    var v = synth.getVoices().filter(function (x) { return /^en[-_]US/i.test(x.lang); });
    var want = [/Aria.*Natural/i, /Jenny.*Natural/i, /Samantha/i, /Ava/i, /Google US English/i, /Zira/i, /female/i];
    for (var i = 0; i !== want.length; i++) {
      var hit = v.filter(function (x) { return want[i].test(x.name); })[0];
      if (hit) return hit;
    }
    return v[0] || null;
  }
  function mark(el, from, len) {
    if (!(window.CSS && CSS.highlights && window.Highlight)) return;
    if (!el) { CSS.highlights.delete('mv-word'); return; }
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, at = 0, r = document.createRange(), open = false;
    while ((n = w.nextNode())) {
      var end = at + n.data.length;
      if (!open && end > from) { r.setStart(n, from - at); open = true; }
      if (open && end >= from + len) { r.setEnd(n, from + len - at); CSS.highlights.set('mv-word', new Highlight(r)); return; }
      at = end;
    }
  }
  function label() {
    if (!L) return;
    L.btn.textContent = L.on ? 'Pause' : (L.b || L.s ? 'Keep listening' : 'Listen to this lesson');
    L.btn.parentNode.classList.toggle('on', L.on);
    L.btn.setAttribute('aria-pressed', L.on ? 'true' : 'false');
  }
  function clearNow() { if (L && L.now) { L.now.classList.remove('mv-now'); L.now = null; } mark(null); }
  function speak() {
    if (!L || !L.on) return;
    var list = L.list, el = list[L.b];
    if (!el) { L.on = false; L.b = L.s = 0; clearNow(); label(); return; }
    var ss = sentences(el), s = ss[L.s];
    if (!s) { L.b++; L.s = 0; return speak(); }
    if (L.now !== el) {
      clearNow(); L.now = el; el.classList.add('mv-now');
      var r = el.getBoundingClientRect();
      if (r.top < 110 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    var u = new SpeechSynthesisUtterance(s.s), mine = ++L.run, me = L, v = voice();
    if (v) u.voice = v;
    u.lang = 'en-US'; u.rate = rates[L.r];
    u.onboundary = function (e) {
      if (me !== L || mine !== L.run || (e.name && e.name !== 'word')) return;
      var w = /^\S+/.exec(s.s.slice(e.charIndex)); if (w) mark(el, s.o + e.charIndex, w[0].length);
    };
    u.onend = function () { if (me === L && L.on && mine === L.run) { L.s++; speak(); } };
    u.onerror = function (e) { if (me === L && mine === L.run && e.error !== 'interrupted' && e.error !== 'canceled') { L.on = false; label(); } };
    L.u = u; synth.speak(u);
  }
  /* Android treats pause() as cancel(), so pausing stops and remembers the sentence. */
  function halt() { if (L) { L.on = false; L.run++; } if (synth) synth.cancel(); label(); }
  function addListen(box, body) {
    var bar = document.createElement('div'); bar.className = 'mv-bar';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mv-btn';
    var sp = document.createElement('button'); sp.type = 'button'; sp.className = 'mv-btn alt'; sp.textContent = '1x'; sp.setAttribute('aria-label', 'Reading speed');
    bar.appendChild(b); bar.appendChild(sp); box.appendChild(bar);
    L = { btn: b, list: blocks(body), b: 0, s: 0, r: 0, on: false, run: 0 };
    label();
    b.onclick = function () {
      if (L.on) return halt();
      pausePlayer(); synth.cancel(); L.on = true; label(); speak();
    };
    sp.onclick = function () {
      L.r = (L.r + 1) % rates.length; sp.textContent = rates[L.r] + 'x';
      if (L.on) { L.run++; synth.cancel(); speak(); }
    };
  }

  /* ---------------------------------------------------------------- wiring */
  var shown = null;
  function close() {
    if (synth && L) { halt(); clearNow(); }
    L = null;
    var old = document.querySelector('.mv'); if (old) old.remove();
  }
  function sync() {
    var mod = document.querySelector('.course-main .module.cs-visible');
    if (mod === shown && (!mod || mod.querySelector('.mv') || mod.hasAttribute('data-mv-none'))) return;
    close(); shown = mod;
    var k = stageKey(); if (!mod || !k) return;
    var key = k + '-' + mod.id, v = VIDEOS[key], body = mod.querySelector('.mod-body');
    var listen = synth && window.SpeechSynthesisUtterance && (LISTEN.indexOf(key) !== -1 || LISTEN[0] === 'all');
    if (!body || !(v || listen)) { mod.setAttribute('data-mv-none', ''); return; }
    css();
    var box = document.createElement('div'); box.className = 'mv'; body.insertBefore(box, body.firstChild);
    if (v) addPlayer(box, v);
    if (listen) addListen(box, body);
  }
  function start() {
    new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    if (synth && synth.getVoices) synth.getVoices();
    window.addEventListener('pagehide', close);
    sync();
  }
  window.HFY_VIDEO = { sync: sync, videos: VIDEOS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
