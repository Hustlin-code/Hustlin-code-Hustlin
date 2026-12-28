/* holiday.js - a small holiday look for one week, then the normal site again (Adam, 2026-12-26).
   mobile.js loads it. The dates are worked out for every year, so nothing needs turning on or off.

   - WHEN: the 7 days that end on the holiday, midnight to midnight on the reader's clock (DAYS).
     If two weeks overlap, the nearer holiday wins.
     All 11 federal holidays, plus St. Patrick's Day, Easter and Halloween (Adam, 2026-12-26).
     It follows the holiday itself, not the "observed" weekday off.
   - WHAT: a thin row of drawings under the menu that scrolls away with the page, and on the homepage
     one line under the help with a useful link. Colors, fonts, logo and buttons never change.
   - WHERE: only pages in OK. Get Help, letters, grief, divorce, prison, addiction, Stage 1, blog posts,
     glossary terms, legal and sign-in pages stay plain. A new page stays plain until it is added.
   - Days with calm: 1 (MLK Day, Memorial Day, Juneteenth, Veterans Day) are respectful: fewer drawings,
     a dark line instead of a gold one, no jokes, no "Happy", no sale talk.
   - PREVIEW any day: add ?holiday=christmas (or newyear, mlk, presidents, stpatrick, easter, memorial,
     juneteenth, july4, labor, october, halloween, veterans, thanksgiving).
   - To turn it off, set ON = false. Nothing about the reader is stored or sent. */
