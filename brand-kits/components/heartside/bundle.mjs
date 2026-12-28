// Bundles the pieces in src/index.tsx with the shop's own drawing of Buddy and a small copy of the mark. Needs esbuild.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['Headline', 'Button', 'Link', 'Field', 'Row', 'Chip', 'GiftCard', 'NoteCard', 'ReplyBubble', 'OfferStrip', 'SocialCard', 'EndCard']

export default async function bundle({ need, own, data }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-'))
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    put('react.js', 'module.exports = window.React\n')
    put('pictures.ts', `export const mark = ${JSON.stringify(await data('Icons/icon-192.png'))}\nexport const buddy = ${JSON.stringify(await data('Shapes/heartside-buddy-on-light.svg'))}\n`)
    const built = await need('esbuild').build({
      entryPoints: [put('index.tsx', own('src/index.tsx'))], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: '__heartside',
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}',
      plugins: [{ name: 'react', setup(b) { b.onResolve({ filter: /^react$/ }, () => ({ path: join(work, 'react.js') })) } }],
    })
    const list = JSON.stringify({ format: 4, namespace: 'Heartside', components: NAMES.map((name) => ({ name })) })
    return { 'bundle.js': `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.Heartside = __heartside; })();\n` }
  } finally { rmSync(work, { recursive: true, force: true }) }
}
