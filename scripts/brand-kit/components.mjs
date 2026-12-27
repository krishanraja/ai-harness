#!/usr/bin/env node
/**
 * Writes the component pages of a brand's Claude design system into a kit that build.mjs has already made.
 *
 *   node scripts/brand-kit/components.mjs brand-kits/<brand>.json --out <folder> [--repos <folders>] [--ids <list.json>]
 *
 * The pages are kept in brand-kits/components/<brand>/, in the folders the system uses. README.md beside this file says
 * what goes in them. Nothing is uploaded.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { hex, parseColour } from './lib/colour.mjs'
import { pick } from './lib/pick.mjs'
import { Sources } from './lib/source.mjs'
import { untidy } from './lib/words.mjs'

const HARNESS = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
/** Files that say how the pages are made and are not pages themselves. */
const OWN = new Set(['set.json', 'page.css', 'bundle.mjs', 'extra.css', 'content-stub.ts'])
/** Every file under a folder, its path written with / on every system, as a design system names its files. */
const walk = (dir, under = '') => readdirSync(join(dir, under), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(dir, `${under}${e.name}/`) : [under + e.name])).sort()

/** The set kept for a brand: its folder, its settings and every file in it. */
export function setOf(recipePath) {
  const dir = join(dirname(resolve(recipePath)), 'components', JSON.parse(readFileSync(recipePath, 'utf8')).brand)
  if (!existsSync(join(dir, 'set.json'))) throw new Error(`there are no component pages for this brand: ${dir} has no set.json`)
  return { dir, settings: JSON.parse(readFileSync(join(dir, 'set.json'), 'utf8')), files: walk(dir) }
}

/**
 * The site's rules with its small labels corrected: nothing under "least" pixels, nothing in capitals, and letters no wider apart than the
 * label style sets them. A set asks for this with "least" beside its site rules, when the brand's own rule is ahead of its live site.
 */
export function readable(css, least) {
  const px = (v) => (/^[\d.]+px$/.test(v.trim()) ? parseFloat(v) : null)
  const size = (v) => {
    const call = /^(max|clamp)\((.*)\)$/.exec(v.trim()), low = px(v)
    if (low !== null) return low < least ? `${least}px` : v
    if (!call) return v
    const parts = call[2].split(/,(?![^(]*\))/).map((x) => x.trim()), top = px(parts.at(-1))
    if (call[1] === 'clamp' && top !== null && top <= least) return `${least}px`
    return px(parts[0]) !== null && px(parts[0]) < least ? `${call[1]}(${[`${least}px`, ...parts.slice(1)].join(', ')})` : v
  }
  const SIZE = String.raw`(?:max|clamp)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|[\d.]+px`
  return css
    .replace(new RegExp(String.raw`(font-size:\s*)(${SIZE})`, 'g'), (_, a, v) => a + size(v))
    .replace(new RegExp(String.raw`([{;]\s*font:\s*(?:[\w-]+ )*?(?:\d{3} )?)(${SIZE})(?=\s*\/|\s)`, 'g'), (_, a, v) => a + size(v))
    .replace(/;?\s*text-transform:\s*uppercase/g, '')
    .replace(/(letter-spacing:\s*)(0?\.\d+)em/g, (all, a, n) => (parseFloat(n) > 0.02 ? `${a}.02em` : all))
}

/** The website's own rules for the pieces, as the set asks for them. */
export async function siteRules(settings, source) {
  const { skip, parts, least } = settings.site, list = []
  for (const p of parts) {
    const rules = [...(p.rules ?? [])]
    for (const r of p.from ?? []) rules.push(pick(await source.text(r.css), { skip, ...r }))
    if (!rules.length || rules.some((r) => !r)) throw new Error(`"${p.note}" finds no rules in the site's styles`)
    // "as" gives a site rule another name in the kit: a rule for one page's id becomes a class, and a rule for a button counts for a link too.
    list.push(`/* ${p.note} */\n${(p.as ?? []).reduce((css, [was, now]) => { if (!css.includes(was)) throw new Error(`"${p.note}" has no ${was} to rename`); return css.replaceAll(was, now) }, rules.join('\n'))}`)
  }
  return least ? readable(list.join('\n\n'), least) : list.join('\n\n')
}

