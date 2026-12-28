// Turns the brand's own drawing of a mark into fixed-colour SVG files. It repaints shapes and never moves, traces or redraws one.
import { hex, parseColour } from './colour.mjs'
import { outline } from './font.mjs'
import { code128 } from './barcode.mjs'
import { rulesOf } from './css.mjs'

const PAINTED = ['fill', 'stroke', 'stop-color']
const esc = (s) => String(s).replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

/** The drawing as one <svg>, from wherever the recipe says it lives. */
export async function drawing(from, sources) {
  if (from.svg) return clean(await sources.text(from.svg))
  if (from.markup) return clean(await sources.value(from.markup))
  if (from.letters) {
    const { bytes } = await sources.file(from.font)
    const [spacing, words] = await Promise.all([from.spacing, from.wordSpacing].map(async (ref) => (ref ? parseFloat(await sources.value(ref)) : 0)))
    let word
    try { word = outline(bytes, from.letters, spacing, words) } catch (e) { throw new Error(`the font for "${from.letters}" ${e.message}`) }
    const [x, y, r, b] = word.box
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, r - x, b - y].map((n) => +n.toFixed(2)).join(' ')}"><path fill="currentColor" d="${word.d}"/></svg>`
  }
  if (from.shapes) {
    let out = ''
    for (const { tag, each, ...attrs } of from.shapes) {
      const read = {}
      for (const [k, v] of Object.entries(attrs)) read[k] = typeof v !== 'object' ? v : v.fill ? await filled(v, sources) : await sources.value(v)
      const lists = Object.values(read).filter(Array.isArray)
      for (let i = 0; i < (lists[0]?.length ?? 1); i++) out += `<${tag} ${Object.entries(read).map(([k, v]) => `${k}="${esc(Array.isArray(v) ? v[i] : v)}"`).join(' ')}/>`
    }
    return clean(`<svg viewBox="${from.viewBox.fill ? await filled(from.viewBox, sources) : await sources.value(from.viewBox)}">${out}</svg>`)
  }
  if (from.barcode) return code128(from.barcode, sources)
  if (from.row) return row(from.row, sources)
  throw new Error('"from" must name an svg, markup, letters, shapes, barcode or row')
}

/** Plain numbers with one or more read from the source: "{cut},0 1000,0" with "values": { "cut": { "code": ..., "match": ..., "times": 1000 } }. */
async function filled({ fill, values }, sources) {
  let out = fill
  for (const [name, { times = 1, ...ref }] of Object.entries(values ?? {})) { const n = parseFloat(await sources.value(ref)) * times; if (!Number.isFinite(n)) throw new Error(`{${name}} is not a number`); out = out.replaceAll(`{${name}}`, String(+n.toFixed(4))) }
  if (!Object.keys(values ?? {}).length || /[{}]/.test(out)) throw new Error('a filled shape needs "values" that say where its numbers are read from')
  return out
}

/** Several of the brand's own drawings side by side, centred on one line, at the widths and the gap its own page sets. */
async function row({ of, gap }, sources) {
  const px = async (ref) => { const n = parseFloat(await sources.value(ref)); if (!(n > 0)) throw new Error('a row needs its widths and its gap in pixels'); return n }
  const parts = [], ids = new Set()
  for (const { from, width } of of) {
    const svg = await drawing(from, sources), [x, y, w, h] = boxOf(svg), scale = (await px(width)) / w
    for (const [, id] of svg.matchAll(/ id="([^"]+)"/g)) { if (ids.has(id)) throw new Error(`two drawings in the row both use the id "${id}"`); ids.add(id) }
    parts.push({ x, y, w: w * scale, h: h * scale, scale, inside: svg.replace(/^<svg([^>]*)>|<\/svg>$/g, (_, at) => (at === undefined ? '</g>' : `<g${at.replace(/ (xmlns|viewBox)="[^"]*"/g, '')}>`)) })
  }
  const space = await px(gap), tall = Math.max(...parts.map((p) => p.h)), n = (v) => +v.toFixed(4)
  let left = 0, out = ''
  for (const p of parts) {
    out += `<g transform="translate(${n(left - p.x * p.scale)} ${n((tall - p.h) / 2 - p.y * p.scale)}) scale(${+p.scale.toFixed(6)})">${p.inside}</g>`
    left += p.w + space
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(left - space)} ${n(tall)}">${out}</svg>`
}

