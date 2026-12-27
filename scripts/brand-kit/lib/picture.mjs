// What a picture file is, how big it is and whether its ground can be clear (alpha), read from its own first bytes.
export function sizeOf(b) {
  const tag = (at, n) => b.toString('latin1', at, at + n)
  if (tag(1, 3) === 'PNG') return { type: 'image/png', width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha: [4, 6].includes(b[25]) }
  if (tag(0, 3) === 'GIF') return { type: 'image/gif', width: b.readUInt16LE(6), height: b.readUInt16LE(8) }
  if (tag(8, 4) === 'WEBP') {
    if (tag(12, 4) === 'VP8X') return { type: 'image/webp', width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1, alpha: Boolean(b[20] & 16) }
    if (tag(12, 4) === 'VP8L') { const n = b.readUInt32LE(21); return { type: 'image/webp', width: (n & 16383) + 1, height: ((n >> 14) & 16383) + 1, alpha: Boolean((n >> 28) & 1) } }
    return { type: 'image/webp', width: b.readUInt16LE(26) & 16383, height: b.readUInt16LE(28) & 16383 }
  }
  if (b.readUInt32BE(0) === 0x00000100) {
    const sizes = Array.from({ length: b.readUInt16LE(4) }, (_, i) => b[6 + i * 16] || 256)
    return { type: 'image/x-icon', width: Math.max(...sizes), height: Math.max(...sizes), sizes }
  }
  if (b.readUInt16BE(0) === 0xffd8) {
    for (let at = 2; at < b.length;) {
      const mark = b[at + 1]
      if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return { type: 'image/jpeg', width: b.readUInt16BE(at + 7), height: b.readUInt16BE(at + 5) }
      at += 2 + b.readUInt16BE(at + 2)
    }
  }
  if (tag(0, 5) === '%PDF-') return { type: 'application/pdf' }
  const head = b.toString('utf8', 0, 4000), svg = /<svg\b[^>]*>/.exec(head)
  if (svg) { const box = /viewBox="([^"]+)"/.exec(svg[0])?.[1].trim().split(/[\s,]+/).map(Number); return { type: 'image/svg+xml', width: box?.[2], height: box?.[3] } }
  return {}
}
