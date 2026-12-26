#!/usr/bin/env node
/**
 * Count the corrections in a sample of Krish's work sessions that no tool
 * recorded. Krish asked for it himself on 26 December 2026: it is the second of
 * his four choices recorded in docs/proposals/2026-12-26-closing-the-loops.md,
 * and its terms are section 3 of contract/closing-the-loops.md. It runs twice
 * in one weekly job: once to say which sessions may be read, and once to count
 * what was found.
 *
 *   node scripts/session-sample.mjs --plan <file> [--size 20]
 *   node scripts/session-sample.mjs --report <file> [--size 20] [--json] [--out <file>]
 *
 * Give --report the size --plan was given, so that it can check which sessions
 * the plan chose. Both files live outside every repository. It reads no transcript, calls no
 * model, uses no network and sends nothing. The guide, the file format and the
 * prompt of the weekly job are in docs/harness/session-sample.md.
 *
 * Exit 0 when it answered, 2 when it refused the request or the input.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDocuments } from './lib/recall.mjs'
import { SEARCHED, count, inputProblems, insideRepository, loadRegistry, plan, renderCount, renderPlan } from './lib/session-sample.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const VALUES = { '--plan': 'plan', '--report': 'report', '--out': 'out', '--size': 'size' }

export function parseArgs(argv) {
  const o = { json: false, size: 20 }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') { o.json = true; continue }
    if (!(argv[i] in VALUES)) throw new Error('The only options are --plan, --report, --size, --json and --out.')
    if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error(`${argv[i]} needs a value.`)
    o[VALUES[argv[i]]] = argv[++i]
  }
  o.size = Number(o.size)
  if (!o.plan === !o.report) throw new Error('Give either --plan <file> or --report <file>.')
  if (!Number.isInteger(o.size) || o.size < 1 || o.size > 100) throw new Error('--size is a whole number from 1 to 100.')
  return o
}

const refuse = (lines) => { for (const l of [lines].flat()) console.error(l); process.exit(2) }

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  let o
  try { o = parseArgs(process.argv.slice(2)) } catch (e) { refuse(e.message) }
  const file = o.plan || o.report
  if (insideRepository(file, HARNESS)) refuse('The sample file is inside a repository. Keep it in a temporary folder outside every repository.')
  if (o.out && insideRepository(o.out, HARNESS)) refuse('This never writes inside a repository. Give --out a path in a temporary folder.')
  let input
  // The parser's own message can quote the file, so it is never shown.
  try { input = JSON.parse(readFileSync(file, 'utf8')) } catch { refuse('The sample file could not be read as JSON.') }
  const registry = loadRegistry(HARNESS)
  const problems = inputProblems(input, registry, { reading: !!o.report })
  if (problems.length) refuse(['The sample file was refused and nothing was counted.', ...problems])
  const result = o.plan ? plan(input, registry, o.size) : count(input, registry, loadDocuments(HARNESS, SEARCHED), o.size)
  const text = o.json ? JSON.stringify(result, null, 2) + '\n' : o.plan ? renderPlan(result) : renderCount(result)
  if (o.out) writeFileSync(o.out, text)
  process.stdout.write(text)
}
