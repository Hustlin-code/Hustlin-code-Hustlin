/* unshipped.mjs - is there a finished edit in this folder that nobody asked to publish?
   For the daily Site Manager. Reads only. Compares the pages, scripts and styles here
   with the site's GitHub copy, and the course masters with the public stage pages.
     node tools/unshipped.mjs [--quiet=120]     minutes a file must sit untouched
   First word printed:
     NOTHING    all published            REQUESTED  a ship is already asked for
     WAIT       edited too recently, or a job holds the lock
     ASK        touches a page or file only Adam may publish, or something was removed
     READY      safe to check and request     UNKNOWN  GitHub could not be read */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, statSync, readdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), at = (f) => join(ROOT, f);
const quiet = Number((process.argv.find((a) => a.startsWith('--quiet=')) || '--quiet=120').slice(8));
const say = (word, o = {}) => { console.log(word + '\n' + JSON.stringify(o, null, 1)); process.exit(0); };
let tree;
try { tree = JSON.parse(execFileSync('curl', ['-sSf', '-m', '30', 'https://api.github.com/repos/Hustlin-code/Hustlin-code-Hustlin/git/trees/main?recursive=1'], { encoding: 'utf8', maxBuffer: 1 << 27 })).tree; } catch { say('UNKNOWN'); }
const DIRS = ['', 'blog', 'learn-the-lingo', 'technical-analysis', 'economics', 'fundamental-analysis', 'trading-psychology'];
const MASTERS = ['Financial Literacy Course', 'Fundemental Course', 'EconomicsCourse', 'TA Course', 'TradingPsycologycourse'];
const web = /\.(html|js|css)$/, have = new Set(tree.map((e) => e.path)), changed = [], removed = [];
for (const d of DIRS) if (existsSync(at(d))) for (const f of readdirSync(at(d))) {
  const p = d ? `${d}/${f}` : f;
  if (web.test(f) && !f.startsWith('_') && !f.includes('.template.') && !have.has(p)) changed.push(p);
}
for (const e of tree) {
  // stage 4 market numbers and module-video.js refresh on their own; tools never show to readers
  if (e.type !== 'blob' || /^(tools|\.github)\//.test(e.path) || ['stage-4-invest.html', 'module-video.js'].includes(e.path)) continue;
  if (!existsSync(at(e.path))) { if (web.test(e.path)) removed.push(e.path); continue; }
  const b = readFileSync(at(e.path)), sha = (x) => createHash('sha1').update(`blob ${x.length}\0`).update(x).digest('hex');
  if (sha(b) !== e.sha && sha(Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')) !== e.sha) changed.push(e.path);
}
// Every deploy restamps ?v= on every page. Fetch the published copy of each candidate and ignore that.
// The daily market refresh rewrites the MKT: and CHART: blocks on GitHub only (mortgage rate, charts). Not an edit.
const norm = (x) => x.replace(/\?v=[\w.-]+/g, '').replace(/\r\n/g, '\n').replace(/<!--\s*((?:MKT|CHART):[\w:-]+):START[\s\S]*?<!--\s*\1:END\s*-->/g, ''), body = (x) => norm(x).replace(/<(nav|footer)\b[\s\S]*?<\/\1>/gi, '');
const legal = /^(terms|privacy|dmca|disclaimer|cookie)|^(ads\.txt|robots\.txt|CNAME)$/i, hold = [], tmp = mkdtempSync(join(tmpdir(), 'pub-')), look = changed.filter((f) => have.has(f) && /\.(html|js|css|txt|xml|svg|json)$|^CNAME$/.test(f));
if (look.length) {
  writeFileSync(join(tmp, 'list'), look.map((f, i) => `url = "https://raw.githubusercontent.com/Hustlin-code/Hustlin-code-Hustlin/main/${f.split('/').map(encodeURIComponent).join('/')}"\noutput = "${join(tmp, String(i))}"`).join('\n'));
  if (spawnSync('curl', ['-sSf', '-Z', '--retry', '2', '-m', '120', '-K', join(tmp, 'list')]).status !== 0) say('UNKNOWN');
  look.forEach((f, i) => {
    const pub = readFileSync(join(tmp, String(i)), 'utf8'), mine = readFileSync(at(f), 'utf8');
    if (norm(pub) === norm(mine)) changed.splice(changed.indexOf(f), 1);
    else if (legal.test(f) && body(pub) !== body(mine)) hold.push(f);
  });
}
const stale = ['build-public-stages', 'build-public-course-stages'].some((t) => spawnSync(process.execPath, [`tools/${t}.mjs`, '--check'], { cwd: ROOT }).status !== 0);
const masters = [];
if (stale) for (const d of MASTERS) if (existsSync(at(d))) for (const f of readdirSync(at(d))) if (/^stage-\d.*\.html$/.test(f)) masters.push(`${d}/${f}`);
const age = (f) => (Date.now() - statSync(at(f)).mtimeMs) / 6e4;
const o = { changed, removed, lessonsNotBuilt: stale, courses: stale || changed.some((f) => /(^|\/)stage-\d-/.test(f)) };
if (!changed.length && !removed.length && !stale) say('NOTHING');
o.minutesSinceLastEdit = Math.round(Math.min(...[...changed, ...masters].map(age), 1e6));
for (const f of changed) if (legal.test(f) && !have.has(f)) hold.push(f);
if (hold.length || removed.length) say('ASK', { ...o, onlyAdam: hold });
const lock = existsSync(at('_site-lock.json')) ? JSON.parse(readFileSync(at('_site-lock.json'), 'utf8')) : null;
if (lock && Date.now() - new Date(lock.at) < 3 * 36e5) say('WAIT', { ...o, lock: lock.by });
if (existsSync(at('_ready-to-ship.json'))) { const r = JSON.parse(readFileSync(at('_ready-to-ship.json'), 'utf8')); if (r.uploadCourses || !o.courses) say('REQUESTED', { ...o, by: r.by }); o.note = 'a ship is asked for, but without --courses'; }
if (o.minutesSinceLastEdit < quiet) say('WAIT', o);
say('READY', o);
