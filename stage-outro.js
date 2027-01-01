/**
 * =============================================================================
 *  stage-outro.js — share bar, stage-completion celebration, account prompt
 *                   and the course cross-sell panel, for every course stage.
 * =============================================================================
 *
 *  WHAT IT DOES
 *  ------------
 *  Two injected pieces, both built here rather than pasted into eleven stage
 *  files (see course-shell.js for why that mattered last time):
 *
 *    1. A persistent SHARE BAR under the lesson (moved from above it 2026-12-24). Always visible, on every
 *       stage, because the ask is "tell a friend", not "tell a friend if you
 *       happen to finish".
 *
 *    2. A STAGE OUTRO that appears only once the reader has actually finished
 *       every action step in the stage. It carries, in order:
 *         - congratulations (they earned it, say so)
 *         - a second share prompt, now that they have proof it was worth it
 *         - a SOFT account prompt — nothing is gated, there is a dismiss link,
 *           and it never reappears once dismissed or once a session exists
 *         - the full course catalogue, matching index.html
 *
 *  WHY COMPLETION IS COMPUTED HERE
 *  -------------------------------
 *  app.js drives #stageCompleteBanner, but renderStageComplete() only reveals
 *  that banner when a NEXT stage exists — so on Stage 5, the last stage of the
 *  course, it never fires. Keying the outro off that element would mean the one
 *  reader who finished the entire program is the only one who never gets
 *  congratulated. So completion is derived directly from the action boxes, the
 *  same signal course-shell.js uses for the sidebar.
 *
 *  ROOT-ABSOLUTE LINKS
 *  -------------------
 *  Stage markup lives in two places at once: the master under
 *  "Financial Literacy Course/" (served inside learn.html, at the site root)
 *  and the generated public copy at the root. Relative paths therefore have to
 *  survive both. Everything injected here uses root-absolute "/..." paths,
 *  which are correct from either location and need no de-nesting pass.
 *
 *  DEPENDENCIES
 *  ------------
 *  None. Deliberately. It reads localStorage directly rather than requiring
 *  auth.js, which is not loaded on stage pages.
 * =============================================================================
 */
