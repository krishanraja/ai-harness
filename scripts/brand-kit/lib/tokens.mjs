// The brand's colours, type and sizes, read from its own source files and written as the design system type reads them.
import { bytes as toBytes, contrast, hex, over, parseColour } from './colour.mjs'
import { lengthOf } from './css.mjs'
import { usesIn } from '../../fonts/font-rule.mjs'

export const JOBS = ['ground', 'text', 'quiet text', 'line', 'main action', 'text on the main action', 'warning']
const NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const cssName = (n) => `--${n.replace(/\./g, '\\.')}`
const zero = (v) => String(v).replace(/^(-?)\./, '$10.')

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
  const measured = []
  for (const [text, ground] of pairs) await attempt(`${text} on ${ground}`, () => {
    for (const { id, name } of themes) {
      const under = colour(ground, id)
      const ratio = contrast(colour(text, id), under.a < 1 && typeof jobs.ground === 'string' ? over(under, colour(jobs.ground, id)) : under)
      if (ratio < 4.5) throw new Error(`text is ${ratio.toFixed(2)}:1 in ${name}; it needs 4.5:1`)
      measured.push({ text, ground, theme: name, ratio: Math.floor(ratio * 10) / 10 })
    }
  })

  const types = { families: {}, groups: [] }
  for (const f of recipe.type.families) await attempt(`type family ${f.key}`, async () => {
    const stack = (await sources.value(f.stack)).replace(/'/g, '"')
    if (stack.length > 200 || /[;{}<>\\()]/.test(stack)) throw new Error(`"${stack}" is not a font list the design system type accepts`)
    const banned = usesIn('stack.css', `x{font-family:${stack}}`)
    if (banned.length) throw new Error(`lists ${banned[0].font}, which Krish has ruled out`)
    const lead = stack.split(',')[0].replace(/"/g, '').trim()
    if (!fonts.some((x) => x.web && (x.family === lead || x.family === f.family))) throw new Error(`starts with "${lead}", and the recipe brings no web font file for it`)
    // A site may load its font under a name of its own. The file in the kit goes by its real name, so that leads.
    types.families[f.key] = fonts.some((x) => x.web && x.family === lead) ? stack : `"${f.family}", ${stack}`
    const styles = []
    for (const s of f.styles ?? []) await attempt(`type style ${s.name}`, async () => {
      if (!NAME.test(s.name) || types.groups.some((g) => g.styles.some((x) => x.name === s.name))) throw new Error('is not a usable name, or is named twice')
      const read = async (key, prop, need) => {
        const ref = s[key] ?? (s.from && { ...s.from, prop })
        try { return ref ? await sources.value(prop === 'font-weight' ? { ...ref, at: undefined } : ref) : null } catch (e) { if (need || s[key] || !/sets no/.test(e.message)) throw e; return null }
      }
      const at = s.from?.at
      const size = zero(lengthOf(await read('fontSize', 'font-size', true), at))
      const height = zero(await read('lineHeight', 'line-height', true))
      const weight = String(await read('fontWeight', 'font-weight', true)).replace('normal', '400').replace('bold', '700')
      const spacing = await read('letterSpacing', 'letter-spacing')
      if (!/^\d+( \d+)?$/.test(weight)) throw new Error(`has the weight "${weight}"`)
      if (!/(px|rem|em|%)$/.test(height) && !(Number(height) > 0 && Number(height) < 10)) throw new Error(`has the line height "${height}"`)
      if (!s.usage || !s.sample) throw new Error('needs a usage line and a sample in the brand\'s own words')
      await sources.proves(s.sample)
      styles.push({ name: s.name, fontSize: size, lineHeight: /[a-z%]$/.test(height) ? height : Number(height), fontWeight: /^\d+$/.test(weight) ? Number(weight) : weight, ...(spacing && spacing !== 'normal' ? { letterSpacing: zero(spacing) } : {}), sample: s.sample.text, usage: s.usage })
    })
    if (styles.length) types.groups.push({ name: f.name, family: f.key, styles })
  })

  const lists = {}
  for (const kind of ['spacing', 'radius', 'shadow']) for (const t of recipe[kind] ?? []) await attempt(`${kind} ${t.name}`, async () => {
    claim(t.name)
    if (!t.usage) throw new Error('has no usage line')
    const raw = zero(await sources.value(t.value ?? { ...recipe[`${kind}From`] ?? themes[0].from, var: t.var ?? `--${t.name}` }))
    if (kind !== 'shadow' && !/^-?[\d.]+(px|rem|em|%)?$/.test(raw)) throw new Error(`is "${raw}", which is not a length`)
    if (kind === 'shadow' && /var\(|url\(/.test(raw)) throw new Error(`is "${raw}", which a design system cannot hold`)
    ;(lists[kind] ??= { tokens: [] }).tokens.push({ name: t.name, value: raw, usage: t.usage })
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
    color: { themes: themes.map(({ id, name }) => ({ id, name })), tokens: listed.map((t) => ({ name: t.name, value: shown(t), usage: t.usage })) },
    type: { fonts: web.map((f) => ({ family: f.family, file: `fonts/${f.web.name}`, weight: f.weight, style: f.style })), ...types },
    ...lists,
  })

  /** tokens.css, laid out as the design system type compiles it. fontBase is where the web fonts sit beside this copy. */
  const css = (title, fontBase) => {
    const value = (v) => (/^\{.+\}$/.test(v) ? `var(${cssName(v.slice(1, -1))})` : v)
    const tokens = listed.map((t) => ({ name: t.name, value: shown(t) }))
    const block = (sel, lines) => `${sel} {\n${lines.map((l) => `  ${l}`).join('\n')}\n}`
    // The type compiles this exact first line, dash included.
    const out = [`/* ${title} \u2014 generated from tokens.json */`]
    const shadow = (lists.shadow?.tokens ?? []).map((t) => `${cssName(t.name)}: ${t.value};`)
    out.push(block(`:root, [data-theme="${first}"]`, [...tokens.map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[first] ?? Object.values(t.value)[0])};`), ...shadow]))
    for (const { id } of themes.slice(1)) {
      const own = tokens.filter((t) => (typeof t.value === 'string' ? /^\{/.test(t.value) : t.value[id])).map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[id])};`)
      if (own.length) out.push(block(`[data-theme="${id}"]`, own))
    }
    out.push(block(':root', [...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).map((t) => `${cssName(t.name)}: ${t.value};`)), ...Object.entries(types.families).map(([k, v]) => `--font-${k}: ${v};`)]))
    for (const g of types.groups) for (const s of g.styles) out.push(block(`.${s.name.replace(/\./g, '\\.')}`, [`font-family: var(--font-${g.family});`, `font-size: ${s.fontSize};`, `line-height: ${s.lineHeight};`, `font-weight: ${s.fontWeight};`, ...(s.letterSpacing ? [`letter-spacing: ${s.letterSpacing};`] : [])]))
    for (const f of web) out.push(block('@font-face', [`font-family: "${f.family}";`, `src: url("${fontBase}${encodeURIComponent(f.web.name)}") format("${f.web.format === 'ttf' ? 'truetype' : f.web.format === 'otf' ? 'opentype' : f.web.format}");`, `font-weight: ${f.weight};`, `font-style: ${f.style};`, 'font-display: swap;']))
    return `${out.join('\n\n')}\n`
  }

  /** Every colour as the palette shows it: its value in each theme, its job, and which of the brand's own text colours read on it. */
  const swatches = () => {
    const texts = [...new Set(['text', 'text on the main action', 'quiet text', 'ground'].map((j) => jobs[j]).filter((x) => typeof x === 'string'))]
    return listed.map((t) => ({
      name: t.name, usage: t.usage, alias: t.alias, job: JOBS.find((j) => jobs[j] === t.name) ?? null,
      themes: themes.filter(({ id }) => values.get(t.name)[id]).map(({ id, name }) => {
        const c = colour(t.name, id), base = typeof jobs.ground === 'string' ? colour(jobs.ground, id) : c, solid = c.a < 1 ? over(c, base) : c
        const sits = texts.filter((x) => x !== t.name).map((x) => ({ name: x, hex: hex(colour(x, id)), ratio: contrast(colour(x, id), solid) })).filter((x) => x.ratio >= 4.5).sort((a, b) => b.ratio - a.ratio)
        return { id, name, hex: hex(c), rgb: toBytes(c).join(', '), raw: values.get(t.name)[id].raw, sits: sits.filter((x, i) => sits.findIndex((y) => y.hex === x.hex) === i) }
      }),
    }))
  }
  return { json, css, colour, hexOf: (n, th) => hex(colour(n, th)), jobs, swatches, themes, measured, lists, types }
}
