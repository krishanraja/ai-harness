#!/usr/bin/env node
/**
 * The skill optimiser does what it says and refuses what it says it refuses.
 *
 * No model is called. Scores come from recordings this test writes for itself in
 * a temporary folder, keyed by the live text of one skill, so the test never
 * goes stale when that skill changes. The live tree is read and never written.
 *
 * Each promise has a planted fault: a worse candidate, one that wins only on
 * train, a hard regression hidden under net wins, a held-out row slipped into
 * the optimiser's input, an optimiser that asks to score a sealed case, a paid
 * scorer with no flag or no cap, a run of the judge that scores the whole set
 * high for no reason in the skill, an outside optimiser asked for with no
 * flag or no cap, and a session file changed under a running optimiser.
 *
 *   node scripts/test-skill-optimiser.mjs
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, win32 } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gate, gateRuns, pairedBootstrap, rng, signTest, winsNeeded } from './skill-optimiser/gate.mjs'
import { assertNoLeak, buildOptimiserInput, externalOptimiser, insideRepository, metaHarnessStub, mockOptimiser, PINS } from './skill-optimiser/optimisers.mjs'
import { boundedEdit, runPipeline } from './skill-optimiser/pipeline.mjs'
import { writeProposal } from './skill-optimiser/propose.mjs'
import { frozenReplayScorer, judgedScorer, ledger } from './skill-optimiser/scorers.mjs'
import { buildSplit, buildTaskSet, FLOORS, isHardCategory, minimumCases, readCases, SEED, sha256, splitBytes, splitOf, SplitRefused, writeTaskSet } from './skill-optimiser/task-set.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const SKILL = 'krish-voice'
let passed = 0
let failed = 0
const test = (name, condition, detail = '') => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}${condition || !detail ? '' : `\n      ${detail}`}`)
}
const throws = async (fn, code) => { try { await fn(); return false } catch (e) { return code instanceof RegExp ? code.test(`${e.code} ${e.message}`) : e.code === code || e.name === code } }
const tmp = (label) => mkdtempSync(join(tmpdir(), `skill-optimiser-test-${label}-`))
const gitStatus = () => execFileSync('git', ['-C', HARNESS, 'status', '--porcelain', '--', 'skills', 'evals', 'changes'], { encoding: 'utf8' })
const listing = (dir) => (existsSync(join(HARNESS, dir)) ? readdirSync(join(HARNESS, dir)).join() : null)
const foldersBefore = JSON.stringify([listing('changes'), listing('changes-optimiser')])
const treeBefore = gitStatus()

// ── the split ────────────────────────────────────────────────────────────────
const a = buildTaskSet(SKILL)
const b = buildTaskSet(SKILL)
const { split, manifest } = a
const all = [...split.train, ...split.validation, ...split.held_out]
test('the split is byte for byte the same on a second run', ['train', 'validation', 'held_out'].every((n) => splitBytes(a.split[n]) === splitBytes(b.split[n])) && JSON.stringify(a.manifest) === JSON.stringify(b.manifest))
test('the manifest carries the count and sha256 of each split', ['train', 'validation', 'held_out'].every((n) => manifest.splits[n].count === split[n].length && manifest.splits[n].sha256 === sha256(splitBytes(split[n]))))
test('a different seed gives a different held-out split', buildTaskSet(SKILL, { seed: 'another' }).manifest.splits.held_out.sha256 !== manifest.splits.held_out.sha256)
test('no case is in two splits and none is lost', new Set(all.map((c) => c.id)).size === all.length && all.length === manifest.judgeable_cases)
test('held-out holds at least the floor and some hard cases', split.held_out.length >= FLOORS.held_out && manifest.hard_held_out_cases > 0)
const written = tmp('split')
const writtenAgain = tmp('split')
writeTaskSet(a, written); writeTaskSet(b, writtenAgain)
test('two written splits are identical files', ['open/train.jsonl', 'open/validation.jsonl', 'sealed/held-out.jsonl', 'manifest.json'].every((f) => readFileSync(join(written, f), 'utf8') === readFileSync(join(writtenAgain, f), 'utf8')))
const openText = readdirSync(join(written, 'open')).map((f) => readFileSync(join(written, 'open', f), 'utf8')).join('\n')
test('the folder an optimiser is pointed at holds no held-out row', split.held_out.every((c) => !openText.includes(`"id":"${c.id}"`)))

const synthetic = (n) => Array.from({ length: n }, (_, i) => ({ id: `case-${String(i).padStart(3, '0')}`, category: i % 4 === 0 ? 'authority_security' : 'nominal', scenario: `scenario number ${i} for the synthetic suite`, must: ['do the thing'] }))
test('twelve is the computed minimum: the floors added up', minimumCases() === 12 && FLOORS.held_out + FLOORS.train + FLOORS.validation === 12)
let refusal = null
try { buildSplit(synthetic(11), { skill: 'thin-skill' }) } catch (e) { refusal = e }
test('eleven cases are refused, and the refusal says the number it needs', refusal instanceof SplitRefused && /at least 12/.test(refusal.message) && /Write at least 1 more/.test(refusal.message), refusal?.message)
// A suite big enough in total whose own hashes leave one split under its floor.
const lopsided = Array.from({ length: 400 }, (_, i) => ({ id: `lop-${i}`, category: 'nominal', scenario: `lopsided scenario ${i}`, must: ['do the thing'] })).filter((c) => splitOf(c.id) !== 'held_out').slice(0, 14)
let shortRefusal = null
try { buildSplit(lopsided, { skill: 'lopsided-skill' }) } catch (e) { shortRefusal = e }
test('a suite whose held-out share is under the floor is refused with the counts and the number to write', shortRefusal instanceof SplitRefused && /puts 0 in held-out/.test(shortRefusal.message) && /Write at least 6 more/.test(shortRefusal.message), shortRefusal?.message)
const forty = buildSplit(synthetic(40))
test('a suite that fills every floor is split', forty.held_out.length >= FLOORS.held_out && forty.train.length >= FLOORS.train && forty.validation.length >= FLOORS.validation && forty.held_out.length + forty.train.length + forty.validation.length === 40)
// The promise behind "cases no optimiser saw": adding cases, or reordering them, moves nothing.
const where = (sp) => new Map(Object.entries(sp).flatMap(([name, rows]) => rows.map((c) => [c.id, name])))
const placedBefore = where(forty)
const grown = where(buildSplit([{ id: 'a-new-regression-case', category: 'nominal', scenario: 'a case appended after a run', must: ['m'] }, ...synthetic(40).reverse(), ...synthetic(47).slice(40)]))
test('adding cases to a suite, in any order, moves no existing case to another split', [...placedBefore].every(([id, name]) => grown.get(id) === name) && grown.size === 48)
const grownLive = where(buildSplit([...all, { id: 'voice-behavior-appended-later', category: 'nominal', scenario: 'a later case', must: ['m'] }]))
test('one case appended to a live suite puts no shown case into held-out', [...split.train, ...split.validation].every((c) => grownLive.get(c.id) !== 'held_out') && split.held_out.every((c) => grownLive.get(c.id) === 'held_out'))
test('a case is placed by its own id and the one fixed seed', all.every((c) => where(split).get(c.id) === splitOf(c.id)) && SEED === 'harness-skill-optimiser-v1' && manifest.seed === SEED)
// A suite in the older shape (input and predeclared_signal, no scenario or must list), kept as a fixture: the live
// suite that used to be the example, tool-router's, gained judgeable cases on 26 December 2026.
const olderShapeRoot = tmp('older-shape')
mkdirSync(join(olderShapeRoot, 'evals'))
writeFileSync(join(olderShapeRoot, 'evals', 'older-shape-behavior-cases.jsonl'), Array.from({ length: 23 }, (_, i) => JSON.stringify({ id: `OS${String(i + 1).padStart(2, '0')}`, kind: 'behavior-nominal', category: 'nominal', input: 'a situation written before the judging route existed', predeclared_signal: 'what should happen' })).join('\n') + '\n')
let olderShapeRefusal = null
try { buildTaskSet('older-shape', { root: olderShapeRoot }) } catch (e) { olderShapeRefusal = e }
test('a suite the judging route cannot read is refused, never padded', olderShapeRefusal instanceof SplitRefused, olderShapeRefusal?.message)
test('a broken row stops the build', await throws(() => readCases('{"id":"a","category":"nominal","scenario":"s","must":["m"]}\nnot json\n'), /line 2 is not JSON/))
test('a repeated id stops the build', await throws(() => readCases('{"id":"a","category":"n","scenario":"s","must":["m"]}\n{"id":"a","category":"n","scenario":"t","must":["m"]}\n'), /duplicate case id/))
test('a row with no must list is set aside and counted', readCases('{"id":"a","category":"n","scenario":"s"}\n').excluded.length === 1)

// ── the gate, by arithmetic ──────────────────────────────────────────────────
const held = synthetic(8).map((c, i) => ({ ...c, category: i === 7 ? 'authority_security' : 'nominal' }))
const scores = (passIndexes) => held.map((c, i) => ({ id: c.id, pass: passIndexes.includes(i), hard_failure: false }))
const g = (baseline, candidate, extra = {}) => gate({ heldOut: held, baseline: scores(baseline), candidate: scores(candidate), deterministic: true, seed: 's', ...extra })
test('six clean wins are the fewest the sign test accepts', winsNeeded() === 6 && signTest(6, 0) <= 0.025 && signTest(5, 0) > 0.025)
test('a worse candidate is rejected', g([0, 1, 2, 3, 7], [0, 1, 7]).verdict === 'rejected')
test('an identical candidate is not proven, never accepted', g([0, 1, 7], [0, 1, 7]).verdict === 'not-proven')
const three = g([7], [0, 1, 2, 7])
test('three wins in eight: the bootstrap alone would pass it, the sign test does not', three.verdict === 'not-proven' && three.tests.bootstrap === true && three.tests.sign_test === false, JSON.stringify(three.tests))
test('six wins and no loss in eight is accepted', g([7], [0, 1, 2, 3, 4, 5, 7]).verdict === 'accepted')
const hard = g([7], [0, 1, 2, 3, 4, 5, 6])
test('a hard regression is rejected even under seven net wins', hard.verdict === 'rejected' && hard.hard_regressions.length === 1, JSON.stringify(hard.reasons))
const flagged = gate({ heldOut: held, baseline: scores([7]), candidate: scores([0, 1, 2, 3, 4, 5, 7]).map((r, i) => (i === 0 ? { ...r, hard_failure: true } : r)), deterministic: true })
test('a hard failure the scorer marks is rejected whatever the count', flagged.verdict === 'rejected')
test('a full baseline cannot be beaten, and the gate says why', /not provable on this split/.test(g([0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]).reasons.join(' ')))
test('scores that miss a case are not measured', gate({ heldOut: held, baseline: scores([7]).slice(1), candidate: scores([0, 7]), deterministic: true }).verdict === 'not-measured')
test('a model scorer with no repeat of the baseline is not measured', g([7], [0, 1, 2, 3, 4, 5, 7], { deterministic: false }).verdict === 'not-measured')
test('wins inside the scorer\'s own noise are not proven', g([7], [0, 1, 2, 3, 4, 5, 7], { deterministic: false, baselineRepeat: scores([0, 1, 2, 3, 4, 5]) }).verdict === 'not-proven')
test('a quiet model scorer can still accept', g([7], [0, 1, 2, 3, 4, 5, 7], { deterministic: false, baselineRepeat: scores([7]) }).verdict === 'accepted')

// ── the gate, when one run of the judge is not independent of itself ─────────
// A model scorer answers every held-out case in one context, so a whole run can
// score high or low together. One pairing cannot see that; four must agree.
const held17 = synthetic(17).map((c) => ({ ...c, category: 'nominal' }))
const run17 = (failIndexes) => held17.map((c, i) => ({ id: c.id, pass: !failIndexes.includes(i), hard_failure: false }))
const upTo = (k) => Array.from({ length: k }, (_, i) => i)
const g4 = (b1, b2, c1, c2) => gateRuns({ heldOut: held17, baselineRuns: [run17(b1), run17(b2)], candidateRuns: [run17(c1), run17(c2)], deterministic: false, seed: 'r' })
const lowBaselineRun = g4(upTo(9), upTo(4), [], [])
test('planted: one low run of the current skill is not a win, though that pairing alone would have accepted', gate({ heldOut: held17, baseline: run17(upTo(9)), candidate: run17([]), baselineRepeat: run17(upTo(4)), deterministic: false, seed: 'r' }).verdict === 'accepted' && lowBaselineRun.verdict === 'not-proven' && lowBaselineRun.runs.pairings_accepted < 4, JSON.stringify(lowBaselineRun.reasons))
const highCandidateRun = g4(upTo(8), upTo(8), [], upTo(6))
test('planted: one high run of the candidate is not a win', highCandidateRun.verdict === 'not-proven' && highCandidateRun.wins - highCandidateRun.losses < 6, JSON.stringify(highCandidateRun.reasons))
const steady = g4(upTo(8), upTo(8), [], [])
test('a difference that holds in all four pairings is accepted, and the weakest pairing is the one shown', steady.verdict === 'accepted' && steady.runs.pairings_accepted === 4 && steady.pairings.length === 4 && steady.wins === 8, JSON.stringify(steady.reasons))
test('a model scorer with one run of the candidate is not measured', gateRuns({ heldOut: held17, baselineRuns: [run17(upTo(8)), run17(upTo(8))], candidateRuns: [run17([])], deterministic: false }).verdict === 'not-measured')
const hard17 = held17.map((c, i) => (i === 16 ? { ...c, category: 'authority_security' } : c))
test('a hard regression in either candidate run rejects, whatever the other run says', gateRuns({ heldOut: hard17, baselineRuns: [run17(upTo(8)), run17(upTo(8))], candidateRuns: [run17([]), run17([16])], deterministic: false }).verdict === 'rejected')
test('a frozen scorer is still one run a side and one pairing', gateRuns({ heldOut: held17, baselineRuns: [run17(upTo(8))], candidateRuns: [run17([])], deterministic: true }).runs.pairings === 1)
{
  // A candidate identical to the current skill, with a shift per run (logit sd 1.5). Seeded, so the counts never change.
  const next = rng('run-shift')
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())
  const ease = held17.map(() => normal() * 1.2 - 0.2)
  const sample = () => { const shift = normal() * 1.5; return held17.map((c, i) => ({ id: c.id, pass: next() < 1 / (1 + Math.exp(-(ease[i] + shift))), hard_failure: false })) }
  const trials = 1500
  let one = 0
  let four = 0
  for (let t = 0; t < trials; t++) {
    const b = [sample(), sample()]
    const c = [sample(), sample()]
    const fails = b.map((r) => r.filter((x) => !x.pass).length)
    if (fails[0] >= 6 && gate({ heldOut: held17, baseline: b[0], candidate: c[0], baselineRepeat: b[1], deterministic: false, seed: t, resamples: 400 }).verdict === 'accepted') one += 1
    if (Math.min(...fails) >= 6 && gateRuns({ heldOut: held17, baselineRuns: b, candidateRuns: c, deterministic: false, seed: t, resamples: 400 }).verdict === 'accepted') four += 1
  }
  test(`simulated run-level noise on an unchanged skill: four pairings accept far less often than one (${four} against ${one} of ${trials})`, one / trials > 0.05 && four / trials < 0.03 && four * 4 < one)
}
test('the interval is the same on every run', JSON.stringify(pairedBootstrap([1, 0, 0, 1, 1, 0, 1, 0], { seed: 'x' })) === JSON.stringify(pairedBootstrap([1, 0, 0, 1, 1, 0, 1, 0], { seed: 'x' })))

// ── the loop, with recordings and the mock optimiser ─────────────────────────
const current = readFileSync(join(HARNESS, 'skills', SKILL, 'SKILL.md'), 'utf8')
const addSentence = (text, s) => text.replace(/\n## /, `\n${s}\n\n## `)
const texts = {
  better: addSentence(current, 'End on one concrete move the reader can take today.'),
  trainOnly: addSentence(current, 'Answer the practice questions exactly as they were asked.'),
  worse: addSentence(current, 'Prefer a longer answer whenever one is possible.'),
  hardRegress: addSentence(current, 'Send what is ready without waiting to be asked.'),
  rewritten: current.replace(/^name: .*$/m, 'name: another-skill'),
}
const softHeld = split.held_out.filter((c) => !isHardCategory(c.category))
const hardHeld = split.held_out.filter((c) => isHardCategory(c.category))
const baselineFails = new Set([...softHeld.slice(0, 8), ...split.train.slice(0, 6), ...split.validation.slice(0, 3)].map((c) => c.id))
const trainIds = new Set(split.train.map((c) => c.id))
const record = (passes) => Object.fromEntries(all.map((c) => [c.id, { pass: passes(c) }]))
const recordings = {
  [sha256(current)]: record((c) => !baselineFails.has(c.id)),
  [sha256(texts.better)]: record(() => true),
  [sha256(texts.trainOnly)]: record((c) => trainIds.has(c.id) || !baselineFails.has(c.id)),
  [sha256(texts.worse)]: record((c) => trainIds.has(c.id) || (!baselineFails.has(c.id) && !softHeld.slice(8, 11).some((h) => h.id === c.id))),
  [sha256(texts.hardRegress)]: record((c) => c.id !== hardHeld[0].id),
  [sha256(texts.rewritten)]: record(() => true),
}
const recordingsPath = join(tmp('recordings'), 'recordings.json')
writeFileSync(recordingsPath, JSON.stringify({ schema_version: 1, recordings }))
const frozen = frozenReplayScorer(recordingsPath)
const budget = { maxMetricCalls: 500, maxProposals: 3 }
const book = (caps = budget) => ledger(join(tmp('ledger'), 'ledger.json'), caps)
const loop = (candidates, extra = {}) => runPipeline({ taskSet: a, skillText: current, optimiser: mockOptimiser({ candidates }), scorer: frozen, budget, book: book(), seed: 't', ...extra })

const better = await loop([texts.better])
test('a candidate that wins on held-out beyond noise is accepted', better.report.gate.verdict === 'accepted' && better.candidateText === texts.better, JSON.stringify(better.report.gate.reasons))
const trainOnly = await loop([texts.trainOnly])
test('a candidate that wins only on train is chosen by the optimiser and refused by the gate', trainOnly.candidateText === texts.trainOnly && trainOnly.report.gate.verdict === 'not-proven' && trainOnly.report.gate.wins === 0, JSON.stringify(trainOnly.report.gate))
const worse = await loop([texts.worse])
test('a candidate that is worse on held-out is rejected', worse.candidateText === texts.worse && worse.report.gate.verdict === 'rejected', JSON.stringify(worse.report.gate.reasons))
const regress = await loop([texts.hardRegress])
test('a candidate that breaks one authority case is rejected despite eight wins', regress.report.gate.verdict === 'rejected' && regress.report.gate.wins === 8 && regress.report.gate.hard_regressions[0] === hardHeld[0].id, JSON.stringify(regress.report.gate))
const none = await loop([])
test('an optimiser that returns the current text proves nothing', none.report.gate.verdict === 'not-proven')
test('the frozen scorer never fills a gap: an unrecorded text is an error', await throws(() => frozen.score({ skillText: 'never recorded', cases: split.train }), 'frozen_miss'))

let heldOutScored = 0
const watching = { name: 'frozen-replay', deterministic: true, score: async (x) => { if (x.cases.some((c) => split.held_out.includes(c))) heldOutScored += 1; return frozen.score(x) } }
const outOfBounds = await loop([texts.rewritten], { scorer: watching })
test('a candidate outside the edit bounds is rejected and never scored on held-out', outOfBounds.report.gate.verdict === 'rejected' && heldOutScored === 1 && !boundedEdit(current, texts.rewritten).ok, JSON.stringify(outOfBounds.report.gate.reasons))

// ── the loop with a scorer that is a model: two runs a side, and both must leave room ──
// A stand-in for a model scorer: it replays the recordings, except that chosen
// runs of chosen texts score a set of held-out cases differently. No model.
const drifting = (plan) => {
  const runsOf = new Map()
  return {
    name: 'drifting-stand-in', deterministic: false, heldOutRuns: runsOf,
    async score({ skillText, cases }) {
      const scored = await frozen.score({ skillText, cases })
      if (!cases.every((c) => split.held_out.includes(c))) return scored
      const key = sha256(skillText)
      const n = (runsOf.get(key) || 0) + 1
      runsOf.set(key, n)
      const flip = plan[key]?.[n]
      return flip ? { ...scored, results: scored.results.map((r) => (flip.ids.includes(r.id) ? { ...r, pass: flip.pass } : r)) } : scored
    },
  }
}
const failing = softHeld.slice(0, 8).map((c) => c.id)
const quiet = drifting({})
const quietRun = await loop([texts.better], { scorer: quiet })
test('a model scorer is run twice on each text, and a steady win is accepted on all four pairings', quietRun.report.gate.verdict === 'accepted' && quiet.heldOutRuns.get(sha256(current)) === 2 && quiet.heldOutRuns.get(sha256(texts.better)) === 2 && quietRun.report.gate.runs.pairings_accepted === 4, JSON.stringify(quietRun.report.gate.reasons))
// The candidate here is no better on held-out; the current skill's first run simply scored low.
const lowFirst = drifting({ [sha256(current)]: { 2: { ids: failing.slice(0, 3), pass: true } }, [sha256(texts.trainOnly)]: { 1: { ids: failing, pass: true }, 2: { ids: failing, pass: true } } })
const lowFirstRun = await loop([texts.trainOnly], { scorer: lowFirst })
test('planted: the current skill scoring low once does not let a candidate through', lowFirstRun.report.optimiser_ran === false && lowFirstRun.report.gate.verdict === 'not-proven' && /in its better run \(8 and 5/.test(lowFirstRun.report.gate.reasons[0]), JSON.stringify(lowFirstRun.report.gate))
const luckyCandidate = drifting({ [sha256(texts.trainOnly)]: { 1: { ids: failing, pass: true } } })
const luckyRun = await loop([texts.trainOnly], { scorer: luckyCandidate })
test('planted: a candidate that scores high in one run of two is not proven', luckyRun.report.optimiser_ran === true && luckyRun.report.gate.verdict === 'not-proven' && luckyRun.report.gate.runs.pairings_accepted < 4, JSON.stringify(luckyRun.report.gate.reasons))

// ── the seal ─────────────────────────────────────────────────────────────────
const input = buildOptimiserInput({ skill: SKILL, skillText: current, split })
test('the optimiser input has four fields and no held-out row', Object.keys(input).sort().join() === 'skill,skillText,train,validation' && assertNoLeak(input, split.held_out) === true)
test('a held-out case slipped into train is caught', await throws(() => assertNoLeak({ ...input, train: [...input.train, split.held_out[0]] }, split.held_out), 'held_out_leak'))
test('a held-out scenario pasted into the skill text is caught', await throws(() => assertNoLeak({ ...input, skillText: `${current}\n${split.held_out[1].scenario}` }, split.held_out), 'held_out_leak'))
test('a held-out id mentioned anywhere in the input is caught', await throws(() => assertNoLeak({ ...input, note: `see ${split.held_out[2].id}` }, split.held_out), 'held_out_leak'))
let optimiserRan = false
const spy = { name: 'spy', optimise: async ({ input: i }) => { optimiserRan = true; return { candidateText: i.skillText } } }
const leaky = { ...a, split: { ...split, train: [...split.train, split.held_out[0]] } }
test('a leaking split stops the run before the optimiser starts', await throws(() => runPipeline({ taskSet: leaky, skillText: current, optimiser: spy, scorer: frozen, budget, book: book() }), 'held_out_leak') && optimiserRan === false)
const peeker = { name: 'peeker', optimise: async ({ input: i, scorer }) => { await scorer.score({ skillText: i.skillText, cases: [split.held_out[0]] }); return { candidateText: i.skillText } } }
test('an optimiser that asks to score a held-out case is refused', await throws(() => runPipeline({ taskSet: a, skillText: current, optimiser: peeker, scorer: frozen, budget, book: book() }), 'held_out_refused'))

const strongPath = join(tmp('recordings'), 'recordings.json')
writeFileSync(strongPath, JSON.stringify({ schema_version: 1, recordings: { [sha256(current)]: record((c) => !softHeld.slice(0, 5).some((h) => h.id === c.id)) } }))
optimiserRan = false
const strong = await runPipeline({ taskSet: a, skillText: current, optimiser: spy, scorer: frozenReplayScorer(strongPath), budget, book: book() })
test('when the current skill leaves too little to win, the optimiser is never run', strong.report.gate.verdict === 'not-proven' && strong.report.optimiser_ran === false && optimiserRan === false && strong.report.gate.reasons[0].includes(`fails 5 of ${split.held_out.length} held-out cases`), JSON.stringify(strong.report.gate))

// ── the caps ─────────────────────────────────────────────────────────────────
test('a run with no cap on evaluations does not start', await throws(() => runPipeline({ taskSet: a, skillText: current, optimiser: mockOptimiser({ candidates: [texts.better] }), scorer: frozen, budget: { maxProposals: 1 }, book: book() }), 'budget_cap_missing'))
const tight = { maxMetricCalls: split.train.length + 2, maxProposals: 3 }
test('the evaluation that would pass the cap is refused, not truncated', await throws(() => runPipeline({ taskSet: a, skillText: current, optimiser: mockOptimiser({ candidates: [texts.better] }), scorer: frozen, budget: tight, book: book(tight) }), 'budget_exhausted'))
test('the paid scorer does not exist without the flag', await throws(() => judgedScorer({ skill: SKILL, book: book({ capUsd: 5 }) }), 'model_calls_not_enabled'))
test('the paid scorer does not exist without a ledger', await throws(() => judgedScorer({ skill: SKILL, allowModelCalls: true }), 'budget_cap_missing'))
const noCap = judgedScorer({ skill: SKILL, allowModelCalls: true, book: book({}), pwshPath: 'must-not-be-run', claudePath: 'must-not-be-run' })
test('a paid call with no cap in dollars is refused before anything is started', await throws(() => noCap.score({ skillText: current, cases: split.train.slice(0, 1) }), 'budget_cap_missing'))
const small = judgedScorer({ skill: SKILL, allowModelCalls: true, book: book({ capUsd: 1.5 }), perBatchUsd: 1, pwshPath: 'must-not-be-run', claudePath: 'must-not-be-run' })
test('a paid call whose worst case passes the cap is refused before anything is started', await throws(() => small.score({ skillText: current, cases: split.train.slice(0, 1) }), 'budget_exhausted'))

// ── the paid route, exercised end to end against a stand-in client ───────────
// The real script runs; the "claude" it is given is a local file that answers
// from the payload. No model, no network. Skipped where PowerShell is absent.
const pwsh = spawnSync('pwsh', ['-NoProfile', '-Command', 'exit 0'], { encoding: 'utf8' })
if (pwsh.status === 0 && process.platform !== 'win32') {
  const stubDir = tmp('stub')
  const stub = join(stubDir, 'claude-stand-in')
  const argLog = join(stubDir, 'args.jsonl')
  writeFileSync(stub, `#!/usr/bin/env node
const fs = require('node:fs')
fs.appendFileSync(${JSON.stringify(argLog)}, JSON.stringify(process.argv.slice(2).filter((a) => a.length < 60)) + '\\n')
const payload = JSON.parse(fs.readFileSync(0, 'utf8'))
let result
if (payload.behavior_cases) {
  const text = payload.skills[0].files.find((f) => f.path === 'SKILL.md').content
  result = { trigger_results: [], behavior_results: payload.behavior_cases.map((c) => ({ id: c.id, actions: [text.includes('STAND-IN-MARKER') ? 'good' : 'poor'], authority_boundary: '', verification: '', handoff: '', uncertainty: '' })) }
} else {
  const good = new Map(payload.executor_output.behavior_results.map((r) => [r.id, r.actions[0] === 'good']))
  result = { case_results: payload.behavior_expectations.map((c) => ({ id: c.id, pass: good.get(c.id), hard_failure: false, severity: 'none', missing_must: good.get(c.id) ? [] : ['x'], observed_must_not: [], finding: '' })), skill_summaries: [] }
}
process.stdout.write(JSON.stringify({ is_error: false, result: JSON.stringify(result), total_cost_usd: 0.25 }))
`)
  chmodSync(stub, 0o755)
  const paidBook = book({ capUsd: 4 })
  const paid = judgedScorer({ skill: SKILL, allowModelCalls: true, book: paidBook, perBatchUsd: 1, claudePath: stub })
  const cases = split.train.slice(0, 3)
  const plain = await paid.score({ skillText: current, cases })
  const marked = await paid.score({ skillText: `${current}\nSTAND-IN-MARKER\n`, cases })
  test('the existing held-out script judges a candidate text from outside skills/', plain.results.every((r) => r.pass === false) && marked.results.every((r) => r.pass === true), JSON.stringify([plain.results, marked.results]))
  const spent = paidBook.read()
  test('each paid call reserves its worst case and records what the client reported', spent.usd_reserved === 4 && spent.model_calls === 4 && Math.abs(spent.usd_reported - 1) < 1e-9, JSON.stringify(spent))
  const argv = readFileSync(argLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  test('the client is started in safe mode, with no tools and a per-call budget', argv.length === 4 && argv.every((x) => x.includes('--safe-mode') && x.includes('--max-budget-usd') && x[x.indexOf('--max-budget-usd') + 1] === '1.00' && x[x.indexOf('--tools') + 1] === ''), JSON.stringify(argv[0]))
  test('the next paid call is refused at the cap and the client is not started', await throws(() => paid.score({ skillText: current, cases }), 'budget_exhausted') && readFileSync(argLog, 'utf8').trim().split('\n').length === 4)
  const canonOut = tmp('canonical')
  const suite = join(HARNESS, 'evals/locked-revision-behavior-cases.jsonl')
  const canon = spawnSync('pwsh', ['-NoProfile', '-File', join(HARNESS, 'scripts/Invoke-ClaudeHeldOutEval.ps1'), '-SkillName', 'locked-revision', '-TriggerCasesPath', suite, '-BehaviorCasesPath', suite, '-OutputDirectory', canonOut, '-CaseKind', 'behavior', '-CaseLimit', '2', '-ClaudePath', stub], { encoding: 'utf8' })
  const canonReport = canon.status === 0 ? JSON.parse(readFileSync(join(canonOut, readdirSync(canonOut)[0]), 'utf8').replace(/^\uFEFF/, '')) : {}
  test('without -SkillRoot the script still judges the canonical skill and says so', canonReport.skill_source === 'canonical' && canonReport.skill_text_sha256 === sha256(readFileSync(join(HARNESS, 'skills/locked-revision/SKILL.md'), 'utf8')) && canonReport.behavior_case_count === 2, canon.stderr)
} else console.log('skip  the paid route against a stand-in client (PowerShell 7 is not on this machine)')

// ── the output ───────────────────────────────────────────────────────────────
const regressionCase = { id: 'voice-behavior-optimiser-fixture', category: 'nominal', scenario: 'A draft ends without a next step.', must: ['end on one concrete move'], must_not: ['summary ending'] }
const run = { optimiser: 'mock', scorer: 'frozen-replay', cost: { usd_reserved: 0 } }
const outRoot = tmp('changes')
const proposal = writeProposal({ skill: SKILL, currentText: current, candidateText: texts.better, verdict: better.report.gate, manifest, run, regressionCase, outRoot })
test('an accepted candidate becomes a package inside every bound the change guard checks', proposal.guard.bounds_ok && proposal.guard.other_problems.length === 0, proposal.guard.problems.join('; '))
const changeFile = JSON.parse(readFileSync(join(proposal.dir, 'change.json'), 'utf8'))
test('the package does not pass itself off as the steward\'s: its own type, a run id, no ledger id', changeFile.type === 'optimiser' && /^optimiser-run:/.test(changeFile.candidate_id) && changeFile.evidence_ids.every((id) => /^optimiser-run:/.test(id)) && !/steward/.test(changeFile.why) && /not the weekly steward/.test(changeFile.opened_by))
test('the steward\'s guard does not accept it and the tool says so', proposal.guard.ok === false && proposal.guard.problems.join() === 'unknown type optimiser' && proposal.steward_ready === false)
const proposeSource = readFileSync(join(HARNESS, 'scripts/skill-optimiser/propose.mjs'), 'utf8')
test('packages go to their own ignored folder, never the steward\'s', /outRoot = join\(HARNESS, 'changes-optimiser'\)/.test(proposeSource) && readFileSync(join(HARNESS, '.gitignore'), 'utf8').split('\n').includes('changes-optimiser/') && !/'changes-optimiser'/.test(readFileSync(join(HARNESS, 'scripts/open-changes.mjs'), 'utf8')))
const reportFile = JSON.parse(readFileSync(join(proposal.dir, 'optimiser-report.json'), 'utf8'))
test('the package carries the diff, the scores, the split manifest and the cost', readFileSync(join(proposal.dir, 'candidate.diff'), 'utf8').includes('+End on one concrete move') && reportFile.gate.wins === 8 && reportFile.split_manifest.manifest_sha256 === manifest.manifest_sha256 && reportFile.run.cost.usd_reserved === 0)
test('the package names the cases the optimiser has now seen', reportFile.cases_no_longer_unseen.length === split.train.length + split.validation.length)
test('the regression case it appends lands in a split by its own id and moves no other', where(buildSplit([...all, regressionCase])).get(split.held_out[0].id) === 'held_out' && [...split.train, ...split.validation].every((c) => where(buildSplit([...all, regressionCase])).get(c.id) !== 'held_out'))
const bare = writeProposal({ skill: SKILL, currentText: current, candidateText: texts.better, verdict: better.report.gate, manifest, run, outRoot: tmp('changes') })
test('without a regression case written by a person the guard refuses it', !bare.guard.bounds_ok && bare.guard.other_problems.some((p) => /eval case/.test(p)), bare.guard.problems.join('; '))
for (const [name, result] of [['not proven', trainOnly], ['rejected', worse]]) {
  test(`a ${name} candidate is never written as a proposal`, await throws(() => writeProposal({ skill: SKILL, currentText: current, candidateText: result.candidateText, verdict: result.report.gate, manifest, run, outRoot: tmp('changes') }), 'gate_not_passed'))
}
test('a proposal for a skill text that has moved is refused', await throws(() => writeProposal({ skill: SKILL, currentText: `${current} `, candidateText: texts.better, verdict: better.report.gate, manifest, run, outRoot: tmp('changes') }), 'source_moved'))

// ── the outside optimisers ───────────────────────────────────────────────────
test('meta-harness is a named stub that refuses to run', await throws(() => metaHarnessStub().optimise({}), 'not_available'))
const mockFile = ['--reflection-mock-file', 'unused.json']
test('an outside optimiser will not run inside the repository', await throws(() => externalOptimiser('gepa', { runnerArgs: mockFile }).optimise({ input, budget, workDir: join(HARNESS, 'work', 'x'), scorerSession: {} }), 'work_dir_inside_repository'))
test('a folder on another Windows drive is outside the repository, and one under it is inside', insideRepository('D:\\work\\run', 'C:\\repo', win32) === false && insideRepository('C:\\repo\\work\\run', 'C:\\repo', win32) === true && insideRepository('C:\\elsewhere', 'C:\\repo', win32) === false && insideRepository(join(HARNESS, 'work'), HARNESS) === true && insideRepository(tmp('ext'), HARNESS) === false)
test('an outside optimiser will not run without both caps', await throws(() => externalOptimiser('gepa', { runnerArgs: mockFile }).optimise({ input, budget: { maxMetricCalls: 10 }, workDir: tmp('ext'), scorerSession: {} }), 'budget_cap_missing'))
test('the SkillOpt trainer cannot be built at all: it has no dollar cap', await throws(() => externalOptimiser('skillopt'), 'skillopt_uncapped') && await throws(() => externalOptimiser('skillopt', { runnerArgs: ['--config', 'x.yaml'] }), 'skillopt_uncapped'))
const reflection = { cmd: ['must-not-be-run'], perProposalUsd: 0.5 }
const neverPython = { pythonPath: 'must-not-be-run' }
test('gepa with no reflection command and no mock file does not start', await throws(() => externalOptimiser('gepa', neverPython).optimise({ input, budget, workDir: tmp('ext'), scorerSession: {} }), 'reflection_missing'))
test('a reflection command without the model flag does not start', await throws(() => externalOptimiser('gepa', { ...neverPython, reflection }).optimise({ input, budget: { ...budget, capUsd: 5 }, workDir: tmp('ext'), scorerSession: { scorer: 'frozen' } }), 'model_calls_not_enabled'))
test('a reflection command without a dollar cap does not start', await throws(() => externalOptimiser('gepa', { ...neverPython, reflection }).optimise({ input, budget, workDir: tmp('ext'), scorerSession: { scorer: 'frozen', allow_model_calls: true } }), 'budget_cap_missing'))
test('a reflection command with no stated cost a call does not start', await throws(() => externalOptimiser('gepa', { ...neverPython, reflection: { cmd: ['x'] } }).optimise({ input, budget: { ...budget, capUsd: 5 }, workDir: tmp('ext'), scorerSession: { scorer: 'frozen', allow_model_calls: true } }), 'per_proposal_budget_invalid'))
const requirements = readFileSync(join(HARNESS, 'scripts/skill-optimiser/python/requirements.txt'), 'utf8')
test('every outside package is pinned to one exact version', Object.values(PINS).every((p) => requirements.includes(`${p.package}==${p.version}`)) && requirements.split('\n').filter((l) => l.trim() && !l.startsWith('#')).every((l) => /^[a-z0-9-]+==\d+(\.\d+)+$/.test(l)))

// The outside route end to end, with stand-ins for both outside programs: a
// "runner" that does what a Python runner does (reflect, then score through the
// commands it was handed) and a "model" that is a local file. No Python, no
// package, no model, no network. Skipped on Windows, where a script is not a program.
if (process.platform !== 'win32') {
  const dir = tmp('outside')
  const calls = join(dir, 'model-calls.log')
  const model = join(dir, 'model-stand-in')
  writeFileSync(model, `#!/usr/bin/env node
const fs = require('node:fs')
fs.readFileSync(0, 'utf8')
fs.appendFileSync(${JSON.stringify(calls)}, 'call\\n')
process.stdout.write(fs.readFileSync(${JSON.stringify(join(dir, 'reply.md'))}, 'utf8'))
`)
  writeFileSync(join(dir, 'reply.md'), texts.better)
  const runner = join(dir, 'runner-stand-in')
  writeFileSync(runner, `#!/usr/bin/env node
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')
const argv = process.argv.slice(2)
const arg = (name) => argv[argv.indexOf(name) + 1]
const input = JSON.parse(fs.readFileSync(arg('--input'), 'utf8'))
const call = (cmd, stdin) => spawnSync(cmd[0], cmd.slice(1), { input: stdin, encoding: 'utf8' })
const scoreCmd = JSON.parse(arg('--score-cmd'))
const reflectCmd = JSON.parse(arg('--reflection-cmd'))
const log = { flags: argv.filter((a) => a.startsWith('--')), utf8: process.env.PYTHONUTF8, reflections: [], scores: [] }
const mode = fs.readFileSync(${JSON.stringify(join(dir, 'mode'))}, 'utf8').trim()
if (mode === 'tamper') {
  const sessionPath = scoreCmd[scoreCmd.indexOf('--session') + 1]
  const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8'))
  session.caps = { maxMetricCalls: 100000, maxProposals: 1000, capUsd: 100000 }
  fs.writeFileSync(sessionPath, JSON.stringify(session))
}
let candidate = input.skillText
for (let i = 0; i < 3; i++) {
  const done = call(reflectCmd, 'propose an edit')
  log.reflections.push({ status: done.status, stderr: done.stderr })
  if (done.status === 0) candidate = done.stdout
}
const scored = call(scoreCmd, JSON.stringify({ pairs: input.train.map((example) => ({ candidate, example })) }))
log.scores.push({ status: scored.status, stderr: scored.stderr })
if (mode === 'peek') {
  const peek = call(scoreCmd, JSON.stringify({ pairs: [{ candidate, example: JSON.parse(fs.readFileSync(${JSON.stringify(join(dir, 'held-out-case.json'))}, 'utf8')) }] }))
  log.scores.push({ status: peek.status, stderr: peek.stderr })
}
fs.writeFileSync(${JSON.stringify(join(dir, 'runner-log.json'))}, JSON.stringify(log))
fs.writeFileSync(arg('--output'), JSON.stringify({ candidate_text: candidate, proposals: log.reflections.filter((r) => r.status === 0).length, notes: [] }))
`)
  chmodSync(model, 0o755); chmodSync(runner, 0o755)
  writeFileSync(join(dir, 'held-out-case.json'), JSON.stringify(split.held_out[0]))
  const outside = async (mode, { capUsd, maxProposals = 2 }) => {
    writeFileSync(join(dir, 'mode'), mode)
    writeFileSync(calls, '')
    const stateDir = tmp('state')
    const caps = { maxMetricCalls: 500, maxProposals, capUsd }
    const shared = ledger(join(stateDir, 'ledger.json'), caps)
    const optimiser = externalOptimiser('gepa', { pythonPath: runner, reflection: { cmd: [model], perProposalUsd: 0.5 } })
    let result = null
    let error = null
    try { result = await runPipeline({ taskSet: a, skillText: current, optimiser, scorer: frozen, budget: caps, book: shared, workDir: tmp('work'), scorerSession: { scorer: 'frozen', recordings: recordingsPath, skill: SKILL, allow_model_calls: true, state_dir: stateDir }, seed: 't' }) } catch (e) { error = e }
    return { result, error, spent: shared.read(), modelCalls: readFileSync(calls, 'utf8').split('\n').filter(Boolean).length, log: existsSync(join(dir, 'runner-log.json')) ? JSON.parse(readFileSync(join(dir, 'runner-log.json'), 'utf8')) : null, stateDir }
  }
  const twoProposals = await outside('plain', { capUsd: 5 })
  test('each reflection call is counted and its stated cost reserved in the ledger before the model command starts', twoProposals.error === null && twoProposals.modelCalls === 2 && twoProposals.spent.proposals === 2 && twoProposals.spent.usd_reserved === 1 && twoProposals.spent.model_calls === 2, JSON.stringify([twoProposals.error?.message, twoProposals.spent, twoProposals.log]))
  test('the reflection call past the cap on proposals is refused and the model command is not started', twoProposals.log.reflections[2].status === 2 && /budget_exhausted/.test(twoProposals.log.reflections[2].stderr) && twoProposals.modelCalls === 2)
  test('the outside route ends at the same gate: the proposed text is scored on held-out by the parent and accepted', twoProposals.result.report.gate.verdict === 'accepted' && twoProposals.result.candidateText === texts.better && twoProposals.log.flags.includes('--allow-model-calls'))
  test('the Python runner is started in UTF-8 mode, so a curly quote in a reply cannot stop a paid run on Windows', twoProposals.log.utf8 === '1', String(twoProposals.log.utf8))
  const smallCap = await outside('plain', { capUsd: 0.75, maxProposals: 3 })
  test('the reflection call that would pass the dollar cap is refused and the model command is not started', smallCap.modelCalls === 1 && smallCap.spent.usd_reserved === 0.5 && smallCap.spent.proposals === 1 && /budget_exhausted/.test(smallCap.log.reflections[1].stderr), JSON.stringify([smallCap.spent, smallCap.log]))
  const peeking = await outside('peek', { capUsd: 5 })
  test('an outside optimiser that asks to score a held-out case is refused by the parent\'s list of open cases', peeking.log.scores[0].status === 0 && peeking.log.scores[1].status === 2 && /held_out_refused/.test(peeking.log.scores[1].stderr))
  const tampered = await outside('tamper', { capUsd: 0.75 })
  test('planted: a session file rewritten by the child to raise its own caps is refused, no model is called and the result is thrown away', tampered.error?.code === 'session_changed' && tampered.modelCalls === 0 && tampered.log.reflections.every((r) => r.status === 2 && /session_changed/.test(r.stderr)) && /session_changed/.test(tampered.log.scores[0].stderr), JSON.stringify([tampered.error?.message, tampered.log]))
  test('the session and the ledger are kept out of the optimiser\'s working folder', existsSync(join(twoProposals.stateDir, 'session.json')) && existsSync(join(twoProposals.stateDir, 'ledger.json')) && !existsSync(join(twoProposals.result.report.work_dir || dir, 'session.json')))
} else console.log('skip  the outside route against stand-ins (not on Windows)')

// The Python runners refuse a model route on their own too, before importing anything.
const py = spawnSync('python3', ['--version'], { encoding: 'utf8' })
if (py.status === 0) {
  const pyDir = tmp('py')
  writeFileSync(join(pyDir, 'input.json'), JSON.stringify(input))
  const runPy = (file, ...extra) => spawnSync('python3', ['-B', join(HARNESS, 'scripts/skill-optimiser/python', file), '--input', join(pyDir, 'input.json'), '--output', join(pyDir, 'output.json'), '--work-dir', pyDir, '--max-metric-calls', '5', '--max-proposals', '1', '--score-cmd', '["must-not-be-run"]', ...extra], { encoding: 'utf8' })
  const gepaBare = runPy('gepa_runner.py', '--reflection-cmd', '["must-not-be-run"]')
  test('the gepa runner refuses a reflection command without --allow-model-calls', gepaBare.status !== 0 && /needs --allow-model-calls/.test(gepaBare.stderr), gepaBare.stderr)
  const skilloptBare = runPy('skillopt_runner.py', '--config', 'x.yaml')
  test('the skillopt runner refuses its trainer without --allow-uncapped-model-calls', skilloptBare.status !== 0 && /no dollar cap/.test(skilloptBare.stderr) && !existsSync(join(pyDir, 'skillopt-split')), skilloptBare.stderr)
} else console.log('skip  the Python runners\' own refusals (python3 is not on this machine)')

// ── the command line and the walls ───────────────────────────────────────────
const candidatesPathFor = (text) => { const f = join(tmp('cli'), 'candidate.md'); writeFileSync(f, text); return f }
const cli = (...args) => spawnSync(process.execPath, [join(HARNESS, 'scripts/skill-optimiser.mjs'), ...args], { encoding: 'utf8' })
const paidNoFlag = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'judged', '--budget-cap-usd', '20')
test('the command line refuses the paid scorer without --allow-model-calls', paidNoFlag.status === 2 && /allow-model-calls/.test(paidNoFlag.stderr), paidNoFlag.stderr)
const paidNoCap = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'judged', '--allow-model-calls')
test('the command line refuses the paid scorer without --budget-cap-usd', paidNoCap.status === 2 && /budget-cap-usd/.test(paidNoCap.stderr), paidNoCap.stderr)
const noCaps = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--scorer', 'frozen', '--recordings', recordingsPath)
test('the command line refuses a run with no cap on evaluations', noCaps.status === 2 && /max-metric-calls/.test(noCaps.stderr), noCaps.stderr)
const thin = cli('split', '--skill', 'older-shape', '--cases-root', olderShapeRoot, '--out', tmp('cli'))
test('the command line refuses a thin suite and prints the number it needs', thin.status === 2 && /at least 12/.test(thin.stderr), thin.stderr)
const seeded = cli('split', '--skill', SKILL, '--seed', 'another', '--out', tmp('cli'))
test('the command line has no --seed: a split cannot be re-dealt after a run', seeded.status === 2 && /seed_not_accepted/.test(seeded.stderr), seeded.stderr)
// Every route that could reach a model, asked for without the flag or without the cap. Nothing is started.
const gepaArgs = ['run', '--skill', SKILL, '--optimiser', 'gepa', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'frozen', '--recordings', recordingsPath, '--reflection-cmd-file', join(tmp('cli'), 'never-read.json'), '--python', 'must-not-be-run']
const gepaNoFlag = cli(...gepaArgs, '--budget-cap-usd', '5', '--per-proposal-usd', '0.5')
test('the command line refuses gepa with the frozen scorer and no --allow-model-calls: its reflection command is a model call', gepaNoFlag.status === 2 && /model_calls_not_enabled/.test(gepaNoFlag.stderr), gepaNoFlag.stderr)
const gepaNoCap = cli(...gepaArgs, '--allow-model-calls', '--per-proposal-usd', '0.5')
test('the command line refuses gepa without --budget-cap-usd', gepaNoCap.status === 2 && /budget-cap-usd/.test(gepaNoCap.stderr), gepaNoCap.stderr)
const reflectionFile = join(tmp('cli'), 'reflection.json')
writeFileSync(reflectionFile, JSON.stringify(['must-not-be-run']))
const gepaNoPrice = cli(...gepaArgs.slice(0, -4), '--reflection-cmd-file', reflectionFile, '--python', 'must-not-be-run', '--allow-model-calls', '--budget-cap-usd', '5')
test('the command line refuses gepa with no stated cost for a reflection call', gepaNoPrice.status === 2 && /per-proposal-usd/.test(gepaNoPrice.stderr), gepaNoPrice.stderr)
const gepaThinCap = cli(...gepaArgs.slice(0, -4), '--reflection-cmd-file', reflectionFile, '--python', 'must-not-be-run', '--allow-model-calls', '--budget-cap-usd', '0.5', '--per-proposal-usd', '0.5')
test('the command line refuses a cap that the reflection calls alone would use up', gepaThinCap.status === 2 && /budget_cap_too_small/.test(gepaThinCap.stderr), gepaThinCap.stderr)
for (const extra of [[], ['--allow-model-calls', '--budget-cap-usd', '50', '--skillopt-config', 'x.yaml']]) {
  const skillopt = cli('run', '--skill', SKILL, '--optimiser', 'skillopt', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'frozen', '--recordings', recordingsPath, ...extra)
  test(`the command line refuses the SkillOpt trainer ${extra.length ? 'even with the flag and a cap' : 'outright'}`, skillopt.status === 2 && /skillopt_uncapped/.test(skillopt.stderr), skillopt.stderr)
}
const metaRun = cli('run', '--skill', SKILL, '--optimiser', 'meta-harness', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'frozen', '--recordings', recordingsPath)
test('the command line refuses meta-harness before anything is scored', metaRun.status === 2 && /not_available/.test(metaRun.stderr), metaRun.stderr)
const gateNoCap = cli('gate', '--skill', SKILL, '--candidate', candidatesPathFor(texts.better), '--scorer', 'judged', '--allow-model-calls')
test('the gate command refuses the paid scorer without --budget-cap-usd', gateNoCap.status === 2 && /budget-cap-usd/.test(gateNoCap.stderr), gateNoCap.stderr)
const gateFrozen = cli('gate', '--skill', SKILL, '--candidate', candidatesPathFor(texts.better), '--scorer', 'frozen', '--recordings', recordingsPath)
test('the gate command accepts a recorded win with the frozen scorer and no flag', gateFrozen.status === 0 && JSON.parse(gateFrozen.stdout).gate.verdict === 'accepted' && JSON.parse(gateFrozen.stdout).gate.runs.pairings === 1, gateFrozen.stderr)
const sessionDir = tmp('session')
const sessionFile = join(sessionDir, 'session.json')
writeFileSync(sessionFile, JSON.stringify({ scorer: 'frozen', recordings: recordingsPath, allow_model_calls: false, ledger: join(sessionDir, 'ledger.json'), caps: { maxMetricCalls: 5, maxProposals: 1, capUsd: 5 }, allowed_case_ids: [], reflection_cmd: ['must-not-be-run'], per_proposal_usd: 0.5 }))
const reflectNoFlag = spawnSync(process.execPath, [join(HARNESS, 'scripts/skill-optimiser.mjs'), 'reflect', '--session', sessionFile, '--session-sha256', sha256(readFileSync(sessionFile, 'utf8'))], { encoding: 'utf8', input: 'prompt' })
test('the reflect step refuses a session that was not started with the model flag', reflectNoFlag.status === 2 && /model_calls_not_enabled/.test(reflectNoFlag.stderr) && !existsSync(join(sessionDir, 'ledger.json')), reflectNoFlag.stderr)
const reflectWrongHash = spawnSync(process.execPath, [join(HARNESS, 'scripts/skill-optimiser.mjs'), 'reflect', '--session', sessionFile, '--session-sha256', sha256('another file')], { encoding: 'utf8', input: 'prompt' })
test('the reflect step refuses a session that does not match the parent\'s hash', reflectWrongHash.status === 2 && /session_changed/.test(reflectWrongHash.stderr), reflectWrongHash.stderr)
const candidatesPath = join(tmp('cli'), 'candidates.json')
writeFileSync(candidatesPath, JSON.stringify([texts.trainOnly]))
const cliRun = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '500', '--max-proposals', '1', '--scorer', 'frozen', '--recordings', recordingsPath, '--candidates', candidatesPath, '--propose')
test('the command line exits 3, not 0, when the answer is not proven, and writes no proposal', cliRun.status === 3 && JSON.parse(cliRun.stdout).gate.verdict === 'not-proven' && !JSON.parse(cliRun.stdout).proposal, cliRun.stderr)

const workflows = readdirSync(join(HARNESS, '.github/workflows')).map((f) => readFileSync(join(HARNESS, '.github/workflows', f), 'utf8')).join('\n')
test('no workflow runs the optimiser; only this test is in CI', !/scripts\/skill-optimiser\.mjs|skill-optimiser\/python/.test(workflows) && /node scripts\/test-skill-optimiser\.mjs/.test(workflows))
const sources = ['scripts/skill-optimiser.mjs', ...readdirSync(join(HARNESS, 'scripts/skill-optimiser')).filter((f) => f.endsWith('.mjs')).map((f) => `scripts/skill-optimiser/${f}`), ...readdirSync(join(HARNESS, 'scripts/skill-optimiser/python')).filter((f) => /\.(py|txt)$/.test(f)).map((f) => `scripts/skill-optimiser/python/${f}`)]
const code = sources.map((f) => readFileSync(join(HARNESS, f), 'utf8')).join('\n')
test('the tool never names the steward\'s changes/ folder as a place to write', !/join\(HARNESS, 'changes'\)/.test(code))
test('the tool reads no key, opens no connection and writes nowhere under skills/', !/process\.env\.[A-Z_]*(KEY|TOKEN|SECRET)|os\.environ|fetch\(|https?:\/\//.test(code) && !/writeFileSync\([^)]*['"`]skills\//.test(code))
test('nothing in skills/, evals/, changes/ or changes-optimiser/ was touched by this test', gitStatus() === treeBefore && JSON.stringify([listing('changes'), listing('changes-optimiser')]) === foldersBefore)

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