(function () {
  'use strict';

  var DISMISS_KEY = 'hfy_outro_account_dismissed_v1';

  // True on learn.html, where the lesson is fetched and injected long after
  // DOM ready. Detected the same two ways course-shell.js detects it — by
  // filename and by the viewer's lesson mount point — so a clean-URL rewrite
  // cannot quietly re-enable the auto-init and have it run against an empty
  // page. In the viewer, learn.js calls HFY_STAGE_OUTRO.init() instead, once
  // the lesson has actually landed.
  var IN_VIEWER = /(^|\/)learn(\.html)?$/i.test(window.location.pathname) ||
                  !!document.getElementById('hfy-lesson');
  /* ── PER-PAGE OVERRIDES (added 2026-08-10) ───────────────────────────────
     These were hardcoded to the financial literacy course, which was correct
     while the share bar only ever appeared on course stages. The six
     situation guides now want the same bar, and a guide about coming home
     from prison must not post the sentence written for a budgeting course —
     the copy IS the feature, and a share that describes the wrong page is
     worse than no share at all.

     Read from data-* on <body>, so a page opts in by declaring what it is
     rather than by this file growing a list of pages. Defaults are unchanged,
     so every existing course stage behaves exactly as before.

     data-share-only tells this script to build the share bar and stop. The
     outro below congratulates you for finishing a STAGE, prompts for an
     account and cross-sells the course catalogue — all correct on a stage,
     all wrong at the end of a guide about losing your spouse. */
  var BODY_DATA   = (document.body && document.body.dataset) || {};
  var SHARE_URL   = BODY_DATA.shareUrl  || 'https://hustlin.org/financial-literacy.html';
  var SHARE_TEXT  = BODY_DATA.shareText || "I'm taking Hustlin's free financial literacy course — 5 stages, no cost, no account. If you're trying to get your money right, start here:";
  var SHARE_LEAD  = BODY_DATA.shareLead || 'Somebody you know needs this.';
  var SHARE_SUB   = BODY_DATA.shareSub  || 'The whole course is free. Send it to one person.';
  var SHARE_ONLY  = 'shareOnly' in BODY_DATA;

  /* --------------------------------------------------------------- helpers */

  // The lead and sub come from page markup now, so they go through the same
  // escaping as anything else injected as innerHTML.
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** Cheap session check that does not require auth.js to be on the page. */
  function hasSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return true;
      }
    } catch (e) { /* private mode — treat as signed out */ }
    return false;
  }

  function dismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  /** Stage number and name, read from the page rather than configured twice. */
  function stageInfo() {
    var key = (window.HFY_COURSE && window.HFY_COURSE.stage) || '';
    var m = /(\d+)/.exec(key);
    var num = m ? parseInt(m[1], 10) : 0;
    var names = { 1: 'Survive', 2: 'Stabilize', 3: 'Rebuild', 4: 'Invest', 5: 'Build Wealth' };
    return { num: num, name: names[num] || '', last: num === 5 };
  }

  /**
   * Complete = every module in the stage is ticked.
   *
   * This scores module by module rather than counting every .act-box on the
   * page, because that is exactly what course-shell.js's syncSidebar() does:
   * a module uses its .act-box elements if it has any, and only falls back to
   * .ms-row when it has none. Several modules in Stages 4 and 5 carry only
   * .ms-row, so a flat .act-box sweep would call the stage finished while the
   * sidebar still showed those modules unticked — the outro would fire early
   * and contradict the ticks the reader is looking at.
   *
   * A module with neither kind of activity is skipped, not failed: there is
   * nothing in it to complete, and treating it as outstanding would mean the
   * outro could never fire on a stage that contains one.
   */
  function isComplete() {
    var mods = document.querySelectorAll('.course-main .module');
    if (!mods.length) return false;

    var scored = 0;
    for (var i = 0; i < mods.length; i++) {
      var items = mods[i].querySelectorAll('.act-box');
      if (!items.length) items = mods[i].querySelectorAll('.ms-row');
      if (!items.length) continue;          // nothing to complete — skip it
      scored++;
      for (var j = 0; j < items.length; j++) {
        if (!items[j].classList.contains('done')) return false;
      }
    }
    return scored > 0;
  }

  /* ----------------------------------------------------------- share links */

  function shareHref(network) {
    var u = encodeURIComponent(SHARE_URL);
    var t = encodeURIComponent(SHARE_TEXT);
    switch (network) {
      case 'x':  return 'https://twitter.com/intent/tweet?text=' + t + '&url=' + u;
      case 'fb': return 'https://www.facebook.com/sharer/sharer.php?u=' + u;
      case 'sms':   return 'sms:?&body=' + t + '%20' + u;
      case 'email': return 'mailto:?subject=' + encodeURIComponent("A free financial course that's actually good")
                         + '&body=' + t + '%20' + u;
      /* Snapchat removed 2026-08-08. The Share Link plugin case lived here;
         if it comes back it is 'https://www.snapchat.com/scan?attachmentUrl='
         + u — `attachmentUrl` is the parameter that carries the link, and
         without it the Snap posts with no way back to us. */
      /* No Instagram case: it has no share link for outside pages. Following
         us is a separate thing and has its own line, followLine() below. */
      default: return SHARE_URL;
    }
  }

  function copyLink(btn) {
    var done = function () {
      var was = btn.innerHTML;
      btn.textContent = '✓ Link copied';
      btn.classList.add('is-copied');
      setTimeout(function () { btn.innerHTML = was; btn.classList.remove('is-copied'); }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SHARE_URL).then(done, function () { fallbackCopy(done); });
    } else {
      fallbackCopy(done);
    }
  }

  function fallbackCopy(done) {
    var ta = document.createElement('textarea');
    ta.value = SHARE_URL;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* nothing sensible left to do */ }
    document.body.removeChild(ta);
  }

  /* Line icons in the button's own color, like the footer. No emoji (2026-12-31). */
  var ICO = {
    copy:  '<path d="M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1-1"/>',
    text:  '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    x:     '<path d="M4 4l16 16M20 4L4 20"/>',
    fb:    '<path d="M14 21v-8h3l1-4h-4V7c0-1 1-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v8"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    up:    '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    doc:   '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    mind:  '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2 6-6 2 2-6z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18"/>'
  };
  function ico(k) { return '<svg class="hfy-si" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }

  function shareButtons(compact) {
    return '' +
      '<button type="button" class="hfy-share-btn hfy-share-copy" data-share="copy">' + ico('copy') + 'Copy link</button>' +
      '<a class="hfy-share-btn" href="' + shareHref('sms') + '">' + ico('text') + 'Text it</a>' +
      '<a class="hfy-share-btn" href="' + shareHref('x') + '" target="_blank" rel="noopener">' + ico('x') + 'Post on X</a>' +
      '<a class="hfy-share-btn" href="' + shareHref('fb') + '" target="_blank" rel="noopener">' + ico('fb') + 'Facebook</a>' +
      (compact ? '' : '<a class="hfy-share-btn" href="' + shareHref('email') + '">' + ico('email') + 'Email</a>');
  }

  /* Where to follow us, on its own line under the share buttons (2026-12-26).
     Same accounts and order as footer.template.html, index.html #follow and
     blog.html. Left off the pages people open in the middle of an emergency:
     nothing there should compete with the phone numbers. */
  var FOLLOW = [
    ['Instagram', 'https://www.instagram.com/hustlin_org/'],
    ['Facebook',  'https://www.facebook.com/profile.php?id=61591642476224'],
    ['YouTube',   'https://www.youtube.com/channel/UCBHWZIQw1GZ-BzJG8AF3J6A'],
    ['X',         'https://x.com/hustlin_org']
  ];
  var NO_FOLLOW = /\/(need-help-today|addiction-help|veterans|money-and-mental-health|unwanted-house-guest|car-repair-help|bitcoin-and-crypto)(\.html)?$/i;

  function followLine() {
    if (NO_FOLLOW.test(location.pathname)) return '';
    return '<p class="hfy-follow"><span>A little money help, every day:</span> ' +
      FOLLOW.map(function (f) {
        return '<a href="' + f[1] + '" target="_blank" rel="noopener">' + f[0] + '</a>';
      }).join(' ') + '</p>';
  }

  /* The QR block. Exists for the in-person case the buttons cannot cover:
     you are standing next to someone, they are not going to type a URL, and
     nobody wants to swap phone numbers over a course recommendation. They
     point a camera at your screen instead.

     Hidden below 560px on purpose (see the CSS): a phone is the device most
     likely to BE the screen being scanned, not the one doing the scanning,
     and the code would eat half the bar. */
  function qrBlock() {
    return '' +
      '<div class="hfy-share-qr">' +
        '<img src="/assets/qr-code.png" width="96" height="96" loading="lazy" decoding="async" ' +
             'alt="QR code linking to hustlin.org">' +
        '<span>Point a camera<br>at this</span>' +
      '</div>';
  }

  function wireShare(root) {
    var btn = root.querySelector('[data-share="copy"]');
    if (btn) btn.addEventListener('click', function () { copyLink(btn); });
  }

  /* ------------------------------------------------------------- share bar */

  function buildShareBar() {
    if (document.getElementById('hfyShareBar')) return;

    /* An explicit mount takes priority over the .course-layout anchor.
       ----------------------------------------------------------------------
       .course-layout only exists on course stages and the situation guides.
       Blog posts, the course sales pages and the hubs have no such element, so
       the bar had nowhere to go and buildShareBar() returned silently — a
       page that simply has no share bar and never says why.

       #hfyShareMount lets a page say exactly where it wants the bar instead
       of this file accumulating a list of per-layout anchors. If the mount is
       present the bar REPLACES it, so the placeholder never lingers in the
       DOM when something goes wrong. */
    var mount = document.getElementById('hfyShareMount');
    var anchor = mount || document.querySelector('.course-layout');
    if (!anchor || !anchor.parentNode) return;

    var bar = document.createElement('div');
    bar.className = 'hfy-sharebar';
    bar.id = 'hfyShareBar';
    bar.innerHTML =
      '<div class="hfy-sharebar-txt">' +
        '<strong>' + esc(SHARE_LEAD) + '</strong>' +
        '<span>' + esc(SHARE_SUB) + '</span>' +
      '</div>' +
      '<div class="hfy-sharebar-btns">' + shareButtons(true) + '</div>' +
      qrBlock() +
      followLine();

    if (mount) anchor.parentNode.replaceChild(bar, anchor);
    /* After the lesson, not before it (2026-12-24). On a phone the bar pushed
       Module 1 more than a screen down, and nobody shares what they have not
       read. The end-of-stage panel is inserted right after .course-layout, so
       it still lands above this bar. */
    else anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    wireShare(bar);
  }

  /* ----------------------------------------------------------- outro panel */

  function catalogueHTML() {
    var courses = [
      { href: '/technical-analysis.html',  ico: ico('up'), title: 'Technical Analysis',    desc: 'Charts, indicators, patterns, and a complete trading system with defined rules.', price: 'Free' },
      { href: '/fundamental-analysis.html',ico: ico('doc'), title: 'Fundamental Analysis',  desc: 'Financial statements, business quality, and calculating intrinsic value.',        price: 'Free' },
      { href: '/trading-psychology.html',  ico: ico('mind'), title: 'Trading Psychology',    desc: 'Cognitive biases, emotional discipline, and the mental game of money.',          price: 'Free' },
      { href: '/economics.html',           ico: ico('globe'), title: 'Economics for Traders', desc: 'Growth, inflation, rates, and the indicators that actually move markets.',       price: 'Free' }
    ];
    var cards = courses.map(function (c) {
      return '<a class="hfy-oc-card" href="' + c.href + '">' +
               '<span class="hfy-oc-ico">' + c.ico + '</span>' +
               '<span class="hfy-oc-price">' + c.price + ' · no account</span>' +
               '<span class="hfy-oc-title">' + c.title + '</span>' +
               '<span class="hfy-oc-desc">' + c.desc + '</span>' +
               '<span class="hfy-oc-go">Start free →</span>' +
             '</a>';
    }).join('');

    /* Copy leans on what they just demonstrated about themselves rather than
       on what the courses contain. Someone who ticked every action step
       through five stages has proven the expensive part — the finishing —
       and that is the argument, not the feature list. Since 2026-12-16 all
       four are free with no account, so the bundle card was removed and the
       cards say so up front. */
    return '' +
      '<div class="hfy-outro-sec">' +
        '<div class="hfy-outro-h3">You just proved you finish things. Keep going.</div>' +
        '<p class="hfy-outro-p">That was the part about keeping your head above water. These four are the part where money starts working for you instead of the other way round — and they are free too, every stage, no account. You already did the hard bit: almost nobody finishes a course. Reading a chart is easier than what you just did.</p>' +
        '<div class="hfy-oc-grid">' + cards + '</div>' +
        '<div class="hfy-oc-free">' +
          'Still free, still no account: ' +
          '<a href="/calculate-your-hustle.html">the calculators</a> · ' +
          '<a href="/disability-wealth-guide.html">Disability Wealth Guide</a> · ' +
          '<a href="/learn-the-lingo.html">Learn the Lingo</a>' +
        '</div>' +
      '</div>';
  }

  function accountHTML(info) {
    if (hasSession() || dismissed()) return '';
    var redirect = encodeURIComponent(location.pathname + location.search);
    return '' +
      '<div class="hfy-outro-sec hfy-outro-acct" id="hfyOutroAcct">' +
        '<div class="hfy-outro-h3">Save this so you never lose it</div>' +
        '<p class="hfy-outro-p">Right now your progress lives on this device only. Clear your browser, switch to your phone, get a new one — it is gone. A free account keeps every ticked box and every stage on all of them, and it is how we send you what we build next.</p>' +
        '<div class="hfy-outro-btns">' +
          '<a class="hfy-outro-cta" href="/signup.html?redirect=' + redirect + '">Create a free account</a>' +
          '<a class="hfy-outro-alt" href="/login.html?redirect=' + redirect + '">I already have one</a>' +
          '<button type="button" class="hfy-outro-skip" id="hfyOutroSkip">Not right now</button>' +
        '</div>' +
        '<div class="hfy-outro-fine">Free. No card. Nothing is locked either way — the course stays open whatever you choose.</div>' +
      '</div>';
  }

  function buildOutro() {
    if (document.getElementById('hfyStageOutro')) return;
    var anchor = document.querySelector('.course-layout');
    if (!anchor || !anchor.parentNode) return;

    var info = stageInfo();
    var head = info.last
      ? '🏆 That is the whole thing. All five stages, start to finish.'
      : '🏆 Stage ' + info.num + ': ' + info.name + ' — complete.';
    var sub = info.last
      ? 'Most people who open a financial course never finish one module. You finished every one. Nobody handed you that. You did the work, every action step, all the way through.'
      : 'You did not skim it — you ticked every action step in the stage. That is discipline, and discipline is the only thing this whole system actually runs on.';

    var el = document.createElement('div');
    el.className = 'hfy-outro';
    el.id = 'hfyStageOutro';
    el.setAttribute('aria-live', 'polite');
    el.innerHTML =
      '<div class="hfy-outro-crown">' +
        '<div class="hfy-outro-h1">' + head + '</div>' +
        '<p class="hfy-outro-lede">' + sub + '</p>' +
        '<div class="hfy-outro-stamp">That is why you are a true hustler. 100%</div>' +
      '</div>' +
      /* ORDER CHANGED 2026-08-09. Was: crown, share, account, catalogue —
         which put the only paid ask last, under two other asks, at the
         bottom of a panel that already runs several screens on a phone.
         Almost nobody reached it.

         The catalogue now comes straight after the crown, while the sense
         of having just finished something is still doing the work. Share
         and account still follow, because both are worth having and neither
         competes for the same decision: one is a referral, one is free. */
      catalogueHTML() +
      '<div class="hfy-outro-sec">' +
        '<div class="hfy-outro-h3">Now go put somebody else on</div>' +
        '<p class="hfy-outro-p">You just proved it works. One person you send this to is one person who does not pay a hundred dollars for the same information.</p>' +
        '<div class="hfy-outro-share">' + shareButtons(false) + '</div>' +
      '</div>' +
      accountHTML(info);

    anchor.parentNode.insertBefore(el, anchor.nextSibling);
    wireShare(el);

    var skip = document.getElementById('hfyOutroSkip');
    if (skip) {
      skip.addEventListener('click', function () {
        try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
        var box = document.getElementById('hfyOutroAcct');
        if (box) box.remove();
      });
    }
  }

  /* -------------------------------------------------------------------- run */

  var built = false;

  function check() {
    if (built) return;
    if (!isComplete()) return;
    built = true;
    buildOutro();
    var el = document.getElementById('hfyStageOutro');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * First pass must not scroll: a returning reader who already finished the
   * stage should land where they left off, not get yanked to the outro.
   */
  function initial() {
    buildShareBar();
    if (isComplete()) { built = true; buildOutro(); }
  }

  // The observer is attached once and only once. start() is re-entrant by
  // design — learn.js calls it after the lesson lands, and a stage page that
  // somehow fired DOM ready twice would call it again — and a second observer
  // on document.body would run check() twice for every class change on the
  // page, for no benefit.
  var observing = false;

  function start() {
    // Guides want the share bar and nothing else: no completion banner, no
    // account prompt, no course catalogue. buildShareBar is idempotent and
    // returns early if its anchor is missing, so this is safe anywhere.
    if (SHARE_ONLY) { buildShareBar(); return; }
    initial();
    if (observing) return;
    observing = true;
    // Action boxes toggle a class rather than firing an event, so watch for it.
    new MutationObserver(check).observe(document.body, {
      attributes: true, attributeFilter: ['class'], subtree: true
    });
  }

  if (!IN_VIEWER) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
  }

  // learn.html injects the lesson long after DOMContentLoaded — let it re-run.
  window.HFY_STAGE_OUTRO = { init: start };
})();
