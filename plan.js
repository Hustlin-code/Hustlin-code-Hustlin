/* plan.js — my-plan.html. Pick problems, get one page of steps in order.
   Nothing picked here is saved or sent. The facts match need-help-today.html
   and the guides: change one, change both. `rank` is urgency, lowest first. */
(function () {
  'use strict';
  var C211 = ['211', 'rent, food, power, shelter'];
  var T = [
    { id: 'worn', rank: 0.5, label: 'Stressed, down or worn out',
      now: ['Thinking about ending your life, or not sure you can stay safe? Call or text 988 now, any hour. You can also call just to talk.', 'Find the mail with a date on it and put it on top. The rest can wait for a better day.'],
      week: ['Call a community health center and ask about counseling. They charge by income. Find one at findahealthcenter.hrsa.gov.', 'Ask one person to sit with you while you open the mail.'],
      call: [['988', 'someone to talk to, call or text, any hour'], ['1-800-662-4357', 'finds mental health care near you, any hour']],
      link: [['When money is wearing you down', 'money-and-mental-health.html']] },
    { id: 'sleep', rank: 1, label: 'Nowhere to sleep',
      now: ['Call 211 and ask for “coordinated entry.” That is the way in to shelter and housing programs.', 'Answer every question fully. The answers decide who gets help first.'],
      week: ['Kids in school? Ask the school for the “McKinney-Vento liaison” so they can stay in the same school.'],
      call: [C211, ['1-877-424-3838', 'veterans, housing, day or night'], ['1-800-799-7233', 'not safe at home, day or night']],
      link: [['Need Help Today: nowhere to sleep', 'need-help-today.html#sleep']] },
    { id: 'court', rank: 2, label: 'Court papers or a debt lawsuit',
      now: ['Find the date on the papers. Write it at the top of this page. You must answer by then.', 'Look up free legal help at LawHelp.org.'],
      week: ['File your answer with the court before the date, and keep a copy.', 'Go to every hearing. If you miss it, you usually lose.'],
      call: [], link: [['What to do about court papers', 'need-help-today.html#collector'], ['Free legal aid', 'https://www.lawhelp.org/']] },
    { id: 'power', rank: 3, label: 'Shutoff notice',
      now: ['Call the power, gas or water company while you are still connected. Ask for a payment plan and a hold on the shutoff.'],
      week: ['Apply for energy help (LIHEAP). Say the word “crisis.”'],
      call: [['1-866-674-6327', 'energy help, weekdays 9 to 7 Eastern'], C211],
      link: [['Utility phone script', 'letters-and-scripts.html#call-utility']] },
    { id: 'addiction', rank: 2.5, label: 'Drugs, alcohol or gambling',
      now: ['Call the national helpline and ask who can see you soonest. No insurance? Ask for “state-funded treatment.”', 'Drink heavily every day, or take Xanax, Ativan or Klonopin? Do not stop all at once. Quitting suddenly can kill you. Get medical help to stop.'],
      week: ['Get on every waiting list, and call back each morning.', 'Get naloxone if opioids are involved. No prescription needed, and health departments often give it away.'],
      month: ['Apply for Medicaid if you have no insurance. It is open all year.'],
      call: [['1-800-662-4357', 'drug and alcohol treatment, any hour'], ['1-800-697-3738', 'gambling, any hour']],
      link: [['Addiction Help', 'addiction-help.html']] },
    { id: 'rent', rank: 4, label: 'Behind on rent',
      now: ['Tell your landlord what you can pay and on what day. Put it in writing.', 'Call 211 and ask for rent help.'],
      week: ['Talk to a free housing counselor.', 'If you get court papers, answer them and go to the hearing.'],
      call: [C211, ['800-569-4287', 'HUD recording: enter your ZIP code to find a housing counselor near you']],
      link: [['Letter to your landlord', 'letters-and-scripts.html#rent-plan'], ['Behind on rent: the full plan', 'blog/behind-on-rent.html']] },
    { id: 'food', rank: 5, label: 'Need food',
      now: ['Call the Hunger Hotline or 211 for a pantry that is open today.'],
      week: ['Apply for SNAP in your state. Ask for “expedited” if you have almost no money.'],
      call: [['1-866-348-6479', 'Hunger Hotline, Mon–Fri 8 to 8 Eastern'], C211],
      link: [['SNAP phone script', 'letters-and-scripts.html#call-snap']] },
    { id: 'doctor', rank: 6, label: 'Need a doctor, no insurance',
      now: ['In an emergency, go to the ER or call 911. They have to check you and stabilize you.', 'For anything else, find a health center that charges by income at findahealthcenter.hrsa.gov.'],
      week: ['Apply for Medicaid. It is open all year.'],
      month: ['Got a hospital bill? Ask for the financial assistance policy. You have at least 240 days from the first bill.'],
      call: [['1-877-464-4772', 'health centers, Mon–Fri 8 to 8 Eastern']],
      link: [['Hospital assistance letter', 'letters-and-scripts.html#hospital']] },
    { id: 'scammed', rank: 0.7, label: 'Sent money to a scammer',
      now: ['Call the bank, card, app or store you paid through. Use the number on the card, the receipt or in the app. Say it was fraud and ask them to reverse it.', 'Do not send any more, even a “fee” to get it back. Save every message and receipt.'],
      week: ['Report it at ReportFraud.ftc.gov, and at ic3.gov if it happened online. Make a police report too.', 'Gave out your Social Security number? Go to IdentityTheft.gov.'],
      call: [['1-877-908-3360', 'free fraud helpline, any age, weekdays 8 to 8 Eastern'], ['1-833-372-8311', 'age 60 or older, weekdays 10 to 6 Eastern']],
      link: [['What to do, by how you paid', 'need-help-today.html#sent-money']] },
    { id: 'frozen', rank: 7, label: 'Bank account frozen',
      now: ['Call your bank. Ask why, who asked for it, the case number, and how to claim protected money.', 'Call legal aid the same day. Claims for protected money have a deadline.'],
      week: ['Gather statements that show where your deposits come from.'],
      call: [], link: [['What the bank must protect', 'need-help-today.html#frozen'], ['Free legal aid', 'https://www.lawhelp.org/']] },
    { id: 'job', rank: 8, label: 'Lost my job or hours',
      now: ['File for unemployment in the state where you worked. Find the site at CareerOneStop.org.'],
      week: ['Check in every week or two, even while you wait.', 'Apply for SNAP in your state. Ask for “expedited” if you have almost no money.'],
      month: ['Pick a health plan within 60 days of losing coverage. Medicaid is open all year.'],
      call: [['1-877-872-5627', 'where to file for unemployment']],
      link: [['Lost your job: the first week', 'blog/lost-your-job.html']] },
    { id: 'payday', rank: 9, label: 'Thinking about a payday loan',
      now: ['Call the company you owe first. Ask for an extension or a hardship plan, in writing.'],
      week: ['Ask a credit union about a “payday alternative loan.” The rate is capped at 28%.'],
      call: [C211], link: [['Calls to make first', 'need-help-today.html#payday']] },
    { id: 'collector', rank: 10, label: 'Debt collector calling',
      now: ['Do not pay on the spot and do not give bank details. Ask for the debt in writing.'],
      week: ['Mail the “prove it” letter within 30 days of getting their notice. Keep a copy.'],
      call: [], link: [['Letter: prove the debt', 'letters-and-scripts.html#validation']] },
    { id: 'benefits', rank: 11, label: 'Benefits cut, or told to pay some back',
      now: ['Find the date on the letter and use the Deadline Finder. Asking fast can keep the payments coming.'],
      week: ['Social Security says it overpaid you? Ask for a waiver (Form SSA-632), an appeal (Form SSA-561), or both.', 'Get SNAP or Medicaid? Open every letter. Some adults must now show 80 hours a month or prove they are excused.'],
      call: [['1-800-772-1213', 'Social Security']],
      link: [['Deadline Finder', 'deadline-finder.html'], ['SSI rules in plain English', 'learn-the-lingo/ssi.html']] },
    { id: 'home', rank: 12, label: 'Coming home from prison or jail',
      now: ['File to change your child support order. Back support usually cannot be erased later.', 'Start the documents: birth certificate, then Social Security card (free), then state ID.'],
      week: ['Move release money off the prepaid card.', 'Freeze your credit for free at Equifax, Experian and TransUnion.'],
      month: ['Ask if your Medicaid was paused or ended, and apply for SNAP.', 'Open a bank account. Ask for a “Bank On” account.', 'Ask your state workforce agency about free federal bonding.'],
      call: [['211', 'reentry programs, housing, clothes, bus fare']],
      link: [['Coming Home After Prison', 'starting-over-after-prison.html']] },
    { id: 'serving', rank: 8.5, label: 'In the military, or married to someone who is',
      now: ['Short on rent, a bill or a car repair? Ask your branch’s relief society before any lender. Office closed? Call the Red Cross, any hour.'],
      week: ['Call Military OneSource and ask for free money counseling. They can help you talk to the people you owe.', 'Owed money from before active duty? Send each lender a written request for the 6% rate, with a copy of your orders.'],
      month: ['Once you have 2 years in, put 5% of your basic pay in the TSP so you get the full match.'],
      call: [['1-800-342-9647', 'Military OneSource: money and tax help, any hour'], ['1-877-272-7337', 'Red Cross: military family emergency, any hour']],
      link: [['Serving now: money help for military families', 'military.html']] },
    { id: 'guest', rank: 12.5, label: 'Someone won’t leave my home',
      now: ['Text them one clear move-out date. Do not change the locks, move their things or shut anything off.', 'Stop taking money from them. It can turn a guest into a tenant.'],
      week: ['Call legal aid or the court clerk. Ask how much notice to give and how to deliver it.', 'Give them the written notice and keep a copy.'],
      month: ['If the notice runs out and they are still there, file in court. Ask for a fee waiver if you cannot pay.'],
      call: [['1-800-799-7233', 'if you are afraid of them, day or night']],
      link: [['Unwanted House Guest: steps and a notice', 'unwanted-house-guest.html'], ['Free legal aid', 'https://www.lawhelp.org/']] },
    { id: 'spouse', rank: 13, label: 'My husband or wife died',
      now: ['Make sure this month’s bills can be paid. Almost everything else can wait.'],
      week: ['Order 10 to 15 certified death certificates.', 'Make sure Social Security knows, and do not spend the last payment.', 'Find the will and check who is named on each account.'],
      month: ['Apply for survivor benefits. Nobody sends them on their own.', 'Do not pay a collector until you know the debt is yours.'],
      call: [['1-800-772-1213', 'Social Security']],
      link: [['After Losing a Spouse', 'death-of-a-spouse.html']] },
    { id: 'divorce', rank: 14, label: 'Separating or divorcing',
      now: ['Copy every financial record before anything moves.'],
      week: ['Pull your own credit report at AnnualCreditReport.com.', 'Open an account in your own name. Do not empty the joint one.'],
      month: ['Write down what the household really costs each month.', 'Dividing a 401(k)? Ask your lawyer about a QDRO. The divorce decree alone is not enough.'],
      call: [], link: [['Recovering From Divorce', 'recovering-from-divorce.html']] }
  ];
  var picks = document.getElementById('mp-picks'), out = document.getElementById('mp-out'), sheet = document.getElementById('mp-sheet'),
    err = document.getElementById('mp-err');
  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  T.forEach(function (t) {
    var l = el('label', '', 'mp-pick'), i = document.createElement('input');
    i.type = 'checkbox'; i.value = t.id; l.appendChild(i); l.appendChild(el('span', t.label)); picks.appendChild(l);
  });
  function section(title, items) {
    if (!items.length) return;
    sheet.appendChild(el('h3', title));
    var ul = el('ul', '', 'mp-steps');
    items.forEach(function (s) {
      var li = document.createElement('li'), l = document.createElement('label'), i = document.createElement('input');
      i.type = 'checkbox'; l.appendChild(i); l.appendChild(el('span', s)); li.appendChild(l); ul.appendChild(li);
    });
    sheet.appendChild(ul);
  }
  function build() {
    var on = [].slice.call(picks.querySelectorAll('input:checked')).map(function (i) { return i.value; });
    err.textContent = on.length ? '' : 'Pick at least one problem first.';
    if (!on.length) { out.hidden = true; return; }
    var chosen = T.filter(function (t) { return on.indexOf(t.id) !== -1; }).sort(function (a, b) { return a.rank - b.rank; });
    var all = function (k) { var r = []; chosen.forEach(function (t) { (t[k] || []).forEach(function (s) { if (r.indexOf(s) === -1) r.push(s); }); }); return r; };
    sheet.textContent = '';
    sheet.appendChild(el('p', 'HUSTLIN’ · hustlin.org', 'hs-brand'));
    var h = el('h2', 'My plan'); h.tabIndex = -1; sheet.appendChild(h);
    sheet.appendChild(el('p', chosen.map(function (t) { return t.label; }).join(' · '), 'mp-for'));
    section('Today', all('now')); section('This week', all('week')); section('This month', all('month'));
    var calls = {}, order = [];
    chosen.forEach(function (t) { t.call.forEach(function (c) { if (!calls[c[0]]) { calls[c[0]] = c[1]; order.push(c[0]); } }); });
    if (order.length) {
      sheet.appendChild(el('h3', 'Numbers to call (free)'));
      var ul = el('ul', '', 'mp-calls');
      order.forEach(function (n) {
        var li = document.createElement('li'), a = el('a', n); a.href = 'tel:' + n.replace(/\D/g, '');
        li.appendChild(a); li.appendChild(document.createTextNode(': ' + calls[n])); ul.appendChild(li);
      });
      sheet.appendChild(ul);
    }
    sheet.appendChild(el('h3', 'Letters and guides'));
    var lk = el('ul'), seen = {};
    chosen.forEach(function (t) { t.link.forEach(function (x) {
      if (seen[x[1]]) return; seen[x[1]] = 1;
      var li = document.createElement('li'), a = el('a', x[0]); a.href = x[1];
      if (/^https:/.test(x[1])) { a.target = '_blank'; a.rel = 'noopener'; }
      li.appendChild(a); li.appendChild(el('span', ' (' + (/^https:/.test(x[1]) ? x[1].replace(/^https:\/\/(www\.)?|\/$/g, '') : 'hustlin.org/' + x[1]) + ')', 'mp-url')); lk.appendChild(li);
    }); });
    sheet.appendChild(lk);
    sheet.appendChild(el('p', 'Cannot pay everything? Food and medicine first. Then rent and utilities, then the car or bus to work, then court-ordered payments. Credit cards and old medical bills last.', 'hs-local mp-order'));
    sheet.appendChild(el('p', 'Free from Hustlin’ · General education, not legal or financial advice. Rules differ by state. Checked December 2026.', 'hs-foot'));
    var rem = document.getElementById('mp-remind');
    if (rem && window.HFYCal) {
      var now = new Date(), t = 'Open your plan and check off what is done. Pick up the next step.\nhttps://hustlin.org/my-plan.html';
      rem.textContent = '';
      rem.appendChild(HFYCal.buttons([
        { date: HFYCal.plus(now, 7), title: 'Check my plan', text: t, glabel: 'Google: in one week' },
        { date: HFYCal.plus(now, 30), title: 'Check my plan', text: t, glabel: 'Google: in 30 days' }], 'check-my-plan.ics', 'Remind me in a week and in a month'));
    }
    out.hidden = false;
    h.focus({ preventScroll: true });
    out.scrollIntoView({ block: 'start' });
  }
  document.getElementById('mp-form').addEventListener('submit', function (e) { e.preventDefault(); build(); });
  document.getElementById('mp-clear').addEventListener('click', function () {
    picks.querySelectorAll('input').forEach(function (i) { i.checked = false; });
    out.hidden = true; sheet.textContent = ''; err.textContent = '';
    picks.scrollIntoView({ block: 'center' });
  });
})();
