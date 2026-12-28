#!/usr/bin/env node
/**
 * Builds one brand's whole library and its Claude design system files from that brand's own source files.
 *
 *   node scripts/brand-kit/build.mjs brand-kits/<brand>.json --out <folder>
 *   node scripts/brand-kit/build.mjs check brand-kits/<brand>.json      has the live look moved since this recipe?
 *
 *   node scripts/brand-kit/build.mjs index <folder>/<brand>/system [--ids <list_assets.json>] [--onto <index.json>] [--note <what changed>]    the Claude index, once the pictures are up
 *
 * --repos <a,b>     folders that hold checkouts (default: beside this repository, and the folder above that)
 * --drop <folder>   files the recipe says are handed over and that are not in brand-kits/files/<brand>/
 * --date <day>      the day the kit is made (default today)
 * --no-browser      everything that needs no browser, for a quick look and for CI; not a kit to ship
 *
 * It only writes to --out. It uploads nothing. README.md beside this file says how to add a brand.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { bytes as toBytes, contrast, hex, parseColour, tenth } from './lib/colour.mjs'
import { readFont, ruling, sameFamily } from './lib/font.mjs'
import { maker, makerOf, needs } from './lib/maker.mjs'
import { boxOf, drawing, variant } from './lib/mark.mjs'
import { hiddenNotes, sizeOf, withoutNotes } from './lib/picture.mjs'
import { pptx, slidePages } from './lib/pptx.mjs'
import { paper, Press } from './lib/press.mjs'
import { measure, said as lengths, unmeasured } from './lib/room.mjs'
import { Sources, sha256 } from './lib/source.mjs'
import { bands, readTokens } from './lib/tokens.mjs'
import { FOLDERS, GROUPS, american, bios, csv, curly, guidePath, introduced, listed, paletteText, readme, rounded, startHere, straight, untidy, upTo, whichFile } from './lib/words.mjs'

export const KIT = '1 Brand kit (permanent)'
/** Where every value came from. It stays beside the kit and is never uploaded. */
export const INSIDE = 'made-from.json'
const HERE = dirname(fileURLToPath(import.meta.url)), HARNESS = resolve(HERE, '../..')
const TOOL = 'krishanraja/ai-harness scripts/brand-kit'
const LICENCES = { 'OFL-1.1': /SIL OPEN FONT LICENSE/i, 'Apache-2.0': /Apache License/i, 'UFL-1.0': /UBUNTU FONT LICENCE/i }
const ICONS = { 'favicon.svg': 0, 'favicon.ico': [16, 32, 48], 'favicon-16x16.png': 16, 'favicon-32x32.png': 32, 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512, 'icon-maskable-512.png': 512 }
const KINDS = { icon: [[1024, 1024], [512, 512]], square: [[1080, 1080]], wide: [[2400, null]], symbol: [[512, 512]] }
const WORDS = ['who', 'voice', 'layout', 'pictures', 'motion', 'components', 'do', 'never']
const SECTIONS = ['cover', 'logo', 'colours', 'type', 'shape', 'pictures', 'rules']
const KEYS = ['$note', 'brand', 'name', 'layout', 'repo', 'repos', 'is', 'look', 'owner', 'claude', 'words', 'colour', 'asides', 'jobs', 'type', 'spacing', 'spacingFrom', 'radius', 'radiusFrom', 'shadow', 'shadowFrom', 'fonts', 'marks', 'icons', 'logoNote', 'channel', 'bios', 'imagery', 'leftOut', 'templates', 'email', 'music', 'none', 'retired', 'phone', 'lowWindow', 'smallScreen', 'uses', 'smallest', 'symbols', 'notes', 'oldGroups', 'drive', 'questions', 'start', 'wholeSizes', 'classPrefix', 'guests', 'boxes', 'windows', 'edition', 'kinds', 'laidOut', 'office', 'maker', 'owns', 'rightsLine', 'spelling']
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\b(ghp|gho|ghs|github_pat|sk|rk|xox[abp])[-_][A-Za-z0-9_-]{16,}|\bAKIA[0-9A-Z]{16}\b|\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/
/**
 * What each network covers or trims, as boxes on the file: [x, y, width, height]. "round" is a profile picture shown as a circle.
 * YouTube publishes its safe strip. LinkedIn, X and Facebook publish no exact figures for this, so theirs are the nearest known and the sheet says so.
 */
const CROPS = {
  'profile-picture-1080': { circle: true, says: 'Most networks show the circle and hide the corners.' },
  'youtube-banner-2560x1440': { keep: [0, 508, 2560, 424], says: 'A computer shows this strip. A television shows all of it.', phone: { show: [507, 508, 1546, 424], says: 'A phone shows only the middle of that strip.' } },
  'facebook-cover-1640x856': { keep: [0, 116, 1640, 624], says: 'A computer trims the top and bottom.', phone: { keep: [59, 0, 1522, 856], says: 'A phone trims the sides.' } },
  'x-header-1500x500': { hide: [40, 330, 340, 340], round: true, says: 'The profile picture covers the lower left.', phone: { hide: [58, 330, 330, 330], round: true, says: 'On a phone the top edge also sits behind the clock and the back button.', bar: 170 } },
  'linkedin-personal-banner-1584x396': { hide: [48, 180, 400, 400], round: true, says: 'The profile picture covers the lower left.', phone: { hide: [60, 134, 524, 524], round: true, says: 'On a phone the picture is larger and covers more.' } },
  // The size LinkedIn's own help page asks for since 2026: linkedin.com/help/linkedin/answer/a563309, read on 27 December 2026. The same shape as the older 1128 by 191.
  'linkedin-company-banner-1512x256': { hide: [32, 121, 201, 201], says: 'The company logo covers the lower left, as a square.', phone: { hide: [62, 113, 282, 282], says: 'On a phone the logo is larger and covers more.' } },
  'linkedin-company-banner-1128x191': { hide: [24, 90, 150, 150], says: 'The company logo covers the lower left, as a square.', phone: { hide: [46, 84, 210, 210], says: 'On a phone the logo is larger and covers more.' } },
}
/** What is left for words once every network has covered or trimmed its part, in the file's own pixels: [left, top, right, bottom], or null. */
export function safeBox(c) {
  const r = cropOf(c.name)
  if (!r || r.circle) return null
  const views = [r, r.phone].filter(Boolean), box = views.map((v) => v.keep ?? v.show).filter(Boolean), hides = views.filter((v) => v.hide).map((v) => v.hide)
  if (hides.length) { const edge = Math.max(...hides.map((h) => h[0] + h[2])), from = Math.ceil((edge + c.width * 0.035) / 20) * 20; return [from, Math.max(0, ...views.map((v) => v.bar ?? 0)) || 20, c.width - 40, c.height - 20] }
  return [Math.max(...box.map((b) => b[0])), Math.max(...box.map((b) => b[1])), Math.min(...box.map((b) => b[0] + b[2])), Math.min(...box.map((b) => b[1] + b[3]))]
}
/** The same, in words. The build measures every banner it draws against it (press.mjs, "safe"). */
function safeOf(c) {
  const r = cropOf(c.name), box = safeBox(c)
  if (!r) return ''
  if (r.circle) return 'Keep everything that matters inside the circle that touches all four edges.'
  const covered = [r, r.phone].filter((v) => v?.hide).map((v) => v.hide[0] + v.hide[2])
  const [end, why] = c.wordsTo ?? [box[2]]
  if (end > box[2]) throw new Error(`${c.name}: "wordsTo" is past the safe area, which ends at ${box[2]}`)
  return `Safe area: keep every word between ${box[0]} and ${end} pixels from the left, and between ${box[1]} and ${box[3]} from the top.${why ? ` ${why}` : ''}${covered.length ? ` The picture on the profile covers everything up to ${Math.max(...covered)}.` : ''}`
}
const cropOf = (name) => CROPS[name.replace(/-line(?=-\d+x\d+$)/, '')]
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export class Problems extends Error {
  constructor(brand, list) { super(`${brand}: ${list.length} problem${list.length === 1 ? '' : 's'}, so no kit was made\n${list.map((p) => `  - ${p}`).join('\n')}`); this.list = list }
}

/** Every font file, checked by its own name table against Krish's list, with its licence. */
async function readFonts(recipe, sources, attempt) {
  const out = []
  for (const f of recipe.fonts ?? []) await attempt(`font ${f.family} ${f.weight}`, async () => {
    const style = f.style ?? 'normal', printOnly = f.printOnly
    if (!/^\d{1,4}( \d{1,4})?$/.test(f.weight ?? '')) throw new Error('needs "weight": "400", or "300 800" for a variable font')
    const kind = LICENCES[f.licence?.kind]
    if (!f.licence?.file) throw new Error('has no licence file')
    if (!kind) throw new Error(`has the licence "${f.licence.kind}"; this tool knows ${Object.keys(LICENCES).join(', ')}`)
    const licence = await sources.file(f.licence.file)
    if (!kind.test(licence.bytes.toString('utf8'))) throw new Error(`has a licence file that is not ${f.licence.kind}`)
    const read = async (ref, what) => {
      const { bytes, from } = await sources.file(ref)
      let is
      try { is = readFont(bytes) } catch (e) { throw new Error(`${what} file ${e.message}`) }
      const rule = ruling(is.family) ?? ruling(is.menuFamily)
      if (rule && !(rule === 'banned' && printOnly)) throw new Error(`${what} file is ${is.family}, which Krish has ruled out`)
      // A file that holds every width goes by the name of the width it opens at, such as "Encode Sans Condensed".
      const named = is.axes.wdth ? is.family.replace(/ (Extra ?Condensed|Semi ?Condensed|Condensed|Semi ?Expanded|Expanded)$/, '') : is.family
      if (!sameFamily(named, f.family) && !sameFamily(is.menuFamily, f.family)) throw new Error(`${what} file says it is "${is.family}"`)
      if (is.style !== style) throw new Error(`${what} file is ${is.style}`)
      const [low, high = low] = f.weight.split(' ').map(Number)
      if (is.axes.wght ? low < is.axes.wght[0] || high > is.axes.wght[1] : low !== high || is.weight !== low) throw new Error(`${what} file is weight ${is.axes.wght?.join(' to ') ?? is.weight}`)
      const path = decodeURIComponent((ref.path ?? ref.url ?? ref.drop ?? ref).split('?')[0])
      return { bytes, from, ...is, name: ref.as ?? basename(path).replace(/[^\w.,[\]-]/g, '-') }
    }
    if (!f.desktop && !f.noDesktop) throw new Error('has no desktop file (or say why in "noDesktop")')
    const desktop = f.desktop && await read(f.desktop, 'desktop'), web = f.web && !printOnly && await read(f.web, 'web')
    if (desktop && !['ttf', 'otf'].includes(desktop.format)) throw new Error('desktop file must be a TTF or OTF')
    if (web && web.format === 'ttf' && web.bytes.length > 400_000) throw new Error('web file is a large TTF: name the WOFF2')
    if (!desktop && !web) throw new Error('names no file')
    // A site may take a few characters from a second font, because its own draws them badly, and load that font under a name of its own.
    if (f.only && !(f.as && (recipe.fonts ?? []).some((x) => x.family === f.instead))) throw new Error('"only" needs "as", the name the site loads it under, and "instead", the font whose characters it stands in for')
    out.push({ ...f, style, desktop, web, licence: { ...licence, kind: f.licence.kind, name: `${f.licence.kind === 'OFL-1.1' ? 'OFL' : f.licence.kind}-${f.family.replace(/\s+/g, '')}.txt` } })
  })
  return out
}

