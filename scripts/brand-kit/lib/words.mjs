// The files a person reads: START HERE, the palette and channel notes, the picture rights, and the README skeleton.
import { hex, over } from './colour.mjs'

/** Straight quotes and apostrophes, turned the way a printer sets them. Anything in backticks, a tag or a link's address is left alone. */
export function curly(text) {
  const s = String(text), skip = new Uint8Array(s.length)
  for (const m of s.matchAll(/```[\s\S]*?```|`[^`\n]*`|<[a-z/!][^>]*>|\]\([^)]*\)/gi)) skip.fill(1, m.index, m.index + m[0].length)
  return s.replace(/["']/g, (q, i) => {
    if (skip[i]) return q
    const opens = i === 0 || /[\s([{/\u2018\u201c"]/.test(s[i - 1]) || (s[i - 1] === '*' && /[\s*]|^$/.test(s[i - 2] ?? ''))
    return q === '"' ? (opens ? '\u201c' : '\u201d') : opens && !/^'\d\ds?\b/.test(s.slice(i, i + 5)) ? '\u2018' : '\u2019'
  })
}
/** The first straight quote left in words a person reads, with a little of what is round it. */
export const straight = (text) => { const m = /.{0,30}["'].{0,30}/.exec(String(text).replace(/```[\s\S]*?```|`[^`\n]*`|<(style|script)[\s\S]*?<\/\1>|<[a-z/!][^>]*>|\]\([^)]*\)/gi, ' ')); return m && m[0].trim() }

