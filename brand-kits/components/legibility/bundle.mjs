// Bundles the website's own barcode and mark with the pieces in src/index.tsx. Needs esbuild.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['Header', 'Footer', 'Band', 'Headline', 'Button', 'Link', 'Barcode', 'Mark', 'CheckForm', 'ResultCard', 'Figure', 'Plans', 'Plan', 'Questions', 'Facts', 'Rows', 'Row', 'CodeBlock', 'Field', 'Notice']
const SITE = { '@/lib/code128': 'src/lib/code128.ts', '@/components/site/Barcode': 'src/components/site/Barcode.tsx', '@/components/site/Mark': 'src/components/site/Mark.tsx' }

export default async function bundle({ source, need, own, file }) {
  const word = await file('Logos/legibility-wordmark-on-light-1715w.png'), work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-')), at = new Map()
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    for (const [name, f] of Object.entries(SITE)) at.set(name, put(f, await source.text(f)))
    const built = await need('esbuild').build({
      entryPoints: [put('kit/index.tsx', own('src/index.tsx').replace(/\{\{file ([^}]+)\}\}/, () => word))], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: '__lg',
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}',
      plugins: [{ name: 'site', setup(b) { b.onResolve({ filter: /^@\// }, (a) => (at.has(a.path) ? { path: at.get(a.path) } : { errors: [{ text: `${a.path} is not one of the site's files this kit takes` }] })) } }],
    })
    const list = JSON.stringify({ format: 4, namespace: 'Legibility', components: NAMES.map((name) => ({ name })) })
    return { 'bundle.js': `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.Legibility = __lg; })();\n` }
  } finally { rmSync(work, { recursive: true, force: true }) }
}
