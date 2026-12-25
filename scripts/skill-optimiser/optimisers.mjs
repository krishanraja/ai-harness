/**
 * Optimisers: one small interface, behind which three outside projects sit.
 *
 *   optimise({ input, scorer, budget, workDir })  ->  { candidateText, proposals, notes }
 *
 *   input   { skill, skillText, train, validation }   and nothing else
 *   scorer  a sealed scorer: it refuses any case outside train and validation
 *           and counts every evaluation against the cap
 *   budget  { maxMetricCalls, maxProposals }          both required, no default
 *
 * The held-out split is not a field of the input, and assertNoLeak proves it for
 * every run before an optimiser starts: no held-out id and no held-out scenario
 * may appear anywhere in what the optimiser is given.
 *
 *   mock          deterministic, no model. Picks the best of a fixed list of
 *                 candidate texts by train then validation score. For tests.
 *   gepa          gepa-ai/gepa optimize_anything, through python/gepa_runner.py
 *   skillopt      microsoft/SkillOpt's trainer, through python/skillopt_runner.py
 *   meta-harness  stanford-iris-lab/meta-harness. A stub: it searches harness
 *                 code, not skill text, and needs a fixed offline evaluator this
 *                 repository does not have yet. See docs/harness/skill-optimiser.md.
 *
 * The Python runners are optional and run by hand. They hold no key and call no
 * model themselves: scoring comes back to this repository's scorer through
 * `skill-optimiser.mjs score-batch`, and the reflection model is a command the
 * operator names. Nothing here is imported by a workflow.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../../..')
const HERE = resolve(fileURLToPath(import.meta.url), '..')

export class OptimiserError extends Error {
  constructor(code, message) { super(message || code); this.name = 'OptimiserError'; this.code = code }
}

/** Exactly what an optimiser may see. Built here so no caller can add a field by accident. */
export function buildOptimiserInput({ skill, skillText, split }) {
  return { skill, skillText, train: split.train, validation: split.validation }
}

const squash = (text) => String(text).toLowerCase().replace(/\s+/g, ' ').trim()

/** Fails when a held-out id or scenario is anywhere in the optimiser's input. */
export function assertNoLeak(input, heldOut) {
  const haystack = squash(JSON.stringify(input))
  for (const c of heldOut) {
    const id = squash(c.id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`(^|[^a-z0-9_-])${id}($|[^a-z0-9_-])`).test(haystack)) throw new OptimiserError('held_out_leak', `held-out case id ${c.id} is in the optimiser input`)
    if (haystack.includes(squash(JSON.stringify(c.scenario)).slice(1, -1))) throw new OptimiserError('held_out_leak', `the scenario of held-out case ${c.id} is in the optimiser input`)
  }
  return true
}

export function checkBudget(budget) {
  for (const key of ['maxMetricCalls', 'maxProposals']) {
    if (!Number.isInteger(budget?.[key]) || budget[key] < 1) throw new OptimiserError('budget_cap_missing', `an optimiser run needs an explicit whole-number ${key}; there is no default`)
  }
  return budget
}

const passed = (results) => results.filter((r) => r.pass).length

/** The test optimiser. `candidates` is the fixed list it may choose from. */
export function mockOptimiser({ candidates = [] } = {}) {
  return {
    name: 'mock',
    async optimise({ input, scorer, budget }) {
      checkBudget(budget)
      let best = { text: input.skillText, train: passed((await scorer.score({ skillText: input.skillText, cases: input.train })).results), validation: -1 }
      let proposals = 0
      for (const text of candidates.slice(0, budget.maxProposals)) {
        proposals += 1
        const train = passed((await scorer.score({ skillText: text, cases: input.train })).results)
        if (train < best.train) continue
        const validation = passed((await scorer.score({ skillText: text, cases: input.validation })).results)
        if (best.validation === -1) best.validation = passed((await scorer.score({ skillText: best.text, cases: input.validation })).results)
        if (train > best.train || validation > best.validation) best = { text, train, validation }
      }
      return { candidateText: best.text, proposals, notes: [`mock: chose by train (${best.train}) then validation`] }
    },
  }
}

