/* build-search-index.mjs — writes search-index.js, the data behind search.html.
   Reads the finished pages: every page in sitemap.xml, plus one entry for each
   module of a course stage or guide, so a search lands on the right module and
   not the top of a 16,000-word page. deploy-site.ps1 step 3e runs it on every
   ship, so search keeps itself current. By hand: run it LAST.
   --check writes nothing and exits 1 if the file would change.
   Exit 2, either way: broken. A page is missing, a hand-picked "Best match" in
   search.js points nowhere, or over a quarter of the entries vanished (if that
   was on purpose, run it once with --shrink). Nothing is written. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'search-index.js');
const SKIP = new Set(['privacy-policy.html', 'terms-of-service.html', 'dmca.html', 'index.html', 'blog.html', 'learn-the-lingo.html']);
const STOP = new Set(('the and for you your are that this with from have not but they what when which will would can there their been than then them into more most only also just about because does each every even over some such very were was has had its his her our out who how why where while here after before other these those one two any all may much many own same too own off don doesn isn won can couldn').split(' '));

const KEEP = new Set(["211", "401k", "403b", "1099", "988", "529"]);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', middot: '·', rarr: '→', larr: '←', hellip: '…', times: '×', minus: '−', divide: '÷' };
const text = (h) => h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? ' ').replace(/\s+/g, ' ').trim();
const pick = (h, re) => { const m = h.match(re); return m ? text(m[1]) : ''; };
const heads = (h) => [...h.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)].map((m) => text(m[1])).join(' | ').slice(0, 260);
const bag = (h) => {
  const seen = new Set();
  for (const w of text(h).toLowerCase().replace(/40([13])\(([kb])\)/g, '40$1$2').match(/[a-z0-9]{3,}/g) || []) if (!STOP.has(w) && (!/\d/.test(w) || KEEP.has(w))) seen.add(w);
  return seen;
};
const clip = (s, n = 170) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…');

function kind(f) {
  if (f.startsWith('blog/')) return 'Blog';
  if (f.startsWith('learn-the-lingo/')) return 'Term';
  if (/-calculator\.html$|^calculate-your-hustle/.test(f)) return 'Calculator';
  if (/^stage-\d/.test(f)) return 'Financial Literacy';
  if (f.startsWith('technical-analysis')) return 'Technical Analysis';
  if (f.startsWith('economics')) return 'Economics';
  if (f.startsWith('fundamental-analysis')) return 'Fundamental Analysis';
  if (f.startsWith('trading-psychology')) return 'Trading Psychology';
  if (/^(need-help-today|letters-and-scripts|handouts|my-plan|deadline-finder|program-kit|for-schools(?:-[a-z0-9-]+)?|money-calendar|what-changed|unwanted-house-guest|veterans|military|addiction-help|money-and-mental-health|car-repair-help|bitcoin-and-crypto)/.test(f)) return 'Get help';
  if (/-help\.html$/.test(f)) return 'Get help';
  if (f === 'how-bitcoin-works.html') return 'Lesson';
  if (f === 'free-stuff-and-deals.html' || f === 'deals-calendar.html') return 'Deals';
  return 'Page';
}
/* Small nudge so a direct tool outranks a passing mention. */
const boost = (f, mod) => (/^(need-help-today|letters-and-scripts|deadline-finder|money-calendar|unwanted-house-guest|veterans|military|addiction-help|money-and-mental-health|car-repair-help|bitcoin-and-crypto)/.test(f) ? 4 : f.startsWith('blog/') ? 3 : /-calculator/.test(f) ? 2 : /^stage-|starting-|after-|recovering|death|disability|retirement-withdrawal\.html/.test(f) ? 2 : f.startsWith('learn-the-lingo/') ? 1 : mod ? 0 : 1);

const files = [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/hustlin\.org\/([^<]*)<\/loc>/g)]
  .map((m) => m[1]).filter((f) => f && f.endsWith('.html') && !SKIP.has(f));
