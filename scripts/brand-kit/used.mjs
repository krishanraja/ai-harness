#!/usr/bin/env node
/**
 * Uses a finished kit the way somebody will, and looks for what breaks.
 *
 *   node scripts/brand-kit/used.mjs <folder that build.mjs wrote to>/<brand> [--spec brand-kits/used/<brand>.mjs] [--shots <folder>] [--only slides|web]
 *
 * A template looks right with its own words. This types other words into it: every place filled to the length its own note calls safe, every place
 * with one short word, and the cases in the brand's list: the longest name, 0 and 100%, another day or match, changing only what the note says to
 * change. It also adds a new shape and a new text box to every slide. LibreOffice draws each one, with the kit's own fonts, and every line of
 * words is found again on the page. It fails on words over words, words over a piece they did not touch before, words off the slide or its margins,
 * a colour left behind, a place with no stated length, and a colour or a font that is not the brand's.
 *
 * Then it builds the web pieces, with other words, into a plain page outside Claude, with nothing but the files in the system's own folder, at six
 * sizes of window. BRAND_KIT_PLAYWRIGHT and BRAND_KIT_MODULES are the same as for preview.mjs. The slides need soffice and pdftohtml.
 */
import { look as readable } from './preview.mjs'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { contrast, parseColour } from './lib/colour.mjs'
import { SAMPLES, WIDE, called, cut, heard, turns } from './lib/room.mjs'
import { added, alone, change, draw, groundOf, inkOf, linesOf, pieces, pointOf, readSlides, tagOf, tagged } from './lib/slides.mjs'

const KIT = '1 Brand kit (permanent)'
export const WINDOWS = [[390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]
const flat = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), ratio = (a, b) => contrast(parseColour(`#${a}`), parseColour(`#${b}`))

