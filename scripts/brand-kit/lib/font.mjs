// Reads what a font file says it is (its own name table, never its file name), and turns a word into its outlines.
import { readFileSync } from 'node:fs'
import { brotliDecompressSync, inflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { pattern } from '../../fonts/font-rule.mjs'

const LISTS = JSON.parse(readFileSync(fileURLToPath(new URL('../../../skills/krish-design/references/fonts.json', import.meta.url)), 'utf8'))
const W2 = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'
const KNOWN = Array.from({ length: 63 }, (_, i) => W2.slice(i * 5, i * 5 + 4))

/** The tables of a TTF, OTF, WOFF or WOFF2 file, as { tag: bytes }. In WOFF2 the glyph tables stay packed; the rest are whole. */
function tables(b) {
  const sig = b.toString('latin1', 0, 4), out = {}
  if (sig === 'wOFF') {
    for (let i = 0; i < b.readUInt16BE(12); i++) {
      const r = 44 + i * 20, at = b.readUInt32BE(r + 4), packed = b.readUInt32BE(r + 8), full = b.readUInt32BE(r + 12)
      const raw = b.subarray(at, at + packed)
      out[b.toString('latin1', r, r + 4)] = packed < full ? inflateSync(raw) : raw
    }
    return { format: 'woff', out }
  }
  if (sig === 'wOF2') {
    let p = 48
    const base128 = () => { let n = 0, c; do { c = b[p++]; n = n * 128 + (c & 127) } while (c & 128); return n }
    const list = []
    for (let i = 0; i < b.readUInt16BE(12); i++) {
      const flags = b[p++]
      let tag = KNOWN[flags & 63]
      if ((flags & 63) === 63) { tag = b.toString('latin1', p, p + 4); p += 4 }
      const full = base128(), glyphs = tag === 'glyf' || tag === 'loca'
      const changed = glyphs ? flags >> 6 !== 3 : flags >> 6 !== 0
      list.push([tag, changed ? base128() : full])
    }
    const all = brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20)))
    let at = 0
    for (const [tag, len] of list) { out[tag] = all.subarray(at, at + len); at += len }
    return { format: 'woff2', out }
  }
  if (b.readUInt32BE(0) !== 0x00010000 && sig !== 'OTTO' && sig !== 'true') throw new Error('is not a TTF, OTF, WOFF or WOFF2 font')
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const r = 12 + i * 16, at = b.readUInt32BE(r + 8)
    out[b.toString('latin1', r, r + 4)] = b.subarray(at, at + b.readUInt32BE(r + 12))
  }
  return { format: sig === 'OTTO' ? 'otf' : 'ttf', out }
}

/** { family, menuFamily, printed, weight, style, format, axes, tall } as the file itself says. menuFamily is the name Office and Canva list. "tall" is the height of one line, as a share of the size, when nobody sets it: what 100% line spacing means on a slide. */
export function readFont(bytes) {
  const { format, out: t } = tables(bytes)
  if (!t.name || !t['OS/2']) throw new Error('has no name table, so nobody can say which font it is')
  const names = {}, n = t.name, base = n.readUInt16BE(4)
  for (let i = 0; i < n.readUInt16BE(2); i++) {
    const r = 6 + i * 12, platform = n.readUInt16BE(r), id = n.readUInt16BE(r + 6)
    const raw = Buffer.from(n.subarray(base + n.readUInt16BE(r + 10), base + n.readUInt16BE(r + 10) + n.readUInt16BE(r + 8)))
    const text = platform === 1 ? raw.toString('latin1') : raw.swap16().toString('utf16le')
    if (names[id] === undefined || (platform === 3 && n.readUInt16BE(r + 4) === 0x409)) names[id] = text
  }
  const axes = {}
  if (t.fvar) for (let i = 0, at = t.fvar.readUInt16BE(4), size = t.fvar.readUInt16BE(10); i < t.fvar.readUInt16BE(8); i++) {
    const r = at + i * size
    axes[t.fvar.toString('latin1', r, r + 4)] = [t.fvar.readInt32BE(r + 4) / 65536, t.fvar.readInt32BE(r + 12) / 65536]
  }
  // With no family name of its own (16), a web build calls itself "X Thin" or "X 16pt": the plain family is what people know.
  let family = (names[16] ?? names[1]).replace(/ (Variable|VF)$/i, '')
  if (!names[16]) for (const cut of [/ (Thin|ExtraLight|Light|Regular|Medium|SemiBold|Bold|ExtraBold|Black)$/i, / \d+pt$/]) family = family.replace(cut, '') || family
  return { family, menuFamily: names[1], printed: names[6], weight: t['OS/2'].readUInt16BE(4), style: t['OS/2'].readUInt16BE(62) & 1 ? 'italic' : 'normal', format, axes, tall: t.hhea && t.head ? (t.hhea.readInt16BE(4) - t.hhea.readInt16BE(6) + t.hhea.readInt16BE(8)) / t.head.readUInt16BE(18) : 1.2 }
}

