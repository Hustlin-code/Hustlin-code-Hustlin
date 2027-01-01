/**
 * =============================================================================
 *  course-shell.js — module navigation for every course stage page.
 * =============================================================================
 *
 *  WHAT THIS REPLACES
 *  ------------------
 *  selectModule / syncSidebar / addNextButtons / goToNextModule used to be
 *  copy-pasted into all 12 stage pages. They had already drifted into two
 *  dialects: the Financial Literacy pages tracked completion via .act-box OR
 *  .ms-row, the Technical Analysis pages only via .act-box. A fix applied to
 *  one dialect silently skipped the other half of the site.
 *
 *  The two are unified here on the Financial Literacy behaviour, which is a
 *  strict superset: it checks .act-box first and only falls back to .ms-row
 *  when a module has no .act-box at all. On a TA page (no .ms-row anywhere)
 *  the fallback evaluates to "not done" — identical to the old TA logic. So
 *  unifying changes nothing on TA pages and preserves the FL behaviour.
 *
 *  HOW A PAGE USES IT
 *  ------------------
 *  Set window.HFY_COURSE before loading this file, then load it:
 *
 *      <script>
 *        window.HFY_COURSE = {
 *          stage: 'stage2',            // HFY.restoreStage() key
 *          gate:  'stage2',            // HFY.isUnlocked() key; omit if free
 *          next: {                     // shown after the final module
 *            href: 'stage-3-rebuild.html',
 *            img:  '../assets/buttons/Rebuild.png',
 *            alt:  'Stage 3: Rebuild'
 *          },
 *          onReady: function () { calcTimeline(); }   // page-specific setup
 *        };
 *      </script>
 *      <script src="../course-shell.js"></script>
 *
 *  CONFIG REFERENCE
 *  ----------------
 *    stage     string  Progress key passed to HFY.restoreStage(). Omit to skip.
 *    gate      string  Unlock key for HFY.isUnlocked(). When set, the page
 *                      shows #lockedGate and hides #stageContent for users who
 *                      have not paid, and none of the init below runs.
 *    first     string  Module id opened on load. Default 'm1'.
 *    doneText  string  Message above the final-module CTA. Has a sane default.
 *    next      object  Final-module call to action, one of:
 *                        {href, img, alt}  → image "Next Stage" button
 *                        {href, label, title} → text button
 *                        {html: '...'}     → raw markup, escape hatch
 *                      Omit entirely for "last module, no CTA".
 *    onReady   fn      Runs after modules are wired. Put page-specific
 *                      calculator bootstrapping here.
 *
 *  Init is deferred to DOMContentLoaded so onReady can safely call functions
 *  defined in inline <script> blocks further down the page.
 *
 *  TWO WAYS IN
 *  -----------
 *  1. A directly-served stage page (stage-1-survive.html, disability-wealth-
 *     guide.html): the page sets HFY_COURSE, loads this file, and init() runs
 *     itself on DOMContentLoaded. Unchanged.
 *
 *  2. learn.html, the gated viewer: the lesson arrives from the course-content
 *     Edge Function LONG after DOMContentLoaded, and that function strips every
 *     <script src=...> tag — so this file is never carried in with the lesson
 *     and DOMContentLoaded has already fired by the time the modules exist.
 *     The viewer therefore loads this file up front and calls
 *     HFY_COURSE_SHELL.init() itself once the lesson is in the DOM.
 *
 *  This is what broke every course except the two that are still served as real
 *  pages: the viewer got the lesson markup but none of the behaviour that turns
 *  it into a course — no restoreStage (so no progress and no rewards), no
 *  visible first module, no Next Module buttons, no Next Stage CTA.
 *
 *  Two consequences for the code below:
 *    - CFG must be read INSIDE init(), not at IIFE time. In the viewer the
 *      lesson's inline script sets window.HFY_COURSE after this file has
 *      already been parsed, so a module-level snapshot is always {}.
 *    - init() must be idempotent and safe to call more than once, since the
 *      viewer may re-run it after a late progress sync.
 * =============================================================================
 */
