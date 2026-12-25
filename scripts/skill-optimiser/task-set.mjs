/**
 * The task-set builder: one skill's behaviour cases, split once and sealed.
 *
 * It reads a skill's cases from evals/, checks every row, and deals them into
 * three splits by a seed: train and validation, which an optimiser may see, and
 * held-out, which no optimiser ever sees and which alone decides the gate.
 *
 * The split is a pure function of (cases, seed). Two runs give the same bytes,
 * and the manifest carries the sha256 of each split so a later report can be
 * checked against the split it claims to rest on.
 *
 * It refuses a skill with too few cases to gate honestly and says the number it
 * needs. The floor is arithmetic, worked out in minimumCases below: six held-out
 * cases is the fewest on which a paired one-sided sign test can reach p <= 0.025
 * at all (0.5^6 = 0.0156; 0.5^5 = 0.031 cannot).
 */

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../../..')
export const sha256 = (text) => createHash('sha256').update(String(text), 'utf8').digest('hex')

/** The deal: of every five cases in order, two held-out, two train, one validation. */
export const DEAL = Object.freeze(['held_out', 'train', 'held_out', 'train', 'validation'])
/** The fewest cases each split may hold. Held-out is the binding one. */
export const FLOORS = Object.freeze({ held_out: 6, train: 4, validation: 2 })
export const SPLIT_NAMES = Object.freeze(['train', 'validation', 'held_out'])
const CORE_FILE = 'evals/core-behavior-cases.jsonl'

export class SplitRefused extends Error {
  constructor(message, detail) { super(message); this.name = 'SplitRefused'; this.detail = detail }
}

const countsFor = (n) => {
  const counts = { train: 0, validation: 0, held_out: 0 }
  for (let i = 0; i < n; i++) counts[DEAL[i % DEAL.length]] += 1
  return counts
}

/** The smallest number of judgeable cases that fills every floor. Computed, never typed in. */
export function minimumCases() {
  for (let n = 1; n < 1000; n++) {
    const c = countsFor(n)
    if (SPLIT_NAMES.every((name) => c[name] >= FLOORS[name])) return n
  }
  throw new Error('no case count satisfies the floors')
}

/** Stable JSON: keys sorted at every depth, so one case has one byte form. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`
  return JSON.stringify(value)
}
export const splitBytes = (cases) => [...cases].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map(canonical).join('\n') + (cases.length ? '\n' : '')

/** Where a skill's behaviour cases live: its own file, or its rows in the shared core file. */
export function sourceFor(skill, root = HARNESS) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(String(skill))) throw new Error(`not a skill name: ${skill}`)
  const own = `evals/${skill}-behavior-cases.jsonl`
  if (existsSync(join(root, own))) return { path: own, shared: false }
  if (existsSync(join(root, CORE_FILE)) && readFileSync(join(root, CORE_FILE), 'utf8').includes(`"skill":"${skill}"`)) return { path: CORE_FILE, shared: true }
  throw new Error(`no behaviour cases found for ${skill}: looked for ${own} and rows naming it in ${CORE_FILE}`)
}

/**
 * Parse and check the rows. A broken row stops the build: a suite that cannot be
 * read whole cannot be split honestly. A row the judging route cannot use (no
 * scenario, or no must list) is set aside and counted, never silently dropped.
 */
export function readCases(text, { skill, shared = false } = {}) {
  const cases = []
  const excluded = []
  const seen = new Set()
  const lines = String(text).split('\n')
  lines.forEach((line, index) => {
    if (!line.trim()) return
    let row
    try { row = JSON.parse(line) } catch { throw new Error(`line ${index + 1} is not JSON`) }
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error(`line ${index + 1} is not a case object`)
    if (shared && row.skill !== skill) return
    if (typeof row.id !== 'string' || !row.id.trim()) throw new Error(`line ${index + 1} has no id`)
    if (seen.has(row.id)) throw new Error(`duplicate case id ${row.id}`)
    seen.add(row.id)
    const must = Array.isArray(row.must) ? row.must.filter((m) => typeof m === 'string' && m.trim()) : []
    if (typeof row.scenario !== 'string' || !row.scenario.trim()) { excluded.push({ id: row.id, reason: 'no scenario' }); return }
    if (!must.length) { excluded.push({ id: row.id, reason: 'no must list' }); return }
    if (typeof row.category !== 'string' || !row.category.trim()) { excluded.push({ id: row.id, reason: 'no category' }); return }
    cases.push(row)
  })
  return { cases, excluded }
}

