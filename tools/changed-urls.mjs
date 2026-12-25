/* changed-urls.mjs <clone> - pages whose content changed in the last push, one
   URL per line, for after-ship.ps1. Every deploy rewrites the ?v= tokens on
   every page, so those are ignored: otherwise "changed" would mean all of them.
   A change that hits over 60 pages is a menu or footer edit, not news. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = process.argv[2];
if (!repo) { console.error('usage: node tools/changed-urls.mjs <clone>'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const norm = (s) => s.replace(/\?v=[\w-]+/g, '').replace(/\r\n/g, '\n');
const inMap = new Set([...readFileSync(join(repo, 'sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]));
const out = [];
for (const f of git('diff', '--name-only', 'HEAD~1', 'HEAD').split('\n').filter((x) => x.endsWith('.html'))) {
  const url = 'https://hustlin.org/' + (f === 'index.html' ? '' : f);
  if (!inMap.has(url)) continue;
  let before = ''; try { before = git('show', 'HEAD~1:' + f); } catch { /* new page */ }
  if (norm(before) !== norm(git('show', 'HEAD:' + f))) out.push(url);
}
if (out.length <= 60) out.forEach((u) => console.log(u));
