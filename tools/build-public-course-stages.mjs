/**
 * =============================================================================
 *  build-public-course-stages.mjs  —  indexable copies of the TA, Econ,
 *  Fundamental and Psych stages.  (Added 2026-12-16.)
 * =============================================================================
 *
 *  WHY THIS EXISTS
 *  ---------------
 *  Every course has been free since 2026-12-16, but only Financial Literacy
 *  had pages Google could read. The other four courses lived only behind
 *  learn.html?course=<key>&stage=N, which is noindex and renders its content
 *  from an Edge Function: Googlebot gets an empty shell. Search Console showed
 *  the result — the course pages sat at positions 50-67 with nothing behind
 *  them to rank. Twenty stages, roughly 160 modules, invisible.
 *
 *  This does for those four courses what build-public-stages.mjs does for FL,
 *  with one structural difference: the public copies live ONE FOLDER DOWN,
 *  mirroring the masters' depth, so every ../ path in the master is already
 *  correct and stage-to-stage links stay relative. No de-nest pass.
 *
 *      TA Course/stage-1-chart-basics.html          master (Supabase Storage)
 *      technical-analysis/stage-1-chart-basics.html public, indexable, deployed
 *
 *  build-public-stages.mjs is left untouched. It imports nothing from here and
 *  this imports nothing from it (it writes on import).
 *
 *  USAGE
 *  -----
 *      node tools/build-public-course-stages.mjs           # write pages + sitemap block
 *      node tools/build-public-course-stages.mjs --check   # verify only, exit 1 if stale
 *
 *  WHAT THE TRANSFORM DOES
 *  -----------------------
 *    0. Swaps the master's course nav for the shared site nav (navFor(1)).
 *    1. Banner comment after <head>.
 *    2. www.hustlin.org -> hustlin.org; og:url -> the public URL.
 *    3. Title / description / og / twitter copy from SEO below (the masters'
 *       own titles run 60-100 chars and their descriptions up to 263).
 *    4. Canonical + Article/Person/Organization/BreadcrumbList JSON-LD.
 *    5. Every .js/.css ?v= token -> DEPLOYSTAMP; app.js gets one.
 *    6. The stage banner's <h2> becomes the page's single <h1>.
 *    7. Visible byline under the banner intro.
 *    8. A plain-link "stages in this course" row, so a crawler (and a reader
 *       who arrived from search on Stage 3) can reach every stage.
 *    9. rewards.js after course-shell.js (learn.html loads it; these did not).
 *
 *  OWNERSHIP
 *  ---------
 *  The four output folders are generated. Edit the MASTER, then re-run this.
 *  The sitemap block between COURSE-STAGES:START/END is also owned here.
 * =============================================================================
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navFor } from './nav-template.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hustlin.org';
const AUTHOR_ID = `${SITE}/about.html#author`;
const AUTHOR_NAME = 'Adam';
const checkOnly = process.argv.includes('--check');

/* key        = courses.key in the database (must have anon_stages = 5)
   masterDir  = gitignored master folder uploaded to Supabase
   outDir     = public folder, same depth as the master
   page       = the course's marketing page at the root
   accent     = hex for the stage row links, matching each course's theme */
