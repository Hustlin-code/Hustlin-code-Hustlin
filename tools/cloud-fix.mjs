/* cloud-fix.mjs - keeps a correction made on GitHub from being undone by the next ship (2027-01-01).

   WHY. When Adam's computer is off, nothing can publish. For an emergency (a wrong fact, a dead
   phone number, a broken link that could cost a reader money, benefits, housing or safety) a
   cloud job may correct the published copy on GitHub directly. But every ship mirrors THIS
   folder over GitHub, so the old text here would put the mistake back. This tool stops that.

   The list of cloud fixes is tools/cloud-fixes.json. The copy on GitHub is the truth; the copy
   here shows which ones this folder already has.

     node tools/cloud-fix.mjs status          only look. NONE, WAITING or UNKNOWN
     node tools/cloud-fix.mjs apply           put waiting fixes into this folder (auto-ship.ps1 runs
                                              this before its checks). Backs up each file first.
     node tools/cloud-fix.mjs verify [dir]    stop a push that would undo a fix (push-to-github.ps1
                                              runs this on _deploy before the mirror)
     node tools/cloud-fix.mjs add <entry.json> [root]
                                              CLOUD ONLY, in a clone of the GitHub copy: make the
                                              correction and add it to the list. Steps and limits:
                                              Project doc claude/CLOUD-FIX.md

   Exit: 0 fine, 1 stop (the one line printed says why), 2 GitHub could not be read.
   A fix is an exact piece of text and its replacement, on one line. It is replaced everywhere
   in the site's own files, sources and course masters included, so a rebuild keeps it.
   Never touches the legal pages, assets, backups or any folder starting with "_". */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, mkdtempSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'Hustlin-code/Hustlin-code-Hustlin', LIST = 'tools/cloud-fixes.json';
const TEXT = /\.(html|js|mjs|css|json|xml|txt|svg|md|py|tsv|webmanifest)$/i;
const LEGAL = /^(terms|privacy|dmca|disclaimer|cookie)[^/]*(\/.*)?$|^(ads\.txt|robots\.txt|CNAME)$/i;
const SKIP_DIR = /^(_.*|\.git|\.github|node_modules|assets|__pycache__)$/;
const DAYS = 60, MAX_BYTES = 5 << 20;
const [mode, a1, a2] = process.argv.slice(2);
// 2027-01-01: on Windows, process.exit() right after fetch() crashed Node ("Assertion failed:
// !(handle->flags & UV_HANDLE_CLOSING)") AFTER the line was printed, so a ship failed with
// "CLOUD FIX: NONE". out() now sets the exit code and stops the script by throwing STOP;
// Node then ends by itself. Never call process.exit() in this file.
const STOP = Symbol('stop');
process.on('uncaughtException', (e) => { if (e === STOP) return; console.error(e); process.exitCode = 1; });
const out = (line, code = 0) => { console.log(line); process.exitCode = code; throw STOP; };
const unix = (p) => p.split(sep).join('/');

function readList(root) {
  try { const j = JSON.parse(readFileSync(join(root, LIST), 'utf8')); return Array.isArray(j.fixes) ? j : { fixes: [] }; } catch { return { fixes: [] }; }
}
function writeList(root, list) { writeFileSync(join(root, LIST), JSON.stringify(list, null, 1) + '\n'); }

