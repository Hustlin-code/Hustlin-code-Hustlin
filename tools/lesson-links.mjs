/* lesson-links.mjs - the "Also on this site" row at the end of a lesson (Adam, 2026-12-29).
     node tools/lesson-links.mjs            write the rows into the course masters
     node tools/lesson-links.mjs --check    write nothing, exit 1 if a row is stale
   The links live in tools/lesson-links.json: master file, module id, then [label, page]. Edit that, never the
   row. Then run build-public-stages.mjs and build-public-course-stages.mjs, and ship with --courses.
   It stops if a page, a #part or a module is gone, and leaves out a link the lesson already has.
   Keep it to 3 a module, and only what someone who just read THAT lesson would want next. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), CHECK = process.argv.includes('--check');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const DATA = JSON.parse(read('tools/lesson-links.json'));
const ROW = /[ \t]*<!-- LESSON-LINKS -->[\s\S]*?<!-- \/LESSON-LINKS -->\r?\n/g;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const bad = [], stale = [];
let links = 0;
for (const [file, mods] of Object.entries(DATA)) {
  const old = read(file), nl = old.includes('\r\n') ? '\r\n' : '\n';
  let html = old.replace(ROW, '');
  for (const [id, list] of Object.entries(mods)) {
    const at = html.search(new RegExp(`<div class="module[^"]*" id="${id}"`));
    if (at < 0) { bad.push(`${file}: no module ${id}`); continue; }
    if (list.length > 3) bad.push(`${file} ${id}: more than 3 links`);
    const after = html.indexOf('<div class="module', at + 10), end = after < 0 ? html.length : after, mod = html.slice(at, end);
    const keep = list.filter(([, to]) => {
      const [page, part] = to.split('#');
      if (!existsSync(join(ROOT, page))) { bad.push(`${file} ${id}: no page ${page}`); return false; }
      if (part && !read(page).includes(`id="${part}"`)) { bad.push(`${file} ${id}: no #${part} on ${page}`); return false; }
      return !new RegExp(`href="(?:\\.\\./|/)${to.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(mod);
    });
    if (!keep.length) continue;
    const last = mod.lastIndexOf('<div class="res-links"');
    if (last < 0) { bad.push(`${file} ${id}: no link row to follow`); continue; }
    const put = at + mod.indexOf('</div>', last) + 6;
    const eol = html.indexOf('\n', put), cut = eol > -1 && !html.slice(put, eol).trim() ? eol + 1 : put;
    const row = `        <!-- LESSON-LINKS --><div class="res-links res-ours"><span class="res-src-lbl">Also on this site</span>`
      + keep.map(([label, to]) => `<a class="res-link" href="/${to}">${esc(label)}</a>`).join('') + `</div><!-- /LESSON-LINKS -->${nl}`;
    html = html.slice(0, cut) + (cut === put ? nl : '') + row + html.slice(cut);
    links += keep.length;
  }
  if (html !== old) { stale.push(file); if (!CHECK && !bad.length) writeFileSync(join(ROOT, file), html); }
}
if (bad.length) { console.error('lesson links: PROBLEMS\n  ' + bad.join('\n  ')); process.exit(1); }
if (CHECK && stale.length) { console.error(`lesson links: STALE in ${stale.join(', ')}\n  run: node tools/lesson-links.mjs`); process.exit(1); }
console.log(`lesson links: ${links} link(s) in ${Object.keys(DATA).length} master(s), ${CHECK ? 'current' : stale.length + ' written'}`);
