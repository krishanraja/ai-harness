#!/usr/bin/env node

import { mkdirSync } from 'node:fs'
import { readEvidenceFile, replaceEvidenceFile } from './lib/evidence-file.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REASONS } from './heartbeat-reasons.mjs'
import { validUtcTime } from './lib/heartbeat-evidence.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const args = process.argv.slice(2)
const options = new Map()
const names = new Set(['--clock', '--status', '--release', '--out', '--reason', '--n8n-cycle-start', '--n8n-executions', '--gateway-jobs'])
for (let i = 0; i < args.length; i += 2) {
  if (!names.has(args[i]) || options.has(args[i]) || args[i + 1] === undefined) {
    console.error('heartbeat: supply each known option once with a value.')
    process.exit(2)
  }
  options.set(args[i], args[i + 1])
}
const flag = (name) => options.get(name) ?? null

const clock = flag('--clock')
const status = flag('--status')
const release = flag('--release')
const output = resolve(flag('--out') || resolve(HARNESS, 'state/heartbeats.json'))
// session-miner-lorimer: the opt-in weekly session miner (Ruling, Krish, 2026-10-14).
// vault-deposit-lorimer: the weekly transcript deposit into krishanraja/claude-archive (I-16, 2026-11-14).
const allowedClocks = new Set(['harness-sync-surface', 'harness-sync-lorimer', 'openclaw-vps', 'session-miner-lorimer', 'vault-deposit-lorimer'])

// Clocks that ship a harness release, and so must name the release they are
// reporting for. The OpenClaw VPS is not a harness install: it reports that a
// host is alive and what its n8n spend counter reads. Requiring a release
// identifier of it would reject every heartbeat it will ever send, which is how
// openclaw-vps was declared in EXPECTED_CLOCKS on 2026-09-09 and then bounced
// by this script on its first real run.
const releaseClocks = new Set(['harness-sync-surface', 'harness-sync-lorimer'])

// A number that is absent and a number that is zero mean opposite things: no
// counter versus an idle counter. Anything unparseable stays absent.
const num = (value) => /^\d+$/.test(value || '') && Number.isSafeInteger(Number(value)) ? Number(value) : null

if (!allowedClocks.has(clock)) {
  console.error(`heartbeat: clock must be one of ${[...allowedClocks].join(', ')}.`)
  process.exit(2)
}
// degraded is a first-class outcome, not a failure. It is how a host says it is
// running but cannot read something it expects to read, which is more useful
// than a green light that means nothing.
if (!new Set(['ok', 'blocked', 'degraded']).has(status)) {
  console.error('heartbeat: status must be ok, blocked or degraded.')
  process.exit(2)
}
// A run that failed before it could read the release still has to be heard.
// Rejecting `unknown` here is how a sync that died early never reached
// heartbeats.json at all, so its failure looked exactly like silence.
const unknownButFailing = release === 'unknown' && status !== 'ok'
if (releaseClocks.has(clock) && !unknownButFailing && !/^v\d{4}\.\d{2}\.\d{2}\.\d+$/.test(release || '')) {
  console.error('heartbeat: release must be a vYYYY.MM.DD.N identifier.')
  process.exit(2)
}

let state = {}, original
try {
  original = readEvidenceFile(output)
  if (original !== null) state = evidenceJson(original)
  if (!state || Array.isArray(state) || typeof state !== 'object') {
    throw new Error('invalid-state')
  }
} catch {
  console.error('heartbeat: could not read the existing state as a JSON object. Preserve it and check the last good revision before retrying.')
  process.exit(2)
}

const previous = state[clock]
const entry = {
  last_run: new Date().toISOString(),
  status,
}
if (releaseClocks.has(clock)) entry.release = release

// GitHub keeps this sequence on retry. It orders workflow runs, not the
// original machine events. Two separate dispatches have separate numbers.
if (process.env.GITHUB_EVENT_NAME === 'repository_dispatch' && process.env.GITHUB_WORKFLOW === 'Harness machine heartbeat') {
  entry.dispatch_run = num(process.env.GITHUB_RUN_NUMBER)
  if (!entry.dispatch_run) {
    console.error('heartbeat: missing or invalid workflow run number. The clock is unchanged.')
    process.exit(2)
  }
  if (Number.isSafeInteger(previous?.dispatch_run) && previous.dispatch_run >= entry.dispatch_run) {
    console.log('heartbeat: duplicate or older workflow run. The clock is unchanged.')
    process.exit(0)
  }
}

