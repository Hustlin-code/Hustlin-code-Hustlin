/* ─────────────────────────────────────────────────────────
   © 2026 Hustlin' For You · hustlin.org · All rights reserved.
   Proprietary source code — unauthorized copying, reproduction,
   or redistribution of this file, in whole or in part, is
   prohibited without prior written permission.
   ─────────────────────────────────────────────────────────
   Hustlin' — Supabase Auth helper
   Requires (loaded before this file, on every page that uses it):
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>
     <script src="supabase-config.js"></script>
     <script src="app.js"></script>   (defines window.HFY)
   Adds window.HFY.auth = { ... }
   ───────────────────────────────────────────────────────── */
(function(){
  if(!window.supabase || !window.HFY_CONFIG){
    console.error('HFY.auth: supabase-js or HFY_CONFIG not loaded before auth.js');
    return;
  }
  // app.js defines window.HFY on course pages. Since 2026-12-16 the shared
  // nav also lazy-loads this file on pages that never load app.js (glossary,
  // calculators, guides) when a session exists, so only the one helper this
  // file needs is provided as a fallback here. The base path is read from the
  // nav's own "Log in" link, which stamp-nav already writes with the right
  // ../ depth for the page.
  if(!window.HFY) window.HFY = {};
  if(typeof window.HFY.homeHref !== 'function'){
    window.HFY.homeHref = function(path){
      var a = document.getElementById('hfy-nav-login');
      var base = a ? (a.getAttribute('href') || '').replace(/login\.html.*$/, '') : '/';
      return base + (path || 'index.html');
    };
  }

  const client = window.supabase.createClient(
    window.HFY_CONFIG.SUPABASE_URL,
    window.HFY_CONFIG.SUPABASE_ANON_KEY
  );
  window.HFY_SUPABASE = client;

  async function getSession(){
    const { data, error } = await client.auth.getSession();
    if(error){ console.error(error); return null; }
    return data.session || null;
  }

  async function getUser(){
    const session = await getSession();
    return session ? session.user : null;
  }

  async function signUp(email, password){
    return client.auth.signUp({ email, password });
  }

  async function signIn(email, password){
    return client.auth.signInWithPassword({ email, password });
  }

  // Absolute URL of the directory the current page lives in, trailing slash
  // included. Used instead of window.location.origin so the site keeps working
  // when it's served from a subdirectory (e.g. Live Server pointed at a parent
  // folder puts the site at /Hustlin-main/).
  function siteBase(){
    return window.location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
  }

  // ─── Google sign-in ──────────────────────────────────
  // Always returns the user to auth-callback.html — one fixed, clean URL that
  // is easy to whitelist in Supabase's Redirect URLs. The page the user should
  // actually land on is stashed in sessionStorage rather than smuggled through
  // the OAuth round trip as a query param, which keeps the redirect allow-list
  // simple and avoids wildcard-matching surprises with nested paths and
  // query strings.
  const OAUTH_REDIRECT_KEY = 'hfy_oauth_redirect';

  async function signInWithGoogle(redirectTarget){
    try{
      sessionStorage.setItem(OAUTH_REDIRECT_KEY, redirectTarget || 'index.html');
    }catch(e){ /* private browsing — we'll fall back to index.html */ }

    return client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: siteBase() + 'auth-callback.html' }
    });
  }

  // Where auth-callback.html should send the user once the session is live.
  function consumeOAuthRedirect(){
    let target = 'index.html';
    try{
      target = sessionStorage.getItem(OAUTH_REDIRECT_KEY) || target;
      sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
    }catch(e){ /* ignore */ }
    return safeRedirect(target);
  }

  // The one place a "where to next" value is trusted. It arrives in the URL
  // (login.html?redirect=...), so anyone can write it. Resolve it the way the
  // browser would, then allow only http(s) pages on this same site. That
  // rejects other sites, //host, /\\host and javascript: in one test.
  function safeRedirect(target){
    try{
      const u = new URL(target || 'index.html', window.location.href);
      if(/^https?:$/.test(u.protocol) && u.origin === window.location.origin) return u.href;
    }catch(e){ /* not a URL */ }
    return 'index.html';
  }

  async function signOut(){
    await client.auth.signOut();
  }

  // Sends a "reset your password" email. redirectTo must be an absolute
  // URL — Supabase appends its own recovery token as a URL fragment and
  // sends the user straight there, so it has to point at reset-password.html
  // regardless of which page (course folder or root) kicked this off.
  async function resetPasswordForEmail(email){
    return client.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password.html'
    });
  }

  // Sets a new password. Only works while the user has an active session —
  // either a normal signed-in session, or the temporary "recovery" session
  // Supabase establishes automatically when the user lands on
  // reset-password.html via the emailed link.
  async function updatePassword(newPassword){
    return client.auth.updateUser({ password: newPassword });
  }

  function onAuthChange(cb){
    client.auth.onAuthStateChange((_event, session) => cb(session, _event));
  }

  // Redirect helper: send the user to login, remembering where to come back to.
  function goToLogin(){
    const back = encodeURIComponent(window.location.href);
    window.location.href = window.HFY.homeHref('login.html') + '?redirect=' + back;
  }

  // ─── Seven-day sign-in limit ─────────────────────────
  // Nobody stays signed in more than 7 days after they logged in, however
  // often they visit (Adam, 2026-12-23). Supabase refreshes a session forever,
  // so the limit is enforced here. Until then the rule was "7 days away",
  // which a regular visitor never reached.
  //
  // The clock is the login time inside the session's own token (the "amr"
  // claim). It is set at login, per device, and survives every refresh.
  // last_sign_in_at is only the fallback: another device can move it.
  const MAX_SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  function signedInAt(session){
    try{
      const part = session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const amr = JSON.parse(atob(part)).amr || [];
      const times = amr.map(function(a){ return Number(a && a.timestamp) || 0; });
      const latest = Math.max.apply(null, times.concat(0));
      if(latest) return latest * 1000;
    }catch(e){ /* fall through */ }
    return Date.parse((session.user && session.user.last_sign_in_at) || '') || 0;
  }

  async function enforceSessionExpiry(){
    try{
      const session = await getSession();
      if(!session) return;
      const since = signedInAt(session);
      if(!since || (Date.now() - since) <= MAX_SESSION_MS) return;
      // This device only: a newer login on their phone is still inside its week.
      const { error } = await client.auth.signOut({ scope: 'local' });
      if(error) throw error;
    }catch(e){ console.error('HFY.auth: session expiry check failed', e); }
  }
  // A tab can stay open for days without reloading, so check on return too.
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden) enforceSessionExpiry();
  });

  // ─── Reset course progress ───────────────────────────
  // Clears local state and the account copy. The server delete is allowed by the "own progress/achievements
  // delete" RLS policies, so a user can only ever clear their own rows.
  const PROGRESS_KEYS = [
    'hfy_progress_v2',    // ticked steps + milestones (app.js)
    'hfy_wins_v1',        // earned module/stage/course badges (rewards.js)
    'hfy_streak_v1',      // day streak
    'hfy_stagemeta_v1'    // cached module counts per stage
  ];

  async function resetAllProgress(){
    PROGRESS_KEYS.forEach(function(k){
      try{ localStorage.removeItem(k); }catch(e){}
    });

    const user = await getUser();
    if(!user) return;   // signed out: local wipe is the whole story

    const { error: pe } = await client.from('progress').delete().eq('user_id', user.id);
    if(pe) throw pe;
    const { error: ae } = await client.from('achievements').delete().eq('user_id', user.id);
    if(ae) throw ae;
  }

  function injectAccountMenuStyles(){
    if(document.getElementById('hfy-account-extra-css')) return;
    const css = document.createElement('style');
    css.id = 'hfy-account-extra-css';
    css.textContent =
      '.hfy-account-item{display:block;width:100%;text-align:left;padding:9px 14px;background:none;' +
      'border:none;color:rgba(255,255,255,.72);font-size:.82rem;cursor:pointer;font-family:inherit}' +
      '.hfy-account-item:hover{background:rgba(255,255,255,.06);color:#fff}' +
      '.hfy-account-item:disabled{opacity:.5;cursor:default}' +
      '.hfy-account-note{padding:8px 14px;font-size:.75rem;line-height:1.45;' +
      'border-top:1px solid rgba(255,255,255,.08)}';
    document.head.appendChild(css);
  }

  // ─── Account nav — sign-in indicator + Sign Out ──────
  // Injected automatically into the shared nav on any page that loads
  // auth.js. No per-page markup needed.
  function initialsFor(user){
    const email = (user && user.email) || '';
    return email ? email[0].toUpperCase() : '?';
  }

  function closeAccountMenu(e){
    const el = document.getElementById('hfy-account');
    if(el && (!e || !el.contains(e.target))) el.classList.remove('open');
  }

  // Supabase fires onAuthStateChange once immediately on page load (event
  // 'INITIAL_SESSION') in addition to our own ready() call below, so two
  // overlapping calls to renderAccountNav() are expected. Both are async
  // (they await getUser() before checking for an existing element), so
  // without this lock they'd race past each other's "does #hfy-account
  // exist yet?" check and each build a duplicate. Sharing one in-flight
  // promise means the second caller just waits on the first's result.
  let renderInFlight = null;
  function renderAccountNav(){
    if(renderInFlight) return renderInFlight;
    renderInFlight = renderAccountNavImpl().finally(function(){ renderInFlight = null; });
    return renderInFlight;
  }

  async function renderAccountNavImpl(){
    // The account menu takes the "Log in" link's place in the nav's right
    // rail (upper right). Older layouts without the rail fall back as before.
    const host = document.querySelector('.nav-right') || document.querySelector('.nav-stages') || document.querySelector('.nav');
    if(!host) return;
    const loginLink = document.getElementById('hfy-nav-login');
    // Clean up any stray duplicates from before this lock existed (e.g. a
    // cached page load), keeping only the first.
    const existing = document.querySelectorAll('#hfy-account');
    for(let i=1;i<existing.length;i++) existing[i].remove();
    let wrap = existing[0] || null;
    const user = await getUser();

    if(!user){
      if(wrap) wrap.remove();
      if(loginLink) loginLink.hidden = false;
      return;
    }
    if(loginLink) loginLink.hidden = true;

    if(!wrap){
      wrap = document.createElement('div');
      wrap.id = 'hfy-account';
      wrap.className = 'hfy-account';
      wrap.innerHTML =
        '<button type="button" class="hfy-account-btn" id="hfy-account-toggle">' +
          '<span class="hfy-account-avatar"></span>' +
          '<span class="hfy-account-label">Account</span>' +
          '<span class="hfy-account-chevron">▾</span>' +
        '</button>' +
        '<div class="hfy-account-menu">' +
          '<div class="hfy-account-email"></div>' +
          '<button type="button" class="hfy-account-item hfy-account-password">Change password</button>' +
          '<button type="button" class="hfy-account-item hfy-account-reset">Reset course progress</button>' +
          '<div class="hfy-account-note" hidden></div>' +
          '<button type="button" class="hfy-account-signout">Sign Out</button>' +
        '</div>';
      host.appendChild(wrap);
      injectAccountMenuStyles();

      var note = wrap.querySelector('.hfy-account-note');
      function say(msg, tone){
        note.textContent = msg;
        note.hidden = false;
        note.style.color = tone === 'bad' ? '#ff8080'
                         : tone === 'good' ? '#7dd87d'
                         : 'rgba(255,255,255,.55)';
      }

      wrap.querySelector('#hfy-account-toggle').addEventListener('click', function(e){
        e.stopPropagation();
        wrap.classList.toggle('open');
      });

      // ─── Change password ───
      // Sends them to change-password.html, which re-checks the current
      // password and calls updateUser() directly. This used to fire a recovery
      // email instead, but a signed-in user has no need to round-trip through
      // their inbox — and Supabase's built-in email sender is rate-limited
      // hard enough that the email frequently never arrived.
      wrap.querySelector('.hfy-account-password').addEventListener('click', function(){
        window.location.href = window.HFY.homeHref('change-password.html');
      });

      // ─── Reset course progress ───
      wrap.querySelector('.hfy-account-reset').addEventListener('click', async function(){
        var btn = this;
        if(!confirm(
          'Reset ALL course progress?\n\n' +
          'This clears every ticked step, every badge, and your streak — on this ' +
          'device and on your account.\n\n' +
          'Every course stays open. This cannot be undone.'
        )) return;
        btn.disabled = true;
        say('Resetting…');
        try{
          await resetAllProgress();
          say('Progress cleared. Reloading…', 'good');
          setTimeout(function(){ window.location.reload(); }, 900);
        }catch(err){
          console.error('progress reset failed', err);
          say('Could not reset on the server. Try again shortly.', 'bad');
          btn.disabled = false;
        }
      });

      wrap.querySelector('.hfy-account-signout').addEventListener('click', async function(){
        await signOut();
        window.location.reload();
      });
      document.addEventListener('click', closeAccountMenu);
    }

    wrap.querySelector('.hfy-account-avatar').textContent = initialsFor(user);
    wrap.querySelector('.hfy-account-email').textContent = user.email || '';
  }

  function ready(fn){
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(async function(){
    await enforceSessionExpiry();
    renderAccountNav();
  });

  onAuthChange(function(){ renderAccountNav(); });

  window.HFY.auth = {
    client, getSession, getUser, signUp, signIn, signOut, onAuthChange, goToLogin,
    renderAccountNav, resetPasswordForEmail, updatePassword,
    signInWithGoogle, consumeOAuthRedirect, safeRedirect, siteBase,
    resetAllProgress
  };

  // Tell anything that loaded before us (rewards.js, when the nav lazy-loads
  // this file) that auth is ready, so it can sync progress now.
  try{ document.dispatchEvent(new CustomEvent('hfy:auth-ready')); }catch(e){}
})();
