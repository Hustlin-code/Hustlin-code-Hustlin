/* listen-check.mjs - do the Bella recordings still match their pages? Look-only, no lock needed.
     node tools/listen-check.mjs     BELLA OK, or BELLA CHANGED and the parts that were edited
   Steps to re-record: Project doc claude/listen/README.md. Same pages and rule as PAGES and prints() in _listen-source/bella.py. */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = { 'get-help': ['need-help-today.html', '<section class="nh-card"', ['on-my-own']], survive: ['stage-1-survive.html', '<div class="module', []] };
const key = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length; };
const out = [];
for (const [name, [page, split, skip]] of Object.entries(PAGES)) {
  const file = join(R, 'assets/listen', name, 'list.json');
  if (!existsSync(file)) continue;
  const was = JSON.parse(readFileSync(file, 'utf8')).page || {}, now = {};
  for (const part of readFileSync(join(R, page), 'utf8').replace(/\r\n/g, '\n').split(split).slice(1)) {
    const c = part.split(/<\/main|<footer/)[0];
    const m = /^[^>]*\bid="([^"]+)"/.exec(c);
    if (m) now[m[1]] = key(c.slice(c.indexOf('>') + 1).replace(/<(select|script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
  }
  for (const i of new Set([...Object.keys(now), ...Object.keys(was)])) if (!skip.includes(i) && now[i] !== was[i]) out.push(name + '/' + i);
}
console.log(out.length ? 'BELLA CHANGED ' + out.join(' ') : 'BELLA OK');
