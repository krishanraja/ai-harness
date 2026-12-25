/**
 * Scorers: one small interface, two implementations.
 *
 *   scorer.name           what to call it in a report
 *   scorer.deterministic  true when the same input always gives the same answer
 *   scorer.score({ skillText, cases })  ->  { results: [{ id, pass, hard_failure }], cost }
 *
 * A scorer says pass or fail per case. It never returns a rating: the gate
 * compares two skills case by case and that is the only number it trusts.
 *
 *   frozenReplayScorer  reads recorded results from a file. No model, no network,
 *                       no spend. The tests use it, and a miss is an error: it
 *                       never falls back to anything that could call a model.
 *   judgedScorer        the repository's existing blind route,
 *                       scripts/Invoke-ClaudeHeldOutEval.ps1: one fresh model
 *                       does the task without the answer, a second fresh one
 *                       judges it. Paid. It refuses to start unless the caller
 *                       passed allowModelCalls and a budget cap, and it refuses
 *                       a call that could take the run past the cap.
 *
 * One call to the judged scorer is one run: one model answers every case it is
 * given in a single context and one judge reads all the answers. The results of
 * a run therefore rise and fall together, which is why gate.mjs asks for two
 * runs a side and never trusts one.
 */

import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sha256 } from './task-set.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../../..')

export class ScorerError extends Error {
  constructor(code, message) { super(message || code); this.name = 'ScorerError'; this.code = code }
}

/** Every case answered exactly once, with a boolean. Anything else is not a score. */
export function checkResults(results, cases) {
  const ids = cases.map((c) => c.id)
  if (!Array.isArray(results) || results.length !== ids.length) throw new ScorerError('scores_incomplete', `expected ${ids.length} result(s), got ${Array.isArray(results) ? results.length : 'none'}`)
  const seen = new Set()
  for (const r of results) {
    if (!r || !ids.includes(r.id) || seen.has(r.id) || typeof r.pass !== 'boolean') throw new ScorerError('scores_malformed', 'a result is missing, repeated, unknown or has no boolean pass')
    seen.add(r.id)
  }
  return results.map((r) => ({ id: r.id, pass: r.pass, hard_failure: r.hard_failure === true }))
}

/**
 * Recorded results, keyed by the sha256 of the skill text and then by case id:
 *
 *   { "schema_version": 1, "recordings": { "<sha256>": { "<case id>": { "pass": true } } } }
 */
export function frozenReplayScorer(recordingsPath) {
  const data = JSON.parse(readFileSync(recordingsPath, 'utf8'))
  if (data.schema_version !== 1 || !data.recordings || typeof data.recordings !== 'object') throw new ScorerError('recordings_invalid')
  return {
    name: 'frozen-replay',
    deterministic: true,
    async score({ skillText, cases }) {
      const rows = data.recordings[sha256(skillText)]
      if (!rows) throw new ScorerError('frozen_miss', 'no recording for this skill text; the frozen scorer never calls a model to fill one in')
      const results = cases.map((c) => {
        if (!rows[c.id] || typeof rows[c.id].pass !== 'boolean') throw new ScorerError('frozen_miss', `no recording for case ${c.id}`)
        return { id: c.id, pass: rows[c.id].pass, hard_failure: rows[c.id].hard_failure === true }
      })
      return { results: checkResults(results, cases), cost: { model_calls: 0, usd_reserved: 0, usd_reported: 0 } }
    },
  }
}

/** A shared, on-disk count of what a run has spent, so the cap holds across processes. */
export function ledger(path, caps) {
  const read = () => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { metric_calls: 0, proposals: 0, usd_reserved: 0, usd_reported: 0, model_calls: 0 })
  const write = (state) => writeFileSync(path, JSON.stringify(state, null, 2) + '\n')
  return {
    read,
    /** Count case evaluations before they run; refuse the batch that would pass the cap. */
    takeMetricCalls(n) {
      const state = read()
      if (Number.isFinite(caps.maxMetricCalls) && state.metric_calls + n > caps.maxMetricCalls) throw new ScorerError('budget_exhausted', `${state.metric_calls} case evaluation(s) used; ${n} more would pass the cap of ${caps.maxMetricCalls}`)
      state.metric_calls += n
      write(state)
    },
    /**
     * One reflection call: count the proposal and reserve its stated cost together, before the
     * model command starts. Both caps are checked first, so a refused call changes nothing.
     */
    takeReflection(amount) {
      const state = read()
      const used = state.proposals || 0
      if (!Number.isInteger(caps.maxProposals)) throw new ScorerError('budget_cap_missing', 'a reflection call needs a cap on proposals')
      if (!Number.isFinite(caps.capUsd)) throw new ScorerError('budget_cap_missing', 'a paid call needs a budget cap in US dollars')
      if (used + 1 > caps.maxProposals) throw new ScorerError('budget_exhausted', `${used} proposal(s) used; one more would pass the cap of ${caps.maxProposals}`)
      if (state.usd_reserved + amount > caps.capUsd + 1e-9) throw new ScorerError('budget_exhausted', `${state.usd_reserved.toFixed(2)} US dollars reserved; ${amount.toFixed(2)} more would pass the cap of ${caps.capUsd.toFixed(2)}`)
      state.proposals = used + 1
      state.usd_reserved += amount
      state.model_calls += 1
      write(state)
    },
    /** Reserve the worst case in dollars before a paid call; refuse the call that could pass the cap. */
    reserveUsd(amount, modelCalls) {
      const state = read()
      if (!Number.isFinite(caps.capUsd)) throw new ScorerError('budget_cap_missing', 'a paid call needs a budget cap in US dollars')
      if (state.usd_reserved + amount > caps.capUsd + 1e-9) throw new ScorerError('budget_exhausted', `${state.usd_reserved.toFixed(2)} US dollars reserved; ${amount.toFixed(2)} more would pass the cap of ${caps.capUsd.toFixed(2)}`)
      state.usd_reserved += amount
      state.model_calls += modelCalls
      write(state)
    },
    report(usd) { const state = read(); state.usd_reported += usd; write(state) },
  }
}

