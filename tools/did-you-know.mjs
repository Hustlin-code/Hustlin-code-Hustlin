/* did-you-know.mjs - the "Did you know?" boxes in the lessons and guides (Adam, 2026-12-30).
     node tools/did-you-know.mjs            write the boxes
     node tools/did-you-know.mjs --check    write nothing, exit 1 if a box is missing or stale
     node tools/did-you-know.mjs --due      list the boxes whose agency should have a newer number by now
   Edit tools/did-you-know.json, never a box. Then build-public-stages.mjs, and ship with --courses.
   Rules: government sources only (.gov), read on the agency's own page that day, one box a lesson,
   and no box where no statistic fits. It stops if a source is not .gov or a lesson has two. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), CHECK = process.argv.includes('--check');
const DATA = JSON.parse(readFileSync(join(ROOT, 'tools/did-you-know.json'), 'utf8'));
const BOX = /<!-- DID-YOU-KNOW:START -->[\s\S]*?<!-- DID-YOU-KNOW:END -->\r?\n/g;
if (process.argv.includes('--due')) {
  const m = new Date().toISOString().slice(0, 7), due = DATA.boxes.filter((b) => b.next <= m);
  console.log(`${due.length} of ${DATA.boxes.length} due (${m})`);
  for (const b of due) console.log(`- ${b.file} ${b.id} | ${b.big} ${b.line}\n  ${b.source} | ${b.url} | next ${b.next}`);
  process.exit(0);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const bad = [], stale = [], files = {}, seen = new Set();
const nth = (s, what, n) => { let i = -1; while (n-- > 0) { i = s.indexOf(what, i + 1); if (i < 0) return -1; } return i; };
const MAN = '<svg viewBox="0 0 20 34" aria-hidden="true"><circle cx="10" cy="6" r="5"/><path d="M2 20a8 7 0 0 1 16 0v5a2 2 0 0 1-2 2h-1v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5H4a2 2 0 0 1-2-2z"/></svg>';
/* The picture under the number. Its size is always worked out from the figure, never drawn by hand. */
function viz(v) {
  if (!v) return '';
  if (v.people) return `<div class="dyk-ppl" data-no-listen role="img" aria-label="${v.people[0]} of ${v.people[1]} people filled in">${Array.from({ length: v.people[1] }, (_, i) => i < v.people[0] ? MAN.replace('<svg', '<svg class="on"') : MAN).join('')}</div>`;
  if (v.pct) return `<div class="dyk-bar" data-no-listen aria-hidden="true"><i style="width:${v.pct}%"></i></div>`;
  const top = Math.max(...v.bars.map((r) => r[1]));
  return `<div class="dyk-rows" data-no-listen>${v.bars.map(([n, x, t]) => `<div class="dyk-row"><span>${esc(n)}</span><div class="dyk-bar dyk-cmp" aria-hidden="true"><i style="width:${+(x / top * 100).toFixed(1)}%"></i></div><b>${esc(t)}</b></div>`).join('')}</div>`;
}
for (const b of DATA.boxes) {
  const k = `${b.file} ${b.id}`;
  if (seen.has(k)) bad.push(`${k}: two boxes in one lesson`);
  seen.add(k);
  if (!/^https:\/\/([\w-]+\.)+gov\//.test(b.url)) bad.push(`${k}: source is not a .gov page`);
  (files[b.file] ||= []).push(b);
}
for (const [file, boxes] of Object.entries(files)) {
  const old = readFileSync(join(ROOT, file), 'utf8'), nl = old.includes('\r\n') ? '\r\n' : '\n';
  let html = old.replace(BOX, '');
  for (const b of boxes) {
    const at = html.search(new RegExp(`<div class="module[^"]*" id="${b.id}"`));
    if (at < 0) { bad.push(`${file}: no module ${b.id}`); continue; }
    const next = html.indexOf('<div class="module', at + 10), body = html.indexOf('<div class="mod-body">', at);
    const mod = html.slice(body, next < 0 ? html.length : next), [how, ...rest] = b.at.split(':'), arg = rest.join(':');
    let p = -1;
    if (how === 'p') { p = nth(mod, '</p>', +arg); if (p > -1) p += 4; }
    else if (how === 'after') { p = mod.indexOf(arg); if (p > -1) p = mod.indexOf('</p>', p) + 4; }
    else p = nth(mod, how === 'h3' ? '<h3' : `<div class="${how}"`, +arg);
    if (p < 1) { bad.push(`${file} ${b.id}: no place found for "${b.at}"`); continue; }
    const box = `<!-- DID-YOU-KNOW:START --><div class="dyk${b.quiet ? ' dyk-quiet' : ''}"><div class="dyk-lbl">${b.label || 'Did you know?'}</div><div class="dyk-say"><div class="dyk-big">${esc(b.big)}</div><div class="dyk-line">${esc(b.line)}</div></div>${viz(b.viz)}<div class="dyk-push">${esc(b.push)}</div><div class="dyk-src" data-no-listen>Source: <a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.source)}</a></div></div><!-- DID-YOU-KNOW:END -->${nl}`;
    html = html.slice(0, body + p) + box + html.slice(body + p);
  }
  if (html !== old) { stale.push(file); if (!CHECK && !bad.length) writeFileSync(join(ROOT, file), html); }
}
if (bad.length) { console.error('did you know: PROBLEMS\n  ' + bad.join('\n  ')); process.exit(1); }
if (CHECK && stale.length) { console.error(`did you know: STALE in ${stale.join(', ')}\n  run: node tools/did-you-know.mjs`); process.exit(1); }
console.log(`did you know: ${DATA.boxes.length} box(es) in ${Object.keys(files).length} file(s), ${CHECK ? 'current' : stale.length + ' written'}`);
