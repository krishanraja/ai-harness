#!/usr/bin/env node
/**
 * A machine heartbeat says why it is not ok, in one word from a fixed list,
 * and since when. The ledger is public, so free text never lands: anything
 * off the list is stored as `unrecognised`. The PowerShell sync and this
 * recorder must agree on the words, and every word must reach Krish in plain
 * language through the digest. No network.
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REASONS } from './heartbeat-reasons.mjs'
import { assessHeartbeat } from './lib/heartbeat-evidence.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const out = join(mkdtempSync(join(tmpdir(), 'heartbeat-')), 'heartbeats.json')
const localEnv = { ...process.env, GITHUB_EVENT_NAME: '' }
const beat = (status, reason, release = 'v2026.10.15.2') => {
  const args = [join(HARNESS, 'scripts/record-machine-heartbeat.mjs'), '--clock', 'harness-sync-lorimer', '--status', status, '--release', release, '--out', out]
  if (reason !== undefined) args.push('--reason', reason)
  execFileSync(process.execPath, args, { encoding: 'utf8', env: localEnv })
  return JSON.parse(readFileSync(out, 'utf8'))['harness-sync-lorimer']
}

const ok = beat('ok', '')
test('an ok beat carries no reason and no failing_since', ok.status === 'ok' && !('reason' in ok) && !('failing_since' in ok))

const first = beat('blocked', 'checkout-untracked')
test('a blocked beat stores its reason and starts failing_since and failing_runs', first.reason === 'checkout-untracked' && first.failing_since === first.last_run && first.failing_runs === 1)

const second = beat('blocked', 'install-failed')
test('a second blocked beat keeps failing_since, counts two runs, and appends the new word instead of writing over the first', second.failing_since === first.failing_since && second.failing_runs === 2 && second.reason === 'install-failed'
  && second.reasons.length === 2 && second.reasons[0].reason === 'checkout-untracked' && second.reasons[0].since === first.last_run && second.reasons[1].reason === 'install-failed' && second.reasons[1].since === second.last_run)

const same = beat('blocked', 'install-failed')
test('the same word again adds nothing and keeps the date it was first sent', same.failing_runs === 3 && same.reasons.length === 2 && same.reasons[1].since === second.last_run)

const leak = beat('blocked', 'C:\\Users\\someone\\client-folder')
test('free text is never stored: it becomes unrecognised', leak.reason === 'unrecognised' && leak.reasons.at(-1).reason === 'unrecognised' && !JSON.stringify(leak).includes('someone'))

const silentReason = beat('blocked', '')
test('an empty reason stores none and keeps the words already carried', !('reason' in silentReason) && silentReason.reasons.length === 3)

const healed = beat('ok', 'checkout-untracked')
test('the next ok beat clears the open span', !('reason' in healed) && !('failing_since' in healed) && !('failing_runs' in healed) && !('reasons' in healed))
test('and appends it to outages with its close and every word it carried', healed.outages?.length === 1 && healed.outages[0].since === first.failing_since && healed.outages[0].until === healed.last_run && healed.outages[0].runs === 5
  && healed.outages[0].reasons.map((r) => r.reason).join(',') === 'checkout-untracked,install-failed,unrecognised')
beat('blocked', 'release-assets')
const second_outage = beat('ok', '')
test('a second outage is appended, not written over the first', second_outage.outages?.length === 2 && second_outage.outages[0].since === first.failing_since && second_outage.outages[1].reasons[0].reason === 'release-assets')

// Today's shape: a blocked entry written before failing_since and reasons existed.
writeFileSync(out, JSON.stringify({ 'harness-sync-lorimer': { last_run: '2026-10-16T07:45:36.839Z', status: 'blocked', release: 'v2026.10.15.2', source: 'repository_dispatch' } }))
const carried = beat('blocked', 'checkout-untracked')
test('a blocked entry from before failing_runs counts as the first run', carried.failing_since === '2026-10-16T07:45:36.839Z' && carried.failing_runs === 2 && carried.reasons.length === 1)

// A damaged entry cannot inflate what reaches Krish.
writeFileSync(out, JSON.stringify({ 'harness-sync-lorimer': { last_run: 'yesterday', status: 'blocked', failing_since: '<b>', failing_runs: '999; x', reasons: [{ reason: 'C:\\Users\\x', since: 'now' }], outages: [{ since: 'x' }] } }))
const reset = beat('blocked', 'other')
test('values read back are checked: a damaged entry starts the span afresh', reset.failing_runs === 1 && reset.failing_since === reset.last_run && reset.reasons.length === 1 && reset.reasons[0].reason === 'other' && !('outages' in reset) && !JSON.stringify(reset).includes('999'))

// The sync's words must all be in the one shared list, which the recorder
// and the digest both import.
const reasons = new Set(Object.keys(REASONS))
const sync = readFileSync(join(HARNESS, 'scripts/Invoke-HarnessSync.ps1'), 'utf8')
const fn = sync.slice(sync.indexOf('function Get-FailureReason'), sync.indexOf('function Send-Heartbeat'))
const sent = new Set([...fn.matchAll(/return '([a-z-]+)'/g)].map((m) => m[1]))
for (const line of sync.split('\n').filter((l) => /-Reason |\$reason = /.test(l))) for (const m of line.matchAll(/'([a-z]+(?:-[a-z]+)+)'/g)) sent.add(m[1])
test('the sync sends at least the words it promises', ['checkout-edited', 'checkout-untracked', 'checkout-git-output', 'unclassified-skill-directory', 'parity-drift', 'install-halted', 'canary-failed', 'other'].every((r) => sent.has(r)))
const unknown = [...sent].filter((r) => !reasons.has(r))
test(`every word the sync sends is one the recorder keeps${unknown.length ? ` (missing: ${unknown.join(', ')})` : ''}`, unknown.length === 0)
const unworded = [...reasons].filter((r) => typeof REASONS[r] !== 'string' || REASONS[r].length < 20)
test(`every word reaches Krish in plain language${unworded.length ? ` (missing: ${unworded.join(', ')})` : ''}`, unworded.length === 0)
test('the shared list cannot be changed at run time', Object.isFrozen(REASONS))

// A workflow rerun keeps its run number. An old rerun must never renew an
// expired heartbeat or close a newer outage. Use a private fixture, no dispatch.
const ledger = out + '.fixture'
const read = () => readFileSync(ledger, 'utf8')
const entry = () => JSON.parse(read())['session-miner-lorimer']
const record = (number, status, ...extra) => spawnSync(process.execPath, [
  join(HARNESS, 'scripts/record-machine-heartbeat.mjs'),
  '--clock', 'session-miner-lorimer', '--status', status, '--out', ledger, ...extra,
], { encoding: 'utf8', env: { ...localEnv, GITHUB_EVENT_NAME: 'repository_dispatch', GITHUB_WORKFLOW: 'Harness machine heartbeat', GITHUB_RUN_NUMBER: String(number) } })
test('a new failed run counts once', record(21, 'blocked').status === 0 && entry().failing_runs === 1)
const held = read()
test('replaying the same run keeps the original date and failure count', record(21, 'blocked').status === 0 && read() === held)
test('a late success cannot close a newer failure', record(20, 'ok').status === 0 && read() === held)
test('a bad run number leaves the outage intact', record('broken', 'ok').status !== 0 && read() === held)
test('a new recovery closes one outage', record(22, 'ok').status === 0 && entry().outages?.length === 1 && entry().outages[0].runs === 1)
const saved = read()
test('replaying a recovery never refreshes it', record(22, 'ok').status === 0 && read() === saved)
test('the second clean cycle keeps the history', record(23, 'ok').status === 0 && entry().dispatch_run === 23 && entry().outages.length === 1)
const cycle = '2026-09-01T00:00:00+00:00'
const counters = (start, count, jobs) => spawnSync(process.execPath, [
  join(HARNESS, 'scripts/record-machine-heartbeat.mjs'),
  '--clock', 'openclaw-vps', '--status', 'ok', '--n8n-cycle-start', start, '--n8n-executions', count, '--gateway-jobs', jobs, '--out', ledger,
], { encoding: 'utf8', env: localEnv })
const vps = () => JSON.parse(read())['openclaw-vps']
test('producer UTC offsets and actual zero counters survive', counters(cycle, '0', '0').status === 0 &&
  vps().n8n_cycle_start === cycle && vps().n8n_executions_this_cycle === 0 && vps().gateway_jobs_defined === 0)
test('free text, negative and fractional counts never reach the ledger', counters('PRIVATE_SENTINEL', '-1', '2.5').status === 0 &&
  !read().includes('PRIVATE_SENTINEL') && vps().n8n_executions_this_cycle === undefined && vps().gateway_jobs_defined === undefined)
const good = read()
writeFileSync(ledger, '{"fixture": PRIVATE_SENTINEL}')
const bad = record(24, 'ok')
test('malformed input stays intact and no input text reaches logs', bad.status === 2 && !/PRIVATE_SENTINEL/.test(bad.stderr + bad.stdout) && read() === '{"fixture": PRIVATE_SENTINEL}')
const ambiguous = '{"other":{"status":"blocked","st\\u0061tus":"ok"}}'
writeFileSync(ledger, ambiguous)
test('a duplicate field on another clock cannot erase the outage', record(24, 'ok').status === 2 && read() === ambiguous)
const broken = Buffer.from([123,34,255,34,58,49,125])
writeFileSync(ledger, broken)
test('a bad UTF-8 sequence survives an attempted update', record(24, 'ok').status === 2 && readFileSync(ledger).equals(broken))
writeFileSync(ledger, good)
writeFileSync(ledger + '.pending', 'unfinished')
test('an interrupted write is preserved for review', record(24, 'ok').status !== 0 && read() === good && readFileSync(ledger + '.pending', 'utf8') === 'unfinished')

const clock = (last_run, status = 'ok') => assessHeartbeat({ last_run, status }, { now: '2026-03-01T01:00:00Z', maxAgeSeconds: 3600 }).status
test('zero age and the exact deadline are fresh', clock('2026-03-01T01:00:00Z') === 'ok' && clock('2026-03-01T00:00:00Z') === 'ok')
test('one second past the deadline a successful beat is stale', clock('2026-02-28T23:59:59Z') === 'stale')
test('a future beat beyond the five minute tolerance is unverified', clock('2026-03-01T01:05:00Z') === 'ok' && clock('2026-03-01T01:05:01Z') === 'future')
test('a rolled-over date, timezone-free timestamp and unknown status are invalid',
  clock('2026-02-29T00:00:00Z') === 'invalid' && clock('2026-03-01T01:00:00') === 'invalid' && clock('2026-03-01T01:00:00Z', 'unknown') === 'invalid')

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('MACHINE HEARTBEAT OK')
