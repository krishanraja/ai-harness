#!/usr/bin/env node
/** Read-only diagnosis. Resolve one local commit, never discover session
 * directories or contact a remote. Return only dates, counts and fixed labels. */
import { execFileSync } from 'node:child_process'
import { lstatSync, realpathSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REASONS } from './heartbeat-reasons.mjs'
import { committedFiles } from './lib/deployment-evidence.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { validUtcTime } from './lib/heartbeat-evidence.mjs'
import { CLOUD_CHECKPOINT_PATH, cloudCheckpointState } from './lib/miner-checkpoint.mjs'
import { eventReceipt, ledgerRows, minerSource, missingReceipts, monthFile, receiptMap, sameObservation } from './lib/miner-receipts.mjs'
import { pendingState, stateBytes, validateCursor } from './lib/miner-state.mjs'
import { deferredCount, legacyGap } from './lib/miner-source.mjs'
import { aiHistoryAt, measure, minerClock, mondayOf } from './north-star.mjs'
import { describeCorrectionGap, wrap } from './lib/operator-status.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const sources = ['codex', 'claude-code']
const labels = { codex: 'Codex', 'claude-code': 'Claude Code', 'claude-code-web': 'Retired cloud' }
const invalid = (reason) => ({ status: 'invalid', reason })
const instructions = {
  'no-copy': 'Compare a private copy of pending and cursor files with --state. Keep them on the machine.',
  'no-batch': 'No pending file in this copy. This cannot establish what happened to an earlier batch.',
  'missing-cursor': 'Include the original cursor if one exists. An absent starting position cannot confirm progress.',
  'batch-conflict': 'Two saved interpretations share an identity. Preserve both. The operator must resolve the conflict.',
  'ledger-conflict': 'The saved payload disagrees with the ledger. Preserve both versions for owner review.',
  'changed': 'The cursor or batch changed. Compare the original pair before retrying.',
  'interrupted': 'Check for an active writer. Keep any lock, original and .pending files until reconciled.',
  'unreadable': 'Check the copied file type, client, JSON and batch contents. Preserve the originals.',
  'missing': 'Check the original intake result and its revision before any retry. Keep the batch.',
  'partial': 'Some receipts are missing. Keep the batch. Only outstanding lessons are eligible for retry.',
  'matched': 'Recheck against current main at the next authorised run. This command cannot advance a cursor.',
  'legacy': 'Older progress has no original source fingerprint. Keep the originals. Review the affected interval in a separate private copy before retrying.',
  'deferred': 'Keep the unprocessed source files. Verify the outstanding records at the next authorised run.',
}

function compareCopy(dir, source, rows, today, week) {
  if (!dir) return { status: 'no-copy' }
  const pendingPath = join(dir, `pending-${source}.json`)
  const cursorPath = join(dir, `cursor-${source}.json`)
  let batch
  try {
    if (lstatSync(join(dir, `miner-${source}.lock`), { throwIfNoEntry: false })) return invalid('interrupted')
    const cursor = stateBytes(cursorPath)
    const position = cursor ? evidenceJson(cursor) : {}
    validateCursor(position, source)
    const current = new Date(today + 'T00:00:00Z')
    if (!stateBytes(pendingPath)) {
      if (deferredCount(position)) return { status: 'deferred' }
      if (legacyGap(position, current)) return { status: 'legacy' }
      return { status: 'no-batch' }
    }
    batch = pendingState({ source, pendingPath, cursorPath })
    const wanted = receiptMap(batch.events.map(eventReceipt))
    const absent = missingReceipts(wanted, rows, today)
    const missing = absent.size
    const inWeek = [...absent].some((id) => {
      const day = wanted.get(id).event.occurred_at.slice(0, 10)
      return day >= week && day < mondayOf(today)
    })
    batch.assertCurrent()
    const status = batch.legacy || legacyGap(batch.pending.next_cursor, current) ? 'legacy'
      : missing === wanted.size ? 'missing' : missing ? 'partial'
      : batch.pending.backlog || deferredCount(batch.pending.next_cursor) ? 'deferred' : cursor ? 'matched' : 'missing-cursor'
    return { status, expected: wanted.size, matched: wanted.size - missing, missing, inWeek }
  } catch (e) {
    if (e.message === 'durable_receipt_payload_conflict') return invalid(batch ? 'ledger-conflict' : 'batch-conflict')
    if (e.message === 'interrupted_miner_update') return invalid('interrupted')
    if (['stale_miner_cursor', 'miner_state_changed'].includes(e.message)) return invalid('changed')
    return invalid('unreadable')
  }
}

