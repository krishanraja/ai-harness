#!/usr/bin/env node
/** Read-only, deterministic supervision. No model, client CLI, notification or writer. */
import { readFileSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { budgetStatus, inferencePolicySeal } from './harness-api.mjs'
import { measurementSeal, validateMeasurement } from './lib/repository-measurements.mjs'
import { assessHeartbeat, validUtcTime } from './lib/heartbeat-evidence.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { isDeepStrictEqual } from 'node:util'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const SHA = /^[a-f0-9]{40}$/, HEX = /^[a-f0-9]{64}$/
const ID = /^[a-z][a-z0-9-]{1,79}$/, FILE = /^[a-z][a-z0-9-]*\.ya?ml$/
const PATH = /^(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+$/
const CLASSES = new Set(['free', 'review', 'proposals', 'docs', 'extraction', 'replay', 'context'])
const GOOD = new Set(['healthy', 'healthy-no-work', 'running', 'not-applicable'])
const RUN_STATUS = new Set(['requested', 'waiting', 'pending', 'queued', 'in_progress', 'completed'])
// What the watchdog saw go wrong. Anything else short of GOOD means it could not see enough to say (2026-12-07).
const DEGRADED = new Set(['failed', 'stale', 'overlong', 'missing', 'never-started'])
const NAME = /^[A-Za-z0-9_.-]{1,100}$/, STATE = /^[a-z][a-z-]{0,39}$/
const timestamp = (value) => validUtcTime(value) ? value : null
const integer = (value) => Number.isSafeInteger(value) && value >= 0
const safePath = (value) => typeof value === 'string' && PATH.test(value) && !value.split('/').includes('..')
const age = (value, now) => timestamp(value) ? (Date.parse(now) - Date.parse(value)) / 1000 : null
const knownError = (error) => /^(?:http-(?:401|403|404|429|500|502|503|504)|transport-unavailable|invalid-response|response-over-budget|auth-unavailable|invalid-revision)$/.test(error?.code || '') ? error.code : 'invalid-response'
const failure = (code) => { const error = new Error(code); error.code = code; return error }

export function validateJobManifest(manifest) {
  if (manifest.schema_version !== 1 || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(manifest.repository || '') || manifest.default_branch !== 'main' || manifest.timezone !== 'Europe/London' || !Array.isArray(manifest.jobs)) throw failure('invalid-manifest')
  if (manifest.watchdog?.activation !== 'enabled' || manifest.watchdog.proposed_cron !== '17 * * * *') throw failure('invalid-watchdog-activation')
  const ids = new Set(), accounts = new Set()
  for (const job of manifest.jobs) {
    if (!ID.test(job.id || '') || ids.has(job.id) || !['workflow', 'source', 'heartbeat'].includes(job.kind) || typeof job.required !== 'boolean' || typeof job.enabled !== 'boolean' || !CLASSES.has(job.budget_class) || !integer(job.grace_seconds) || !integer(job.max_run_seconds) || job.max_run_seconds < 1 || job.cadence_seconds !== null && (!integer(job.cadence_seconds) || job.cadence_seconds < 1)) throw failure('invalid-job-manifest')
    if (job.kind === 'workflow' && (!FILE.test(job.workflow_id || '') || !/^[a-z][a-z0-9_-]*$/.test(job.job_name || job.job_name_prefix || '') || !['schedule', 'pull_request', 'repository_dispatch', 'push', 'workflow_run', 'workflow_dispatch'].includes(job.event))) throw failure('invalid-workflow-manifest')
    // A conditional step inside a job is proved by its own conclusion, which names the step it means.
    if ((job.completion_proof === 'successful-named-step') !== (job.step_name !== undefined) || job.step_name !== undefined && (job.kind !== 'workflow' || !/^[A-Za-z0-9][A-Za-z0-9 ,.()'_-]{0,199}$/.test(job.step_name))) throw failure('invalid-workflow-manifest')
    // A review job that fails to say no names the one step that says it, so its answer is not read as its breakdown.
    if (job.verdict_step_name !== undefined && (job.kind !== 'workflow' || !/^[A-Za-z0-9][A-Za-z0-9 ,.()'_-]{0,199}$/.test(job.verdict_step_name))) throw failure('invalid-workflow-manifest')
    // A pull request job that runs only on one family of branches names it, so another branch's run is not its evidence.
    if (job.head_branch_prefix !== undefined && (job.kind !== 'workflow' || job.event !== 'pull_request' || !/^[a-z0-9][a-z0-9/_.-]*$/.test(job.head_branch_prefix))) throw failure('invalid-workflow-manifest')
    if (job.kind === 'source') {
      if (job.provider !== 'claude-code-web' || job.account_sha256 !== null && (!HEX.test(job.account_sha256 || '') || accounts.has(job.account_sha256))) throw failure('invalid-source-manifest')
      if (job.account_sha256) accounts.add(job.account_sha256)
    }
    if (job.kind === 'heartbeat' && (!/^[a-z][a-z0-9-]+$/.test(job.heartbeat_key || '') || job.required)) throw failure('local-adapter-cannot-gate-central')
    ids.add(job.id)
  }
  // Both cloud-account slots stay listed so a future reader can report into them. Since Krish's ruling of 2026-11-13
  // ("readers not required") neither has to be required: an optional slot is reported, never counted toward health.
  for (const id of ['claude-cloud-account-1', 'claude-cloud-account-2']) if (!manifest.jobs.some((job) => job.id === id && job.kind === 'source')) throw failure('account-slot-removed')
  if (!manifest.jobs.some((job) => job.kind === 'workflow' && job.required && job.enabled && job.budget_class === 'free')) throw failure('required-central-check-removed')
  const e = manifest.evidence
  if (!e || ['health_path', 'observation_directory', 'measurement_verification_path', 'checkpoints_path', 'heartbeats_path'].some((key) => !safePath(e[key])) || ['max_ledger_files', 'max_response_bytes', 'max_run_pages', 'runs_per_page', 'max_job_runs', 'max_job_pages', 'max_family_pulls'].some((key) => !integer(e[key]) || e[key] < 1) || e.max_ledger_files > 24 || e.max_response_bytes > 4194304 || e.max_run_pages > 3 || e.runs_per_page > 100 || e.max_job_runs > 20 || e.max_job_pages > 3 || e.max_family_pulls > 5) throw failure('invalid-evidence-limits')
  return manifest
}

const keyFor = (job) => `${job.workflow_id}:${job.event}`
const matches = (job, value) => job.job_name ? value.name === job.job_name : typeof value.name === 'string' && (value.name === job.job_name_prefix || value.name.startsWith(job.job_name_prefix + ' ' ) || value.name.startsWith(job.job_name_prefix + ' ('))
const baseResult = (job) => ({ id: job.id, kind: job.kind, required: job.required, budget_class: job.budget_class })
// The job failed on its named verdict step and on nothing else: it ran, measured, and answered no (2026-12-22). A run
// that could not measure fails on another step, and a cancelled or timed out job is never an answer.
const answeredNo = (job, value) => {
  const steps = Array.isArray(value.steps) ? value.steps : []
  const failed = steps.filter((step) => step.status !== 'completed' || !['success', 'skipped', 'neutral'].includes(step.conclusion))
  return job.verdict_step_name !== undefined && value.conclusion === 'failure' && failed.length === 1 && failed[0].conclusion === 'failure' && failed[0].name === job.verdict_step_name
}
const paused = (job, budget) => job.budget_class !== 'free' && (budget?.status === 'budget-paused' || budget?.status === 'available' && job.budget_class !== 'review' && budget.routine_available_microusd === 0)
const result = (job, status, reason, detail = {}) => ({ ...baseResult(job), status, reason, ...detail })

// The daily schedule and the work it delivers are separate facts. Only the
// administration worker has equivalent main-branch triggers and durable output.
function workflowState(job, snapshot, now) {
  const scheduled = inspectWorkflow(job, snapshot, now)
  if (job.id !== 'central-repository-administration' || scheduled.reason !== 'named-job-failed') return scheduled
  const candidate = snapshot.administrationRecovery
  const scheduledRun = snapshot.workflows[keyFor(job)].runs.find(r => r.id === scheduled.run_id)
  const finished = scheduledRun?.updated_at
  if (!candidate || !timestamp(finished) || !timestamp(candidate.created_at) ||
      Date.parse(candidate.created_at) <= Date.parse(finished) || candidate.head_branch !== 'main' ||
      candidate.head_repository?.full_name !== 'krishanraja/ai-harness' ||
      candidate.path !== '.github/workflows/repository-administration.yml' ||
      !['workflow_run', 'push', 'workflow_dispatch'].includes(candidate.event) ||
      candidate.id === scheduled.run_id || !SHA.test(candidate.head_sha || '') ||
      candidate.status !== 'completed' || candidate.conclusion !== 'success' ||
      !candidate.jobs_complete || candidate.jobs_error || !Array.isArray(candidate.jobs)) return scheduled
  const workers = candidate.jobs.filter(j => j?.name === job.job_name)
  const worker = workers[0], output = snapshot.evidence?.administration?.value?.generated_at
  if (workers.length !== 1 || worker.conclusion !== 'success' ||
      !timestamp(worker.started_at) || !timestamp(worker.completed_at) || !timestamp(output) ||
      Date.parse(worker.started_at) < Date.parse(candidate.created_at) ||
      Date.parse(output) < Date.parse(worker.started_at) || Date.parse(output) > Date.parse(worker.completed_at) ||
      Date.parse(worker.completed_at) > Date.parse(now)) return scheduled
  const other = { ...job, event: candidate.event }
  const recovery = inspectWorkflow(other, { // Reapply the complete target and delivery checks.
    ...snapshot, workflows: { [keyFor(other)]: { status: 'available', state: 'active', runs: [candidate] } },
  }, now)
  if (!['healthy', 'healthy-no-work'].includes(recovery.status) ||
      recovery.output_verification !== 'durable-administration-report-observed') return scheduled
  // Retain the failed schedule as a warning until the schedule itself succeeds.
  return { ...scheduled, status: 'partial', reason: 'scheduled-failure-worker-recovered',
    scheduled_status: 'failed', recovered_run_id: candidate.id, recovered_at: worker.completed_at,
    recovery_event: candidate.event, output_verification: recovery.output_verification }
}

function inspectWorkflow(job, snapshot, now) {
  const stream = snapshot.workflows?.[keyFor(job)]
  // A main revision that could not be read leaves every stream unread; its sanitized code says why.
  if (!stream || stream.status !== 'available') return result(job, 'inaccessible', stream?.reason || (snapshot.api_error ? `github-api-${snapshot.api_error}` : 'workflow-evidence-unavailable'))
  if (stream.state !== 'active') return result(job, 'inaccessible', 'workflow-not-active')
  if (!Array.isArray(stream.runs) || stream.runs.some((run) => !timestamp(run?.created_at))) return result(job, 'unverified', 'invalid-run-history')
  const unique = new Map()
  for (const run of stream.runs) {
    if (!integer(run.id) || run.id < 1) return result(job, 'unverified', 'invalid-run-identity')
    if (unique.has(run.id) && !isDeepStrictEqual(unique.get(run.id), run)) return result(job, 'unverified', 'conflicting-run-history')
    unique.set(run.id, run)
  }
  const runs = [...unique.values()].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id)
  // A job skipped in a failed run was blocked by that failure only if it was due then. The newest such run is held
  // until the job's own latest run is found: a weekly job that a daily run skipped by its own condition was not due.
  let skipped = false, blockedAt = null, blockedSchedule = null, missed = null
  const due = (at, runAt) => job.cadence_seconds === null || (Date.parse(at) - Date.parse(runAt)) / 1000 >= job.cadence_seconds - job.grace_seconds
  for (const run of runs) {
    if (run.event !== job.event) continue
    if (job.head_branch_prefix && !String(run.head_branch || '').startsWith(job.head_branch_prefix)) continue
    const runAt = timestamp(run.run_started_at || run.created_at)
    if (!runAt || age(runAt, now) < -300 || age(run.created_at, now) < -300) return result(job, 'inaccessible', 'invalid-run-clock')
    if (run.jobs_error) return result(job, 'inaccessible', 'job-evidence-unavailable')
    if (!RUN_STATUS.has(run.status) || !Array.isArray(run.jobs) || run.jobs.some((item) => typeof item?.name !== 'string')) return result(job, 'unverified', 'invalid-workflow-evidence')
    const jobs = run.jobs.filter((value) => matches(job, value))
    if (jobs.some((value) => !RUN_STATUS.has(value.status))) return result(job, 'unverified', 'invalid-job-status')
    if (jobs.length && run.jobs_complete === false) return result(job, 'partial', 'job-list-incomplete')
    // A green workflow can still omit or skip a due job. Check its own
    // cadence before borrowing an earlier success inside the grace period.
    if (job.event === 'schedule' && run.status === 'completed' && !missed && jobs.every((value) => value.conclusion === 'skipped')) {
      missed = { last_run_at: runAt, scheduled_at: run.created_at, run_id: run.id, reason: jobs.length ? 'scheduled-job-skipped' : 'scheduled-job-missing' }
    }
    if (!jobs.length) {
      if (run.status !== 'completed') return result(job, age(runAt, now) > job.max_run_seconds ? 'overlong' : 'running', 'workflow-started-job-not-yet-observed', { last_run_at: runAt })
      if (run.jobs_complete === false) return result(job, 'partial', 'job-list-incomplete')
      continue
    }
    if (jobs.every((value) => value.conclusion === 'skipped')) {
      skipped = true
      if ((run.conclusion === 'failure' || run.conclusion === 'timed_out') && !blockedAt) {
        blockedAt = runAt
        blockedSchedule = run.created_at
      }
      continue
    }
    if (blockedAt && due(blockedSchedule, run.created_at)) return result(job, 'failed', 'upstream-run-failed', { last_run_at: blockedAt })
    const detail = { last_run_at: runAt, run_id: integer(run.id) ? run.id : null, execution_revision: SHA.test(run.head_sha || '') ? run.head_sha : null, schedule_evidence: job.event === 'schedule' ? 'scheduled-run-observed' : 'event-driven-run', output_verification: 'not-claimed' }
    if (jobs.some((value) => value.status !== 'completed')) return result(job, age(runAt, now) > job.max_run_seconds ? 'overlong' : 'running', 'named-job-running', detail)
    const notGood = jobs.filter((value) => !['success', 'skipped', 'neutral'].includes(value.conclusion))
    if (notGood.length && notGood.every((value) => answeredNo(job, value))) return result(job, paused(job, snapshot.budget) ? 'budget-paused' : 'healthy', paused(job, snapshot.budget) ? 'next-paid-work-blocked-by-budget' : 'measured-block-holds-its-pull-request', { ...detail, output_verification: 'named-verdict-step-observed' })
    if (notGood.length) return result(job, 'failed', 'named-job-failed', { ...detail, paid_work_availability: paused(job, snapshot.budget) ? 'budget-paused' : 'not-claimed' })
    const successes = new Set(jobs.filter((value) => value.conclusion === 'success').map((value) => value.name))
    if (job.expected_jobs && (jobs.length !== job.expected_jobs || successes.size !== job.expected_jobs)) return result(job, 'partial', 'expected-job-matrix-incomplete', detail)
    if (!successes.size) return result(job, 'unverified', 'no-successful-named-job', detail)
    if (job.cadence_seconds !== null && age(runAt, now) > job.cadence_seconds + job.grace_seconds) return result(job, 'stale', 'scheduled-run-overdue', detail)
    // Rerunning yesterday's job changes its start time, never which
    // scheduled occurrence it belongs to.
    if (missed && due(missed.scheduled_at, run.created_at)) return result(job, 'missing', missed.reason, {
      last_run_at: missed.last_run_at, run_id: missed.run_id, previous_run_at: runAt,
      scheduled_at: missed.scheduled_at, previous_scheduled_at: run.created_at,
    })
    if (job.completion_proof === 'successful-named-step') {
      // The jobs API reports each step's own conclusion, so a conditional step that never ran cannot pass as run.
      const steps = jobs.flatMap((value) => (value.steps || []).filter((step) => step.name === job.step_name))
      if (steps.some((step) => step.status !== 'completed' || !['success', 'skipped'].includes(step.conclusion))) return result(job, 'failed', 'named-step-failed', detail)
      if (!steps.some((step) => step.conclusion === 'success')) return result(job, 'unverified', 'named-step-not-executed', detail)
      detail.output_verification = 'named-step-observed'
    }
    if (job.completion_proof === 'successful-named-job-and-observer-heartbeat') {
      const beat = snapshot.evidence?.heartbeats
      if (beat?.status !== 'available') return result(job, 'inaccessible', 'observer-output-unavailable', detail)
      const observer = beat.value?.observer
      const { status } = assessHeartbeat(observer, { now, maxAgeSeconds: job.cadence_seconds + job.grace_seconds, requireStatus: false })
      if (status === 'missing') return result(job, 'missing', 'observer-output-missing', detail)
      if (status === 'stale') return result(job, 'stale', 'observer-output-overdue', detail)
      if (status === 'blocked') return result(job, 'failed', 'observer-output-blocked', detail)
      if (status !== 'ok') return result(job, 'unverified', 'observer-output-unverified', detail)
      if (Date.parse(observer.last_run) < Date.parse(runAt) - 600000) return result(job, 'missing', 'observer-output-not-bound-to-current-run', detail)
      detail.output_verification = 'observer-heartbeat-observed'
    }
    if (job.completion_proof === 'successful-named-job-and-current-administration-report') {
      const report = snapshot.evidence?.administration
      if (report?.status !== 'available') return result(job, 'inaccessible', 'administration-output-unavailable', detail)
      if (!timestamp(report.value?.generated_at) || !Array.isArray(report.value?.results) || !report.value.results.length) return result(job, 'missing', 'administration-output-missing', detail)
      if (age(report.value.generated_at, now) > job.cadence_seconds + job.grace_seconds || age(report.value.generated_at, now) < -300) return result(job, 'stale', 'administration-output-overdue', detail)
      if (Date.parse(report.value.generated_at) < Date.parse(runAt) - 600000) return result(job, 'missing', 'administration-output-not-bound-to-current-run', detail)
      const repositories = report.value.results.map((row) => row.repository)
      if (!snapshot.targets?.length || new Set(repositories).size !== repositories.length || snapshot.targets.some((target) => !repositories.includes(target)) || repositories.some((target) => !snapshot.targets.includes(target))) return result(job, 'partial', 'administration-repository-inventory-incomplete', detail)
      // Which repositories are not delivered, and why, so the warning names them (public fleet names, never a body).
      const undelivered = report.value.results.filter((row) => !['current', 'verified', 'excluded'].includes(row.status)).map((row) => ({ repository: NAME.test(row.repository || '') ? row.repository : 'unnamed', status: STATE.test(row.status || '') ? row.status : 'unknown', ...(integer(row.pr) && row.pr > 0 ? { pr: row.pr } : {}) }))
      if (undelivered.length) return result(job, 'partial', 'repository-delivery-incomplete', { ...detail, undelivered: undelivered.slice(0, 30) })
      detail.output_verification = 'durable-administration-report-observed'
      if (report.value.results.every((row) => ['current', 'excluded'].includes(row.status))) return result(job, 'healthy-no-work', 'accepted-views-already-current', detail)
    }
    return result(job, paused(job, snapshot.budget) ? 'budget-paused' : 'healthy', paused(job, snapshot.budget) ? 'next-paid-work-blocked-by-budget' : 'named-job-completed', detail)
  }
  if (blockedAt) return result(job, 'failed', 'upstream-run-failed', { last_run_at: blockedAt })
  if (skipped && job.cadence_seconds === null) return result(job, 'not-applicable', 'conditional-jobs-skipped-no-measurement-claimed')
  return result(job, stream.history_complete === false ? 'partial' : 'never-started', stream.history_complete === false ? 'bounded-run-history-incomplete' : 'no-named-run-observed')
}

function sourceState(job, snapshot, now) {
  if (!job.account_sha256) return result(job, 'inaccessible', 'account-identity-unverified', { identity_bound: false })
  const ledger = snapshot.evidence?.observations, verification = snapshot.evidence?.verification
  if (ledger?.status !== 'available') return result(job, 'inaccessible', 'source-ledger-unavailable', { identity_bound: true })
  const measurements = ledger.rows.map((row) => row.measurement).filter((m) => m?.kind === 'source-run' && m.evidence_class === 'production' && m.source?.provider === job.provider && m.source.account_sha256 === job.account_sha256).sort((a, b) => String(b.observed_at).localeCompare(String(a.observed_at)))
  if (!measurements.length) return result(job, ledger.complete === false ? 'partial' : 'never-started', ledger.complete === false ? 'source-ledger-enumeration-incomplete' : 'no-account-source-run-receipt', { identity_bound: true })
  const m = measurements[0]
  try { validateMeasurement(m, { repository: m.repository, targets: snapshot.targets || [] }) } catch { return result(job, 'unverified', 'invalid-source-run-receipt') }
  const detail = { identity_bound: true, last_run_at: timestamp(m.observed_at), source_revision: m.source_revision, source_run_sha256: m.source.run_sha256, sessions_read: m.details.sessions_read, pages_read: m.details.pages_read, account_enumeration: m.details.account_enumeration, pagination: m.details.pagination, coverage_basis: 'one-account-source-run-receipt-not-all-history' }
  if (!detail.last_run_at || age(detail.last_run_at, now) < -300) return result(job, 'unverified', 'invalid-source-run-clock', detail)
  if (age(detail.last_run_at, now) > job.cadence_seconds + job.grace_seconds) return result(job, 'stale', 'account-source-run-overdue', detail)
  const proof = verification?.value?.proofs?.[measurementSeal(m)]
  if (verification?.status !== 'available') return result(job, 'inaccessible', 'source-verification-unavailable', detail)
  if (!m.receipt || !['source-receipt', 'owner-confirmed'].includes(proof?.status) || proof.receipt_sha256 !== m.receipt.sha256 || proof.source_commit !== m.receipt.commit) return result(job, 'unverified', 'independent-source-proof-required', detail)
  const proofAt = timestamp(verification.value.verified_at)
  if (!proofAt || age(proofAt, now) < -300 || age(proofAt, now) > job.cadence_seconds + job.grace_seconds) return result(job, 'unverified', 'source-verification-stale', detail)
  if (m.details.status === 'unavailable') return result(job, 'inaccessible', 'account-source-access-unavailable', detail)
  if (m.details.status === 'failed') return result(job, 'failed', 'account-source-run-failed', detail)
  if (m.details.status !== 'complete' || m.details.account_enumeration !== 'complete' || m.details.pagination !== 'complete') return result(job, 'partial', 'account-window-or-pagination-incomplete', detail)
  return result(job, m.details.sessions_read === 0 ? 'healthy-no-work' : 'healthy', m.details.sessions_read === 0 ? 'verified-account-scan-returned-zero-sessions' : 'verified-account-scan-observed', detail)
}

function heartbeatState(job, snapshot, now) {
  const beats = snapshot.evidence?.heartbeats
  if (beats?.status !== 'available') return result(job, 'inaccessible', 'optional-local-heartbeats-unavailable')
  const beat = beats.value?.[job.heartbeat_key]
  const { status } = assessHeartbeat(beat, { now, maxAgeSeconds: job.cadence_seconds + job.grace_seconds })
  if (status === 'missing') return result(job, 'never-started', 'optional-local-heartbeat-not-observed')
  if (status === 'invalid' || status === 'future') return result(job, 'unverified', 'invalid-local-heartbeat')
  const detail = { last_run_at: beat.last_run, output_verification: 'not-claimed' }
  if (status === 'stale') return result(job, 'stale', 'optional-local-heartbeat-overdue', detail)
  if (status === 'degraded') return result(job, 'partial', 'optional-local-adapter-degraded', detail)
  return result(job, status === 'ok' ? 'healthy' : 'failed', status === 'ok' ? 'optional-local-heartbeat-observed' : 'optional-local-adapter-blocked', detail)
}

const groupStatus = (rows) => !rows.length ? 'not-observed' : rows.every((row) => GOOD.has(row.status)) ? 'healthy' : rows.some((row) => DEGRADED.has(row.status)) ? 'degraded' : rows.some((row) => row.status === 'budget-paused') ? 'budget-paused' : 'unknown'
export function evaluateWatchdog(manifest, snapshot, { now = new Date().toISOString(), execution = {} } = {}) {
  validateJobManifest(manifest)
  if (!timestamp(now)) throw failure('invalid-clock')
  const jobs = manifest.jobs.map((job) => !job.enabled ? result(job, 'prepared', 'not-enabled') : job.kind === 'workflow' ? workflowState(job, snapshot, now) : job.kind === 'source' ? sourceState(job, snapshot, now) : heartbeatState(job, snapshot, now))
  const central = jobs.filter((row) => row.kind === 'workflow' && row.required), sources = jobs.filter((row) => row.kind === 'source' && row.required), local = jobs.filter((row) => row.kind === 'heartbeat')
  const budget = { status: ['disabled', 'available', 'budget-paused'].includes(snapshot.budget?.status) ? snapshot.budget.status : 'unknown' }
  if (['active-policy-mismatch', 'accounting-unavailable', 'invalid-accounting'].includes(snapshot.budget?.reason)) budget.reason = snapshot.budget.reason
  for (const key of ['limit_microusd', 'liability_microusd', 'routine_liability_microusd', 'review_reserve_microusd', 'available_microusd', 'routine_available_microusd']) if (integer(snapshot.budget?.[key])) budget[key] = snapshot.budget[key]
  if (/^\d{4}-\d\d$/.test(snapshot.budget?.period || '')) budget.period = snapshot.budget.period
  return { schema_version: 1, repository: manifest.repository, generated_at: now, manifest_sha256: createHash('sha256').update(JSON.stringify(manifest)).digest('hex'), source_revision: SHA.test(snapshot.revision || '') ? snapshot.revision : null, execution_revision: SHA.test(execution.revision || '') ? execution.revision : null, run_id: integer(execution.run_id) && execution.run_id > 0 ? execution.run_id : null, run_attempt: integer(execution.run_attempt) && execution.run_attempt > 0 ? execution.run_attempt : null, event: ['workflow_dispatch', 'schedule'].includes(execution.event) ? execution.event : null, activation: manifest.watchdog.activation, notification_delivery: 'not-enabled', status: groupStatus([...central, ...sources]), central: { status: groupStatus(central) }, required_sources: { status: sources.length ? groupStatus(sources) : 'none-required', expected_accounts: sources.length, healthy_accounts: sources.filter((row) => ['healthy', 'healthy-no-work'].includes(row.status)).length }, optional_local: { status: groupStatus(local), affects_central: false }, budget, jobs, limits: ['GitHub platform outages require the separately owned outside observer.', 'Successful workflow execution does not prove application, editorial judgment or improved outcomes.', 'Opaque checkpoints prove acknowledged progress, not account enumeration, run time or complete history.', 'Required source identity and per-account receipt gaps remain visible.'] }
}

/** GET-only GitHub access. Bodies and error strings are never copied into reports. */
export async function collectWatchdogSnapshot(manifest, { token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN, fetchImpl = fetch, now = new Date().toISOString() } = {}) {
  validateJobManifest(manifest)
  const limits = manifest.evidence, prefix = `/repos/${manifest.repository}`
  // One spare GET for the whole snapshot. Never repeat access refusals or
  // spend a request per remaining route when the shared limit is exhausted.
  let retry = true, quota = null
  const request = async (route) => {
    if (!token) throw failure('auth-unavailable')
    if (quota) throw failure(quota)
    let response, body
    try {
      response = await fetchImpl(`https://api.github.com${route}`, { method: 'GET', redirect: 'error', headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' }, signal: AbortSignal.timeout(30000) })
      if (response.ok) body = await response.text()
    } catch { response = null }
    if (!response?.ok) {
      const status = response?.status
      const after = response?.headers?.get('retry-after')
      if (status === 429 || (status === 403 && (response.headers?.get('x-ratelimit-remaining') === '0' || after != null))) quota = `http-${status}`
      if (retry && after == null && (!response || [500,502,503,504].includes(status))) {
        retry = false
        await new Promise(resolve => setTimeout(resolve, 1000))
        return request(route)
      }
      if (!response) throw failure('transport-unavailable')
      throw failure([401, 403, 404, 429, 500, 502, 503, 504].includes(status) ? `http-${status}` : 'invalid-response')
    }
    if (Buffer.byteLength(body) > limits.max_response_bytes) throw failure('response-over-budget')
    try { return JSON.parse(body) } catch { throw failure('invalid-response') }
  }
  const file = async (path, ref) => {
    const data = await request(`${prefix}/contents/${path}?ref=${encodeURIComponent(ref)}`)
    if (data.encoding !== 'base64' || typeof data.content !== 'string') throw failure('invalid-response')
    const text = Buffer.from(data.content, 'base64').toString('utf8')
    if (Buffer.byteLength(text) > limits.max_response_bytes) throw failure('response-over-budget')
    return text
  }
  const safeJSON = async (path, ref) => { try { return { status: 'available', value: evidenceJson(await file(path, ref)) } } catch (error) { return { status: 'inaccessible', reason: knownError(error) } } }
  const snapshot = { workflows: {}, evidence: {}, budget: { status: 'unknown' }, targets: [] }
  try { snapshot.revision = (await request(`${prefix}/git/ref/heads/${manifest.default_branch}`)).object?.sha; if (!SHA.test(snapshot.revision || '')) throw failure('invalid-revision') } catch (error) { snapshot.api_error = knownError(error); return snapshot }
  const groups = [...new Map(manifest.jobs.filter((job) => job.enabled && job.kind === 'workflow').map((job) => [keyFor(job), job])).values()]
  for (const job of groups) {
    const stream = { status: 'available', state: null, runs: [], history_complete: true }
    snapshot.workflows[keyFor(job)] = stream
    try {
      const workflow = await request(`${prefix}/actions/workflows/${job.workflow_id}`)
      stream.state = workflow.state
      for (let page = 1; page <= limits.max_run_pages; page++) {
        const data = await request(`${prefix}/actions/workflows/${job.workflow_id}/runs?event=${job.event}&per_page=${limits.runs_per_page}&page=${page}${job.event === 'pull_request' ? '' : '&branch=' + manifest.default_branch}`)
        if (!Array.isArray(data.workflow_runs) || !integer(data.total_count)) throw failure('invalid-response')
        stream.runs.push(...data.workflow_runs)
        if (stream.runs.length >= data.total_count) break
        if (page === limits.max_run_pages) stream.history_complete = false
      }
      const ordered = stream.runs.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      if (ordered.length > limits.max_job_runs) stream.history_complete = false
      stream.runs = ordered.slice(0, limits.max_job_runs)
      // A pull request job that runs on one rare family of branches can fall out of the bounded history. Its latest
      // family pull request is found by name prefix and that branch's own runs are read, so old evidence stays visible.
      for (const branches of new Set(manifest.jobs.filter((value) => value.enabled && keyFor(value) === keyFor(job) && value.head_branch_prefix).map((value) => value.head_branch_prefix))) {
        if (stream.runs.some((run) => String(run.head_branch || '').startsWith(branches))) continue
        // A failed lookup leaves the bounded history as it was, which reads partial, never healthy.
        try {
          const found = await request(`/search/issues?q=${encodeURIComponent(`repo:${manifest.repository} is:pr head:${branches}`)}&sort=created&order=desc&per_page=${limits.max_family_pulls}`)
          if (!Array.isArray(found.items)) throw failure('invalid-response')
          for (const item of found.items.slice(0, limits.max_family_pulls)) {
            if (!integer(item.number) || item.number < 1) throw failure('invalid-response')
            const pull = await request(`${prefix}/pulls/${item.number}`)
            const ref = pull.head?.ref
            if (typeof ref !== 'string' || !ref.startsWith(branches) || pull.head?.repo?.full_name !== manifest.repository) continue
            const data = await request(`${prefix}/actions/workflows/${job.workflow_id}/runs?event=pull_request&branch=${encodeURIComponent(ref)}&per_page=${limits.runs_per_page}`)
            if (!Array.isArray(data.workflow_runs)) throw failure('invalid-response')
            const family = data.workflow_runs.filter((run) => run.head_branch === ref && !stream.runs.some((seen) => seen.id === run.id)).slice(0, limits.max_job_runs)
            if (!family.length) continue
            stream.runs.push(...family)
            break
          }
        } catch { /* the family stays unobserved */ }
      }
      for (const run of stream.runs) {
        if (!integer(run.id) || run.id < 1) throw failure('invalid-response')
        run.jobs = []; run.jobs_complete = true
        try {
          for (let page = 1; page <= limits.max_job_pages; page++) {
            const data = await request(`${prefix}/actions/runs/${run.id}/jobs?filter=latest&per_page=100&page=${page}`)
            if (!Array.isArray(data.jobs) || !integer(data.total_count)) throw failure('invalid-response')
            run.jobs.push(...data.jobs)
            if (run.jobs.length >= data.total_count) break
            if (page === limits.max_job_pages) run.jobs_complete = false
          }
        } catch { run.jobs_error = true }
      }
    } catch (error) { stream.status = 'inaccessible'; stream.reason = knownError(error) }
  }
  // At most two extra reads, only after a real scheduled failure. Do not
  // search past a later failed or incomplete run for a convenient success.
  const admin = manifest.jobs.find(j => j.enabled && j.id === 'central-repository-administration')
  if (admin && inspectWorkflow(admin, snapshot, now).reason === 'named-job-failed') {
    try {
      const url = prefix + '/actions/workflows/' + admin.workflow_id + '/runs?branch=main&per_page=20'
      const { workflow_runs } = await request(url)
      const latest = workflow_runs.filter(r => ['push', 'workflow_run', 'workflow_dispatch'].includes(r.event))
        .sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id)[0]
      if (latest?.conclusion === 'success' && integer(latest.id) && latest.id > 0) {
        const { jobs, total_count } = await request(prefix + '/actions/runs/' + latest.id + '/jobs?filter=latest&per_page=100')
        if (Array.isArray(jobs) && jobs.length === total_count) snapshot.administrationRecovery = { ...latest, jobs, jobs_complete: true }
      }
    } catch { /* Without independent recovery evidence the failed result stands. */ }
  }
  const paths = { health: limits.health_path, verification: limits.measurement_verification_path, heartbeats: limits.heartbeats_path, administration: 'state/repository-administration/latest.json', policy: 'contract/repository-administration.json', inference: 'config/inference-policy.json' }
  await Promise.all(Object.entries(paths).map(async ([name, path]) => { snapshot.evidence[name] = await safeJSON(path, snapshot.revision) }))
  if (Array.isArray(snapshot.evidence.policy.value?.targets)) snapshot.targets = snapshot.evidence.policy.value.targets
  try {
    const files = await request(`${prefix}/contents/${limits.observation_directory}?ref=${snapshot.revision}`)
    if (!Array.isArray(files)) throw failure('invalid-response')
    const ledgers = files.filter((entry) => entry.type === 'file' && /^[0-9]{4}-[0-9]{2}\.jsonl$/.test(entry.name || '')).sort((a, b) => b.name.localeCompare(a.name))
    const rows = []
    for (const entry of ledgers.slice(0, limits.max_ledger_files)) {
      const text = await file(`${limits.observation_directory}/${entry.name}`, snapshot.revision)
      for (const line of text.split('\n').filter(Boolean)) rows.push(JSON.parse(line))
    }
    snapshot.evidence.observations = { status: 'available', complete: ledgers.length <= limits.max_ledger_files, rows }
  } catch (error) { snapshot.evidence.observations = { status: 'inaccessible', reason: knownError(error) } }
  const inference = snapshot.evidence.inference
  try {
    if (inference.status !== 'available') throw failure('invalid-response')
    const policy = inference.value
    if (policy.enabled !== true) snapshot.budget = budgetStatus({ policy, now })
    else {
      if (policy.ledger?.repository !== manifest.repository || !/^harness\/[a-z0-9-]+$/.test(policy.ledger?.ref || '') || policy.ledger.path !== 'state/inference-budget.jsonl') throw failure('invalid-response')
      const revision = (await request(`${prefix}/git/ref/heads/${policy.ledger.ref}`)).object?.sha
      if (!SHA.test(revision || '')) throw failure('invalid-revision')
      const activePolicy = JSON.parse(await file('state/inference-policy.json', revision))
      if (inferencePolicySeal(activePolicy) !== inferencePolicySeal(policy)) throw failure('budget-policy-mismatch')
      const events = (await file(policy.ledger.path, revision)).split('\n').filter(Boolean).map(JSON.parse)
      snapshot.budget = budgetStatus({ policy: activePolicy, events, now })
    }
  } catch (error) { snapshot.budget = { status: 'unknown', reason: error?.code === 'budget-policy-mismatch' ? 'active-policy-mismatch' : /^(?:http-|transport-|auth-)/.test(error?.code || '') ? 'accounting-unavailable' : 'invalid-accounting' } }
  return snapshot
}

const describe = (row) => {
  if (row.reason === 'scheduled-failure-worker-recovered') return row.id + ' schedule failed in run ' + row.run_id + ', delivery verified in run ' + row.recovered_run_id + ', awaiting the next schedule'
  const undelivered = Array.isArray(row.undelivered) && row.undelivered.length ? Object.entries(row.undelivered.reduce((by, value) => ({ ...by, [value.status]: [...(by[value.status] || []), value.pr ? `${value.repository} #${value.pr}` : value.repository] }), {})).map(([status, names]) => `${status}: ${names.length > 3 ? `${names.length} repositories` : names.join(', ')}`).join('; ') : ''
  return `${row.id} is ${row.status} (${row.reason})${undelivered ? `; not delivered: ${undelivered}` : ''}`
}

/**
 * Fail only on what was seen to go wrong. A required route the watchdog could not observe, or observed only in part,
 * is unknown: a warning that names the route and why, and exit 0 unless Krish sets the policy to fail (2026-12-07).
 * The report itself never reads healthy while anything is unknown.
 */
export function watchdogVerdict(report, { unknown = 'warn' } = {}) {
  if (!['warn', 'fail'].includes(unknown)) throw failure('invalid-unknown-policy')
  const required = report.jobs.filter((row) => row.required && !GOOD.has(row.status))
  const degraded = required.filter((row) => DEGRADED.has(row.status)).map(describe)
  const unobserved = required.filter((row) => !DEGRADED.has(row.status)).map(describe)
  if (!report.jobs.some((row) => row.required)) unobserved.push('no required route is configured, so nothing was observed')
  const level = degraded.length ? 'degraded' : unobserved.length ? 'unknown' : 'healthy'
  return { level, unknown_policy: unknown, exit_code: level === 'degraded' || level === 'unknown' && unknown === 'fail' ? 1 : 0, degraded, unobserved }
}

const escape = (text) => String(text).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
export function watchdogAnnotations(verdict) {
  const kind = verdict.level === 'degraded' || verdict.unknown_policy === 'fail' ? 'error' : 'warning'
  return [...verdict.degraded.map((line) => `::error title=Harness watchdog: degraded::${escape(line)}`), ...verdict.unobserved.map((line) => `::${kind} title=Harness watchdog: unknown, not healthy::${escape(line)}`)].slice(0, 20)
}

export function watchdogSummary(report, verdict = watchdogVerdict(report)) {
  const sources = report.required_sources.status === 'none-required' ? 'none required (readers not required, Krish, 2026-11-13)' : `${report.required_sources.status} (${report.required_sources.healthy_accounts}/${report.required_sources.expected_accounts} healthy)`
  const verdictLine = verdict.level === 'degraded' ? `**Degraded.** The watchdog saw a required route fail, go stale or stop: ${verdict.degraded.join('. ')}.` : verdict.level === 'unknown' ? `**Unknown, not healthy.** The watchdog could not observe everything it needs: ${verdict.unobserved.join('. ')}. ${verdict.unknown_policy === 'fail' ? 'Policy: unknown fails the run.' : 'Policy: unknown warns and does not fail the run (WATCHDOG_UNKNOWN: warn).'}` : '**Healthy.** Every required route has current evidence.'
  return [`# Harness watchdog`, '', verdictLine, '', `Observed: ${report.generated_at}. Overall: ${report.status}. Central: ${report.central.status}. Required sources: ${sources}. Optional local adapters: ${report.optional_local.status}; they do not gate central work.`, '', '| Job | Required | Status | Reason |', '| --- | --- | --- | --- |', ...report.jobs.map((row) => `| ${row.id} | ${row.required ? 'yes' : 'no'} | ${row.status} | ${row.reason} |`), '', 'Scheduled hourly at :17 (Krish, 2026-10-23). Notification delivery remains disabled. No source text, model output or provider error body is included.', ''].join('\n')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (name) => args[args.indexOf(name) + 1]
  try {
    const manifest = JSON.parse(readFileSync(resolve(ROOT, args.includes('--manifest') ? flag('--manifest') : 'config/harness-jobs.json'), 'utf8'))
    const unknown = process.env.WATCHDOG_UNKNOWN || 'warn'
    const report = evaluateWatchdog(manifest, await collectWatchdogSnapshot(manifest), { execution: { revision: process.env.GITHUB_SHA, run_id: Number(process.env.GITHUB_RUN_ID), run_attempt: Number(process.env.GITHUB_RUN_ATTEMPT), event: process.env.GITHUB_EVENT_NAME } })
    const verdict = watchdogVerdict(report, { unknown })
    report.verdict = verdict
    const out = resolve(args.includes('--out') ? flag('--out') : '.watchdog/status.json')
    mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(report, null, 2) + '\n')
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, watchdogSummary(report, verdict))
    for (const line of watchdogAnnotations(verdict)) console.log(line)
    console.log(JSON.stringify({ status: report.status, verdict: verdict.level, unknown_policy: unknown, central: report.central.status, sources: report.required_sources.status, optional_local: report.optional_local.status, jobs: report.jobs.length, notification_delivery: 'not-enabled' }))
    process.exitCode = verdict.exit_code
  } catch {
    console.error('Harness watchdog could not validate its inputs. No source or error text was emitted.')
    process.exitCode = 1
  }
}
