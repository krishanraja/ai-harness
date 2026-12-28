// How many letters fit in each place on a slide: measured by the builder, said in the slide's own note, and read back from the finished file by used.mjs.
import { curly } from './words.mjs'

/**
 * What a length is measured with: ordinary sentences, and two sets of words as wide as real ones come, with many capitals, W and M. A length is safe only
 * when all of them fit, so the one a note gives holds for any words somebody is likely to write.
 */
export const SAMPLES = [
  'Machines now make more of the work we measure and mark. Whoever owns the number must show how it was made, and when. ',
  'The answer you want is often hidden in plain sight today, so ask who wrote it down and what they left out of it. ',
  'Somebody wrote down what happened and when it changed, which means we can compare one month with the month before. ',
  'Which company would you ask before a meeting on Monday? Name the one you know, and then name the one you wish you knew. ',
]
export const WIDE = [
  'Warm women swim among wild mammoths, whom we meet most mornings when we walk. Mum went home with my own warm wool. ',
  'Who Made Wembley Warm? Most Women Know Mark Wood, Emma Moore And Max Gomm Of Woking, Who Won More Medals On Mondays. ',
]
/** The same words, begun at three places, because somebody's line can begin with any of them. */
export const turns = (sample) => [0, 1, 2].map((n) => { const at = n && sample.indexOf(' ', Math.round((sample.length * n) / 3)) + 1; return sample.slice(at) + sample.slice(0, at) })
export const cut = (sample, n) => sample.repeat(Math.ceil(n / sample.length) + 1).slice(0, n).replace(/ $/, 's')
const START = 'Safe lengths, counting spaces. Every one was tried with wide letters.', END = 'A longer line may still fit if its letters are narrow, so look at the slide before you save it.'

/** The first words of a box, enough to find it by. */
export const called = (text) => { const line = curly(text).split('\n').find((l) => l.trim()) ?? '', words = line.split(' '); let out = words.shift(); while (words.length && `${out} ${words[0]}`.length <= 24) out += ` ${words.shift()}`; return out.replace(/[\s,;:.]+$/, '') }

/** Which boxes a person types in. A figure, a grouped piece and the words the brand never changes are left out. */
export const typed = (slide, keep = []) => slide.boxes.filter((b) => b.text !== undefined && !b.group && !b.still && !b.aside && /[a-z]{2}/i.test(b.text) && !keep.some((r) => new RegExp(r).test(b.text)))

/** From the top of a box down to the next thing below it, in pixels, and never past the box itself. */
function tall(b, slide) {
  const below = slide.boxes.filter((o) => o !== b && o.y > b.y + b.size * 0.5 && o.x < b.x + b.w - 2 && o.x + o.w > b.x + 2 && !(o.guide)).map((o) => o.y - b.y)
  return Math.min(b.h, slide.height - b.y, ...below)
}

/** Runs in the page: the longest line of each sample that a width takes, or the most letters that wrap onto so many lines. */
function fits({ asks, samples }) {
  const c = document.createElement('canvas').getContext('2d')
  return asks.map(({ font, letters, width, rows, flows }) => {
    c.font = font; c.letterSpacing = letters;
    const wide = (t) => c.measureText(t).width
    const lines = (t) => { let n = 1, on = ''; for (const w of t.split(' ')) { const next = on ? `${on} ${w}` : w; if (wide(next) > width && on) { n++; on = w } else on = next } return n }
    const ok = (t) => (flows ? lines(t) <= rows : wide(t) <= width)
    return Math.min(...samples.map((s) => { const long = s.repeat(12); let n = 1; while (n < long.length && ok(long.slice(0, n + 1).replace(/ $/, 's'))) n++; return n }))
  })
}

/** Runs in the page: how wide each figure is at 100 pixels. */
function widths({ font, kinds }) { const c = document.createElement('canvas').getContext('2d'); c.font = font; return kinds.map((list) => list.map((t) => c.measureText(t).width)) }

