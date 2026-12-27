// Copies a site's own rules out of its stylesheet by selector, so a component is drawn by the code the site runs.

const uncommented = (css) => css.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\//g, (m) => (m.startsWith('/*') ? '' : m))
const tight = (s) => s.replace(/\s+/g, ' ')
/** The place after the quoted words that start at i. */
const past = (s, i) => { let j = i + 1; while (s[j] !== s[i]) j += s[j] === '\\' ? 2 : 1; return j + 1 }

/** Each rule at this level: [what it is for, what is inside it], as written. */
function* blocks(s) {
  let head = ''
  for (let i = 0; i < s.length;) {
    if (s[i] === '"' || s[i] === "'") { const j = past(s, i); head += s.slice(i, j); i = j } else if (s[i] === ';') { head = ''; i++ } else if (s[i] === '{') {
      let j = i + 1
      for (let depth = 1; depth;) {
        if (s[j] === '"' || s[j] === "'") { j = past(s, j); continue }
        if (s[j] === '{') depth++
        if (s[j] === '}') depth--
        j++
      }
      yield [head.trim(), s.slice(i + 1, j - 1)]
      head = ''; i = j
    } else head += s[i++]
  }
}

function selectors(head) {
  const out = ['']; let depth = 0
  for (const c of head) {
    if (c === '(' || c === '[') depth++
    if (c === ')' || c === ']') depth--
    if (c === ',' && !depth) out.push(''); else out[out.length - 1] += c
  }
  return out.map((x) => x.trim())
}

/** The rules whose selector matches `want` and not `drop`. A condition matching `skip` is left out whole. */
export function pick(css, { want, drop, skip }) {
  const wanted = new RegExp(want), dropped = drop && new RegExp(drop), skipped = skip && new RegExp(skip)
  const walk = (source) => {
    const out = []
    for (const [head, body] of blocks(source)) {
      if (/^@layer /.test(head)) { const inside = walk(body); if (inside) out.push(inside) } else if (/^@(media|supports|container)/.test(head)) {
        const inside = skipped?.test(head) ? '' : walk(body)
        if (inside) out.push(`${head}{${inside}}`)
      } else if (head.startsWith('@keyframes')) { if (wanted.test(head)) out.push(`${head}{${tight(body).trim()}}`) } else if (!head.startsWith('@')) {
        const keep = selectors(head).filter((x) => wanted.test(x) && !dropped?.test(x))
        if (keep.length && !body.includes('animation-timeline')) out.push(`${keep.map(tight).join(',')}{${tight(body).trim().replace(/;+$/, '')}}`)
      }
    }
    return out.join('\n')
  }
  return walk(uncommented(css))
}
