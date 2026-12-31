/* listen-check.mjs - do the Bella recordings still match Get Help? Look-only, no lock needed.
     node tools/listen-check.mjs     BELLA OK, or BELLA CHANGED and the parts that were edited
   Steps to re-record: Project doc claude/listen/README.md. Same rule as prints() in _listen-source/bella.py. */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..');
const key = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length; };
const list = JSON.parse(readFileSync(join(R, 'assets/listen/get-help/list.json'), 'utf8')), now = {};
for (const c of readFileSync(join(R, 'need-help-today.html'), 'utf8').replace(/\r\n/g, '\n').split('<section class="nh-card"').slice(1)) {
  const m = /^[^>]*\bid="([^"]+)"/.exec(c);
  if (m) now[m[1]] = key(c.slice(c.indexOf('>') + 1).replace(/<select[\s\S]*?<\/select>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}
const ids = [...new Set([...Object.keys(now), ...Object.keys(list.page || {})])].filter((i) => i !== 'on-my-own' && now[i] !== (list.page || {})[i]);
console.log(ids.length ? 'BELLA CHANGED ' + ids.join(' ') : 'BELLA OK');
