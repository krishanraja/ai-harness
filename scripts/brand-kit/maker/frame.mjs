// Runs beside the picture, in a frame of the picture's own size, so the site's rules for a window answer to the picture and not to this page.
/** The lines of words in the picture, each with the box it was typed in, if one was. */
export function lines(root) {
  const out = [], walk = root.ownerDocument.createTreeWalker(root, 4)
  while (walk.nextNode()) {
    const t = walk.currentNode, el = t.parentElement
    if (!t.data.trim() || el.closest('[data-quiet],title,style,script') || !el.checkVisibility()) continue
    const range = root.ownerDocument.createRange(), size = parseFloat(getComputedStyle(el).fontSize); range.selectNodeContents(t)
    for (const q of range.getClientRects()) { const cut = Math.max(0, (q.height - size) / 2) + size * 0.16; if (q.width > 1) out.push({ el, field: el.closest('[data-field]')?.dataset.field, group: el.closest('[data-one]'), words: t.data.trim(), left: q.left, right: q.right, top: q.top + cut, bottom: q.bottom - cut }) }
  }
  return out
}
/** What is wrong with how the words landed: outside the picture's own edges, or on top of each other. */
export function misfits(root, { width, height, edge = 0 }) {
  const all = lines(root), bad = [], say = (l) => `“${l.words.length > 40 ? `${l.words.slice(0, 38)}…` : l.words}”`
  for (const l of all) if (l.left < edge - 6 || l.right > width - edge + 6 || l.top < edge / 3 || l.bottom > height - edge / 3) bad.push({ field: l.field, say: `${say(l)} does not fit. Make it shorter.` })
  for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) if (a.el !== b.el && !a.el.contains(b.el) && !b.el.contains(a.el) && !(a.group && a.group === b.group) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) bad.push({ field: a.field ?? b.field, say: `${say(a)} runs into ${say(b)}. Make it shorter.` })
  return bad
}
