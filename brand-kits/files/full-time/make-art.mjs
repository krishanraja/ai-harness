// Draws the pictures in this folder with Full Time's own code. Nothing here is drawn by hand and no club badge is used.
//
//   node make-art.mjs <a Full Time checkout> <the white wordmark from Drive> <the social kit's frames>
//
// It runs src/lib/pundit-cover.ts, match-seal.ts, match-split.ts and club-colours.ts, and the split board's own rules
// in src/styles.css, for four matches that are on fulltime.fm. BRAND_KIT_PLAYWRIGHT names a node_modules with Playwright.
import { cpSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const [repo, white, frames] = process.argv.slice(2)
if (!process.features.typescript && !process.execArgv.includes('--experimental-strip-types')) {
  const again = spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings', ...process.argv.slice(1)], { stdio: 'inherit' })
  process.exit(again.status ?? 1)
}
const { chromium } = createRequire(join(process.env.BRAND_KIT_PLAYWRIGHT, 'x.js'))('playwright')

/** The product's own modules, copied out so that Node can read their imports. */
const lib = mkdtempSync(join(tmpdir(), 'ft-art-'))
writeFileSync(join(lib, 'package.json'), '{"type":"module"}')
for (const f of ['colour.ts', 'club-colours.ts', 'premier-league.ts', 'match-split.ts', 'match-seal.ts', 'pundit-cover.ts', 'pundit/types.ts']) {
  mkdirSync(dirname(join(lib, f)), { recursive: true })
  writeFileSync(join(lib, f), readFileSync(join(repo, 'src/lib', f), 'utf8').replace(/(\bfrom\s+")(\.{1,2}\/[^"]+?)(")/g, '$1$2.ts$3'))
}
const use = (f) => import(pathToFileURL(join(lib, f)))
const { CLUB_COLOURS, clubColours, clubInks } = await use('club-colours.ts')
const { splitGrounds, clubGrounds, nameEm, weaveInk } = await use('match-split.ts')
const { sealPlate, sealTrack, sealWeave } = await use('match-seal.ts')
const { coverArt, PUNDIT_HUES, COVER_WIDTH, COVER_HEIGHT } = await use('pundit-cover.ts')
const { clubDisplayName } = await use('premier-league.ts')

const PUNDITS = { zen: 'reporter', gaffer: 'gaffer', stats: 'numbers-guy', romantic: 'romantic', doomer: 'doomer', banter: 'wind-up' }
const MATCHES = [
  { key: 'tottenham-coventry', drop: '519f3f12-1f7d-411a-9021-9f128ffd8496', home: 'Tottenham', away: 'Coventry', score: [3, 1] },
  { key: 'crystal-palace-nottm-forest', drop: '4e640fad-e3ea-400e-9e1f-e8481ff9a182', home: 'Crystal Palace', away: "Nott'm Forest", score: [3, 1] },
  { key: 'man-city-sunderland', drop: '18f075fd-3c2b-47d1-b2ed-c1ebda74acd5', home: 'Man City', away: 'Sunderland', score: [5, 3] },
  { key: 'tottenham-aston-villa', drop: '8b7b68ac-9618-49be-b810-da65eeddc21e', home: 'Tottenham', away: 'Aston Villa', score: [2, 3] },
]
const curly = (s) => s.replace(/'/g, '’')

// The clubs, as the board draws them. The book and the component pages read this.
writeFileSync(join(HERE, 'clubs.json'), `${JSON.stringify(Object.keys(CLUB_COLOURS).map((name) => ({ name: curly(name), colours: CLUB_COLOURS[name], grounds: clubGrounds(name), em: nameEm(name) })), null, 1)}\n`)

const sheet = readFileSync(join(repo, 'src/styles.css'), 'utf8')
const split = sheet.slice(sheet.indexOf('/* ---- The split board'), sheet.indexOf('/* ---- Today ---'))
const face = (family, file) => `@font-face{font-family:"${family}";font-weight:300 900;src:url(${pathToFileURL(file)})}`
const css = `${face('Ancizar Serif Variable', process.env.ANCIZAR)}
:root{--pitch-line:transparent;--seal-ground:#14100c;--ink:#f1e9da}*{box-sizing:border-box;margin:0}body{background:transparent}
${split}
.match-split{border:0}
.serif{font-family:"Ancizar Serif Variable";font-weight:760;letter-spacing:-.022em;font-variant-numeric:lining-nums}
.match-seal{position:relative;aspect-ratio:1;overflow:hidden;border-radius:50%;background:var(--seal-ground)}
.match-split-seal{position:absolute}
.match-seal>svg{position:absolute;inset:2%;width:96%;height:96%}
.score{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:.12em;padding-bottom:.07em;line-height:1;letter-spacing:0;color:var(--ink);font-size:calc(var(--seal)*.41)}
.score i{display:block;width:.195em;border-top:.055em solid}`
const seal = (m, cls = '', score = true) => {
  if (!m.score) return `${seal({ ...m, score: [0, 0] }, cls, false).slice(0, -6)}<div class="serif score" style="font-size:calc(var(--seal)*.24)"><span>v</span></div></div>`
  const s = splitGrounds(m.home, m.away)
  const away = s.away.swapped ? { weave: weaveInk(s.away.bg), weaveWidth: 0.42, thread: null, rim: null } : clubInks(m.away)
  return `<div class="match-seal ${cls}"><svg viewBox="0 0 200 200">${sealPlate(m.drop)}${sealWeave({ seed: m.drop, homeGoals: m.score[0], awayGoals: m.score[1], home: clubInks(m.home), away })}${sealTrack()}</svg>${score ? `<div class="serif score"><span>${m.score[0]}</span><i></i><span>${m.score[1]}</span></div>` : ''}</div>`
}
const board = (m, w, h) => { const s = splitGrounds(m.home, m.away); return `<div class="match-split" style="width:${w}px;height:${h}px"><div>${[[m.home, s.home], [m.away, s.away]].map(([n, g]) => `<div class="match-split-half" style="background:${g.bg};color:${g.ink}"><span class="match-split-name serif" style="--em:${nameEm(n).toFixed(2)}">${curly(clubDisplayName(n))}</span></div>`).join('')}${seal(m, 'match-split-seal')}</div></div>` }
const cover = (id, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COVER_WIDTH} ${COVER_HEIGHT}" width="${COVER_WIDTH * 4}" height="${COVER_HEIGHT * 4}" style="display:block;background:${PUNDIT_HUES[id]}">${coverArt(id, { seed: m.drop, homeGoals: m.score[0], awayGoals: m.score[1], homeColours: clubColours(m.home), awayColours: clubColours(m.away) })}</svg>`

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined })
const shot = async (name, body, width, height, scale) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale })
  const at = join(lib, 'page.html'); writeFileSync(at, `<!doctype html><meta charset="utf-8"><style>${css}</style>${body}`)
  await page.goto(pathToFileURL(at).href); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150)
  await page.screenshot({ path: join(HERE, name), omitBackground: true, clip: { x: 0, y: 0, width, height } }); await page.close()
}
const main = MATCHES[0]
for (const [id, name] of Object.entries(PUNDITS)) await shot(`cover-${name}.png`, cover(id, main), 400, 472, 4)
// The same six for no match: the colours the product gives clubs it does not know, and no goals, so nothing in them belongs to anybody's result.
const NEUTRAL = { drop: 'neutral', home: '', away: '', score: [0, 0] }
for (const [id, name] of Object.entries(PUNDITS)) await shot(`cover-${name}-neutral.png`, cover(id, NEUTRAL), 400, 472, 4)
for (const m of MATCHES) await shot(`board-${m.key}.png`, board(m, 1200, 675), 1200, 675, 2)
await shot('board-tall-tottenham-coventry.png', board(main, 540, 675), 540, 675, 3)
await shot('seal-tottenham-coventry.png', `<div style="--seal:500px;width:500px">${seal(main)}</div>`, 500, 500, 3)