const fold = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
/** A web cut of a font with an optical-size axis calls itself by the size it was cut from ("Newsreader 16pt 16pt"). */
const uncut = (s) => String(s ?? '').replace(/(\s+\d+pt)+$/i, '')
export const sameFamily = (a, b) => fold(uncut(a)) === fold(uncut(b))
/** 'never', 'banned' or null for a family name, read from Krish's list (krish-design/references/fonts.json). */
export function ruling(family) {
  const hit = (list) => list.some((f) => pattern(f).test(family) || pattern(f).test(family.replace(/([a-z])([A-Z])/g, '$1 $2')))
  return hit(LISTS.never) ? 'never' : hit(LISTS.banned) ? 'banned' : null
}

/** A word drawn from a static font's own outlines: { d, width, box }, in font units, y down, with the font's own kerning. */
export function outline(bytes, text, spacing = 0, words = 0) {
  const { format, out: t } = tables(bytes)
  if (!t.glyf || format === 'woff2') throw new Error('outlines are read from a static TTF or WOFF with TrueType shapes: name that file')
  if (t.fvar) throw new Error('is a variable font: name the static file of the weight the brand uses')
  const glyphOf = charMap(t.cmap), long = t.head.readUInt16BE(50) === 1, unit = t.head.readUInt16BE(18), metrics = t.hhea.readUInt16BE(34)
  const loc = (i) => (long ? t.loca.readUInt32BE(i * 4) : t.loca.readUInt16BE(i * 2) * 2)
  const box = [Infinity, Infinity, -Infinity, -Infinity]
  let x = 0, d = ''
  const ids = [...text].map((c) => { const g = glyphOf(c.codePointAt(0)); if (!g) throw new Error(`has no "${c}"`); return g })
  ids.forEach((g, i) => {
    if (i) x += kerning(t, ids[i - 1], g) + spacing * unit
    for (const ring of rings(t.glyf, loc, g)) d += trace(ring.map((p) => ({ ...p, x: p.x + x, y: -p.y })), box)
    x += t.hmtx.readUInt16BE(Math.min(g, metrics - 1) * 4) + (text[i] === ' ' ? words * unit : 0)
  })
  return { d, width: x, box, unit }
}

function charMap(c) {
  let best
  for (let i = 0; i < c.readUInt16BE(2); i++) {
    const at = c.readUInt32BE(8 + i * 8), kind = c.readUInt16BE(at)
    if (kind === 12) { best = at; break }
    if (kind === 4) best ??= at
  }
  if (best === undefined) throw new Error('has no character map this tool reads')
  if (c.readUInt16BE(best) === 12) return (u) => {
    for (let i = 0; i < c.readUInt32BE(best + 12); i++) { const r = best + 16 + i * 12, from = c.readUInt32BE(r); if (u >= from && u <= c.readUInt32BE(r + 4)) return c.readUInt32BE(r + 8) + u - from }
    return 0
  }
  const n = c.readUInt16BE(best + 6)
  return (u) => {
    for (let i = 0; i < n; i += 2) {
      if (u > c.readUInt16BE(best + 14 + i)) continue
      const from = c.readUInt16BE(best + 16 + n + i), delta = c.readUInt16BE(best + 16 + 2 * n + i), at = best + 16 + 3 * n + i, off = c.readUInt16BE(at)
      if (u < from) return 0
      const g = off ? c.readUInt16BE(at + off + (u - from) * 2) : u
      return g ? (g + delta) & 65535 : 0
    }
    return 0
  }
}

function rings(glyf, loc, g) {
  if (loc(g) === loc(g + 1)) return []
  const b = glyf.subarray(loc(g), loc(g + 1)), count = b.readInt16BE(0)
  let p = 10
  if (count < 0) {
    const out = []
    for (let more = true; more;) {
      const flags = b.readUInt16BE(p), child = b.readUInt16BE(p + 2)
      p += 4
      if (!(flags & 2)) throw new Error('joins its shapes in a way this tool does not read')
      const [dx, dy] = flags & 1 ? [b.readInt16BE(p), b.readInt16BE(p + 2)] : [b.readInt8(p), b.readInt8(p + 1)]
      p += flags & 1 ? 4 : 2
      let m = [1, 0, 0, 1]
      const f = () => { const v = b.readInt16BE(p) / 16384; p += 2; return v }
      if (flags & 8) { const s = f(); m = [s, 0, 0, s] } else if (flags & 64) m = [f(), 0, 0, f()]
      else if (flags & 128) m = [f(), f(), f(), f()]
      out.push(...rings(glyf, loc, child).map((r) => r.map((q) => ({ on: q.on, x: q.x * m[0] + q.y * m[2] + dx, y: q.x * m[1] + q.y * m[3] + dy }))))
      more = Boolean(flags & 32)
    }
    return out
  }
  const ends = Array.from({ length: count }, (_, i) => b.readUInt16BE(p + i * 2))
  p += count * 2
  p += 2 + b.readUInt16BE(p)
  const total = ends.at(-1) + 1, flags = []
  while (flags.length < total) { const f = b[p++]; flags.push(f); if (f & 8) for (let n = b[p++]; n; n--) flags.push(f) }
  const axis = (short, same) => { let v = 0; return flags.map((f) => { if (f & short) v += f & same ? b[p++] : -b[p++]; else if (!(f & same)) { v += b.readInt16BE(p); p += 2 } return v }) }
  const xs = axis(2, 16), ys = axis(4, 32)
  let from = 0
  return ends.map((end) => { const r = []; for (; from <= end; from++) r.push({ x: xs[from], y: ys[from], on: Boolean(flags[from] & 1) }); return r })
}

