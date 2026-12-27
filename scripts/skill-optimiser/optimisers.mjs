/**
 * Optimisers: one small interface, behind which three outside projects sit.
 *
 *   optimise({ input, scorer, budget, workDir })  ->  { candidateText, proposals, notes }
 *
 *   input   { skill, skillText, train, validation }   and nothing else
 *   scorer  a sealed scorer: it refuses any case outside train and validation
 *           and counts every evaluation against the cap
 *   budget  { maxMetricCalls, maxProposals }          both required, no default
 *           { capUsd }                                 required as well when a model is called
 *
 * The held-out split is not a field of the input, and assertNoLeak proves it for
 * every run before an optimiser starts: no held-out id and no held-out scenario
 * may appear anywhere in what the optimiser is given.
 *
 *   mock          deterministic, no model. Picks the best of a fixed list of
 *                 candidate texts by train then validation score. For tests.
 *   gepa          gepa-ai/gepa optimize_anything, through python/gepa_runner.py
 *   skillopt      microsoft/SkillOpt's trainer, through python/skillopt_runner.py.
 *                 Refused here: its trainer calls its own model backend and has
 *                 no dollar cap. Only its offline adapter check can be run.
 *   meta-harness  stanford-iris-lab/meta-harness. A stub: it searches harness
 *                 code, not skill text, and needs a fixed offline evaluator this
 *                 repository does not have yet. See docs/harness/skill-optimiser.md.
 *
 * The Python runners are optional and run by hand. They hold no key. Scoring
 * comes back to this repository's scorer through `skill-optimiser.mjs
 * score-batch`. GEPA's reflection model is a command the operator names, and it
 * is paid: it runs only through `skill-optimiser.mjs reflect`, which counts the
 * proposal and reserves a stated amount in the same ledger before the command
 * starts. Nothing here is imported by a workflow.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { sha256 } from './task-set.mjs'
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

/** True when `dir` is the repository or anywhere under it. Another drive on Windows is outside. */
export function insideRepository(dir, root = HARNESS, paths = { isAbsolute, relative, resolve }) {
  const rel = paths.relative(paths.resolve(root), paths.resolve(dir))
  return !(paths.isAbsolute(rel) || rel.startsWith('..'))
}

/**
 * An outside optimiser, run as a child process in a working folder outside this
 * repository.
 *
 * What that folder does and does not do. It keeps a tool that reads its working
 * folder from stumbling on evals/. It is no wall against an agent with file
 * access: the child runs as the same user, is handed the repository's path in
 * its score command, and could read any file that user can. The seal that holds
 * is the input (searched for held-out rows) and the scorer (which refuses them).
 *
 * The caps and the list of open case ids are the parent's. They are written to
 * session.json in a private folder that is not the child's working folder, and
 * the child is given the file's sha256 on its command line: score-batch and
 * reflect refuse a session whose bytes no longer match, and the parent checks
 * again when the child returns. ledger.json, beside it, is the shared count that
 * holds the caps across processes. This too guards against accident, not attack.
 *
 * @param reflection  { cmd: [...], perProposalUsd } the operator's model command for GEPA, and the
 *                    amount reserved in the ledger before each call to it. Needs
 *                    scorerSession.allow_model_calls and budget.capUsd.
 * @param adapterCheckOnly  skillopt only: load the split and score one rollout offline, no trainer
 */
