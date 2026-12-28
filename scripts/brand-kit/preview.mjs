#!/usr/bin/env node
/**
 * Opens every component page of a finished system in a browser, at five widths from a computer to a phone, and looks for faults.
 *
 *   node scripts/brand-kit/preview.mjs <folder>/<brand>/system [--set brand-kits/components/<brand>/set.json] [--shots <folder>] [--only Button,Link]
 *
 * With --set it also draws each piece named under "grounds" on every ground the brand puts it on, as a button and as a link, and fails
 * one whose words, edge or keyboard ring cannot be seen there, or that loses the brand's typeface on a page that names none. A preview shows a piece where it looks right; this looks where it might not.
 * A ground is a class or a style, or one of the brand's own pieces. "known" lists a fault the live site has too, with why it is kept. "within" names a piece that every page is wrapped in.
 * BRAND_KIT_MODULES is a node_modules folder that has react 18 and react-dom 18, used only to draw the pages here.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { look as touching } from './used.mjs'

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' }

/** Runs inside the page: what cannot be read, what stands outside the window, and what is too small to press. */
export function look({ pieces }) {
  const light = (c) => { const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const over = (paint, under) => { cv.fillStyle = `rgb(${under})`; cv.fillRect(0, 0, 1, 1); cv.fillStyle = paint; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3) }
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  /** The colour under an element, or under a place in it that may stand outside an older box. Null where a picture or a drawing stands under it and nobody can say. */
  const ground = (el, at) => { const stack = []; for (let x = el; x; x = x.parentElement) { if (at) { const q = x.getBoundingClientRect(), mx = (at.left + at.right) / 2, my = (at.top + at.bottom) / 2; if (x !== document.body && x !== document.documentElement && (mx < q.left || mx > q.right || my < q.top || my > q.bottom)) continue } const s = getComputedStyle(x); if (s.backgroundImage !== 'none') return null; if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { stack.unshift(s.backgroundColor); if (over(s.backgroundColor, [0, 0, 0]).join() === over(s.backgroundColor, [255, 255, 255]).join()) break } } return stack.reduce((u, c) => over(c, u), [255, 255, 255]) }
  const bad = [], walk = document.createTreeWalker(document.body, 4), hidden = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return !el.checkVisibility() || !r.width || !r.height || s.visibility === 'hidden' || Number(s.opacity) === 0 || s.clip === 'rect(0px, 0px, 0px, 0px)' || (r.width < 2 && r.height < 2) }
  const read = (what, el, paint, size, weight, at) => { const g = ground(el, at); if (!g) return; const r = ratio(over(paint, g), g), need = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5; if (r < need) bad.push(`${what} is ${r.toFixed(2)} to 1 on its ground and needs ${need}`) }
  const lines = []
  while (walk.nextNode()) {
    const t = walk.currentNode, el = t.parentElement
    if (!t.data.trim() || ['SCRIPT', 'STYLE'].includes(el.tagName) || el.closest('svg') || hidden(el)) continue
    const s = getComputedStyle(el), box = document.createRange(); box.selectNodeContents(t); const r = box.getBoundingClientRect(), words = `“${t.data.trim().slice(0, 30)}”`
    if (!el.closest(':disabled,[aria-disabled=true]')) read(words, el, s.color, parseFloat(s.fontSize), Number(s.fontWeight), r)
    const swipes = [...(function* () { for (let x = el; x; x = x.parentElement) yield x })()].some((x) => /auto|scroll/.test(getComputedStyle(x).overflowX)); let clip = false, cut; for (let x = el; x; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === 'visible') continue; clip = true; const q = x.getBoundingClientRect(); if (/auto|scroll/.test(o)) break; if (r.right > Math.min(q.right, swipes ? Infinity : innerWidth) + 2 || r.left < q.left - 2) { cut = true; break } }
    if (cut) bad.push(`${words} is cut off at the side`)
    if (!clip && (r.right > innerWidth + 1 || r.left < -1)) bad.push(`${words} stands outside the window`)
    if (!clip) for (const q of box.getClientRects()) { const size = parseFloat(s.fontSize), cut = Math.max(0, (q.height - size) / 2) + size * 0.14; if (q.width > 2) lines.push({ el, words, left: q.left, right: q.right, top: q.top + cut, bottom: q.bottom - cut }) }
  }
  for (const [i, a] of lines.entries()) for (const b of lines.slice(i + 1)) if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) bad.push(`${a.words} and ${b.words} stand over each other`)
  for (const el of document.querySelectorAll('input,textarea')) if (!hidden(el)) { const s = getComputedStyle(el); read(`what is typed in ${el.name || 'a field'}`, el, s.color, parseFloat(s.fontSize), Number(s.fontWeight)); if (el.placeholder) read('a field’s example', el, getComputedStyle(el, '::placeholder').color, parseFloat(s.fontSize), 400) }
  // The ground page sets no typeface of its own, as a page somebody starts from nothing would not. A piece has to bring the brand's.
  const own = new Set([...document.fonts].map((f) => f.family.replace(/["']/g, '')))
  if (pieces && own.size) for (const el of document.querySelectorAll('[data-piece] *')) if (!hidden(el) && !el.closest('svg') && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { const f = getComputedStyle(el).fontFamily.replace(/["']/g, '').split(/\s*,\s*/); if (!f.some((x) => own.has(x))) bad.push(`${el.closest('[data-piece]').dataset.piece}: is set in ${f[0]} on a page that names no typeface`) }
  if (pieces) for (const el of document.querySelectorAll('[data-piece] :is(a,button,input,textarea)')) {
    if (hidden(el) || el.disabled) continue
    const g = ground(el.parentElement), s = getComputedStyle(el), sides = ['Top', 'Right', 'Bottom', 'Left'].filter((x) => parseFloat(s[`border${x}Width`]) > 0 && s[`border${x}Style`] !== 'none'), where = `${el.closest('[data-piece]').dataset.piece}`
    if (!g) continue
    // A box to type in has to be seen by its fill or its edge, at 3 to 1. A button is known by its words, so a hairline will do, but one
    // that is the colour of the ground has gone. Words with a line under them are a link and need neither.
    const fill = over(s.backgroundColor, g), least = /INPUT|TEXTAREA/.test(el.tagName) ? 3 : 1.2, seen = Math.max(ratio(fill, g), ...sides.map((x) => ratio(over(s[`border${x}Color`], g), g)))
    if ((sides.length || s.backgroundColor !== 'rgba(0, 0, 0, 0)') && !/underline/.test(s.textDecorationLine) && seen < least) bad.push(`${where}: its edge is ${seen.toFixed(2)} to 1 on the ground and needs ${least}`)
    const was = s.borderTopColor; el.focus({ focusVisible: true })
    const f = getComputedStyle(el), wrap = [...document.querySelectorAll(':focus-within')].filter((x) => el.closest('[data-piece]').contains(x) && x !== el.closest('[data-piece]')).map((x) => getComputedStyle(x)).find((x) => x.outlineStyle !== 'none' && parseFloat(x.outlineWidth) > 0)
    // A ring drawn inside a filled box stands on that box, not on the page.
    const ring = f.outlineStyle !== 'none' && parseFloat(f.outlineWidth) > 0 ? f : wrap
    // Some fields answer the keyboard with their own edge, which has to change and be seen.
    if (!ring && f.borderTopColor !== was && parseFloat(f.borderTopWidth) > 0) { const r = ratio(over(f.borderTopColor, g), g); if (r < 3) bad.push(`${where}: its edge is ${r.toFixed(2)} to 1 when the keyboard reaches it and needs 3`) } else if (!ring) bad.push(`${where}: shows no ring when the keyboard reaches it`); else { const on = ring === f && parseFloat(f.outlineOffset) <= -parseFloat(f.outlineWidth) ? ground(el) ?? g : g, r = ratio(over(ring.outlineColor, on), on); if (r < 3) bad.push(`${where}: its keyboard ring is ${r.toFixed(2)} to 1 on the ground and needs 3`) }
    el.blur()
  }
  return { height: Math.ceil(document.body.getBoundingClientRect().bottom + scrollY), wide: document.documentElement.scrollWidth, bad: [...new Set(bad)] }
}

export async function previews(system, { set, shots, only, widths = [1440, 1024, 960, 768, 390], log = () => {} } = {}) {
  const { chromium } = createRequire(join(resolve(process.env.BRAND_KIT_PLAYWRIGHT ?? 'node_modules'), 'x.js'))('playwright')
  const need = createRequire(join(resolve(process.env.BRAND_KIT_MODULES ?? 'node_modules'), 'x.js')), umd = (n, f) => join(need.resolve(`${n}/package.json`), '..', 'umd', f)
  const project = join(system, 'project'), uploads = JSON.parse(readFileSync(join(system, 'uploads.json'), 'utf8')), pictures = new Map(uploads.map((u) => [u.blob, join(system, u.file)])), { namespace } = JSON.parse(readFileSync(join(system, 'components.json'), 'utf8'))
  const grounds = set && JSON.parse(readFileSync(set, 'utf8')).grounds
  const head = '<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css"><script src="/umd/react.js"></script><script src="/umd/react-dom.js"></script><script src="/components/bundle.js"></script>'
  const board = () => `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8">${head}</head><body style="margin:0"><div id="root"></div><script>
const h=React.createElement,K=window[${JSON.stringify(namespace)}],G=${JSON.stringify(grounds.on)},P=${JSON.stringify(grounds.pieces)},W=${JSON.stringify({ within: grounds.within, class: grounds.class })};
for(const x of [...P,...Object.values(G)])if(x.piece&&!K[x.piece])throw new Error('the bundle has no '+x.piece);
const css=(s)=>Object.fromEntries(s.split(';').filter(Boolean).map((x)=>x.split(':').map((y)=>y.trim())));
ReactDOM.flushSync(()=>ReactDOM.createRoot(document.getElementById('root')).render(h(K[W.within]||'div',W.class?{className:W.class}:null,Object.entries(G).map(([g,{class:c,style='',piece,props}])=>h(K[piece]||'section',{...props,key:g,className:c,style:{...css(style),padding:24}},h('p',null,g),P.filter((p)=>!p.on||p.on.includes(g)).map((p,i)=>h('div',{key:i,'data-piece':p.piece+' '+(p.says||'')+' on '+g,style:{margin:'16px 0'}},h(K[p.piece],p.props,p.words))))))))</script></body></html>`
  const server = createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0])
    if (u === '/grounds.html') { s.writeHead(200, { 'content-type': 'text/html' }); return void s.end(board()) }
    const f = u.startsWith('/_blob/') ? pictures.get(u.slice(7)) : u === '/umd/react.js' ? umd('react', 'react.production.min.js') : u === '/umd/react-dom.js' ? umd('react-dom', 'react-dom.production.min.js') : join(project, u)
    if (!f || !existsSync(f)) { s.writeHead(404); return void s.end() }
    let b = readFileSync(f)
    if (u.endsWith('preview.html')) { const t = b.toString('utf8'); b = /<\/title>/.test(t) ? t.replace('</title>', () => `</title>${head}`) : t.replace(/<meta charset="utf-8">|<head>|<!doctype html>/i, (m) => m + head); if (!b.includes(head)) faults.push(`${u} has nowhere to load the brand’s colours`) }
    s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'text/plain' }); s.end(b)
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }), faults = [], heights = {}
  const visit = async (name, path, width, height, pieces) => {
    const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage(), wrong = []
    page.on('pageerror', (e) => wrong.push(String(e))); page.on('response', (r) => { if (r.status() > 399 && !/favicon\.ico$/.test(r.url())) wrong.push(`${r.status()} ${new URL(r.url()).pathname}`) })
    await page.goto(`http://127.0.0.1:${server.address().port}${path}`, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(120)
    if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}-${width}.png`), fullPage: name !== 'Cover' }) }
    const { height: tall, wide, bad } = await page.evaluate(look, { pieces })
    if (name !== 'grounds') { await page.evaluate(() => { document.body.dataset.case = 'x' }); for (const b of await page.evaluate(touching)) if (/^x: the heading .*touches/.test(b)) bad.push(b.slice(3)) }
    // Words folded away are skipped above, so each fold is opened by itself, the way a reader does, and looked at again.
    for (let i = 0, n = await page.locator('details').count(); i < n; i++) {
      await page.evaluate((k) => [...document.querySelectorAll('details')].forEach((d, j) => { d.open = j === k }), i)
      for (const b of (await page.evaluate(look, { pieces: false })).bad) if (!bad.includes(b)) bad.push(b)
      if (shots && i === n - 1) await page.screenshot({ path: join(shots, `${name}-${width}-open.png`), fullPage: true })
    }
    if (name !== 'Cover' && wide > width + 1) bad.push(`is ${wide} wide in a window ${width} wide`)
    for (const b of [...bad, ...wrong]) faults.push(`${name} at ${width}: ${b}`)
    await page.context().close()
    return tall
  }
  try {
    const names = readdirSync(join(project, 'components')).filter((d) => existsSync(join(project, 'components', d, 'preview.html')) && (!only || only.includes(d)))
    for (const n of names) {
      const card = /@dsCard[^>]*?\bheight="?(\d+)/.exec(readFileSync(join(project, 'components', n, 'preview.html'), 'utf8'))?.[1], own = Number(/@dsCard[^>]*?\bwidth="?(\d+)/.exec(readFileSync(join(project, 'components', n, 'preview.html'), 'utf8'))?.[1] ?? widths[0])
      if (n === 'Cover') { await visit(n, `/components/${n}/preview.html`, 960, 288); continue }
      heights[n] = { card: Number(card) || null, is: await visit(n, `/components/${n}/preview.html`, own, 600) }
      for (const w of widths.slice(1)) await visit(n, `/components/${n}/preview.html`, w, 700)
    }
    if (grounds && !only) await visit('grounds', '/grounds.html', widths[0], 900, true)
    // A first margin moves the whole page down, so the height is where the page ends and not how tall its box is. A card that opens shorter than that hides its own foot.
    for (const [n, h] of Object.entries(heights)) if (h.card && h.is - h.card > 2) faults.push(`${n}: its card opens ${h.card} tall and needs ${h.is}`)
    const off = Object.entries(heights).filter(([, h]) => h.card && Math.abs(h.card - h.is) > 2).map(([n, h]) => `${n} ${h.card} for ${h.is}`)
    if (off.length) log(`cards whose first height differs at ${widths[0]}: ${off.join(', ')}`)
    for (const { says, why } of grounds?.known ?? []) { const i = faults.length; for (let k = i - 1; k >= 0; k--) if (faults[k].includes(says)) faults.splice(k, 1); log(i === faults.length ? `no longer a fault, so take it out of set.json: ${says}` : `known: ${says}. ${why}`) }
    log(`${names.length} pages${grounds && !only ? `, and ${grounds.pieces.length} pieces on ${Object.keys(grounds.on).length} grounds` : ', and no grounds to try'}: ${faults.length} faults`)
  } finally { await browser.close(); server.close() }
  return { faults, heights }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1] }
  const set = flag('set'), shots = flag('shots'), only = flag('only')?.split(',')
  if (args.length !== 1) { console.error('usage: preview.mjs <system folder> [--set <set.json>] [--shots <folder>] [--only <names>]'); process.exitCode = 2 } else {
    const { faults } = await previews(args[0], { set, shots, only, log: console.log })
    for (const f of faults) console.log(`  ${f}`)
    if (faults.length) process.exitCode = 1
  }
}
