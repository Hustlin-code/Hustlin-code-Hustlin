/* day-done.mjs - tells Adam when he can turn the computer off (2026-12-26).
     node tools/day-done.mjs "Lesson Videos"    mark this task finished, then say what is left
     node tools/day-done.mjs                    only say what is left
   First words of the answer:
     TASKS LEFT    another task still needs the computer. It will send the message, not you.
     SHIP LEFT     every task is done, but a ship is waiting or running. Look again in 3 minutes.
     ALL DONE      nothing needs the computer any more today. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = process.env.DAY_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..'), FILE = join(ROOT, '_day-done.json');
const now = process.env.DAY_NOW ? new Date(process.env.DAY_NOW) : new Date();
const ny = (o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', ...o }).format(now);
const today = ny({ year: 'numeric', month: '2-digit', day: '2-digit' }), wd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' }).format(now);
const need = ['Lesson Videos'];
if (!['Sat', 'Sun'].includes(wd)) need.push('Site Manager');
if (wd === 'Mon') need.push('Research and Review');
if (wd === 'Tue') need.push('Style Check');
if (wd === 'Wed') need.push('Security Check');
if (wd === 'Thu') need.push('Site Scan');
if (wd === 'Fri' && today >= '2027-01-08') need.push('Film the Show'); // 1:11 to about 3:30 PM; doesn't mark itself finished
let d = { day: today, done: {} };
try { const old = JSON.parse(readFileSync(FILE, 'utf8')); if (old.day === today) d = old; } catch {}
const who = process.argv[2];
if (who) {
  if (!['Lesson Videos', 'Site Manager', 'Research and Review', 'Style Check', 'Security Check', 'Site Scan', 'Film the Show'].includes(who)) { console.error('unknown task: ' + who); process.exit(1); }
  d.done[who] = now.toISOString(); writeFileSync(FILE, JSON.stringify(d));
}
const left = need.filter((t) => !d.done[t]);
const busy = existsSync(join(ROOT, '_ready-to-ship.json')) || existsSync(join(ROOT, '_site-lock.json'));
console.log(left.length ? 'TASKS LEFT: ' + left.join(', ') : busy ? 'SHIP LEFT: a ship is waiting or running, or a job still holds the site' : 'ALL DONE');
