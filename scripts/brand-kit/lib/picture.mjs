// What a picture file is, how big it is and whether its ground can be clear (alpha), read from its own first bytes.
import { inflateRawSync } from 'node:zlib'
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

// ---- what a picture says about its maker without showing it
const PNG_PARTS = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'cICP', 'sBIT', 'bKGD', 'pHYs', 'acTL', 'fcTL', 'fdAT'])
const WEBP_PARTS = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP'])
const pngParts = (b) => { const out = []; for (let at = 8; at + 12 <= b.length;) { const n = b.readUInt32BE(at), name = b.toString('latin1', at + 4, at + 8); out.push([name, at, at + 12 + n]); at += 12 + n; if (name === 'IEND') { if (at < b.length) out.push(['after the picture', at, b.length]); break } } return out }
const jpegParts = (b) => { const out = []
  for (let at = 2; at + 4 <= b.length && b[at] === 0xff;) {
    const mark = b[at + 1]
    if (mark === 0xda) break
    const end = at + 2 + b.readUInt16BE(at + 2), says = b.toString('latin1', at + 4, Math.min(at + 34, end)), app = mark - 0xe0
    const fine = !(mark === 0xfe || (app >= 0 && app <= 15)) || (app === 0 && /^JF(IF|XX)\0/.test(says)) || (app === 2 && /^ICC_PROFILE\0/.test(says)) || (app === 14 && /^Adobe/.test(says))
    out.push([fine ? '' : mark === 0xfe ? 'a comment' : /^Exif/.test(says) ? 'Exif' : /^http:\/\/ns\.adobe\.com\/x/.test(says) ? 'XMP' : `APP${app}`, at, end])
    at = end
  }
  return out }
/** The files inside a .pptx, which is a zip. */
function* inside(zip) {
  let at = zip.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'))
  if (at < 0) return
  const count = zip.readUInt16LE(at + 10)
  at = zip.readUInt32LE(at + 16)
  for (let i = 0; i < count; i++) {
    const packed = zip.readUInt32LE(at + 20), n = zip.readUInt16LE(at + 28), name = zip.toString('utf8', at + 46, at + 46 + n), local = zip.readUInt32LE(at + 42), from = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28), raw = zip.subarray(from, from + packed)
    if (/\.(png|jpe?g|webp|svg)$/i.test(name)) yield [name, zip.readUInt16LE(at + 10) === 8 ? inflateRawSync(raw) : raw]
    at += 46 + n + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32)
  }
}
/**
 * The hidden notes in a picture: an author, an account, the program or the template it was made with. Anyone who is given the file
 * can read them. Answers the name of each part that may hold one, and [] for a picture that carries only its pixels and its colours.
 * Pictures inside an icon file or a slide deck are looked into as well.
 */
export function hiddenNotes(b) {
  if (b.length > 4 && b.toString('latin1', 0, 4) === 'PK\x03\x04') return [...inside(b)].flatMap(([name, bytes]) => hiddenNotes(bytes).map((n) => `${n} in ${name}`))
  const { type } = b.length > 30 ? sizeOf(b) : {}
  if (type === 'image/png') return pngParts(b).map(([n]) => n).filter((n) => !PNG_PARTS.has(n))
  if (type === 'image/jpeg') return jpegParts(b).map(([n]) => n).filter(Boolean)
  if (type === 'image/webp') { const out = []; for (let at = 12; at + 8 <= b.length;) { const n = b.readUInt32LE(at + 4), name = b.toString('latin1', at, at + 4); if (!WEBP_PARTS.has(name)) out.push(name.trim()); at += 8 + n + (n & 1) } return out }
  if (type === 'image/x-icon') return Array.from({ length: b.readUInt16LE(4) }, (_, i) => { const r = 6 + i * 16, at = b.readUInt32LE(r + 12); return hiddenNotes(b.subarray(at, at + b.readUInt32LE(r + 8))) }).flat()
  if (type === 'image/svg+xml') { const s = b.toString('utf8'); return [[/<metadata[\s>]/i, 'a metadata block'], [/<!--/, 'a comment'], [/<\w+:(xmpmeta|RDF)|xmlns:(dc|cc|rdf|xmp|inkscape|sodipodi|sketch|figma|serif)=/i, 'a drawing program’s own notes'], [/<!ENTITY/i, 'an entity list']].filter(([re]) => re.test(s)).map(([, n]) => n) }
  return []
}
/** The same PNG or JPEG without its hidden notes. Nothing is drawn again, so every pixel stays as it was. */
export function withoutNotes(b) {
  const { type } = sizeOf(b)
  if (type === 'image/png') return Buffer.concat([b.subarray(0, 8), ...pngParts(b).filter(([n]) => PNG_PARTS.has(n)).map(([, from, to]) => b.subarray(from, to))])
  if (type === 'image/jpeg') { const parts = jpegParts(b), end = parts.at(-1)?.[2] ?? 2; return Buffer.concat([b.subarray(0, 2), ...parts.filter(([n]) => !n).map(([, from, to]) => b.subarray(from, to)), b.subarray(end)]) }
  throw new Error('hidden notes are taken out of a PNG or a JPEG only')
}