function trace(ring, box) {
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, on: true })
  const at = (p) => { box[0] = Math.min(box[0], p.x); box[1] = Math.min(box[1], p.y); box[2] = Math.max(box[2], p.x); box[3] = Math.max(box[3], p.y); return `${+p.x.toFixed(2)} ${+p.y.toFixed(2)}` }
  const pts = []
  ring.forEach((p, i) => { const prev = ring.at(i - 1); if (!p.on && !prev.on) pts.push(mid(prev, p)); pts.push(p) })
  const start = pts.findIndex((p) => p.on), run = [...pts.slice(start), ...pts.slice(0, start + 1)]
  let d = `M${at(run[0])}`
  for (let i = 1; i < run.length; i++) d += run[i].on ? `L${at(run[i])}` : `Q${at(run[i])} ${at(run[++i])}`
  return `${d}Z`
}

/** Pair kerning from GPOS (or the old kern table), default script. */
function kerning(t, left, right) {
  const g = t.GPOS
  if (!g) return 0
  const cover = (at) => {
    const n = g.readUInt16BE(at + 2)
    if (g.readUInt16BE(at) === 1) { for (let i = 0; i < n; i++) if (g.readUInt16BE(at + 4 + i * 2) === left) return i } else for (let i = 0; i < n; i++) { const r = at + 4 + i * 6; if (left >= g.readUInt16BE(r) && left <= g.readUInt16BE(r + 2)) return g.readUInt16BE(r + 4) + left - g.readUInt16BE(r) }
    return -1
  }
  const classOf = (at, id) => {
    if (g.readUInt16BE(at) === 1) { const i = id - g.readUInt16BE(at + 2); return i >= 0 && i < g.readUInt16BE(at + 4) ? g.readUInt16BE(at + 6 + i * 2) : 0 }
    for (let i = 0; i < g.readUInt16BE(at + 2); i++) { const r = at + 4 + i * 6; if (id >= g.readUInt16BE(r) && id <= g.readUInt16BE(r + 2)) return g.readUInt16BE(r + 4) }
    return 0
  }
  const bits = (v) => { let n = 0; for (; v; v &= v - 1) n++; return n }
  const features = g.readUInt16BE(6), lookups = g.readUInt16BE(8), wanted = new Set()
  for (let i = 0; i < g.readUInt16BE(features); i++) {
    const r = features + 2 + i * 6
    if (g.toString('latin1', r, r + 4) !== 'kern') continue
    const f = features + g.readUInt16BE(r + 4)
    for (let k = 0; k < g.readUInt16BE(f + 2); k++) wanted.add(g.readUInt16BE(f + 4 + k * 2))
  }
  for (const i of wanted) {
    const look = lookups + g.readUInt16BE(lookups + 2 + i * 2)
    for (let k = 0; k < g.readUInt16BE(look + 4); k++) {
      let s = look + g.readUInt16BE(look + 6 + k * 2), kind = g.readUInt16BE(look)
      if (kind === 9) { kind = g.readUInt16BE(s + 2); s += g.readUInt32BE(s + 4) }
      if (kind !== 2) continue
      const c = cover(s + g.readUInt16BE(s + 2))
      if (c < 0) continue
      const one = g.readUInt16BE(s + 4), size = 2 * (bits(one) + bits(g.readUInt16BE(s + 6))), skip = 2 * bits(one & 3)
      const advance = (at) => (one & 4 ? g.readInt16BE(at + skip) : 0)
      if (g.readUInt16BE(s) === 1) {
        const set = s + g.readUInt16BE(s + 10 + c * 2)
        for (let j = 0; j < g.readUInt16BE(set); j++) { const r = set + 2 + j * (2 + size); if (g.readUInt16BE(r) === right) return advance(r + 2) }
      } else {
        const a = classOf(s + g.readUInt16BE(s + 8), left), b = classOf(s + g.readUInt16BE(s + 10), right)
        return advance(s + 16 + (a * g.readUInt16BE(s + 14) + b) * size)
      }
    }
  }
  return 0
}