async function readMarks(recipe, sources, tokens, attempt) {
  const out = []
  for (const m of recipe.marks) await attempt(`mark ${m.thing}`, async () => {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.thing)) throw new Error('"thing" must be lower case with hyphens')
    if (!KINDS[m.kind]) throw new Error('"kind" must be icon, square, wide or symbol')
    for (const k of ['title', 'clearSpace', 'smallest']) if (!m[k]) throw new Error(`has no ${k}`)
    const drawn = m.from && await drawing(m.from, sources)
    const variants = []
    for (const [ground, v] of Object.entries(m.variants)) await attempt(`mark ${m.thing} ${ground}`, async () => {
      if (!/^(on-dark|on-light|black|white|transparent|on-colour(-[a-z0-9]+)*)$/.test(ground)) throw new Error('is not a ground the standard knows')
      const paint = v.paint ?? (['black', 'white'].includes(ground) ? { '*': ground } : null)
      const under = v.on ? tokens.colour(v.on.token ?? v.on, v.on.theme) : parseColour(ground === 'white' ? '#000' : '#fff')
      if (!v.on && /^on-/.test(ground)) throw new Error('needs "on", the brand colour it sits on')
      const status = v.proposed ? 'proposed' : v.status ?? m.status ?? recipe.look.status
      if (v.png) {
        // A mark with no vector may come in more than one true size. The first is the one people are sent to.
        const rasters = []
        for (const ref of [v.png].flat()) { const { bytes, from } = await sources.file(ref), is = sizeOf(bytes); if (is.type !== 'image/png') throw new Error('is not a PNG'); rasters.push({ bytes, from, ...is }) }
        return void variants.push({ ground, under, status, raster: rasters[0], rasters })
      }
      let from, svg
      if (v.svg) { ({ from } = await sources.file(v.svg)); svg = variant(await drawing({ svg: v.svg }, sources), paint && !['black', 'white'].includes(ground) ? paint : v.paint ?? 'as drawn', (n) => tokens.hexOf(n, v.on?.theme), m.label ?? m.title) } else {
        if (!drawn) throw new Error('has neither a drawing ("from") nor a file of its own')
        if (!paint) throw new Error('says nothing about its paint ("as drawn", or which paint becomes which colour)')
        if (paint !== 'as drawn' && !['black', 'white'].includes(ground) && !v.proposed) {
          if (!v.usedIn) throw new Error('is a recolouring: name where the brand already uses it ("usedIn"), or mark it "proposed"')
          if (!(await sources.text(v.usedIn.in)).includes(v.usedIn.has)) throw new Error(`${v.usedIn.in} does not hold "${v.usedIn.has}"`)
        }
        svg = variant(drawn, paint, (n) => tokens.hexOf(n, v.on?.theme), m.label ?? m.title, { ...m.vars, ...v.vars })
        from = { repo: sources.repos[''].name, commit: sources.repos[''].commit, path: where(m.from) }
      }
      const best = Math.max(...[...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-f]+)"/g)].map(([, c]) => contrast(parseColour(c), under)))
      if (best < 3) throw new Error(`is ${best.toFixed(2)}:1 on its ground and would hardly show; it needs 3:1`)
      variants.push({ ground, under, status, svg, from, box: boxOf(svg) })
    })
    out.push({ ...m, variants })
  })
  return out
}
const where = (f) => { if (f.row) return where(f.row.of[0].from); const r = f.svg ?? f.barcode?.patterns ?? f.markup ?? f.font ?? f.shapes?.map((s) => Object.values(s).flatMap((v) => [v, ...Object.values(v?.values ?? {})]).find((v) => v?.code)).find(Boolean) ?? f.viewBox; return typeof r === 'string' ? r : r.path ?? r.code ?? r.url ?? r.npm ?? r.drop }

/** The words on a coloured shape say what is under them, so the preview can check them, and that has to be what is really there. */
function grounded(slide, n) {
  for (const [i, b] of slide.boxes.entries()) if (b.on) {
    const x = b.x + Math.min(b.w, b.size) / 2, y = b.y + Math.min(b.h, b.size) / 2, under = slide.boxes.slice(0, i).findLast((o) => o.fill && !o.points && !o.round && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h)?.fill ?? slide.ground
    if (under.slice(0, 7).toLowerCase() !== b.on.slice(0, 7).toLowerCase()) throw new Error(`slide ${n}: “${b.text.slice(0, 30)}” says it stands on ${b.on}, and ${under} is under it`)
  }
}

/** Files a recipe needs that no repository or package serves, such as a fixed cut of a variable font, are kept beside the recipes. */
const kept = (recipePath, recipe) => join(dirname(resolve(recipePath)), 'files', recipe.brand)

