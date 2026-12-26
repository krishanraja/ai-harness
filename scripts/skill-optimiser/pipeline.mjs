/**
 * The loop, end to end: split, score the current skill, let one optimiser
 * propose, check the proposal is bounded, score it on held-out, gate.
 *
 * Order matters and is fixed here:
 *
 *   1. the split is built and the optimiser's input is proved free of held-out
 *      rows before anything else runs;
 *   2. the current skill is scored on held-out first (twice when the scorer is
 *      a model). Those results go to the gate and nowhere else. If the current
 *      skill fails fewer held-out cases than the gate needs clean wins, in
 *      either run, nothing could be proven, so the run stops here and the
 *      optimiser is never paid for. Both runs must leave the room: stopping
 *      only when one bad-looking run does would pick out the runs where the
 *      current skill happened to score low, and a candidate would then "win"
 *      by the baseline drifting back;
 *   3. the optimiser gets a sealed scorer, which refuses held-out cases and
 *      counts every evaluation against the cap;
 *   4. only after the optimiser has returned is its candidate scored on
 *      held-out (twice when the scorer is a model), and every pairing of a
 *      candidate run with a baseline run is gated.
 *
 * It returns a report. It writes nothing unless the caller asks for a proposal,
 * and then only through propose.mjs.
 */

import { lineDiff, LIMITS } from '../change-guard.mjs'
import { gateRuns, winsNeeded } from './gate.mjs'
import { assertNoLeak, buildOptimiserInput, checkBudget } from './optimisers.mjs'
import { sealedScorer } from './scorers.mjs'
import { sha256 } from './task-set.mjs'

const frontMatter = (text) => { const m = String(text).match(/^---\n([\s\S]*?)\n---/); return m ? m[1] : null }

/**
 * The bounds a candidate must stay inside before it is worth a held-out run.
 * They are the change guard's own (scripts/change-guard.mjs), checked early so a
 * paid comparison is never spent on a text the guard would refuse anyway.
 */
export function boundedEdit(currentText, candidateText) {
  const problems = []
  const d = lineDiff(currentText, candidateText)
  const changed = d.added.length + d.removed.length
  if (changed > LIMITS.changedLines) problems.push(`changes ${changed} lines; the limit is ${LIMITS.changedLines}`)
  if (candidateText.split('\n').length >= LIMITS.skillLines) problems.push(`a SKILL.md must stay under ${LIMITS.skillLines} lines`)
  const before = frontMatter(currentText)
  const after = frontMatter(candidateText)
  if (before === null || after === null) problems.push('front matter is missing')
  else {
    const rest = (fm) => fm.split('\n').filter((l) => !/^description:/.test(l)).join('\n')
    if (rest(before) !== rest(after)) problems.push('front matter other than the description may not change')
  }
  if (/\u2014/.test(d.added.join('\n'))) problems.push('adds an em dash')
  return { ok: !problems.length, problems, changedLines: changed }
}

/** One run of the scorer on held-out when it always answers the same, two when it is a model. */
export async function heldOutRuns(scorer, skillText, heldOut) {
  const runs = [(await scorer.score({ skillText, cases: heldOut })).results]
  if (!scorer.deterministic) runs.push((await scorer.score({ skillText, cases: heldOut })).results)
  return runs
}

export async function runPipeline({ taskSet, skillText, optimiser, scorer, budget, book, workDir = null, scorerSession = null, seed = 'gate', resamples }) {
  checkBudget(budget)
  const { split, manifest, skill } = taskSet
  const input = buildOptimiserInput({ skill, skillText, split })
  assertNoLeak(input, split.held_out)

  const baselineRuns = await heldOutRuns(scorer, skillText, split.held_out)
  const fails = baselineRuns.map((run) => run.filter((r) => !r.pass).length)
  const headroom = Math.min(...fails)
  const base = { schema_version: 1, skill, optimiser: optimiser.name, pin: optimiser.pin || null, scorer: scorer.name, manifest_sha256: manifest.manifest_sha256, current_sha256: sha256(skillText), budget }
  if (headroom < winsNeeded()) {
    const reason = `not provable on this split: the current skill fails ${headroom} of ${split.held_out.length} held-out cases${fails.length > 1 ? ` in its better run (${fails.join(' and ')} across the two)` : ''} and ${winsNeeded()} clean wins are needed, so the optimiser was not run`
    return { report: { ...base, optimiser_ran: false, gate: { verdict: 'not-proven', reasons: [reason], held_out_cases: split.held_out.length, baseline_passed: split.held_out.length - headroom, baseline_failed_by_run: fails }, spent: book.read() }, candidateText: skillText }
  }

  const open = sealedScorer(scorer, { allowedIds: [...split.train, ...split.validation].map((c) => c.id), book })
  const result = await optimiser.optimise({ input, scorer: open, budget, workDir, scorerSession })
  const candidateText = result.candidateText
  const report = { ...base, optimiser_ran: true, candidate_sha256: sha256(candidateText), proposals: result.proposals, notes: result.notes || [] }
  if (candidateText === skillText) {
    return { report: { ...report, gate: { verdict: 'not-proven', reasons: ['the optimiser returned the current text: nothing to compare'] }, spent: book.read() }, candidateText }
  }
  const bounds = boundedEdit(skillText, candidateText)
  report.bounded_edit = bounds
  if (!bounds.ok) {
    return { report: { ...report, gate: { verdict: 'rejected', reasons: bounds.problems.map((p) => `outside the edit bounds: ${p}`) }, spent: book.read() }, candidateText }
  }

  // The candidate meets held-out here for the first time, after the optimiser is done.
  const candidateRuns = await heldOutRuns(scorer, candidateText, split.held_out)
  const verdict = gateRuns({ heldOut: split.held_out, baselineRuns, candidateRuns, deterministic: scorer.deterministic, seed, resamples })
  return { report: { ...report, gate: verdict, spent: book.read() }, candidateText }
}
