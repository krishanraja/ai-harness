// The files a person reads: START HERE, the palette and channel notes, the picture rights, and the README skeleton.
import { hex, over } from './colour.mjs'
import { curly } from './curly.mjs'
import { phoneWidth } from './tokens.mjs'

export { curly }
/** The first straight quote left in words a person reads, with a little of what is round it. */
export const straight = (text) => { const m = /.{0,30}["'].{0,30}/.exec(String(text).replace(/```[\s\S]*?```|`[^`\n]*`|<(style|script)[\s\S]*?<\/\1>|<[a-z/!][^>]*>|\]\([^)]*\)/gi, ' ')); return m && m[0].trim() }

export const HEADINGS = ['Look status', 'Who it is for', 'Voice and words', 'Logo', 'Colour', 'Type', 'Layout and shape', 'Pictures', 'Motion', 'Components', 'Never']
export const FOLDERS = ['logos', 'icons', 'colours', 'fonts', 'Channel art', 'Imagery', 'Templates', 'Email', 'Music']
const GROUND = { 'on-dark': 'on a dark ground', 'on-light': 'on a light ground', black: 'in one-colour black', white: 'in one-colour white', transparent: 'with no ground' }
// More than a few marks that all come in the same versions are said once, not once each.
const alike = (marks) => { const ends = (k) => k.variants.map((v) => v.ground).join(); return marks.length > 3 && marks.every((k) => ends(k) === ends(marks[0]) && k.variants.every((v) => v.svg?.endsWith(`-${v.ground}.svg`))) && marks[0].variants }
const stem = (k) => { const v = k.variants[0], name = v.svg ?? v.png[0]; return name.slice(0, name.lastIndexOf(`-${v.ground}`)) }
const markFiles = (marks) => { const vs = alike(marks); return vs && `${marks.map((k) => `- **${k.title}.** \`${stem(k)}\``).join('\n')}\n\nEach comes in ${['', 'one version', 'two versions', 'three versions', 'four versions', 'five versions'][vs.length] ?? `${vs.length} versions`}, and the end of the name says which: ${vs.map((v) => `\`-${v.ground}.svg\` ${groundWords(v.ground)}`).join(', ')}.` }
export const groundWords = (g) => GROUND[g] ?? `on ${g.replace(/^on-colour-?/, '') || 'colour'}`
const capital = (s) => s[0].toUpperCase() + s.slice(1)
const STATUS = { live: 'This look is live.', approved: 'This look is approved and not live yet.', proposed: 'This look is proposed. Krish has not approved it yet.' }
const waitingWords = (guests) => (guests ? '**Proposed means not for use yet.**' : '**Proposed means Krish has not approved it yet. Do not publish these until Krish says yes.**')
/** A list longer than this stands at the end of the Claude README, so the look comes first. */
const LONG = 12
/** Every file that waits for a yes, by folder, so one list can be read by a person and checked against the manifest by listed(). */
const waitingList = (files, guests, bare) => {
  const waiting = files.filter((f) => f.status === 'proposed'), by = new Map()
  for (const f of waiting) { const cut = f.path.lastIndexOf('/') + 1, at = f.path.slice(0, cut) || 'this folder'; by.set(at, [...by.get(at) ?? [], f.path.slice(cut)]) }
  return waiting.length ? `${bare ? '' : `${waitingWords(guests)} `}${waiting.length === 1 ? 'This 1 file is' : `These ${waiting.length} files are`} proposed:\n\n${[...by].map(([at, names]) => `- \`${at}\`: ${names.map((n) => `\`${n}\``).join(', ')}`).join('\n')}\n` : ''
}
/** The same list, read back out of a finished page. */
export function listed(text) {
  const block = /(\d+) files? (?:is|are) proposed:\n\n((?:- .+\n)+)/.exec(text)
  return { count: Number(block?.[1] ?? 0), paths: [...(block?.[2] ?? '').matchAll(/^- `([^`]+)`: (.+)$/gm)].flatMap(([, at, names]) => [...names.matchAll(/`([^`]+)`/g)].map(([, n]) => (at === 'this folder' ? n : at + n))) }
}
/** The Claude system may be open to people outside the company ("guests"). They are told what is only proposed, and nothing about who has to say yes to it. */
const Proposed = (v, look, guests) => (v.status === look ? '' : guests && v.status === 'proposed' ? 'Proposed, not for use yet' : `${v.status[0].toUpperCase()}${v.status.slice(1)}`)
const sentence = (s) => `${s.replace(/\.$/, '')}.`
const bullets = (list) => list.map((x) => `- ${x.text ?? x}`).join('\n')
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
/** What a person is given: 39.98px is set as 40px. tokens.json keeps the exact figure for code. */
export const rounded = (r, text) => (r.wholeSizes ? String(text).replace(/(?<![\d.])(\d*\.?\d+)rem\b/g, (_, n) => `${n * 16}px`).replace(/\b(\d{2,}\.\d+)px/g, (_, n) => `${Math.round(n)}px`) : String(text))
const ROUNDED = 'Sizes are given in whole pixels. The exact figures for code are in tokens.json.'
export const csv = (rows) => `${rows.map((r) => r.map((x) => curly(x ?? '')).map((c) => (/[",\n]/.test(c ?? '') ? `"${String(c).replace(/"/g, '""')}"` : c ?? '')).join(',')).join('\r\n')}\r\n`

/** Which colours go together, for the jobs that come up most. */
export const usesTable = (m, r) => { const u = r.uses; if (!u) return ''
  // Every token has one value here, the one in tokens.css. A see-through one also says what it looks like on its ground, which is what a design tool needs. A cell may hold a size after the name: "ink 2px".
  // A cell may also be a sentence of its own, { "text": ... }, where the answer is not one colour: a match takes its two clubs' colours.
  const c = (cell, j) => { if (!cell) return 'none'; if (cell.text) return cell.text; const [n, ...size] = cell.split(' '), v = m.tokens.colour(n, j.theme); return `${hex(v)} \`${n}\`${v.a < 1 ? `, which looks ${hex(over(v, m.tokens.colour(j.ground, j.theme)))} there` : ''}${size.length ? `, ${size.join(' ')}` : ''}` }
  const columns = Object.entries({ ground: 'Ground', words: 'Words', ...u.columns ?? { accent: u.accent ?? 'Accent', line: 'Lines' } })
  return `\n${u.rule.text}\n\n| What you are making | ${columns.map(([, h]) => h).join(' | ')} |\n|---|${columns.map(() => '---|').join('')}\n${u.jobs.map((j) => `| ${j.job} | ${columns.map(([k]) => c(j[k], j)).join(' | ')} |`).join('\n')}\n` }
