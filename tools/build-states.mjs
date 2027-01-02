/* build-states.mjs - state help (2026-12-31). Facts live ONLY in tools/states/<state>.json.
     node tools/build-states.mjs test FILE...   check state files, write nothing
     node tools/build-states.mjs                write states.js, state-<state>.js, the state pages and the box on Get Help
     node tools/build-states.mjs --check        exit 1 if anything is stale
   A fact, phone number or button with no official source and read date stops the build.
   Optional: "until" on a fact (the last day it is true), "local" (the official county or city finder),
   "maybe" (one honest line about what could not be fully confirmed). Every part ends with a disclaimer.
   State rules hide themselves 210 days after "checked" (data-until, as in help.js). Phone numbers stay.
   New page: run stamp-share, stamp-footers and stamp-nav after this. Steps: project doc claude/STATE-JOB.md */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..'), DIR = join(HERE, 'states');
const TOPICS = { rent: 'Behind on rent', power: 'Shutoff notice', 'child-care': 'No child care', food: 'Need food', doctor: 'Need a doctor', job: 'Lost my job', collector: 'Debt collector or court papers', legal: 'Need a lawyer' };
// Optional parts (Adam, 2027-01-01): a state may have any of them, after the eight, in this order.
// "veterans" shows on veterans.html, the rest on Get Help. A box appears only once some state has that part.
const EXTRA = { payday: 'Payday loans', ride: 'Need a ride', 'parent-care': 'Caring for a parent', sleep: 'Nowhere to sleep', 'sent-money': 'Sent money to a scammer', veterans: 'Veterans help' };
const NAMES = { ...TOPICS, ...EXTRA };
const ALL = 'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',');
const SKIP_DAYS = 210, HOSTS = JSON.parse(readFileSync(join(DIR, '_hosts.json'), 'utf8'));
const BAN = /\u2014|\u2013|Baby Steps|Financial Peace|\bFPU\b|EveryDollar|Total Money Makeover|Debt-Free Scream|SmartVestor|Ramsey|gazelle|beans and rice|Lakeview|\bunlock\b|\bguarantee/i;
const isGov = (h) => /\.(gov|mil)$/.test(h) || /\.state\.[a-z]{2}\.us$/.test(h);
const bare = (u) => new URL(u).hostname.replace(/^www\./, '');
function test(s, file) {
  const bad = [], b = (m) => bad.push(`${file}: ${m}`);
  if (!ALL.includes(s.name)) b(`unknown state "${s.name}"`);
  if (s.slug !== String(s.name).toLowerCase().replace(/ /g, '-')) b('slug must be the name in lower case with dashes');
  if (!/^\d{4}-\d\d-\d\d$/.test(s.checked || '')) b('checked must be YYYY-MM-DD');
  const has = Object.keys(s.topics || {}), want = [...Object.keys(TOPICS), ...Object.keys(EXTRA).filter((k) => has.includes(k))];
  if (has.join() !== want.join()) b('needs these topics in this order: ' + Object.keys(TOPICS).join(', ') + ', then any of: ' + Object.keys(EXTRA).join(', '));
  for (const [k, t] of Object.entries(s.topics || {})) {
    const src = t.sources || {}, used = new Set();
    const cite = (what, ids) => {
      if (!ids || !ids.length) return b(`${k}: no source for "${what.slice(0, 60)}"`);
      ids.forEach((i) => { used.add(i); if (!src[i]) b(`${k}: source "${i}" is not listed`); });
      if (!ids.some((i) => src[i] && bare(src[i].u) !== 'codes.findlaw.com')) b(`${k}: law text alone is not enough for "${what.slice(0, 60)}"`);
    };
    for (const [i, x] of Object.entries(src)) {
      const h = bare(x.u);
      if (!x.u.startsWith('https://')) b(`${k}: ${i} is not https`);
      if (!isGov(h) && !HOSTS[h]) b(`${k}: ${h} is not a government site and not in _hosts.json`);
      const day0 = t.checked || s.checked, gap = (new Date(day0) - new Date(x.read)) / 864e5;
      if (!(gap >= 0 && gap <= 1)) b(`${k}: ${i} was read ${x.read}, not on the checked date ${day0}`);
    }
    cite(t.lead, t.leadS);
    if (!t.calls || !t.calls.length) b(`${k}: nobody to call or apply to`);
    (t.calls || []).forEach((c) => {
      cite(c.label, c.s);
      if (c.to.startsWith('tel:')) {
        const a = c.to.slice(4).replace(/^1(?=\d{10}$)/, ''), p = (c.label.replace(/\D/g, '')).replace(/^1(?=\d{10}$)/, '');
        if (a !== p) b(`${k}: the button dials ${a} but shows ${p}`);
      } else if (!c.to.startsWith('https://')) b(`${k}: bad address ${c.to}`);
    });
    if ((t.facts || []).length > 6) b(`${k}: more than 6 facts`);
    (t.facts || []).forEach((f) => { cite(f.t, f.s); if (f.until && !/^\d{4}-\d\d-\d\d$/.test(f.until)) b(`${k}: until must be YYYY-MM-DD`); });
    if (t.local) { cite(t.local.label, t.local.s); if (!/^https:\/\//.test(t.local.to)) b(`${k}: bad county link`); }
    if (t.maybe) cite(t.maybe.t, t.maybe.s);
    Object.keys(src).forEach((i) => used.has(i) || b(`${k}: source "${i}" is never used`));
    const text = [t.lead, ...(t.calls || []).flatMap((c) => [c.label, c.text]), ...(t.facts || []).map((f) => f.t), t.local ? t.local.label + ' ' + t.local.text : '', t.maybe ? t.maybe.t : ''].join(' ');
    const m = text.match(BAN); if (m) b(`${k}: not allowed: "${m[0]}"`);
  }
  return bad;
}
const args = process.argv.slice(2), CHECK = args.includes('--check');
const load = (f) => JSON.parse(readFileSync(f, 'utf8'));
if (args[0] === 'test') {
  const bad = args.slice(1).flatMap((f) => test(load(f), f));
  bad.forEach((x) => console.error('FAIL  ' + x)); console.log(bad.length ? `${bad.length} problem(s)` : 'PASS'); process.exit(bad.length ? 1 : 0);
}
const S = readdirSync(DIR).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort().map((f) => { const s = load(join(DIR, f)), bad = test(s, f); if (bad.length) { bad.forEach((x) => console.error('FAIL  ' + x)); process.exit(1); } return s; });
const until = (c) => new Date(+new Date(c) + SKIP_DAYS * 864e5).toISOString().slice(0, 10);
const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const link = (u) => `href="${u.replace(/&(?!amp;)/g, '&amp;')}"` + (u.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
const nb = (x) => x.replace(/((?:1-)?\d{3}-\d{3}-\d{4})/, '<span style="white-space:nowrap">$1</span>');
const body = (s, t) => `<p><strong>${t.lead}</strong></p><ul class="nh-calls">${t.calls.map((c, i) => `<li><a class="nh-btn${i ? ' nh-alt' : ''}" ${link(c.to)}>${nb(c.label)}</a><p>${c.text}</p></li>`).join('')}</ul>${t.facts.length ? `<ul class="st-facts" data-until="${until(t.checked || s.checked)}">${t.facts.map((f) => `<li${f.until ? ` data-until="${f.until}"` : ''}>${f.t}</li>`).join('')}</ul>` : ''}${t.maybe ? `<p class="st-maybe" data-until="${until(t.checked || s.checked)}"><strong>Double-check this:</strong> ${t.maybe.t}</p>` : ''}${t.local ? `<p class="st-local"><strong>Your county or city:</strong> <a ${link(t.local.to)}>${t.local.label}</a>. ${t.local.text}</p>` : ''}<p class="nh-note">Rules change, and some differ by county or city. Check with the office before you count on them. This is not legal advice.</p>`;
const out = {}, read = (f) => readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const data = Object.fromEntries(S.map((s) => [s.name, { page: s.slug + '-help.html', checked: day(s.checked), t: Object.fromEntries(Object.entries(s.topics).map(([k, t]) => [k, body(s, t) + `<p class="nh-note">Checked ${day(t.checked || s.checked)}.</p>`])) }]));
for (const s of S) out[`state-${s.slug}.js`] = `/* GENERATED by tools/build-states.mjs from tools/states/${s.slug}.json. Do not edit. */
(window.HFY_STATE = window.HFY_STATE || {})[${JSON.stringify(s.name)}] = ${JSON.stringify(data[s.name].t)};
`;
const index = Object.fromEntries(S.map((s) => [s.name, [s.slug, day(s.checked), createHash('md5').update(JSON.stringify(data[s.name].t)).digest('hex').slice(0, 8), Object.keys(s.topics)]]));
out['states.js'] = `/* GENERATED by tools/build-states.mjs from tools/states/. Do not edit.
   The "Help in your state" box on Get Help. One choice fills every part. It is not saved or sent to us.
   Only the chosen state's file (state-<state>.js) is loaded. */
(function () {
  'use strict';
  var I = ${JSON.stringify(index)};
  var sel = [].slice.call(document.querySelectorAll('.nh-state select')), now = new Date(), want = '';
  var today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  function fill(name) {
    var x = I[name], d = (window.HFY_STATE || {})[name];
    sel.forEach(function (s) {
      s.value = name;
      var box = s.closest('.nh-state'), o = box.querySelector('.st-out'), k = box.getAttribute('data-topic');
      if (!name) { o.innerHTML = ''; return; }
      var more = x ? '<a href="' + x[0] + '-help.html#' + k + '">All ' + name + ' help, with sources</a>' : '';
      var none = '<p>We have not added ' + name + ' details here yet. The help on this page works in every state, and <a href="tel:211">211</a> knows your area.</p>';
      o.innerHTML = !x || x[3].indexOf(k) < 0 ? none
        : d && d[k] ? d[k] + '<p class="nh-note">' + more + '</p>' : '<p>' + more + '</p>';
      o.querySelectorAll('[data-until]').forEach(function (n) { if (today > n.getAttribute('data-until')) n.remove(); });
    });
  }
  function show(name) {
    want = name; fill(name);
    if (!I[name] || (window.HFY_STATE || {})[name]) return;
    var t = document.createElement('script');
    t.src = 'state-' + I[name][0] + '.js?v=' + I[name][2];
    t.onload = function () { if (want === name) fill(name); };
    document.head.appendChild(t);
  }
  sel.forEach(function (s) { s.addEventListener('change', function () { show(s.value); }); });
})();
`;
let gh = read('need-help-today.html'), vet = read('veterans.html');
const opts = ALL.map((n) => `<option>${n}</option>`).join('');
const used = new Set(S.flatMap((s) => Object.keys(s.topics)));
const boxFor = (k) => `<!-- STATE-BOX:START --><div class="nh-state nh-noprint" data-no-listen data-topic="${k}"><h3>Help in your state</h3><label for="st-${k}">Pick your state</label><select class="nh-in" id="st-${k}"><option value="">Choose a state</option>${opts}</select><div class="st-out" aria-live="polite"></div></div><!-- STATE-BOX:END -->`;
function place(page, id, k, label) {
  const re = new RegExp(`<section class="nh-card" data-pick id="${id}">[\\s\\S]*?</section>`), m = page.match(re);
  if (!m) { console.error(`FAIL  ${label} has no part "${id}"`); process.exit(1); }
  const c = m[0].replace(/\n  <!-- STATE-BOX:START -->[\s\S]*?<!-- STATE-BOX:END -->/, '');
  // after the first list of calls, or before "Back to the list" when the part has none
  const calls = c.indexOf('class="nh-calls"'), up = c.indexOf('<p class="nh-up');
  const i = calls >= 0 ? c.indexOf('</ul>', calls) + 5 : (up >= 0 ? up : c.lastIndexOf('</section>'));
  const next = calls >= 0 ? c.slice(0, i) + '\n  ' + boxFor(k) + c.slice(i) : c.slice(0, i).replace(/\n  $/, '') + '\n  ' + boxFor(k) + '\n  ' + c.slice(i);
  return page.replace(m[0], () => next);
}
for (const k of Object.keys(NAMES)) {
  if (k !== 'veterans' && (TOPICS[k] || used.has(k))) gh = place(gh, k, k, 'Get Help');
}
if (used.has('veterans')) vet = place(vet, 'state', 'veterans', 'veterans.html');
const ver = (gh.match(/src="help\.js(\?v=[\w-]+)?"/) || [])[1] || '';
if (!/src="states\.js/.test(gh)) gh = gh.replace(/<script src="help\.js/, `<script src="states.js${ver}" defer></script>\n<script src="help.js`);
if (!/src="states\.js/.test(gh)) { console.error('FAIL  help.js tag not found on Get Help'); process.exit(1); }
out['need-help-today.html'] = gh;
if (used.has('veterans')) {
  if (!/src="states\.js/.test(vet)) vet = vet.replace(/<script src="help\.js/, `<script src="states.js${ver}" defer></script>\n<script src="help.js`);
  if (!/src="states\.js/.test(vet)) { console.error('FAIL  help.js tag not found on veterans.html'); process.exit(1); }
  out['veterans.html'] = vet;
}
for (const s of S) {
  const f = s.slug + '-help.html', url = 'https://hustlin.org/' + f, title = `${s.name} Help: Rent, Food, Bills and Job Loss`;
  const desc = `Who to call in ${s.name} for rent, food, power bills, child care, a doctor or unemployment, and the state rules to know first. Free, no account.`;
  const tiles = Object.keys(s.topics).map((k) => `<li><a class="nh-tile" href="#${k}">${((k === 'veterans' ? vet : gh).match(new RegExp(`href="#${k === 'veterans' ? 'state' : k}">(<svg[\\s\\S]*?</svg>)`)) || [])[1] || ''}<span>${NAMES[k]}</span></a></li>`).join('');
  const cards = Object.entries(s.topics).map(([k, t]) => `<section class="nh-card" data-pick id="${k}">
<h2>${NAMES[k]} in ${s.name}</h2>
${body(s, t)}
<p>What to say, and what to have ready: <a href="${k === 'veterans' ? 'veterans.html' : 'need-help-today.html#' + k}">${k === 'veterans' ? 'the veterans page' : 'the full Get Help steps'}</a>.</p>
<p class="nh-note"><strong>Checked ${day(t.checked || s.checked)}.</strong> Sources: ${Object.values(t.sources).map((x) => `<a ${link(x.u)}>${x.n}</a>`).join('; ')}.</p>
<p class="nh-up nh-noprint"><a href="#pick">Back to the list</a></p>
</section>`).join('\n');
  const main = `<!-- STATE:START - generated by tools/build-states.mjs from tools/states/${s.slug}.json. Do not edit. -->
<section class="nh-hero">
  <div class="nh-hero-in">
    <p class="nh-crumb"><a href="index.html">Hustlin'</a> / <a href="need-help-today.html">Get Help</a> / ${s.name}</p>
    <h1 class="hero-h1">Help in ${s.name}.<br><em>Who to call first.</em></h1>
    <p class="nh-sub hero-sub">The ${s.name} offices, phone numbers and rules for common problems.</p>
    <div class="nh-row nh-two"><a class="nh-btn" href="tel:211">Call 211 now</a><a class="nh-btn nh-alt" href="need-help-today.html">All problems, any state</a></div>
  </div>
</section>
<main class="nh-body nh-pick nh-split"><div class="nh-in-wrap">
<div class="nh-danger"><p><strong>In danger right now? Call <a href="tel:911">911</a>.</strong> Thinking about ending your life, or worried about someone? Call or text <a href="tel:988">988</a>, any hour.</p></div>
<div class="nh-list nh-noprint"><h2 class="nh-h2" id="pick" style="margin-top:0">What is happening?</h2><ul class="nh-tiles">${tiles}</ul></div>
${cards}
<p class="nh-note">We check every number and rule on an official page, but we do not call the phone numbers. Found something wrong? Tell us at <a href="mailto:info@hustlin.org">info@hustlin.org</a> and we will fix it.</p>
<div id="hfyShareMount"></div>
</div></main>
<!-- STATE:END -->`;
  let p = existsSync(join(ROOT, f)) ? read(f) : null;
  if (!p) {
    const a = gh.indexOf('<section class="nh-hero">'), z = gh.indexOf('<!-- FOOTER:START');
    p = gh.slice(0, a) + '<!-- STATE:START -->\n<!-- STATE:END -->\n<!-- SHARE:START -->\n<!-- SHARE:END -->\n\n' + gh.slice(z).replace(/<script src="states\.js[^>]*><\/script>\n/, '');
    p = p.replace(/<!-- No ads on this page[\s\S]*?-->/, '<!-- No ads on this page, on purpose, like Get Help. -->').replace(/https:\/\/hustlin\.org\/need-help-today\.html/g, url);
  }
  p = p.replace(/<!-- STATE:START[\s\S]*?<!-- STATE:END -->/, () => main)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, `$1${desc}`)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, `$1${title}`)
    .replace(/("name": ")(?:Need Help Today\?|[^"]* Help)(",\n  "description": ")[^"]*/, `$1${s.name} Help$2${desc}`)
    .replace(/("dateModified": ")[^"]*/, `$1${s.checked}`)
    .replace(/<meta name="robots" content="noindex, follow">\n/, '');
  if (!s.index) p = p.replace('<link rel="canonical"', '<meta name="robots" content="noindex, follow">\n<link rel="canonical"');
  out[f] = p;
}
let stale = 0;
for (const [f, t] of Object.entries(out)) {
  const same = existsSync(join(ROOT, f)) && read(f) === t;
  if (same) continue;
  if (CHECK) { console.error('STALE ' + f); stale++; } else { writeFileSync(join(ROOT, f), t); console.log('wrote ' + f); }
}
const late = S.filter((s) => (Date.now() - new Date(s.checked)) / 864e5 > 150).map((s) => s.name);
if (late.length) console.log('RECHECK SOON: ' + late.join(', '));
console.log(`${S.length} state(s) ready of 51`);
process.exit(stale ? 1 : 0);
