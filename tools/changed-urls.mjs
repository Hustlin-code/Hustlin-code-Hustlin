/* changed-urls.mjs <clone> - pages whose content changed in the last push, one
   URL per line, for after-ship.ps1. Every deploy rewrites the ?v= tokens on
   every page, so those are ignored: otherwise "changed" would mean all of them.
   The shared menu, footer, post shell and share bar are ignored too (2026-12-27).
   Before that, any ship that touched the menu or footer looked like 168 changed
   pages, hit the 60-page limit and told Bing nothing, new pages included.
   If more than 60 pages still changed, only the brand-new ones are listed. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = process.argv[2];
if (!repo) { console.error('usage: node tools/changed-urls.mjs <clone>'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const SHARED = ['NAV', 'FOOTER', 'POST-HEAD', 'POST-SHELL', 'SHARE'];
const norm = (s) => SHARED.reduce(
  (t, k) => t.replace(new RegExp('<!--\\s*' + k + ':START[\\s\\S]*?' + k + ':END\\s*-->', 'g'), ''),
  s.replace(/\r\n/g, '\n').replace(/\?v=[\w-]+/g, ''));
const inMap = new Set([...readFileSync(join(repo, 'sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]));
const out = [];
const fresh = [];
for (const f of git('diff', '--name-only', 'HEAD~1', 'HEAD').split('\n').filter((x) => x.endsWith('.html'))) {
  const url = 'https://hustlin.org/' + (f === 'index.html' ? '' : f);
  if (!inMap.has(url)) continue;
  let before = ''; try { before = git('show', 'HEAD~1:' + f); } catch { /* new page */ }
  if (!before) fresh.push(url);
  if (norm(before) !== norm(git('show', 'HEAD:' + f))) out.push(url);
}
(out.length <= 60 ? out : fresh).forEach((u) => console.log(u));