export async function build(recipePath, { out, repos, drop, date = new Date().toISOString().slice(0, 10), browser = true, log = () => {} } = {}) {
  const recipe = JSON.parse(readFileSync(recipePath, 'utf8'))
  const problems = []
  const attempt = async (what, fn) => { try { return await fn() } catch (e) { problems.push(`${what}: ${e.message}`) } }
  const halt = () => { if (problems.length) throw new Problems(recipe.name ?? recipePath, problems) }

  // 1. The recipe itself.
  for (const k of Object.keys(recipe)) if (!KEYS.includes(k)) problems.push(`the recipe has "${k}", which means nothing to this tool`)
  for (const k of ['brand', 'name', 'layout', 'repo', 'is', 'look', 'owner', 'words', 'colour', 'jobs', 'type', 'fonts', 'marks', 'icons', 'none']) if (recipe[k] === undefined) problems.push(`the recipe has no "${k}"`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(recipe.brand ?? '')) problems.push('"brand" must be lower case with hyphens: it starts every file name')
  if (!['live', 'approved', 'proposed'].includes(recipe.look?.status)) problems.push('"look.status" must be live, approved or proposed')
  for (const mark of recipe.marks ?? []) if (mark.shape !== undefined && (typeof mark.shape !== 'string' || !/[.]$/.test(mark.shape))) problems.push(`"shape" on the mark "${mark.thing}" is a sentence that people read, ending in a full stop`)
  for (const k of WORDS) if (!recipe.words?.[k]?.length) problems.push(`"words.${k}" is empty, and the README and the brand book need it`)
  halt()
  const roots = repos ?? [resolve(HARNESS, '..'), resolve(HARNESS, '../..')]
  const sources = new Sources({ repos: { '': recipe.repo, ...recipe.repos }, roots, drop: [drop, kept(recipePath, recipe)], cache: join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'brand-kit') })
  const layoutFile = resolve(dirname(recipePath), recipe.layout)
  if (!existsSync(layoutFile)) throw new Problems(recipe.name, [`no layout at ${recipe.layout}`])
  const layout = (await import(`${pathToFileURL(layoutFile).href}?${statSync(layoutFile).mtimeMs}`)).default

  // 2. Everything that is read. Nothing is written until all of it holds.
  const fonts = await readFonts(recipe, sources, attempt)
  const tokens = await readTokens(recipe, sources, fonts, attempt)
  halt()
  // Palettes that belong to one page or one piece and must never join the brand's own colours.
  const asides = []
  for (const a of recipe.asides ?? []) await attempt(`the colours of ${a.name}`, async () => {
    if (!a.name || !a.where) throw new Error('need a "name" and "where" they may be used')
    const colours = []
    for (const c of a.colours) { const v = parseColour(await sources.value(c.value)); if (!v || !c.usage) throw new Error(`"${c.name}" is not a colour with a usage line`); colours.push({ name: c.name, usage: c.usage, hex: hex(v), rgb: toBytes(v).join(', ') }) }
    asides.push({ name: a.name, where: a.where, colours })
  })
  const marks = await readMarks(recipe, sources, tokens, attempt)
  const rules = []
  const quote = async (kind, q) => {
    if (typeof q !== 'object' || !q.text) throw new Error('must be { text, in } or { text, by: "kit" }')
    // A number in a rule is read from the source like any other value: "{name}px" with "values": { "name": where it is }.
    for (const [name, { times = 1, ...ref }] of Object.entries(q.values ?? {})) { if (!q.text.includes(`{${name}}`)) throw new Error(`has no {${name}} to fill`); const n = parseFloat(await sources.value(ref)) * times; if (!Number.isFinite(n)) throw new Error(`{${name}} is not a number`); q.text = q.text.replaceAll(`{${name}}`, String(Math.round(n))) }
    if (/[\u2013\u2014]/.test(q.text)) throw new Error(`"${q.text.slice(0, 50)}" has a long dash: quote another line`)
    if (q.says) await sources.proves(q.says)
    else if (q.by !== 'kit') await sources.proves(q)
    rules.push({ kind, text: q.text, ...(q.says ? { from: q.says.repo ? `${sources.repos[q.says.repo].name}:${q.says.in}` : q.says.in, saysThere: q.says.text } : q.by === 'kit' ? { setBy: 'this kit' } : { from: q.repo ? `${sources.repos[q.repo].name}:${q.in}` : q.in }) })
  }
  await attempt('"is"', () => quote('what it is', recipe.is))
  for (const [k, list] of Object.entries(recipe.words)) for (const q of list) await attempt(`words.${k}`, () => quote(k, q))
  if (recipe.smallest) await attempt('"smallest"', () => quote('smallest', recipe.smallest))
  if (recipe.uses) await attempt('"uses"', async () => {
    await quote('which colours', recipe.uses.rule)
    for (const j of recipe.uses.jobs) for (const [what, need] of [['words', 4.5], ['accent', 3], ['button', 3], ['ring', 3]]) if (j[what] && !j[what].text && !j.ground.text) { const r = contrast(tokens.colour(j[what], j.theme), tokens.colour(j.ground, j.theme)); if (r < need) throw new Error(`${j.job}: ${j[what]} on ${j.ground} is ${r.toFixed(2)}:1 and needs ${need}:1`) }
  })
  for (const m of marks) for (const k of ['clearSpace', 'smallest']) await attempt(`mark ${m.thing} ${k}`, () => quote(k, m[k]))
  for (const b of recipe.bios ?? []) await attempt(`bio ${b.where}`, async () => { await quote('bio', b); if (b.limit && [...b.text].length > b.limit) throw new Error(`is ${[...b.text].length} characters and the limit is ${b.limit}`) })

  const icons = []
  for (const i of recipe.icons) await attempt(`icon ${i.name ?? i.file?.path ?? i.file}`, async () => {
    const { bytes, from } = await sources.file(i.file), is = sizeOf(bytes), name = i.name ?? basename(from.path), want = i.size ?? ICONS[name]
    if (!is.type) throw new Error('is not a picture')
    const got = is.sizes ?? [is.width]
    if (want && ![want].flat().every((n) => got.includes(n))) throw new Error(`is ${got.join(', ')} pixels and should be ${[want].flat().join(', ')}`)
    if (i.maker && !i.licence) throw new Error('names a maker and no licence')
    icons.push({ name, bytes, from, ...is, use: i.use, status: i.status, maker: i.maker, licence: i.licence, people: i.people, ends: i.ends, rights: i.rights })
  })
  const channel = []
  for (const c of recipe.channel ?? []) await attempt(`channel art ${c.name}`, async () => {
    const m = /-(\d+)(?:x(\d+))?$/.exec(c.name)
    if (!m) throw new Error('must end in its size, like share-card-1200x630')
    if (!c.where) throw new Error('does not say where it goes ("where")')
    const size = { width: Number(m[1]), height: Number(m[2] ?? m[1]) }
    if (!c.file) return void channel.push({ ...c, ...size, drawn: true, status: c.status ?? 'proposed' })
    const { bytes, from } = await sources.file(c.file), is = sizeOf(bytes)
    if (!['image/png', 'image/jpeg'].includes(is.type)) throw new Error('must be a PNG or a JPEG')
    if (is.width !== size.width || is.height !== size.height) throw new Error(`is ${is.width} by ${is.height}`)
    channel.push({ ...c, ...size, bytes, from, status: c.status ?? recipe.look.status, file: `${c.name}${is.type === 'image/png' ? '.png' : '.jpg'}` })
  })
  if (channel.length && !recipe.bios?.length) problems.push('there is channel art and no "bios" for its profiles')
  // A picture whose rights nobody has confirmed stays out, and START HERE says so, until the recipe holds Krish's own words that it may ship ("allowed").
  const imagery = [], held = []
  for (const p of recipe.imagery ?? []) await attempt(`picture ${p.name}`, async () => {
    for (const k of ['maker', 'licence', 'people', 'where', 'alt']) if (!p[k]) throw new Error(`has no "${k}": a picture whose rights are not known stays out (list it in "leftOut")`)
    if (/unknown|unclear|not sure|\?/i.test(p.licence + p.maker)) throw new Error('has unknown rights: list it in "leftOut"')
    if (!/^(none|nobody)\b/i.test(p.people) && !/^https:\/\//.test(p.public ?? '')) throw new Error('shows a person: "public" must name the live page it is already on')
    const got = await sources.file(p.file), is = sizeOf(got.bytes), bytes = p.clean ? withoutNotes(got.bytes) : got.bytes, from = p.clean ? { ...got.from, hiddenNotes: 'taken out, with every pixel as it was' } : got.from
    if (!is.width || !/^image\/(png|jpeg|webp)$/.test(is.type)) throw new Error('must be a PNG, JPEG or WebP')
    if (/(^|[/_ -])(private|likeness|clone)([/_ .-]|$)/i.test(Object.values(from).join(' '))) throw new Error('comes from a private folder')
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[is.type]
    // The site serves a small copy. Where the maker still has a larger one, the kit gives that too, for a slide or a tall post.
    let large
    if (p.large) { const got = await sources.file(p.large), its = sizeOf(got.bytes); if (!(its.width > is.width) || Math.abs(its.width / its.height - is.width / is.height) > 0.01) throw new Error(`"large" is ${its.width} by ${its.height}, and has to be the same picture as the ${is.width} by ${is.height} one, larger`); large = { ...got, ...its, file: `${recipe.brand}-${p.name}-large-${its.width}w.jpg` } }
    if (p.allowed && !(p.allowed.words && /^\d{4}-\d\d-\d\d$/.test(p.allowed.on ?? ''))) throw new Error('"allowed" needs Krish\'s exact "words" and the day he said them, "on"')
    if (p.rights && !p.allowed) { if (!p.called) throw new Error('is held back, because its rights are not confirmed: it needs "called", what START HERE names it'); held.push({ ...p, bytes: undefined, ...is }); return }
    imagery.push({ ...p, large, bytes, from, ...is, file: `${recipe.brand}-${p.name}-${is.width}x${is.height}.${ext}`, web: `${recipe.brand}-${p.name}-web-${Math.min(p.webWidth ?? 1600, is.width)}w.${is.alpha ? 'png' : 'jpg'}` })
  })
  for (const l of recipe.leftOut ?? []) if (!l.what || !l.why) problems.push('"leftOut" lines need "what" and "why"')
  const templates = []
  for (const t of recipe.templates ?? []) await attempt(`template ${t.name}`, async () => {
    if (!t.title) throw new Error('has no title')
    const base = `${recipe.brand}-${t.name}`
    if (t.file) { const a = await sources.file(t.file), b = await sources.file(t.preview); templates.push({ ...t, ready: a, sheet: b, file: `${base}${extname(a.from.path)}`, preview: `${base}-preview.pdf`, status: t.status ?? 'approved' }) } else templates.push({ ...t, file: `${base}.pptx`, preview: `${base}-preview.pdf`, status: t.status ?? 'proposed' })
  })
  if (templates.some((t) => !t.ready)) for (const n of ['text', 'ground', 'text2', 'ground2', 'link', 'visited', 'accents']) if (!recipe.office?.[n] || (n === 'accents' && recipe.office[n].length !== 6)) problems.push(`"office" has no ${n === 'accents' ? 'six "accents"' : `"${n}"`}: it says which of the brand's colours PowerPoint offers for anything a person adds to a template`)
  const makes = makerOf(recipe.brand)
  if (Boolean(makes) !== Boolean(recipe.maker?.title)) problems.push(makes ? 'there is a maker page for this brand in brand-kits/makers, and the recipe has no "maker" with a "title"' : 'the recipe has a "maker", and brand-kits/makers has none for this brand')
  const email = []
  for (const e of recipe.email ?? []) await attempt(`email ${e.name}`, async () => {
    if (!e.title || typeof e.live !== 'boolean') throw new Error('needs a title, and "live": true or false')
    const got = e.file && await sources.file(e.file)
    const size = /-(\d+)x(\d+)$/.exec(e.name)
    email.push({ ...e, got, size: size && { width: Number(size[1]), height: Number(size[2]) }, file: `${recipe.brand}-${e.name}${got ? extname(got.from.path ?? got.from.url ?? got.from.handedOver) : size ? '.png' : '.html'}`, status: e.live ? 'live' : e.live === false && e.status === 'approved' ? 'approved, not switched on' : e.status ?? 'proposed' })
  })
  const music = []
  for (const s of recipe.music ?? []) await attempt(`music ${s.name}`, async () => {
    for (const k of ['maker', 'licence', 'where']) if (!s[k]) throw new Error(`has no "${k}"`)
    const got = await sources.file(s.file); music.push({ ...s, ...got, file: `${recipe.brand}-${s.name}${extname(got.from.path ?? got.from.handedOver ?? '')}` })
  })

  // 3. What the standard asks for and this brand does not have. Each needs a reason in "none".
  const missing = [], reasons = new Map(Object.entries(recipe.none))
  const lacks = (key, what = key) => { if (reasons.has(key)) { missing.push([what, reasons.get(key)]); reasons.delete(key) } else problems.push(`there is no ${key}: add it, or say why in "none"`) }
  for (const m of marks) {
    // A mark that may be drawn one way only, such as a barcode, says so once and not once for each ground. A second drawing of the same mark says "only": true.
    if (m.only) { if (m.only !== true) missing.push([`${m.title} in any other colours`, m.only]) }
    else for (const g of ['on-dark', 'on-light', 'black', 'white']) if (!m.variants.some((v) => v.ground === g)) lacks(`${m.thing} ${g}`, `${m.title}, ${g.replace('-', ' ')}`)
    if (m.variants.some((v) => v.raster)) missing.push([`${m.title} as a vector`, m.noVector ?? 'no vector exists. The largest true picture is here, and it is never traced or enlarged'])
  }
  // A site may call its own tab icon favicon-16.png. It keeps the name the site answers to, and still counts as the 16 pixel one.
  const favicon = (n) => n.replace(/^(favicon-\d+)x\d+(\.png)$/, '$1$2')
  for (const n of Object.keys(ICONS)) if (!icons.some((i) => i.name === n || i.name === favicon(n)) && !reasons.has('icons')) lacks(n)
  for (const [f, list] of [['icons', icons], ['Channel art', channel], ['Imagery', imagery], ['Templates', templates], ['Email', email], ['Music', music]]) if (!list.length && !(f === 'Imagery' && held.length)) lacks(f)
  for (const f of fonts) if (f.noDesktop && !fonts.some((x) => x.family === f.family && x.desktop && !x.printOnly)) missing.push([`${f.family} for a computer`, f.noDesktop])
  for (const k of reasons.keys()) problems.push(`"none" explains "${k}", which this kit does not lack`)
  for (const k of SECTIONS) if (typeof layout?.book?.[k] !== 'function') problems.push(`the layout has no book.${k}`)
  if (!layout?.page?.width || !layout?.page?.height || typeof layout?.css !== 'function') problems.push('the layout needs page (width, height) and css')
  for (const c of [...channel.filter((x) => x.drawn), ...email.filter((e) => !e.got && e.size)]) if (typeof layout?.art?.[c.name] !== 'function') problems.push(`the layout does not draw art["${c.name}"]`)
  for (const t of templates.filter((x) => !x.ready)) if (typeof layout?.slides?.[t.name] !== 'function') problems.push(`the layout does not make slides["${t.name}"]`)
  for (const e of email.filter((x) => !x.got && !x.size)) if (typeof layout?.email?.[e.name] !== 'function') problems.push(`the layout does not write email["${e.name}"]`)
  halt()
  log(`read ${sources.used.size} source files`)

  // 4. Write it, in a folder beside the last one, and swap at the end.
  const home = join(resolve(out), recipe.brand), stage = `${home}.part`
  if (existsSync(home) && !existsSync(join(home, KIT, 'manifest.json'))) throw new Error(`${home} is not a kit this tool made, so it will not be replaced`)
  rmSync(stage, { recursive: true, force: true })
  const kit = join(stage, KIT), system = join(stage, 'system'), files = [], uploads = []
  const made = { made: TOOL, from: `${recipe.repo.name}@${recipe.repo.commit}` }
  const spelt = (path, body) => (recipe.spelling === 'US' && typeof body === 'string' && /\.(md|txt|csv)$/.test(path) ? american(body) : body)
  const put = (at, body, bytes = spelt(at, body)) => { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, bytes) }
  const add = (path, given, about) => {
    const body = spelt(path, given)
    const bytes = Buffer.isBuffer(body) ? body : Buffer.from(body), is = sizeOf(bytes.length > 24 ? bytes : Buffer.alloc(24))
    if (files.some((f) => f.path.toLowerCase() === path.toLowerCase())) throw new Error(`two files would be called ${path}`)
    if (files.some((f) => f.role === about.role)) throw new Error(`${path} and ${files.find((f) => f.role === about.role).path} would both be "${about.role}"`)
    if (bytes.length > 7_000_000) throw new Error(`${path} is ${(bytes.length / 1e6).toFixed(1)} MB; Drive takes 7 MB a file through the connector`)
    if (/\.(md|txt|csv|html|css|json|svg)$/.test(path) && SECRET.test(bytes.toString('utf8'))) throw new Error(`${path} holds something shaped like a password or key`)
    const notes = hiddenNotes(bytes)
    if (notes.length) throw new Error(`${path} carries hidden notes (${[...new Set(notes)].join(', ')}), which anyone given the file can read. Take them out at the source, or say "clean": true for a picture in "imagery"`)
    put(join(kit, path), bytes)
    const size = is.type?.startsWith('image/') && is.width ? { width: is.width, height: is.height } : {}
    // A piece that shows somebody else's picture carries that picture's licence, whoever drew the piece.
    const holds = [...new Set(about.holds ?? [])].filter((n) => rights.has(n)), theirs = holds.map((n) => rights.get(n))
    files.push({ path, role: about.role, status: about.status ?? recipe.look.status, ...size, bytes: bytes.length, sha256: sha256(bytes), licence: about.licence ?? ((!about.from && theirs.length && laid(recipe, about.role)?.licence) || [...new Set(theirs.map((r) => r.licence))].join('. ') || recipe.owner), ...(holds.length ? { holds } : {}), ...(theirs.some((r) => r.rights) ? { rights: theirs.find((r) => r.rights).rights } : {}), source: about.from ?? made })
    return bytes
  }
  const upload = (group, name, path) => { const f = files.find((x) => x.path === path); put(join(system, 'uploads', group, name), readFileSync(join(kit, path))); uploads.push({ group, name, file: `uploads/${group}/${name}`, type: sizeOf(readFileSync(join(kit, path))).type, size: f.bytes, sha256: f.sha256, blob: null }) }

  // Whose pictures are in what: every picture with a maker, and which of them each finished file shows, noted as the layout reaches for them.
  const rights = new Map([...marks.filter((m) => m.rights).map((m) => [`logos/${m.thing}`, { people: 'none', ...m.rights }]), ...imagery.map((p) => [p.name, p]), ...icons.filter((i) => i.maker).map((i) => [`icons/${i.name}`, { ...i, where: `${i.use ?? 'The site’s own icon'}` }]), ...channel.filter((c) => c.maker).map((c) => [c.name, c])])
  const seen = new Set(), watched = async (fn) => { seen.clear(); const out = await fn(); return [out, [...seen]] }
  const showing = (o, url, names) => Object.defineProperty(o, 'url', { enumerable: true, configurable: true, get: () => { for (const n of names) seen.add(n); return url } })
  const press = new Press(join(stage, 'work'), roots)
  // The web pieces are made beside the kit. START HERE names the ones this brand really has.
  const set = new URL(`../../brand-kits/components/${recipe.brand}/`, import.meta.url), pieces = existsSync(set) ? readdirSync(set).filter((n) => existsSync(new URL(`${n}/README.md`, set)) && !['Cover', 'Marks', 'ColourJobs'].includes(n)).sort() : []
  try {
    const m = { date, look: recipe.look.status, ...(recipe.logoNote ? { logoNote: recipe.logoNote } : {}), tokens, fonts: fonts.filter((f) => f.desktop).map((f) => ({ desktop: f.desktop.name, family: f.family, weight: f.weight, style: f.style, use: f.use })), marks: [], channel: [], imagery, templates, email, files, missing, icons, held, pieces, leftOut: [...(held.length ? [{ what: `${held.length === 1 ? 'A photograph' : `${['', '', 'Two', 'Three', 'Four', 'Five'][held.length] ?? held.length} photographs`} from the site: ${held.map((p) => p.called).join('; ')}`, why: `Nobody has recorded who took ${held.length === 1 ? 'it' : 'them'}. ${held.length === 1 ? 'It joins' : 'They join'} this kit once Krish says who did, and that other people may use ${held.length === 1 ? 'it' : 'them'}.` }] : []), ...recipe.leftOut ?? []], rules, repos: Object.values(sources.repos), swatches: tokens.swatches(), asides, crops: false }
    for (const f of fonts) {
      const folder = f.printOnly ? 'fonts/print only/' : 'fonts/', note = `font.${f.family.toLowerCase().replace(/\s+/g, '-')}`, licence = `${f.licence.kind}, ${f.licence.name}`
      if (f.desktop) add(`${folder}${f.desktop.name}`, f.desktop.bytes, { role: `${note}.${f.weight.replace(' ', '-')}.${f.style}.desktop`, from: f.desktop.from, licence })
      if (f.web) add(`fonts/web/${f.web.name}`, f.web.bytes, { role: `${note}.${f.weight.replace(' ', '-')}.${f.style}.web`, from: f.web.from, licence })
      if (!files.some((x) => x.path === `${folder}${f.licence.name}`)) add(`${folder}${f.licence.name}`, f.licence.bytes, { role: `${note}.licence`, from: f.licence.from, licence: f.licence.kind })
    }
    const tokensJson = `${JSON.stringify(tokens.json(), null, 2)}\n`
    add('colours/tokens.json', tokensJson, { role: 'colour.tokens' })
    add('colours/tokens.css', tokens.css(recipe.name, '../fonts/web/', { note: true }), { role: 'colour.css' })
    add('colours/palette.txt', curly(paletteText(m, recipe)), { role: 'colour.palette.text' })
    for (const i of icons) add(`icons/${i.name}`, i.bytes, { role: `icon.${i.name}`, from: i.from, status: i.status, holds: [`icons/${i.name}`] })

    const url = (path) => pathToFileURL(join(kit, path)).href
    const face = (family, weight, style = 'normal') => {
      const fits = fonts.filter((f) => !f.printOnly && f.family === family && f.style === style), f = fits.find((x) => { const [a, b = a] = x.weight.split(' ').map(Number); return weight >= a && weight <= b })
      if (!f) throw new Error(`the layout sets ${family} at ${weight} ${style}, which is not in the kit`)
      // Office lists a static weight such as Black as a family of its own.
      const named = f.desktop && !f.desktop.axes.wght && f.desktop.menuFamily !== f.family
      const other = fonts.find((x) => x.only && x.instead === family && x.weight === String(weight) && x.style === style)
      return { family, weight, italic: style === 'italic', tall: (f.desktop ?? f.web).tall, name: named ? f.desktop.menuFamily : family, bold: !named && weight >= 600, ...(other ? { swap: { only: other.only, name: other.family, as: other.as } } : {}) }
    }
    const k = {
      esc, url, face, date, brand: recipe.brand, name: recipe.name, is: recipe.is.text, look: recipe.look, recipe,
      tenth, hex: tokens.hexOf, jobs: tokens.jobs, themes: tokens.themes, colours: m.swatches, asides, styles: tokens.types.groups.flatMap((g) => g.styles.map((s) => ({ ...s, usage: tokens.usages.get(s.name) ?? s.usage, grows: tokens.grows.get(s.name), group: g.name, stack: tokens.types.families[g.family] }))).filter((s) => !(s.name.endsWith('-phone') && tokens.phones.get(s.name.slice(0, -6)))),
      families: recipe.type.families, spacing: tokens.lists.spacing?.tokens ?? [], radius: tokens.lists.radius?.tokens ?? [], shadow: tokens.lists.shadow?.tokens ?? [],
      words: Object.fromEntries(Object.entries(recipe.words).map(([n, l]) => [n, l.map((q) => q.text)])), marks: m.marks, missing, held,
      icons: icons.map((i) => showing({ ...i, bytes: undefined }, url(`icons/${i.name}`), [`icons/${i.name}`])), pictures: [], channel: m.channel, templates: [], files, uses: recipe.uses, phone: tokens.phone, phones: tokens.phones, bands: (n) => bands(tokens.steps.get(n)).map(([from, to, is]) => ({ from, to, size: rounded(recipe, is.size) })), whole: (v) => rounded(recipe, v), slidePages: (deck) => slidePages(deck, esc, (b) => `data:${sizeOf(b).type};base64,${b.toString('base64')}`),
      mark: (thing, ground, attrs = '') => { const v = m.marks.find((x) => x.thing === thing)?.variants.find((x) => x.ground === ground); if (!v) throw new Error(`the layout asks for the ${thing} ${ground}, which is not in the kit`); seen.add(`logos/${thing}`); return `<img ${attrs} src="${url(`logos/${v.svg ?? v.png[0]}`)}" alt="${esc(v.title)}">` },
      picture: (path) => { const p = imagery.find((x) => [x.file, x.web, x.large?.file].includes(basename(path))); if (p) seen.add(p.name); return readFileSync(join(kit, path)) },
    }
    const css = `${tokens.css(recipe.name, `${url('fonts/web')}/`, { still: true })}\n*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact;text-rendering:geometricPrecision;font-synthesis:none}img,svg{display:block}\n`
    const doc = (title, body, extra = '') => `<!doctype html><html lang="en" data-theme="${tokens.themes[0].id}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}${extra}</style></head><body>${body}</body></html>`
    const sheet = ({ width, height }) => `@page{size:${paper(width)}px ${paper(height)}px;margin:0}.page{width:${paper(width)}px;height:${paper(height)}px;position:relative;overflow:hidden;break-after:page}.page:last-child{break-after:auto}`
    const rulesOfType = { faces: fonts.filter((f) => f.web).flatMap((f) => { const [low, high = low] = f.weight.split(' ').map(Number); // A cut-down web font may carry no name for print, and a PDF then calls it this.
      return [f.family, ...(f.as ? [f.as, ...(f.web.printed ? [] : ['OTS-derived-font'])] : [])].map((family) => ({ family, low, high, style: f.style })) }), least: layout.least ?? 13 }

    // Logos: a fixed-colour SVG of each, true-size PNGs, and one PDF of shapes for a printer.
    for (const mark of marks) {
      const vs = []
      for (const v of mark.variants) {
        const stem = `${recipe.brand}-${mark.thing}-${v.ground}`, role = `logo.${mark.thing}.${v.ground}`, about = { status: v.status, from: v.from ?? v.raster?.from, holds: [`logos/${mark.thing}`] }
        const is = { ground: v.ground, title: mark.label ?? mark.title, under: hex(v.under), status: v.status, png: [] }
        if (v.raster) {
          for (const p of v.rasters) { is.png.push(`${stem}-${p.width}w.png`); add(`logos/${is.png.at(-1)}`, p.bytes, { ...about, from: p.from, role: `${role}.png-${p.width}` }) }
          Object.assign(is, { width: v.raster.width, height: v.raster.height }) } else {
          is.svg = `${stem}.svg`; is.width = v.box[2]; is.height = v.box[3]
          add(`logos/${is.svg}`, v.svg, { ...about, role: `${role}.svg` })
          if (browser) for (const [w, h] of mark.widths?.map((n) => [n, null]) ?? [...KINDS[mark.kind], ...(mark.larger ? [[mark.larger, null]] : [])]) {
            const height = h ?? Math.round((w * v.box[3]) / v.box[2]), name = `${stem}-${h ? w : `${w}w`}.png`
            add(`logos/${name}`, await press.shot(`<!doctype html><style>html,body{margin:0;background:transparent}img{display:block;width:${w}px;height:${height}px;object-fit:contain}</style><img alt="" src="${url(`logos/${is.svg}`)}">`, w, height, { clear: true }), { ...about, role: `${role}.png-${w}` })
            is.png.push(name)
          }
        }
        vs.push(is)
      }
      m.marks.push({ thing: mark.thing, title: mark.title, kind: mark.kind, shape: mark.shape, stretches: mark.stretches, note: mark.note, ...(mark.notALogo ? { notALogo: true } : {}), clearSpace: mark.clearSpace, smallest: mark.smallest, variants: vs })
    }
    k.pictures = imagery.map((p) => showing({ ...p, bytes: undefined }, url(`Imagery/${p.file}`), [p.name]))
    for (const p of imagery) {
      const about = { role: `picture.${p.name}`, from: p.from, licence: p.licence, holds: [p.name], status: p.status ?? (p.rights ? `on the site, rights ${p.rights}` : undefined) }
      add(`Imagery/${p.file}`, p.bytes, about)
      const w = Math.min(p.webWidth ?? 1600, p.width), h = Math.round((w * p.height) / p.width)
      if (browser) add(`Imagery/${p.web}`, await press.shot(`<!doctype html><style>html,body{margin:0;background:transparent}img{display:block;width:${w}px;height:${h}px}</style><img alt="" src="${url(`Imagery/${p.file}`)}">`, w, h, p.alpha ? { clear: true } : { type: 'jpeg', quality: 86 }), { ...about, role: `picture.${p.name}.web`, from: { ...made, picture: p.file } })
      if (browser && p.large) { const { bytes, from, width, height, file } = p.large; add(`Imagery/${file}`, await press.shot(`<!doctype html><style>html,body{margin:0}img{display:block;width:${width}px;height:${height}px}</style><img alt="" src="data:${sizeOf(bytes).type};base64,${bytes.toString('base64')}">`, width, height, { type: 'jpeg', quality: 86 }), { ...about, role: `picture.${p.name}.large`, from }) }
    }
    for (const s of music) add(`Music/${s.file}`, s.bytes, { role: `music.${s.name}`, from: s.from, licence: s.licence })

    if (browser) {
      const each = marks.filter((x) => !x.notALogo).flatMap((x) => m.marks.find((y) => y.thing === x.thing).variants.filter((v) => v.svg).map((v) => `<section class="page" style="background:${v.under};display:grid;place-items:center">${x.shape ? k.mark(x.thing, v.ground, 'style="position:absolute;right:0;top:0;height:100%"') : k.mark(x.thing, v.ground, `style="width:${x.kind === 'wide' ? 560 : 300}px;height:300px;object-fit:contain"`)}</section>`))
      if (each.length) add(`logos/${recipe.brand}-logos-print.pdf`, await press.pdf(doc(`${recipe.name} logos`, each.join(''), sheet({ width: 794, height: 559 })), 794, 559, { rules: { least: 0 }, sheets: each.length, date }), { role: 'logo.print', status: recipe.edition >= 3 && marks.some((x) => !x.notALogo && x.variants.some((v) => v.svg && v.status === 'proposed')) ? 'proposed' : undefined, holds: marks.filter((x) => !x.notALogo).map((x) => `logos/${x.thing}`) })
      const draw = async (what, c) => { try { return await press.shot(doc(c.name, `<div class="page">${layout.art[c.name](k)}</div>`, `${sheet(c)}${layout.artCss?.(k) ?? ''}`), c.width, c.height, { rules: { ...rulesOfType, least: 0, safe: what === 'channel art' ? safeBox(c) : null } }) } catch (e) { throw new Error(`${what} ${c.name}: ${e.message}`) } }
      for (const c of channel) {
        const [bytes, inside] = c.drawn ? await watched(() => draw('channel art', c)) : [c.bytes, []], file = c.file ?? `${c.name}.png`, holds = [...inside, c.name]
        add(`Channel art/${file}`, bytes, { role: `channel.${c.name}`, status: c.status, from: c.from, licence: c.licence, holds })
        m.channel.push(showing({ name: c.name, file, where: c.where, status: c.status, width: c.width, height: c.height, safe: safeOf(c) }, url(`Channel art/${file}`), holds))
      }
      // Copies at the size the book prints them, so a book full of pictures still fits through the connector.
      const small = new Map()
      for (const [name, { width, on }] of Object.entries(layout.small?.(k) ?? {})) {
        const p = k.pictures.find((x) => x.name === name) ?? m.channel.find((x) => x.name === name)
        if (!p) throw new Error(`the layout wants a small copy of ${name}, which is not in the kit`)
        const h = Math.round((width * p.height) / p.width), file = join(stage, 'work', `small-${name}.${on ? 'jpg' : 'png'}`)
        put(file, await press.shot(`<!doctype html><style>html,body{margin:0;background:${on ?? 'transparent'}}img{display:block;width:${width}px;height:${h}px}</style><img alt="" src="${p.url}">`, width, h, on ? { type: 'jpeg', quality: 84 } : { clear: true }))
        small.set(name, [pathToFileURL(file).href, () => p.url])
      }
      k.small = (name) => { const [href, note] = small.get(name) ?? (() => { throw new Error(`the layout uses a small copy of ${name} it never asked for`) })(); note(); return href }
      const cropped = m.channel.filter((c) => cropOf(c.name))
      if (cropped.length) { m.crops = true; const [s, holds] = await watched(() => cropSheet(cropped, k, layout.crop?.(k) ?? '')); add('Channel art/how-they-crop.jpg', await press.shot(doc('How they crop', s.body, s.css), s.width, s.height, { type: 'jpeg', quality: 90, rules: { ...rulesOfType, least: 0 } }), { role: 'channel.crops', holds, ...(recipe.edition >= 2 ? { status: 'guide' } : {}) }) }
      // The words people read on a page or a slide are held to the same rules as the words in a file.
      const fit = (pages, what) => { const bad = pages.flatMap((p, i) => untidy(p.replace(/<style[\s\S]*?<\/style>|<[^>]*>/g, ' '), recipe.guests).map((why) => `${what} ${i + 1} ${why}`)); if (bad.length) throw new Error(bad.join('\n    ')) }
      const office = templates.some((t) => !t.ready) && Object.fromEntries(Object.entries(recipe.office).filter(([n]) => !['keep', 'words', '$note'].includes(n)).map(([n, v]) => [n, Array.isArray(v) ? v.map((c) => k.hex(c).slice(0, 7)) : k.hex(v).slice(0, 7)]))
      // A piece about one match, one reading or one result is drawn by the brand's own code from a few boxes, in a page that needs no internet.
      if (makes) {
        const is = await maker({ dir: makes, recipe, source: sources, css: tokens.css(recipe.name, 'fonts/web/'), fonts: fonts.filter((x) => x.web).map((x) => x.web), hex: k.hex, picture: k.picture, need: needs(roots.flatMap((d) => (existsSync(d) ? readdirSync(d).map((x) => join(d, x)) : []))), curly })
        add(`Templates/${is.file}`, is.html, { role: 'template.maker', status: recipe.maker.status ?? 'proposed' })
        const at = join(stage, 'work', 'maker.html'), made = new Map()
        put(at, is.html)
        for (const p of await press.examples(at)) { const to = join(stage, 'work', `made-${p.id}.png`); put(to, p.png); made.set(p.id, { ...p, bytes: p.png, png: undefined, url: pathToFileURL(to).href }) }
        /** One real example of each piece the maker page draws, as it saved it. */
        k.made = (id) => made.get(id) ?? (() => { throw new Error(`the maker page draws no "${id}": it has ${[...made.keys()].join(', ')}`) })()
        m.maker = { ...recipe.maker, file: is.file, pieces: is.pieces, draws: is.draws, status: recipe.maker.status ?? 'proposed' }
      }
      for (const t of templates) {
        const about = { role: `template.${t.name}`, status: t.status, licence: t.licence }
        if (t.ready) { add(`Templates/${t.file}`, t.ready.bytes, { ...about, from: t.ready.from }); add(`Templates/${t.preview}`, t.sheet.bytes, { ...about, role: `${about.role}.preview`, from: t.sheet.from }); continue }
        const [deck, holds] = await watched(() => layout.slides[t.name](k)), heads = recipe.type.families
        about.holds = holds
        Object.assign(deck, { title: t.called ?? `${recipe.name}: ${t.title}`, office, faces: { headline: heads[0].family, text: (heads.find((f) => f.key === (recipe.office.words ?? 'text')) ?? heads.at(-1)).family } })
        deck.slides.forEach((s, i) => grounded(s, i + 1))
        await measure(deck, press, (body) => doc('Room', body), recipe.office.keep)
        deck.slides.forEach((s, i) => { const by = unmeasured(s.notes); if (by) throw new Error(`template ${t.name}: the note of slide ${i + 1} says "${by}", and nobody measured it. Give the box "smaller", a list of sizes in points, and the builder measures each one`) })
        for (const s of deck.slides) s.notes = [s.notes, lengths(s)].filter(Boolean).join('\n')
        add(`Templates/${t.file}`, pptx(deck), about)
        k.templates.push(Object.defineProperty({ ...t, ready: undefined, sheet: undefined }, 'slides', { enumerable: true, get: () => { for (const n of holds) seen.add(n); return deck } }))
        const pics = new Map(), pages = slidePages(deck, esc, (b) => { const n = sha256(b).slice(0, 16); if (!pics.has(n)) { const at = join(stage, 'work', `${n}.${sizeOf(b).type === 'image/jpeg' ? 'jpg' : 'png'}`); put(at, b); pics.set(n, pathToFileURL(at).href) } return pics.get(n) })
        add(`Templates/${t.preview}`, await attemptPage(`template ${t.name}`, () => { fit(pages, 'slide'); fit(deck.slides.map((s) => s.notes ?? ''), 'the notes of slide'); return press.pdf(doc(deck.title, pages.join(''), sheet(deck)), deck.width, deck.height, { rules: { ...rulesOfType, least: 0 }, sheets: pages.length, date }) }), { ...about, role: `${about.role}.preview` })
      }
      for (const e of email) {
        const about = { role: `email.${e.name}`, status: e.status, licence: e.licence }
        const [body, holds] = e.got ? [e.got.bytes, []] : await watched(() => (e.size ? draw('email', { ...e, ...e.size }) : `${curly(layout.email[e.name](k).trim())}\n`))
        add(`Email/${e.file}`, body, { ...about, holds, from: e.got?.from })
      }
      const book = {}, inBook = {}
      for (const s of [...SECTIONS, ...Object.keys(layout.book).filter((x) => !SECTIONS.includes(x))]) { const [pages, holds] = await watched(() => layout.book[s](k)); book[s] = [pages].flat(); inBook[s] = holds }
      const order = [...SECTIONS.slice(0, -1), ...Object.keys(book).filter((s) => !SECTIONS.includes(s)), 'rules'].flatMap((s) => book[s])
      const say = m.swatches.flatMap((s) => s.themes.map((t) => t.hex.slice(0, 7))), aside = asides.flatMap((a) => [a.name, ...a.colours.map((c) => c.hex)])
      const print = (what, pages, must) => attemptPage(what, async () => { fit(pages, 'page'); return press.pdf(doc(`${recipe.name} ${what}`, pages.map((p) => `<section class="page">${p}</section>`).join(''), `${sheet(layout.page)}${layout.css(k)}`), layout.page.width, layout.page.height, { rules: rulesOfType, must, sheets: pages.length, date }) })
      add('brand-book.pdf', await print('brand book', introduced(order, recipe), [...say, ...aside, recipe.is.text, ...recipe.type.families.map((f) => f.family), ...k.words.do, ...k.words.never, ...m.marks.flatMap((x) => [x.title, x.clearSpace.text, x.smallest.text])]), { role: 'book', holds: Object.values(inBook).flat() })
      add('colours/palette.pdf', await print('palette', book.colours, [...say, ...m.swatches.flatMap((s) => [s.usage, ...s.themes.map((t) => t.rgb)])]), { role: 'colour.palette', holds: inBook.colours })
    } else for (const c of channel) { if (c.bytes) add(`Channel art/${c.file}`, c.bytes, { role: `channel.${c.name}`, status: c.status, from: c.from, licence: c.licence, holds: [c.name] }); m.channel.push({ ...c, file: c.file ?? `${c.name}.png`, bytes: undefined, safe: safeOf(c) }) }
    if (files.some((f) => f.holds)) add('Imagery/RIGHTS.csv', csv([['file', 'maker or source', 'licence', 'people shown', 'where it may be used', 'end date'], ...files.filter((f) => f.holds).map((f) => rightsRow(f, f.holds.map((n) => rights.get(n)), channel, f.source === made && laid(recipe, f.role), recipe.name))]), { role: 'picture.rights' })
    if (channel.length || recipe.edition >= 2) add(guidePath(recipe), introduced(curly(whichFile(m, recipe)), recipe), { role: 'channel.guide' })
    if (channel.length) {
      add('Channel art/bios-and-descriptions.txt', curly(bios(recipe)), { role: 'channel.bios' })
      add('Channel art/MANIFEST.sha256', `${files.filter((f) => f.path.startsWith('Channel art/')).map((f) => `${f.sha256}  ${basename(f.path)}`).sort((a, b) => (a.slice(66) < b.slice(66) ? -1 : 1)).join('\n')}\n`, { role: 'channel.checksums' })
    }
    add('00 START HERE.md', introduced(curly(startHere(m, recipe)), recipe), { role: 'start' })

    // 5. The Claude design system's files. Pictures are the kit's own bytes, listed for upload; the index goes last.
    put(join(system, 'project/tokens.json'), tokensJson)
    put(join(system, 'project/tokens.css'), tokens.css(recipe.name, 'fonts/web/'))
    put(join(system, 'project/README.md'), introduced(curly(readme(m, recipe)), recipe))
    for (const f of fonts.filter((x) => x.web)) { put(join(system, 'project/fonts/web', f.web.name), f.web.bytes); put(join(system, 'project/fonts', f.licence.name), f.licence.bytes) }
    const shapes = m.marks.filter((x) => x.shape).flatMap((x) => x.variants.flatMap((v) => [v.svg, ...v.png])).filter(Boolean), isShape = { test: (p) => shapes.includes(basename(p)) }
    const take = { Logos: { test: (p) => /^logos\/.*\.(svg|png)$/.test(p) && !isShape.test(p) }, Shapes: isShape, Icons: /^icons\//, 'Channel art': /^Channel art\/.*\.(png|jpg)$/, Imagery: browser ? /^Imagery\/.*-(web|large)-\d+w\.(jpg|png)$/ : /^Imagery\/.*\.(png|jpg|webp)$/, Templates: /^Templates\/.*\.pdf$/, 'Brand book': /\.pdf$/ }
    for (const [group, re] of Object.entries(take)) {
      for (const f of files.filter((x) => re.test(x.path) && !(group === 'Brand book' && x.path.startsWith('Templates/')))) upload(group, basename(f.path), f.path)
      if (group === 'Templates') for (const t of files.filter((x) => /^Templates\/.*\.(pptx|html)$/.test(x.path))) put(join(system, 'project/assets/Templates', basename(t.path)), readFileSync(join(kit, t.path)))
      if (uploads.some((u) => u.group === group)) put(join(system, `project/assets/${group}/README.md`), `${introduced(curly(GROUPS[group](m, recipe)), recipe)}\n`)
    }
    put(join(system, 'uploads.json'), `${JSON.stringify(uploads, null, 2)}\n`)

    // What a person outside the company may read, and beside the kit, in one file that is never uploaded, where every value came from.
    const plain = rules.filter((r, i) => rules.findIndex((x) => x.kind === r.kind && x.text === r.text) === i), sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : 1))
    add('manifest.json', `${JSON.stringify({ brand: recipe.brand, name: recipe.name, made: date, look: recipe.look.guests ? { ...recipe.look, line: recipe.look.guests, guests: undefined } : recipe.look, claude: recipe.claude ?? null, browser, files: sorted.map(({ source, ...f }) => f), oldGroups: recipe.oldGroups ?? {}, rules: plain.map(({ kind, text }) => ({ kind, text })), missing: missing.map(([what, why]) => ({ what, why })), leftOut: m.leftOut.filter((l) => !l.manifestOnly) }, null, 2)}\n`, { role: 'manifest' })
    put(join(stage, INSIDE), `${JSON.stringify({ $note: 'For the maker only. Never put this in the shared folder or in the Claude system: it names the code the kit was read from.', brand: recipe.brand, made: date, by: TOOL, sources: Object.values(sources.repos), paths: [...sources.used.values()].map(({ key, path }) => (key ? `${sources.repos[key].name}:${path}` : path)).filter((p) => p && /\.(css|tsx?|jsx?|mjs|py|json)$/.test(p)).sort(), files: Object.fromEntries(sorted.map((f) => [f.path, f.source])), rulesWrittenForThisKit: new Set(rules.filter((r) => r.setBy).map((r) => r.text)).size, rules: plain, notes: recipe.notes ?? [], leftOut: m.leftOut.filter((l) => l.manifestOnly) }, null, 2)}\n`)
    prove(kit, system, files, uploads, recipe.guests)
  } finally { await press.close() }
  rmSync(join(stage, 'work'), { recursive: true, force: true })
  rmSync(home, { recursive: true, force: true })
  renameSync(stage, home)
  log(`${files.length} files in ${join(home, KIT)}`)
  return { home, kit: join(home, KIT), system: join(home, 'system'), files, uploads, measured: tokens.measured }
}

