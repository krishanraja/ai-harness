#!/usr/bin/env node
/**
 * The brand-kit builder, proved on an invented brand (scripts/brand-kit/fixture) that is never uploaded.
 *
 *   node scripts/test-brand-kit.mjs                 everything that needs no browser: what CI runs
 *   node scripts/test-brand-kit.mjs --browser       the same, then the whole kit, pictures and PDFs included
 *   node scripts/test-brand-kit.mjs --browser --keep <folder>    leaves that kit there to look at
 */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, check, index, KIT, prove, safeBox } from './brand-kit/build.mjs'
import { components, page, readable, setOf } from './brand-kit/components.mjs'
import { code128 } from './brand-kit/lib/barcode.mjs'
import { bytes, contrast, hex, parseColour, tenth } from './brand-kit/lib/colour.mjs'
import { lengthOf, resolveVars, rulesOf, scopeOf, stepsOf } from './brand-kit/lib/css.mjs'
import { outline, readFont, ruling, sameFamily } from './brand-kit/lib/font.mjs'
import { drawing, variant } from './brand-kit/lib/mark.mjs'
import { rangeOf } from './brand-kit/lib/tokens.mjs'
import { pick } from './brand-kit/lib/pick.mjs'
import { hiddenNotes, sizeOf, withoutNotes } from './brand-kit/lib/picture.mjs'
import { pptx, slidePages } from './brand-kit/lib/pptx.mjs'
import { sha256 } from './brand-kit/lib/source.mjs'
import { signed, steady, trimmed } from './brand-kit/lib/press.mjs'
import { called, heard, said, turns, typed, unmeasured, WIDE } from './brand-kit/lib/room.mjs'
import { added, change, pieces as piecesOf, tagged, tagOf, unzip } from './brand-kit/lib/slides.mjs'
import { faultsOf, nav as useNav, slides as useSlides, web as useWeb } from './brand-kit/used.mjs'
import { american, curly, HEADINGS, introduced, listed, straight, untidy } from './brand-kit/lib/words.mjs'