/** The same choices for a plain text file, one job to a paragraph. */
const usesText = (m, r) => { const u = r.uses; if (!u) return []
  const columns = Object.entries({ words: 'Words', ...u.columns ?? { accent: u.accent ?? 'Accent', line: 'Lines' } }), named = (cell, j) => { if (cell.text) return cell.text.replace(/\bin `palette\.txt`/, 'in this file').replace(/`/g, ''); const [n, ...size] = cell.split(' '); return `${n} ${hex(m.tokens.colour(n, j.theme)).slice(0, 7).toUpperCase()}${m.tokens.colour(n, j.theme).a < 1 ? ` at ${Math.round(m.tokens.colour(n, j.theme).a * 100)}%` : ''}${size.length ? `, ${size.join(' ')}` : ''}` }
  return ['Which colours go together', '', u.rule.text, ...(u.then ? [u.then] : []), '', ...u.jobs.flatMap((j) => [j.job, `  Ground: ${named(j.ground, j)}`, ...columns.filter(([k]) => j[k]).map(([k, h]) => `  ${h}: ${named(j[k], j)}`), ''])] }
/** The widths where one size changes, in words, or '' where this tool could not read them all: silence is better than "always the same". */
export const stepWords = (tokens, n) => { const is = tokens.steps.get(n); if (!is) return ''
  const lists = [is.list, ...is.boxes.map((b) => b.list)], lines = new Set(lists.flat().map((s) => s.line)).size > 1
  const one = (s) => `${s.size}${lines ? ` on ${s.line}` : ''}`, said = (list) => (list.length === 1 ? one(list[0]) : list.map((s) => `${one(s)} from ${s.from}`).join(', '))
  return `${said(is.list)}${is.boxes.map((b) => ` until ${b.name} is ${b.from}px wide${b.window ? `, in a window of about ${b.window}px` : ''}, then ${said(b.list)}`).join('')}` }
const steps = (tokens, n) => { const is = tokens.steps.get(n); return Boolean(is && (new Set(is.list.map((s) => `${s.size.replace(/^[\d.]+(?=px$)/, (v) => Math.round(v))} ${s.line}`)).size > 1 || is.boxes.length)) }
/** What a phone narrower or wider than the one measured gets. */
const phoneSteps = (tokens, n) => { const is = tokens.steps.get(`${n}-phone`)?.list ?? [], own = is.filter((s) => s.from <= tokens.phone.at[0]).at(-1)
  return is.filter((s) => s !== own && !/ to /.test(s.size)).map((s) => (s.from < own.from ? `${s.size} up to ${is[is.indexOf(s) + 1].from - 1}` : `${s.size} from ${s.from}`)).join(', ') }
/** Every size that changes on a phone, both values side by side. */
export const sizesTable = (m, r = {}) => `${rounded(r, sizesOf(m, r))}${r.lowWindow ? `\n\n${r.lowWindow.text}` : ''}${r.smallScreen ? `\n\n${r.smallScreen.text}` : ''}`
const sizesOf = (m, r) => { const { phone, phones, types, lists } = m.tokens; if (!phone) return ''; const twin = (n, of) => (phones.get(n) ? of(phones.get(n)) : 'the same')
  const size = (s) => `${s.fontSize} on ${s.lineHeight}`, { grows } = m.tokens, wide = [...grows.values()].find((g) => g.at !== phone.at)?.at, says = (n) => { const w = phoneSteps(m.tokens, n); return w ? `, and ${w}` : '' }, onPhone = (n) => r.spacing?.find((t) => t.name === n)?.onPhone
  // Where the site lets a size grow with the window, the measured size is one example of it, so the least and the most are given too.
  if (wide) { const range = (n) => { const g = grows.get(n); return steps(m.tokens, n) ? stepWords(m.tokens, n) : g?.least ? `${g.least} to ${g.most}` : / to /.test(stepWords(m.tokens, n)) ? stepWords(m.tokens, n) : g ? 'follows the window' : m.tokens.steps.has(n) ? r.lowWindow?.sizes[n] ? 'the same in a tall window' : 'always the same' : r.windows?.[n] ?? 'not read, so check it on the site' }
    return `| Name | In a window ${wide[0]} wide, as an example | ${[...m.tokens.steps.keys()].some((n) => steps(m.tokens, n)) ? 'How it steps with the window' : 'Least to most'}, ${phoneWidth(phone).wide} | On a phone ${phone.at[0]} wide |\n|---|---|---|---|\n${types.groups.flatMap((g) => g.styles).filter((s) => phones.has(s.name)).map((s) => `| \`${m.tokens.called(s.name)}\` | ${size(s)} | ${range(s.name)} | ${twin(s.name, size)}${grows.get(`${s.name}-phone`)?.least ? `, from ${range(`${s.name}-phone`)}` : says(s.name)} |`).join('\n')}\n${['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).filter((t) => phones.get(t.name) || onPhone(t.name)).map((t) => `| \`${t.name}\` | ${t.value} | ${range(t.name)} | ${phones.get(t.name) ?? onPhone(t.name)}${says(t.name)} |`)).join('\n')}` }
  return `| Name | On a computer | On a phone, ${phoneWidth(phone).narrow} |\n|---|---|---|\n${[...types.groups.flatMap((g) => g.styles).filter((s) => phones.has(s.name)).map((s) => `| \`${m.tokens.called(s.name)}\` | ${size(s)} | ${twin(s.name, size)} |`), ...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).filter((t) => phones.get(t.name)).map((t) => `| \`${t.name}\` | ${t.value} | ${phones.get(t.name)} |`))].join('\n')}` }
/** The same sizes for a plain text file: one line to a name. */
const sizesText = (m, r) => { const { phone, phones, types, lists, grows, usages } = m.tokens, out = ['Type and spaces', '', ...(r.wholeSizes ? [ROUNDED, ''] : []), ...(r.lowWindow ? [r.lowWindow.text, ''] : []), ...(r.smallScreen ? [r.smallScreen.text, ''] : [])]
  const line = (s, g) => `${s.fontSize}, line height ${s.lineHeight}${g?.least ? `. It grows with the window, from ${g.least} to ${g.most}` : ''}`
  for (const s of types.groups.flatMap((g) => g.styles)) { if (phone && !phones.has(s.name)) continue
    const own = phones.get(s.name); out.push(s.name, `  ${usages.get(s.name) ?? s.usage}`, `  ${grows.get(s.name) || steps(m.tokens, s.name) ? `In a window ${(grows.get(s.name)?.at ?? [1440, 900]).join(' by ')}: ` : ''}${line(s, grows.get(s.name))}.`, ...(steps(m.tokens, s.name) ? [`  By the width of the window: ${stepWords(m.tokens, s.name)}.`] : []), ...(own ? [`  On a phone ${phone.at.join(' by ')}: ${line(own, grows.get(`${s.name}-phone`))}${r.edition >= 3 && own.letterSpacing && own.letterSpacing !== s.letterSpacing ? `, letters ${own.letterSpacing}` : ''}${phoneSteps(m.tokens, s.name) ? `. It is ${phoneSteps(m.tokens, s.name)}` : ''}.`] : []), `  Weight ${s.fontWeight}${s.fontStretch ? `, width ${s.fontStretch}` : ''}${s.letterSpacing ? `, letters ${s.letterSpacing}` : ''}${s.wordSpacing ? `, words ${s.wordSpacing}` : ''}.`, '') }
  for (const t of ['spacing', 'radius'].flatMap((k) => lists[k]?.tokens ?? [])) { if (phone && !phones.has(t.name)) continue; out.push(`${t.name}: ${t.value}${phones.get(t.name) ? `, and ${phones.get(t.name)} on a phone` : r.spacing?.find((x) => x.name === t.name)?.onPhone ? `. On a phone it is ${r.spacing.find((x) => x.name === t.name).onPhone}` : ''}${steps(m.tokens, t.name) ? `. It is ${stepWords(m.tokens, t.name)}` : ''}`, `  ${t.usage}`) }
  return out.map((l) => rounded(r, l)) }

/** What waits for the owner stands at the very end: a person who came for a file reads about the files first. */
const waitsAtEnd = (m, r) => m.look !== 'proposed' && waitingList(m.files)
const waiting = (m, r) => { const list = waitsAtEnd(m, r); return list || r.questions?.length ? `\n## What is waiting for a yes\n${list ? `\n${list}` : ''}${r.questions?.length ? `\nQuestions only Krish can answer:\n\n${bullets(r.questions)}\n` : ''}` : '' }
/** The spelling Americans use, for a brand whose readers are there. File names and folder names stay as they are. */
export const american = (text) => text.replace(/`[^`\n]*`|\bThe colours folder\b|\b([Rr]e)?([Cc])olour(?=(s|ed|ing|less|ful)?\b)(?!s\/)|\bmillimetre(?=s?\b)|\b([Cc])entre(?=[sd]?\b)|\b([Gg])rey\b|\b([Ll])icence(?=s?\b)/g, (all, re, c, _, ce, g, l) => (all[0] === '`' || all[0] === 'T' ? all : c ? `${re ?? ''}${c}olor` : ce ? `${ce}enter` : g ? `${g}ray` : l ? `${l}icense` : 'millimeter'))

