/* money-dates.mjs - the one list of dates behind money-calendar.html and the
   subscribable files in assets/calendars/. Pure data, safe to import.
   Edit here, then: node tools/build-money-calendar.mjs
   Checked 2026-12-25. NEXT YEAR: the file names carry no year on purpose, so
   people who subscribed get the new dates. ADD 2028 rows in November 2027. */
export const CHECKED = '2026-12-25';
const W = (d1, d2, d3) => [d1, d2, d3];
/* 2nd, 3rd and 4th Wednesdays, from SSA's 2027 payment calendar (EN-05-10031-2027) */
const WED = [W('01-13','01-20','01-27'), W('02-10','02-17','02-24'), W('03-10','03-17','03-24'), W('04-14','04-21','04-28'),
  W('05-12','05-19','05-26'), W('06-09','06-16','06-23'), W('07-14','07-21','07-28'), W('08-11','08-18','08-25'),
  W('09-08','09-15','09-22'), W('10-13','10-20','10-27'), W('11-10','11-17','11-24'), W('12-08','12-15','12-22')];
const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const wed = (n) => WED.map((w, i) => ['2027-' + w[n], 'Social Security payment day', `Your ${M[i]} payment.`]);
export const GROUPS = [
  { id: 'ssi', name: 'SSI', who: 'You get Supplemental Security Income', dates: [
    ['2026-12-31', 'SSI payment day', 'This is January’s payment, a day early for the holiday. It has the 3.6% raise in it. The next one is February 1.'],
    ['2027-02-01', 'SSI payment day', 'February’s payment.'], ['2027-03-01', 'SSI payment day', 'March’s payment.'],
    ['2027-04-01', 'SSI payment day', 'April’s payment.'],
    ['2027-04-30', 'SSI payment day', 'This is May’s payment, a day early. Nothing comes in May. The next one is June 1.'],
    ['2027-06-01', 'SSI payment day', 'June’s payment.'], ['2027-07-01', 'SSI payment day', 'July’s payment.'],
    ['2027-07-30', 'SSI payment day', 'This is August’s payment, two days early. Nothing comes in August. The next one is September 1.'],
    ['2027-09-01', 'SSI payment day', 'September’s payment.'], ['2027-10-01', 'SSI payment day', 'October’s payment.'],
    ['2027-11-01', 'SSI payment day', 'November’s payment.'], ['2027-12-01', 'SSI payment day', 'December’s payment.'],
    ['2027-12-30', 'SSI payment day', 'This is January 2028’s payment, two days early.'] ] },
  { id: 'ss-1-10', name: 'Social Security, born 1st to 10th', who: 'Your birthday is the 1st through the 10th of any month', dates: wed(0) },
  { id: 'ss-11-20', name: 'Social Security, born 11th to 20th', who: 'Your birthday is the 11th through the 20th', dates: wed(1) },
  { id: 'ss-21-31', name: 'Social Security, born 21st to 31st', who: 'Your birthday is the 21st through the 31st', dates: wed(2) },
  { id: 'ss-3rd', name: 'Social Security, paid on the 3rd', who: 'You started before May 1997, or you get Social Security and SSI', dates: [
    ['2026-12-31', 'January’s payment, early for the holiday and weekend.'], ['2027-02-03', 'February’s payment.'], ['2027-03-03', 'March’s payment.'],
    ['2027-04-02', 'April’s payment, a day early.'], ['2027-05-03', 'May’s payment.'], ['2027-06-03', 'June’s payment.'], ['2027-07-02', 'July’s payment, a day early.'],
    ['2027-08-03', 'August’s payment.'], ['2027-09-03', 'September’s payment.'], ['2027-10-01', 'October’s payment, two days early.'],
    ['2027-11-03', 'November’s payment.'], ['2027-12-03', 'December’s payment.'] ].map(([d, n]) => [d, 'Social Security payment day', n]) },
  { id: 'va', name: 'VA disability', who: 'You get VA disability compensation', dates: [
    ['2026-12-31', 'December’s payment, a day early. It has the 3.6% raise in it.'], ['2027-02-01', 'January’s payment.'], ['2027-03-01', 'February’s payment.'],
    ['2027-04-01', 'March’s payment.'], ['2027-04-30', 'April’s payment, a day early. Nothing comes in May.'], ['2027-06-01', 'May’s payment.'],
    ['2027-07-01', 'June’s payment.'], ['2027-07-30', 'July’s payment, two days early. Nothing comes in August.'], ['2027-09-01', 'August’s payment.'],
    ['2027-10-01', 'September’s payment.'], ['2027-11-01', 'October’s payment.'], ['2027-12-01', 'November’s payment.'] ].map(([d, n]) => [d, 'VA payment day', n]) },
  { id: 'taxes', name: 'Tax dates', who: 'Everyone who files, plus gig and self-employed workers', dates: [
    ['2027-01-15', 'Quarterly tax payment due', 'Last payment for 2026 if you are self-employed or do gig work.'],
    ['2027-02-01', 'W-2s are due to you', 'Your employer has to send your 2026 W-2 by today. Missing? Call them first.'],
    ['2027-02-15', 'Held refunds can start moving', 'The IRS cannot send a refund with the Earned Income Tax Credit or Additional Child Tax Credit before mid-February. Most take until about early March.'],
    ['2027-04-15', 'Federal tax return due', 'File, or ask for more time. Extra time to file is not extra time to pay. For most people it is also the last day to claim a 2023 refund. First quarterly payment for 2027 is due too.'],
    ['2027-06-15', 'Quarterly tax payment due', 'Second payment for 2027.'], ['2027-09-15', 'Quarterly tax payment due', 'Third payment for 2027.'],
    ['2027-10-15', 'Late tax returns due', 'Last day to file if you asked for more time in April.'] ] },
  { id: 'health', name: 'Health coverage dates', who: 'Marketplace, Medicare or Medicaid', dates: [
    ['2027-01-31', 'Marketplace sign-up ends', 'Last day to pick a 2027 plan on HealthCare.gov. It was moved from January 15. It is a Sunday, so do it sooner if you need help by phone. States with their own website set their own date.'],
    ['2027-03-31', 'Medicare sign-up windows close', 'Last day to switch if you are already in a Medicare Advantage plan, and the end of general sign-up for people who missed Part B.'],
    ['2027-07-01', 'Medicaid hours can cost you coverage', 'In about 30 places that gave extra time, missing the 80-hour rule can end coverage from here on. Eight states start January 1.'],
    ['2027-10-15', 'Medicare open enrollment starts', 'Compare drug and Medicare Advantage plans for 2028.'], ['2027-12-07', 'Medicare open enrollment ends', 'Last day to change plans for 2028.'] ] },
];
