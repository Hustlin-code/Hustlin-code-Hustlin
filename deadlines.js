/* deadlines.js — deadline-finder.html. Date math in the browser, nothing saved.
   Every rule names its source on the page. Checked 2027-01-01.
   MONTHLY CHECK: see "Deadline Finder" in claude/RECHECK-LIST.md (Project docs).
   A new kind needs three things: a rule here, an option and a table row in
   deadline-finder.html. future:1 = the date may be ahead. late = what to say
   when asking late does not work.
   The date shown big is always the EARLY one: counted from the date printed on
   the letter, with no mail time added. SSA adds 5 days for mail; that later
   date is shown as "the latest", never as the target. */
(function () {
  'use strict';
  var R = {
    overpay: { ask: 'Date printed on the letter', rows: [
      [30, 'Ask for a waiver or an appeal by this date', 'Social Security will not start taking the money while it decides. If you do nothing, it can keep half of each Social Security check, or 10% of an SSI payment.'],
      [60, 'Aim to file any appeal by this date', 'You have 60 days from the day you get the letter. Social Security assumes that is 5 days after the date on it, which makes the latest day {65}.']],
      note: 'A waiver says “I should not have to pay this back” (Form SSA-632). There is no deadline to ask for one, but asking early stops the collection. An appeal says “this is wrong” (Form SSA-561). You can ask for both.', link: ['letters-and-scripts.html#ssa-waiver', 'Get the letter'] },
    ssicut: { ask: 'Date printed on the letter', rows: [
      [10, 'Appeal by this date to keep the same SSI payment', 'If you appeal within 10 days of getting the letter, your payment keeps coming while they decide. With 5 days for mail, the latest day is {15}.'],
      [60, 'Aim to file any appeal by this date', 'Counting 5 days for mail, the latest day is {65}. If you lose the appeal, you may have to pay back the extra.']],
      note: 'This is for SSI cut or stopped for a money or living-situation reason. If the letter says your health got better, pick “Disability says my condition improved” instead.' },
    ssadeny: { ask: 'Date printed on the letter', rows: [
      [60, 'Aim to appeal by this date', 'You have 60 days from the day you get the letter. Counting 5 days for mail, the latest day is {65}.']],
      note: 'Appeal instead of starting a new claim, unless a lawyer tells you otherwise. It is 60 days again at each step after this one. Many disability lawyers and legal aid offices look at a case for free.' },
    snap: { ask: 'Date printed on the letter', rows: [
      [10, 'Ask for a hearing by about this date to keep your benefits', 'If your SNAP is being cut or stopped, ask before the change takes effect. That date is on the letter, and it is often about 10 days out. Go by the letter.'],
      [90, 'Last day to ask for a hearing under the federal rule', 'You can ask by phone, in person or in writing.']],
      note: 'If you keep benefits during the appeal and lose, you may have to pay some back.' },
    medicaid: { ask: 'Date printed on the letter', rows: [
      [10, 'Ask for a hearing by about this date to keep your coverage', 'Ask before the change takes effect. That date is on the letter.'],
      [30, 'Treat this as your last day to ask for a hearing', 'Some states give 30 days and others give up to 90. Your letter has the real number.']],
      note: 'You can also just reapply. Medicaid is open all year.' },
    hours: { ask: 'Date printed on the letter', rows: [
      [30, 'Send proof by this date', 'You have 30 calendar days to show your 80 hours, or to show you are excused.']],
      note: 'Proof can be pay stubs, a school or training letter, or a note from the place you volunteer. Excused groups include people who are pregnant, medically frail, in treatment, caring for a child 13 or under, or who were locked up in the last three months.', link: ['handouts.html#hours-log', 'Print a monthly hours log'] },
    collector: { ask: 'Date you got the collector’s notice', rows: [
      [30, 'Mail your dispute by this date', 'Dispute in writing within 30 days and the collector has to stop collecting until it sends proof.']],
      note: 'If you got court papers, this is not your deadline. Answer the court by the date on the papers.', link: ['letters-and-scripts.html#validation', 'Get the letter'] },
    insurance: { future: 1, ask: 'Date your job coverage ends', rows: [
      [60, 'Pick a Marketplace plan by this date', 'After that you may have to wait for open enrollment.']],
      note: 'You can also apply up to 60 days before coverage ends. Medicaid has no deadline. Joining the plan at a husband’s or wife’s job is faster: usually 30 days. Lost Medicaid or CHIP instead? You get 90 days.' },
    hospital: { ask: 'Date of the first bill after you left the hospital', rows: [
      [240, 'A nonprofit hospital must take your aid application until at least this date', 'Apply sooner if you can. It can take back a bill it already sent to collections.']],
      note: 'This is a federal rule for nonprofit hospitals. Other hospitals set their own.', link: ['letters-and-scripts.html#hospital', 'Get the letter'] },
    ssacdr: { ask: 'Date printed on the letter', rows: [
      [10, 'Ask to keep your payments by this date', 'Ask for an appeal, and say you want your payments to keep coming while they decide. You have 10 days from the day you get the letter. With 5 days for mail, the latest day is {15}.'],
      [60, 'Aim to file any appeal by this date', 'Counting 5 days for mail, the latest day is {65}.']],
      note: 'This is for disability, SSDI or SSI. If you lose the appeal, you may have to pay back what you got while you waited. Legal aid handles these for free if you qualify.' },
    wic: { ask: 'Date printed on the letter', rows: [
      [15, 'Ask for a hearing by this date to keep your WIC', 'WIC has to warn you at least 15 days before it stops. Ask before the stop date on the letter.'],
      [60, 'Aim to ask for a hearing by this date', 'Every state has to give you at least 60 days.']],
      note: 'If you were turned down the first time you applied, or your time on WIC ran out, you can still ask for a hearing, but you will not get WIC while you wait.' },
    cash: { none: 'Go by the date on the letter.', note: 'Cash help (TANF), heating help and child care help are run by each state, and each state sets its own deadline. It is on the letter. If help is being cut, ask for a hearing before the change date, and ask if it can keep coming while you wait.' },
    renewal: { future: 1, ask: 'Date your Medicaid ended', rows: [
      [90, 'Send the renewal form in by this date', 'Your state has to look at it without making you start over. Some states give you longer.']],
      note: 'This is for Medicaid that ended because a form or a paper was missing. After this date, apply again. Medicaid is open all year.' },
    cobra: { future: 1, ask: 'Date your job plan ended, or the date on the COBRA notice. Use the later one', rows: [
      [60, 'Sign up for COBRA by this date', 'It reaches back to the day your job plan ended.']],
      note: 'After you sign up, you have 45 days to make the first payment. COBRA often costs a lot, because you pay the share your job used to pay. Check Medicaid and the Marketplace before you decide.' },
    market: { ask: 'Date on your Eligibility Notice', rows: [
      [90, 'Ask for an appeal by this date', 'This covers being turned down for a plan, or getting less help with the cost than you should.']],
      note: 'If waiting could seriously hurt your health, ask for a faster appeal. States that run their own website may set a different date.' },
    planno: { ask: 'Date printed on the denial', rows: [
      [180, 'File your appeal with the plan by this date', 'You have 180 days from the day you get the denial. Ask your doctor for a letter that says why you need the care.']],
      note: 'If it is urgent, ask for a fast appeal. You can ask for an outside review at the same time. This is for job and Marketplace plans. Medicare and Medicaid have their own rules on this page.' },
    planfinal: { ask: 'Date on the plan’s final denial', rows: [
      [120, 'Ask for an outside review by this date', 'The rule is four months from the day you get the final denial. This date is a little early on purpose.']],
      note: 'Somebody who does not work for the insurance company decides. The final denial has to tell you how to ask.' },
    medicare: { ask: 'Date on your Medicare Summary Notice', rows: [
      [120, 'Aim to appeal by this date', 'You have 120 days from the day you get the notice. Medicare counts 5 days for mail, which makes the latest day {125}. The last day to appeal is also printed on the notice.']],
      note: 'This is for Original Medicare. Told to leave the hospital too soon? That one moves much faster. Call the number on the hospital’s Medicare notice before you leave.' },
    medadv: { ask: 'Date on the plan’s denial', rows: [
      [65, 'Ask the plan to reconsider by this date', 'You have 65 days from the date on the denial.']],
      note: 'If waiting could seriously hurt your health, you or your doctor can ask for a fast decision. Late? Send it anyway and say why.' },
    estimate: { ask: 'Date on the first bill', rows: [
      [120, 'Start your dispute by this date', 'This works if you did not use insurance, you got a written estimate first, and the bill is at least $400 more than the estimate.']],
      note: 'It costs $25 to start at CMS.gov/medical-bill-rights. If you win, the $25 comes off what you owe. Call the billing office first. They may just fix it.' },
    irsmatch: { ask: 'Date printed on the notice', rows: [
      [30, 'Answer by this date', 'It is not a bill yet. Say if you agree or disagree, and send copies of your proof. Call the number on the notice if you need more time.']],
      late: 'This date has passed. Answer anyway, today.',
      note: 'If you do not answer, the next letter is usually the 90-day one. Living outside the country? You get 60 days.' },
    irs90: { ask: 'Date printed on the notice', rows: [
      [90, 'File with the U.S. Tax Court by this date', 'The last day is printed on the notice. Go by that one. The IRS cannot give you more time, even if you are still talking to them.']],
      late: 'This date has passed. Check the last day printed on the notice, and call a low income taxpayer clinic today.',
      note: 'This is the only way to fight it in court before you pay. Low income taxpayer clinics help for free or close to it. Search for “low income taxpayer clinic” on IRS.gov. If the notice went to an address outside the country, you get 150 days.' },
    irslevy: { ask: 'Date printed on the letter', rows: [
      [30, 'Ask for a hearing by this date', 'Send Form 12153. If you ask on time, the IRS generally has to hold off on taking your pay or bank money for that tax while it decides.'],
      [365, 'Last day to ask for the backup hearing', 'It is called an equivalent hearing. It does not stop the IRS from collecting, and you cannot take the answer to court.']],
      late: 'This date has passed. Call the number on the letter today and ask about a payment plan.',
      note: 'You can also set up a payment plan, or ask them to wait if you cannot pay for food and rent.', link: ['blog/havent-filed-taxes-in-years.html', 'Behind on taxes? Start here'] },
    irsmath: { ask: 'Date printed on the notice', rows: [
      [60, 'Ask them to undo the change by this date', 'The IRS fixed what it says is a math or paperwork mistake. Ask within 60 days and it has to take the change back. If it still thinks it is right, it has to send you a notice you can fight in court.']],
      note: 'If the change is right, you do not have to ask for anything.' },
    vadeny: { ask: 'Date printed on the decision letter', rows: [
      [365, 'Ask for a higher-level review or a Board appeal by this date', 'You have 1 year from the date on the letter.']],
      late: 'This date has passed. You can still file a Supplemental Claim with new evidence.',
      note: 'Have new evidence? A Supplemental Claim has no deadline, but filing within the year can protect your back pay. If two people are claiming the same benefit, you only have 60 days.', link: ['veterans.html', 'Free help with a VA claim'] },
    vacut: { ask: 'Date printed on the letter', rows: [
      [30, 'Ask for a hearing by this date to keep the same payment', 'If you ask in time, your payment stays the same until they decide.'],
      [60, 'Send your evidence by this date', 'Medical records and a letter from your doctor help most.']],
      note: 'This is for a letter that says VA plans to lower your rating or payment. A service officer can answer it with you for free.', link: ['veterans.html', 'Find free help'] },
    vadebt: { ask: 'Date on the first debt letter', rows: [
      [30, 'Dispute it by this date', 'If you dispute a benefit overpayment in time, VA stops collecting while it decides.'],
      [365, 'Ask VA to forgive it by this date', 'This is called a waiver. It covers benefit overpayments and copay bills.']],
      note: 'For a copay bill, also act by the due date on it, so late charges do not start.', link: ['veterans.html', 'What to say to VA'] },
    debit: { ask: 'Date the bank sent the statement that shows it', rows: [
      [60, 'Tell the bank by this date', 'Wait longer and you could lose whatever gets taken after this date.']],
      late: 'This date has passed. Call the bank anyway. If you were in the hospital or away, the bank has to give you more time.',
      note: 'Lost the card, or somebody stole it? Call today. Tell the bank within 2 business days and the most you can lose is $50. After that it can be $500.' , link: ['need-help-today.html#sent-money', 'I sent money to a scammer'] },
    creditbill: { ask: 'Date of the first statement with the mistake', rows: [
      [60, 'Your letter has to get there by this date', 'Mail it at least a week early, to the address for billing questions, not the one for payments.']],
      note: 'This covers charges you did not make, wrong amounts, and things that never came. It has to be in writing to keep your full rights. The company has to answer within 30 days and settle it within 90.' },
    denied: { ask: 'Date on the letter', rows: [
      [60, 'Ask for your free report by this date', 'The letter names the company the report came from. Ask that company, not the one that turned you down.']],
      note: 'This is for a loan, job, apartment or bank account you lost because of a report. It is on top of your regular free reports. Wrong information? You can dispute it any time.', link: ['blog/second-chance-bank-accounts.html', 'Turned down for a bank account'] },
    loan: { ask: 'Date printed on the notice', rows: [
      [30, 'If it says wage garnishment: ask for a hearing in writing by this date', 'Ask in time and they cannot start taking your pay until the hearing is decided.'],
      [65, 'If it says offset: object or make a deal by this date', 'Offset means they take your tax refund or part of your Social Security. They may only send this notice once.']],
      note: 'Checked December 24, 2026: both were paused for loans the Education Department holds. Some older loans are held by other agencies, and those can still garnish. Answer any notice you get.', link: ['blog/student-loan-default-what-to-do.html', 'How to get out of default'] },
    fired: { ask: 'Date it happened. For harassment, the last time', rows: [
      [180, 'Aim to file with the EEOC by this date', 'This is the safe date in every state.'],
      [300, 'Last day where your state or city has its own agency for this', 'Many places do. Ask the EEOC which date is yours. Do not guess.']],
      late: 'This date has passed. Ask the EEOC or a lawyer today if anything else applies.',
      note: 'This is for being fired, turned down, paid less or harassed because of race, color, religion, sex, pregnancy, national origin, disability, genetic information, or age 40 and up, or for speaking up about it. Federal workers have only 45 days to contact their agency’s EEO counselor.', link: ['need-help-today.html#legal', 'Find a free lawyer'] },
    safety: { ask: 'Date they punished you', rows: [
      [30, 'File with OSHA by this date', 'You can file online, by phone or by mail. It is free.']],
      late: 'This date has passed. Call OSHA anyway and ask if another law gives you longer.',
      note: 'This is for being fired, cut back or punished because you reported something unsafe at work. Some other whistleblower laws give you more time.' },
    wages: { ask: 'Payday you were shorted', rows: [
      [730, 'Federal time limit for that paycheck', 'It is 2 years, or 3 if the boss broke the law on purpose. Older paychecks drop off first, so file now.']],
      late: 'This date has passed for that paycheck. It may be 3 years if it was on purpose, and your state may give you longer. Ask.',
      note: 'This is for minimum wage and overtime. Your state labor office takes wage claims for free, and its time limit may be different.', link: ['blog/lost-your-job.html', 'Lost your job? Start here'] },
    hurt: { none: 'Tell your boss in writing today.', note: 'Every state sets its own deadlines for workers’ comp: one to tell your boss and one to file the claim. Some are only days or weeks. Ask your state’s workers’ comp office, “What is my last day to report this, and my last day to file?”' },
    mortgage: { future: 1, ask: 'Date of the foreclosure sale', rows: [
      [-90, 'Best day to have your whole application in', 'In by this date, you also get the right to appeal if they say no to changing your loan.'],
      [-38, 'Last day for the strongest protection', 'The mortgage company has to have everything it asked for more than 37 days before the sale. Then it generally cannot hold the sale until it gives you an answer.']],
      late: 'This date has passed. Call the mortgage company and a housing counselor today anyway.',
      note: 'No sale date yet? Apply now. A company generally cannot start a foreclosure until you are more than 120 days behind. Smaller lenders follow fewer of these rules. Housing counselors approved by HUD are free for this: 800-569-4287.', link: ['need-help-today.html#rent', 'Help with housing'] },
    rentaid: { none: 'Go by the date on the letter.', note: 'If your Section 8 voucher or public housing is being denied or ended, the housing authority sets the deadline to ask for a hearing. It can be short. Ask in writing, keep a copy, and call legal aid the same day.' },
    housing: { ask: 'Date it happened', rows: [
      [365, 'File with HUD by this date', 'You have 1 year from the last time it happened.']],
      late: 'This date has passed. You may still have time for a lawsuit, which is generally 2 years. Ask a lawyer today.',
      note: 'This is for being turned away, evicted or treated differently because of race, color, religion, national origin, sex, disability, or having kids. Facing eviction right now? Answer the court papers first.', link: ['need-help-today.html#legal', 'Find a free lawyer'] },
    fema: { ask: 'Date on the decision letter', rows: [
      [60, 'Mail or upload your appeal by this date', 'It has to be postmarked within 60 days of the date on the letter. “Not approved” often just means a paper was missing.']],
      note: 'Have not applied yet? That is a separate deadline for each disaster. Look yours up at DisasterAssistance.gov.' },
    court: { none: 'Go by the date on the papers.', note: 'Every state sets its own deadline for lawsuits, evictions and money taken from your pay or bank account, and some are only a few days. Do not guess. Find the date on the papers, or call the court clerk and ask, “What is the last day to file my answer?” Then find free legal help at LawHelp.org today.' },
    unemployment: { none: 'Go by the date on the letter.', note: 'Every state sets its own appeal deadline for unemployment, and many are short. It is printed on the letter, and it covers a letter that says you were overpaid too. File the appeal even if you are still gathering proof, and keep checking in every week.' }
  };
  var kind = document.getElementById('df-kind'), date = document.getElementById('df-date'), wrap = document.getElementById('df-datewrap'),
    lab = document.getElementById('df-datelabel'), out = document.getElementById('df-out');
  function el(t, s, c) { var n = document.createElement(t); if (s) n.textContent = s; if (c) n.className = c; return n; }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function fmt(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  function show() {
    var r = R[kind.value]; out.textContent = '';
    wrap.hidden = !r || !!r.none; if (!r) return;
    if (r.none) { out.appendChild(el('p', r.none, 'df-big')); out.appendChild(el('p', r.note)); return; }
    lab.firstChild.nodeValue = r.ask;
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date.value); if (!m || +m[1] < 2000) return;
    var d = new Date(+m[1], m[2] - 1, +m[3]), now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (d > today && !r.future) { out.appendChild(el('p', 'That date has not happened yet. Check the date on the letter.', 'df-late')); return; }
    r.rows.forEach(function (x) {
      var due = add(d, x[0]), left = Math.round((due - today) / 864e5), box = el('div', '', 'df-row' + (left < 0 ? ' is-past' : ''));
      box.appendChild(el('p', x[1], 'df-what')); box.appendChild(el('p', fmt(due), 'df-big'));
      box.appendChild(el('p', left > 1 ? left + ' days left' : left === 1 ? '1 day left' : left === 0 ? 'That is today' : r.late || 'This date has passed. Ask anyway, and say why you are late.', left < 8 ? 'df-late' : 'df-left'));
      var wd = due.getDay(), back = wd === 6 ? 1 : wd === 0 ? 2 : 0;
      if (back && left > back && kind.value !== 'insurance') box.appendChild(el('p', 'That is a weekend, when most offices are closed. Aim for ' + fmt(add(due, -back)) + '.'));
      box.appendChild(el('p', x[2].replace(/\{(\d+)\}/g, function (_, n) { return fmt(add(d, +n)); })));
      if (left >= 0 && window.HFYCal) box.appendChild(HFYCal.buttons([{ date: due, title: 'Deadline: act on your letter', text: x[1] + '. The date on the letter wins if it is different.\nhttps://hustlin.org/deadline-finder.html', alarms: left > 3 ? ['-P2DT15H', 'PT9H'] : ['PT9H'] }], 'letter-deadline.ics'));
      out.appendChild(box);
    });
    if (window.HFYCal && out.querySelector('.mc-add')) out.appendChild(el('p', 'We never see your date. The calendar title does not say what the letter is about, but the notes do say what to ask for, and anyone who shares your calendar can read them.', 'nh-note nh-noprint'));
    out.appendChild(el('p', r.note));
    if (r.link) { var p = el('p'), a = el('a', r.link[1]); a.href = r.link[0]; p.appendChild(a); out.appendChild(p); }
    var pr = el('button', 'Print this', 'nh-btn nh-alt nh-noprint'); pr.type = 'button'; pr.addEventListener('click', function () { window.print(); }); out.appendChild(pr);
  }
  kind.addEventListener('change', show); date.addEventListener('input', show); date.addEventListener('change', show);
  document.getElementById('df-form').addEventListener('submit', function (e) { e.preventDefault(); show(); });
  show();
})();
