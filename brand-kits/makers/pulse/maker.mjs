// What Pulse's maker page is made of. The scale, the reading, the citation and the arithmetic are the website's own files.
import { readFileSync } from 'node:fs'
import { siteRules } from '../../../scripts/brand-kit/components.mjs'

const read = (f) => JSON.parse(readFileSync(new URL(`../../files/pulse/${f}`, import.meta.url), 'utf8')), kit = (f) => readFileSync(new URL(`../../components/pulse/${f}`, import.meta.url), 'utf8')
const SHARED = 'supabase/functions/_shared/'
const FILES = [
  ...['scale/scale.tsx', 'scale/icons.tsx', 'scale/zones.ts', 'reading/ReadingHero.tsx', 'Dates.tsx'].map((f) => `src/components/${f}`),
  ...['format.ts', 'types.ts', 'readingCopy.ts'].map((f) => `src/lib/${f}`),
  ...['calculation', 'fwi-method', 'reading', 'published', 'publication', 'source-health', 'input-names', 'job-search', 'role-windows', 'ordered-rows'].map((f) => `${SHARED}${f}.ts`),
]

export default async function pulse({ source, hex, own }) {
  const reading = read('reading-2026-12-27.json').data, trace = read('trace-2026-10-26-to-2026-12-27.json').days, roles = read('roles-2026-12-27.json')
  const css = kit('bundle.css').replace('{{site}}', await siteRules(JSON.parse(kit('set.json')), source))
  return {
    title: 'Make a Pulse picture',
    says: 'Copy the figures of one day from pulse.fractionl.ai. This page works out the level, the shape, the place on the scale, the ticks and the citation, and it draws nothing it cannot check. It works without the internet and sends nothing anywhere.',
    foot: 'The scale, the reading and the citation are drawn by the website’s own code. For Pulse by Fractionl’s own work only.',
    files: Object.fromEntries(await Promise.all(FILES.map(async (f) => [f, await source.text(f)]))),
    data: { link: reading.receipt.link, days: reading.days, delta: reading.today.delta30d, trace, roles },
    css: `${css}\n${own('card.css')}`,
    theme: { ground: hex('paper'), ink: hex('ink'), soft: hex('ink-soft'), line: hex('ink'), field: hex('field'), act: hex('ink'), 'on-act': hex('paper'), error: hex('red'), font: 'B612,Overpass,sans-serif', title: '700 clamp(36px,5vw,56px)/1 B612,sans-serif', tight: '-.042em' },
    pieces: ['A post with one day’s reading', 'A wide picture of the scale', 'A square post with the citation', 'A post about one role'],
  }
}
