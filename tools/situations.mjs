/* SITUATIONS — the "starting over" topic hubs. Pure data, safe to import.
   Each guide is the hub for its situation (2026-12-16 decision): no separate
   hub pages, because a second page would compete with a 6,000-9,000 word guide
   for the same searches. tools/stamp-situation-hubs.mjs reads this file and
   owns two marker blocks:
     SITUATION-HUB  - the toolkit at the end of each guide
     SITUATION-BACK - the "part of" card at the end of each listed blog post
   tools/build-lingo.mjs reads it too and adds a "Part of a guide" rail card
   to every glossary term listed here.
   `tools` (2026-12-29) are our help pages: [page, label, why]. They sit in the
   "Go deeper" column. At most three.
   Every slug is checked on each run: a missing page fails the stamp.
   Post labels come from each post's own <title>; term labels from its H1;
   calculator labels from calc-content.mjs. Keep each list short. */

export const SITUATIONS = [
  {
    guide: 'starting-over-after-prison', short: 'starting over after prison', name: 'Starting Over After Prison',
    stage: ['stage-1-survive', 'Stage 1: Survive', 'IDs, a bank account and the first paycheck, in order.'],
    tools: [['handouts.html#coming-home', 'Coming home: the first 30 days', 'One page to print.'],
            ['letters-and-scripts.html', 'Letters and Phone Scripts', 'What to say to a collector, a landlord or a card company.']],
    calcs: [
      ['paycheck-calculator', 'What the first check will really be after tax.'],
      ['budget-calculator', 'Built for tight months and uneven pay.'],
      ['debt-overview-calculator', 'Every fine, fee and arrears balance on one screen.'],
      ['emergency-fund-calculator', 'How long to the first $500 cushion.'],
    ],
    posts: ['banking-after-incarceration', 'second-chance-bank-accounts',
            'jobs-that-hire-felons', 'does-this-company-hire-felons',
            'release-money-by-state', 'havent-filed-taxes-in-years', 'medicaid-snap-80-hour-rule', 'eitc-money-people-dont-claim'],
    terms: ['wage-garnishment', 'secured-credit-card', 'credit-score', 'overdraft-fee', 'dda-closure', 'earned-income-tax-credit'],
  },
  {
    guide: 'after-financial-collapse', short: 'rebuilding after a financial collapse', name: 'Rebuilding After Financial Collapse',
    stage: ['stage-3-rebuild', 'Stage 3: Rebuild', 'Credit, debt and the order to fix them in.'],
    tools: [['my-plan.html', 'My Plan', 'Pick every problem you have. Get one page of steps.'],
            ['letters-and-scripts.html', 'Letters and Phone Scripts', 'Make a collector prove the debt, in writing.'],
            ['deadline-finder.html', 'Deadline Finder', 'Got a letter? Find the day to act by.']],
    calcs: [
      ['debt-overview-calculator', 'See every debt and which one to attack first.'],
      ['debt-payoff-calculator', 'How long one debt takes, and what $25 extra saves.'],
      ['budget-calculator', 'Find the exact monthly gap instead of a vague one.'],
      ['credit-utilization-calculator', 'The fastest-moving part of a credit score.'],
    ],
    posts: ['behind-on-rent', 'lost-your-job', 'car-repossession-what-to-do', 'student-loan-default-what-to-do',
            'refund-when-youre-behind-on-everything', 'debt-avalanche-vs-snowball', 'credit-utilization-explained', 'second-chance-bank-accounts', 'credit-card-minimum-payment-warning', 'buy-now-pay-later-payment-calendar'],
    terms: ['charge-off', 'wage-garnishment', 'debt-to-income-ratio', 'secured-credit-card', 'credit-score', 'statute-of-limitations-on-debt'],
  },
  {
    guide: 'recovering-from-divorce', short: 'rebuilding after a divorce', name: 'Recovering From Divorce Financially',
    stage: ['stage-2-stabilize', 'Stage 2: Stabilize', 'One income, one budget, one emergency fund.'],
    tools: [['need-help-today.html#legal', 'Free legal help', 'Who qualifies, and what to say when you call.'],
            ['my-plan.html', 'My Plan', 'One page of steps for right now.']],
    calcs: [
      ['budget-calculator', 'Rebuild the budget around one income.'],
      ['net-worth-calculator', 'Where you stand after the split.'],
      ['paycheck-split-calculator', 'A split that fits a single paycheck.'],
      ['emergency-fund-calculator', 'Time to a real cushion, starting at $1,000.'],
    ],
    posts: ['starting-over-in-january', 'credit-utilization-explained', 'how-to-save-your-first-1000'],
    terms: ['net-worth', 'credit-score', 'debt-to-income-ratio', '401k'],
  },
  {
    guide: 'death-of-a-spouse', short: 'the months after a spouse dies', name: 'Financial Steps After a Spouse Dies',
    stage: ['stage-5-wealth', 'Stage 5: Build Wealth', 'Estates, inherited accounts and protecting what is left.'],
    tools: [['need-help-today.html#legal', 'Free legal help', 'Who qualifies, and what to say when you call.'],
            ['money-calendar.html', 'Money Calendar', 'When Social Security pays.']],
    calcs: [
      ['step-up-in-basis-calculator', 'The tax on inherited stock, before you sell.'],
      ['budget-calculator', 'The household budget on what is coming in now.'],
      ['net-worth-calculator', 'One picture of what the estate leaves you.'],
      ['retirement-withdrawal-calculator', 'Drawing down inherited retirement money.'],
    ],
    posts: [],
    terms: ['probate', 'step-up-in-basis', 'cost-basis', 'required-minimum-distribution'],
  },
  {
    guide: 'starting-late', short: 'starting retirement savings late', name: 'Starting Retirement Savings Late',
    stage: ['stage-4-invest', 'Stage 4: Invest', 'Accounts, index funds and the order to open them.'],
    tools: [['what-changed.html', 'What Changed This Month', 'This year’s saving limits.']],
    calcs: [
      ['compound-interest-calculator', 'What steady saving becomes, even from $25.'],
      ['financial-freedom-calculator', 'The number you are actually aiming at.'],
      ['investment-growth-calculator', 'The same plan against three market outcomes.'],
      ['retirement-withdrawal-calculator', 'How long the money lasts once you stop.'],
    ],
    posts: ['savings-account-losing-to-inflation'],
    terms: ['401k', 'roth-ira', 'compound-interest', 'index-fund'],
  },
  {
    guide: 'disability-wealth-guide', short: 'building wealth with a disability', name: 'Building Wealth With a Disability',
    stage: ['stage-2-stabilize', 'Stage 2: Stabilize', 'Budgeting and saving without losing benefits.'],
    tools: [['money-calendar.html', 'Money Calendar', 'When SSI and Social Security pay.'],
            ['deadline-finder.html', 'Deadline Finder', 'Got a letter from Social Security? Find the day to act by.'],
            ['letters-and-scripts.html#ssa-waiver', 'Overpayment letter', 'Ask Social Security to forgive it.'],
            ['money-and-mental-health.html', 'When money is wearing you down', 'Low-cost counseling, and what can wait.']],
    calcs: [
      ['ssi-income-limit-calculator', 'What a job would do to your SSI check.'],
      ['budget-calculator', 'A budget built for a fixed income.'],
      ['emergency-fund-calculator', 'A cushion sized to what you can hold.'],
      ['compound-interest-calculator', 'What small, steady saving becomes.'],
    ],
    posts: ['save-money-on-ssi', 'medicaid-snap-80-hour-rule'],
    terms: ['ssi', 'ssa-overpayment-waiver', 'able-account', 'roth-ira', 'index-fund', 'substantial-gainful-activity'],
  },
  {
    guide: 'retirement-withdrawal', short: 'making retirement money last', name: 'Making Retirement Money Last',
    stage: ['stage-5-wealth', 'Stage 5: Build Wealth', 'Withdrawals, taxes and what you leave behind.'],
    tools: [['money-calendar.html', 'Money Calendar', 'When Social Security pays, and tax dates.'],
            ['what-changed.html', 'What Changed This Month', 'New amounts for this year.']],
    calcs: [
      ['retirement-withdrawal-calculator', '401(k) and IRA withdrawals, year by year.'],
      ['roth-conversion-calculator', 'The tax cost of a conversion and its break-even.'],
      ['step-up-in-basis-calculator', 'What heirs owe on what you leave.'],
    ],
    posts: ['savings-account-losing-to-inflation'],
    terms: ['required-minimum-distribution', 'roth-ira', 'capital-gains-tax', 'inflation'],
  },
  /* Not a life event, so stamp-page-type.mjs leaves it out of "Going through something specific?"
     posts and terms stay empty: listing one here stamps a "part of this guide" card on that page. */
  /* Not a life event either: posts and terms stay empty for the same reason. */
  {
    guide: 'start-a-business', short: 'starting a business', name: 'Starting a Business',
    stage: ['stage-5-wealth', 'Stage 5: Build Wealth', 'From side work to something you own.'],
    tools: [['how-to-use-ai.html', 'How to Use AI', 'Test the idea and draft the follow-ups.'],
            ['free-stuff-and-deals.html', 'Free Stuff and Deals', 'Keep your own costs down while it grows.'],
            ['my-plan.html', 'My Plan', 'Bills first? Get one page of steps.']],
    calcs: [
      ['pricing-breakeven-calculator', 'What to charge so it pays.'],
      ['business-cash-flow-calculator', 'See a short month before it comes.'],
      ['paycheck-split-calculator', 'Set the tax money aside as it lands.'],
      ['business-loan-calculator', 'The real cost before you borrow.'],
    ],
    posts: [],
    terms: [],
  },
  {
    guide: 'how-to-use-ai', short: 'using AI with your money', name: 'How to Use AI',
    stage: ['stage-1-survive', 'Stage 1: Survive', 'Banking, bills and the next 30 days.'],
    tools: [['letters-and-scripts.html', 'Letters and Phone Scripts', 'Ready to send, no AI needed.'],
            ['deadline-finder.html', 'Deadline Finder', 'Got a letter? Find the day to act by.'],
            ['my-plan.html', 'My Plan', 'More than one problem? Get one page of steps.']],
    calcs: [
      ['budget-calculator', 'Check the budget AI made for you.'],
      ['which-bill-first-calculator', 'What to pay when it won\u2019t all fit.'],
      ['auto-loan-calculator', 'Check the payment and the total interest.'],
      ['pricing-breakeven-calculator', 'Price a side job so it pays.'],
    ],
    posts: [],
    terms: [],
  },
];