/** Pinned versions, each read from the package index on 2026-12-25. */
export const PINS = Object.freeze({
  gepa: { package: 'gepa', version: '0.1.4', runner: 'python/gepa_runner.py' },
  skillopt: { package: 'skillopt', version: '0.2.0', runner: 'python/skillopt_runner.py' },
})

/**
 * An outside optimiser, run as a child process in a working folder outside this
 * repository, so an agent it drives cannot read evals/ from disk.
 *
 * session.json tells `score-batch` which scorer to use and which case ids are
 * open; ledger.json is the shared count that holds the cap across processes.
 */
export function externalOptimiser(kind, { pythonPath = 'python3', nodePath = process.execPath, sessionExtras = {}, runnerArgs = [], root = HARNESS, timeoutMs = 6 * 3600 * 1000 } = {}) {
  const pin = PINS[kind]
  if (!pin) throw new OptimiserError('optimiser_unknown', kind)
  return {
    name: kind,
    pin,
    async optimise({ input, budget, workDir, scorerSession }) {
      checkBudget(budget)
      if (!workDir) throw new OptimiserError('work_dir_missing')
      const rel = relative(root, resolve(workDir))
      if (!rel.startsWith('..')) throw new OptimiserError('work_dir_inside_repository', 'an outside optimiser runs in a folder outside the repository, where the held-out cases are not on disk')
      if (!scorerSession) throw new OptimiserError('scorer_session_missing')
      mkdirSync(workDir, { recursive: true })
      const sessionPath = join(workDir, 'session.json')
      writeFileSync(sessionPath, JSON.stringify({ ...scorerSession, ...sessionExtras, allowed_case_ids: [...input.train, ...input.validation].map((c) => c.id), ledger: join(workDir, 'ledger.json'), caps: { maxMetricCalls: budget.maxMetricCalls, capUsd: budget.capUsd ?? null } }, null, 2))
      writeFileSync(join(workDir, 'input.json'), JSON.stringify(input))
      const outputPath = join(workDir, 'output.json')
      execFileSync(pythonPath, ['-B', join(HERE, pin.runner), '--input', join(workDir, 'input.json'), '--output', outputPath, '--work-dir', workDir,
        '--max-metric-calls', String(budget.maxMetricCalls), '--max-proposals', String(budget.maxProposals),
        '--score-cmd', JSON.stringify([nodePath, join(root, 'scripts', 'skill-optimiser.mjs'), 'score-batch', '--session', sessionPath]), ...runnerArgs],
      { cwd: workDir, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26, stdio: ['ignore', 'inherit', 'inherit'] })
      if (!existsSync(outputPath)) throw new OptimiserError('optimiser_no_output', `${kind} wrote no output`)
      const output = JSON.parse(readFileSync(outputPath, 'utf8'))
      if (typeof output.candidate_text !== 'string' || !output.candidate_text.trim()) throw new OptimiserError('optimiser_no_candidate', `${kind} returned no candidate text`)
      return { candidateText: output.candidate_text, proposals: output.proposals ?? null, notes: output.notes || [], pin }
    },
  }
}

/**
 * Meta-Harness, as a stub on purpose.
 *
 * It would implement the same interface with a different subject: the candidate
 * is a harness module (the code that decides what an agent stores, retrieves and
 * is shown), and the evaluator runs whole tasks offline. This repository has no
 * such fixed offline evaluator: the judged scorer is a paid model and the frozen
 * one only replays. Until one exists this refuses to run, by name.
 */
export function metaHarnessStub() {
  return {
    name: 'meta-harness',
    pin: { repository: 'stanford-iris-lab/meta-harness', commit: '58628b7db8421af94e1cb1b23bb743e8451b200b', note: 'no package on the index: the one named meta-harness there is a different project' },
    async optimise() {
      throw new OptimiserError('not_available', 'meta-harness is a design note only: it searches harness code and needs a fixed offline evaluator first. See docs/harness/skill-optimiser.md, "Meta-Harness".')
    },
  }
}

export function optimiserFor(kind, options = {}) {
  if (kind === 'mock') return mockOptimiser(options)
  if (kind === 'meta-harness') return metaHarnessStub()
  return externalOptimiser(kind, options)
}