/** What the kit does not hold, and why. A line kept for the maker, or one that only says a file has another name, stays in the manifest. */
const gaps = (m, brief) => [...m.missing.filter(([, why]) => !brief || !/which is here$/.test(why)).map(([what, why]) => `- ${what}: ${why.replace(/\.$/, '')}.`), ...m.leftOut.filter((l) => !brief || !l.manifestOnly).map((l) => `- ${l.never ? '' : 'Left out: '}${l.what}. ${l.why}`)]
const CHANGING = 'Do not edit this folder by hand. The kit is made from the website’s own code, so a change is made there first and then the kit is made again.'
/** The owner's name is said in full once, the first time a page speaks of him. Takes a text, or the pages of a book in order. */
export function introduced(text, r) {
  const who = r.owns === undefined ? r.name : r.owns, pages = [text].flat()
  if (who !== false) for (let i = 0; i < pages.length; i++) {
    const m = /\bKrish\b(?! Raja)(\u2019s|'s)?/.exec(pages[i].replace(/`[^`]*`/g, (c) => '`'.repeat(c.length)))
    const full = pages[i].search(/Krish Raja, who owns/)
    if (full >= 0 && (!m || full < m.index)) break
    if (!m) continue
    // "Krish's yes" is turned round, because nobody can own a brand in the middle of a possessive.
    const yes = m[1] && /^ yes\b/.exec(pages[i].slice(m.index + m[0].length))
    if (yes) { pages[i] = `${pages[i].slice(0, m.index)}a yes from Krish Raja, who owns ${who}${/^[.,;:]/.test(pages[i].slice(m.index + m[0].length + yes[0].length)) ? '' : ','}${pages[i].slice(m.index + m[0].length + yes[0].length)}`; break }
    if (m[1]) throw new Error(`the first time a page speaks of the owner it says "${pages[i].slice(m.index - 30, m.index + 20)}": say who he is first`)
    pages[i] = `${pages[i].slice(0, m.index)}Krish Raja, who owns ${who}${/^[.,;:]/.test(pages[i].slice(m.index + 5)) ? '' : ','}${pages[i].slice(m.index + 5)}`
    break
  }
  return Array.isArray(text) ? pages : pages[0]
}
/** From edition 3, a kit with more than one ground says every ground by name, and all of what each typeface is for. */
const everyGround = (m, r) => { const { hexOf, jobs, themes } = m.tokens, on = (j) => themes.map((t) => `${hexOf(jobs[j], t.id)} on ${lower(t.name)}`).join(', ')
  const both = (a, b) => themes.map((t) => `${hexOf(jobs[a], t.id)} with ${hexOf(jobs[b], t.id)} on ${lower(t.name)}`).join(', ')
  return `1. Ground, \`${jobs.ground}\`: ${themes.map((t) => `${lower(t.name)} is ${hexOf(jobs.ground, t.id)}`).join(', ')}. Text, \`${jobs.text}\`: ${on('text')}.
2. Quiet text, \`${jobs['quiet text']}\`: ${on('quiet text')}. Thin dividers, \`${jobs.line}\`: ${on('line')}.
3. Main action, \`${jobs['main action']}\`, with \`${jobs['text on the main action']}\` words: ${both('main action', 'text on the main action')}.
4. Warning, \`${jobs.warning}\`: ${on('warning')}.
5. ${r.type.families.map((f) => `${f.name}: ${f.family}. ${f.usage ?? ''}`.trim()).join(' ')}` }
/** A wide table of what goes on what is for the palette and the README. START HERE stays short enough to read at once. */
const together = (r) => `${r.uses.rule.text} \`colours/palette.txt\` and the brand book say which colours go on each ground.${r.uses.then ? ` ${r.uses.then}` : ''}`
const fiveLines = (m, r, brief) => { if (r.edition >= 3 && m.tokens.themes.length > 1) return everyGround(m, r)
  const { hexOf, jobs } = m.tokens, name = (j) => (typeof jobs[j] === 'string' ? `\`${jobs[j]}\` ${hexOf(jobs[j])}` : `none (${jobs[j].none})`), type = r.type.families.map((f) => `${f.name}: ${f.family}.${f.usage ? ` ${brief ? sentence(f.usage.split('. ')[0]) : f.usage}` : ''}`).join(' ')
  return `1. Ground: ${name('ground')}. Text: ${name('text')}.
2. Quiet text: ${name('quiet text')}. ${r.uses?.columns?.thin ? 'Thin dividers' : 'Lines'}: ${name('line')}.
3. Main action: ${name('main action')}, with ${name('text on the main action')} on it.
4. Warning: ${name('warning')}.
5. ${type}` }
/** The guide to every file. It stood in Channel art, where nobody looking for a font would open it; edition 2 puts it beside START HERE. */
export const guidePath = (r) => (r.edition >= 2 ? '01 WHICH FILE GOES WHERE.txt' : 'Channel art/00 WHICH FILE GOES WHERE.txt')
/** START HERE on one page, for a recipe that names the jobs people do most ("start"). Everything else is in WHICH FILE GOES WHERE. */
function onePage(m, r) {
  const { hexOf, jobs } = m.tokens
  for (const j of r.start) for (const [, path] of j.text.matchAll(/`([^`]+)`/g)) if (!m.files.some((f) => f.path === path || (path.endsWith('/') && f.path.startsWith(path)))) throw new Error(`"start" sends people to ${path}, which is not in the kit`)
  return `# ${r.name} brand kit, made ${day(m.date)}

Everything needed to make something that looks like ${r.name}. Open \`brand-book.pdf\` first: it shows the whole look.

## What ${r.name} is

${r.is.text}

## Is this look live

${STATUS[m.look]}${r.look.line ? ` ${r.look.line}` : ''}
${waitsAtEnd(m, r) ? `\nSome files here are proposed, which means they are not approved yet. Each one says so where it is named, and all of them are listed at the end of this page.\n` : ''}
## Which file for which job

Install the files in \`fonts/\` before you ${m.templates.length || m.maker ? 'open a template' : 'design anything'}.

${r.start.map((j) => `- **${j.job}.** ${j.text}`).join('\n')}

${r.edition >= 2 ? `Every other file is listed with its job in \`${guidePath(r)}\`, beside this page.${r.edition >= 3 ? ' `manifest.json` is the full list of files, with the size and state of each one, for a program to read.' : ''}` : 'Every other file is listed with its job in `Channel art/00 WHICH FILE GOES WHERE.txt`. That guide covers every folder of the kit, not only Channel art.'}

${r.uses?.columns ? `## Colours and type in five lines

${together(r)}

${fiveLines(m, r, true)}

` : `## Colours and type
${usesTable(m, r)}
A warning is \`${jobs.warning}\` ${hexOf(jobs.warning)}. ${r.type.families.map((f) => `${f.name}: ${f.family}.`).join(' ')} `}Every named size is in the brand book and in \`colours/palette.txt\`.

## Never

${bullets(r.words.never)}

## What does not exist, and why

${gaps(m, true).join('\n')}

## The Claude design system

${r.claude ? `${r.claude}\n\nUse it to make a page or a screen. It has the same colours, type, logos and pictures as this folder, ${m.pieces?.length ? `and the finished web pieces, which are only there: ${m.pieces.join(', ')}.` : 'and the finished web pieces, which are only there.'}` : 'Not made yet.'}

## To change something

${CHANGING}

## What is retired

${r.retired?.length ? bullets(r.retired) : '- Nothing yet.'}
${waiting(m, r)}`
}

export function startHere(m, r) {
  if (r.start) return onePage(m, r)
  const said = (v) => (v.status === m.look ? '' : ` (${v.status})`)
  const pngs = (v) => (v.png?.length ? ` or \`${v.png[0]}\`` : '')
  const one = (k) => { const at = (g) => k.variants.find((v) => v.ground === g), line = (what, v) => v && `  - ${what}: \`${v.svg ?? v.png[0]}\`${v.svg ? pngs(v) : ''}${said(v)}.`; const inks = ['black', 'white'].map(at).filter(Boolean)
    return [`- **${k.title}.**`, line('On a dark ground', at('on-dark')), line('On a light ground', at('on-light')), ...k.variants.filter((v) => /^on-colour|^transparent/.test(v.ground)).map((v) => line(capital(groundWords(v.ground)), v)), inks.length && `  - In one ink: ${inks.map((v) => `\`${v.svg ?? v.png[0]}\``).join(' or ')}.`].filter(Boolean).join('\n') }
  // The logo is spelled out. Drawings that share its versions are named once, with the endings that finish each name.
  const small = m.marks.filter((k) => k.kind === 'symbol'), set = small.length > 1 ? small : [], main = m.marks.filter((k) => !set.includes(k))
  const shapes = main.filter((k) => k.shape), logos = main.filter((k) => !k.shape)
  const marks = `The logos are in \`logos/\`.${drawn(m) ? `${USE_SVG}${flat(m)}` : ''}\n\n${logos.map(one).join('\n')}${set.length ? `\n- **${r.symbols ?? 'The small drawings'}.** ${markFiles(set) ? `${set.map((k) => `\`${stem(k)}\``).join(', ')}. Add ${set[0].variants.map((v) => `\`-${v.ground}.svg\` ${groundWords(v.ground)}`).join(', ')}.` : set.map((k) => `${k.title}, \`${k.variants[0].svg ?? k.variants[0].png[0]}\``).join('. ')}` : ''}${r.smallest ? `\n\n${r.smallest.text}` : ''}${shapes.length ? `\n\n**A shape, not a logo.** ${shapes.map((k) => `${k.shape} Its files are in \`logos/\` too: ${k.variants.map((v) => `\`${v.svg ?? v.png[0]}\` ${groundWords(v.ground)}${said(v)}`).join(', ')}.`).join(' ')}` : ''}\n`
  const iconUses = [...new Set(m.icons.map((i) => i.use).filter(Boolean))].map((use) => [use, m.icons.filter((i) => i.use === use)])
  const has = (folder) => m.files.some((f) => f.path.startsWith(`${folder}/`))
  const unsure = m.files.filter((f) => f.rights)
  const jobsList = [
    marks,
    drawn(m) && `- **Printing a logo.** \`logos/${r.brand}-logos-print.pdf\`. Its colours are screen colours; a printer will ask to convert them.`,
    iconUses.length && `- **An icon**, from \`icons/\`. ${iconUses.map(([use, list]) => `${use}: ${list.map((i) => `\`${i.name}\``).join(' and ')}.`).join(' ')}`,
    has('icons') && !iconUses.length && '- **A browser tab, a phone or an app store.** `icons/`, under the names the site uses.',
    '- **Canva, Figma or a printer asking for colours, and every type size.** `colours/palette.txt` to copy from, `colours/palette.pdf` to look at.',
    '- **Code.** `colours/tokens.css`, or `colours/tokens.json` for a tool.',
    '- **Setting type on a computer.** Install the files in `fonts/` first, before you open a template. A website uses `fonts/web/`.',
    ...m.channel.map((c) => `- **${c.where}.** \`Channel art/${c.file}\`${c.status === m.look ? '' : ` (${c.status})`}.`),
    has('Imagery') && '- **A picture.** `Imagery/`. Read its line in `Imagery/RIGHTS.csv` before you use it.' + (unsure.length ? ' **The rights are not confirmed.**' : ''),
    m.maker && `- **${m.maker.title}.** \`Templates/${m.maker.file}\`${m.maker.status === m.look ? '' : ` (${m.maker.status})`}. ${MAKES(m)}`,
    ...m.templates.map((t) => `- **${t.title}.** \`Templates/${t.file}\`${t.status === m.look ? '' : ` (${t.status})`}.`),
    ...m.email.map((e) => `- **${e.title}.** \`Email/${e.file}\`. ${e.live ? 'Live today.' : `${e.status === 'proposed' ? 'Proposed' : e.status === 'approved, not switched on' ? 'Approved, not switched on' : 'Not live yet'}.`}`),
  ].filter(Boolean)
  const missing = gaps(m)
  return `# ${r.name} brand kit, made ${day(m.date)}

This folder holds everything needed to make something that looks like ${r.name}. Start with \`brand-book.pdf\` to see it.

## What ${r.name} is

${r.is.text}

## Is this look live

${STATUS[m.look]}${r.look.line ? ` ${r.look.line}` : ''}
${waitsAtEnd(m, r) ? `\nSome files here are proposed, which means they are not approved yet. Each one says so where it is named, and all of them are listed at the end of this page.\n` : ''}
## Which file for which job

${jobsList.join('\n')}

## Colours and type in five lines
${r.uses?.columns ? `\n${together(r)}\n` : `${usesTable(m, r)}${r.uses?.then ? `\n${r.uses.then}\n` : ''}`}
${fiveLines(m, r)}
${m.tokens.phone ? '\nEvery named size, on a computer and on a phone, is in `colours/palette.txt`. The brand book shows each at true size.\n' : ''}
## Never

${bullets(r.words.never)}

## What does not exist, and why

${missing.length ? missing.join('\n') : '- Nothing is missing.'}

## The Claude design system

${r.claude ? `${r.claude}\n\nUse it to make a page or a screen. It has the same colours, type, logos and pictures as this folder, ${m.pieces?.length ? `and the finished web pieces, which are only there: ${m.pieces.join(', ')}.` : 'and the finished web pieces, which are only there.'}` : 'Not made yet.'}

## To change something

${CHANGING}

## What is retired

${r.retired?.length ? bullets(r.retired) : '- Nothing yet.'}
${waiting(m, r)}`
}

