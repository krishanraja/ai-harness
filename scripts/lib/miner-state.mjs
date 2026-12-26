/** Local progress belongs to the miner. Never advance a cursor on the basis
 * of a successful HTTP response, an empty local batch, or a replaced file. */
import { lstatSync, rmSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { createHash } from 'node:crypto'
import { basename } from 'node:path'
import { envelopeSha, toObservation } from '../import-harness-events.mjs'
import { readEvidenceFile, replaceEvidenceFile } from './evidence-file.mjs'
import { evidenceJson } from './evidence-json.mjs'
import { minerSource, uniqueEvents } from './miner-receipts.mjs'
import { validUtcTime } from './heartbeat-evidence.mjs'
import { validateCloudCheckpoint } from './miner-checkpoint.mjs'
import { leaks } from './redact.mjs'
import { positions, prefixes, unbound, validProgress } from './miner-source.mjs'

const object = (v) => v && typeof v === 'object' && !Array.isArray(v)
const hash = (body) => createHash('sha256').update(JSON.stringify(body)).digest('hex')
const fields = new Set(['event_id', 'schema_version', 'occurred_at', 'surface', 'kind', 'summary', 'evidence_ref',
  'related_skill_or_rule', 'outcome', 'severity', 'confidence', 'repository', 'episode_id', 'knowledge_type', 'episode'])
export const isLocal = (source) => source === 'codex' || source === 'claude-code'

export function stateBytes(path) {
  if (lstatSync(path + '.pending', { throwIfNoEntry: false })) throw new Error('interrupted_miner_update')
  return readEvidenceFile(path)
}

export function unchanged(path, before) {
  const current = stateBytes(path)
  if (before === null ? current !== null : !current?.equals(before)) throw new Error('miner_state_changed')
}

export function validateCursor(cursor, source, previous = {}) {
  if (!object(cursor)) throw new Error('invalid_miner_cursor')
  if (!isLocal(source)) return
  const hashes = cursor[prefixes]
  if (!validProgress(cursor)) throw new Error('invalid_miner_cursor')
  if (positions(cursor).some((path) => !path.trim() || /[\x00-\x1f]/.test(path) ||
      !Number.isSafeInteger(cursor[path]) || cursor[path] < 0)) throw new Error('invalid_miner_cursor')
  if (positions(previous).some((path) => !Object.hasOwn(cursor, path) || cursor[path] < previous[path] ||
      (previous[prefixes]?.[path] && (!hashes?.[path] ||
        (cursor[path] === previous[path] && hashes[path] !== previous[prefixes][path]))))) {
    throw new Error('stale_miner_cursor')
  }
}

export function validateEvents(events, surface, names = []) {
  if (!Array.isArray(events)) throw new Error('invalid_pending_batch')
  for (const event of events) {
    try {
      if (!object(event) || Object.keys(event).some((k) => !fields.has(k)) ||
          !validUtcTime(event.occurred_at) || Date.parse(event.occurred_at) > Date.now() || event.surface !== surface ||
          typeof event.summary !== 'string' || event.summary.length < 20 || event.summary.length > 280 ||
          /[\x00-\x1f]/.test(event.summary) || leaks(event.summary, { names }) ||
          Object.values(event.episode || {}).flat().some((text) => leaks(text, { names })) ||
          (event.related_skill_or_rule != null && (typeof event.related_skill_or_rule !== 'string' ||
            !/^[a-zA-Z0-9._:-]{1,120}$/.test(event.related_skill_or_rule)))) throw new Error()
      const row = toObservation({ ...event, payload_sha256: envelopeSha(event) }, event.occurred_at.slice(0, 10), { requireInbox: false })
      if (minerSource(row) !== surface) throw new Error()
    } catch { throw new Error('invalid_miner_envelope') }
  }
  return uniqueEvents(events)
}

// Unkeyed digest detects accidental edits in private state. It is never an
// approval or authentication mechanism. Keep legacy pending files readable.
export function sealBatch(body, cursor) {
  const batch = { ...body, previous_cursor_sha256: hash(cursor) }
  return { ...batch, batch_sha256: hash(batch) }
}

export function pendingState({ pendingPath, cursorPath, source, surface, route, expected, names, checkSource }) {
  const raw = stateBytes(pendingPath)
  const prior = stateBytes(cursorPath)
  const pending = raw && evidenceJson(raw)
  if (!object(pending) || !Array.isArray(pending.envelopes)) throw new Error('invalid_pending_batch')
  if (expected && !isDeepStrictEqual(JSON.parse(JSON.stringify(expected)), pending)) throw new Error('miner_state_changed')
  source ??= /^pending-(codex|claude-code)\.json$/.exec(basename(pendingPath))?.[1] ||
    (pending.checkpoints ? 'cloud-events' : pending.envelopes[0]?.surface)
  surface ??= isLocal(source) ? source : 'claude-code-web'
  const cloud = source === 'cloud-events'
  if (!cloud && !isLocal(source) && source !== 'events-json') throw new Error('invalid_pending_batch')
  if ((!cloud && !pending.envelopes.length) || (!cloud && pending.checkpoints !== undefined) ||
      (!cloud && !['dispatch', 'post'].includes(pending.route)) || (route && route !== pending.route)) {
    throw new Error('invalid_pending_batch')
  }
  const { batch_sha256, ...body } = pending
  const cursor = prior ? evidenceJson(prior) : {}
  validateCursor(cursor, source)
  validateCursor(pending.next_cursor, source, cursor)
  if (isLocal(source) && !positions(pending.next_cursor).length) throw new Error('invalid_miner_cursor')
  if (isLocal(source) && (Object.keys(pending).some((key) => !['envelopes', 'route', 'next_cursor',
    'batch_sha256', 'previous_cursor_sha256', 'plan_sha256', 'backlog', 'context_sha256'].includes(key)) ||
    (pending.backlog !== undefined && typeof pending.backlog !== 'boolean'))) throw new Error('invalid_pending_batch')
  if (batch_sha256 !== undefined || pending.previous_cursor_sha256 !== undefined) {
    if (hash(body) !== batch_sha256 || (hash(cursor) !== pending.previous_cursor_sha256 &&
        !isDeepStrictEqual(cursor, pending.next_cursor))) throw new Error('miner_state_changed')
  }
  if (cloud) {
    if (!Array.isArray(pending.checkpoints)) throw new Error('invalid_pending_batch')
    for (const checkpoint of pending.checkpoints) validateCloudCheckpoint(checkpoint)
  }
  const events = validateEvents(pending.envelopes, surface, names)
  const assertCurrent = () => {
    checkSource?.(pending, cursor)
    unchanged(pendingPath, raw)
    unchanged(cursorPath, prior)
  }
  return {
    pending, events, assertCurrent, advanced: isDeepStrictEqual(cursor, pending.next_cursor),
    legacy: isLocal(source) && unbound(pending.next_cursor) && !batch_sha256,
    commit() {
      assertCurrent()
      if (!isDeepStrictEqual(cursor, pending.next_cursor)) {
        replaceEvidenceFile(cursorPath, prior, JSON.stringify(pending.next_cursor, null, 2) + '\n')
      }
      // A forced exit here leaves a replayable batch and the exact new
      // cursor. A replay checks all receipts again before removing the file.
      unchanged(pendingPath, raw)
      const saved = stateBytes(cursorPath)
      if (!saved || !isDeepStrictEqual(evidenceJson(saved), pending.next_cursor)) throw new Error('miner_state_changed')
      rmSync(pendingPath)
    },
  }
}
