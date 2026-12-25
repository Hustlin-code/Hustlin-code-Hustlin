/* deadlines.js — deadline-finder.html. Date math in the browser, nothing saved.
   Every rule names its source on the page. Checked 2026-12-24.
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
      note: 'This is for SSI cut or stopped for a money or living-situation reason. If the letter says your medical condition improved, the rules are different: you have 10 days, plus mail time, to ask to keep your benefits. Call Social Security or legal aid right away.' },
    ssadeny: { ask: 'Date printed on the letter', rows: [
      [60, 'Aim to appeal by this date', 'You have 60 days from the day you get the letter. Counting 5 days for mail, the latest day is {65}.']],
      note: 'Appeal instead of starting a new claim, unless a lawyer tells you otherwise. Many disability lawyers and legal aid offices look at a case for free.' },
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
    insurance: { ask: 'Date your job coverage ends', rows: [
      [60, 'Pick a Marketplace plan by this date', 'After that you may have to wait for open enrollment.']],
      note: 'You can also apply up to 60 days before coverage ends. Medicaid has no deadline.' },
    hospital: { ask: 'Date of the first bill after you left the hospital', rows: [
      [240, 'A nonprofit hospital must take your aid application until at least this date', 'Apply sooner if you can. It can take back a bill it already sent to collections.']],
      note: 'This is a federal rule for nonprofit hospitals. Other hospitals set their own.', link: ['letters-and-scripts.html#hospital', 'Get the letter'] },
    court: { none: 'Go by the date on the papers.', note: 'Every state sets its own deadline for lawsuits and evictions, and some are only a few days. Do not guess. Find the date on the papers, or call the court clerk and ask, “What is the last day to file my answer?” Then find free legal help at LawHelp.org today.' },
    unemployment: { none: 'Go by the date on the letter.', note: 'Every state sets its own appeal deadline for unemployment, and many are short. It is printed on the denial. File the appeal even if you are still gathering proof, and keep checking in every week.' }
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
    if (d > today && kind.value !== 'insurance') { out.appendChild(el('p', 'That date has not happened yet. Check the date on the letter.', 'df-late')); return; }
    r.rows.forEach(function (x) {
      var due = add(d, x[0]), left = Math.round((due - today) / 864e5), box = el('div', '', 'df-row' + (left < 0 ? ' is-past' : ''));
      box.appendChild(el('p', x[1], 'df-what')); box.appendChild(el('p', fmt(due), 'df-big'));
      box.appendChild(el('p', left > 1 ? left + ' days left' : left === 1 ? '1 day left' : left === 0 ? 'That is today' : 'This date has passed. Ask anyway, and say why you are late.', left < 8 ? 'df-late' : 'df-left'));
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
