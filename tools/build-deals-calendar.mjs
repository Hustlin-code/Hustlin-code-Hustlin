#!/usr/bin/env node
/* Writes the "Look it up" lists in deals-calendar.html from tools/deals-data.json.
   node tools/build-deals-calendar.mjs [--check]
   Everything else on that page is hand-written. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = join(ROOT, 'deals-calendar.html');
const D = JSON.parse(readFileSync(join(ROOT, 'tools/deals-data.json'), 'utf8'));
const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"([^"]*)"/g, '&ldquo;$1&rdquo;').replace(/'/g, '&rsquo;');
const list = (a) => a.length ? a.join(', ') : 'none';
const row = (it) => {
  const sh = it.low.map((s) => { const [a, b] = s.split('/'); return a / b; });
  if (it.pct.length !== 12 || it.low.length !== 12) throw new Error(it.name + ': need 12 months');
  const kind = it.pct.map((p, i) => p <= -1 && sh[i] >= 0.75 ? 'lo' : p >= 1 && sh[i] <= 0.375 ? 'hi' : '');
  const best = it.pct.indexOf(Math.min(...it.pct)), share = sh[best], dip = -it.pct[best];
  const tag = dip < 1 ? 'Month hardly matters' : share >= 0.8 ? 'Holds most years' : 'Holds some years';
  const fact = dip < 1
    ? `Every month is within about 1% of the yearly average.`
    : `Best month: <strong>${M[best]}</strong>, about ${dip < 9.95 ? dip.toFixed(1).replace(/\.0$/, '') : Math.round(dip)}% under its yearly average.`;
  const strip = kind.map((k, i) => `<i${k ? ` class="${k}"` : ''}>${M[i][0]}</i>`).join('');
  const label = `Cheaper: ${list(M.filter((_, i) => kind[i] === 'lo'))}. Higher: ${list(M.filter((_, i) => kind[i] === 'hi'))}.`;
  return `    <li><div><h4>${esc(it.name)} <span class="dl-tag${dip < 1 ? ' dl-flat' : ''}">${tag}</span></h4><p>${esc(it.say)}</p><p class="dl-fact">${fact}</p></div><div class="dl-strip" role="img" aria-label="${label}">${strip}</div></li>`;
};
const html = D.groups.map((g) => `  <details class="dl-group" id="${g.id}"><summary>${g.title} <span>${g.items.length} things</span></summary>\n  <ul class="dl-items">\n${g.items.map(row).join('\n')}\n  </ul></details>`).join('\n');
const src = readFileSync(PAGE, 'utf8');
const re = /(<!-- DEALS-ITEMS:START[^>]*-->\n)[\s\S]*?(\n<!-- DEALS-ITEMS:END -->)/;
if (!re.test(src)) { console.error('  deals calendar: markers missing'); process.exit(1); }
const out = src.replace(re, (_, a, b) => a + html + b);
if (process.argv.includes('--check')) {
  if (out !== src) { console.error('  deals calendar: STALE - run: node tools/build-deals-calendar.mjs'); process.exit(1); }
  console.log('  deals calendar: clean');
} else { if (out !== src) writeFileSync(PAGE, out); console.log('  deals calendar: written'); }