(function () {
  'use strict';
  var ON = true, DAYS = 7;
  var OK = /^\/(index|learn|library|financial-literacy|economics|fundamental-analysis|technical-analysis|trading-psychology|stage-[2-5]-[a-z]+|(economics|fundamental-analysis|technical-analysis|trading-psychology)\/[^/]+|calculate-your-hustle|[a-z-]+-calculator|learn-the-lingo|blog|about|money-calendar|what-changed|my-plan|search)?(\.html)?$/;
  if (!ON || window.HFY_HOLIDAY || !OK.test(location.pathname)) return;
  window.HFY_HOLIDAY = true;

  /* Easter Sunday, Gregorian calendar */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  function fixed(m, d) { return function (y) { return new Date(y, m, d); }; }
  /* the nth weekday of a month: 0 is Sunday, months count from 0 */
  function nth(m, wd, n) { return function (y) { return new Date(y, m, 1 + (7 + wd - new Date(y, m, 1).getDay()) % 7 + (n - 1) * 7); }; }
  function lastMon(y) { return new Date(y, 4, 31 - (new Date(y, 4, 31).getDay() + 6) % 7); }

  /* w = width of one repeat. a = always drawn. b = the part that twinkles, if any. */
  var G = '#F0C030', R = '#E5352B', N = '#2DA02D', C = '#F6F1E4';
  function sag(n, step, col) { var s = 'M0 2'; for (var i = 0; i < n; i++) s += 'q' + step / 2 + ' 9 ' + step + ' 0'; return '<path d="' + s + '" fill="none" stroke="' + col + '" stroke-width="1.6"/>'; }
  function each(n, step, f) { var s = ''; for (var i = 0; i < n; i++) s += '<g transform="translate(' + (i * step + step / 2) + ' 6)">' + f(i) + '</g>'; return s; }
  function bulb(c) { return '<path d="M-2.5 0h5v4h-5z" fill="#6b6b6b"/><path d="M0 18C-6 14-5 4 0 4S6 14 0 18z" fill="' + c + '"/>'; }
  var star = 'M0-6 1.8-1.9 6-1.9 2.7.8 3.8 5 0 2.6-3.8 5-2.7.8-6-1.9-1.8-1.9z';
  var LOOK = {
    christmas: { day: fixed(11, 25), w: 176, a: function () { return sag(4, 44, '#3f6b3f') + each(4, 44, function (i) { return bulb([R, N, G, C][i]); }); },
      b: function () { return each(4, 44, function (i) { return i % 2 ? '' : '<circle cy="11" r="11" fill="' + [R, N, G, C][i] + '" opacity=".35"/>'; }); },
      hi: 'Merry Christmas.', say: 'Nobody who loves you needs you in debt for it.', go: 'Plan the next one a few dollars at a time', to: 'sinking-fund-calculator.html' },
    newyear: { day: fixed(0, 1), w: 220, a: function () { return each(5, 44, function (i) { var l = [6, 13, 3, 10, 7][i]; return '<path d="M0-6V' + l + '" stroke="' + G + '" stroke-width="1.2" opacity=".7"/><path transform="translate(0 ' + (l + 4) + ')" d="' + star + '" fill="' + (i % 2 ? '#C9C9C9' : G) + '"/>'; }); },
      b: function () { return each(5, 44, function (i) { return '<circle cx="' + (i % 2 ? 14 : -13) + '" cy="' + [5, 1, 12, 4, 14][i] + '" r="2" fill="' + (i % 2 ? G : '#C9C9C9') + '"/>'; }); },
      hi: 'Happy New Year.', say: 'SSI due January 1 always pays early, because it\u2019s a holiday. That money is January\u2019s.', go: 'See the payment dates', to: 'money-calendar.html' },
    mlk: { day: nth(0, 1, 3), calm: 1, w: 176, a: function () { return each(2, 88, function () { return '<path d="M-13 7C-9 3-5 4-2 7-3 1 1-4 8-6 7-1 6 3 4 7 7 5 10 5 13 7 9 8 8 13 1 14-4 14-7 12-9 9z" fill="' + C + '"/>'; }); },
      hi: 'Martin Luther King Jr. Day.', say: 'He marched for jobs and fair pay, too.', go: 'Check what your paycheck should come to', to: 'paycheck-calculator.html' },
    presidents: { day: nth(1, 1, 3), w: 132, a: function () { return sag(3, 44, '#8a8a8a') + each(3, 44, function (i) { return '<path transform="translate(0 9) scale(1.5)" d="' + star + '" fill="' + [R, '#fff', '#4A6FC4'][i] + '"/>'; }); },
      hi: 'Presidents Day.', say: 'At the big sales, \u201Cno interest if paid in full\u201D can turn into all of the interest at once.', go: 'Look up the fine print', to: 'learn-the-lingo.html' },
    stpatrick: { day: fixed(2, 17), w: 176, a: function () { return sag(4, 44, '#3f6b3f') + each(4, 44, function (i) { return i % 2 ? '<circle cy="9" r="8" fill="' + G + '"/><circle cy="9" r="5.5" fill="none" stroke="#9a7412" stroke-width="1.4"/>' : '<g fill="' + N + '"><circle cy="4" r="4.6"/><circle cx="-5" cy="10.5" r="4.6"/><circle cx="5" cy="10.5" r="4.6"/><path d="M-1 9h2l2 11H0z"/></g>'; }); },
      hi: 'Happy St. Patrick\u2019s Day.', say: 'Luck is nice. Ten dollars a week is a plan.', go: 'See what it adds up to', to: 'compound-interest-calculator.html' },
    memorial: { day: lastMon, calm: 1, w: 176, a: function () { return each(2, 88, function () { return '<path d="M0 10Q3 17 1 23" stroke="#4d7a45" stroke-width="1.8" fill="none"/><g fill="#D6342B"><circle cx="-4.5" cy="3" r="5.5"/><circle cx="4.5" cy="3" r="5.5"/><circle cy="8" r="5.5"/></g><circle cy="4.5" r="2.8" fill="#1a1005"/>'; }); },
      hi: 'Memorial Day.', say: 'Remembering the people who didn\u2019t come home, and the families who miss them.', go: 'VA and Social Security payment dates', to: 'money-calendar.html' },
    juneteenth: { day: fixed(5, 19), calm: 1, w: 176, a: function () { return each(2, 88, function (i) { return '<path d="M0-6 3 1 9-4 7 3.500 15 5 7.500 8 11 15 4 11.500 0 19-4 11.500-11 15-7.500 8-15 5-7 3.500-9-4-3 1z" fill="' + [R, '#3E63B8'][i] + '"/><path transform="translate(0 6.500) scale(.95)" d="' + star + '" fill="#fff"/>'; }); },
      hi: 'Juneteenth.', say: 'On June 19, 1865, word of freedom reached Galveston, Texas.', go: 'Free lessons on keeping what you earn', to: 'financial-literacy.html' },
    labor: { day: nth(8, 1, 1), w: 176, a: function () { return sag(4, 44, '#8a8a8a') + each(4, 44, function (i) { return i % 2 ? '<g transform="rotate(35 0 9)"><path d="M-2 6h4v13h-4z" fill="#C9C9C9"/><path d="M-5-1v5l3 3h4l3-3v-5l-3 3h-4z" fill="#C9C9C9"/></g>' : '<path d="M-9 12C-9-1 9-1 9 12z" fill="' + G + '"/><path d="M-2.500 2h5v10h-5z" fill="#c99a14"/><path d="M-12 12h24v3h-24z" fill="' + G + '"/>'; }); },
      hi: 'Happy Labor Day.', say: 'Look at one pay stub this week: your hours, your rate, your overtime.', go: 'Check the math', to: 'paycheck-calculator.html' },
    october: { day: nth(9, 1, 2), w: 176, a: function () { return sag(4, 44, '#7a5a2a') + each(4, 44, function (i) { return '<path d="M-6 7h12Q6 15 0 19-6 15-6 7z" fill="' + (i % 2 ? '#D98A1F' : '#B5651D') + '"/><path d="M-8 7C-8 1 8 1 8 7z" fill="#6b4a22"/><path d="M-1-2h2v5h-2z" fill="#6b4a22"/>'; }); },
      hi: 'There\u2019s a federal holiday Monday.', say: 'When the bank is closed, a payment can take an extra business day.', go: 'See the dates that matter', to: 'money-calendar.html' },
    veterans: { day: fixed(10, 11), calm: 1, w: 176, a: function () { return each(2, 88, function () { return '<path d="M-6-6h4V6h-4z" fill="' + R + '"/><path d="M-2-6h4V6h-4z" fill="#fff"/><path d="M2-6h4V6H2z" fill="#3E63B8"/><path transform="translate(0 13) scale(1.5)" d="' + star + '" fill="' + G + '"/>'; }); },
      hi: 'Veterans Day.', say: 'To everyone who served: thank you.', go: 'See VA payment dates', to: 'money-calendar.html' },
    easter: { day: easter, w: 176, a: function () { return sag(4, 44, '#8a8a6a') + each(4, 44, function (i) { var c = ['#F4B6C8', '#F6DD7A', '#A9D8B8', '#A9C9EE'][i]; return '<path d="M0 0C6 0 8 18 0 18S-6 0 0 0z" fill="' + c + '"/><path d="M-5 11l2.5-3L0 11l2.5-3L5 11" fill="none" stroke="#fff" stroke-width="1.6"/>'; }); },
      hi: 'Happy Easter.', say: 'The chocolate gets cheaper the day after. We don\u2019t make the rules.', go: 'Set a little aside for the next holiday', to: 'sinking-fund-calculator.html' },
    july4: { day: fixed(6, 4), w: 132, a: function () { return '<path d="M0 3h132" stroke="#8a8a8a" stroke-width="1.6"/>' + each(3, 44, function (i) { return '<path d="M-17-3h34L0 18z" fill="' + [R, '#fff', '#2B4C9B'][i] + '" stroke="#0A0A0A" stroke-opacity=".25"/>' + (i === 2 ? '<path transform="translate(0 4) scale(.8)" d="' + star + '" fill="#fff"/>' : ''); }); },
      hi: 'Happy Fourth of July.', say: 'When the bank is closed, a payment can take an extra business day.', go: 'See the dates that matter', to: 'money-calendar.html' },
    halloween: { day: fixed(9, 31), w: 176, a: function () { return sag(4, 44, '#6b5a3a') + each(4, 44, function (i) { return i % 2 ? '<path d="M0 6C2 2 3 3 3 5 7 1 12 2 15 6 11 5 9 8 8 11 5 8 2 9 0 13-2 9-5 8-8 11-9 8-11 5-15 6-12 2-7 1-3 5-3 3-2 2 0 6z" fill="#7A5BB0"/>' : '<path d="M-1.5 0h3v4h-3z" fill="' + N + '"/><ellipse cy="11" rx="10" ry="8" fill="#E8791E"/><path d="M-5.500 9l2-3 2 3zM1.500 9l2-3 2 3zM-6 12h12q-2 4-6 4t-6-4z" fill="#1a1005"/>'; }); },
      hi: 'Happy Halloween.', say: 'The scariest thing we know is still the fee on a payday loan.', go: 'Look up any word that spooks you', to: 'learn-the-lingo.html' },
    thanksgiving: { day: nth(10, 4, 4), w: 176, a: function () { return sag(4, 44, '#7a5a2a') + each(4, 44, function (i) { return '<g transform="rotate(' + [-14, 12, -6, 16][i] + ')"><path d="M0 0C9 5 8 13 0 19-8 13-9 5 0 0z" fill="' + ['#C8541C', G, '#8E3B1F', '#D98A1F'][i] + '"/><path d="M0 0v17M0 8l4-3M0 8l-4-3M0 13l3-3M0 13l-3-3" stroke="#3a1c08" stroke-opacity=".5" fill="none"/></g>'; }); },
      hi: 'Happy Thanksgiving.', say: 'The sales will still be there after you do the math. Four easy payments is still debt.', go: 'Check your budget first', to: 'budget-calculator.html' }
  };

  var ask = (/[?&]holiday=([a-z0-9]+)/.exec(location.search) || [])[1], now = new Date(), it = null;
  if (ask) it = LOOK[ask];
  else {
    for (var n = 0; n < DAYS && !it; n++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
      for (var k in LOOK) if (+LOOK[k].day(d.getFullYear()) === +d) it = LOOK[k];
    }
  }
  var nav = document.querySelector('nav.nav');
  if (!it || !nav) return;

  function pic(inner) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + it.w + '" height="30" viewBox="0 0 ' + it.w + ' 30">' + inner + '</svg>') + '")'; }
  var css = document.createElement('style');
  css.textContent =
    '.hol-strip,.hol-strip i{position:absolute;left:0;right:0;height:30px;pointer-events:none;background-repeat:repeat-x;background-position:50% 0}' +
    '.hol-strip{top:108px;z-index:5;overflow:hidden}.hol-strip i{top:0}' +
    '@media(max-width:900px){.hol-strip{top:76px}}@media(max-width:480px){.hol-strip{top:64px}.hol-strip,.hol-strip i{height:20px;background-size:auto 20px}}' +
    '.hol-strip i{animation:hol 2.8s ease-in-out infinite alternate}@keyframes hol{from{opacity:.15}to{opacity:1}}' +
    '.hol-note{background:#F0C030;color:#0A0A0A;text-align:center;padding:14px 20px;font-size:1rem;line-height:1.5}' +
    '.hol-note a{color:#0A0A0A;font-weight:700;text-decoration:underline;text-underline-offset:3px;display:inline-block;padding:10px 4px}' +
    '.hol-note.calm{background:#111;color:#F6F1E4;border-top:1px solid #5a4a1c;border-bottom:1px solid #5a4a1c}.hol-note.calm a{color:#F0C030}' +
    '.hol-note.hol-top{margin:108px 0 0;padding:8px 20px}.hol-top a{padding:6px 4px}.hol-top + .hp-hero{position:relative;padding-top:64px}.hp-hero>.hol-strip{top:0}' +
    '@media(min-width:1004px){.hol-top + .hp-hero{padding-top:44px}}@media(max-width:900px){.hol-note.hol-top{margin-top:76px}.hol-top + .hp-hero{padding-top:40px}}' +
    '@media(max-width:480px){.hol-note.hol-top{margin-top:64px;padding:8px 16px;font-size:.9rem;line-height:1.4}.hol-top + .hp-hero{padding-top:32px}}' +
    '@media(prefers-reduced-motion:reduce){.hol-strip i{animation:none}}@media print{.hol-strip,.hol-note{display:none}}';
  document.head.appendChild(css);

  var strip = document.createElement('div'); strip.className = 'hol-strip'; strip.setAttribute('aria-hidden', 'true');
  strip.style.backgroundImage = pic(it.a());
  if (it.b) { var tw = document.createElement('i'); tw.style.backgroundImage = pic(it.b()); strip.appendChild(tw); }
  document.body.appendChild(strip);

  var hero = document.querySelector('.hp-hero');
  if (hero) {
    var p = document.createElement('p'), s = document.createElement('strong'), a = document.createElement('a');
    p.className = 'hol-note' + (it.calm ? ' calm' : ''); p.setAttribute('data-no-listen', ''); s.textContent = it.hi; a.href = it.to; a.textContent = it.go;
    p.appendChild(s); p.appendChild(document.createTextNode(' ' + it.say + ' ')); p.appendChild(a);
    /* Right under the menu, so it is seen without scrolling (Adam, 2026-12-27). The drawings move below it. */
    p.classList.add('hol-top'); hero.parentNode.insertBefore(p, hero); hero.appendChild(strip);
  }
})();
