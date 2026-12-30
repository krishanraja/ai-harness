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

/** The live canon's clauses, the live register's rows, and what is wrong between them. */
export function readRegister(root = HARNESS) {
  const read = (rel) => readFileSync(join(root, rel), 'utf8')
  const labels = clauseLabels(read(CANON_BLOCK), read(WHO_KRISH))
  const rows = existsSync(join(root, REGISTER)) ? parseYaml(read(REGISTER)).clauses : null
  return { labels, rows: rows || [], problems: registerProblems(labels, rows, (p) => existsSync(join(root, p))) }
}

/** The clauses nothing enforces. Pure. */
export const unchecked = (rows) => rows.filter((r) => r.check === 'none')

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { rows, problems } = readRegister()
  const args = process.argv.slice(2)
  if (args.includes('--check')) {
    for (const p of problems) console.error(`FAIL  ${p}`)
    console.log(problems.length ? `${problems.length} problem(s).` : `${rows.length} clauses, each with a row.`)
    process.exit(problems.length ? 1 : 0)
  }
  const open = unchecked(rows)
  const show = args.includes('--unchecked') ? open : rows
  for (const r of show) console.log(`${r.clause}\n  check: ${r.check}${r.where ? ` (${r.where})` : ''}\n  ${r.covers}\n`)
  console.log(`${open.length} of ${rows.length} clauses have no check.`)
  for (const p of problems) console.error(`FAIL  ${p}`)
  process.exit(problems.length ? 1 : 0)
}
