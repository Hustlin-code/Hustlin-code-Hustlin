/**
 * =============================================================================
 *  blog-content.mjs  —  the only place a blog post is described.
 * =============================================================================
 *
 *  WHY THIS FILE EXISTS
 *  --------------------
 *  Adding a post used to mean editing four things by hand and hoping you
 *  remembered all four:
 *
 *      blog/<slug>.html      the post itself
 *      blog.html             an <a class="bp-card"> in the grid
 *      blog.html             an entry in the blogPost JSON-LD array
 *      sitemap.xml           a <url> block
 *
 *  Three of those four are now generated from this file by
 *  tools/build-blog-index.mjs. The one that drifted silently - the JSON-LD
 *  graph, which on 2026-08-08 listed four posts while the page displayed
 *  seven - cannot drift any more, because it is written from the same array
 *  that writes the cards.
 *
 *  The post body is still hand-written. That has not changed and should not:
 *  these are 1,000+ word pages, not template fills.
 *
 *  ADDING A POST - the whole procedure
 *  -----------------------------------
 *      1. write blog/<slug>.html by hand
 *      2. add one object to POSTS below, newest first
 *      3. node tools/build-blog-index.mjs
 *      4. node tools/stamp-footers.mjs
 *
 *  That is it. Step 3 rewrites the blog.html index, the JSON-LD graph and the
 *  sitemap block together, so they cannot disagree.
 *
 *  FIELD REFERENCE
 *  ---------------
 *    slug      required  filename inside blog/, without ".html"
 *    title     required  the canonical headline. MUST byte-match the
 *                        "headline" in the post's own Article JSON-LD, or
 *                        Google sees two different names for one URL.
 *                        --check enforces this.
 *    cardTitle optional  shorter display title for the index row. Falls back
 *                        to `title`. Use it when the SEO headline is long.
 *    dek       required  one or two sentences. This is the only prose a
 *                        reader gets before clicking - lead with the thing
 *                        they did not know, not with a description of the
 *                        article.
 *    category  required  must be a key in CATEGORIES below.
 *    date      required  YYYY-MM-DD, publication date. Drives ordering, the
 *                        "New" badge and datePublished.
 *    lastmod   optional  YYYY-MM-DD for the sitemap. Falls back to `date`.
 *                        Bump this when you materially revise a post.
 *    read      required  integer minutes.
 *    priority  optional  sitemap priority, defaults to 0.8.
 *    series    optional  label for a recurring column, e.g. "Week in Review".
 *                        Rendered as a pill so a weekly series reads as one
 *                        thing rather than fifty unrelated posts.
 *    featured  optional  only breaks a tie. The big panel is always the newest
 *                        post; when several share that date, the one marked
 *                        true gets it.
 *    archived  optional  true keeps the post OFF blog.html entirely - no card,
 *                        no Latest row, not counted in its category, not in the
 *                        blogPost JSON-LD - while keeping it in sitemap.xml and
 *                        fully live at its own URL. For a recurring column whose
 *                        editions are reachable from a hub page instead of from
 *                        the grid. Set it on the dated editions, never on the
 *                        hub. An archived post cannot also be `featured`;
 *                        build-blog-index.mjs fails on that combination.
 *
 *  ---- the post's own hero, stamped by tools/stamp-post-shell.mjs ----
 *    h1        required  the on-page headline. HTML is allowed and expected:
 *                        one <br> and one <em> wrapping the second clause,
 *                        which the amber accent color picks up. This is the
 *                        punchy two-beat version and is deliberately NOT the
 *                        same string as `title` - `title` is the SEO headline
 *                        that has to match the post's Article schema, this is
 *                        the one a human reads. Both are needed.
 *    heroSub   required  the standfirst under the headline. One or two
 *                        sentences, longer and more specific than `dek`.
 *    crumb     required  the last breadcrumb segment. Short - it sits after
 *                        "Hustlin' / Blog /" and wraps badly on a phone if
 *                        you paste the full title in.
 *
 *  PUNCTUATION - type the real character, never the entity
 *  --------------------------------------------------------
 *  Em dashes, ampersands and apostrophes go in here as themselves: "—", "&",
 *  "'". Not "&mdash;", not "&amp;". The builder escapes once for HTML and
 *  once for JSON, and an entity typed here survives the HTML pass unharmed
 *  but lands in the JSON-LD literally, so Google reads a headline containing
 *  the characters a-m-p-semicolon.
 *
 *  This matters most for `title`, which --check byte-compares against the
 *  post's own Article headline. "Yes - Here's How" and "Yes — Here's How" are
 *  different strings and the build stops until they agree.
 * =============================================================================
 */

