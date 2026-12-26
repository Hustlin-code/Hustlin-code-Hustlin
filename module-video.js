/* =============================================================================
   module-video.js: the lesson video on course modules.
   Loaded by course-shell.js, so every stage page and learn.html gets it.

   - The block between VIDEOS:START and VIDEOS:END is written by
     Scripts/Video Pipeline/engine/track.py. Do not edit it by hand.
   - YouTube's own click-to-play player is used on purpose. Autoplayed or
     scripted plays do not count as views, so do not swap in a thumbnail that
     starts the video for the reader.
   - The course shell shows one module at a time. The player is added when a
     module opens and removed when it closes, so only one ever loads.
   - The Listen button is separate: listen.js, on every page since 2026-12-26.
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
    '@media(max-width:600px){.mv-frame{width:auto;margin:0 -20px;border-radius:8px}}';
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

  /* ---------------------------------------------------------------- wiring */
  var shown = null;
  function close() {
    var old = document.querySelector('.mv'); if (old) old.remove();
  }
  function sync() {
    var mod = document.querySelector('.course-main .module.cs-visible');
    if (mod === shown && (!mod || mod.querySelector('.mv') || mod.hasAttribute('data-mv-none'))) return;
    close(); shown = mod;
    var k = stageKey(); if (!mod || !k) return;
    var key = k + '-' + mod.id, v = VIDEOS[key], body = mod.querySelector('.mod-body');
    if (!body || !v) { mod.setAttribute('data-mv-none', ''); return; }
    css();
    var box = document.createElement('div'); box.className = 'mv'; body.insertBefore(box, body.firstChild);
    addPlayer(box, v);
  }
  function start() {
    new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pagehide', close);
    sync();
  }
  window.HFY_VIDEO = { sync: sync, videos: VIDEOS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
