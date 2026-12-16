/**
 * =============================================================================
 *  check-course-pages.mjs  —  the four course pages must agree on the facts.
 * =============================================================================
 *
 *  technical-analysis.html, economics.html, fundamental-analysis.html and
 *  trading-psychology.html are hand-written near-copies. They share only about
 *  a fifth of their CSS (each has its own color theme and copy), so a generator
 *  would be a risky rewrite for little gain. What actually goes wrong is DRIFT:
 *  a fix lands on three pages and not the fourth. On 2026-12-16 this check found
 *  the Technical Analysis page had no "Is it really free?" answer at all.
 *
 *  So instead of a template, this gate checks the things that must be true of
 *  every course page, and fails the deploy if any page disagrees:
 *    - Course schema says isAccessibleForFree: true and price "0"
 *    - an "Is it really free?" FAQ entry exists
 *    - all five stages link to their public, indexable pages, and those exist
 *    - nothing links to the learn.html viewer
 *    - no paid-era wording (unlock, buy now, a dollar price for the course)
 *    - exactly one <h1>, and a canonical pointing at the page itself
 *
 *  USAGE:  node tools/check-course-pages.mjs     (exit 1 on any finding)
 *  If you add a fifth course page, add it to PAGES below.
 * =============================================================================
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hustlin.org/';

const PAGES = {
  'technical-analysis.html': ['technical-analysis', ['stage-1-chart-basics', 'stage-2-trend-volume', 'stage-3-chart-patterns', 'stage-4-indicators-signals', 'stage-5-advanced-methods']],
  'economics.html': ['economics', ['stage-1-economics-101', 'stage-2-inflation', 'stage-3-rates-central-banks-bonds', 'stage-4-indicators-global', 'stage-5-sectors-strategy']],
  'fundamental-analysis.html': ['fundamental-analysis', ['stage-1-foundations', 'stage-2-income-statement', 'stage-3-balance-sheet-cash-flow', 'stage-4-valuation', 'stage-5-moats-management-process']],
  'trading-psychology.html': ['trading-psychology', ['stage-1-the-inner-game', 'stage-2-bias-and-belief', 'stage-3-risk-and-loss', 'stage-4-emotion-under-fire', 'stage-5-the-repeatable-process']],
};

const PAID = /\b(unlock(s|ed)?|buy now|add to cart|checkout|lifetime access|all-access bundle|one-time payment)\b|\$\d+(\.\d\d)? (one-time|lifetime|for the course)/i;
const visibleText = (s) => s.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');

const findings = [];
for (const [page, [dir, stages]] of Object.entries(PAGES)) {
  const bad = (msg) => findings.push(`${page}: ${msg}`);
  if (!existsSync(join(ROOT, page))) { bad('file missing'); continue; }
  const s = readFileSync(join(ROOT, page), 'utf8');

  const ld = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const course = ld.find((j) => /"@type":\s*"Course"/.test(j));
  if (!course) bad('no Course JSON-LD');
  else {
    try { JSON.parse(course); } catch { bad('Course JSON-LD does not parse'); }
    if (!/"isAccessibleForFree":\s*true/.test(course)) bad('schema is missing isAccessibleForFree: true');
    if (!/"price":\s*"0"/.test(course)) bad('schema price is not "0"');
  }

  if (!/<summary>\s*Is it really free\?\s*<\/summary>/.test(s)) bad('no "Is it really free?" FAQ entry');

  stages.forEach((file, i) => {
    const href = `${dir}/${file}.html`;
    if (!s.includes(`href="${href}"`)) bad(`stage ${i + 1} does not link to ${href}`);
    if (!existsSync(join(ROOT, href))) bad(`${href} does not exist (run node tools/build-public-course-stages.mjs)`);
  });

  if (/href="learn\.html\?course=/.test(s)) bad('still links to the learn.html viewer');
  const p = visibleText(s).match(PAID); if (p) bad(`paid-era wording: "${p[0]}"`);

  const h1 = (s.replace(/<script\b[\s\S]*?<\/script>/gi, '').match(/<h1[\s>]/gi) || []).length;
  if (h1 !== 1) bad(`${h1} <h1> elements (want 1)`);
  const canon = s.match(/<link rel="canonical" href="([^"]+)"/);
  if (!canon || canon[1] !== SITE + page) bad(`canonical is ${canon ? canon[1] : 'missing'}`);
}

if (findings.length) {
  console.error(`  course pages: ${findings.length} problem(s)\n    ` + findings.join('\n    '));
  process.exit(1);
}
console.log(`  course pages: clean - ${Object.keys(PAGES).length} pages agree (free schema, FAQ, 5 public stage links, no viewer links)`);
