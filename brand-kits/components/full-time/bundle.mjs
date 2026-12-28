// Bundles the website's own board, seal and cover with the pieces in src/index.tsx. Needs esbuild.
// Club badges are left out here: the two files that would draw one are replaced by nothing.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['SplitBoard', 'MatchSeal', 'PunditCover', 'PunditPicker', 'PlayButton', 'Progress', 'MiniPlayer', 'FullPlayer', 'Headline', 'Button', 'Link', 'Rows', 'Row', 'Field', 'Notice', 'TabBar']
const SITE = ['components/MatchSplit.tsx', 'components/MatchSeal.tsx', 'components/PunditCover.tsx', 'components/TransportGlyphs.tsx', 'components/PersonalitySelector.tsx', 'lib/match-split.ts', 'lib/match-seal.ts', 'lib/pundit-cover.ts', 'lib/club-colours.ts', 'lib/colour.ts', 'lib/premier-league.ts', 'lib/pundit/types.ts']
const STAND_INS = {
  react: 'const R = window.React; export const memo = R.memo, useMemo = R.useMemo, useId = R.useId, useState = R.useState; export default R',
  '@tanstack/react-router': 'export const useHydrated = () => true',
  'lib/utils': 'export const cn = (...all) => all.filter((x) => typeof x === "string").join(" "); export const curly = (s) => s.replace(/\'/g, "\\u2019")',
  'components/ClubCrest': 'export const ClubCrest = () => null',
  'components/CrestDisc': 'export const CrestDisc = () => null',
}

export default async function bundle({ source, need, own }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-')), at = new Map()
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    for (const f of SITE) at.set(f.replace(/\.tsx?$/, ''), put(f, await source.text(`src/${f}`)))
    for (const [name, text] of Object.entries(STAND_INS)) at.set(name, put(`stand-ins/${name.replace(/\W/g, '-')}.js`, text))
    const built = await need('esbuild').build({
      entryPoints: [put('components/kit.tsx', own('src/index.tsx'))], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: '__ft', minifySyntax: true, minifyWhitespace: true,
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}',
      plugins: [{ name: 'site', setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => {
          if (a.kind === 'entry-point') return
          const near = a.path.startsWith('.') ? join(dirname(a.importer), a.path).slice(work.length + 1) : a.path.replace(/^@\//, '')
          return at.has(near) ? { path: at.get(near), sideEffects: false } : { errors: [{ text: `${a.path} is not one of the site's files this kit takes` }] }
        })
      } }],
    })
    const list = JSON.stringify({ format: 4, namespace: 'FullTime', components: NAMES.map((name) => ({ name })) })
    return { 'bundle.js': `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.FullTime = __ft; })();\n` }
  } finally { rmSync(work, { recursive: true, force: true }) }
}