(function () {
  'use strict';

  // Read at call time, never cached at parse time — see header.
  function cfg() { return window.HFY_COURSE || {}; }

  // True on learn.html, where the server has already decided access and the
  // lesson is injected asynchronously. Checked by filename AND by the presence
  // of the viewer's lesson mount point, so a clean-URL or index-style rewrite
  // of learn.html can't quietly turn the auto-init back on and race the fetch.
  var IN_VIEWER = /(^|\/)learn(\.html)?$/i.test(window.location.pathname) ||
                  !!document.getElementById('hfy-lesson');

  /* ------------------------------------------------------------ navigation */

  /**
   * Show one module, hide the rest, mirror the state into the sidebar, and
   * scroll the newly visible module to the top of the viewport.
   *
   * The scroll runs on EVERY call, not just on "Next Module" clicks. Sidebar
   * clicks — including jumping ahead to a module you have not reached yet —
   * swap visibility the same way, and without this the viewport stays where it
   * was for the previous (now hidden) module, leaving the reader on blank
   * space. The double requestAnimationFrame waits for the display swap to
   * finish laying out before measuring where to scroll.
   */
  /* ---------- "continue where you left off" (2026-12-16) -------------
     Remembers the last module opened, on this device only, so the homepage
     can offer "Pick up where you left off". Stores a link back plus plain
     labels read from the page; index.html validates the link and renders the
     labels as text. Nothing here is sent anywhere. */
  var PLACE_KEY = 'hfy_last_place';
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function rememberPlace(id) {
    try {
      var mod = document.getElementById(id);
      if (!mod || !mod.classList.contains('module')) return;
      var crumb = document.querySelector('.breadcrumb > span:last-child'), ban = document.querySelector('.stage-banner[data-page]');
      var head = document.querySelector('.stage-banner h1, .stage-banner h2');
      localStorage.setItem(PLACE_KEY, JSON.stringify({
        href: location.pathname + location.search + '#' + id,
        page: txt(crumb) || (ban && ban.getAttribute('data-page')) || txt(head),
        tag: txt(document.querySelector('.pg-type')),
        num: txt(mod.querySelector('.mod-num')),
        title: txt(mod.querySelector('.mod-title')),
        t: Date.now()
      }));
      var pages = JSON.parse(localStorage.getItem(PAGES_KEY) || '{}') || {};
      pages[pageKey()] = { id: id, t: Date.now() };
      localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
    } catch (e) {}
  }

  /* Per-page memory, so every stage and guide reopens where it was left.
     PLACE_KEY above is the single latest place, for the homepage card. */
  var PAGES_KEY = 'hfy_places_v1';
  function pageKey() { return location.pathname + location.search; }
  function savedModule() {
    try {
      var p = (JSON.parse(localStorage.getItem(PAGES_KEY) || '{}') || {})[pageKey()];
      if (!p || Date.now() - (p.t || 0) > 1000 * 60 * 60 * 24 * 180) return null;
      return moduleById(p.id);
    } catch (e) { return null; }
  }
  function moduleById(id) {
    var el = /^m\d+$/.test(id || '') ? document.getElementById(id) : null;
    return el && el.classList.contains('module') ? el : null;
  }
  function currentModule() {
    var el = document.querySelector('.module.cs-visible');
    return el ? el.id : null;
  }

  function showModule(id) {
    document.querySelectorAll('.course-main .module').forEach(function (m) {
      m.classList.toggle('cs-visible', m.id === id);
    });
    document.querySelectorAll('.cs-item').forEach(function (item) {
      item.classList.toggle('cs-active', item.getAttribute('data-cs') === id);
    });
  }

  /* fromHistory: true when the browser's Back/Forward asked for this module,
     so the move is not recorded a second time. */
  function selectModule(id, fromHistory) {
    var moved = currentModule() !== id;
    showModule(id);
    syncSidebar();

    /* Each module gets its own history entry and address: Back returns to the
       previous module, refresh stays put, and the link can be shared. */
    if (moved && fromHistory !== true && window.history && history.pushState) {
      try { history.pushState(null, '', '#' + id); } catch (e) {}
    }
    rememberPlace(id);

    var mod = document.getElementById(id);
    if (mod) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          mod.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      });
    }
  }

  /**
   * Mark a sidebar entry done when every activity in its module is done.
   * Modules score completion by .act-box; modules that have none fall back to
   * .ms-row. A module with neither is never "done", which is correct — there
   * is nothing in it to complete.
   */
  function syncSidebar() {
    document.querySelectorAll('.cs-item').forEach(function (item) {
      var mod = document.getElementById(item.getAttribute('data-cs'));
      if (!mod) return;

      var boxes = Array.from(mod.querySelectorAll('.act-box'));
      var allDone;
      if (boxes.length > 0) {
        allDone = boxes.every(function (b) { return b.classList.contains('done'); });
      } else {
        var rows = Array.from(mod.querySelectorAll('.ms-row'));
        allDone = rows.length > 0 && rows.every(function (r) { return r.classList.contains('done'); });
      }
      item.classList.toggle('cs-done', allDone || guideRead()[mod.id] === 1);
    });
  }

  /* ---------- guides: a module counts once its end has been on screen (2026-12-31) ----
     Courses tick off activities. Guides have none, so reaching the end is the tick.
     Kept in this browser only, like course progress. */
  var READ_KEY = 'hfy_guides_v1', readNow = null;
  function isGuide() { return !!document.getElementById('guideCircle'); }
  function readAll() { try { return JSON.parse(localStorage.getItem(READ_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function guideName() { return location.pathname.split('/').pop().replace(/\.html$/, ''); }
  function guideRead() {
    if (readNow === null) readNow = isGuide() ? (readAll()[guideName()] || {}) : {};
    return readNow;
  }
  function saveRead() {
    try { var all = readAll(); all[guideName()] = readNow; localStorage.setItem(READ_KEY, JSON.stringify(all)); } catch (e) {}
    drawRead(); syncSidebar();
  }
  function drawRead() {
    var c = document.getElementById('guideCircle'), t = document.getElementById('guideTxt');
    if (!c) return;
    var ids = moduleIds(), n = ids.filter(function (id) { return guideRead()[id] === 1; }).length;
    var pct = ids.length ? Math.round(n / ids.length * 100) : 0;
    c.style.strokeDashoffset = 207.3 - pct / 100 * 207.3;
    if (t) t.textContent = pct + '%';
  }
  function markRead(id) {
    if (isGuide() && guideRead()[id] !== 1) { readNow[id] = 1; saveRead(); }
  }
  var watching = false;
  function watchRead() {
    if (watching || !isGuide()) return;
    watching = true; drawRead();
    var r = document.getElementById('guideReset');
    if (r) r.addEventListener('click', function (e) { e.preventDefault(); readNow = {}; saveRead(); });
    if (!('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        /* Still there after a moment? Moving to the next module passes its end for an instant. */
        setTimeout(function () {
          var r = x.target.getBoundingClientRect(), m = x.target.closest('.module');
          if (r.height && r.top < window.innerHeight && r.bottom > 0) markRead(m.id);
        }, 1200);
      });
    });
    document.querySelectorAll('.course-main .next-mod-wrap').forEach(function (w) { o.observe(w); });
  }

  function goToNextModule(currentId) {
    markRead(currentId);
    var ids = moduleIds();
    var idx = ids.indexOf(currentId);
    if (idx === -1 || idx === ids.length - 1) return;
    selectModule(ids[idx + 1]);   // handles visibility swap + scroll together
  }

  function moduleIds() {
    return Array.from(document.querySelectorAll('.cs-item')).map(function (i) {
      return i.getAttribute('data-cs');
    });
  }

  /* -------------------------------------------------------- final-module CTA */

  /** Build the markup that closes out the last module of a stage. */
  function finalCta() {
    var CFG = cfg();
    var done = CFG.doneText || "That's the last module in this stage. Nice work.";
    var head = '<div class="next-mod-done">🎉 ' + done + '</div>';
    var next = CFG.next;

    if (!next) return head;
    if (next.html) return head + next.html;

    if (next.img) {
      return head +
        '\n        <a href="' + next.href + '" class="next-stage-btn-img">' +
        '\n          <span class="next-stage-btn-img-label">' + (next.label || 'Next Stage') + '</span>' +
        '\n          <img src="' + next.img + '" alt="' + (next.alt || '') + '">' +
        '\n        </a>';
    }
    // `alt` is the last fallback for the title. The Fundamental Analysis and
    // Trading Psychology pages were generated with {href, alt} and no image,
    // which lands here — without this they rendered a bare "Next" with an empty
    // title, so the reader got an unlabelled button at the end of every stage.
    return head +
      '\n        <a href="' + next.href + '" class="next-stage-btn">' +
      '\n          <span><span class="next-stage-btn-label">' + (next.label || 'Next Stage') + '</span>' +
      '<span class="next-stage-btn-title">' + (next.title || next.alt || '') + '</span></span>' +
      '<span class="next-stage-btn-arrow">→</span>' +
      '\n        </a>';
  }

  /**
   * Inject a "Next Module" button at the end of each module body, and the
   * stage-closing CTA at the end of the last one. Injected rather than written
   * into the HTML so adding or reordering a module needs no button edits.
   */
  function addNextButtons() {
    var ids = moduleIds();
    ids.forEach(function (id, idx) {
      var mod = document.getElementById(id);
      if (!mod) return;
      var body = mod.querySelector('.mod-body');
      if (!body || body.querySelector('.next-mod-wrap')) return;   // already built

      var wrap = document.createElement('div');
      wrap.className = 'next-mod-wrap';

      if (idx === ids.length - 1) {
        wrap.innerHTML = finalCta();
      } else {
        var nextTxt = document.querySelector('.cs-item[data-cs="' + ids[idx + 1] + '"] .cs-txt');
        var nextTitle = nextTxt ? nextTxt.textContent.trim() : 'Next Module';
        var btn = document.createElement('button');
        btn.className = 'next-mod-btn';
        btn.innerHTML = '<span><span class="next-mod-btn-label">Next Module</span>' +
                        '<span class="next-mod-btn-title">' + nextTitle + '</span></span>' +
                        '<span class="next-mod-btn-arrow">→</span>';
        btn.onclick = function () { goToNextModule(id); };
        wrap.appendChild(btn);
      }

      /* Previous, how many are left, and the whole list (2026-12-29). The list
         button is phones and tablets only: computers have it beside the lesson. */
      var row = document.createElement('div');
      row.className = 'mod-ways';
      var left = ids.length - 1 - idx;
      if (idx > 0) {
        var prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'mod-way';
        prev.textContent = '← Previous module';
        prev.onclick = function () { selectModule(ids[idx - 1]); };
        row.appendChild(prev);
      }
      if (document.querySelector('.course-sidebar')) {
        var all = document.createElement('button');
        all.type = 'button';
        all.className = 'mod-way mod-way-all';
        all.textContent = 'See all ' + ids.length + ' modules';
        all.onclick = function () { if (window.HFY && HFY.openModules) HFY.openModules(all); };
        row.appendChild(all);
      }
      if (left) {
        var more = document.createElement('span');
        more.className = 'mod-left';
        more.textContent = left === 1 ? '1 module left' : left + ' modules left';
        row.appendChild(more);
      }
      wrap.appendChild(row);
      body.appendChild(wrap);
    });
  }

  /* Opening a page is not reading it. A first visit only becomes "where you
     left off" after a real scroll, so a glance at another page does not
     replace the lesson someone is in the middle of. */
  function rememberOnceRead(id) {
    function onScroll() {
      if (currentModule() !== id) { window.removeEventListener('scroll', onScroll); return; }
      if (window.pageYOffset > 800) {
        window.removeEventListener('scroll', onScroll);
        rememberPlace(id);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* -------------------------------------------------------------------- init */

  var observing = false;
  var started = false;
  var openedOn = null;   // module shown before any move; Back to a bare URL lands here

  function init() {
    var CFG = cfg();

    // Legacy client-side gate. Only meaningful on a directly-served stage page.
    //
    // Inside the viewer the course-content Edge Function has already made the
    // real access decision server-side — if we're rendering a lesson at all,
    // this reader is entitled to it. Honouring `gate` here would let a stale
    // localStorage progress value hide content the server just approved, so
    // the viewer skips it entirely. (HFY.isUnlocked currently returns true
    // unconditionally anyway; this keeps that from silently mattering again if
    // FORCE_UNLOCK_ALL is ever turned off.)
    if (CFG.gate && !IN_VIEWER) {
      var gate = document.getElementById('lockedGate');
      var content = document.getElementById('stageContent');
      var unlocked = window.HFY && HFY.isUnlocked ? HFY.isUnlocked(CFG.gate) : true;

      if (gate) gate.style.display = unlocked ? 'none' : 'flex';
      if (content) content.style.display = unlocked ? '' : 'none';
      if (!unlocked) return;
    }

    // Restores ticked boxes and milestones, and emits the 'restored'
    // completion event that rewards.js listens for. This is the single line
    // whose absence took the wins system down inside the viewer.
    if (CFG.stage && window.HFY && HFY.restoreStage) HFY.restoreStage(CFG.stage);

    // Reveal the opening module, once. init() can run a second time after a
    // progress sync, and that must not move the reader. "Once" is a flag, not
    // "is a module showing": the seven guides ship m1 already visible in the
    // markup, so the old test skipped them and their #m3 links opened m1.
    //
    // Order: the address, then where this reader left off on this page, then
    // the opening module.
    //
    // A #module-id in the URL wins over CFG.first. That is what makes a
    // cross-stage crosslink land on the module it names instead of dumping the
    // reader at the top of the stage: stage-1-survive.html#m31 opens Module 02.
    if (!started) {
      var hashed = hashModule();
      var saved = hashed ? null : savedModule();
      var first = hashed || saved ||
                  document.querySelector('.module.cs-visible') ||
                  document.getElementById(CFG.first || 'm1') ||
                  document.querySelector('.course-main .module') ||
                  document.querySelector('.module');
      if (first) {
        started = true;
        openedOn = first.id;
        showModule(first.id);
        first.classList.add('cs-visible');
        if (hashed || saved) rememberPlace(first.id);
        else rememberOnceRead(first.id);
        if (hashed) requestAnimationFrame(function () {
          requestAnimationFrame(function () { hashed.scrollIntoView({ behavior: 'auto', block: 'start' }); });
        });
      }
    }

    installXrefHandlers();

    syncSidebar();
    addNextButtons();   // idempotent: skips any .mod-body already carrying a wrap
    watchRead();

    // Keep the sidebar honest when activity boxes are ticked anywhere on the
    // page — those toggle a class rather than firing an event we could listen
    // for directly. Guarded so repeat init() calls don't stack observers.
    if (!observing) {
      observing = true;
      new MutationObserver(function () { syncSidebar(); })
        .observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    }

    if (typeof CFG.onReady === 'function') {
      try { CFG.onReady(); }
      catch (e) { console.error('HFY_COURSE.onReady failed', e); }
    }
  }

  /* ---------- in-course crosslinks -----------------------------------
     The shell shows ONE module at a time, so a plain href="#m31" anchor
     points at a display:none element and does nothing at all. Every
     crosslink written by tools/crosslink-modules.mjs therefore carries
     data-mod="<module id>" alongside the href, and gets routed through
     selectModule here.

     The href stays a real URL on purpose — crawlers follow it, "open in
     new tab" works, and with JS off the link is still honest markup. */
  var xrefsInstalled = false;

  function hashModule() {
    var h = (window.location.hash || '').replace(/^#/, '');
    if (!/^m\d+$/.test(h)) return null;
    var el = document.getElementById(h);
    return el && el.classList.contains('module') ? el : null;
  }

  function installXrefHandlers() {
    if (xrefsInstalled) return;
    xrefsInstalled = true;

    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[data-mod]') : null;
      if (!a) return;
      // Let modified clicks (new tab, new window, download) behave normally.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var id = a.getAttribute('data-mod');
      var el = id && document.getElementById(id);
      if (!el || !el.classList.contains('module')) return;   // cross-page link — let it navigate
      e.preventDefault();
      selectModule(id);   // also updates the address
    });

    // Back/forward, and anyone pasting a #module URL into an open tab.
    function followAddress() {
      var el = hashModule() || (location.hash ? null : moduleById(openedOn));
      if (el && el.id !== currentModule()) selectModule(el.id, true);
    }
    window.addEventListener('popstate', followAddress);
    window.addEventListener('hashchange', followAddress);
  }

  /* Exposed globally: inline onclick="selectModule('m3')" attributes in the
     stage HTML call these by name, so they must stay on window. */
  window.selectModule = selectModule;
  window.syncSidebar = syncSidebar;
  window.goToNextModule = goToNextModule;
  window.addNextButtons = addNextButtons;

  /* The viewer's entry point. learn.js calls this once the lesson markup and
     the lesson's own inline script are both in the document. */
  window.HFY_COURSE_SHELL = { init: init, selectModule: selectModule };

  /* Lesson video + Listen button (2026-12-24). Loaded from here so every stage
     page and the viewer get it with no edits to the masters. It borrows this
     file's own ?v= token, so each deploy refreshes both. */
  (function () {
    var me = document.currentScript;
    /* The seven guides too (2026-12-27): module-video.js adds a button where a guide's video is public. */
    var GUIDE = /\/(starting-over-after-prison|recovering-from-divorce|after-financial-collapse|starting-late|disability-wealth-guide|death-of-a-spouse|retirement-withdrawal|how-to-use-ai|start-a-business)(\.html)?$/;
    if (!IN_VIEWER && !/\/stage-\d-/.test(window.location.pathname) && !GUIDE.test(window.location.pathname)) return;
    var s = document.createElement('script');
    s.src = '/module-video.js' + ((me && me.src.match(/\?v=[\w-]+/)) || [''])[0];
    s.async = true;
    document.head.appendChild(s);
  })();

  // On learn.html there is nothing to initialise at DOM ready — the lesson
  // hasn't been fetched yet, and HFY_COURSE doesn't exist. Wait to be called.
  if (IN_VIEWER) return;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