export const HEADINGS = ['Look status', 'Who it is for', 'Voice and words', 'Logo', 'Colour', 'Type', 'Layout and shape', 'Pictures', 'Motion', 'Components', 'Never']
export const FOLDERS = ['logos', 'icons', 'colours', 'fonts', 'Channel art', 'Imagery', 'Templates', 'Email', 'Music']
const GROUND = { 'on-dark': 'on a dark ground', 'on-light': 'on a light ground', black: 'in one-colour black', white: 'in one-colour white', transparent: 'with no ground' }
// More than a few marks that all come in the same versions are said once, not once each.
const alike = (marks) => { const ends = (k) => k.variants.map((v) => v.ground).join(); return marks.length > 3 && marks.every((k) => ends(k) === ends(marks[0]) && k.variants.every((v) => v.svg?.endsWith(`-${v.ground}.svg`))) && marks[0].variants }
const stem = (k) => k.variants[0].svg.slice(0, -`-${k.variants[0].ground}.svg`.length)
const markFiles = (marks) => { const vs = alike(marks); return vs && `${marks.map((k) => `- **${k.title}.** \`${stem(k)}\``).join('\n')}\n\nEach comes in ${['', 'one version', 'two versions', 'three versions', 'four versions', 'five versions'][vs.length] ?? `${vs.length} versions`}, and the end of the name says which: ${vs.map((v) => `\`-${v.ground}.svg\` ${groundWords(v.ground)}`).join(', ')}.` }
export const groundWords = (g) => GROUND[g] ?? `on ${g.replace(/^on-colour-?/, '') || 'colour'}`
const capital = (s) => s[0].toUpperCase() + s.slice(1)
const STATUS = { live: 'This look is live.', approved: 'This look is approved and not live yet.', proposed: 'This look is proposed. Krish has not approved it yet.' }
const bullets = (list) => list.map((x) => `- ${x.text ?? x}`).join('\n')
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const csv = (rows) => `${rows.map((r) => r.map((x) => curly(x ?? '')).map((c) => (/[",\n]/.test(c ?? '') ? `"${String(c).replace(/"/g, '""')}"` : c ?? '')).join(',')).join('\r\n')}\r\n`

/** Which colours go together, for the jobs that come up most. */
export const usesTable = (m, r) => { const u = r.uses; if (!u) return ''; // A see-through line is given as the plain colour it makes on its ground, which is what a design tool needs.
  const c = (n, j) => { if (!n) return 'none'; const v = m.tokens.colour(n, j.theme); return `${hex(v.a < 1 ? over(v, m.tokens.colour(j.ground, j.theme)) : v)} \`${n}\`` }
  return `\n${u.rule.text}\n\n| What you are making | Ground | Words | Mint | Lines |\n|---|---|---|---|---|\n${u.jobs.map((j) => `| ${j.job} | ${[j.ground, j.words, j.accent, j.line].map((n) => c(n, j)).join(' | ')} |`).join('\n')}\n`.replace('| Mint |', `| ${u.accent ?? 'Accent'} |`) }
/** Every size that changes on a phone, both values side by side. */
export const sizesTable = (m) => { const { phone, phones, types, lists } = m.tokens; if (!phone) return ''; const twin = (n, of) => (phones.get(n) ? of(phones.get(n)) : 'the same')
  const size = (s) => `${s.fontSize} on ${s.lineHeight}`
  return `| Name | On a computer | On a phone, up to ${phone.below} wide |\n|---|---|---|\n${[...types.groups.flatMap((g) => g.styles).filter((s) => phones.has(s.name)).map((s) => `| \`${s.name}\` | ${size(s)} | ${twin(s.name, size)} |`), ...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).filter((t) => phones.get(t.name)).map((t) => `| \`${t.name}\` | ${t.value} | ${phones.get(t.name)} |`))].join('\n')}` }
const phoneLine = (m) => (m.tokens.phone ? `\nSizes change on a phone. The computer sizes are measured on a screen ${m.sizesAt ?? '1440 by 900'}, the phone sizes on one ${m.tokens.phone.at.join(' by ')}.\n\n${sizesTable(m)}\n` : '')

export function startHere(m, r) {
  const { hexOf, jobs } = m.tokens
  const name = (j) => (typeof jobs[j] === 'string' ? `\`${jobs[j]}\` ${hexOf(jobs[j])}` : `none (${jobs[j].none})`)
  const said = (v) => (v.status === m.look ? '' : ` (${v.status})`)
  const pngs = (v) => (v.png?.length ? ` or \`${v.png[0]}\`` : '')
  const one = (k) => { const at = (g) => k.variants.find((v) => v.ground === g), line = (what, v) => v && `  - ${what}: \`${v.svg ?? v.png[0]}\`${v.svg ? pngs(v) : ''}${said(v)}.`; const inks = ['black', 'white'].map(at).filter(Boolean)
    return [`- **${k.title}.**`, line('On a dark ground', at('on-dark')), line('On a light ground', at('on-light')), ...k.variants.filter((v) => /^on-colour|^transparent/.test(v.ground)).map((v) => line(capital(groundWords(v.ground)), v)), inks.length && `  - In one ink: ${inks.map((v) => `\`${v.svg ?? v.png[0]}\``).join(' or ')}.`].filter(Boolean).join('\n') }
  // The logo is spelled out. Drawings that share its versions are named once, with the endings that finish each name.
  const small = m.marks.filter((k) => k.kind === 'symbol'), set = small.length > 1 ? small : [], main = m.marks.filter((k) => !set.includes(k))
  const marks = `The logos are in \`logos/\`. Use the SVG wherever you can, and the PNG where only a PNG works, such as PowerPoint or Canva.\n\n${main.map(one).join('\n')}${set.length ? `\n- **${r.symbols ?? 'The small drawings'}.** ${markFiles(set) ? `${set.map((k) => `\`${stem(k)}\``).join(', ')}. Add ${set[0].variants.map((v) => `\`-${v.ground}.svg\` ${groundWords(v.ground)}`).join(', ')}.` : set.map((k) => `${k.title}, \`${k.variants[0].svg ?? k.variants[0].png[0]}\``).join('. ')}` : ''}${r.smallest ? `\n\n${r.smallest.text}` : ''}\n`
  const has = (folder) => m.files.some((f) => f.path.startsWith(`${folder}/`))
  const jobsList = [
    marks,
    `- **Printing a logo.** \`logos/${r.brand}-logos-print.pdf\`. Its colours are screen colours; a printer will ask to convert them.`,
    ...m.icons.filter((i) => i.use).map((i) => `- **${i.use}.** \`icons/${i.name}\`.`),
    has('icons') && !m.icons.every((i) => i.use) && '- **A browser tab, a phone or an app store.** `icons/`, under the names the site uses.',
    '- **Canva, Figma or a printer asking for colours.** `colours/palette.txt` to copy from, `colours/palette.pdf` to look at.',
    '- **Code.** `colours/tokens.css`, or `colours/tokens.json` for a tool.',
    '- **Setting type on a computer.** Install the files in `fonts/` first, before you open a template. A website uses `fonts/web/`.',
    ...m.channel.map((c) => `- **${c.where}.** \`Channel art/${c.file}\`${c.status === m.look ? '' : ` (${c.status})`}.`),
    has('Imagery') && '- **A picture.** `Imagery/`. Read its line in `Imagery/RIGHTS.csv` before you use it.',
    ...m.templates.map((t) => `- **${t.title}.** \`Templates/${t.file}\`${t.status === m.look ? '' : ` (${t.status})`}. Install the fonts first.`),
    ...m.email.map((e) => `- **${e.title}.** \`Email/${e.file}\`. ${e.live ? 'Live today.' : 'Not live yet.'}`),
  ].filter(Boolean)
  const type = r.type.families.map((f) => `${f.name}: ${f.family}.${f.usage ? ` ${f.usage}` : ''}`).join(' ')
  const missing = [...m.missing.map(([what, why]) => `- ${what}: ${why.replace(/\.$/, '')}.`), ...m.leftOut.map((l) => `- Left out: ${l.what}. ${l.why}`)]
  const waiting = m.files.filter((f) => f.status === 'proposed' && !/^logos\//.test(f.path))
  return `# ${r.name} brand kit, made ${day(m.date)}

This folder holds everything needed to make something that looks like ${r.name}. Start with \`brand-book.pdf\` to see it.

## What ${r.name} is

${r.is.text}

## Is this look live

${STATUS[m.look]}${r.look.line ? ` ${r.look.line}` : ''}
${waiting.length && m.look !== 'proposed' ? `\n**Proposed means Krish has not approved it yet. Do not publish it until its status says live.** ${waiting.length === 1 ? 'One file is' : `These ${waiting.length} files are`} proposed:\n\n${waiting.map((f) => `- \`${f.path}\``).join('\n')}\n` : ''}
## Which file for which job

${jobsList.join('\n')}

## Colours and type in five lines
${usesTable(m, r)}${r.uses?.then ? `\n${r.uses.then}\n` : ''}
1. Ground: ${name('ground')}. Text: ${name('text')}.
2. Quiet text: ${name('quiet text')}. Lines: ${name('line')}.
3. Main action: ${name('main action')}, with ${name('text on the main action')} on it.
4. Warning: ${name('warning')}.
5. ${type}
${phoneLine(m)}
## Never

${bullets(r.words.never)}

## What does not exist, and why

${missing.length ? missing.join('\n') : '- Nothing is missing.'}

## The Claude design system

${r.claude ? r.claude : 'Not made yet.'}

## Where this comes from

Every value here is read from ${m.repos.map((x) => `github.com/${x.name}`).join(' and ')} by \`scripts/brand-kit\` in github.com/krishanraja/ai-harness. To change something, change it there and build the kit again. Do not edit this folder by hand. \`manifest.json\` holds the exact version of every source, and says which rules were written for this kit.

## What is retired

${r.retired?.length ? bullets(r.retired) : '- Nothing yet.'}
`
}

