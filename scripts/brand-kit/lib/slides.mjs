// Opens a finished PowerPoint file, changes it the way a person would, and says where every line of words lands once it is drawn.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { zip } from './pptx.mjs'

export function unzip(buf) {
  const files = new Map(); let at = buf.length - 22
  while (buf.readUInt32LE(at) !== 0x06054b50) at--
  let n = buf.readUInt16LE(at + 10), p = buf.readUInt32LE(at + 16)
  while (n--) {
    const how = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), h = buf.readUInt32LE(p + 42), name = buf.toString('utf8', p + 46, p + 46 + nl)
    const start = h + 30 + buf.readUInt16LE(h + 26) + buf.readUInt16LE(h + 28), raw = buf.subarray(start, start + size)
    files.set(name, how ? inflateRawSync(raw) : raw); p += 46 + nl + el + cl
  }
  return files
}
const plain = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const PX = 9525

/** Every piece on a slide, in the order it is drawn: its place in pixels, its name, its group, its fill and its words. */
export function pieces(xml) {
  const out = []
  let group
  for (const m of xml.matchAll(/<p:grpSp>[\s\S]*?<p:cNvPr id="\d+" name="([^"]*)"|<\/p:grpSp>|<p:(sp|pic)>[\s\S]*?<\/p:\2>/g)) {
    if (m[1] !== undefined) { group = plain(m[1]); if (!/<p:(sp|pic)>/.test(m[0])) continue }
    if (m[0] === '</p:grpSp>') { group = undefined; continue }
    const raw = m[0].slice(Math.max(0, m[0].search(/<p:(sp|pic)>/))), place = /<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"/.exec(raw)
    if (!place) continue
    const [x, y, w, h] = place.slice(1).map((v) => Number(v) / PX), spPr = /<p:spPr>[\s\S]*?<\/p:spPr>/.exec(raw)?.[0] ?? '', line = spPr.indexOf('<a:ln')
    const body = /<p:txBody>[\s\S]*<\/p:txBody>/.exec(raw)?.[0], text = body && [...body.matchAll(/<a:p>[\s\S]*?<\/a:p>/g)].map((p) => [...p[0].matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((t) => plain(t[1])).join('')).join('\n')
    const outline = [...spPr.matchAll(/<a:pt x="(-?\d+)" y="(-?\d+)"\/>/g)].map((p) => [x + Number(p[1]) / PX, y + Number(p[2]) / PX])
    out.push({ raw, x, y, w, h, group, name: plain(/<p:cNvPr id="\d+" name="([^"]*)"/.exec(raw)[1]), kind: m[2] ?? 'sp', fill: /<a:solidFill><a:srgbClr val="([0-9A-F]{6})"/.exec(spPr.slice(0, line < 0 ? undefined : line))?.[1], guide: /prstDash/.test(spPr), round: /prst="ellipse"/.test(spPr), outline: outline.length ? outline : null, text: body ? text : undefined, hands: new Set([...(body ?? '').matchAll(/(<a:rPr[\s\S]*?<\/a:rPr>)<a:t>[^<]/g)].map((r) => r[1])).size, size: Number(/ sz="(\d+)"/.exec(body ?? '')?.[1] ?? 0) / 75, font: /<a:rPr[^>]* b="\d"/.exec(body ?? '')?.[0].slice(-1) + (/<a:latin typeface="([^"]*)"/.exec(body ?? '')?.[1] ?? ''), colour: /<a:rPr[^>]*><a:solidFill><a:srgbClr val="([0-9A-F]{6})"/.exec(body ?? '')?.[1] })
  }
  return out
}
export const groundOf = (xml) => /<p:bg><p:bgPr><a:solidFill><a:srgbClr val="([0-9A-F]{6})"/.exec(xml)?.[1]
export const noteOf = (files, n) => [...(files.get(`ppt/notesSlides/notesSlide${n}.xml`)?.toString('utf8') ?? '').matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((t) => plain(t[1])).join('\n')

/** New words in a box as PowerPoint stores them when somebody types over the old ones. */
export function retype(raw, text) {
  const paras = [...raw.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)], pPr = /<a:pPr[\s\S]*?<\/a:pPr>/.exec(paras[0][1])?.[0] ?? '', runs = [...paras[0][1].matchAll(/<a:r>(<a:rPr[\s\S]*?<\/a:rPr>)<a:t>([^<]*)<\/a:t><\/a:r>/g)]
  // PowerPoint gives words typed over others the setting of the first letter that was there, and only that one.
  const line = (t) => `<a:p>${pPr}<a:r>${runs[0][1]}<a:t>${safe(t)}</a:t></a:r></a:p>`
  return raw.slice(0, paras[0].index) + String(text).split('\n').map(line).join('') + raw.slice(paras.at(-1).index + paras.at(-1)[0].length)
}
/** Moves, resizes, recolours or takes away. Each is what a hand does in PowerPoint: a new size changes the size of the letters and nothing else. */
export function change(raw, { text, size, fill, colour, bold, fixed, x, y, w, h, dx = 0, dy = 0 }) {
  let out = text === undefined ? raw : retype(raw, text)
  if (size) out = out.replace(/ sz="\d+"/g, ` sz="${Math.round(size * 100)}"`)
  if (colour) out = out.replace(/(<a:rPr[^>]*><a:solidFill><a:srgbClr val=")[0-9A-F]{6}/g, `$1${colour}`)
  if (fixed) out = out.replace('<a:normAutofit/>', '<a:noAutofit/>')
  if (bold !== undefined) out = out.replace(/(<a:rPr[^>]*) b="[01]"/g, `$1 b="${bold ? 1 : 0}"`)
  if (fill) out = out.replace(/(<p:spPr>[\s\S]*?<a:solidFill><a:srgbClr val=")[0-9A-F]{6}/, `$1${fill}`)
  return out.replace(/<a:off x="(-?\d+)" y="(-?\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"/, (_, a, b, c, d) => `<a:off x="${Math.round(((x ?? Number(a) / PX) + dx) * PX)}" y="${Math.round(((y ?? Number(b) / PX) + dy) * PX)}"/><a:ext cx="${Math.round((w ?? Number(c) / PX) * PX)}" cy="${Math.round((h ?? Number(d) / PX) * PX)}"`)
}

/** What a person adds: a new shape as PowerPoint makes one, and a new text box with nothing set on it. */
export const added = (x, y, w, h) => `<p:sp><p:nvSpPr><p:cNvPr id="901" name="New shape"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x * PX)}" y="${Math.round(y * PX)}"/><a:ext cx="${Math.round(w * PX)}" cy="${Math.round(h * PX)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:style><a:lnRef idx="0"><a:schemeClr val="accent1"/></a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></p:style><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-GB"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="902" name="New text"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x * PX)}" y="${Math.round((y + h) * PX)}"/><a:ext cx="${Math.round(w * PX)}" cy="${Math.round(h * PX)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB"/><a:t>New words</a:t></a:r></a:p></p:txBody></p:sp>`

/** Puts one slide, changed, back into a file of its own with that slide alone in it. */
export function alone(files, n, xml) {
  const out = new Map(files)
  out.set(`ppt/slides/slide${n}.xml`, Buffer.from(xml))
  const deck = out.get('ppt/presentation.xml').toString('utf8'), links = out.get('ppt/_rels/presentation.xml.rels').toString('utf8'), id = [...links.matchAll(/<Relationship [^>]*>/g)].map((m) => m[0]).find((l) => l.includes(`slides/slide${n}.xml`)).match(/Id="([^"]+)"/)[1]
  out.set('ppt/presentation.xml', Buffer.from(deck.replace(/<p:sldId id="\d+" r:id="(rId\d+)"\/>/g, (m, r) => (r === id ? m : ''))))
  return zip([...out])
}
/** The same slide with each text box in a colour of its own, so a line on the drawn page can be told by its colour. */
export const tagged = (raw, i) => raw.replace(/(<a:rPr[^>]*><a:solidFill><a:srgbClr val=")[0-9A-F]{6}/g, `$1${(0x100000 + i * 0x101).toString(16).toUpperCase().padStart(6, '0')}`)
export const tagOf = (hex) => { const n = parseInt(hex.replace('#', ''), 16) - 0x100000; return n >= 0 && n % 0x101 === 0 ? n / 0x101 : -1 }

/** Draws many files at once, with the kit's own fonts and the computer's for whatever they lack. */
export function draw(list, fonts, work) {
  mkdirSync(join(work, 'pdf'), { recursive: true })
  const conf = join(work, 'fonts.conf')
  writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${safe(fonts)}</dir><dir>/usr/share/fonts</dir><cachedir>${safe(join(work, 'cache'))}</cachedir></fontconfig>`)
  for (let i = 0; i < list.length; i += 40) execFileSync('soffice', ['--headless', `-env:UserInstallation=file://${join(work, 'office')}`, '--convert-to', 'pdf', '--outdir', join(work, 'pdf'), ...list.slice(i, i + 40)], { env: { ...process.env, FONTCONFIG_FILE: conf }, stdio: 'ignore', timeout: 600_000 })
  return list.map((f) => { const pdf = join(work, 'pdf', basename(f).replace(/\.pptx$/, '.pdf')); if (!existsSync(pdf)) throw new Error(`LibreOffice drew nothing for ${basename(f)}`); return pdf })
}
/**
 * How tall this computer's LibreOffice draws one line of each font, beside what the font itself says: { name: share }. Some builds give every font the same
 * line. A share of a line then lands somewhere else than in a program that asks the font, so "asked" sets it to what the font says before anything is drawn.
 */
export function shares(faces, path, work) {
  const { files, width, slides: [s] } = readSlides(path), at = join(work, 'probe'); mkdirSync(at, { recursive: true })
  const text = (name) => `<p:sp><p:nvSpPr><p:cNvPr id="5" name="a"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="9000000" cy="5000000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0"/><a:lstStyle/>${['One', 'Two'].map((t) => `<a:p><a:r><a:rPr lang="en-GB" sz="3000"><a:latin typeface="${safe(name)}"/></a:rPr><a:t>${t}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`
  const list = faces.map((f, i) => { const to = join(at, `probe-${i}.pptx`); writeFileSync(to, alone(files, s.n, s.xml.replace(/<p:(sp|pic|grpSp)>[\s\S]*<\/p:\1>/, () => text(f.name)))); return to }), pdfs = draw(list, dirname(faces[0].path), work)
  return new Map(faces.map((f, i) => { const l = linesOf(pdfs[i], width); return [f.name, l.length === 2 ? f.tall / ((l[1].bottom - l[0].bottom) / 40) : 1] }))
}
export const asked = (xml, share) => xml.replace(/<a:p>[\s\S]*?<\/a:p>/g, (p) => { const k = share.get(plain(/<a:latin typeface="([^"]*)"/.exec(p)?.[1] ?? '')) ?? 1; return p.replace(/<a:spcPct val="(\d+)"\/>/, (_, v) => `<a:spcPct val="${Math.round(Number(v) * k)}"/>`) })
/** The rows of words on a page, each as one run of letters with no spaces, and where it stands. */
export const rowsIn = (lines) => { const out = []; for (const a of lines.toSorted((p, q) => p.bottom - q.bottom || p.left - q.left)) { const r = out.find((o) => Math.abs(o.bottom - a.bottom) < 3 && a.left - o.right < (a.bottom - a.top) * 0.9 && a.left >= o.left); if (r) { r.text += a.text; r.right = Math.max(r.right, a.right) } else out.push({ ...a }) } return out.map((r) => ({ ...r, text: r.text.replace(/\s+/g, '') })) }
/** One page of a PDF, in a file of its own. */
export const pageOf = (pdf, n, to) => { execFileSync('pdfseparate', ['-f', String(n), '-l', String(n), pdf, to], { stdio: 'ignore' }); return to }

/** Every line of words on the one page of a PDF: where it is, in the slide's own pixels, its font and its colour. */
export function linesOf(pdf, width) {
  const xml = execFileSync('pdftohtml', ['-xml', '-i', '-hidden', '-nodrm', '-stdout', '-fontfullname', '-zoom', '4', pdf], { maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8')
  const page = /<page [^>]*width="(\d+)"/.exec(xml), k = width / Number(page[1]), fonts = new Map([...xml.matchAll(/<fontspec id="(\d+)" size="(-?\d+)" family="([^"]*)" color="([^"]*)"/g)].map((f) => [f[1], { family: f[3].replace(/^[A-Z]{6}\+/, ''), colour: f[4] }]))
  return [...xml.matchAll(/<text top="(-?\d+)" left="(-?\d+)" width="(-?\d+)" height="(-?\d+)" font="(\d+)">([\s\S]*?)<\/text>/g)].map((m) => ({ top: Number(m[1]) * k, left: Number(m[2]) * k, right: (Number(m[2]) + Number(m[3])) * k, bottom: (Number(m[1]) + Number(m[4])) * k, ...fonts.get(m[5]), text: plain(m[6].replace(/<[^>]*>/g, '')) })).filter((l) => l.text.trim())
}
/** Where the ink of each tagged box really is on the drawn page: ask for a box and two heights, and get the edges of what was drawn between them. */
export function inkOf(pdf) {
  const ppm = execFileSync('pdftoppm', ['-r', '96', '-aa', 'no', '-aaVector', 'no', pdf], { maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }), head = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0, 40).toString('latin1')), w = Number(head[1]), h = Number(head[2]), rows = new Map()
  for (let at = head[0].length, y = 0; y < h; y++) for (let x = 0; x < w; x++, at += 3) if (ppm[at] === 0x10 && ppm[at + 1] === ppm[at + 2]) { const box = rows.get(ppm[at + 1]) ?? rows.set(ppm[at + 1], new Map()).get(ppm[at + 1]), r = box.get(y); if (r) r[1] = x; else box.set(y, [x, x]) }
  return (i, top, bottom) => { const q = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }; for (const [y, [a, b]] of rows.get(i) ?? []) if (y >= top - 1 && y <= bottom) { q.left = Math.min(q.left, a); q.right = Math.max(q.right, b + 1); q.top = Math.min(q.top, y); q.bottom = Math.max(q.bottom, y + 1) } return q.right > 0 ? q : null }
}
/** The colour of one point of a drawn page. */
export function pointOf(pdf, x, y, width) {
  const ppm = execFileSync('pdftoppm', ['-r', '24', '-aa', 'no', pdf], { maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }), head = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0, 40).toString('latin1')), w = Number(head[1]), k = w / width, at = head[0].length + (Math.floor(y * k) * w + Math.floor(x * k)) * 3
  return [...ppm.subarray(at, at + 3)].map((v) => v.toString(16).padStart(2, '0')).join('')
}
export const readSlides = (path) => { const files = unzip(readFileSync(path)), deck = files.get('ppt/presentation.xml').toString('utf8'), size = /<p:sldSz cx="(\d+)" cy="(\d+)"/.exec(deck); return { files, width: Number(size[1]) / PX, height: Number(size[2]) / PX, slides: [...files.keys()].filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).map((f) => Number(/\d+/.exec(f.slice(16))[0])).sort((a, b) => a - b).map((n) => ({ n, xml: files.get(`ppt/slides/slide${n}.xml`).toString('utf8'), note: noteOf(files, n) })) } }
