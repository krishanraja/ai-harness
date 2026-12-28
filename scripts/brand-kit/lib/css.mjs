// Reads values out of a stylesheet as it is written: which rule, which property, and what var() and clamp() come to.

const tidy = (s) => s.trim().replace(/\s+/g, ' ').replace(/'/g, '"').replace(/\s*,\s*/g, ', ')

/** Every rule in the sheet: { path: ['@media ...', '.a, .b'], decls: [[property, value], ...] } in source order. */
export function rulesOf(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, ' ')
  const rules = []
  const stack = [{ path: [], decls: [] }]
  let word = '', quote = '', depth = 0
  const declare = () => {
    const m = /^\s*(--[\w-]+|[a-z-]+)\s*:\s*([\s\S]+?)\s*$/i.exec(word)
    if (m) stack.at(-1).decls.push([m[1], m[2].replace(/\s+/g, ' ')])
    word = ''
  }
  for (const c of src) {
    if (quote) { word += c; if (c === quote) quote = ''; continue }
    if (c === '"' || c === "'") { quote = c; word += c; continue }
    if (c === '(') depth++
    if (c === ')') depth--
    if (depth === 0 && c === '{') {
      const rule = { path: [...stack.at(-1).path, tidy(word)], decls: [] }
      rules.push(rule); stack.push(rule); word = ''
    } else if (depth === 0 && c === '}') { declare(); if (stack.length > 1) stack.pop() }
    else if (depth === 0 && c === ';') declare()
    else word += c
  }
  return rules
}

/**
 * The declarations of one scope, later ones winning as they do in a browser. A scope is a selector ("." or ":root")
 * and, inside a condition, the condition first: "@media (max-width: 375px) >> :root". @layer is ignored.
 */
export function scopeOf(rules, scope) {
  const want = scope.split('>>').map(tidy)
  const found = new Map()
  let seen = false
  for (const { path, decls } of rules) {
    const p = path.filter((x) => !x.startsWith('@layer'))
    if (p.length !== want.length) continue
    if (!p.every((x, i) => x === want[i] || (!x.startsWith('@') && x.split(', ').includes(want[i])))) continue
    seen = true
    for (const [k, v] of decls) found.set(k, v)
  }
  return seen ? found : null
}