// The list as GitHub has it. CLOUD_FIX_REMOTE=<file> is for tests only.
// Node's own fetch first (Windows), then curl (the Claude shell reaches GitHub only through curl).
async function remoteList() {
  if (process.env.CLOUD_FIX_REMOTE) { try { return JSON.parse(readFileSync(process.env.CLOUD_FIX_REMOTE, 'utf8')); } catch { return null; } }
  const api = `https://api.github.com/repos/${REPO}/contents/${LIST}?ref=main`, raw = `https://raw.githubusercontent.com/${REPO}/main/${LIST}?t=${Date.now()}`;
  const good = (code, text) => { if (code === 404) return { fixes: [] }; if (code === 200) { try { const j = JSON.parse(text); if (Array.isArray(j.fixes)) return j; } catch { /* not the list */ } } return null; };
  if (typeof fetch === 'function') for (const [u, h] of [[api, { Accept: 'application/vnd.github.raw' }], [raw, {}]]) {
    try { const r = await fetch(u, { headers: { 'User-Agent': 'hustlin-cloud-fix', ...h }, signal: AbortSignal.timeout(8000) }); const got = good(r.status, await r.text()); if (got) return got; } catch { /* try the next way */ }
  }
  const tmp = join(mkdtempSync(join(tmpdir(), 'cf-')), 'list');
  for (const t of [['-H', 'Accept: application/vnd.github.raw', api], [raw]]) {
    try {
      const code = Number(execFileSync('curl', ['-sS', '-L', '-m', '30', '-o', tmp, '-w', '%{http_code}', ...t], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
      const got = good(code, existsSync(tmp) ? readFileSync(tmp, 'utf8') : ''); if (got) return got;
    } catch { /* try the next address */ }
  }
  return null;
}

function walk(root, dir = root, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name); let s;
    try { s = statSync(p); } catch { continue; }
    if (s.isDirectory()) { if (!SKIP_DIR.test(name)) walk(root, p, acc); continue; }
    if (!TEXT.test(name) || s.size > MAX_BYTES) continue;
    const rel = unix(relative(root, p));
    if (rel === LIST || rel === 'tools/cloud-fix.mjs' || LEGAL.test(rel)) continue;
    acc.push(rel);
  }
  return acc;
}
// Read as text only if it survives the round trip, so a file in another encoding is never damaged.
function readText(root, rel) {
  const b = readFileSync(join(root, rel)), t = b.toString('utf8');
  return Buffer.from(t, 'utf8').equals(b) ? t : null;
}
// Replace every change of every fix in every file under root. Returns {file: count}.
function replaceAll(root, fixes, backupDir) {
  const touched = {};
  const pairs = fixes.flatMap((f) => f.changes);
  for (const rel of walk(root)) {
    const before = readText(root, rel); if (before === null) continue;
    let after = before, n = 0;
    for (const c of pairs) if (after.includes(c.find)) { const parts = after.split(c.find); n += parts.length - 1; after = parts.join(c.replace); }
    if (!n) continue;
    if (backupDir) { const to = join(backupDir, rel); mkdirSync(dirname(to), { recursive: true }); if (!existsSync(to)) writeFileSync(to, readFileSync(join(root, rel))); }
    writeFileSync(join(root, rel), after); touched[rel] = n;
  }
  return touched;
}
const recent = (f) => !f.at || (Date.now() - Date.parse(f.at)) < DAYS * 864e5;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()).replace(/-/g, '');