export function paletteText(m, r) {
  const out = [`${r.name} colours`, '']
  for (const s of m.swatches) {
    out.push(`${s.name}${s.job ? ` (${s.job})` : ''}`, `  ${s.usage}`)
    // A colour that is the same on every ground is said once.
    const fixed = s.themes.every((t) => t.hex === s.themes[0].hex)
    for (const t of fixed ? s.themes.slice(0, 1) : s.themes) out.push(`  ${m.tokens.themes.length > 1 ? `${fixed ? 'Everywhere' : t.name}: ` : ''}${t.hex.slice(0, 7).toUpperCase()}${t.hex.length > 7 ? ` at ${Math.round((parseInt(t.hex.slice(7), 16) / 255) * 100)}%` : ''}   RGB ${t.rgb}${t.large ? `   Large words on it, 24 pixels or more: ${t.large.map((x) => `${x.name} ${x.hex.toUpperCase()}`).join(', ')}` : ''}${t.sits.length ? `   ${t.large ? 'Small words' : 'Words'} on it: ${t.sits.map((x) => `${x.name} ${x.hex.toUpperCase()}`).join(', ')}` : ''}`)
    out.push('')
  }
  for (const a of m.asides ?? []) out.push(`${a.name}, kept apart from the colours above`, `  ${a.where}.`, ...a.colours.map((c) => `  ${c.name}: ${c.hex.toUpperCase()}   RGB ${c.rgb}   ${c.usage}`), '')
  return [...out, ...usesText(m, r), ...sizesText(m, r)].join('\n')
}

