// A real Code 128 barcode, from the bar widths in the brand's own code, so the drawing in the kit is the one its site draws.
import { outline } from './font.mjs'

const n = (v) => +v.toFixed(4)
/**
 * from: { text, patterns, stop, start, quiet, tall, letters? }. "patterns", "stop", "start" and "quiet" say where the widths are read
 * from: one string of digits for each symbol, the stop pattern, the number of the start symbol, and the white margin in bars.
 * "tall" is the height, in the same units as the bars. "letters" spells the address underneath, one letter to a column,
 * as outlines of a static font file: { font, size, gap }.
 */
export async function code128({ text, patterns, stop, start, quiet, tall, letters }, sources) {
  const widths = await sources.value({ ...patterns, all: true }), first = Number(await sources.value(start)), margin = Number(await sources.value(quiet))
  if (widths.length !== 106 || widths.some((w) => !/^[1-4]{6}$/.test(w))) throw new Error(`${patterns.code} does not hold the 106 bar patterns`)
  if (!(margin >= 10)) throw new Error('a barcode needs a white margin of ten bars each side')
  const values = [...text].map((c) => c.codePointAt(0) - 32)
  if (!values.length || values.some((v) => v < 0 || v > 94)) throw new Error(`"${text}" cannot be a barcode`)
  const sum = values.reduce((s, v, i) => s + v * (i + 1), first) % 103, all = [first, ...values, sum].map((v) => widths[v]).join('') + (await sources.value(stop))
  let x = margin, bars = ''
  for (const [i, w] of [...all].entries()) { if (i % 2 === 0) bars += `<rect x="${x}" y="0" width="${w}" height="${tall}"/>`; x += Number(w) }
  const wide = x + margin
  let spelled = '', high = tall
  if (letters) {
    const { bytes } = await sources.file(letters.font), column = (wide - 2 * margin) / text.length
    high = tall + letters.gap + letters.size
    spelled = [...text].map((c, i) => { const g = outline(bytes, c), s = letters.size / g.unit; return `<path transform="translate(${n(margin + column * (i + 0.5) - (g.width * s) / 2)} ${n(tall + letters.gap + letters.size * 0.76)}) scale(${n(s)})" d="${g.d}"/>` }).join('')
  }
  // The white is part of the drawing: a barcode with no white round it does not scan.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}"><rect fill="#ffffff" x="0" y="0" width="${wide}" height="${high}"/><g fill="currentColor" shape-rendering="crispEdges">${bars}</g>${spelled && `<g fill="currentColor">${spelled}</g>`}</svg>`
}