/** One line of RIGHTS.csv. A piece made from somebody's picture has the picture's line, and may be used only as the finished piece. */
/** Who laid a piece out, and on what terms. The sheet of logos for a printer can have words of its own, because it holds the marks themselves. */
const laid = (recipe, role) => (role === 'logo.print' && recipe.laidOut?.print) || recipe.laidOut
function rightsRow(f, from, channel, laidOut, who) {
  // Several pictures in one file often share a sentence, and it is said once.
  const each = (get) => [...new Set(from.map(get).filter(Boolean).flatMap((t) => t.split(/(?<=[a-z])\. (?=[A-Z])/)))].join('. '), own = /^(Imagery|icons|logos)\//.test(f.path), piece = channel.find((c) => f.role === `channel.${c.name}`)
  const people = [...new Set(from.map((r) => r.people).filter((p) => p && !/^(none|nobody)\b/i.test(p)))]
  const ends = [...new Set(from.map((r) => (r.rights ? 'not known' : r.ends ?? 'none')))]
  return [f.path, laidOut ? laidOut.maker : each((r) => r.maker), laidOut ? laidOut.licence : each((r) => r.licence), people.join(', ') || each((r) => r.people) || 'none', own ? `${each((r) => r.where)}${from.some((r) => r.small || r.large) ? ` ${upTo(f.width)}` : ''}` : `${piece ? `${piece.where}. ` : ''}${/^template\..*(?<!preview)$/.test(f.role) ? `To edit for ${who}.` : 'Only as this finished piece.'}`, ends.includes('not known') ? 'not known' : ends.join(', ')]
}

