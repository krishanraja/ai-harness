// The brand's colours, type and sizes, read from its own source files and written as the design system type reads them.
import { bytes as toBytes, contrast, hex, over, parseColour } from './colour.mjs'
import { lengthOf, resolveVars } from './css.mjs'
import { usesIn } from '../../fonts/font-rule.mjs'
import { curly } from './words.mjs'

export const JOBS = ['ground', 'text', 'quiet text', 'line', 'main action', 'text on the main action', 'warning']
const NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const cssName = (n) => `--${n.replace(/\./g, '\\.')}`
const zero = (v) => String(v).replace(/^(-?)\./, '$10.')
/** A size that grows with the window, kept as the site writes it: the rule itself, and the least and most it can come to. */
function growing(raw, view) {
  const v = raw.trim(), m = /^clamp\((.+)\)$/.exec(v)
  if (!/\d(vw|s?d?l?vh|cqi)\b/.test(v) || /env\(/.test(v)) return null
  let depth = 0, cut = []
  if (m) for (let i = 0; i < m[1].length; i++) { const c = m[1][i]; if (c === '(') depth++; if (c === ')') depth--; if (c === ',' && !depth) cut.push(i) }
  return { css: v, ...(cut.length === 2 ? { least: lengthOf(m[1].slice(0, cut[0]), view), most: lengthOf(m[1].slice(cut[1] + 1), view) } : {}) }
}

/** A colour as the design system type accepts it: as the source spells it where it can, else its hex. */
function written(raw, parsed) {
  const v = raw.trim().toLowerCase()
  if (/^(rgba?|hsla?|oklch|oklab)\(/.test(v)) return v
  if (/^[\d.]+ [\d.]+ [\d.]+$/.test(v)) return `rgb(${v})`
  if (/^[\d.]+(deg)? [\d.]+% [\d.]+%$/.test(v)) return `hsl(${v})`
  return /^#/.test(v) ? v : hex(parsed)
}

export async function readTokens(recipe, sources, fonts, attempt) {
  const { themes, tokens: wanted } = recipe.colour
  const first = themes[0].id
  const values = new Map() // name -> { theme: { raw, colour } }
  const listed = []
  const taken = new Set()
  const claim = (name) => {
    if (!NAME.test(name)) throw new Error('is not a name the design system type accepts')
    if (taken.has(name)) throw new Error('is named twice')
    taken.add(name)
  }

  for (const t of wanted) await attempt(`colour ${t.name}`, async () => {
    claim(t.name)
    if (!t.usage) throw new Error('has no usage line')
    const per = {}
    for (const theme of themes) {
      const ref = t.value ? (t.value[theme.id] ?? (t.value[first] ? null : t.value)) : theme.from && { ...theme.from, var: t.var ?? `--${t.name}` }
      if (!ref) continue
      const raw = await sources.value(ref)
      const colour = parseColour(raw)
      if (!colour) throw new Error(`is "${raw}" in ${theme.name}, which a design system cannot hold as a colour`)
      per[theme.id] = { raw: written(raw, colour), colour }
    }
    values.set(t.name, per)
    listed.push(t)
  })

  const colour = (name, theme = first) => {
    const v = values.get(name)
    if (!v) throw new Error(`names the colour "${name}", which this brand does not have`)
    return (v[theme] ?? v[first] ?? Object.values(v)[0]).colour
  }

  for (const t of listed.filter((x) => x.alias)) await attempt(`colour ${t.name}`, () => {
    const chain = [t.name]
    for (let at = t; at?.alias;) {
      if (!values.has(at.alias)) throw new Error(`points at "${at.alias}", which this brand does not have`)
      if (chain.includes(at.alias)) throw new Error(`points back at itself (${[...chain, at.alias].join(' > ')})`)
      chain.push(at.alias)
      at = listed.find((x) => x.name === at.alias)
    }
    for (const { id, name } of themes) if (hex(colour(t.name, id)) !== hex(colour(t.alias, id))) throw new Error(`is meant to be the same as ${t.alias} and is not in ${name}: ${hex(colour(t.name, id))} against ${hex(colour(t.alias, id))}`)
  })

  // The seven jobs, and every pair of text and ground the recipe states, in every theme.
  const jobs = {}
  for (const job of JOBS) await attempt(`the job "${job}"`, () => {
    const is = recipe.jobs?.[job]
    if (is?.none) return void (jobs[job] = is)
    if (!is) throw new Error('names no colour (or say {"none": "why"})')
    colour(is)
    jobs[job] = is
  })
  const pairs = [['text', 'ground'], ['quiet text', 'ground'], ['text on the main action', 'main action'], ['warning', 'ground']]
    .map(([a, b]) => [jobs[a], jobs[b]]).filter(([a, b]) => typeof a === 'string' && typeof b === 'string')
  for (const t of listed) for (const g of t.on ?? []) pairs.push([t.name, g])
  // A ring, a line or a sign has to be seen, not read: 3:1.
  for (const t of listed) for (const g of t.shows ?? []) pairs.push([t.name, g, 3])
  const measured = []
  for (const [text, ground, need = 4.5] of pairs) await attempt(`${text} on ${ground}`, () => {
    for (const { id, name } of themes) {
      const under = colour(ground, id)
      const ratio = contrast(colour(text, id), under.a < 1 && typeof jobs.ground === 'string' ? over(under, colour(jobs.ground, id)) : under)
      if (ratio < need) throw new Error(`${need === 3 ? 'it' : 'text'} is ${ratio.toFixed(2)}:1 in ${name}; it needs ${need}:1`)
      measured.push({ text, ground, theme: name, ratio: Math.floor(ratio * 10) / 10 })
    }
  })

  // What changes on a phone gets a twin called <name>-phone: a design system holds one plain length to a token, so two sizes are two tokens.
  const phone = recipe.phone ?? null, phones = new Map(), claimPhone = (name, value) => { phones.set(name, value || null) }
  if (phone && (!Array.isArray(phone.at) || !/^\d+px$/.test(phone.below ?? ''))) await attempt('"phone"', () => { throw new Error('needs "at": [390, 844] and "below": "700px"') })
  const types = { families: {}, groups: [] }
  // What a design system's own format has no field for: the size as the site writes it, and the usage line before those facts are added to it.
  const grows = new Map(), usages = new Map()
  for (const f of recipe.type.families) await attempt(`type family ${f.key}`, async () => {
    const stack = (await sources.value(f.stack)).replace(/'/g, '"')
    if (stack.length > 200 || /[;{}<>\\()]/.test(stack)) throw new Error(`"${stack}" is not a font list the design system type accepts`)
    const banned = usesIn('stack.css', `x{font-family:${stack}}`)
    if (banned.length) throw new Error(`lists ${banned[0].font}, which Krish has ruled out`)
    const lead = stack.split(',')[0].replace(/"/g, '').trim()
    if (!fonts.some((x) => x.web && (x.family === lead || x.family === f.family))) throw new Error(`starts with "${lead}", and the recipe brings no web font file for it`)
    // A site may load its font under a name of its own. The file in the kit goes by its real name, so that leads.
    types.families[f.key] = fonts.some((x) => x.web && x.family === lead) ? stack : `"${f.family}", ${stack}`
    // A design system has no field for the width of the letters, so a family set wide names two files: the one that is wide by itself, and "wide", the one with a width axis that the site uses.
    if (f.wide && !fonts.some((x) => x.web?.axes.wdth && x.family === f.wide)) throw new Error(`"wide" names ${f.wide}, and the recipe brings no web file of it with a width axis`)
    const styles = []
    for (const s of f.styles ?? []) await attempt(`type style ${s.name}`, async () => {
      if (!NAME.test(s.name) || types.groups.some((g) => g.styles.some((x) => x.name === s.name))) throw new Error('is not a usable name, or is named twice')
      const at = s.fontSize?.at ?? s.from?.at
      // The same style read once for a computer and once for a phone. "phone" names only what the site sets apart there.
      const measure = async (own, view) => {
        const read = async (key, prop, need) => {
          const ref = own[key] ?? s[key] ?? (s.from && { ...s.from, prop })
          try { return ref ? await sources.value(['font-size', 'font-weight', 'line-height'].includes(prop) || view ? { ...ref, at: undefined } : ref) : null } catch (e) { if (need || own[key] || s[key] || !/sets no/.test(e.message)) throw e; return null }
        }
        const raw = resolveVars(await read('fontSize', 'font-size', true), []), size = zero(lengthOf(raw, view ?? at))
        const more = growing(raw, view ?? at), gap = await read('wordSpacing', 'word-spacing')
        if (more) grows.set(view ? `${s.name}-phone` : s.name, { ...more, at: view ?? at })
        const height = zero(await read('lineHeight', 'line-height', true))
        const weight = String(await read('fontWeight', 'font-weight', true)).replace('normal', '400').replace('bold', '700')
        const spacing = await read('letterSpacing', 'letter-spacing')
        if (!/^\d+( \d+)?$/.test(weight)) throw new Error(`has the weight "${weight}"`)
        if (!/(px|rem|em|%)$/.test(height) && !(Number(height) > 0 && Number(height) < 10)) throw new Error(`has the line height "${height}"`)
        const wide = f.wide ? String(await read('fontStretch', 'font-stretch', true)) : null
        if (wide && !/^\d+(\.\d+)?%$/.test(wide)) throw new Error(`has the width "${wide}", and it has to be a percentage`)
        return { fontSize: size, lineHeight: /[a-z%]$/.test(height) ? height : Number(height), fontWeight: /^\d+$/.test(weight) ? Number(weight) : weight, ...(spacing && spacing !== 'normal' ? { letterSpacing: zero(spacing) } : {}), ...(gap && gap !== 'normal' && parseFloat(gap) ? { wordSpacing: zero(gap) } : {}), ...(wide ? { fontStretch: wide } : {}) }
      }
      if (!s.usage || !s.sample) throw new Error('needs a usage line and a sample in the brand\'s own words')
      await sources.proves(s.sample)
      const wide = await measure({}, null), sample = curly(s.sample.text)
      const facts = (name, is) => { const g = grows.get(name); return `${g ? ` This is its size in a window ${g.at.join(' by ')}. It is ${g.css}${g.least ? `, so never under ${g.least} or over ${g.most}` : ''}.` : ''}${is.wordSpacing ? ` The space between words is ${is.wordSpacing} wider than the font sets it.` : ''}${is.fontStretch ? ` Its letters are ${is.fontStretch} wide.` : ''}` }
      usages.set(s.name, curly(s.usage))
      styles.push({ name: s.name, ...wide, sample, usage: curly(s.usage + facts(s.name, wide)) })
      if (!phone) return
      const small = await measure(s.phone ?? {}, phone.at)
      claimPhone(s.name, JSON.stringify(small) !== JSON.stringify(wide) && small)
      if (phones.get(s.name)) styles.push({ name: `${s.name}-phone`, ...small, sample, usage: curly(`${s.name} on a phone, up to ${phone.below} wide.${facts(`${s.name}-phone`, small)}`) })
      else grows.delete(`${s.name}-phone`)
    })
    if (styles.length) types.groups.push({ name: f.name, family: f.key, styles })
  })

  const lists = {}
  for (const kind of ['spacing', 'radius', 'shadow']) for (const t of recipe[kind] ?? []) await attempt(`${kind} ${t.name}`, async () => {
    claim(t.name)
    if (types.groups.some((g) => g.styles.some((s) => s.name === t.name))) throw new Error('has the same name as a type style, so nobody could tell which size is meant')
    if (!t.usage) throw new Error('has no usage line')
    const raw = zero(await sources.value(t.value ?? { ...recipe[`${kind}From`] ?? themes[0].from, var: t.var ?? `--${t.name}` }))
    if (kind !== 'shadow' && !/^-?[\d.]+(px|rem|em|%)?$/.test(raw)) throw new Error(`is "${raw}", which is not a length`)
    if (kind === 'shadow' && /var\(|url\(/.test(raw)) throw new Error(`is "${raw}", which a design system cannot hold`)
    ;(lists[kind] ??= { tokens: [] }).tokens.push({ name: t.name, value: raw, usage: curly(t.usage) })
    if (!phone || kind === 'shadow') return
    if (!t.phone) return void claimPhone(t.name, null)
    const small = zero(lengthOf(await sources.value({ ...(t.phone === true ? t.value : t.phone), at: undefined }), phone.at))
    claimPhone(t.name, small !== raw && small)
    if (phones.get(t.name)) { claim(`${t.name}-phone`); lists[kind].tokens.push({ name: `${t.name}-phone`, value: small, usage: curly(`${t.name} on a phone, up to ${phone.below} wide.`) }) }
  })

  const shown = (t) => {
    if (t.alias) return `{${t.alias}}`
    const per = values.get(t.name), all = themes.filter(({ id }) => per[id]).map(({ id }) => [id, per[id].raw])
    return themes.length === 1 || (all.length === themes.length && all.every(([, v]) => v === all[0][1])) ? all[0][1] : Object.fromEntries(all)
  }
  const web = fonts.filter((f) => f.web)
  const json = () => ({
    name: recipe.name,
    meta: { source: sources.repos[''].name, commit: sources.repos[''].commit, ...(Object.keys(sources.repos).length > 1 ? { also: Object.entries(sources.repos).filter(([k]) => k).map(([, r]) => r) } : {}), paths: [...sources.used.values()].filter(({ path }) => /\.(css|tsx?|jsx?|mjs|py|json)$/.test(path)).map(({ key, path }) => (key ? `${sources.repos[key].name}:${path}` : path)).sort() },
    color: { themes: themes.map(({ id, name }) => ({ id, name })), tokens: listed.map((t) => ({ name: t.name, value: shown(t), usage: curly(t.usage) })) },
    type: { fonts: web.map((f) => ({ family: f.family, file: `fonts/web/${f.web.name}`, weight: f.weight, style: f.style })), ...types, groups: types.groups.map((g) => ({ ...g, styles: g.styles.map(({ fontStretch, ...s }) => s) })) },
    ...lists,
  })

  /** tokens.css, laid out as the design system type compiles it. fontBase is where the web fonts sit beside this copy. "still" gives each growing size as measured, for a page that is not a window. "prefix" goes in front of every type class, for a copy that is added to a website with classes of its own; the design system's own copy keeps the plain names it compiles. */
  const css = (title, fontBase, still, prefix = '') => {
    const cls = (n) => `.${prefix}${n.replace(/\./g, '\\.')}`
    const sizeOf = (name, s) => (!still && grows.get(name)?.css) || s.fontSize
    const value = (v) => (/^\{.+\}$/.test(v) ? `var(${cssName(v.slice(1, -1))})` : v)
    const tokens = listed.map((t) => ({ name: t.name, value: shown(t) }))
    const block = (sel, lines) => `${sel} {\n${lines.map((l) => `  ${l}`).join('\n')}\n}`
    // The type compiles this exact first line, dash included.
    const out = [`/* ${title}: generated from tokens.json */`, ...(prefix ? [`/* Each type style is a class that starts with ${prefix}, such as .${prefix}${types.groups[0].styles[0].name}, so it cannot restyle a page that is already there. The colours, spaces and fonts are variables on :root. If your page has a variable of the same name, the file loaded last wins. */`] : [])]
    const shadow = (lists.shadow?.tokens ?? []).map((t) => `${cssName(t.name)}: ${t.value};`)
    out.push(block(`:root, [data-theme="${first}"]`, [...tokens.map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[first] ?? Object.values(t.value)[0])};`), ...shadow]))
    for (const { id } of themes.slice(1)) {
      const own = tokens.filter((t) => (typeof t.value === 'string' ? /^\{/.test(t.value) : t.value[id])).map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[id])};`)
      if (own.length) out.push(block(`[data-theme="${id}"]`, own))
    }
    out.push(block(':root', [...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).map((t) => `${cssName(t.name)}: ${t.value};`)), ...Object.entries(types.families).map(([k, v]) => `--font-${k}: ${v};`)]))
    for (const g of types.groups) for (const s of g.styles) out.push(block(cls(s.name), [`font-family: ${s.fontStretch ? `"${recipe.type.families.find((f) => f.key === g.family).wide}", ` : ''}var(--font-${g.family});`, ...(s.fontStretch ? [`font-stretch: ${s.fontStretch};`] : []), `font-size: ${sizeOf(s.name, s)};`, `line-height: ${s.lineHeight};`, `font-weight: ${s.fontWeight};`, ...(s.letterSpacing ? [`letter-spacing: ${s.letterSpacing};`] : []), ...(s.wordSpacing ? [`word-spacing: ${s.wordSpacing};`] : [])]))
    if (phone) {
      const own = [...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).filter((t) => phones.get(t.name)).map((t) => `${cssName(t.name)}: var(${cssName(`${t.name}-phone`)});`))]
      const inner = [...(own.length ? [block(':root', own)] : []), ...types.groups.flatMap((g) => g.styles.filter((s) => phones.get(s.name)).map((s) => { const p = phones.get(s.name); return block(cls(s.name), [`font-size: ${sizeOf(`${s.name}-phone`, p)};`, `line-height: ${p.lineHeight};`, ...(p.fontWeight !== s.fontWeight ? [`font-weight: ${p.fontWeight};`] : []), ...(p.letterSpacing && p.letterSpacing !== s.letterSpacing ? [`letter-spacing: ${p.letterSpacing};`] : []), ...(p.wordSpacing && p.wordSpacing !== s.wordSpacing ? [`word-spacing: ${p.wordSpacing};`] : [])]) }))]
      if (inner.length) out.push(`@media (max-width: ${phone.below}) {\n${inner.join('\n').replace(/^/gm, '  ')}\n}`)
    }
    for (const f of web) out.push(block('@font-face', [`font-family: "${f.family}";`, `src: url("${fontBase}${encodeURIComponent(f.web.name)}") format("${f.web.format === 'ttf' ? 'truetype' : f.web.format === 'otf' ? 'opentype' : f.web.format}");`, `font-weight: ${f.weight};`, ...(f.web.axes.wdth ? [`font-stretch: ${f.web.axes.wdth.map((n) => `${n}%`).join(' ')};`] : []), `font-style: ${f.style};`, 'font-display: swap;']))
    return `${out.join('\n\n')}\n`
  }

  /** Every colour as the palette shows it: its value in each theme, its job, and the words the brand sets on it, which are the pairs measured above and no others. */
  const swatches = () => {
    return listed.map((t) => ({
      name: t.name, usage: curly(t.usage), alias: t.alias, job: JOBS.find((j) => jobs[j] === t.name) ?? null,
      themes: themes.filter(({ id }) => values.get(t.name)[id]).map(({ id, name }) => {
        const c = colour(t.name, id), base = typeof jobs.ground === 'string' ? colour(jobs.ground, id) : c, solid = c.a < 1 ? over(c, base) : c
        const sits = [...new Set(pairs.filter(([, g, need]) => g === t.name && !need).map(([x]) => x))].map((x) => ({ name: x, hex: hex(colour(x, id)), ratio: contrast(colour(x, id), solid) })).filter((x) => x.ratio >= 4.5).sort((a, b) => b.ratio - a.ratio)
        return { id, name, hex: hex(c), rgb: toBytes(c).join(', '), raw: values.get(t.name)[id].raw, sits: sits.filter((x, i) => sits.findIndex((y) => y.hex === x.hex) === i) }
      }),
    }))
  }
  return { json, css, colour, hexOf: (n, th) => hex(colour(n, th)), jobs, swatches, themes, measured, lists, types, phone, phones, grows, usages }
}
