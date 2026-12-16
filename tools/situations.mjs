/* SITUATIONS — the "starting over" topic hubs. Pure data, safe to import.
   Each guide is the hub for its situation (2026-12-16 decision): no separate
   hub pages, because a second page would compete with a 6,000-9,000 word guide
   for the same searches. tools/stamp-situation-hubs.mjs reads this file and
   owns two marker blocks:
     SITUATION-HUB  - the toolkit at the end of each guide
     SITUATION-BACK - the "part of" card at the end of each listed blog post
   tools/build-lingo.mjs reads it too and adds a "Part of a guide" rail card
   to every glossary term listed here.
   Every slug is checked on each run: a missing page fails the stamp.
   Post labels come from each post's own <title>; term labels from its H1;
   calculator labels from calc-content.mjs. Keep each list short. */

export const SITUATIONS = [
  {
    guide: 'starting-over-after-prison', short: 'starting over after prison', name: 'Starting Over After Prison',
    stage: ['stage-1-survive', 'Stage 1: Survive', 'IDs, a bank account and the first paycheck, in order.'],
    calcs: [
      ['paycheck-calculator', 'What the first check will really be after tax.'],
      ['budget-calculator', 'Built for tight months and uneven pay.'],
      ['debt-overview-calculator', 'Every fine, fee and arrears balance on one screen.'],
      ['emergency-fund-calculator', 'How long to the first $500 cushion.'],
    ],
    posts: ['banking-after-incarceration', 'second-chance-bank-accounts', 'chexsystems-explained',
            'jobs-that-hire-felons', 'does-this-company-hire-felons'],
    terms: ['wage-garnishment', 'secured-credit-card', 'credit-score', 'overdraft-fee'],
  },
  {
    guide: 'after-financial-collapse', short: 'rebuilding after a financial collapse', name: 'Rebuilding After Financial Collapse',
    stage: ['stage-3-rebuild', 'Stage 3: Rebuild', 'Credit, debt and the order to fix them in.'],
    calcs: [
      ['debt-overview-calculator', 'See every debt and which one to attack first.'],
      ['debt-payoff-calculator', 'How long one debt takes, and what $25 extra saves.'],
      ['budget-calculator', 'Find the exact monthly gap instead of a vague one.'],
      ['credit-utilization-calculator', 'The fastest-moving part of a credit score.'],
    ],
    posts: ['debt-avalanche-vs-snowball', 'credit-utilization-explained', 'chexsystems-explained',
            'second-chance-bank-accounts', 'how-to-save-your-first-1000'],
    terms: ['charge-off', 'wage-garnishment', 'debt-to-income-ratio', 'secured-credit-card', 'credit-score'],
  },
  {
    guide: 'recovering-from-divorce', short: 'rebuilding after a divorce', name: 'Recovering From Divorce Financially',
    stage: ['stage-2-stabilize', 'Stage 2: Stabilize', 'One income, one budget, one emergency fund.'],
    calcs: [
      ['budget-calculator', 'Rebuild the budget around one income.'],
      ['net-worth-calculator', 'Where you stand after the split.'],
      ['paycheck-split-calculator', 'A split that fits a single paycheck.'],
      ['emergency-fund-calculator', 'Time to a real cushion, starting at $1,000.'],
    ],
    posts: ['credit-utilization-explained', 'how-to-save-your-first-1000'],
    terms: ['net-worth', 'credit-score', 'debt-to-income-ratio', '401k'],
  },
  {
    guide: 'death-of-a-spouse', short: 'the months after a spouse dies', name: 'Financial Steps After a Spouse Dies',
    stage: ['stage-5-wealth', 'Stage 5: Build Wealth', 'Estates, inherited accounts and protecting what is left.'],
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
    calcs: [
      ['budget-calculator', 'A budget built for a fixed income.'],
      ['emergency-fund-calculator', 'A cushion sized to what you can hold.'],
      ['compound-interest-calculator', 'What small, steady saving becomes.'],
    ],
    posts: ['save-money-on-ssi'],
    terms: ['ssi', 'able-account', 'roth-ira', 'index-fund'],
  },
  {
    guide: 'retirement-withdrawal', short: 'making retirement money last', name: 'Making Retirement Money Last',
    stage: ['stage-5-wealth', 'Stage 5: Build Wealth', 'Withdrawals, taxes and what you leave behind.'],
    calcs: [
      ['retirement-withdrawal-calculator', '401(k) and IRA withdrawals, year by year.'],
      ['roth-conversion-calculator', 'The tax cost of a conversion and its break-even.'],
      ['step-up-in-basis-calculator', 'What heirs owe on what you leave.'],
    ],
    posts: ['savings-account-losing-to-inflation'],
    terms: ['required-minimum-distribution', 'roth-ira', 'capital-gains-tax', 'inflation'],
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
