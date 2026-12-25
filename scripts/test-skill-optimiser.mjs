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
 * scorer with no flag or no cap.
 *
 *   node scripts/test-skill-optimiser.mjs
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gate, pairedBootstrap, signTest, winsNeeded } from './skill-optimiser/gate.mjs'
import { assertNoLeak, buildOptimiserInput, externalOptimiser, metaHarnessStub, mockOptimiser, PINS } from './skill-optimiser/optimisers.mjs'
import { boundedEdit, runPipeline } from './skill-optimiser/pipeline.mjs'
import { writeProposal } from './skill-optimiser/propose.mjs'
import { frozenReplayScorer, judgedScorer, ledger } from './skill-optimiser/scorers.mjs'
import { buildSplit, buildTaskSet, FLOORS, isHardCategory, minimumCases, readCases, sha256, splitBytes, SplitRefused, writeTaskSet } from './skill-optimiser/task-set.mjs'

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
test('thirteen is the computed minimum', minimumCases() === 13)
let refusal = null
try { buildSplit(synthetic(12), { skill: 'thin-skill' }) } catch (e) { refusal = e }
test('twelve cases are refused, and the refusal says the number it needs', refusal instanceof SplitRefused && /at least 13/.test(refusal.message) && /Write 1 more/.test(refusal.message), refusal?.message)
test('thirteen cases are split with six held out', buildSplit(synthetic(13)).held_out.length === 6)
let routerRefusal = null
try { buildTaskSet('tool-router') } catch (e) { routerRefusal = e }
test('a suite the judging route cannot read is refused, never padded', routerRefusal instanceof SplitRefused, routerRefusal?.message)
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
test('when the current skill leaves too little to win, the optimiser is never run', strong.report.gate.verdict === 'not-proven' && strong.report.optimiser_ran === false && optimiserRan === false && /5 of 20/.test(strong.report.gate.reasons[0]), JSON.stringify(strong.report.gate))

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
test('an accepted candidate becomes a package the change guard passes', proposal.guard.ok, proposal.guard.problems.join('; '))
const reportFile = JSON.parse(readFileSync(join(proposal.dir, 'optimiser-report.json'), 'utf8'))
test('the package carries the diff, the scores, the split manifest and the cost', readFileSync(join(proposal.dir, 'candidate.diff'), 'utf8').includes('+End on one concrete move') && reportFile.gate.wins === 8 && reportFile.split_manifest.manifest_sha256 === manifest.manifest_sha256 && reportFile.run.cost.usd_reserved === 0)
test('the package names the cases the optimiser has now seen', reportFile.cases_no_longer_unseen.length === split.train.length + split.validation.length)
const bare = writeProposal({ skill: SKILL, currentText: current, candidateText: texts.better, verdict: better.report.gate, manifest, run, outRoot: tmp('changes') })
test('without a regression case written by a person the guard refuses it', !bare.guard.ok && bare.guard.problems.some((p) => /eval case/.test(p)), bare.guard.problems.join('; '))
for (const [name, result] of [['not proven', trainOnly], ['rejected', worse]]) {
  test(`a ${name} candidate is never written as a proposal`, await throws(() => writeProposal({ skill: SKILL, currentText: current, candidateText: result.candidateText, verdict: result.report.gate, manifest, run, outRoot: tmp('changes') }), 'gate_not_passed'))
}
test('a proposal for a skill text that has moved is refused', await throws(() => writeProposal({ skill: SKILL, currentText: `${current} `, candidateText: texts.better, verdict: better.report.gate, manifest, run, outRoot: tmp('changes') }), 'source_moved'))