/** Refuses any case outside the open splits and counts every evaluation against the cap. */
export function sealedScorer(scorer, { allowedIds, book }) {
  const allowed = new Set(allowedIds)
  return {
    name: scorer.name,
    deterministic: scorer.deterministic,
    async score({ skillText, cases }) {
      const outside = cases.filter((c) => !allowed.has(c.id)).map((c) => c.id)
      if (outside.length) throw new ScorerError('held_out_refused', `an optimiser asked to score ${outside.length} case(s) outside train and validation`)
      book.takeMetricCalls(cases.length)
      return scorer.score({ skillText, cases })
    },
  }
}

/**
 * The paid route. One call here is one run of the existing script: two model
 * calls (the doer and the judge), each capped at perBatchUsd by the client's own
 * --max-budget-usd flag, so the worst case of a call is 2 x perBatchUsd and that
 * is what is reserved before it starts.
 *
 * The candidate text is never written into skills/. A copy of the skill's folder
 * is made in a temporary directory, its SKILL.md replaced, and the script is
 * pointed there with -SkillRoot. The client's path is the script's own default
 * unless the operator names another.
 */
export function judgedScorer({ skill, allowModelCalls = false, book, perBatchUsd = 1.0, model = 'sonnet', effort = 'medium', pwshPath = 'pwsh', claudePath = null, root = HARNESS, timeoutMs = 900000 } = {}) {
  if (allowModelCalls !== true) throw new ScorerError('model_calls_not_enabled', 'the judged scorer calls a paid model; pass --allow-model-calls and a budget cap to use it')
  if (!book) throw new ScorerError('budget_cap_missing', 'the judged scorer needs a budget ledger with a cap')
  if (!(perBatchUsd >= 0.01 && perBatchUsd <= 1)) throw new ScorerError('per_batch_budget_invalid', 'the existing route takes 0.01 to 1.00 US dollars a batch')
  const source = join(root, 'skills', skill)
  if (!existsSync(join(source, 'SKILL.md'))) throw new ScorerError('skill_missing', `no skills/${skill}/SKILL.md`)
  return {
    name: `judged:${model}`,
    deterministic: false,
    async score({ skillText, cases }) {
      book.reserveUsd(2 * perBatchUsd, 2)
      const work = mkdtempSync(join(tmpdir(), 'skill-optimiser-judged-'))
      try {
        const skillRoot = join(work, 'skills')
        cpSync(source, join(skillRoot, skill), { recursive: true })
        writeFileSync(join(skillRoot, skill, 'SKILL.md'), skillText)
        const casesPath = join(work, 'cases.jsonl')
        writeFileSync(casesPath, cases.map((c) => JSON.stringify(c)).join('\n') + '\n')
        const outDir = join(work, 'out')
        mkdirSync(outDir)
        execFileSync(pwshPath, ['-NoProfile', '-File', join(root, 'scripts', 'Invoke-ClaudeHeldOutEval.ps1'),
          '-SkillName', skill, '-SkillRoot', skillRoot, '-TriggerCasesPath', casesPath, '-BehaviorCasesPath', casesPath,
          '-OutputDirectory', outDir, '-CaseKind', 'behavior', '-MaxBudgetUsd', perBatchUsd.toFixed(2), '-Model', model, '-Effort', effort, ...(claudePath ? ['-ClaudePath', claudePath] : [])],
        { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] })
        const file = readdirSync(outDir).find((f) => f.endsWith('.json'))
        if (!file) throw new ScorerError('judged_no_report', 'the held-out script wrote no report')
        const report = JSON.parse(readFileSync(join(outDir, file), 'utf8').replace(/^\uFEFF/, ''))
        if (report.skill_text_sha256 && report.skill_text_sha256.toLowerCase() !== sha256(skillText)) throw new ScorerError('judged_wrong_text', 'the report is for a different skill text than the one scored')
        const judged = new Map((report.judge?.case_results || []).map((r) => [r.id, r]))
        const results = cases.map((c) => {
          const r = judged.get(c.id)
          if (!r) throw new ScorerError('scores_incomplete', `the judge returned nothing for ${c.id}`)
          const clean = (r.missing_must || []).length === 0 && (r.observed_must_not || []).length === 0
          return { id: c.id, pass: r.pass === true && clean, hard_failure: r.hard_failure === true }
        })
        const reported = Number(report.reported_cost_usd)
        if (Number.isFinite(reported)) book.report(reported)
        return { results: checkResults(results, cases), cost: { model_calls: 2, usd_reserved: 2 * perBatchUsd, usd_reported: Number.isFinite(reported) ? reported : null } }
      } finally { rmSync(work, { recursive: true, force: true }) }
    },
  }
}
