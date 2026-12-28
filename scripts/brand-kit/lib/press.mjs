// The one browser: prints pages to PDF, saves pictures at their exact size, and measures every page before it ships.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { curly } from './words.mjs'

/** Playwright from BRAND_KIT_PLAYWRIGHT (a node_modules folder), or from a checkout beside this one that already has it. */
function playwright(roots) {
  const from = [process.env.BRAND_KIT_PLAYWRIGHT, ...roots.flatMap((r) => (existsSync(r) ? readdirSync(r).map((d) => join(r, d, 'node_modules')) : []))].filter(Boolean)
  for (const dir of from) for (const name of ['playwright-core', 'playwright']) if (existsSync(join(dir, name, 'package.json'))) return createRequire(join(dir, 'x.js'))(name)
  throw new Error('no Playwright found: set BRAND_KIT_PLAYWRIGHT to a node_modules folder that has it')
}

export class Press {
  constructor(work, roots) { Object.assign(this, { work, roots, n: 0 }) }

  async open() {
    if (this.browser) return
    const { chromium } = playwright(this.roots)
    const env = process.env.PLAYWRIGHT_CHROMIUM_PATH, near = process.env.PLAYWRIGHT_BROWSERS_PATH && join(process.env.PLAYWRIGHT_BROWSERS_PATH, 'chromium')
    let own; try { own = chromium.executablePath() } catch { /* none downloaded */ }
    this.browser = await chromium.launch({ executablePath: [env, own, near].find((p) => p && existsSync(p)) })
    mkdirSync(this.work, { recursive: true })
  }

  async page(html, width, height) {
    await this.open()
    const file = join(this.work, `${++this.n}.html`)
    writeFileSync(file, html)
    const page = await this.browser.newPage({ viewport: { width: Math.ceil(width), height: Math.ceil(height) }, reducedMotion: 'reduce' })
    const lost = []
    page.on('requestfailed', (r) => lost.push(r.url())); page.on('request', (r) => { if (/^https?:/.test(r.url())) lost.push(r.url()) })
    await page.goto(pathToFileURL(file).href)
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => { throw new Error(`${i.src} did not load`) }))) })
    await page.evaluate(turn, curly.toString())
    if (lost.length) throw new Error(`a page asked for ${lost[0]}, which is not in the kit`)
    return page
  }

  /** Asks a page one question: "fn" runs in it with "arg". */
  async ask(html, fn, arg) { const page = await this.page(html, 1200, 800); try { return await page.evaluate(fn, arg) } finally { await page.close() } }

  /** opts: rules (what audit checks) and must (exact words the finished PDF has to show). */
  async pdf(html, width, height, { rules, must = [], sheets, date }) {
    const page = await this.page(html, width, height)
    try {
      const faults = await page.evaluate(audit, { ...rules, must })
      if (faults.length) throw new Error(`${faults.length} fault${faults.length > 1 ? 's' : ''} on the page:\n    ${faults.slice(0, 20).join('\n    ')}`)
      // Drawn a hair larger than the sheet and trimmed to it, as a printer does, so no side of a page shows a line of bare paper.
      const [w, h] = [paper(width + 1), paper(height + 1)]
      await page.addStyleTag({ content: `@page{size:${w}px ${h}px;margin:0}@media print{.page{transform-origin:0 0;transform:scale(${w / paper(width)},${h / paper(height)})}}` })
      let out = await page.pdf({ tagged: true, outline: true, width: `${w}px`, height: `${h}px`, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })
      const stamp = `D:${date.replace(/-/g, '')}000000+00'00'`
      out = Buffer.from(out.toString('latin1').replace(/\/(CreationDate|ModDate) \(D:[^)]*\)/g, (m, k) => `/${k} (${stamp})`.padEnd(m.length).slice(0, m.length)), 'latin1')
      out = Buffer.from(steady(out.toString('latin1')), 'latin1')
      // The browser signs what it prints. The kit signs it instead, in the same number of bytes, because a PDF finds its parts by counting them.
      out = Buffer.from(trimmed(signed(out.toString('latin1')), width * 0.75, height * 0.75), 'latin1')
      const printed = (out.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length
      const stray = strayFonts(out, rules.faces)
      if (stray.length) throw new Error(`a character is set in ${stray.join(' and ')}, which is not one of the brand's typefaces: the brand's own font files have no such character, so write it another way`)
      if (sheets && printed !== sheets) throw new Error(`printed ${printed} pages and should be ${sheets}: something runs past its page`)
      return out
    } finally { await page.close() }
  }

  async shot(html, width, height, { clear = false, type = 'png', quality, rules } = {}) {
    const page = await this.page(html, width, height)
    try {
      if (rules) {
        const faults = await page.evaluate(audit, { ...rules, must: [] })
        if (faults.length) throw new Error(faults.slice(0, 20).join('\n    '))
      }
      return await page.screenshot({ type, ...(quality ? { quality } : {}), omitBackground: clear, clip: { x: 0, y: 0, width, height } })
    } finally { await page.close() }
  }

  /** Opens a finished maker page as a person would, and saves the real example of each piece it draws. */
  async examples(file) {
    await this.open()
    const page = await this.browser.newPage({ viewport: { width: 1440, height: 1000 } })
    try {
      await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => document.documentElement.dataset.ready === 'yes', null, { timeout: 20_000 })
      const out = []
      for (const p of await page.evaluate(() => maker.pieces)) {
        const said = await page.evaluate((id) => maker.set(id, maker.example(id)), p.id), got = said.length ? { bad: said } : await page.evaluate(() => maker.make())
        if (got.bad) throw new Error(`the maker page does not draw its own example of ${p.id}: ${got.bad.join(' ')}`)
        out.push({ ...p, alt: await page.evaluate(() => maker.alt()), png: Buffer.from(got.png, 'base64') })
      }
      return out
    } finally { await page.close() }
  }

  async close() { await this.browser?.close(); this.browser = null }
}

