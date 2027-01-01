/* ok-to-remove.mjs - may Auto Ship remove these files from the live site? (Adam said yes 2026-12-31)
   node tools/ok-to-remove.mjs CLONE_FOLDER
   Says "OK TO REMOVE n" only when EVERY removed file is our own copy of a lesson video (assets/lessons/CODE.mp4
   or .vtt) and the module-video.js being published plays that lesson from YouTube: its LOCAL entry says "gone",
   and VIDEOS holds a YouTube id that is not an older version. Anything else, a rename, or any doubt: "NO", exit 1,
   and Auto Ship stops and leaves it to Adam. Used by auto-ship.ps1. Never loosen it to get a ship through. */
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const no = why => { console.log('NO ' + why); process.exit(1); };
try {
  const dir = process.argv[2];
  if (!dir) no('no folder given');
  const lines = execFileSync('git', ['-C', dir, 'status', '--porcelain'], { encoding: 'utf8', maxBuffer: 5e7 }).split(/\r?\n/).filter(Boolean);
  const gone = lines.filter(l => /D|R/.test(l.slice(0, 2)));
  if (!gone.length) no('nothing is being removed');
  const js = readFileSync(join(dir, 'module-video.js'), 'utf8');
  const block = (name) => { const m = js.match(new RegExp('/\\* ' + name + ':START \\*/\\s*var ' + name + ' = (\\{[\\s\\S]*?\\});\\s*/\\* ' + name + ':END \\*/')); if (!m) no(name + ' not found in module-video.js'); return JSON.parse(m[1]); };
  const VIDEOS = block('VIDEOS'), LOCAL = block('LOCAL');
  for (const l of gone) {
    const m = l.match(/^D  assets\/lessons\/([A-Z]+-S\d+-M\d+)\.(mp4|vtt)$/);
    if (!m) no('not a lesson video copy: ' + l);
    const keys = Object.keys(LOCAL).filter(k => LOCAL[k].file === m[1]);
    if (keys.length !== 1) no(m[1] + ' has no single entry in LOCAL');
    const a = LOCAL[keys[0]], v = VIDEOS[keys[0]];
    if (a.gone !== true) no(m[1] + ' still plays from our site');
    if (!v || !/^[\w-]{11}$/.test(v.id || '') || (a.old || []).includes(v.id)) no(m[1] + ' has no new YouTube video in the list');
    if (!existsSync(join(dir, 'assets/lessons', m[1] + '.webp'))) no(m[1] + ' would lose its picture');
  }
  console.log('OK TO REMOVE ' + gone.length);
} catch (e) { no('could not check: ' + String(e.message).split('\n')[0]); }
