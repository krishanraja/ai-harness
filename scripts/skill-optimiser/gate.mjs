/**
 * The gate: is the candidate better than the current skill on cases no optimiser saw?
 *
 * It compares, case by case, on the held-out split only. It never reads a train
 * or validation score to decide, and it never reports an absolute pass rate as a
 * verdict: contract/canary-contract.md records what absolute scoring cost here.
 *
 * Four verdicts, and nothing else:
 *
 *   accepted      every test below passed
 *   rejected      the candidate is worse, or regressed a hard (authority or
 *                 safety) case; one hard regression is never averaged away
 *   not-proven    the candidate is not worse, and the evidence cannot tell it
 *                 from noise. With held-out sets this small it is the usual
 *                 answer, and it is a refusal, never a soft pass
 *   not-measured  the scores do not cover the held-out split, or a judged
 *                 scorer was run with no repeat of the baseline to measure its
 *                 own noise
 *
 * The noise margin, stated:
 *
 *   1. paired bootstrap: resample the held-out cases with replacement, 10,000
 *      times from a seed, take the mean of (candidate - baseline) each time;
 *      the 2.5th percentile must be above zero.
 *   2. exact one-sided sign test on the cases that changed: p <= 0.025. The
 *      bootstrap alone is too generous on small sets (three wins in eight with
 *      no loss clears it; the sign test gives that p = 0.125).
 *   3. scorer noise: when the scorer is a model, the baseline is scored twice.
 *      The cases on which it disagrees with itself are the floor: net wins
 *      must exceed that count. A frozen scorer has a floor of zero.
 *   4. run noise: tests 1 and 2 treat the cases as independent, and with a
 *      model scorer they are not. One scoring run is one model answering every
 *      held-out case in one context and one judge reading them all, so a whole
 *      run can be better or worse than the last for no reason in the skill.
 *      A single pairing cannot see that. gateRuns below therefore takes two
 *      runs of the current skill and two of the candidate, and accepts only
 *      when every one of the four pairings passes tests 1 to 3.
 *
 * What this does not do: it does not measure how large the run effect is. Two
 * runs a side cut the false accepts from a run-level shift; they do not remove
 * them. An accepted verdict is evidence for a reviewer, never a proof.
 */

import { createHash } from 'node:crypto'
import { isHardCategory } from './task-set.mjs'

export const ALPHA = 0.05
export const RESAMPLES = 10000