const COURSES = [
  {
    key: 'ta', name: 'Technical Analysis', masterDir: 'TA Course',
    outDir: 'technical-analysis', page: 'technical-analysis.html', accent: '#2FA7FF',
    stages: [
      { n: 1, file: 'stage-1-chart-basics.html', short: 'Chart Basics',
        title: 'How to Read Stock Charts: Candlesticks & Support',
        description: 'Free, no account: read a price chart from scratch. Line, bar and candlestick charts, timeframes, support and resistance, trendlines and volume.' },
      { n: 2, file: 'stage-2-trend-volume.html', short: 'Trend & Volume',
        title: 'Moving Averages, Trends & Volume Explained',
        description: 'Free, no account: what a trend actually is, simple vs exponential moving averages, trend channels, volume confirmation and multiple timeframes.' },
      { n: 3, file: 'stage-3-chart-patterns.html', short: 'Chart Patterns',
        title: 'Chart Patterns: Head and Shoulders, Flags & Gaps',
        description: 'Free, no account: head and shoulders, double tops, flags, pennants, triangles, wedges, gaps and candlestick reversals, plus how to spot false signals.' },
      { n: 4, file: 'stage-4-indicators-signals.html', short: 'Indicators & Signals',
        title: 'MACD, RSI & Bollinger Bands: How to Use Indicators',
        description: 'Free, no account: MACD, RSI, stochastics, Bollinger Bands and on-balance volume, how to combine them without clutter, and stop-loss sizing.' },
      { n: 5, file: 'stage-5-advanced-methods.html', short: 'Advanced Methods',
        title: 'Elliott Wave, Fibonacci & Point and Figure Charts',
        description: 'Free, no account: point and figure charting, Elliott Wave impulse and correction, Fibonacci retracements, common mistakes, and your own routine.' },
    ],
  },
  {
    key: 'econ', name: 'Economics for Traders', masterDir: 'EconomicsCourse',
    outDir: 'economics', page: 'economics.html', accent: '#F0C030',
    stages: [
      { n: 1, file: 'stage-1-economics-101.html', short: 'Economics 101',
        title: 'Economics 101 for Investors: GDP, Cycles & Jobs',
        description: 'Free, no account: why economics moves markets. Supply and demand, GDP, the business cycle, fiscal and monetary policy, and reading jobs reports.' },
      { n: 2, file: 'stage-2-inflation.html', short: 'Inflation',
        title: 'Inflation Explained: CPI vs PCE, Core vs Headline',
        description: 'Free, no account: how the CPI basket is built, CPI vs PCE, core vs headline, what causes inflation, real vs nominal returns, and asset class effects.' },
      { n: 3, file: 'stage-3-rates-central-banks-bonds.html', short: 'Rates, Central Banks & Bonds',
        title: 'Interest Rates, the Fed & Bonds: How They Connect',
        description: 'Free, no account: how a central bank works, reading an FOMC decision, bond prices vs yields, the yield curve, credit spreads, QE and currencies.' },
      { n: 4, file: 'stage-4-indicators-global.html', short: 'Indicators & Global Economy',
        title: 'Economic Indicators: PMI, Retail Sales & Housing',
        description: 'Free, no account: leading vs lagging indicators, PMIs, retail sales, housing, trade balances, global shocks, emerging markets and an economic calendar.' },
      { n: 5, file: 'stage-5-sectors-strategy.html', short: 'Sectors & Strategy',
        title: 'Sector Rotation: How the Economy Moves Each Sector',
        description: 'Free, no account: cyclicals vs defensives, rate-sensitive and commodity sectors, sector rotation and its limits, and a written macro process.' },
    ],
  },
  {
    key: 'fund', name: 'Fundamental Analysis', masterDir: 'Fundemental Course',
    outDir: 'fundamental-analysis', page: 'fundamental-analysis.html', accent: '#F0C030',
    stages: [
      { n: 1, file: 'stage-1-foundations.html', short: 'Foundations',
        title: 'How to Read a 10-K: Fundamental Analysis Basics',
        description: 'Free, no account: price vs value, the 10-K, 10-Q and 8-K, using EDGAR, how the three financial statements connect, and accrual accounting.' },
      { n: 2, file: 'stage-2-income-statement.html', short: 'The Income Statement',
        title: 'How to Read an Income Statement, Line by Line',
        description: 'Free, no account: revenue, gross profit, operating expenses, operating income, EPS and share count, margin analysis, and non-GAAP adjustments.' },
      { n: 3, file: 'stage-3-balance-sheet-cash-flow.html', short: 'Balance Sheet & Cash Flow',
        title: 'Balance Sheet & Cash Flow Statement Explained',
        description: 'Free, no account: assets, working capital, goodwill, liabilities, leverage ratios, equity and buybacks, the cash flow statement and free cash flow.' },
      { n: 4, file: 'stage-4-valuation.html', short: 'Valuation',
        title: 'Stock Valuation: P/E, EV/EBITDA & DCF Explained',
        description: 'Free, no account: P/E and PEG, price-to-book and price-to-sales, EV/EBITDA, discounted cash flow, WACC and terminal value, comps and dividends.' },
      { n: 5, file: 'stage-5-moats-management-process.html', short: 'Moats, Management & Process',
        title: 'Economic Moats, ROIC & Judging Management',
        description: 'Free, no account: economic moats, return on invested capital, industry structure, reading the proxy, capital allocation, red flags and your thesis.' },
    ],
  },
  {
    key: 'psych', name: 'Trading Psychology', masterDir: 'TradingPsycologycourse',
    outDir: 'trading-psychology', page: 'trading-psychology.html', accent: '#F0C030',
    stages: [
      { n: 1, file: 'stage-1-the-inner-game.html', short: 'The Inner Game',
        title: 'Trading Psychology Basics: Process Over Outcome',
        description: 'Free, no account: why the mental game decides results, process vs outcome, expectancy, randomness and streaks, and a written trading plan.' },
      { n: 2, file: 'stage-2-bias-and-belief.html', short: 'Bias & Belief',
        title: 'Loss Aversion, FOMO & Trading Biases Explained',
        description: 'Free, no account: loss aversion, the disposition effect, overconfidence, confirmation bias, anchoring, recency, hindsight bias, herding and FOMO.' },
      { n: 3, file: 'stage-3-risk-and-loss.html', short: 'Risk & Loss',
        title: 'Position Sizing, Drawdowns & Revenge Trading',
        description: 'Free, no account: risk tolerance vs capacity, position sizing, risk of ruin, stop losses as commitments, averaging down, drawdowns and revenge trading.' },
      { n: 4, file: 'stage-4-emotion-under-fire.html', short: 'Emotion Under Fire',
        title: 'Trading Tilt: How to Manage Emotions in Trading',
        description: 'Free, no account: fear, greed and stress, catching tilt early, a pre-market routine, the pause protocol, overtrading, winning streaks and fatigue.' },
      { n: 5, file: 'stage-5-the-repeatable-process.html', short: 'The Repeatable Process',
        title: 'How to Keep a Trading Journal That Works',
        description: 'Free, no account: rules that survive a live market, a trading journal that changes behavior, discipline metrics, weekly reviews and deliberate practice.' },
    ],
  },
];