/** Is a point inside a piece, by its true outline? */
const inside = (p, x, y) => {
  if (x < p.x || x > p.x + p.w || y < p.y || y > p.y + p.h) return false
  if (p.round) return ((x - p.x - p.w / 2) / (p.w / 2)) ** 2 + ((y - p.y - p.h / 2) / (p.h / 2)) ** 2 <= 1
  if (!p.outline) return true
  let on = false
  for (let i = 0, j = p.outline.length - 1; i < p.outline.length; j = i++) { const [a, b] = p.outline[i], [c, d] = p.outline[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on }
  return on
}
/** How much of a line stands on a piece: none, some or all. */
const stands = (l, p) => { const q = l; let n = 0; for (let i = 0; i <= 12; i++) for (const y of [q.top, (q.top + q.bottom) / 2, q.bottom]) if (inside(p, q.left + 1.5 + ((q.right - q.left - 3) * i) / 12, y)) n++; return n === 0 ? 'none' : n >= 39 ? 'all' : 'some' }
const say = (t) => `“${t.trim().slice(0, 28)}”`
/** What a piece is called when it is stood on. The parts of one drawing count as one. */
const key = (p, j) => p.group ?? j

/** What a slide looks like once it is drawn: for every box, its lines, and which pieces they stand on. */
function seen(boxes, pdf, width) {
  const ink = inkOf(pdf), lines = linesOf(pdf, width).map((l) => { const box = tagOf(l.colour), q = box < 0 ? null : ink(box, l.top, l.bottom); const tall = l.bottom - l.top, lost = !q ? null : l.right - q.right > tall * 0.6 ? (l.right + q.right) / 2 : q.left - l.left > tall * 0.6 ? (l.left + q.left) / 2 : null; return { ...l, ...q, box, hidden: !q, lost } })
  return boxes.map((b, i) => { const mine = lines.filter((l) => l.box === i), on = new Map(); if (b.text !== undefined) for (const [j, p] of boxes.entries()) if (p.text === undefined && !p.guide && j !== i) for (const l of mine.filter((x) => !x.hidden)) { const s = stands(l, p); if (s !== 'none') on.set(key(p, j), on.get(key(p, j)) === 'some' ? 'some' : s) } return { mine, on } })
}
/** Faults of one filled slide, beside the same slide as it comes. "over" in the brand's list names what words may stand on, such as a printed chart. */
export function faultsOf({ boxes, now, was, width, height, brand, safe, ground, over = [], marks = [] }) {
  // Beside a picture that fills the left of the slide, the margin is the gap between that picture and the words, and the right has the same.
  const beside = Math.max(0, ...boxes.filter((b) => b.kind === 'pic' && b.x <= 4 && b.x + b.w < width / 2 && b.h >= height * 0.95).map((b) => b.x + b.w))
  const bad = [], all = was.flatMap((w) => w.mine), left = Math.min(...all.map((l) => l.left), ...boxes.filter((b) => b.kind === 'pic' && b.x > 4 && b.x < width / 2).map((b) => b.x)), right = safe ? width : Math.max(...all.map((l) => l.right), width - (left > beside ? left - beside : left))
  const lines = now.flatMap((n, i) => n.mine.filter((l) => !l.hidden).map((l) => ({ ...l, i })))
  for (const [i, b] of boxes.entries()) {
    if (b.text === undefined || b.x >= width || b.x + b.w <= 0 || b.y >= height) continue
    const { mine, on } = now[i], before = was[i]?.on ?? new Map(), loud = mine.map((l) => l.text).join(' ')
    if (b.text.trim() && !mine.length) { bad.push(`${say(b.text)} is not on the drawn page`); continue }
    for (const l of mine) {
      if (l.hidden) { bad.push(`${say(l.text)} is hidden behind another piece`); continue }
      // The page still holds the letters that a later picture is drawn over, but none of their colour can be seen there.
      if (l.lost !== null && boxes.some((p, j) => j > i && p.text === undefined && !p.guide && inside(p, l.lost, (l.top + l.bottom) / 2))) bad.push(`the end of ${say(l.text)} is hidden behind another piece`)
      if (!brand.some((f) => flat(l.family).startsWith(f))) bad.push(`${say(l.text)} is set in ${l.family}, which is not the brand's`)
      const q = l
      if (q.left < 0 || q.right > width || q.top < 0 || q.bottom > height) bad.push(`${say(l.text)} runs off the slide`)
      else if (q.left < left - 3 - (l.bottom - l.top) * 0.03) bad.push(`${say(l.text)} starts ${Math.round(left - q.left)} pixels outside the left margin`)
      else if (q.right > right + 3) bad.push(`${say(l.text)} ends ${Math.round(q.right - right)} pixels outside the right margin`)
      if (safe && !b.name.startsWith('Guide') && !marks.some((m) => m.test(b.text)) && (q.left < safe[0] - 1 || q.top < safe[1] - 1 || q.right > safe[2] + 1 || q.bottom > safe[3] + 1)) bad.push(`${say(l.text)} leaves the part of the banner that no network covers`)
    }
    for (const [k, how] of on) { const p = boxes.find((x, j) => key(x, j) === k); if (!before.has(k)) { if (!over.includes(k) && !over.includes(p.name)) bad.push(`${say(loud)} runs over ${p.group ? `“${p.group}”` : p.kind === 'pic' ? `a picture, “${p.name}”` : `a shape, “${p.name}”`}`) } else if (before.get(k) === 'all' && how === 'some' && !p.group) bad.push(`${say(loud)} spills over the edge of “${p.name}”`) }
    // A text box with a fill of its own keeps it when the shape under it changes colour.
    if (b.fill) { const under = boxes.slice(0, i).findLast((p) => p.fill && p.text === undefined && inside(p, b.x + b.w / 2, b.y + b.h / 2))?.fill ?? (boxes.slice(0, i).some((p) => p.kind === 'pic' && inside(p, b.x + b.w / 2, b.y + b.h / 2)) ? b.fill : ground); if (under !== b.fill && boxes.some((p, j) => j < i && p.text === undefined && inside(p, b.x + b.w / 2, b.y + b.h / 2))) bad.push(`behind ${say(b.text)} is a patch of #${b.fill} on #${under}`) }
  }
  for (const [n, a] of lines.entries()) for (const b of lines.slice(n + 1)) if (a.i !== b.i) {
    const [p, q] = [a, b], over = Math.min(p.right, q.right) - Math.max(p.left, q.left), deep = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
    if (over > 3 && deep > 1) bad.push(`${say(a.text)} and ${say(b.text)} stand over each other`)
    else if (deep > 4 && over > -5 && over <= 3) bad.push(`${say(a.text)} and ${say(b.text)} touch`)
  }
  return [...new Set(bad)]
}

export async function slides(home, { spec = {}, shots, log = () => {} }) {
  const kit = join(home, KIT), work = mkdtempSync(join(tmpdir(), 'brand-kit-used-')), faults = [], cases = []
  const tokens = JSON.parse(readFileSync(join(kit, 'colours/tokens.json'), 'utf8')), manifest = JSON.parse(readFileSync(join(kit, 'manifest.json'), 'utf8'))
  const brand = [...new Set(execFileSync('fc-scan', ['--format', '%{family[0]}\n', join(kit, 'fonts')]).toString('utf8').split('\n').filter(Boolean).map(flat))], { safeBox } = await import('./build.mjs')
  const own = new Set(tokens.color.tokens.flatMap((t) => (typeof t.value === 'string' ? [t.value] : Object.values(t.value))).map((v) => { const c = parseColour(v); return c && [0, 1, 2].map((i) => Math.round(c.rgb[i] * (c.rgb.some((n) => n > 1) ? 1 : 255)).toString(16).padStart(2, '0')).join('') }))
  try {
    for (const f of readdirSync(join(kit, 'Templates')).filter((n) => n.endsWith('.pptx')).sort()) {
      const name = f.slice(manifest.brand.length + 1, -5), { files, width, height, slides: all } = readSlides(join(kit, 'Templates', f)), safe = /banner|header/.test(name) ? safeBox({ name, width, height }) : null
      for (const { n, xml, note } of all) {
        const boxes = pieces(xml), about = `${name}, slide ${n}`, base = { about, name, n, files, xml, width, height, safe, ground: groundOf(xml), note }
        const put = (says, steps, extra = {}) => cases.push({ ...base, says, steps, boxes, ...extra })
        put('as it comes', new Map())
        // Every place filled to the length its note gives, in two sets of words, and then with one short word.
        const places = boxes.map((b, i) => [b, i]).filter(([b]) => b.text !== undefined && !b.group && /[a-z]{2}/i.test(b.text)), told = heard(note)
        if (!told) {
          // With no length to go by, a person types a sentence about as long as the one that was there.
          if (places.some(([b]) => !/^[\w.@/-]+\.(com|co|ai|io|fm)(\/|$)/.test(b.text))) { faults.push(`${about}: its note gives no length for the words`); put('other words, a tenth longer', new Map(places.map(([b, i]) => [i, { text: b.text.split('\n').map((l) => cut(SAMPLES[0], Math.max(2, Math.round(l.length * 1.1)))).join('\n') }]))) }
        } else {
          const list = [], left = [...places]
          // The place a length names, and then the ones like it: the same size, in the same column, or else in the same row.
          for (const t of told) {
            const at = left.findIndex(([b]) => called(b.text) === t.name)
            if (at < 0) { faults.push(`${about}: its note gives a length for “${t.name}”, which is not on the slide`); continue }
            const [first] = left.splice(at, 1), more = left.filter(([b]) => b.size === first[0].size && b.font === first[0].font && !told.some((o) => o !== t && o.name === called(b.text)) && (b.x === first[0].x || b.y === first[0].y)).sort((a, b) => (b[0].x === first[0].x) - (a[0].x === first[0].x)).slice(0, t.count - 1)
            if (more.length < t.count - 1) faults.push(`${about}: its note gives a length for “${t.name}” and ${t.count - 1} more, and there are ${more.length} more`)
            for (const m of more) left.splice(left.indexOf(m), 1)
            for (const m of [first, ...more]) list.push([...m, t])
          }
          // Ordinary words, and then words with many wide letters and capitals, at every size the note offers. Only the size of the letters changes, as it does for a person.
          const fill = (t, sample) => (t.flows ? cut(sample, t.letters) : Array.from({ length: t.rows }, (_, n) => cut(turns(sample)[n % 3], t.letters)).join('\n'))
          for (const [j, sample] of [SAMPLES[0], SAMPLES[3], ...WIDE].entries()) put(`filled to its safe lengths, ${['words 1', 'words 2', 'wide words', 'wide capitals'][j]}`, new Map(list.map(([, i, t]) => [i, { text: fill(t, sample) }])), { rows: new Map(list.filter(([, , t]) => !t.flows).map(([, i, t]) => [i, t.rows])) })
          for (let n = 0; list.some(([, , t]) => t.smaller?.[n]); n++) for (const [what, sample] of [['wide words', WIDE[0]], ['wide capitals', WIDE[1]]]) { const some = list.filter(([, , t]) => t.smaller?.[n]); put(`at the smaller size ${n + 1}, ${what}`, new Map(some.map(([, i, t]) => [i, { text: fill(t.smaller[n], sample), size: t.smaller[n].points }])), { rows: new Map(some.filter(([, , t]) => !t.smaller[n].flows).map(([, i, t]) => [i, t.smaller[n].rows])) }) }
          put('one short word in each place', new Map(list.map(([, i]) => [i, { text: 'Go' }])))
        }
        if (all.findIndex((s) => groundOf(s.xml) === groundOf(xml)) + 1 === n) put('a new shape and a new text box', new Map(), { fresh: true })
        for (const c of (spec.slides ?? []).filter((x) => x.template === name && (x.slide ?? 1) === n)) {
          const steps = new Map(), silent = []
          for (const d of c.do) {
            const hit = boxes.map((b, i) => [b, i]).filter(([b]) => (typeof d.box === 'function' ? d.box(b, boxes) : d.group ? b.group === d.group : d.box instanceof RegExp ? d.box.test(b.text ?? '') : b.name === d.box || b.text === d.box || called(b.text ?? '') === d.box))
            if (!hit.length) { if (!d.maybe) faults.push(`${about}, ${c.says}: there is no “${d.group ?? d.box}”`); continue }
            // Only what the note says to change is changed. What it forgets stays as it was, as it would for a person.
            if (d.told && !d.told.test(note)) { silent.push(d.what ?? d.group ?? d.box); continue }
            hit.forEach(([b, i], k) => steps.set(i, { ...steps.get(i), ...(d.to ? d.to(b, k, hit.length) : d) }))
          }
          if (silent.length) faults.push(`${about}, ${c.says}: the note never says to change ${[...new Set(silent)].join(', ')}`)
          put(c.says, steps, { gone: c.gone, left: c.left })
        }
      }
    }
    mkdirSync(join(work, 'in'), { recursive: true })
    const list = cases.map((c, i) => {
      c.now = c.boxes.map((b, j) => (c.steps.get(j)?.drop ? null : c.steps.has(j) ? change(b.raw, c.steps.get(j)) : b.raw))
      const write = (as, tag) => { let xml = c.xml; c.boxes.forEach((b, j) => { xml = xml.replace(b.raw, () => (c.now[j] === null ? '' : tag ? tagged(c.now[j], j) : c.now[j])) }); if (c.fresh) xml = xml.replace('</p:spTree>', `${added(c.width * 0.3, c.height * 0.2, c.width * 0.3, c.height * 0.2)}</p:spTree>`); const at = join(work, 'in', `${as}.pptx`); writeFileSync(at, alone(c.files, c.n, xml)); return at }
      if (shots) c.look = write(`look-${String(i).padStart(3, '0')}`, false)
      return write(`case-${String(i).padStart(3, '0')}`, true)
    })
    const pdfs = draw([...list, ...cases.map((c) => c.look).filter(Boolean)], join(kit, 'fonts'), work)
    for (const [i, c] of cases.entries()) {
      const pdf = pdfs[i], bad = []
      const boxes = c.boxes.map((b, j) => { const raw = c.now[j]; return raw === null ? { ...b, text: undefined, x: -1e4, y: -1e4 } : raw === b.raw ? b : { ...b, ...pieces(raw)[0], group: b.group } })
      const as = seen(boxes, pdf, c.width)
      if (c.says === 'as it comes') c.files.first = { ...c.files.first, [c.n]: as }
      if (c.fresh) {
        const lost = linesOf(pdf, c.width).find((l) => l.text.includes('New words')), at = pointOf(pdf, c.width * 0.45, c.height * 0.3, c.width), near = [...own].some((o) => o && [0, 2, 4].every((k) => Math.abs(parseInt(o.slice(k, k + 2), 16) - parseInt(at.slice(k, k + 2), 16)) <= 3))
        if (!lost) bad.push('a new text box is not on the drawn page')
        else { if (!brand.some((f) => flat(lost.family).startsWith(f))) bad.push(`a new text box is set in ${lost.family}`); const r = ratio(lost.colour.slice(1), c.ground); if (r < 4.5) bad.push(`the words in a new text box are ${r.toFixed(1)} to 1 on this slide`) }
        const theme = c.files.get('ppt/theme/theme1.xml').toString('utf8'), scheme = Object.fromEntries([...theme.matchAll(/<a:(dk1|lt1|dk2|lt2|accent\d|hlink|folHlink)><a:srgbClr val="([0-9A-F]{6})"/g)].map((m) => [m[1], m[2].toLowerCase()]))
        if (!near) bad.push(`a new shape is #${at}, which is not a colour of the brand`)
        else if (ratio(at, c.ground) < 1.25) bad.push(`a new shape is #${at}, which cannot be seen on this slide`)
        const first = (spec.first ?? []).map((n) => n.toLowerCase()), offered = [1, 2, 3, 4, 5, 6].map((k) => scheme[`accent${k}`])
        for (const n of first) if (!offered.includes(n)) bad.push(`the first six colours PowerPoint offers leave out #${n}`)
        for (const [k, v] of Object.entries(spec.not ?? {})) if (scheme[k] === v.toLowerCase() || (k === 'any' && offered.includes(v.toLowerCase()))) bad.push(`${k === 'folHlink' ? 'a link that has been visited turns' : 'PowerPoint offers'} #${v}, which has another job`)
      } else {
        bad.push(...faultsOf({ boxes, now: as, was: c.files.first[c.n], width: c.width, height: c.height, brand, safe: c.safe, ground: c.ground, over: spec.over, marks: spec.marks }))
        // A line that breaks where nobody broke it is a promise the note did not keep, even when nothing is overrun.
        for (const [j, rows] of c.rows ?? []) { const feet = as[j].mine.map((l) => l.bottom).sort((a, b) => a - b), drawn = feet.filter((f, n) => !n || f - feet[n - 1] > boxes[j].size * 0.4).length; if (drawn > rows) bad.push(`${say(boxes[j].text)} was promised ${rows} line${rows > 1 ? 's' : ''} and took more`) }
        const words = as.flatMap((a) => a.mine.map((l) => l.text)).join('\n')
        for (const g of c.gone ?? []) { const m = g.exec(words); if (m) bad.push(`still says “${m[0]}”`) }
        for (const old of c.left ?? []) for (const [j, raw] of c.now.entries()) if (raw?.includes(`val="${old}"`)) bad.push(`#${old} is left behind on ${c.boxes[j].name ? `“${c.boxes[j].name}”` : 'a piece'}`)
      }
      for (const b of bad) faults.push(`${c.about}, ${c.says}: ${b}`)
      if (shots) { mkdirSync(shots, { recursive: true }); execFileSync('pdftoppm', ['-r', '72', '-png', '-singlefile', join(work, 'pdf', `look-${String(i).padStart(3, '0')}.pdf`), join(shots, `${c.name}-${c.n}-${flat(c.says).slice(0, 40)}`)]) }
    }
    log(`${cases.length} filled slides: ${faults.length} faults`)
    return faults
  } finally { rmSync(work, { recursive: true, force: true }) }
}

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' }
/** Runs inside the page: words over words, words outside the window or cut off, words against the edge, a lost picture, a borrowed font, and a heading that touches what stands over or under it. */
export function look() {
  const pen = document.createElement('canvas').getContext('2d'), bad = [], own = new Set([...document.fonts].map((f) => f.family.replace(/["']/g, '')))
  const hidden = (el) => { if (!el.checkVisibility()) return true; for (let x = el; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05 || s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') return true } return false }
  for (const box of document.querySelectorAll('[data-case]')) {
    const say = (what) => bad.push(`${box.dataset.case}: ${what}`), lines = [], walk = document.createTreeWalker(box, 4)
    while (walk.nextNode()) {
      const t = walk.currentNode, el = t.parentElement
      if (!t.data.trim() || el.closest('style,script') || hidden(el)) continue
      const s = getComputedStyle(el), size = parseFloat(s.fontSize), range = document.createRange(); range.selectNodeContents(t)
      const f = s.fontFamily.replace(/["']/g, '').split(/\s*,\s*/)
      if (own.size && !own.has(f[0]) && !el.closest('svg')) say(`“${t.data.trim().slice(0, 28)}” is set in ${f[0]}`)
      // Where the ink of each word is, tails and all. A box of words says little when its lines are set close.
      pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      for (const m of t.data.matchAll(/\S+/g)) {
        range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length)
        const ink = pen.measureText(m[0]), up = el.closest('svg') ? null : ink.fontBoundingBoxAscent
        for (const r of range.getClientRects()) { if (r.width < 2 || r.height < 2) continue; const cut = Math.max(0, (r.height - size) / 2) + size * 0.14; lines.push({ el, size, text: t.data.trim().replace(/\s+/g, ' ').slice(0, 28), left: r.left, right: r.right, top: up ? r.top + up - ink.actualBoundingBoxAscent : r.top + cut, bottom: up ? r.top + up + ink.actualBoundingBoxDescent : r.bottom - cut }) }
      }
    }
    const rolls = (el) => { for (let x = el; x && x !== box; x = x.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(x).overflowX)) return true; return false }
    for (const l of lines) {
      if (rolls(l.el)) continue
      if (l.right > innerWidth + 1 || l.left < -1) say(`“${l.text}” stands ${Math.round(Math.max(l.right - innerWidth, -l.left))} pixels outside the window`)
      else if (l.left < 6 || l.right > innerWidth - 2) say(`“${l.text}” stands against the edge of the window`)
      for (let x = l.el; x && x !== box; x = x.parentElement) { const s = getComputedStyle(x); if (!['hidden', 'clip'].includes(s.overflowX) || s.display === 'inline') continue; const q = x.getBoundingClientRect(); if (q.width > 2 && (l.right > q.right + 2 || l.left < q.left - 2 || l.bottom > q.bottom + 2)) { say(`“${l.text}” is cut off`); break } }
    }
    const together = (a, b) => a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)
    for (const [i, a] of lines.entries()) for (const b of lines.slice(i + 1)) if (!together(a, b)) { const over = Math.min(a.right, b.right) - Math.max(a.left, b.left), deep = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (over > 3 && deep > 1) say(`“${a.text}” and “${b.text}” stand over each other`) }
    // Words over a drawing or a coloured box they are not inside, such as the bars beside a figure.
    for (const x of box.querySelectorAll('*')) {
      if (x.closest('svg') !== x && (x.namespaceURI !== 'http://www.w3.org/1999/xhtml' || getComputedStyle(x).backgroundColor === 'rgba(0, 0, 0, 0)') || hidden(x) || !x.closest('svg') && x.querySelector('*')) continue
      const q = x.getBoundingClientRect(), s = getComputedStyle(x)
      if (s.position === 'absolute' || s.position === 'fixed' || x.closest('[data-behind]') || !q.width) continue
      const l = lines.find((l) => !x.contains(l.el) && !l.el.contains(x) && getComputedStyle(l.el).position === 'static' && Math.min(l.right, q.right) - Math.max(l.left, q.left) > 3 && Math.min(l.bottom, q.bottom) - Math.max(l.top, q.top) > 3)
      if (l) say(`“${l.text}” runs over a drawing beside it`)
    }
    for (const i of box.querySelectorAll('img')) if (!hidden(i) && !i.naturalWidth) say(`a picture did not load: ${i.getAttribute('src').slice(0, 40)}`)
    // Below a heading, the first thing that can be seen: words, a line or the edge of a coloured box.
    for (const h of box.querySelectorAll('h1,h2')) { const mine = lines.filter((l) => h.contains(l.el)); if (!mine.length) continue; const foot = Math.max(...mine.map((l) => l.bottom)), left = Math.min(...mine.map((l) => l.left)), right = Math.max(...mine.map((l) => l.right))
      const edges = [...box.querySelectorAll('*')].filter((x) => !h.contains(x) && !x.contains(h) && !hidden(x)).flatMap((x) => { const s = getComputedStyle(x), q = x.getBoundingClientRect(); return (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && s.borderTopColor !== 'rgba(0, 0, 0, 0)') || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !x.contains(h)) ? [{ top: q.top, left: q.left, right: q.right, what: 'a line' }] : [] })
      for (const o of [...lines.filter((l) => !h.contains(l.el)).map((l) => ({ ...l, what: `“${l.text}”` })), ...edges]) if (o.top > foot - 2 && o.top - foot < mine[0].size * 0.09 + 5 && Math.min(o.right, right) - Math.max(o.left, left) > 10) { say(`the heading “${mine[0].text}” touches ${o.what} under it, ${Math.round(o.top - foot)} pixels away`); break }
      // And over it: the words, the button or the line the page had before the heading began.
      // An edge that a later sheet lies over cannot be seen, so the heading on that sheet does not touch it.
      const under = (x) => { for (let y = h.parentElement; y && box.contains(y) && !y.contains(x); y = y.parentElement) if (!/^rgba\(.*, 0(\.\d+)?\)$/.test(getComputedStyle(y).backgroundColor) && y.getBoundingClientRect().top < x.getBoundingClientRect().bottom - 1 && x.compareDocumentPosition(y) & 4) return true; return false }
      const head = Math.min(...mine.map((l) => l.top)), boxes = [...box.querySelectorAll('*')].filter((x) => !h.contains(x) && !x.contains(h) && !hidden(x) && !under(x)).flatMap((x) => { const s = getComputedStyle(x), q = x.getBoundingClientRect(); return (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none' && s.borderBottomColor !== 'rgba(0, 0, 0, 0)') || s.backgroundColor !== 'rgba(0, 0, 0, 0)' ? [{ bottom: q.bottom, left: q.left, right: q.right, what: 'a line or a box' }] : [] })
      for (const o of [...lines.filter((l) => !h.contains(l.el)).map((l) => ({ ...l, what: `“${l.text}”` })), ...boxes]) if (o.bottom < head + 2 && head - o.bottom < mine[0].size * 0.09 + 6 && Math.min(o.right, right) - Math.max(o.left, left) > 10) { say(`the heading “${mine[0].text}” touches ${o.what} over it, ${Math.round(head - o.bottom)} pixels away`); break } }
    if (box.scrollWidth > innerWidth + 1) say(`is ${box.scrollWidth} wide in a window ${innerWidth} wide`)
  }
  return [...new Set(bad)]
}

export async function web(home, { spec = {}, shots, log = () => {} }) {
  const { chromium } = createRequire(join(resolve(process.env.BRAND_KIT_PLAYWRIGHT ?? 'node_modules'), 'x.js'))('playwright')
  const need = createRequire(join(resolve(process.env.BRAND_KIT_MODULES ?? 'node_modules'), 'x.js')), umd = (n, f) => join(need.resolve(`${n}/package.json`), '..', 'umd', f)
  const project = join(home, 'system/project'), { namespace } = JSON.parse(readFileSync(join(home, 'system/components.json'), 'utf8')), pages = new Map()
  const head = '<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css">', scripts = '<script src="/umd/react.js"></script><script src="/umd/react-dom.js"></script><script src="/components/bundle.js"></script>'
  // "web" in the brand's list is a function. It runs inside the page and gives back each piece, filled, with what to call it.
  if (spec.web) pages.set('pieces', `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A page</title>${head}</head><body style="margin:0"><div id="root"></div>${scripts}<script>
const h=React.createElement,K=window[${JSON.stringify(namespace)}],list=(${spec.web})(h,K),names=${JSON.stringify(spec.only ?? null)};
class Safe extends React.Component{constructor(p){super(p);this.state={}}static getDerivedStateFromError(e){return{bad:String(e)}}componentDidCatch(e){setTimeout(()=>{throw new Error(this.props.says+': '+e.message)})}render(){return this.state.bad?null:this.props.children}}
ReactDOM.flushSync(()=>ReactDOM.createRoot(document.getElementById('root')).render((${spec.root ?? '(h,K,x)=>x'})(h,K,list.map((c,i)=>h('div',{key:i,'data-case':c.says,className:c.class,style:Object.assign({position:'relative'},c.style)},h(Safe,{says:c.says},c.of))))))</script></body></html>`)
  // "pages" are plain pages built with the names and sizes in tokens.css, and with nothing else from the system.
  for (const [says, html] of Object.entries(spec.pages ?? {})) pages.set(says, `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>A page</title><link rel="stylesheet" href="/tokens.css"></head><body style="margin:0"><div data-case="${says}">${html}</div></body></html>`)
  const names = [...pages.keys()], server = createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]), n = /^\/page-(\d+)\.html$/.exec(u)
    if (n) { s.writeHead(200, { 'content-type': 'text/html' }); return void s.end(pages.get(names[n[1]])) }
    // A page outside Claude has the folder's files and nothing else. Claude's own store of pictures is not there.
    const f = u === '/umd/react.js' ? umd('react', 'react.production.min.js') : u === '/umd/react-dom.js' ? umd('react-dom', 'react-dom.production.min.js') : u === '/favicon.ico' ? null : join(project, u)
    if (!f || !existsSync(f) || !extname(f)) { s.writeHead(404); return void s.end() }
    s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'text/plain' }); s.end(readFileSync(f))
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }), found = new Map()
  try {
    for (const [i, n] of names.entries()) for (const [width, height] of WINDOWS) {
      const tab = await (await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage(), wrong = []
      tab.on('pageerror', (e) => wrong.push(`${n}: ${String(e).slice(0, 160)}`)); tab.on('response', (r) => { if (r.status() > 399 && !/favicon/.test(r.url())) wrong.push(`${n}: asks for ${new URL(r.url()).pathname.slice(0, 24)}, which is not in the folder`) })
      await tab.goto(`http://127.0.0.1:${server.address().port}/page-${i}.html`, { waitUntil: 'load' }); await tab.evaluate(() => document.fonts.ready); await tab.waitForTimeout(150)
      const pale = (await tab.evaluate(readable, { pieces: false })).bad.filter((b) => / to 1 on its ground/.test(b)).map((b) => `${n}: ${b}`)
      for (const b of [...await tab.evaluate(look), ...pale, ...wrong]) found.set(b.replace(/\d+ pixels/, '# pixels'), [...(found.get(b.replace(/\d+ pixels/, '# pixels')) ?? []), [`${width}x${height}`, b]])
      if (shots) { mkdirSync(shots, { recursive: true }); await tab.screenshot({ path: join(shots, `web-${i}-${flat(n).slice(0, 24)}-${width}x${height}.png`), fullPage: true }) }
      await tab.context().close()
    }
  } finally { await browser.close(); server.close() }
  const faults = [...found.values()].map((l) => `${l[0][1]} (at ${[...new Set(l.map((x) => x[0]))].join(', ')})`)
  // A fault the live site has too is kept, with the reason, and never without one.
  for (const { says, why } of spec.known ?? []) { let hit = 0; for (let k = faults.length - 1; k >= 0; k--) if (says instanceof RegExp ? says.test(faults[k]) : faults[k].includes(says)) { faults.splice(k, 1); hit++ } log(hit ? `known: ${says}. ${why}` : `no longer a fault, so take it out of the list: ${says}`) }
  log(`${pages.size} pages at ${WINDOWS.length} sizes of window: ${faults.length} faults`)
  return faults
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1] }
  const from = flag('spec'), shots = flag('shots'), only = flag('only')
  if (args.length !== 1) { console.error('usage: used.mjs <folder>/<brand> [--spec <brand.mjs>] [--shots <folder>] [--only slides|web]'); process.exitCode = 2 } else {
    const at = resolve(from ?? join(dirname(fileURLToPath(import.meta.url)), '../../brand-kits/used', `${basename(resolve(args[0]))}.mjs`)), spec = existsSync(at) ? (await import(pathToFileURL(at).href)).default : {}
    const faults = [...(only === 'web' ? [] : await slides(resolve(args[0]), { spec, shots, log: console.log })), ...(only === 'slides' ? [] : await web(resolve(args[0]), { spec, shots, log: console.log }))]
    for (const f of faults) console.log(`  ${f}`)
    if (faults.length) process.exitCode = 1
  }
}
