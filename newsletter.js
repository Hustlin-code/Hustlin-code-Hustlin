/* newsletter.js - the weekly email sign-up (2026-12-29, Adam's yes).
   footer.template.html loads it on every page. It does nothing unless the page has a
   <div class="hz-mail" data-hz-mail="name-of-page"></div>, or is a blog post or a course
   stage other than Stage 1, where it adds the box above the footer by itself, so a new post needs nothing.
   Every footer links to the homepage box, /#weekly-email.
   Addresses go to Kit, form 10402731 "Weekly email (website)". Kit emails one link; nobody is
   on the list until they click it, then Kit sends them to /?email=confirmed.
   NEVER put the box on Get Help, Addiction Help, House Guest, Car Repair or a crisis page.
   The Privacy Policy names Kit: change both together. */
(function () {
  'use strict';
  var FORM = 'https://app.kit.com/forms/10402731/subscriptions';
  var me = document.querySelector('script[src*="newsletter.js"]');
  var base = me ? me.src.replace(/newsletter\.js.*$/, '') : '/';

  function css() {
    if (document.getElementById('hz-mail-css')) return;
    var s = document.createElement('style'); s.id = 'hz-mail-css';
    s.textContent =
      '.hz-mail{scroll-margin-top:120px;background:#0A0A0A;padding:44px 20px;text-align:center;font-family:"Plus Jakarta Sans",system-ui,sans-serif}' +
      '.nh-in-wrap .hz-mail{background:none;padding:8px 0 30px}' +
      '.hz-mail-in{max-width:560px;margin:0 auto;box-sizing:border-box;background:#1B1B1B;border:1px solid rgba(240,192,48,.28);border-radius:18px;padding:34px 26px}' +
      '.hz-mail .hz-mail-h{font-size:clamp(1.5rem,5vw,2rem);line-height:1.2;font-weight:700;margin:0 0 12px;color:#fff}' +
      '.hz-mail .hz-mail-h span{color:#F0C030;white-space:nowrap}' +
      '.hz-mail p{color:#C9C9C9;font-size:1rem;line-height:1.6;margin:0 0 20px;max-width:none}' +
      '.hz-mail form{display:flex;gap:10px;margin:0}' +
      '.hz-mail input{flex:1;min-width:0;min-height:50px;box-sizing:border-box;border-radius:10px;border:1px solid #6b6b6b;background:#0A0A0A;color:#fff;font-size:1rem;padding:0 14px;font-family:inherit}' +
      '.hz-mail input::placeholder{color:#9a9a9a}' +
      '.hz-mail button{min-height:50px;border:0;border-radius:10px;background:#F0C030;color:#0A0A0A;font-weight:800;font-size:1rem;padding:0 22px;font-family:inherit;cursor:pointer}' +
      '.hz-mail button:hover{background:#FFE668}.hz-mail button[disabled]{opacity:.7;cursor:default}' +
      '.hz-mail input:focus-visible,.hz-mail button:focus-visible{outline:3px solid #FFE668;outline-offset:2px}' +
      '.hz-mail .hz-mail-s{color:#B0B0B0;font-size:.88rem;line-height:1.5;margin:14px 0 0}' +
      '.hz-mail .hz-mail-s a{color:#F0C030!important;text-decoration:underline}' +
      '.hz-mail .hz-mail-msg{margin:14px 0 0;color:#fff;font-weight:600}.hz-mail .hz-mail-msg:empty{display:none}' +
      '.hz-mail-toast{position:fixed;z-index:9999;left:16px;right:16px;top:124px;max-width:460px;margin:0 auto;background:#1B1B1B;color:#fff;border:2px solid #F0C030;border-radius:14px;padding:16px 52px 16px 18px;font:600 1rem/1.5 "Plus Jakarta Sans",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)}' +
      '.hz-mail-toast button{position:absolute;right:6px;top:6px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:1.4rem;cursor:pointer}' +
      '@media(max-width:520px){.hz-mail form{flex-direction:column}.hz-mail input{flex:none;width:100%}.hz-mail-in{padding:28px 18px}}' +
      '@media print{.hz-mail,.hz-mail-toast{display:none}}';
    document.head.appendChild(s);
  }

  function build(el) {
    if (el.querySelector('form')) return;
    css();
    el.setAttribute('data-no-listen', '');
    el.innerHTML =
      '<div class="hz-mail-in">' +
      '<h2 class="hz-mail-h">One email a week. <span>That\'s it.</span></h2>' +
      '<p>The new show, the new post, and one date you shouldn\'t miss.</p>' +
      '<form method="post" action="' + FORM + '">' +
      '<input type="email" name="email_address" required aria-label="Your email" placeholder="your@email.com" autocomplete="email">' +
      '<button type="submit">Sign me up</button></form>' +
      '<p class="hz-mail-msg" role="status"></p>' +
      '<p class="hz-mail-s">Free. Leave any time. We send one link to confirm first. <a href="' + base + 'privacy-policy.html">Privacy</a></p>' +
      '</div>';
    var form = el.querySelector('form'), btn = form.querySelector('button'), msg = el.querySelector('.hz-mail-msg');
    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;           // old browser: the plain form still posts
      e.preventDefault();
      var addr = form.querySelector('input').value.trim();
      btn.disabled = true; btn.textContent = 'Sending\u2026'; msg.textContent = '';
      var body = new FormData(); body.append('email_address', addr);
      fetch(FORM, { method: 'POST', headers: { Accept: 'application/json' }, body: body })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
          // Kit sometimes wants a quick "are you human" page first. Send them there.
          if (d.status === 'quarantined' && /^https:\/\/([a-z0-9-]+\.)*(kit|convertkit)\.com\//.test(d.url || '')) { location.href = d.url; return; }
          if (d.status !== 'success') throw new Error('status ' + d.status);
          form.style.display = 'none';
          msg.textContent = 'Check your email. Click the link in it and you\'re on the list. If you don\'t see it, look in spam.';
        })
        .catch(function (err) {
          // Never show success for a sign-up that failed.
          if (window.console) console.error('weekly email sign-up failed', err);
          btn.disabled = false; btn.textContent = 'Sign me up';
          msg.textContent = 'That didn\'t go through. Check the address and try again in a minute.';
        });
    });
  }

  function start() {
    // Blog posts and course stages add their own box. Not Stage 1 (Survive): people there are in a hard month.
    var auto = /\/blog\/[^/]+/.test(location.pathname) || /\/stage-[2-5]-(stabilize|rebuild|invest|wealth)(\.html)?$/.test(location.pathname) ||
      /\/(economics|fundamental-analysis|technical-analysis|trading-psychology)\/stage-/.test(location.pathname);
    if (auto && !document.querySelector('.hz-mail')) {
      var foot = document.querySelector('footer.hfy-footer');
      if (foot) { var d = document.createElement('div'); d.className = 'hz-mail'; d.setAttribute('data-hz-mail', 'post'); foot.parentNode.insertBefore(d, foot); }
    }
    [].forEach.call(document.querySelectorAll('.hz-mail[data-hz-mail]'), build);
    if (location.hash === '#weekly-email') { var w = document.getElementById('weekly-email'); if (w) setTimeout(function () { w.scrollIntoView({ block: 'center' }); }, 300); }
    if (/[?&]email=confirmed\b/.test(location.search)) {
      css();
      var t = document.createElement('div'); t.className = 'hz-mail-toast'; t.setAttribute('role', 'status');
      t.innerHTML = 'You\'re on the list. The email comes on Sundays.<button type="button" aria-label="Close">\u00d7</button>';
      t.querySelector('button').addEventListener('click', function () { t.remove(); });
      document.body.appendChild(t);
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