export function paletteText(m, r) {
  const out = [`${r.name} colours`, '']
  for (const s of m.swatches) {
    out.push(`${s.name}${s.job ? ` (${s.job})` : ''}`, `  ${s.usage}`)
    // A colour that is the same on every ground is said once.
    const fixed = s.themes.every((t) => t.hex === s.themes[0].hex)
    for (const t of fixed ? s.themes.slice(0, 1) : s.themes) out.push(`  ${m.tokens.themes.length > 1 ? `${fixed ? 'Everywhere' : t.name}: ` : ''}${t.hex.slice(0, 7).toUpperCase()}${t.hex.length > 7 ? ` at ${Math.round((parseInt(t.hex.slice(7), 16) / 255) * 100)}%` : ''}   RGB ${t.rgb}${t.sits.length ? `   Words on it: ${t.sits.map((x) => `${x.name} ${x.hex.toUpperCase()}`).join(', ')}` : ''}`)
    out.push('')
  }
  for (const a of m.asides ?? []) out.push(`${a.name}, kept apart from the colours above`, `  ${a.where}.`, ...a.colours.map((c) => `  ${c.name}: ${c.hex.toUpperCase()}   RGB ${c.rgb}   ${c.usage}`), '')
  return out.join('\n')
}

export function readme(m, r) {
  const { hexOf, jobs, json } = m.tokens
  const tokens = json()
  const said = (k) => bullets(r.words[k])
  const use = (list) => list.map((t) => `- \`${t.name}\` ${t.value}. ${t.usage}`).join('\n')
  const rest = m.swatches.filter((s) => !s.job)
  const parts = {
    'Look status': `${STATUS[m.look]}${r.look.line ? ` ${r.look.line}` : ''}`,
    'Who it is for': said('who'),
    'Voice and words': said('voice'),
    Logo: `${markFiles(m.marks) || m.marks.map((k) => `**${k.title}.** ${k.variants.map((v) => `${capital(groundWords(v.ground))}, use \`${v.svg ?? v.png[0]}\`.`).join(' ')}`).join('\n\n')}\n\n${bullets([...new Set([...(r.smallest ? [r.smallest.text] : []), ...m.marks.flatMap((k) => [k.clearSpace.text, k.smallest.text])])])}${r.words.logo?.length ? `\n${said('logo')}` : ''}`,
    Colour: `${usesTable(m, r).trim()}${r.uses ? '\n\n' : ''}| Job | Token | ${m.tokens.themes.map((t) => t.name).join(' | ')} |\n|---|---|${m.tokens.themes.map(() => '---|').join('')}\n${Object.entries(jobs).map(([j, t]) => (typeof t === 'string' ? `| ${j} | \`${t}\` | ${m.tokens.themes.map(({ id }) => hexOf(t, id)).join(' | ')} |` : `| ${j} | none: ${t.none} |${m.tokens.themes.map(() => ' |').join('')}`)).join('\n')}${rest.length ? `\n\n${rest.map((s) => `- \`${s.name}\`: ${s.usage}`).join('\n')}` : ''}${r.words.colour?.length ? `\n\n${said('colour')}` : ''}${(m.asides ?? []).map((a) => `\n\n**${a.name}, kept apart.** ${a.where}. ${a.colours.map((c) => `${c.name} ${c.hex}`).join(', ')}.`).join('')}`,
    Type: `${r.type.families.map((f) => `- **${f.name}.** Set in ${f.family} (\`--font-${f.key}\`).${f.usage ? ` ${f.usage}` : ''}`).join('\n')}\n\n${sizesTable(m)}${m.tokens.phone ? '\n\n' : ''}${tokens.type.groups.flatMap((g) => g.styles).filter((s) => !m.tokens.phones.get(s.name.replace(/-phone$/, '')) || !s.name.endsWith('-phone')).map((s) => `- \`${s.name}\`: ${s.fontSize} on ${s.lineHeight}, weight ${s.fontWeight}. ${s.usage}`).join('\n')}`,
    'Layout and shape': [said('layout'), ...['spacing', 'radius', 'shadow'].filter((k) => tokens[k]).map((k) => use(tokens[k].tokens))].join('\n\n'),
    Pictures: said('pictures'), Motion: said('motion'), Components: said('components'),
    Never: said('never'),
  }
  return `${HEADINGS.map((h) => `## ${h}\n\n${parts[h]}`).join('\n\n')}\n`
}

export const GROUPS = {
  Logos: (m) => (markFiles(m.marks) || m.marks.map((k) => `- **${k.title}.** ${k.variants.map((v) => `\`${v.svg ?? v.png[0]}\` ${groundWords(v.ground)}`).join('; ')}.`).join('\n')) + '\n\nUse the SVG. Use a PNG only where SVG is refused. Never recolour, stretch or redraw one.',
  Icons: (m) => `${m.icons.filter((i) => i.use).map((i) => `- \`${i.name}\`: ${i.use}.`).join('\n')}${m.icons.some((i) => i.use) ? '\n\n' : ''}Copy these with the names they have. They are the exact files the site serves.`,
  'Channel art': (m) => m.channel.map((c) => `- \`${c.file}\`: ${c.where}.${c.status === m.look ? '' : ` ${c.status[0].toUpperCase()}${c.status.slice(1)}.`}`).join('\n'),
  Imagery: (m) => m.imagery.map((p) => `- \`${p.web}\`: ${p.alt} Licence: ${p.licence}. ${p.where}${p.ends ? ` Until ${p.ends}.` : ''}`).join('\n'),
  Templates: (m) => m.templates.map((t) => `- \`${t.file}\`: ${t.title}, to edit. \`${t.preview}\` shows how it should look.`).join('\n'),
  'Brand book': (m, r) => `- \`brand-book.pdf\`: the whole look on paper.\n- \`palette.pdf\`: every colour, its job and the text that reads on it.\n- \`${r.brand}-logos-print.pdf\`: every logo as shapes, for a printer.`,
}

const CROP_WORDS = 'how-they-crop.jpg shows what each network hides.'
export const whichFile = (m, r) => `${r.name}: which file goes where\n\n${m.channel.map((c) => `${c.file}\n  ${c.where}. ${c.status === 'live' ? 'Live today.' : c.status === 'approved' ? 'Approved, not live yet.' : 'Proposed, waiting for a yes.'}`).join('\n\n')}\n\nThe words for each profile are in bios-and-descriptions.txt.\n${m.crops ? `${CROP_WORDS}\n` : ''}`
export const bios = (r) => `${r.name}: the words for each profile\n\n${r.bios.map((b) => `${b.where}${b.limit ? ` (up to ${b.limit} characters)` : ''}\n${b.text}`).join('\n\n')}\n`
