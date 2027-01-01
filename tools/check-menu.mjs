/* check-menu.mjs: can a reader find it? (2026-12-31)
   node tools/check-menu.mjs            report; exit 1 on a FAIL
   FAIL: a menu link that goes nowhere, or a tile on the Get Help or Deals page that the menu leaves out.
   LOOK: pages no menu lists, long groups, and the same page listed twice in one panel. Not errors: the Tuesday
   Style Check reads them and decides (STYLE-JOB, U3b). Calculators are checked by nav-template.mjs itself. */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV_TEMPLATE } from './nav-template.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const hrefs = (h) => [...h.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|tel:|mailto:)/.test(u));
const nav = NAV_TEMPLATE.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
const links = new Set(hrefs(nav)), fail = [], look = [];
for (const u of links) {
  const [f, id] = u.split('#');
  if (f && !existsSync(join(ROOT, f))) fail.push(`menu link to a missing page: ${u}`);
  else if (f && id && !u.startsWith('blog.html#') && !read(f).includes(`id="${id}"`)) fail.push(`menu link to a missing part: ${u}`);
}
/* Tiles in these places are left out of the menu on purpose. */
const SKIP = new Set(['free-stuff-and-deals.html#questions']);
for (const page of ['need-help-today.html', 'free-stuff-and-deals.html']) {
  const tiles = [...read(page).matchAll(/class="nh-tile" href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  for (const t of new Set(tiles)) {
    const u = t[0] === '#' ? page + t : t;
    if (!links.has(u) && !SKIP.has(u)) fail.push(`on ${page} but not in the menu: ${u}`);
  }
}
for (const li of nav.split('<li class="nav-item ').slice(1)) {
  const name = (li.match(/class="nav-top"[^>]*>([^<]*)/) || [])[1];
  const h = hrefs(li).slice(1), twice = h.filter((u, i) => h.indexOf(u) !== i);
  if (twice.length) look.push(`${name}: listed twice: ${[...new Set(twice)].join(', ')}`);
  for (const g of li.split(/<p class="nav-(?:panel|grp)-h[^"]*">/).slice(1)) {
    const n = hrefs(g.replace(/<a class="nav-panel-all"[\s\S]*?<\/a>/g, '')).length;
    if (n > 9) look.push(`${name}: ${n} links under "${g.slice(0, g.indexOf('<'))}". Over 9 is hard to scan; split it or lead with the most used`);
  }
}
const files = new Set([...links].map((u) => u.split('#')[0]));
const lost = readdirSync(ROOT).filter((f) => f.endsWith('.html') && !f.startsWith('_') && !f.endsWith('.template.html') && !files.has(f)).filter((f) => {
  const h = read(f).slice(0, 12000);
  return !/name="robots"[^>]*noindex/i.test(h) && !/http-equiv="refresh"/i.test(h);
});
if (lost.length) look.push(`pages no menu lists (fine only if the footer or a hub is the right place): ${lost.join(', ')}`);
look.forEach((x) => console.log('  LOOK  ' + x));
fail.forEach((x) => console.error('  FAIL  ' + x));
console.log(fail.length ? `\n  ${fail.length} menu problem(s).` : '  menu links all work, and no Get Help or Deals part is left out.');
process.exit(fail.length ? 1 : 0);
