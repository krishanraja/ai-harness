// What Legibility's maker page is made of. The verdict, the headline, the advice, the rule that says which evidence can go with which verdict,
// and the barcode are the product's own files.
import { readFileSync } from 'node:fs'
import { siteRules } from '../../../scripts/brand-kit/components.mjs'

const kit = (f) => readFileSync(new URL(`../../components/legibility/${f}`, import.meta.url), 'utf8')
const FILES = ['lib/api/check-result.ts', 'lib/api/markup-evidence.ts', 'lib/api/readability.ts', 'lib/api/cohort.ts', 'content/reasons.ts', 'lib/code128.ts', 'components/site/Barcode.tsx'].map((f) => `src/${f}`)
/** The sentences the free check answers with when it could not read the page. They stand inside one function of the route, so they are taken out of it. */
const answers = (route) => { const own = route.slice(route.indexOf('function failure(')), all = [...own.matchAll(/\[\s*"(robots_disallowed|timeout|error)",\s*"([^"]+)",?\s*\]/g)].map((m) => [m[2], m[1]]); if (all.length !== 6) throw new Error(`the check answers with ${all.length} sentences when it cannot read a page, and this maker knows six`); return all }

export default async function legibility({ source, hex, own, picture }) {
  const mark = (ground) => `data:image/svg+xml;base64,${picture(`logos/legibility-mark-${ground}.svg`).toString('base64')}`
  return {
    title: 'Make a Legibility picture',
    says: 'Run the free check on legibility.io and copy the address, the time and the evidence. This page works out the verdict, the headline and the barcode by the check’s own rules, and it draws nothing the check could not have said. It works without the internet and sends nothing anywhere.',
    foot: 'The verdict, the advice and the barcode come from the website’s own code. Each barcode is read back before a picture is saved. For Legibility’s own work only.',
    files: Object.fromEntries(await Promise.all(FILES.map(async (f) => [f, await source.text(f)]))),
    stand: {
      // The check on the server also reads whole pages and validates whole answers. This page does neither.
      'site/src/lib/api/initial-markup': 'export const initialMarkup = () => { throw new Error("this page reads no websites") }',
      'zod/mini': `const p = new Proxy(function () {}, { get: () => p, apply: () => p }); export { ${['strictObject', 'string', 'maxLength', 'minLength', 'boolean', 'nullable', 'enum', 'regex', 'optional', 'int', 'gte', 'lte', 'iso', 'literal'].map((n) => `p as ${n}`).join(', ')} }`,
      'site/src/config/product': 'export const APP_ORIGIN = "https://legibility.io"', 'site/src/content/hubs': 'export const WHY_HUB = {}',
    },
    data: { answers: answers(await source.text('src/routes/api/check.ts')), mark: { gold: mark('on-colour-gold'), ink: mark('on-dark') } },
    css: `${kit('bundle.css').replace(/@font-face\{[^}]*\}/g, '').replace('{{site}}', await siteRules(JSON.parse(kit('set.json')), source))}\n${own('card.css')}`,
    theme: { ground: hex('white'), ink: hex('ink'), soft: hex('stone'), line: hex('ink'), field: hex('white'), act: hex('ink'), 'on-act': hex('white'), error: hex('destructive'), font: '"Encode Sans",sans-serif', title: '850 clamp(38px,5vw,64px)/1.04 "Encode Sans"', tight: '-.04em' },
    pieces: ['A post with the result of a check', 'The result, wide', 'A post about one finding'],
  }
}
