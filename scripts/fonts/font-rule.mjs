#!/usr/bin/env node
/**
 * The font rule: a pull request may not add a font Krish banned.
 * The lists and the exception test: skills/krish-design/references/fonts.json and fonts.md.
 *
 *   node font-rule.mjs [--repo .] --base <ref> [--head <ref>]   fail when head uses a banned font more than base does
 *   node font-rule.mjs [--repo .] --report [--head <ref>]       list what is in use; never fails
 *   node font-rule.mjs --self-test
 *
 * It compares counts per font, so moving or deleting an existing use passes and only an added one fails.
 * A repository's font-rule.json names the banned fonts its current look still uses (current_until_replaced, which
 * must be in use already) and any use Krish approved (exceptions).
 * Prose (.md), quoted records in JSON, lockfiles, built output and comments are not read. Put "font-rule: names only" on a line that
 * lists font names without using them (a checker's own list).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const LISTS = JSON.parse(readFileSync(join(HERE, '../../skills/krish-design/references/fonts.json'), 'utf8'))
const CODE = 'css scss sass less html htm js jsx mjs cjs ts tsx mts cts vue svelte astro py svg json jsonc liquid toml yml yaml ps1 sh'.split(' ')
const SKIP = /(^|\/)(node_modules|dist|build|\.next|\.output|out|coverage|archive|_archive|vendor|playwright-report)\/|(^|\/)(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|font-rule\.json)$|\.min\.(js|css)$|(^|\/)skills\/krish-design\/references\/fonts\.json$|(^|\/)scripts\/fonts\/font-rule\.mjs$/
const FONT_FILE = /\.(woff2?|ttf|otf|eot)$/i
// Words that are also ordinary English, code or product names: they count only beside a word about type.
const NEEDS_CONTEXT = new Set(['Inter', 'Outfit', 'Sora', 'Lato', 'Syne', 'Geist', 'Satoshi', 'Cormorant'])
const TYPE_CONTEXT = /font|typeface|typograph|\bserif\b|\bsans\b|\bmono(space)?\b|family=|--(display|body|heading|text)\b/i
// A JSON file is mostly records, his own quoted words included: only a key about type, or a font package, is a use.
const JSON_USE = /"[^"]*(font|family|typeface|face|serif|sans|mono)[^"]*"\s*:\s*("[^"]{0,80}|\[[^\]]{0,120})$|@fontsource(-variable)?\/$/i
// Roboto inside a system font list is Android's own font, not a choice.
const SYSTEM_STACK = /-apple-system|BlinkMacSystemFont|Segoe UI|ui-sans-serif/i
/** Is this match a use of the font, or only its name? \`before\` is the text up to it, on its own line and the four above. */
function isUse(name, path, line, at, above) {
  const near = line.slice(Math.max(0, at - 90), at), after = line.slice(at, at + 90)
  if (path.endsWith('.json')) return JSON_USE.test(line.slice(Math.max(0, at - 220), at))
  if (name === 'Roboto' && SYSTEM_STACK.test(`${above}\n${line.slice(Math.max(0, at - 200), at)}`)) return false
  if (!NEEDS_CONTEXT.has(name)) return true
  if (/[.#]$/.test(near)) return false
  if (TYPE_CONTEXT.test(near) || /^[^;{}<>]{0,40}\b(sans-serif|serif|monospace|system-ui)\b/i.test(after)) return true
  return /^\s*['"\[]/.test(line) && line.trim().length < 60 && TYPE_CONTEXT.test(above)
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** The family as people write it: "DM Sans", DM_Sans, dm-sans, DMSans. Never the start of a longer family name. */
export function pattern(font) {
  const body = font.split(' ').map(esc).join('[\\s_+-]?')
  const longer = LISTS.watch.filter((w) => w.toLowerCase().startsWith(`${font.toLowerCase()} `)).map((w) => esc(w.slice(font.length + 1)))
  const not = longer.length ? `(?![\\s_+-]?(?:${longer.join('|')})(?![a-z]))` : ''
  // CamelCase only after a multi-word name or a real capital, so "Internal" and "interval" are never Inter.
  return new RegExp(`(?<![A-Za-z0-9])${body}(?:[\\s_+-]?(?:Variable|Display|Text|Flex|Condensed|Slab|Garamond|VF))?(?![A-Za-z0-9])${not}`, 'gi')
}
const FONTS = [...LISTS.never, ...LISTS.banned].map((name) => ({ name, re: pattern(name) }))

const stripComments = (src, path) => {
  const blank = (m) => m.replace(/[^\n]/g, ' ')
  let s = src.replace(/<!--[\s\S]*?-->/g, blank)
  if (!/\.(json|jsonc|py|ya?ml|toml|sh|ps1)$/.test(path)) s = s.replace(/\/\*[\s\S]*?\*\//g, blank)
  if (/\.(m?[jt]sx?|c[jt]s|vue|svelte|astro|scss|less)$/.test(path)) s = s.replace(/(^|\s)\/\/[^\n]*/g, blank)
  if (/\.(py|ya?ml|toml|sh|ps1)$/.test(path)) s = s.replace(/(^|\s)#(?![0-9a-fA-F]{3,8}\b)[^\n]*/g, blank)
  return s
}

/** Every use in one file: [{ font, line, text }]. Pure. */
export function usesIn(path, src) {
  if (SKIP.test(path)) return []
  if (FONT_FILE.test(path)) {
    const file = path.split('/').pop().replace(FONT_FILE, '')
    const spaced = file.replace(/([a-z])([A-Z])/g, '$1-$2')
    return FONTS.filter(({ re }) => [file, spaced].some((n) => { re.lastIndex = 0; return re.test(n) })).map(({ name }) => ({ font: name, line: 0, text: path }))
  }
  if (!CODE.includes(path.split('.').pop())) return []
  const raw = src.split('\n')
  const out = []
  stripComments(src, path).split('\n').forEach((line, i) => {
    if (/font-rule: names only/.test(raw[i])) return
    for (const { name, re } of FONTS) {
      re.lastIndex = 0
      const above = raw.slice(Math.max(0, i - 4), i).join('\n')
      for (const m of line.matchAll(re)) {
        if (isUse(name, path, line, m.index, above)) out.push({ font: name, line: i + 1, text: line.trim().slice(0, 140) })
      }
    }
  })
  return out
}

const git = (repo, args, opts = {}) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 30, ...opts })

/** Every use at one revision. git grep narrows the tree first, so a large repository stays quick. */
export function usesAt(repo, ref) {
  const names = git(repo, ['ls-tree', '-r', '-z', '--name-only', ref]).split('\0').filter(Boolean)
  const loose = FONTS.map(({ name }) => name.split(' ').map(esc).join('[ _+-]?')).join('|')
  let hits = ''
  try { hits = git(repo, ['grep', '-I', '-l', '-z', '-i', '-E', loose, ref, '--', ...CODE.map((e) => `*.${e}`)]) } catch (e) { if (e.status !== 1) throw e }
  const files = hits.split('\0').filter(Boolean).map((f) => f.slice(ref.length + 1)).filter((f) => !SKIP.test(f))
  const uses = names.filter((f) => FONT_FILE.test(f)).flatMap((f) => usesIn(f, '').map((u) => ({ ...u, file: f })))
  for (const file of files) for (const u of usesIn(file, git(repo, ['show', `${ref}:${file}`]))) uses.push({ ...u, file })
  return uses
}

const globRe = (g) => new RegExp(`^${esc(g).replace(/\\\*\\\*/g, '\u0001').replace(/\\\*/g, '[^/]*').replace(/\u0001/g, '.*')}$`)

/** { entries, current, errors } from a repository's own font-rule.json. Pure. */
export function readOwn(text) {
  const own = { entries: [], current: [], errors: [] }
  if (text === null) return own
  let file
  try { file = JSON.parse(text) } catch { return { ...own, errors: ['font-rule.json is not valid JSON.'] } }
  const same = (x, y) => String(x ?? '').toLowerCase() === y.toLowerCase()
  const never = (f) => LISTS.never.some((n) => same(f, n))
  const banned = (f) => LISTS.banned.find((b) => same(f, b))
  for (const f of file.current_until_replaced ?? []) {
    if (never(f)) own.errors.push(`font-rule.json: ${f} can never be listed as current.`)
    else if (!banned(f)) own.errors.push(`font-rule.json: "${f}" is not a banned font.`)
    else own.current.push(banned(f))
  }
  for (const [i, e] of (file.exceptions ?? []).entries()) {
    const at = `font-rule.json exception ${i + 1}`
    if (never(e?.font)) own.errors.push(`${at}: ${e.font} has no exception.`)
    else if (!banned(e?.font)) own.errors.push(`${at}: "${e?.font}" is not a banned font, so it needs no exception.`)
    else if (!Array.isArray(e.files) || !e.files.length || e.files.some((f) => typeof f !== 'string' || /^\*+(\/\*+)*$/.test(f))) own.errors.push(`${at}: name the exact files, not the whole repository.`)
    else if (!String(e.does ?? '').trim() || !String(e.words ?? '').trim() || !/^\d{4}-\d{2}-\d{2}$/.test(e.approved_on ?? '') || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(e.taste_report ?? '')) own.errors.push(`${at}: needs "does", "approved_on", Krish's exact "words" and the "taste_report" id they were filed under.`)
    else own.entries.push({ font: banned(e.font), res: e.files.map(globRe), key: JSON.stringify(e), note: `${banned(e.font)} in ${e.files.join(', ')}, approved ${e.approved_on}, taste report ${e.taste_report}` })
  }
  return own
}

const showOrNull = (repo, ref, path) => { try { return git(repo, ['show', `${ref}:${path}`], { stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return null } }
const tally = (uses) => uses.reduce((m, u) => m.set(u.font, (m.get(u.font) || 0) + 1), new Map())

export function check(repo, base, head) {
  const { entries, current, errors } = readOwn(showOrNull(repo, head, 'font-rule.json'))
  // The head's exceptions cover both sides, so approving a use never hides an added one elsewhere.
  const open = (u) => !entries.some((e) => e.font === u.font && e.res.some((r) => r.test(u.file)))
  const was = usesAt(repo, base).filter(open), now = usesAt(repo, head).filter(open)
  const a = tally(was), b = tally(now)
  // "Current" keeps a live look working; it can never be the way a banned font arrives.
  for (const f of current) if (!a.get(f)) errors.push(`font-rule.json: ${f} is not in use here today, so it cannot be listed as current.`)
  const key = (u) => `${u.font}\0${u.file}\0${u.text}`
  const old = was.reduce((m, u) => m.set(key(u), (m.get(key(u)) || 0) + 1), new Map())
  const added = []
  for (const [font, n] of b) {
    if (n <= (a.get(font) || 0) || current.includes(font)) continue
    for (const u of now.filter((x) => x.font === font)) {
      const left = old.get(key(u)) || 0
      if (left) old.set(key(u), left - 1); else added.push(u)
    }
  }
  const before = new Set(readOwn(showOrNull(repo, base, 'font-rule.json')).entries.map((e) => e.key))
  return { errors, added, approvals: entries.filter((e) => !before.has(e.key)).map((e) => e.note), was: a, now: b }
}

function selfTest() {
  const fails = []
  const is = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${name}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`) }
  const f = (path, src) => usesIn(path, src).map((u) => u.font)
  is('css family', f('a.css', 'h1{font-family:"Instrument Serif",serif}'), ['Instrument Serif']) // font-rule: names only
  is('css shorthand', f('a.css', 'h1{font:700 40px/1 Inter,sans-serif}'), ['Inter'])
  is('css variable', f('a.css', ':root{--font-display:"Fraunces Variable"}'), ['Fraunces'])
  is('second google family', f('a.html', 'href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400"'), ['DM Sans'])
  is('fontsource', f('a.ts', "import '@fontsource-variable/space-grotesk'"), ['Space Grotesk'])
  is('next font', f('a.tsx', "import { Plus_Jakarta_Sans } from 'next/font/google'"), ['Plus Jakarta Sans'])
  is('tailwind list over lines', f('tailwind.config.ts', "fontFamily: {\n  sans: [\n    'Inter',\n"), ['Inter'])
  is('python', f('a.py', 'FONT = "Playfair Display"'), ['Playfair Display'])
  is('font file', f('assets/PlayfairDisplay-Bold.woff2', ''), ['Playfair Display'])
  is('camel css name', f('a.css', '@font-face{font-family:InstrumentSerif}'), ['Instrument Serif'])
  is('longer name on the watch list', f('a.css', 'code{font-family:"Geist Mono"}'), [])
  is('inter is not internal, interval or a verb', f('a.ts', "const font = internal; inter(font2); setInterval(fontFace)").filter((x) => x !== 'Inter'), [])
  is('ordinary words', f('a.ts', "const outfit = 'a new outfit'; const city = 'Sora'"), [])
  is('css class', f('a.css', 'h1{font:700 9px Anton}.sora .tag{font:700 52px/1 Anton}'), [])
  is('his words in a record', f('a.json', '{"said":"no, instrument serif is over used, stick to the brand font"}'), []) // font-rule: names only
  is('a font named in json', f('a.json', '{"display_font":"Space Grotesk"}'), ['Space Grotesk'])
  is('a font package', f('package.json', '"@fontsource-variable/inter": "^5.3.0",'), ['Inter'])
  is('system font list', f('a.ts', "const F = \"-apple-system,'Segoe UI',Roboto,Arial\""), [])
  is('inter leading a system list', f('a.html', 'style="font-family: Inter, -apple-system, Segoe UI, Roboto"'), ['Inter'])
  is('comment', f('a.css', '/* font-family: Inter */ h1{font-family:Anton}'), [])
  is('prose', f('README.md', 'font-family: Inter'), [])
  is('marked list', f('a.ts', "const fonts = ['Inter'] // font-rule: names only"), [])
  is('exception complete', readOwn('{"exceptions":[{"font":"Poppins","files":["a.js"],"does":"x","approved_on":"2026-12-23","words":"yes","taste_report":"0f0f0f0f-0f0f-4f0f-8f0f-0f0f0f0f0f0f"}]}').errors, [])
  is('exception without words', readOwn('{"exceptions":[{"font":"Poppins","files":["a.js"],"does":"x","approved_on":"2026-12-23"}]}').errors.length, 1)
  is('exception without a ledger id', readOwn('{"exceptions":[{"font":"Poppins","files":["a.js"],"does":"x","approved_on":"2026-12-23","words":"yes"}]}').errors.length, 1)
  is('exception for everything', readOwn('{"exceptions":[{"font":"Poppins","files":["**"],"does":"x","approved_on":"2026-12-23","words":"yes","taste_report":"0f0f0f0f-0f0f-4f0f-8f0f-0f0f0f0f0f0f"}]}').errors.length, 1)
  is('the one never is never current', readOwn('{"current_until_replaced":["Instrument Serif"]}').errors.length, 1) // font-rule: names only
  is('exception for the one never', readOwn('{"exceptions":[{"font":"Instrument Serif","files":["a.js"],"does":"x","approved_on":"2026-12-23","words":"yes","taste_report":"0f0f0f0f-0f0f-4f0f-8f0f-0f0f0f0f0f0f"}]}').errors.length, 1) // font-rule: names only
  const dir = mkdtempSync(join(tmpdir(), 'font-rule-'))
  try {
    const put = (p, s) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), s) }
    const commit = () => { git(dir, ['add', '-A']); git(dir, ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'x']); return git(dir, ['rev-parse', 'HEAD']).trim() }
    git(dir, ['init', '-q'])
    put('a.css', 'h1{font-family:Poppins}'); const one = commit()
    put('a.css', 'p{color:red}'); put('b.css', 'h1{font-family:Poppins}'); const moved = commit()
    put('c.css', 'h2{font-family:Poppins}'); const more = commit()
    put('font-rule.json', '{"exceptions":[{"font":"Poppins","files":["c.css"],"does":"x","approved_on":"2026-12-23","words":"yes","taste_report":"0f0f0f0f-0f0f-4f0f-8f0f-0f0f0f0f0f0f"}]}'); const approved = commit()
    put('d.css', 'h3{font-family:Poppins}'); const again = commit()
    put('font-rule.json', '{"current_until_replaced":["Poppins"]}'); const current = commit()
    put('font-rule.json', '{"current_until_replaced":["Lato"]}'); const smuggled = commit()
    is('moving a use passes', check(dir, one, moved).added.length, 0)
    is('adding a use fails and is named', check(dir, one, more).added.some((u) => u.file === 'c.css'), true)
    is('an approved use passes', check(dir, one, approved).added.length, 0)
    is('a new approval is named', check(dir, one, approved).approvals.length, 1)
    is('an old approval is not', check(dir, approved, again).approvals.length, 0)
    is('an approved use hides nothing else', check(dir, one, again).added.some((u) => u.file === 'd.css'), true)
    is('a current font may still be used', check(dir, one, current).added.length + check(dir, one, current).errors.length, 0)
    is('a font not in use cannot be called current', check(dir, one, smuggled).errors.length, 1)
  } finally { rmSync(dir, { recursive: true, force: true }) }
  if (fails.length) { console.error(fails.join('\n')); return 1 }
  console.log('font-rule self-test: passed')
  return 0
}

function main() {
  const args = process.argv.slice(2)
  const flag = (n, d = null) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1] }
  if (args.includes('--self-test')) return selfTest()
  const repo = resolve(flag('--repo', '.')), head = flag('--head', 'HEAD')
  if (args.includes('--report')) {
    const uses = usesAt(repo, head)
    for (const [font, n] of [...tally(uses)].sort((x, y) => y[1] - x[1])) console.log(`${font}: ${n} in ${new Set(uses.filter((u) => u.font === font).map((u) => u.file)).size} files`)
    if (!uses.length) console.log('No banned font in use.')
    return 0
  }
  const base = flag('--base')
  if (!base) { console.error('font-rule: give --base <ref>, --report or --self-test'); return 2 }
  const { errors, added, approvals } = check(repo, base, head)
  if (new Date().toISOString().slice(0, 10) > LISTS.review_by) console.log(`::notice::The banned font list was last reviewed on ${LISTS.reviewed} and is due a review.`)
  for (const a of approvals) console.log(`::warning file=font-rule.json::This adds an approved use of a banned font: ${a}. Check it against Krish's taste ledger.`)
  for (const e of errors) console.log(`::error file=font-rule.json::${e}`)
  for (const u of added.slice(0, 40)) console.log(`::error file=${u.file}${u.line ? `,line=${u.line}` : ''}::${u.font} is banned: ${u.text}`)
  if (errors.length || added.length) {
    console.log('\nPick a font that belongs to this venture, or show Krish the picture and record his yes in font-rule.json.\nThe rule: https://github.com/krishanraja/ai-harness/blob/main/skills/krish-design/references/fonts.md')
    return 1
  }
  console.log('font-rule: no banned font added.')
  return 0
}
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exit(main())