/** The fonts a finished PDF carries that are none of the brand's: the browser borrows one, without a word, for a character the brand's files lack. */
export function strayFonts(pdf, faces) {
  if (!faces?.length) return []
  const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), own = faces.map((f) => plain(f.family))
  return [...new Set([...pdf.toString('latin1').matchAll(/\/(?:FontName|BaseFont) *\/(?:[A-Z]{6}\+)?([A-Za-z0-9._-]+)/g)].map((m) => m[1]))].filter((n) => !own.some((o) => plain(n).startsWith(o)))
}

/** A printer's page is a whole number of 1/300 inch, so a page is drawn to the next one up. */
export const paper = (n) => Math.ceil(n * 3.125 - 1e-6) / 3.125

/** The browser gives each heading of a table a hidden number for screen readers, counted from wherever it had got to that day. Counted from one instead, in the same order and the same number of bytes, so the same page prints the same file. */
export const steady = (pdf) => { const ids = [...new Set(pdf.match(/\(node\d+\)/g))].sort(); return pdf.replace(/\(node(\d+)\)/g, (id, n) => `(node${String(ids.indexOf(id) + 1).padStart(n.length, '0')})`) }

/** A PDF that names this tool as its maker, and not the browser that drew it. */
export const signed = (pdf) => pdf.replace(/\/(Creator|Producer) \(((?:\\.|[^\\)])*)\)/g, (_, what, was) => `/${what} (${'Brand kit'.slice(0, was.length).padEnd(was.length)})`)

/** Every page of a PDF cut to the size asked for, the same from each side. A PDF finds its parts by counting bytes, so its list of places is counted again. */
export function trimmed(pdf, wide, high) {
  const say = (n) => String(Math.round(n * 1000) / 1000), moved = []
  const out = pdf.replace(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g, (box, w, h, at) => {
    const x = (w - wide) / 2, y = (h - high) / 2
    if (x < 0 || y < 0 || x > 1 || y > 1) throw new Error(`a page came out ${w} by ${h} points and should be ${wide} by ${high}`)
    const cut = `MediaBox [${say(x)} ${say(y)} ${say(x + wide)} ${say(y + high)}]`
    moved.push([at, cut.length - box.length])
    return cut
  })
  const now = (at) => moved.reduce((n, [from, by]) => (from < at ? n + by : n), Number(at)), table = out.lastIndexOf('\nxref\n')
  if (!moved.length || table < 0) throw new Error('a PDF came out in a form this tool cannot trim')
  return out.slice(0, table) + out.slice(table).replace(/^(\d{10}) (\d{5}) n/gm, (_, at, gen) => `${String(now(at)).padStart(10, '0')} ${gen} n`).replace(/startxref\n(\d+)/, (_, at) => `startxref\n${now(at)}`)
}