async function attemptPage(what, fn) { try { return await fn() } catch (e) { throw new Error(`${what}: ${e.message}`) } }

/** A page that draws a picture from a few boxes. */
const DRAWS = /-maker\.html$/

/** Reads the finished folder back from disk and holds it to its own manifest and to the standard. */
export function prove(kit, system, files, uploads, guests) {
  const walk = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(dir, join(at, d.name)) : [join(at, d.name).replace(/\\/g, '/')]))
  const there = walk(kit), known = new Set(files.map((f) => f.path))
  const wrong = [
    ...there.filter((p) => !known.has(p)).map((p) => `${p} is in the kit and not in its manifest`),
    ...files.filter((f) => !there.includes(f.path) || sha256(readFileSync(join(kit, f.path))) !== f.sha256).map((f) => `${f.path} is not what the manifest says`),
    ...there.filter((p) => p.includes('/') && !FOLDERS.includes(p.split('/')[0])).map((p) => `${p} is in a folder the standard does not have`),
    ...there.filter((p) => /\.(md|txt|csv|html)$/.test(p) && !/^fonts\//.test(p) && !DRAWS.test(p) && /[\u2013\u2014]/.test(readFileSync(join(kit, p), 'utf8'))).map((p) => `${p} has a long dash in it`),
    ...there.filter((p) => /\.(md|txt|csv|html)$/.test(p) && !/^fonts\//.test(p) && !DRAWS.test(p)).map((p) => [p, straight(p.endsWith('.csv') ? readFileSync(join(kit, p), 'utf8').replace(/(^|,)"|"(?=,|\r?$)/gm, ' ') : readFileSync(join(kit, p), 'utf8'))]).filter(([, q]) => q).map(([p, q]) => `${p} has a straight quote left in it, near ${q}`),
    ...walk(system).filter((p) => /README\.md$/.test(p)).map((p) => [p, straight(readFileSync(join(system, p), 'utf8'))]).filter(([, q]) => q).map(([p, q]) => `the Claude system's ${p} has a straight quote left in it, near ${q}`),
    ...there.filter((p) => /\.(md|txt|csv|json|css)$/.test(p) && !/^(fonts|Email)\//.test(p)).flatMap((p) => untidy(readFileSync(join(kit, p), 'utf8')).map((why) => `${p} ${why}`)),
    // A maker page is mostly code. Its own test, makers.mjs, reads the words it shows.
    ...there.filter((p) => DRAWS.test(p)).flatMap((p) => { const text = readFileSync(join(kit, p), 'utf8').replace(/base64,[A-Za-z0-9+/=]+/g, ''); return [...untidy(text.replace(/<script[^>]*id="brand"[\s\S]*?<\/script>|<script type="module"[\s\S]*?<\/script>/g, (code) => code.replace(/\bundefined\b|\bNaN\b/g, ''))).map((why) => `${p} ${why}`), ...(/<(script|link|img|iframe)[^>]+(src|href)=["']?https?:/i.test(text) ? [`${p} loads something from the internet`] : [])] }),
    ...walk(system).filter((p) => /\.(md|json|css)$/.test(p) && /^project\//.test(p)).flatMap((p) => untidy(readFileSync(join(system, p), 'utf8'), guests).map((why) => `the Claude system's ${p} ${why}`)),
    ...JSON.parse(readFileSync(join(kit, 'colours/tokens.json'), 'utf8')).type.fonts.filter((f) => !there.includes(f.file)).map((f) => `tokens.json names ${f.file}, which is not there`),
    ...uploads.filter((u) => !files.some((f) => f.sha256 === u.sha256)).map((u) => `${u.name} is in the Claude system and not in the kit`),
  ]
  // What is waiting for a yes is said in two places, and both have to be the manifest's own list.
  const waiting = files.filter((f) => f.status === 'proposed').map((f) => f.path).sort(), all = files.every((f) => f.status !== 'live' && f.status !== 'approved')
  if (!all) for (const [where, text] of [['00 START HERE.md', readFileSync(join(kit, '00 START HERE.md'), 'utf8')], ['the Claude README', readFileSync(join(system, 'project/README.md'), 'utf8')]]) { const { count, paths } = listed(text); if (count !== waiting.length || paths.sort().join('\n') !== waiting.join('\n')) wrong.push(`${where} says ${count} files are proposed and names ${paths.length}; the manifest has ${waiting.length}: ${waiting.filter((p) => !paths.includes(p)).join(', ')}`) }
  for (const f of files.filter((x) => x.rights)) if (!readFileSync(join(kit, 'Imagery/RIGHTS.csv'), 'utf8').includes(f.path)) wrong.push(`${f.path} shows a picture and has no line in RIGHTS.csv`)
  if (sha256(readFileSync(join(kit, 'colours/tokens.json'))) !== sha256(readFileSync(join(system, 'project/tokens.json')))) wrong.push('the two copies of tokens.json differ')
  if (wrong.length) throw new Error(`the finished kit does not hold:\n  ${wrong.join('\n  ')}`)
}

/** How sure the sheet is, said about the networks it really shows. */
const UNSURE = (list) => { const has = (re) => list.some((c) => re.test(c.name)), two = [has(/^linkedin/) && 'LinkedIn', has(/^x-/) && 'X'].filter(Boolean)
  return [two.length ? `${two.join(' and ')} ${two.length > 1 ? 'do' : 'does'} not publish exact figures, so what ${two.length > 1 ? 'they cover' : 'it covers'} is the nearest we know.` : '', has(/^facebook/) ? 'Facebook’s help page does not settle exactly what it trims from a cover, so those lines are the nearest we know.' : ''].filter(Boolean).join(' ') }
/** One sheet that shows what each network hides, drawn over the real files: one row to a file, a computer beside a phone. */
function cropSheet(list, k, extra) {
  const pad = 64, gap = 48, says = 330, wide = 1000, small = 390, W = pad * 2 + says + wide + small + gap * 2
  const mark = 'box-shadow:inset 0 0 0 2px #fff,inset 0 0 0 4px #141414', dark = 'rgba(20,20,20,.72)'
  /** The file, or the part of it that shows, at one width, with what the network lays over it. */
  const view = (c, r, width) => {
    const [x, y, w, h] = r.show ?? [0, 0, c.width, c.height], s = width / w, box = (b) => `left:${(b[0] - x) * s}px;top:${(b[1] - y) * s}px;width:${b[2] * s}px;height:${b[3] * s}px`
    const over = r.circle ? `<i style="inset:0;border-radius:50%;outline:2000px solid rgba(20,20,20,.62);${mark}"></i>` : r.keep ? `<i style="${box(r.keep)};outline:2000px solid rgba(20,20,20,.62);${mark}"></i>` : r.hide ? `<i style="${box(r.hide)};background:${dark};${mark}${r.round ? ';border-radius:50%' : ''}"></i>` : ''
    return `<div class="art" style="width:${width}px;height:${Math.round(h * s)}px"><img src="${c.url}" alt="" style="position:absolute;left:${-x * s}px;top:${-y * s}px;width:${c.width * s}px;height:${c.height * s}px">${over}${r.bar ? `<i style="left:0;top:0;width:100%;height:${r.bar * s}px;background:rgba(20,20,20,.45)"></i>` : ''}</div>`
  }
  const rows = list.map((c) => { const r = cropOf(c.name), at = r.circle ? 300 : wide; return { c, r, big: view(c, r, at), tiny: r.circle ? view(c, r, 96) : r.phone ? view(c, r.phone, small) : '', height: Math.max(170, Math.round((r.circle ? 1 : c.height / c.width) * at)) } })
  const text = (k.families.find((f) => f.key === 'text') ?? k.families.at(-1)).key, read = k.families[0].key, ground = typeof k.jobs.ground === 'string' ? k.hex(k.jobs.ground) : '#ffffff', ink = k.hex(k.jobs.text)
  const head = 92, foot = 96, height = pad * 2 + head + foot + rows.reduce((n, r) => n + r.height + gap + 1, 0)
  const row = ({ c, r, big, tiny, height: h }) => `<div class="row" style="height:${h + gap + 1}px"><div class="say"><b>${esc(c.file)}</b><span>${esc(r.says)}</span>${r.phone ? `<span>${esc(r.phone.says)}</span>` : r.circle ? '<span>On the right, the size it has beside a post.</span>' : ''}</div><div>${big}</div><div>${tiny}</div></div>`
  return { width: W, height, body: `<div class="page crop"><div class="row head" style="height:${head}px"><div>What each network hides</div><div>On a computer</div><div>On a phone</div></div>${rows.map(row).join('')}<p>${UNSURE(list)} Look at your own page on a computer and on a phone before you tell anyone it is ready.</p></div>`, css: `.page{position:relative;width:${W}px;height:${height}px;overflow:hidden}.crop{background:${ground};color:${ink};font:400 20px/28px var(--font-${read});padding:${pad}px}.crop .row{display:grid;grid-template-columns:${says}px ${wide}px ${small}px;column-gap:${gap}px;align-items:start;border-top:1px solid currentColor;padding-top:${gap / 2}px}.crop .head{border:0;padding:0;font-size:30px;line-height:36px}.crop .art{position:relative;overflow:hidden}.crop i{position:absolute;display:block}.crop .say b{display:block;font:400 17px/24px var(--font-${text});overflow-wrap:anywhere;margin-bottom:10px}.crop .say span{display:block;margin-bottom:6px;text-wrap:pretty}.crop p{border-top:1px solid currentColor;padding-top:24px;width:1100px;text-wrap:pretty}${extra}` }
}

/**
 * Writes project/design-system.json, the index the Claude system reads and the last file to send. Each line of
 * uploads.json must first be given the id its upload came back with ("blob"). --onto keeps what a live index already
 * holds: its birth mark, its components, and any group this kit does not make. A system never changes its namespace once
 * work has been made with it, so a set of component pages for a live system names the one it already has.
 */
export function index(system, { onto, ids, note = 'Rebuilt from the live website', now = new Date().toISOString(), log = () => {} } = {}) {
  const uploads = JSON.parse(readFileSync(join(system, 'uploads.json'), 'utf8')), kit = JSON.parse(readFileSync(join(system, '..', KIT, 'manifest.json'), 'utf8'))
  // The ids come from the answer of list_assets, by checksum: an id typed or kept from a trial run names a picture that is not there, and the group shows empty.
  if (ids) {
    const stored = JSON.parse(readFileSync(ids, 'utf8')).assets, lost = []
    for (const u of uploads) { const is = stored.find((a) => a.source_sha256 === u.sha256 || a.sha256 === u.sha256); if (is) { u.blob = is.opaque_id; u.size = is.size_bytes } else lost.push(u.file) }
    if (lost.length) throw new Error(`${lost.length} pictures are not among the stored ones, starting with ${lost[0]}`)
    writeFileSync(join(system, 'uploads.json'), `${JSON.stringify(uploads, null, 2)}\n`)
  }
  const waiting = uploads.filter((u) => !/^[\w-]{6,}$/.test(u.blob ?? '') || /^0{8}/.test(u.blob))
  if (waiting.length) throw new Error(`${waiting.length} of ${uploads.length} pictures have no upload id yet, starting with ${waiting[0].file}`)
  const live = onto ? JSON.parse(readFileSync(onto, 'utf8')) : {}
  if (onto && (live.v !== 3 || live.layout !== 'files')) throw new Error(`${onto} is not the index of a system kept in files`)
  const ours = Object.keys(GROUPS).filter((g) => uploads.some((u) => u.group === g)), assetGroups = {}
  for (const g of ours) {
    const mine = uploads.filter((u) => u.group === g)
    const key = (n) => [...Buffer.from(n)].map((b) => (/[A-Za-z0-9_./-]/.test(String.fromCharCode(b)) ? String.fromCharCode(b) : `~${b.toString(16).padStart(2, '0')}`)).join('')
    assetGroups[g] = { name: g, tile: 'l', order: mine.map((u) => u.name), files: Object.fromEntries(mine.map((u) => [key(u.name), { name: u.name, blob: u.blob, size: u.size, type: u.type }])) }
  }
  // A group this kit does not make stays, last, under the name the recipe gives it: "do not use" belongs in the name, where a person browsing sees it.
  const old = kit.oldGroups ?? {}, others = []
  for (const g of (live.groups ?? []).filter((x) => !ours.includes(x))) {
    const { name = g, drop = [] } = old[g] ?? {}, was = live.assetGroups[g], files = Object.fromEntries(Object.entries(was.files).filter(([, f]) => !drop.includes(f.name)))
    if (drop.length && !Object.keys(files).length) continue
    others.push(name); assetGroups[name] = { ...was, name, ...(was.order ? { order: was.order.filter((n) => !drop.includes(n)) } : {}), files }
  }
  // components.mjs says what its pages are loaded with. Without it, a live system keeps what it has.
  const at = join(system, 'components.json'), pages = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : {}
  const body = {
    ...live, v: 3, layout: 'files', editing: 'code', ...(live.createdOnFiles || live.convertedFrom ? {} : { createdOnFiles: { v: 1, at: now } }),
    title: kit.name, namespace: pages.namespace ?? live.namespace ?? kit.brand.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(''), libraries: pages.libraries ?? live.libraries ?? [], sections: live.sections ?? {},
    groups: [...ours, ...others], assetGroups, blobs: live.blobs ?? {}, docs: live.docs ?? { readme: 'project/README.md', sections: [] },
    // People outside the company may open any of these systems. Where it was built from is in made-from.json, and not here.
    lastChange: { by: 'Claude', at: now, note },
  }
  writeFileSync(join(system, 'project/design-system.json'), `${JSON.stringify(body, null, 2)}\n`)
  log(`${uploads.length} pictures in ${ours.length} groups. Send project/design-system.json last.`)
  return body
}

/** Compares the recipe's commit with origin/main: which files moved, and which token values are different today. */
export async function check(recipePath, { repos, drop, log = () => {} } = {}) {
  const recipe = JSON.parse(readFileSync(recipePath, 'utf8')), roots = repos ?? [resolve(HARNESS, '..'), resolve(HARNESS, '../..')]
  const at = async (pick) => {
    const s = new Sources({ repos: { '': recipe.repo, ...recipe.repos }, roots, drop: [drop, kept(recipePath, recipe)], cache: join(tmpdir(), 'brand-kit-check') })
    if (pick) for (const [key, r] of Object.entries(s.repos)) s.repos[key] = { ...r, commit: s.git(s.dir(key), ['rev-parse', pick]).toString().trim() }
    s.dirs.clear()
    const faults = [], attempt = async (what, fn) => { try { return await fn() } catch (e) { faults.push(`${what}: ${e.message}`) } }
    const fonts = await readFonts(recipe, s, attempt), t = await readTokens(recipe, s, fonts, attempt), { meta, ...json } = t.json()
    for (const m of recipe.marks) if (m.from) await attempt(`mark ${m.thing}`, () => drawing(m.from, s))
    for (const i of recipe.icons) await attempt('icon', () => s.file(i.file))
    return { faults, json, moved: s.drift() }
  }
  const then = await at(null), now = await at('origin/main'), changed = [...now.faults]
  const flat = (o, p = '') => Object.entries(o ?? {}).flatMap(([k, v]) => { const n = p + (v?.name ?? k); return v && typeof v === 'object' ? flat(v, `${n} `) : [[n, v]] })
  const before = new Map(flat(then.json))
  for (const [k, v] of flat(now.json)) if (before.get(k) !== v) changed.push(`${k}: was ${before.get(k)}, is ${v}`)
  log(`${recipe.name}: ${then.moved.length} source file${then.moved.length === 1 ? '' : 's'} changed since the recipe's commit, ${changed.length} value${changed.length === 1 ? '' : 's'} different`)
  for (const l of [...then.moved, ...changed]) log(`  ${l}`)
  return { moved: then.moved, changed }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1] }
  const repos = flag('repos')?.split(','), drop = flag('drop'), out = flag('out'), date = flag('date'), onto = flag('onto'), note = flag('note'), ids = flag('ids'), browser = !args.includes('--no-browser')
  const [first, second] = args.filter((a) => !a.startsWith('--'))
  try {
    if (first === 'check' && second) process.exitCode = (await check(second, { repos, drop, log: console.log })).changed.length ? 1 : 0
    else if (first === 'index' && second) index(second, { onto, ids, note, log: console.log })
    else if (first && out) await build(first, { out, repos, drop, date, browser, log: console.log })
    else { console.error('usage: build.mjs <recipe.json> --out <folder>, build.mjs check <recipe.json>, or build.mjs index <system folder>'); process.exitCode = 2 }
  } catch (e) { console.error(e instanceof Problems ? e.message : `brand-kit: ${e.message}`); process.exitCode = 1 }
}