/* term or post slug -> [{guide, name}] */
export function backIndex(kind) {
  const out = {};
  for (const s of SITUATIONS) {
    for (const slug of (kind === 'terms' ? s.terms : s.posts)) (out[slug] ||= []).push({ guide: s.guide, name: s.name });
  }
  return out;
}

/* FIRST - the "First things first" block at the top of each guide, stamped by
   tools/stamp-situation-hubs.mjs as SITUATION-FIRST (2026-12-16). Every guide
   opens the same way: three columns in time order, then the sections, then
   the SITUATION-HUB toolkit ("Where to go next") at the end.
   RULE: every item restates something the guide itself already says, and
   links to the section that says it ('m3' -> #m3). No new claims here - if a
   fact is not in the guide, it does not go in this list. The stamper fails if
   a linked section does not exist. Column titles vary by guide on purpose:
   a crisis guide runs this week / this month; a planning guide does not. */
export const FIRST = {
  'starting-over-after-prison': [
    ['This week', [
      ['File to change your child support order. A judge can’t go back and lower what already came due.', 'm5'],
      ['Freeze your credit at all three bureaus.', 'm7'],
      ['Move your release money off the prepaid card.', 'm2'],
      ['Start the document chain: birth certificate, then Social Security card, then state ID.', 'm1'],
    ]],
    ['This month', [
      ['Ask whether your Medicaid was suspended rather than ended, and check SNAP.', 'm3'],
      ['Call 211 and your local reentry program.', 'm1'],
      ['Open a real bank account.', 'm2'],
      ['Ask your state workforce agency about free federal bonding.', 'm4'],
    ]],
    ['Once things settle', [
      ['Pull all three credit reports.', 'm7'],
      ['Ask the court about an ability-to-pay hearing on fines and fees.', 'm5'],
      ['Ask legal aid whether your record can be cleared.', 'm4'],
      ['Open a secured card and start a written budget.', 'm7'],
    ]],
  ],
  'after-financial-collapse': [
    ['This week', [
      ['Cover housing, utilities, food and the car you need for work first.', 'm1'],
      ['Call 211.', 'm1'],
      ['Answer every court summons. Never ignore one.', 'm2'],
    ]],
    ['This month', [
      ['Write down every debt.', 'm6'],
      ['Ask collectors for written validation.', 'm2'],
      ['Before paying an old debt, check your state’s statute of limitations.', 'm2'],
      ['Apply for hospital charity care on medical bills.', 'm3'],
      ['Take one free bankruptcy consultation.', 'm4'],
    ]],
    ['Once things settle', [
      ['Pull all three credit reports and dispute every error.', 'm5'],
      ['Open a secured card and never miss a payment.', 'm5'],
      ['Build a cash buffer before investing.', 'm6'],
    ]],
  ],
  'recovering-from-divorce': [
    ['Right away', [
      ['Copy every financial record before anything moves.', 'm1'],
      ['Pull your own credit report.', 'm1'],
      ['Open an account in your own name.', 'm1'],
      ['Don’t empty the joint account.', 'm1'],
    ]],
    ['Before the settlement', [
      ['Write down what the household actually costs.', 'm1'],
      ['Split retirement accounts with the right court order (QDRO), never the decree alone.', 'm2'],
      ['Close or refinance joint debts and remove authorized users.', 'm3'],
      ['Ask whether you can really carry the house on one income.', 'm4'],
    ]],
    ['After it’s final', [
      ['Update every beneficiary and your will.', 'm6'],
      ['Rebuild the budget from zero, then the emergency fund.', 'm6'],
      ['Restart retirement contributions.', 'm6'],
      ['Keep the decree and the QDRO permanently.', 'm6'],
    ]],
  ],
  'death-of-a-spouse': [
    ['The first two weeks', [
      ['Order 10 to 15 certified death certificates.', 'm1'],
      ['Confirm Social Security has been told, and don’t spend the last payment.', 'm1'],
      ['Find the will and check the beneficiary forms.', 'm1'],
      ['Make sure this month’s bills can be paid.', 'm1'],
    ]],
    ['The first months', [
      ['Apply for survivor benefits. They are claimed, not granted.', 'm2'],
      ['Don’t roll an inherited IRA into your own automatically if you are under 59½.', 'm3'],
      ['Take life insurance as a lump sum, not a "retained asset account".', 'm3'],
      ['Ask collectors for written validation. Most debts belong to the estate, not you.', 'm4'],
    ]],
    ['When you’re ready', [
      ['Make no major, permanent money decision for six to twelve months if you can.', 'm6'],
      ['Rebuild the budget from what is coming in now.', 'm7'],
      ['Update your own will, beneficiaries and directives.', 'm7'],
      ['Plan for the tax change once you file as single.', 'm5'],
    ]],
  ],
  'starting-late': [
    ['This week', [
      ['Find out your employer match.', 'm3'],
      ['Create an account at ssa.gov and check your earnings record.', 'm4'],
      ['Write down what you actually spend.', 'm6'],
    ]],
    ['This month', [
      ['Automate a contribution at an amount you can keep up.', 'm6'],
      ['Clear high-interest debt next.', 'm3'],
      ['Don’t try to make up lost time with extra risk.', 'm5'],
    ]],
    ['This year', [
      ['Use the catch-up contribution limits.', 'm2'],
      ['Plan around delaying Social Security.', 'm4'],
      ['Raise your contribution with every raise.', 'm6'],
    ]],
  ],
  'disability-wealth-guide': [
    ['This week', [
      ['Find out whether you get SSDI or SSI. The rules are completely different.', 'm1'],
      ['If you get SSI, know the $2,000 resource limit.', 'm1'],
    ]],
    ['This month', [
      ['Open an ABLE account and automate a monthly contribution.', 'm2'],
      ['Contact a free WIPA benefits counselor.', 'm6'],
      ['Apply for every benefit you qualify for.', 'm8'],
    ]],
    ['This year', [
      ['If you have earned income, open a Roth IRA.', 'm5'],
      ['Settlement or inheritance coming? Talk to a Special Needs Trust attorney before you deposit it.', 'm3'],
      ['If you get SSI, track your countable resources every month.', 'm8'],
    ]],
  ],
  'retirement-withdrawal': [
    ['Before you retire', [
      ['Write down what a year of your life costs.', 'm7'],
      ['List your guaranteed income and get your real Social Security numbers.', 'm7'],
      ['Work out your RMD age from your birth year.', 'm5'],
    ]],
    ['The first year', [
      ['Divide the year-one withdrawal by the balance.', 'm2'],
      ['Keep one to two years of spending somewhere that cannot fall.', 'm1'],
      ['Run the plan again with a bad first year in it.', 'm6'],
      ['Check the IRMAA threshold before any large Roth conversion.', 'm6'],
    ]],
    ['Every year', [
      ['Take each RMD on time.', 'm5'],
      ['Name a beneficiary on every account, and check it.', 'm7'],
      ['Review the plan on a date you set.', 'm7'],
    ]],
  ],
  'start-a-business': [
    ['This week', [
      ['Say what you do, and who for, in one sentence.', 'm1'],
      ['Check whether your work needs a license first.', 'm3'],
      ['Tell 20 people, with a price.', 'm1'],
    ]],
    ['After the first job', [
      ['Work out what you made per hour.', 'm2'],
      ['Put the tax money in its own account.', 'm4'],
      ['Get a free EIN from the IRS.', 'm3'],
    ]],
    ['Before you spend or borrow', [
      ['Read the truth about grants.', 'm5'],
      ['Book a free advisor.', 'm6'],
      ['On benefits? Ask how income changes them.', 'm6'],
    ]],
  ],
  'how-to-use-ai': [
    ['Today', [
      ['Open one free AI tool and bring it one real problem.', 'm1'],
      ['Learn what never to type.', 'm3'],
    ]],
    ['This week', [
      ['Have it explain a letter in plain words.', 'm4'],
      ['Practice a call you are dreading.', 'm4'],
      ['Fit your resume to one job.', 'm5'],
    ]],
    ['This month', [
      ['Turn a messy list into a budget, then check the math.', 'm6'],
      ['Test a side business idea before you spend on it.', 'm7'],
      ['Save one prompt for a job you repeat.', 'm7'],
    ]],
  ],
};