/** Measures every place for words in a deck and writes it on each box as "room": { rows, letters, flows }. */
export async function measure(deck, press, page, keep) {
  const asks = [], boxes = []
  /** One place at one size. The space between letters is a fixed amount in a slide, so it stays what it was when somebody makes the type smaller. */
  const ask = (b, s, size, smaller) => {
    const line = size * (b.line ?? 1.2), now = b.text.split('\n').length, flows = now === 1 && b.h > line * 1.7
    const room = Math.floor((tall(b, { ...s, height: deck.height }) + line * 0.2) / line), rows = smaller ? Math.max(1, room) : b.rows ?? Math.max(now, room)
    boxes.push([b, rows, flows && rows > 1, smaller && Math.round(size * 0.75)])
    asks.push({ font: `${b.face.italic ? 'italic ' : ''}${b.face.weight} ${size}px ${b.face.swap ? `'${b.face.swap.as}', ` : ''}'${b.face.family}'`, letters: `${(b.letters ?? 0) * b.size}px`, width: b.w * 0.975, rows, flows: flows && rows > 1 })
  }
  for (const s of deck.slides) for (const b of typed(s, keep)) { ask(b, s, b.size); for (const points of b.smaller ?? []) ask(b, s, points / 0.75, true) }
  const giant = deck.slides.flatMap((s) => s.boxes.filter((b) => b.figures))
  for (const b of giant) { const at = await press.ask(page(`<p style="font:${b.face.weight} 100px '${b.face.family}'">x</p>`), widths, { font: `${b.face.weight} 100px '${b.face.family}'`, kinds: b.figures.map(([, list]) => list) })
    // The space between letters is a fixed amount in a slide, so it is counted at the full size. The narrowest room of a kind decides for all of it.
    b.sizes = b.figures.map(([kind, list], i) => [kind, Math.floor(Math.min(b.size, ...list.map((t, n) => (b.w * 0.97 - (b.letters ?? 0) * b.size * t.length) / at[i][n] * 100)) * 0.75)]) }
  if (!asks.length) return
  const got = await press.ask(page(asks.map((a) => `<p style="font:${a.font.replace(/"/g, '')}">x</p>`).join('')), fits, { asks, samples: [...SAMPLES, ...WIDE].flatMap(turns) })
  boxes.forEach(([b, rows, flows, points], i) => { const is = { rows, letters: got[i], flows, ...(points ? { points } : {}) }; if (points) b.room.smaller.push(is); else b.room = { ...is, smaller: [] } })
}

const how = ({ rows, letters, flows, points }) => `${points ? `At ${points} points: ` : ''}${flows ? `${letters} letters in all, on up to ${rows} lines` : `${rows} line${rows > 1 ? 's' : ''} of ${letters} letters`}.`

/** A sample longer than the length its own note promises fits because its letters are narrow. Somebody reading the note should not have to guess that. */
const longer = ({ text, room }) => { const lines = text.split('\n').map((l) => l.trim().length), n = room.flows ? text.trim().length : Math.max(...lines); return n > room.letters ? ` The words there now have ${n}${room.flows || lines.length === 1 ? '' : ' in a line'}, and fit because their letters are narrow.` : '' }

/** The lengths of one slide, as its note says them, a line to a place. Places that are alike and stand in one row or one column are said once. */
export function said(slide) {
  const groups = []
  for (const b of slide.boxes.filter((x) => x.room)) {
    const all = [b.room, ...(b.room.smaller ?? [])].map(how).join(' ')
    const like = groups.find((g) => g.how === all && g.first.size === b.size && g.first.face.family === b.face.family && g.first.face.weight === b.face.weight && g.name !== called(b.text) && (g.first.x === b.x || g.first.y === b.y))
    if (like) like.count++
    else groups.push({ how: all, first: b, name: called(b.text), count: 1 })
  }
  const figures = slide.boxes.filter((b) => b.sizes).map((b) => `A longer figure than “${b.text}” gets smaller by itself, on one line. If your program does not do that, set the size yourself: ${b.sizes.map(([kind, points]) => `${kind}: ${points}`).join('; ')} points.`)
  return [...figures, groups.length ? [START, ...groups.map((g) => `${g.first.name ? `${g.first.name}, now ` : ''}“${g.name}”${g.count > 1 ? `, and ${g.count - 1} more like it` : ''}: ${g.how}${longer(g.first)}`), END].join('\n') : ''].filter(Boolean).join('\n')
}

/** A length or a size that somebody typed into a note by hand, which nobody measured. */
export const unmeasured = (note) => /\b\d+ (letters|characters)\b|\b(to|at) \d+ points\b/i.exec(note ?? '')?.[0]

/** Reads the lengths back out of a note. */
export function heard(note) {
  const at = note.indexOf(START)
  if (at < 0) return null
  return note.slice(at + START.length).split('\n').flatMap((l) => {
    const m = /^(?:.+, now )?“([^”]+)”(?:, and (\d+) more like it)?: (.*)$/.exec(l.trim())
    if (!m) return []
    const [first, ...smaller] = [...m[3].matchAll(/(?:At (\d+) points: )?(?:(\d+) letters in all, on up to (\d+) lines|(\d+) lines? of (\d+) letters)\./g)].map(([, points, all, on, rows, each]) => ({ rows: Number(on ?? rows), letters: Number(all ?? each), flows: !!all, ...(points ? { points: Number(points) } : {}) }))
    return [{ name: m[1], count: 1 + Number(m[2] ?? 0), ...first, ...(smaller.length ? { smaller } : {}) }]
  })
}
