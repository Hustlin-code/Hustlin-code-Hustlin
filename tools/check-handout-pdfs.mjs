/* check-handout-pdfs.mjs - a handout changed on the page but not in its PDF (2026-12-31).
   Each printed sheet on handouts.html has a PDF in assets/handouts/. People print the PDF, so an
   old one keeps handing out an old phone number. This keeps a fingerprint of each sheet's words
   and of each PDF in tools/handout-pdfs.json.
     node tools/check-handout-pdfs.mjs          exit 1 if words changed and the PDF did not, or a linked PDF is missing
     node tools/check-handout-pdfs.mjs --save   after remaking the PDFs (see _program-kit-source/README.md)
   check-cache-bust.mjs runs it on every ship. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DATA = join(ROOT, 'tools', 'handout-pdfs.json');
const hash = (d) => createHash('sha256').update(d).digest('hex').slice(0, 16);
const page = readFileSync(join(ROOT, 'handouts.html'), 'utf8'), kit = readFileSync(join(ROOT, 'program-kit.html'), 'utf8');
export function check(save = false) {
  const bad = [], now = {}, old = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : {};
  for (const m of page.matchAll(/<section class="hs[^"]*" id="([a-z-]+)">([\s\S]*?)<\/section>/g)) {
    const pdf = join(ROOT, 'assets', 'handouts', m[1] + '.pdf');
    if (!existsSync(pdf)) continue;
    const words = hash(m[2].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    now[m[1]] = { words, pdf: hash(readFileSync(pdf)) };
    const o = old[m[1]];
    if (!save && o && o.words !== words && o.pdf === now[m[1]].pdf) bad.push(`handouts.html#${m[1]} changed, but its PDF is the old one`);
  }
  for (const m of (page + kit).matchAll(/href="(assets\/handouts\/[^"]+\.pdf)"/g)) if (!existsSync(join(ROOT, m[1]))) bad.push(`missing ${m[1]}`);
  if (save) writeFileSync(DATA, JSON.stringify(now, null, 1) + '\n');
  return [...new Set(bad)];
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const bad = check(process.argv.includes('--save'));
  if (bad.length) { console.error('  ' + bad.join('\n  ')); process.exit(1); }
  console.log('  handout PDFs: current');
}
