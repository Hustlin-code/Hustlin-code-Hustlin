/* check-live.mjs - loads every page in the LIVE sitemap plus every image, script and
   stylesheet those pages use, and writes what is broken to _live-check.json.
   auto-ship.ps1 runs it once a day; the daily Site Manager reads the result.
   It reads files. It does not click buttons or run a page's scripts.
     node tools/check-live.mjs [--site=https://hustlin.org] [--out=_live-check.json] */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || `--${n}=${d}`).slice(n.length + 3);
const SITE = arg('site', 'https://hustlin.org').replace(/\/$/, ''), LIVE = 'https://hustlin.org';
const OUT = arg('out', join(dirname(fileURLToPath(import.meta.url)), '..', '_live-check.json'));
const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const problems = [], bad = (url, what) => problems.push({ url, what });
const save = (state, more = {}) => { const o = { state, day, at: d.toISOString(), ...more, problems }; writeFileSync(OUT, JSON.stringify(o, null, 1)); console.log(state, JSON.stringify(more), problems.length, 'problem(s)'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  let last;
  for (let i = 0; i !== 3; i++) {
    if (i) await sleep(4000);
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'hustlin-site-check' } });
      const body = Buffer.from(await r.arrayBuffer());
      last = { status: r.status, url: r.url, body };
      if (r.status === 200 || r.status === 404) return last;
    } catch (e) { last = { status: 0, why: e.cause?.code || e.name, body: Buffer.alloc(0) }; }
  }
  return last;
}
async function all(list, fn) { const q = [...list]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) await fn(q.shift()); })); }
const local = (u) => u.replace(LIVE, SITE);

const map = await get(SITE + '/sitemap.xml');
if (!map.status) { save('OFFLINE', { why: map.why }); process.exit(0); }
const pages = [...map.body.toString('utf8').matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]);
if (map.status !== 200 || pages.length < 50) bad(LIVE + '/sitemap.xml', `answered ${map.status} with ${pages.length} pages`);
const uses = new Map();
await all(pages, async (u) => {
  const r = await get(local(u));
  if (r.status !== 200) return bad(u, r.status ? `answers ${r.status}` : `did not load (${r.why})`);
  const h = r.body.toString('utf8'), clean = h.replace(/<!--[\s\S]*?-->/g, '');
  const text = clean.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  if (!/<\/html>\s*$/i.test(h.trim())) bad(u, 'page is cut off: no closing html tag');
  if (!/<title>\s*\S[\s\S]*?<\/title>/i.test(clean)) bad(u, 'no title');
  if ((clean.match(/<h1\b/gi) || []).length !== 1) bad(u, 'does not have exactly one main heading');
  const junk = text.match(/\{\{[^}]*\}\}|\$undefined\b|\bNaN\b|\[object Object\]|[Ll]orem ipsum|\u00c3[\u0080-\u00bf]|\u00e2\u20ac/);
  if (junk) bad(u, `broken text on the page: "${junk[0].slice(0, 40)}"`);
  for (const m of clean.replace(/<script\b(?![^>]*\bsrc=)[\s\S]*?<\/script>/gi, '').matchAll(/<(?:img|script|link|source|a)\b[^>]*?\b(?:src|href)="([^"#]+)/gi)) {
    let t; try { t = new URL(m[1].replace(/&amp;/g, '&'), u); } catch { bad(u, `bad link: ${m[1].slice(0, 80)}`); continue; }
    if (t.origin !== LIVE || t.pathname.startsWith('/cdn-cgi/')) continue;
    if (!uses.has(t.href)) uses.set(t.href, u);
  }
});
const known = new Set(pages);
const rest = [...uses.keys()].filter((x) => !known.has(x));
await all(rest, async (u) => {
  const r = await get(local(u));
  if (r.status !== 200) return bad(u, `${r.status ? `answers ${r.status}` : `did not load (${r.why})`}, used on ${uses.get(u)}`);
  if (/\.js$/.test(new URL(u).pathname)) { const s = r.body.toString('utf8'); if (!/^\s*(import|export)\b/m.test(s)) try { new vm.Script(s); } catch (e) { bad(u, `script will not run: ${e.message}`); } }
});
save(problems.length ? 'PROBLEMS' : 'OK', { pages: pages.length, files: rest.length });
