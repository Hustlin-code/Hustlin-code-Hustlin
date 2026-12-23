/**
 * check-phone-width.mjs - no page may be wider than a phone.
 *
 * On 2026-12-23 all 20 Market Track lessons were 700-830px wide on a 375px
 * screen, with the menu button off-screen. Every other gate passed, because
 * none of them renders a page. This one does.
 *
 * Runs in GitHub Actions after each push (check-phone-width.yml). It needs
 * Playwright, which that workflow installs, so it is NOT a step in
 * deploy-site.ps1.
 *
 *     node tools/check-phone-width.mjs        exit 1 if any page overflows
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname, relative, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const WIDTH = 375
const SKIP = new Set(['node_modules', 'tools', 'supabase', 'assets', 'mascot', 'Markets'])
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n) || n.startsWith('_') || n.startsWith('.') || n.endsWith('Course') || n === 'TradingPsycologycourse') continue
    const p = join(dir, n)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (n.endsWith('.html') && !n.includes('.template.')) out.push(relative(ROOT, p).split(sep).join('/'))
  }
  return out
}

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 812 }, isMobile: true, hasTouch: true })
// Files come straight off disk; ads, fonts and analytics are not loaded.
await ctx.route('**/*', (route) => {
  const u = new URL(route.request().url())
  const f = join(ROOT, decodeURIComponent(u.pathname))
  if (u.host !== 'site.test' || !existsSync(f) || statSync(f).isDirectory()) return route.abort()
  return route.fulfill({ body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' })
})

const wide = []
const pages = walk(ROOT)
const page = await ctx.newPage()
let checked = 0
for (const p of pages) {
  if (/http-equiv="refresh"/i.test(readFileSync(join(ROOT, p), 'utf8'))) continue   // redirect stubs
  await page.goto('http://site.test/' + p, { waitUntil: 'load' })
  await page.waitForTimeout(150)
  const w = await page.evaluate(() => document.documentElement.scrollWidth)
  checked++
  if (w > WIDTH) wide.push(p + '  ' + w + 'px')
}
await browser.close()

if (!checked) { console.error('phone width: no pages found'); process.exit(1) }
if (wide.length) {
  console.error('phone width: ' + wide.length + ' page(s) wider than ' + WIDTH + 'px:\n  ' + wide.join('\n  '))
  process.exit(1)
}
console.log('phone width: clean - ' + checked + ' pages fit ' + WIDTH + 'px')