export function inspectMiner({ root = ROOT, state, now = new Date() } = {}) {
  const dir = state && resolve(state)
  if (dir && (!lstatSync(dir).isDirectory() || relative(realpathSync(dir), dir))) throw new Error('invalid_copy')
  const revision = execFileSync('git', ['--no-replace-objects', 'rev-parse', '--verify', 'HEAD^{commit}'], {
    cwd: root, encoding: 'utf8', timeout: 5000, stdio: ['ignore','pipe','pipe'],
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_CEILING_DIRECTORIES: resolve(root, '..') },
  }).trim()
  const clockPath = 'state/heartbeats.json'
  const files = committedFiles(revision, ['state/observations/', CLOUD_CHECKPOINT_PATH, clockPath], {
    root, select: (path) => path === clockPath || path.endsWith('.jsonl'),
  })
  const months = []
  for (const [path, bytes] of files) {
    if (!path.startsWith('state/observations/')) continue
    if (!monthFile(path.slice('state/observations/'.length))) throw new Error('invalid_receipt_ledger')
    months.push(bytes)
  }
  if (!months.length) throw new Error('missing_ledger')
  const rows = [...ledgerRows(months)]
  const today = now.toISOString().slice(0, 10)
  const checkpoints = cloudCheckpointState(new TextDecoder('utf-8', { fatal: true }).decode(files.get(CLOUD_CHECKPOINT_PATH)))
  const references = receiptMap([...checkpoints.checkpoints.values()].flatMap((c) => c.receipts))
  const missing = missingReceipts(references, rows, today).size
  const history = {}
  for (const source of [...sources, 'claude-code-web']) history[source] = { events: 0, latest: null }
  const ids = new Map()
  for (const row of rows) {
    if (!/^[a-f0-9]{16}$/.test(row.id) || !validUtcTime(row.seen_at + 'T00:00:00Z')) throw new Error('invalid_receipt')
    if (ids.has(row.id)) {
      if (!sameObservation(ids.get(row.id), row)) throw new Error('ledger_conflict')
      if (row.producer === 'session-miner' && (!minerSource(row) || row.seen_at > today)) throw new Error('invalid_receipt')
      continue
    }
    ids.set(row.id, row)
    if (row.producer !== 'session-miner' && !String(row.evidence || '').startsWith('inbox:session-miner:')) continue
    const source = minerSource(row)
    if (!source || row.seen_at > today || (references.has(row.id) && source !== 'claude-code-web')) throw new Error('invalid_receipt')
    const h = history[source]
    h.events++
    if (!h.latest || h.latest < row.dated) h.latest = row.dated
  }
  const beat = files.has(clockPath) && evidenceJson(files.get(clockPath))?.['session-miner-lorimer'] || null
  const clock = minerClock(beat, now)
  const reason = typeof beat?.reason === 'string' && beat.reason.startsWith('miner-') && Object.hasOwn(REASONS, beat.reason)
    ? beat.reason : null
  const last = Object.values(checkpoints.cursors).map((c) => c.at).sort().at(-1)
  const reading = measure(rows, { today, now: now.toISOString(),
    localMiner: beat, aiHistory: aiHistoryAt(rows, last), sourceGap: missing ? 'unverified checkpoint' : null })
  const copies = sources.map((source) => ({ source, ...compareCopy(dir, source, rows, today, reading.week) }))
  const privateGap = copies.some((c) => c.status === 'invalid') ? 'private evidence requires reconciliation'
    : copies.some((c) => c.status === 'legacy') ? 'earlier progress lacks a source fingerprint'
    : copies.some((c) => c.status === 'deferred') ? 'deferred source records require review'
    : copies.some((c) => c.inWeek) ? 'an in-week lesson is awaiting its receipt' : null
  const status = missing || copies.some((c) => c.status === 'invalid') || ['invalid', 'future'].includes(clock.status) ? 'invalid'
    : ['blocked', 'degraded'].includes(beat?.status) || copies.some((c) => ['partial','missing','legacy','deferred'].includes(c.status)) ? 'blocked'
    : reading.current == null || copies.some((c) => c.status !== 'matched') ? 'incomplete' : 'matched'
  return {
    schema_version: 1, status, revision, observations: ids.size, history, copies,
    checkpoints: { references: references.size, missing },
    job: { status: clock.status, lastRun: validUtcTime(beat?.last_run) ? beat.last_run : null, reason },
    week: reading.week, current: privateGap ? null : reading.current,
    reason: [reading.reason, privateGap].filter(Boolean).join('. ') || null,
  }
}