const SUFFIX = " | Hustlin'";
const DATE_MODIFIED = '2026-12-24';

/* ----------------------------------------------------------------- helpers */

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const SHARED_NAV = navFor(1);

function banner(course, stage) {
  return `<!-- ===================================================================
     PUBLIC COPY - generated from "${course.masterDir}/${stage.file}"
     Every course is free with no account (courses.anon_stages = 5), so this
     ships as a static, indexable page one folder down, at the same depth as
     its master. EDIT THE MASTER, then regenerate:
       node tools/build-public-course-stages.mjs
     =================================================================== -->`;
}

function seoHead(course, stage, url) {
  return `<link rel="canonical" href="${url}">

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "headline": ${JSON.stringify(stage.title)},
      "description": ${JSON.stringify(stage.description)},
      "url": "${url}",
      "image": "${SITE}/assets/social/market-track.png",
      "dateModified": "${DATE_MODIFIED}",
      "inLanguage": "en-US",
      "isAccessibleForFree": true,
      "isPartOf": { "@type": "Course", "name": ${JSON.stringify(course.name)}, "url": "${SITE}/${course.page}" },
      "author":    { "@id": "${AUTHOR_ID}" },
      "publisher": { "@id": "${SITE}/#organization" },
      "mainEntityOfPage": "${url}"
    },
    {
      "@type": "Person",
      "@id": "${AUTHOR_ID}",
      "name": "${AUTHOR_NAME}",
      "url": "${AUTHOR_ID}",
      "jobTitle": "Founder and Writer",
      "worksFor": { "@id": "${SITE}/#organization" }
    },
    {
      "@type": "Organization",
      "@id": "${SITE}/#organization",
      "name": "Hustlin'",
      "url": "${SITE}/",
      "logo": { "@type": "ImageObject", "url": "${SITE}/assets/hustlin-logo.png" }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Hustlin'", "item": "${SITE}/" },
        { "@type": "ListItem", "position": 2, "name": ${JSON.stringify(course.name)}, "item": "${SITE}/${course.page}" },
        { "@type": "ListItem", "position": 3, "name": ${JSON.stringify(`Stage ${stage.n}: ${stage.short}`)}, "item": "${url}" }
      ]
    }
  ]
}
</script>

`;
}

/* Dark surface, hardcoded hex, inline styles only: no new classes for
   check-shared-css to chase and no styles.css cache-bust. */
function byline() {
  return '\n        <p class="stage-byline" style="margin:14px 0 0;font-size:.82rem;line-height:1.5;color:#B8B8B8">'
    + `By <a href="../about.html#author" rel="author" style="color:#F0C030;text-decoration:none;font-weight:600">${AUTHOR_NAME}</a>`
    + '<span aria-hidden="true" style="color:#5A5A5A;margin:0 7px">&middot;</span>Founder, Hustlin&rsquo;</p>';
}

/* The spaces around each "/" below are load-bearing. Every label is nowrap, so
   without them the row has nowhere to break and pushed all 20 pages to 700-830px
   on a phone, with the menu button off-screen (fixed 2026-12-23). */
