/* courses-hash.mjs - one fingerprint for all the course masters, ignoring ?v= stamps.
   auto-ship.ps1 uses it to know whether signed-in readers have the current lessons. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), h = createHash('sha1');
for (const d of ['Financial Literacy Course', 'Fundemental Course', 'EconomicsCourse', 'TA Course', 'TradingPsycologycourse']) {
  if (!existsSync(join(ROOT, d))) { console.error('missing folder: ' + d); process.exit(1); }
  for (const f of readdirSync(join(ROOT, d)).filter((x) => /^stage-\d.*\.html$/.test(x)).sort()) h.update(f).update(readFileSync(join(ROOT, d, f), 'utf8').replace(/\?v=[\w.-]+/g, '').replace(/\r\n/g, '\n'));
}
console.log(h.digest('hex'));