export function inspectionText(result, columns = 80) {
  const width = Number.isInteger(columns) ? Math.max(20, Math.min(96, columns)) : 80
  const lines = [], p = (s = '') => lines.push(s.length > width ? wrap(s, width) : s)
  p(`${result.status.toUpperCase()}   Session miner   ${result.revision.slice(0, 12)}`)
  p(`Last job   ${result.job.status.toUpperCase()}   ${result.job.lastRun || 'No valid time'}`)
  if (result.job.reason) {
    const text = REASONS[result.job.reason]
    p(`Reason   ${result.job.reason}`)
    p(text[0].toUpperCase() + text.slice(1) + '.')
  }
  p(`Week of ${result.week}   Repeat corrections   ${result.current ?? 'UNKNOWN'}`)
  if (result.reason) p(describeCorrectionGap(result.reason))
  p()
  p('COMMITTED OBSERVATIONS')
  for (const [source, h] of Object.entries(result.history)) {
    p(`${labels[source].padEnd(16)}${String(h.events).padStart(3)}   Latest   ${h.latest || 'None'}`)
  }
  const cp = result.checkpoints
  p(`Cloud checkpoint receipts   ${cp.references - cp.missing} of ${cp.references} matched`)
  p()
  p('PRIVATE COPY')
  for (const item of result.copies) {
    const count = item.expected ? `   ${item.matched} of ${item.expected} matched` : ''
    p(`${labels[item.source]}   ${(item.reason || item.status).toUpperCase().replaceAll('-', ' ')}${count}`)
  }
  p()
  p('NEXT CHECK')
  if (cp.missing) p('Compare the checkpoint and observation ledger at the same revision. Preserve both files.')
  if (result.reason?.includes('taste ledger')) p('Reconcile the weekly reading with the taste ledger owner.')
  if (result.reason?.includes('session miner') || result.reason?.includes('in-week observation')) {
    p('Check both local client receipts and the first completed job after the week closed.')
  }
  if (result.reason?.includes('invalid observation')) p('Check occurrence and arrival dates in the ledger. Preserve the original rows.')
  const actions = new Set(result.copies.map((c) => c.reason || c.status))
  if (actions.size === 1) p(instructions[actions.values().next().value])
  else for (const item of result.copies) {
    // Mixed states need different actions. A missing batch on one client
    // must never imply the other client's disputed evidence is absent.
    p(`${labels[item.source]}   ${instructions[item.reason || item.status]}`)
  }
  p('Read-only. Local Git snapshot. No sessions opened or lessons sent.')
  return lines.join('\n') + '\n'
}

const help = 'Use node scripts/inspect-miner.mjs [--state <private-copy-directory>] [--json].'
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const columns = process.stdout.columns || Number(process.env.COLUMNS)
  const width = Number.isInteger(columns) && columns > 0 ? Math.max(20, Math.min(96, columns)) : 80
  if (args.length === 1 && args[0] === '--help') { console.log(wrap(help, width)); process.exit(0) }
  const ix = args.indexOf('--state'), json = args.includes('--json')
  try {
    if (args.filter((s) => s === '--json').length > 1 || (ix >= 0 && (!args[ix + 1] || args[ix + 1].startsWith('-'))) ||
        args.some((s, i) => s !== '--json' && i !== ix && (ix < 0 || i !== ix + 1))) throw new Error()
    const out = inspectMiner({ state: ix < 0 ? undefined : args[ix + 1] })
    process.stdout.write(json ? JSON.stringify(out, null, 2) + '\n' : inspectionText(out, width))
    process.exitCode = { matched: 0, blocked: 1, invalid: 2, incomplete: 3 }[out.status]
  } catch {
    const reason = 'Check the local Git history, receipt ledger and private directory. Keep the original files.'
    if (json) console.log(JSON.stringify({ schema_version: 1, status: 'invalid', reason }))
    else console.error(wrap(reason + ' ' + help, width))
    process.exitCode = 2
  }
}