const KEBAB = { fillRule: 'fill-rule', clipRule: 'clip-rule', strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin', strokeMiterlimit: 'stroke-miterlimit', stopColor: 'stop-color', clipPath: 'clip-path', fillOpacity: 'fill-opacity', strokeOpacity: 'stroke-opacity' }
const DROPPED = /^(class|className|style|role|aria-[\w-]+|focusable|data-[\w-]+|xmlns(:\w+)?|id)$/

/** Takes the page's own wiring off a drawing (classes, screen-reader notes, a stylesheet) and leaves its shapes and paints. */
function clean(src) {
  let s = src.replace(/<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<(title|desc|metadata)\b[\s\S]*?<\/\1>/g, '')
  const sheet = []
  s = s.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/g, (_, css) => { sheet.push(...rulesOf(css).filter((r) => r.path.length === 1 && !r.path[0].startsWith('@'))); return '' })
  const bad = /<(text|image|foreignObject|script|use|animate\w*|filter|iframe)\b/i.exec(s)
  if (bad) throw new Error(`the drawing holds a <${bad[1]}>: letters must already be outlines and a mark is shapes only`)
  if ((s.match(/<svg\b/g) ?? []).length !== 1) throw new Error('the drawing must be one <svg>')
  s = s.replace(/<([a-zA-Z]+)((?:\s+[\w:-]+(?:=(?:"[^"]*"|'[^']*'|\{[^{}]*\}))?|\s*\{\.\.\.\w+\})*)\s*(\/?)>/g, (_, tag, raw, end) => {
    const at = {}
    for (const [, k, a, b, c] of raw.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|\{([^{}]*)\}))?/g)) at[KEBAB[k] ?? k] = a ?? b ?? (c === undefined ? true : /^\s*["'`]?[-\w.#% ,]+["'`]?\s*$/.test(c) ? c.trim().replace(/^["'`]|["'`]$/g, '') : { code: c })
    for (const { path: [sel], decls } of sheet) if (sel.split(', ').some((x) => x === tag || x === `#${at.id}` || String(at.class ?? '').split(/\s+/).some((c) => x === `.${c}`))) for (const [k, v] of decls) at[k] = v
    for (const [, k, v] of String(typeof at.style === 'string' ? at.style : '').matchAll(/([a-z-]+)\s*:\s*([^;]+)/g)) at[k] = v.trim()
    const keep = Object.entries(at).filter(([k]) => (k === 'id' ? /Gradient|clipPath|mask/.test(tag) : !DROPPED.test(k)))
    for (const [k, v] of keep) if (typeof v === 'object') throw new Error(`${k}={${v.code}} is worked out in code: name the finished drawing or give its shapes`)
    if (tag === 'svg' && !at.viewBox) throw new Error('the drawing has no viewBox')
    // The page's own size goes from the <svg> alone: on a <rect> width and height are the drawing.
    if (tag === 'svg') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${at.viewBox.trim().split(/[\s,]+/).join(' ')}"${keep.filter(([k]) => !['viewBox', 'width', 'height'].includes(k)).map(([k, v]) => ` ${k}="${v}"`).join('')}>`
    return `<${tag}${keep.map(([k, v]) => ` ${k}="${v}"`).join('')}${end}>`
  })
  if (/\{|\}/.test(s)) throw new Error('part of the drawing is worked out in code: name the finished drawing or give its shapes')
  if (/(href|src)=/.test(s) || /url\((?!#)/.test(s)) throw new Error('the drawing points at another file')
  return s.replace(/>\s+</g, '><').trim()
}

const known = (p) => { const c = parseColour(p); return c ? hex(c) : p }
/** The paints a drawing uses, "default" standing for a shape that names none (SVG draws it black). */
export function paintsOf(svg, vars = {}) {
  const found = new Set()
  repaint(svg, (p, kind) => { if (kind !== 'stop-color') found.add(p); return p }, vars)
  return [...found]
}

function repaint(svg, change, vars) {
  const lift = (p) => { const m = /^var\((--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(p); return known(m ? (vars[m[1]] ?? m[2] ?? p) : p) }
  let out = svg.replace(new RegExp(`\\b(${PAINTED.join('|')})="([^"]*)"`, 'g'), (_, k, v) => (/^(none|transparent)$/.test(v) ? `${k}="none"` : `${k}="${change(lift(v), k)}"`))
  // A shape with no fill of its own, and none on anything around it, is drawn black.
  const around = []
  let bare = false
  for (const [, close, tag, attrs, alone] of out.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    if (close) { around.pop(); continue }
    const filled = /\sfill=/.test(attrs) || around.at(-1) || /^(defs|clipPath|mask|linearGradient|radialGradient)$/.test(tag)
    if (/^(path|rect|circle|ellipse|polygon|polyline)$/.test(tag) && !filled) bare = true
    if (!alone) around.push(filled)
  }
  if (bare) { const p = change('default', 'fill'); out = out.replace('<svg ', `<svg fill="${p === 'default' ? '#000000' : p}" `) }
  return out
}

/**
 * One fixed-colour version. paint is "as drawn", or a map from a paint in the drawing ("*" for the rest) to a colour:
 * black, white, none or one of the brand's tokens (colour(name) gives its hex).
 */
export function variant(svg, paint, colour, title, vars = {}) {
  const named = (to) => (to === 'none' ? 'none' : to === 'black' ? '#000000' : to === 'white' ? '#ffffff' : colour(to))
  const map = new Map(paint === 'as drawn' ? [] : Object.entries(paint).map(([k, v]) => [known(k), v]))
  const vals = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, colour(v)]))
  const seen = new Set(), shapes = new Set()
  let out = repaint(svg, (p, kind) => {
    seen.add(p)
    if (kind !== 'stop-color') shapes.add(p)
    const to = map.get(p) ?? map.get('*')
    if (to !== undefined) return named(to)
    if (p === 'default') return '#000000'
    if (/^#|^url\(#/.test(p)) return p
    throw new Error(`the drawing uses the paint "${p}" and the recipe does not say what it becomes`)
  }, vals)
  const lost = [...map.keys()].filter((k) => k !== '*' && !seen.has(k))
  if (lost.length) throw new Error(`the drawing has no paint "${lost[0]}"; it uses ${[...seen].join(', ')}`)
  const used = [...shapes]
  if (map.size === 1 && map.has('*') && used.length > 1) throw new Error(`the drawing uses ${used.length} paints (${used.join(', ')}): painting them all one colour could hide its shape, so name each one ("none" leaves a shape out)`)
  if (!/url\(#/.test(out)) out = out.replace(/<defs>[\s\S]*?<\/defs>/g, '')
  const left = /var\(|currentColor|\{/.exec(out)
  if (left) throw new Error(`"${left[0]}" is still in the finished file, so its colour could change with the page`)
  return out.replace('<svg ', `<svg role="img" aria-label="${esc(title)}" `) + '\n'
}
export const boxOf = (svg) => /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number)