if (mode === 'status' || mode === 'apply' || mode === 'verify') {
  const root = HERE, local = readList(root), remote = await remoteList();
  if (!remote) out('CLOUD FIX UNKNOWN: the list on GitHub could not be read', 2);
  const have = new Set(local.fixes.map((f) => f.id));
  const waiting = remote.fixes.filter((f) => f && f.id && Array.isArray(f.changes) && !have.has(f.id));

  if (mode === 'status') out(waiting.length ? `CLOUD FIX WAITING: ${waiting.length} (${waiting.map((f) => f.id).join(', ')}). Run: node tools/cloud-fix.mjs apply` : 'CLOUD FIX: NONE', waiting.length ? 1 : 0);

  if (mode === 'apply') {
    if (!waiting.length) out('CLOUD FIX: NONE');
    let touched;
    try { touched = replaceAll(root, waiting, join(root, `_backup-${today()}-cloudfix`)); }
    catch (e) { out(`CLOUD FIX FAILED: ${String(e.message || e).slice(0, 200)}`, 1); }
    const files = Object.keys(touched), stamp = new Date().toISOString();
    for (const f of waiting) local.fixes.push({ ...f, inFolder: stamp });
    writeList(root, local);
    out(`CLOUD FIX APPLIED: ${waiting.length} fix(es) (${waiting.map((f) => f.id).join(', ')}), ${files.length} file(s) changed here${files.length ? ': ' + files.slice(0, 12).join(', ') + (files.length > 12 ? ' ...' : '') : ' (the old text was already gone)'}`);
  }

  // verify
  if (waiting.length) out(`CLOUD FIX WAITING: ${waiting.map((f) => f.id).join(', ')} is on GitHub but not in this folder. Run: node tools/cloud-fix.mjs apply`, 1);
  const dir = a1 ? (a1.match(/^([A-Za-z]:|[\\/])/) ? a1 : join(root, a1)) : join(root, '_deploy');
  if (!existsSync(dir)) out(`CLOUD FIX FAILED: ${dir} is missing`, 1);
  const watch = local.fixes.filter(recent).flatMap((f) => (f.changes || []).map((c) => ({ id: f.id, find: c.find })));
  if (!watch.length) out('CLOUD FIX OK: nothing to protect');
  for (const rel of walk(dir)) {
    const t = readText(dir, rel); if (t === null) continue;
    for (const w of watch) if (t.includes(w.find)) out(`WOULD UNDO CLOUD FIX ${w.id}: the old text is back in ${rel}. Fix the source it is built from, then ship again`, 1);
  }
  out(`CLOUD FIX OK: ${watch.length} correction(s) still in place`);
}

if (mode === 'add') {
  const root = a2 || HERE; let e;
  try { e = JSON.parse(readFileSync(a1, 'utf8')); } catch { out('ADD FAILED: the entry file could not be read as JSON', 1); }
  const list = readList(root), bad = (m) => out('ADD FAILED: ' + m, 1);
  if (!e.id || !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,40}$/.test(e.id)) bad('id must look like 2027-01-05-hud-phone');
  if (list.fixes.some((f) => f.id === e.id)) bad('that id is already in the list');
  for (const k of ['by', 'why', 'source']) if (!e[k] || typeof e[k] !== 'string') bad(`"${k}" is missing`);
  if (!/^https:\/\//.test(e.source)) bad('"source" must be the https address of the official page that confirms it');
  if (!Array.isArray(e.changes) || !e.changes.length || e.changes.length > 10) bad('1 to 10 changes');
  for (const c of e.changes) {
    if (typeof c.find !== 'string' || typeof c.replace !== 'string') bad('each change needs find and replace');
    if (/[\r\n]/.test(c.find + c.replace)) bad('find and replace must each be on one line');
    if (c.find.length < 12 || c.find.length > 400) bad('find must be 12 to 400 characters: the wrong fact with a few words around it');
    if (c.find === c.replace) bad('find and replace are the same');
    if (c.replace.includes(c.find)) bad('replace must not contain find, or the check after it could never pass');
  }
  // Look before writing: every find must exist, and not in too many places.
  const files = walk(root); let total = 0; const seen = e.changes.map(() => 0);
  for (const rel of files) { const t = readText(root, rel); if (t === null) continue; e.changes.forEach((c, i) => { const n = t.split(c.find).length - 1; seen[i] += n; total += n; }); }
  e.changes.forEach((c, i) => { if (!seen[i]) bad(`not found anywhere: ${c.find.slice(0, 60)}`); });
  if (total > 200) bad(`${total} places would change. That is too many for an emergency fix; make find more exact`);
  const entry = { id: e.id, at: new Date().toISOString(), by: e.by, why: e.why, source: e.source, changes: e.changes.map((c) => ({ find: c.find, replace: c.replace })) };
  const touched = replaceAll(root, [entry], null);
  entry.files = Object.keys(touched);
  list.fixes.push(entry); mkdirSync(join(root, 'tools'), { recursive: true }); writeList(root, list);
  out(`ADDED ${e.id}: ${total} place(s) in ${entry.files.length} file(s): ${entry.files.join(', ')}`);
}

out('usage: node tools/cloud-fix.mjs status | apply | verify [dir] | add <entry.json> [root]', 1);
