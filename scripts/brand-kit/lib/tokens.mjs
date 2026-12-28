// The brand's colours, type and sizes, read from its own source files and written as the design system type reads them.
import { bytes as toBytes, contrast, hex, over, parseColour, tenth } from './colour.mjs'
import { lengthOf, resolveVars, stepsOf } from './css.mjs'
import { usesIn } from '../../fonts/font-rule.mjs'
import { curly } from './words.mjs'

/** The characters a font stands in for, as a page names them. Without this it would also set the height of every line. */
export const rangeOf = (only) => [...new Set(only)].map((c) => c.codePointAt(0)).sort((a, b) => a - b).reduce((r, c) => { if (r.at(-1)?.[1] === c - 1) r.at(-1)[1] = c; else r.push([c, c]); return r }, []).map(([a, b]) => `U+${a.toString(16).toUpperCase()}${b > a ? `-${b.toString(16).toUpperCase()}` : ''}`).join(', ')

/** Where a phone ends, in words. "700px" is a width a phone may still have. A figure such as "767.98px" stands for every width under 768, for a site that changes at 768 itself. */
export const phoneWidth = (phone) => { const from = Math.floor(parseFloat(phone.below)) + 1, under = /\./.test(phone.below); return { from, narrow: under ? `under ${from}px wide` : `up to ${phone.below} wide`, wide: under ? `from ${from}px wide` : `over ${phone.below} wide` } }
/** What a phone's size is for, in the words of the token it belongs to: "The space at the sides of a page, on a phone." */
const phoneJob = (usage) => { const [first, ...rest] = usage.split(/(?<=[.])\s+/); return [`${first.replace(/\.$/, '')}, on a phone.`, ...rest.filter((s) => !/\bclamp\(|\b1440\b/.test(s))].join(' ') }

export const JOBS = ['ground', 'text', 'quiet text', 'line', 'main action', 'text on the main action', 'warning']
const NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const cssName = (n) => `--${n.replace(/\./g, '\\.')}`
const zero = (v) => String(v).replace(/^(-?)\./, '$10.')
/** A size that grows with the window, kept as the site writes it: the rule itself, and the least and most it can come to. */
function growing(raw, view) {
  const v = raw.trim(), m = /^clamp\((.+)\)$/.exec(v)
  if (!/\d(vw|s?d?l?vh|cq[ih])\b/.test(v) || /env\(/.test(v)) return null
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

/** The steps as window widths: [from, to, step], the last with no end. A step that waits for a box counts from the window that gives the box its width, where the recipe says which that is. */
export const bands = (is) => {
  if (!is) return []
  let list = is.list
  for (const b of is.boxes) { if (!b.window) return []; list = [...list.filter((s) => s.from < b.window), ...b.list.filter((s, i) => s.from >= b.window || b.list[i + 1]?.from > b.window || i === b.list.length - 1).map((s) => ({ ...s, from: Math.max(s.from, b.window) }))] }
  return list.map((s, i) => [s.from, list[i + 1] ? list[i + 1].from - 1 : null, s])
}
const last = (scope) => (scope ?? ':root').split('>>').at(-1).trim()
/** "84px" however the sheet writes it. Anything else stays as it is. */
const inPixels = (v) => (/^-?[\d.]+r?em$/.test(v) ? `${Math.round(parseFloat(v) * 1600) / 100}px` : v)
/**
 * How a size and its line height step as the window grows, read from every rule of the sheet that sets them. Answers null when the
 * sheet cannot be read that way, so that nobody is told a size "never changes" when all this tool knows is one of its values.
 *   { list: [{ from, size, line, css, lineCss }], boxes: [{ name, from, window, list }] }
 */
async function stepping(sources, { size, line, over, to, height, boxes = {} }) {
  if (!size?.css) return null
  const parts = [size, ...(line?.css === size.css ? [line] : [])], file = size.repo ? { repo: size.repo, path: size.css } : size.css
  const scopes = parts.map((ref) => [ref.scope, ...ref.with ?? []].map(last)), all = [...new Set(scopes.flat())]
  const valueOf = (ref, names, look) => {
    const found = names.map(look), name = ref.var ?? ref.prop, own = found.find((x) => x.has(name) || (['font-size', 'line-height'].includes(name) && x.has('font')))
    if (!own) return null
    const keys = [...own.keys()], short = keys.indexOf('font') > keys.indexOf(name) && /(?:^| )([\d.]+(?:px|r?em)|(?:clamp|min|max|var)\(.*\))(?:\/([\d.]+(?:px|r?em|%)?))? /.exec(own.get('font'))
    const raw = short ? short[name === 'line-height' ? 2 : 1] : own.get(name)
    try { return raw === undefined ? null : resolveVars(raw, found) } catch { return null }
  }
  const { steps, boxes: inside } = stepsOf(await sources.rules(file), { over, to, height, touches: (s) => all.some((x) => s === x || s.split(', ').includes(x)) }, (look, a, b) => {
    const raw = valueOf(size, scopes[0], look), under = line && scopes[1] ? valueOf(line, scopes[1], look) : null
    if (raw === null) return null
    try { const [least, most] = [a, b].map((w) => inPixels(lengthOf(raw, [w, height]))); return JSON.stringify({ size: least === most ? least : `${least} to ${most}`, ...(under ? { line: zero(under) } : {}), css: raw }) } catch { return null }
  })
  // A rule that only touches something else at a width cuts one growing size in two: the halves are joined again.
  const list = (all) => all.map((s) => (s.value ? { from: s.from, ...JSON.parse(s.value) } : null)).reduce((out, s) => { const was = out.at(-1); if (!s || !was || was.css !== s.css || was.line !== s.line) return [...out, s]; const [least, most] = [was.size.split(' to ')[0], s.size.split(' to ').at(-1)]; return [...out.slice(0, -1), { ...was, size: least === most ? least : `${least} to ${most}` }] }, []), whole = [steps, ...inside.map((b) => b.steps)].map(list)
  if (whole.some((l) => l.includes(null))) return null
  const [first, ...rest] = whole, out = []
  rest.forEach((l, i) => { const { name, from } = inside[i], is = boxes[name]; if (JSON.stringify(l) !== JSON.stringify(out.at(-1)?.list ?? first)) out.push({ name: is?.is ?? 'its box', from, window: is?.window, list: l }) })
  return { list: first, boxes: out }
}

export async function readTokens(recipe, sources, fonts, attempt) {
  // What a type style is called outside this tool: in tokens.json, in both copies of tokens.css and in the Claude README. One name everywhere, so a class found in one place works in the other.
  const called = (n) => `${recipe.classPrefix ?? ''}${n}`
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
  // Words of 24 pixels or more: 3:1 too, and the palette names them apart from the small ones.
  for (const t of listed) for (const g of t.large ?? []) pairs.push([t.name, g, 3, 'large'])
  const measured = []
  for (const [text, ground, need = 4.5] of pairs) await attempt(`${text} on ${ground}`, () => {
    for (const { id, name } of themes) {
      const under = colour(ground, id)
      const ratio = contrast(colour(text, id), under.a < 1 && typeof jobs.ground === 'string' ? over(under, colour(jobs.ground, id)) : under)
      if (ratio < need) throw new Error(`${need === 3 ? 'it' : 'text'} is ${ratio.toFixed(2)}:1 in ${name}; it needs ${need}:1`)
      measured.push({ text, ground, theme: name, ratio: tenth(ratio) })
    }
  })

  // What changes on a phone gets a twin called <name>-phone: a design system holds one plain length to a token, so two sizes are two tokens.
  const phone = recipe.phone ?? null, phones = new Map(), claimPhone = (name, value) => { phones.set(name, value || null) }
  if (phone && (!Array.isArray(phone.at) || !/^\d+(\.\d+)?px$/.test(phone.below ?? ''))) await attempt('"phone"', () => { throw new Error('needs "at": [390, 844] and "below": "700px"') })
  const types = { families: {}, groups: [] }
  // What a design system's own format has no field for: the size as the site writes it, and the usage line before those facts are added to it.
  const grows = new Map(), usages = new Map(), steps = new Map()
  // Where each size changes between a phone and a wide window. A size that does not come to the measured one is not told at all.
  const wideFrom = phone && /^\d+(\.\d+)?px$/.test(phone.below ?? '') ? phoneWidth(phone).from : 0, second = recipe.edition === 2
  const stepsFor = async (name, wide, small, is, own, said) => {
    if (!phone || !wideFrom) return
    const high = 900, at = 1440, got = await stepping(sources, { ...wide, over: wideFrom, height: high, boxes: recipe.boxes })
    if (got) {
      const list = got.boxes.at(-1)?.list ?? got.list, now = list.filter((s) => s.from <= at).at(-1)
      let same = false; try { same = inPixels(lengthOf(now.css, [at, high])) === inPixels(lengthOf(is, [at, high])) } catch { /* another unit */ }
      if (same) steps.set(name, got)
    }
    // The phone's own rules are read too, so a size the sheet changes on a phone cannot go out as "the same" because the recipe did not name it.
    const less = await stepping(sources, { ...small, over: 320, to: wideFrom - 1, height: phone.at[1], boxes: recipe.boxes })
    if (!less) return
    let there = null; try { there = inPixels(lengthOf(less.list.filter((s) => s.from <= phone.at[0]).at(-1).css, phone.at)) } catch { return }
    if (own) { if (there === inPixels(own)) steps.set(`${name}-phone`, less) } else if (said && there !== inPixels(lengthOf(is, phone.at))) throw new Error(`is ${there} on a phone in ${small.size.css}, and the recipe gives ${is} there too: give it its own "phone"`)
  }
  for (const f of recipe.type.families) await attempt(`type family ${f.key}`, async () => {
    const stack = (await sources.value(f.stack)).replace(/'/g, '"')
    if (stack.length > 200 || /[;{}<>\\()]/.test(stack)) throw new Error(`"${stack}" is not a font list the design system type accepts`)
    const banned = usesIn('stack.css', `x{font-family:${stack}}`)
    if (banned.length) throw new Error(`lists ${banned[0].font}, which Krish has ruled out`)
    const lead = stack.split(',')[0].replace(/"/g, '').trim()
    if (!fonts.some((x) => x.web && ((x.as ?? x.family) === lead || x.family === f.family))) throw new Error(`starts with "${lead}", and the recipe brings no web font file for it`)
    // A site may load its font under a name of its own. The file in the kit goes by its real name, so that leads.
    types.families[f.key] = fonts.some((x) => x.web && (x.as ?? x.family) === lead) ? stack : `"${f.family}", ${stack}`
    // A design system has no field for the width of the letters, so a family set wide names two files: the one that is wide by itself, and "wide", the one with a width axis that the site uses.
    if (f.wide && !fonts.some((x) => x.web?.axes.wdth && x.family === f.wide)) throw new Error(`"wide" names ${f.wide}, and the recipe brings no web file of it with a width axis`)
    const styles = []
    for (const s of f.styles ?? []) await attempt(`type style ${s.name}`, async () => {
      if (!NAME.test(s.name) || types.groups.some((g) => g.styles.some((x) => x.name === s.name))) throw new Error('is not a usable name, or is named twice')
      // A size measured against a box is worked out in the box ("at"), and said to a reader as the window that gives the box that size ("window").
      const at = s.fontSize?.at ?? s.from?.at
      // The same style read once for a computer and once for a phone. "phone" names only what the site sets apart there.
      const measure = async (own, view) => {
        const read = async (key, prop, need) => {
          const ref = own[key] ?? s[key] ?? (s.from && { ...s.from, prop })
          try { return ref ? await sources.value(['font-size', 'font-weight', 'line-height'].includes(prop) || view ? { ...ref, at: undefined } : ref) : null } catch (e) { if (need || own[key] || s[key] || !/sets no/.test(e.message)) throw e; return null }
        }
        const raw = resolveVars(await read('fontSize', 'font-size', true), []), size = zero(lengthOf(raw, view ?? at))
        const more = growing(raw, view ?? at), gap = await read('wordSpacing', 'word-spacing')
        if (more) grows.set(view ? `${s.name}-phone` : s.name, { ...more, at: view ?? s.fontSize?.window ?? at })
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
      const wide = await measure({}, null), sample = curly(s.sample.shows ?? s.sample.text)
      const facts = (name, is) => { const g = grows.get(name); return `${g ? ` This is its size in a window ${g.at.join(' by ')}. It is ${g.css}${g.least ? `, so never under ${g.least} or over ${g.most}` : ''}.` : ''}${is.wordSpacing ? ` The space between words is ${is.wordSpacing.replace(/^-/, '')} ${/^-/.test(is.wordSpacing) ? 'narrower' : 'wider'} than the font sets it.` : ''}${is.fontStretch ? ` Its letters are ${is.fontStretch} wide.` : ''}` }
      usages.set(s.name, curly(s.usage))
      if (/[<>{}]|\w:\s*[\u2018\u201c'"]|=>/.test(sample)) throw new Error(`shows code as its sample: "${sample}". Say in "shows" how a person reads it`)
      styles.push({ name: s.name, ...wide, sample, usage: curly(s.usage + facts(s.name, wide)) })
      if (!phone) return
      const small = await measure(s.phone ?? {}, phone.at)
      claimPhone(s.name, JSON.stringify(small) !== JSON.stringify(wide) && small)
      if (phones.get(s.name)) styles.push({ name: `${s.name}-phone`, ...small, sample, usage: curly(`${second ? phoneJob(s.usage) : `${s.name} on a phone, ${phoneWidth(phone).narrow}.`}${facts(`${s.name}-phone`, small)}`) })
      else grows.delete(`${s.name}-phone`)
      const ref = (own, key, prop) => own?.[key] ?? s[key] ?? (s.from && { ...s.from, prop })
      const from = (key, prop, own) => (own ? ref(s.phone, key, prop) : s.steps ? { ...s.steps, prop } : ref(null, key, prop))
      await stepsFor(s.name, { size: from('fontSize', 'font-size'), line: from('lineHeight', 'line-height') }, { size: from('fontSize', 'font-size', true), line: from('lineHeight', 'line-height', true) }, wide.fontSize, phones.get(s.name)?.fontSize, !phones.get(s.name))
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
    ;// A space the site lets grow with the window keeps its rule for tokens.css, and its usage line says so.
    const rule = second && kind !== 'shadow' && t.value?.at ? growing(resolveVars(await sources.value({ ...t.value, at: undefined }), []), t.value.at) : null
    if (rule) grows.set(t.name, { ...rule, at: t.value.at })
    ;(lists[kind] ??= { tokens: [] }).tokens.push({ name: t.name, value: raw, usage: curly(`${t.usage}${rule ? ` This is its size in a window ${t.value.at.join(' by ')}. It is ${rule.css}.` : ''}`) })
    if (!phone || kind === 'shadow') return
    if (!t.phone) { claimPhone(t.name, null); if (t.onPhone) await stepsFor(t.name, { size: t.value }, { size: null }, raw, null); return }
    const small = zero(lengthOf(await sources.value({ ...(t.phone === true ? t.value : t.phone), at: undefined }), phone.at))
    claimPhone(t.name, small !== raw && small)
    if (phones.get(t.name)) { claim(`${t.name}-phone`); lists[kind].tokens.push({ name: `${t.name}-phone`, value: small, usage: curly(second ? phoneJob(t.phoneUsage ?? t.usage) : `${t.name} on a phone, ${phoneWidth(phone).narrow}.`) }) }
    await stepsFor(t.name, { size: t.steps ?? t.value ?? { ...recipe[`${kind}From`] ?? themes[0].from, var: t.var ?? `--${t.name}` } }, { size: t.phone === true ? t.value : t.phone }, raw, phones.get(t.name))
  })

  const shown = (t) => {
    if (t.alias) return `{${t.alias}}`
    const per = values.get(t.name), all = themes.filter(({ id }) => per[id]).map(({ id }) => [id, per[id].raw])
    return themes.length === 1 || (all.length === themes.length && all.every(([, v]) => v === all[0][1])) ? all[0][1] : Object.fromEntries(all)
  }
  const web = fonts.filter((f) => f.web)
  const json = () => ({
    name: recipe.name,
    color: { themes: themes.map(({ id, name }) => ({ id, name })), tokens: listed.map((t) => ({ name: t.name, value: shown(t), usage: curly(t.usage) })) },
    type: { fonts: web.map((f) => ({ family: f.as ?? f.family, file: `fonts/web/${f.web.name}`, weight: f.weight, style: f.style, ...(f.only ? { unicodeRange: rangeOf(f.only) } : {}) })), ...types, groups: types.groups.map((g) => ({ ...g, styles: g.styles.map(({ fontStretch, ...s }) => ({ ...s, name: called(s.name) })) })) },
    ...lists,
  })

  /** tokens.css, laid out as the design system type compiles it. fontBase is where the web fonts sit beside this copy. "still" gives each growing size as measured and the plain names, for the pages this tool prints. "note" says in the file what the names start with. */
  const css = (title, fontBase, { still = false, note = false } = {}) => {
    const prefix = still ? '' : recipe.classPrefix ?? ''
    const cls = (n) => `.${prefix}${n.replace(/\./g, '\\.')}`
    const sizeOf = (name, s) => (!still && grows.get(name)?.css) || s.fontSize
    const value = (v) => (/^\{.+\}$/.test(v) ? `var(${cssName(v.slice(1, -1))})` : v)
    const tokens = listed.map((t) => ({ name: t.name, value: shown(t) }))
    const block = (sel, lines) => `${sel} {\n${lines.map((l) => `  ${l}`).join('\n')}\n}`
    // The type compiles this exact first line, dash included.
    const out = [`/* ${title}: generated from tokens.json */`, ...(prefix && note ? [`/* Each type style is a class that starts with ${prefix}, such as .${prefix}${types.groups[0].styles[0].name}, so it cannot restyle a page that is already there. The colours, spaces and fonts are variables on :root. If your page has a variable of the same name, the file loaded last wins. */`] : [])]
    // A colour that is easily taken for another says so on its own line in the kit's file. A design system writes this file itself, so it has none.
    const beware = new Map(Object.values(recipe.colour).flatMap((v) => (Array.isArray(v) ? v : [])).filter((c) => c?.beware).map((c) => [c.name, c.beware]))
    const shadow = (lists.shadow?.tokens ?? []).map((t) => `${cssName(t.name)}: ${t.value};`)
    out.push(block(`:root, [data-theme="${first}"]`, [...tokens.map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[first] ?? Object.values(t.value)[0])};${note && beware.get(t.name) ? ` /* ${beware.get(t.name)} */` : ''}`), ...shadow]))
    for (const { id } of themes.slice(1)) {
      const own = tokens.filter((t) => (typeof t.value === 'string' ? /^\{/.test(t.value) : t.value[id])).map((t) => `${cssName(t.name)}: ${value(typeof t.value === 'string' ? t.value : t.value[id])};`)
      if (own.length) out.push(block(`[data-theme="${id}"]`, own))
    }
    out.push(block(':root', [...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).map((t) => `${cssName(t.name)}: ${(!still && grows.get(t.name)?.css) || t.value};`)), ...Object.entries(types.families).map(([k, v]) => `--font-${k}: ${v};`)]))
    for (const g of types.groups) for (const s of g.styles) out.push(block(cls(s.name), [`font-family: ${s.fontStretch ? `"${recipe.type.families.find((f) => f.key === g.family).wide}", ` : ''}var(--font-${g.family});`, ...(s.fontStretch ? [`font-stretch: ${s.fontStretch};`] : []), `font-size: ${sizeOf(s.name, s)};`, `line-height: ${s.lineHeight};`, `font-weight: ${s.fontWeight};`, ...(s.letterSpacing ? [`letter-spacing: ${s.letterSpacing};`] : []), ...(s.wordSpacing ? [`word-spacing: ${s.wordSpacing};`] : [])]))
    if (phone) {
      const own = [...['spacing', 'radius'].flatMap((k) => (lists[k]?.tokens ?? []).filter((t) => phones.get(t.name)).map((t) => `${cssName(t.name)}: var(${cssName(`${t.name}-phone`)});`)), ...Object.entries(phone.css ?? {}).map(([n, v]) => `${cssName(n)}: ${v};`)]
      const inner = [...(own.length ? [block(':root', own)] : []), ...types.groups.flatMap((g) => g.styles.filter((s) => phones.get(s.name)).map((s) => { const p = phones.get(s.name); return block(cls(s.name), [`font-size: ${sizeOf(`${s.name}-phone`, p)};`, `line-height: ${p.lineHeight};`, ...(p.fontWeight !== s.fontWeight ? [`font-weight: ${p.fontWeight};`] : []), ...(p.letterSpacing && p.letterSpacing !== s.letterSpacing ? [`letter-spacing: ${p.letterSpacing};`] : []), ...(p.wordSpacing && p.wordSpacing !== s.wordSpacing ? [`word-spacing: ${p.wordSpacing};`] : [])]) }))]
      // Between the two, each size steps where the site steps it.
      if (!still) for (const g of types.groups) for (const s of g.styles) for (const [from, to, step] of bands(steps.get(s.name))) {
        // The class for a phone is that size on every page it is used on. What the site does in a wide window belongs to the other class.
        if (s.name.endsWith('-phone') && phones.get(s.name.slice(0, -6)) && from >= wideFrom) continue
        const own = [...(inPixels(step.css) !== inPixels(s.fontSize) && step.css !== grows.get(s.name)?.css ? [`font-size: ${step.css};`] : []), ...(step.line && step.line !== String(s.lineHeight) ? [`line-height: ${step.line};`] : [])]
        if (own.length) out.push(`@media (min-width: ${from}px)${to ? ` and (max-width: ${to}px)` : ''} {\n${block(cls(s.name), own).replace(/^/gm, '  ')}\n}`)
      }
      if (!still && second) { const at = new Map()
        for (const k of ['spacing', 'radius']) for (const t of lists[k]?.tokens ?? []) for (const [from, to, step] of bands(steps.get(t.name))) if (inPixels(step.css) !== inPixels(t.value) && step.css !== grows.get(t.name)?.css) { const range = `(min-width: ${from}px)${to ? ` and (max-width: ${to}px)` : ''}`; at.set(range, [...at.get(range) ?? [], `${cssName(t.name)}: ${step.css};`]) }
        for (const [range, lines] of at) out.push(`@media ${range} {\n${block(':root', lines).replace(/^/gm, '  ')}\n}`) }
      if (!still && recipe.lowWindow) out.push(`/* ${recipe.lowWindow.text} */\n@media (min-width: ${recipe.lowWindow.from}px) and (max-height: ${recipe.lowWindow.height}px) {\n${Object.entries(recipe.lowWindow.sizes).filter(([, v]) => !v.onlyThere).map(([n, v]) => block(cls(n), [`font-size: ${v.size};`])).join('\n').replace(/^/gm, '  ')}\n}`)
      if (inner.length) out.push(`@media (max-width: ${phone.below}) {\n${inner.join('\n').replace(/^/gm, '  ')}\n}`)
    }
    for (const f of web) out.push(block('@font-face', [`font-family: "${f.as ?? f.family}";`, `src: url("${fontBase}${encodeURIComponent(f.web.name)}") format("${f.web.format === 'ttf' ? 'truetype' : f.web.format === 'otf' ? 'opentype' : f.web.format}");`, `font-weight: ${f.weight};`, ...(f.web.axes.wdth ? [`font-stretch: ${f.web.axes.wdth.map((n) => `${n}%`).join(' ')};`] : []), `font-style: ${f.style};`, ...(f.only ? [`unicode-range: ${rangeOf(f.only)};`] : []), 'font-display: swap;']))
    return `${out.join('\n\n')}\n`
  }

  /** Every colour as the palette shows it: its value in each theme, its job, and the words the brand sets on it, which are the pairs measured above and no others. */
  const swatches = () => {
    return listed.map((t) => ({
      name: t.name, usage: curly(t.usage), alias: t.alias, job: JOBS.find((j) => jobs[j] === t.name) ?? null,
      themes: themes.filter(({ id }) => values.get(t.name)[id]).map(({ id, name }) => {
        const c = colour(t.name, id), base = typeof jobs.ground === 'string' ? colour(jobs.ground, id) : c, solid = c.a < 1 ? over(c, base) : c
        const sits = [...new Set(pairs.filter(([, g, need]) => g === t.name && !need).map(([x]) => x))].map((x) => ({ name: x, hex: hex(colour(x, id)), ratio: contrast(colour(x, id), solid) })).filter((x) => x.ratio >= 4.5).sort((a, b) => b.ratio - a.ratio)
        const large = pairs.filter(([, g, , how]) => g === t.name && how).map(([x]) => ({ name: x, hex: hex(colour(x, id)) }))
        return { id, name, hex: hex(c), rgb: toBytes(c).join(', '), raw: values.get(t.name)[id].raw, ...(large.length ? { large } : {}), sits: sits.filter((x, i) => sits.findIndex((y) => y.hex === x.hex) === i) }
      }),
    }))
  }
  // A site can set some sizes smaller in a low window. The recipe names each rule, and the rule has to be in the site's own sheet as given.
  const low = recipe.lowWindow ?? null
  if (low) for (const [name, { rule, size }] of Object.entries(low.sizes)) await attempt(`the low window's "${name}"`, async () => {
    const text = (await sources.text(low.css)).replace(/\s+/g, ' '), at = text.indexOf(`(min-width: ${low.from}px) and (max-height: ${low.height}px) {`), found = at >= 0 && text.slice(at, at + 1600).match(new RegExp(`${rule.replace(/[.]/g, '\\.')} \\{[^}]*font-size: ([^;}]+)`))
    if (found?.[1].trim() !== size) throw new Error(`is ${found?.[1] ?? 'not there'} on the site, and the recipe says ${size}`)
  })
  return { json, css, colour, hexOf: (n, th) => hex(colour(n, th)), jobs, swatches, themes, measured, lists, types, phone, phones, grows, usages, steps, called }
}