// The ring with no score in it, for a template where the score is typed: this match's, and the one the product draws for clubs it holds no colours for.
await shot('seal-ring-tottenham-coventry.png', `<div style="--seal:500px;width:500px">${seal(main, '', false)}</div>`, 500, 500, 3)
await shot('seal-ring-neutral.png', `<div style="--seal:500px;width:500px">${seal({ drop: 'neutral', home: '', away: '', score: [1, 1] }, '', false)}</div>`, 500, 500, 3)

// For the brand book alone: how the rule treats three awkward pairs, and one AI Pundit's cover for the other three matches.
mkdirSync(join(HERE, 'book'), { recursive: true })
for (const [name, home, away] of [['rule-swap', 'Arsenal', 'Liverpool'], ['rule-light', 'Leeds', 'Newcastle'], ['rule-unknown', 'Your club', 'Their club']]) await shot(`book/${name}.png`, board({ drop: name, home, away, score: null }, 900, 506), 900, 506, 1)
for (const m of MATCHES) await shot(`book/gaffer-${m.key}.png`, cover('gaffer', m), 400, 472, 1.5)

// The logo files. The letters are the site's own picture and the white one from Drive; nothing is redrawn or enlarged.
const uri = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`
const letters = join(repo, 'src/assets/full-time-wordmark-trim.png'), mark = join(repo, 'src/assets/full-time-icon-and-favicon.png')
await shot('wordmark-white-1940w.png', `<img src="${uri(white)}" style="position:absolute;left:-30px;top:-850px">`, 1940, 430, 1)
await shot('wordmark-black-1940w.png', `<img src="${uri(white)}" style="position:absolute;left:-30px;top:-850px;filter:brightness(0)">`, 1940, 430, 1)
// The header's own proportions from 768px: a 36px mark, a 10px gap and a wordmark picture 25px tall (src/components/AppHeader.tsx).
// The capitals stand level with the middle of the ball, as they do in the social pictures. They run from row 48 to row 264 of their picture.
const one = 430 / 25
await shot('lockup-green-2731w.png', `<img src="${uri(mark)}" style="position:absolute;left:0;top:0;width:${36 * one}px"><img src="${uri(letters)}" style="position:absolute;left:${46 * one}px;top:${Math.round(18 * one - (48 + 264) / 2)}px">`, 2731, 619, 1)

// The podcast cover half as large again, by the website's own rule in scripts/generate-brand-images.mjs: the mark from its vector, and the wordmark picture still under its true size.
const sharp = createRequire(join(repo, 'package.json'))('sharp')
const ball = await sharp(await sharp(join(repo, 'src/assets/full-time-mark.svg'), { density: 216 }).resize(3000, 3000).png().toBuffer()).trim().resize({ width: 1800 }).png().toBuffer()
const word = await sharp(letters).trim().resize({ width: 1800 }).png().toBuffer()
await sharp({ create: { width: 3000, height: 3000, channels: 3, background: '#15110d' } }).composite([{ input: ball, left: 600, top: 368 }, { input: word, left: 600, top: 2378 }]).removeAlpha().png({ compressionLevel: 9 }).toFile(join(HERE, 'podcast-cover-3000.png'))

// The approved social pictures, copied from the growth engine’s own render of its kit.
const NAMES = { 'take-first-zen': 'clip-opening-reporter-1080x1920', 'take-first-gaffer': 'clip-opening-gaffer-1080x1920', 'take-first-stats': 'clip-opening-numbers-guy-1080x1920', 'take-first-romantic': 'clip-opening-romantic-1080x1920', 'take-first-doomer': 'clip-opening-doomer-1080x1920', 'take-first-banter': 'clip-opening-wind-up-1080x1920', 'take-first-variant-cut': 'clip-opening-two-pundits-1080x1920', 'take-mid': 'clip-middle-1080x1920', 'take-first-safe': 'clip-safe-area-1080x1920', 'end-card': 'end-card-1080x1920', morning: 'morning-card-1080x1350', row: 'pundit-v-pundit-1080x1350', share: 'social-share-card-1200x630', thumb: 'thumbnail-1280x720' }
if (frames) for (const f of readdirSync(frames)) { const id = /social-kit-(.+)_v3\.png$/.exec(f)?.[1]; if (NAMES[id]) cpSync(join(frames, f), join(HERE, `${NAMES[id]}.png`)) }
await browser.close()
for (const f of readdirSync(HERE).filter((x) => x.endsWith('.png'))) console.log(f, statSync(join(HERE, f)).size)
