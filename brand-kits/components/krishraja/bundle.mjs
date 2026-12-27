// Bundles the site's own components and the rules they use, so the kit's pieces are the site's code and not a copy of it.
// Needs esbuild and postcss.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['Headline', 'Button', 'Link', 'Tabs', 'Row', 'Field', 'Notice', 'SlashPortrait', 'TalkRow', 'InkSection', 'Receipt', 'Byline', 'Aside']
const SITE = ['src/components/home/shared.tsx', 'src/components/home/BlockTitle.tsx', 'src/components/Receipts.tsx']
const SHEETS = ['src/components/home/home.css', 'src/components/home/hero-routes.css']
/** The class names these components use. A rule that needs any other class is left behind. */
const USED = /^(home|home--[dm]|shell|h-(h1|h2|disp|lede|sec|sec-head|h2--two|sky|ink|mist|dark|btn|btn--dark|btn--white|link|tabs|tab|says|say|setlist|rc|fig|to|units|blk)|t|l|long|in|contact-secondary|blk-(line|in|t|bar)|mr-(dialog|panel|context|emailto|formfoot|note|check))$/
const NOT_HERE = /^html|dialog\[|summary|fieldset:|::backdrop|main >/
/** Set on the page's root by the site and read by the pieces. Everything else set there is a colour, and comes from tokens.css. */
const KEPT = new Set(['--sweep', '--gutter', '--ease-soft', '--ease-line', '--ease-hover'])

async function script({ source, own, need }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-'))
  const put = (f, text) => { const at = join(work, f); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, text); return at }
  try {
    const at = new Map()
    for (const f of SITE) at.set(`@/${f.slice(4, -4)}`, put(`src/${f}`, await source.text(f)))
    at.set('@/content', put('kit/src/content-stub.ts', own('content-stub.ts')))
    const built = await need('esbuild').build({
      entryPoints: [put('kit/src/index.tsx', own('src/index.tsx'))], absWorkingDir: join(work, 'kit'), bundle: true, write: false, format: 'iife', globalName: '__kr',
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}', define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [{ name: 'site', setup(b) {
        b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'g' }))
        b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports = window.React', loader: 'js' }))
        b.onResolve({ filter: /^@\// }, (a) => (at.has(a.path) ? { path: at.get(a.path), sideEffects: false } : { errors: [{ text: `${a.path} is not one of the site's files this kit takes` }] }))
      } }],
    })
    // The site's files use React without importing it, because the site's own build adds it.
    const list = JSON.stringify({ format: 4, namespace: 'KrishRaja', components: NAMES.map((name) => ({ name })) })
    return `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.KrishRaja = __kr; })();\n`
  } finally { rmSync(work, { recursive: true, force: true }) }
}

async function styles({ source, own, need, tokens }) {
  const named = new Map([...tokens].filter(([, v]) => /^#/.test(v)).map(([name, v]) => [v.toLowerCase(), name]))
  named.set('#ffffff', 'white')
  let out = ''
  for (const sheet of SHEETS) {
    const root = need('postcss').parse(await source.text(sheet))
    root.walkComments((c) => c.remove())
    root.walkRules((rule) => {
      if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return
      const keep = rule.selectors.filter((s) => { const names = [...s.matchAll(/\.([\w-]+)/g)].map((m) => m[1]); return names.length && names.every((n) => USED.test(n)) && !NOT_HERE.test(s) })
      if (!keep.length || keep.every((s) => s.includes('#'))) return rule.remove()
      rule.selectors = keep
      rule.walkDecls((d) => { if (d.prop.startsWith('--') && rule.selector === '.home' && !KEPT.has(d.prop)) d.remove() })
      rule.walkDecls((d) => {
        d.value = d.value.replace(/var\((--[\w-]+),\s*#[0-9a-f]+\)/gi, 'var($1)').replace(/#[0-9a-f]{3,8}\b/gi, (h) => (named.has(h.toLowerCase()) ? `var(--${named.get(h.toLowerCase())})` : h)).replace(/var\(--fg\)/g, 'var(--ink)')
      })
      if (!rule.nodes.length) rule.remove()
    })
    const played = new Set()
    root.walkDecls(/^animation/, (d) => d.value.split(/[\s,]+/).forEach((w) => played.add(w)))
    root.walkAtRules((a) => { if (/keyframes/.test(a.name) ? !played.has(a.params) : a.nodes && !a.nodes.length) a.remove() })
    root.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove() })
    out += `\n/* ---- ${sheet.split('/').at(-1)}, the rules these components use, with its colours named by token. ---- */\n${root.toString().replace(/\n\s*\n+/g, '\n').trim()}\n`
  }
  return `/* krishraja.com: the site's own styles for the components here. Colours come from tokens.css. */\n${out}\n${own('extra.css')}`
}

export default async (kit) => ({ 'bundle.js': await script(kit), 'bundle.css': await styles(kit) })