/** What page.css says to a bare element. A person who uses the system never loads that file, so a preview that needs it for its colour, its type or its spaces hides a fault. */
export const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => r.split('{').at(-2) ?? '').flatMap((sel) => sel.split(',')).map((x) => x.trim()).filter((x) => x && !x.startsWith('@') && /^(\*|:root|[a-z][\w-]*)(?![\w-]*[.#])/.test(x))

/** A preview is its card line, its own styles if it has any, and its body. The rest is the same on every page of the brand. */
export function page(name, text, base, lang = 'en-GB') {
  const m = /^(<!-- @dsCard [^\n]*-->)\n(?:<!DOCTYPE|<style>\n([\s\S]*?)<\/style>\n([\s\S]*)$)/.exec(text.replace(/^(<!-- @dsCard [^\n]*-->)\n(?=<(?!style>|!DOCTYPE))/, '$1\n<style>\n</style>\n'))
  if (!m) throw new Error(`${name}: a preview starts with its @dsCard line, then <style> on a line of its own`)
  return m[2] === undefined ? text : `${m[1]}\n<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${name}</title><style>\n${base}${m[2].replace(/\n$/, '')}</style></head><body>\n${m[3]}</body></html>\n`
}

export async function components(recipePath, { out, repos, ids, log = () => {} }) {
  const recipe = JSON.parse(readFileSync(recipePath, 'utf8')), { dir, settings, files } = setOf(recipePath), system = join(out, recipe.brand, 'system')
  const own = (f) => readFileSync(join(dir, f), 'utf8'), roots = repos ?? [resolve(HARNESS, '..'), resolve(HARNESS, '../..')]
  const source = new Sources({ repos: { '': recipe.repo, ...recipe.repos }, roots, cache: join(tmpdir(), 'brand-kit-components') })
  const tokens = new Map(['color', 'spacing', 'radius', 'shadow'].flatMap((g) => JSON.parse(readFileSync(join(system, 'project/tokens.json'), 'utf8'))[g]?.tokens ?? []).map((t) => [t.name, t.value]))

  // The id each picture came back with. A saved answer of list_assets fills the ones uploads.json does not have yet, by the bytes sent.
  const uploads = JSON.parse(readFileSync(join(system, 'uploads.json'), 'utf8'))
  if (ids) {
    // Two pictures can hold the same bytes. Each takes an id nothing else has, in the order they were sent, and shares one only when none is left.
    const saved = JSON.parse(readFileSync(ids, 'utf8')).assets, taken = new Set(uploads.map((u) => u.blob))
    for (const u of uploads.filter((x) => !x.blob)) {
      const same = saved.filter((a) => a.source_sha256 === u.sha256), a = same.find((x) => !taken.has(x.opaque_id)) ?? same[0]
      if (a) { taken.add(a.opaque_id); Object.assign(u, { blob: a.opaque_id, size: a.size_bytes }) }
    }
    writeFileSync(join(system, 'uploads.json'), `${JSON.stringify(uploads, null, 2)}\n`)
  }
  const pictures = new Map(uploads.map((u) => [`${u.group}/${u.name}`, u.blob]))

  const say = {
    file: async (name) => { if (!pictures.has(name)) throw new Error(`the kit has no picture "${name}"`); if (!pictures.get(name)) throw new Error(`${name} has no upload id yet`); return `/_blob/${pictures.get(name)}` },
    // The picture itself, for code that people take to their own pages. An address in Claude's store works only inside Claude.
    data: async (name) => { const u = uploads.find((x) => `${x.group}/${x.name}` === name); if (!u) throw new Error(`the kit has no picture "${name}"`); if (u.size > 40_000) throw new Error(`${name} is ${u.size} bytes, too large to carry inside the code`); return `data:${u.type};base64,${readFileSync(join(system, u.file)).toString('base64')}` },
    token: async (words) => { const [name, theme] = words.split(' '), t = tokens.get(name), v = typeof t === 'object' ? t[theme] : theme ? undefined : t; if (v === undefined) throw new Error(`the kit has no token "${words}"`); return v },
    aside: async (words) => {
      const [where, name] = words.split(': '), c = recipe.asides?.find((a) => a.name === where)?.colours.find((x) => x.name === name)
      if (!c) throw new Error(`the recipe has no colour "${words}" in its asides`)
      return hex(parseColour(await source.value(c.value)))
    },
    types: async (names) => names.split(' ').map((n) => own(`${n}/${n}.d.ts`).replace(/^import [^\n]*\n/, '')).join('\n'),
    site: () => siteRules(settings, source),
  }
  const fill = async (f, text) => {
    let done = '', at = 0
    for (const m of text.matchAll(/\{\{(file|data|token|aside|types|site)(?: ([^{}]*))?\}\}/g)) {
      try { done += text.slice(at, m.index) + await say[m[1]](m[2]) } catch (e) { throw new Error(`${f}: ${e.message}`) }
      at = m.index + m[0].length
    }
    return done + text.slice(at)
  }

  const made = new Map()
  for (const f of files.filter((x) => !OWN.has(x))) {
    const name = /^([^/]+)\/preview\.html$/.exec(f)?.[1]
    made.set(f.startsWith('project/') ? f.slice(8) : `components/${f}`, await fill(f, name ? page(name, own(f), own('page.css'), recipe.spelling === 'US' ? 'en-US' : undefined) : own(f)))
  }
  if (files.includes('bundle.mjs')) {
    /** A package the bundle needs, from BRAND_KIT_MODULES (a node_modules folder) or from a checkout beside this one that has it. */
    const need = (name) => {
      const from = [process.env.BRAND_KIT_MODULES, ...[source.dir(''), ...roots.flatMap((r) => (existsSync(r) ? readdirSync(r).map((d) => join(r, d)) : []))].map((d) => join(d, 'node_modules'))].filter(Boolean)
      const has = from.find((d) => existsSync(join(d, name, 'package.json')))
      if (!has) throw new Error(`no ${name} found: set BRAND_KIT_MODULES to a node_modules folder that has it`)
      return createRequire(join(has, 'x.js'))(name)
    }
    const { default: bundle } = await import(pathToFileURL(join(dir, 'bundle.mjs')).href)
    for (const [f, text] of Object.entries(await bundle({ dir, source, tokens, need, own, data: say.data }))) made.set(`components/${f}`, text.replace(/^[ \t]*\/\/ [\w@./-]+\.(tsx?|jsx?|mjs|css)\n/gm, ''))
  }
  // A site's rule that needs the site's own wrapper around the piece draws a plain browser button without it. "within" names the wrapper: the rule
  // then counts the piece's own class twice, which weighs the same and needs nothing around it.
  const loose = bare(own('page.css'))
  if (loose.length) throw new Error(`page.css gives ${loose.join(', ')} a rule. Only the previews load that file, so put the rule in bundle.css, where everybody gets it`)
  if (settings.site?.within) {
    const f = 'components/bundle.css', wrap = settings.site.within.replace(/[.]/g, '\\.')
    made.set(f, made.get(f).replace(new RegExp(`${wrap} (?:> )?((?:button|a)?)(\\.[\\w-]+)`, 'g'), '$1$2$2'))
  }
  for (const [f, text] of made) if (/bundle\.(js|css)$/.test(f) && text.includes('/_blob/')) throw new Error(`${f} asks Claude for a picture, so it breaks on any page outside Claude: use {{data group/name}}`)
  const wrong = [...made].filter(([f]) => /\.(md|html|css|ts|js)$/.test(f)).flatMap(([f, text]) => untidy(f.endsWith('.js') ? text.replace(/\bundefined\b|\bNaN\b/g, '') : text, recipe.guests).map((why) => `${f} ${why}`))
  if (wrong.length) throw new Error(`the component pages do not hold:\n  ${wrong.join('\n  ')}`)
  for (const [f, text] of made) if (/<\/script|<!--/.test(f.endsWith('.js') ? text : '')) throw new Error(`${f} would end the page it is loaded into`)

  rmSync(join(system, 'project/components'), { recursive: true, force: true })
  for (const [f, text] of made) { const at = join(system, 'project', f); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, text) }
  // How to load the pieces is said in the system's README, in the section on components, which stands before "Never".
  const readme = join(system, 'project/README.md'), words = readFileSync(readme, 'utf8'), lines = (settings.readme ?? []).filter((l) => !words.includes(l))
  if (lines.length) {
    if (!words.includes('\n\n## Never')) throw new Error('the README has no "Never" section to put the component lines before')
    writeFileSync(readme, words.replace('\n\n## Never', () => `\n${lines.join('\n')}\n\n## Never`))
  }
  // Read by "build.mjs index", which writes the system's own list.
  writeFileSync(join(system, 'components.json'), `${JSON.stringify({ namespace: settings.namespace, libraries: settings.libraries }, null, 1)}\n`)
  log(`${recipe.name}: ${made.size} files, ${[...made.keys()].filter((f) => f.endsWith('/preview.html')).length} component pages`)
  return made
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1] }
  const out = flag('out'), repos = flag('repos')?.split(','), ids = flag('ids')
  if (args.length !== 1 || !out) { console.error('usage: components.mjs <recipe.json> --out <folder that build.mjs wrote to> [--repos <folders>] [--ids <saved list_assets answer>]'); process.exitCode = 2 } else {
    try { await components(args[0], { out, repos, ids, log: console.log }) } catch (e) { console.error(`brand-kit: ${e.message}`); process.exitCode = 1 }
  }
}
