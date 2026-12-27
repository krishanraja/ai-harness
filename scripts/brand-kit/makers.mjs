#!/usr/bin/env node
/**
 * Uses a finished maker page the way a person would: opens the file with no internet, fills in the boxes, saves the picture and looks at what came out.
 *
 *   node scripts/brand-kit/makers.mjs <maker page.html> --spec brand-kits/used/<brand>.mjs [--shots <folder>] [--only <words in a case's name>] [--from <n>] [--to <n>]
 *
 * "maker" in the brand's list holds: draw, cases that must come out as a picture; refuse, cases that must not, with the reason a person must be
 * given; and seen, a function that runs inside the page and says what is wrong with a picture. A case is { says, piece, set, why, now, save }.
 * "save" is false for a case that is only drawn and looked at. Saving takes about a second.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sizeOf } from './lib/picture.mjs'

export async function makers(file, { spec, shots, only, from = 0, to = Infinity, log = () => {} }) {
  const { chromium } = createRequire(join(resolve(process.env.BRAND_KIT_PLAYWRIGHT ?? 'node_modules'), 'x.js'))('playwright')
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }), faults = [], count = { drawn: 0, saved: 0, refused: 0 }
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, offline: true }), tab = await context.newPage(), asked = []
    tab.on('pageerror', (e) => faults.push(`the page: ${String(e).slice(0, 200)}`)); tab.on('request', (r) => { if (!/^(file|data|blob|about):/.test(r.url())) asked.push(r.url().slice(0, 80)) })
    if (spec.maker.now) await tab.addInitScript((t) => { globalThis.makerNow = t }, spec.maker.now)
    const open = async () => { await tab.goto(pathToFileURL(resolve(file)).href); await tab.waitForFunction(() => document.documentElement.dataset.ready === 'yes', null, { timeout: 20_000 }) }
    await open()
    if (shots) { mkdirSync(shots, { recursive: true }); await tab.screenshot({ path: join(shots, 'page-empty.png') }) }
    const pieces = await tab.evaluate(() => maker.pieces), all = [...pieces.map((p) => ({ says: `the example of ${p.id}`, piece: p.id, set: null })), ...(await spec.maker.draw?.(pieces) ?? []), ...(spec.maker.refuse ?? []).map((c) => ({ ...c, refuse: true }))].slice(from, to).filter((c) => !only || c.says.includes(only))
    for (const [i, c] of all.entries()) {
      const said = await tab.evaluate(({ piece, set }) => maker.set(piece, set ?? maker.example(piece)), c), p = pieces.find((x) => x.id === c.piece)
      if (c.refuse) { count.refused++; if (!said.length) faults.push(`${c.says}: was drawn, and must not be`); else if (c.why && !said.some((s) => c.why.test(s))) faults.push(`${c.says}: was refused for another reason: ${said.join(' ')}`); else if (shots) log(`refused: ${c.says}: ${said[0]}`); continue }
      if (said.length) { faults.push(`${c.says}: was refused: ${said.join(' ')}`); continue }
      count.drawn++
      if (spec.maker.seen) for (const f of await tab.evaluate(`(${spec.maker.seen})(document.querySelector('iframe').contentDocument, ${JSON.stringify(c)}, maker.alt())`)) faults.push(`${c.says}: ${f}`)
      if (c.save === false) continue
      const got = await tab.evaluate(() => maker.make())
      if (got.bad) { faults.push(`${c.says}: was not saved: ${got.bad.join(' ')}`); continue }
      const png = Buffer.from(got.png, 'base64'), is = sizeOf(png); count.saved++
      if (is.width !== p.width || is.height !== p.height) faults.push(`${c.says}: is ${is.width} by ${is.height}, not ${p.width} by ${p.height}`)
      if (shots) writeFileSync(join(shots, `${String(from + i).padStart(3, '0')}-${c.says.replace(/[^\w]+/g, '-').slice(0, 50)}.png`), png)
    }
    if (shots) {
      const example = () => tab.evaluate(() => maker.set(maker.pieces[0].id, maker.example(maker.pieces[0].id)))
      await example(); await tab.screenshot({ path: join(shots, 'page-full.png'), fullPage: true })
      await tab.setViewportSize({ width: 390, height: 844 }); await open(); await example(); await tab.screenshot({ path: join(shots, 'page-phone.png'), fullPage: true })
    }
    if (asked.length) faults.push(`the page asked the internet for ${[...new Set(asked)].join(', ')}`)
  } finally { await browser.close() }
  log(`${basename(file)}: ${count.drawn} drawn, ${count.saved} of them saved, ${count.refused} that must be refused: ${faults.length} faults`)
  return faults
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1] }
  const spec = flag('spec'), shots = flag('shots'), only = flag('only'), from = Number(flag('from') ?? 0), to = Number(flag('to') ?? Infinity)
  if (args.length !== 1 || !spec) { console.error('usage: makers.mjs <maker page.html> --spec <brand.mjs> [--shots <folder>] [--only <words>] [--from <n>] [--to <n>]'); process.exitCode = 2 } else {
    const faults = await makers(args[0], { spec: (await import(pathToFileURL(resolve(spec)).href)).default, shots, only, from, to, log: console.log })
    for (const f of faults.slice(0, 40)) console.log(`  ${f}`)
    process.exitCode = faults.length ? 1 : 0
  }
}
