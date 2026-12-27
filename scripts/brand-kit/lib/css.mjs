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
  const words = v.replace(/calc/g, '').match(/clamp|min|max|(\d*\.)?\d+(px|rem|vw|cqi|s?d?l?vh)?|[()+\-*/,]/g) ?? []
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
    return /rem$/.test(w) ? n * 16 : /(vw|cqi)$/.test(w) ? (n * view[0]) / 100 : /vh$/.test(w) ? (n * view[1]) / 100 : n
  }
  const product = () => { let n = atom(); while (words[i] === '*' || words[i] === '/') n = words[i++] === '*' ? n * atom() : n / atom(); return n }
  const sum = () => { let n = product(); while (words[i] === '+' || words[i] === '-') n = words[i++] === '+' ? n + product() : n - product(); return n }
  const px = sum()
  if (!Number.isFinite(px) || i !== words.length) throw new Error(`"${v}" is not a length this tool can work out`)
  return `${Math.round(px * 100) / 100}px`
}