function stageRow(course, stage) {
  const links = course.stages.map((s) => {
    const label = `${s.n}. ${esc(s.short)}`;
    return s.n === stage.n
      ? `<strong aria-current="page" style="color:#FFFFFF;font-weight:700;white-space:nowrap">${label}</strong>`
      : `<a href="${s.file}" style="color:${course.accent};text-decoration:none;white-space:nowrap">${label}</a>`;
  }).join(' <span aria-hidden="true" style="color:#8A8A8A;margin:0 4px">/</span> ');
  return `    <!-- COURSE-STAGE-ROW: generated by build-public-course-stages.mjs -->
    <div role="navigation" aria-label="${esc(course.name)} stages" style="margin:18px 0 6px;padding:12px 16px;border:1px solid #2A2A2A;border-radius:10px;background:#111111;font-size:.82rem;line-height:1.9;color:#B8B8B8">
      <a href="../${course.page}" style="color:#FFFFFF;text-decoration:none;font-weight:700;margin-right:10px">${esc(course.name)}: all 5 stages, free</a>
      ${links}
    </div>
`;
}

function fail(msg) { console.error(`  public course stages: ${msg}`); process.exit(1); }

const ADSENSE = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1249156793457835"
     crossorigin="anonymous"></script>`;

function build(master, course, stage) {
  const url = `${SITE}/${course.outDir}/${stage.file}`;
  const fullTitle = stage.title + SUFFIX;
  let s = master;

  // 0. Shared nav.
  if (!/<nav\b[\s\S]*?<\/nav>/i.test(s)) fail(`${stage.file}: no <nav> in master`);
  s = s.replace(/[ \t]*<nav\b[\s\S]*?<\/nav>/i,
    () => `<!-- NAV:START -->\n${SHARED_NAV}\n<!-- NAV:END -->`);

  // 1. Banner.
  s = s.replace(/(<head>\r?\n)/, (m) => m + banner(course, stage) + '\n');

  // 2. Host + og:url.
  s = s.replaceAll('https://www.hustlin.org/', `${SITE}/`);
  s = s.replace(/<meta property="og:url" content="[^"]*">/,
    () => `<meta property="og:url" content="${url}">`);

  // 3. Search copy.
  const reps = [
    [/<title>[^<]*<\/title>/, `<title>${esc(fullTitle)}</title>`],
    [/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(stage.description)}">`],
    [/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(fullTitle)}">`],
    [/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(stage.description)}">`],
    [/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(fullTitle)}">`],
    [/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(stage.description)}">`],
  ];
  for (const [re, val] of reps) {
    if (!re.test(s)) fail(`${course.masterDir}/${stage.file}: missing ${re}`);
    s = s.replace(re, () => val);
  }

  // 3b. Section share image. The masters still name the old sitewide one.
  s = s.replace(/https:\/\/(?:www\.)?hustlin\.org\/assets\/social-preview\.png/g, () => `${SITE}/assets/social/market-track.png`);

  // 4. Canonical + schema after the last twitter tag.
  if (!/<meta name="twitter:image" content="[^"]*">\r?\n/.test(s)) fail(`${stage.file}: no twitter:image anchor`);
  s = s.replace(/(<meta name="twitter:image" content="[^"]*">\r?\n)/, (m) => m + seoHead(course, stage, url));

  // 2b. The Econ, Fund and Psych masters still carry the paid-era
  //     <meta name="robots" content="noindex, nofollow">. Harmless inside
  //     learn.html (whose own head wins), fatal on a public copy.
  s = s.replace(/[ \t]*<meta name="robots" content="[^"]*">\r?\n/gi, '');

  // 4b. AdSense. The TA masters carry the tag, the other three never did, so
  //     15 public pages had no ads. Public copy only; learn.html stays ad-free.
  if (!s.includes('adsbygoogle.js')) {
    s = s.replace(/<\/head>/i, () => ADSENSE + '\n</head>');
  }

  // 5. Cache-bust tokens. Same pattern as deploy-site.ps1 step 6. Then give
  //    every local script with NO token one (app.js on all masters, plus
  //    supabase-config.js and auth.js on TA Stages 2-5), or check-cache-bust
  //    fails and those files stay cached by URL forever.
  s = s.replace(/\.(js|css)\?v=[^"']*/g, '.$1?v=DEPLOYSTAMP');
  s = s.replace(/(<script src="\.\.\/[^"?:]+\.js)(")/g, '$1?v=DEPLOYSTAMP$2');

  // 6 + 7. Banner heading -> the page's only <h1>, byline under its intro.
  const bannerRe = /(<div class="stage-banner">\s*<div>[\s\S]*?)<h2>([\s\S]*?)<\/h2>(\s*<p>[\s\S]*?<\/p>)/;
  if (!bannerRe.test(s)) fail(`${stage.file}: stage banner <h2> + intro <p> not found`);
  if (/<h1[\s>]/.test(s)) fail(`${stage.file}: master already has an <h1>; update this generator`);
  s = s.replace(bannerRe, (_m, pre, text, intro) =>
    `${pre}<h1>Stage ${stage.n}: ${text.trim()}</h1>${intro}${byline()}`);

  // 7b. Paywall-era badge. Every stage is free with no account; "Unlocked"
  //     implies a lock. Public copy only — the master renders in learn.html.
  s = s.replace('<div class="s-badge">● Currently Unlocked</div>',
    () => '<div class="s-badge">● Free &middot; No account needed</div>');

  //     Psychology's purple is under 4.5:1 on the dark badge; lift it.
  if (course.outDir === 'trading-psychology') {
    s = s.replace('<div class="s-badge">', () => '<div class="s-badge" style="color:#B7A3FF">');
  }

  // 8. Stage row, before the completion banner.
  const cbAnchor = '<div class="stage-complete-banner"';
  if (!s.includes(cbAnchor)) fail(`${stage.file}: no stage-complete-banner anchor`);
  s = s.replace(/([ \t]*)<div class="stage-complete-banner"/, (_m, ind) => stageRow(course, stage) + '\n' + ind + cbAnchor);

  // 9. rewards.js.
  if (!/<script src="\.\.\/course-shell\.js[^"]*"><\/script>/.test(s)) fail(`${stage.file}: no course-shell.js tag`);
  s = s.replace(/(<script src="\.\.\/course-shell\.js[^"]*"><\/script>)/,
    (m) => m + '\n<script src="../rewards.js?v=DEPLOYSTAMP"></script>');

  // Length gates, measured after decoding — same rule as check-seo-lengths.
  if (fullTitle.length > 65) fail(`${stage.file}: title ${fullTitle.length} > 65`);
  if (stage.description.length > 160) fail(`${stage.file}: description ${stage.description.length} > 160`);
  return s;
}

/* ----------------------------------------------------------------- sitemap */

const SM_START = '  <!-- COURSE-STAGES:START - generated by tools/build-public-course-stages.mjs -->';
const SM_END = '  <!-- COURSE-STAGES:END -->';

function sitemapBlock() {
  const urls = [];
  for (const c of COURSES) for (const st of c.stages) {
    urls.push(`  <url>
    <loc>${SITE}/${c.outDir}/${st.file}</loc>
    <lastmod>${DATE_MODIFIED}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }
  return `${SM_START}\n${urls.join('\n\n')}\n${SM_END}`;
}

function withSitemap(xml) {
  const block = sitemapBlock();
  const i = xml.indexOf(SM_START), j = xml.indexOf(SM_END);
  if (i !== -1 && j !== -1) return xml.slice(0, i) + block + xml.slice(j + SM_END.length);
  return xml.replace(/<\/urlset>/, () => `${block}\n\n</urlset>`);
}

/* -------------------------------------------------------------------- main */

const norm = (s) => (s === null ? null : s.replace(/\.(js|css)\?v=[^"']*/g, '.$1?v=X'));
const stale = [];
let written = 0;

for (const course of COURSES) {
  for (const stage of course.stages) {
    const masterPath = join(ROOT, course.masterDir, stage.file);
    if (!existsSync(masterPath)) fail(`master not found: ${course.masterDir}/${stage.file}`);
    const out = build(readFileSync(masterPath, 'utf8'), course, stage);
    const outPath = join(ROOT, course.outDir, stage.file);
    const cur = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
    if (norm(cur) === norm(out)) continue;
    if (checkOnly) { stale.push(`${course.outDir}/${stage.file}`); continue; }
    mkdirSync(join(ROOT, course.outDir), { recursive: true });
    writeFileSync(outPath, out);
    written++;
  }
}

const smPath = join(ROOT, 'sitemap.xml');
const sm = readFileSync(smPath, 'utf8');
const smNew = withSitemap(sm);
if (sm !== smNew) {
  if (checkOnly) stale.push('sitemap.xml (COURSE-STAGES block)');
  else { writeFileSync(smPath, smNew); written++; }
}

if (checkOnly) {
  if (stale.length) {
    console.error('  public course stages are stale:\n    ' + stale.join('\n    '));
    console.error('  run: node tools/build-public-course-stages.mjs');
    process.exit(1);
  }
  console.log('  public course stages current (20 pages + sitemap block)');
} else {
  console.log(`  public course stages: ${written} file(s) written`);
}