/** Replaces every var() with what the scopes say, first scope that has it wins. Throws on one that does not resolve. */
export function resolveVars(value, scopes, trail = []) {
  let out = value
  for (let guard = 0; /var\(/.test(out); guard++) {
    if (guard > 64) throw new Error(`"${value}" never stops pointing at other values`)
    const at = out.lastIndexOf('var(')
    let depth = 0, end = at + 3
    do { if (out[end] === '(') depth++; if (out[end] === ')') depth--; end++ } while (depth && end < out.length)
    const inside = out.slice(at + 4, end - 1)
    const cut = inside.indexOf(',')
    const name = (cut < 0 ? inside : inside.slice(0, cut)).trim()
    if (trail.includes(name)) throw new Error(`${name} points back at itself`)
    const hit = scopes.find((s) => s?.has(name))
    if (!hit && cut < 0) throw new Error(`${name} is not set anywhere the recipe names`)
    const put = hit ? resolveVars(hit.get(name), scopes, [...trail, name]) : inside.slice(cut + 1).trim()
    out = out.slice(0, at) + put + out.slice(end)
  }
  return out
}

const PLAIN = /^-?(\d*\.)?\d+(px|rem|em|%)?$/
/** A length the way a design tool can use it. Plain ones stay as written; clamp(), min(), max() and calc() are worked out at one screen size; a block's own width (cqi) is taken as the screen's. */
export function lengthOf(value, view) {
  const v = String(value).trim().replace(/env\([^()]*\)/g, '0px') // the space a phone's notch takes: none, on the screens measured here
  if (PLAIN.test(v)) return v
  if (!view) throw new Error(`"${v}" depends on the screen: say which one with "at": [1440, 900]`)
  const words = v.replace(/calc/g, '').match(/clamp|min|max|(\d*\.)?\d+(px|rem|vw|cq[iwh]|s?d?l?vh)?|[()+\-*/,]/g) ?? []
  if (words.join('') !== v.replace(/calc|\s/g, '')) throw new Error(`"${v}" is not a length this tool can work out`)
  let i = 0
  const atom = () => {
    const w = words[i++]
    if (w === '-') return -atom()
    if (w === '(') { const n = sum(); i++; return n }
    if (/^(clamp|min|max)$/.test(w)) {
      i++
      const list = [sum()]
      while (words[i] === ',') { i++; list.push(sum()) }
      i++
      return w === 'min' ? Math.min(...list) : w === 'max' ? Math.max(...list) : Math.max(list[0], Math.min(list[1], list[2]))
    }
    const n = parseFloat(w)
    return /rem$/.test(w) ? n * 16 : /(vw|cq[iw])$/.test(w) ? (n * view[0]) / 100 : /(vh|cqh)$/.test(w) ? (n * view[1]) / 100 : n
  }
  const product = () => { let n = atom(); while (words[i] === '*' || words[i] === '/') n = words[i++] === '*' ? n * atom() : n / atom(); return n }
  const sum = () => { let n = product(); while (words[i] === '+' || words[i] === '-') n = words[i++] === '+' ? n + product() : n - product(); return n }
  const px = sum()
  if (!Number.isFinite(px) || i !== words.length) throw new Error(`"${v}" is not a length this tool can work out`)
  return `${Math.round(px * 100) / 100}px`
}

// ---- how a value steps as the window grows
const pixels = (n, unit) => (unit === 'px' ? Number(n) : Number(n) * 16)
const splitTop = (s, at) => { const out = ['']; let depth = 0; for (const c of s) { if (c === '(') depth++; if (c === ')') depth--; if (c === at && !depth) out.push(''); else out[out.length - 1] += c } return out.map((x) => x.trim()) }
/** One condition as a range of widths, or null when it can never hold in an ordinary window: a dark room, a printer, a phone on its side. */
function widthsOf(condition, height) {
  let from = 0, to = Infinity
  for (const part of condition.replace(/^(only )?(screen|all) and /, '').split(/ and /)) {
    const m = /^\(\s*(?:(min|max)-(width|height|inline-size)\s*:|(width|height|inline-size)\s*(<=|>=|<|>))\s*([\d.]+)(px|r?em)\s*\)$/.exec(part.trim())
    if (!m) return null
    const [, side, a, b, sign, n, unit] = m, v = pixels(n, unit), low = side === 'min' || sign?.[0] === '>', open = sign === '<' || sign === '>'
    if ((a ?? b) === 'height') { if (low ? height < v : height > v) return null } else if (low) from = Math.max(from, open ? v + 1 : v); else to = Math.min(to, open ? v - 1 : v)
  }
  return [from, to]
}
/**
 * Every value one selector gives one property in an ordinary window, from "over" to "to" wide, read from the whole sheet: each
 * min-width, max-width and container rule that touches it. Answers { steps, boxes }: steps is a list of { from, value } by window
 * width, and boxes the same list again for each container rule, which answers to the width of a box and not of the window, as
 * { name, from, steps }. "read" is given a way to look up a scope at one width and answers the value there, or null.
 */
export function stepsOf(rules, { over = 0, to = 3840, height = 900, touches }, read) {
  const windows = [], boxes = []
  for (const { path } of rules) {
    if (!touches(path.at(-1) ?? '')) continue
    for (const at of path) {
      if (at.startsWith('@media')) for (const c of splitTop(at.slice(6).trim(), ',')) { const w = widthsOf(c, height); if (w) windows.push(Math.ceil(w[0]), Math.floor(w[1]) + 1) } // "max-width: 1279.98px" ends where 1280 begins
      const box = /^@container ([\w-]+ )?(\(.+\))$/.exec(at), w = box && widthsOf(box[2], height)
      if (w && w[0] && !boxes.some((b) => b.at === at)) boxes.push({ at, name: (box[1] ?? '').trim(), from: w[0] })
    }
  }
  const cuts = [...new Set([over, ...windows.filter((n) => n > over && n <= to)])].sort((a, b) => a - b)
  const seen = (width, open) => (selector) => {
    const found = new Map(), want = tidy(selector)
    for (const { path, decls } of rules) {
      const own = path.at(-1)
      if (!own || own.startsWith('@') || !(own === want || own.split(', ').includes(want))) continue
      const holds = path.slice(0, -1).every((at) => (at.startsWith('@layer') || at.startsWith('@supports') ? true : at.startsWith('@container') ? open.includes(at) : at.startsWith('@media') ? splitTop(at.slice(6).trim(), ',').some((c) => { const w = widthsOf(c, height); return w && width >= w[0] && width <= w[1] }) : false))
      if (holds) for (const [k, v] of decls) { found.delete(k); found.set(k, v) }
    }
    return found
  }
  const walk = (open) => { const out = []; cuts.forEach((from, i) => { const value = read(seen(from, open), from, (cuts[i + 1] ?? to + 1) - 1); if (value === null || value === undefined) return void out.push({ from, value: null }); if (out.at(-1)?.value !== value) out.push({ from, value }) }); return out }
  boxes.sort((a, b) => a.from - b.from)
  return { steps: walk([]), boxes: boxes.map((b, i) => ({ name: b.name, from: b.from, steps: walk(boxes.slice(0, i + 1).map((x) => x.at)) })) }
}
