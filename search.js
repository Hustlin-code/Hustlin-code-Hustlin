/* search.js — search.html, and the search window that opens over any page (mobile.js builds it
   and gives the form data-base; that one leaves the address alone and shows 8 results). Runs entirely in the browser over
   search-index.js (built by tools/build-search-index.mjs). The words typed
   are kept after the # in the address, which browsers never send to a server.
   Results are written as text, never as markup. */
(function () {
  'use strict';
  var DOCS = window.HFY_SEARCH || [];
  var box = document.getElementById('sr-q'), list = document.getElementById('sr-list'), status = document.getElementById('sr-status');
  var form = document.getElementById('sr-form'), base = form.getAttribute('data-base'), over = base !== null, MAX = over ? 8 : 20;
  var ALIAS = {
    evicted: 'eviction', evict: 'eviction', fired: 'job unemployment', 'laid off': 'job unemployment', 'food stamps': 'snap',
    'food stamp': 'snap', ebt: 'snap', shutoff: 'utility', 'shut off': 'utility', electric: 'utility', 'power bill': 'utility',
    'light bill': 'utility', lights: 'utility', chex: 'chexsystems', felony: 'record prison', felon: 'record prison',
    parole: 'prison', probation: 'prison', widow: 'spouse', widower: 'spouse', 'section 8': 'voucher', 'garnished': 'garnishment',
    disabled: 'disability', stocks: 'stock', homeless: 'housing shelter', shelter: 'housing', broke: 'budget',
    hungry: 'food', felonies: 'record prison', apartment: 'rent housing', overpayment: 'ssi',  groceries: 'food', retire: 'retirement', repo: 'repossession', repossessed: 'repossession'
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
  /* Common questions whose best answer uses different words than the question.
     First match wins and goes on top. Hrefs may carry a #section. */
  var BEST = [
    [/^(?!.*(pell|college|school|student|tuition|hous|home|rent|veteran|\bva\b)).*((business|start.?up|government|federal|free) .{0,12}grants?\b|grants? (for|to) .{0,20}(business|start)|free (government|gov) money|lesko)/i, 'start-a-business.html#m5', 'Grants: What’s Real and What Isn’t', 'There is no federal grant for starting a regular small business. The few real programs, and how to spot a scam.'],
    [/(start|open|run)\w* .{0,12}business|small business|self.?employ|work for myself|\bllc\b|\bein\b|sole propriet|business (license|plan|idea)/i, 'start-a-business.html', 'How to Start a Business', 'First customer, the math, the paperwork in order, taxes, and free help.'],
    [/block ?chain|halving|bitcoin min(er|ing)|ethereum|stable ?coin|meme ?coin|\bnfts?\b|(how|what) (is|are|does|do) .{0,8}(bit ?coins?|crypto)/i, 'how-bitcoin-works.html', 'How Bitcoin Works', 'What crypto is, one payment step by step, and how the kinds differ.'],
    [/crypto|bit ?coin|\bbtc\b|ethereum|stable ?coin|block ?chain|dogecoin|\bnfts?\b/i, 'bitcoin-and-crypto.html', 'Bitcoin and Crypto', 'What it is, how to spot the scams, and what to do if you already sent money.'],
    [/scam|got conned|\bfraud\b|ripped off|(sent|gave|wired|lost) .{0,20}(gift ?cards?|money|zelle|cash ?app|venmo)|identity (theft|stolen)|stole my (identity|money|info)/i, 'need-help-today.html#sent-money', 'I sent money to a scammer', 'Who to call first, by how you paid, and what to say.'],
    [/veteran|\bvets?\b(?! (bill|clinic|visit|for my))|\bva (loan|claim|benefit|disability|pension|rating|health)|dd.?214|military discharge|\bgi bill|honorabl/i, 'veterans.html', 'Help for Veterans', 'Housing, money, health care, free claim help, and what to do if your discharge was not honorable.'],
    [/\bmilitary\b|active.?duty|service ?member|\bscra\b|deploy(ed|ment)?\b|national guard|(army|navy|air force|marine|coast guard) reserve|reservist|tuition assistance|\bpcs\b|\btsp\b|relief society/i, 'military.html', 'Serving in the Military', 'Active duty, Guard, Reserve and family: emergency money, loan caps, free counseling and getting out.'],
    [/suicid|(end|ending|take|taking) my (own )?life|kill(ing)? myself|(want|wanna) (to )?die|self.?harm|hurt(ing)? myself|mental health|depress|anxi(ety|ous)|panic attack|therap(y|ist)|(mental|grief) counsel|overwhelm|hopeless|burn(ed|t) out|stress/i, 'money-and-mental-health.html', 'Money and Mental Health', 'Call or text 988 any hour. Low-cost counseling, and what to do about the bills today.'],
    [/child ?care|day ?care|babysit|head ?start|preschool|(watch|care for) my (kid|child|son|daughter|baby)/i, 'need-help-today.html#child-care', 'I have no child care', 'Help paying for it, free Head Start, and what to say.'],
    [/elder|caregiv|respite|nursing home|(aging|elderly|older|sick) (parent|mom|mother|dad|father|relative)|(care|caring) (for|of) (a|my) (parent|mom|mother|dad|father|grand)/i, 'need-help-today.html#parent-care', 'Caring for a parent or older family member', 'One free call for help at home, a break, and asking about getting paid.'],
    [/domestic (violence|abuse)|abusive|abuser|being abused|financial abuse|(restraining|protective|protection) order|women.?s shelter|(scared|afraid) of (my|him|her)|(husband|wife|partner|boyfriend|girlfriend) .{0,20}(control|takes|hit|hurt|threat)|(hits?|hurts?|beats?) me|not safe/i, 'need-help-today.html#on-my-own', 'Partner controls the money, or not safe', 'Who to call any hour, and how to think about the money side.'],
    [/addict|rehab|detox|sober|alcohol|drinking|opioid|fentanyl|heroin|meth\b|narcan|naloxone|suboxone|drug (problem|help|treatment)|gambling/i, 'addiction-help.html', 'Addiction Help', 'Who to call today, how to get treatment with no insurance, and help for family.'],
    [/(house ?)?guest|(won.?t|will not|refuses? to) leave|squatter|(evict|kick|get|remov)\w* .{0,25}(boyfriend|girlfriend|\bson\b|daughter|brother|sister|roommate|relative|family|\bex\b|friend)/i, 'unwanted-house-guest.html', 'Unwanted House Guest', 'The legal steps, a notice you can print, and what not to do.'],
    [/(car|auto|vehicle|truck) .{0,12}(repair|broke|trouble|won.?t start|fix)|(fix|repair|afford) .{0,12}(car|truck|vehicle)|check engine|mechanic|warning light|\btow(ed|ing)?\b|transmission|(ride|get|way) to work/i, 'car-repair-help.html', 'Car Repair and Rides', 'What can wait, how to not get overcharged, who may help pay, and how to get to work.'],
    [/prime day|black friday|cyber monday|(labor|memorial|presidents?.?) day sale|tax.?free (day|week)|sales tax holiday|deals? calendar|(when|best (time|month|day)) .{0,20}(to )?(buy|shop)|when .{0,25}(on sale|cheap)/i, 'deals-calendar.html', 'Deals Calendar', 'The best month to buy food, clothes, appliances and cars, and the 2027 sale dates.'],
    [/coupon|freebie|free (stuff|samples?|things)|weekly ad|sale ads?\b|store ads?\b|(grocery|store|shopping) (deal|sale|saving)|save .{0,15}(groceries|shopping)/i, 'free-stuff-and-deals.html', 'Free Stuff and Deals', 'What is really free, weekly store ads, and how to coupon without scams.'],
    [/(payment|pay|deposit|check) (date|day|schedule|calendar)|when (do|does|will|is) .{0,30}(ssi|ssdi|social security|va|check|payment|money)/i, 'money-calendar.html', '2027 Money Calendar', 'Payment days for SSI, Social Security and VA, plus tax and health coverage dates.'],
    [/what.?s? (is )?(new|changed)|cola\b|minimum wage/i, 'what-changed.html', 'What Changed This Month', 'New amounts, rules and deadlines in plain English.'],
    [/student loan.{0,20}(default|garnish|collect|behind|late)|(default|garnish).{0,20}student loan|\bSAVE plan/i, 'blog/student-loan-default-what-to-do.html', 'Student Loans in Default? What to Do', 'Garnishment is paused, not over. The two ways out and what each costs.'],
    [/(gate|release) money/i, 'blog/release-money-by-state.html', 'Release Money by State', 'What you get at the gate, who gets left out, and what to ask first.'],
    [/(unfiled|back) tax|(haven.?t|didn.?t|never|not) filed?\b/i, 'blog/havent-filed-taxes-in-years.html', 'Haven’t Filed Taxes in Years? Start Here', 'You may be owed money. Which year to do first and how to replace lost W-2s.'],
    [/student loan/i, 'stage-2-stabilize.html#m11', 'Education Without the Debt Trap', 'Free money first, then federal loans only, and what to know before you sign.'],
    [/(title|payday|cash advance).{0,6}loan/i, 'need-help-today.html#payday', 'About to take a payday or title loan', 'Three calls to make first, and cheaper ways to borrow.'],
    [/(buy|buying|afford|first).{0,10}(house|home)|down ?payment/i, 'mortgage-calculator.html', 'Mortgage Calculator', 'What the house really costs each month, with taxes, insurance and PMI.'],
    [/over ?pa(id|yment)/i, 'learn-the-lingo/ssa-overpayment-waiver.html', 'Social Security Overpayment Waiver', 'Ask within 30 days and they have to leave your check alone while they decide.'],
    [/appeal|deadline|denied (ssi|ssdi|disability|benefits|medicaid|medicare|snap|wic|unemployment|claim|va|fema)|(irs|va|fema|medicare|insurance) (letter|notice|denial|denied)|\bcp ?2000\b|notice of deficiency|\bcobra\b|\beeoc\b/i, 'deadline-finder.html', 'Deadline Finder', 'Enter the date on your letter and see the day to act by.'],
    [/\braise\b.{0,40}(benefit|snap|food stamp|medicaid|child ?care)|(benefit|snap|food stamp|medicaid|child ?care).{0,40}\braise\b|benefits? cliff/i, 'blog/medicaid-snap-80-hour-rule.html#raise', 'Will a raise cost me my benefits?', 'What usually happens to SNAP, Medicaid and child care help, and what to ask first.'],
    /* Never match the word "partner" alone here: it is how people search about an abusive partner. */
    [/\b(co.?brand\w*|white.?label|logo|become a partner|partner (program|with (you|us|hustlin))|partnerships?|community partners?|for (programs|organizations|nonprofits))\b/i, 'work-with-us.html#your-name', 'For Programs: your name and logo', 'Free class kit and handouts for the people you help. We can add your program\u2019s name and logo.'],
    [/80 ?hours?|work requirement/i, 'blog/medicaid-snap-80-hour-rule.html', 'The 80-Hour Rules for Medicaid and SNAP', 'Is your state waiting, who is excused, what counts and how to prove it.'],
    [/repo(ssess\w*)?\b/i, 'blog/car-repossession-what-to-do.html', 'Behind on the Car? Before and After Repossession', 'What stops it, what they cannot do, and how to get the car back.'],
    [/(?<!earned )income tax(?! credit)|take.?home pay|withh[eo]ld|\bw-?4\b|(tax(es)?|how much) .{0,20}(out of|from|taken) .{0,12}(pay|check)/i, 'paycheck-calculator.html', 'Paycheck and Income Tax Calculator', 'What lands in your account after federal, Social Security and state tax.'],
    [/lawyer|attorney|legal ?aid|free legal|public defender/i, 'need-help-today.html#legal', 'I need a lawyer and can\u2019t pay for one', 'Find your free legal aid office, and what to say.'],
    [/court|sued|lawsuit|summons/i, 'need-help-today.html#collector', 'I got court papers', 'Answer by the date on the page. Free legal help and what to say.']
  ];
  function score(d, groups, loose) {
    var total = 0, low = 99;
    for (var i = 0; i < groups.length; i++) {
      var best = 0;
      groups[i].forEach(function (w, n) {
        var s = 0;
        if (hit(d._t, w)) s = d._t.indexOf(w) === 0 ? 16 : 12; else if (hit(d._h, w)) s = 5; else if (hit(d._d, w)) s = 4; else if (hit(d.w, w)) s = 1;
        if (n) s *= 0.8;
        if (s > best) best = s;
      });
      if (!best) { if (!loose) return 0; low = 0; continue; }   // every word has to match somewhere
      total += best;
      if (best < low) low = best;
    }
    if (!total) return 0;
    /* Reward a page where EVERY word is prominent. Without this, "student
       loans" put the car-buying module first: "loan" in its title outscored a
       page that is actually about student loans. */
    if (groups.length > 1) total += low * 3;
    return total + (d.b || 0);
  }
  DOCS.forEach(function (d) { d._t = d.t.toLowerCase().replace(/[()]/g, ''); d._h = (d.h || '').toLowerCase().replace(/[()]/g, ''); d._d = (d.d || '').toLowerCase().replace(/[()]/g, ''); });

  function item(kind, title, href, text, cls) {
    var li = document.createElement('li'); if (cls) li.className = cls;
    var k = document.createElement('span'); k.className = 'sr-kind'; k.textContent = kind;
    var a = document.createElement('a'); a.href = over && href.indexOf('tel:') ? base + href : href; a.textContent = title;
    li.appendChild(k); li.appendChild(a);
    if (text) { var p = document.createElement('p'); p.textContent = text; li.appendChild(p); }
    return li;
  }
  function run() {
    var q = box.value.trim();
    list.textContent = '';
    if (!over) try { history.replaceState(null, '', q ? '#q=' + encodeURIComponent(q) : location.pathname); } catch (e) {}
    if (!q) { status.textContent = ''; return; }
    if (CRISIS.test(q)) list.appendChild(item('Free, any time', 'Call or text 988', 'tel:988', 'The 988 Suicide & Crisis Lifeline. You can call or text, day or night. If you are in danger right now, call 911.', 'sr-help'));
    else if (URGENT.test(q)) list.appendChild(item('Need it today?', 'Need Help Today', 'need-help-today.html', 'Who to call, what to say and what to have ready, by problem.', 'sr-help'));
    var g = words(q), pinned = list.children.length > 0;
    var res = g.length ? DOCS.map(function (d) { return [score(d, g), d]; }).filter(function (r) { return r[0] > 0 && !(pinned && r[1].u === 'need-help-today.html'); })
      .sort(function (a, b) { return b[0] - a[0]; }) : [];
    var top = null;
    BEST.some(function (b) { if (b[0].test(q)) { top = b; return true; } return false; });
    if (top) {
      list.appendChild(item('Best match', top[2], top[1], top[3]));
      res = res.filter(function (r) { return r[1].u !== top[1]; });
    }
    /* Nothing holds every word: show pages that hold some, and say so. */
    var partial = false;
    if (!res.length && !top && g.length > 1) {
      partial = true;
      res = DOCS.map(function (d) { return [score(d, g, true), d]; }).filter(function (r) { return r[0] > 5; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8);
    }
    var shown = res.slice(0, MAX);
    shown.forEach(function (r) { list.appendChild(item(r[1].k, r[1].t, r[1].u, r[1].d)); });
    status.textContent = partial && res.length ? 'No page has all of those words. These are close.' : res.length ? (res.length > MAX ? 'Top ' + MAX + ' of ' + res.length + ' results' : res.length + (res.length === 1 ? ' result' : ' results'))
      : pinned || top ? '' : 'Nothing matched. Try one or two plain words, like "credit" or "bank account".';
  }
  var timer;
  box.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 160); });
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); box.blur(); });
  function fromHash() {
    var m = /#q=([^&]*)/.exec(location.hash);
    if (m) { try { box.value = decodeURIComponent(m[1]); } catch (e) {} run(); }
  }
  if (over) { if (box.value) run(); return; }
  window.addEventListener('hashchange', fromHash);
  fromHash();
  if (window.matchMedia && matchMedia('(min-width:900px)').matches) box.focus();
})();
