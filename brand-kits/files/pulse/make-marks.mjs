// Draws Pulse's logos as shapes from the site's own numbers, so every file sits exactly as the header does on a desk.
// node make-marks.mjs <a checkout or an unpacked copy of fractionl-pulse>
// The sizes, gaps and tracking are read from src/pulse-look.css and the band mark from src/components/scale/icons.tsx.
// The word Pulse is B612 Bold's own outline. The Fractionl letters are fractionl-wordmark.svg beside this file: the nine
// letters of the brand's own 2025 vector file, F-logo-b&w-horizontal.pdf, unchanged. They match the picture the site uses.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { outline } from '../../../scripts/brand-kit/lib/font.mjs'

const here = (n) => fileURLToPath(new URL(n, import.meta.url)), site = process.argv[2]
if (!site) throw new Error('say where the site’s files are')
const css = readFileSync(join(site, 'src/pulse-look.css'), 'utf8'), icons = readFileSync(join(site, 'src/components/scale/icons.tsx'), 'utf8')
const rule = (sel) => { const m = new RegExp(`^\\${sel} \\{([^}]+)\\}`, 'm').exec(css); if (!m) throw new Error(`no ${sel}`); return (p) => { const v = new RegExp(`(?:^|; ?| )${p}: ([^;]+);`).exec(m[1]); if (!v) throw new Error(`${sel} sets no ${p}`); return v[1] } }
const brand = rule('.pl-brand'), word = rule('.pl-wordmark'), product = rule('.pl-product'), band = rule('.pl-bandmark')
const px = (v) => parseFloat(v) * (/rem$/.test(v) ? 16 : 1), n = (v) => +v.toFixed(3)
const tall = px(product('line-height')), size = px(product('font-size')), track = parseFloat(product('letter-spacing')), gap = px(product('gap'))
const [line] = product('border-left').split(' '), bw = px(band('width')), bh = px(band('height'))
const shapes = /className="pl-bandmark"[^>]*>([\s\S]*?)<\/svg>/.exec(icons)[1].trim().replace(/\s*\n\s*/g, '').replace(/ \/>/g, '/>').replace(/<(rect|circle)/g, '<$1 fill="currentColor"')

// The word Pulse, on the line the browser gives it: B612's own ascent and descent, centred in the line height.
const font = readFileSync(here('B612-Bold.ttf')), is = outline(font, 'Pulse', track), k = size / is.unit
const table = (tag) => { for (let i = 0; i < font.readUInt16BE(4); i++) { const r = 12 + i * 16; if (font.toString('latin1', r, r + 4) === tag) return font.readUInt32BE(r + 8) } }
const up = font.readInt16BE(table('hhea') + 4) * k, down = -font.readInt16BE(table('hhea') + 6) * k, base = (tall - up - down) / 2 + up
const pulse = (x) => `<path fill="currentColor" transform="translate(${n(x)} ${n(base)}) scale(${k.toFixed(6)})" d="${is.d}"/>`
const ink = is.box.map((v) => v * k), svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(n).join(' ')}">${body}</svg>\n`
const mark = (x) => `<g transform="translate(${n(x)} ${n((tall - bh) / 2)})">${shapes}</g>`

// The logo: the band mark and the word.
const top = base + ink[1], foot = base + ink[3], at = bw + gap
writeFileSync(here('pulse-logo.svg'), svg([0, top, at + ink[2], foot - top], mark(0) + pulse(at)))

// The header: Fractionl, the rule, the band mark and the word. The site's picture has one empty pixel round the letters.
const letters = readFileSync(here('fractionl-wordmark.svg'), 'utf8'), [lx, ly, lw] = /viewBox="([^"]+)"/.exec(letters)[1].split(' ').map(Number)
const png = readFileSync(join(site, 'src/assets/fractionl-logo-ink.png')), W = png.readUInt32BE(16), H = png.readUInt32BE(20), high = px(word('height')), one = high / H, wide = W * one, s = ((W - 2) * one) / lw
const x1 = wide + px(brand('gap')), x2 = x1 + px(line) + px(product('padding-left')), x3 = x2 + at
writeFileSync(here('pulse-with-fractionl.svg'), svg([one, 0, x3 + ink[2] - one, tall], `<g transform="translate(${n(one)} ${n((tall - high) / 2 + one)}) scale(${s.toFixed(6)}) translate(${-lx} ${-ly})">${letters.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</g><rect fill="currentColor" x="${n(x1)}" y="0" width="${px(line)}" height="${tall}"/>${mark(x2)}${pulse(x3)}`))
// Pulse by Fractionl, in one line of type: the words at the top of the share card, at the size, gap and tracking that card gives them.
const card = readFileSync(join(site, 'scripts/render-og-card.mjs'), 'utf8'), said = (re) => { const m = re.exec(card); if (!m) throw new Error(`the share card has no ${re}`); return m.slice(1).map(Number) }
const [cardGap, cardSize, cardTrack] = said(/\.brand\{[^}]*gap:(\d+)px;font-size:(\d+)px;line-height:1;font-weight:700;letter-spacing:(-?[\d.]+)em/), [cardWide, cardHigh] = said(/\.brand svg\{width:(\d+)px;height:(\d+)px/), [words] = said(/;word-spacing:(-?[\d.]+)em/)
const line2 = outline(font, 'Pulse by Fractionl', cardTrack, words), j = cardSize / line2.unit, rise = font.readInt16BE(table('hhea') + 4) * j, drop = -font.readInt16BE(table('hhea') + 6) * j
const grow = Math.min(cardWide / bw, cardHigh / bh), inset = (cardWide - bw * grow) / 2, foot2 = (cardSize - rise - drop) / 2 + rise, b2 = line2.box.map((v) => v * j), x4 = cardWide - inset + cardGap
writeFileSync(here('pulse-by-fractionl.svg'), svg([0, foot2 + b2[1], x4 + b2[2], b2[3] - b2[1]], `<g transform="translate(0 ${n((cardSize - bh * grow) / 2)}) scale(${n(grow)})">${shapes}</g><path fill="currentColor" transform="translate(${n(x4)} ${n(foot2)}) scale(${j.toFixed(6)})" d="${line2.d}"/>`))
console.log({ card: { mark: n(bw * grow), gap: n(x4 + b2[0] - bw * grow), wide: n(x4 + b2[2]), tall: n(b2[3] - b2[1]) } })
console.log({ base: n(base), pulse: [n(x3 + ink[0]), n(x3 + ink[2])], wide: n(x3 + ink[2]), logo: [n(at + ink[2]), n(foot - top)], top: n(top) })
