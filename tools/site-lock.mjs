/* site-lock.mjs - one job at a time on the site folder, and the ship request.
     node tools/site-lock.mjs take "task name"     exit 1 if another job has it
     node tools/site-lock.mjs free                  always, even after a failure
     node tools/site-lock.mjs ship "task name" "what changed" [--courses]
   auto-ship.ps1 waits while a job is active and publishes on the next look.
   Files are rewritten, never deleted: jobs on this computer cannot delete. */
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOCK = join(ROOT, '_site-lock.json'), DONE = join(ROOT, '_site-lock-last.json'), FLAG = join(ROOT, '_ready-to-ship.json');
const [, , cmd, who, what] = process.argv, now = new Date();
const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
if (cmd === 'take' && who) {
  const l = existsSync(LOCK) ? read(LOCK) : null;
  if (l && now - new Date(l.at) < 3 * 36e5) { console.error(`BUSY: ${l.by} since ${l.at}`); process.exit(1); }
  writeFileSync(LOCK, JSON.stringify({ by: who, at: now.toISOString() })); console.log('lock taken');
} else if (cmd === 'free') {
  if (existsSync(LOCK)) renameSync(LOCK, DONE); console.log('lock released');
} else if (cmd === 'ship' && who && what) {
  const old = existsSync(FLAG) ? read(FLAG) : null, courses = process.argv.includes('--courses');
  writeFileSync(FLAG, JSON.stringify({ by: old ? `${old.by} + ${who}` : who, summary: old ? `${old.summary}; ${what}` : what, uploadCourses: courses || !!(old && old.uploadCourses), at: now.toISOString() }, null, 2));
  console.log('ship requested');
} else { console.error('usage: take <who> | free | ship <who> <what> [--courses]'); process.exit(1); }
