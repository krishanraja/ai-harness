// Bundles the website's own scale, reading, citation, votes, days and badge with the pieces in src/index.tsx. Needs esbuild.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const NAMES = ['Headline', 'Button', 'Link', 'Field', 'Notice', 'Row', 'Scale', 'Reading', 'CitationBand', 'VoteChart', 'SevenDays', 'Badge', 'Header', 'PhoneBar', 'Footer']
const SHARED = 'supabase/functions/_shared/'
const SITE = [
  ...['scale/scale.tsx', 'scale/icons.tsx', 'scale/zones.ts', 'reading/ReadingHero.tsx', 'reading/CitationBand.tsx', 'reading/VoteChart.tsx', 'RecentReadings.tsx', 'Dates.tsx'].map((f) => `src/components/${f}`),
  ...['citation.ts', 'format.ts', 'types.ts', 'readingCopy.ts'].map((f) => `src/lib/${f}`),
  ...['calculation', 'fwi-method', 'reading', 'published', 'publication', 'source-health', 'input-names', 'job-search'].map((f) => `${SHARED}${f}.ts`),
]

/** The badge's own drawing code: everything in embed.js but the part that fetches the number and finds the page's badges. */
function badge(js) {
  const from = js.indexOf('  var SITE = '), to = js.indexOf('  function init()')
  if (from < 0 || to < from) throw new Error('public/embed.js is no longer laid out the way this bundle reads it')
  return `${js.slice(from, to)}\nexport { render }\n`
}

export default async function bundle({ dir, source, need, own }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-bundle-'))
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    for (const f of SITE) put(f, await source.text(f))
    put('site/badge.js', badge(await source.text('public/embed.js')))
    put('site/react.js', 'module.exports = window.React\n')
    put('kit/example.json', JSON.stringify(JSON.parse(readFileSync(join(dir, '../../files/pulse/reading-2026-12-27.json'), 'utf8')).data))
    const word = readFileSync(join(dir, '../../files/pulse/fractionl-wordmark.svg'), 'utf8'), box = /viewBox="([^"]+)"/.exec(word)[1]
    put('kit/wordmark.json', JSON.stringify({ box, paths: [...word.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]) }))
    const built = await need('esbuild').build({
      entryPoints: [put('kit/index.tsx', own('src/index.tsx'))], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: '__pulse',
      target: 'es2020', charset: 'utf8', legalComments: 'none', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}',
      plugins: [{ name: 'site', setup(b) {
        b.onResolve({ filter: /^react$/ }, () => ({ path: join(work, 'site/react.js') }))
        b.onResolve({ filter: /^@\// }, (a) => {
          const f = SITE.find((x) => x.replace(/\.tsx?$/, '') === `src/${a.path.slice(2)}`)
          return f ? { path: join(work, f) } : { errors: [{ text: `${a.path} is not one of the site's files this kit takes` }] }
        })
      } }],
    })
    const list = JSON.stringify({ format: 4, namespace: 'Pulse', components: NAMES.map((name) => ({ name })) })
    return { 'bundle.js': `/* @ds-bundle: ${list} */\n(() => { const React = window.React;\n${built.outputFiles[0].text}\nwindow.Pulse = __pulse; })();\n` }
  } finally { rmSync(work, { recursive: true, force: true }) }
}
