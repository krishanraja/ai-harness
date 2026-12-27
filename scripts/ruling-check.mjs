#!/usr/bin/env node
/**
 * Check the ruling lines on commits against what Krish typed or chose. Krish
 * chose on 26 December 2026 that this be built
 * (docs/proposals/2026-12-26-closing-the-loops-amended.md).
 *
 *   node scripts/ruling-check.mjs --owed [--since 2026-12-12] [--range base..head] [--json]
 *   node scripts/ruling-check.mjs --record <file>
 *   node scripts/ruling-check.mjs --check --base <commit> [--head <commit>]
 *
 * --owed lists the ruling lines nobody has checked, and the sessions to open.
 * --record adds one row for each finding to state/ruling-attestations.jsonl.
 * Only lines on main can be recorded, because a branch's commits disappear when
 * it is joined into one.
 * --check refuses a change that alters a row, adds one beside other work, or adds
 * one that git contradicts.
 *
 * It opens no session, calls no model, uses no network and sends nothing. The
 * guide and the prompt of the session that reads are in docs/harness/ruling-check.md.
 *
 * Exit 0 when it answered, 2 when it refused.
 */

import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ATTESTATIONS, LOG_FORMAT, authorsIn, changeProblems, fileAt, owed, parseRows, renderOwed, rowsFrom, rulingsInLog, usableRows } from './lib/ruling-check.mjs'
import { insideRepository } from './lib/inside-repository.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const FLAGS = { '--owed': 'owed', '--check': 'check', '--json': 'json' }
const VALUES = { '--record': 'record', '--since': 'since', '--range': 'range', '--base': 'base', '--head': 'head' }
const REF = '[\\w][\\w./^~-]*'

export function parseArgs(argv) {
  const o = { head: 'HEAD' }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] in FLAGS) { o[FLAGS[argv[i]]] = true; continue }
    if (!(argv[i] in VALUES)) throw new Error(`The only options are ${[...Object.keys(FLAGS), ...Object.keys(VALUES)].join(', ')}.`)
    if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new Error(`${argv[i]} needs a value.`)
    o[VALUES[argv[i]]] = argv[++i]
  }
  if ([o.owed, o.record, o.check].filter(Boolean).length !== 1) throw new Error('Give exactly one of --owed, --record <file> and --check.')
  if (o.record && o.range) throw new Error('--range goes with --owed. Only a ruling line on main can be recorded as checked.')
  if (o.since && !/^\d{4}-\d{2}-\d{2}$/.test(o.since)) throw new Error('--since is a day, such as 2026-12-12.')
  if (o.range && !new RegExp(`^${REF}\\.\\.${REF}$`).test(o.range)) throw new Error('--range is two commits, such as origin/main..HEAD.')
  if (o.check && ![o.base, o.head].every((r) => new RegExp(`^${REF}$`).test(r || ''))) throw new Error('--check needs --base <commit>.')
  return o
}

const git = (...args) => execFileSync('git', args, { cwd: HARNESS, encoding: 'utf8', maxBuffer: 1 << 28 })

const logOf = (range) => git('log', `--format=${LOG_FORMAT}`, range, '--')

const refuse = (lines) => { for (const l of [lines].flat()) console.error(l); process.exit(2) }

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  let o
  try { o = parseArgs(process.argv.slice(2)) } catch (e) { refuse(e.message) }
  if (git('rev-parse', '--is-shallow-repository').trim() === 'true') console.error('This checkout holds only part of the history, so older ruling lines are missing here. Run "git fetch --unshallow origin" first.')
  if (o.check) {
    const problems = changeProblems({ before: fileAt(o.base, git), after: fileAt(o.head, git), files: git('diff', '--name-only', o.base, o.head).split('\n').filter(Boolean), history: rulingsInLog(logOf(o.base)), authors: authorsIn(logOf(`${o.base}..${o.head}`)) })
    if (problems.length) refuse(problems)
    console.log(`${ATTESTATIONS} only gained rows, or did not change.`)
    process.exit(0)
  }
  if (o.record && insideRepository(o.record, HARNESS)) refuse('The findings file is inside a repository. Keep it in a temporary folder outside every repository.')
  const main = logOf('origin/main')
  // A branch is read on top of main, never instead of it: its lines are often copies of older ones.
  const byId = rulingsInLog((o.range ? logOf(o.range) + '\n' : '') + main)
  const path = join(HARNESS, ATTESTATIONS)
  const text = existsSync(path) ? readFileSync(path, 'utf8') : ''
  let rows
  try { rows = parseRows(text) } catch (e) { refuse(e.message) }
  if (o.owed) {
    const { rows: counted, ignored } = usableRows(rows, rulingsInLog(main))
    const result = owed(byId, counted, { since: o.since, ignored })
    process.stdout.write(o.json ? JSON.stringify(result, null, 2) + '\n' : renderOwed(result))
  } else {
    let input
    // The parser's own message can quote the file, so it is never shown.
    try { input = JSON.parse(readFileSync(o.record, 'utf8')) } catch { refuse('The findings file could not be read as JSON.') }
    const { rows: added, problems } = rowsFrom(input, byId, { running: process.env.CLAUDE_CODE_REMOTE_SESSION_ID || null })
    if (problems.length) refuse(['The findings file was refused and nothing was recorded.', ...problems])
    appendFileSync(path, (text && !text.endsWith('\n') ? '\n' : '') + added.map((r) => JSON.stringify(r) + '\n').join(''))
    const count = (verdict) => added.filter((r) => r.verdict === verdict).length
    console.log(`Recorded ${added.length} in ${ATTESTATIONS}. Matched: ${count('matched')}. Not found: ${count('not found')}. Could not read: ${count('could not read')}.`)
  }
}
