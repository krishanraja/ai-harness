#!/usr/bin/env node
/**
 * The table "Where each term stands" in contract/closing-the-loops.md is held
 * to what this repository can see for itself. A row that says a part is not
 * built fails here once the part exists, and a row that says it is built fails
 * when it does not. A row this repository cannot check must say where its
 * state is read and must claim no date. The first rows of 26 December 2026 must stay in the history,
 * each with the day it stopped being true. No network and no model.
 */

import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const FILE = 'contract/closing-the-loops.md'
export const STATES = ['built', 'not built', 'read elsewhere']
export const NOT_CHECKED = 'not checked here'

/** What this repository can check for itself: the start of a row's first cell, and whether the part exists. */
export const CHECKS = [
  { part: 'A search over the public record', files: ['scripts/recall.mjs', 'scripts/lib/recall.mjs', 'scripts/test-recall.mjs', 'evals/recall-cases.jsonl', 'docs/harness/recall.md'] },
  { part: 'The judge panel reads the code of a fix', built: (root) => readFileSync(join(root, 'scripts/judge.mjs'), 'utf8').includes('auditor-fix-code-is-judged') },
  { part: 'The count that holds the weekly sample', files: ['scripts/session-sample.mjs', 'scripts/lib/session-sample.mjs', 'scripts/test-session-sample.mjs', 'docs/harness/session-sample.md'] },
]

/** The first rows, by the words each began with. They may be closed and never removed. */
export const FIRST_ROWS = ['Repairs opened here by internal-auditor', 'The sealed runner', 'His exact words kept and shown back', 'The weekly sample of work sessions', 'Sealed guesses and their scores']

const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim())
const rowsUnder = (text, heading) => {
  const start = text.indexOf(`\n${heading}\n`)
  if (start < 0) return null
  const rest = text.slice(start + heading.length + 2)
  const end = rest.search(/\n#{2,3} /)
  return (end < 0 ? rest : rest.slice(0, end)).split('\n').filter((l) => l.startsWith('|')).slice(2).map(cells)
}

/** Every fault in the table, as plain sentences. An empty list means the table is true as far as this repository can tell. */
export function faults(text, root = HARNESS) {
  const out = []
  const rows = rowsUnder(text, '## Where each term stands')
  if (!rows || !rows.length) return ['The table "Where each term stands" is missing or empty.']
  for (const [part, state, checked, where] of rows) {
    if (!STATES.includes(state)) out.push(`"${part}" has the state "${state}", which is none of: ${STATES.join(', ')}.`)
    // A row this repository cannot check must not claim a date: a date nobody re-checks is read as current for ever.
    if (state === 'read elsewhere') { if (checked !== NOT_CHECKED) out.push(`"${part}" is read elsewhere, so its date must say "${NOT_CHECKED}".`) }
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(checked || '')) out.push(`"${part}" does not say the day it was last checked.`)
    if (!where) out.push(`"${part}" does not say where its state is read.`)
  }
  for (const check of CHECKS) {
    const row = rows.find(([part]) => part.startsWith(check.part))
    if (!row) { out.push(`No row starts with "${check.part}".`); continue }
    // A part made of several files is built only when every one of them is there, and its row must name each one.
    const is = (check.files ? check.files.every((f) => existsSync(join(root, f))) : check.built(root)) ? 'built' : 'not built'
    for (const f of check.files || []) if (is === 'built' && !row[3].includes('`' + f + '`')) out.push(`"${row[0]}" is built from ${f}, and its row does not name that file.`)
    if (row[1] !== is) out.push(`"${row[0]}" says "${row[1]}", and this repository shows it is ${is}. Change the row, set its date, and move the old line to the history.`)
  }
  const history = rowsUnder(text, '### History')
  for (const first of FIRST_ROWS) {
    const row = (history || []).find(([part]) => part.startsWith(first))
    if (!row) out.push(`The history has lost the first row "${first}".`)
    else if (!/\d{4}-\d{2}-\d{2}/.test(row[2] || '')) out.push(`The history row "${first}" does not say the day it stopped being true.`)
  }
  return out
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let passed = 0
  let failed = 0
  const test = (name, condition) => { if (condition) passed += 1; else failed += 1; console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`) }
  const text = readFileSync(join(HARNESS, FILE), 'utf8')
  const found = faults(text)
  for (const f of found) console.log(`      ${f}`)
  test('the table agrees with what this repository can see', found.length === 0)

  // The check can fail: each planted fault below must be found.
  const flip = (t, part) => t.split('\n').map((l) => (l.startsWith(`| ${part}`) ? (l.includes('| not built |') ? l.replace('| not built |', '| built |') : l.replace('| built |', '| not built |')) : l)).join('\n')
  for (const check of CHECKS) test(`a wrong state for "${check.part}" is found`, faults(flip(text, check.part)).some((f) => f.includes(check.part)))
  test('a built part whose row leaves out one of its files is found', faults(text.replace('`scripts/lib/session-sample.mjs`, ', '')).some((f) => f.includes('does not name that file')))
  test('the conflict with the other project\'s own rule stays named', /never a target of its fix queue/.test(text) && /governs until/.test(text))
  test('a row with no date is found', faults(text.replace(/\| built \| \d{4}-\d{2}-\d{2} \|/, '| built | soon |')).some((f) => f.includes('last checked')))
  test('a date claimed for a row this repository cannot check is found', faults(text.replace('| read elsewhere | not checked here |', '| read elsewhere | 2026-12-26 |')).some((f) => f.includes('read elsewhere, so its date')))
  test('a state that is not one of the three is found', faults(text.replace('| read elsewhere |', '| probably |')).some((f) => f.includes('none of')))
  test('a first row removed from the history is found', faults(text.split('\n').filter((l) => !l.startsWith('| The sealed runner | Not built')).join('\n')).some((f) => f.includes('lost the first row')))
  test('a missing table is found', faults(text.replace('## Where each term stands', '## Somewhere else')).length > 0)
  console.log(failed ? `LOOPS STATE FAILED: ${failed} of ${passed + failed}` : 'LOOPS STATE OK')
  process.exit(failed ? 1 : 0)
}
