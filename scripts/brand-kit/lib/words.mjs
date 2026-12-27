// The files a person reads: START HERE, the palette and channel notes, the picture rights, and the README skeleton.
export const HEADINGS = ['Look status', 'Who it is for', 'Voice and words', 'Logo', 'Colour', 'Type', 'Layout and shape', 'Pictures', 'Motion', 'Components', 'Never']
export const FOLDERS = ['logos', 'icons', 'colours', 'fonts', 'Channel art', 'Imagery', 'Templates', 'Email', 'Music']
const GROUND = { 'on-dark': 'on a dark ground', 'on-light': 'on a light ground', black: 'in one-colour black', white: 'in one-colour white', transparent: 'with no ground' }
// More than a few marks that all come in the same versions are said once, not once each.
const alike = (marks) => { const ends = (k) => k.variants.map((v) => v.ground).join(); return marks.length > 3 && marks.every((k) => ends(k) === ends(marks[0]) && k.variants.every((v) => v.svg?.endsWith(`-${v.ground}.svg`))) && marks[0].variants }
const stem = (k) => k.variants[0].svg.slice(0, -`-${k.variants[0].ground}.svg`.length)
const markFiles = (marks) => { const vs = alike(marks); return vs && `${marks.map((k) => `- **${k.title}.** \`${stem(k)}\``).join('\n')}\n\nEach comes in ${['', 'one version', 'two versions', 'three versions', 'four versions', 'five versions'][vs.length] ?? `${vs.length} versions`}, and the end of the name says which: ${vs.map((v) => `\`-${v.ground}.svg\` ${groundWords(v.ground)}`).join(', ')}.` }
export const groundWords = (g) => GROUND[g] ?? `on ${g.replace(/^on-colour-?/, '') || 'colour'}`
const ORDER = ['on-light', 'on-dark', 'on-colour', 'transparent', 'black', 'white']
const rank = (g) => ORDER.findIndex((o) => g.startsWith(o))
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
const capital = (s) => s[0].toUpperCase() + s.slice(1)
const STATUS = { live: 'This look is live.', approved: 'This look is approved and not live yet.', proposed: 'This look is proposed. Krish has not approved it yet.' }
const bullets = (list) => list.map((x) => `- ${x.text ?? x}`).join('\n')
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const csv = (rows) => `${rows.map((r) => r.map((c) => (/[",\n]/.test(c ?? '') ? `"${String(c).replace(/"/g, '""')}"` : c ?? '')).join(',')).join('\r\n')}\r\n`

export function startHere(m, r) {
  const { hexOf, jobs } = m.tokens
  const name = (j) => (typeof jobs[j] === 'string' ? `\`${jobs[j]}\` ${hexOf(jobs[j])}` : `none (${jobs[j].none})`)
  const grounds = [...new Set(m.marks.flatMap((k) => k.variants.map((v) => v.ground)))].sort((a, b) => rank(a) - rank(b))
  const marks = `| Logos, in \`logos/\` | ${m.marks.map((k) => k.title).join(' | ')} |\n|---|${m.marks.map(() => '---|').join('')}\n${grounds.map((g) => `| ${capital(groundWords(g))} | ${m.marks.map((k) => { const v = k.variants.find((x) => x.ground === g); return v ? `\`${v.svg ?? v.png[0]}\`${v.status === m.look ? '' : ` (${v.status})`}` : 'none' }).join(' | ')} |`).join('\n')}\n`
  const has = (folder) => m.files.some((f) => f.path.startsWith(`${folder}/`))
  const jobsList = [
    marks,
    `- **Printing a logo.** \`logos/${r.brand}-logos-print.pdf\`. Its colours are screen colours; a printer will ask to convert them.`,
    has('icons') && '- **A browser tab, a phone or an app store.** `icons/`, under the names the site uses.',
    '- **Canva, Figma or a printer asking for colours.** `colours/palette.txt` to copy from, `colours/palette.pdf` to look at.',
    '- **Code.** `colours/tokens.css`, or `colours/tokens.json` for a tool.',
    '- **Setting type on a computer.** Install the files in `fonts/`. A website uses `fonts/web/`.',
    ...m.channel.map((c) => `- **${c.where}.** \`Channel art/${c.file}\`${c.status === m.look ? '' : ` (${c.status})`}.`),
    has('Imagery') && '- **A picture.** `Imagery/`. Read its line in `Imagery/RIGHTS.csv` before you use it.',
    ...m.templates.map((t) => `- **${t.title}.** \`Templates/${t.file}\`${t.status === m.look ? '' : ` (${t.status})`}. Install the fonts first.`),
    ...m.email.map((e) => `- **${e.title}.** \`Email/${e.file}\`. ${e.live ? 'Live today.' : 'Not live yet.'}`),
  ].filter(Boolean)
  const type = r.type.families.map((f) => `${f.name}: ${f.family}`).join('. ')
  const missing = [...m.missing.map(([what, why]) => `- ${what}: ${why.replace(/\.$/, '')}.`), ...m.leftOut.map((l) => `- Left out: ${l.what}. ${l.why}`)]
  const kitRules = new Set(m.rules.filter((x) => x.setBy).map((x) => x.text)).size
  return `# ${r.name} brand kit, made ${day(m.date)}

This folder holds everything needed to make something that looks like ${r.name}. Start with \`brand-book.pdf\` to see it.

## What ${r.name} is

${r.is.text}

## Is this look live

${STATUS[m.look]}${r.look.line ? ` ${r.look.line}` : ''}

## Which file for which job

${jobsList.join('\n')}

## Colours and type in five lines

1. Ground: ${name('ground')}. Text: ${name('text')}.
2. Quiet text: ${name('quiet text')}. Lines: ${name('line')}.
3. Main action: ${name('main action')}, with ${name('text on the main action')} on it.
4. Warning: ${name('warning')}.
5. ${type}.

## Never

${bullets(r.words.never)}
${kitRules ? `\n${kitRules === 1 ? 'One rule in this kit was' : `${COUNT[kitRules] ?? kitRules} rules in this kit were`} written for it and ${kitRules === 1 ? 'is' : 'are'} not in the brand's own documents yet. \`manifest.json\` says which.\n` : ''}
## What does not exist, and why

${missing.length ? missing.join('\n') : '- Nothing is missing.'}

## The Claude design system

${r.claude ? r.claude : 'Not made yet.'}

## Where this comes from

${m.repos.map((x) => `- github.com/${x.name} at commit \`${x.commit.slice(0, 12)}\``).join('\n')}

Every value here is read from those files by \`scripts/brand-kit\` in krishanraja/ai-harness. To change something, change it there and build the kit again. Do not edit this folder by hand.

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
    for (const t of fixed ? s.themes.slice(0, 1) : s.themes) out.push(`  ${m.tokens.themes.length > 1 ? `${fixed ? 'Everywhere' : t.name}: ` : ''}${t.hex.toUpperCase()}   RGB ${t.rgb}   Text that reads on it: ${t.sits.length ? t.sits.map((x) => `${x.name} ${x.hex.toUpperCase()}`).join(', ') : 'none of the brand\'s text colours'}`)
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
    Logo: `${markFiles(m.marks) || m.marks.map((k) => `**${k.title}.** ${k.variants.map((v) => `${capital(groundWords(v.ground))}, use \`${v.svg ?? v.png[0]}\`.`).join(' ')}`).join('\n\n')}\n\n${bullets([...new Set(m.marks.flatMap((k) => [k.clearSpace.text, k.smallest.text]))])}${r.words.logo?.length ? `\n${said('logo')}` : ''}`,
    Colour: `| Job | Token | ${m.tokens.themes.map((t) => t.name).join(' | ')} |\n|---|---|${m.tokens.themes.map(() => '---|').join('')}\n${Object.entries(jobs).map(([j, t]) => (typeof t === 'string' ? `| ${j} | \`${t}\` | ${m.tokens.themes.map(({ id }) => hexOf(t, id)).join(' | ')} |` : `| ${j} | none: ${t.none} |${m.tokens.themes.map(() => ' |').join('')}`)).join('\n')}${rest.length ? `\n\n${rest.map((s) => `- \`${s.name}\`: ${s.usage}`).join('\n')}` : ''}${r.words.colour?.length ? `\n\n${said('colour')}` : ''}${(m.asides ?? []).map((a) => `\n\n**${a.name}, kept apart.** ${a.where}. ${a.colours.map((c) => `${c.name} ${c.hex}`).join(', ')}.`).join('')}`,
    Type: `${r.type.families.map((f) => `- **${f.name}.** Set in ${f.family} (\`--font-${f.key}\`).${f.usage ? ` ${f.usage}` : ''}`).join('\n')}\n\n${tokens.type.groups.flatMap((g) => g.styles).map((s) => `- \`${s.name}\`: ${s.fontSize} on ${s.lineHeight}, weight ${s.fontWeight}. ${s.usage}`).join('\n')}`,
    'Layout and shape': [said('layout'), ...['spacing', 'radius', 'shadow'].filter((k) => tokens[k]).map((k) => use(tokens[k].tokens))].join('\n\n'),
    Pictures: said('pictures'), Motion: said('motion'), Components: said('components'),
    Never: said('never'),
  }
  return `${HEADINGS.map((h) => `## ${h}\n\n${parts[h]}`).join('\n\n')}\n`
}

export const GROUPS = {
  Logos: (m) => (markFiles(m.marks) || m.marks.map((k) => `- **${k.title}.** ${k.variants.map((v) => `\`${v.svg ?? v.png[0]}\` ${groundWords(v.ground)}`).join('; ')}.`).join('\n')) + '\n\nUse the SVG. Use a PNG only where SVG is refused. Never recolour, stretch or redraw one.',
  Icons: () => 'Copy these with the names they have. They are the exact files the site serves.',
  'Channel art': (m) => m.channel.map((c) => `- \`${c.file}\`: ${c.where}.${c.status === m.look ? '' : ` ${c.status[0].toUpperCase()}${c.status.slice(1)}.`}`).join('\n'),
  Imagery: (m) => m.imagery.map((p) => `- \`${p.web}\`: ${p.alt} Licence: ${p.licence}. ${p.where}${p.ends ? ` Until ${p.ends}.` : ''}`).join('\n'),
  Templates: (m) => m.templates.map((t) => `- \`${t.file}\`: ${t.title}, to edit. \`${t.preview}\` shows how it should look.`).join('\n'),
  'Brand book': (m, r) => `- \`brand-book.pdf\`: the whole look on paper.\n- \`palette.pdf\`: every colour, its job and the text that reads on it.\n- \`${r.brand}-logos-print.pdf\`: every logo as shapes, for a printer.`,
}

const CROP_WORDS = 'how-they-crop.jpg shows what each network hides.'
export const whichFile = (m, r) => `${r.name}: which file goes where\n\n${m.channel.map((c) => `${c.file}\n  ${c.where}. ${c.status === 'live' ? 'Live today.' : c.status === 'approved' ? 'Approved, not live yet.' : 'Proposed, waiting for a yes.'}`).join('\n\n')}\n\nThe words for each profile are in bios-and-descriptions.txt.\n${m.crops ? `${CROP_WORDS}\n` : ''}`
export const bios = (r) => `${r.name}: the words for each profile\n\n${r.bios.map((b) => `${b.where}${b.limit ? ` (up to ${b.limit} characters)` : ''}\n${b.text}`).join('\n\n')}\n`