/* Sections are ordered BY POST COUNT, biggest first - see CATEGORY_ORDER
   below - so the array order here is only the tie-break. Two categories on
   three posts each appear in the order they are listed here, which is a
   reader journey rather than an alphabet: someone who cannot open a checking
   account is not there for the market recap.

   Order the array by who needs it most and let the counts do the rest. */
export const CATEGORIES = [
  {
    key: 'housing',
    name: 'Housing',
    blurb: 'Keeping the roof you have, and what to do when rent is late.',
  },
  {
    key: 'work',
    name: 'Work',
    blurb: 'Losing a paycheck, replacing it, and the benefits in between.',
  },
  {
    key: 'benefits',
    name: 'Benefits',
    blurb: 'Keeping health coverage and food help when the rules change.',
  },
  {
    key: 'banking',
    name: 'Banking',
    blurb: 'Getting an account, keeping it, and what to do after a denial.',
  },
  {
    key: 'credit',
    name: 'Credit',
    blurb: 'What the score is actually measuring, and which levers move it.',
  },
  {
    key: 'debt',
    name: 'Debt',
    blurb: 'Payoff order, interest math, and which shortcuts are real.',
  },
  {
    key: 'saving',
    name: 'Saving',
    blurb: 'Building a buffer on an income that does not leave much room.',
  },
  {
    key: 'taxes',
    name: 'Taxes',
    blurb: 'What the rules actually say about the money taken out of your check.',
  },
  {
    key: 'reentry',
    name: 'Reentry',
    blurb: 'Money after incarceration — work, banking, and ID.',
  },
  {
    key: 'disability',
    name: 'Disability Finance',
    blurb: 'Saving without losing benefits. ABLE accounts, limits, and rules.',
  },
  {
    key: 'markets',
    name: 'Markets',
    blurb: 'How the tape actually moves, plus the weekly recap.',
  },
];

/* Posts merged into another post. The file stays in blog/ as a redirect stub
   (meta refresh + canonical), so the stampers must skip it and it must never
   get a POSTS entry again. Key: old file. Value: where it went. */
export const RETIRED_POSTS = {
  'chexsystems-explained.html': 'second-chance-bank-accounts.html',   // 2026-12-24
};

/* Newest first. The builder sorts by date anyway, so ordering here is for
   your benefit when you open the file, not the page's. */
