/* lingo-try.js — the "Try it with your numbers" box on glossary pages.
   ONE FILE, TWO USERS:
     - tools/build-lingo.mjs require()s it at build time and writes the
       default example (inputs + answer) into the HTML, so the worked
       example is in the page for readers without JS and for crawlers.
     - the browser runs it and recalculates on every keystroke.
   So the printed example and the live answer cannot disagree.
   Added 2026-12-16 for the top-10 glossary pages with zero clicks: a search
   summary can define a term; it cannot run a reader's own numbers.
   Every widget is plain arithmetic on what the reader types. Figures that
   come from a rule (the RMD divisors) are cited in the widget note. */
(function (root) {
  'use strict';

  function money(x) {
    if (!isFinite(x)) return '—';
    var neg = x < 0; x = Math.abs(x);
    var s = x >= 1000 ? Math.round(x).toLocaleString('en-US')
                      : x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (neg ? '−$' : '$') + s;
  }
  function pct(x, d) { return isFinite(x) ? x.toFixed(d == null ? 1 : d) + '%' : '—'; }
  function pmt(P, ratePct, n) {
    var i = ratePct / 100 / 12;
    return i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
  }
  /* Months until an amortizing balance first falls to `target`. */
  function monthsTo(P, ratePct, n, target) {
    var i = ratePct / 100 / 12, pay = pmt(P, ratePct, n), b = P;
    for (var m = 1; m <= n; m++) { b = b * (1 + i) - pay; if (b <= target + 1e-6) return m; }
    return n;
  }
  function yrsMos(m) { var y = Math.floor(m / 12), r = m % 12; return (y ? y + ' yr' + (y > 1 ? 's' : '') : '') + (y && r ? ' ' : '') + (r ? r + ' mo' : (y ? '' : '0 mo')); }

  /* IRS Pub. 590-B, Appendix B, Table III (Uniform Lifetime), ages 73-100. */
  var ULT = { 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5,
    83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8,
    93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4 };
  var AGES = []; for (var a = 73; a <= 100; a++) AGES.push([String(a), String(a)]);

  var TRY = {
    'stop-loss-order': {
      h: 'What your stop actually protects',
      inputs: [
        { k: 'sh', label: 'Shares', def: 200, step: 1 },
        { k: 'buy', label: 'Price you paid', def: 52, step: 0.01, pre: '$' },
        { k: 'stop', label: 'Stop price', def: 47, step: 0.01, pre: '$' },
        { k: 'gap', label: 'If it opens at', def: 38, step: 0.01, pre: '$' }
      ],
      calc: function (v) {
        var plan = (v.buy - v.stop) * v.sh, real = (v.buy - Math.min(v.stop, v.gap)) * v.sh;
        return { rows: [['Planned loss at the stop', money(plan)], ['Loss if it gaps to your open price', money(real)], ['Extra the gap costs', money(real - plan)]],
          say: 'A stop becomes a market order when it triggers. It is not a price guarantee. If the stock opens at ' + money(v.gap) + ', a planned ' + money(plan) + ' loss becomes ' + money(real) + '.' };
      }
    },
    'position-sizing': {
      h: 'How many shares to buy',
      inputs: [
        { k: 'acct', label: 'Account size', def: 8000, step: 100, pre: '$' },
        { k: 'risk', label: 'Risk per trade', def: 1, step: 0.25, suf: '%' },
        { k: 'entry', label: 'Entry price', def: 42.5, step: 0.01, pre: '$' },
        { k: 'stop', label: 'Stop price', def: 39.5, step: 0.01, pre: '$' }
      ],
      calc: function (v) {
        var dollars = v.acct * v.risk / 100, per = v.entry - v.stop;
        if (!(per > 0)) return { rows: [], say: 'The stop has to be below the entry for a long position.' };
        var sh = Math.floor(dollars / per), val = sh * v.entry;
        return { rows: [['Dollars at risk', money(dollars)], ['Risk per share', money(per)], ['Shares', sh.toLocaleString('en-US')], ['Position value', money(val) + ' (' + pct(val / v.acct * 100) + ' of account)']],
          say: 'Shares = dollars at risk ÷ distance to the stop, rounded down. ' + money(dollars) + ' ÷ ' + money(per) + ' = ' + sh + ' shares.' };
      }
    },
    'risk-reward-ratio': {
      h: 'Your trade’s risk/reward and break-even win rate',
      inputs: [
        { k: 'entry', label: 'Entry', def: 42.5, step: 0.01, pre: '$' },
        { k: 'stop', label: 'Stop', def: 40, step: 0.01, pre: '$' },
        { k: 'tgt', label: 'Target', def: 50, step: 0.01, pre: '$' }
      ],
      calc: function (v) {
        var risk = v.entry - v.stop, rew = v.tgt - v.entry;
        if (!(risk > 0 && rew > 0)) return { rows: [], say: 'For a long trade, the stop goes below the entry and the target above it.' };
        var R = rew / risk;
        return { rows: [['Risk per share', money(risk)], ['Reward per share', money(rew)], ['Reward-to-risk', R.toFixed(2) + ' to 1'], ['Break-even win rate', pct(100 / (1 + R))]],
          say: 'At ' + R.toFixed(2) + ' to 1 you need to win more than ' + pct(100 / (1 + R)) + ' of trades like this to come out ahead, before costs.' };
      }
    },
    'consumer-price-index': {
      h: 'What a dollar amount is worth in today’s prices',
      inputs: [
        { k: 'amt', label: 'Amount then', def: 1000, step: 1, pre: '$' },
        { k: 'c0', label: 'CPI then', def: 300, step: 0.001 },
        { k: 'c1', label: 'CPI now', def: 315, step: 0.001 }
      ],
      calc: function (v) {
        var r = v.c1 / v.c0, now = v.amt * r;
        return { rows: [['Same buying power now', money(now)], ['Price change between readings', pct((r - 1) * 100)]],
          say: money(v.amt) + ' × (' + v.c1 + ' ÷ ' + v.c0 + ') = ' + money(now) + '. Use two CPI-U readings from BLS for the months you care about. The defaults are round example numbers, not current CPI.' };
      }
    },
    'required-minimum-distribution': {
      h: 'Your required minimum distribution',
      note: 'Divisors: IRS Publication 590-B, Table III (Uniform Lifetime). If your sole beneficiary is a spouse more than 10 years younger, a different table applies and your RMD is smaller.',
      inputs: [
        { k: 'bal', label: 'Balance on Dec 31 last year', def: 500000, step: 1000, pre: '$' },
        { k: 'age', label: 'Your age this year', def: '75', type: 'select', opts: AGES }
      ],
      calc: function (v) {
        var d = ULT[Math.round(v.age)];
        if (!d) return { rows: [], say: 'Pick an age from 73 to 100.' };
        var r = v.bal / d;
        return { rows: [['IRS divisor at ' + Math.round(v.age), String(d)], ['Required minimum this year', money(r)], ['About per month', money(r / 12)]],
          say: money(v.bal) + ' ÷ ' + d + ' = ' + money(r) + '. You can always take more. Taking less than the minimum triggers an excise tax.' };
      }
    },
    'deductible': {
      h: 'What a medical bill costs you',
      note: 'Covered, in-network charges only. Copays, premiums and out-of-network bills are not included.',
      inputs: [
        { k: 'bill', label: 'Covered charges this year', def: 6000, step: 100, pre: '$' },
        { k: 'ded', label: 'Your deductible', def: 2000, step: 100, pre: '$' },
        { k: 'co', label: 'Your coinsurance', def: 20, step: 5, suf: '%' },
        { k: 'oop', label: 'Your out-of-pocket max', def: 9000, step: 100, pre: '$' }
      ],
      calc: function (v) {
        var you = v.bill <= v.ded ? v.bill : v.ded + (v.bill - v.ded) * v.co / 100;
        you = Math.min(you, v.oop);
        return { rows: [['You pay', money(you)], ['The plan pays', money(Math.max(0, v.bill - you))]],
          say: 'You pay the first ' + money(Math.min(v.bill, v.ded)) + ', then ' + v.co + '% of the rest, and never more than ' + money(v.oop) + ' in a year.' };
      }
    },
    'inflation': {
      h: 'What inflation does to a price, and to your cash',
      inputs: [
        { k: 'amt', label: 'Amount', def: 100, step: 1, pre: '$' },
        { k: 'rate', label: 'Inflation per year', def: 3, step: 0.1, suf: '%' },
        { k: 'yrs', label: 'Years', def: 10, step: 1 }
      ],
      calc: function (v) {
        var f = Math.pow(1 + v.rate / 100, v.yrs);
        return { rows: [['Same basket costs', money(v.amt * f)], [money(v.amt) + ' in cash buys what', money(v.amt / f) + ' buys today']],
          say: 'At ' + v.rate + '% a year for ' + v.yrs + ' years, prices rise ' + pct((f - 1) * 100) + '. Cash that earns nothing loses ' + pct((1 - 1 / f) * 100) + ' of its buying power.' };
      }
    },
    'debt-to-income-ratio': {
      h: 'Your debt-to-income ratio',
      inputs: [
        { k: 'inc', label: 'Gross monthly income', def: 5200, step: 50, pre: '$' },
        { k: 'house', label: 'Housing payment', def: 1600, step: 10, pre: '$' },
        { k: 'debt', label: 'Other monthly debt payments', def: 916, step: 10, pre: '$' }
      ],
      calc: function (v) {
        var fe = v.house / v.inc * 100, be = (v.house + v.debt) / v.inc * 100;
        return { rows: [['Front-end (housing only)', pct(fe)], ['Back-end (all debt)', pct(be)]],
          say: '(' + money(v.house) + ' + ' + money(v.debt) + ') ÷ ' + money(v.inc) + ' = ' + pct(be) + '. Use income before taxes, and only required payments. Groceries and utilities do not count.' };
      }
    },
    'emergency-fund': {
      h: 'Your emergency fund target, and how long to get there',
      inputs: [
        { k: 'exp', label: 'Essential monthly costs', def: 2500, step: 50, pre: '$' },
        { k: 'have', label: 'Saved now', def: 400, step: 50, pre: '$' },
        { k: 'save', label: 'You can add per month', def: 150, step: 10, pre: '$' }
      ],
      calc: function (v) {
        var m = function (goal) { return goal <= v.have ? 'done' : (v.save > 0 ? yrsMos(Math.ceil((goal - v.have) / v.save)) : '—'); };
        return { rows: [['$1,000 starter cushion', m(1000)], ['3 months (' + money(v.exp * 3) + ')', m(v.exp * 3)], ['6 months (' + money(v.exp * 6) + ')', m(v.exp * 6)]],
          say: 'Start at $1,000, not six months. The first goal is the one that keeps a car repair off a credit card.' };
      }
    },
    'credit-utilization': {
      h: 'Your utilization, and what gets it under 30% and 10%',
      inputs: [
        { k: 'bal', label: 'Total card balances', def: 1200, step: 10, pre: '$' },
        { k: 'lim', label: 'Total credit limits', def: 3000, step: 100, pre: '$' }
      ],
      calc: function (v) {
        var u = v.bal / v.lim * 100, to = function (p) { return Math.max(0, v.bal - v.lim * p); };
        return { rows: [['Utilization now', pct(u)], ['Pay down to reach 30%', money(to(0.30))], ['Pay down to reach 10%', money(to(0.10))]],
          say: money(v.bal) + ' ÷ ' + money(v.lim) + ' = ' + pct(u) + '. It is usually based on the balance your statement reports, so paying before the statement date is what moves it.' };
      }
    },
    'pmi': {
      h: 'Your PMI, and when it comes off',
      note: 'The PMI rate is a placeholder. Use the rate on your Loan Estimate. Removal dates assume you pay on schedule with no extra payments.',
      inputs: [
        { k: 'price', label: 'Home price', def: 250000, step: 1000, pre: '$' },
        { k: 'down', label: 'Down payment', def: 12500, step: 500, pre: '$' },
        { k: 'pmi', label: 'PMI rate per year', def: 0.55, step: 0.05, suf: '%' },
        { k: 'rate', label: 'Mortgage rate', def: 6.5, step: 0.125, suf: '%' },
        { k: 'yrs', label: 'Loan term (years)', def: 30, step: 5 }
      ],
      calc: function (v) {
        var L = v.price - v.down, ltv = L / v.price * 100, n = Math.round(v.yrs * 12);
        if (ltv <= 80) return { rows: [['Loan-to-value', pct(ltv)]], say: 'At 80% loan-to-value or less, a conventional loan does not need PMI.' };
        var mo = v.pmi / 100 * L / 12;
        var m80 = monthsTo(L, v.rate, n, v.price * 0.80), m78 = monthsTo(L, v.rate, n, v.price * 0.78);
        return { rows: [['Loan amount', money(L) + ' (' + pct(ltv) + ' LTV)'], ['PMI per month', money(mo)], ['You can ask to cancel at 80%', 'after ' + yrsMos(m80)], ['Ends automatically at 78%', 'after ' + yrsMos(m78)], ['PMI paid by then', money(mo * m78)]],
          say: money(v.pmi / 100 * L) + ' a year ÷ 12 = ' + money(mo) + ' a month. On schedule, the balance reaches 78% of the original price after ' + yrsMos(m78) + '. Extra principal payments get you there sooner.' };
      }
    },
    'dividend-yield': {
      h: 'Dividend yield, and the income it pays',
      inputs: [
        { k: 'price', label: 'Share price', def: 50, step: 0.01, pre: '$' },
        { k: 'div', label: 'Dividends per share, per year', def: 2, step: 0.01, pre: '$' },
        { k: 'inv', label: 'Amount invested', def: 3000, step: 100, pre: '$' }
      ],
      calc: function (v) {
        var y = v.div / v.price * 100;
        return { rows: [['Dividend yield', pct(y, 2)], ['Income per year on ' + money(v.inv), money(v.inv * y / 100)]],
          say: money(v.div) + ' ÷ ' + money(v.price) + ' = ' + pct(y, 2) + '. If the price falls and the dividend stays the same, the yield goes up. A high yield can be a warning sign, not a bargain.' };
      }
    },
    'etf': {
      h: 'What an expense ratio costs over time',
      note: 'Our arithmetic: monthly contributions, the return compounded monthly, and the expense ratio taken out of the return. Returns are assumptions, not forecasts.',
      inputs: [
        { k: 'mo', label: 'Invested per month', def: 300, step: 10, pre: '$' },
        { k: 'yrs', label: 'Years', def: 30, step: 1 },
        { k: 'ret', label: 'Return before fees', def: 7, step: 0.5, suf: '%' },
        { k: 'lo', label: 'Low expense ratio', def: 0.03, step: 0.01, suf: '%' },
        { k: 'hi', label: 'High expense ratio', def: 0.60, step: 0.01, suf: '%' }
      ],
      calc: function (v) {
        var fv = function (er) { var i = (v.ret - er) / 100 / 12, n = Math.round(v.yrs * 12); return i === 0 ? v.mo * n : v.mo * (Math.pow(1 + i, n) - 1) / i; };
        var a = fv(v.lo), b = fv(v.hi);
        return { rows: [['Ends at ' + v.lo + '%', money(a)], ['Ends at ' + v.hi + '%', money(b)], ['What the higher fee costs', money(a - b)], ['You put in', money(v.mo * v.yrs * 12)]],
          say: 'The fee is never billed. It comes out of the fund every day, so all you see is a lower balance: ' + money(a - b) + ' less after ' + v.yrs + ' years.' };
      }
    }
  };

  var api = { TRY: TRY, money: money };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  /* ---------- browser ---------- */
  function render(box) {
    var spec = TRY[box.getAttribute('data-try')]; if (!spec) return;
    var v = {}, ok = true;
    spec.inputs.forEach(function (inp) {
      var el = box.querySelector('[name="' + inp.k + '"]'); var x = parseFloat(el && el.value);
      if (!isFinite(x)) ok = false; v[inp.k] = x;
    });
    var out = box.querySelector('.gls-try-out');
    if (!ok) { out.innerHTML = '<p class="gls-try-say">Enter a number in every box.</p>'; return; }
    var r = spec.calc(v);
    out.innerHTML = (r.rows.length ? '<dl>' + r.rows.map(function (row) { return '<div><dt>' + row[0] + '</dt><dd>' + row[1] + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<p class="gls-try-say">' + r.say + '</p>';
  }
  function init() {
    var boxes = document.querySelectorAll('.gls-try[data-try]');
    Array.prototype.forEach.call(boxes, function (box) {
      box.addEventListener('input', function () { render(box); });
      box.addEventListener('change', function () { render(box); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(this);
