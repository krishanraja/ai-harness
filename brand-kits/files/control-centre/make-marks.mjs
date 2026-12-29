// Draws the two logo files as shapes in one paint, from the mark's own drawing and the sizes the app's share card gives them.
// node make-marks.mjs <a checkout of control-center>
// The app's own mark file changes colour with the reader's setting, so it is not a logo file. These do not change.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { outline } from '../../../scripts/brand-kit/lib/font.mjs'

const here = (n) => fileURLToPath(new URL(n, import.meta.url)), app = process.argv[2]
if (!app) throw new Error('say where the app’s files are')
const mark = readFileSync(join(app, 'public/cc-mark.svg'), 'utf8'), card = readFileSync(join(app, 'scripts/generate-app-icons.mts'), 'utf8')
const [mx, my, mw, mh] = /viewBox="([^"]+)"/.exec(mark)[1].split(' ').map(Number), shapes = [...mark.matchAll(/<path d="[^"]+"\/>/g)].map((m) => m[0]).join('')
if ((shapes.match(/<path/g) ?? []).length !== 4) throw new Error('the mark is not four shapes any more')
const said = (re) => { const m = re.exec(card); if (!m) throw new Error(`the share card has no ${re}`); return Number(m[1]) }
const wide = said(/\.mark svg \{ display: block; width: (\d+)px/), gap = said(/gap: (\d+)px/), size = said(/font-size: (\d+)px/), track = said(/letter-spacing: (-[\d.]+)em/)
if (said(/font-weight: (\d+); font-size/) !== 600) throw new Error('the name is not set at 600 any more')
const n = (v) => +v.toFixed(3), svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(n).join(' ')}">${body}</svg>\n`

writeFileSync(here('control-centre-mark.svg'), svg([mx, my, mw, mh], `<g fill="#8fa8ff">${shapes}</g>`))

const font = readFileSync(here('Chivo-SemiBold.ttf')), is = outline(font, 'Control Centre', track), k = size / is.unit
const table = (tag) => { for (let i = 0; i < font.readUInt16BE(4); i++) { const r = 12 + i * 16; if (font.toString('latin1', r, r + 4) === tag) return font.readUInt32BE(r + 8) } }
const up = font.readInt16BE(table('hhea') + 4) * k, down = -font.readInt16BE(table('hhea') + 6) * k, tall = (wide / mw) * mh
const base = tall / 2 - size / 2 + (size - up - down) / 2 + up, x = wide + gap, ink = is.box.map((v) => v * k)
writeFileSync(here('control-centre-logo.svg'), svg([0, 0, x + ink[2], tall], `<g fill="#8fa8ff" transform="scale(${(wide / mw).toFixed(6)}) translate(${-mx} ${-my})">${shapes}</g><path fill="#f4f5f8" transform="translate(${n(x)} ${n(base)}) scale(${k.toFixed(6)})" d="${is.d}"/>`))
console.log({ wide: n(x + ink[2]), tall: n(tall), gap: n(gap + ink[0]) })