export function externalOptimiser(kind, { pythonPath = 'python3', nodePath = process.execPath, sessionExtras = {}, runnerArgs = [], reflection = null, adapterCheckOnly = false, root = HARNESS, timeoutMs = 6 * 3600 * 1000 } = {}) {
  const pin = PINS[kind]
  if (!pin) throw new OptimiserError('optimiser_unknown', kind)
  if (kind === 'skillopt' && adapterCheckOnly !== true) throw new OptimiserError('skillopt_uncapped', 'the SkillOpt trainer calls its own model backend with the operator\'s provider settings and has no dollar cap, so this tool does not start it. Only its offline adapter check runs here. Giving it a run is Krish\'s decision and needs a cap first.')
  return {
    name: kind,
    pin,
    async optimise({ input, budget, workDir, scorerSession }) {
      checkBudget(budget)
      if (!workDir) throw new OptimiserError('work_dir_missing')
      if (insideRepository(workDir, root)) throw new OptimiserError('work_dir_inside_repository', 'an outside optimiser runs in a folder outside the repository')
      if (!scorerSession) throw new OptimiserError('scorer_session_missing')
      const extra = []
      if (kind === 'skillopt') extra.push('--adapter-check')
      if (kind === 'gepa') {
        const mocked = runnerArgs.includes('--reflection-mock-file')
        if (reflection && mocked) throw new OptimiserError('reflection_ambiguous', 'give a reflection command or a mock file, not both')
        if (!reflection && !mocked) throw new OptimiserError('reflection_missing', 'gepa needs a reflection command (paid) or a mock file (offline)')
        if (reflection) {
          if (scorerSession.allow_model_calls !== true) throw new OptimiserError('model_calls_not_enabled', 'the reflection command calls a paid model; pass --allow-model-calls and a budget cap to use it')
          if (!(Number.isFinite(budget.capUsd) && budget.capUsd > 0)) throw new OptimiserError('budget_cap_missing', 'a reflection command needs a budget cap in US dollars')
          if (!Array.isArray(reflection.cmd) || !reflection.cmd.length || !reflection.cmd.every((x) => typeof x === 'string')) throw new OptimiserError('reflection_invalid', 'the reflection command is a JSON array of strings')
          if (!(reflection.perProposalUsd > 0)) throw new OptimiserError('per_proposal_budget_invalid', 'state what one reflection call may cost at most, in US dollars, above zero')
        }
      }
      mkdirSync(workDir, { recursive: true })
      const stateDir = scorerSession.state_dir || mkdtempSync(join(tmpdir(), 'skill-optimiser-state-'))
      if (insideRepository(stateDir, root) || resolve(stateDir) === resolve(workDir)) throw new OptimiserError('state_dir_invalid', 'the session and ledger live outside the repository and outside the optimiser\'s working folder')
      const { state_dir: _stateDir, ...sessionFields } = scorerSession
      const sessionPath = join(stateDir, 'session.json')
      const sessionText = JSON.stringify({
        ...sessionFields, ...sessionExtras,
        allowed_case_ids: [...input.train, ...input.validation].map((c) => c.id),
        ledger: join(stateDir, 'ledger.json'),
        caps: { maxMetricCalls: budget.maxMetricCalls, maxProposals: budget.maxProposals, capUsd: budget.capUsd ?? null },
        reflection_cmd: reflection ? reflection.cmd : null,
        per_proposal_usd: reflection ? reflection.perProposalUsd : null,
      }, null, 2)
      writeFileSync(sessionPath, sessionText)
      const sealed = ['--session', sessionPath, '--session-sha256', sha256(sessionText)]
      const cli = [nodePath, join(root, 'scripts', 'skill-optimiser.mjs')]
      if (reflection) extra.push('--allow-model-calls', '--reflection-cmd', JSON.stringify([...cli, 'reflect', ...sealed]))
      writeFileSync(join(workDir, 'input.json'), JSON.stringify(input))
      const outputPath = join(workDir, 'output.json')
      execFileSync(pythonPath, ['-B', join(HERE, pin.runner), '--input', join(workDir, 'input.json'), '--output', outputPath, '--work-dir', workDir,
        '--max-metric-calls', String(budget.maxMetricCalls), '--max-proposals', String(budget.maxProposals),
        '--score-cmd', JSON.stringify([...cli, 'score-batch', ...sealed]), ...extra, ...runnerArgs],
      // Python on Windows reads and writes pipes in the old system code page unless told otherwise, and then
      // a curly quote in a model's reply stops the run after the current skill has been paid for.
      { cwd: workDir, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26, stdio: ['ignore', 2, 'inherit'], env: { ...process.env, PYTHONUTF8: '1' } })
      if (readFileSync(sessionPath, 'utf8') !== sessionText) throw new OptimiserError('session_changed', 'the session file was changed while the optimiser ran; its caps and open cases can no longer be trusted, so the result is thrown away')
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
