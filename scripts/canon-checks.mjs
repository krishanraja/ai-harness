#!/usr/bin/env node
/**
 * Every rule names its check.
 *
 * The shared rules every repository's AGENTS.md carries are written as bold
 * clauses (`**Authority.**`, `**Taste:**`). contract/canon-checks.yaml has one
 * row for each, naming what enforces it: a script, a test, a workflow, a tool
 * that refuses, or `none`. A rule with no check holds only for as long as a
 * session reads it and obeys, so this is the list from which a rule is later
 * given a check or retired. This script retires nothing and changes nothing.
 * Krish ruled on 30 December 2026 that every rule names its check.
 *
 *   node scripts/canon-checks.mjs               print every clause with its check
 *   node scripts/canon-checks.mjs --unchecked   print only the clauses with no check
 *   node scripts/canon-checks.mjs --check       exit 1 when the register and the canon disagree
 *
 * scripts/validate-surfaces.mjs runs the same comparison on every pull request.
 * Dependency-free, and it never writes.
 */

import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { canonClauses, CANON_BLOCK } from './brain-rules.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const REGISTER = 'contract/canon-checks.yaml'
export const WHO_KRISH = 'contract/templates/canon-who-krish.md'
export const KINDS = ['test', 'script', 'workflow', 'tool refusal', 'none']

/** The bold headings of the canon, in the order a reader meets them. Pure. */
export function clauseLabels(...texts) {
  return texts.flatMap((text) => canonClauses(text).map((c) => c.label).filter(Boolean))
}

/**
 * Where the register and the canon disagree, one sentence each; none when
 * every bold clause has exactly one sound row. `exists` says whether a
 * repository path is there. Pure.
 */
export function registerProblems(labels, rows, exists = () => true) {
  const problems = []
  if (!Array.isArray(rows)) return [`${REGISTER} has no list of clauses`]
  const seen = new Set()
  for (const row of rows) {
    const name = row?.clause
    if (typeof name !== 'string' || !name) { problems.push(`${REGISTER} has a row with no clause`); continue }
    if (seen.has(name)) problems.push(`${REGISTER} has two rows for "${name}"`)
    seen.add(name)
    if (!labels.includes(name)) problems.push(`${REGISTER} has a row for "${name}", which is no longer a clause of the canon: remove the row`)
    if (!KINDS.includes(row.kind)) problems.push(`"${name}" has kind "${row.kind}"; use one of ${KINDS.join(', ')}`)
    if (typeof row.check !== 'string' || !row.check) problems.push(`"${name}" names no check: write the check, or none`)
    else if ((row.check === 'none') !== (row.kind === 'none')) problems.push(`"${name}" says check ${row.check} and kind ${row.kind}: none goes with none`)
    else if (row.kind === 'tool refusal' ? !/^[a-z][a-z0-9_]+$/.test(row.check) : row.kind !== 'none' && !exists(row.check)) {
      problems.push(row.kind === 'tool refusal'
        ? `"${name}" names the tool "${row.check}", which is not a tool's name`
        : `"${name}" names ${row.check}, which is not in this repository`)
    }
    if (typeof row.covers !== 'string' || row.covers.trim().length < 20) problems.push(`"${name}" does not say what its check covers and what it leaves open`)
  }
  for (const label of labels) if (!seen.has(label)) problems.push(`the clause "${label}" has no row in ${REGISTER}: add one, with its check or none`)
  return problems
}

/**
 * A sentence when the register's reading is too old to trust, or has no date;
 * null while it is fresh. A warning for a person, never a failure: an old
 * reading may still be right, and only a reader can tell. Pure.
 */
export function staleReading(readOn, days, today) {
  if (typeof readOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(readOn) || Number.isNaN(Date.parse(readOn))) return `${REGISTER} does not say when its rows were last read (read_on)`
  const limit = Number.isSafeInteger(days) && days > 0 ? days : 90
  const age = Math.floor((Date.parse(today) - Date.parse(readOn)) / 86400000)
  return age > limit ? `${REGISTER} was last read against the code on ${readOn}, ${age} days ago: read each row again and move read_on` : null
}

/** The live canon's clauses, the live register's rows, what is wrong between them, and whether the reading is old. */
export function readRegister(root = HARNESS, today = new Date().toISOString().slice(0, 10)) {
  const read = (rel) => readFileSync(join(root, rel), 'utf8')
  const labels = clauseLabels(read(CANON_BLOCK), read(WHO_KRISH))
  const register = existsSync(join(root, REGISTER)) ? parseYaml(read(REGISTER)) : {}
  const rows = register.clauses ?? null
  return {
    labels, rows: rows || [], read_on: register.read_on ?? null,
    problems: registerProblems(labels, rows, (p) => existsSync(join(root, p))),
    stale: staleReading(register.read_on, register.reread_after_days, today),
  }
}

/** The clauses nothing enforces. Pure. */
export const unchecked = (rows) => rows.filter((r) => r.check === 'none')

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { rows, problems, read_on, stale } = readRegister()
  const args = process.argv.slice(2)
  if (stale) console.error(`warn  ${stale}`)
  if (args.includes('--check')) {
    for (const p of problems) console.error(`FAIL  ${p}`)
    console.log(problems.length ? `${problems.length} problem(s).` : `${rows.length} clauses, each with a row.`)
    process.exit(problems.length ? 1 : 0)
  }
  const open = unchecked(rows)
  const show = args.includes('--unchecked') ? open : rows
  for (const r of show) console.log(`${r.clause}\n  check: ${r.check}${r.where ? ` (${r.where})` : ''}\n  ${r.covers}\n`)
  console.log(`${open.length} of ${rows.length} clauses have no check. Rows last read against the code on ${read_on ?? 'no date'}.`)
  for (const p of problems) console.error(`FAIL  ${p}`)
  process.exit(problems.length ? 1 : 0)
}