const docs = [];
for (const f of [...new Set(files)]) {
  if (!existsSync(join(ROOT, f))) { console.error(`  in sitemap but missing: ${f}`); process.exit(2); }
  const raw = readFileSync(join(ROOT, f), 'utf8');
  if (/http-equiv="refresh"/.test(raw)) continue;
  const h = raw.replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ').replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<!-- (SITUATION-HUB|SITUATION-BACK|STAGE-GUIDES|SHARE):START[\s\S]*?<!-- \1:END -->/g, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ');
  const title = pick(h, /<title>([\s\S]*?)<\/title>/i).replace(/\s*\|\s*(Learn the Lingo|Hustlin).*$/, '');
  const d = clip(text((raw.match(/<meta name="description" content="([^"]*)"/i) || [, ''])[1]));
  const parts = h.split(/(?=<div class="module(?: [^"]*)?" id="m\d+")/).slice(1);
  const page = { t: title, u: f, k: kind(f), d, b: boost(f) };
  if (parts.length > 1) {
    docs.push({ ...page, h: '', set: new Set() });
    for (const p of parts) {
      const id = p.match(/id="(m\d+)"/)[1];
      const mt = pick(p, /class="mod-title"[^>]*>([\s\S]*?)<\/h\d>/i);
      if (!mt) continue;
      const sub = pick(p, /class="mod-sub"[^>]*>([\s\S]*?)<\/div>/i);
      docs.push({ t: mt, u: `${f}#${id}`, k: `${kind(f) === 'Page' ? 'Guide' : kind(f)} · ${title.split(/ [—|:] /)[0]}`, d: clip(sub), b: boost(f, true), h: heads(p), set: bag(p) });
    }
  } else docs.push({ ...page, h: heads(h), set: bag(h) });
}
/* Drop words that appear in over 16% of entries: they rank nothing. */
const df = new Map();
for (const x of docs) for (const w of x.set) df.set(w, (df.get(w) || 0) + 1);
const max = docs.length * 0.16;
const out = docs.map((x) => ({ t: x.t, u: x.u, k: x.k, d: x.d, b: x.b, h: x.h, w: [...x.set].filter((w) => df.get(w) <= max).sort().join(' ') }));
const js = `/* GENERATED by tools/build-search-index.mjs. Do not edit. */\nwindow.HFY_SEARCH=[\n${out.map((o) => JSON.stringify(o)).join(',\n')}\n];\n`;
const old = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
/* The BEST list in search.js is typed by hand, so make sure each link still lands. */
const sj = readFileSync(join(ROOT, 'search.js'), 'utf8'), at = sj.indexOf('var BEST = [');
const best = at < 0 ? [] : [...sj.slice(at, sj.indexOf('\n  ];', at)).matchAll(/\/i, '([^']+)'/g)].map((m) => m[1]);
const broken = best.filter((u) => {
  const [f, id] = u.split('#');
  if (!existsSync(join(ROOT, f))) return true;
  const h = readFileSync(join(ROOT, f), 'utf8');
  return /http-equiv="refresh"/.test(h) || (id && !h.includes(`id="${id}"`));
});
if (!best.length) { console.error('  could not read the BEST list in search.js'); process.exit(2); }
if (broken.length) { console.error(`  search.js BEST links that go nowhere: ${broken.join(', ')}`); process.exit(2); }
const had = (old.match(/^\{"t":/gm) || []).length;
if (out.length < had * 0.75 && !process.argv.includes('--shrink')) { console.error(`  search would drop from ${had} to ${out.length} entries. Find out why, or run once with --shrink.`); process.exit(2); }
if (process.argv.includes('--check')) {
  if (old !== js) { console.error('  search-index.js is stale - run: node tools/build-search-index.mjs'); process.exit(1); }
  console.log(`  search index current: ${out.length} entries.`);
} else { writeFileSync(OUT, js); console.log(`  search index: ${out.length} entries, ${(js.length / 1024).toFixed(0)} KB.`); }