// ── the outside optimisers ───────────────────────────────────────────────────
test('meta-harness is a named stub that refuses to run', await throws(() => metaHarnessStub().optimise({}), 'not_available'))
test('an outside optimiser will not run inside the repository', await throws(() => externalOptimiser('gepa').optimise({ input, budget, workDir: join(HARNESS, 'work', 'x'), scorerSession: {} }), 'work_dir_inside_repository'))
test('an outside optimiser will not run without both caps', await throws(() => externalOptimiser('skillopt').optimise({ input, budget: { maxMetricCalls: 10 }, workDir: tmp('ext'), scorerSession: {} }), 'budget_cap_missing'))
const requirements = readFileSync(join(HARNESS, 'scripts/skill-optimiser/python/requirements.txt'), 'utf8')
test('every outside package is pinned to one exact version', Object.values(PINS).every((p) => requirements.includes(`${p.package}==${p.version}`)) && requirements.split('\n').filter((l) => l.trim() && !l.startsWith('#')).every((l) => /^[a-z0-9-]+==\d+(\.\d+)+$/.test(l)))

// ── the command line and the walls ───────────────────────────────────────────
const cli = (...args) => spawnSync(process.execPath, [join(HARNESS, 'scripts/skill-optimiser.mjs'), ...args], { encoding: 'utf8' })
const paidNoFlag = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'judged', '--budget-cap-usd', '20')
test('the command line refuses the paid scorer without --allow-model-calls', paidNoFlag.status === 2 && /allow-model-calls/.test(paidNoFlag.stderr), paidNoFlag.stderr)
const paidNoCap = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '10', '--max-proposals', '1', '--scorer', 'judged', '--allow-model-calls')
test('the command line refuses the paid scorer without --budget-cap-usd', paidNoCap.status === 2 && /budget-cap-usd/.test(paidNoCap.stderr), paidNoCap.stderr)
const noCaps = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--scorer', 'frozen', '--recordings', recordingsPath)
test('the command line refuses a run with no cap on evaluations', noCaps.status === 2 && /max-metric-calls/.test(noCaps.stderr), noCaps.stderr)
const thin = cli('split', '--skill', 'tool-router', '--out', tmp('cli'))
test('the command line refuses a thin suite and prints the number it needs', thin.status === 2 && /at least 13/.test(thin.stderr), thin.stderr)
const candidatesPath = join(tmp('cli'), 'candidates.json')
writeFileSync(candidatesPath, JSON.stringify([texts.trainOnly]))
const cliRun = cli('run', '--skill', SKILL, '--optimiser', 'mock', '--max-metric-calls', '500', '--max-proposals', '1', '--scorer', 'frozen', '--recordings', recordingsPath, '--candidates', candidatesPath, '--propose')
test('the command line exits 3, not 0, when the answer is not proven, and writes no proposal', cliRun.status === 3 && JSON.parse(cliRun.stdout).gate.verdict === 'not-proven' && !JSON.parse(cliRun.stdout).proposal, cliRun.stderr)

const workflows = readdirSync(join(HARNESS, '.github/workflows')).map((f) => readFileSync(join(HARNESS, '.github/workflows', f), 'utf8')).join('\n')
test('no workflow runs the optimiser; only this test is in CI', !/scripts\/skill-optimiser\.mjs|skill-optimiser\/python/.test(workflows) && /node scripts\/test-skill-optimiser\.mjs/.test(workflows))
const sources = ['scripts/skill-optimiser.mjs', ...readdirSync(join(HARNESS, 'scripts/skill-optimiser')).filter((f) => f.endsWith('.mjs')).map((f) => `scripts/skill-optimiser/${f}`), ...readdirSync(join(HARNESS, 'scripts/skill-optimiser/python')).filter((f) => /\.(py|txt)$/.test(f)).map((f) => `scripts/skill-optimiser/python/${f}`)]
const code = sources.map((f) => readFileSync(join(HARNESS, f), 'utf8')).join('\n')
test('the tool reads no key, opens no connection and writes nowhere under skills/', !/process\.env\.[A-Z_]*(KEY|TOKEN|SECRET)|os\.environ|fetch\(|https?:\/\//.test(code) && !/writeFileSync\([^)]*['"`]skills\//.test(code))
test('nothing in skills/, evals/ or changes/ was touched by this test', gitStatus() === treeBefore && !existsSync(join(HARNESS, 'changes', proposal.slug)))

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
