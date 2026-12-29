// Bundles the pieces in src/index.tsx for a page that already has React. Needs esbuild.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['Mark', 'Logo', 'Headline', 'Button', 'Link', 'Section', 'Row', 'Meter', 'Move', 'Segments', 'Chips', 'Slider', 'Notice', 'Rail', 'Dock', 'PhoneBar', 'ShareCard']

export default async function bundle({ need, own }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-'))
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    put('react.js', 'module.exports = window.React\n')
    const name = /<path fill="[^"]+" transform="([^"]+)" d="([^"]+)"\/>/.exec(own('../../files/control-centre/control-centre-logo.svg'))
    put('drawing.ts', `export const at = ${JSON.stringify(name[1])}\nexport const letters = ${JSON.stringify(name[2])}\n`)
    const built = await need('esbuild').build({
      entryPoints: [put('index.tsx', own('src/index.tsx'))], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: '__controlCentre',
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}',
      plugins: [{ name: 'react', setup(b) { b.onResolve({ filter: /^react$/ }, () => ({ path: join(work, 'react.js') })) } }],
    })
    const list = JSON.stringify({ format: 4, namespace: 'ControlCentre', components: NAMES.map((n) => ({ name: n })) })
    return { 'bundle.js': `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.ControlCentre = __controlCentre; })();\n` }
  } finally { rmSync(work, { recursive: true, force: true }) }
}