export function readme(m, r) {
  const { hexOf, jobs, json } = m.tokens
  const tokens = json(), wide = new Map(m.tokens.types.groups.flatMap((g) => g.styles).map((s) => [s.name, s.fontStretch]))
  const said = (k) => bullets(r.words[k]), { called } = m.tokens, plain = (n) => n.slice(called('').length), look = (r.guests && r.look.guests) || r.look.line, waits = m.look === 'proposed' ? 0 : m.files.filter((f) => f.status === 'proposed').length, state = 'proposed'
  const use = (list) => list.map((t) => `- \`${t.name}\` ${rounded(r, t.value)}. ${t.usage}`).join('\n')
  const rest = m.swatches.filter((s) => !s.job)
  // The one rule for small sizes is left out where every figure in it is in the lines of the logos below it.
  const figures = (t) => t.match(/\d+/g) ?? [], own = m.marks.flatMap((k) => figures(k.smallest.text)), smallSaid = r.smallest && figures(r.smallest.text).every((n) => own.includes(n))
  const parts = {
    'Look status': `${STATUS[m.look]}${look ? ` ${look}` : ''}${waits ? `\n\n${waits > LONG ? `${waitingWords(r.guests)} ${waits} files are ${state}. Their names are at the end of this page.` : `${waitingList(m.files, r.guests).trimEnd()}\n\nThis list is for the whole kit.`}${m.email.length ? ` The email files are in ${r.drive ? `[the brand kit folder in Drive](${r.drive})` : 'the brand kit folder in Drive'}, not here.` : ''}` : ''}${m.files.some((f) => f.rights) ? `\n\nThe rights to these pictures are not confirmed, so only Krish may publish them, or anything that shows one: ${m.imagery.filter((p) => p.rights).map((p) => p.name.replace(/-/g, ' ')).join(', ')}.` : ''}`,
    'Who it is for': `${r.is ? `${r.is.text}\n\n` : ''}${said('who')}`,
    'Voice and words': said('voice'),
    Logo: `${markFiles(m.marks) || m.marks.map((k) => `**${k.title}${k.shape ? ', a shape and not a logo' : ''}.** ${k.shape ? `${k.shape} ` : ''}${k.variants.map((v) => `${capital(groundWords(v.ground))}, use \`${v.svg ?? v.png[0]}\`${v.status === m.look ? '' : ` (${r.guests && v.status === 'proposed' ? 'proposed, not for use yet' : v.status})`}.`).join(' ')}`).join('\n\n')}\n\n${bullets([...new Set([...(r.smallest && !smallSaid ? [r.smallest.text] : []), ...m.marks.flatMap((k) => [k.clearSpace.text, k.smallest.text])])])}${r.words.logo?.length ? `\n${said('logo')}` : ''}`,
    Colour: `${usesTable(m, r).trim().replace(/`(?:colours\/)?palette\.txt`/g, '`palette.pdf`, in the Brand book group')}${r.uses ? '\n\n' : ''}| Job | Token | ${m.tokens.themes.length > 1 ? m.tokens.themes.map((t) => t.name).join(' | ') : 'Value'} |\n|---|---|${m.tokens.themes.map(() => '---|').join('')}\n${Object.entries(jobs).map(([j, t]) => (typeof t === 'string' ? `| ${j} | \`${t}\` | ${m.tokens.themes.map(({ id }) => hexOf(t, id)).join(' | ')} |` : `| ${j} | none: ${t.none} |${m.tokens.themes.map(() => ' |').join('')}`)).join('\n')}${rest.length ? `\n\n${rest.map((s) => `- \`${s.name}\`: ${s.usage}`).join('\n')}` : ''}${r.words.colour?.length ? `\n\n${said('colour')}` : ''}${(m.asides ?? []).map((a) => `\n\n**${a.name}, kept apart.** ${a.where}. ${a.colours.map((c) => `${c.name} ${c.hex}`).join(', ')}.`).join('')}`,
    Type: `${r.type.families.map((f) => `- **${f.name}.** Set in ${f.family} (\`--font-${f.key}\`).${f.usage ? ` ${f.usage}` : ''}${f.onTheWeb ? ` ${f.onTheWeb}` : ''}`).join('\n')}\n\n${r.wholeSizes ? `${ROUNDED}\n\n` : ''}${sizesTable(m, r)}${m.tokens.phone ? '\n\n' : ''}${tokens.type.groups.flatMap((g) => g.styles).filter((s) => !m.tokens.phones.get(plain(s.name).replace(/-phone$/, '')) || !s.name.endsWith('-phone')).map((s) => `- \`${s.name}\`: ${rounded(r, `${s.fontSize} on ${s.lineHeight}`)}, weight ${s.fontWeight}${wide.get(plain(s.name)) ? `, width ${wide.get(plain(s.name))}` : ''}${s.wordSpacing ? `, words ${s.wordSpacing.replace(/^-/, '')} ${/^-/.test(s.wordSpacing) ? 'closer together' : 'further apart'}` : ''}. ${m.tokens.usages.get(plain(s.name)) ?? s.usage}`).join('\n')}`,
    'Layout and shape': [said('layout'), ...['spacing', 'radius', 'shadow'].filter((k) => tokens[k]).map((k) => use(tokens[k].tokens))].join('\n\n'),
    Pictures: said('pictures'), Motion: said('motion'), Components: said('components'),
    Never: said('never'),
  }
  return `${HEADINGS.map((h) => `## ${h}\n\n${parts[h]}`).join('\n\n')}\n${waits > LONG ? `\n### Every file that is proposed\n\n${waitingList(m.files, r.guests, true)}` : ''}`
}

const pictures = (v) => v.png?.slice(v.svg ? 0 : 1) ?? []
const markLines = (k, m, r) => k.variants.map((v) => `- \`${v.svg ?? v.png[0]}\`${pictures(v).length ? ` (${v.svg ? 'as a picture' : 'smaller'}: ${pictures(v).map((p) => `\`${p}\``).join(', ')})` : ''}: ${k.title.toLowerCase()} ${groundWords(v.ground)}.${Proposed(v, m.look) ? ` ${Proposed(v, m.look, r?.guests)}.` : ''}`).join('\n')