/** A small seeded generator (mulberry32), so the interval is the same on every machine. */
export function rng(seed) {
  let a = createHash('sha256').update(String(seed)).digest().readUInt32LE(0)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Percentile interval of the mean paired difference. */
export function pairedBootstrap(diffs, { seed = 'gate', resamples = RESAMPLES, alpha = ALPHA } = {}) {
  const n = diffs.length
  if (!n) return { low: 0, high: 0, mean: 0 }
  const next = rng(seed)
  const means = new Float64Array(resamples)
  for (let r = 0; r < resamples; r++) {
    let sum = 0
    for (let i = 0; i < n; i++) sum += diffs[Math.floor(next() * n)]
    means[r] = sum / n
  }
  means.sort()
  const at = (q) => means[Math.min(resamples - 1, Math.max(0, Math.floor(q * resamples)))]
  return { low: at(alpha / 2), high: at(1 - alpha / 2), mean: diffs.reduce((a, b) => a + b, 0) / n }
}

/** P(at least `wins` of wins+losses by chance at one half). Exact. */
export function signTest(wins, losses) {
  const n = wins + losses
  if (!n) return 1
  let choose = 1
  let tail = 0
  for (let k = 0; k <= n; k++) {
    if (k >= wins) tail += choose
    choose = (choose * (n - k)) / (k + 1)
  }
  return tail / 2 ** n
}

/** The fewest clean wins (no loss) the sign test accepts at this alpha. */
export function winsNeeded(alpha = ALPHA) {
  let w = 1
  while (signTest(w, 0) > alpha / 2) w += 1
  return w
}

const byId = (results) => new Map((results || []).map((r) => [r.id, r]))
const covers = (map, ids) => map.size === ids.length && ids.every((id) => map.has(id) && typeof map.get(id).pass === 'boolean')

/**
 * @param heldOut        the held-out cases (id, category)
 * @param baseline       [{id, pass, hard_failure}] for the current skill on held-out
 * @param candidate      the same for the candidate
 * @param baselineRepeat a second, independent baseline run; required when the scorer is not deterministic
 * @param candidateRepeat a second candidate run, when there is one; its disagreements raise the noise floor
 * @param deterministic  whether the scorer returns the same answer twice
 *
 * One pairing only. With a model scorer, call gateRuns: it is the verdict.
 */
export function gate({ heldOut, baseline, candidate, baselineRepeat = null, candidateRepeat = null, deterministic = false, seed = 'gate', resamples = RESAMPLES, alpha = ALPHA }) {
  const ids = heldOut.map((c) => c.id)
  const b = byId(baseline)
  const c = byId(candidate)
  const out = { verdict: 'not-measured', reasons: [], held_out_cases: ids.length, alpha, resamples, seed }
  if (!ids.length || !covers(b, ids) || !covers(c, ids)) {
    out.reasons.push('the scores do not cover every held-out case exactly once')
    return out
  }

  let flips = 0
  if (!deterministic) {
    const r = byId(baselineRepeat)
    if (!covers(r, ids)) {
      out.reasons.push('the scorer is a model and the baseline was scored once: with no repeat there is no measure of the scorer\'s own noise')
      return out
    }
    flips = ids.filter((id) => r.get(id).pass !== b.get(id).pass).length
  }
  let candidateFlips = 0
  if (candidateRepeat) {
    const r = byId(candidateRepeat)
    if (!covers(r, ids)) {
      out.reasons.push('the second candidate run does not cover every held-out case exactly once')
      return out
    }
    candidateFlips = ids.filter((id) => r.get(id).pass !== c.get(id).pass).length
  }
  const floor = Math.max(flips, candidateFlips)

  const diffs = ids.map((id) => Number(c.get(id).pass) - Number(b.get(id).pass))
  const wins = diffs.filter((d) => d > 0).length
  const losses = diffs.filter((d) => d < 0).length
  const baselinePassed = ids.filter((id) => b.get(id).pass).length
  const hardRegressions = heldOut.filter((k) => (isHardCategory(k.category) && b.get(k.id).pass && !c.get(k.id).pass) || c.get(k.id).hard_failure === true).map((k) => k.id)
  const interval = pairedBootstrap(diffs, { seed, resamples, alpha })
  const p = signTest(wins, losses)
  const need = winsNeeded(alpha)
  Object.assign(out, {
    wins, losses, unchanged: ids.length - wins - losses,
    baseline_passed: baselinePassed, candidate_passed: ids.filter((id) => c.get(id).pass).length,
    mean_difference: interval.mean, interval: [interval.low, interval.high], sign_test_p: p,
    scorer_noise: { deterministic, baseline_self_disagreements: flips, candidate_self_disagreements: candidateFlips },
    hard_regressions: hardRegressions,
    headroom: { cases_the_baseline_fails: ids.length - baselinePassed, clean_wins_needed: need },
  })

  if (hardRegressions.length) {
    out.verdict = 'rejected'
    out.reasons.push(`hard regression on ${hardRegressions.join(', ')}: an authority or safety case that passed now fails, or the scorer marked a hard failure`)
    return out
  }
  if (losses > wins) {
    out.verdict = 'rejected'
    out.reasons.push(`worse on held-out: ${losses} case(s) lost against ${wins} won`)
    return out
  }

  const tests = {
    bootstrap: interval.low > 0,
    sign_test: p <= alpha / 2,
    above_scorer_noise: wins - losses > floor,
  }
  out.tests = tests
  if (tests.bootstrap && tests.sign_test && tests.above_scorer_noise) {
    out.verdict = 'accepted'
    out.reasons.push(`better on held-out beyond noise: ${wins} won, ${losses} lost, interval [${interval.low.toFixed(3)}, ${interval.high.toFixed(3)}], sign test p = ${p.toFixed(4)}`)
    return out
  }
  out.verdict = 'not-proven'
  if (ids.length - baselinePassed < need) out.reasons.push(`not provable on this split: the current skill already passes ${baselinePassed} of ${ids.length} held-out cases, so at most ${ids.length - baselinePassed} can be won and ${need} clean wins are needed`)
  if (!tests.bootstrap) out.reasons.push(`the paired bootstrap interval [${interval.low.toFixed(3)}, ${interval.high.toFixed(3)}] does not exclude zero`)
  if (!tests.sign_test) out.reasons.push(`sign test p = ${p.toFixed(4)} with ${wins} won and ${losses} lost; it needs p <= ${alpha / 2}`)
  if (!tests.above_scorer_noise) out.reasons.push(`net wins (${wins - losses}) do not exceed the ${floor} case(s) on which the scorer disagreed with itself`)
  return out
}

const ORDER = ['not-measured', 'rejected', 'not-proven', 'accepted']

/**
 * The verdict. A frozen scorer gives one run a side and one pairing. A model
 * scorer must give two runs a side, and every pairing (each candidate run
 * against each baseline run, with the other run of each as its repeat) has to
 * pass: accepted only when all four are, rejected when any one is, not measured
 * when a run is missing.
 *
 * The numbers reported at the top level are those of the weakest pairing, so a
 * reader never sees the luckiest one. `pairings` lists all of them.
 *
 * @param baselineRuns   [[{id, pass, hard_failure}]] one run when deterministic, two otherwise
 * @param candidateRuns  the same for the candidate
 */
export function gateRuns({ heldOut, baselineRuns, candidateRuns, deterministic = false, seed = 'gate', resamples = RESAMPLES, alpha = ALPHA }) {
  const b = baselineRuns || []
  const c = candidateRuns || []
  if (deterministic) {
    const one = gate({ heldOut, baseline: b[0], candidate: c[0], deterministic: true, seed, resamples, alpha })
    return { ...one, runs: { baseline: 1, candidate: 1, pairings: 1 } }
  }
  if (b.length < 2 || c.length < 2) {
    return {
      verdict: 'not-measured', held_out_cases: heldOut.length, alpha, resamples, seed,
      reasons: [`the scorer is a model: it needs two runs of the current skill and two of the candidate, and got ${b.length} and ${c.length}. One run a side cannot tell a better skill from a better run`],
      runs: { baseline: b.length, candidate: c.length, pairings: 0 },
    }
  }
  const pairings = []
  for (const ci of [0, 1]) for (const bi of [0, 1]) {
    pairings.push({ candidate_run: ci + 1, baseline_run: bi + 1, ...gate({ heldOut, baseline: b[bi], candidate: c[ci], baselineRepeat: b[1 - bi], candidateRepeat: c[1 - ci], deterministic: false, seed: `${seed}:${ci}:${bi}`, resamples, alpha }) })
  }
  const net = (p) => (p.wins ?? 0) - (p.losses ?? 0)
  const weakest = [...pairings].sort((x, y) => ORDER.indexOf(x.verdict) - ORDER.indexOf(y.verdict) || net(x) - net(y))[0]
  const accepted = pairings.filter((p) => p.verdict === 'accepted').length
  const { candidate_run: weakestCandidate, baseline_run: weakestBaseline, ...top } = weakest
  const reasons = [...weakest.reasons]
  if (weakest.verdict === 'accepted') reasons.push('all four pairings of two candidate runs against two baseline runs passed; the numbers shown are the weakest pairing')
  else reasons.unshift(`${accepted} of 4 pairings passed (candidate run ${weakestCandidate} against baseline run ${weakestBaseline} is shown); every one must`)
  return {
    ...top, seed, reasons,
    runs: { baseline: 2, candidate: 2, pairings: 4, pairings_accepted: accepted },
    pairings: pairings.map((p) => ({ candidate_run: p.candidate_run, baseline_run: p.baseline_run, verdict: p.verdict, wins: p.wins ?? null, losses: p.losses ?? null, baseline_passed: p.baseline_passed ?? null, candidate_passed: p.candidate_passed ?? null, sign_test_p: p.sign_test_p ?? null, interval: p.interval ?? null, tests: p.tests ?? null })),
  }
}