// A clock that is not ok says why (one word from scripts/heartbeat-reasons.mjs,
// never free text), since when, and for how many reported runs in a row, so one
// bad night (a dropped connection) can be told apart from an install that will
// never finish on its own. Counted in runs, not hours: a PC that is simply off
// the next night has not failed twice. An entry from before failing_runs
// existed counts as one run, because it was one.
//
// Nothing is edited in place. `reasons` lists every word the span has carried,
// in order, each with when it was first sent; a new word is appended, never
// written over the last. `reason` is only the latest run's own word. When the
// clock reports ok again the span is appended to `outages` with its close.
// Both lists are bounded (MAX_KEPT) so the public file cannot grow without
// limit; anything older stays in this file's git history, one commit per beat.
//
// Everything read back from the previous entry is checked first (a date is a
// date, a count a whole number, a word a known word); a value that fails is
// dropped and the span starts afresh, so a damaged entry cannot inflate a count
// that reaches Krish.
const MAX_KEPT = 10
const iso = (v) => validUtcTime(v) && Date.parse(v) <= Date.parse(entry.last_run) ? v : null
const runs = (v) => (Number.isSafeInteger(v) && v > 0 && v < Number.MAX_SAFE_INTEGER ? v : null)
const word = (v) => (typeof v === 'string' && Object.hasOwn(REASONS, v) ? v : null)
const spans = (list) => (Array.isArray(list) ? list : [])
  .filter((x) => x && word(x.reason) && iso(x.since))
  .map((x) => ({ reason: x.reason, since: x.since }))
const closed = (list) => (Array.isArray(list) ? list : [])
  .filter((x) => x && iso(x.since) && iso(x.until) && runs(x.runs))
  .map((x) => ({ since: x.since, until: x.until, runs: x.runs, reasons: spans(x.reasons) }))

const failing = ['blocked', 'degraded'].includes(previous?.status)
// The words the open span has carried so far. An entry from before `reasons`
// existed contributes its one word, dated from its own run.
const carried = !failing ? [] : spans(previous.reasons).length ? spans(previous.reasons)
  : word(previous.reason) && iso(previous.last_run) ? [{ reason: previous.reason, since: previous.last_run }] : []
const openedAt = failing ? iso(previous.failing_since) || iso(previous.last_run) : null
if (status !== 'ok') {
  const sent = flag('--reason')
  if (sent && sent !== 'null') entry.reason = Object.hasOwn(REASONS, sent) ? sent : 'unrecognised'
  entry.failing_since = openedAt || entry.last_run
  entry.failing_runs = openedAt ? (runs(previous.failing_runs) || 1) + 1 : 1
  const reasons = openedAt ? carried : []
  entry.reasons = entry.reason && reasons.at(-1)?.reason !== entry.reason
    ? [...reasons, { reason: entry.reason, since: entry.last_run }].slice(-MAX_KEPT)
    : reasons
  const kept = closed(previous?.outages)
  if (kept.length) entry.outages = kept
} else {
  const kept = closed(previous?.outages)
  if (openedAt) kept.push({ since: openedAt, until: entry.last_run, runs: runs(previous.failing_runs) || 1, reasons: carried })
  if (kept.length) entry.outages = kept.slice(-MAX_KEPT)
}

// Recorded so the spend trend is visible in the brain without anyone reaching
// into the host. A count that falls without a commit explaining it, or a job
// total that drops, is the signal worth having.
const cycleStart = flag('--n8n-cycle-start')
const executions = num(flag('--n8n-executions'))
const gatewayJobs = num(flag('--gateway-jobs'))
// The VPS sends the equivalent UTC suffix +00:00. Keep the producer value.
if (validUtcTime(cycleStart?.replace(/\+00:00$/, 'Z'))) entry.n8n_cycle_start = cycleStart
if (executions !== null) entry.n8n_executions_this_cycle = executions
if (gatewayJobs !== null) entry.gateway_jobs_defined = gatewayJobs

entry.source = 'repository_dispatch'
state[clock] = entry

const ordered = Object.fromEntries(Object.entries(state).sort(([a], [b]) => a.localeCompare(b)))
mkdirSync(dirname(output), { recursive: true })
try {
  replaceEvidenceFile(output, original, JSON.stringify(ordered, null, 2) + '\n')
} catch {
  console.error('heartbeat: update stopped. Compare the state file with any .pending file and preserve both before retrying.')
  process.exit(2)
}
console.log(`Recorded ${clock} at ${ordered[clock].last_run}.`)