/** An SVG is rewritten when a design system stores it, so its copy there draws the same and is another file. */
/** The typefaces by name: “A”, “A and B” or “A, B and C”. */
const named = (m) => { const all = [...new Set(m.fonts.map((f) => f.family))]; return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0] }
const svgs = (m) => { const names = m.icons.filter((i) => /\.svg$/.test(i.name)).map((i) => `\`${i.name}\``); return names.length ? `, except ${names.join(' and ')}. Claude rewrites an SVG when it stores it, so ${names.length > 1 ? 'those draw' : 'that one draws'} the same picture and ${names.length > 1 ? 'are not the same files' : 'is not the same file'}` : '' }

/** How wide a picture may be used before it goes soft. */
export const upTo = (width) => `For a space up to ${width} pixels wide.`

/** Whose these are, in one line, on every page of finished work. */
const theirs = (r) => `\n\nRights: ${r?.rightsLine ?? `for ${r.name}’s own work only. Anybody else needs a yes from ${r.owner}.`}`

/** What the maker page is and how it is used, the same in every place that names it. */
const MAKES = (m) => `Open it in Chrome or Edge on a computer, fill in the boxes and press Save. It needs no internet and draws ${m.maker.draws ?? ''}${m.maker.pieces.map((p) => lower(p)).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
/** One licence for a whole list, or an error: a list whose pictures differ says each one's own. */
const same = (list) => { if (new Set(list).size !== 1) throw new Error('"credit" needs every picture to have the same licence'); return sentence(list[0]) }
export const GROUPS = {
  Logos: (m, r) => { const ks = m.marks.filter((k) => !k.shape); return `${markFiles(ks) || ks.map((k) => markLines(k, m, r)).join('\n')}\n\n${!drawn(m) ? 'These are pictures. No vector exists. Use the largest PNG and never trace or enlarge it.' : `Use the SVG. Use a PNG only where SVG is refused.${flat(m)}`} ${m.marks.some((k) => k.stretches) ? 'Never recolour or redraw one, and never stretch a logo. Only the barcode may be made wider or lower. Scan it again afterwards.' : 'Never recolour, stretch or redraw one.'}${m.logoNote ? `\n\n${m.logoNote}` : ''}${theirs(r)}` },
  Shapes: (m, r) => `${m.marks.filter((k) => k.shape).map((k) => `${k.shape}\n\n${markLines(k, m, r)}`).join('\n\n')}\n\nThese are shapes and not logos. Never set one floating by itself, as a badge or beside the name.`,
  Icons: (m) => `${m.icons.map((i) => `- \`${i.name}\`${i.use ? `: ${i.use}` : ''}.`).join('\n')}\n\nCopy these with the names they have. They are the exact files the site serves${svgs(m)}.${m.icons.find((i) => i.maker) ? ` ${sentence(m.icons.find((i) => i.maker).maker)} ${sentence(m.icons.find((i) => i.maker).licence)}` : ''}`,
  'Channel art': (m, r) => `${m.channel.map((c) => `- \`${c.file}\`: ${c.where}.${Proposed(c, m.look) ? ` ${Proposed(c, m.look, r?.guests)}.` : ''}`).join('\n')}${m.crops ? '\n- `how-they-crop.jpg`: what each network hides on a computer and on a phone. To look at, never to post.' : ''}${theirs(r)}`,
  // "credit" in "kinds" names who made each picture on its own line, and says a licence they all share once, over the list. A guest cannot open the rights list in Drive.
  Imagery: (m, r) => r?.kinds?.credit ? `${r.kinds.note}\n\n${same(m.imagery.map((p) => p.licence))}\n\n${m.imagery.map((p) => `- \`${p.web}\`${p.large ? `, and \`${p.large.file}\` for a larger space` : ''}: ${p.alt} ${sentence(p.where)} ${sentence(p.maker)}${p.small ? ` ${upTo(p.width)}` : ''}${p.ends ? ` Until ${p.ends}.` : ''}`).join('\n')}` : `${r?.kinds?.note ? `${r.kinds.note}\n\n` : ''}${m.imagery.map((p) => `- \`${p.web}\`${p.large ? `, and \`${p.large.file}\` for a larger space` : ''}: ${p.alt}${p.rights ? ` Rights ${p.rights}.` : ''} Licence: ${p.licence}. ${p.where}${p.small ? ` ${upTo(p.width)}` : ''}${p.ends ? ` Until ${p.ends}.` : ''}`).join('\n')}`,
  Templates: (m, r) => `${m.maker ? `- ${Proposed(m.maker, m.look) ? `${Proposed(m.maker, m.look, r.guests)}. ` : ''}\`${m.maker.file}\`: ${m.maker.title}. Download it first. ${MAKES(m)}\n` : ''}${m.templates.map((t) => `- ${Proposed(t, m.look) ? `${Proposed(t, m.look, r.guests)}. ` : ''}\`${t.file}\`: ${t.title}${/ you can change$/.test(t.title) ? '' : ', to edit'}. \`${t.preview}\` shows how it should look.${t.note ? ` ${sentence(t.note)}` : ''}`).join('\n')}\n\nThe files to edit are beside this page${r.guests ? `. Install the fonts first: ${named(m)}, which are free from Google Fonts. The files in \`fonts/web/\` here are for a website.` : `. Install the fonts first: ${named(m)}. They are in \`fonts\` in ${r.drive ? `[the ${r.name} brand kit folder in Drive](${r.drive})` : `the ${r.name} brand kit folder in Drive`}, which is private.`}\n\nThe note under each slide says how many letters are safe in each place, and what has to change with them.${theirs(r)}`,
  'Brand book': (m, r) => `- \`brand-book.pdf\`: the whole look on paper.\n- \`palette.pdf\`: every colour, its job and the text that reads on it.${drawn(m) ? `\n- \`${r.brand}-logos-print.pdf\`: ${lower(asShapes(m))}` : ''}${theirs(r)}`,
}

const CROP_WORDS = 'how-they-crop.jpg shows what each network hides.'
/** What the printer's file holds. A logo that exists only as a picture is not in it, and is named. */
const lower = (t) => t[0].toLowerCase() + t.slice(1)
/** A brand with no vector has no sheet for a printer, and no SVG to point at. */
/** A drawing that is kept with the logos and is not one, such as a character, is on no printer's sheet of logos. */
const logosOf = (m) => m.marks.filter((k) => !k.notALogo)
const drawn = (m) => logosOf(m).some((k) => k.variants.some((v) => v.svg)), USE_SVG = ' Use the SVG wherever you can, and the PNG where only a PNG works, such as PowerPoint or Canva.'
/** The logos that exist only as pictures, said beside the advice to use the SVG. */
const flat = (m) => { const all = logosOf(m).filter((k) => !k.shape && k.variants.every((v) => !v.svg)).map((k) => lower(k.title)); return all.length ? ` ${capital(all.join(' and '))} ${all.length > 1 ? 'exist' : 'exists'} only as PNG, so use the largest and never enlarge it.` : '' }
const asShapes = (m) => { const flat = logosOf(m).filter((k) => k.variants.every((v) => !v.svg)).map((k) => lower(k.title)); return flat.length ? `For a printer, every logo that exists as shapes. ${flat.join(' and ').replace(/^./, (c) => c.toUpperCase())} ${flat.length > 1 ? 'are pictures' : 'is a picture'} only, so not in it.` : 'Every logo as shapes, for a printer.' }
/** A kit with no Channel art folder has no such section. */
export const whichFile = (m, r) => (!m.channel.length && r.edition >= 2 ? `${r.name}: which file goes where\n\n${kindsOf(m, r)}${elsewhere(m, r).trimStart()}` : everyFile(m, r))
const everyFile = (m, r) => `${r.name}: which file goes where\n\n${r.edition >= 2 ? `${kindsOf(m, r)}The Channel art folder\n\n` : ''}${m.channel.map((c) => `${c.file}\n  ${c.where}. ${c.status === 'live' ? 'Live today.' : c.status === 'approved' ? 'Approved.' : c.status === 'guide' ? 'A guide to look at, never to post.' : 'Proposed, waiting for a yes.'}${c.safe ? `\n  ${c.safe}` : ''}`).join('\n\n')}\n\nThe words for each profile are in bios-and-descriptions.txt.\n${r.start ? '\nMANIFEST.sha256\n  A fingerprint of each picture, for a program that checks that nothing changed on the way. You never need to open it.\n' : ''}${m.crops ? `${CROP_WORDS}\n` : ''}${r.start ? elsewhere(m, r) : ''}`
/** Each kind of picture in the Imagery folder, once, with when to use it. A picture no line covers stops the build. */
const kindsOf = (m, r) => { if (!m.imagery.length) return ''
  const kinds = r.kinds?.list ?? [], of = (p) => kinds.filter((x) => p.name.startsWith(x.starts)).sort((a, b) => b.starts.length - a.starts.length)[0]
  for (const p of m.imagery) if (!of(p)) throw new Error(`"kinds" has no line for the picture ${p.name}, so the guide would leave it out`)
  return `The Imagery folder\n\n${kinds.map((x) => { const all = m.imagery.filter((p) => of(p) === x); if (!all.length) throw new Error(`"kinds" names ${x.starts}, and there is no such picture`); return `${all.length === 1 ? all[0].file : `${r.brand}-${x.starts}..., ${all.length} files`}\n  ${sentence(x.job)}` }).join('\n\n')}\n\nThe file that ends in its size is the large one, for a slide, a post or print. The one with web in its name is smaller, for a website or an email.${r.kinds?.note ? ` ${r.kinds.note}` : ''}\nRIGHTS.csv says who made each picture and where it may be used.\n\n\n` }
/** Two endings that hold the very same picture, said once, so nobody compares them looking for a difference. */
const twins = (m) => {
  const sum = (v) => m.files.find((f) => f.path === `logos/${v.svg ?? v.png[0]}`)?.sha256, pairs = new Map()
  for (const k of m.marks) k.variants.forEach((v, i) => k.variants.slice(i + 1).forEach((w) => { if (sum(v) && sum(v) === sum(w)) pairs.set(`${v.ground} ${w.ground}`, [...pairs.get(`${v.ground} ${w.ground}`) ?? [], k]) }))
  const having = (a, b) => m.marks.filter((k) => [a, b].every((g) => k.variants.some((v) => v.ground === g)))
  const said = [...pairs].map(([pair, ks]) => { const [a, b] = pair.split(' '); return `the -${a} and -${b} files${ks.length < having(a, b).length ? ` of ${ks.map((k) => lower(k.title)).join(' and ')}` : ''}` })
  return said.length ? ` ${capital(said[0])} are the same picture under two names${said.length > 1 ? `, and so are ${said.slice(1).join(' and ')}` : ''}.` : ''
}
/** The fonts to install, each with what it is for, and the ones a website loads. */
const fontLines = (m, r) => { const there = (re) => m.files.map((f) => f.path).filter((p) => re.test(p)).map((p) => p.slice(6)), jobs = new Map(m.fonts.filter((f) => f.desktop).map((f) => [f.desktop, f]))
  return [...there(/^fonts\/[^/]+\.(ttf|otf|woff2)$/).map((n) => { const f = jobs.get(n); return [n, f ? `${f.family}, weight ${f.weight.replace(' ', ' to ')}${f.style === 'italic' ? ', italic' : ''}.${f.use ? ` ${f.use}` : ''}` : 'To install on a computer'] }),
    ...(there(/^fonts\/web\//).length ? [['web', `For a website only: ${there(/^fonts\/web\/.+\.(woff2?|ttf|otf)$/).map((n) => n.slice(4)).join(', ')}. A computer uses the files beside this folder`]] : []),
    ...(there(/^fonts\/OFL-.+\.txt$/).length ? [[there(/^fonts\/OFL-.+\.txt$/).join(', '), 'The free licence. It has to travel with the font files']] : [])] }
/** A mark's smallest size, without its own name in front when the name has just been said. */
const unlabelled = (k) => (k.smallest.text.toLowerCase().startsWith(`${k.title.toLowerCase()}: `) ? capital(k.smallest.text.slice(k.title.length + 2)) : k.smallest.text)
/** The files outside this folder that START HERE has no room for, each with its job. */
const elsewhere = (m, r) => { const lines = (list) => list.map(([file, job]) => `${file}\n  ${sentence(job)}`).join('\n\n')
  return `\n\nThe logos folder\n\n${lines(m.marks.map((k) => [`${stem(k)}`, `${k.title}. ${k.shape ? `${k.shape} ` : ''}${unlabelled(k)}${k.note ? ` ${k.note}` : ''}`]))}\n\nThe end of each name says what the version is for: ${[...new Set(m.marks.flatMap((k) => k.variants.map((v) => v.ground)))].map((g) => `-${g} ${groundWords(g)}`).join(', ')}.${twins(m)}${m.marks.some((k) => k.variants.some((v) => v.svg)) ? USE_SVG : ''}${drawn(m) ? `\n\n${r.brand}-logos-print.pdf\n  ${asShapes(m)} Its colours are screen colours, and a printer will ask to convert them.${m.files.find((f) => f.role === 'logo.print')?.status === 'proposed' && m.look !== 'proposed' ? ' Proposed: it also holds logos that are not approved yet, so do not print from it.' : ''}` : ''}\n\n\nThe icons folder\n\n${lines(m.icons.map((i) => [i.name, i.use ?? 'The site’s own icon']))}\n\n\nThe colours folder\n\n${lines([['palette.pdf', 'Every colour, its job and the words that read on it'], ['palette.txt', 'The same colours and every type size, to copy from'], ['tokens.css', r.classPrefix ? `For a website. Each type style is a class that starts with ${r.classPrefix}, such as .${r.classPrefix}${m.tokens.types.groups[0].styles[0].name}` : 'For a website'], ['tokens.json', 'For a design tool']])}\n\n\nThe fonts folder\n\n${lines(fontLines(m, r))}\n\n\nThe ${!m.templates.length && !m.maker && m.email.length ? 'Email folder' : `Templates${m.email.length || m.templates.length === 0 ? ' and Email folders' : ' folder'}`}\n\n${lines([...(m.maker ? [[m.maker.file, `${m.maker.title}. ${MAKES(m)}`]] : []), ...m.templates.map((t) => [t.file, t.title]), ...m.email.map((e) => [e.file, e.title])])}\n${r.edition >= 3 ? `\n\nBeside this page\n\n${lines([['00 START HERE.md', 'What to read first'], ['brand-book.pdf', 'The whole look, on paper'], ['manifest.json', 'The full list of files, with the size and state of each one, for a program to read']])}\n` : ''}` }
export const bios = (r) => `${r.name}: the words for each profile\n\n${r.bios.map((b) => `${b.where}${b.limit ? ` (up to ${b.limit} characters)` : ''}\n${b.waits ? `${b.waits}\n` : ''}${b.text}`).join('\n\n')}\n`

/** What nobody may read in a finished kit: words the tool or its makers left behind, and a claim that nobody tested. Answers a reason for each. */
export function untidy(text, guests) {
  const said = [
    [/, to change its words/i, 'says "to change its words", which nobody would say aloud'],
    [/\b(opens?|works?|edits?)( \w+)? in (PowerPoint|Keynote|Google Slides|Canva|Figma)\b/i, 'says a file opens in a program. Say what it was made for, and what has not been tested'],
    [/\{\{(?!\s*[\w'"]+:)|\[object Object\]/, 'holds something this tool should have filled in'],
    // Any kit may be opened by people outside the company, and its CSS and tokens go out with every page made from them. Where a value came from is in made-from.json.
    [/\bkrishanraja\/|github\.com\//i, 'names a repository, which people outside the company can read'],
    [/\b[0-9a-f]{40}\b/, 'holds a commit, which people outside the company can read'],
    [/(?<![\w/.-])(src|scripts|api|apps|public)\/[\w./$-]+\.(tsx?|jsx?|mjs|css|json|py)\b/, 'names a file of the website’s code, which people outside the company can read'],
    ...(guests ? [
      [/\bKrish\b/, 'speaks of Krish, in a version that people outside the company read'],
      [/drive\.google\.com/i, 'links to a Drive folder that guests cannot open'],
    ] : []),
  ]
  // In a sample or a script these two are words of the language. Anywhere else they are a value that never came.
  if (/\bundefined\b|\bNaN\b/.test(text.replace(/<script[\s\S]*?<\/script>|```[\s\S]*?```|`[^`\n]*`/g, ''))) said.push([/\bundefined\b|\bNaN\b/, 'holds something this tool should have filled in'])
  return said.flatMap(([re, why]) => { const m = re.exec(text); return m ? [`${why}: "${text.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, ' ')}"`] : [] })
}
