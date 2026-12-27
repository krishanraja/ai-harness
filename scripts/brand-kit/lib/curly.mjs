/** Straight quotes and apostrophes, turned the way a printer sets them. Anything in backticks, a tag or a link's address is left alone. */
export function curly(text) {
  const s = String(text), skip = new Uint8Array(s.length)
  for (const m of s.matchAll(/```[\s\S]*?```|`[^`\n]*`|<[a-z/!][^>]*>|\]\([^)]*\)/gi)) skip.fill(1, m.index, m.index + m[0].length)
  return s.replace(/["']/g, (q, i) => {
    if (skip[i]) return q
    const opens = i === 0 || /[\s([{/\u2018\u201c"]/.test(s[i - 1]) || (s[i - 1] === '*' && /[\s*]|^$/.test(s[i - 2] ?? ''))
    return q === '"' ? (opens ? '\u201c' : '\u201d') : opens && !/^'\d\ds?\b/.test(s.slice(i, i + 5)) ? '\u2018' : '\u2019'
  })
}