const HERE = dirname(fileURLToPath(import.meta.url)), FIXTURE = join(HERE, 'brand-kit/fixture')
const BROWSER = process.argv.includes('--browser'), KEEP = process.argv.includes('--keep') && resolve(process.argv[process.argv.indexOf('--keep') + 1])
let passed = 0, failed = 0
const test = (name, ok, got) => { if (ok) passed++; else failed++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok || got === undefined ? '' : `\n      got ${String(got).slice(0, 600)}`}`) }

// ---- a barcode, read back bar by bar ---------------------------------------------------------------------------------------
{
  const table = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g), values = { patterns: table, stop: '2331112', start: '104', quiet: '10' }
  const sources = { value: async (ref) => values[ref.code ?? ref] }, from = { text: 'ferry.example', patterns: { code: 'patterns' }, stop: 'stop', start: 'start', quiet: 'quiet', tall: 60 }
  const svg = await code128(from, sources), bars = [...svg.matchAll(/<rect x="(\d+)" y="0" width="(\d)"/g)].map((m) => [Number(m[1]), Number(m[2])]), wide = Number(/viewBox="0 0 (\d+)/.exec(svg)[1])
  const runs = bars.flatMap(([x, w], i) => (i + 1 < bars.length ? [w, bars[i + 1][0] - x - w] : [w])).join(''), read = runs.slice(0, -7).match(/.{6}/g).map((r) => table.indexOf(r))
  const text = read.slice(1, -1), sum = text.reduce((n, v, i) => n + v * (i + 1), read[0]) % 103
  test('barcode: the bars spell the address, with the right check number', read[0] === 104 && text.map((v) => String.fromCharCode(v + 32)).join('') === from.text && sum === read.at(-1) && runs.endsWith('2331112'), read.join(' '))
  test('barcode: ten bars of white stand on each side', bars[0][0] === 10 && wide - bars.at(-1)[0] - bars.at(-1)[1] === 10, wide)
  test('barcode: letters it cannot hold stop the build', /cannot be a barcode/.test(await code128({ ...from, text: 'caf\u00e9' }, sources).catch((e) => e.message)))
}
// What PowerPoint is told a brand's colours are, for the small decks below.
const OFFICE = { text: '#101010', ground: '#ffffff', text2: '#333333', ground2: '#eeeeee', link: '#101010', visited: '#333333', accents: ['#101010', '#a02020', '#208040', '#2040a0', '#a08020', '#702080'] }
const throws = (fn) => { try { fn(); return '' } catch (e) { return e.message } }

// ---- reading values -------------------------------------------------------------------------------------------------
const is = (css) => { const c = parseColour(css); return c && hex(c) }
test('colours: hex, short hex, rgb, hsl, oklch and bare channels', [['#FFF', '#ffffff'], ['rgb(20 32 43)', '#14202b'], ['20 32 43', '#14202b'], ['hsl(0 100% 50%)', '#ff0000'], ['152.7 31.4% 6.9%', '#0c1712'], ['oklch(1 0 0)', '#ffffff'], ['oklch(0.51 0.145 42)', '#a74210'], ['rgb(0 0 0 / 50%)', '#00000080']].every(([a, b]) => is(a) === b), [is('152.7 31.4% 6.9%'), is('oklch(0.51 0.145 42)')])
test('colours: what a design system cannot hold is refused', [is('color-mix(in srgb, red, blue)'), is('var(--x)'), is('rebeccapurple')].every((x) => x === null))
test('contrast: black on white is 21, and see-through text is laid on its ground first', contrast(parseColour('#000'), parseColour('#fff')).toFixed(1) === '21.0' && contrast(parseColour('rgb(0 0 0 / .5)'), parseColour('#fff')) < 4.5)
test('contrast: a figure is never rounded up over the line it has to pass', tenth(4.47) === 4.4 && tenth(4.5) === 4.5 && tenth(2.96) === 2.9 && tenth(5.26) === 5.3)
const css = rulesOf(`/* --a: no */ :root{--a:1px;--b:var(--a);--c:var(--gone, 3px);--l:var(--m);--m:var(--l)} @media (max-width: 9px){:root{--a:2px}} .x, .y{color:red;background:url("a;b}c.png")} :root{--a:4px}`)
const root = scopeOf(css, ':root')
test('css: the last rule wins, a media rule stays apart, comments and quotes are not read', root.get('--a') === '4px' && scopeOf(css, '@media (max-width: 9px) >> :root').get('--a') === '2px' && scopeOf(css, '.y').get('color') === 'red' && scopeOf(css, '.z') === null)
test('css: var() resolves, with its fallback', resolveVars('var(--b)', [root]) === '4px' && resolveVars('var(--c)', [root]) === '3px')
test('words: what nobody may read in a finished kit is caught, and plain words and code are not', ['The deck, to change its words, to edit.', 'It opens in PowerPoint.', 'Use {{token ink}}.', 'It is undefined wide.', '[object Object]'].every((t) => untidy(t).length === 1) && ['Made for PowerPoint, and so far tested only in LibreOffice.', 'band={{ low: 42 }}', '`undefined` means none.', 'Until Krish says yes.'].every((t) => !untidy(t).length))
test('words: no kit names a repository, a commit or a file of the code, whoever it is for', ['See github.com/a/b.', 'a'.repeat(40), 'It is in src/app/page.tsx.'].every((t) => untidy(t).length === 1 && untidy(t, true).length === 1))
test('words: a version for guests also names nobody inside and no private place', ['Ask Krish.', 'https://drive.google.com/x'].every((t) => untidy(t, true).length === 1 && !untidy(t).length))
{
  const r = { name: 'Ferry' }, first = (t) => { const p = introduced([t], r); return [p].flat()[0] }
  test('words: the owner is introduced the first time he is named, and once', first('Ask Krish. Krish says when.') === 'Ask Krish Raja, who owns Ferry. Krish says when.' && first("It needs Krish\u2019s yes.") === 'It needs a yes from Krish Raja, who owns Ferry.' && first('Krish Raja, who owns Ferry, chose it. Krish drew it.') === 'Krish Raja, who owns Ferry, chose it. Krish drew it.', [first('Ask Krish. Krish says when.'), first("It needs Krish\u2019s yes.")])
}
{
  const part = (name, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(name, 4, 'latin1'); data.copy(b, 8); return b }
  const head = Buffer.alloc(13); head.writeUInt32BE(4, 0); head.writeUInt32BE(4, 4); head.set([8, 2, 0, 0, 0], 8)
  const png = (...more) => Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), ...more, part('IDAT', Buffer.alloc(8)), part('IEND', Buffer.alloc(0))])
  const names = ['eXIf', 'iTXt', 'tEXt', 'zTXt'], marked = png(...names.map((n) => part(n, Buffer.from('who made it'))))
  test('pictures: every kind of note in a PNG is found, and taking them out leaves the picture alone', names.every((n) => hiddenNotes(marked).includes(n)) && hiddenNotes(png()).length === 0 && withoutNotes(marked).equals(png()), hiddenNotes(marked).join())
  test('pictures: a note in an SVG, or in a picture inside a slide deck, is found', hiddenNotes(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><metadata>me</metadata><path d="M0 0h4v4z"/></svg>')).length > 0 && hiddenNotes(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path d="M0 0h4v4z"/></svg>')).length === 0)
}
{
  const pdf = '<</Creator (Chromium) /Producer (Skia/PDF m143)>>'
  const table = (from) => [0, 2, 5].map((n) => `/ID (node${String(from + n).padStart(8, '0')})`).join(' ') + ` /Headers [(node${String(from + 2).padStart(8, '0')})]`
  test('pdf: the hidden numbers of a table come out the same whatever the browser counted from', steady(table(784)) === steady(table(1706)) && steady(table(784)) === '/ID (node00000001) /ID (node00000002) /ID (node00000003) /Headers [(node00000002)]', steady(table(784)))
  test('pdf: it is signed as a brand kit and keeps its length', signed(pdf).length === pdf.length && /Brand kit/.test(signed(pdf)) && !/Chromium|Skia/.test(signed(pdf)), signed(pdf))
}
const nearly = stepsOf(rulesOf('.t{font-size:92px} @media (max-width: 1279.98px){.t{font-size:72px}}'), { over: 701, touches: (x) => x === '.t' }, (look) => look('.t').get('font-size') ?? null)
test('css: a width that ends just under a round number hands over at the round number', nearly.steps.map((x) => x.from).includes(1280) && !nearly.steps.map((x) => x.from).includes(1281), JSON.stringify(nearly.steps))
test('css: a var() that leads nowhere, or in a circle, is refused', /not set/.test(throws(() => resolveVars('var(--q)', [root]))) && /back at itself/.test(throws(() => resolveVars('var(--l)', [root]))))
test('lengths: clamp and calc are worked out at the size the recipe names', lengthOf('clamp(44px, 6vw, 88px)', [1440, 900]) === '86.4px' && lengthOf('calc(1rem + 2 * 4px)', [1, 1]) === '24px' && /depends on the screen/.test(throws(() => lengthOf('6vw'))))

const stepped = stepsOf(rulesOf('.t{font-size:92px} @media (max-width: 1199px){.t{font-size:72px}} @media (width <= 56.25rem){.t{font-size:56px}} @media print{.t{font-size:1px}} @container list (max-width: 50rem){.t{font-size:48px}} @container list (min-width: 60rem){.t{font-size:99px}}'), { over: 701, touches: (s) => s === '.t' }, (look) => look('.t').get('font-size') ?? null)
test('css: a size that steps at a width is read at every width, and a box is kept apart from the window', JSON.stringify(stepped.steps) === '[{"from":701,"value":"56px"},{"from":901,"value":"72px"},{"from":1200,"value":"92px"}]' && stepped.boxes.at(-1).name === 'list' && stepped.boxes.at(-1).from === 960 && stepped.boxes.at(-1).steps.every((x) => x.value === '99px'), JSON.stringify(stepped))
test('pictures: the safe area leaves out what the profile picture covers, and ends 20 above the bottom', safeBox({ name: 'linkedin-company-banner-1512x256', width: 1512, height: 256 }).join() === '400,20,1472,236' && safeBox({ name: 'profile-picture-1080', width: 1080, height: 1080 }) === null, safeBox({ name: 'linkedin-company-banner-1512x256', width: 1512, height: 256 }))

test('site rules: a small label in capitals becomes a readable one, and nothing else changes', readable('a{font:500 max(11px, calc(var(--f) * .0086))/1 x;letter-spacing:.1em;text-transform:uppercase}b{font-size: clamp(9px, .68vw, 11px); margin:10px}c{font-size:clamp(16px,2vw,20px);letter-spacing:-.02em}', 13) === 'a{font:500 max(13px, calc(var(--f) * .0086))/1 x;letter-spacing:.02em}b{font-size: 13px; margin:10px}c{font-size:clamp(16px,2vw,20px);letter-spacing:-.02em}')
test('site rules: taken by selector, without comments, whole conditions or a class nobody asked for', pick('/* .a{} */ .a, .b:is(.a, .c) { color : red; } @media print{.a{x:y}} @media (max-width:9px){.a::after{content:"}"}.c{x:y}} @keyframes a-in{to{x:y}} .c{x:y}', { want: '\\.a\\b|a-in', drop: 'is\\(', skip: 'print' }) === '.a{color : red}\n@media (max-width:9px){.a::after{content:"}"}}\n@keyframes a-in{to{x:y}}')

// ---- fonts and marks -------------------------------------------------------------------------------------------------
const file = (p) => readFileSync(join(FIXTURE, 'source', p))
test('fonts: the name comes from the file itself, in a TTF and in a WOFF2', ['fonts/SuezOne-Regular.ttf', 'fonts/SuezOne-Regular.woff2'].every((p) => { const f = readFont(file(p)); return f.family === 'Suez One' && f.weight === 400 }))
const LIST = JSON.parse(readFileSync(join(HERE, '../skills/krish-design/references/fonts.json'), 'utf8'))
test('fonts: every font Krish ruled out is caught, however it is spelled', LIST.banned.every((f) => ruling(f) === 'banned' && ruling(f.replace(/ /g, '')) === 'banned') && LIST.never.every((f) => ruling(f) === 'never'))
test('fonts: the ones he only watches are allowed', LIST.watch.every((f) => ruling(f) === null), LIST.watch.filter((f) => ruling(f)))
test('fonts: a cut named for its optical size is still that family, and another family is not', sameFamily('Newsreader 16pt 16pt', 'Newsreader') && !sameFamily('Newsreader 16pt', 'Newsreader Display') && !sameFamily('Suez One', 'Actor'))
const word = outline(file('fonts/SuezOne-Regular.ttf'), 'Ferry')
test('letters: outlines come from the font, kerned, and an unknown letter is refused', word.d.startsWith('M') && word.width > 0 && word.box[2] > word.box[0] && /has no/.test(throws(() => outline(file('fonts/SuezOne-Regular.ttf'), '\u4e00'))))
test('slides: a shape keeps its own outline and words their own spacing, in PowerPoint and in the preview', (() => {
  const doc = { title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes: [{ x: 0, y: 0, w: 100, h: 100, fill: '#101010', points: [[18, 0], [100, 0], [100, 100], [0, 100]] }, { x: 0, y: 0, w: 90, h: 20, text: 'one two', size: 20, colour: '#101010', face: { name: 'A', family: 'A', weight: 400, tall: 1.2 }, letters: -0.02 }] }] }
  const dir = mkdtempSync(join(tmpdir(), 'slides-')), at = join(dir, 'a.pptx'); writeFileSync(at, pptx(doc))
  const xml = execFileSync('python3', ['-c', 'import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read("ppt/slides/slide1.xml").decode())', at], { encoding: 'utf8' }), page = slidePages(doc, String, String)[0]
  rmSync(dir, { recursive: true })
  return /<a:custGeom>.*<a:pt x="171450" y="0"\/>/.test(xml) && /spc="-30"[^>]*>.*?<a:t>one two</.test(xml) && /polygon\(18px 0px/.test(page) && /letter-spacing:-0.02em/.test(page)
})())
{
  const one = (more) => ({ title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes: [{ x: 7, y: 9, w: 80, h: 20, text: 'one two', size: 20, colour: '#101010', face: { name: 'A', family: 'A', weight: 400, tall: 1.2 }, ...more }] }] })
  const part = (doc, name) => { const dir = mkdtempSync(join(tmpdir(), 'slides-')), at = join(dir, 'a.pptx'); writeFileSync(at, pptx(doc)); const xml = execFileSync('python3', ['-c', 'import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]).decode())', at, name], { encoding: 'utf8' }); rmSync(dir, { recursive: true }); return xml }
  test('slides: a wider space between words is refused, because words typed over it would lose it', /which nobody can type/.test(throws(() => pptx(one({ gap: 0.06 })))))
  const lay = part(one({ title: true }), 'ppt/slideLayouts/slideLayout1.xml')
  test('slides: a slide somebody adds has its title where the ready ones have theirs', /type="title"[\s\S]*?<a:off x="66675" y="85725"\/>/.test(lay), lay.slice(0, 900))
  const deck = one({ title: true }), low = one({ title: true, y: 60 }).slides[0]
  test('slides: many slides of one kind do not pull the title of a new slide down the page', /type="title"[\s\S]*?<a:off x="66675" y="85725"\/>/.test(part({ ...deck, slides: [low, low, low, ...deck.slides] }, 'ppt/slideLayouts/slideLayout1.xml')))
  test('slides: a giant figure gets smaller by itself, and nothing else does', /<a:normAutofit/.test(part(one({ figures: [['a', ['1']]] }), 'ppt/slides/slide1.xml')) && !/<a:normAutofit/.test(part(one({}), 'ppt/slides/slide1.xml')))
}
test('slides: characters that a second font stands in for are set in it, and the rest are not', (() => {
  const doc = { title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes: [{ x: 0, y: 0, w: 90, h: 20, text: 'one (two)', size: 20, colour: '#101010', face: { name: 'A', family: 'A', weight: 400, tall: 1.2, swap: { only: '()', name: 'B', as: 'B web' } } }] }] }
  const dir = mkdtempSync(join(tmpdir(), 'slides-')), at = join(dir, 'a.pptx'); writeFileSync(at, pptx(doc))
  const xml = execFileSync('python3', ['-c', 'import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read("ppt/slides/slide1.xml").decode())', at], { encoding: 'utf8' }), page = slidePages(doc, String, String)[0]
  rmSync(dir, { recursive: true })
  const runs = [...xml.matchAll(/<a:latin typeface="(\w)"\/>.*?<a:t>(.*?)<\/a:t>/g)].map((m) => m[1] + m[2]).join('|')
  return runs === 'Aone |B(|Atwo|B)' && /1.2 'B web', 'A'/.test(page)
})())
test('type: a font that only stands in for a few characters says which, so it cannot set the height of every line', rangeOf('()') === 'U+28-29' && rangeOf('a(1)0') === 'U+28-29, U+30-31, U+61')
test('slides: boxes that share a group become one named group, every id is its own, and a deck with no groups has none', (() => {
  const bar = (n, group) => ({ x: 10 + n * 10, y: 20, w: 10, h: 30, fill: '#101010', group, name: `Bar ${n}` }), dir = mkdtempSync(join(tmpdir(), 'slides-')), at = join(dir, 'a.pptx')
  const read = (boxes) => { writeFileSync(at, pptx({ title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes }] })); return execFileSync('python3', ['-c', 'import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read("ppt/slides/slide1.xml").decode())', at], { encoding: 'utf8' }) }
  const two = read([bar(0, 'White bars'), bar(1, 'White bars'), bar(2), bar(3, 'Sky bars')]), none = read([bar(0), bar(1)]); rmSync(dir, { recursive: true })
  const ids = [...two.matchAll(/<p:cNvPr id="(\d+)"/g)].map((m) => m[1])
  return (two.match(/<p:grpSp>/g) ?? []).length === 2 && /name="White bars"\/>.*?<a:off x="95250" y="190500"\/><a:ext cx="190500" cy="285750"\/><a:chOff x="95250" y="190500"\/>.*?name="Bar 0".*?name="Bar 1".*?<\/p:grpSp><p:sp>.*?name="Bar 2"/.test(two) && new Set(ids).size === ids.length && !/<p:grpSp>/.test(none)
})())
test('slides: notes reach PowerPoint, every part a file names is in it, and a deck with no notes has no notes pages', (() => {
  const deck = (notes) => ({ title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes: [], notes }, { ground: '#ffffff', boxes: [] }] })
  const dir = mkdtempSync(join(tmpdir(), 'notes-')), at = join(dir, 'a.pptx')
  const read = (doc) => { writeFileSync(at, pptx(doc)); return JSON.parse(execFileSync('python3', ['-c', 'import sys,zipfile,re,json,posixpath as p\nz=zipfile.ZipFile(sys.argv[1]);n=set(z.namelist());bad=[]\nfor r in n:\n  if r.endswith(".rels"):\n    home=p.dirname(p.dirname(r))\n    bad+=[t for t in re.findall("Target=\\"([^\\"]+)",z.read(r).decode()) if p.normpath(p.join(home,t)) not in n]\nprint(json.dumps({"bad":bad,"notes":[z.read(x).decode() for x in sorted(n) if re.match("ppt/notesSlides/n",x)]}))', at], { encoding: 'utf8' })) }
  const a = read(deck('Swap the picture & go')), b = read(deck())
  rmSync(dir, { recursive: true })
  return !a.bad.length && !b.bad.length && a.notes.length === 1 && a.notes[0].includes('<a:t>Swap the picture &amp; go</a:t>') && !b.notes.length
})())
{
  const at = (text, room, more = {}) => ({ x: 0, y: 0, w: 10, h: 10, size: 20, face: { family: 'A', weight: 400, tall: 1.2 }, text, room, ...more })
  const slide = { boxes: [at('The point of\nthe whole deck', { rows: 3, letters: 17, smaller: [{ rows: 4, letters: 22, points: 60 }] }, { name: 'Title' }), at('The first thing', { rows: 1, letters: 25 }, { y: 50 }), at('The second thing', { rows: 1, letters: 25 }, { y: 90 }), at('One plain sentence that says why.', { rows: 2, letters: 84, flows: true }, { x: 5, y: 120 })] }
  const back = heard(`Swap the picture. ${said(slide)}`)
  test('lengths: what a note says about each place is read back exactly', JSON.stringify(back) === JSON.stringify([{ name: called(slide.boxes[0].text), count: 1, rows: 3, letters: 17, flows: false, smaller: [{ rows: 4, letters: 22, flows: false, points: 60 }] }, { name: 'The first thing', count: 2, rows: 1, letters: 25, flows: false }, { name: called(slide.boxes[3].text), count: 1, rows: 2, letters: 84, flows: true }]) && heard('Swap the picture.') === null, JSON.stringify(back))
  const wide = said({ boxes: [at('lilting little lillies', { rows: 1, letters: 12 })] }), giant = said({ boxes: [at('7', null, { sizes: [['two figures', 300], ['three', 210]] })] })
  test('lengths: words that are longer than their own note promises are explained, and only those', /The words there now have 22, and fit because their letters are narrow\./.test(wide) && !/The words there now/.test(said(slide)), wide)
  test('lengths: the note of a giant figure says the size for each kind of longer one', /set the size yourself: two figures: 300; three: 210 points\./.test(giant), giant)
  test('lengths: a limit or a size typed into a note by hand is refused', unmeasured('A headline of up to 24 letters fits') === '24 letters' && unmeasured('Set it to 66 points.') === 'to 66 points' && !unmeasured('Change the two lines.'))
  test('lengths: the words that measure a place hold many capitals and wide letters', WIDE.every((s) => (s.match(/[WMwm]/g) ?? []).length > 14) && turns(WIDE[0]).every((s) => s.length === WIDE[0].length))
  test('lengths: a figure, a grouped piece, a line marked still and the words the brand keeps are not places to type in', typed({ boxes: [at('42'), at('One bar', null, { group: 'Bars' }), at('Safe area', null, { still: true }), at('Ferry'), at('Your words')] }, ['^Ferry$']).map((b) => b.text).join() === 'Your words')
  const doc = { title: 'T', width: 100, height: 100, office: OFFICE, faces: { headline: 'A', text: 'A' }, slides: [{ ground: '#ffffff', boxes: [{ x: 0, y: 0, w: 90, h: 20, text: 'one two', size: 20, colour: '#101010', face: { name: 'A', family: 'A', weight: 400, tall: 1.2 } }, { x: 5, y: 30, w: 50, h: 20, fill: '#a02020', name: 'Home half' }] }] }
  const files = unzip(Buffer.from(pptx(doc))), [words, half] = piecesOf(files.get('ppt/slides/slide1.xml').toString('utf8')), typedIn = piecesOf(change(words.raw, { text: 'New & old\ntwo', size: 30 }))[0], filled = piecesOf(change(half.raw, { fill: '2040A0', dx: 10 }))[0]
  test('slides: a finished file is read back, and words, sizes, colours and places are changed as a person would', words.text === 'one two' && half.name === 'Home half' && half.fill === 'A02020' && typedIn.text === 'New & old\ntwo' && / sz="3000"/.test(typedIn.raw) && filled.fill === '2040A0' && filled.x === 15 && tagOf(/srgbClr val="([0-9A-F]{6})"/.exec(tagged(words.raw, 7))[1]) === 7, JSON.stringify([words.text, half, typedIn.text, filled.fill, filled.x]))
  const mid = unzip(Buffer.from(pptx({ ...doc, office: { ...OFFICE, text: '#f1e9da', ground: '#1c1611', text2: '#ffffff', ground2: '#261f19' }, slides: [{ ...doc.slides[0], ground: '#9b6269' }] }))).get('ppt/slides/slide1.xml').toString('utf8')
  test('slides: on a middling colour, where neither of the brand\'s first two colours reads small, new words take the second pair', /tx1="dk2"/.test(mid) && /tx2="dk1"/.test(mid))
  const tallBox = (more) => { const b = doc.slides[0].boxes[0]; return Number(/<a:ext cx="\d+" cy="(\d+)"/.exec(unzip(Buffer.from(pptx({ ...doc, slides: [{ ground: '#ffffff', boxes: [{ ...b, line: 0.8, ...more }] }] }))).get('ppt/slides/slide1.xml').toString('utf8').split('<p:sp>')[1])[1]) }
  test('slides: words that stand on a line sink by half the space taken out of a line, so every program sets them on it', tallBox({ anchor: 'bottom' }) - tallBox({}) === Math.round(0.4 * 20 / 2 * 9525), String(tallBox({ anchor: 'bottom' }) - tallBox({})))
  const theme = files.get('ppt/theme/theme1.xml').toString('utf8')
  test('slides: the first colours and the first font PowerPoint offers are the brand\'s, for a new shape and new words too', OFFICE.accents.every((c, i) => theme.includes(`<a:accent${i + 1}><a:srgbClr val="${c.slice(1).toUpperCase()}"/>`)) && theme.includes('<a:latin typeface="A"/>') && /schemeClr val="accent1"|srgbClr val="101010"/.test(added(0, 0, 9, 9)))
}
test('letters: the space between words can be widened, and nothing else moves', (() => { const f = file('fonts/SuezOne-Regular.ttf'), [a, b] = [0, 0.1].map((w) => outline(f, 'A B', 0, w)); return Math.round(b.width - a.width) === Math.round(a.unit * 0.1) && a.box[0] === b.box[0] })())
const svgOf = (s) => drawing({ svg: 'x' }, { text: async () => s })
const two = await svgOf('<svg viewBox="0 0 9 9"><style>.a{fill:#ff0000}@media(prefers-color-scheme:dark){.a{fill:#fff}}</style><path class="a" d="M0 0H4V9Z"/><path d="M5 0H9V9Z" fill="var(--ink,#00f)"/></svg>')
const brand = (n) => ({ ink: '#14202b' })[n] ?? (() => { throw new Error(`names the colour "${n}"`) })()
test('marks: a stylesheet and var() become fixed colours, and the shapes do not move', (() => { const v = variant(two, 'as drawn', brand, 'T'); return v.includes('fill="#ff0000"') && v.includes('fill="#0000ff"') && !/style|class|var\(/.test(v) && v.includes('M0 0H4V9Z') })())
const bars = await drawing({ markup: 'x' }, { value: async () => '<svg viewBox="0 0 34 56" width="34" height="56" fill="currentColor" aria-hidden className={className}><rect x="3" y="14" width="6" height="32" /></svg>' })
test('marks: a shape keeps every measure it was drawn with', bars === '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 56" fill="currentColor"><rect x="3" y="14" width="6" height="32"/></svg>', bars)
const fade = await svgOf('<svg viewBox="0 0 9 9"><defs><linearGradient id="g"><stop stop-color="#fff"/><stop style="stop-color:var(--m,#7fe3b4)"/></linearGradient></defs><g fill="url(#g)"><path d="M0 0H4V9Z"/></g></svg>')
test('marks: a fade is one paint, kept as drawn or replaced whole', variant(fade, 'as drawn', brand, 'T').includes('stop-color="#7fe3b4"') && variant(fade, { '*': 'black' }, brand, 'T').includes('<g fill="#000000"><path') && !/defs|url/.test(variant(fade, { '*': 'black' }, brand, 'T')), variant(fade, 'as drawn', brand, 'T'))
test('marks: two paints are never flattened into one without saying so', /could hide its shape/.test(throws(() => variant(two, { '*': 'black' }, brand, 'T'))))
test('marks: a paint the drawing does not have, or a colour the brand does not have, is refused', /no paint "#123456"/.test(throws(() => variant(two, { '#123456': 'black', '*': 'black' }, brand, 'T'))) && /names the colour/.test(throws(() => variant(two, { '#ff0000': 'rust' }, brand, 'T'))))
for (const [what, s] of [['live text', '<text>Hi</text>'], ['a picture inside', '<image href="a.png"/>'], ['shapes worked out in code', '{list.map(draw)}']]) test(`marks: ${what} is refused`, await svgOf(`<svg viewBox="0 0 1 1">${s}</svg>`).then(() => false, () => true))
const pair = (b) => ({ gap: 2, of: [{ from: { markup: 'a' }, width: 8 }, { from: { markup: b }, width: 8 }] }), art = { a: '<svg viewBox="0 0 4 4"><path fill="#111" d="M0 0H4V4Z"/></svg>', b: '<svg viewBox="2 0 8 4"><path fill="#222" d="M2 0H10V4Z"/></svg>', c: '<svg viewBox="0 0 4 4"><defs><linearGradient id="g"/></defs><path fill="url(#g)" d="M0 0H4V4Z"/></svg>' }
const rowOf = (row) => drawing({ row }, { value: async (r) => art[r] ?? r })
test('marks: two drawings stand in a row at the widths and the gap the page sets, centred', (await rowOf(pair('b'))) === '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 8"><g transform="translate(0 0) scale(2)"><g><path fill="#111" d="M0 0H4V4Z"/></g></g><g transform="translate(8 2) scale(1)"><g><path fill="#222" d="M2 0H10V4Z"/></g></g></svg>', await rowOf(pair('b')))
test('marks: a row whose drawings share a fade id is refused, so neither wears the other\'s colours', await rowOf({ gap: 2, of: [{ from: { markup: 'c' }, width: 8 }, { from: { markup: 'c' }, width: 8 }] }).then(() => false, (e) => /both use the id "g"/.test(e.message)))
test('pictures: size is read from the file', (() => { const p = sizeOf(file('public/share-card.png')), j = sizeOf(file('pictures/creek-at-slack-water.jpg')), i = sizeOf(file('public/favicon.ico')); return p.width === 1200 && p.height === 630 && j.width === 1800 && i.sizes.join() === '16,32,48' })())
const vp8x = (flag) => { const b = Buffer.alloc(32); b.write('RIFF', 0); b.write('WEBPVP8X', 8); b[20] = flag; return sizeOf(b).alpha }
test('pictures: a clear ground is noticed, so its copy for the web keeps it', vp8x(16) === true && vp8x(0) === false)

// ---- the invented brand, in a repository of its own --------------------------------------------------------------------
const work = mkdtempSync(join(tmpdir(), 'brand-kit-test-')), repo = join(work, 'repos/saltmarsh-ferry'), brandDir = join(work, 'brand')
const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...a], { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim()
const commit = () => { git('add', '-A'); git('commit', '-qm', 'x'); const c = git('rev-parse', 'HEAD'); git('update-ref', 'refs/remotes/origin/main', c); return c }
try {
  mkdirSync(repo, { recursive: true })
  cpSync(join(FIXTURE, 'source'), repo, { recursive: true })
  cpSync(join(FIXTURE, 'layout.mjs'), join(brandDir, 'layout.mjs'))
  git('init', '-q')
  const first = commit(), recipe = () => { const r = JSON.parse(readFileSync(join(FIXTURE, 'saltmarsh-ferry.json'), 'utf8')); r.repo.commit = first; return r }
  const at = join(brandDir, 'recipe.json'), opts = { repos: [join(work, 'repos')], drop: join(work, 'drop'), date: '2026-12-26' }
  const run = (r, more) => { writeFileSync(at, JSON.stringify(r)); return build(at, { ...opts, out: join(work, 'out'), browser: false, ...more }) }

  const made = await run(recipe()), read = (p) => readFileSync(join(made.home, p), 'utf8'), kit = (p) => read(`${KIT}/${p}`)
  const tokens = JSON.parse(kit('colours/tokens.json')), manifest = JSON.parse(kit('manifest.json'))
  const token = (n) => tokens.color.tokens.find((t) => t.name === n)
  test('kit: values are the source\'s own, in every theme', token('ink').value.day === '#14202b' && token('ink').value.night === '#e8eef0' && token('fog').value.day === 'oklch(0.945 0.008 225)' && token('tideline').value.day === 'rgb(178 192 200)' && token('buoy').value === '#f5b800', JSON.stringify(tokens.color.tokens))
  test('kit: an alias stays an alias', token('deck').value === '{buoy}' && kit('colours/tokens.css').includes('--deck: var(--buoy);'))
  test('kit: token families are lists, as the design system type reads them', Array.isArray(tokens.color.tokens) && Array.isArray(tokens.spacing.tokens) && tokens.type.groups[0].styles[0].fontSize === '86.4px' && !tokens.shadow, JSON.stringify(tokens.type.groups))
  const inside = JSON.parse(read('made-from.json')), shared = [KIT, 'system'].flatMap((d) => readdirSync(join(made.home, d), { recursive: true, withFileTypes: true }).filter((x) => x.isFile() && /\.(md|txt|csv|json|css|html|js)$/.test(x.name)).map((x) => join(x.parentPath, x.name)))
  test('kit: where it came from is in one file for the maker, and in nothing that is shared', inside.sources[0].commit === first && inside.paths.includes('src/site.css') && !shared.some((f) => /made-from/.test(f) || readFileSync(f, 'utf8').includes(first) || readFileSync(f, 'utf8').includes('example/saltmarsh-ferry')), shared.filter((f) => readFileSync(f, 'utf8').includes(first) || readFileSync(f, 'utf8').includes('example/saltmarsh-ferry')))
  test('kit: Drive and Claude carry the same tokens.json', sha256(kit('colours/tokens.json')) === sha256(read('system/project/tokens.json')))
  const onDisk = readdirSync(join(made.home, KIT), { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).length
  test('kit: every file is in the manifest with its role, sha256, licence and status, and its source is kept for the maker', manifest.files.length === onDisk - 1 && manifest.files.every((f) => f.role && /^[0-9a-f]{64}$/.test(f.sha256) && !f.source && f.licence && f.status) && manifest.files.every((f) => inside.files[f.path]), `${manifest.files.length} of ${onDisk}`)
  test('kit: names follow the standard', ['00 START HERE.md', 'logos/saltmarsh-ferry-flag-on-dark.svg', 'logos/saltmarsh-ferry-wordmark-white.svg', 'fonts/OFL-SuezOne.txt', 'fonts/web/Actor-Regular.woff2', 'Channel art/MANIFEST.sha256', 'Imagery/RIGHTS.csv'].every((p) => existsSync(join(made.home, KIT, p))))
  test('kit: START HERE keeps its fixed order', (() => { const h = [...kit('00 START HERE.md').matchAll(/^## (.+)$/gm)].map((m) => m[1]); return h.join('|') === 'What Saltmarsh Ferry is|Is this look live|Which file for which job|Colours and type in five lines|Never|What does not exist, and why|The Claude design system|To change something|What is retired' })())
  const waits = (await run({ ...recipe(), questions: ['Should the flag be on the shop sign?'] })).home, asked = readFileSync(join(waits, KIT, '00 START HERE.md'), 'utf8'), heads = [...asked.matchAll(/^## (.+)$/gm)].map((m) => m[1])
  test('kit: what waits for the owner is the last thing in START HERE, after every file', heads.at(-1) === 'What is waiting for a yes' && asked.indexOf('Should the flag be on the shop sign?') > asked.indexOf('## Which file for which job') && !asked.slice(0, asked.indexOf('## What is waiting for a yes')).includes('Should the flag'), heads.join('|'))
  const us = readFileSync(join((await run({ ...recipe(), spelling: 'US' })).home, KIT, '00 START HERE.md'), 'utf8')
  test('kit: a brand with American readers gets American spelling, and its file and folder names stay', american('Colours, a coloured edge and one licence, in `colours/palette.txt`. The recoloured centre is grey, 3 millimetres in.') === 'Colors, a colored edge and one license, in `colours/palette.txt`. The recolored center is gray, 3 millimeters in.' && !/\bcolours?\b/i.test(us.replace(/`[^`]*`|\S*colours\/\S*/g, '')) && us.includes('colours/palette'))
  await run(recipe())
  test('system: a preview with no styles of its own is still a whole page, and says its language', /<html lang="en-US">.*<body>\n<p>Hi<\/p>/s.test(page('Row', '<!-- @dsCard group="Pieces" -->\n<p>Hi</p>', '', 'en-US')))
  const line = { text: 'How it works here', left: 40, top: 40, bottom: 80, colour: '#000001', family: 'Suez One' }, box = [{ text: 'How it works here', x: 40, y: 40, w: 400, h: 40, name: 'Title', kind: 'sp' }, { x: 300, y: 0, w: 300, h: 400, name: 'Photo', kind: 'pic' }], ends = (right, lost) => { const now = [{ mine: [{ ...line, right, lost }], on: new Map() }, { mine: [], on: new Map() }]; return faultsOf({ boxes: box, now, was: now, width: 600, height: 400, brand: ['suezone'], ground: '#ffffff' }).join() }
  const stood = (over) => { const at = (on) => [{ mine: [{ ...line, right: 200, lost: null }], on }, { mine: [], on: new Map() }]; return faultsOf({ boxes: [box[0], { ...box[1], kind: 'sp', name: 'Pen stroke' }], now: at(new Map([[1, 'some']])), was: at(new Map()), width: 600, height: 400, brand: ['suezone'], ground: '#ffffff', over }).join() }
  // A picture fills the left of the slide: the words beside it keep the same gap on the right.
  const besidePhoto = (right) => { const put = (r) => [{ mine: [{ ...line, left: 240, right: r, lost: null }], on: new Map() }, { mine: [], on: new Map() }]; return faultsOf({ boxes: [{ ...box[0], x: 240, w: 320 }, { x: 0, y: 0, w: 200, h: 400, name: 'Photo', kind: 'pic' }], now: put(right), was: put(400), width: 600, height: 400, brand: ['suezone'], ground: '#ffffff' }).join() }
  test('used: beside a full picture, words may run to the same gap on the right', besidePhoto(558) === '', besidePhoto(558))
  test('used: beside a full picture, words past that gap are a fault', /15 pixels outside the right margin/.test(besidePhoto(575)), besidePhoto(575))
  test('used: words may stand on a shape only when the brand names that shape', /runs over a shape, “Pen stroke”/.test(stood([])) && stood(['Pen stroke']) === '')
  test('used: words whose end a later picture covers are caught, and words that stop before it are not', /the end of .How it works here. is hidden/.test(ends(300, 380)) && !/hidden/.test(ends(290, null)), ends(300, 380))
  test('kit: START HERE says what is missing and what was left out', kit('00 START HERE.md').includes('Music: the brand has no licensed music') && kit('00 START HERE.md').includes('Left out: The harbour postcard. Nobody knows who took it.'))
  test('kit: a rule the kit wrote is marked as such', inside.rules.some((r) => r.setBy) && inside.rules.some((r) => r.from === 'docs/brand.md') && !manifest.rules.some((r) => r.from))
  test('kit: a colour kept to one page is in the palette and the README, and never in the tokens', kit('colours/palette.txt').includes('Regatta day, kept apart') && kit('colours/palette.txt').includes('#8A2F5A') && !kit('colours/tokens.json').includes('8a2f5a'))
  test('kit: the night mark is fixed and drawn from the same shapes', kit('logos/saltmarsh-ferry-flag-on-dark.svg').includes('#e8eef0') && kit('logos/saltmarsh-ferry-flag-on-dark.svg').includes('M0 0H58L0 58Z'))
  const style = (n) => tokens.type.groups.flatMap((g) => g.styles).find((x) => x.name === n)
  test('kit: a size that changes on a phone has both values, and one that does not has one', style('next-boat').fontSize === '86.4px' && style('next-boat-phone').fontSize === '44px' && !style('reading-phone') && tokens.spacing.tokens.find((t) => t.name === 'berth-phone').value === '24px' && kit('colours/tokens.css').includes('@media (max-width: 700px)') && /\| `next-boat` \| 86\.4px on 0\.98 \| 44px to 88px \| 44px on 0\.98/.test(read('system/project/README.md')))
  test('kit: a size that grows with the window keeps the site\'s own rule, its least and most, and its space between words', /\.next-boat \{[^}]*font-size: clamp\(44px, 6vw, 88px\);[^}]*word-spacing: 0\.05em;/.test(kit('colours/tokens.css')) && style('next-boat').wordSpacing === '0.05em' && /never under 44px or over 88px/.test(style('next-boat').usage) && /from 44px to 88px/.test(kit('colours/palette.txt')), kit('colours/tokens.css'))
  test('kit: a size that steps at a width says every step, everywhere it is written', /\| `board-time` \| 28px on 32px \| 24px from 701, 28px from 1001 \| 20px on 32px/.test(read('system/project/README.md')) && /By the width of the window: 24px from 701, 28px from 1001\./.test(kit('colours/palette.txt')) && /@media \(min-width: 701px\) and \(max-width: 1000px\) \{[^@]*\.board-time \{[^}]*font-size: 24px/.test(kit('colours/tokens.css')), `${/.*board-time.*/.exec(read('system/project/README.md'))}\n${kit('colours/tokens.css')}`)
  test('kit: a phone size the recipe forgot stops the build', /board-time: is 20px on a phone/.test(await run((() => { const r = recipe(); delete r.type.families[0].styles[2].phone; return r })()).then(() => '', (e) => e.message)))
  test('kit: a size that never changes says so', /\| `heading` \| 34px on 38px \| always the same \|/.test(read('system/project/README.md')), /.*`heading`.*/.exec(read('system/project/README.md')))
  test('kit: every role in the manifest names one file', new Set(manifest.files.map((f) => f.role)).size === manifest.files.length)
  test('kit: every font path in tokens.json leads to a file', tokens.type.fonts.every((f) => manifest.files.some((x) => x.path === f.file)))
  test('kit: START HERE gives each job its colours', /\| The board at night \| #0f1a23 `fog` \| #e8eef0 `ink` \|/.test(kit('00 START HERE.md')))
  test('kit: notes for the maker are in the file for the maker and not in the kit', inside.notes.length === 1 && !manifest.notes && !kit('00 START HERE.md').includes('one day a year') && !/[0-9a-f]{40}/.test(kit('00 START HERE.md')))
  test('kit: every quote mark a person reads is curly', ['00 START HERE.md', 'Channel art/bios-and-descriptions.txt', 'colours/palette.txt'].every((f) => !/["']/.test(kit(f).replace(/`[^`]*`/g, ''))) && curly(`"It's here," he said, 'now'.`) === '\u201cIt\u2019s here,\u201d he said, \u2018now\u2019.')
  const long = kit('00 START HERE.md').length, brief = await run({ ...recipe(), wholeSizes: true, start: [{ job: 'The logo', text: '`logos/saltmarsh-ferry-wordmark-white.svg`.' }] }), said = readFileSync(join(brief.home, KIT, '00 START HERE.md'), 'utf8')
  test('kit: a recipe that names the jobs gets one page, in whole pixels, with no commit, and the exact sizes stay in the tokens', said.includes('- **The logo.** `logos/saltmarsh-ferry-wordmark-white.svg`.') && said.length < long && !/\d\.\d+px/.test(said) && !said.includes(first.slice(0, 7)) && readFileSync(join(brief.home, KIT, 'colours/tokens.json'), 'utf8').includes('"86.4px"'), said)
  test('kit: a job whose file is not in the kit stops the build', /nothing\.svg/.test(await run({ ...recipe(), start: [{ job: 'The logo', text: '`logos/nothing.svg`.' }] }).then(() => '', (e) => e.message)))
  await run(recipe())
  const pdf = (w, h) => { const objects = [`1 0 obj\n<</Type /Page\n/MediaBox [0 0 ${w} ${h}]>>\nendobj\n`, '2 0 obj\n<<>>\nendobj\n'], at = [9, 9 + objects[0].length]; return `%PDF-1.4\n${objects.join('')}\nxref\n0 3\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size 3>>\nstartxref\n${9 + objects.join('').length + 1}\n%%EOF\n` }
  const cut = trimmed(pdf(1080.96, 675.84), 1080, 675), places = [...cut.matchAll(/^(\d{10}) \d{5} n/gm)].map((m) => Number(m[1]))
  test('print: a page is drawn past its edge and trimmed the same from each side, and the file still finds its parts', cut.includes('MediaBox [0.48 0.42 1080.48 675.42]') && places.length === 2 && places.every((n, i) => cut.startsWith(`${i + 1} 0 obj`, n)) && cut.startsWith('xref', Number(/startxref\n(\d+)/.exec(cut)[1])) && /should be/.test(throws(() => trimmed(pdf(1080, 700), 1080, 675))) && /should be/.test(throws(() => trimmed(pdf(1079, 675), 1080, 675))))
  test('system: the README has the eleven headings in order, and no title', [...read('system/project/README.md').matchAll(/^#+ (.+)$/gm)].map((m) => m[1]).join('|') === HEADINGS.join('|'))
  const uploads = JSON.parse(read('system/uploads.json'))
  test('system: every picture to upload is the kit\'s own bytes', uploads.length > 10 && uploads.every((u) => manifest.files.some((f) => f.sha256 === u.sha256) && sha256(readFileSync(join(made.home, 'system', u.file))) === u.sha256))
  const again = await run(recipe())
  const sys = join(again.home, 'system')
  test('system: the index is refused while a picture has no upload id', /have no upload id yet/.test(throws(() => index(sys))))
  writeFileSync(join(sys, 'uploads.json'), JSON.stringify(uploads.map((u, i) => ({ ...u, blob: `made-up-${i}` }))))
  writeFileSync(join(work, 'live.json'), JSON.stringify({ v: 3, layout: 'files', convertedFrom: { v: 2 }, namespace: 'Boat', groups: ['Logos', 'Old'], assetGroups: { Logos: { files: { gone: {} } }, Old: { name: 'Old', files: {} } }, sections: { a: 'b' } }))
  const fresh = index(sys), onto = index(sys, { onto: join(work, 'live.json') })
  test('system: the index names every upload, in the standard\'s order', fresh.groups.join('|') === 'Logos|Icons|Channel art|Imagery' && fresh.createdOnFiles && Object.values(fresh.assetGroups).flatMap((g) => Object.values(g.files)).length === uploads.length, fresh.groups.join('|'))
  test('system: a live index keeps its birth mark, its name for code and its other groups', onto.convertedFrom && !onto.createdOnFiles && onto.namespace === 'Boat' && onto.sections.a === 'b' && onto.groups.at(-1) === 'Old' && !onto.assetGroups.Logos.files.gone)
  writeFileSync(join(sys, 'uploads.json'), JSON.stringify(uploads.map((u, i) => ({ ...u, blob: `${i + 1}`.padStart(32, '0') }))))
  test('system: the index is refused while its pictures carry the ids of a trial run', /have no upload id yet/.test(throws(() => index(sys))))
  writeFileSync(join(work, 'stored.json'), JSON.stringify({ assets: uploads.map((u, i) => ({ opaque_id: `stored-${i}`, source_sha256: u.sha256, size_bytes: u.size })) }))
  test('system: each picture is named by the id it is stored under, found by its checksum', Object.values(index(sys, { ids: join(work, 'stored.json') }).assetGroups).flatMap((g) => Object.values(g.files)).every((f) => /^stored-/.test(f.blob)))
  writeFileSync(join(sys, 'uploads.json'), JSON.stringify(uploads.map((u, i) => ({ ...u, blob: `made-up-${i}` }))))
  writeFileSync(join(work, 'stored.json'), JSON.stringify({ assets: [] }))
  test('system: a picture that was never stored stops the index', /not among the stored ones/.test(throws(() => index(sys, { ids: join(work, 'stored.json') }))))
  test('system: a mark called a shape says so in a sentence', /a sentence that people read/.test(await run({ ...recipe(), marks: recipe().marks.map((k) => ({ ...k, shape: true })) }).then(() => '', (e) => e.message)))
  { const logos = read('system/project/assets/Logos/README.md'); test('system: the page of logos names every logo file that is there to download', uploads.filter((u) => u.group === 'Logos').every((u) => logos.includes(`\`${u.name}\``) || logos.includes(u.name.replace(/-(on|black|white|colour|transparent)\b.*$/, ''))), logos) }
  test('system: the index says the pages come from code', fresh.editing === 'code' && onto.editing === 'code')
  const home = join(sys, '..', '1 Brand kit (permanent)/manifest.json'), was = readFileSync(home, 'utf8')
  writeFileSync(home, JSON.stringify({ ...JSON.parse(was), oldGroups: { Old: { name: 'Old, do not use', drop: ['moved.png'] } } }))
  writeFileSync(join(work, 'live.json'), JSON.stringify({ v: 3, layout: 'files', convertedFrom: { v: 2 }, groups: ['Old', 'Logos'], assetGroups: { Logos: { files: {} }, Old: { name: 'Old', order: ['moved.png', 'kept.png'], files: { a: { name: 'moved.png' }, b: { name: 'kept.png' } } } } }))
  const renamed = index(sys, { onto: join(work, 'live.json') }), last = renamed.assetGroups['Old, do not use']; writeFileSync(home, was)
  test('system: an old group goes last under its warning, without the picture that moved out', renamed.groups.at(-1) === 'Old, do not use' && !renamed.assetGroups.Old && last.order.join() === 'kept.png' && Object.keys(last.files).join() === 'b')

  // The component pages: a small set for the ferry, filled in from the kit, and each fault that stops it.
  const set = join(brandDir, 'components/saltmarsh-ferry'), kept = (f, text) => { mkdirSync(dirname(join(set, f)), { recursive: true }); writeFileSync(join(set, f), text) }
  const lettered = uploads.findIndex((u) => u.group === 'Logos'), called = `${uploads[lettered].group}/${uploads[lettered].name}`
  kept('set.json', JSON.stringify({ namespace: 'Boat', libraries: [{ name: 'react', version: '18' }], readme: ['- Load `components/bundle.css`.'], site: { skip: 'print', parts: [{ note: 'Headings.', from: [{ css: 'src/site.css', want: '^h1$' }] }] } }))
  kept('page.css', '.pad{margin:0}\n'); kept('bundle.css', '/* The boat */\n{{site}}\n'); kept('index.d.ts', '{{types Sign}}'); kept('Sign/README.md', '# Sign\n'); kept('Sign/Sign.d.ts', 'import * as React from "react";\nexport function Sign(): void;\n')
  const sign = `<!-- @dsCard height=9 -->\n<style>\nb{color:{{token ink night}}}\n</style>\n<img src="{{file ${called}}}" alt=""><i>{{aside Regatta day: Bunting}}</i>\n`
  kept('Sign/preview.html', sign)
  const draw = () => components(at, { out: dirname(again.home), repos: opts.repos }), page1 = join(sys, 'project/components/Sign/preview.html')
  await draw(); await draw()
  const shown = readFileSync(page1, 'utf8')
  test('components: a page is filled in from the kit and set in its frame', shown.includes(`<title>Sign</title><style>\n.pad{margin:0}\nb{color:${tokens.color.tokens.find((t) => t.name === 'ink').value.night}}</style>`) && shown.includes(`src="/_blob/made-up-${lettered}"`) && shown.includes('<i>#8a2f5a</i>') && shown.endsWith('</body></html>\n'), shown)
  test('components: the site\'s own rules and the types of each piece are gathered', /Headings\. \*\/\nh1\{font-family/.test(readFileSync(join(sys, 'project/components/bundle.css'), 'utf8')) && readFileSync(join(sys, 'project/components/index.d.ts'), 'utf8') === 'export function Sign(): void;\n')
  {
    const rules = readFileSync(join(set, 'set.json'), 'utf8'), plain = readFileSync(join(set, 'bundle.css'), 'utf8')
    kept('set.json', rules.replace('"site":{', '"site":{"within":".wrap",')); kept('bundle.css', `${plain}.wrap .go{color:red}\n.wrap button.go:hover{color:blue}\n.wrap{margin:0}\n`); await draw()
    const alone = readFileSync(join(sys, 'project/components/bundle.css'), 'utf8')
    test('components: a rule that needed the site\'s own wrapper draws the piece on a page that has none, and weighs the same', alone.includes('.go.go{color:red}') && alone.includes('button.go.go:hover{color:blue}') && alone.includes('.wrap{margin:0}') && !/\.wrap \S/.test(alone), alone)
    kept('bundle.css', `${plain}.go{background:url(/_blob/x)}\n`); const got = await draw().then(() => 'it was written', (e) => e.message)
    test('components: a stylesheet that asks Claude for a picture is refused, because it breaks on every other page', /asks Claude for a picture/.test(got), got)
    kept('set.json', rules); kept('bundle.css', plain); await draw()
  }
  {
    const rules = readFileSync(join(set, 'set.json'), 'utf8'), bundle = () => readFileSync(join(sys, 'project/components/bundle.css'), 'utf8')
    kept('set.json', rules.replace('"note":"Headings.",', '"note":"Headings.","as":[["h1{","h1.top{"]],')); await draw(); const now = bundle()
    kept('set.json', rules.replace('"note":"Headings.",', '"note":"Headings.","as":[["h9{","h1.top{"]],')); const got = await draw().then(() => 'it was written', (e) => e.message)
    test('components: a rule of the site can be given to a second tag, and a name it does not have is refused', /h1\.top\{font-family/.test(now) && /h9/.test(got), `${got}\n${now}`)
    kept('set.json', rules); await draw()
  }
  test('components: how to load them is said once, before the rules on what never to do', readFileSync(join(sys, 'project/README.md'), 'utf8').split('Load `components/bundle.css`').length === 2 && /bundle\.css`\.\n\n## Never/.test(readFileSync(join(sys, 'project/README.md'), 'utf8')))
  test('components: the index says what they are loaded with', index(sys).namespace === 'Boat' && index(sys).libraries[0].name === 'react')
  {
    kept('page.css', 'p{margin:0}\n'); const got = await draw().then(() => 'it was written', (e) => e.message)
    test('components: a rule for a bare tag in the previews\' own file is refused, because nobody else loads that file', /page\.css gives p a rule/.test(got), got)
    kept('page.css', '.pad{margin:0}\n')
  }
  for (const [name, bad, words] of [['a picture the kit does not have', '{{file Logos/none.svg}}', /no picture "Logos\/none\.svg"/], ['a token it does not have', '{{token ink dusk}}', /no token "ink dusk"/], ['a colour the recipe does not have', '{{aside Regatta day: Rope}}', /no colour "Regatta day: Rope"/]]) {
    kept('Sign/preview.html', sign + bad)
    const got = await draw().then(() => 'it was written', (e) => e.message)
    test(`components: refuses ${name}, and leaves the last good pages alone`, words.test(got) && readFileSync(page1, 'utf8') === shown, got)
  }
  test('kit: the same recipe gives the same bytes', again.files.every((f, i) => f.sha256 === made.files[i].sha256))

  // ---- each fault, planted, stops the kit and says what is wrong --------------------------------------------------------
  const before = sha256(kit('manifest.json'))
  const refuses = async (name, change, words) => {
    const r = recipe(); change(r)
    const got = await run(r).then(() => 'it was built', (e) => e.message)
    test(`refuses ${name}`, words.test(got), got)
  }
  const paint = (r, n) => r.colour.tokens.find((t) => t.name === n)
  await refuses('a missing file', (r) => { r.icons[0].file = 'public/gone.svg' }, /has no file public\/gone\.svg/)
  await refuses('a value typed into the recipe', (r) => { paint(r, 'ink').value = '#14202b' }, /typed into the recipe/)
  await refuses('a colour the stylesheet does not set', (r) => { paint(r, 'ink').var = '--inkk' }, /sets no --inkk/)
  await refuses('an alias that does not resolve', (r) => { paint(r, 'deck').alias = 'gone' }, /points at "gone"/)
  await refuses('an alias in a circle', (r) => { paint(r, 'buoy').alias = 'deck' }, /back at itself/)
  await refuses('an alias that is another colour', (r) => { paint(r, 'deck').alias = 'deep' }, /meant to be the same as deep/)
  await refuses('text under 4.5:1 on its stated ground', (r) => { paint(r, 'buoy').on = ['fog'] }, /buoy on fog: text is 1\.\d+:1 in Day; it needs 4\.5:1/)
  await refuses('a job in a theme where it cannot be read', (r) => { r.jobs['text on the main action'] = 'ink' }, /ink on deck: text is .* in Night/)
  await refuses('a line that cannot be seen on its stated ground', (r) => { paint(r, 'buoy').shows = ['fog'] }, /it needs 3:1/)
  await refuses('a job given words that cannot be read there', (r) => { r.uses.jobs[0].words = 'buoy' }, /A page by day: buoy on fog/)
  await refuses('a font with no licence', (r) => { delete r.fonts[0].licence }, /Suez One 400: has no licence file/)
  await refuses('a licence file that is something else', (r) => { r.fonts[0].licence.file = 'docs/brand.md' }, /not OFL-1\.1/)
  await refuses('a font file that is another font', (r) => { r.fonts[0].web = 'fonts/Actor-Regular.woff2' }, /says it is "Actor"/)
  await refuses('a font weight the file does not have', (r) => { r.fonts[0].weight = '700' }, /is weight 400/)
  await refuses('a picture with no rights line', (r) => { delete r.imagery[0].licence }, /has no "licence"/)
  await refuses('a person in a picture that is not public', (r) => { r.imagery[0].people = 'One rower' }, /must name the live page/)
  await refuses('a mark recoloured with no proof the brand does it', (r) => { delete r.marks[0].variants['on-dark'].usedIn }, /is a recolouring/)
  await refuses('a mark that would not show on its ground', (r) => { r.marks[1].variants['on-dark'].paint.currentColor = 'on-deck' }, /would hardly show/)
  await refuses('a quote the document does not say', (r) => { r.words.never[0].text = 'Never set words in green on fog.' }, /does not say/)
  await refuses('a banner that promises room for words past its safe area', (r) => { r.channel[2].wordsTo = [1499, 'The picture stands there.'] }, /past the safe area/)
  await refuses('a gap with no reason', (r) => { r.none = {} }, /there is no Music/)
  await refuses('a reason for something that is there', (r) => { r.none.Imagery = 'x' }, /does not lack/)
  await refuses('a share card of the wrong size', (r) => { r.channel[0].name = 'share-card-1200x628' }, /is 1200 by 630/)
  await refuses('a word this tool does not know', (r) => { r.colours = {} }, /means nothing to this tool/)
  await refuses('a page from the web with no fingerprint', (r) => { mkdirSync(join(work, 'drop'), { recursive: true }); writeFileSync(join(work, 'drop/a.svg'), '<svg viewBox="0 0 1 1"/>'); r.icons.push({ name: 'a.svg', file: { drop: 'a.svg' } }) }, /needs its sha256/)
  // The banned font is a real one in every way but its name, which is rewritten here so no banned file is kept in this repository.
  const swap = Buffer.from(file('fonts/SuezOne-Regular.ttf')), from = Buffer.from('Suez One', 'utf16le').swap16(), to = Buffer.from('Poppins ', 'utf16le').swap16() // font-rule: names only
  for (let i = swap.indexOf(from); i >= 0; i = swap.indexOf(from, i)) to.copy(swap, i)
  for (let i = swap.indexOf('Suez One', 0, 'latin1'); i >= 0; i = swap.indexOf('Suez One', i, 'latin1')) swap.write('Poppins ', i, 'latin1') // font-rule: names only
  writeFileSync(join(work, 'drop/SuezOne-Regular.ttf'), swap)
  await refuses('a banned font under an innocent file name', (r) => { r.fonts[0].desktop = { drop: 'SuezOne-Regular.ttf', sha256: sha256(swap) } }, /which Krish has ruled out/)
  await refuses('a maker with no licence', (r) => { r.icons[0].maker = 'Somebody' }, /names a maker and no licence/)
  // A picture that still says who made it, in what program and from which template: refused, and let in with those words taken out and every pixel kept.
  const photo = file('pictures/creek-at-slack-water.jpg'), author = Buffer.from('Made by somebody@example.com'), noted = Buffer.concat([photo.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, author.length + 2]), author, photo.subarray(2)])
  writeFileSync(join(work, 'drop/noted.jpg'), noted)
  const withNote = (r) => { r.imagery[0].file = { drop: 'noted.jpg', sha256: sha256(noted) } }
  await refuses('a picture that carries a hidden note', withNote, /carries hidden notes/)
  await refuses('a sample that shows code', (r) => { r.type.families[0].styles[0].sample.shows = "name: 'Sam'" }, /shows code as its sample/)
  await refuses('a private word in a version for guests', (r) => { r.guests = true; r.words.never[0].text += ' Ask Krish.' }, /people outside the company read|does not say/)
  const cleaned = recipe(); withNote(cleaned); cleaned.imagery[0].clean = true
  const washed = await run(cleaned, { out: join(work, 'washed') })
  test('kit: "clean" takes the notes out and leaves the picture as it was', readFileSync(join(washed.kit, washed.files.find((f) => /^Imagery\/.*jpg$/.test(f.path)).path)).equals(photo))
  // What is waiting for a yes, and whose picture is in what, are read back out of the finished pages.
  const back = recipe(); Object.assign(back.imagery[0], { rights: 'not confirmed', called: 'the harbour at dawn' }); back.classPrefix = 'sf-'; back.bios[0].waits = 'Do not use this one yet.'
  const without = await run(back, { out: join(work, 'back') }), reads = (p) => readFileSync(join(without.kit, p), 'utf8')
  test('kit: a picture whose rights are not confirmed stays out until Krish says it may ship, and START HERE names it', !JSON.parse(reads('manifest.json')).files.some((f) => f.path.startsWith('Imagery/') && f.path !== 'Imagery/RIGHTS.csv') && /Left out: A photograph from the site: the harbour at dawn\. Nobody has recorded who took it\./.test(reads('00 START HERE.md')))
  const classes = (p) => [...reads(p).matchAll(/^\s*\.([a-z][\w-]*)/gm)].map((m) => m[1]).sort().join()
  test('kit: a class can carry a prefix, and has the same name in the kit and in the Claude system', /(^|,)sf-/.test(classes('colours/tokens.css')) && classes('colours/tokens.css').split(',').every((c) => c.startsWith('sf-')) && classes('colours/tokens.css') === classes('../system/project/tokens.css'), classes('../system/project/tokens.css'))
  test('kit: a biography that waits says so above its words', reads('Channel art/bios-and-descriptions.txt').includes(`\nDo not use this one yet.\n`))
  // Edition 2: the guide beside START HERE, one line for every kind of picture, a phone that ends just under a round width, and every step a reader is told in the stylesheet too.
  const second = recipe(); Object.assign(second, { edition: 2, kinds: { note: 'Beside words about the river.', list: [{ starts: 'creek', job: 'The river at slack water.' }] } }); second.phone.below = '699.98px'
  const next = await run(second, { out: join(work, 'second') }), its2 = (p) => readFileSync(join(next.kit, p), 'utf8'), sheet = its2('colours/tokens.css'), told = its2('../system/project/README.md')
  test('edition 2: the guide to every file is beside START HERE and covers the pictures', /The Imagery folder\n\n\S+\.jpg\n  The river at slack water\./.test(its2('01 WHICH FILE GOES WHERE.txt')) && !existsSync(join(next.kit, 'Channel art/00 WHICH FILE GOES WHERE.txt')))
  test('edition 2: a phone that ends at 699.98 leaves 700 to the wider sizes, in the words and in the stylesheet', /from 700px wide/.test(told) && !/up to (699|700)/.test(told) && /@media \(max-width: 699\.98px\)/.test(sheet))
  test('edition 2: a phone size says its job, not its own name again', [...JSON.parse(its2('../system/project/tokens.json')).type?.groups?.flatMap((g) => g.styles) ?? []].concat(JSON.parse(its2('../system/project/tokens.json')).spacing?.tokens ?? []).filter((x) => x.name.endsWith('-phone')).every((x) => !x.usage.startsWith(x.name.replace('-phone', '')) && /phone/.test(x.usage)))
  await refuses('a kind of picture with no line in the guide', (r) => { r.edition = 2; r.kinds = { list: [] } }, /"kinds" has no line/)
  const doubt = recipe(); Object.assign(doubt.imagery[0], { rights: 'not confirmed', allowed: { words: 'ship it as it is', on: '2026-12-01' } }); doubt.marks[0].variants['on-light'] = { ...doubt.marks[0].variants['on-light'], proposed: true }
  const unsure = await run(doubt, { out: join(work, 'unsure') }), its = JSON.parse(readFileSync(join(unsure.kit, 'manifest.json'), 'utf8')), rightsFile = readFileSync(join(unsure.kit, 'Imagery/RIGHTS.csv'), 'utf8'), pages = ['00 START HERE.md', '../system/project/README.md'].map((p) => listed(readFileSync(join(unsure.kit, p), 'utf8')))
  const wait = its.files.filter((f) => f.status === 'proposed').map((f) => f.path).sort().join()
  test('kit: the list of what is proposed is the manifest\'s own, a logo included, in both places', wait.includes('logos/') && pages.every((p) => p.paths.sort().join() === wait && p.count === wait.split(',').length), JSON.stringify(pages))
  test('kit: a picture whose rights are not confirmed says so, and claims no end date', its.files.filter((f) => f.rights === 'not confirmed').length > 0 && /not known/.test(rightsFile) && its.files.filter((f) => f.rights).every((f) => f.status !== 'live'), rightsFile)
  {
    const record = { path: 'manifest.json', status: 'live', sha256: sha256(readFileSync(join(unsure.kit, 'manifest.json'))) }
    const start = join(unsure.kit, '00 START HERE.md'), short = readFileSync(start, 'utf8').replace(/(This|These) \d+ files? (is|are) proposed/, 'These 9 files are proposed'); writeFileSync(start, short)
    test('kit: a list that leaves out a proposed file is caught', /says 9 files are proposed/.test(throws(() => prove(unsure.kit, unsure.system, its.files.map((f) => (f.path === '00 START HERE.md' ? { ...f, sha256: sha256(Buffer.from(short)) } : f)).concat(record), []))), throws(() => prove(unsure.kit, unsure.system, its.files.concat(record), [])))
  }
  test('a refused kit leaves the last good one alone', sha256(kit('manifest.json')) === before)

  // ---- the look moves ---------------------------------------------------------------------------------------------------
  writeFileSync(at, JSON.stringify(recipe()))
  test('check: quiet while the live look is the kit\'s look', (await check(at, opts)).changed.length === 0)
  writeFileSync(join(repo, 'src/site.css'), readFileSync(join(repo, 'src/site.css'), 'utf8').replace('--buoy: #f5b800', '--buoy: #f5a000'))
  commit()
  const moved = await check(at, opts)
  test('check: names the value that changed', moved.changed.length === 1 && /buoy value: was #f5b800, is #f5a000/.test(moved.changed[0]) && moved.moved.length === 1, JSON.stringify(moved))

  if (BROWSER) {
    writeFileSync(at, JSON.stringify(recipe()))
    const full = await run(recipe(), { browser: true, out: KEEP || join(work, 'full') }), f = (p) => full.files.find((x) => x.path === p)
    test('whole kit: the PDFs and pictures are there at their true size', ['brand-book.pdf', 'colours/palette.pdf', 'logos/saltmarsh-ferry-logos-print.pdf', 'Templates/saltmarsh-ferry-deck.pptx', 'Channel art/how-they-crop.jpg'].every(f) && f('logos/saltmarsh-ferry-flag-on-dark-1024.png').width === 1024 && f('logos/saltmarsh-ferry-wordmark-black-2400w.png').width === 2400 && f('Email/saltmarsh-ferry-email-banner-1040x160.png').height === 160)
    test('whole kit: START HERE lists what is proposed and says not to publish it', /Do not publish these until Krish says yes\.\*\* These \d+ files are proposed:/.test(readFileSync(join(KEEP || join(work, 'full'), 'saltmarsh-ferry', KIT, '00 START HERE.md'), 'utf8')))
    // Somebody uses it: every template filled with other words, then the same with one length made a lie.
    const home = join(KEEP || join(work, 'full'), 'saltmarsh-ferry'), quiet = () => {}, spec = { first: ['14202B', 'F5B800'] }
    const use = (x = home) => useSlides(x, { spec, log: quiet }), whole = await use()
    test('used: every place in every template holds the words its note calls safe', whole.length === 0, whole.join('\n'))
    {
      // A file is read as it ships, before any word is changed: a line that turns over, and a preview that is a picture of something else.
      const ships = async (from, to) => { const to2 = join(work, 'ships'); cpSync(home, to2, { recursive: true }); execFileSync('python3', ['-c', 'import sys,zipfile,shutil\np,a,b=sys.argv[1:]\nz=zipfile.ZipFile(p);l=[(i,z.read(i)) for i in z.infolist()];z.close()\nassert any(a.encode() in d for _,d in l)\nw=zipfile.ZipFile(p,"w",zipfile.ZIP_DEFLATED)\nfor i,d in l: w.writestr(i.filename,d.replace(a.encode(),b.encode()))\nw.close()', join(to2, KIT, 'Templates/saltmarsh-ferry-deck.pptx'), from, to]); const got = (await use(to2)).join('\n'); rmSync(to2, { recursive: true }); return got }
      const other = await ships('the whole deck', 'the lower deck'), over = await ships('the whole deck', 'the whole deck and the harbour')
      test('used: a preview that is not a picture of its template is a fault, before any word is changed', /as it comes[\s\S]*its preview has other words/.test(other), other)
      test('used: a line that turns over in the file as it ships is a fault, before any word is changed', /as it comes[\s\S]*is drawn as \d/.test(over), over)
    }
    const plain = join(work, 'plain'), pageOf = (html) => useWeb(plain, { spec: { pages: { 'a page': html } }, log: quiet })
    mkdirSync(join(plain, 'system/project/components'), { recursive: true }); writeFileSync(join(plain, 'system/components.json'), '{"namespace":"Boat"}'); writeFileSync(join(plain, 'system/project/tokens.css'), '')
    const good = '<div style="padding:24px;background:#fff;color:#111"><h1 style="margin:0 0 32px;font:700 60px/1 serif">Any page</h1><p style="margin:0">One plain sentence.</p></div>', clean = await pageOf(good)
    test('used: a page with nothing wrong passes at every size', clean.length === 0, clean.join('\n'))
    const sheets = (await pageOf(good.replace('</div>', '</div><div style="margin-top:-20px;padding:26px 24px;background:#14202b;color:#fff"><h2 style="margin:0;font:700 28px/1 serif">The next sheet</h2></div>'))).join('\n')
    test('used: a heading on a sheet that lies over the one before passes', sheets === '', sheets)
    for (const [name, change, words] of [['a heading that stands against the button over it', (h) => h.replace('</div>', '<a style="display:block;margin:20px 0 0;background:#14202b;color:#fff;height:48px">Go on</a><h2 style="margin:0;font:700 28px/1 serif">The next part</h2></div>'), /touches a line or a box over it/], ['a headline whose tails run into the words under it', (h) => h.replace('margin:0 0 32px', 'margin:0'), /touches|stand over/], ['words that are wider than a phone', (h) => h.replace('One plain', '<span style="white-space:nowrap">One plain long line that nobody can read on a phone at all</span> plain'), /outside the window/], ['words nobody can read on their ground', (h) => h.replace('color:#111', 'color:#eee'), /to 1 on its ground/], ['a figure that runs into a drawing beside it', (h) => h.replace('One plain', '<span style="display:inline-block;width:20px;white-space:nowrap">1,000,000</span><i style="display:inline-block;width:40px;height:20px;background:#a02020"></i> plain'), /runs over a drawing/], ['a picture that is not in the folder', (h) => h.replace('One plain', '<img src="/gone.png" alt=""> plain'), /not in the folder|did not load/]]) {
      const got = (await pageOf(change(good))).join('\n'); test(`used: finds ${name}`, words.test(got), got || 'nothing')
    }
    {
      // A piece that takes a reader somewhere, pressed by a hand: right, and with each fault a hand would meet.
      const boat = join(plain, 'system/project/components'); mkdirSync(join(boat, 'Nav'), { recursive: true }); writeFileSync(join(boat, 'bundle.css'), 'a,button{color:inherit;display:inline-block;padding:12px;font:16px serif;border:0}[aria-current]{border-bottom:3px solid #14202b}')
      writeFileSync(join(boat, 'bundle.js'), 'window.Boat={Nav:({links,current})=>React.createElement("nav",null,links.map(([n,go])=>React.createElement(typeof go==="string"?"a":"button",{key:n,...(typeof go==="string"?{href:go}:{onClick:go}),"aria-current":n===current?"page":undefined},n)))}')
      const tap = (jsx) => { writeFileSync(join(boat, 'Nav/README.md'), `# Nav\n\n\`\`\`jsx\n${jsx}\n\`\`\`\n`); return useNav(plain, { spec: { nav: { examples: { Nav: { all: ['Times', 'Fares'], current: 'Times' } } } }, log: quiet }) }
      const right = await tap('<Nav current="Times" links={[["Times", "/times"], ["Fares", showFares]]} />')
      test('used: a piece with one address and one action passes when both work', right.length === 0, right.join('\n'))
      for (const [name, jsx, words, css] of [['a link that goes nowhere', '<Nav current="Times" links={[["Times", "/times"], ["Fares", "#"]]} />', /“Fares” goes nowhere/], ['a button that does nothing', '<Nav current="Times" links={[["Times", "/times"], ["Fares", () => {}]]} />', /pressing “Fares” does nothing/], ['a place nobody can reach', '<Nav current="Times" links={[["Times", "/times"]]} />', /nobody can reach “Fares”/], ['an open page nothing marks', '<Nav links={[["Times", "/times"], ["Fares", "/fares"]]} />', /nothing says that “Times” is open/], ['a link in the browser’s own blue', '<Nav current="Times" links={[["Times", "/times"], ["Fares", "/fares"]]} />', /“Fares” has no colour of its own/, 'a{padding:12px}']]) { if (css) writeFileSync(join(boat, 'bundle.css'), css); const got = (await tap(jsx)).join('\n'); test(`used: finds ${name}`, words.test(got), got || 'nothing') }
    }
    const same = await run(recipe(), { browser: true, out: join(work, 'full2') })
    const differ = full.files.filter((x, i) => x.sha256 !== same.files[i].sha256).map((x) => x.path)
    test('whole kit: made twice, it is the same', differ.length === 0, differ.join(', '))
    const spoil = async (name, change, words) => { writeFileSync(join(brandDir, 'layout.mjs'), change(readFileSync(join(FIXTURE, 'layout.mjs'), 'utf8'))); const got = await run(recipe(), { browser: true, out: join(work, 'bad') }).then(() => 'it was built', (e) => e.message); test(`the page check refuses ${name}`, words.test(got), got) }
    await spoil('words that run off the page', (s) => s.replace('.list{position:absolute;left:56px', '.list{position:absolute;left:800px'), /run off the page/)
    await spoil('text nobody can read', (s) => s.replace('.quiet{color:var(--slack)}', '.quiet{color:var(--tideline)}'), /needs 4\.5:1/)
    await spoil('a font from outside the brand', (s) => s.replace('font:400 34px/38px var(--font-headline)}', 'font:400 34px/38px Georgia}'), /not this brand's font/)
    await spoil('a weight the browser would have to fake', (s) => s.replace('.rules p{', '.rules p{font-weight:700;'), /would fake it/)
    await spoil('words over other words', (s) => s.replace('padding:16px 0 20px;align-items', 'height:24px;padding:16px 0 20px;align-items'), /stands over/)
    await spoil('a line drawn through words', (s) => s.replace('padding:16px 0 20px;align-items', 'height:24px;padding:16px 0 20px;align-items'), /a line is drawn through these words/)
    await spoil('a slide with a value nobody filled in', (s) => s.replace('The next boat\\ngoes at', 'undefined'), /slide 1 holds something this tool should have filled in/)
    await spoil('a page that leaves out a rule', (s) => s.replace('k.words.never.map', 'k.words.never.slice(1).map'), /never says/)
  }
} finally { rmSync(work, { recursive: true, force: true }) }

// ---- the real recipes -----------------------------------------------------------------------------------------------------
const BOOKS = join(HERE, '../brand-kits'), recipes = existsSync(BOOKS) ? readdirSync(BOOKS).filter((f) => f.endsWith('.json')).map((f) => ({ f, r: JSON.parse(readFileSync(join(BOOKS, f), 'utf8')) })) : []
const faces = new Map(), layouts = new Map(), pieces = new Map()
for (const { f, r } of recipes) {
  test(`${f}: named for its brand, and its layout is beside it`, f === `${r.brand}.json` && existsSync(join(BOOKS, r.layout)))
  const lead = r.type.families[0].family
  test(`${f}: no other brand has its headline font`, !faces.has(lead), faces.get(lead)); faces.set(lead, f)
  test(`${f}: no other brand uses its layout`, !layouts.has(r.layout), layouts.get(r.layout)); layouts.set(r.layout, f)
  const lines = new Set(readFileSync(join(BOOKS, r.layout), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l.length > 30))
  for (const [other, theirs] of pieces) { const same = [...lines].filter((l) => theirs.has(l)).length / Math.min(lines.size, theirs.size); test(`${f}: its pages are not ${other}'s with new colours`, same < 0.35, `${Math.round(same * 100)}% of the lines are the same`) }
  pieces.set(f, lines)
  if (!existsSync(join(BOOKS, 'components', r.brand))) continue
  const set = setOf(join(BOOKS, f)), text = (x) => readFileSync(join(set.dir, x), 'utf8'), own = set.files.filter((x) => /^[^/]+\/preview\.html$/.test(x)).map((x) => x.split('/')[0])
  test(`${f}: every component page has its card line, and all but the cover have their rules beside them`, own.length > 0 && own.every((n) => page(n, text(`${n}/preview.html`), text('page.css')) && (n === 'Cover' || set.files.includes(`${n}/README.md`))))
  test(`${f}: its component pages name pictures by file, never by an upload's id`, !set.files.some((x) => /_blob\/|\/tmp\/|claude\.ai/.test(text(x))), set.files.filter((x) => /_blob\/|\/tmp\/|claude\.ai/.test(text(x))))
  test(`${f}: no em dash and no straight quote in what a designer reads`, set.files.filter((x) => x.endsWith('.md')).every((x) => !text(x).includes('\u2014') && !straight(text(x))), set.files.filter((x) => x.endsWith('.md') && (text(x).includes('\u2014') || straight(text(x)))).map((x) => `${x}: ${straight(text(x))}`))
}

console.log(`\n${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