export const POSTS = [
  /* The Week in Review hub.
     This is deliberately NOT another dated edition. Every dated edition starts
     ranking from zero and is stale in a week - on the 2026-08-15 search export
     the August 3-7 edition pulled 2,956 impressions at average position 9.9 and
     converted zero clicks, because the queries behind it ("s&p 500 august 7 2026
     close") die with the news. This page is the permanent address for the column,
     so links and authority accrue to one URL instead of scattering across 52.

     It does NOT duplicate the current edition and the dated editions do NOT
     canonical to it - they stay self-canonical so they can keep catching the
     dated news queries during their live window. This page earns its own
     ranking on evergreen "how to read a market week" intent.

     Bump `lastmod` whenever a new edition is added to the archive list.

     ADDING NEXT WEEK'S EDITION: write blog/week-in-review-<date>.html, add its
     manifest entry with `archived: true`, add a row to the archive table on
     this hub, and bump the hub's `lastmod`. The dated edition is then live and
     in the sitemap but does not add a card to the grid - one Week in Review row
     on blog.html, permanently, no matter how many editions exist. */
  {
    slug: 'week-in-review',
    h1: 'The market had a week.<br><em>Here is what actually moved.</em>',
    heroSub: 'A plain-English recap of every market week, and the part most recaps skip: how to read one yourself, so a headline stops being the same thing as a signal.',
    crumb: 'Week in Review',
    title: 'Stock Market Week in Review: How to Read the Market Week',
    cardTitle: 'Week in Review: the archive',
    dek: 'What moved the market this week, in plain English — plus the part most recaps skip: how to read a market week yourself and tell a real signal from a headline.',
    category: 'markets',
    series: 'Week in Review',
    date: '2026-08-15',
    lastmod: '2026-08-15',
    read: 7,
    priority: 0.8,
  },
  {
    slug: 'credit-card-minimum-payment-warning',
    h1: 'The minimum gets smaller.<br><em>Don\'t follow it down.</em>',
    heroSub: 'There is a box on your January card statement that is easy to miss. Read it once, and one small change can save you years.',
    crumb: 'The Minimum Payment Box',
    title: 'The Credit Card Minimum Payment Shrinks. Don\'t Follow It Down.',
    cardTitle: 'The minimum gets smaller. Don\'t follow it down.',
    dek: 'The same $55 a month can take 8 years or under 5. The difference is one setting, and a box on your January statement gives it away.',
    category: 'debt',
    date: '2026-12-29',
    read: 5,
  },
  {
    slug: 'medicaid-snap-80-hour-rule',
    h1: 'The 80-hour rules.<br><em>Keep Medicaid and SNAP.</em>',
    heroSub: 'Some adults now have to show 80 hours a month to keep health coverage or food benefits. Many people are excused, and most states will not cut anyone off before July.',
    crumb: 'The 80-Hour Rules',
    title: 'Medicaid and SNAP 80-Hour Work Rules: How to Keep Your Benefits',
    cardTitle: 'The 80-hour rules for Medicaid and SNAP',
    dek: 'Medicaid work rules start January 1, 2027. Most states will not cut anyone off before July, and many people are excused. Here is who, what counts, and how to prove it.',
    category: 'benefits',
    date: '2026-12-24',
    lastmod: '2026-12-31',
    read: 7,
  },
  {
    slug: 'havent-filed-taxes-in-years',
    h1: 'Haven\'t filed in years?<br><em>You may be owed money.</em>',
    heroSub: 'The IRS usually wants the last six years. The refund on each year only waits three. That tells you exactly where to start.',
    crumb: 'Haven\'t Filed in Years',
    title: 'Haven\'t Filed Taxes in Years? How to Catch Up, Step by Step',
    cardTitle: 'Haven\'t filed taxes in years? Start here',
    dek: 'You may be owed a refund, not a bill. Which year to do first, how to replace lost W-2s, and what changes if you were locked up.',
    category: 'taxes',
    date: '2026-12-24',
    lastmod: '2026-12-28',
    read: 7,
  },
  {
    slug: 'student-loan-default-what-to-do',
    h1: 'Student loans in default?<br><em>Use the pause.</em>',
    heroSub: 'The government is not taking paychecks or tax refunds for defaulted federal loans right now. No one has said when that ends. Here are the two ways out.',
    crumb: 'Student Loan Default',
    title: 'Student Loans in Default? What to Do While Collections Are Paused',
    cardTitle: 'Student loans in default? What to do now',
    dek: 'Garnishment is paused, not over. The two ways out of default, what each one costs you, and why consolidating now can limit your choices later.',
    category: 'debt',
    date: '2026-12-24',
    read: 7,
  },
  {
    slug: 'car-repossession-what-to-do',
    h1: 'Behind on the car?<br><em>Call before the tow truck.</em>',
    heroSub: 'In many states a lender can take your car after one missed payment, with no warning and no court. Here is what stops it, and what to do if it is already gone.',
    crumb: 'Car Repossession',
    title: 'Behind on Your Car? Repossession, Title Loans and Your Rights',
    cardTitle: 'Behind on the car? Before and after repossession',
    dek: 'In many states a lender can take the car after one missed payment, with no court date. What stops it, what they cannot do, and how to get it back.',
    category: 'debt',
    date: '2026-12-24',
    read: 7,
  },
  {
    slug: 'release-money-by-state',
    h1: 'Release money by state.<br><em>What you get at the gate.</em>',
    heroSub: 'It runs from nothing to $500, and the rules can shut you out for having money in your account. Here is what the law or policy says in 20 states and the federal system.',
    crumb: 'Release Money by State',
    title: 'Prison Release Money by State: How Much Gate Money You Get',
    cardTitle: 'Release money by state',
    dek: 'What 20 states and the federal system say they pay at release, who gets left out, and what to ask before the date.',
    category: 'reentry',
    date: '2026-12-24',
    read: 6,
  },
  {
    slug: 'eitc-money-people-dont-claim',
    h1: 'Money 1 in 5 people miss.<br><em>Four years are still open.</em>',
    heroSub: 'The Earned Income Tax Credit does not come to you. You have to file for it, even if you made too little to have to file. Early in 2027, you can claim four years at once.',
    crumb: 'Unclaimed EITC',
    title: 'The Tax Credit 1 in 5 People Don\'t Claim, and How to Get It Back',
    cardTitle: 'The tax credit 1 in 5 people don\'t claim',
    dek: 'One in five people who qualify for the EITC never claim it. Early in 2027, four different years are still open. Here is what each is worth.',
    category: 'taxes',
    date: '2026-12-24',
    read: 5,
  },
  {
    slug: 'refund-when-youre-behind-on-everything',
    h1: 'Behind on everything?<br><em>Make the refund count.</em>',
    heroSub: 'A refund is the one time a year many people have real money at once. Spread it thin and nothing gets fixed. Here is the order that stops the most damage.',
    crumb: 'Refund When You Are Behind',
    title: 'What to Do With a Tax Refund When You\'re Behind on Everything',
    cardTitle: 'A tax refund when you\'re behind on everything',
    dek: 'Spread a refund across every late bill and nothing gets fixed. What to pay first, what to leave alone, and a sample plan for $2,900.',
    category: 'debt',
    date: '2026-12-24',
    read: 5,
  },
  {
    slug: 'starting-over-in-january',
    h1: 'Starting over in January.<br><em>One job a week.</em>',
    heroSub: 'If last year took your job, your home, your marriage or your savings, a list of resolutions will not help. This is four weeks with one job in each.',
    crumb: 'Starting Over in January',
    title: 'Starting Over Financially in January: A Four-Week Plan',
    cardTitle: 'Starting over in January, week by week',
    dek: 'Not a list of resolutions. Four weeks, one job each: stop the damage, see the numbers, claim what you are owed, and set up one habit that lasts.',
    category: 'saving',
    date: '2026-12-24',
    read: 5,
  },
  {
    slug: 'behind-on-rent',
    h1: 'Behind on rent?<br><em>Start before the court does.</em>',
    heroSub: 'A late month is not an eviction yet. Who to call, what to offer your landlord, and what each piece of paper on your door actually means.',
    crumb: 'Behind on Rent',
    title: 'Behind on Rent? What to Do Before It Becomes an Eviction',
    cardTitle: 'Behind on rent? What to do first',
    dek: 'A late month is not an eviction yet. Who to call for rent help, what to offer your landlord, and what each notice on your door actually means.',
    category: 'housing',
    date: '2026-12-24',
    read: 6,
  },
  {
    slug: 'lost-your-job',
    h1: 'Lost your job?<br><em>Here is the first week, in order.</em>',
    heroSub: 'File for unemployment first. Then health insurance, food and bills, in the order that protects you most.',
    crumb: 'Lost Your Job',
    title: 'Lost Your Job? What to Do in the First Week, in Order',
    cardTitle: 'Lost your job? The first week, in order',
    dek: 'File for unemployment first. Then health insurance, food and bills, in the order that protects you most, plus what people get wrong.',
    category: 'work',
    date: '2026-12-24',
    lastmod: '2026-12-29',
    read: 5,
  },
  {
    slug: 'does-this-company-hire-felons',
    h1: 'Does this company hire felons?<br><em>How to actually find out.</em>',
    heroSub: 'The employer lists are copied from each other. Here is the ten-minute check that works on any company, including the ones nobody has listed.',
    crumb: 'Does This Company Hire Felons?',
    title: 'Does This Company Hire Felons? How to Actually Find Out',
    cardTitle: 'Does this company hire felons?',
    dek: 'We checked 31 employers the "felon-friendly" lists keep naming. Seven had a position published by the company itself. Here is the ten-minute check that works on any employer, listed or not.',
    category: 'reentry',
    date: '2026-08-17',
    lastmod: '2026-12-29',
    read: 11,
  },
  {
    slug: 'no-tax-on-overtime-what-you-actually-get',
    h1: 'No tax on overtime.<br><em>Except on most of it.</em>',
    heroSub: 'You get back about $33 to $73 for every $1,000 of time-and-a-half pay. Here is one worker’s 2026 pay stub turned into the exact number, and what to do if the W-2 box is blank.',
    crumb: 'No Tax on Overtime',
    title: 'No Tax on Overtime: What You Actually Get for 2026',
    cardTitle: 'No tax on overtime: what you actually get',
    dek: 'About $33 to $73 back for each $1,000 of time-and-a-half pay. One worker’s 2026 stub, line by line, and what to do if box 12 code TT on your W-2 is blank.',
    category: 'taxes',
    date: '2026-08-14',
    lastmod: '2027-01-01',
    read: 6,
  },
  {
    slug: 'savings-account-losing-to-inflation',
    h1: 'Is your savings account<br><em>losing to inflation?</em>',
    heroSub: 'A savings account is never standing still. It is either beating inflation or losing to it, and one subtraction tells you which. Here is how to run it, and what to do if the answer is the second one.',
    crumb: 'Savings vs. Inflation',
    title: 'Is Your Savings Account Losing to Inflation?',
    cardTitle: 'Is your savings account losing to inflation?',
    dek: 'The average account pays 0.38% while prices rise 3.4% — so the balance goes up and the buying power goes down. What the gap costs on $8,000, after tax, and the fifteen minutes that closes it.',
    category: 'saving',
    date: '2026-08-13',
    lastmod: '2026-12-26',
    read: 7,
  },
  {
    slug: 'buy-now-pay-later-payment-calendar',
    h1: 'Buy now, pay later.<br><em>The calendar nobody shows you.</em>',
    heroSub: 'Pay-in-4 really is 0% interest — that part is not a trick. It also quietly rearranges your next two months of cash flow, and the checkout screen never shows you that page.',
    crumb: 'Buy Now, Pay Later',
    title: 'Buy Now, Pay Later: The Calendar Nobody Shows You',
    cardTitle: 'The buy now, pay later calendar nobody shows you',
    dek: '$860 across three pay-in-4 plans is not $860 in August. It is $510 in August and $350 in September — nine charges from three apps. Plus the part that now reaches your credit file, and the part that still doesn\'t.',
    category: 'debt',
    date: '2026-08-13',
    read: 8,
  },
  {
    slug: 'week-in-review-august-7-2026',
    h1: 'A $45 billion fund blew up.<br><em>The market closed at a record.</em>',
    heroSub: 'The week of August 3–7, 2026, read out loud: earnings that beat, a forced liquidation, gold waking up, and one jobs number that quietly rewrote the story.',
    crumb: 'The Week That Was: August 3–7, 2026',
    title: 'S&P 500 and Nasdaq Record Closes: The Week of August 3-7, 2026',
    cardTitle: 'The week that was: Aug 3–7, 2026',
    dek: 'The S&P 500 closed at a record 7,757.64 and the Nasdaq at 26,690.62 — in the same week a $45 billion AI fund was liquidated and payrolls missed by 103,000.',
    category: 'markets',
    series: 'Week in Review',
    date: '2026-08-09',
    read: 9,
    // Body edited 2026-10-09: links into the removed Markets section repointed.
    lastmod: '2026-10-09',
    priority: 0.7,
    /* Reachable from the hub's archive table and from the sitemap, but not
       given its own row in the grid - see `archived` in the field reference.
       Every future dated edition gets this too. */
    archived: true,
  },
  {
    slug: 'how-to-save-your-first-1000',
    h1: 'How to save<br><em>your first $1,000.</em>',
    heroSub: 'The hardest thousand dollars you\'ll ever save, and the most valuable. Where to find it on a tight income, and where to put it so it survives.',
    crumb: 'Your First $1,000',
    title: 'How to Save Your First $1,000',
    cardTitle: 'How to save your first $1,000',
    dek: 'The protection starts at $250, not $1,000 — and the money usually comes from fees you\'re already paying and credits you\'re already owed, not from cutting coffee.',
    category: 'saving',
    date: '2026-08-08',
    read: 9,
  },
  {
    slug: 'credit-utilization-explained',
    h1: 'Credit utilization.<br><em>The 30% rule is wrong.</em>',
    heroSub: 'It\'s about a third of your score, it resets every month, and the date you pay matters more than the amount. Almost nobody is told the second part.',
    crumb: 'Credit Utilization',
    title: 'Credit Utilization Explained: Why the 30% Rule Is Wrong',
    cardTitle: 'Credit utilization explained',
    dek: 'About a third of your score, and it has no memory. Why the date you pay matters more than the amount — and why 30% was never the target.',
    category: 'credit',
    date: '2026-08-08',
    read: 8,
  },
  {
    slug: 'why-unrelated-stocks-move-together',
    h1: 'Seven stocks, one reason.<br><em>And it wasn\'t any of them.</em>',
    heroSub: 'A software company, a discount retailer and a tool manufacturer all moved the same direction on the same day. When that happens, the story is never the companies.',
    crumb: 'Why Unrelated Stocks Move Together',
    title: 'Why Unrelated Stocks Move Together: One Real Market Day',
    cardTitle: 'Why unrelated stocks move together',
    dek: 'A software firm, a dollar store and a drill manufacturer all rose on the same day. The reason wasn\'t any of them — it was oil. A worked example of reading a macro-driven tape, sources included.',
    category: 'markets',
    date: '2026-08-03',
    read: 7,
    priority: 0.7,
  },
  {
    slug: 'jobs-that-hire-felons',
    h1: 'Jobs that hire felons.<br><em>And what to say.</em>',
    heroSub: 'Where to look, what to check before you pay for training, the free bond that covers the employer, and what to say when they ask.',
    crumb: 'Jobs That Hire Felons',
    title: 'Jobs That Hire Felons: Industries, Programs, and How to Apply',
    cardTitle: 'Jobs that hire felons',
    dek: 'Where to look, what to check before you pay for training, the free federal bond that covers an employer who hires you, and what to say when they ask.',
    category: 'reentry',
    date: '2026-08-01',
    lastmod: '2026-12-29',
    read: 9,
  },
  {
    slug: 'second-chance-bank-accounts',
    h1: 'Denied a bank account?<br><em>Here\'s the way back in.</em>',
    heroSub: 'It is probably an old ChexSystems record, and you do not have to wait it out. Get your free report, fix what is wrong, and open an account that will take you now.',
    crumb: 'Second-Chance Bank Accounts',
    title: 'Second-Chance Bank Accounts and ChexSystems: How to Get Approved',
    cardTitle: 'Denied a bank account? Second-chance accounts and ChexSystems',
    dek: 'It is probably an old ChexSystems record, and you do not have to wait five years. How to get your free report, fix what is wrong, and which accounts will take you now.',
    category: 'banking',
    date: '2026-08-01',
    lastmod: '2026-12-24',
    read: 9,
  },
  {
    slug: 'banking-after-incarceration',
    h1: 'Opening a bank account<br><em>after prison.</em>',
    heroSub: 'Your record is not what stops you. Missing documents and the wrong branch are. Here is the order to do this in, what to bring, and what to walk away from.',
    crumb: 'Banking After Prison',
    title: 'Opening a Bank Account After Prison: ID, Address, and Getting Approved',
    cardTitle: 'Opening a bank account after prison',
    dek: 'Your record isn\'t what stops you — banks don\'t run criminal checks to open checking. Missing ID and the wrong branch are the real obstacles. What to bring, what address works from a halfway house, and what to walk away from.',
    category: 'reentry',
    date: '2026-08-01',
    lastmod: '2026-12-27',
    read: 9,
  },
  {
    slug: 'save-money-on-ssi',
    h1: 'You can save money<br><em>on SSI. Legally.</em>',
    heroSub: 'A $2,000 limit sounds simple until a refund, a gift or an early check lands. Here is one month-end, line by line: what counts, what doesn’t, and what to do before the 1st.',
    crumb: 'Saving on SSI',
    title: 'Save Money on SSI: How to Keep More Than $2,000',
    cardTitle: 'You can save money on SSI. Legally.',
    dek: 'One person has $4,000 and keeps her SSI check. See what counts on the first of the month, what doesn’t, and what to do when a tax refund, back pay or a gift lands.',
    category: 'disability',
    date: '2026-07-27',
    lastmod: '2027-01-01',
    read: 6,
  },
  {
    slug: 'debt-avalanche-vs-snowball',
    h1: 'Avalanche vs. snowball.<br><em>The honest answer.</em>',
    heroSub: 'One saves you more money. The other gets more people to the finish line. Anyone who tells you there\'s only one right answer is selling something.',
    crumb: 'Avalanche vs. Snowball',
    title: 'Debt Avalanche vs. Snowball: Which Actually Works?',
    cardTitle: 'Avalanche vs. snowball: the honest answer.',
    dek: 'One saves you more money. The other gets more people to the finish line. The real math on both — and why you don\'t have to pick a team.',
    category: 'debt',
    date: '2026-07-27',
    lastmod: '2026-07-31',
    read: 6,
    priority: 0.7,
  },
];

/* blog.html is one list, newest first, with the categories as filters
   (Adam, 2026-12-28; built 2026-12-29). The filter buttons run biggest
   category first, ties broken by CATEGORIES order.

   A post says "New" while it is under this many days old, counted in the
   reader's own browser from the post's date. The built file never depends on
   the clock, so --check stays steady, and the badge can't go stale. At one
   post a week, 5 means one badge at most. 0 turns it off. */
export const NEW_FOR_DAYS = 5;
