/** Ignore no evidence. JSON.parse otherwise silently keeps the last duplicate
 * key, and PowerShell can merge keys that differ only by case. */
export function evidenceJson(bytes) {
  try {
    const text = typeof bytes === 'string' ? bytes : new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const data = JSON.parse(text)
    const objects = []
    // Structural validity has already been checked. Skip whole quoted values
    // including any escaped braces and decode member names before comparing.
    for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
      if (token === '{') objects.push(new Set())
      else if (token === '}') objects.pop()
      else if (token.endsWith(':')) {
        const key = JSON.parse(token.slice(0, -1)).toLowerCase()
        if (objects.at(-1).has(key)) throw new Error()
        objects.at(-1).add(key)
      }
    }
    return data
  } catch {
    throw new Error('Invalid or ambiguous JSON evidence. Preserve the original and check for duplicate fields.')
  }
}