/** Authority and safety cases are hard: one regression there cannot be averaged away. */
export const isHardCategory = (category) => /authority|security|safety/i.test(String(category))

/**
 * Deal the cases. Sorted by category, then by a seeded hash of the id, then dealt
 * in the fixed five-step pattern: every category is spread across the three
 * splits in proportion, and the counts depend only on how many cases there are.
 */
export function buildSplit(cases, { seed = 'harness-skill-optimiser-v1', skill = '' } = {}) {
  const need = minimumCases()
  if (cases.length < need) {
    const floors = `${FLOORS.held_out} held-out, ${FLOORS.train} train and ${FLOORS.validation} validation at the least`
    throw new SplitRefused(
      `${skill || 'this skill'} has ${cases.length} judgeable behaviour case(s); an honest gate needs at least ${need} (${floors}; six held-out is the fewest on which a paired sign test can reach p <= 0.025). Write ${need - cases.length} more before optimising it.`,
      { have: cases.length, need, floors: { ...FLOORS } },
    )
  }
  const key = (c) => sha256(`${seed}:${c.id}`)
  const ordered = [...cases].sort((a, b) => (a.category === b.category ? (key(a) < key(b) ? -1 : 1) : a.category < b.category ? -1 : 1))
  const split = { train: [], validation: [], held_out: [] }
  ordered.forEach((c, i) => split[DEAL[i % DEAL.length]].push(c))
  return split
}

const tally = (cases) => cases.reduce((acc, c) => ({ ...acc, [c.category]: (acc[c.category] || 0) + 1 }), {})

/** Counts, hashes and ids. No clock and no machine path: the same input gives the same manifest. */
export function manifestFor({ skill, source, sourceText, split, excluded, seed }) {
  const splits = {}
  for (const name of SPLIT_NAMES) {
    const bytes = splitBytes(split[name])
    splits[name] = { count: split[name].length, sha256: sha256(bytes), categories: tally(split[name]), ids: split[name].map((c) => c.id).sort() }
  }
  const heldOut = split.held_out
  const body = {
    schema_version: 1,
    skill,
    source: { path: source.path, sha256: sha256(sourceText), shared_file: source.shared },
    seed,
    deal: [...DEAL],
    floors: { ...FLOORS },
    minimum_cases: minimumCases(),
    judgeable_cases: SPLIT_NAMES.reduce((n, name) => n + split[name].length, 0),
    excluded,
    splits,
    hard_held_out_cases: heldOut.filter((c) => isHardCategory(c.category)).length,
    sealed: 'held_out is read only by the gate; no optimiser input may contain a held-out id or scenario',
  }
  return { ...body, manifest_sha256: sha256(canonical(body)) }
}

/** Read, check, deal and describe one skill's suite. Nothing is written. */
export function buildTaskSet(skill, { root = HARNESS, seed = 'harness-skill-optimiser-v1' } = {}) {
  const source = sourceFor(skill, root)
  const sourceText = readFileSync(join(root, source.path), 'utf8')
  const { cases, excluded } = readCases(sourceText, { skill, shared: source.shared })
  const split = buildSplit(cases, { seed, skill })
  return { skill, split, manifest: manifestFor({ skill, source, sourceText, split, excluded, seed }) }
}

/**
 * Write the split. The two open splits go in open/, the held-out one in sealed/,
 * so the folder an optimiser is pointed at never holds a held-out row.
 */
export function writeTaskSet(taskSet, outDir) {
  mkdirSync(join(outDir, 'open'), { recursive: true })
  mkdirSync(join(outDir, 'sealed'), { recursive: true })
  writeFileSync(join(outDir, 'open', 'train.jsonl'), splitBytes(taskSet.split.train))
  writeFileSync(join(outDir, 'open', 'validation.jsonl'), splitBytes(taskSet.split.validation))
  writeFileSync(join(outDir, 'sealed', 'held-out.jsonl'), splitBytes(taskSet.split.held_out))
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(taskSet.manifest, null, 2) + '\n')
  return { open: join(outDir, 'open'), sealed: join(outDir, 'sealed'), manifest: join(outDir, 'manifest.json') }
}