/** Runs inside the page. Turns every straight quote in the words, but not in a <pre>, where a command must stay as typed, block by block, so a quote that opens in one element closes in the next. */
function turn(source) {
  const curly = new Function(`return ${source}`)(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), blocks = new Map()
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.parentElement.closest('style, script, pre')) continue
    let b = n.parentElement
    while (b.parentElement && getComputedStyle(b).display.startsWith('inline')) b = b.parentElement
    blocks.set(b, [...(blocks.get(b) ?? []), n])
  }
  for (const nodes of blocks.values()) { const all = nodes.map((n) => n.data).join(''); if (!/["']/.test(all)) continue; const done = curly(all.replace(/[`<>]/g, ' ')); let at = 0; for (const n of nodes) { const end = at + n.length; n.data = n.data.replace(/["']/g, (_, i) => done[at + i]); at = end } }
}

/** Runs inside the page. Returns what is wrong with it, in words. */
function audit({ faces = [], least = 13, must = [], safe = null }) {
  // Less clear space than this share of the smaller letters, between two pieces of text, and they touch.
  const TOUCH = 0.12
  const faults = [], seen = new Set()
  const say = (what, el) => { const line = `${what}${el ? `: "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}"` : ''}`; if (!seen.has(line)) { seen.add(line); faults.push(line) } }
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const light = (c) => { const [r, g, b] = c.map((v) => { const n = v / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const pages = [...document.querySelectorAll('.page')]
  if (pages.length && document.documentElement.scrollWidth > innerWidth + 1) say(`something runs ${document.documentElement.scrollWidth - innerWidth}px past the right edge, and printing would shrink every page to fit it`)
  pages.forEach((page, i) => {
    const box = page.getBoundingClientRect()
    const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), lines = [], ink = []
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const el = node.parentElement
      if (!node.data.trim() || el.closest('style, script, svg, [hidden]')) continue
      const css = getComputedStyle(el), size = parseFloat(css.fontSize), where = `page ${i + 1}`
      const range = document.createRange(); range.selectNodeContents(node)
      for (const r of range.getClientRects()) if (r.width && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1)) { say(`${where}, words run off the page`, el); break }
      // A banner's words stand clear of what the network covers. The box round a line is taller than its letters, so it is cut to the size of the type.
      if (safe) for (const r of range.getClientRects()) { const slack = Math.max(0, (r.height - size) / 2), is = [r.left, r.top + slack, r.right, r.bottom - slack].map((v) => Math.round(v)); if (r.width && (is[0] < safe[0] || is[1] < safe[1] || is[2] > safe[2] || is[3] > safe[3])) { say(`${where}, words from ${is[0]} to ${is[2]} across and ${is[1]} to ${is[3]} down leave the safe area, which is ${safe[0]} to ${safe[2]} and ${safe[1]} to ${safe[3]}`, el); break } }
      // The letters of each line, without the space above and below them.
      for (const r of range.getClientRects()) if (r.width > 2 && Number(css.opacity) > 0.3) { const slack = Math.max(0, (r.height - size) / 2) + size * 0.12; lines.push({ el, size, left: r.left, right: r.right, top: r.top + slack, bottom: r.bottom - slack }) }
      // And where the ink of each word is, tails and all, to see whether two pieces of text touch.
      ctx.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`
      if (Number(css.opacity) > 0.3) for (const m of node.data.matchAll(/\S+/g)) { range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const t = ctx.measureText(m[0]); for (const r of range.getClientRects()) if (r.width > 2) { // A slide shown small on a page is drawn at a share of its size, and the canvas knows only the whole one.
          const k = r.height / (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent), base = r.top + t.fontBoundingBoxAscent * k; ink.push({ el, size: size * k, word: m[0], left: r.left, right: r.right, top: base - t.actualBoundingBoxAscent * k, bottom: base + t.actualBoundingBoxDescent * k }) } }
      const face = css.fontFamily.split(',')[0].replace(/["']/g, '').trim()
      const own = faces.filter((f) => f.family === face), heavy = Number(css.fontWeight)
      if (faces.length && !own.length) say(`${where}, set in ${face}, which is not this brand's font`, el)
      else if (own.length && !own.some((f) => heavy >= f.low && heavy <= f.high && f.style === (css.fontStyle === 'italic' ? 'italic' : 'normal'))) say(`${where}, asks for ${face} at ${heavy}${css.fontStyle === 'italic' ? ' italic' : ''}, which the kit has no file for, so the browser would fake it`, el)
      if (size < least) say(`${where}, ${size}px is under ${least}px`, el)
      if (css.textTransform === 'uppercase' && size < 20) say(`${where}, tiny capital label`, el)
      if (/["']/.test(node.data) && !el.closest('pre')) say(`${where}, a straight quote`, el)
      if (/[\u2013\u2014]/.test(node.data)) say(`${where}, a dash that should be a comma, a colon or a full stop`, el)
      let under = null
      for (let a = el; a && !under; a = a.parentElement) { if (a.dataset.on) { under = rgba(a.dataset.on); break } const s = getComputedStyle(a); if (s.backgroundImage !== 'none' || a.dataset.over) break; const c = rgba(s.backgroundColor); if (c[3] > 0.99) under = c }
      if (under) {
        const c = rgba(css.color), top = c.slice(0, 3).map((v, k) => v * c[3] + under[k] * (1 - c[3])), [x, y] = [light(top), light(under)]
        const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05), need = size >= 24 || (size >= 18.6 && Number(css.fontWeight) >= 700) ? 3 : 4.5
        if (ratio < need - 0.005) say(`${where}, text is ${ratio.toFixed(2)}:1 on its ground and needs ${need}:1`, el)
      }
    }
    // Two pieces of text over each other, or a line of a table drawn through words.
    // One headline set as several lines may be as tight as its brand sets it.
    const one = (a, b) => Math.abs(a.size - b.size) < a.size * 0.03 && (a.el.parentElement === b.el.parentElement || a.el.parentElement.parentElement === b.el.parentElement.parentElement)
    const across = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4
    for (const [n, a] of lines.entries()) for (const b of lines.slice(n + 1)) if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && !one(a, b) && across(a, b) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) say(`page ${i + 1}, stands over “${a.el.textContent.trim().slice(0, 40)}”`, b.el)
    // Two pieces of text that touch look like one mistake, even when no letter is covered.
    // The lines of one heading or one sentence are the font's own, however many pieces a designer cut them into.
    const whole = (el) => el.closest('h1,h2,h3,h4,p,li,dt,dd,figcaption')
    for (const [n, a] of ink.entries()) for (const b of ink.slice(n + 1)) if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && !one(a, b) && !(whole(a.el) && whole(a.el) === whole(b.el)) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1) {
      // Words that lie over each other are named above.
      const clear = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom)
      if (clear > -1 && clear < Math.min(a.size, b.size) * TOUCH) say(`page ${i + 1}, “${a.word}” touches “${b.word}”`, b.el)
    }
    for (const el of page.querySelectorAll('*')) { if (el.closest('svg')) continue; const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (r.width < 60) continue; for (const [side, y] of [['Top', r.top], ['Bottom', r.bottom]]) { const w = parseFloat(s[`border${side}Width`]); if (w > 0 && w <= 4 && s[`border${side}Style`] !== 'none') for (const l of lines) if (across(l, r) && y > l.top + 1 && y < l.bottom - 1) say(`page ${i + 1}, a line is drawn through these words`, l.el) } }
    for (const el of page.querySelectorAll('*')) if (!el.closest('svg') && ['hidden', 'clip'].includes(getComputedStyle(el).overflow) && el !== page && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && el.textContent.trim()) say(`page ${i + 1}, words are cut off`, el)
  })
  // One short word left alone under a full line.
  for (const el of document.querySelectorAll('.page :is(h1,h2,h3,h4,p,li,td,figcaption,div,span,b)')) {
    if (el.children.length || !el.textContent.trim() || el.closest('svg')) continue
    const range = document.createRange(); range.selectNodeContents(el)
    const lines = new Map()
    for (const r of range.getClientRects()) { const k = Math.round(r.top), was = lines.get(k); lines.set(k, was ? [Math.min(was[0], r.left), Math.max(was[1], r.right)] : [r.left, r.right]) }
    const wide = [...lines.values()].map(([a, b]) => b - a)
    if (wide.length > 1 && wide.at(-1) < Math.max(...wide) * 0.18) say('one short word is left alone on its last line (try text-wrap: balance)', el)
  }
  for (const img of document.images) if (!img.hasAttribute('alt')) say(`${img.src.split('/').pop()} has no description`)
  for (const f of document.fonts) if (f.status === 'error') say(`the font ${f.family} did not load`)
  const flat = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').toLowerCase()
  const all = flat(document.body.textContent)
  for (const m of must) if (!all.includes(flat(m))) say(`never says "${m}"`)
  return faults
}
