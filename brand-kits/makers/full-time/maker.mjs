// What Full Time's maker page is made of. The two social pictures are drawn by the approved social kit exactly as it is locked, and the board, the
// ring and the covers by the website's own files. No club badge is taken: the files that would draw one are replaced by nothing.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { siteRules } from '../../../scripts/brand-kit/components.mjs'

const kit = (f) => readFileSync(new URL(`../../components/full-time/${f}`, import.meta.url), 'utf8'), clubs = JSON.parse(readFileSync(new URL('../../files/full-time/clubs.json', import.meta.url), 'utf8'))
const SITE = ['components/MatchSplit.tsx', 'components/MatchSeal.tsx', ...['match-split', 'match-seal', 'pundit-cover', 'club-colours', 'colour', 'premier-league', 'pundit/types'].map((f) => `lib/${f}.ts`)].map((f) => `src/${f}`)
const SOCIAL = 'brand/social-kit/', one = (text, re, what) => { const m = re.exec(text); if (!m) throw new Error(`the social kit's render.js has no ${what} where it was`); return m[1] }

export default async function fullTime({ source, hex, own, recipe }) {
  const social = (f) => source.text({ repo: 'growth', path: SOCIAL + f }), lock = JSON.parse(await social('LOCK.json'))
  for (const [f, sum] of Object.entries(lock.files)) if (createHash('sha256').update((await social(f)).replace(/\r\n/g, '\n')).digest('hex') !== sum) throw new Error(`${f} is not the approved social kit, revision ${lock.revision}`)
  const slots = JSON.parse(await social('slots.json')), render = await social('render.js'), sheet = one(render, /const CSS = `\n([\s\S]*?)\/\* board \*\//, 'styles')
  const logo = (await source.file({ path: lock.logo.file, sha256: lock.logo.sha256 })).bytes
  // The approved pictures' own styles, kept to those pictures: the site's serif is set a little differently from theirs.
  const vars = one(sheet, /:root\{([\s\S]*?)\}\n/, 'colours'), rules = sheet.slice(sheet.indexOf('.it{')).trim().split('}').filter((r) => r.trim()).map((r) => { const [sel, body] = r.trim().split('{'); return `${sel.split(',').map((s) => `.social ${s.trim()}`).join(',')}{${body}}` })
  const now = new Set(recipe.asides[0].colours.map((c) => c.name))
  return {
    title: 'Make a Full Time picture',
    says: 'Choose the two clubs and say how the match ended. This page works out the colours, the ring, the covers and the day, and it draws nothing it cannot check. It works without the internet and sends nothing anywhere.',
    foot: 'The board, the ring and the covers are drawn by the website’s own code, and the two posts by the approved social designs. No club badge is used, and none may be added. For Full Time’s own work only.',
    files: {
      ...Object.fromEntries(await Promise.all(SITE.map(async (f) => [f, await source.text(f)]))),
      'social/templates.js': `export default () => {\n${await social('templates.js')}\n}\n`,
      'social/check.js': `export default ${one(render, /function (checkArt[\s\S]*?\n\})\n/, 'check').replace(/^/, 'function ')}\nexport const BANNED = ${one(render, /const BANNED = (\[.*\]);/, 'list of banned words')}\n`,
    },
    stand: {
      '@tanstack/react-router': 'export const useHydrated = () => true',
      'site/src/lib/utils': 'export const cn = (...all) => all.filter((x) => typeof x === "string").join(" "); export const curly = (s) => s.replace(/\'/g, "\\u2019")',
      'site/src/components/ClubCrest': 'export const ClubCrest = () => null',
      'site/src/components/CrestDisc': 'export const CrestDisc = () => null',
    },
    data: { cta: slots.cta, example: slots.matches.tc, quote: slots.posts.take_first_zen.quote, drop: '519f3f12-1f7d-411a-9021-9f128ffd8496', clubs: clubs.map((c) => c.name).filter((n) => now.has(n)), mark: `data:image/png;base64,${logo.toString('base64')}` },
    css: `${kit('bundle.css').replace(/@font-face\{[^}]*\}/g, '').replace('{{site}}', await siteRules(JSON.parse(kit('set.json')), source))}
.social{${vars}}.social *{box-sizing:border-box;margin:0;padding:0}
${rules.join('\n')}
${own('board.css')}`,
    theme: { ground: hex('ground'), ink: hex('ink'), soft: hex('ink-2'), line: hex('ink-3'), field: hex('raise'), act: hex('ink'), 'on-act': hex('ground'), error: hex('error'), font: '"Schibsted Grotesk",sans-serif', title: '760 clamp(40px,6vw,72px)/.95 "Ancizar Serif",serif', tight: '-.022em', scheme: 'dark' },
    pieces: ['A post for the day after a match', 'The opening of a clip', 'The two clubs, wide', 'The two clubs, tall'],
  }
}
