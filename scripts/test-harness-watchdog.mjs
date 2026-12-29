#!/usr/bin/env node
/** Offline fixtures only. No provider, model, GitHub token or local client needed. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { collectWatchdogSnapshot, evaluateWatchdog, validateJobManifest, watchdogAnnotations, watchdogSummary, watchdogVerdict } from './harness-watchdog.mjs'
import { measurementSeal } from './lib/repository-measurements.mjs'

const full = JSON.parse(readFileSync(fileURLToPath(new URL('../config/harness-jobs.json', import.meta.url)), 'utf8'))
const now = '2026-10-18T12:00:00.000Z', at = '2026-10-18T11:00:00.000Z', old = '2026-10-01T01:00:00.000Z'
const sha = 'a'.repeat(40), first = '1'.repeat(64), second = '2'.repeat(64)
// The production slots exactly as configured: optional, enabled, no account identity bound.
const production = () => {
  const value = structuredClone(full)
  value.jobs = value.jobs.filter((job) => ['central-checks', 'claude-cloud-account-1', 'claude-cloud-account-2', 'optional-local-sync'].includes(job.id))
  return value
}
// A manifest that makes both slots required again, with bound identities, so the required-source rules stay proven
// for the day a supported reader exists and Krish asks for it to gate health.
const manifest = () => {
  const value = production()
  for (const [id, account] of [['claude-cloud-account-1', first], ['claude-cloud-account-2', second]]) Object.assign(value.jobs.find((job) => job.id === id), { required: true, account_sha256: account })
  return value
}
const source = (account, details = {}) => ({
  schema_version: 1, id: `source.${account[0]}`, observed_at: at, repository: null, kind: 'source-run', evidence_class: 'production',
  source: { provider: 'claude-code-web', account_sha256: account, run_sha256: '3'.repeat(64) }, source_revision: sha,
  brain_revision: null, view_sha256: null, workflow: null, condition_sha256: null, opportunity_id: null, knowledge_ids: [],
  details: { status: 'complete', account_enumeration: 'complete', pagination: 'complete', sessions_read: 0, pages_read: 1, cursor_sha256: null, acknowledged_payload_sha256: null, ...details },
  receipt: { repository: 'ai-harness', commit: sha, path: 'state/source-receipt.json', sha256: '4'.repeat(64), run_id: 1, job_id: 2, execution_revision: sha },
})
const snapshot = () => {
  const measurements = [source(first), source(second)]
  return {
    revision: sha, targets: ['ai-harness', 'content-engine', 'AEO-Engine'], budget: { status: 'disabled' },
    workflows: { 'harness-steward.yml:schedule': { status: 'available', state: 'active', history_complete: true, runs: [{ id: 11, event: 'schedule', status: 'completed', conclusion: 'success', created_at: at, run_started_at: at, head_sha: sha, jobs_complete: true, jobs: [{ name: 'surfaces', status: 'completed', conclusion: 'success' }] }] } },
    evidence: {
      observations: { status: 'available', complete: true, rows: measurements.map((measurement) => ({ measurement })) },
      verification: { status: 'available', value: { verified_at: at, proofs: Object.fromEntries(measurements.map((m) => [measurementSeal(m), { status: 'source-receipt', receipt_sha256: m.receipt.sha256, source_commit: m.receipt.commit }])) } },
      heartbeats: { status: 'available', value: { 'harness-sync-lorimer': { last_run: at, status: 'blocked', reason: 'checkout-untracked' } } },
    },
  }
}
const report = (data = snapshot(), config = manifest()) => evaluateWatchdog(config, data, { now, execution: { revision: sha, run_id: 5, run_attempt: 1, event: 'workflow_dispatch' } })
const row = (value, id) => value.jobs.find((job) => job.id === id)
const run = (data) => data.workflows['harness-steward.yml:schedule'].runs[0]

validateJobManifest(full)
// Ruling (Krish, 2026-11-13): the two cloud-account reader slots are not required. They stay listed and enabled.
const slots = full.jobs.filter((job) => job.kind === 'source')
assert.deepEqual(slots.map((job) => job.id), ['claude-cloud-account-1', 'claude-cloud-account-2'])
assert.ok(slots.every((job) => job.required === false && job.enabled === true), 'Both slots are optional and still enabled, so a future reader reports into them')
assert.ok(slots.every((job) => /2026-11-13/.test(job.limits) && /record_harness_observation/.test(job.limits)), 'Each slot says why it is optional and names the live capture route')
assert.ok(slots.every((job) => job.account_sha256 === null), 'No production account identity is invented')
assert.equal(full.watchdog.activation, 'enabled')
for (const id of ['claude-cloud-account-1', 'claude-cloud-account-2']) assert.throws(() => validateJobManifest({ ...full, jobs: full.jobs.filter((job) => job.id !== id) }), /account-slot-removed/, `${id} must still exist`)
validateJobManifest(manifest())
const duplicate = manifest(); duplicate.jobs.find((job) => job.id === 'claude-cloud-account-2').account_sha256 = first
assert.throws(() => validateJobManifest(duplicate), /invalid-source-manifest/)

const healthy = report()
assert.equal(healthy.status, 'healthy')
assert.equal(healthy.central.status, 'healthy')
assert.equal(healthy.required_sources.healthy_accounts, 2)
assert.equal(row(healthy, 'claude-cloud-account-1').status, 'healthy-no-work', 'A verified account scan may legitimately find no new work')
assert.equal(healthy.optional_local.status, 'degraded')
assert.equal(healthy.optional_local.affects_central, false, 'A blocked PC does not block central execution')
assert.equal(healthy.run_id, 5)
assert.equal(healthy.execution_revision, sha)
assert.match(healthy.manifest_sha256, /^[a-f0-9]{64}$/)

let config
let data = snapshot(); data.workflows['harness-steward.yml:schedule'].runs = []
assert.equal(row(report(data), 'central-checks').status, 'never-started')
data = snapshot(); run(data).event = 'workflow_dispatch'
assert.equal(row(report(data), 'central-checks').status, 'never-started', 'A manual success cannot substitute for a scheduled run')
data = snapshot(); run(data).created_at = old; run(data).run_started_at = old
assert.equal(row(report(data), 'central-checks').status, 'stale')
data = snapshot(); run(data).jobs[0].conclusion = 'failure'
assert.equal(row(report(data), 'central-checks').status, 'failed')
data = snapshot(); run(data).status = 'in_progress'; run(data).jobs[0].status = 'in_progress'
assert.equal(row(report(data), 'central-checks').status, 'running')
data = snapshot(); delete run(data).jobs[0].status
assert.equal(row(report(data), 'central-checks').status, 'unverified', 'A missing job status is not evidence of work in progress')
data = snapshot(); run(data).status = 'PRIVATE_SENTINEL'
assert.equal(row(report(data), 'central-checks').status, 'unverified', 'A malformed workflow status cannot certify a passing job')
assert.ok(!JSON.stringify(report(data)).includes('PRIVATE_SENTINEL'))
data = snapshot(); run(data).jobs = [null]
assert.equal(row(report(data), 'central-checks').status, 'unverified', 'A damaged job list must not suppress all other checks')
data = snapshot(); run(data).run_started_at = '2026-10-18T08:00:00.000Z'; run(data).jobs[0].status = 'in_progress'
assert.equal(row(report(data), 'central-checks').status, 'overlong')
data = snapshot(); data.workflows['harness-steward.yml:schedule'].status = 'inaccessible'
assert.equal(row(report(data), 'central-checks').status, 'inaccessible')
data = snapshot(); run(data).jobs = []; data.workflows['harness-steward.yml:schedule'].history_complete = false
assert.equal(row(report(data), 'central-checks').status, 'partial', 'Bounded history cannot certify that a job never ran')
data = snapshot(); run(data).jobs[0].conclusion = 'skipped'; run(data).conclusion = 'failure'
assert.equal(row(report(data), 'central-checks').status, 'failed', 'An upstream failure cannot become healthy skipped work')
// A weekly job inside a daily workflow is skipped by its own condition six days in seven. A failed daily run that
// skipped it was not its failure unless the job was due then (2026-11-12: surfaces failed on a Thursday and
// central-proposals read failed although its Sunday run had passed).
config = manifest(); config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-proposals')))
const daily = (id, when, conclusion, propose) => ({ id, event: 'schedule', status: 'completed', conclusion, created_at: when, run_started_at: when, head_sha: sha, jobs_complete: true, jobs: [{ name: 'surfaces', status: 'completed', conclusion: conclusion === 'failure' ? 'failure' : 'success' }, { name: 'propose', status: 'completed', conclusion: propose }] })
const week = (runs) => { const value = snapshot(); value.workflows['harness-steward.yml:schedule'].runs = runs; return value }
data = week([daily(43, '2026-10-18T11:00:00.000Z', 'success', 'skipped'), daily(42, '2026-10-17T02:00:00.000Z', 'failure', 'skipped'), daily(41, '2026-10-15T01:00:00.000Z', 'success', 'success')])
assert.equal(row(report(data, config), 'central-proposals').status, 'healthy', 'A daily failure between weekly runs is not the weekly job\'s failure')
assert.equal(row(report(data, config), 'central-checks').status, 'healthy', 'The daily job is judged by its newest run')
data = week([daily(43, '2026-10-18T11:00:00.000Z', 'failure', 'skipped'), daily(41, '2026-10-11T01:00:00.000Z', 'success', 'success')])
assert.equal(row(report(data, config), 'central-proposals').status, 'failed', 'A failure on the day the weekly job was due blocked it')
assert.equal(row(report(data, config), 'central-proposals').reason, 'upstream-run-failed')
data = week([daily(42, '2026-10-17T02:00:00.000Z', 'failure', 'skipped')])
assert.equal(row(report(data, config), 'central-proposals').status, 'failed', 'With no run of its own in view, a blocked run still reads failed')
data = week([daily(43, '2026-10-18T11:00:00.000Z', 'success', 'skipped'), daily(41, '2026-10-01T01:00:00.000Z', 'success', 'success')])
assert.equal(row(report(data, config), 'central-proposals').status, 'stale', 'A weekly job not run for over a week is overdue')

// An earlier success is still inside its grace period. The latest scheduled
// run is complete and shows that the job it owed never executed.
const skipped = daily(44, at, 'success', 'skipped')
skipped.jobs[0].conclusion = 'skipped'
const prior = daily(43, '2026-10-17T11:00:00Z', 'success', 'success')
data = week([prior, skipped])
const missed = row(report(data, config), 'central-checks')
assert.equal(missed.status, 'missing', 'Yesterday cannot certify a skipped daily job')
assert.equal(missed.reason, 'scheduled-job-skipped')
assert.equal(missed.last_run_at, at)
assert.equal(missed.run_id, skipped.id)
const rerun = { ...prior, run_attempt: 2, run_started_at: at }
assert.equal(row(report(week([skipped, rerun])), 'central-checks').status, 'missing', 'A rerun from yesterday cannot mask a skipped job')
assert.equal(row(report(week([prior, { ...prior, jobs: [] }])), 'central-checks').reason, 'conflicting-run-history')
assert.equal(row(report(week([prior, structuredClone(prior)])), 'central-checks').status, 'healthy')
assert.equal(watchdogVerdict(report(data, config)).exit_code, 1)
assert.equal(row(report(data, config), 'central-proposals').status, 'healthy', 'A weekly job was not due after one day')
assert.equal(row(report(week([prior, { ...skipped, jobs: [] }])), 'central-checks').reason, 'scheduled-job-missing')
assert.equal(row(report(week([prior, { ...skipped, jobs: [], jobs_complete: false }])), 'central-checks').status, 'partial')
assert.equal(row(report(week([prior, { ...skipped, created_at: '2026-10-18T07:59:59Z', run_started_at: '2026-10-18T07:59:59Z' }])), 'central-checks').status, 'healthy', 'Before cadence minus grace an extra run is not due')
assert.equal(row(report(week([prior, { ...skipped, created_at: '2026-10-18T08:00:00Z', run_started_at: '2026-10-18T08:00:00Z' }])), 'central-checks').status, 'missing', 'The first due second counts')
data.workflows['harness-steward.yml:schedule'].runs.push(daily(45, '2026-10-18T11:15:00Z', 'success', 'skipped'))
assert.equal(row(report(data, config), 'central-checks').run_id, 45, 'The later successful run recovers the job')

const localSync = full.jobs.find((job) => job.id === 'optional-local-sync')
const localAt = (ageSeconds) => new Date(Date.parse(now) - ageSeconds * 1000).toISOString()
const limit = localSync.cadence_seconds + localSync.grace_seconds
for (const [last_run, status, outcome] of [
  [localAt(limit), 'ok', 'healthy'], [localAt(limit + 1), 'ok', 'stale'], [localAt(-301), 'ok', 'unverified'],
  ['invalid', 'ok', 'unverified'], [at, 'invalid', 'unverified'], [at, 'degraded', 'partial'], [at, 'blocked', 'failed'],
]) {
  data = snapshot()
  data.evidence.heartbeats.value[localSync.heartbeat_key] = { last_run, status }
  const checked = report(data)
  assert.equal(row(checked, localSync.id).status, outcome)
  assert.equal(checked.central.status, 'healthy', 'An optional local clock does not gate central work')
}
config = production()
config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-observation')))
data = snapshot()
run(data).jobs.push({ name: 'observe', status: 'completed', conclusion: 'success' })
data.evidence.heartbeats.value.observer = { last_run: at, status: 'blocked' }
assert.equal(row(report(data, config), 'central-observation').status, 'failed', 'An explicit failure beats a fresh timestamp')
data.evidence.heartbeats.value.observer = { last_run: at }
assert.equal(row(report(data, config), 'central-observation').status, 'healthy', 'Existing observer records have no status word')

// A conditional step inside a matrix job is proved by its own conclusion in the jobs API.
config = manifest(); config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-native-title-replay')))
const replayStep = full.jobs.find((job) => job.id === 'central-native-title-replay').step_name
const replay = (conclusion) => ['content-engine', 'AEO-Engine'].flatMap((r) => ['orientation', 'iteration'].map((k) => ({ name: `fresh-context (${r}, ${k})`, status: 'completed', conclusion: conclusion === 'failure' && !(r === 'content-engine' && k === 'iteration') ? 'success' : conclusion === 'failure' ? 'failure' : 'success', steps: [{ name: 'Check behaviour and observed context reads', status: 'completed', conclusion: 'success' }, { name: replayStep, status: 'completed', conclusion: r === 'content-engine' && k === 'iteration' ? conclusion : 'skipped' }] })))
const replayData = (conclusion) => { const value = snapshot(); value.workflows['repository-administration.yml:pull_request'] = { status: 'available', state: 'active', history_complete: true, runs: [{ id: 40, event: 'pull_request', head_branch: 'harness/brain-repository-administration-v2', status: 'completed', conclusion: conclusion === 'failure' ? 'failure' : 'success', created_at: at, run_started_at: at, head_sha: sha, jobs_complete: true, jobs: replay(conclusion) }] }; return value }
assert.equal(row(report(replayData('success'), config), 'central-native-title-replay').status, 'healthy')
assert.equal(row(report(replayData('success'), config), 'central-native-title-replay').output_verification, 'named-step-observed')
assert.equal(row(report(replayData('skipped'), config), 'central-native-title-replay').status, 'unverified', 'A step every matrix leg skipped never ran')
assert.equal(row(report(replayData('failure'), config), 'central-native-title-replay').status, 'failed')
config = manifest(); config.jobs.push({ ...structuredClone(full.jobs.find((job) => job.id === 'central-native-title-replay')), step_name: undefined })
assert.throws(() => validateJobManifest(JSON.parse(JSON.stringify(config))), /invalid-workflow-manifest/, 'A step proof names its step')

// The judge fails its job in order to say no. That holds one pull request and is not a broken worker (2026-12-22: one
// held pull request kept the watchdog red every hour). A panel that could not measure fails on another step.
const judgeJob = full.jobs.find((job) => job.id === 'central-judge')
config = manifest(); config.jobs.push(structuredClone(judgeJob))
const step = (name, conclusion = 'success', status = 'completed') => ({ name, status, conclusion })
const judged = (steps, conclusion = 'failure', extra = []) => { const value = snapshot(); value.workflows['harness-steward.yml:pull_request'] = { status: 'available', state: 'active', history_complete: true, runs: [{ id: 50, event: 'pull_request', head_branch: 'claude/held', status: 'completed', conclusion: 'failure', created_at: at, run_started_at: at, head_sha: sha, jobs_complete: true, jobs: [{ name: 'judge', status: 'completed', conclusion, steps }, ...extra] }] }; return value }
const ran = [step('Run both benches'), step('Post the review'), step('Record whether the panel measured this change')]
let block = report(judged([...ran, step('Fail on an unmeasured verdict', 'skipped'), step(judgeJob.verdict_step_name, 'failure'), step('Post Run actions/checkout')]), config)
assert.equal(row(block, 'central-judge').status, 'healthy', 'A measured block is the judge working')
assert.equal(row(block, 'central-judge').reason, 'measured-block-holds-its-pull-request', 'And the report still says it blocked')
assert.equal(row(block, 'central-judge').output_verification, 'named-verdict-step-observed')
assert.equal(watchdogVerdict(block).exit_code, 0)
for (const [why, steps, conclusion] of [
  ['an unmeasured verdict', [...ran, step('Fail on an unmeasured verdict', 'failure'), step(judgeJob.verdict_step_name, 'skipped')]],
  ['a broken panel', [step('The panel can still refuse a bad review', 'failure'), step(judgeJob.verdict_step_name, 'skipped')]],
  ['a second failed step', [step('Post the review', 'failure'), step(judgeJob.verdict_step_name, 'failure')]],
  ['a step that never finished', [step('Run both benches', null, 'in_progress'), step(judgeJob.verdict_step_name, 'failure')]],
  ['a timed out job', [...ran, step(judgeJob.verdict_step_name, 'failure')], 'timed_out'],
  ['the gate as it was named before', [...ran, step('Fail on a blocking or unmeasured verdict', 'failure')]],
  ['no steps reported', undefined],
]) {
  block = report(judged(steps, conclusion), config)
  assert.equal(row(block, 'central-judge').status, 'failed', `${why} stays failed`)
  assert.equal(watchdogVerdict(block).exit_code, 1, `${why} still turns the watchdog red`)
}
block = report(judged([step(judgeJob.verdict_step_name, 'failure')], 'failure', [{ name: 'judge', status: 'completed', conclusion: 'failure', steps: [step('Run both benches', 'failure')] }]), config)
assert.equal(row(block, 'central-judge').status, 'failed', 'One measured block never covers another job that broke')
assert.equal(row(report(judged([step('surfaces', 'success')], 'success'), config), 'central-judge').status, 'healthy')
config = manifest(); config.jobs.push({ ...structuredClone(judgeJob), verdict_step_name: '' })
assert.throws(() => validateJobManifest(config), /invalid-workflow-manifest/, 'A verdict step is named')

config = manifest(); config.jobs.push({ ...config.jobs[0], id: 'another-free-check' }); config.jobs[0].enabled = false
assert.equal(row(report(snapshot(), config), 'central-checks').status, 'prepared')
assert.notEqual(report(snapshot(), config).central.status, 'healthy', 'Preparing a required replacement is not proof it is active')

// An optional slot no reader can reach is reported as it is, and the watchdog is still healthy; a required one is not.
const readersOff = report(snapshot(), production())
assert.equal(row(readersOff, 'claude-cloud-account-1').status, 'inaccessible', 'An unread optional slot still shows what it is')
assert.equal(row(readersOff, 'claude-cloud-account-2').required, false)
assert.equal(readersOff.status, 'healthy', 'An optional inaccessible slot does not make the watchdog unhealthy')
assert.equal(readersOff.required_sources.expected_accounts, 0)
assert.match(watchdogSummary(readersOff), /\| claude-cloud-account-1 \| no \| inaccessible \|/)
data = snapshot(); data.evidence.observations.rows[1].measurement.observed_at = old
config = manifest(); config.jobs.find((job) => job.id === 'claude-cloud-account-2').required = false
assert.equal(row(report(data, config), 'claude-cloud-account-2').status, 'stale')
assert.equal(report(data, config).status, 'healthy', 'Nor does an optional slot whose reader went quiet')
config = production(); config.jobs.find((job) => job.id === 'claude-cloud-account-2').required = true
assert.notEqual(report(snapshot(), config).status, 'healthy', 'A required inaccessible slot still would')
assert.equal(report(snapshot(), config).required_sources.expected_accounts, 1)

config = manifest(); config.jobs.find((job) => job.id === 'claude-cloud-account-2').account_sha256 = null
assert.equal(row(report(snapshot(), config), 'claude-cloud-account-2').status, 'inaccessible')
assert.equal(report(snapshot(), config).required_sources.healthy_accounts, 1, 'One healthy account never covers another')
data = snapshot(); data.evidence.observations.rows.pop()
assert.equal(row(report(data), 'claude-cloud-account-2').status, 'never-started')
data.evidence.observations.complete = false
assert.equal(row(report(data), 'claude-cloud-account-2').status, 'partial')
data = snapshot(); data.evidence.observations.status = 'inaccessible'
assert.equal(row(report(data), 'claude-cloud-account-1').status, 'inaccessible')
data = snapshot(); data.evidence.verification.value.proofs = {}
assert.equal(row(report(data), 'claude-cloud-account-1').status, 'unverified', 'An assertion or checkpoint is not an independent source receipt')
data = snapshot(); data.evidence.observations.rows[0].measurement.receipt = null
data.evidence.verification.value.proofs[measurementSeal(data.evidence.observations.rows[0].measurement)] = { status: 'source-receipt' }
assert.equal(row(report(data), 'claude-cloud-account-1').status, 'unverified', 'An orphan proof cannot manufacture a source receipt')
data = snapshot(); data.evidence.verification.value.verified_at = old
assert.equal(row(report(data), 'claude-cloud-account-1').status, 'unverified')
for (const [changes, expected] of [[{ status: 'partial' }, 'partial'], [{ pagination: 'partial' }, 'partial'], [{ account_enumeration: 'unverified' }, 'partial'], [{ status: 'failed' }, 'failed'], [{ status: 'unavailable' }, 'inaccessible']]) {
  data = snapshot()
  const measurement = source(second, changes)
  data.evidence.observations.rows[1].measurement = measurement
  data.evidence.verification.value.proofs[measurementSeal(measurement)] = { status: 'source-receipt', receipt_sha256: measurement.receipt.sha256, source_commit: measurement.receipt.commit }
  assert.equal(row(report(data), 'claude-cloud-account-2').status, expected)
  assert.equal(row(report(data), 'claude-cloud-account-1').status, 'healthy-no-work')
}
data = snapshot(); data.evidence.observations.rows[1].measurement.observed_at = old
assert.equal(row(report(data), 'claude-cloud-account-2').status, 'stale')

config = manifest(); config.jobs.push({ ...config.jobs[0], id: 'paid-fixture', budget_class: 'docs' })
data = snapshot(); data.budget = { status: 'available', routine_available_microusd: 0, available_microusd: 10000000 }
assert.equal(row(report(data, config), 'paid-fixture').status, 'budget-paused')
config.jobs.at(-1).budget_class = 'review'
assert.equal(row(report(data, config), 'paid-fixture').status, 'healthy', 'The reserve remains usable by required review')
run(data).jobs[0].conclusion = 'failure'
assert.equal(row(report(data, config), 'paid-fixture').status, 'failed', 'Budget state cannot invent the cause of a failed run')
assert.equal(report({ ...snapshot(), budget: { status: 'unknown', provider_error: 'PRIVATE_SENTINEL' } }).budget.status, 'unknown')

config = manifest(); config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-repository-administration')))
data = snapshot()
data.workflows['repository-administration.yml:schedule'] = structuredClone(data.workflows['harness-steward.yml:schedule'])
data.workflows['repository-administration.yml:schedule'].runs[0].jobs[0].name = 'administer'
data.evidence.administration = { status: 'available', value: { generated_at: at, results: data.targets.map((repository) => ({ repository, status: 'current' })) } }
assert.equal(row(report(data, config), 'central-repository-administration').status, 'healthy-no-work')
{
  const sample = structuredClone(data)
  const scheduled = sample.workflows['repository-administration.yml:schedule'].runs[0]
  scheduled.updated_at = '2026-10-18T11:05:00.000Z'
  scheduled.jobs[0].conclusion = scheduled.conclusion = 'failure'
  const outcome = value => row(report(value, config), 'central-repository-administration')
  assert.equal(outcome(sample).status, 'failed')
  sample.administrationRecovery = {
    ...scheduled, id: 12, event: 'workflow_run', conclusion: 'success', head_branch: 'main',
    path: '.github/workflows/repository-administration.yml', head_repository: { full_name: 'krishanraja/ai-harness' },
    created_at: '2026-10-18T11:09:00.000Z', run_started_at: '2026-10-18T11:10:00.000Z',
    updated_at: '2026-10-18T11:13:00.000Z',
    jobs: [{ name: 'administer', status: 'completed', conclusion: 'success', started_at: '2026-10-18T11:10:00.000Z', completed_at: '2026-10-18T11:12:00.000Z' }],
  }
  assert.equal(outcome(sample).status, 'failed', 'the prior report cannot prove recovery')
  sample.evidence.administration.value.generated_at = '2026-10-18T11:11:00.000Z'
  assert.equal(outcome(sample).status, 'partial')
  assert.equal(outcome(sample).run_id, 11)
  assert.equal(outcome(sample).recovered_run_id, 12)
  assert.equal(outcome(sample).scheduled_status, 'failed')
  assert.equal(watchdogVerdict(report(sample,config)).degraded.length, 0)
  for (const updates of [{ head_branch: 'feature' }, { event: 'pull_request' }, { jobs_complete: false },
    { created_at: at }, { conclusion: 'failure' }, { head_repository: null }, { jobs: [] }]) {
    assert.equal(outcome({ ...sample, administrationRecovery: { ...sample.administrationRecovery, ...updates } }).status, 'failed')
  }
  sample.evidence.administration.value.results.pop()
  assert.equal(outcome(sample).status, 'failed', 'partial delivery is not a recovery')
}
data.evidence.administration.value.results.pop()
assert.equal(row(report(data, config), 'central-repository-administration').status, 'partial', 'One current target cannot hide omitted repositories')
data.evidence.administration.value.generated_at = '2026-10-18T09:00:00.000Z'
assert.equal(row(report(data, config), 'central-repository-administration').status, 'missing', 'A recent prior output cannot stand in for the latest worker run')

// A pull request job that runs only on its own branch family is judged only by that family's runs: another
// branch's red pull request, where the job was skipped by its own condition, is neither its failure nor its success.
config = manifest(); config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-fresh-context')))
const prRun = (id, branch, conclusion, jobs) => ({ id, event: 'pull_request', head_branch: branch, status: 'completed', conclusion, created_at: at, run_started_at: at, head_sha: sha, jobs_complete: true, jobs })
const matrix = (conclusion) => ['content-engine', 'AEO-Engine'].flatMap((r) => ['orientation', 'iteration'].map((k) => ({ name: `fresh-context (${r}, ${k})`, status: 'completed', conclusion })))
for (const missing of ['skipped', 'duplicate']) {
  const legs = matrix('success')
  if (missing === 'skipped') legs[3].conclusion = 'skipped'
  else legs[3] = legs[2]
  data = snapshot()
  data.workflows['repository-administration.yml:pull_request'] = { status: 'available', state: 'active', history_complete: true, runs: [prRun(31, 'harness/brain-repository-administration-fixture', 'success', legs)] }
  assert.equal(row(report(data, config), 'central-fresh-context').status, 'partial', `A ${missing} matrix leg is not a fourth completed check`)
}
data = snapshot(); data.workflows['repository-administration.yml:pull_request'] = { status: 'available', state: 'active', history_complete: true, runs: [prRun(31, 'claude/one-live-board', 'failure', matrix('skipped'))] }
assert.equal(row(report(data, config), 'central-fresh-context').status, 'never-started', "Another branch's failed run is not this job's upstream failure")
data.workflows['repository-administration.yml:pull_request'].runs.push({ ...prRun(30, 'harness/brain-repository-administration-2026-11-01', 'success', matrix('success')), created_at: old, run_started_at: old })
assert.equal(row(report(data, config), 'central-fresh-context').status, 'healthy', 'Its own branch family still counts, however old')
data.workflows['repository-administration.yml:pull_request'].runs[1].jobs[0].conclusion = 'failure'
assert.equal(row(report(data, config), 'central-fresh-context').status, 'failed', 'and its failure still shows')
const administration = readFileSync(fileURLToPath(new URL('../.github/workflows/repository-administration.yml', import.meta.url)), 'utf8')
for (const job of full.jobs.filter((value) => value.head_branch_prefix)) assert.ok(administration.includes(`startsWith(github.head_ref, '${job.head_branch_prefix}')`), `${job.id} names the branch family its workflow condition runs on`)
config = manifest(); config.jobs[0].head_branch_prefix = 'harness/x'
assert.throws(() => validateJobManifest(config), /invalid-workflow-manifest/, 'A branch family belongs only to a pull request job')

// The production collector is tested through its real injectable GET boundary.
const calls = [], b64 = (value) => ({ encoding: 'base64', content: Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64') })
const fetchImpl = async (url, options) => {
  calls.push(url)
  assert.equal(options.method, 'GET')
  assert.equal(options.redirect, 'error')
  assert.equal(options.headers.authorization, 'Bearer fixture-token')
  const path = new URL(url).pathname
  let body
  if (path.endsWith('/git/ref/heads/main')) body = { object: { sha } }
  else if (path.endsWith('/actions/workflows/harness-steward.yml')) body = { state: 'active' }
  else if (path.endsWith('/runs')) body = { total_count: 1, workflow_runs: snapshot().workflows['harness-steward.yml:schedule'].runs.map(({ jobs, ...value }) => value) }
  else if (path.endsWith('/jobs')) body = { total_count: 1, jobs: run(snapshot()).jobs }
  else if (path.endsWith('/contents/state/observations')) body = [{ type: 'file', name: '2026-10.jsonl' }]
  else if (path.endsWith('/contents/state/observations/2026-10.jsonl')) body = b64(snapshot().evidence.observations.rows.map((value) => JSON.stringify(value)).join('\n') + '\n')
  else if (path.endsWith('/contents/state/repository-administration/measurement-verification.json')) body = b64(snapshot().evidence.verification.value)
  else if (path.endsWith('/contents/contract/repository-administration.json')) body = b64({ targets: snapshot().targets })
  else if (path.endsWith('/contents/config/inference-policy.json')) body = b64({ enabled: false })
  else body = b64({})
  return { ok: true, status: 200, text: async () => JSON.stringify(body) }
}
// The proposals job shares the daily stream. The collector must still look
// for the administration worker by identity, not the stream representative.
{
  const plan = manifest()
  plan.jobs.push(...full.jobs.filter(j => ['central-repository-administration','central-repository-proposals'].includes(j.id)))
  const created = '2026-10-18T11:20:00Z', ended = '2026-10-18T11:22:00Z'
  const fetchAdmin = async (url, options) => {
    const target = new URL(url), path = target.pathname
    const reply = obj => ({ok:true,status:200,text:async()=>JSON.stringify(obj)})
    if (path.endsWith('/workflows/repository-administration.yml')) return reply({state:'active'})
    if (path.endsWith('/workflows/repository-administration.yml/runs')) {
      const original = target.searchParams.has('event')
      assert.equal(target.searchParams.get('branch'),'main')
      return reply({total_count:1,workflow_runs:[{
        id:original?91:92, created_at:original?at:created, updated_at:original?'2026-10-18T11:01:00Z':ended,
        event:original?'schedule':'workflow_run',status:'completed',conclusion:original?'failure':'success',
        head_sha:sha,head_branch:'main',head_repository:{full_name:full.repository},path:'.github/workflows/repository-administration.yml',
      }]})
    }
    if (path.endsWith('/runs/91/jobs') || path.endsWith('/runs/92/jobs')) {
      return reply({total_count:1,jobs:[{name:'administer',status:'completed',conclusion:path.endsWith('/91/jobs')?'failure':'success',started_at:created,completed_at:ended}]})
    }
    if (path.endsWith('/contents/state/repository-administration/latest.json')) return reply(b64({
      generated_at:'2026-10-18T11:21:00.000Z',results:snapshot().targets.map(repository=>({repository,status:'current'})),
    }))
    return fetchImpl(url,options)
  }
  const collected = await collectWatchdogSnapshot(plan,{token:'fixture-token',fetchImpl:fetchAdmin,now})
  assert.equal(row(report(collected,plan),'central-repository-administration').recovered_run_id,92)
}
const observed = await collectWatchdogSnapshot(manifest(), { token: 'fixture-token', fetchImpl, now })
assert.equal(report(observed).status, 'healthy')
let transientCalls = 0
const recoveredRead = await collectWatchdogSnapshot(manifest(), { token:'fixture-token', now, fetchImpl: async (...args) =>
  ++transientCalls === 1 ? new Response('{}', {status:503}) : fetchImpl(...args) })
assert.equal(report(recoveredRead).status, 'healthy')
let quotaCalls = 0
const limited = await collectWatchdogSnapshot(manifest(), { token:'fixture-token', now, fetchImpl: async () => {
  quotaCalls++
  return new Response('{}', { status:403, headers:{ 'x-ratelimit-remaining':'0' } })
} })
assert.equal(quotaCalls, 1)
assert.notEqual(report(limited).status, 'healthy')
assert.ok(calls.some((url) => url.includes('event=schedule')))
assert.ok(calls.some((url) => url.includes(`ref=${sha}`)), 'Source receipts are read at an independently fetched immutable main revision')
// A rare branch family that fell out of the bounded history is found by its pull requests and read from its own branch.
const familyCalls = []
const familyManifest = manifest(); familyManifest.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-fresh-context')))
const familyRun = { id: 77, event: 'pull_request', head_branch: 'harness/brain-repository-administration-v1', status: 'completed', conclusion: 'success', created_at: old, run_started_at: old, head_sha: sha }
const familyFetch = (pulls = true) => async (url, options) => {
  const target = new URL(url), path = target.pathname
  let value
  if (path.endsWith('/actions/workflows/repository-administration.yml')) value = { state: 'active' }
  else if (path.endsWith('/actions/workflows/repository-administration.yml/runs') && target.searchParams.get('branch')) { familyCalls.push(target.searchParams.get('branch')); value = { total_count: 1, workflow_runs: [familyRun] } }
  else if (path.endsWith('/actions/workflows/repository-administration.yml/runs')) value = { total_count: 1, workflow_runs: [{ ...familyRun, id: 78, head_branch: 'claude/elsewhere', created_at: at, run_started_at: at, conclusion: 'failure' }] }
  else if (path === '/search/issues') { assert.equal(target.searchParams.get('q'), 'repo:krishanraja/ai-harness is:pr head:harness/brain-repository-administration'); value = { items: [{ number: 134 }] } }
  else if (path.endsWith('/pulls/134')) { if (!pulls) return { ok: false, status: 403, text: async () => 'PRIVATE_SENTINEL' }; value = { head: { ref: 'harness/brain-repository-administration-v1', repo: { full_name: 'krishanraja/ai-harness' } } } }
  else if (path.endsWith('/runs/77/jobs')) value = { total_count: 4, jobs: matrix('success') }
  else if (path.endsWith('/runs/78/jobs')) value = { total_count: 4, jobs: matrix('skipped') }
  else return fetchImpl(url, options)
  assert.equal(options.method, 'GET')
  return { ok: true, status: 200, text: async () => JSON.stringify(value) }
}
const familyObserved = await collectWatchdogSnapshot(familyManifest, { token: 'fixture-token', fetchImpl: familyFetch(), now })
assert.deepEqual(familyCalls, ['harness/brain-repository-administration-v1'])
assert.equal(row(report(familyObserved, familyManifest), 'central-fresh-context').status, 'healthy', 'The latest family run is the evidence, however old')
const familyBlind = await collectWatchdogSnapshot(familyManifest, { token: 'fixture-token', fetchImpl: familyFetch(false), now })
assert.equal(row(report(familyBlind, familyManifest), 'central-fresh-context').status, 'never-started', 'A failed lookup observes nothing and claims nothing')
const familyConfig = structuredClone(familyManifest); familyConfig.evidence.max_family_pulls = 6
assert.throws(() => validateJobManifest(familyConfig), /invalid-evidence-limits/)
const policy = JSON.parse(readFileSync(fileURLToPath(new URL('../config/inference-policy.json', import.meta.url)), 'utf8'))
Object.assign(policy, { enabled: true, approval_ref: 'fixture-only-approved-policy', monthly_limit_usd: 50, review_reserve_usd: 10 })
const budgetFetch = (mismatch = false) => async (url, options) => {
  const path = new URL(url).pathname
  let value
  if (path.endsWith('/contents/config/inference-policy.json')) value = b64(policy)
  else if (path.endsWith('/git/ref/heads/harness/inference-budget')) value = { object: { sha: 'b'.repeat(40) } }
  else if (path.endsWith('/contents/state/inference-policy.json')) {
    assert.equal(new URL(url).searchParams.get('ref'), 'b'.repeat(40))
    value = b64(mismatch ? { ...policy, monthly_limit_usd: 100 } : policy)
  } else if (path.endsWith('/contents/state/inference-budget.jsonl')) value = b64('')
  else return fetchImpl(url, options)
  assert.equal(options.method, 'GET')
  return { ok: true, status: 200, text: async () => JSON.stringify(value) }
}
const budgetObserved = await collectWatchdogSnapshot(manifest(), { token: 'fixture-token', fetchImpl: budgetFetch(), now })
assert.equal(budgetObserved.budget.status, 'available')
assert.equal(budgetObserved.budget.limit_microusd, 50000000)
const budgetMismatch = await collectWatchdogSnapshot(manifest(), { token: 'fixture-token', fetchImpl: budgetFetch(true), now })
assert.equal(budgetMismatch.budget.status, 'unknown', 'A changed active policy cannot be evaluated against a stale larger or smaller local cap')
assert.equal(report(budgetMismatch).budget.reason, 'active-policy-mismatch')
const denied = await collectWatchdogSnapshot(manifest(), { token: 'fixture-token', fetchImpl: async () => ({ ok: false, status: 403, text: async () => 'PRIVATE_SENTINEL' }), now })
assert.equal(report(denied).central.status, 'unknown')
assert.equal(row(report(denied), 'claude-cloud-account-1').status, 'inaccessible')
const offline = await collectWatchdogSnapshot(manifest(), { token: '', fetchImpl: async () => { throw new Error('Must not call network without auth') }, now })
assert.equal(offline.api_error, 'auth-unavailable')
assert.equal(row(report(offline), 'central-checks').status, 'inaccessible')
const exposed = JSON.stringify([report(denied), watchdogSummary(report(denied)), report({ ...snapshot(), budget: { status: 'unknown', secret: 'PRIVATE_SENTINEL' } })])
assert.ok(!exposed.includes('PRIVATE_SENTINEL') && !exposed.includes('fixture-token'), 'Reports never serialize error bodies, credentials or arbitrary evidence')

// The run fails only on a degradation it observed; what it could not observe is a warning that names the route and
// why, exit 0 by default, and the report still never reads healthy (2026-12-07). Production shape: the pilot's
// administration pull request held on failing checks while the rest of the fleet waits on it.
config = manifest(); config.jobs.push(structuredClone(full.jobs.find((job) => job.id === 'central-repository-administration')))
const held = () => {
  const value = snapshot()
  value.workflows['repository-administration.yml:schedule'] = structuredClone(value.workflows['harness-steward.yml:schedule'])
  value.workflows['repository-administration.yml:schedule'].runs[0].jobs[0].name = 'administer'
  value.evidence.administration = { status: 'available', value: { generated_at: at, results: [{ repository: 'content-engine', status: 'current' }, { repository: 'AEO-Engine', status: 'awaiting-checks', pr: 63, checks: { failed: ['verify:failure'] } }, { repository: 'ai-harness', status: 'awaiting-pilots' }] } }
  return value
}
const unknownReport = report(held(), config)
assert.equal(unknownReport.status, 'unknown', 'Partial evidence is never healthy')
assert.deepEqual(row(unknownReport, 'central-repository-administration').undelivered, [{ repository: 'AEO-Engine', status: 'awaiting-checks', pr: 63 }, { repository: 'ai-harness', status: 'awaiting-pilots' }], 'The report names what is not delivered, never a check body')
let verdict = watchdogVerdict(unknownReport)
assert.equal(verdict.level, 'unknown')
assert.equal(verdict.exit_code, 0, 'Not observed in full is a warning, not a red run')
assert.deepEqual(verdict.degraded, [])
assert.equal(verdict.unobserved[0], 'central-repository-administration is partial (repository-delivery-incomplete); not delivered: awaiting-checks: AEO-Engine #63; awaiting-pilots: ai-harness')
assert.match(watchdogAnnotations(verdict)[0], /^::warning title=Harness watchdog: unknown, not healthy::central-repository-administration is partial \(repository-delivery-incomplete\)/)
assert.match(watchdogSummary(unknownReport, verdict), /\*\*Unknown, not healthy\.\*\*.*central-repository-administration.*WATCHDOG_UNKNOWN: warn/)
assert.doesNotMatch(watchdogSummary(unknownReport, verdict), /\*\*Healthy\./)
verdict = watchdogVerdict(unknownReport, { unknown: 'fail' })
assert.equal(verdict.exit_code, 1, "Krish's one-line switch makes unknown fail")
assert.match(watchdogAnnotations(verdict)[0], /^::error /)
assert.throws(() => watchdogVerdict(unknownReport, { unknown: 'maybe' }), /invalid-unknown-policy/)
// Evidence the watchdog could not read at all names the route and the sanitized reason.
const deniedVerdict = watchdogVerdict(report(denied))
assert.equal(deniedVerdict.level, 'unknown')
assert.equal(deniedVerdict.exit_code, 0)
assert.ok(deniedVerdict.unobserved.includes('central-checks is inaccessible (github-api-http-403)'), 'The warning says which route was not observed and why')
assert.ok(deniedVerdict.unobserved.some((line) => line === 'claude-cloud-account-1 is inaccessible (source-ledger-unavailable)'))
const offlineVerdict = watchdogVerdict(report(offline))
assert.ok(offlineVerdict.unobserved.includes('central-checks is inaccessible (github-api-auth-unavailable)'), 'A missing token is named as the reason')
assert.equal(offlineVerdict.exit_code, 0)
assert.ok(!JSON.stringify([deniedVerdict, watchdogAnnotations(deniedVerdict)]).includes('PRIVATE_SENTINEL'))
// A degradation it saw fails the run, even beside unknown routes, and an error annotation names it.
data = held(); run(data).jobs[0].conclusion = 'failure'
verdict = watchdogVerdict(report(data, config))
assert.equal(verdict.level, 'degraded')
assert.equal(verdict.exit_code, 1, 'An observed failure always fails the run')
assert.equal(verdict.degraded[0], 'central-checks is failed (named-job-failed)')
assert.match(watchdogAnnotations(verdict)[0], /^::error title=Harness watchdog: degraded::central-checks is failed/)
for (const [mutate, status] of [[(value) => { run(value).created_at = old; run(value).run_started_at = old }, 'stale'], [(value) => { value.workflows['harness-steward.yml:schedule'].runs = [] }, 'never-started']]) {
  data = snapshot(); mutate(data)
  assert.equal(watchdogVerdict(report(data)).exit_code, 1, `${status} is an observed degradation`)
}
// Healthy stays healthy; with no required source at all the summary says none is required, not "not observed".
assert.deepEqual(watchdogVerdict(healthy), { level: 'healthy', unknown_policy: 'warn', exit_code: 0, degraded: [], unobserved: [] })
assert.equal(readersOff.required_sources.status, 'none-required')
assert.equal(watchdogVerdict(readersOff).level, 'healthy', 'An optional unread slot is not an unknown')
assert.match(watchdogSummary(readersOff), /Required sources: none required \(readers not required, Krish, 2026-11-13\)/)
// An annotation cannot be split or forged by a newline in a reason.
assert.ok(!watchdogAnnotations({ level: 'unknown', unknown_policy: 'warn', degraded: [], unobserved: ['a\n::error::forged'] })[0].includes('\n'))

const workflow = readFileSync(fileURLToPath(new URL('../.github/workflows/harness-watchdog.yml', import.meta.url)), 'utf8')
assert.match(workflow, /^          WATCHDOG_UNKNOWN: warn$/m, 'Unknown warns by default; Krish changes this one line to fail')
assert.match(workflow, /if: steps\.observation\.outcome != 'success'\n        run: exit 1/, 'The run still fails when the observer exits non-zero')
assert.match(workflow, /workflow_dispatch:/)
assert.match(workflow, /^run-name: Harness watchdog \(\$\{\{ inputs\.trigger \|\| github\.event_name \}\}\)$/m, 'Each run names the knock that started it, so Control Center can tell its own clock from a manual run')
assert.match(workflow, /options: \[manual, control-center-clock\]/, 'The trigger is a closed choice, never free text in a run name')
assert.match(workflow, /^  schedule:\n    - cron: "17 \* \* \* \*"$/m, 'The approved hourly cron runs at :17, the same minute in UTC and Europe/London')
assert.doesNotMatch(workflow, /^  (?:push|pull_request|workflow_run|repository_dispatch):/m, 'Only the schedule and an explicit dispatch can run the observer')
assert.ok(full.watchdog.artifact_attempt_suffix)
assert.ok(workflow.includes('harness-watchdog-status-${{ github.run_attempt }}'), 'A rerun gets its own immutable artifact without overwriting another attempt')
assert.doesNotMatch(workflow, /needs:|ANTHROPIC_API_KEY|CLAUDE_CODE_OAUTH_TOKEN|FLEET_TOKEN|secrets: inherit|claude-code-action|npm install/)
assert.match(workflow, /actions: read/)
assert.match(workflow, /persist-credentials: false/)
assert.match(workflow, /retention-days: 1/)
console.log('HARNESS WATCHDOG OK: weekly jobs between daily failures, a judge that blocked against a judge that broke, named step proof, rare branch families, missing and stale workers, source accounts, verified zero work, partial/inaccessible evidence, optional PC isolation, budget pauses and sanitized GET-only reporting; fails only on observed degradation, warns on unknown')
